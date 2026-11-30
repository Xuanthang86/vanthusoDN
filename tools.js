/* tools.js – OCR bản scan, Đổi tên hàng loạt & Bộ công cụ PDF cục bộ trên trình duyệt */
(function () {
  const q = s => document.querySelector(s);
  const qa = s => [...document.querySelectorAll(s)];
  const at = s => esc(s).replace(/"/g, '&quot;');

  const SEC_BANNER = `<div class="vts-sec-warn"><b>Lưu ý:</b> Không nhập thông tin mật hoặc nhạy cảm cao trực tiếp lên website. Luôn đối chiếu lại tệp .docx / PDF xuất ra với quy định thể thức hiện hành và quy chế đơn vị trước khi trình ký hoặc phát hành.</div>`;

  /* ---------- CSS bổ sung cho OCR Modal, Batch Rename & PDF Tools ---------- */
  const st = document.createElement('style');
  st.textContent = `
  .vts-dlg.wide{max-width:960px;width:96vw;max-height:92vh;overflow-y:auto}
  .tools-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 14px}
  .tools-tabs .btn.on{background:var(--pr);color:#fff;border-color:var(--pr)}
  .bt-pat-chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
  .bt-chip{border:1px solid var(--bd);background:var(--bg);color:var(--tx);padding:4px 9px;border-radius:6px;font-size:12px;cursor:pointer}
  .bt-chip:hover{border-color:var(--pr);color:var(--pr)}
  .bt-tbl-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:12px;border:1px solid var(--bd);border-radius:10px}
  .bt-tbl{width:100%;border-collapse:collapse;font-size:13px;min-width:720px}
  .bt-tbl th,.bt-tbl td{border-bottom:1px solid var(--bd);padding:8px;text-align:left;vertical-align:middle}
  .bt-tbl th{background:var(--bg);color:var(--mu);font-weight:600;white-space:nowrap}
  .bt-tbl tr:last-child td{border-bottom:0}
  .bt-tbl input,.bt-tbl select{padding:5px 7px;font-size:12.5px}
  .ocr-grid{display:grid;grid-template-columns:minmax(260px,1.15fr) minmax(260px,1fr);gap:14px;margin-top:10px}
  @media(max-width:860px){.ocr-grid{grid-template-columns:minmax(0,1fr)}}
  .ocr-cv-wrap{border:1px solid var(--bd);border-radius:10px;background:#f1f5f9;padding:8px;min-height:240px;max-height:430px;overflow:auto;display:flex;align-items:center;justify-content:center}
  .ocr-cv-wrap canvas{max-width:100%;height:auto;box-shadow:0 2px 10px rgba(0,0,0,.12);background:#fff}
  .ocr-ctrl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:8px 0}
  @media(max-width:560px){.ocr-ctrl{grid-template-columns:minmax(0,1fr)}}
  .pdf-thumb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px;margin-top:12px}
  .pdf-thumb{border:1px solid var(--bd);border-radius:10px;padding:8px;background:var(--bg);text-align:center;display:flex;flex-direction:column;gap:6px}
  .pdf-thumb.blank{border-color:#f59e0b;background:rgba(245,158,11,.08)}
  .pdf-thumb.off{opacity:.5}
  .pdf-thumb canvas{max-width:100%;max-height:170px;margin:0 auto;border:1px solid var(--bd);background:#fff}
  .pdf-list-item{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border:1px solid var(--bd);border-radius:8px;background:var(--bg);margin-top:6px;flex-wrap:wrap}
  .prog-bar{height:8px;background:var(--bg);border:1px solid var(--bd);border-radius:99px;overflow:hidden;margin:6px 0}
  .prog-fill{height:100%;background:var(--pr);width:0%;transition:width .2s}
  .vts-home-wrap{max-width:1180px;margin:0 auto;display:flex;flex-direction:column;gap:16px}
  .vts-hero{position:relative;overflow:hidden;border-radius:16px;padding:24px 28px;border:1px solid #f0d7b4;background:linear-gradient(125deg,#fff8ef 0%,#fdecd5 58%,#f8dfb9 100%);color:#1e293b;display:flex;align-items:center;justify-content:space-between;gap:20px}
  :root[data-theme="dark"] .vts-hero{border-color:#42331f;background:linear-gradient(125deg,#1c2333 0%,#261f18 100%);color:#f1f5f9}
  @media(prefers-color-scheme:dark){:root:not([data-theme="light"]) .vts-hero{border-color:#42331f;background:linear-gradient(125deg,#1c2333 0%,#261f18 100%);color:#f1f5f9}}
  .vts-hero-eyebrow{font-size:11.5px;font-weight:700;letter-spacing:.04em;color:#b45309;margin-bottom:8px;text-transform:uppercase}
  .vts-hero-meta{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:10px}
  .vts-hero-pill{display:inline-flex;align-items:center;gap:6px;background:#0f2447;color:#fff;font-size:11.5px;font-weight:700;padding:4px 11px;border-radius:999px}
  .vts-hero-dot{width:7px;height:7px;border-radius:50%;background:#f97316}
  .vts-hero h2{margin:0 0 6px;font-size:26px;font-weight:800;letter-spacing:-.01em}
  .vts-hero p{margin:0;opacity:.86;font-size:14px;max-width:600px}
  .vts-hero-art{flex:none;width:110px;height:110px;border-radius:20px;background:rgba(255,255,255,.72);border:1px solid rgba(180,83,9,.2);display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(180,83,9,.12)}
  @media(max-width:720px){.vts-hero{padding:18px;flex-direction:column;align-items:flex-start}.vts-hero h2{font-size:21px}.vts-hero-art{display:none}}
  .vts-tool-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
  @media(max-width:900px){.vts-tool-row{grid-template-columns:minmax(0,1fr)}}
  .vts-tcard{background:var(--cd);border:1px solid var(--bd);border-radius:14px;overflow:hidden;display:flex;flex-direction:column;transition:transform .16s,box-shadow .16s,border-color .16s;cursor:pointer}
  .vts-tcard:hover{transform:translateY(-2px);border-color:#f97316;box-shadow:0 10px 24px rgba(15,23,42,.08)}
  .vts-tcard-vis{background:linear-gradient(155deg,#0f2344 0%,#1a3661 100%);color:#fff;padding:14px 16px;min-height:116px;display:flex;flex-direction:column;justify-content:space-between;position:relative}
  .vts-tcard-tag{font-size:10.5px;font-weight:700;letter-spacing:.05em;color:#93c5fd;text-transform:uppercase}
  .vts-tcard-body{padding:14px 16px;display:flex;flex-direction:column;gap:6px;flex:1}
  .vts-tcard-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:700;font-size:15.5px}
  .vts-tcard-sub{font-size:12.5px;color:var(--mu);line-height:1.45}
  .vts-tcard-foot{font-size:12px;font-weight:600;color:#c2410c;margin-top:auto;padding-top:4px}
  .vts-pdf-pills{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:6px}
  .vts-pdf-pills button{border:1px solid var(--bd);background:var(--bg);color:var(--tx);border-radius:8px;padding:7px 6px;font-size:12px;font-weight:600;cursor:pointer}
  .vts-pdf-pills button:hover{border-color:#f97316;color:#c2410c;background:rgba(249,115,22,.08)}
  .vts-mini-fn{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);border-radius:8px;padding:7px 9px;font-size:11px;font-family:ui-monospace,Consolas,monospace;color:#e2e8f0;margin-top:6px}
  .vts-mini-fn.ok{background:rgba(245,158,11,.16);border-color:rgba(251,191,36,.45);color:#fef3c7}
  .vts-home-drop-card{background:var(--cd);border:1px solid var(--bd);border-radius:16px;padding:18px}
  .vts-home-drop-grid{display:grid;grid-template-columns:140px minmax(0,1fr) 260px;gap:14px;margin-top:12px;align-items:stretch}
  @media(max-width:940px){.vts-home-drop-grid{grid-template-columns:minmax(0,1fr)}}
  .vts-mode-col{display:flex;flex-direction:column;gap:8px}
  @media(max-width:940px){.vts-mode-col{flex-direction:row}.vts-mode-col button{flex:1}}
  .vts-mode-btn{border:1px solid var(--bd);background:var(--bg);color:var(--tx);border-radius:10px;padding:11px 12px;font-weight:600;font-size:13px;cursor:pointer;text-align:left;display:flex;align-items:center;gap:8px}
  .vts-mode-btn.on{background:#fff3e6;border-color:#fdba74;color:#c2410c}
  :root[data-theme="dark"] .vts-mode-btn.on{background:rgba(249,115,22,.15);border-color:#f97316;color:#fdba74}
  .vts-dropzone-main{border:2px dashed var(--bd);border-radius:12px;padding:18px;display:flex;align-items:center;justify-content:space-between;gap:14px;background:var(--bg);flex-wrap:wrap;cursor:pointer}
  .vts-dropzone-main.ov{border-color:#f97316;background:rgba(249,115,22,.06)}
  .vts-cta-orange{background:#f97316;border:0;color:#fff;padding:10px 18px;border-radius:10px;font-weight:700;cursor:pointer;font-size:13.5px;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
  .vts-cta-orange:hover{background:#ea580c}
  .vts-home-cfg{border:1px solid var(--bd);border-radius:12px;padding:12px;background:var(--bg);display:flex;flex-direction:column;gap:8px}
  .vts-home-cfg label{margin:0;font-size:11px;text-transform:uppercase;letter-spacing:.03em}
  .vts-wlc-dlg{background:var(--cd);color:var(--tx);border-radius:20px;width:min(940px,96vw);max-height:92vh;overflow-y:auto;box-shadow:0 24px 60px rgba(0,0,0,.42);position:relative}
  .vts-wlc-top{display:grid;grid-template-columns:44% 56%}
  @media(max-width:780px){.vts-wlc-top{grid-template-columns:minmax(0,1fr)}.vts-wlc-photo{max-height:210px}}
  .vts-wlc-photo{position:relative;overflow:hidden;min-height:360px;background:#0f2344}
  .vts-wlc-photo img{width:100%;height:100%;object-fit:cover;display:block}
  .vts-wlc-body{padding:24px 26px 18px;display:flex;flex-direction:column;gap:10px;position:relative}
  .vts-wlc-close{position:absolute;top:14px;right:14px;width:32px;height:32px;border-radius:50%;border:1px solid var(--bd);background:var(--bg);color:var(--tx);font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center}
  .vts-wlc-feat{display:flex;align-items:flex-start;gap:11px;padding:9px 12px;border:1px solid var(--bd);border-radius:11px;background:var(--bg)}
  .vts-wlc-ico{width:34px;height:34px;border-radius:9px;display:flex;align-items:center;justify-content:center;flex:none;font-size:16px;font-weight:700}
  .vts-wlc-foot{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding:12px 22px;border-top:1px solid var(--bd);background:var(--bg);border-radius:0 0 20px 20px;font-size:12px}
  @media(max-width:680px){.vts-wlc-foot{grid-template-columns:minmax(0,1fr)}}
  `;
  document.head.appendChild(st);

  /* ---------- Tải lười thư viện ngoài (PDF.js, JSZip, pdf-lib, Tesseract.js) ---------- */
  async function ensureJSZip() {
    if (typeof JSZip === 'undefined' && window._vtsLoadExt) {
      await window._vtsLoadExt('JSZip', 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js');
    }
    if (typeof JSZip === 'undefined') throw new Error('Không tải được thư viện JSZip. Hãy kiểm tra kết nối mạng.');
    return JSZip;
  }

  async function ensurePdfJs() {
    if (typeof pdfjsLib === 'undefined' && window._vtsLoadExt) {
      await window._vtsLoadExt('pdfjsLib', 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
    }
    if (typeof pdfjsLib === 'undefined') throw new Error('Không tải được thư viện đọc PDF (pdf.js).');
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    return pdfjsLib;
  }

  async function ensurePdfLib() {
    if (typeof PDFLib === 'undefined' && window._vtsLoadExt) {
      await window._vtsLoadExt('PDFLib', 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js');
    }
    if (typeof PDFLib === 'undefined') throw new Error('Không tải được thư viện xử lý PDF (pdf-lib).');
    return PDFLib;
  }

  async function ensureTesseract() {
    if (typeof Tesseract === 'undefined' && window._vtsLoadExt) {
      await window._vtsLoadExt('Tesseract', 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js');
    }
    if (typeof Tesseract === 'undefined') throw new Error('Không tải được bộ OCR cục bộ (Tesseract.js).');
    return Tesseract;
  }

  function fmtBytes(bytes) {
    const b = Number(bytes || 0);
    if (b < 1024) return b + ' B';
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB';
    return (b / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function downloadBlob(blob, filename) {
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 12000);
  }

  function stripVN(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, m => m === 'đ' ? 'd' : 'D');
  }

  function sanitizeFilenamePart(s) {
    return String(s || '').replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function sanitizeSoPart(s) {
    return String(s || '')
      .replace(/[\\/]+/g, '-')
      .replace(/[*?"<>|]+/g, '')
      .replace(/\s+/g, '')
      .replace(/-{2,}/g, '-')
      .replace(/^-+|-+$/g, '')
      .trim();
  }

  /* ========================================================================
   * PHẦN 1: TIỀN XỬ LÝ ẢNH & OCR BẢN SCAN (PDF SCAN / ẢNH CHỤP) – MỤC 4
   * ======================================================================== */
  function preprocessCanvas(srcCanvas, opts) {
    const { rotateDeg = 0, deskewDeg = 0, gray = true, contrast = 25, sharpen = false, binarize = false } = opts || {};
    const rad = ((rotateDeg + deskewDeg) * Math.PI) / 180;
    const sw = srcCanvas.width;
    const sh = srcCanvas.height;
    const cos = Math.abs(Math.cos(rad));
    const sin = Math.abs(Math.sin(rad));
    const dw = Math.max(1, Math.round(sw * cos + sh * sin));
    const dh = Math.max(1, Math.round(sw * sin + sh * cos));

    const out = document.createElement('canvas');
    out.width = dw;
    out.height = dh;
    const ctx = out.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, dw, dh);
    ctx.save();
    ctx.translate(dw / 2, dh / 2);
    ctx.rotate(rad);
    ctx.drawImage(srcCanvas, -sw / 2, -sh / 2);
    ctx.restore();

    if (!gray && contrast === 0 && !sharpen && !binarize) return out;

    const img = ctx.getImageData(0, 0, dw, dh);
    const d = img.data;
    const cFactor = (259 * (contrast + 255)) / (255 * (259 - contrast));
    const hist = new Uint32Array(256);

    for (let i = 0; i < d.length; i += 4) {
      let r = d[i], g = d[i + 1], b = d[i + 2];
      if (gray || binarize) {
        const lum = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
        r = g = b = lum;
      }
      if (contrast !== 0) {
        r = Math.max(0, Math.min(255, Math.round(cFactor * (r - 128) + 128)));
        g = Math.max(0, Math.min(255, Math.round(cFactor * (g - 128) + 128)));
        b = Math.max(0, Math.min(255, Math.round(cFactor * (b - 128) + 128)));
      }
      d[i] = r; d[i + 1] = g; d[i + 2] = b;
      if (binarize) hist[r]++;
    }

    if (sharpen) {
      const copy = new Uint8ClampedArray(d);
      const w4 = dw * 4;
      for (let y = 1; y < dh - 1; y++) {
        for (let x = 1; x < dw - 1; x++) {
          const idx = y * w4 + x * 4;
          for (let ch = 0; ch < 3; ch++) {
            const val =
              5 * copy[idx + ch]
              - copy[idx - w4 + ch]
              - copy[idx + w4 + ch]
              - copy[idx - 4 + ch]
              - copy[idx + 4 + ch];
            d[idx + ch] = Math.max(0, Math.min(255, val));
          }
        }
      }
    }

    if (binarize) {
      // Ngưỡng Otsu tự động tách nền sáng và chữ rõ
      const total = dw * dh;
      let sum = 0;
      for (let t = 0; t < 256; t++) sum += t * hist[t];
      let sumB = 0, wB = 0, varMax = 0, threshold = 160;
      for (let t = 0; t < 256; t++) {
        wB += hist[t];
        if (!wB) continue;
        const wF = total - wB;
        if (!wF) break;
        sumB += t * hist[t];
        const mB = sumB / wB;
        const mF = (sum - sumB) / wF;
        const varBetween = wB * wF * (mB - mF) * (mB - mF);
        if (varBetween > varMax) {
          varMax = varBetween;
          threshold = t;
        }
      }
      for (let i = 0; i < d.length; i += 4) {
        const bw = d[i] >= threshold ? 255 : 0;
        d[i] = d[i + 1] = d[i + 2] = bw;
      }
    }

    ctx.putImageData(img, 0, 0);
    return out;
  }

  function parsePageSelection(spec, maxPages) {
    const raw = String(spec || '').trim();
    if (!raw) return Array.from({ length: maxPages }, (_, i) => i + 1);
    const set = new Set();
    raw.split(/[,;]+/).forEach(part => {
      const m = part.trim().match(/^(\d+)\s*-\s*(\d+)$/);
      if (m) {
        const a = Math.max(1, Math.min(maxPages, parseInt(m[1], 10)));
        const b = Math.max(1, Math.min(maxPages, parseInt(m[2], 10)));
        for (let k = Math.min(a, b); k <= Math.max(a, b); k++) set.add(k);
      } else {
        const n = parseInt(part.trim(), 10);
        if (n >= 1 && n <= maxPages) set.add(n);
      }
    });
    const arr = [...set].sort((a, b) => a - b);
    return arr.length ? arr : Array.from({ length: maxPages }, (_, i) => i + 1);
  }

  function openOcrModal(initialFile, onComplete) {
    const ov = q('#vts-modal');
    if (!ov) return;

    const stOcr = {
      file: initialFile || null,
      isPdf: false,
      pdfDoc: null,
      imgEl: null,
      pageNum: 1,
      numPages: 1,
      pageRange: '',
      rotateDeg: 0,
      deskewDeg: 0,
      gray: true,
      contrast: 25,
      sharpen: false,
      binarize: false,
      lang: 'vie+eng',
      scale: 2.0,
      running: false,
      cancelled: false,
      text: ''
    };

    ov.innerHTML = `<div class="vts-dlg wide" role="dialog" aria-modal="true">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <h3 style="margin:0">Quét OCR bản scan & Tiền xử lý ảnh (Xử lý cục bộ)</h3>
        <button type="button" class="btn" id="ocr-close">Đóng</button>
      </div>
      <p class="mu" style="margin:4px 0 8px;font-size:12.5px">Hỗ trợ PDF scan và ảnh chụp (.png/.jpg/.webp). Toàn bộ quá trình chỉnh nghiêng, tăng nét và nhận diện chữ diễn ra ngay trên trình duyệt, không gửi tài liệu lên máy chủ.</p>
      ${SEC_BANNER}
      <div class="bar" style="margin-top:8px">
        <input type="file" id="ocr-file" accept=".pdf,.png,.jpg,.jpeg,.webp,.bmp" style="display:none">
        <button type="button" class="btn" id="ocr-pick">Chọn file PDF / Ảnh scan</button>
        <span id="ocr-fname" class="mu" style="font-size:12.5px">${stOcr.file ? esc(stOcr.file.name) : 'Chưa chọn tệp'}</span>
      </div>
      <div class="ocr-grid">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px">
            <b>Xem trước sau tiền xử lý</b>
            <div id="ocr-pg-nav" style="display:none;gap:4px;align-items:center">
              <button type="button" class="btn" id="ocr-prev" style="padding:3px 8px">◀</button>
              <span id="ocr-pg-lbl" class="mu" style="font-size:12px">Trang 1/1</span>
              <button type="button" class="btn" id="ocr-next" style="padding:3px 8px">▶</button>
            </div>
          </div>
          <div class="ocr-cv-wrap"><canvas id="ocr-cv"></canvas></div>
          <div class="ocr-ctrl">
            <div>
              <label style="margin-top:0">Xoay nhanh</label>
              <div class="bar" style="margin:2px 0">
                <button type="button" class="btn" id="ocr-rot-l" style="padding:4px 8px">-90°</button>
                <button type="button" class="btn" id="ocr-rot-r" style="padding:4px 8px">+90°</button>
                <button type="button" class="btn" id="ocr-rot-0" style="padding:4px 8px">0°</button>
              </div>
            </div>
            <div>
              <label style="margin-top:0">Chỉnh nghiêng (Deskew: <span id="ocr-deskew-v">0°</span>)</label>
              <input type="range" id="ocr-deskew" min="-12" max="12" step="0.5" value="0">
            </div>
            <div>
              <label style="margin-top:0">Tăng tương phản (<span id="ocr-ct-v">+25</span>)</label>
              <input type="range" id="ocr-contrast" min="-40" max="90" step="5" value="25">
            </div>
            <div>
              <label style="margin-top:0">Ngôn ngữ & Độ phân giải</label>
              <div style="display:flex;gap:6px">
                <select id="ocr-lang">
                  <option value="vie+eng">Tiếng Việt + Anh</option>
                  <option value="vie">Chỉ Tiếng Việt</option>
                </select>
                <select id="ocr-scale">
                  <option value="2">2.0x (Chuẩn)</option>
                  <option value="2.5">2.5x (Chữ nhỏ)</option>
                  <option value="1.5">1.5x (Nhanh)</option>
                </select>
              </div>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:12px;font-size:13px;margin:4px 0">
            <label style="display:flex;align-items:center;gap:5px;margin:0;cursor:pointer"><input type="checkbox" id="ocr-gray" style="width:auto" checked> Thang xám</label>
            <label style="display:flex;align-items:center;gap:5px;margin:0;cursor:pointer"><input type="checkbox" id="ocr-sharp" style="width:auto"> Tăng nét chữ</label>
            <label style="display:flex;align-items:center;gap:5px;margin:0;cursor:pointer"><input type="checkbox" id="ocr-bin" style="width:auto"> Lọc nền đen trắng (Otsu)</label>
          </div>
          <div id="ocr-range-wrap" style="display:none;margin-top:6px">
            <label style="margin-top:0">Phạm vi trang quét OCR (VD: 1-5 hoặc để trống = tất cả trang)</label>
            <input id="ocr-range" placeholder="VD: 1-5, 8 (tối ưu quét từng phần với tài liệu dài)">
          </div>
        </div>
        <div>
          <div class="bar" style="margin-top:0">
            <button type="button" class="btn p" id="ocr-run">Bắt đầu quét OCR</button>
            <button type="button" class="btn d" id="ocr-stop" style="display:none">Dừng quét</button>
          </div>
          <div id="ocr-prog-box" style="display:none;margin-top:6px">
            <div id="ocr-prog-txt" class="mu" style="font-size:12px">Đang chuẩn bị...</div>
            <div class="prog-bar"><div class="prog-fill" id="ocr-prog-fill"></div></div>
          </div>
          <label style="margin-top:8px">Văn bản trích xuất từ OCR (có thể chỉnh sửa trước khi nạp)</label>
          <textarea id="ocr-out" style="min-height:290px" placeholder="Kết quả nhận diện chữ sẽ hiển thị tại đây..."></textarea>
          <div class="bar" style="margin-top:10px">
            ${typeof onComplete === 'function' ? '<button type="button" class="btn p" id="ocr-apply-cb">Nạp vào Phân tích thể thức</button>' : ''}
            <button type="button" class="btn" id="ocr-to-soan">Chép vào Nội dung Soạn thảo</button>
            <button type="button" class="btn" id="ocr-to-ra">Gửi sang Rà soát</button>
            <button type="button" class="btn" id="ocr-dl-txt">Tải .txt</button>
          </div>
        </div>
      </div>
    </div>`;
    ov.classList.add('on');
    ov.setAttribute('aria-hidden', 'false');

    const closeModal = () => {
      stOcr.cancelled = true;
      ov.classList.remove('on');
      ov.setAttribute('aria-hidden', 'true');
      ov.innerHTML = '';
    };
    q('#ocr-close').onclick = closeModal;

    async function renderPreviewPage(pno, scaleOverride) {
      const targetCv = q('#ocr-cv');
      if (!targetCv || !stOcr.file) return null;
      const rawCv = document.createElement('canvas');
      if (stOcr.isPdf && stOcr.pdfDoc) {
        const page = await stOcr.pdfDoc.getPage(pno);
        const vp = page.getViewport({ scale: scaleOverride || 1.25 });
        rawCv.width = Math.max(1, Math.round(vp.width));
        rawCv.height = Math.max(1, Math.round(vp.height));
        const rctx = rawCv.getContext('2d');
        rctx.fillStyle = '#ffffff';
        rctx.fillRect(0, 0, rawCv.width, rawCv.height);
        await page.render({ canvasContext: rctx, viewport: vp }).promise;
      } else if (stOcr.imgEl) {
        rawCv.width = stOcr.imgEl.naturalWidth || stOcr.imgEl.width;
        rawCv.height = stOcr.imgEl.naturalHeight || stOcr.imgEl.height;
        rawCv.getContext('2d').drawImage(stOcr.imgEl, 0, 0);
      } else return null;

      const processed = preprocessCanvas(rawCv, {
        rotateDeg: stOcr.rotateDeg,
        deskewDeg: stOcr.deskewDeg,
        gray: stOcr.gray,
        contrast: stOcr.contrast,
        sharpen: stOcr.sharpen,
        binarize: stOcr.binarize
      });

      if (!scaleOverride) {
        targetCv.width = processed.width;
        targetCv.height = processed.height;
        targetCv.getContext('2d').drawImage(processed, 0, 0);
      }
      return processed;
    }

    async function loadSourceFile(f) {
      if (!f) return;
      stOcr.file = f;
      stOcr.pageNum = 1;
      stOcr.pdfDoc = null;
      stOcr.imgEl = null;
      q('#ocr-fname').textContent = `${f.name} (${fmtBytes(f.size)})`;
      const ext = (f.name.split('.').pop() || '').toLowerCase();
      if (ext === 'pdf' || f.type === 'application/pdf') {
        stOcr.isPdf = true;
        const pdfjs = await ensurePdfJs();
        const buf = await f.arrayBuffer();
        stOcr.pdfDoc = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
        stOcr.numPages = stOcr.pdfDoc.numPages;
        q('#ocr-pg-nav').style.display = stOcr.numPages > 1 ? 'flex' : 'none';
        q('#ocr-range-wrap').style.display = stOcr.numPages > 1 ? 'block' : 'none';
        q('#ocr-pg-lbl').textContent = `Trang 1/${stOcr.numPages}`;
      } else {
        stOcr.isPdf = false;
        stOcr.numPages = 1;
        q('#ocr-pg-nav').style.display = 'none';
        q('#ocr-range-wrap').style.display = 'none';
        const url = URL.createObjectURL(f);
        await new Promise((resolve, reject) => {
          const im = new Image();
          im.onload = () => { stOcr.imgEl = im; URL.revokeObjectURL(url); resolve(); };
          im.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Không đọc được tệp ảnh.')); };
          im.src = url;
        });
      }
      await renderPreviewPage(stOcr.pageNum);
    }

    q('#ocr-pick').onclick = () => q('#ocr-file').click();
    q('#ocr-file').onchange = async () => {
      const f = q('#ocr-file').files[0];
      if (!f) return;
      try { await loadSourceFile(f); } catch (e) { msg(e.message || 'Lỗi đọc file.'); }
    };

    const redraw = () => { if (stOcr.file) renderPreviewPage(stOcr.pageNum); };
    q('#ocr-rot-l').onclick = () => { stOcr.rotateDeg = (stOcr.rotateDeg + 270) % 360; redraw(); };
    q('#ocr-rot-r').onclick = () => { stOcr.rotateDeg = (stOcr.rotateDeg + 90) % 360; redraw(); };
    q('#ocr-rot-0').onclick = () => { stOcr.rotateDeg = 0; stOcr.deskewDeg = 0; q('#ocr-deskew').value = 0; q('#ocr-deskew-v').textContent = '0°'; redraw(); };
    q('#ocr-deskew').oninput = e => { stOcr.deskewDeg = Number(e.target.value); q('#ocr-deskew-v').textContent = stOcr.deskewDeg + '°'; redraw(); };
    q('#ocr-contrast').oninput = e => { stOcr.contrast = Number(e.target.value); q('#ocr-ct-v').textContent = (stOcr.contrast >= 0 ? '+' : '') + stOcr.contrast; redraw(); };
    q('#ocr-gray').onchange = e => { stOcr.gray = e.target.checked; redraw(); };
    q('#ocr-sharp').onchange = e => { stOcr.sharpen = e.target.checked; redraw(); };
    q('#ocr-bin').onchange = e => { stOcr.binarize = e.target.checked; redraw(); };
    q('#ocr-lang').onchange = e => { stOcr.lang = e.target.value; };
    q('#ocr-scale').onchange = e => { stOcr.scale = Number(e.target.value); };
    q('#ocr-prev').onclick = () => {
      if (stOcr.pageNum > 1) {
        stOcr.pageNum--;
        q('#ocr-pg-lbl').textContent = `Trang ${stOcr.pageNum}/${stOcr.numPages}`;
        redraw();
      }
    };
    q('#ocr-next').onclick = () => {
      if (stOcr.pageNum < stOcr.numPages) {
        stOcr.pageNum++;
        q('#ocr-pg-lbl').textContent = `Trang ${stOcr.pageNum}/${stOcr.numPages}`;
        redraw();
      }
    };

    q('#ocr-stop').onclick = () => { stOcr.cancelled = true; };

    q('#ocr-run').onclick = async () => {
      if (!stOcr.file) { msg('Hãy chọn file PDF scan hoặc ảnh trước.'); return; }
      if (stOcr.running) return;
      stOcr.running = true;
      stOcr.cancelled = false;
      const runBtn = q('#ocr-run'), stopBtn = q('#ocr-stop');
      const progBox = q('#ocr-prog-box'), progTxt = q('#ocr-prog-txt'), progFill = q('#ocr-prog-fill');
      runBtn.disabled = true;
      stopBtn.style.display = '';
      progBox.style.display = 'block';
      progFill.style.width = '5%';
      progTxt.textContent = 'Đang tải bộ nhận diện chữ Tiếng Việt (chỉ tải lần đầu)...';

      let worker = null;
      try {
        const Tess = await ensureTesseract();
        const pages = stOcr.isPdf ? parsePageSelection(q('#ocr-range')?.value, stOcr.numPages) : [1];
        let curIdx = 0;
        worker = await Tess.createWorker(stOcr.lang, 1, {
          logger: m => {
            if (m && m.status === 'recognizing text' && typeof m.progress === 'number') {
              const overall = Math.round(((curIdx + m.progress) / pages.length) * 100);
              progFill.style.width = Math.max(8, overall) + '%';
              progTxt.textContent = `Đang quét OCR trang ${pages[curIdx]} (${curIdx + 1}/${pages.length}) — ${Math.round(m.progress * 100)}%`;
            }
          }
        });

        const chunks = [];
        for (let i = 0; i < pages.length; i++) {
          if (stOcr.cancelled) break;
          curIdx = i;
          const pno = pages[i];
          progTxt.textContent = `Đang tiền xử lý trang ${pno} (${i + 1}/${pages.length})...`;
          const processed = await renderPreviewPage(pno, stOcr.isPdf ? stOcr.scale : 1);
          if (!processed) continue;
          const { data } = await worker.recognize(processed);
          const cleanPageText = String(data?.text || '').replace(/\n{3,}/g, '\n\n').trim();
          if (cleanPageText) {
            chunks.push(pages.length > 1 ? `--- [Trang ${pno}] ---\n${cleanPageText}` : cleanPageText);
          }
          // Nhường luồng trình duyệt giữa các trang đối với tài liệu dài
          await new Promise(r => setTimeout(r, 20));
        }

        if (stOcr.cancelled) {
          progTxt.textContent = 'Đã dừng quét OCR theo yêu cầu.';
        } else {
          progFill.style.width = '100%';
          progTxt.textContent = `Hoàn tất nhận diện ${chunks.length}/${pages.length} trang có nội dung.`;
        }
        if (chunks.length) {
          stOcr.text = chunks.join('\n\n');
          q('#ocr-out').value = stOcr.text;
        } else if (!stOcr.cancelled) {
          msg('Không nhận diện được chữ rõ nét. Hãy thử bật "Lọc nền đen trắng (Otsu)" hoặc tăng tương phản.');
        }
      } catch (err) {
        progTxt.textContent = 'Lỗi OCR: ' + (err.message || err);
        msg(err.message || 'Không thực hiện được OCR.');
      } finally {
        if (worker) { try { await worker.terminate(); } catch (_) {} }
        stOcr.running = false;
        runBtn.disabled = false;
        stopBtn.style.display = 'none';
      }
    };

    const getOutText = () => (q('#ocr-out')?.value || '').trim();
    const cbBtn = q('#ocr-apply-cb');
    if (cbBtn) cbBtn.onclick = () => {
      const txt = getOutText();
      if (!txt) { msg('Chưa có văn bản OCR để nạp.'); return; }
      const fn = stOcr.file?.name || 'ocr-scan.txt';
      closeModal();
      onComplete(txt, fn);
    };
    q('#ocr-to-soan').onclick = () => {
      const txt = getOutText();
      if (!txt) { msg('Chưa có văn bản OCR.'); return; }
      S.nd = txt;
      sync();
      render();
      closeModal();
      nav('soan');
      msg('Đã chép nội dung OCR vào Soạn thảo.');
    };
    q('#ocr-to-ra').onclick = () => {
      const txt = getOutText();
      if (!txt) { msg('Chưa có văn bản OCR.'); return; }
      q('#rs').value = txt;
      closeModal();
      nav('ra');
      if (typeof runCheck === 'function') runCheck(txt);
    };
    q('#ocr-dl-txt').onclick = () => {
      const txt = getOutText();
      if (!txt) { msg('Chưa có văn bản OCR.'); return; }
      const base = (stOcr.file?.name || 'van-ban-ocr').replace(/\.[^.]+$/, '');
      downloadBlob(new Blob([txt], { type: 'text/plain;charset=utf-8' }), `${base}-ocr.txt`);
    };

    if (initialFile) {
      loadSourceFile(initialFile).catch(e => msg(e.message || 'Không tải được tệp scan.'));
    }
  }

  /* ========================================================================
   * PHẦN 2: CHUẨN HÓA & ĐỔI TÊN TỆP VĂN BẢN HÀNG LOẠT (#batch) – MỤC 5
   * ======================================================================== */
  const batchState = {
    items: [],
    noAccent: true,
    maxLen: 120
  };

  function extractQuickMeta(lines, fallbackFilename) {
    const raw = lines.join('\n');
    const up = lines.slice(0, 18).map(l => l.toUpperCase());
    const typeRules = [
      ['NQ', /^NGHỊ QUYẾT\b/],
      ['QĐ', /^QUYẾT ĐỊNH\b/],
      ['QyĐ', /^QUY ĐỊNH\b/],
      ['QC', /^QUY CHẾ\b/],
      ['TB', /^THÔNG BÁO\b/],
      ['KH', /^KẾ HOẠCH\b/],
      ['BC', /^BÁO CÁO\b/],
      ['TTr', /^TỜ TRÌNH\b/],
      ['PT', /^PHIẾU TRÌNH\b/],
      ['BB', /^BIÊN BẢN\b/],
      ['GM', /^GIẤY MỜI\b/],
      ['ĐA', /^ĐỀ ÁN\b/],
      ['CT', /^CHỈ THỊ\b/],
      ['KL', /^KẾT LUẬN\b/],
      ['HD', /^HƯỚNG DẪN\b/],
      ['CTr', /^CHƯƠNG TRÌNH\b/]
    ];
    let loai = '';
    for (const [c, rx] of typeRules) {
      if (up.some(l => rx.test(l))) { loai = c; break; }
    }
    if (!loai && (/V\/v\s+/i.test(raw) || /Kính gửi\s*:/i.test(raw))) loai = 'CV';

    // Nếu không tìm thấy trong nội dung (vd ảnh scan chưa OCR), đoán từ tên file
    const fnBase = fallbackFilename.replace(/\.[^.]+$/, '');
    if (!loai) {
      const mFnType = fnBase.match(/\b(NQ|QĐ|QD|QC|QyĐ|QyD|TB|KH|BC|TTr|PT|BB|GM|ĐA|DA|CV)\b/i);
      if (mFnType) {
        const tUp = mFnType[1].toUpperCase();
        loai = tUp === 'QD' ? 'QĐ' : tUp === 'QYD' ? 'QyĐ' : tUp === 'DA' ? 'ĐA' : tUp === 'TTR' ? 'TTr' : tUp;
      } else {
        loai = 'CV';
      }
    }

    let date = iso();
    const dt = raw.match(/ngày\s+(\d{1,2})\s+tháng\s+(\d{1,2})\s+năm\s+(\d{4})/i);
    if (dt) {
      date = `${dt[3]}-${dt[2].padStart(2, '0')}-${dt[1].padStart(2, '0')}`;
    } else {
      const mFnDt = fnBase.match(/(\d{4})[._-](\d{1,2})[._-](\d{1,2})/);
      if (mFnDt) date = `${mFnDt[1]}-${mFnDt[2].padStart(2, '0')}-${mFnDt[3].padStart(2, '0')}`;
    }

    let so = '';
    const mSo = raw.match(/Số\s*:?\s*([^\n]{1,40})/i);
    if (mSo) {
      const cand = mSo[1].replace(/\u00a0/g, ' ').trim();
      const fullM = cand.match(/^(\d{1,4}(?:[\/-][A-ZÀ-Ỹa-zà-ỹ0-9.\-–]+)+)/);
      if (fullM) {
        so = fullM[1].replace(/–/g, '-').trim();
      } else {
        const numOnly = cand.match(/^(\d{1,4})\b/);
        if (numOnly) so = numOnly[1].length === 1 ? '0' + numOnly[1] : numOnly[1];
      }
    }
    if (!so) {
      const mFnSo = fnBase.match(/^\d{4}[._-]\d{1,2}[._-]\d{1,2}\.\s*([^\s.]+(?:-[^\s.]+)+)\./);
      if (mFnSo && /\d/.test(mFnSo[1])) so = mFnSo[1];
    }

    let ty = '';
    const mVv = raw.match(/V\/v\s+([^\n]+)/i);
    if (mVv) {
      ty = mVv[1].trim().replace(/[.;]+$/, '');
    } else {
      const typeName = up.find(l => typeRules.some(([, rx]) => rx.test(l)));
      if (typeName) {
        const idx = up.indexOf(typeName);
        if (lines[idx + 1] && !/^(Căn cứ|Kính|QUYẾT|Điều|I+\.)/i.test(lines[idx + 1])) {
          ty = lines[idx + 1].trim().replace(/[.;]+$/, '');
        }
      }
    }
    if (!ty) {
      ty = fnBase
        .replace(/^\d{4}[._-]\d{1,2}[._-]\d{1,2}[._\s-]*/, '')
        .replace(/^[^\s.]*(?:-[^\s.]+)+\.\s*/, '')
        .replace(/^(NQ|QĐ|QD|QC|QyĐ|QyD|TB|KH|BC|TTr|PT|BB|GM|ĐA|DA|CV)[\s_-]+/i, '')
        .trim() || fnBase;
    }

    return { date, loai, so, ty };
  }

  async function inspectBatchFile(file) {
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    const lines = [];
    let note = 'Nhận diện từ nội dung';
    try {
      if (ext === 'docx') {
        const Zip = await ensureJSZip();
        const zip = await Zip.loadAsync(file);
        const docXml = await zip.file('word/document.xml')?.async('string');
        if (docXml) {
          const parser = new DOMParser();
          const xd = parser.parseFromString(docXml, 'application/xml');
          const ps = [...xd.getElementsByTagName('w:p')];
          for (let i = 0; i < Math.min(ps.length, 45); i++) {
            const t = [...ps[i].getElementsByTagName('w:t')].map(x => x.textContent).join('').replace(/\s+/g, ' ').trim();
            if (t) lines.push(t);
          }
        }
      } else if (ext === 'pdf') {
        const pdfjs = await ensurePdfJs();
        const buf = await file.arrayBuffer();
        const pdf = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
        for (let pno = 1; pno <= Math.min(pdf.numPages, 2); pno++) {
          const page = await pdf.getPage(pno);
          const tc = await page.getTextContent();
          const rows = new Map();
          tc.items.forEach(it => {
            const s = (it.str || '').trim();
            if (!s) return;
            const y = Math.round((it.transform?.[5] || 0) / 3) * 3;
            if (!rows.has(y)) rows.set(y, []);
            rows.get(y).push({ x: it.transform?.[4] || 0, s });
          });
          [...rows.keys()].sort((a, b) => b - a).forEach(y => {
            const line = rows.get(y).sort((a, b) => a.x - b.x).map(x => x.s).join(' ').trim();
            if (line) lines.push(line);
          });
        }
        if (!lines.length) note = 'PDF scan chưa có lớp chữ (dự đoán từ tên cũ – sửa trực tiếp hoặc bấm OCR)';
      } else {
        note = 'Ảnh scan (nhập trực tiếp thông tin hoặc bấm OCR)';
      }
    } catch (_) {
      note = 'Đọc nội dung không thành công, lấy theo tên file cũ';
    }
    const meta = extractQuickMeta(lines, file.name);
    return {
      id: 'bt-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      file,
      ext: ext ? '.' + ext : '',
      oldName: file.name,
      date: meta.date,
      loai: meta.loai,
      so: meta.so,
      ty: meta.ty,
      customName: null,
      note
    };
  }

  function buildTargetName(item) {
    if (item.customName !== null) {
      let base = sanitizeFilenamePart(item.customName);
      if (batchState.noAccent) base = stripVN(base);
      return (base || 'van-ban') + item.ext;
    }
    const [yyyy = '', mm = '', dd = ''] = String(item.date || iso()).split('-');
    let loaiStr = sanitizeFilenamePart(item.loai || 'VB');
    let tyStr = sanitizeFilenamePart((item.ty || '').replace(/^V\/v\s*:?\s*/i, ''));
    let soStr = sanitizeSoPart(item.so || '');
    if (batchState.noAccent) {
      loaiStr = stripVN(loaiStr);
      tyStr = stripVN(tyStr);
      soStr = stripVN(soStr);
    }
    tyStr = tyStr.slice(0, 140).trim();

    const datePrefix = `${yyyy}.${mm}.${dd}.`;
    const bodyPart = `${loaiStr}${tyStr ? ' ' + tyStr : ''}`.trim();
    let out = soStr
      ? `${datePrefix} ${soStr}. ${bodyPart}`
      : `${datePrefix} ${bodyPart}`;

    out = out.replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s{2,}/g, ' ').replace(/^\s*[-_.]+\s*|\s*[-_.]+\s*$/g, '').trim();
    if (!out) out = 'van-ban';
    return out + item.ext;
  }

  function resolveUniqueBatchNames() {
    const used = new Map();
    return batchState.items.map(it => {
      const raw = buildTargetName(it);
      const dot = raw.lastIndexOf('.');
      const stem = dot > 0 ? raw.slice(0, dot) : raw;
      const ext = dot > 0 ? raw.slice(dot) : '';
      const key = raw.toLowerCase();
      const cnt = (used.get(key) || 0) + 1;
      used.set(key, cnt);
      return cnt === 1 ? raw : `${stem} (${cnt})${ext}`;
    });
  }

  function renderBatchTab() {
    const el = q('#batch');
    if (!el) return;
    const finalNames = resolveUniqueBatchNames();

    el.innerHTML = `<div class="card">
      <b>Chuẩn hóa & Đổi tên tệp văn bản hàng loạt (Local)</b>
      <p class="mu" style="margin:4px 0 10px">Tải lên nhiều tệp <b>.docx</b>, <b>.pdf</b> hoặc bản scan để tự động đọc ngày ban hành, loại văn bản, số hiệu, trích yếu và xuất lại với tên file chuẩn hóa đồng bộ.</p>
      ${SEC_BANNER}
      <div class="drop" id="bt-drop" style="margin-top:10px">
        <input type="file" id="bt-files" multiple accept=".docx,.pdf,.png,.jpg,.jpeg,.webp" style="display:none">
        <b>Kéo thả nhiều file văn bản vào đây hoặc bấm để chọn nhiều file cùng lúc</b>
        <div class="mu" style="margin-top:4px;font-size:12px">Tệp gốc được giữ nguyên 100% nội dung và xử lý hoàn toàn trên máy của bạn.</div>
      </div>

      <div style="margin-top:12px">
        <label style="display:flex;align-items:center;gap:6px;margin:0;cursor:pointer;font-weight:400">
          <input type="checkbox" id="bt-noacc" style="width:auto"${batchState.noAccent ? ' checked' : ''}> Bỏ dấu tiếng Việt (khuyến nghị tránh lỗi font/URL)
        </label>
      </div>

      <div class="bar" style="margin-top:12px">
        <button type="button" class="btn p" id="bt-dl-zip"${!batchState.items.length ? ' disabled' : ''}>Tải toàn bộ file .ZIP (${batchState.items.length} file)</button>
        <button type="button" class="btn" id="bt-regen"${!batchState.items.length ? ' disabled' : ''}>Áp dụng lại quy tắc chuẩn cho toàn bộ bảng</button>
        <button type="button" class="btn d" id="bt-clear"${!batchState.items.length ? ' disabled' : ''}>Xóa danh sách</button>
      </div>

      ${batchState.items.length ? `<div class="bt-tbl-wrap"><table class="bt-tbl">
        <thead><tr><th>#</th><th>Tên cũ</th><th>Ngày</th><th>Loại</th><th>Số &amp; ký hiệu</th><th>Trích yếu nhận diện</th><th>Tên file mới (chỉnh sửa trực tiếp)</th><th>Thao tác</th></tr></thead>
        <tbody>
          ${batchState.items.map((it, idx) => {
            const newFn = finalNames[idx];
            const stem = newFn.slice(0, newFn.length - it.ext.length);
            return `<tr data-bt-idx="${idx}">
              <td>${idx + 1}</td>
              <td><b>${esc(it.oldName)}</b><div class="mu" style="font-size:11px">${esc(it.note)} · ${fmtBytes(it.file.size)}</div></td>
              <td><input type="date" class="bt-in-date" value="${at(it.date)}" style="width:128px"></td>
              <td><input class="bt-in-loai" value="${at(it.loai)}" style="width:66px"></td>
              <td><input class="bt-in-so" value="${at(it.so)}" placeholder="VD: 12/KH-TTĐMST" style="width:122px"></td>
              <td><input class="bt-in-ty" value="${at(it.ty)}" style="min-width:190px"></td>
              <td><div style="display:flex;align-items:center;gap:4px"><input class="bt-in-out" value="${at(stem)}" style="min-width:220px"><span class="mu" style="font-size:12px">${esc(it.ext)}</span></div></td>
              <td style="white-space:nowrap">
                <button type="button" class="btn bt-one-dl" style="padding:4px 8px;font-size:12px">Tải</button>
                ${it.ext === '.pdf' || ['.png', '.jpg', '.jpeg', '.webp'].includes(it.ext) ? '<button type="button" class="btn bt-one-ocr" style="padding:4px 8px;font-size:12px">OCR</button>' : ''}
                <button type="button" class="btn d bt-one-del" style="padding:4px 8px;font-size:12px">×</button>
              </td>
            </tr>`;
          }).join('')}
        </tbody>
      </table></div>` : '<p class="mu" style="margin-top:12px">Chưa có tệp nào trong hàng đợi đổi tên.</p>'}
    </div>`;

    bindBatchEvents();
  }

  function bindBatchEvents() {
    const drop = q('#bt-drop'), inp = q('#bt-files');
    const addFiles = async fileList => {
      const files = [...(fileList || [])];
      if (!files.length) return;
      msg(`Đang phân tích ${files.length} tệp...`);
      for (const f of files) {
        const item = await inspectBatchFile(f);
        batchState.items.push(item);
      }
      renderBatchTab();
      msg(`Đã nạp ${files.length} tệp vào danh sách đổi tên.`);
    };
    if (drop && inp) {
      drop.onclick = () => inp.click();
      drop.ondragover = e => { e.preventDefault(); drop.classList.add('ov'); };
      drop.ondragleave = () => drop.classList.remove('ov');
      drop.ondrop = e => { e.preventDefault(); drop.classList.remove('ov'); addFiles(e.dataTransfer.files); };
      inp.onchange = () => addFiles(inp.files);
    }

    const noAccEl = q('#bt-noacc');
    if (noAccEl) noAccEl.onchange = () => { batchState.noAccent = noAccEl.checked; renderBatchTab(); };

    const regen = q('#bt-regen');
    if (regen) regen.onclick = () => { batchState.items.forEach(x => { x.customName = null; }); renderBatchTab(); msg('Đã tạo lại tên mới theo quy tắc chuẩn cho toàn bộ bảng.'); };
    const clr = q('#bt-clear');
    if (clr) clr.onclick = () => { batchState.items = []; renderBatchTab(); };

    const dlZip = q('#bt-dl-zip');
    if (dlZip) dlZip.onclick = async () => {
      if (!batchState.items.length) return;
      dlZip.disabled = true;
      const oldT = dlZip.textContent;
      dlZip.textContent = 'Đang đóng gói ZIP...';
      try {
        const Zip = await ensureJSZip();
        const zip = new Zip();
        const names = resolveUniqueBatchNames();
        for (let i = 0; i < batchState.items.length; i++) {
          const buf = await batchState.items[i].file.arrayBuffer();
          zip.file(names[i], buf);
        }
        const blob = await zip.generateAsync({ type: 'blob' });
        downloadBlob(blob, `${iso().replace(/-/g, '.')}. van-ban-da-chuan-hoa-ten.zip`);
        msg('Đã tải về gói ZIP chứa toàn bộ tệp đã đổi tên chuẩn.');
      } catch (e) {
        msg('Không đóng gói được ZIP: ' + (e.message || e));
      } finally {
        dlZip.disabled = false;
        dlZip.textContent = oldT;
      }
    };

    qa('.bt-tbl tbody tr').forEach(tr => {
      const idx = Number(tr.dataset.btIdx);
      const it = batchState.items[idx];
      if (!it) return;
      const refreshRowOut = () => {
        if (it.customName !== null) return;
        const full = resolveUniqueBatchNames()[idx];
        const outIn = tr.querySelector('.bt-in-out');
        if (outIn) outIn.value = full.slice(0, full.length - it.ext.length);
      };
      tr.querySelector('.bt-in-date').oninput = e => { it.date = e.target.value; refreshRowOut(); };
      tr.querySelector('.bt-in-loai').oninput = e => { it.loai = e.target.value; refreshRowOut(); };
      tr.querySelector('.bt-in-so').oninput = e => { it.so = e.target.value; refreshRowOut(); };
      tr.querySelector('.bt-in-ty').oninput = e => { it.ty = e.target.value; refreshRowOut(); };
      tr.querySelector('.bt-in-out').oninput = e => { it.customName = e.target.value; };

      tr.querySelector('.bt-one-dl').onclick = async () => {
        const finalName = resolveUniqueBatchNames()[idx];
        const buf = await it.file.arrayBuffer();
        downloadBlob(new Blob([buf], { type: it.file.type || 'application/octet-stream' }), finalName);
      };
      const ocrBtn = tr.querySelector('.bt-one-ocr');
      if (ocrBtn) ocrBtn.onclick = () => {
        openOcrModal(it.file, txt => {
          const meta = extractQuickMeta(String(txt || '').split(/\r?\n/).filter(Boolean), it.oldName);
          it.date = meta.date;
          it.loai = meta.loai;
          it.so = meta.so;
          it.ty = meta.ty;
          it.customName = null;
          it.note = 'Đã nhận diện bằng OCR cục bộ';
          renderBatchTab();
        });
      };
      tr.querySelector('.bt-one-del').onclick = () => {
        batchState.items.splice(idx, 1);
        renderBatchTab();
      };
    });
  }

  /* ========================================================================
   * PHẦN 3: BỘ CÔNG CỤ PDF CỤC BỘ (#pdf-tools) – MỤC 6
   * ======================================================================== */
  const pdfToolState = {
    sub: 'compress', // compress | merge | split | clean
    compressFile: null,
    compressLevel: 'medium',
    compressBusy: false,
    compressResult: null,
    mergeFiles: [],
    mergeBookmarks: true,
    splitFile: null,
    splitPagesCount: 0,
    splitMode: 'ranges',
    splitRanges: '1-2',
    cleanFile: null,
    cleanPages: [], // { pageNum, width, height, aspectLandscape, rotate, blank, keep, inkRatio, thumbDataUrl }
    cleanBusy: false
  };

  function renderPdfTab() {
    const el = q('#pdf-tools');
    if (!el) return;
    const sub = pdfToolState.sub;

    el.innerHTML = `<div class="card">
      <b>Bộ công cụ xử lý PDF văn thư (Chạy 100% cục bộ trên trình duyệt)</b>
      <p class="mu" style="margin:4px 0 10px">Nén giảm dung lượng, ghép nối, tách trang, tự xoay chiều & loại bỏ trang trắng cho tài liệu scan 2 mặt — toàn bộ tệp được xử lý ngay trên máy, không tải lên máy chủ.</p>
      ${SEC_BANNER}
      <div class="tools-tabs">
        <button type="button" class="btn${sub === 'compress' ? ' on' : ''}" data-psub="compress">1. Nén dung lượng PDF</button>
        <button type="button" class="btn${sub === 'merge' ? ' on' : ''}" data-psub="merge">2. Ghép nhiều PDF</button>
        <button type="button" class="btn${sub === 'split' ? ' on' : ''}" data-psub="split">3. Tách trang PDF</button>
        <button type="button" class="btn${sub === 'clean' ? ' on' : ''}" data-psub="clean">4. Xoay chiều & Lọc trang trắng</button>
      </div>
      <div id="pdf-sub-body"></div>
    </div>`;

    qa('[data-psub]').forEach(b => {
      b.onclick = () => { pdfToolState.sub = b.dataset.psub; renderPdfTab(); };
    });

    const body = q('#pdf-sub-body');
    if (sub === 'compress') renderPdfCompress(body);
    else if (sub === 'merge') renderPdfMerge(body);
    else if (sub === 'split') renderPdfSplit(body);
    else renderPdfClean(body);
  }

  function renderPdfCompress(body) {
    const f = pdfToolState.compressFile;
    const res = pdfToolState.compressResult;
    body.innerHTML = `
      <div class="drop" id="pc-drop">
        <input type="file" id="pc-file" accept=".pdf" style="display:none">
        <b>${f ? esc(f.name) + ' (' + fmtBytes(f.size) + ')' : 'Chọn tệp PDF cần nén dung lượng'}</b>
        <div class="mu" style="font-size:12px;margin-top:4px">Kéo thả hoặc bấm để chọn tệp .pdf</div>
      </div>
      <div class="row" style="margin-top:10px">
        <div>
          <label>Mức độ nén</label>
          <select id="pc-lvl">
            <option value="light"${pdfToolState.compressLevel === 'light' ? ' selected' : ''}>Nhẹ (Giữ chữ vector gốc, tối ưu luồng dữ liệu)</option>
            <option value="medium"${pdfToolState.compressLevel === 'medium' ? ' selected' : ''}>Trung bình (150 DPI – Khuyên dùng cho bản scan gửi mạng)</option>
            <option value="strong"${pdfToolState.compressLevel === 'strong' ? ' selected' : ''}>Mạnh (100 DPI – Giảm dung lượng tối đa)</option>
          </select>
        </div>
        <div style="display:flex;align-items:flex-end">
          <button type="button" class="btn p" id="pc-run"${!f || pdfToolState.compressBusy ? ' disabled' : ''}>${pdfToolState.compressBusy ? 'Đang nén PDF...' : 'Thực hiện nén PDF'}</button>
        </div>
      </div>
      <div id="pc-prog" class="mu" style="margin-top:8px;font-size:12.5px"></div>
      ${res ? `<div class="it ok" style="margin-top:10px">
        <b>Nén hoàn tất:</b> Dung lượng gốc <b>${fmtBytes(res.origSize)}</b> → Sau nén <b>${fmtBytes(res.newSize)}</b>
        (${res.pct > 0 ? 'Giảm ' + res.pct + '%' : 'Tệp gốc đã tối ưu sẵn'}).
        <div class="bar" style="margin-top:8px"><button type="button" class="btn p" id="pc-dl">Tải xuống PDF đã nén</button></div>
      </div>` : ''}
    `;

    const drop = q('#pc-drop'), inp = q('#pc-file');
    const setF = file => { if (!file) return; pdfToolState.compressFile = file; pdfToolState.compressResult = null; renderPdfTab(); };
    drop.onclick = () => inp.click();
    drop.ondragover = e => { e.preventDefault(); drop.classList.add('ov'); };
    drop.ondragleave = () => drop.classList.remove('ov');
    drop.ondrop = e => { e.preventDefault(); drop.classList.remove('ov'); if (e.dataTransfer.files[0]) setF(e.dataTransfer.files[0]); };
    inp.onchange = () => { if (inp.files[0]) setF(inp.files[0]); };
    q('#pc-lvl').onchange = e => { pdfToolState.compressLevel = e.target.value; };

    if (res && q('#pc-dl')) {
      q('#pc-dl').onclick = () => downloadBlob(res.blob, res.fileName);
    }

    q('#pc-run').onclick = async () => {
      if (!f || pdfToolState.compressBusy) return;
      pdfToolState.compressBusy = true;
      renderPdfTab();
      const prog = q('#pc-prog');
      try {
        const lib = await ensurePdfLib();
        const buf = await f.arrayBuffer();
        let outBytes;
        if (pdfToolState.compressLevel === 'light') {
          if (prog) prog.textContent = 'Đang tái cấu trúc & tối ưu luồng PDF...';
          const src = await lib.PDFDocument.load(buf, { ignoreEncryption: true });
          outBytes = await src.save({ useObjectStreams: true, addDefaultPage: false });
        } else {
          const pdfjs = await ensurePdfJs();
          const pdf = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
          const dpiScale = pdfToolState.compressLevel === 'strong' ? 100 / 72 : 150 / 72;
          const quality = pdfToolState.compressLevel === 'strong' ? 0.58 : 0.78;
          const outDoc = await lib.PDFDocument.create();
          for (let i = 1; i <= pdf.numPages; i++) {
            if (prog) prog.textContent = `Đang tối ưu trang ${i}/${pdf.numPages}...`;
            const page = await pdf.getPage(i);
            const origVp = page.getViewport({ scale: 1 });
            const renderVp = page.getViewport({ scale: dpiScale });
            const cv = document.createElement('canvas');
            cv.width = Math.max(1, Math.round(renderVp.width));
            cv.height = Math.max(1, Math.round(renderVp.height));
            const ctx = cv.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, cv.width, cv.height);
            await page.render({ canvasContext: ctx, viewport: renderVp }).promise;
            const jpgBlob = await new Promise(r => cv.toBlob(r, 'image/jpeg', quality));
            const jpgBytes = await jpgBlob.arrayBuffer();
            const img = await outDoc.embedJpg(jpgBytes);
            const np = outDoc.addPage([origVp.width, origVp.height]);
            np.drawImage(img, { x: 0, y: 0, width: origVp.width, height: origVp.height });
          }
          outBytes = await outDoc.save({ useObjectStreams: true });
        }
        const blob = new Blob([outBytes], { type: 'application/pdf' });
        const pct = f.size > 0 ? Math.round(((f.size - blob.size) / f.size) * 100) : 0;
        pdfToolState.compressResult = {
          blob,
          origSize: f.size,
          newSize: blob.size,
          pct,
          fileName: f.name.replace(/\.pdf$/i, '') + '-da-nen.pdf'
        };
        msg('Đã nén xong PDF.');
      } catch (e) {
        msg('Không nén được PDF: ' + (e.message || e));
      } finally {
        pdfToolState.compressBusy = false;
        renderPdfTab();
      }
    };
  }

  function renderPdfMerge(body) {
    const list = pdfToolState.mergeFiles;
    body.innerHTML = `
      <div class="drop" id="pm-drop">
        <input type="file" id="pm-files" multiple accept=".pdf" style="display:none">
        <b>Chọn hoặc kéo thả nhiều tệp PDF cần ghép nối</b>
        <div class="mu" style="font-size:12px;margin-top:4px">Sắp xếp lại thứ tự bằng nút ↑ / ↓ trước khi ghép</div>
      </div>
      <div style="margin-top:10px">
        ${list.length ? list.map((f, i) => `
          <div class="pdf-list-item">
            <div><b>${i + 1}. ${esc(f.name)}</b> <span class="mu" style="font-size:12px">(${fmtBytes(f.size)})</span></div>
            <div class="bar" style="margin:0">
              <button type="button" class="btn pm-up" data-i="${i}" style="padding:3px 8px"${i === 0 ? ' disabled' : ''}>↑</button>
              <button type="button" class="btn pm-dn" data-i="${i}" style="padding:3px 8px"${i === list.length - 1 ? ' disabled' : ''}>↓</button>
              <button type="button" class="btn d pm-del" data-i="${i}" style="padding:3px 8px">×</button>
            </div>
          </div>`).join('') : '<p class="mu">Chưa chọn tệp PDF nào để ghép.</p>'}
      </div>
      <div class="bar" style="margin-top:12px">
        <button type="button" class="btn p" id="pm-run"${list.length < 2 ? ' disabled' : ''}>Ghép ${list.length} file PDF & Tải xuống</button>
        <button type="button" class="btn d" id="pm-clr"${!list.length ? ' disabled' : ''}>Xóa danh sách</button>
      </div>
    `;
    const drop = q('#pm-drop'), inp = q('#pm-files');
    const add = files => {
      [...(files || [])].forEach(f => {
        if ((f.name || '').toLowerCase().endsWith('.pdf') || f.type === 'application/pdf') pdfToolState.mergeFiles.push(f);
      });
      renderPdfTab();
    };
    drop.onclick = () => inp.click();
    drop.ondragover = e => { e.preventDefault(); drop.classList.add('ov'); };
    drop.ondragleave = () => drop.classList.remove('ov');
    drop.ondrop = e => { e.preventDefault(); drop.classList.remove('ov'); add(e.dataTransfer.files); };
    inp.onchange = () => add(inp.files);

    qa('.pm-up').forEach(b => b.onclick = () => {
      const i = +b.dataset.i;
      if (i > 0) { [list[i - 1], list[i]] = [list[i], list[i - 1]]; renderPdfTab(); }
    });
    qa('.pm-dn').forEach(b => b.onclick = () => {
      const i = +b.dataset.i;
      if (i < list.length - 1) { [list[i], list[i + 1]] = [list[i + 1], list[i]]; renderPdfTab(); }
    });
    qa('.pm-del').forEach(b => b.onclick = () => { list.splice(+b.dataset.i, 1); renderPdfTab(); });
    q('#pm-clr').onclick = () => { pdfToolState.mergeFiles = []; renderPdfTab(); };

    q('#pm-run').onclick = async () => {
      if (list.length < 2) return;
      const btn = q('#pm-run');
      btn.disabled = true;
      btn.textContent = 'Đang ghép PDF...';
      try {
        const lib = await ensurePdfLib();
        const merged = await lib.PDFDocument.create();
        for (const f of list) {
          const buf = await f.arrayBuffer();
          const src = await lib.PDFDocument.load(buf, { ignoreEncryption: true });
          const copied = await merged.copyPages(src, src.getPageIndices());
          copied.forEach(p => merged.addPage(p));
        }
        const bytes = await merged.save({ useObjectStreams: true });
        downloadBlob(new Blob([bytes], { type: 'application/pdf' }), `${iso().replace(/-/g, '.')}. ghep-${list.length}-tep.pdf`);
        msg(`Đã ghép thành công ${list.length} tệp PDF.`);
      } catch (e) {
        msg('Lỗi ghép PDF: ' + (e.message || e));
      } finally {
        renderPdfTab();
      }
    };
  }

  function renderPdfSplit(body) {
    const f = pdfToolState.splitFile;
    body.innerHTML = `
      <div class="drop" id="ps-drop">
        <input type="file" id="ps-file" accept=".pdf" style="display:none">
        <b>${f ? `${esc(f.name)} (${pdfToolState.splitPagesCount} trang · ${fmtBytes(f.size)})` : 'Chọn tệp PDF cần tách trang'}</b>
        <div class="mu" style="font-size:12px;margin-top:4px">Kéo thả hoặc bấm để chọn tệp .pdf</div>
      </div>
      <div class="row" style="margin-top:10px">
        <div>
          <label>Kiểu tách trang</label>
          <select id="ps-mode">
            <option value="ranges"${pdfToolState.splitMode === 'ranges' ? ' selected' : ''}>Tách theo nhóm khoảng trang (nhiều tệp trong 1 gói ZIP)</option>
            <option value="extract"${pdfToolState.splitMode === 'extract' ? ' selected' : ''}>Trích xuất các trang đã nhập thành 1 tệp PDF</option>
            <option value="each"${pdfToolState.splitMode === 'each' ? ' selected' : ''}>Tách mỗi trang thành 1 file PDF riêng (.ZIP)</option>
          </select>
        </div>
        <div id="ps-range-w" style="display:${pdfToolState.splitMode === 'each' ? 'none' : ''}">
          <label>Khoảng trang (VD: 1-3, 4-5, 8)</label>
          <input id="ps-ranges" value="${at(pdfToolState.splitRanges)}" placeholder="VD: 1-3, 4-6">
        </div>
      </div>
      <div class="bar" style="margin-top:12px">
        <button type="button" class="btn p" id="ps-run"${!f ? ' disabled' : ''}>Thực hiện tách PDF</button>
      </div>
    `;

    const drop = q('#ps-drop'), inp = q('#ps-file');
    const setF = async file => {
      if (!file) return;
      try {
        const lib = await ensurePdfLib();
        const buf = await file.arrayBuffer();
        const doc = await lib.PDFDocument.load(buf, { ignoreEncryption: true });
        pdfToolState.splitFile = file;
        pdfToolState.splitPagesCount = doc.getPageCount();
        pdfToolState.splitRanges = `1-${Math.min(2, pdfToolState.splitPagesCount)}`;
        renderPdfTab();
      } catch (e) {
        msg('Không đọc được file PDF: ' + (e.message || e));
      }
    };
    drop.onclick = () => inp.click();
    drop.ondragover = e => { e.preventDefault(); drop.classList.add('ov'); };
    drop.ondragleave = () => drop.classList.remove('ov');
    drop.ondrop = e => { e.preventDefault(); drop.classList.remove('ov'); if (e.dataTransfer.files[0]) setF(e.dataTransfer.files[0]); };
    inp.onchange = () => { if (inp.files[0]) setF(inp.files[0]); };

    q('#ps-mode').onchange = e => { pdfToolState.splitMode = e.target.value; renderPdfTab(); };
    if (q('#ps-ranges')) q('#ps-ranges').oninput = e => { pdfToolState.splitRanges = e.target.value; };

    q('#ps-run').onclick = async () => {
      if (!f) return;
      const btn = q('#ps-run');
      btn.disabled = true;
      btn.textContent = 'Đang tách trang...';
      try {
        const lib = await ensurePdfLib();
        const src = await lib.PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
        const max = src.getPageCount();
        const stem = f.name.replace(/\.pdf$/i, '');

        if (pdfToolState.splitMode === 'extract') {
          const pages = parsePageSelection(pdfToolState.splitRanges, max);
          const out = await lib.PDFDocument.create();
          const copied = await out.copyPages(src, pages.map(p => p - 1));
          copied.forEach(p => out.addPage(p));
          const bytes = await out.save({ useObjectStreams: true });
          downloadBlob(new Blob([bytes], { type: 'application/pdf' }), `${stem}-trich-trang.pdf`);
          msg(`Đã trích xuất ${pages.length} trang ra file PDF mới.`);
        } else {
          const Zip = await ensureJSZip();
          const zip = new Zip();
          if (pdfToolState.splitMode === 'each') {
            for (let i = 0; i < max; i++) {
              const out = await lib.PDFDocument.create();
              const [cp] = await out.copyPages(src, [i]);
              out.addPage(cp);
              zip.file(`${stem}-trang-${String(i + 1).padStart(2, '0')}.pdf`, await out.save());
            }
          } else {
            const groups = String(pdfToolState.splitRanges || `1-${max}`).split(/[,;]+/).map(s => s.trim()).filter(Boolean);
            for (let gi = 0; gi < groups.length; gi++) {
              const pList = parsePageSelection(groups[gi], max);
              const out = await lib.PDFDocument.create();
              const copied = await out.copyPages(src, pList.map(p => p - 1));
              copied.forEach(p => out.addPage(p));
              zip.file(`${stem}-phan-${gi + 1}-tr${groups[gi].replace(/[^\d-]/g, '')}.pdf`, await out.save());
            }
          }
          const zBlob = await zip.generateAsync({ type: 'blob' });
          downloadBlob(zBlob, `${stem}-tach-trang.zip`);
          msg('Đã tách PDF và đóng gói thành tệp .ZIP.');
        }
      } catch (e) {
        msg('Lỗi tách PDF: ' + (e.message || e));
      } finally {
        renderPdfTab();
      }
    };
  }

  function renderPdfClean(body) {
    const f = pdfToolState.cleanFile;
    const pages = pdfToolState.cleanPages;
    const blankCount = pages.filter(p => p.blank).length;
    const keptCount = pages.filter(p => p.keep).length;

    body.innerHTML = `
      <div class="drop" id="pl-drop">
        <input type="file" id="pl-file" accept=".pdf" style="display:none">
        <b>${f ? `${esc(f.name)} (${pages.length} trang · ${fmtBytes(f.size)})` : 'Chọn tệp PDF scan để tự xoay chiều & lọc trang trắng'}</b>
        <div class="mu" style="font-size:12px;margin-top:4px">Hệ thống tự phân tích mật độ mực từng trang để gợi ý loại bỏ trang trắng (khi scan 2 mặt) và đồng bộ hướng dọc/ngang.</div>
      </div>
      ${pdfToolState.cleanBusy ? '<p class="mu" style="margin-top:10px">Đang dựng ảnh xem trước và phân tích trang trắng...</p>' : ''}
      ${pages.length ? `
        <div class="bar" style="margin-top:12px">
          <button type="button" class="btn" id="pl-auto-rot">Tự xoay đồng bộ hướng chính</button>
          <button type="button" class="btn" id="pl-rot-all">Xoay tất cả +90°</button>
          <button type="button" class="btn" id="pl-drop-blank">Tự bỏ trang trắng (${blankCount} trang nghi trắng)</button>
          <button type="button" class="btn" id="pl-keep-all">Giữ lại tất cả</button>
          <button type="button" class="btn p" id="pl-export"${keptCount === 0 ? ' disabled' : ''}>Xuất PDF sạch (${keptCount}/${pages.length} trang)</button>
        </div>
        <div class="pdf-thumb-grid">
          ${pages.map((p, idx) => `
            <div class="pdf-thumb${p.blank ? ' blank' : ''}${!p.keep ? ' off' : ''}" data-pl-idx="${idx}">
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px">
                <b>Trang ${p.pageNum}</b>
                ${p.blank ? '<span class="tag" style="background:#fef3c7;color:#92400e">Nghi trang trắng</span>' : `<span class="mu">${(p.inkRatio * 100).toFixed(1)}% mực</span>`}
              </div>
              <img src="${p.thumbDataUrl}" alt="Trang ${p.pageNum}" style="max-width:100%;max-height:165px;object-fit:contain;transform:rotate(${p.rotate}deg);transition:transform .15s;border:1px solid var(--bd);background:#fff">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:4px">
                <label style="display:flex;align-items:center;gap:4px;margin:0;font-size:12px;font-weight:500;cursor:pointer">
                  <input type="checkbox" class="pl-chk" style="width:auto"${p.keep ? ' checked' : ''}> Giữ trang
                </label>
                <button type="button" class="btn pl-rot" style="padding:2px 7px;font-size:12px">+90°</button>
              </div>
            </div>`).join('')}
        </div>
      ` : ''}
    `;

    const drop = q('#pl-drop'), inp = q('#pl-file');
    const analyzeCleanPdf = async file => {
      if (!file) return;
      pdfToolState.cleanFile = file;
      pdfToolState.cleanPages = [];
      pdfToolState.cleanBusy = true;
      renderPdfTab();
      try {
        const pdfjs = await ensurePdfJs();
        const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
        const arr = [];
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const vp = page.getViewport({ scale: 0.45 });
          const cv = document.createElement('canvas');
          cv.width = Math.max(1, Math.round(vp.width));
          cv.height = Math.max(1, Math.round(vp.height));
          const ctx = cv.getContext('2d', { willReadFrequently: true });
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, cv.width, cv.height);
          await page.render({ canvasContext: ctx, viewport: vp }).promise;

          // Tính tỷ lệ điểm ảnh có mực (bỏ qua 3% viền mép giấy)
          const img = ctx.getImageData(0, 0, cv.width, cv.height).data;
          const x0 = Math.floor(cv.width * 0.04), x1 = Math.ceil(cv.width * 0.96);
          const y0 = Math.floor(cv.height * 0.04), y1 = Math.ceil(cv.height * 0.96);
          let ink = 0, total = 0;
          for (let y = y0; y < y1; y++) {
            for (let x = x0; x < x1; x++) {
              const idx = (y * cv.width + x) * 4;
              const lum = 0.299 * img[idx] + 0.587 * img[idx + 1] + 0.114 * img[idx + 2];
              if (lum < 235) ink++;
              total++;
            }
          }
          const inkRatio = total ? ink / total : 1;
          const tc = await page.getTextContent();
          const hasText = tc.items.some(it => (it.str || '').trim().length > 0);
          const blank = !hasText && inkRatio < 0.0045;

          arr.push({
            pageNum: i,
            width: vp.width,
            height: vp.height,
            aspectLandscape: vp.width > vp.height,
            rotate: 0,
            blank,
            keep: !blank,
            inkRatio,
            thumbDataUrl: cv.toDataURL('image/jpeg', 0.72)
          });
        }
        pdfToolState.cleanPages = arr;
      } catch (e) {
        msg('Lỗi phân tích PDF: ' + (e.message || e));
      } finally {
        pdfToolState.cleanBusy = false;
        renderPdfTab();
      }
    };
    drop.onclick = () => inp.click();
    drop.ondragover = e => { e.preventDefault(); drop.classList.add('ov'); };
    drop.ondragleave = () => drop.classList.remove('ov');
    drop.ondrop = e => { e.preventDefault(); drop.classList.remove('ov'); if (e.dataTransfer.files[0]) analyzeCleanPdf(e.dataTransfer.files[0]); };
    inp.onchange = () => { if (inp.files[0]) analyzeCleanPdf(inp.files[0]); };

    if (!pages.length) return;

    q('#pl-auto-rot').onclick = () => {
      const landCount = pages.filter(p => p.aspectLandscape).length;
      const majorityLandscape = landCount > pages.length / 2;
      let changed = 0;
      pages.forEach(p => {
        if (p.aspectLandscape !== majorityLandscape) {
          p.rotate = (p.rotate + 90) % 360;
          p.aspectLandscape = !p.aspectLandscape;
          changed++;
        }
      });
      renderPdfTab();
      msg(changed ? `Đã tự xoay ${changed} trang để đồng bộ hướng.` : 'Các trang đã cùng hướng sẵn.');
    };
    q('#pl-rot-all').onclick = () => {
      pages.forEach(p => { p.rotate = (p.rotate + 90) % 360; });
      renderPdfTab();
    };
    q('#pl-drop-blank').onclick = () => {
      pages.forEach(p => { if (p.blank) p.keep = false; });
      renderPdfTab();
    };
    q('#pl-keep-all').onclick = () => {
      pages.forEach(p => { p.keep = true; });
      renderPdfTab();
    };

    qa('.pdf-thumb').forEach(card => {
      const idx = +card.dataset.plIdx;
      const p = pages[idx];
      card.querySelector('.pl-chk').onchange = e => { p.keep = e.target.checked; renderPdfTab(); };
      card.querySelector('.pl-rot').onclick = () => { p.rotate = (p.rotate + 90) % 360; renderPdfTab(); };
    });

    q('#pl-export').onclick = async () => {
      const kept = pages.filter(p => p.keep);
      if (!kept.length) { msg('Hãy chọn giữ ít nhất 1 trang.'); return; }
      const btn = q('#pl-export');
      btn.disabled = true;
      btn.textContent = 'Đang xuất PDF sạch...';
      try {
        const lib = await ensurePdfLib();
        const src = await lib.PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
        const out = await lib.PDFDocument.create();
        const copied = await out.copyPages(src, kept.map(p => p.pageNum - 1));
        copied.forEach((pg, idx) => {
          const rotAdd = kept[idx].rotate || 0;
          if (rotAdd) {
            const cur = pg.getRotation().angle || 0;
            pg.setRotation(lib.degrees((cur + rotAdd) % 360));
          }
          out.addPage(pg);
        });
        const bytes = await out.save({ useObjectStreams: true });
        downloadBlob(new Blob([bytes], { type: 'application/pdf' }), f.name.replace(/\.pdf$/i, '') + '-da-lam-sach.pdf');
        msg(`Đã xuất PDF sạch (${kept.length} trang).`);
      } catch (e) {
        msg('Lỗi xuất PDF: ' + (e.message || e));
      } finally {
        renderPdfTab();
      }
    };
  }

  /* ========================================================================
   * PHẦN 4: CÀI ĐẶT ỨNG DỤNG LÊN THIẾT BỊ (PWA), OFFLINE & HƯỚNG DẪN .EXE
   * ======================================================================== */
  let deferredInstallPrompt = null;
  const isStandalone = () =>
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    window.navigator.standalone === true;

  function updateNetworkAndInstallUI() {
    const netBadge = q('#vts-net-badge');
    if (netBadge) {
      netBadge.style.display = navigator.onLine === false ? '' : 'none';
    }
    const instBtn = q('#vts-install-btn');
    if (instBtn) {
      const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent || '');
      if (isStandalone()) {
        instBtn.style.display = 'none';
      } else if (deferredInstallPrompt || isIos) {
        instBtn.style.display = '';
      }
    }
  }

  function openAppInstallModal() {
    const ov = q('#vts-modal');
    if (!ov) return;
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent || '');
    const standalone = isStandalone();

    ov.innerHTML = `<div class="vts-dlg wide" role="dialog" aria-modal="true">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <h3 style="margin:0">Cài đặt Văn thư số lên máy tính / điện thoại &amp; Sử dụng Offline</h3>
        <button type="button" class="btn" id="pwa-close">Đóng</button>
      </div>

      <div class="it ok" style="margin:0 0 10px">
        <b>1. Cài đặt trực tiếp để dùng như Word / Excel (không cần file .exe, không cảnh báo bảo mật)</b><br>
        ${standalone
          ? '<span style="color:var(--ok)">✓ Bạn đang chạy ở chế độ ứng dụng độc lập trên thiết bị.</span>'
          : isIos
            ? 'Trên iPhone/iPad (Safari): nhấn nút <b>Chia sẻ (Share ⬆)</b> → chọn <b>Thêm vào MH chính (Add to Home Screen)</b>.'
            : 'Trên máy tính (Microsoft Edge / Google Chrome) hoặc Android: bấm nút <b>Cài đặt lên máy</b> ngay bên dưới, hoặc bấm biểu tượng <b>Cài đặt (⊕)</b> ở góc phải thanh địa chỉ trình duyệt (Edge: <i>Menu ⋯ → Apps → Install this site as an app</i>).'
        }
        ${!standalone && deferredInstallPrompt ? '<div style="margin-top:8px"><button type="button" class="btn p" id="pwa-trigger-prompt">⬇ Cài đặt ngay lên thiết bị</button></div>' : ''}
      </div>

      <div class="it ok" style="margin:0 0 10px">
        <b>2. Dùng khi mất mạng (Offline) &amp; Trợ lý AI biên tập văn bản</b><br>
        • <b>Các chức năng chạy 100% Offline:</b> Soạn thảo, Xem trước, Rà soát NĐ 30/2020 &amp; HD 05-HD/VPTW, Lưu lịch sử cục bộ, Xuất file Word (<code>.docx</code>), Đổi tên hàng loạt &amp; Xử lý PDF cục bộ.<br>
        • <b>Biên tập nội dung bằng AI:</b> Các công cụ AI trực tuyến (AI Tự động, Gemini, ChatGPT, Claude...) chạy trên máy chủ đám mây nên <b>cần có Internet</b>. Nếu muốn biên tập AI <b>hoàn toàn Offline trên máy tính</b>, cài phần mềm <b>Ollama</b> miễn phí (<code>ollama pull qwen2.5:7b</code>) rồi chọn mục <b>AI Cục bộ Offline (Ollama)</b> trong khung Trợ lý AI.<br>
        <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <button type="button" class="btn" id="pwa-prefetch-offline">⬇ Tải sẵn thư viện xử lý (.docx, PDF, OCR) để dùng Offline</button>
          <span id="pwa-prefetch-msg" class="mu" style="font-size:12px"></span>
        </div>
      </div>

      <div class="it wa" style="margin:0">
        <b>3. Về cảnh báo Windows khi mở file cài đặt riêng (<code>DDIF_Office_v2.0_Setup.exe — Publisher: Unknown</code>)</b><br>
        Hộp thoại <i>"Do you want to allow this app from an unknown publisher to make changes to your device?"</i> là cơ chế bảo vệ UAC bắt buộc của hệ điều hành Windows đối với tệp <code>.exe</code> <b>chưa được ký số (Unsigned)</b>. Website không thể tự tắt cảnh báo này của Windows.<br>
        • <b>Giải pháp khuyên dùng:</b> Cài bản <b>Văn thư số</b> ở mục 1 phía trên (tạo icon Desktop/Start Menu chạy riêng như phần mềm văn phòng, <b>không bao giờ bị cảnh báo Unknown Publisher</b> và tự cập nhật khi đẩy code mới lên GitHub).<br>
        • <b>Nếu bắt buộc phát hành file <code>.exe</code> riêng:</b> Nhà phát triển phải ký số Authenticode cho file <code>DDIF_Office_v2.0_Setup.exe</code> bằng chứng thư số Code Signing hợp lệ (<b>Azure Trusted Signing</b> hoặc chứng thư <b>OV/EV Code Signing</b> qua lệnh <code>signtool sign /fd SHA256</code>) trước khi phân phối.
      </div>
    </div>`;

    ov.classList.add('on');
    ov.setAttribute('aria-hidden', 'false');
    const close = () => {
      ov.classList.remove('on');
      ov.setAttribute('aria-hidden', 'true');
      ov.innerHTML = '';
    };
    q('#pwa-close').onclick = close;
    ov.onclick = e => { if (e.target === ov) close(); };

    const trig = q('#pwa-trigger-prompt');
    if (trig && deferredInstallPrompt) {
      trig.onclick = async () => {
        try {
          deferredInstallPrompt.prompt();
          await deferredInstallPrompt.userChoice;
          deferredInstallPrompt = null;
          updateNetworkAndInstallUI();
          close();
        } catch (_) {}
      };
    }

    const pref = q('#pwa-prefetch-offline');
    if (pref) {
      pref.onclick = async () => {
        const out = q('#pwa-prefetch-msg');
        pref.disabled = true;
        if (out) out.textContent = 'Đang lưu sẵn thư viện vào bộ nhớ đệm Offline...';
        try {
          await Promise.all([
            ensureJSZip(),
            ensurePdfLib(),
            ensurePdfJs(),
            fetch('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js')
          ]);
          if (out) out.textContent = '✓ Đã sẵn sàng dùng Offline cho xuất .docx và PDF!';
          msg('Đã lưu sẵn thư viện xuất Word (.docx) và PDF để dùng khi ngoại tuyến.');
        } catch (_) {
          if (out) out.textContent = 'Một số thư viện chưa tải được – hãy kiểm tra mạng.';
        } finally {
          pref.disabled = false;
        }
      };
    }
  }

  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredInstallPrompt = e;
    updateNetworkAndInstallUI();
  });
  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    updateNetworkAndInstallUI();
    msg('Đã cài đặt Văn thư số thành công lên thiết bị của bạn!');
  });
  window.addEventListener('online', updateNetworkAndInstallUI);
  window.addEventListener('offline', updateNetworkAndInstallUI);

  const hdrInstBtn = q('#vts-install-btn');
  if (hdrInstBtn) {
    hdrInstBtn.onclick = async () => {
      if (deferredInstallPrompt) {
        try {
          deferredInstallPrompt.prompt();
          const res = await deferredInstallPrompt.userChoice;
          if (res && res.outcome === 'accepted') {
            deferredInstallPrompt = null;
            updateNetworkAndInstallUI();
            return;
          }
        } catch (_) {}
      }
      openAppInstallModal();
    };
  }
  const hdrGuideBtn = q('#vts-app-guide');
  if (hdrGuideBtn && hdrGuideBtn.tagName === 'BUTTON') {
    hdrGuideBtn.onclick = openAppInstallModal;
  }
  updateNetworkAndInstallUI();

  /* ========================================================================
   * PHẦN 5: MÀN HÌNH CHÀO MỪNG (HÌNH 1) & TRANG CHỦ TÁC VỤ NHANH (HÌNH 2)
   * ======================================================================== */
  const WELCOME_SKIP_KEY = 'vts-welcome-skip';
  let homeInputTab = 'file'; // file | paste

  function openWelcomeModal() {
    const ov = q('#vts-modal');
    if (!ov) return;
    let skipped = false;
    try { skipped = localStorage.getItem(WELCOME_SKIP_KEY) === '1'; } catch (_) {}

    ov.innerHTML = `<div class="vts-wlc-dlg" role="dialog" aria-modal="true" aria-label="Chào mừng đến với Văn thư số thành phố Đà Nẵng">
      <div class="vts-wlc-top">
        <div class="vts-wlc-photo">
          <img src="/icons/welcome-hero.jpg" alt="Văn thư số thành phố Đà Nẵng">
        </div>
        <div class="vts-wlc-body">
          <button type="button" class="vts-wlc-close" id="vts-wlc-x" title="Đóng">✕</button>
          <div style="display:flex;align-items:center;gap:10px;padding-right:34px">
            <img src="/icons/icon-192.png" alt="Logo" style="width:42px;height:42px;border-radius:10px;box-shadow:0 4px 12px rgba(30,58,138,.2)">
            <div>
              <div style="font-size:18px;font-weight:800;color:var(--pr);line-height:1.15">VĂN THƯ SỐ</div>
              <div class="mu" style="font-size:11.5px;font-weight:700;letter-spacing:.03em">TRỢ LÝ SOẠN THẢO &amp; CHUẨN HÓA VĂN BẢN ĐÀ NẴNG</div>
            </div>
          </div>

          <div class="vts-wlc-feat">
            <div class="vts-wlc-ico" style="background:rgba(37,99,235,.12);color:#2563eb">📄</div>
            <div>
              <b style="font-size:13.5px">Kiểm tra thể thức &amp; chính tả</b>
              <div class="mu" style="font-size:12px">Đúng NĐ 30/2020/NĐ-CP &amp; HD 05-HD/VPTW, hạn chế tối đa lỗi lặt vặt.</div>
            </div>
          </div>

          <div class="vts-wlc-feat">
            <div class="vts-wlc-ico" style="background:rgba(14,165,233,.12);color:#0284c7">🏷</div>
            <div>
              <b style="font-size:13.5px">Nhận diện &amp; chuẩn hóa tên tệp</b>
              <div class="mu" style="font-size:12px">Tự động tách ngày, số hiệu, trích yếu thành tên lưu trữ khoa học.</div>
            </div>
          </div>

          <div class="vts-wlc-feat">
            <div class="vts-wlc-ico" style="background:rgba(249,115,22,.12);color:#ea580c">📑</div>
            <div>
              <b style="font-size:13.5px">Xử lý PDF &amp; OCR cục bộ</b>
              <div class="mu" style="font-size:12px">Tách, gộp, nén dung lượng, xoay trang, lọc trang trắng &amp; quét OCR bản scan.</div>
            </div>
          </div>

          <div class="vts-wlc-feat">
            <div class="vts-wlc-ico" style="background:rgba(16,185,129,.12);color:#059669">📚</div>
            <div>
              <b style="font-size:13.5px">Tra cứu quy chuẩn &amp; chạy Offline</b>
              <div class="mu" style="font-size:12px">Nghị định, hướng dẫn, mẫu văn bản hành chính &amp; bản cài riêng trên máy tính.</div>
            </div>
          </div>

          <button type="button" class="vts-cta-orange" id="vts-wlc-start" style="justify-content:center;width:100%;padding:12px 16px;font-size:14.5px;margin-top:2px">Bắt đầu chuẩn hóa văn bản →</button>
          <label style="display:flex;align-items:center;justify-content:center;gap:7px;margin:2px 0 0;cursor:pointer;font-size:12.5px;color:var(--mu)">
            <input type="checkbox" id="vts-wlc-skip" style="width:auto"${skipped ? ' checked' : ''}> Tôi đã quen với Văn thư số
          </label>
        </div>
      </div>
      <div class="vts-wlc-foot">
        <div><b style="color:var(--ok)">🛡 Xử lý trên thiết bị</b><div class="mu">Không tải tài liệu lên máy chủ</div></div>
        <div><b style="color:var(--pr)">🔒 Giữ nguyên tệp gốc</b><div class="mu">Các thao tác được kiểm soát</div></div>
        <div><b style="color:var(--pr)">🗂 Dữ liệu có cấu trúc</b><div class="mu">Dễ tìm kiếm · phối hợp · lưu trữ</div></div>
      </div>
    </div>`;

    ov.classList.add('on');
    ov.setAttribute('aria-hidden', 'false');

    const close = () => {
      const cb = q('#vts-wlc-skip');
      try {
        if (cb && cb.checked) localStorage.setItem(WELCOME_SKIP_KEY, '1');
        else localStorage.removeItem(WELCOME_SKIP_KEY);
      } catch (_) {}
      ov.classList.remove('on');
      ov.setAttribute('aria-hidden', 'true');
      ov.innerHTML = '';
    };
    q('#vts-wlc-x').onclick = close;
    q('#vts-wlc-start').onclick = close;
    ov.onclick = e => { if (e.target === ov) close(); };
  }

  function renderHomeTab() {
    const el = q('#home');
    if (!el) return;
    const typeList = (typeof T !== 'undefined' && T[mode]) ? T[mode] : [];
    const curType = (typeof S !== 'undefined' && S.type) ? S.type : 'KH';

    el.innerHTML = `<div class="vts-home-wrap">
      <div class="vts-hero">
        <div>
          <div class="vts-hero-eyebrow">TỰ ĐỘNG NHẬN DIỆN · VĂN BẢN HÀNH CHÍNH NĐ 30/2020 / VĂN BẢN CỦA ĐẢNG HD 05-HD/VPTW</div>
          <div class="vts-hero-meta">
            <span class="vts-hero-pill"><span class="vts-hero-dot"></span> VĂN THƯ SỐ ĐÀ NẴNG</span>
            <span style="font-size:12.5px;font-weight:600;opacity:.82">Soạn thảo chuẩn · Rà soát thể thức · Xử lý hồ sơ cục bộ</span>
          </div>
          <h2>Thể thức &amp; Soạn thảo văn bản</h2>
          <p>Soạn thảo, rà soát, hiệu chỉnh và hoàn thiện văn bản trước khi trình ký theo đúng quy chuẩn hiện hành của Chính quyền &amp; Khối Đảng.</p>
        </div>
        <div class="vts-hero-art" aria-hidden="true">
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
            <rect x="12" y="8" width="40" height="48" rx="8" fill="#ffffff" stroke="#f59e0b" stroke-width="2"/>
            <path d="M21 22h22M21 31h22M21 40h14" stroke="#f97316" stroke-width="3.2" stroke-linecap="round"/>
            <circle cx="46" cy="46" r="10" fill="#15803d"/>
            <path d="M41.5 46l3 3 6-6" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <b style="font-size:15px">Công cụ làm việc</b>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
          <span class="mu" style="font-size:12.5px">Chọn tác vụ, bắt đầu ngay tại đây</span>
          <a href="/cai-dat.html" class="btn" style="text-decoration:none;font-size:12.5px;padding:6px 11px">💻 Tải bản chạy Offline trên Windows</a>
        </div>
      </div>

      <div class="vts-tool-row">
        <div class="vts-tcard" id="hm-card-soan">
          <div class="vts-tcard-vis">
            <span class="vts-tcard-tag">SOẠN THẢO &amp; KIỂM TRA THỂ THỨC</span>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:8px">
              <div style="font-size:12px;opacity:.88;line-height:1.4">Tự căn lề A4, Quốc hiệu, gạch chân, bảng Nơi nhận – Người ký &amp; xuất ngay <b>.docx</b>.</div>
              <div style="width:46px;height:54px;border-radius:8px;background:#fff;color:#0f2344;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;flex:none;box-shadow:0 4px 12px rgba(0,0,0,.25)">W</div>
            </div>
          </div>
          <div class="vts-tcard-body">
            <div class="vts-tcard-hd"><span>Soạn &amp; Rà soát văn bản</span><span>↗</span></div>
            <div class="vts-tcard-sub">Soạn thảo theo mẫu, xem trước trang A4, rà soát NĐ 30 &amp; HD 05-HD/VPTW.</div>
            <div class="vts-tcard-foot">NĐ30 · HD05 · Xuất .docx chuẩn trình ký</div>
          </div>
        </div>

        <div class="vts-tcard" id="hm-card-batch">
          <div class="vts-tcard-vis">
            <span class="vts-tcard-tag">ĐẶT TÊN FILE THÔNG MINH</span>
            <div class="vts-mini-fn">PDF · Công văn_signed_final(1).pdf</div>
            <div class="vts-mini-fn ok">✓ 2026.11.27. 12-CV-TTDMST. CV ve...pdf</div>
          </div>
          <div class="vts-tcard-body">
            <div class="vts-tcard-hd"><span>Chuẩn hóa tên VB</span><span>↗</span></div>
            <div class="vts-tcard-sub">Tự trích ngày, số hiệu, loại văn bản &amp; trích yếu rồi xuất lại hàng loạt dạng .ZIP.</div>
            <div class="vts-tcard-foot">Tên văn bản thống nhất, dễ tra cứu</div>
          </div>
        </div>

        <div class="vts-tcard" id="hm-card-pdf">
          <div class="vts-tcard-vis">
            <span class="vts-tcard-tag">PDF SMART — XỬ LÝ CỤC BỘ</span>
            <div style="display:flex;gap:8px;justify-content:center;align-items:center;margin-top:8px">
              <span style="background:rgba(255,255,255,.16);padding:8px 10px;border-radius:7px;font-size:11px;font-weight:700">PDF 01</span>
              <span style="background:rgba(255,255,255,.22);padding:10px 12px;border-radius:7px;font-size:11px;font-weight:700">PDF 02</span>
              <span style="background:rgba(255,255,255,.16);padding:8px 10px;border-radius:7px;font-size:11px;font-weight:700">PDF 03</span>
            </div>
          </div>
          <div class="vts-tcard-body">
            <div class="vts-tcard-hd"><span>Công cụ PDF</span><span>↗</span></div>
            <div class="vts-tcard-sub">Từ nhiều tài liệu đến một bộ hồ sơ hoàn chỉnh ngay trên máy tính.</div>
            <div class="vts-pdf-pills">
              <button type="button" data-hm-pdf="merge">⊕ Ghép</button>
              <button type="button" data-hm-pdf="split">✂ Tách</button>
              <button type="button" data-hm-pdf="compress">↘ Nén</button>
            </div>
          </div>
        </div>
      </div>

      <div class="vts-home-drop-card">
        <div style="font-size:11.5px;font-weight:700;color:var(--mu);text-transform:uppercase;letter-spacing:.03em">THỂ THỨC VĂN BẢN</div>
        <div style="font-size:17px;font-weight:800;margin-top:2px">Tải tài liệu cần rà soát &amp; tối ưu</div>
        <div class="mu" style="font-size:12.5px">Kéo thả hoặc chọn tệp <code>.docx</code>, <code>.pdf</code>, ảnh scan để kiểm tra thể thức và nạp ngay vào trình soạn thảo.</div>

        <div class="vts-home-drop-grid">
          <div class="vts-mode-col">
            <button type="button" class="vts-mode-btn${homeInputTab === 'file' ? ' on' : ''}" id="hm-tab-file">↑ Tải tệp</button>
            <button type="button" class="vts-mode-btn${homeInputTab === 'paste' ? ' on' : ''}" id="hm-tab-paste">≡ Dán nội dung</button>
          </div>

          ${homeInputTab === 'file' ? `
            <div class="vts-dropzone-main" id="hm-drop">
              <input type="file" id="hm-file" accept=".docx,.pdf,.png,.jpg,.jpeg,.webp" style="display:none">
              <div style="display:flex;align-items:center;gap:12px">
                <div style="width:42px;height:42px;border-radius:10px;border:1px solid var(--bd);background:var(--cd);display:flex;align-items:center;justify-content:center;font-size:18px;flex:none">↑</div>
                <div>
                  <b style="font-size:14px">Kéo thả tài liệu vào đây</b>
                  <div class="mu" style="font-size:12px">DOCX được ưu tiên để đọc chính xác cấu trúc &amp; định dạng · PDF / Ảnh scan ≤ 25 MB</div>
                </div>
              </div>
              <button type="button" class="vts-cta-orange" id="hm-pick-btn">Chọn tài liệu</button>
            </div>
          ` : `
            <div style="display:flex;flex-direction:column;gap:8px">
              <textarea id="hm-paste-txt" placeholder="Dán đoạn căn cứ và nội dung văn bản cần kiểm tra thể thức tại đây..." style="min-height:110px"></textarea>
              <div style="display:flex;justify-content:flex-end">
                <button type="button" class="vts-cta-orange" id="hm-paste-run">Rà soát thể thức ngay →</button>
              </div>
            </div>
          `}

          <div class="vts-home-cfg">
            <label>Tiêu chuẩn kiểm tra</label>
            <select id="hm-std-mode">
              <option value="nn"${mode === 'nn' ? ' selected' : ''}>Khối Chính quyền (NĐ 30/2020)</option>
              <option value="dang"${mode === 'dang' ? ' selected' : ''}>Khối Đảng (HD 05-HD/VPTW)</option>
            </select>
            <label>Loại văn bản mặc định</label>
            <select id="hm-doc-type">
              ${typeList.map(t => `<option value="${at(t[0])}"${t[0] === curType ? ' selected' : ''}>${esc(t[1])} (${esc(t[0])})</option>`).join('')}
            </select>
          </div>
        </div>
      </div>
    </div>`;

    const cardSoan = q('#hm-card-soan');
    if (cardSoan) cardSoan.onclick = () => nav('soan');
    const cardBatch = q('#hm-card-batch');
    if (cardBatch) cardBatch.onclick = () => { nav('batch'); renderBatchTab(); };
    const cardPdf = q('#hm-card-pdf');
    if (cardPdf) cardPdf.onclick = e => {
      const subBtn = e.target.closest('[data-hm-pdf]');
      if (subBtn) {
        e.stopPropagation();
        pdfToolState.sub = subBtn.dataset.hmPdf;
      }
      nav('pdf-tools');
      renderPdfTab();
    };

    const tabF = q('#hm-tab-file'), tabP = q('#hm-tab-paste');
    if (tabF) tabF.onclick = () => { homeInputTab = 'file'; renderHomeTab(); };
    if (tabP) tabP.onclick = () => { homeInputTab = 'paste'; renderHomeTab(); };

    const hmMode = q('#hm-std-mode');
    if (hmMode) hmMode.onchange = () => {
      if (typeof setMode === 'function') setMode(hmMode.value);
      renderHomeTab();
    };
    const hmType = q('#hm-doc-type');
    if (hmType) hmType.onchange = () => {
      if (typeof S !== 'undefined') {
        S.type = hmType.value;
        if (typeof sync === 'function') sync();
        if (typeof vis === 'function') vis();
        if (typeof render === 'function') render();
      }
    };

    const drop = q('#hm-drop'), finp = q('#hm-file'), pickBtn = q('#hm-pick-btn');
    const routeFileToOpt = file => {
      if (!file) return;
      nav('opt');
      if (window.VtsFeatures && typeof window.VtsFeatures.analyzeFile === 'function') {
        window.VtsFeatures.analyzeFile(file);
      } else {
        msg('Đang mở mục Tối ưu file...');
      }
    };
    if (drop && finp) {
      drop.onclick = () => finp.click();
      if (pickBtn) pickBtn.onclick = e => { e.stopPropagation(); finp.click(); };
      drop.ondragover = e => { e.preventDefault(); drop.classList.add('ov'); };
      drop.ondragleave = () => drop.classList.remove('ov');
      drop.ondrop = e => { e.preventDefault(); drop.classList.remove('ov'); if (e.dataTransfer.files[0]) routeFileToOpt(e.dataTransfer.files[0]); };
      finp.onchange = () => { if (finp.files[0]) routeFileToOpt(finp.files[0]); };
    }

    const pasteBtn = q('#hm-paste-run');
    if (pasteBtn) pasteBtn.onclick = () => {
      const txt = (q('#hm-paste-txt')?.value || '').trim();
      if (!txt) { msg('Hãy dán nội dung văn bản trước khi bấm rà soát.'); return; }
      const rs = q('#rs');
      if (rs) rs.value = txt;
      nav('ra');
      if (typeof runCheck === 'function') runCheck(txt);
    };
  }

  /* ========================================================================
   * PHẦN 6: KẾT NỐI ĐIỀU HƯỚNG & EXPORT PUBLIC API
   * ======================================================================== */
  qa('#nav button').forEach(b => {
    b.addEventListener('click', () => {
      if (b.dataset.t === 'home') renderHomeTab();
      if (b.dataset.t === 'batch') renderBatchTab();
      if (b.dataset.t === 'pdf-tools') renderPdfTab();
    });
  });

  const wlcBtn = q('#vts-show-welcome');
  if (wlcBtn) wlcBtn.onclick = openWelcomeModal;

  renderHomeTab();
  renderBatchTab();
  renderPdfTab();

  try {
    if (localStorage.getItem(WELCOME_SKIP_KEY) !== '1') {
      setTimeout(openWelcomeModal, 180);
    }
  } catch (_) {}

  window.VtsTools = {
    openOcrModal,
    openAppInstallModal,
    openWelcomeModal,
    renderHomeTab,
    renderBatchTab,
    renderPdfTab
  };
})();
