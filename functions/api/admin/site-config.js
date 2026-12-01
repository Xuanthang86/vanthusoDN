/* Cloudflare Pages Function cho /api/admin/site-config
 * Lưu và phát hành cấu hình động toàn trang (Hướng dẫn, Quy chuẩn, Gợi ý đánh giá, Mẫu văn bản, Chính sách, Link/QR) từ tài khoản Quản trị.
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

const cleanCtrl = (val, maxLen) =>
  String(val || '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);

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

function isCookieAuthenticatedPost(request) {
  return !request.headers.get('authorization') && Boolean(getAdminCookieToken(request));
}

function verifyCookieCsrf(request) {
  const expectedHost = String(
    request.headers.get('x-forwarded-host') || request.headers.get('host') || new URL(request.url).host || ''
  ).split(',')[0].trim().toLowerCase();
  const origin = String(request.headers.get('origin') || '').trim();
  const hasCustomHeader = Boolean(cleanCtrl(request.headers.get('x-requested-with') || '', 64));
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
        blocks.push({ type: 'cover', badge: cleanCtrl(b.badge || '', 160), heading: cleanCtrl(b.heading || '', 220), sub: cleanCtrl(b.sub || '', 600), audience: cleanCtrl(b.audience || '', 400) });
      } else if (b.type === 'toc') {
        blocks.push({ type: 'toc', items: (Array.isArray(b.items) ? b.items : []).slice(0, 40).map(it => ({ code: cleanCtrl(it && it.code || '', 40), name: cleanCtrl(it && it.name || '', 240) })).filter(it => it.name) });
      } else if (b.type === 'h3') {
        blocks.push({ type: 'h3', text: cleanCtrl(b.text || '', 240) });
      } else if (b.type === 'p') {
        blocks.push({ type: 'p', html: sanitizeManualInline(b.html != null ? b.html : (b.text || ''), 5000) });
      } else if (b.type === 'callout') {
        blocks.push({ type: 'callout', tone: ['warn', 'law', 'tip'].includes(b.tone) ? b.tone : 'warn', title: cleanCtrl(b.title || 'LƯU Ý', 200), body: sanitizeManualInline(b.body || '', 5000) });
      } else if (b.type === 'steps') {
        blocks.push({ type: 'steps', items: (Array.isArray(b.items) ? b.items : []).slice(0, 20).map(st => ({ title: cleanCtrl(st && st.title || '', 180), desc: sanitizeManualInline(st && st.desc || '', 2500) })).filter(st => st.title || st.desc) });
      } else if (b.type === 'figure') {
        const figId = cleanCtrl(b.figId || '', 40);
        if (!/^fig-[a-z0-9-]+$/i.test(figId)) continue;
        blocks.push({ type: 'figure', figId, caption: cleanCtrl(b.caption || '', 400), legends: (Array.isArray(b.legends) ? b.legends : []).slice(0, 12).map((lg, li) => ({ n: Number(lg && lg.n) || (li + 1), label: cleanCtrl(lg && lg.label || '', 120), detail: cleanCtrl(lg && lg.detail || '', 600) })) });
      } else if (b.type === 'table') {
        blocks.push({
          type: 'table',
          headers: (Array.isArray(b.headers) ? b.headers : []).slice(0, 8).map(h => cleanCtrl(h, 120)),
          rows: (Array.isArray(b.rows) ? b.rows : []).slice(0, 30).map(r => (Array.isArray(r) ? r : []).slice(0, 8).map(c => sanitizeManualInline(c, 1200)))
        });
      }
    }
    pages.push({ id: cleanCtrl(pg.id || `page-${pages.length + 1}`, 80), sectionCode: cleanCtrl(pg.sectionCode || `PHẦN ${pages.length + 1}`, 80), title: cleanCtrl(pg.title || 'NỘI DUNG HƯỚNG DẪN', 220), blocks });
  }
  return pages.length ? { meta, pages } : null;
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

export async function onRequestPost({ request, env }) {
  try {
    if (isCookieAuthenticatedPost(request) && !verifyCookieCsrf(request)) {
      return json({ error: 'Yêu cầu không hợp lệ (CSRF).' }, 403);
    }
    const auth = await verifyAdminRequest(env, request);
    if (!auth) return json({ error: 'Phiên đăng nhập quản trị đã hết hạn hoặc không hợp lệ.' }, 401);

    const body = await request.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return json({ error: 'Dữ liệu cập nhật không hợp lệ.' }, 400);
    }

    let state = {
      manual: { version: 1, updatedAt: null, changelog: '', data: null },
      reviewTags: null,
      kbRules: null,
      docTemplates: {},
      privacyPolicy: null
    };
    if (env && env.REVIEWS_KV) {
      try {
        const raw = await env.REVIEWS_KV.get('site_config_v1');
        if (raw) state = { ...state, ...JSON.parse(raw) };
      } catch (_) {}
    }

    const section = cleanCtrl(body.section || '', 40);
    if (section === 'manual') {
      const clean = sanitizeManualPayload(body.payload);
      if (!clean) return json({ error: 'Cấu trúc tài liệu hướng dẫn không hợp lệ.' }, 400);
      const prev = state.manual || { version: 1, updatedAt: null, changelog: '', data: null };
      const curVer = Number(prev.version) || 1;
      const isPublish = body.publish !== false;
      if (isPublish) {
        state.manual = {
          version: curVer + 1,
          updatedAt: new Date().toISOString(),
          changelog: cleanCtrl(body.changelog || clean.meta.version || 'Phát hành bản hướng dẫn mới', 240),
          data: clean,
          draftData: null,
          draftUpdatedAt: null
        };
      } else {
        state.manual = {
          version: curVer,
          updatedAt: prev.updatedAt || null,
          changelog: prev.changelog || '',
          data: prev.data || null,
          draftData: clean,
          draftUpdatedAt: new Date().toISOString()
        };
      }
      if (env && env.REVIEWS_KV) await env.REVIEWS_KV.put('site_config_v1', JSON.stringify(state));
      return json({
        ok: true,
        published: isPublish,
        manual: {
          version: state.manual.version,
          updatedAt: state.manual.updatedAt,
          changelog: state.manual.changelog,
          data: state.manual.data
        },
        manualDraft: state.manual.draftData || null,
        manualDraftUpdatedAt: state.manual.draftUpdatedAt || null
      });
    }

    if (section === 'reset_manual') {
      const curVer = Number(state.manual && state.manual.version) || 1;
      state.manual = {
        version: curVer + 1,
        updatedAt: new Date().toISOString(),
        changelog: 'Khôi phục tài liệu hướng dẫn bản chuẩn',
        data: null,
        draftData: null,
        draftUpdatedAt: null
      };
      if (env && env.REVIEWS_KV) await env.REVIEWS_KV.put('site_config_v1', JSON.stringify(state));
      return json({
        ok: true,
        published: true,
        manual: {
          version: state.manual.version,
          updatedAt: state.manual.updatedAt,
          changelog: state.manual.changelog,
          data: null
        },
        manualDraft: null,
        manualDraftUpdatedAt: null
      });
    }

    if (section === 'reviewTags') {
      if (body.payload === null) {
        state.reviewTags = null;
      } else {
        const pos = (Array.isArray(body.payload?.pos) ? body.payload.pos : []).map(x => cleanCtrl(x, 120)).filter(Boolean).slice(0, 25);
        const imp = (Array.isArray(body.payload?.imp) ? body.payload.imp : []).map(x => cleanCtrl(x, 120)).filter(Boolean).slice(0, 25);
        if (!pos.length && !imp.length) return json({ error: 'Danh sách gợi ý nhận xét không hợp lệ.' }, 400);
        state.reviewTags = { pos, imp, updatedAt: new Date().toISOString() };
      }
      if (env && env.REVIEWS_KV) await env.REVIEWS_KV.put('site_config_v1', JSON.stringify(state));
      return json({ ok: true, reviewTags: state.reviewTags });
    }

    if (section === 'kbRules') {
      if (body.payload === null) {
        state.kbRules = null;
      } else if (!Array.isArray(body.payload)) {
        return json({ error: 'Danh sách Quy chuẩn văn bản không hợp lệ.' }, 400);
      } else {
        state.kbRules = body.payload.slice(0, 80).map((it, idx) => ({
          id: cleanCtrl(it?.id || `kb-${idx + 1}`, 64).replace(/[^A-Za-z0-9_-]/g, '-'),
          ico: cleanCtrl(it?.ico || '📋', 8) || '📋',
          group: ['cq', 'dang', 'both'].includes(it?.group) ? it.group : 'cq',
          kind: it?.kind === 'ref' ? 'ref' : 'rule',
          title: cleanCtrl(it?.title || '', 160),
          short: cleanCtrl(it?.short || '', 320),
          law: cleanCtrl(it?.law || '', 160),
          date: cleanCtrl(it?.date || '', 60),
          sections: (Array.isArray(it?.sections) ? it.sections : []).slice(0, 15).map((s, si) => ({
            num: cleanCtrl(s?.num || String(si + 1).padStart(2, '0'), 16),
            title: cleanCtrl(s?.title || '', 160),
            rows: (Array.isArray(s?.rows) ? s.rows : []).slice(0, 25).map(r => [cleanCtrl(r?.[0], 120), cleanCtrl(r?.[1], 600)]).filter(r => r[0] || r[1]),
            ref: cleanCtrl(s?.ref || '', 220)
          }))
        })).filter(it => it.title);
      }
      if (env && env.REVIEWS_KV) await env.REVIEWS_KV.put('site_config_v1', JSON.stringify(state));
      return json({ ok: true, kbRules: state.kbRules });
    }

    if (section === 'docTemplates') {
      const out = {};
      for (const [k, val] of Object.entries(body.payload || {}).slice(0, 50)) {
        if (!/^(?:nn|dang):[A-Za-zÀ-ỹ0-9_]{1,12}$/.test(k) || !val || typeof val !== 'object') continue;
        const item = {
          ty: cleanCtrl(val.ty || '', 300),
          ccDefault: cleanCtrl(val.ccDefault || '', 2500),
          nd: cleanCtrl(val.nd || '', 10000),
          nnDefault: cleanCtrl(val.nnDefault || '', 1200),
          guideNote: cleanCtrl(val.guideNote || '', 600),
          updatedAt: new Date().toISOString()
        };
        if (item.ty || item.ccDefault || item.nd || item.nnDefault || item.guideNote) out[k] = item;
      }
      state.docTemplates = out;
      if (env && env.REVIEWS_KV) await env.REVIEWS_KV.put('site_config_v1', JSON.stringify(state));
      return json({ ok: true, docTemplates: state.docTemplates });
    }

    if (section === 'privacyPolicy') {
      if (body.payload === null) {
        state.privacyPolicy = null;
      } else {
        const sections = (Array.isArray(body.payload?.sections) ? body.payload.sections : []).slice(0, 20).map(s => ({
          heading: cleanCtrl(s?.heading || '', 200),
          paragraphs: (Array.isArray(s?.paragraphs) ? s.paragraphs : []).slice(0, 12).map(p => cleanCtrl(p, 2000)).filter(Boolean),
          bullets: (Array.isArray(s?.bullets) ? s.bullets : []).slice(0, 20).map(b => cleanCtrl(b, 2000)).filter(Boolean)
        })).filter(s => s.heading || s.paragraphs.length || s.bullets.length);
        if (!sections.length) return json({ error: 'Nội dung Chính sách quyền riêng tư không hợp lệ.' }, 400);
        state.privacyPolicy = {
          badge: cleanCtrl(body.payload?.badge || '🔒 Xử lý cục bộ trên thiết bị · Không thu thập trái phép nội dung văn bản', 220),
          updatedDate: cleanCtrl(body.payload?.updatedDate || new Date().toLocaleDateString('vi-VN'), 40),
          summaryNote: cleanCtrl(body.payload?.summaryNote || '', 2000),
          sections,
          contactNote: cleanCtrl(body.payload?.contactNote || '', 1000),
          updatedAt: new Date().toISOString()
        };
      }
      if (env && env.REVIEWS_KV) await env.REVIEWS_KV.put('site_config_v1', JSON.stringify(state));
      return json({ ok: true, privacyPolicy: state.privacyPolicy });
    }

    if (section === 'feedbackConfig') {
      const p = body.payload || {};
      const formUrl = validateHttpUrl(p.formUrl || '');
      if (formUrl === null) return json({ error: 'Link form góp ý không hợp lệ.' }, 400);
      const qrImageUrl = validateQrUrl(p.qrImageUrl || '');
      if (qrImageUrl === null) return json({ error: 'Ảnh QR không hợp lệ.' }, 400);
      const nextFb = { formUrl, qrImageUrl, title: cleanCtrl(p.title || 'Góp ý & Báo lỗi Văn thư số Đà Nẵng', 140), note: cleanCtrl(p.note || '', 300), updatedAt: new Date().toISOString() };
      if (env && env.REVIEWS_KV) await env.REVIEWS_KV.put('feedback_owner_config', JSON.stringify(nextFb));
      return json({ ok: true, feedbackConfig: nextFb });
    }

    return json({ error: 'Mục cấu hình quản trị không được hỗ trợ.' }, 400);
  } catch {
    return json({ error: 'Không thể lưu cấu hình quản trị.' }, 400);
  }
}
