const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://cdnjs.cloudflare.com https://cdn.jsdelivr.net https://js.puter.com; worker-src 'self' blob: https://cdnjs.cloudflare.com https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' http://localhost:11434 http://127.0.0.1:11434 http://localhost:1234 http://127.0.0.1:1234 https://text.pollinations.ai https://api.puter.com https://*.puter.com wss://*.puter.com https://cdnjs.cloudflare.com https://cdn.jsdelivr.net https://tessdata.projectnaptha.com; frame-src 'self' https://*.puter.com https://puter.com; object-src 'none'; base-uri 'self'; form-action 'self'"
  );
  next();
});
app.use(express.json({ limit: '128kb' }));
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

const reviewsStore = [];
const feedbackStore = [];
let visitsCount = 0;
const reviewHits = new Map();
const feedbackHits = new Map();
const feedbackFingerprints = new Map();
const aiHits = new Map();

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

  const b = req.body || {};
  const stars = Number(b.stars);
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    return res.status(400).json({ error: 'Invalid stars rating' });
  }
  const tags = Array.isArray(b.tags) ? b.tags.filter(t => typeof t === 'string').slice(0, 15).map(t => t.slice(0, 120)) : [];
  const note = typeof b.note === 'string' ? b.note.trim().slice(0, 500) : '';
  const item = {
    id: typeof b.id === 'string' ? b.id.slice(0, 64) : `rv-${Date.now()}`,
    stars,
    tags,
    note,
    ts: Number(b.ts) || Date.now()
  };
  reviewsStore.unshift(item);
  if (reviewsStore.length > 200) reviewsStore.length = 200;
  return res.status(201).json(item);
});

const isValidEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || '').trim());
const isValidPhone = s => /^(?:\+?84|0)(?:2\d{8,9}|[35789]\d{8})$/.test(String(s || '').replace(/[\s.\-()]/g, ''));
const isValidContact = s => {
  const v = String(s || '').trim();
  return !v || isValidEmail(v) || isValidPhone(v);
};

app.get('/api/feedback', (_req, res) => {
  const adminEmail = String(process.env.ADMIN_EMAIL || '').trim();
  const hasDelivery = Boolean(
    (adminEmail && isValidEmail(adminEmail) && process.env.RESEND_API_KEY) ||
    process.env.FEEDBACK_WEBHOOK_URL
  );
  res.json({ configured: hasDelivery });
});

app.post('/api/feedback', async (req, res) => {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const recent = (feedbackHits.get(ip) || []).filter(t => now - t < 300000);
  if (recent.length >= 5) {
    return res.status(429).json({ error: 'Bạn gửi góp ý quá nhanh, vui lòng đợi ít phút rồi thử lại.' });
  }
  recent.push(now);
  feedbackHits.set(ip, recent);
  if (feedbackHits.size > 1000) feedbackHits.clear();

  const b = req.body || {};
  if (typeof b.website === 'string' && b.website.trim().length > 0) {
    return res.status(201).json({ ok: true, deliveredBy: 'filtered', message: 'Đã ghi nhận góp ý.' });
  }

  const name = typeof b.name === 'string' ? b.name.trim().slice(0, 80) : '';
  const org = typeof b.org === 'string' ? b.org.trim().slice(0, 120) : '';
  const contact = typeof b.contact === 'string' ? b.contact.trim().slice(0, 120) : '';
  const page = typeof b.page === 'string' ? b.page.trim().slice(0, 80) : '';
  const message = typeof b.message === 'string' ? b.message.trim().slice(0, 2000) : '';

  if (!isValidContact(contact)) {
    return res.status(400).json({ error: 'Email hoặc số điện thoại liên hệ không hợp lệ. Vui lòng nhập đúng định dạng email hoặc SĐT Việt Nam (hoặc để trống).' });
  }

  if (message.length < 10) {
    return res.status(400).json({ error: 'Nội dung góp ý cần có ít nhất 10 ký tự.' });
  }

  const fp = `${name}|${message.slice(0, 160)}`.toLowerCase();
  const lastFpTs = feedbackFingerprints.get(fp);
  if (lastFpTs && now - lastFpTs < 120000) {
    return res.status(429).json({ error: 'Nội dung góp ý này vừa được gửi trước đó. Vui lòng đợi ít phút trước khi gửi lại.' });
  }
  feedbackFingerprints.set(fp, now);
  if (feedbackFingerprints.size > 1000) feedbackFingerprints.clear();

  const adminEmail = String(process.env.ADMIN_EMAIL || '').trim();
  const resendKey = String(process.env.RESEND_API_KEY || '').trim();
  const fromEmail = String(process.env.FEEDBACK_FROM_EMAIL || 'Van Thu So <onboarding@resend.dev>').trim();
  const webhookUrl = String(process.env.FEEDBACK_WEBHOOK_URL || '').trim();

  const record = {
    id: `fb-${now}`,
    name: name || 'Ẩn danh',
    org,
    contact,
    page: page || 'Trang chủ',
    message,
    ts: now
  };

  let deliveredBy = 'saved';
  const subject = `[Văn thư số ĐN] Góp ý mới${org ? ' từ ' + org : ''}`;
  const bodyText = [
    'Góp ý mới từ hệ thống Văn thư số:',
    `- Thời gian: ${new Date(record.ts).toISOString()}`,
    `- Người gửi: ${record.name}`,
    org ? `- Đơn vị: ${org}` : '',
    contact ? `- Liên hệ: ${contact}` : '',
    `- Mục đang dùng: ${record.page}`,
    '',
    'Nội dung góp ý:',
    message
  ].filter(Boolean).join('\n');

  try {
    if (resendKey && adminEmail && isValidEmail(adminEmail)) {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${resendKey}`
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [adminEmail],
          subject,
          text: bodyText,
          ...(isValidEmail(contact) ? { reply_to: contact } : {})
        })
      });
      if (!resp.ok) {
        const errTxt = await resp.text().catch(() => '');
        return res.status(502).json({ error: `Không gửi được email tới quản trị viên (${resp.status}). ${errTxt.slice(0, 120)}` });
      }
      deliveredBy = 'email';
    } else if (webhookUrl && /^https:\/\//i.test(webhookUrl)) {
      const resp = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...record, toEmail: adminEmail || undefined, subject, text: bodyText })
      });
      if (!resp.ok) {
        return res.status(502).json({ error: `Không gửi được góp ý qua cổng tiếp nhận (${resp.status}).` });
      }
      deliveredBy = 'webhook';
    }

    feedbackStore.unshift(record);
    if (feedbackStore.length > 200) feedbackStore.length = 200;

    return res.status(201).json({
      ok: true,
      deliveredBy,
      message: deliveredBy === 'saved'
        ? 'Đã ghi nhận góp ý trên hệ thống (chưa cấu hình biến môi trường email Admin để chuyển tiếp tự động).'
        : 'Đã gửi góp ý đến email quản trị viên thành công!'
    });
  } catch {
    return res.status(500).json({ error: 'Không thể gửi góp ý lúc này.' });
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

  const b = req.body || {};
  const rawInfo = typeof b.rawInfo === 'string' ? b.rawInfo.slice(0, 15000) : '';
  const currentDraft = b.currentDraft && typeof b.currentDraft === 'object' ? {
    ty: typeof b.currentDraft.ty === 'string' ? b.currentDraft.ty.slice(0, 500) : '',
    cc: typeof b.currentDraft.cc === 'string' ? b.currentDraft.cc.slice(0, 4000) : '',
    nd: typeof b.currentDraft.nd === 'string' ? b.currentDraft.nd.slice(0, 15000) : ''
  } : {};

  if (!rawInfo.trim() && !currentDraft.nd.trim() && !currentDraft.ty.trim()) {
    return res.status(400).json({ error: 'Vui lòng nhập thông tin gốc hoặc nội dung nháp để AI biên tập.' });
  }

  try {
    const { polishDocumentWithAI } = await import('./ai-helper.mjs');
    const result = await polishDocumentWithAI({
      mode: b.mode === 'dang' ? 'dang' : 'nn',
      docType: typeof b.docType === 'string' ? b.docType.slice(0, 16) : 'KH',
      docTypeName: typeof b.docTypeName === 'string' ? b.docTypeName.slice(0, 80) : 'Kế hoạch',
      orgName: typeof b.orgName === 'string' ? b.orgName.slice(0, 200) : '',
      editStyle: ['polish', 'draft', 'concise'].includes(b.editStyle) ? b.editStyle : 'polish',
      provider: ['auto', 'free_auto', 'gemini', 'openai', 'claude', 'groq', 'workers_ai'].includes(b.provider) ? b.provider : 'auto',
      rawInfo,
      currentDraft
    });
    return res.json(result);
  } catch (err) {
    const status = err && (err.statusCode || err.status);
    const httpStatus = Number.isInteger(status) && status >= 400 && status < 600 ? status : 500;
    const msg = err && err.message ? err.message : 'Không thể xử lý yêu cầu AI.';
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
