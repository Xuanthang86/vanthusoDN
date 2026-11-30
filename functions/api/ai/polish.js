/* Cloudflare Pages Function cho /api/ai/polish
 * Hỗ trợ nhiều công cụ AI thông qua biến môi trường trên Cloudflare Pages:
 * - Google Gemini (GEMINI_API_KEY)
 * - ChatGPT / OpenAI (OPENAI_API_KEY)
 * - Claude / Anthropic (ANTHROPIC_API_KEY)
 * - Groq (GROQ_API_KEY)
 * - Cloudflare Workers AI (binding AI)
 */
const ALLOWED_ORIGINS = new Set([
  'https://vanthuso.xuanthang.io.vn',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:8787',
  'http://localhost:8787'
]);

function corsHeaders(request) {
  const origin = request?.headers?.get('origin') || '';
  const reqOrigin = request?.url ? new URL(request.url).origin : '';
  const allow = origin && (origin === reqOrigin || ALLOWED_ORIGINS.has(origin)) ? origin : reqOrigin;
  const h = {
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'content-type',
    'vary': 'Origin',
    'x-content-type-options': 'nosniff'
  };
  if (allow) h['access-control-allow-origin'] = allow;
  return h;
}

const json = (data, status = 200, request = null) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...corsHeaders(request)
    }
  });

function cleanStr(val, maxLen = 40000) {
  return String(val || '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .slice(0, maxLen);
}

function sanitizeErrorMsg(msg) {
  return String(msg || 'Không thể xử lý yêu cầu AI.')
    .replace(/\b(AIza[0-9A-Za-z_-]{20,}|sk-[A-Za-z0-9_-]{16,}|gsk_[A-Za-z0-9_-]{16,})\b/g, '[REDACTED_KEY]')
    .slice(0, 320);
}

function redactSensitiveText(input, state = { counters: { email: 0, phone: 0, id: 0, bank: 0, tax: 0, dob: 0 } }) {
  let text = cleanStr(input, 45000);
  if (!text) return { text: '', count: 0, types: [] };
  const c = state.counters;
  const hitTypes = new Set();

  text = text.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, () => {
    c.email += 1;
    hitTypes.add('Email');
    return `[EMAIL_${c.email}]`;
  });

  text = text.replace(/((?:CCCD|CMND|căn cước(?:\s+công dân)?|chứng minh(?:\s+nhân dân)?|số định danh|hộ chiếu)\s*(?:số|:)?\s*)([A-Z]?\d[\d.\s-]{7,14}\d)/gi, (_m, pre) => {
    c.id += 1;
    hitTypes.add('CCCD/CMND');
    return `${pre}[CCCD_${c.id}]`;
  });
  text = text.replace(/\b0\d{11}\b/g, () => {
    c.id += 1;
    hitTypes.add('CCCD/CMND');
    return `[CCCD_${c.id}]`;
  });

  text = text.replace(/((?:STK|số tài khoản|tài khoản(?:\s+ngân hàng)?)\s*(?:số|:)?\s*)(\d[\d.\s-]{6,18}\d)/gi, (_m, pre) => {
    c.bank += 1;
    hitTypes.add('Số tài khoản');
    return `${pre}[STK_${c.bank}]`;
  });
  text = text.replace(/((?:MST|mã số thuế)\s*(?:số|:)?\s*)(\d{10}(?:-\d{3})?)/gi, (_m, pre) => {
    c.tax += 1;
    hitTypes.add('Mã số thuế');
    return `${pre}[MST_${c.tax}]`;
  });

  text = text.replace(/(?:\+84|(?<![\d.])0)(?:3|5|7|8|9|2\d)(?:[.\s-]?\d){7,9}\b/g, () => {
    c.phone += 1;
    hitTypes.add('SĐT');
    return `[SĐT_${c.phone}]`;
  });

  text = text.replace(/((?:sinh ngày|ngày sinh)\s*(?::)?\s*)(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4})/gi, (_m, pre) => {
    c.dob += 1;
    hitTypes.add('Ngày sinh');
    return `${pre}[NGÀY_SINH_${c.dob}]`;
  });

  const total = c.email + c.phone + c.id + c.bank + c.tax + c.dob;
  return { text, count: total, types: [...hitTypes] };
}

export async function onRequestOptions({ request }) {
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}

export async function onRequestGet({ request, env }) {
  return json({
    providers: {
      free_auto: true,
      gemini: Boolean(env && env.GEMINI_API_KEY),
      openai: Boolean(env && env.OPENAI_API_KEY),
      claude: Boolean(env && env.ANTHROPIC_API_KEY),
      groq: Boolean(env && env.GROQ_API_KEY),
      workers_ai: Boolean(env && env.AI)
    }
  }, 200, request);
}

function buildPrompts({ mode = 'nn', docType = 'CV', docTypeName = 'Công văn', orgName = '', editStyle = 'polish', rawInfo = '', currentDraft = {}, strictSources = false, sources = [], userPrompt = '', redactPII = false }) {
  const isState = mode !== 'dang';
  const redactState = { counters: { email: 0, phone: 0, id: 0, bank: 0, tax: 0, dob: 0 } };
  const redactTypes = new Set();
  const maybeMask = (s, maxLen) => {
    const clean = cleanStr(s, maxLen);
    if (!redactPII || !clean) return clean;
    const r = redactSensitiveText(clean, redactState);
    r.types.forEach(t => redactTypes.add(t));
    return r.text;
  };

  const safeRawInfo = maybeMask(rawInfo, 15000);
  const safeUserPrompt = maybeMask(userPrompt, 6000);
  const safeDraft = {
    ty: maybeMask(currentDraft?.ty || '', 500),
    cc: maybeMask(currentDraft?.cc || '', 4000),
    nd: maybeMask(currentDraft?.nd || '', 15000)
  };
  const piiRule = redactPII
    ? 'BẢO MẬT ĐỊNH DANH: Dữ liệu đã được ẩn/khử định danh thành các thẻ như [CCCD_1], [SĐT_1], [EMAIL_1], [STK_1], [MST_1], [NGÀY_SINH_1]. Hãy GIỮ NGUYÊN các thẻ này đúng nguyên văn trong kết quả.'
    : '';

  if (strictSources && Array.isArray(sources) && sources.length > 0) {
    const sourceBlocks = sources
      .map((s, idx) => `--- [Nguồn ${idx + 1}: ${cleanStr(s.title || `Tài liệu ${idx + 1}`, 160).trim()}] ---\n${maybeMask(s.content || '', 40000).trim()}`)
      .join('\n\n');

    const systemInstruction = [
      'Bạn là chuyên gia văn thư - lưu trữ và tổng hợp báo cáo hành chính Việt Nam theo mô hình tài liệu khép kín, am hiểu Nghị định 30/2020/NĐ-CP (Khối Chính quyền) và Hướng dẫn 05-HD/VPTW (Khối Đảng).',
      `Chế độ hiện tại: ${isState ? "Khối Chính quyền (NĐ 30/2020/NĐ-CP) - BẮT BUỘC viết 'Ủy'/'ủy'." : "Khối Đảng (HD 05-HD/VPTW) - BẮT BUỘC viết 'Uỷ'/'uỷ', trích yếu viết thường chữ cái đầu."}`,
      `Loại văn bản mục tiêu: ${docTypeName} (mã ${docType}).`,
      orgName ? `Cơ quan ban hành: ${orgName}.` : '',
      piiRule,
      'NGUYÊN TẮC BẢO MẬT & BÁM SÁT NGUỒN TUYỆT ĐỐI:',
      '1. CHỈ ĐƯỢC PHÉP đọc, tổng hợp, trích xuất dữ liệu từ CÁC NGUỒN TÀI LIỆU do người dùng cung cấp bên dưới.',
      '2. TUYỆT ĐỐI KHÔNG tự bịa đặt số liệu, ngày tháng, tên đơn vị, văn bản quy phạm hoặc thông tin ngoài nguồn.',
      "3. Nếu yêu cầu hỏi về chi tiết không có trong nguồn, ghi rõ '(Chưa có dữ liệu trong nguồn tài liệu đã cung cấp)' hoặc dùng '…'.",
      "4. Phần 'nd': đúng bố cục thể thức văn bản đang chọn, không chứa Quốc hiệu/Số/Nơi nhận/Chữ ký, kết thúc bằng './.'. Gắn tham chiếu [Nguồn 1], [Nguồn 2] khi trích dẫn số liệu/nội dung.",
      '5. Trả về duy nhất JSON hợp lệ gồm 4 khóa: ty (string), cc (string[]), nd (string), summary (string).'
    ].filter(Boolean).join('\n');

    const contents = [
      '=== KHO NGUỒN TÀI LIỆU ĐƯỢC PHÉP SỬ DỤNG ===',
      sourceBlocks,
      '=== YÊU CẦU SOẠN THẢO / BÁO CÁO CỦA NGƯỜI DÙNG ===',
      String(safeUserPrompt || safeRawInfo || `Hãy tổng hợp và soạn thảo ${docTypeName} chỉ dựa trên các nguồn tài liệu trên.`).trim()
    ].join('\n\n');

    const redactedCount = Object.values(redactState.counters).reduce((a, b) => a + b, 0);
    return { systemInstruction, contents, redactedCount, redactedTypes: [...redactTypes] };
  }

  const styleDesc =
    editStyle === 'draft'
      ? 'Chuyển hóa các ghi chú thô / thông tin gốc thành văn bản hành chính hoàn chỉnh, chia mục hợp lý theo loại văn bản.'
      : editStyle === 'concise'
      ? 'Rút gọn câu từ thật cô đọng, súc tích, bỏ hoàn toàn từ ngữ rườm rà và ý trùng lặp nhưng vẫn giữ đủ nội dung chính.'
      : 'Biên tập lại câu từ cho suôn mượt, mạch lạc, chuẩn văn phong hành chính, gộp và loại bỏ mọi câu/ý bị lặp lại.';

  const systemInstruction = [
    'Bạn là chuyên gia văn thư - lưu trữ hành chính Việt Nam, am hiểu sâu Nghị định 30/2020/NĐ-CP (Khối Chính quyền) và Hướng dẫn 05-HD/VPTW (Khối Đảng).',
    `Chế độ hiện tại: ${isState ? "Khối Chính quyền (NĐ 30/2020/NĐ-CP) - BẮT BUỘC viết 'Ủy'/'ủy'." : "Khối Đảng (HD 05-HD/VPTW) - BẮT BUỘC viết 'Uỷ'/'uỷ', trích yếu viết thường chữ cái đầu."}`,
    `Loại văn bản đang soạn: ${docTypeName} (mã ${docType}).`,
    orgName ? `Cơ quan ban hành: ${orgName}.` : '',
    piiRule,
    `Yêu cầu biên tập: ${styleDesc}`,
    'Nguyên tắc: văn phong hành chính công vụ Việt Nam, câu từ suôn mượt, gọn gàng, không lặp nội dung; giữ nguyên số liệu/ngày tháng/tên riêng gốc; không đưa Quốc hiệu/Số/Nơi nhận/Chữ ký vào phần nd; kết thúc nd bằng ./.',
    'Trả về duy nhất JSON hợp lệ gồm 4 khóa: ty (string), cc (string[]), nd (string), summary (string).'
  ].filter(Boolean).join('\n');

  const parts = [];
  if (safeRawInfo && safeRawInfo.trim()) parts.push('=== THÔNG TIN GỐC ===\n' + safeRawInfo.trim());
  if (safeDraft.ty || safeDraft.cc || safeDraft.nd) {
    parts.push(
      '=== BẢN NHÁP HIỆN CÓ ===\n' +
        (safeDraft.ty ? `Trích yếu: ${safeDraft.ty}\n` : '') +
        (safeDraft.cc ? `Căn cứ:\n${safeDraft.cc}\n` : '') +
        (safeDraft.nd ? `Nội dung:\n${safeDraft.nd}` : '')
    );
  }
  if (!parts.length) parts.push(`Hãy gợi ý nội dung mẫu hoàn chỉnh cho loại văn bản ${docTypeName}.`);

  const redactedCount = Object.values(redactState.counters).reduce((a, b) => a + b, 0);
  return { systemInstruction, contents: parts.join('\n\n'), redactedCount, redactedTypes: [...redactTypes] };
}

function normalizeOut(parsed, provider) {
  return {
    ty: String(parsed.ty || '').trim(),
    cc: Array.isArray(parsed.cc) ? parsed.cc.map(x => String(x).trim()).filter(Boolean) : [],
    nd: String(parsed.nd || '').trim(),
    summary: String(parsed.summary || '').trim(),
    provider
  };
}

function extractJson(text) {
  const s = String(text || '').trim();
  const fenced = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = (fenced ? fenced[1] : s).trim();
  const slice = candidate.match(/\{[\s\S]*\}/);
  return JSON.parse(slice ? slice[0] : candidate);
}

async function runGemini(env, { systemInstruction, contents }) {
  if (!env || !env.GEMINI_API_KEY) return null;
  const models = [env.GEMINI_MODEL || 'gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
  let lastStatus = 500;
  let lastData = null;
  for (const model of models) {
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: 'user', parts: [{ text: contents }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: 'OBJECT',
              properties: {
                ty: { type: 'STRING' },
                cc: { type: 'ARRAY', items: { type: 'STRING' } },
                nd: { type: 'STRING' },
                summary: { type: 'STRING' }
              },
              required: ['ty', 'cc', 'nd', 'summary']
            }
          }
        })
      }
    );
    const data = await resp.json();
    if (resp.ok) {
      const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return { ok: true, data: normalizeOut(extractJson(txt), `Google Gemini (${model})`) };
    }
    lastStatus = resp.status;
    lastData = data;
    if (resp.status !== 404) break;
  }
  return { ok: false, status: lastStatus, error: sanitizeErrorMsg(lastData?.error?.message || `Lỗi Gemini API (${lastStatus}).`) };
}

async function runOpenAI(env, { systemInstruction, contents }) {
  if (!env || !env.OPENAI_API_KEY) return null;
  const model = env.OPENAI_MODEL || 'gpt-4o-mini';
  const resp = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: contents }
      ]
    })
  });
  const data = await resp.json();
  if (!resp.ok) {
    return { ok: false, status: resp.status, error: sanitizeErrorMsg(data?.error?.message || `Lỗi ChatGPT / OpenAI (${resp.status}).`) };
  }
  const txt = data?.choices?.[0]?.message?.content || '';
  return { ok: true, data: normalizeOut(extractJson(txt), `ChatGPT (${model})`) };
}

async function runClaude(env, { systemInstruction, contents }) {
  if (!env || !env.ANTHROPIC_API_KEY) return null;
  const model = env.ANTHROPIC_MODEL || 'claude-3-5-haiku-latest';
  const resp = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      system: systemInstruction,
      messages: [{ role: 'user', content: contents }]
    })
  });
  const data = await resp.json();
  if (!resp.ok) {
    return { ok: false, status: resp.status, error: sanitizeErrorMsg(data?.error?.message || `Lỗi Claude / Anthropic (${resp.status}).`) };
  }
  const txt = (data?.content || []).map(b => b?.text || '').join('');
  return { ok: true, data: normalizeOut(extractJson(txt), `Claude (${model})`) };
}

async function runGroq(env, { systemInstruction, contents }) {
  if (!env || !env.GROQ_API_KEY) return null;
  const resp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.GROQ_API_KEY}`
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: contents }
      ]
    })
  });
  const data = await resp.json();
  if (!resp.ok) {
    return { ok: false, status: resp.status, error: sanitizeErrorMsg(data?.error?.message || `Lỗi Groq API (${resp.status}).`) };
  }
  const txt = data?.choices?.[0]?.message?.content || '';
  return { ok: true, data: normalizeOut(extractJson(txt), 'Groq Llama 3.3') };
}

async function runWorkersAI(env, { systemInstruction, contents }) {
  if (!env || !env.AI) return null;
  const out = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
    messages: [
      { role: 'system', content: systemInstruction },
      { role: 'user', content: contents }
    ]
  });
  const txt = out?.response || '';
  return { ok: true, data: normalizeOut(extractJson(txt), 'Cloudflare Workers AI') };
}

async function runPollinationsFree(_env, { systemInstruction, contents }) {
  const resp = await fetch('https://text.pollinations.ai/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'openai',
      private: true,
      jsonMode: true,
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: contents }
      ]
    })
  });
  const txt = await resp.text();
  if (!resp.ok) {
    let msg = `AI miễn phí đang tạm bận (${resp.status}).`;
    try {
      const parsed = JSON.parse(txt);
      if (parsed?.error?.code === 'FREE_LIMIT') {
        msg = 'AI tự động đang tạm giới hạn lượt liên tiếp. Hãy thử lại sau ít giây hoặc kết nối công cụ AI trực tiếp trên trang.';
      } else if (parsed?.error?.message) {
        msg = sanitizeErrorMsg(parsed.error.message);
      }
    } catch (_) {}
    return { ok: false, status: resp.status === 402 ? 429 : resp.status, error: msg };
  }
  return { ok: true, data: normalizeOut(extractJson(txt), 'AI Tự động (Miễn phí)') };
}

export async function onRequestPost({ request, env }) {
  try {
    const cl = Number(request.headers.get('content-length') || 0);
    if (cl > 512000) {
      return json({ error: 'Dữ liệu gửi lên vượt quá giới hạn cho phép (512 KB).' }, 413, request);
    }
    const body = await request.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return json({ error: 'Dữ liệu yêu cầu không hợp lệ.' }, 400, request);
    }

    const mode = body.mode === 'dang' ? 'dang' : 'nn';
    const docType = cleanStr(body.docType || 'CV', 16) || 'CV';
    const docTypeName = cleanStr(body.docTypeName || 'Công văn', 80) || 'Công văn';
    const orgName = cleanStr(body.orgName || '', 200);
    const editStyle = ['polish', 'draft', 'concise'].includes(body.editStyle) ? body.editStyle : 'polish';
    const choice = ['auto', 'free_auto', 'gemini', 'openai', 'claude', 'groq', 'workers_ai'].includes(body.provider) ? body.provider : 'auto';
    const rawInfo = typeof body.rawInfo === 'string' ? cleanStr(body.rawInfo, 15000) : '';
    const currentDraft = (body.currentDraft && typeof body.currentDraft === 'object') ? {
      ty: typeof body.currentDraft.ty === 'string' ? cleanStr(body.currentDraft.ty, 500) : '',
      cc: typeof body.currentDraft.cc === 'string' ? cleanStr(body.currentDraft.cc, 4000) : '',
      nd: typeof body.currentDraft.nd === 'string' ? cleanStr(body.currentDraft.nd, 15000) : ''
    } : {};
    const strictSources = Boolean(body.strictSources);
    const redactPII = Boolean(body.redactPII);
    const userPrompt = typeof body.userPrompt === 'string' ? cleanStr(body.userPrompt, 6000) : '';
    const sources = [];
    if (strictSources && Array.isArray(body.sources)) {
      let totalChars = 0;
      for (const src of body.sources.slice(0, 12)) {
        if (!src || typeof src !== 'object') continue;
        const title = typeof src.title === 'string' ? cleanStr(src.title, 160).trim() : 'Tài liệu';
        const content = typeof src.content === 'string' ? cleanStr(src.content, 40000).trim() : '';
        if (!content) continue;
        if (totalChars + content.length > 160000) break;
        totalChars += content.length;
        sources.push({ title, content });
      }
    }

    if (strictSources) {
      if (!sources.length) {
        return json({ error: 'Vui lòng cung cấp ít nhất 1 nguồn tài liệu để AI soạn thảo.' }, 400, request);
      }
      if (!userPrompt.trim() && !rawInfo.trim()) {
        return json({ error: 'Vui lòng nhập yêu cầu soạn thảo / báo cáo từ nguồn tài liệu.' }, 400, request);
      }
    } else if (!rawInfo.trim() && !currentDraft.nd.trim() && !currentDraft.ty.trim()) {
      return json({ error: 'Vui lòng nhập thông tin gốc hoặc nội dung nháp để AI biên tập.' }, 400, request);
    }

    const prompts = buildPrompts({ mode, docType, docTypeName, orgName, editStyle, rawInfo, currentDraft, strictSources, sources, userPrompt, redactPII });

    const map = {
      gemini: { fn: runGemini, envHint: 'GEMINI_API_KEY (Google Gemini)' },
      openai: { fn: runOpenAI, envHint: 'OPENAI_API_KEY (ChatGPT / OpenAI)' },
      claude: { fn: runClaude, envHint: 'ANTHROPIC_API_KEY (Claude / Anthropic)' },
      groq: { fn: runGroq, envHint: 'GROQ_API_KEY (Groq)' },
      workers_ai: { fn: runWorkersAI, envHint: 'binding Workers AI tên AI' },
      free_auto: { fn: runPollinationsFree, envHint: 'AI Tự động' }
    };

    if (choice !== 'auto') {
      const target = map[choice];
      const res = await target.fn(env, prompts);
      if (!res) {
        return json(
          { error: `Máy chủ chưa cấu hình ${target.envHint}. Hãy kết nối công cụ AI trực tiếp trên trang hoặc chọn AI Tự động.` },
          503,
          request
        );
      }
      return res.ok
        ? json({ ...res.data, redactedCount: prompts.redactedCount || 0, redactedTypes: prompts.redactedTypes || [] }, 200, request)
        : json({ error: res.error }, res.status, request);
    }

    for (const k of ['gemini', 'openai', 'claude', 'groq', 'workers_ai', 'free_auto']) {
      const res = await map[k].fn(env, prompts);
      if (res) {
        return res.ok
          ? json({ ...res.data, redactedCount: prompts.redactedCount || 0, redactedTypes: prompts.redactedTypes || [] }, 200, request)
          : json({ error: res.error }, res.status, request);
      }
    }

    return json({ error: 'Không thể kết nối AI tự động lúc này.' }, 503, request);
  } catch (err) {
    return json({ error: sanitizeErrorMsg(err?.message || 'Không thể xử lý yêu cầu AI.') }, 500, request);
  }
}
