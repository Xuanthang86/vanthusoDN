const crypto = require('crypto');
const express = require('express');
const fs = require('fs');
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
  '/quan-tri.html',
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
const adminAiHits = new Map();

const OWNER_TOKEN_SECRET = process.env.OWNER_TOKEN_SECRET || crypto.randomBytes(32).toString('hex');
const ADMIN_TOKEN_SECRET = process.env.ADMIN_TOKEN_SECRET || OWNER_TOKEN_SECRET;
const DATA_DIR = path.resolve(__dirname, 'data');
const SITE_CONFIG_FILE = path.resolve(DATA_DIR, 'site-config.json');

const DEFAULT_FEEDBACK_CFG = {
  formUrl: '',
  qrImageUrl: '',
  title: 'Góp ý & Báo lỗi Văn thư số Đà Nẵng',
  note: '',
  updatedAt: null
};

const DEFAULT_SITE_CONFIG = {
  manual: { version: 1, updatedAt: null, changelog: '', data: null, draftData: null, draftUpdatedAt: null },
  reviewTags: null,
  kbRules: null,
  docTemplates: {},
  privacyPolicy: null
};

function validateStrongPassword(pw) {
  const s = String(pw || '');
  if (
    s.length < 8 ||
    !/[A-Z]/.test(s) ||
    !/[a-z]/.test(s) ||
    !/[0-9]/.test(s) ||
    !/[^A-Za-z0-9\s]/.test(s)
  ) {
    return 'Mật khẩu phải tối thiểu 8 ký tự, bao gồm chữ cái in hoa, chữ cái in thường, số và ký tự đặc biệt.';
  }
  return '';
}

let ownerCred = null; // { salt, hash } nếu không cấu hình env.OWNER_PASSCODE
let adminCred = null; // { username, salt, hash } nếu không cấu hình env.ADMIN_PASSCODE / OWNER_PASSCODE
let feedbackOwnerConfig = { ...DEFAULT_FEEDBACK_CFG };
let siteConfigState = JSON.parse(JSON.stringify(DEFAULT_SITE_CONFIG));

function loadPersistedState() {
  try {
    if (!SITE_CONFIG_FILE.startsWith(DATA_DIR + path.sep)) return;
    if (!fs.existsSync(SITE_CONFIG_FILE)) return;
    const raw = fs.readFileSync(SITE_CONFIG_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return;
    if (parsed.ownerCred && parsed.ownerCred.salt && parsed.ownerCred.hash) ownerCred = parsed.ownerCred;
    if (parsed.adminCred && parsed.adminCred.salt && parsed.adminCred.hash) adminCred = parsed.adminCred;
    if (parsed.feedbackOwnerConfig && typeof parsed.feedbackOwnerConfig === 'object') {
      feedbackOwnerConfig = { ...DEFAULT_FEEDBACK_CFG, ...parsed.feedbackOwnerConfig };
    }
    if (parsed.siteConfig && typeof parsed.siteConfig === 'object') {
      siteConfigState = {
        ...JSON.parse(JSON.stringify(DEFAULT_SITE_CONFIG)),
        ...parsed.siteConfig
      };
    }
  } catch (_) {}
}

function savePersistedState() {
  try {
    if (!SITE_CONFIG_FILE.startsWith(DATA_DIR + path.sep)) return;
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = SITE_CONFIG_FILE + '.tmp';
    const payload = JSON.stringify({
      ownerCred,
      adminCred,
      feedbackOwnerConfig,
      siteConfig: siteConfigState
    }, null, 2);
    fs.writeFileSync(tmp, payload, 'utf8');
    fs.renameSync(tmp, SITE_CONFIG_FILE);
  } catch (_) {}
}

loadPersistedState();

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

const ADMIN_COOKIE_NAME = 'vts_admin_session';

function parseCookies(cookieHeader) {
  const out = {};
  const raw = String(cookieHeader || '');
  if (!raw) return out;
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (!k) continue;
    try {
      out[k] = decodeURIComponent(v);
    } catch (_) {
      out[k] = v;
    }
  }
  return out;
}

function getAdminCookieToken(req) {
  const cookies = parseCookies(req && req.headers ? req.headers.cookie : '');
  const tok = cookies[ADMIN_COOKIE_NAME] || '';
  return tok ? `Bearer ${tok}` : '';
}

function buildAdminCookieHeader(token, maxAgeSec = 4 * 60 * 60) {
  if (!token || maxAgeSec <= 0) {
    return `${ADMIN_COOKIE_NAME}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=None; Partitioned`;
  }
  return `${ADMIN_COOKIE_NAME}=${encodeURIComponent(String(token))}; Path=/; Max-Age=${maxAgeSec}; HttpOnly; Secure; SameSite=None; Partitioned`;
}

function verifyCookieCsrf(req) {
  const expectedHost = String((req && req.headers && (req.headers['x-forwarded-host'] || req.headers.host)) || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const origin = String((req && req.headers && req.headers.origin) || '').trim();
  const hasCustomHeader = Boolean(cleanCtrl(req && req.headers ? req.headers['x-requested-with'] : '', 64));
  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      return Boolean(expectedHost && originHost === expectedHost);
    } catch (_) {
      return false;
    }
  }
  return hasCustomHeader;
}

function signAdminToken(username, exp) {
  const payloadObj = { u: cleanCtrl(username || 'admin', 40), role: 'admin', exp };
  const payload = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', ADMIN_TOKEN_SECRET).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function verifyAdminToken(authHeader) {
  const m = String(authHeader || '').match(/^Bearer\s+([A-Za-z0-9_-]+)\.([a-f0-9]{64})$/i);
  if (!m) return null;
  const [, payload, sig] = m;
  const expected = crypto.createHmac('sha256', ADMIN_TOKEN_SECRET).update(payload).digest('hex');
  if (!safeEqualHex(sig.toLowerCase(), expected.toLowerCase())) return null;
  try {
    const obj = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!obj || obj.role !== 'admin' || !Number.isFinite(Number(obj.exp)) || Date.now() > Number(obj.exp)) return null;
    return obj;
  } catch (_) {
    return null;
  }
}

function verifyAdminRequest(req) {
  const authHeader = req && req.headers ? req.headers.authorization : '';
  if (authHeader) return verifyAdminToken(authHeader);
  return verifyAdminToken(getAdminCookieToken(req));
}

function isCookieAuthenticatedPost(req) {
  const authHeader = req && req.headers ? req.headers.authorization : '';
  return !authHeader && Boolean(getAdminCookieToken(req));
}

function verifyOwnerToken(authHeader) {
  if (verifyAdminToken(authHeader)) return true;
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

function sanitizeManualInline(html, maxLen = 6000) {
  let s = String(html == null ? '' : html)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .slice(0, maxLen);
  const tokens = [];
  s = s.replace(/<(\/?)(strong|b|em|i|code|br)\s*\/?>/gi, (_m, sl, tag) => {
    const idx = tokens.length;
    const t = tag.toLowerCase();
    tokens.push(t === 'br' ? '<br/>' : `<${sl ? '/' : ''}${t}>`);
    return `\u0001T${idx}\u0002`;
  });
  s = s.replace(/<mark(?:\s+class=["']vts-mark["'])?\s*>/gi, () => {
    const idx = tokens.length;
    tokens.push('<mark class="vts-mark">');
    return `\u0001T${idx}\u0002`;
  });
  s = s.replace(/<\/mark\s*>/gi, () => {
    const idx = tokens.length;
    tokens.push('</mark>');
    return `\u0001T${idx}\u0002`;
  });
  s = s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  s = s.replace(/\u0001T(\d+)\u0002/g, (_m, i) => tokens[Number(i)] || '');
  return s.trim();
}

function sanitizeManualPayload(raw) {
  if (!raw || typeof raw !== 'object' || !raw.meta || !Array.isArray(raw.pages) || !raw.pages.length) return null;
  const meta = {
    title: cleanCtrl(raw.meta.title || 'TÀI LIỆU HƯỚNG DẪN SỬ DỤNG PHẦN MỀM VĂN THƯ SỐ THÀNH PHỐ ĐÀ NẴNG', 220),
    subtitle: cleanCtrl(raw.meta.subtitle || '', 500),
    orgTop: cleanCtrl(raw.meta.orgTop || 'SỞ KHOA HỌC VÀ CÔNG NGHỆ THÀNH PHỐ ĐÀ NẴNG', 160),
    orgName: cleanCtrl(raw.meta.orgName || 'TRUNG TÂM ĐỔI MỚI SÁNG TẠO', 160),
    docFooterLeft: cleanCtrl(raw.meta.docFooterLeft || 'Tài liệu hướng dẫn sử dụng', 140),
    version: cleanCtrl(raw.meta.version || 'Phiên bản 2.0', 60),
    updatedDate: cleanCtrl(raw.meta.updatedDate || '12/2026', 40),
    legalBasis: cleanCtrl(raw.meta.legalBasis || 'Nghị định số 30/2020/NĐ-CP & Hướng dẫn số 05-HD/VPTW', 220)
  };

  const pages = [];
  for (const pg of raw.pages.slice(0, 40)) {
    if (!pg || typeof pg !== 'object') continue;
    const blocks = [];
    for (const b of (Array.isArray(pg.blocks) ? pg.blocks : []).slice(0, 30)) {
      if (!b || typeof b !== 'object') continue;
      if (b.type === 'cover') {
        blocks.push({
          type: 'cover',
          badge: cleanCtrl(b.badge || '', 160),
          heading: cleanCtrl(b.heading || '', 220),
          sub: cleanCtrl(b.sub || '', 600),
          audience: cleanCtrl(b.audience || '', 400)
        });
      } else if (b.type === 'toc') {
        blocks.push({
          type: 'toc',
          items: (Array.isArray(b.items) ? b.items : []).slice(0, 40).map(it => ({
            code: cleanCtrl(it && it.code || '', 40),
            name: cleanCtrl(it && it.name || '', 240)
          })).filter(it => it.name)
        });
      } else if (b.type === 'h3') {
        blocks.push({ type: 'h3', text: cleanCtrl(b.text || '', 240) });
      } else if (b.type === 'p') {
        blocks.push({ type: 'p', html: sanitizeManualInline(b.html != null ? b.html : (b.text || ''), 5000) });
      } else if (b.type === 'callout') {
        blocks.push({
          type: 'callout',
          tone: ['warn', 'law', 'tip'].includes(b.tone) ? b.tone : 'warn',
          title: cleanCtrl(b.title || 'LƯU Ý', 200),
          body: sanitizeManualInline(b.body || '', 5000)
        });
      } else if (b.type === 'steps') {
        blocks.push({
          type: 'steps',
          items: (Array.isArray(b.items) ? b.items : []).slice(0, 20).map(st => ({
            title: cleanCtrl(st && st.title || '', 180),
            desc: sanitizeManualInline(st && st.desc || '', 2500)
          })).filter(st => st.title || st.desc)
        });
      } else if (b.type === 'figure') {
        const figId = cleanCtrl(b.figId || '', 40);
        if (!/^fig-[a-z0-9-]+$/i.test(figId)) continue;
        blocks.push({
          type: 'figure',
          figId,
          caption: cleanCtrl(b.caption || '', 400),
          legends: (Array.isArray(b.legends) ? b.legends : []).slice(0, 12).map((lg, li) => ({
            n: Number(lg && lg.n) || (li + 1),
            label: cleanCtrl(lg && lg.label || '', 120),
            detail: cleanCtrl(lg && lg.detail || '', 600)
          }))
        });
      } else if (b.type === 'table') {
        const headers = (Array.isArray(b.headers) ? b.headers : []).slice(0, 8).map(h => cleanCtrl(h, 120));
        const rows = (Array.isArray(b.rows) ? b.rows : []).slice(0, 30).map(r =>
          (Array.isArray(r) ? r : []).slice(0, 8).map(c => sanitizeManualInline(c, 1200))
        );
        blocks.push({ type: 'table', headers, rows });
      }
    }
    pages.push({
      id: cleanCtrl(pg.id || `page-${pages.length + 1}`, 80),
      sectionCode: cleanCtrl(pg.sectionCode || `PHẦN ${pages.length + 1}`, 80),
      title: cleanCtrl(pg.title || 'NỘI DUNG HƯỚNG DẪN', 220),
      blocks
    });
  }
  return pages.length ? { meta, pages } : null;
}

function sanitizeReviewTags(raw) {
  if (raw === null) return null;
  if (!raw || typeof raw !== 'object') return undefined;
  const normList = arr => (Array.isArray(arr) ? arr : [])
    .map(x => cleanCtrl(x, 120))
    .filter(Boolean)
    .slice(0, 25);
  const pos = normList(raw.pos);
  const imp = normList(raw.imp);
  if (!pos.length && !imp.length) return undefined;
  return { pos, imp, updatedAt: new Date().toISOString() };
}

function sanitizeKbRules(raw) {
  if (raw === null) return null;
  if (!Array.isArray(raw)) return undefined;
  const out = [];
  for (const it of raw.slice(0, 80)) {
    if (!it || typeof it !== 'object') continue;
    const id = cleanCtrl(it.id || `kb-${out.length + 1}`, 64).replace(/[^A-Za-z0-9_-]/g, '-');
    const title = cleanCtrl(it.title || '', 160);
    if (!title) continue;
    const sections = (Array.isArray(it.sections) ? it.sections : []).slice(0, 15).map((s, si) => ({
      num: cleanCtrl(s && s.num || String(si + 1).padStart(2, '0'), 16),
      title: cleanCtrl(s && s.title || '', 160),
      rows: (Array.isArray(s && s.rows) ? s.rows : []).slice(0, 25).map(r => [
        cleanCtrl(Array.isArray(r) ? r[0] : '', 120),
        cleanCtrl(Array.isArray(r) ? r[1] : '', 600)
      ]).filter(r => r[0] || r[1]),
      ref: cleanCtrl(s && s.ref || '', 220)
    }));
    out.push({
      id: id || `kb-${out.length + 1}`,
      ico: cleanCtrl(it.ico || '📋', 8) || '📋',
      group: ['cq', 'dang', 'both'].includes(it.group) ? it.group : 'cq',
      kind: it.kind === 'ref' ? 'ref' : 'rule',
      title,
      short: cleanCtrl(it.short || '', 320),
      law: cleanCtrl(it.law || '', 160),
      date: cleanCtrl(it.date || '', 60),
      sections
    });
  }
  return out.length ? out : undefined;
}

function sanitizeDocTemplates(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const out = {};
  for (const [key, val] of Object.entries(raw).slice(0, 50)) {
    if (!/^(?:nn|dang):[A-Za-zÀ-ỹ0-9_]{1,12}$/.test(key) || !val || typeof val !== 'object') continue;
    const item = {
      ty: cleanCtrl(val.ty || '', 300),
      ccDefault: cleanCtrl(val.ccDefault || '', 2500),
      nd: cleanCtrl(val.nd || '', 10000),
      nnDefault: cleanCtrl(val.nnDefault || '', 1200),
      guideNote: cleanCtrl(val.guideNote || '', 600),
      updatedAt: new Date().toISOString()
    };
    if (item.ty || item.ccDefault || item.nd || item.nnDefault || item.guideNote) {
      out[key] = item;
    }
  }
  return out;
}

function sanitizePrivacyPolicy(raw) {
  if (raw === null) return null;
  if (!raw || typeof raw !== 'object') return undefined;
  const sections = (Array.isArray(raw.sections) ? raw.sections : []).slice(0, 20).map(s => ({
    heading: cleanCtrl(s && s.heading || '', 200),
    paragraphs: (Array.isArray(s && s.paragraphs) ? s.paragraphs : []).slice(0, 12).map(p => cleanCtrl(p, 2000)).filter(Boolean),
    bullets: (Array.isArray(s && s.bullets) ? s.bullets : []).slice(0, 20).map(b => cleanCtrl(b, 2000)).filter(Boolean)
  })).filter(s => s.heading || s.paragraphs.length || s.bullets.length);
  if (!sections.length) return undefined;
  return {
    badge: cleanCtrl(raw.badge || '🔒 Xử lý cục bộ trên thiết bị · Không thu thập trái phép nội dung văn bản', 220),
    updatedDate: cleanCtrl(raw.updatedDate || new Date().toLocaleDateString('vi-VN'), 40),
    summaryNote: cleanCtrl(raw.summaryNote || '', 2000),
    sections,
    contactNote: cleanCtrl(raw.contactNote || '', 1000),
    updatedAt: new Date().toISOString()
  };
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
      const pwErr = validateStrongPassword(pass);
      if (pwErr) {
        return res.status(400).json({ error: pwErr });
      }
      const salt = crypto.randomBytes(16).toString('hex');
      const hash = crypto.scryptSync(pass, salt, 32).toString('hex');
      ownerCred = { salt, hash };
      savePersistedState();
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
  savePersistedState();
  return res.json({ ok: true, config: feedbackOwnerConfig });
});

/* ---- API Quản trị hệ thống & Cấu hình động toàn trang ---- */
function getExpectedAdminUsername() {
  if (process.env.ADMIN_USERNAME) return cleanCtrl(process.env.ADMIN_USERNAME, 40).toLowerCase() || 'admin';
  if (adminCred && adminCred.username) return String(adminCred.username).toLowerCase();
  return 'admin';
}

function getEnvAdminPasscode() {
  const raw = process.env.ADMIN_PASSCODE ? String(process.env.ADMIN_PASSCODE) : (process.env.OWNER_PASSCODE ? String(process.env.OWNER_PASSCODE) : '');
  return raw.replace(/[\r\n]+$/g, '');
}

function getEnvAdminPasscodeHash() {
  const raw = cleanCtrl(process.env.ADMIN_PASSCODE_HASH || '', 128).toLowerCase();
  return /^[a-f0-9]{64}$/.test(raw) ? raw : '';
}

app.get('/api/admin/auth', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const envPass = getEnvAdminPasscode();
  const envPassHash = getEnvAdminPasscodeHash();
  const hasEnvPasscode = Boolean(envPass || envPassHash);
  const tokenInfo = verifyAdminRequest(req);
  const claimed = Boolean(hasEnvPasscode || (adminCred && adminCred.hash));
  return res.json({
    ok: true,
    runtime: 'node',
    authSource: hasEnvPasscode ? 'env' : 'local-file',
    authMode: hasEnvPasscode ? 'env' : 'local_file',
    hasKv: true,
    hasEnvPasscode,
    hasTokenSecret: Boolean(process.env.ADMIN_TOKEN_SECRET || process.env.OWNER_TOKEN_SECRET || hasEnvPasscode),
    cloudflareNeedsSetup: false,
    username: getExpectedAdminUsername(),
    claimed,
    authenticated: Boolean(tokenInfo),
    user: tokenInfo ? tokenInfo.u : null,
    tokenExp: tokenInfo ? tokenInfo.exp : null
  });
});

app.post('/api/admin/auth', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const b = req.body;
  if (!b || typeof b !== 'object' || Array.isArray(b)) {
    return res.status(400).json({ error: 'Dữ liệu không hợp lệ.' });
  }

  if (b.action === 'logout') {
    if (isCookieAuthenticatedPost(req) && !verifyCookieCsrf(req)) {
      return res.status(403).json({ error: 'Yêu cầu không hợp lệ (CSRF).' });
    }
    res.setHeader('Set-Cookie', buildAdminCookieHeader('', 0));
    return res.json({ ok: true });
  }

  const envPass = getEnvAdminPasscode();
  const envPassHash = getEnvAdminPasscodeHash();
  const hasEnvPasscode = Boolean(envPass || envPassHash);

  if (b.action === 'refresh') {
    if (isCookieAuthenticatedPost(req) && !verifyCookieCsrf(req)) {
      return res.status(403).json({ error: 'Yêu cầu không hợp lệ (CSRF).' });
    }
    const authUser = verifyAdminRequest(req);
    if (!authUser) {
      res.setHeader('Set-Cookie', buildAdminCookieHeader('', 0));
      return res.status(401).json({ error: 'Phiên đăng nhập quản trị đã hết hạn hoặc không hợp lệ.' });
    }
    const finalUser = getExpectedAdminUsername();
    const ttlSec = (Number(authUser.exp) - Date.now()) > (4 * 60 * 60 * 1000) ? (30 * 24 * 60 * 60) : (4 * 60 * 60);
    const exp = Date.now() + ttlSec * 1000;
    const token = signAdminToken(finalUser, exp);
    res.setHeader('Set-Cookie', buildAdminCookieHeader(token, ttlSec));
    return res.json({
      ok: true,
      username: finalUser,
      authSource: hasEnvPasscode ? 'env' : 'local-file',
      authMode: hasEnvPasscode ? 'env' : 'local_file',
      hasEnvPasscode,
      hasKv: true,
      token,
      expiresAt: exp
    });
  }

  const ip = req.ip || 'unknown';
  const now = Date.now();
  const recent = (ownerAuthHits.get(ip) || []).filter(t => now - t < 60000);
  if (recent.length >= 10) {
    return res.status(429).json({ error: 'Thử đăng nhập quá nhiều lần, vui lòng đợi 1 phút.' });
  }
  recent.push(now);
  ownerAuthHits.set(ip, recent);
  if (ownerAuthHits.size > 1000) ownerAuthHits.clear();

  if (b.action === 'change_pass') {
    if (isCookieAuthenticatedPost(req) && !verifyCookieCsrf(req)) {
      return res.status(403).json({ error: 'Yêu cầu không hợp lệ (CSRF).' });
    }
    const authUser = verifyAdminRequest(req);
    if (!authUser) {
      return res.status(401).json({ error: 'Cần đăng nhập quản trị để đổi mật khẩu.' });
    }
    if (hasEnvPasscode) {
      return res.status(400).json({ error: 'Mật khẩu quản trị đang được khóa theo biến môi trường máy chủ (ADMIN_USERNAME / ADMIN_PASSCODE). Hãy thay đổi trong cài đặt biến môi trường.' });
    }
    const curPass = String(b.currentPasscode || '');
    const newPass = String(b.newPasscode || '');
    if (adminCred && adminCred.salt && adminCred.hash) {
      const h = crypto.scryptSync(curPass, adminCred.salt, 32).toString('hex');
      if (!safeEqualHex(h, adminCred.hash)) {
        return res.status(401).json({ error: 'Mật khẩu hiện tại không chính xác.' });
      }
    }
    const pwErr = validateStrongPassword(newPass);
    if (pwErr) {
      return res.status(400).json({ error: pwErr });
    }
    const nextUser = cleanCtrl(b.username || getExpectedAdminUsername(), 40).toLowerCase() || 'admin';
    if (!/^[a-z0-9._-]{3,40}$/.test(nextUser)) {
      return res.status(400).json({ error: 'Tên tài khoản chỉ gồm chữ thường, số, dấu chấm, gạch dưới hoặc gạch ngang (3–40 ký tự).' });
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(newPass, salt, 32).toString('hex');
    adminCred = { username: nextUser, salt, hash };
    savePersistedState();
    const exp = Date.now() + 4 * 60 * 60 * 1000;
    const token = signAdminToken(nextUser, exp);
    res.setHeader('Set-Cookie', buildAdminCookieHeader(token));
    return res.json({
      ok: true,
      username: nextUser,
      authSource: 'local-file',
      authMode: 'local_file',
      hasEnvPasscode: false,
      hasKv: true,
      token,
      expiresAt: exp
    });
  }

  const inputUser = cleanCtrl(b.username || 'admin', 40).toLowerCase();
  const pass = String(b.passcode || '');
  const expectedUser = getExpectedAdminUsername();

  if (hasEnvPasscode) {
    if (inputUser !== expectedUser) {
      return res.status(401).json({ error: 'Tên tài khoản quản trị không khớp với cấu hình máy chủ ("' + expectedUser + '").' });
    }
    const ha = crypto.createHash('sha256').update(pass).digest('hex');
    const hb = envPassHash || crypto.createHash('sha256').update(envPass).digest('hex');
    if (!safeEqualHex(ha, hb)) {
      return res.status(401).json({ error: 'Mật khẩu quản trị không chính xác.' });
    }
  } else if (adminCred && adminCred.salt && adminCred.hash) {
    if (inputUser !== expectedUser) {
      return res.status(401).json({ error: 'Tên tài khoản không khớp (tài khoản đã thiết lập là "' + expectedUser + '").' });
    }
    const h = crypto.scryptSync(pass, adminCred.salt, 32).toString('hex');
    if (!safeEqualHex(h, adminCred.hash)) {
      return res.status(401).json({ error: 'Mật khẩu quản trị không chính xác.' });
    }
  } else {
    if (!/^[a-z0-9._-]{3,40}$/.test(inputUser)) {
      return res.status(400).json({ error: 'Tên tài khoản thiết lập lần đầu phải từ 3–40 ký tự (a-z, 0-9, . _ -).' });
    }
    const pwErr = validateStrongPassword(pass);
    if (pwErr) {
      return res.status(400).json({ error: pwErr });
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(pass, salt, 32).toString('hex');
    adminCred = { username: inputUser, salt, hash };
    savePersistedState();
  }

  const finalUser = getExpectedAdminUsername();
  const ttlSec = b.remember ? (30 * 24 * 60 * 60) : (4 * 60 * 60);
  const exp = Date.now() + ttlSec * 1000;
  const token = signAdminToken(finalUser, exp);
  res.setHeader('Set-Cookie', buildAdminCookieHeader(token, ttlSec));
  return res.json({
    ok: true,
    username: finalUser,
    authSource: hasEnvPasscode ? 'env' : 'local-file',
    authMode: hasEnvPasscode ? 'env' : 'local_file',
    hasEnvPasscode,
    hasKv: true,
    token,
    expiresAt: exp
  });
});

app.get('/api/site-config', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const isAdmin = Boolean(verifyAdminRequest(req));
  const m = siteConfigState.manual || { version: 1, updatedAt: null, changelog: '', data: null };
  const payload = {
    manual: {
      version: Number(m.version) || 1,
      updatedAt: m.updatedAt || null,
      changelog: m.changelog || '',
      data: m.data || null
    },
    reviewTags: siteConfigState.reviewTags || null,
    kbRules: siteConfigState.kbRules || null,
    docTemplates: siteConfigState.docTemplates || {},
    privacyPolicy: siteConfigState.privacyPolicy || null,
    feedbackConfig: {
      formUrl: feedbackOwnerConfig.formUrl || '',
      qrImageUrl: feedbackOwnerConfig.qrImageUrl || '',
      title: feedbackOwnerConfig.title || DEFAULT_FEEDBACK_CFG.title,
      note: feedbackOwnerConfig.note || ''
    }
  };
  if (isAdmin) {
    payload.manualDraft = m.draftData || null;
    payload.manualDraftUpdatedAt = m.draftUpdatedAt || null;
  }
  return res.json(payload);
});

app.post('/api/admin/site-config', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (isCookieAuthenticatedPost(req) && !verifyCookieCsrf(req)) {
    return res.status(403).json({ error: 'Yêu cầu không hợp lệ (CSRF).' });
  }
  if (!verifyAdminRequest(req)) {
    return res.status(401).json({ error: 'Phiên đăng nhập quản trị đã hết hạn hoặc không hợp lệ.' });
  }
  const b = req.body;
  if (!b || typeof b !== 'object' || Array.isArray(b)) {
    return res.status(400).json({ error: 'Dữ liệu cập nhật không hợp lệ.' });
  }
  const section = cleanCtrl(b.section || '', 40);

  if (section === 'manual') {
    const clean = sanitizeManualPayload(b.payload);
    if (!clean) {
      return res.status(400).json({ error: 'Cấu trúc tài liệu hướng dẫn không hợp lệ hoặc chưa có trang nào.' });
    }
    const prev = siteConfigState.manual || { version: 1, updatedAt: null, changelog: '', data: null };
    const curVer = Number(prev.version) || 1;
    const isPublish = b.publish !== false;
    if (isPublish) {
      siteConfigState.manual = {
        version: curVer + 1,
        updatedAt: new Date().toISOString(),
        changelog: cleanCtrl(b.changelog || clean.meta.version || 'Phát hành bản hướng dẫn mới', 240),
        data: clean,
        draftData: null,
        draftUpdatedAt: null
      };
    } else {
      siteConfigState.manual = {
        version: curVer,
        updatedAt: prev.updatedAt || null,
        changelog: prev.changelog || '',
        data: prev.data || null,
        draftData: clean,
        draftUpdatedAt: new Date().toISOString()
      };
    }
    savePersistedState();
    return res.json({
      ok: true,
      published: isPublish,
      manual: {
        version: siteConfigState.manual.version,
        updatedAt: siteConfigState.manual.updatedAt,
        changelog: siteConfigState.manual.changelog,
        data: siteConfigState.manual.data
      },
      manualDraft: siteConfigState.manual.draftData || null,
      manualDraftUpdatedAt: siteConfigState.manual.draftUpdatedAt || null
    });
  }

  if (section === 'reset_manual') {
    const curVer = Number(siteConfigState.manual && siteConfigState.manual.version) || 1;
    siteConfigState.manual = {
      version: curVer + 1,
      updatedAt: new Date().toISOString(),
      changelog: 'Khôi phục tài liệu hướng dẫn bản chuẩn hệ thống',
      data: null,
      draftData: null,
      draftUpdatedAt: null
    };
    savePersistedState();
    return res.json({
      ok: true,
      published: true,
      manual: {
        version: siteConfigState.manual.version,
        updatedAt: siteConfigState.manual.updatedAt,
        changelog: siteConfigState.manual.changelog,
        data: null
      },
      manualDraft: null,
      manualDraftUpdatedAt: null
    });
  }

  if (section === 'reviewTags') {
    const clean = sanitizeReviewTags(b.payload);
    if (clean === undefined) {
      return res.status(400).json({ error: 'Danh sách gợi ý nhận xét không hợp lệ.' });
    }
    siteConfigState.reviewTags = clean;
    savePersistedState();
    return res.json({ ok: true, reviewTags: siteConfigState.reviewTags });
  }

  if (section === 'kbRules') {
    const clean = sanitizeKbRules(b.payload);
    if (clean === undefined) {
      return res.status(400).json({ error: 'Danh sách Quy chuẩn văn bản không hợp lệ.' });
    }
    siteConfigState.kbRules = clean;
    savePersistedState();
    return res.json({ ok: true, kbRules: siteConfigState.kbRules });
  }

  if (section === 'docTemplates') {
    const clean = sanitizeDocTemplates(b.payload);
    if (clean === undefined) {
      return res.status(400).json({ error: 'Cấu hình thông tin mẫu văn bản không hợp lệ.' });
    }
    siteConfigState.docTemplates = clean;
    savePersistedState();
    return res.json({ ok: true, docTemplates: siteConfigState.docTemplates });
  }

  if (section === 'privacyPolicy') {
    const clean = sanitizePrivacyPolicy(b.payload);
    if (clean === undefined) {
      return res.status(400).json({ error: 'Nội dung Chính sách quyền riêng tư không hợp lệ.' });
    }
    siteConfigState.privacyPolicy = clean;
    savePersistedState();
    return res.json({ ok: true, privacyPolicy: siteConfigState.privacyPolicy });
  }

  if (section === 'feedbackConfig') {
    const p = b.payload && typeof b.payload === 'object' ? b.payload : {};
    const formUrl = validateHttpUrl(p.formUrl || '');
    if (formUrl === null) {
      return res.status(400).json({ error: 'Link form góp ý phải là đường dẫn http:// hoặc https:// hợp lệ.' });
    }
    const qrImageUrl = validateQrUrl(p.qrImageUrl || '');
    if (qrImageUrl === null) {
      return res.status(400).json({ error: 'Ảnh QR không hợp lệ.' });
    }
    feedbackOwnerConfig = {
      formUrl,
      qrImageUrl,
      title: cleanCtrl(p.title || DEFAULT_FEEDBACK_CFG.title, 140),
      note: cleanCtrl(p.note || '', 300),
      updatedAt: new Date().toISOString()
    };
    savePersistedState();
    return res.json({ ok: true, feedbackConfig: feedbackOwnerConfig });
  }

  return res.status(400).json({ error: 'Mục cấu hình quản trị không được hỗ trợ.' });
});

app.post('/api/admin/ai', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (isCookieAuthenticatedPost(req) && !verifyCookieCsrf(req)) {
    return res.status(403).json({ error: 'Yêu cầu không hợp lệ (CSRF).' });
  }
  if (!verifyAdminRequest(req)) {
    return res.status(401).json({ error: 'Cần đăng nhập quản trị để sử dụng Trợ lý AI quản trị.' });
  }
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const recent = (adminAiHits.get(ip) || []).filter(t => now - t < 60000);
  if (recent.length >= 20) {
    return res.status(429).json({ error: 'Gửi yêu cầu AI quản trị quá nhanh, vui lòng đợi ít giây.' });
  }
  recent.push(now);
  adminAiHits.set(ip, recent);
  if (adminAiHits.size > 1000) adminAiHits.clear();

  const b = req.body;
  if (!b || typeof b !== 'object' || Array.isArray(b)) {
    return res.status(400).json({ error: 'Dữ liệu yêu cầu AI không hợp lệ.' });
  }

  try {
    const { adminAiAssist } = await import('./ai-helper.mjs');
    const task = cleanCtrl(b.task || '', 40);
    const input = b.input && typeof b.input === 'object' ? { ...b.input } : {};
    if (task === 'summarize_reviews' || task === 'suggest_review_tags') {
      const serverReviews = Array.isArray(reviewsStore) ? reviewsStore : [];
      const extraReviews = Array.isArray(input.reviews) ? input.reviews : [];
      const seen = new Set();
      input.reviews = [...serverReviews, ...extraReviews].filter(r => {
        if (!r || typeof r !== 'object') return false;
        const k = r.id || JSON.stringify(r);
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      }).slice(0, 150);
    }
    const provider = ['auto', 'free_auto', 'gemini', 'openai', 'claude', 'groq'].includes(b.provider) ? b.provider : 'auto';
    const result = await adminAiAssist({ task, input, provider });
    return res.json(result);
  } catch (err) {
    const status = err && (err.statusCode || err.status);
    const httpStatus = Number.isInteger(status) && status >= 400 && status < 600 ? status : 500;
    return res.status(httpStatus).json({ error: sanitizeErrMsg(err && err.message ? err.message : 'Không thể xử lý yêu cầu AI quản trị.') });
  }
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
