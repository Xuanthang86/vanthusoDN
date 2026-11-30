import { GoogleGenAI, Type } from "@google/genai";

let cachedClient = null;
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return cachedClient;
}

export function getAvailableAiProviders() {
  return {
    free_auto: true,
    gemini: Boolean(process.env.GEMINI_API_KEY),
    openai: Boolean(process.env.OPENAI_API_KEY),
    claude: Boolean(process.env.ANTHROPIC_API_KEY),
    groq: Boolean(process.env.GROQ_API_KEY),
    workers_ai: false,
  };
}

export function sanitizeInputText(value, maxLen = 40000) {
  return String(value || "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .slice(0, maxLen);
}

export function sanitizeErrorMessage(msg) {
  return String(msg || "Không thể xử lý yêu cầu AI.")
    .replace(/\b(AIza[0-9A-Za-z_-]{20,}|sk-[A-Za-z0-9_-]{16,}|gsk_[A-Za-z0-9_-]{16,})\b/g, "[REDACTED_KEY]")
    .slice(0, 320);
}

export function redactSensitiveText(input, state = { counters: { email: 0, phone: 0, id: 0, bank: 0, tax: 0, dob: 0 } }) {
  let text = sanitizeInputText(input, 45000);
  if (!text) return { text: "", count: 0, types: [] };
  const c = state.counters;
  const hitTypes = new Set();

  // 1. Email addresses
  text = text.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, () => {
    c.email += 1;
    hitTypes.add("Email");
    return `[EMAIL_${c.email}]`;
  });

  // 2. CCCD / CMND / So dinh danh / Ho chieu with context or 12-digit VN ID starting with 0
  text = text.replace(/((?:CCCD|CMND|căn cước(?:\s+công dân)?|chứng minh(?:\s+nhân dân)?|số định danh|hộ chiếu)\s*(?:số|:)?\s*)([A-Z]?\d[\d.\s-]{7,14}\d)/gi, (_m, pre) => {
    c.id += 1;
    hitTypes.add("CCCD/CMND");
    return `${pre}[CCCD_${c.id}]`;
  });
  text = text.replace(/\b0\d{11}\b/g, () => {
    c.id += 1;
    hitTypes.add("CCCD/CMND");
    return `[CCCD_${c.id}]`;
  });

  // 3. Bank account / MST with label
  text = text.replace(/((?:STK|số tài khoản|tài khoản(?:\s+ngân hàng)?)\s*(?:số|:)?\s*)(\d[\d.\s-]{6,18}\d)/gi, (_m, pre) => {
    c.bank += 1;
    hitTypes.add("Số tài khoản");
    return `${pre}[STK_${c.bank}]`;
  });
  text = text.replace(/((?:MST|mã số thuế)\s*(?:số|:)?\s*)(\d{10}(?:-\d{3})?)/gi, (_m, pre) => {
    c.tax += 1;
    hitTypes.add("Mã số thuế");
    return `${pre}[MST_${c.tax}]`;
  });

  // 4. Vietnamese mobile/landline phone numbers
  text = text.replace(/(?:\+84|(?<![\d.])0)(?:3|5|7|8|9|2\d)(?:[.\s-]?\d){7,9}\b/g, () => {
    c.phone += 1;
    hitTypes.add("SĐT");
    return `[SĐT_${c.phone}]`;
  });

  // 5. Birth dates with explicit context (keep document issuance dates untouched)
  text = text.replace(/((?:sinh ngày|ngày sinh)\s*(?::)?\s*)(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4})/gi, (_m, pre) => {
    c.dob += 1;
    hitTypes.add("Ngày sinh");
    return `${pre}[NGÀY_SINH_${c.dob}]`;
  });

  const total = c.email + c.phone + c.id + c.bank + c.tax + c.dob;
  return { text, count: total, types: [...hitTypes] };
}

export function buildPolishPromptPayload({
  mode = "nn",
  docType = "CV",
  docTypeName = "Công văn",
  orgName = "",
  editStyle = "polish",
  rawInfo = "",
  currentDraft = {},
  strictSources = false,
  sources = [],
  userPrompt = "",
  redactPII = false,
}) {
  const isState = mode !== "dang";
  const redactState = { counters: { email: 0, phone: 0, id: 0, bank: 0, tax: 0, dob: 0 } };
  const redactTypes = new Set();
  const maybeMask = (s, maxLen) => {
    const clean = sanitizeInputText(s, maxLen);
    if (!redactPII || !clean) return clean;
    const r = redactSensitiveText(clean, redactState);
    r.types.forEach((t) => redactTypes.add(t));
    return r.text;
  };

  const safeDocType = sanitizeInputText(docType, 16) || "CV";
  const safeDocTypeName = sanitizeInputText(docTypeName, 80) || "Công văn";
  const safeOrgName = sanitizeInputText(orgName, 200);
  const safeRawInfo = maybeMask(rawInfo, 15000);
  const safeUserPrompt = maybeMask(userPrompt, 6000);
  const safeDraft = {
    ty: maybeMask(currentDraft?.ty || "", 500),
    cc: maybeMask(currentDraft?.cc || "", 4000),
    nd: maybeMask(currentDraft?.nd || "", 15000),
  };

  const piiRule = redactPII
    ? "BẢO MẬT ĐỊNH DANH: Dữ liệu đã được ẩn/khử định danh thành các thẻ như [CCCD_1], [SĐT_1], [EMAIL_1], [STK_1], [MST_1], [NGÀY_SINH_1]. Hãy GIỮ NGUYÊN các thẻ này đúng nguyên văn trong kết quả."
    : "";

  if (strictSources && Array.isArray(sources) && sources.length > 0) {
    const sourceBlocks = sources
      .map((s, idx) => `--- [Nguồn ${idx + 1}: ${sanitizeInputText(s.title || `Tài liệu ${idx + 1}`, 160).trim()}] ---\n${maybeMask(s.content || "", 40000).trim()}`)
      .join("\n\n");

    const systemInstruction = [
      "Bạn là chuyên gia văn thư - lưu trữ và tổng hợp báo cáo hành chính Việt Nam theo mô hình tài liệu khép kín, am hiểu Nghị định 30/2020/NĐ-CP (Khối Chính quyền) và Hướng dẫn 05-HD/VPTW (Khối Đảng).",
      `Chế độ hiện tại: ${isState ? "Khối Chính quyền (NĐ 30/2020/NĐ-CP) - BẮT BUỘC viết 'Ủy'/'ủy'." : "Khối Đảng (HD 05-HD/VPTW) - BẮT BUỘC viết 'Uỷ'/'uỷ', trích yếu viết thường chữ cái đầu."}`,
      `Loại văn bản mục tiêu: ${safeDocTypeName} (mã ${safeDocType}).`,
      safeOrgName ? `Cơ quan ban hành: ${safeOrgName}.` : "",
      piiRule,
      "NGUYÊN TẮC BẢO MẬT & BÁM SÁT NGUỒN TUYỆT ĐỐI:",
      "1. CHỈ ĐƯỢC PHÉP đọc, tổng hợp, trích xuất dữ liệu từ danh sách CÁC NGUỒN TÀI LIỆU do người dùng cung cấp bên dưới.",
      "2. TUYỆT ĐỐI KHÔNG tự bịa đặt, suy diễn số liệu, ngày tháng, tên người, tên đơn vị, văn bản quy phạm hoặc sự kiện không có trong các nguồn đã cấp.",
      "3. Nếu yêu cầu của người dùng hỏi về chi tiết không có trong nguồn, phải ghi rõ '(Chưa có dữ liệu trong nguồn tài liệu đã cung cấp)' hoặc dùng '…' thay vì tự điền.",
      "4. Trong phần 'nd': trình bày đúng bố cục thể thức của loại văn bản đang chọn (Điều 1/2..., I./II..., hoặc 1./2...); không đưa Quốc hiệu, Số ký hiệu, Nơi nhận, Chữ ký vào 'nd'; kết thúc 'nd' bằng './.'. Khi tổng hợp số liệu/ý chính từ nguồn, có thể gắn tham chiếu gọn [Nguồn 1], [Nguồn 2] ở các ý cần đối chiếu hoặc liệt kê rõ trong 'summary'.",
      "5. Trong phần 'cc': chỉ liệt kê các căn cứ thực sự xuất hiện trong nguồn tài liệu (mỗi dòng kết thúc ';' hoặc '.' nếu là 'Theo đề nghị...').",
      "6. Trả về duy nhất JSON hợp lệ gồm 4 khóa: ty (string), cc (string[]), nd (string), summary (string - nêu rõ đã trích từ những [Nguồn X] nào và lưu ý nếu có mục thiếu dữ liệu trong nguồn).",
    ]
      .filter(Boolean)
      .join("\n");

    const contents = [
      "=== KHO NGUỒN TÀI LIỆU ĐƯỢC PHÉP SỬ DỤNG ===",
      sourceBlocks,
      "=== YÊU CẦU SOẠN THẢO / BÁO CÁO CỦA NGƯỜI DÙNG ===",
      (safeUserPrompt || safeRawInfo || `Hãy tổng hợp và soạn thảo ${safeDocTypeName} chỉ dựa trên các nguồn tài liệu trên.`).trim(),
    ].join("\n\n");

    const redactedCount = Object.values(redactState.counters).reduce((a, b) => a + b, 0);
    return { systemInstruction, contents, redactedCount, redactedTypes: [...redactTypes] };
  }

  const styleDesc =
    editStyle === "draft"
      ? "Chuyển hóa các ghi chú thô / thông tin gốc thành văn bản hành chính hoàn chỉnh, chia mục hợp lý theo loại văn bản."
      : editStyle === "concise"
      ? "Rút gọn câu từ thật cô đọng, súc tích, bỏ hoàn toàn từ ngữ rườm rà và ý trùng lặp nhưng vẫn giữ đủ nội dung chính."
      : "Biên tập lại câu từ cho suôn mượt, mạch lạc, chuẩn văn phong hành chính, gộp và loại bỏ mọi câu/ý bị lặp lại.";

  const systemInstruction = [
    "Bạn là chuyên gia văn thư - lưu trữ hành chính Việt Nam, am hiểu sâu Nghị định 30/2020/NĐ-CP (Khối Chính quyền) và Hướng dẫn 05-HD/VPTW (Khối Đảng).",
    `Chế độ hiện tại: ${isState ? "Khối Chính quyền (NĐ 30/2020/NĐ-CP) - BẮT BUỘC viết 'Ủy'/'ủy' (ví dụ: Ủy ban, ủy quyền)." : "Khối Đảng (HD 05-HD/VPTW) - BẮT BUỘC viết 'Uỷ'/'uỷ' (ví dụ: Đảng uỷ, Uỷ ban), trích yếu viết thường chữ cái đầu."}`,
    `Loại văn bản đang soạn: ${safeDocTypeName} (mã ${safeDocType}).`,
    safeOrgName ? `Cơ quan ban hành: ${safeOrgName}.` : "",
    piiRule,
    `Yêu cầu biên tập: ${styleDesc}`,
    "Nguyên tắc bắt buộc:",
    "1. Câu từ trang trọng, khách quan, chuẩn mực văn phong hành chính công vụ Việt Nam; diễn đạt suôn mượt, gọn gàng, không lặp từ, không lặp ý giữa các mục.",
    "2. Giữ nguyên tuyệt đối số liệu, ngày tháng, tên riêng, địa danh, căn cứ pháp lý người dùng đã cung cấp; KHÔNG tự bịa đặt số hiệu văn bản hoặc số liệu không có trong thông tin gốc (nếu thiếu có thể dùng dấu '…').",
    "3. Định dạng đúng thể thức theo loại văn bản:",
    "   - Không bao gồm phần Quốc hiệu, Tiêu ngữ, Số ký hiệu, Ngày tháng, Nơi nhận hoặc Chữ ký trong trường 'nd' (những phần này hệ thống tự ghép riêng).",
    "   - Nếu là Quyết định/Nghị quyết: phần 'nd' trình bày theo 'Điều 1.', 'Điều 2.'... và điều cuối nêu hiệu lực/trách nhiệm thi hành.",
    "   - Nếu là Kế hoạch/Báo cáo/Tờ trình/Hướng dẫn/Chương trình/Đề án: dùng đề mục chuẩn 'I., II., ...' hoặc '1., 2., 2.1., ...'.",
    "   - Nếu là Công văn: câu mở đầu rõ ràng, các nội dung đề nghị/triển khai đánh số 1., 2. gọn gàng, câu kết đề nghị phối hợp thực hiện.",
    "   - Đoạn cuối cùng của 'nd' kết thúc bằng './.' (trừ khi đã có).",
    "   - Phần 'cc' (mảng chuỗi): mỗi căn cứ kết thúc bằng dấu ';' (nếu khối Nhà nước và dòng cuối là 'Theo đề nghị của ...' thì kết thúc bằng '.'). Chỉ giữ căn cứ có trong đầu vào hoặc thật sự phù hợp nếu người dùng yêu cầu viết hoàn chỉnh; nếu không có căn cứ thì trả về mảng rỗng.",
    "   - Phần 'ty' (trích yếu): ngắn gọn, phản ánh đúng nội dung chính, không kết thúc bằng dấu chấm/phẩy. Nếu là Công văn thì không ghi chữ 'V/v' ở đầu.",
    "4. Trả về duy nhất JSON hợp lệ gồm 4 khóa: ty (string), cc (string[]), nd (string), summary (string), văn bản tiếng Việt có dấu chuẩn Unicode.",
  ]
    .filter(Boolean)
    .join("\n");

  const userParts = [];
  if (safeRawInfo && safeRawInfo.trim()) {
    userParts.push("=== THÔNG TIN GỐC / Ý CHÍNH NGƯỜI DÙNG CUNG CẤP ===\n" + safeRawInfo.trim());
  }
  if (safeDraft.ty || safeDraft.cc || safeDraft.nd) {
    userParts.push(
      "=== BẢN NHÁP HIỆN CÓ TRONG TRÌNH SOẠN THẢO ===\n" +
        (safeDraft.ty ? `Trích yếu hiện tại: ${safeDraft.ty}\n` : "") +
        (safeDraft.cc ? `Căn cứ hiện tại:\n${safeDraft.cc}\n` : "") +
        (safeDraft.nd ? `Nội dung hiện tại:\n${safeDraft.nd}` : "")
    );
  }
  if (!userParts.length) {
    userParts.push(`Hãy gợi ý nội dung mẫu hoàn chỉnh, ngắn gọn cho loại văn bản ${safeDocTypeName}.`);
  }

  const redactedCount = Object.values(redactState.counters).reduce((a, b) => a + b, 0);
  return {
    systemInstruction,
    contents: userParts.join("\n\n"),
    redactedCount,
    redactedTypes: [...redactTypes],
  };
}

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    ty: {
      type: Type.STRING,
      description: "Trích yếu nội dung ngắn gọn, chuẩn thể thức (không có dấu chấm cuối).",
    },
    cc: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Danh sách các dòng căn cứ ban hành (mỗi dòng một căn cứ, kết thúc dấu ; hoặc .).",
    },
    nd: {
      type: Type.STRING,
      description: "Nội dung chính văn bản đã được biên tập suôn mượt, gọn gàng, không lặp ý, kết thúc bằng ./.",
    },
    summary: {
      type: Type.STRING,
      description: "Tóm tắt ngắn gọn 1-2 câu về những điểm đã được biên tập, rút gọn hoặc nguồn trích dẫn.",
    },
  },
  required: ["ty", "cc", "nd", "summary"],
};

function extractJson(text) {
  const s = String(text || "").trim();
  const fenced = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = (fenced ? fenced[1] : s).trim();
  const slice = candidate.match(/\{[\s\S]*\}/);
  return JSON.parse(slice ? slice[0] : candidate);
}

function normalizeOut(parsed, provider) {
  return {
    ty: String(parsed.ty || "").trim(),
    cc: Array.isArray(parsed.cc) ? parsed.cc.map((x) => String(x).trim()).filter(Boolean) : [],
    nd: String(parsed.nd || "").trim(),
    summary: String(parsed.summary || "").trim(),
    provider,
  };
}

async function withRetry(fn, maxRetries = 1) {
  let lastErr;
  for (let i = 0; i <= maxRetries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const status = err && (err.status || err.code);
      if (i < maxRetries && (status === 429 || (status >= 500 && status < 600))) {
        await new Promise((r) => setTimeout(r, 700 * (i + 1)));
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

async function callGemini({ systemInstruction, contents }) {
  const ai = getGeminiClient();
  if (!ai) return null;
  const response = await withRetry(() =>
    ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
      },
    })
  );
  return normalizeOut(extractJson(response.text || ""), "Google Gemini (gemini-4-hydrogen)");
}

async function callOpenAI({ systemInstruction, contents }) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const resp = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemInstruction },
        { role: "user", content: contents },
      ],
    }),
  });
  const data = await resp.json();
  if (!resp.ok) {
    const err = new Error(data?.error?.message || `Lỗi ChatGPT / OpenAI (${resp.status}).`);
    err.statusCode = resp.status;
    throw err;
  }
  return normalizeOut(extractJson(data?.choices?.[0]?.message?.content || ""), `ChatGPT (${model})`);
}

async function callClaude({ systemInstruction, contents }) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  const model = process.env.ANTHROPIC_MODEL || "claude-3-5-haiku-latest";
  const resp = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      system: systemInstruction,
      messages: [{ role: "user", content: contents }],
    }),
  });
  const data = await resp.json();
  if (!resp.ok) {
    const err = new Error(data?.error?.message || `Lỗi Claude / Anthropic (${resp.status}).`);
    err.statusCode = resp.status;
    throw err;
  }
  const txt = (data?.content || []).map((b) => b?.text || "").join("");
  return normalizeOut(extractJson(txt), `Claude (${model})`);
}

async function callGroq({ systemInstruction, contents }) {
  const key = process.env.GROQ_API_KEY;
  if (!key) return null;
  const resp = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemInstruction },
        { role: "user", content: contents },
      ],
    }),
  });
  const data = await resp.json();
  if (!resp.ok) {
    const err = new Error(data?.error?.message || `Lỗi Groq (${resp.status}).`);
    err.statusCode = resp.status;
    throw err;
  }
  return normalizeOut(extractJson(data?.choices?.[0]?.message?.content || ""), "Groq (Llama 3.3)");
}

async function callPollinationsFree({ systemInstruction, contents }) {
  const resp = await fetch("https://text.pollinations.ai/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "openai",
      private: true,
      jsonMode: true,
      messages: [
        { role: "system", content: systemInstruction },
        { role: "user", content: contents },
      ],
    }),
  });
  const txt = await resp.text();
  if (!resp.ok) {
    let msg = `AI miễn phí đang tạm bận (${resp.status}).`;
    try {
      const parsed = JSON.parse(txt);
      if (parsed?.error?.code === "FREE_LIMIT") {
        msg = "AI tự động đang tạm giới hạn lượt liên tiếp theo IP (đợi khoảng 45 giây hoặc kết nối ChatGPT/Gemini/Claude ngay trên trang).";
      } else if (parsed?.error?.message) {
        msg = parsed.error.message;
      }
    } catch (_) {}
    const err = new Error(msg);
    err.statusCode = resp.status === 402 ? 429 : resp.status;
    throw err;
  }
  return normalizeOut(extractJson(txt), "AI Tự động (Miễn phí)");
}

export async function polishDocumentWithAI(input) {
  const payload = buildPolishPromptPayload(input);
  const choice = input.provider || "auto";

  const runners = {
    gemini: { fn: callGemini, envName: "GEMINI_API_KEY", label: "Google Gemini" },
    openai: { fn: callOpenAI, envName: "OPENAI_API_KEY", label: "ChatGPT (OpenAI)" },
    claude: { fn: callClaude, envName: "ANTHROPIC_API_KEY", label: "Claude (Anthropic)" },
    groq: { fn: callGroq, envName: "GROQ_API_KEY", label: "Groq" },
    free_auto: { fn: callPollinationsFree, envName: "", label: "AI Tự động" },
  };

  if (choice !== "auto") {
    if (choice === "workers_ai") {
      const err = new Error("Cloudflare Workers AI chỉ hoạt động khi triển khai trên Cloudflare Pages với binding AI.");
      err.statusCode = 503;
      throw err;
    }
    const target = runners[choice];
    if (!target) {
      const err = new Error("Công cụ AI không hợp lệ.");
      err.statusCode = 400;
      throw err;
    }
    const out = await target.fn(payload);
    if (!out) {
      const err = new Error(`Máy chủ chưa cấu hình ${target.envName} cho ${target.label}. Hãy kết nối ${target.label} trực tiếp trên trang hoặc chọn AI Tự động.`);
      err.statusCode = 503;
      throw err;
    }
    return { ...out, redactedCount: payload.redactedCount || 0, redactedTypes: payload.redactedTypes || [] };
  }

  for (const key of ["gemini", "openai", "claude", "groq", "free_auto"]) {
    const out = await runners[key].fn(payload);
    if (out) return { ...out, redactedCount: payload.redactedCount || 0, redactedTypes: payload.redactedTypes || [] };
  }

  const err = new Error("Không thể kết nối AI tự động lúc này. Hãy thử kết nối công cụ AI trực tiếp trên trang.");
  err.statusCode = 503;
  throw err;
}
