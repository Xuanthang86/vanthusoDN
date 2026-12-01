/* Cloudflare Pages Function cho /api/site-config
 * Trả về cấu hình công khai đã được quản trị viên phát hành (không chứa thông tin nhạy cảm).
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

const cleanSecretEnv = val => String(val || '').replace(/[\r\n]+$/g, '');

async function getSecret(env) {
  if (env && env.ADMIN_TOKEN_SECRET) return cleanSecretEnv(env.ADMIN_TOKEN_SECRET);
  if (env && env.OWNER_TOKEN_SECRET) return cleanSecretEnv(env.OWNER_TOKEN_SECRET);
  if (env && env.ADMIN_PASSCODE) return 'vts-admin-' + cleanSecretEnv(env.ADMIN_PASSCODE);
  if (env && env.ADMIN_PASSCODE_HASH) return 'vts-admin-hash-' + cleanSecretEnv(env.ADMIN_PASSCODE_HASH).toLowerCase();
  if (env && env.OWNER_PASSCODE) return 'vts-owner-' + cleanSecretEnv(env.OWNER_PASSCODE);
  if (env && env.REVIEWS_KV) {
    try {
      const kvSec = await env.REVIEWS_KV.get('admin_token_secret_v1');
      if (kvSec) return kvSec;
    } catch (_) {}
  }
  return '';
}

async function hmacHex(secret, msg) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(msg));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function safeEqual(a, b) {
  const x = String(a || ''), y = String(b || '');
  if (x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return diff === 0;
}

function fromBase64Url(b64) {
  const norm = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const bin = atob(norm);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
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

function getAdminCookieToken(request) {
  const cookies = parseCookies(request.headers.get('cookie'));
  const tok = cookies[ADMIN_COOKIE_NAME] || '';
  return tok ? `Bearer ${tok}` : '';
}

async function verifyAdminToken(env, authHeader) {
  const m = String(authHeader || '').match(/^Bearer\s+([A-Za-z0-9_-]+)\.([a-f0-9]{64})$/i);
  if (!m) return null;
  const sec = await getSecret(env);
  if (!sec) return null;
  const [, payload, sig] = m;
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

export async function onRequestGet({ request, env }) {
  let siteConfig = {
    manual: { version: 1, updatedAt: null, changelog: '', data: null, draftData: null, draftUpdatedAt: null },
    reviewTags: null,
    kbRules: null,
    docTemplates: {},
    privacyPolicy: null
  };
  let feedbackConfig = {
    formUrl: '',
    qrImageUrl: '',
    title: 'Góp ý & Báo lỗi Văn thư số Đà Nẵng',
    note: ''
  };

  if (env && env.REVIEWS_KV) {
    try {
      const rawSite = await env.REVIEWS_KV.get('site_config_v1');
      if (rawSite) {
        const parsed = JSON.parse(rawSite);
        if (parsed && typeof parsed === 'object') siteConfig = { ...siteConfig, ...parsed };
      }
    } catch (_) {}
    try {
      const rawFb = await env.REVIEWS_KV.get('feedback_owner_config');
      if (rawFb) {
        const parsedFb = JSON.parse(rawFb);
        if (parsedFb && typeof parsedFb === 'object') {
          feedbackConfig = {
            formUrl: parsedFb.formUrl || '',
            qrImageUrl: parsedFb.qrImageUrl || '',
            title: parsedFb.title || feedbackConfig.title,
            note: parsedFb.note || ''
          };
        }
      }
    } catch (_) {}
  }

  const m = siteConfig.manual || { version: 1, updatedAt: null, changelog: '', data: null };
  const isAdmin = Boolean(await verifyAdminRequest(env, request));
  const out = {
    manual: {
      version: Number(m.version) || 1,
      updatedAt: m.updatedAt || null,
      changelog: m.changelog || '',
      data: m.data || null
    },
    reviewTags: siteConfig.reviewTags || null,
    kbRules: siteConfig.kbRules || null,
    docTemplates: siteConfig.docTemplates || {},
    privacyPolicy: siteConfig.privacyPolicy || null,
    feedbackConfig
  };
  if (isAdmin) {
    out.manualDraft = m.draftData || null;
    out.manualDraftUpdatedAt = m.draftUpdatedAt || null;
  }
  return json(out);
}
