/* Cloudflare Pages Function cho /api/feedback-config
 * Quản lý cấu hình link biểu mẫu góp ý & mã QR chỉ dành cho chủ sở hữu website.
 * Xác thực bằng env.OWNER_PASSCODE (hoặc thiết lập lần đầu qua KV binding REVIEWS_KV).
 */
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff'
    }
  });

const cleanText = (val, maxLen) =>
  String(val || '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);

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

function validateHttpUrl(u) {
  const s = cleanText(u, 500);
  if (!s) return '';
  try {
    const parsed = new URL(s);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
  } catch (_) {}
  return null;
}

function validateQrUrl(u) {
  const s = cleanText(u, 220000);
  if (!s) return '';
  if (/^\/icons\/[A-Za-z0-9_.-]+$/.test(s)) return s;
  if (/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/i.test(s)) return s;
  try {
    const parsed = new URL(s);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
  } catch (_) {}
  return null;
}

const mem = { config: null, ownerHash: null, secret: null };

async function getSecret(env) {
  if (env && env.OWNER_TOKEN_SECRET) return String(env.OWNER_TOKEN_SECRET);
  if (env && env.OWNER_PASSCODE) return 'vts-owner-' + String(env.OWNER_PASSCODE);
  if (!mem.secret) {
    const arr = new Uint8Array(32);
    crypto.getRandomValues(arr);
    mem.secret = [...arr].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  return mem.secret;
}

async function sha256Hex(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function pbkdf2Hex(pass, saltHex) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: new TextEncoder().encode(saltHex), iterations: 100000, hash: 'SHA-256' },
    key,
    256
  );
  return [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function safeEqual(a, b) {
  const x = String(a || ''), y = String(b || '');
  if (x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return diff === 0;
}

async function signToken(env, exp) {
  const sec = await getSecret(env);
  const payload = `${exp}`;
  const sig = await sha256Hex(`${sec}|${payload}`);
  return `${payload}.${sig}`;
}

async function verifyToken(env, authHeader) {
  const m = String(authHeader || '').match(/^Bearer\s+([0-9]+\.[a-f0-9]{64})$/i);
  if (!m) return false;
  const [expStr, sig] = m[1].split('.');
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Date.now() > exp) return false;
  const sec = await getSecret(env);
  const expected = await sha256Hex(`${sec}|${expStr}`);
  return safeEqual(sig, expected);
}

async function loadState(env) {
  let cfg = mem.config || { formUrl: '', qrImageUrl: '', title: 'Góp ý & Báo lỗi Văn thư số Đà Nẵng', note: '' };
  let ownerHash = mem.ownerHash;
  if (env && env.REVIEWS_KV) {
    const rawCfg = await env.REVIEWS_KV.get('feedback_owner_config');
    if (rawCfg) { try { cfg = { ...cfg, ...JSON.parse(rawCfg) }; } catch (_) {} }
    const rawHash = await env.REVIEWS_KV.get('feedback_owner_hash');
    if (rawHash) { try { ownerHash = JSON.parse(rawHash); } catch (_) {} }
  }
  return { cfg, ownerHash };
}

export async function onRequestGet({ env }) {
  const { cfg, ownerHash } = await loadState(env);
  const envPass = Boolean(env && env.OWNER_PASSCODE);
  return json({
    formUrl: cfg.formUrl || '',
    qrImageUrl: cfg.qrImageUrl || '',
    title: cfg.title || 'Góp ý & Báo lỗi Văn thư số Đà Nẵng',
    note: cfg.note || '',
    hasEnvPasscode: envPass,
    claimed: envPass || Boolean(ownerHash)
  });
}

export async function onRequestPost({ request, env }) {
  try {
    const cl = Number(request.headers.get('content-length') || 0);
    if (cl > 300000) return json({ error: 'Dữ liệu vượt quá kích thước cho phép.' }, 413);
    const body = await request.json();
    if (!body || typeof body !== 'object') return json({ error: 'Dữ liệu không hợp lệ.' }, 400);

    const { cfg, ownerHash } = await loadState(env);
    const envPass = env && env.OWNER_PASSCODE ? String(env.OWNER_PASSCODE) : '';

    if (body.action === 'auth') {
      const pass = String(body.passcode || '');
      if (envPass) {
        const [a, b] = await Promise.all([sha256Hex(pass), sha256Hex(envPass)]);
        if (!safeEqual(a, b)) return json({ error: 'Mã chủ sở hữu không chính xác.' }, 401);
      } else if (ownerHash && ownerHash.salt && ownerHash.hash) {
        const h = await pbkdf2Hex(pass, ownerHash.salt);
        if (!safeEqual(h, ownerHash.hash)) return json({ error: 'Mã chủ sở hữu không chính xác.' }, 401);
      } else {
        const pwErr = validateStrongPassword(pass);
        if (pwErr) return json({ error: pwErr }, 400);
        const sArr = new Uint8Array(16);
        crypto.getRandomValues(sArr);
        const salt = [...sArr].map(b => b.toString(16).padStart(2, '0')).join('');
        const hash = await pbkdf2Hex(pass, salt);
        mem.ownerHash = { salt, hash };
        if (env && env.REVIEWS_KV) {
          await env.REVIEWS_KV.put('feedback_owner_hash', JSON.stringify(mem.ownerHash));
        }
      }
      const exp = Date.now() + 2 * 60 * 60 * 1000;
      const token = await signToken(env, exp);
      return json({ ok: true, token, expiresAt: exp });
    }

    const okAuth = await verifyToken(env, request.headers.get('authorization'));
    if (!okAuth) return json({ error: 'Chỉ chủ sở hữu website mới có quyền thay đổi cấu hình góp ý.' }, 401);

    const formUrl = validateHttpUrl(body.formUrl || '');
    if (formUrl === null) return json({ error: 'Link form góp ý phải là đường dẫn http:// hoặc https:// hợp lệ.' }, 400);
    const qrImageUrl = validateQrUrl(body.qrImageUrl || '');
    if (qrImageUrl === null) return json({ error: 'Ảnh QR không hợp lệ (chỉ chấp nhận URL http/https hoặc ảnh PNG/JPG/WebP).' }, 400);

    const nextCfg = {
      formUrl,
      qrImageUrl,
      title: cleanText(body.title || 'Góp ý & Báo lỗi Văn thư số Đà Nẵng', 140),
      note: cleanText(body.note || '', 300),
      updatedAt: new Date().toISOString()
    };
    mem.config = nextCfg;
    if (env && env.REVIEWS_KV) {
      await env.REVIEWS_KV.put('feedback_owner_config', JSON.stringify(nextCfg));
    }
    return json({ ok: true, config: nextCfg });
  } catch {
    return json({ error: 'Yêu cầu không hợp lệ.' }, 400);
  }
}
