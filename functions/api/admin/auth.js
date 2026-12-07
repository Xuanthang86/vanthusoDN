/* Cloudflare Pages Function cho /api/admin/auth
 * Hỗ trợ cấu hình Admin trực tiếp qua Cloudflare Environment Variables (ADMIN_USERNAME, ADMIN_PASSCODE / ADMIN_PASSCODE_HASH, ADMIN_TOKEN_SECRET)
 * hoặc thiết lập lưu trữ bền vững trong Cloudflare KV (REVIEWS_KV).
 */
const ADMIN_COOKIE_NAME = 'vts_admin_session';

const json = (data, status = 200, setCookieHeader = '') => {
  const headers = {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff'
  };
  if (setCookieHeader) headers['set-cookie'] = setCookieHeader;
  return new Response(JSON.stringify(data), { status, headers });
};

const cleanText = (val, maxLen) =>
  String(val || '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);

const cleanSecretEnv = val => String(val || '').replace(/[\r\n]+$/g, '');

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

const mem = { cred: null, secret: null };

async function getSecret(env) {
  if (env && env.ADMIN_TOKEN_SECRET) return cleanSecretEnv(env.ADMIN_TOKEN_SECRET);
  if (env && env.OWNER_TOKEN_SECRET) return cleanSecretEnv(env.OWNER_TOKEN_SECRET);
  if (env && env.ADMIN_PASSCODE) return 'vts-admin-' + cleanSecretEnv(env.ADMIN_PASSCODE);
  if (env && env.ADMIN_PASSCODE_HASH) return 'vts-admin-hash-' + cleanSecretEnv(env.ADMIN_PASSCODE_HASH).toLowerCase();
  if (env && env.OWNER_PASSCODE) return 'vts-owner-' + cleanSecretEnv(env.OWNER_PASSCODE);

  if (env && env.REVIEWS_KV) {
    try {
      const existing = await env.REVIEWS_KV.get('admin_token_secret_v1');
      if (existing && existing.length >= 32) return existing;
      const arr = new Uint8Array(32);
      crypto.getRandomValues(arr);
      const created = [...arr].map(b => b.toString(16).padStart(2, '0')).join('');
      await env.REVIEWS_KV.put('admin_token_secret_v1', created);
      return created;
    } catch (_) {}
  }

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

async function hmacHex(secret, msg) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(msg));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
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

function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64) {
  const norm = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const bin = atob(norm);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

async function signAdminToken(env, username, exp) {
  const sec = await getSecret(env);
  const payload = toBase64Url(JSON.stringify({ u: username, role: 'admin', exp }));
  const sig = await hmacHex(sec, payload);
  return `${payload}.${sig}`;
}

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

function getAdminCookieToken(request) {
  const cookies = parseCookies(request.headers.get('cookie'));
  const tok = cookies[ADMIN_COOKIE_NAME] || '';
  return tok ? `Bearer ${tok}` : '';
}

function buildAdminCookieHeader(token, maxAgeSec = 4 * 60 * 60) {
  if (!token || maxAgeSec <= 0) {
    return `${ADMIN_COOKIE_NAME}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=None; Partitioned`;
  }
  return `${ADMIN_COOKIE_NAME}=${encodeURIComponent(String(token))}; Path=/; Max-Age=${maxAgeSec}; HttpOnly; Secure; SameSite=None; Partitioned`;
}

function isCookieAuthenticatedPost(request) {
  return !request.headers.get('authorization') && Boolean(getAdminCookieToken(request));
}

function verifyCookieCsrf(request) {
  const expectedHost = String(
    request.headers.get('x-forwarded-host') || request.headers.get('host') || new URL(request.url).host || ''
  ).split(',')[0].trim().toLowerCase();
  const origin = String(request.headers.get('origin') || '').trim();
  const hasCustomHeader = Boolean(cleanText(request.headers.get('x-requested-with') || '', 64));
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

async function verifyAdminToken(env, authHeader) {
  const m = String(authHeader || '').match(/^Bearer\s+([A-Za-z0-9_-]+)\.([a-f0-9]{64})$/i);
  if (!m) return null;
  const [, payload, sig] = m;
  const sec = await getSecret(env);
  const expected = await hmacHex(sec, payload);
  if (!safeEqual(sig.toLowerCase(), expected.toLowerCase())) return null;
  try {
    const obj = JSON.parse(fromBase64Url(payload));
    if (!obj || obj.role !== 'admin' || !Number.isFinite(Number(obj.exp)) || Date.now() > Number(obj.exp)) return null;
    return obj;
  } catch (_) {
    return null;
  }
}

async function verifyAdminRequest(env, request) {
  const authHeader = request.headers.get('authorization');
  if (authHeader) return verifyAdminToken(env, authHeader);
  return verifyAdminToken(env, getAdminCookieToken(request));
}

async function loadCred(env) {
  let cred = mem.cred;
  if (env && env.REVIEWS_KV) {
    try {
      const raw = await env.REVIEWS_KV.get('admin_cred_v1');
      if (raw) cred = JSON.parse(raw);
    } catch (_) {}
  }
  return cred;
}

function getEnvConfig(env, cred) {
  const envPass = env && env.ADMIN_PASSCODE
    ? cleanSecretEnv(env.ADMIN_PASSCODE)
    : ((env && env.OWNER_PASSCODE) ? cleanSecretEnv(env.OWNER_PASSCODE) : '');
  const envPassHash = env && env.ADMIN_PASSCODE_HASH
    ? cleanText(env.ADMIN_PASSCODE_HASH, 128).toLowerCase()
    : '';
  const hasEnvPasscode = Boolean(envPass || /^[a-f0-9]{64}$/.test(envPassHash));
  const hasKv = Boolean(env && env.REVIEWS_KV);
  const expectedUser = (env && env.ADMIN_USERNAME)
    ? (cleanText(env.ADMIN_USERNAME, 40).toLowerCase() || 'admin')
    : ((cred && cred.username) ? String(cred.username).toLowerCase() : 'admin');
  const authMode = hasEnvPasscode
    ? 'cloudflare_env'
    : (hasKv ? 'cloudflare_kv' : 'ephemeral_warning');
  const authSource = hasEnvPasscode
    ? 'cloudflare-env'
    : (hasKv ? 'cloudflare-kv' : 'cloudflare-unconfigured');
  return { envPass, envPassHash, hasEnvPasscode, hasKv, expectedUser, authMode, authSource };
}

export async function onRequestGet({ request, env }) {
  const cred = await loadCred(env);
  const cfg = getEnvConfig(env, cred);
  const tokenInfo = await verifyAdminRequest(env, request);
  return json({
    ok: true,
    runtime: 'cloudflare',
    username: tokenInfo ? (cfg.expectedUser || tokenInfo.u || 'admin') : '',
    hasEnvPasscode: cfg.hasEnvPasscode,
    hasKv: cfg.hasKv,
    authMode: cfg.authMode,
    authSource: cfg.authSource,
    cloudflareNeedsSetup: !cfg.hasEnvPasscode && !cfg.hasKv,
    claimed: cfg.hasEnvPasscode || Boolean(cred && cred.hash),
    authenticated: Boolean(tokenInfo),
    user: tokenInfo ? tokenInfo.u : null,
    tokenExp: tokenInfo ? tokenInfo.exp : null
  });
}

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return json({ error: 'Dữ liệu không hợp lệ.' }, 400);
    }

    if (body.action === 'logout') {
      if (isCookieAuthenticatedPost(request) && !verifyCookieCsrf(request)) {
        return json({ error: 'Yêu cầu không hợp lệ (CSRF).' }, 403);
      }
      return json({ ok: true }, 200, buildAdminCookieHeader('', 0));
    }

    const cred = await loadCred(env);
    const cfg = getEnvConfig(env, cred);

    if (!cfg.hasEnvPasscode && !cfg.hasKv) {
      return json({
        error: 'Chưa cấu hình tài khoản Quản trị trên Cloudflare Pages. Vui lòng thiết lập ADMIN_USERNAME, ADMIN_PASSCODE (Secret) và gắn REVIEWS_KV trong Cloudflare Dashboard → Settings → Variables and Secrets.'
      }, 503);
    }

    if (body.action === 'refresh') {
      if (isCookieAuthenticatedPost(request) && !verifyCookieCsrf(request)) {
        return json({ error: 'Yêu cầu không hợp lệ (CSRF).' }, 403);
      }
      const auth = await verifyAdminRequest(env, request);
      if (!auth) return json({ error: 'Phiên đăng nhập quản trị đã hết hạn hoặc không hợp lệ.' }, 401, buildAdminCookieHeader('', 0));
      const finalUser = cfg.expectedUser || auth.u || 'admin';
      const ttlSec = (Number(auth.exp) - Date.now()) > (4 * 60 * 60 * 1000) ? (30 * 24 * 60 * 60) : (4 * 60 * 60);
      const exp = Date.now() + ttlSec * 1000;
      const token = await signAdminToken(env, finalUser, exp);
      return json({
        ok: true,
        username: finalUser,
        token,
        expiresAt: exp,
        hasEnvPasscode: cfg.hasEnvPasscode,
        hasKv: cfg.hasKv,
        authMode: cfg.authMode,
        authSource: cfg.authSource
      }, 200, buildAdminCookieHeader(token, ttlSec));
    }

    if (body.action === 'change_pass') {
      if (isCookieAuthenticatedPost(request) && !verifyCookieCsrf(request)) {
        return json({ error: 'Yêu cầu không hợp lệ (CSRF).' }, 403);
      }
      const auth = await verifyAdminRequest(env, request);
      if (!auth) return json({ error: 'Cần đăng nhập quản trị để đổi mật khẩu.' }, 401);
      if (cfg.hasEnvPasscode) {
        return json({ error: 'Tài khoản quản trị đang được cấu hình trực tiếp trên Cloudflare (ADMIN_USERNAME / ADMIN_PASSCODE). Hãy thay đổi trong Cloudflare Pages → Settings → Variables and Secrets.' }, 400);
      }

      const cur = String(body.currentPasscode || '');
      const nextPass = String(body.newPasscode || '');
      if (cred && cred.salt && cred.hash) {
        const h = await pbkdf2Hex(cur, cred.salt);
        if (!safeEqual(h, cred.hash)) return json({ error: 'Mật khẩu hiện tại không chính xác.' }, 401);
      }
      const pwErr = validateStrongPassword(nextPass);
      if (pwErr) return json({ error: pwErr }, 400);
      const nextUser = cleanText(body.username || cfg.expectedUser, 40).toLowerCase() || 'admin';
      if (!/^[a-z0-9._-]{3,40}$/.test(nextUser)) return json({ error: 'Tên tài khoản không hợp lệ (3–40 ký tự a-z, 0-9, . _ -).' }, 400);

      const sArr = new Uint8Array(16);
      crypto.getRandomValues(sArr);
      const salt = [...sArr].map(b => b.toString(16).padStart(2, '0')).join('');
      const hash = await pbkdf2Hex(nextPass, salt);
      mem.cred = { username: nextUser, salt, hash };
      if (env && env.REVIEWS_KV) {
        await env.REVIEWS_KV.put('admin_cred_v1', JSON.stringify(mem.cred));
      }
      const exp = Date.now() + 4 * 60 * 60 * 1000;
      const token = await signAdminToken(env, nextUser, exp);
      return json({
        ok: true,
        username: nextUser,
        token,
        expiresAt: exp,
        authMode: cfg.authMode,
        authSource: cfg.authSource,
        hasEnvPasscode: cfg.hasEnvPasscode,
        hasKv: cfg.hasKv
      }, 200, buildAdminCookieHeader(token));
    }

    const inputUser = cleanText(body.username || 'admin', 40).toLowerCase();
    const pass = String(body.passcode || '');

    if (cfg.hasEnvPasscode) {
      if (inputUser !== cfg.expectedUser) {
        return json({ error: 'Tên tài khoản hoặc mật khẩu không chính xác.' }, 401);
      }
      const passHash = await sha256Hex(pass);
      const targetHash = /^[a-f0-9]{64}$/.test(cfg.envPassHash)
        ? cfg.envPassHash
        : await sha256Hex(cfg.envPass);
      if (!safeEqual(passHash, targetHash)) {
        return json({ error: 'Tên tài khoản hoặc mật khẩu không chính xác.' }, 401);
      }
    } else if (cred && cred.salt && cred.hash) {
      if (inputUser !== cfg.expectedUser) {
        return json({ error: 'Tên tài khoản hoặc mật khẩu không chính xác.' }, 401);
      }
      const h = await pbkdf2Hex(pass, cred.salt);
      if (!safeEqual(h, cred.hash)) {
        return json({ error: 'Tên tài khoản hoặc mật khẩu không chính xác.' }, 401);
      }
    } else {
      if (!/^[a-z0-9._-]{3,40}$/.test(inputUser)) {
        return json({ error: 'Tên tài khoản thiết lập lần đầu phải từ 3–40 ký tự (a-z, 0-9, . _ -).' }, 400);
      }
      const pwErr = validateStrongPassword(pass);
      if (pwErr) {
        return json({ error: pwErr }, 400);
      }
      const sArr = new Uint8Array(16);
      crypto.getRandomValues(sArr);
      const salt = [...sArr].map(b => b.toString(16).padStart(2, '0')).join('');
      const hash = await pbkdf2Hex(pass, salt);
      mem.cred = { username: inputUser, salt, hash };
      if (env && env.REVIEWS_KV) {
        await env.REVIEWS_KV.put('admin_cred_v1', JSON.stringify(mem.cred));
      }
    }

    const finalUser = cfg.hasEnvPasscode ? cfg.expectedUser : ((mem.cred && mem.cred.username) || cfg.expectedUser);
    const ttlSec = body.remember ? (30 * 24 * 60 * 60) : (4 * 60 * 60);
    const exp = Date.now() + ttlSec * 1000;
    const token = await signAdminToken(env, finalUser, exp);
    return json({
      ok: true,
      username: finalUser,
      token,
      expiresAt: exp,
      hasEnvPasscode: cfg.hasEnvPasscode,
      hasKv: cfg.hasKv,
      authMode: cfg.authMode,
      authSource: cfg.authSource
    }, 200, buildAdminCookieHeader(token, ttlSec));
  } catch {
    return json({ error: 'Yêu cầu xác thực không hợp lệ.' }, 400);
  }
}
