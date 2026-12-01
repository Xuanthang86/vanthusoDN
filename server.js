const crypto = require('crypto');
const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://cdnjs.cloudflare.com https://cdn.jsdelivr.net https://js.puter.com; worker-src 'self' blob: https://cdnjs.cloudflare.com https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' http://localhost:11434 http://127.0.0.1:11434 http://localhost:1234 http://127.0.0.1:1234 https://text.pollinations.ai https://api.puter.com https://*.puter.com wss://*.puter.com https://cdnjs.cloudflare.com https://cdn.jsdelivr.net https://tessdata.projectnaptha.com; frame-src 'self' https://*.puter.com https://puter.com; object-src 'none'; base-uri 'self'; form-action 'self'"
  );
  next();
});
app.use(express.json({ limit: '1mb' }));

const PUBLIC_FILES = new Set([
  '/',
  '/index.html',
  '/cai-dat.html',
  '/huong-dan.html',
  '/privacy.html',
  '/patch.js',
  '/features.js',
  '/tools.js',
  '/manual-data.js',
  '/sw.js',
  '/manifest.webmanifest',
  '/version.json'
]);

app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  if (PUBLIC_FILES.has(req.path) || /^\/icons\/[A-Za-z0-9_.-]+$/.test(req.path)) {
    return next();
  }
  return res.status(404).end();
});

app.use(express.static(__dirname, {
  etag: false,
  lastModified: false,
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.webmanifest')) {
      res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
    }
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
  }
}));

const cleanCtrl = (val, maxLen) =>
  String(val || '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);

const sanitizeErrMsg = msg =>
  String(msg || 'Không thể xử lý yêu cầu.')
    .replace(/(?:AIza[0-9A-Za-z_-]{20,}|sk-[A-Za-z0-9_-]{16,}|gsk_[A-Za-z0-9_-]{16,}|Bearer\s+[A-Za-z0-9._-]{12,})/gi, '[REDACTED]')
    .slice(0, 320);

const reviewsStore = [];
let visitsCount = 0;
const reviewHits = new Map();
const aiHits = new Map();
const ownerAuthHits = new Map();

const OWNER_TOKEN_SECRET = process.env.OWNER_TOKEN_SECRET || crypto.randomBytes(32).toString('hex');
let ownerCred = null; // { salt, hash } nếu không cấu hình env.OWNER_PASSCODE
let feedbackOwnerConfig = {
  formUrl: '',
  qrImageUrl: '',
  title: 'Góp ý & Báo lỗi Văn thư số Đà Nẵng',
  note: '',
  updatedAt: null
};

function safeEqualHex(a, b) {
  const ba = Buffer.from(String(a || ''), 'utf8');
  const bb = Buffer.from(String(b || ''), 'utf8');
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

function signOwnerToken(exp) {
  const payload = String(exp);
  const sig = crypto.createHmac('sha256', OWNER_TOKEN_SECRET).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function verifyOwnerToken(authHeader) {
  const m = String(authHeader || '').match(/^Bearer\s+([0-9]+\.[a-f0-9]{64})$/i);
  if (!m) return false;
  const [expStr, sig] = m[1].split('.');
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Date.now() > exp) return false;
  const expected = crypto.createHmac('sha256', OWNER_TOKEN_SECRET).update(expStr).digest('hex');
  return safeEqualHex(sig.toLowerCase(), expected.toLowerCase());
}

function validateHttpUrl(u) {
  const s = cleanCtrl(u, 500);
  if (!s) return '';
  try {
    const parsed = new URL(s);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
  } catch (_) {}
  return null;
}

function validateQrUrl(u) {
  const s = cleanCtrl(u, 220000);
  if (!s) return '';
  if (/^\/icons\/[A-Za-z0-9_.-]+$/.test(s)) return s;
  if (/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/i.test(s)) return s;
  try {
    const parsed = new URL(s);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
  } catch (_) {}
  return null;
}

app.get('/api/visits', (_req, res) => {
  res.json({ visits: visitsCount });
});

app.post('/api/visits', (_req, res) => {
  visitsCount += 1;
  res.json({ visits: visitsCount });
});

app.get('/api/reviews', (_req, res) => {
  res.json(reviewsStore);
});

app.post('/api/reviews', (req, res) => {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const recent = (reviewHits.get(ip) || []).filter(t => now - t < 60000);
  if (recent.length >= 5) {
    return res.status(429).json({ error: 'Too many submissions, please wait a minute.' });
  }
  recent.push(now);
  reviewHits.set(ip, recent);
  if (reviewHits.size > 1000) reviewHits.clear();

  const b = req.body;
  if (!b || typeof b !== 'object' || Array.isArray(b)) {
    return res.status(400).json({ error: 'Invalid request body' });
  }
  const stars = Number(b.stars);
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    return res.status(400).json({ error: 'Invalid stars rating' });
  }
  const tags = Array.isArray(b.tags)
    ? b.tags.filter(t => typeof t === 'string').slice(0, 15).map(t => cleanCtrl(t, 120)).filter(Boolean)
    : [];
  const note = typeof b.note === 'string' ? cleanCtrl(b.note, 500) : '';
  const safeId = typeof b.id === 'string' && /^[A-Za-z0-9_-]{3,64}$/.test(b.id) ? b.id : `rv-${Date.now()}`;
  const item = {
    id: safeId,
    stars,
    tags,
    note,
    ts: Number.isFinite(Number(b.ts)) && Number(b.ts) > 0 ? Number(b.ts) : Date.now()
  };
  reviewsStore.unshift(item);
  if (reviewsStore.length > 200) reviewsStore.length = 200;
  return res.status(201).json(item);
});

app.get('/api/feedback-config', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const hasEnvPasscode = Boolean(process.env.OWNER_PASSCODE);
  return res.json({
    formUrl: feedbackOwnerConfig.formUrl || '',
    qrImageUrl: feedbackOwnerConfig.qrImageUrl || '',
    title: feedbackOwnerConfig.title || 'Góp ý & Báo lỗi Văn thư số Đà Nẵng',
    note: feedbackOwnerConfig.note || '',
    hasEnvPasscode,
    claimed: hasEnvPasscode || Boolean(ownerCred)
  });
});

app.post('/api/feedback-config', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const b = req.body;
  if (!b || typeof b !== 'object' || Array.isArray(b)) {
    return res.status(400).json({ error: 'Dữ liệu không hợp lệ.' });
  }

  if (b.action === 'auth') {
    const ip = req.ip || 'unknown';
    const now = Date.now();
    const recent = (ownerAuthHits.get(ip) || []).filter(t => now - t < 60000);
    if (recent.length >= 10) {
      return res.status(429).json({ error: 'Thử xác thực quá nhiều lần, vui lòng đợi 1 phút.' });
    }
    recent.push(now);
    ownerAuthHits.set(ip, recent);
    if (ownerAuthHits.size > 1000) ownerAuthHits.clear();

    const pass = String(b.passcode || '');
    const envPass = process.env.OWNER_PASSCODE ? String(process.env.OWNER_PASSCODE) : '';
    if (envPass) {
      const ha = crypto.createHash('sha256').update(pass).digest('hex');
      const hb = crypto.createHash('sha256').update(envPass).digest('hex');
      if (!safeEqualHex(ha, hb)) {
        return res.status(401).json({ error: 'Mã chủ sở hữu không chính xác.' });
      }
    } else if (ownerCred && ownerCred.salt && ownerCred.hash) {
      const h = crypto.scryptSync(pass, ownerCred.salt, 32).toString('hex');
      if (!safeEqualHex(h, ownerCred.hash)) {
        return res.status(401).json({ error: 'Mã chủ sở hữu không chính xác.' });
      }
    } else {
      if (pass.length < 8) {
        return res.status(400).json({ error: 'Mã chủ sở hữu thiết lập lần đầu phải tối thiểu 8 ký tự.' });
      }
      const salt = crypto.randomBytes(16).toString('hex');
      const hash = crypto.scryptSync(pass, salt, 32).toString('hex');
      ownerCred = { salt, hash };
    }
    const exp = Date.now() + 2 * 60 * 60 * 1000;
    return res.json({ ok: true, token: signOwnerToken(exp), expiresAt: exp });
  }

  if (!verifyOwnerToken(req.headers.authorization)) {
    return res.status(401).json({ error: 'Chỉ chủ sở hữu website mới có quyền thay đổi cấu hình góp ý.' });
  }

  const formUrl = validateHttpUrl(b.formUrl || '');
  if (formUrl === null) {
    return res.status(400).json({ error: 'Link form góp ý phải là đường dẫn http:// hoặc https:// hợp lệ.' });
  }
  const qrImageUrl = validateQrUrl(b.qrImageUrl || '');
  if (qrImageUrl === null) {
    return res.status(400).json({ error: 'Ảnh QR không hợp lệ (chỉ chấp nhận URL http/https hoặc ảnh PNG/JPG/WebP).' });
  }

  feedbackOwnerConfig = {
    formUrl,
    qrImageUrl,
    title: cleanCtrl(b.title || 'Góp ý & Báo lỗi Văn thư số Đà Nẵng', 140),
    note: cleanCtrl(b.note || '', 300),
    updatedAt: new Date().toISOString()
  };
  return res.json({ ok: true, config: feedbackOwnerConfig });
});

app.get('/api/ai/polish', async (_req, res) => {
  try {
    const { getAvailableAiProviders } = await import('./ai-helper.mjs');
    return res.json({ providers: getAvailableAiProviders() });
  } catch {
    return res.json({ providers: {} });
  }
});

app.post('/api/ai/polish', async (req, res) => {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const recent = (aiHits.get(ip) || []).filter(t => now - t < 60000);
  if (recent.length >= 15) {
    return res.status(429).json({ error: 'Bạn gửi yêu cầu AI hơi nhanh, vui lòng đợi ít giây rồi thử lại.' });
  }
  recent.push(now);
  aiHits.set(ip, recent);
  if (aiHits.size > 1000) aiHits.clear();

  const b = req.body;
  if (!b || typeof b !== 'object' || Array.isArray(b)) {
    return res.status(400).json({ error: 'Dữ liệu yêu cầu AI không hợp lệ.' });
  }

  const rawInfo = typeof b.rawInfo === 'string' ? cleanCtrl(b.rawInfo, 15000) : '';
  const strictSources = Boolean(b.strictSources);
  const redactPII = Boolean(b.redactPII);
  const userPrompt = typeof b.userPrompt === 'string' ? cleanCtrl(b.userPrompt, 6000) : '';
  const sources = [];
  if (strictSources && Array.isArray(b.sources)) {
    let totalChars = 0;
    for (const src of b.sources.slice(0, 12)) {
      if (!src || typeof src !== 'object') continue;
      const title = typeof src.title === 'string' ? cleanCtrl(src.title, 160) || 'Tài liệu' : 'Tài liệu';
      const content = typeof src.content === 'string' ? cleanCtrl(src.content, 40000) : '';
      if (!content) continue;
      if (totalChars + content.length > 160000) break;
      totalChars += content.length;
      sources.push({ title, content });
    }
  }

  const currentDraft = b.currentDraft && typeof b.currentDraft === 'object' ? {
    ty: typeof b.currentDraft.ty === 'string' ? cleanCtrl(b.currentDraft.ty, 500) : '',
    cc: typeof b.currentDraft.cc === 'string' ? cleanCtrl(b.currentDraft.cc, 4000) : '',
    nd: typeof b.currentDraft.nd === 'string' ? cleanCtrl(b.currentDraft.nd, 15000) : ''
  } : {};

  if (strictSources) {
    if (!sources.length) {
      return res.status(400).json({ error: 'Vui lòng cung cấp ít nhất 1 nguồn tài liệu để AI soạn thảo.' });
    }
    if (!userPrompt.trim() && !rawInfo.trim()) {
      return res.status(400).json({ error: 'Vui lòng nhập yêu cầu soạn thảo / báo cáo từ nguồn tài liệu.' });
    }
  } else if (!rawInfo.trim() && !currentDraft.nd.trim() && !currentDraft.ty.trim()) {
    return res.status(400).json({ error: 'Vui lòng nhập thông tin gốc hoặc nội dung nháp để AI biên tập.' });
  }

  try {
    const { polishDocumentWithAI } = await import('./ai-helper.mjs');
    const result = await polishDocumentWithAI({
      mode: b.mode === 'dang' ? 'dang' : 'nn',
      docType: typeof b.docType === 'string' ? cleanCtrl(b.docType, 16) : 'CV',
      docTypeName: typeof b.docTypeName === 'string' ? cleanCtrl(b.docTypeName, 80) : 'Công văn',
      orgName: typeof b.orgName === 'string' ? cleanCtrl(b.orgName, 200) : '',
      editStyle: ['polish', 'draft', 'concise'].includes(b.editStyle) ? b.editStyle : 'polish',
      provider: ['auto', 'free_auto', 'gemini', 'openai', 'claude', 'groq', 'workers_ai'].includes(b.provider) ? b.provider : 'auto',
      rawInfo,
      currentDraft,
      strictSources,
      sources,
      userPrompt,
      redactPII
    });
    return res.json(result);
  } catch (err) {
    const status = err && (err.statusCode || err.status);
    const httpStatus = Number.isInteger(status) && status >= 400 && status < 600 ? status : 500;
    const msg = sanitizeErrMsg(err && err.message ? err.message : 'Không thể xử lý yêu cầu AI.');
    return res.status(httpStatus).json({ error: msg });
  }
});

app.use((_req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});
