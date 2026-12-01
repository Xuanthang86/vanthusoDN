/* Cloudflare Pages Function cho /api/admin/ai
 * Hỗ trợ AI quản trị: tổng hợp góp ý, gợi ý nhận xét, soạn thảo/cập nhật chính sách, quy chuẩn, mẫu văn bản và trang hướng dẫn.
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

const cleanStr = (val, maxLen = 20000) =>
  String(val || '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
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
  const hasCustomHeader = Boolean(cleanStr(request.headers.get('x-requested-with') || '', 64));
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

function extractJson(text) {
  const s = String(text || '').trim();
  const fenced = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = (fenced ? fenced[1] : s).trim();
  const slice = candidate.match(/\{[\s\S]*\}/);
  return JSON.parse(slice ? slice[0] : candidate);
}

function buildAdminPrompts(task, input = {}) {
  const safeJson = (v, max = 14000) => {
    try { return cleanStr(JSON.stringify(v || {}), max); } catch { return '{}'; }
  };

  if (task === 'summarize_reviews') {
    const reviews = Array.isArray(input.reviews) ? input.reviews.slice(0, 150) : [];
    const ext = cleanStr(input.externalFeedback || '', 15000).trim();
    const goal = cleanStr(input.goal || 'Tổng hợp lỗi, điểm chưa thuận tiện và đề xuất nâng cấp ưu tiên cho website Văn thư số Đà Nẵng.', 1000).trim();
    const lines = reviews.map((r, i) => `#${i + 1} [${Number(r.stars) || 5}★]${Array.isArray(r.tags) && r.tags.length ? ' Tags: ' + r.tags.join(', ') : ''}${r.note ? ' Góp ý: ' + cleanStr(r.note, 400) : ''}`).join('\n');
    return {
      systemInstruction: 'Bạn là chuyên gia phân tích UX cho phần mềm hành chính công Văn thư số thành phố Đà Nẵng. Trả về duy nhất JSON hợp lệ gồm 5 khóa: overallScoreNote (string), keyStrengths (string[]), topIssues (string[]), actionPlan (string[]), summary (string).',
      contents: `Mục tiêu: ${goal}\n\n=== ĐÁNH GIÁ TRÊN WEBSITE (${reviews.length} lượt) ===\n${lines || '(Chưa có đánh giá)'}\n\n${ext ? '=== GÓP Ý BỔ SUNG ===\n' + ext : ''}`
    };
  }

  if (task === 'suggest_review_tags') {
    return {
      systemInstruction: 'Bạn là chuyên gia UX phần mềm hành chính công Việt Nam. Trả về duy nhất JSON gồm: positiveTags (string[], 6-8 nhãn 5-12 từ), improvementTags (string[], 6-8 nhãn 5-12 từ), summary (string).',
      contents: `Yêu cầu: ${cleanStr(input.goal || 'Gợi ý nhận xét sát thực tế phần mềm Văn thư số Đà Nẵng.', 1000)}\nHiện tại tích cực: ${safeJson(input.currentPos, 2000)}\nHiện tại cải thiện: ${safeJson(input.currentImp, 2000)}`
    };
  }

  if (task === 'draft_privacy') {
    return {
      systemInstruction: 'Bạn là chuyên gia pháp chế CNTT Việt Nam. Soạn/cập nhật Chính sách quyền riêng tư cho Văn thư số thành phố Đà Nẵng (xử lý cục bộ, không thu thập trái phép). Trả về duy nhất JSON (chỉ văn bản thuần, không HTML): badge (string), updatedDate (string dd/mm/yyyy), summaryNote (string), sections ([{heading, paragraphs[], bullets[]}]), contactNote (string), summary (string).',
      contents: `Yêu cầu: ${cleanStr(input.instruction || 'Cập nhật Chính sách quyền riêng tư chuẩn Microsoft Store.', 3000)}\nHiện tại: ${safeJson(input.currentPolicy, 10000)}`
    };
  }

  if (task === 'draft_kb_rule') {
    return {
      systemInstruction: 'Bạn là chuyên gia văn thư Việt Nam. Trả về duy nhất JSON (văn bản thuần) cho 1 thẻ Quy chuẩn văn bản: id, ico, group ("cq"|"dang"|"both"), kind ("rule"|"ref"), title, short, law, date, sections ([{num, title, rows: [[k, v]], ref}]), summary.',
      contents: `group=${input.group || 'cq'}, kind=${input.kind || 'rule'}\nYêu cầu: ${cleanStr(input.instruction || '', 6000)}\nThẻ hiện tại: ${safeJson(input.existingRule, 5000)}`
    };
  }

  if (task === 'draft_doc_template') {
    return {
      systemInstruction: 'Bạn là chuyên gia văn thư Việt Nam (NĐ 30/2020 & HD 05-HD/VPTW). Trả về duy nhất JSON (văn bản thuần) cho mẫu thông tin văn bản: ty (string), ccDefault (string), nd (string), nnDefault (string), guideNote (string), summary (string).',
      contents: `Khối: ${input.mode === 'dang' ? 'Đảng' : 'Chính quyền'} | Loại: ${cleanStr(input.docTypeName || 'Công văn', 80)} (${cleanStr(input.docType || 'CV', 16)})\nYêu cầu: ${cleanStr(input.instruction || '', 6000)}\nMẫu hiện tại: ${safeJson(input.currentTemplate, 5000)}`
    };
  }

  return {
    systemInstruction: 'Bạn là chuyên gia biên tập Tài liệu Hướng dẫn sử dụng Văn thư số thành phố Đà Nẵng. Trả về duy nhất JSON (văn bản thuần): sectionCode, title, pText, steps ([{title, desc}]), calloutTone ("tip"|"warn"|"law"), calloutTitle, calloutBody, summary.',
    contents: `Yêu cầu: ${cleanStr(input.instruction || '', 6000)}\nTrang hiện tại: ${safeJson(input.existingPage, 6000)}`
  };
}

async function callProviders(env, choice, prompts) {
  const tryGemini = async () => {
    if (!env || !env.GEMINI_API_KEY) return null;
    const model = env.GEMINI_MODEL || 'gemini-4-hydrogen';
    const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: prompts.systemInstruction }] },
        contents: [{ role: 'user', parts: [{ text: prompts.contents }] }],
        generationConfig: { responseMimeType: 'application/json' }
      })
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data?.error?.message || `Lỗi Gemini (${resp.status})`);
    return { parsed: extractJson(data?.candidates?.[0]?.content?.parts?.[0]?.text || ''), provider: `Google Gemini (${model})` };
  };

  const tryOpenAI = async () => {
    if (!env || !env.OPENAI_API_KEY) return null;
    const model = env.OPENAI_MODEL || 'gpt-4o-mini';
    const resp = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.OPENAI_API_KEY}` },
      body: JSON.stringify({ model, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: prompts.systemInstruction }, { role: 'user', content: prompts.contents }] })
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data?.error?.message || `Lỗi OpenAI (${resp.status})`);
    return { parsed: extractJson(data?.choices?.[0]?.message?.content || ''), provider: `ChatGPT (${model})` };
  };

  const tryFree = async () => {
    const resp = await fetch('https://text.pollinations.ai/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'openai', private: true, jsonMode: true, messages: [{ role: 'system', content: prompts.systemInstruction }, { role: 'user', content: prompts.contents }] })
    });
    const txt = await resp.text();
    if (!resp.ok) throw new Error(`AI tự động tạm bận (${resp.status}).`);
    return { parsed: extractJson(txt), provider: 'AI Tự động (Miễn phí)' };
  };

  const map = { gemini: tryGemini, openai: tryOpenAI, free_auto: tryFree };
  if (choice && choice !== 'auto' && map[choice]) {
    const res = await map[choice]();
    if (!res) throw new Error('Máy chủ chưa cấu hình khóa API cho nhà cung cấp AI đã chọn.');
    return res;
  }
  for (const fn of [tryGemini, tryOpenAI, tryFree]) {
    try {
      const res = await fn();
      if (res) return res;
    } catch (_) {}
  }
  throw new Error('Không thể kết nối AI quản trị lúc này.');
}

export async function onRequestPost({ request, env }) {
  try {
    if (isCookieAuthenticatedPost(request) && !verifyCookieCsrf(request)) {
      return json({ error: 'Yêu cầu không hợp lệ (CSRF).' }, 403);
    }
    const auth = await verifyAdminRequest(env, request);
    if (!auth) return json({ error: 'Cần đăng nhập quản trị để sử dụng Trợ lý AI quản trị.' }, 401);

    const body = await request.json();
    if (!body || typeof body !== 'object') return json({ error: 'Dữ liệu không hợp lệ.' }, 400);
    const task = cleanStr(body.task || '', 40);
    const allowed = ['summarize_reviews', 'suggest_review_tags', 'draft_privacy', 'draft_kb_rule', 'draft_doc_template', 'draft_manual_page'];
    if (!allowed.includes(task)) return json({ error: 'Tác vụ AI không hợp lệ.' }, 400);

    const input = body.input && typeof body.input === 'object' ? { ...body.input } : {};
    if ((task === 'summarize_reviews' || task === 'suggest_review_tags') && env && env.REVIEWS_KV) {
      try {
        const rawRv = await env.REVIEWS_KV.get('reviews_v1');
        const kvRv = rawRv ? JSON.parse(rawRv) : [];
        if (Array.isArray(kvRv)) input.reviews = [...kvRv, ...(Array.isArray(input.reviews) ? input.reviews : [])].slice(0, 150);
      } catch (_) {}
    }

    const prompts = buildAdminPrompts(task, input);
    const out = await callProviders(env, body.provider || 'auto', prompts);
    return json({ task, ...out.parsed, provider: out.provider });
  } catch (err) {
    return json({ error: cleanStr(err?.message || 'Không thể xử lý yêu cầu AI quản trị.', 300) }, 500);
  }
}
