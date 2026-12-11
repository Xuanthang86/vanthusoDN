/* ============================================================================
 * tools.js – OCR tiếng Việt, Đổi tên hàng loạt & Bộ công cụ PDF v2.0 cục bộ
 * Thứ tự nạp: index.html -> patch.js -> features.js -> tools.js
 * Xuất API toàn cục: window.VtsTools { openOcrModal, openAppInstallModal,
 *   openWelcomeModal, renderBatchTab, renderPdfTab, extractFileTextForReview }
 * Các phần chính:
 *  1. Tải lười thư viện ngoài (JSZip, pdf.js, pdf-lib, pdf-encrypt, Tesseract)
 *  2. OCR trích xuất chữ từ ảnh/PDF scan & chuyển sang Rà soát / Soạn thảo
 *  3. Đổi tên file hàng loạt chuẩn lưu trữ (yyyy.mm.dd. ...) & xuất .ZIP
 *  4. Bàn xử lý PDF v2.0 (chèn vị trí, Ảnh->PDF, nén, AES-256, nhận diện Đà Nẵng / DNIC)
 *  5. Hộp thoại giới thiệu ban đầu, menu Tiện ích & App, cập nhật bản Offline
 * ============================================================================ */
(function () {
  const q = s => document.querySelector(s);
  const qa = s => [...document.querySelectorAll(s)];
  const at = s => esc(s).replace(/"/g, '&quot;');

  const SEC_BANNER = `<div class="vts-sec-warn"><b>Lưu ý:</b> Không nhập thông tin mật hoặc nhạy cảm cao trực tiếp lên website. Luôn đối chiếu lại tệp xuất ra với quy định thể thức hiện hành và quy chế đơn vị trước khi trình ký hoặc phát hành.</div>`;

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
  :root[data-theme="dark"] .ocr-cv-wrap{background:#0b101b}
  @media(prefers-color-scheme:dark){:root:not([data-theme="light"]) .ocr-cv-wrap{background:#0b101b}}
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
  :root[data-theme="dark"] .vts-hero-art{background:rgba(15,23,42,.78);border-color:rgba(251,191,36,.28);color:#f1f5f9}
  @media(prefers-color-scheme:dark){:root:not([data-theme="light"]) .vts-hero-art{background:rgba(15,23,42,.78);border-color:rgba(251,191,36,.28);color:#f1f5f9}}
  @media(max-width:720px){.vts-hero{padding:18px;flex-direction:column;align-items:flex-start}.vts-hero h2{font-size:21px}.vts-hero-art{display:none}.vts-hero-art-photo{width:100%!important}}
  .vts-tool-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
  .vts-tool-row.two{grid-template-columns:repeat(2,minmax(0,1fr))}
  @media(max-width:900px){.vts-tool-row,.vts-tool-row.two{grid-template-columns:minmax(0,1fr)}}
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
  @media(prefers-color-scheme:dark){:root:not([data-theme="light"]) .vts-mode-btn.on{background:rgba(249,115,22,.15);border-color:#f97316;color:#fdba74}}
  .vts-dropzone-main{border:2px dashed var(--bd);border-radius:12px;padding:18px;display:flex;align-items:center;justify-content:space-between;gap:14px;background:var(--bg);flex-wrap:wrap;cursor:pointer}
  .vts-dropzone-main.ov{border-color:#f97316;background:rgba(249,115,22,.06)}
  .vts-cta-orange{background:#f97316;border:0;color:#fff;padding:10px 18px;border-radius:10px;font-weight:700;cursor:pointer;font-size:13.5px;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
  .vts-cta-orange:hover{background:#ea580c}
  .vts-home-cfg{border:1px solid var(--bd);border-radius:12px;padding:12px;background:var(--bg);display:flex;flex-direction:column;gap:8px}
  .vts-home-cfg label{margin:0;font-size:11px;text-transform:uppercase;letter-spacing:.03em}
  .vts-wlc-dlg{background:var(--cd);color:var(--tx);border-radius:20px;width:min(940px,96vw);max-height:92vh;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.42);position:relative;display:flex;flex-direction:column}
  .vts-wlc-scroll{overflow-y:auto;max-height:92vh;border-radius:20px}
  .vts-wlc-top{display:grid;grid-template-columns:44% 56%}
  @media(max-width:780px){.vts-wlc-top{grid-template-columns:minmax(0,1fr)}.vts-wlc-photo{min-height:240px;max-height:310px}}
  .vts-wlc-photo{position:relative;overflow:hidden;min-height:360px;background:#0f2344}
  .vts-wlc-photo img{width:100%;height:100%;object-fit:cover;object-position:62% 82%;display:block}
  .vts-wlc-body{padding:24px 48px 18px 26px;display:flex;flex-direction:column;gap:10px;position:relative}
  @media(max-width:780px){.vts-wlc-body{padding:18px 18px 16px}}
  .vts-wlc-close{position:absolute;top:14px;right:14px;z-index:20;width:42px;height:42px;border-radius:50%;border:1px solid var(--bd);background:var(--cd);color:var(--tx);font-size:26px;line-height:1;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,.18)}
  .vts-wlc-close:hover{border-color:#f97316;color:#ea580c}
  .vts-modal-x{width:40px!important;height:40px!important;min-width:40px!important;min-height:40px!important;padding:0!important;font-size:26px!important;font-weight:700!important;line-height:1!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;border-radius:10px!important;flex:none!important}
  .vts-modal-x:hover{border-color:#f97316!important;color:#ea580c!important}
  .cmp-est-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px}
  @media(max-width:560px){.cmp-est-grid{grid-template-columns:minmax(0,1fr)}}
  .cmp-est-card{border:1px solid var(--bd);border-radius:10px;padding:8px 10px;background:var(--bg);cursor:pointer;text-align:left;font:inherit;color:var(--tx);transition:border-color .15s,box-shadow .15s}
  .cmp-est-card:hover{border-color:#f97316}
  .cmp-est-card.on{border-color:var(--pr);background:rgba(30,58,138,.07);box-shadow:0 0 0 1px var(--pr)}
  .vts-wlc-feat{display:flex;align-items:flex-start;gap:11px;padding:9px 12px;border:1px solid var(--bd);border-radius:11px;background:var(--bg)}
  .vts-wlc-ico{width:34px;height:34px;border-radius:9px;display:flex;align-items:center;justify-content:center;flex:none;font-size:16px;font-weight:700}
  .vts-wlc-foot{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding:12px 22px;border-top:1px solid var(--bd);background:var(--bg);border-radius:0 0 20px 20px;font-size:12px}
  @media(max-width:680px){.vts-wlc-foot{grid-template-columns:minmax(0,1fr)}}
  /* PDF Workspace v2.0 (Hinh 1-10) */
  .pdf-hero{position:relative;overflow:hidden;border-radius:16px;padding:20px 24px;border:1px solid #f0d7b4;background:linear-gradient(125deg,#fff8ef 0%,#fdecd5 58%,#f8dfb9 100%);color:#1e293b;display:flex;align-items:center;justify-content:space-between;gap:18px;margin-bottom:14px}
  .pdf-hero .mu{color:#475569}
  .pdf-hero .tag{background:rgba(255,255,255,.86);color:#1e293b;border-color:rgba(180,83,9,.22)}
  :root[data-theme="dark"] .pdf-hero{border-color:#42331f;background:linear-gradient(125deg,#1c2333 0%,#261f18 100%);color:#f1f5f9}
  :root[data-theme="dark"] .pdf-hero .mu{color:#cbd5e1}
  :root[data-theme="dark"] .pdf-hero .tag{background:rgba(15,23,42,.74);color:#e2e8f0;border-color:rgba(251,191,36,.28)}
  @media(prefers-color-scheme:dark){
    :root:not([data-theme="light"]) .pdf-hero{border-color:#42331f;background:linear-gradient(125deg,#1c2333 0%,#261f18 100%);color:#f1f5f9}
    :root:not([data-theme="light"]) .pdf-hero .mu{color:#cbd5e1}
    :root:not([data-theme="light"]) .pdf-hero .tag{background:rgba(15,23,42,.74);color:#e2e8f0;border-color:rgba(251,191,36,.28)}
  }
  .pdf-hero-badge{background:rgba(255,255,255,.85);color:#1e293b;border:1px solid rgba(180,83,9,.2);border-radius:12px;padding:12px 16px;min-width:210px;box-shadow:0 6px 18px rgba(15,23,42,.08)}
  :root[data-theme="dark"] .pdf-hero-badge{background:rgba(15,23,42,.78);color:#f1f5f9;border-color:rgba(251,191,36,.25)}
  @media(prefers-color-scheme:dark){:root:not([data-theme="light"]) .pdf-hero-badge{background:rgba(15,23,42,.78);color:#f1f5f9;border-color:rgba(251,191,36,.25)}}
  @media(max-width:760px){.pdf-hero{flex-direction:column;align-items:flex-start;padding:16px}.pdf-hero-badge{width:100%}}
  .pdf-ribbon{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:14px}
  .pdf-rgrp{background:var(--cd);color:var(--tx);border:1px solid var(--bd);border-radius:12px;padding:8px 10px;display:flex;flex-direction:column;gap:6px}
  .pdf-rgrp-lbl{font-size:10.5px;font-weight:800;letter-spacing:.05em;color:var(--mu);text-transform:uppercase}
  .pdf-rgrp-btns{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
  .pdf-rbtn{display:inline-flex;align-items:center;gap:6px;padding:7px 11px;border-radius:9px;border:1px solid var(--bd);background:var(--bg);color:var(--tx);font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;white-space:nowrap}
  .pdf-rbtn:hover:not(:disabled){border-color:#f97316;color:#ea580c;background:rgba(249,115,22,.08)}
  :root[data-theme="dark"] .pdf-rbtn:hover:not(:disabled){color:#fdba74}
  @media(prefers-color-scheme:dark){:root:not([data-theme="light"]) .pdf-rbtn:hover:not(:disabled){color:#fdba74}}
  .pdf-rbtn:disabled{opacity:.48;cursor:not-allowed}
  .pdf-rbtn.cta{background:#ea580c;border-color:#ea580c;color:#fff}
  .pdf-rbtn.cta:hover:not(:disabled){background:#c2410c;color:#fff}
  .pdf-tools-wrap{max-width:none;width:100%;margin:0}
  #pdf-tools.pdf-fs{position:fixed;inset:0;z-index:85;background:var(--bg);padding:16px;overflow:auto}
  .pdf-ws-grid{display:grid;grid-template-columns:220px minmax(0,1fr) 265px;gap:12px;align-items:start}
  @media(min-width:1440px){.pdf-ws-grid{grid-template-columns:clamp(230px,15vw,290px) minmax(0,1fr) clamp(275px,18vw,340px)}}
  @media(max-width:1040px){.pdf-ws-grid{grid-template-columns:minmax(0,1fr) 250px}.pdf-ws-sources{grid-column:1 / -1}}
  @media(max-width:760px){.pdf-ws-grid{grid-template-columns:minmax(0,1fr)}}
  .pdf-ws-panel{background:var(--cd);color:var(--tx);border:1px solid var(--bd);border-radius:12px;padding:12px;min-width:0}
  .pdf-src-item{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 9px;border:1px solid var(--bd);border-radius:9px;background:var(--bg);color:var(--tx);margin-top:6px;font-size:12px}
  .pdf-board-hd{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
  .pdf-board-sub{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid var(--bd)}
  .pdf-page-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:10px}
  .pdf-page-grid.list{grid-template-columns:minmax(0,1fr)}
  .pdf-pcard{position:relative;border:1px solid var(--bd);border-radius:12px;background:var(--bg);color:var(--tx);padding:8px;display:flex;flex-direction:column;gap:6px;transition:border-color .15s,box-shadow .15s}
  .pdf-pcard.sel{border-color:#ea580c;box-shadow:0 0 0 2px rgba(234,88,12,.18)}
  .pdf-pcard.blank{border-color:#f59e0b}
  .pdf-pcard-top{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:12px;color:var(--tx)}
  .pdf-pcard-top label{color:var(--tx)}
  .pdf-pcard-imgwrap{height:210px;display:flex;align-items:center;justify-content:center;background:#fff;border:1px solid var(--bd);border-radius:8px;overflow:hidden;padding:4px}
  .pdf-pcard-imgwrap.land{height:auto;min-height:110px;max-height:210px}
  .pdf-pcard-imgwrap img{max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;display:block}
  .pdf-pcard-acts{display:flex;align-items:center;justify-content:center;gap:4px}
  .pdf-pcard-acts button{padding:4px 8px;border:1px solid var(--bd);background:var(--cd);color:var(--tx);border-radius:7px;cursor:pointer;font-size:12.5px}
  .pdf-pcard-acts button:hover{border-color:var(--pr);color:var(--pr)}
  .pdf-kpi-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:8px 0}
  .pdf-kpi{border:1px solid var(--bd);border-radius:9px;padding:8px 10px;background:var(--bg);color:var(--tx)}
  .pdf-kpi-lbl{font-size:11px;color:var(--mu);font-weight:600}
  .pdf-kpi-val{font-size:17px;font-weight:800;margin-top:2px;color:var(--tx)}
  .pdf-stat-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:8px}
  .pdf-stat-cell{border:1px solid var(--bd);border-radius:8px;padding:7px 8px;background:var(--bg);color:var(--tx);font-size:11.5px}
  .pdf-wm-split{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(290px,1fr);gap:14px;align-items:start}
  @media(max-width:840px){.pdf-wm-split{grid-template-columns:minmax(0,1fr)}}
  .pdf-wm-purp{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:6px}
  @media(max-width:600px){.pdf-wm-purp{grid-template-columns:minmax(0,1fr)}}
  .pdf-wm-card{border:1px solid var(--bd);border-radius:11px;padding:10px;background:var(--bg);cursor:pointer;text-align:left;font:inherit;color:var(--tx)}
  .pdf-wm-card.on{border-color:#ea580c;background:rgba(249,115,22,.08);box-shadow:0 0 0 1px #ea580c}
  .pdf-wm-pv-box{border:1px solid var(--bd);border-radius:12px;background:#eef2f7;color:var(--tx);padding:12px;display:flex;flex-direction:column;align-items:center;gap:10px}
  :root[data-theme="dark"] .pdf-wm-pv-box{background:#0b101b}
  @media(prefers-color-scheme:dark){:root:not([data-theme="light"]) .pdf-wm-pv-box{background:#0b101b}}
  .pdf-wm-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
  .pdf-wm-chip{display:inline-flex;align-items:center;gap:5px;padding:5px 9px;border:1px solid var(--bd);border-radius:8px;background:var(--bg);color:var(--tx);font-size:12px;font-weight:600;cursor:pointer}
  .pdf-wm-chip input{width:auto;margin:0}
  .pdf-seg3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;background:var(--bg);border:1px solid var(--bd);border-radius:12px;padding:5px;margin:10px 0}
  .pdf-seg3 button{border:0;background:transparent;color:var(--mu);padding:8px 6px;border-radius:8px;cursor:pointer;font:inherit;font-size:12.5px;text-align:center}
  .pdf-seg3 button.on{background:var(--cd);color:var(--tx);box-shadow:0 2px 6px rgba(0,0,0,.08);font-weight:700}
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

  async function ensurePdfEncrypt() {
    await ensurePdfLib();
    if (typeof PDFEncrypt === 'undefined' && window._vtsLoadExt) {
      await window._vtsLoadExt('PDFEncrypt', 'https://cdn.jsdelivr.net/npm/@pdfsmaller/pdf-encrypt@1.2.0/dist/pdf-encrypt.umd.js');
    }
    if (typeof PDFEncrypt === 'undefined') throw new Error('Không tải được thư viện mã hóa AES-256 PDF.');
    return PDFEncrypt;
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

  function cleanPdfTextArtifacts(txt) {
    let s = String(txt || '').replace(/\r\n/g, '\n');
    s = s.split('\n').map(line => {
      let l = line.replace(/\u00a0/g, ' ').replace(/\t/g, ' ').trim();
      if (!l) return '';
      if (/(?:^|[\s(\["'])[A-Za-zÀ-ỹĐđ](?: [A-Za-zÀ-ỹĐđ]){2,}(?=$|[\s.,;:!?)\]"'])/.test(l)) {
        const sent = '\u0001';
        l = l.replace(/ {2,}/g, sent);
        l = l.replace(/(^|[\s(\["'\u0001])([A-Za-zÀ-ỹĐđ](?: [A-Za-zÀ-ỹĐđ]){2,})(?=$|[\s.,;:!?)\]"'\u0001])/g,
          (_, p1, tok) => p1 + tok.replace(/ /g, ''));
        l = l.replace(/\u0001/g, ' ');
      }
      l = l.replace(/ {2,}/g, ' ');
      l = l.replace(/ ([,.;:!?])/g, (m, p, idx, str) => str.slice(Math.max(0, idx - 2), idx + 3).includes('./.') ? m : p);
      l = l.replace(/(\b(?:ngày|tháng|năm)\s+)(\d(?: \d){1,3})\b/gi, (_, p1, d) => p1 + d.replace(/ /g, ''));
      l = l.replace(/(\d(?: \d){0,3})\s*\/\s*(\d(?: \d){0,3})(?:\s*\/\s*(\d(?: \d){1,3}))?/g, (_, a, b, c) =>
        a.replace(/ /g, '') + '/' + b.replace(/ /g, '') + (c ? '/' + c.replace(/ /g, '') : '')
      );
      return l.trim();
    }).join('\n');
    return s.replace(/\n{3,}/g, '\n\n').trim();
  }

  function extractStructuredTextFromTextContent(tc) {
    const rawItems = (tc && Array.isArray(tc.items)) ? tc.items : [];
    const rows = [];
    for (const it of rawItems) {
      const rawStr = String((it && it.str) || '');
      const hasEol = !!(it && it.hasEOL);
      if (!rawStr.trim() && !hasEol) continue;
      const tr = Array.isArray(it.transform) ? it.transform : [1, 0, 0, 1, 0, 0];
      const fs = Math.max(6, Math.min(48, Math.round(Math.hypot(tr[0], tr[1]) || it.height || 12)));
      const x = Number(tr[4]) || 0;
      const y = Number(tr[5]) || 0;
      const w = Math.max(0, Number(it.width) || (rawStr.length * fs * 0.45));
      let row = rows.find(r => Math.abs(r.y - y) <= Math.max(3.2, r.fs * 0.42));
      if (!row) {
        row = { y, fs, items: [] };
        rows.push(row);
      } else {
        row.fs = Math.max(row.fs, fs);
      }
      if (rawStr.trim()) row.items.push({ x, w, fs, str: rawStr });
    }
    rows.sort((a, b) => b.y - a.y);
    const out = [];
    let prevY = null;
    let prevFs = 12;
    for (const r of rows) {
      if (!r.items.length) continue;
      r.items.sort((a, b) => a.x - b.x);
      let line = '';
      let prevEnd = null;
      const rowFs = r.fs || 12;
      for (const it of r.items) {
        const s = it.str;
        if (!line) {
          line = s;
        } else {
          const gap = it.x - prevEnd;
          const spaceThresh = Math.max(1.2, (it.fs || rowFs) * 0.14);
          const colThresh = Math.max(26, (it.fs || rowFs) * 2.6);
          if (gap > colThresh) {
            line = line.replace(/\s+$/, '') + '\u0002' + s.replace(/^\s+/, '');
          } else if (gap > spaceThresh && !/\s$/.test(line) && !/^\s/.test(s)) {
            line += ' ' + s;
          } else {
            line += s;
          }
        }
        prevEnd = it.x + it.w;
      }
      const cleaned = line.split('\u0002').map(seg => cleanPdfTextArtifacts(seg)).filter(Boolean).join('   |   ');
      if (!cleaned) continue;
      if (prevY !== null) {
        const dy = prevY - r.y;
        const lh = Math.max(prevFs, rowFs) * 1.25;
        if (dy > lh * 1.55) out.push('');
      }
      out.push(cleaned);
      prevY = r.y;
      prevFs = rowFs;
    }
    return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  function extractLegacyDocText(arrayBuffer) {
    const u8 = new Uint8Array(arrayBuffer || 0);
    if (!u8.length) return '';
    const isValidU16 = c => (c >= 0x0020 && c <= 0x024F) || (c >= 0x1E00 && c <= 0x1EFF) || c === 0x000D || c === 0x000A || c === 0x0009;
    const u16Runs = [];
    let cur = '';
    for (let i = 0; i + 1 < u8.length; i += 2) {
      const code = u8[i] | (u8[i + 1] << 8);
      if (isValidU16(code)) {
        cur += (code === 0x000D ? '\n' : String.fromCharCode(code));
      } else {
        if (cur.trim().length >= 8) u16Runs.push(cur);
        cur = '';
      }
    }
    if (cur.trim().length >= 8) u16Runs.push(cur);

    const junkRe = /^(?:Root Entry|WordDocument|1Table|0Table|SummaryInformation|DocumentSummaryInformation|CompObj|Times New Roman|Tahoma|Calibri|Arial|Cambria|Normal|Heading \d|Default Paragraph Font|Table Normal|No List|HYPERLINK|MERGEFORMAT|TOC \\o|PAGE \\\*|NUMPAGES|Microsoft Word|Word\.Document)/i;
    const pickLines = runs => {
      const out = [];
      const seen = new Set();
      for (const blk of runs) {
        for (const raw of blk.split(/[\r\n]+/)) {
          const ln = raw.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]+/g, ' ').replace(/\s+/g, ' ').trim();
          if (ln.length < 3 || junkRe.test(ln)) continue;
          const letterCnt = (ln.match(/[A-Za-zÀ-ỹĐđ0-9]/g) || []).length;
          if (letterCnt < 3 || letterCnt / ln.length < 0.45) continue;
          if (/^([A-Za-z0-9])\1{4,}$/.test(ln) || /^[_=\-*~.|]{4,}$/.test(ln)) continue;
          if (seen.has(ln)) continue;
          seen.add(ln);
          out.push(ln);
        }
      }
      return out;
    };

    let lines = pickLines(u16Runs);
    if (!lines.length) {
      const asciiRuns = [];
      let ac = '';
      for (let i = 0; i < u8.length; i++) {
        const b = u8[i];
        if ((b >= 32 && b <= 126) || b === 13 || b === 10 || b === 9) {
          ac += (b === 13 ? '\n' : String.fromCharCode(b));
        } else {
          if (ac.trim().length >= 12) asciiRuns.push(ac);
          ac = '';
        }
      }
      if (ac.trim().length >= 12) asciiRuns.push(ac);
      lines = pickLines(asciiRuns);
    }
    return lines.join('\n').trim();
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
          const cleanPageText = cleanPdfTextArtifacts(String(data?.text || '')).replace(/\n{3,}/g, '\n\n').trim();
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
      const fn = stOcr.file?.name ? `Bản quét OCR: ${stOcr.file.name}` : 'Văn bản quét OCR';
      q('#rs').value = txt;
      closeModal();
      nav('ra');
      if (typeof window._vtsSetExternalReview === 'function') window._vtsSetExternalReview(txt, fn);
      else if (typeof runCheck === 'function') runCheck(txt);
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
   * PHẦN 3: BỘ CÔNG CỤ XỬ LÝ PDF V2.0 (#pdf-tools) – HÌNH 1 ĐẾN HÌNH 10
   * ======================================================================== */
  const pdfToolState = {
    sources: [], // { id, name, size, bytes: Uint8Array, pageCount }
    pages: [],   // { id, sourceId, sourcePageIndex, sourceName, thumbDataUrl, width, height, rotate, blank, hasText, inkRatio, ocrText, selected }
    undoStack: [],
    viewMode: 'grid',
    fullscreen: false,
    busyMsg: '',
    lastSelectedIdx: -1,
    compressResult: null,
    secConfig: null, // in-RAM only; NEVER stored in localStorage
    ocrDone: false,
    cleanDone: false,
    wmConfig: {
      enabled: false,
      purpose: 'dnic', // dnic | title | status
      headerText: 'TRUNG TÂM ĐỔI MỚI SÁNG TẠO ĐÀ NẴNG',
      docTitle: 'TÀI LIỆU PHỤC VỤ HỌP',
      recipient: '',
      statusText: 'DỰ THẢO',
      showLogo: true,
      showHeader: true,
      showFooter: true,
      showPageNum: true,
      showCenterLogo: true,
      footerText: 'DNIC - Tài liệu phát hành',
      applyScope: 'all', // all | first | after1
      statusStyle: 'corner', // corner | diagonal
      colorMode: 'navy', // navy | gray | amber
      exportSuffix: 'Tai lieu',
      marginTop: 18,
      marginBottom: 18,
      logoScale: 7,
      opacity: 16,
      logoMode: 'default', // default | custom
      customLogoUrl: ''
    }
  };

  const RESTRICTED_STAMPS = /\b(TỐI\s*MẬT|TUYỆT\s*MẬT|MẬT|HỎA\s*TỐC|THƯỢNG\s*KHẨN|KHẨN)\b/i;
  const DEFAULT_HEADER_LOGO_URL = '/icons/logo-danang.png';
  const DEFAULT_CENTER_LOGO_URL = '/icons/logo-dnic.png';

  function pushPdfUndo() {
    pdfToolState.undoStack.push(pdfToolState.pages.map(p => ({ ...p })));
    if (pdfToolState.undoStack.length > 12) pdfToolState.undoStack.shift();
  }

  function getHeaderLogoUrl(cfg) {
    const c = cfg || pdfToolState.wmConfig;
    if (c.logoMode === 'custom' && c.customLogoUrl) return c.customLogoUrl;
    return DEFAULT_HEADER_LOGO_URL;
  }

  function getCenterLogoUrl(cfg) {
    const c = cfg || pdfToolState.wmConfig;
    if (c.logoMode === 'custom' && c.customLogoUrl) return c.customLogoUrl;
    return DEFAULT_CENTER_LOGO_URL;
  }

  async function refreshPageThumbRotation(page) {
    if (!page || !page.thumbDataUrl) return;
    const deg = (((page.rotate || 0) % 360) + 360) % 360;
    if (deg === 0) {
      page.dispThumbUrl = page.thumbDataUrl;
      return;
    }
    const im = await loadImgEl(page.thumbDataUrl);
    if (!im) {
      page.dispThumbUrl = page.thumbDataUrl;
      return;
    }
    const sw = im.naturalWidth || im.width || 1;
    const sh = im.naturalHeight || im.height || 1;
    const cv = document.createElement('canvas');
    cv.width = (deg % 180 === 0) ? sw : sh;
    cv.height = (deg % 180 === 0) ? sh : sw;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.save();
    ctx.translate(cv.width / 2, cv.height / 2);
    ctx.rotate((deg * Math.PI) / 180);
    ctx.drawImage(im, -sw / 2, -sh / 2, sw, sh);
    ctx.restore();
    page.dispThumbUrl = cv.toDataURL('image/jpeg', 0.84);
  }

  async function parsePdfToWorkspacePages(file) {
    const pdfjs = await ensurePdfJs();
    const rawBuf = await file.arrayBuffer();
    const u8 = new Uint8Array(rawBuf);
    const pdf = await pdfjs.getDocument({ data: u8.slice() }).promise;
    const srcId = 'src_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const newPages = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      pdfToolState.busyMsg = `Đang đọc ${file.name}: trang ${i}/${pdf.numPages}...`;
      const page = await pdf.getPage(i);
      const origVp = page.getViewport({ scale: 1 });
      const thumbVp = page.getViewport({ scale: 0.45 });
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(thumbVp.width));
      cv.height = Math.max(1, Math.round(thumbVp.height));
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, cv.width, cv.height);
      await page.render({ canvasContext: ctx, viewport: thumbVp }).promise;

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
      const textItems = extractStructuredTextFromTextContent(tc);
      const hasText = textItems.length > 0;
      const blank = !hasText && inkRatio < 0.0045;

      const thumbDataUrl = cv.toDataURL('image/jpeg', 0.80);
      newPages.push({
        id: srcId + '_p' + i,
        sourceId: srcId,
        sourcePageIndex: i - 1,
        sourceName: file.name,
        thumbDataUrl,
        dispThumbUrl: thumbDataUrl,
        width: origVp.width,
        height: origVp.height,
        rotate: 0,
        blank,
        hasText,
        inkRatio,
        ocrText: textItems,
        selected: false
      });
    }

    return {
      source: { id: srcId, name: file.name, size: file.size, bytes: u8, pageCount: pdf.numPages },
      pages: newPages
    };
  }

  async function getHiResPageUrl(pMeta) {
    if (!pMeta) return '';
    if (pMeta._hiUrl) return pMeta._hiUrl;
    try {
      const src = pdfToolState.sources.find(s => s.id === pMeta.sourceId);
      if (!src) return pMeta.thumbDataUrl || '';
      const pdfjs = await ensurePdfJs();
      const pdf = await pdfjs.getDocument({ data: src.bytes.slice() }).promise;
      const page = await pdf.getPage(pMeta.sourcePageIndex + 1);
      const vp = page.getViewport({ scale: 1.8 });
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(vp.width));
      cv.height = Math.max(1, Math.round(vp.height));
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, cv.width, cv.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      pMeta._hiUrl = cv.toDataURL('image/jpeg', 0.90);
      return pMeta._hiUrl;
    } catch (_) {
      return pMeta.thumbDataUrl || '';
    }
  }

  function sanitizeCopiedPdfPage(srcPage, copied, lib) {
    if (!copied || !copied.node || !copied.node.dict) return;
    const { PDFName } = lib;
    try {
      if (!copied.node.dict.has(PDFName.of('MediaBox')) && srcPage && typeof srcPage.getMediaBox === 'function') {
        const mb = srcPage.getMediaBox();
        if (mb && Number.isFinite(mb.width) && Number.isFinite(mb.height)) {
          copied.setMediaBox(mb.x || 0, mb.y || 0, mb.width, mb.height);
        }
      }
      for (const k of ['StructParents', 'Tabs', 'AA', 'Beads']) {
        const kn = PDFName.of(k);
        if (copied.node.dict.has(kn)) copied.node.dict.delete(kn);
      }
    } catch (_) {}
  }

  async function addFilesToWorkspace(files, insertAtIdx) {
    const list = [...(files || [])].filter(f => /\.pdf$/i.test(f.name || '') || f.type === 'application/pdf');
    if (!list.length) { msg('Hãy chọn ít nhất 1 tệp .pdf.'); return; }
    try {
      pushPdfUndo();
      let cursor = typeof insertAtIdx === 'number' ? Math.max(0, Math.min(insertAtIdx, pdfToolState.pages.length)) : pdfToolState.pages.length;
      for (const f of list) {
        const parsed = await parsePdfToWorkspacePages(f);
        pdfToolState.sources.push(parsed.source);
        pdfToolState.pages.splice(cursor, 0, ...parsed.pages);
        cursor += parsed.pages.length;
      }
      pdfToolState.compressResult = null;
      msg('Đã thêm file thành công');
    } catch (e) {
      msg('Không đọc được tệp PDF: ' + (e.message || e));
    } finally {
      pdfToolState.busyMsg = '';
      renderPdfTab();
    }
  }

  async function buildWorkspacePdfBytes(pageList, applySecurityAndWatermark) {
    const lib = await ensurePdfLib();
    const pagesToBuild = pageList || pdfToolState.pages;
    if (!pagesToBuild.length) throw new Error('Chưa có trang nào trong bàn xử lý.');

    let bytes;
    try {
      const srcDocs = new Map();
      for (const s of pdfToolState.sources) {
        srcDocs.set(s.id, await lib.PDFDocument.load(s.bytes, { ignoreEncryption: true }));
      }

      const outDoc = await lib.PDFDocument.create();
      const total = pagesToBuild.length;
      const groupedIndices = new Map();
      for (const pMeta of pagesToBuild) {
        if (!groupedIndices.has(pMeta.sourceId)) groupedIndices.set(pMeta.sourceId, []);
        groupedIndices.get(pMeta.sourceId).push(pMeta.sourcePageIndex);
      }
      const copiedQueues = new Map();
      for (const [srcId, idxList] of groupedIndices.entries()) {
        const srcDoc = srcDocs.get(srcId);
        if (!srcDoc || !idxList.length) continue;
        copiedQueues.set(srcId, await outDoc.copyPages(srcDoc, idxList));
      }

      for (let i = 0; i < total; i++) {
        const pMeta = pagesToBuild[i];
        const srcDoc = srcDocs.get(pMeta.sourceId);
        const srcPage = srcDoc ? srcDoc.getPages()[pMeta.sourcePageIndex] : null;
        const qPages = copiedQueues.get(pMeta.sourceId);
        const copied = qPages && qPages.length ? qPages.shift() : null;
        if (!copied) continue;
        sanitizeCopiedPdfPage(srcPage, copied, lib);
        if (pMeta.rotate) {
          const cur = copied.getRotation().angle || 0;
          copied.setRotation(lib.degrees((cur + pMeta.rotate) % 360));
        }
        const wmActive = applySecurityAndWatermark && pdfToolState.wmConfig.enabled;
        if (wmActive) {
          const { width: cw, height: ch } = copied.getSize();
          const crot = (((copied.getRotation().angle || 0) % 360) + 360) % 360;
          const effW = (crot % 180 === 0) ? cw : ch;
          const effH = (crot % 180 === 0) ? ch : cw;
          const inset = getWmContentInsetPt(effW, effH, i + 1, total, pdfToolState.wmConfig);
          if (inset.topPt > 0 || inset.botPt > 0) {
            const box = calcWmFitBox(effW, effH, inset);
            const embPg = await outDoc.embedPage(copied);
            const np = outDoc.addPage([effW, effH]);
            const yBot = effH - box.topPt - box.dh;
            if (crot === 90) {
              np.drawPage(embPg, { x: box.dx, y: yBot + box.dh, width: box.dh, height: box.dw, rotate: lib.degrees(-90) });
            } else if (crot === 180) {
              np.drawPage(embPg, { x: box.dx + box.dw, y: yBot + box.dh, width: box.dw, height: box.dh, rotate: lib.degrees(180) });
            } else if (crot === 270) {
              np.drawPage(embPg, { x: box.dx + box.dw, y: yBot, width: box.dh, height: box.dw, rotate: lib.degrees(90) });
            } else {
              np.drawPage(embPg, { x: box.dx, y: yBot, width: box.dw, height: box.dh });
            }
            await applyWmOverlayToPdfPage(outDoc, np, i + 1, total, pdfToolState.wmConfig);
            continue;
          }
        }
        outDoc.addPage(copied);
        if (wmActive) {
          await applyWmOverlayToPdfPage(outDoc, copied, i + 1, total, pdfToolState.wmConfig);
        }
      }

      dedupePdfStreams(outDoc, lib);
      bytes = await outDoc.save({ useObjectStreams: true, addDefaultPage: false, updateFieldAppearances: false });
    } catch (primaryErr) {
      // Dự phòng nếu tệp PDF nguồn có bảng tham chiếu nội bộ hỏng khiến pdf-lib không sao chép trực tiếp được
      const pdfjs = await ensurePdfJs();
      const srcJs = new Map();
      for (const s of pdfToolState.sources) {
        srcJs.set(s.id, await pdfjs.getDocument({ data: s.bytes.slice() }).promise);
      }
      const outDoc = await lib.PDFDocument.create();
      const total = pagesToBuild.length;
      for (let i = 0; i < total; i++) {
        const pMeta = pagesToBuild[i];
        const jsDoc = srcJs.get(pMeta.sourceId);
        if (!jsDoc) throw primaryErr;
        const pg = await jsDoc.getPage(pMeta.sourcePageIndex + 1);
        const origVp = pg.getViewport({ scale: 1 });
        const vp = pg.getViewport({ scale: 2.2 });
        const cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(vp.width));
        cv.height = Math.max(1, Math.round(vp.height));
        const ctx = cv.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, cv.width, cv.height);
        await pg.render({ canvasContext: ctx, viewport: vp }).promise;
        const jpgBlob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.90));
        const img = await outDoc.embedJpg(await jpgBlob.arrayBuffer());
        const wmActive = applySecurityAndWatermark && pdfToolState.wmConfig.enabled;
        const rot = (((pMeta.rotate || 0) % 360) + 360) % 360;
        const effW = (rot % 180 === 0) ? origVp.width : origVp.height;
        const effH = (rot % 180 === 0) ? origVp.height : origVp.width;
        const inset = wmActive ? getWmContentInsetPt(effW, effH, i + 1, total, pdfToolState.wmConfig) : { topPt: 0, botPt: 0 };
        if (wmActive && (inset.topPt > 0 || inset.botPt > 0)) {
          const box = calcWmFitBox(effW, effH, inset);
          const np = outDoc.addPage([effW, effH]);
          const yBot = effH - box.topPt - box.dh;
          if (rot === 90) {
            np.drawImage(img, { x: box.dx, y: yBot + box.dh, width: box.dh, height: box.dw, rotate: lib.degrees(-90) });
          } else if (rot === 180) {
            np.drawImage(img, { x: box.dx + box.dw, y: yBot + box.dh, width: box.dw, height: box.dh, rotate: lib.degrees(180) });
          } else if (rot === 270) {
            np.drawImage(img, { x: box.dx + box.dw, y: yBot, width: box.dh, height: box.dw, rotate: lib.degrees(90) });
          } else {
            np.drawImage(img, { x: box.dx, y: yBot, width: box.dw, height: box.dh });
          }
          await applyWmOverlayToPdfPage(outDoc, np, i + 1, total, pdfToolState.wmConfig);
        } else {
          const np = outDoc.addPage([origVp.width, origVp.height]);
          np.drawImage(img, { x: 0, y: 0, width: origVp.width, height: origVp.height });
          if (pMeta.rotate) np.setRotation(lib.degrees(pMeta.rotate % 360));
          if (wmActive) {
            await applyWmOverlayToPdfPage(outDoc, np, i + 1, total, pdfToolState.wmConfig);
          }
        }
      }
      bytes = await outDoc.save({ useObjectStreams: true, addDefaultPage: false, updateFieldAppearances: false });
    }

    if (applySecurityAndWatermark && pdfToolState.secConfig && pdfToolState.secConfig.password) {
      const enc = await ensurePdfEncrypt();
      const sc = pdfToolState.secConfig;
      const algo = (window.crypto && window.crypto.subtle) ? 'AES-256' : 'RC4';
      bytes = await enc.encryptPDF(bytes, sc.password, {
        algorithm: algo,
        ownerPassword: sc.password + '_owner',
        allowPrinting: sc.printMode !== 'none',
        allowHighQualityPrint: sc.printMode === 'full',
        allowModifying: sc.editMode === 'full',
        allowAnnotating: sc.editMode === 'annot' || sc.editMode === 'full',
        allowFillingForms: sc.editMode === 'forms' || sc.editMode === 'annot' || sc.editMode === 'full',
        allowAssembly: sc.editMode === 'assembly' || sc.editMode === 'full',
        allowCopying: !!sc.allowCopy,
        allowExtraction: !!sc.allowCopy
      });
    }
    return bytes;
  }

  function getWmContentInsetPt(effW, effH, pageNum, totalPages, cfg) {
    if (!cfg) return { topPt: 0, botPt: 0 };
    if (cfg.applyScope === 'first' && pageNum !== 1) return { topPt: 0, botPt: 0 };
    if (cfg.applyScope === 'after1' && pageNum === 1) return { topPt: 0, botPt: 0 };
    const fontBase = Math.max(9, Math.round(effW * 0.015));
    const hasTopLogo = !!(cfg.showLogo && getHeaderLogoUrl(cfg));
    const hasTopHdr = !!(cfg.showHeader && (cfg.headerText || '').trim());
    const hasTopTitle = !!(cfg.purpose === 'title' && (cfg.docTitle || '').trim());
    let topPt = 0;
    if (hasTopLogo || hasTopHdr || hasTopTitle) {
      const mTop = Math.max(10, Number(cfg.marginTop) || 20);
      const lH = hasTopLogo ? Math.max(18, Math.round(effW * ((cfg.logoScale || 7) / 100))) : 0;
      const hdrH = hasTopHdr ? Math.round(fontBase * 1.4) : 0;
      const titleH = hasTopTitle ? Math.round(fontBase * ((cfg.recipient || '').trim() ? 2.6 : 1.4)) : 0;
      topPt = Math.min(Math.round(effH * 0.35), mTop + Math.max(lH, hdrH, titleH) + 8);
    }
    let botPt = 0;
    if ((cfg.showFooter && (cfg.footerText || '').trim()) || cfg.showPageNum) {
      const mBot = Math.max(10, Number(cfg.marginBottom) || 18);
      botPt = Math.min(Math.round(effH * 0.16), mBot + Math.round(fontBase * 1.65));
    }
    return { topPt, botPt };
  }

  function calcWmFitBox(effW, effH, inset) {
    const topPt = Math.max(0, inset.topPt || 0);
    const botPt = Math.max(0, inset.botPt || 0);
    const availH = Math.max(effH * 0.35, effH - topPt - botPt);
    const sc = Math.min(1, availH / effH);
    const dw = effW * sc;
    const dh = effH * sc;
    const dx = (effW - dw) / 2;
    return { dx, topPt, dw, dh, sc };
  }

  function renderWmOverlayOnCanvas(ctx, w, h, pageNum, totalPages, cfg, hdrLogoImg, centerLogoImg) {
    if (cfg.applyScope === 'first' && pageNum !== 1) return;
    if (cfg.applyScope === 'after1' && pageNum === 1) return;

    const palette = cfg.colorMode === 'gray'
      ? { primary: '#334155', accent: '#475569', muted: '#64748b' }
      : cfg.colorMode === 'amber'
        ? { primary: '#9a3412', accent: '#c2410c', muted: '#78716c' }
        : { primary: '#0f2f5f', accent: '#1e3a8a', muted: '#475569' };

    const topY = Math.max(10, Math.round((cfg.marginTop / 792) * h));
    const botY = Math.max(10, Math.round((cfg.marginBottom / 792) * h));
    const padX = Math.round(w * 0.055);
    const fontBase = Math.max(9, Math.round(w * 0.015));

    // Center faint watermark logo (giữ đúng tỷ lệ gốc, mặc định Logo DNIC)
    const wmImg = centerLogoImg || hdrLogoImg;
    if (cfg.showCenterLogo && wmImg) {
      ctx.save();
      ctx.globalAlpha = Math.max(0.04, Math.min(0.45, (cfg.opacity || 16) / 100));
      const nw = wmImg.naturalWidth || wmImg.width || 1;
      const nh = wmImg.naturalHeight || wmImg.height || 1;
      const maxW = w * 0.56;
      const maxH = h * 0.36;
      const sc = Math.min(maxW / nw, maxH / nh);
      const dw = Math.round(nw * sc);
      const dh = Math.round(nh * sc);
      ctx.drawImage(wmImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
      ctx.restore();
    }

    // Logo in header top-left (giữ đúng tỷ lệ gốc, mặc định Logo Đà Nẵng)
    let hdrTextX = padX;
    const lH = Math.max(18, Math.round(w * ((cfg.logoScale || 7) / 100)));
    if (cfg.showLogo && hdrLogoImg) {
      const nw = hdrLogoImg.naturalWidth || hdrLogoImg.width || 1;
      const nh = hdrLogoImg.naturalHeight || hdrLogoImg.height || 1;
      const lW = Math.min(Math.round(w * 0.22), Math.max(18, Math.round(lH * (nw / nh))));
      ctx.drawImage(hdrLogoImg, padX, topY, lW, lH);
      hdrTextX = padX + lW + Math.round(w * 0.015);
    }

    // Header text
    if (cfg.showHeader && (cfg.headerText || '').trim()) {
      ctx.save();
      ctx.fillStyle = palette.primary;
      ctx.font = `700 ${fontBase}px "Segoe UI", Arial, sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(cfg.headerText.trim(), hdrTextX, topY + lH / 2, Math.max(80, w - hdrTextX - padX));
      ctx.restore();
    }

    // Document title top-right (when purpose=title)
    if (cfg.purpose === 'title' && (cfg.docTitle || '').trim()) {
      ctx.save();
      ctx.fillStyle = palette.accent;
      ctx.font = `700 ${Math.max(8, Math.round(fontBase * 0.92))}px "Segoe UI", Arial, sans-serif`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.fillText(cfg.docTitle.trim(), w - padX, topY + 2, w * 0.4);
      if ((cfg.recipient || '').trim()) {
        ctx.fillStyle = palette.muted;
        ctx.font = `600 ${Math.max(8, Math.round(fontBase * 0.82))}px "Segoe UI", Arial, sans-serif`;
        ctx.fillText(cfg.recipient.trim(), w - padX, topY + fontBase * 1.4, w * 0.4);
      }
      ctx.restore();
    }

    // Status stamp (when purpose=status)
    if (cfg.purpose === 'status' && (cfg.statusText || '').trim() && !RESTRICTED_STAMPS.test(cfg.statusText)) {
      const stTxt = cfg.statusText.trim().toUpperCase();
      ctx.save();
      if (cfg.statusStyle === 'diagonal') {
        ctx.translate(w / 2, h / 2);
        ctx.rotate(-Math.PI / 6);
        ctx.globalAlpha = Math.max(0.08, Math.min(0.55, (cfg.opacity || 16) / 100));
        ctx.fillStyle = palette.primary;
        ctx.font = `800 ${Math.round(w * 0.085)}px "Segoe UI", Arial, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(stTxt, 0, 0);
      } else {
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = palette.primary;
        ctx.fillStyle = palette.primary;
        ctx.lineWidth = Math.max(1.5, w * 0.0025);
        ctx.font = `800 ${Math.max(9, Math.round(fontBase * 0.95))}px "Segoe UI", Arial, sans-serif`;
        const tw = ctx.measureText(stTxt).width + 18;
        const th = fontBase * 1.9;
        ctx.strokeRect(w - padX - tw, topY, tw, th);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(stTxt, w - padX - tw / 2, topY + th / 2);
      }
      ctx.restore();
    }

    // Footer & Page X/Y (auto pre-configured)
    const fy = h - botY;
    ctx.save();
    ctx.strokeStyle = 'rgba(100,116,139,0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padX, fy - fontBase * 1.25);
    ctx.lineTo(w - padX, fy - fontBase * 1.25);
    ctx.stroke();

    ctx.fillStyle = palette.muted;
    ctx.font = `600 ${Math.max(8, Math.round(fontBase * 0.88))}px "Segoe UI", Arial, sans-serif`;
    ctx.textBaseline = 'bottom';
    if (cfg.showFooter && (cfg.footerText || '').trim()) {
      ctx.textAlign = 'left';
      ctx.fillText(cfg.footerText.trim(), padX, fy, w * 0.65);
    }
    if (cfg.showPageNum) {
      ctx.textAlign = 'right';
      ctx.fillStyle = palette.primary;
      ctx.fillText(`Trang ${pageNum}/${totalPages}`, w - padX, fy);
    }
    ctx.restore();
  }

  function loadImgEl(src) {
    return new Promise(res => {
      if (!src) { res(null); return; }
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.src = src;
    });
  }

  async function removeLogoBackground(dataUrl) {
    try {
      const im = await loadImgEl(dataUrl);
      if (!im) return dataUrl;
      const w = im.naturalWidth || im.width || 0;
      const h = im.naturalHeight || im.height || 0;
      if (!w || !h) return dataUrl;
      const cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(im, 0, 0);
      const id = ctx.getImageData(0, 0, w, h);
      const d = id.data;
      let alreadyHasAlpha = false;
      for (let i = 3; i < d.length; i += 4) {
        if (d[i] < 245) { alreadyHasAlpha = true; break; }
      }
      if (alreadyHasAlpha) return dataUrl;

      const isBg = idx => {
        const r = d[idx], g = d[idx + 1], b = d[idx + 2];
        const minC = Math.min(r, g, b), maxC = Math.max(r, g, b);
        return minC > 225 && (maxC - minC) < 28;
      };
      const visited = new Uint8Array(w * h);
      const queue = [];
      const pushEdge = (x, y) => {
        const p = y * w + x;
        if (!visited[p] && isBg(p * 4)) { visited[p] = 1; queue.push(p); }
      };
      for (let x = 0; x < w; x++) { pushEdge(x, 0); pushEdge(x, h - 1); }
      for (let y = 1; y < h - 1; y++) { pushEdge(0, y); pushEdge(w - 1, y); }

      let head = 0;
      while (head < queue.length) {
        const p = queue[head++];
        d[p * 4 + 3] = 0;
        const x = p % w, y = (p - x) / w;
        if (x > 0) pushEdge(x - 1, y);
        if (x + 1 < w) pushEdge(x + 1, y);
        if (y > 0) pushEdge(x, y - 1);
        if (y + 1 < h) pushEdge(x, y + 1);
      }
      ctx.putImageData(id, 0, 0);
      return cv.toDataURL('image/png');
    } catch (_) {
      return dataUrl;
    }
  }

  async function applyWmOverlayToPdfPage(pdfDoc, page, pageNum, totalPages, cfg) {
    const lib = await ensurePdfLib();
    const { width, height } = page.getSize();
    const rot = (((page.getRotation().angle || 0) % 360) + 360) % 360;
    const effW = (rot % 180 === 0) ? width : height;
    const effH = (rot % 180 === 0) ? height : width;
    const scale = Math.min(3.5, Math.max(2.5, 2200 / Math.max(effW, effH)));
    const cv = document.createElement('canvas');
    cv.width = Math.max(200, Math.round(effW * scale));
    cv.height = Math.max(200, Math.round(effH * scale));
    const ctx = cv.getContext('2d');
    const [hdrLogoImg, centerLogoImg] = await Promise.all([
      cfg.showLogo ? loadImgEl(getHeaderLogoUrl(cfg)) : Promise.resolve(null),
      cfg.showCenterLogo ? loadImgEl(getCenterLogoUrl(cfg)) : Promise.resolve(null)
    ]);
    renderWmOverlayOnCanvas(ctx, cv.width, cv.height, pageNum, totalPages, cfg, hdrLogoImg, centerLogoImg);
    const pngBytes = await (await fetch(cv.toDataURL('image/png'))).arrayBuffer();
    const emb = await pdfDoc.embedPng(pngBytes);
    if (rot === 90) {
      page.drawImage(emb, { x: width, y: 0, width: effW, height: effH, rotate: lib.degrees(90) });
    } else if (rot === 180) {
      page.drawImage(emb, { x: width, y: height, width: effW, height: effH, rotate: lib.degrees(180) });
    } else if (rot === 270) {
      page.drawImage(emb, { x: 0, y: height, width: effW, height: effH, rotate: lib.degrees(-90) });
    } else {
      page.drawImage(emb, { x: 0, y: 0, width: effW, height: effH });
    }
  }

  function renderPdfTab() {
    const el = q('#pdf-tools');
    if (!el) return;

    const pages = pdfToolState.pages;
    const sources = pdfToolState.sources;
    const totalOrigBytes = sources.reduce((a, b) => a + (b.size || 0), 0);
    const selCount = pages.filter(p => p.selected).length;
    const blankCount = pages.filter(p => p.blank).length;
    const hasFiles = pages.length > 0;

    el.classList.toggle('pdf-fs', !!pdfToolState.fullscreen);
    el.innerHTML = `<div class="vts-home-wrap pdf-tools-wrap">
      <div class="pdf-hero">
        <div style="flex:1;min-width:0">
          <h2 style="margin:0 0 6px;font-size:25px;font-weight:800">Công cụ xử lý PDF</h2>
          <p class="mu" style="margin:0 0 12px;font-size:13.5px">Ghép, tách, chèn trang, chuyển ảnh sang PDF, nén thông minh, đặt mật khẩu AES-256 &amp; gắn nhận diện trực tiếp trên thiết bị.</p>
          <div style="display:flex;flex-wrap:wrap;gap:6px">
            <span class="tag">✓ Tệp nguồn luôn được giữ nguyên</span>
            <span class="tag">✓ Kết quả được tạo thành tệp mới</span>
            <span class="tag">✓ Tài liệu không được tải lên máy chủ</span>
          </div>
        </div>
        <div class="pdf-hero-badge">
          <div style="font-weight:800;font-size:13.5px">Xử lý trên thiết bị</div>
          <div class="mu" style="font-size:12px;margin-top:3px">Tài liệu không được tải lên máy chủ</div>
          ${pdfToolState.busyMsg ? `<div style="margin-top:6px;font-size:12px;color:#ea580c;font-weight:700">${esc(pdfToolState.busyMsg)}</div>` : ''}
        </div>
      </div>

      <div class="pdf-ribbon">
        <input type="file" id="pdf-add-inp" multiple accept=".pdf" style="display:none">
        <div class="pdf-rgrp">
          <span class="pdf-rgrp-lbl">Đầu vào</span>
          <div class="pdf-rgrp-btns">
            <button type="button" class="pdf-rbtn" id="pdf-btn-add">📄 Thêm File</button>
            <button type="button" class="pdf-rbtn" id="pdf-btn-ins"${!hasFiles ? ' disabled' : ''}>📑 Chèn File</button>
            <button type="button" class="pdf-rbtn" id="pdf-btn-img2pdf">🖼 Ảnh → PDF</button>
          </div>
        </div>
        <div class="pdf-rgrp" style="flex:1">
          <span class="pdf-rgrp-lbl">Tối ưu tài liệu</span>
          <div class="pdf-rgrp-btns">
            <button type="button" class="pdf-rbtn" id="pdf-btn-clean"${!hasFiles ? ' disabled' : ''}>🔄 Xoay &amp; xóa thông minh</button>
            <button type="button" class="pdf-rbtn" id="pdf-btn-comp"${!hasFiles ? ' disabled' : ''}>🗜 Nén PDF</button>
            <button type="button" class="pdf-rbtn" id="pdf-btn-ocr"${!hasFiles ? ' disabled' : ''}>🔤 Nhận dạng chữ</button>
            <button type="button" class="pdf-rbtn" id="pdf-btn-pass"${!hasFiles ? ' disabled' : ''}>🔒 Đặt mật khẩu</button>
            <button type="button" class="pdf-rbtn" id="pdf-btn-wm"${!hasFiles ? ' disabled' : ''}>🛡 Gắn nhận diện</button>
          </div>
        </div>
        <div class="pdf-rgrp">
          <span class="pdf-rgrp-lbl">Đầu ra</span>
          <div class="pdf-rgrp-btns">
            <button type="button" class="pdf-rbtn" id="pdf-btn-ext"${!hasFiles ? ' disabled' : ''}>📤 Trích xuất</button>
            <button type="button" class="pdf-rbtn" id="pdf-btn-split"${!hasFiles ? ' disabled' : ''}>✂ Tách PDF</button>
            <button type="button" class="pdf-rbtn cta" id="pdf-btn-export"${!hasFiles ? ' disabled' : ''}>⬇ Xuất PDF</button>
          </div>
        </div>
      </div>

      <div class="pdf-ws-grid">
        <div class="pdf-ws-panel pdf-ws-sources">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
            <b>Tệp nguồn <span class="tag">${sources.length} tệp</span></b>
            ${sources.length ? '<button type="button" class="btn" id="pdf-clr-all" title="Làm mới danh sách" style="padding:3px 8px;font-size:12px">↻</button>' : ''}
          </div>
          ${sources.length ? sources.map((s, idx) => `
            <div class="pdf-src-item">
              <div style="min-width:0;flex:1">
                <b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${idx + 1}. ${esc(s.name)}</b>
                <span class="mu">${s.pageCount} trang · ${fmtBytes(s.size)}</span>
              </div>
              <button type="button" class="btn pdf-src-del" data-sid="${s.id}" title="Gỡ tệp" style="padding:2px 7px">×</button>
            </div>`).join('') : '<p class="mu" style="font-size:12.5px;margin:10px 0">Chưa có tệp PDF. Bấm <b>Thêm File</b> hoặc kéo thả tệp vào bàn xử lý bên phải.</p>'}
        </div>

        <div class="pdf-ws-panel" id="pdf-board-drop">
          <div class="pdf-board-hd">
            <div style="display:flex;align-items:center;gap:8px">
              <b style="font-size:15px">Bàn xử lý PDF</b>
              <span class="mu" style="font-size:12.5px">${pages.length} trang</span>
            </div>
            <div class="bar" style="margin:0;gap:5px">
              ${pdfToolState.undoStack.length ? '<button type="button" class="btn undo" id="pdf-undo" style="padding:5px 9px;font-size:12px">↶ Hoàn tác</button>' : ''}
              <button type="button" class="btn${pdfToolState.viewMode === 'grid' ? ' on' : ''}" id="pdf-v-grid" style="padding:5px 9px;font-size:12px">⊞ Lưới</button>
              <button type="button" class="btn${pdfToolState.viewMode === 'list' ? ' on' : ''}" id="pdf-v-list" style="padding:5px 9px;font-size:12px">☰ Danh sách</button>
              <button type="button" class="btn" id="pdf-sel-all" style="padding:5px 9px;font-size:12px"${!hasFiles ? ' disabled' : ''}>Chọn tất cả</button>
              <button type="button" class="btn" id="pdf-sel-none" style="padding:5px 9px;font-size:12px"${!selCount ? ' disabled' : ''}>Bỏ chọn</button>
              <button type="button" class="btn${pdfToolState.fullscreen ? ' p' : ''}" id="pdf-fullscreen" style="padding:5px 9px;font-size:12px">${pdfToolState.fullscreen ? '✕ Thu gọn' : '⛶ Toàn màn hình'}</button>
            </div>
          </div>

          ${hasFiles ? `
            <div class="pdf-board-sub">
              <div style="display:flex;align-items:center;gap:6px">
                <span class="mu" style="font-size:12px">Tới trang</span>
                <input id="pdf-goto-inp" type="number" min="1" max="${pages.length}" value="1" style="width:68px;padding:5px 8px">
                <button type="button" class="btn" id="pdf-goto-btn" style="padding:5px 10px;font-size:12px">Đi tới</button>
              </div>
              <span class="mu" style="font-size:11.5px">Giữ Shift khi chọn để lấy một dải trang.</span>
            </div>
            <div class="pdf-page-grid${pdfToolState.viewMode === 'list' ? ' list' : ''}">
              ${pages.map((p, idx) => {
                const isLand = (((p.rotate || 0) % 180 === 0) ? (p.width > p.height) : (p.height > p.width));
                return `
                <div class="pdf-pcard${p.selected ? ' sel' : ''}${p.blank ? ' blank' : ''}" data-pidx="${idx}">
                  <div class="pdf-pcard-top">
                    <label style="display:inline-flex;align-items:center;gap:5px;margin:0;cursor:pointer;font-weight:700">
                      <input type="checkbox" class="pdf-pchk" data-pidx="${idx}" style="width:auto;margin:0"${p.selected ? ' checked' : ''}>
                      <span>Trang ${idx + 1}</span>
                    </label>
                    ${p.blank ? '<span class="tag" style="background:#fef3c7;color:#92400e">Trống</span>' : `<span class="mu" style="font-size:11px">${esc(p.sourceName.slice(0, 14))}</span>`}
                  </div>
                  <div class="pdf-pcard-imgwrap${(pdfToolState.viewMode !== 'list' && isLand) ? ' land' : ''}" style="${pdfToolState.viewMode === 'list' ? 'height:120px' : ''}">
                    <img src="${p.dispThumbUrl || p.thumbDataUrl}" alt="Trang ${idx + 1}">
                  </div>
                  <div class="pdf-pcard-acts">
                    <button type="button" class="pdf-pact-zoom" data-pidx="${idx}" title="Xem phóng to">🔍</button>
                    <button type="button" class="pdf-pact-rotl" data-pidx="${idx}" title="Xoay trái -90°">↺</button>
                    <button type="button" class="pdf-pact-rotr" data-pidx="${idx}" title="Xoay phải +90°">↻</button>
                    <button type="button" class="pdf-pact-del" data-pidx="${idx}" title="Xóa trang">🗑</button>
                  </div>
                </div>`;
              }).join('')}
            </div>` : `
            <div class="drop" id="pdf-empty-drop" style="padding:44px 16px">
              <b>Kéo thả tệp PDF vào đây hoặc bấm “Thêm File”</b>
              <div class="mu" style="font-size:12.5px;margin-top:6px">Hoặc chọn <b>🖼 Ảnh → PDF</b> để chuyển nhiều ảnh chụp văn bản thành tệp PDF chuẩn.</div>
            </div>`}
        </div>

        <div class="pdf-ws-panel">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <b style="font-size:12.5px;letter-spacing:.04em;text-transform:uppercase">Tổng quan PDF</b>
            <span style="font-size:12px;color:var(--ok);font-weight:700">● Sẵn sàng</span>
          </div>
          <div class="pdf-kpi-grid">
            <div class="pdf-kpi"><div class="pdf-kpi-lbl">Số trang</div><div class="pdf-kpi-val">${pages.length}</div></div>
            <div class="pdf-kpi"><div class="pdf-kpi-lbl">Tệp nguồn</div><div class="pdf-kpi-val">${sources.length}</div></div>
            <div class="pdf-kpi"><div class="pdf-kpi-lbl">Dung lượng gốc</div><div class="pdf-kpi-val">${fmtBytes(totalOrigBytes)}</div></div>
            <div class="pdf-kpi"><div class="pdf-kpi-lbl">Đang chọn</div><div class="pdf-kpi-val">${selCount}</div></div>
          </div>
          <div class="pdf-stat-grid">
            <div class="pdf-stat-cell"><span class="mu">Đọc chữ</span><br><b>${pdfToolState.ocrDone ? 'Đã nhận dạng' : 'Chưa kiểm tra'}</b></div>
            <div class="pdf-stat-cell"><span class="mu">Nén PDF</span><br><b>${pdfToolState.compressResult ? (pdfToolState.compressResult.pct > 0 ? 'Giảm ' + pdfToolState.compressResult.pct + '% (' + fmtBytes(pdfToolState.compressResult.newSize) + ')' : 'Tối ưu sẵn (' + fmtBytes(pdfToolState.compressResult.newSize) + ')') : 'Chưa áp dụng'}</b></div>
            <div class="pdf-stat-cell"><span class="mu">Mật khẩu</span><br><b>${pdfToolState.secConfig?.password ? 'AES-256 (Bật)' : 'Không có'}</b></div>
            <div class="pdf-stat-cell"><span class="mu">Trang rỗng</span><br><b>${hasFiles ? (blankCount ? blankCount + ' trang nghi trống' : '0 trang') : 'Chưa kiểm tra'}</b></div>
            <div class="pdf-stat-cell"><span class="mu">Dấu mở</span><br><b>${pdfToolState.wmConfig.enabled ? 'Đã cấu hình' : 'Chưa gắn'}</b></div>
            <div class="pdf-stat-cell"><span class="mu">Làm sạch / xoay</span><br><b>${pdfToolState.cleanDone ? 'Đã xử lý' : 'Chưa phân tích'}</b></div>
          </div>
        </div>
      </div>
    </div>`;

    const addInp = q('#pdf-add-inp');
    q('#pdf-btn-add').onclick = () => addInp.click();
    addInp.onchange = () => { if (addInp.files.length) addFilesToWorkspace(addInp.files); addInp.value = ''; };

    const boardDrop = q('#pdf-board-drop');
    if (boardDrop) {
      boardDrop.ondragover = e => { e.preventDefault(); boardDrop.style.outline = '2px dashed #ea580c'; };
      boardDrop.ondragleave = () => { boardDrop.style.outline = ''; };
      boardDrop.ondrop = e => { e.preventDefault(); boardDrop.style.outline = ''; if (e.dataTransfer.files?.length) addFilesToWorkspace(e.dataTransfer.files); };
    }
    if (q('#pdf-empty-drop')) q('#pdf-empty-drop').onclick = () => addInp.click();

    if (q('#pdf-clr-all')) {
      q('#pdf-clr-all').onclick = async () => {
        if (!(await uiConfirm('Xóa toàn bộ tệp và trang khỏi bàn xử lý PDF hiện tại?', 'Làm mới bàn xử lý'))) return;
        pdfToolState.sources = []; pdfToolState.pages = []; pdfToolState.undoStack = [];
        pdfToolState.compressResult = null; pdfToolState.secConfig = null;
        pdfToolState.wmConfig.enabled = false; pdfToolState.ocrDone = false; pdfToolState.cleanDone = false;
        renderPdfTab();
      };
    }

    qa('.pdf-src-del').forEach(b => b.onclick = async () => {
      const sid = b.dataset.sid;
      const src = pdfToolState.sources.find(s => s.id === sid);
      if (typeof uiConfirm === 'function' && !(await uiConfirm('Bạn có chắc muốn gỡ tệp “' + (src?.name || 'này') + '” khỏi bàn xử lý PDF?', 'Xác nhận gỡ tệp'))) return;
      pushPdfUndo();
      pdfToolState.sources = pdfToolState.sources.filter(s => s.id !== sid);
      pdfToolState.pages = pdfToolState.pages.filter(p => p.sourceId !== sid);
      renderPdfTab();
    });

    if (q('#pdf-undo')) q('#pdf-undo').onclick = () => {
      const snap = pdfToolState.undoStack.pop();
      if (snap) { pdfToolState.pages = snap; renderPdfTab(); }
    };
    q('#pdf-v-grid').onclick = () => { pdfToolState.viewMode = 'grid'; renderPdfTab(); };
    q('#pdf-v-list').onclick = () => { pdfToolState.viewMode = 'list'; renderPdfTab(); };
    q('#pdf-sel-all').onclick = () => { pdfToolState.pages.forEach(p => { p.selected = true; }); renderPdfTab(); };
    q('#pdf-sel-none').onclick = () => { pdfToolState.pages.forEach(p => { p.selected = false; }); renderPdfTab(); };
    if (q('#pdf-fullscreen')) q('#pdf-fullscreen').onclick = () => { pdfToolState.fullscreen = !pdfToolState.fullscreen; renderPdfTab(); };
    if (!window._vtsPdfFsEscBound) {
      window._vtsPdfFsEscBound = true;
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && pdfToolState.fullscreen && !document.querySelector('.vts-ov.on')) {
          pdfToolState.fullscreen = false;
          renderPdfTab();
        }
      });
    }
    if (q('#pdf-goto-btn')) {
      q('#pdf-goto-btn').onclick = () => {
        const idx = Math.max(0, Math.min(pages.length - 1, (parseInt(q('#pdf-goto-inp').value, 10) || 1) - 1));
        const card = q(`.pdf-pcard[data-pidx="${idx}"]`);
        if (card) { card.scrollIntoView({ behavior: 'smooth', block: 'center' }); card.classList.add('sel'); }
      };
    }

    qa('.pdf-pchk').forEach(chk => chk.onclick = e => {
      const idx = +chk.dataset.pidx;
      if (e.shiftKey && pdfToolState.lastSelectedIdx >= 0) {
        const [a, b] = [Math.min(idx, pdfToolState.lastSelectedIdx), Math.max(idx, pdfToolState.lastSelectedIdx)];
        for (let i = a; i <= b; i++) pdfToolState.pages[i].selected = chk.checked;
      } else {
        pdfToolState.pages[idx].selected = chk.checked;
      }
      pdfToolState.lastSelectedIdx = idx;
      renderPdfTab();
    });

    qa('.pdf-pact-rotl').forEach(b => b.onclick = async () => {
      pushPdfUndo();
      const p = pdfToolState.pages[+b.dataset.pidx];
      p.rotate = (p.rotate + 270) % 360;
      await refreshPageThumbRotation(p);
      renderPdfTab();
    });
    qa('.pdf-pact-rotr').forEach(b => b.onclick = async () => {
      pushPdfUndo();
      const p = pdfToolState.pages[+b.dataset.pidx];
      p.rotate = (p.rotate + 90) % 360;
      await refreshPageThumbRotation(p);
      renderPdfTab();
    });
    qa('.pdf-pact-del').forEach(b => b.onclick = async () => {
      const idx = +b.dataset.pidx;
      if (typeof uiConfirm === 'function' && !(await uiConfirm('Bạn có chắc muốn xóa Trang ' + (idx + 1) + ' khỏi bàn xử lý PDF?', 'Xác nhận xóa trang'))) return;
      pushPdfUndo();
      pdfToolState.pages.splice(idx, 1);
      renderPdfTab();
    });
    qa('.pdf-pact-zoom').forEach(b => b.onclick = async () => {
      const idx = +b.dataset.pidx;
      const p = pdfToolState.pages[idx];
      const hi = await getHiResPageUrl(p);
      const deg = (((p.rotate || 0) % 360) + 360) % 360;
      const ov = q('#vts-modal'); if (!ov) return;
      ov.innerHTML = `<div class="vts-dlg" style="width:min(760px,95vw);text-align:center">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b>Trang ${idx + 1} – ${esc(p.sourceName)} (${deg}°)</b><button type="button" class="btn" id="pv-p-x">Đóng</button></div>
        <img id="pv-hi-img" src="${hi || p.dispThumbUrl || p.thumbDataUrl}" style="max-width:100%;max-height:76vh;width:auto;height:auto;object-fit:contain;display:block;margin:0 auto;border:1px solid var(--bd);border-radius:8px;${deg ? 'transform:rotate(' + deg + 'deg);' : ''}">
      </div>`;
      ov.classList.add('on'); ov.setAttribute('aria-hidden', 'false');
      const close = () => { ov.classList.remove('on'); ov.setAttribute('aria-hidden', 'true'); ov.innerHTML = ''; };
      q('#pv-p-x').onclick = close; ov.onclick = e => { if (e.target === ov) close(); };
    });

    // Ribbon action modals
    q('#pdf-btn-ins').onclick = openInsertFileModal;
    q('#pdf-btn-img2pdf').onclick = openImageToPdfModal;
    q('#pdf-btn-clean').onclick = openSmartCleanModal;
    q('#pdf-btn-comp').onclick = openSmartCompressModal;
    q('#pdf-btn-ocr').onclick = openWorkspaceOcrModal;
    q('#pdf-btn-pass').onclick = openPasswordModal;
    q('#pdf-btn-wm').onclick = openWatermarkModal;
    q('#pdf-btn-ext').onclick = () => openExtractSplitModal('extract');
    q('#pdf-btn-split').onclick = () => openExtractSplitModal('ranges');
    q('#pdf-btn-export').onclick = async () => {
      const btn = q('#pdf-btn-export');
      btn.disabled = true; btn.textContent = 'Đang xuất...';
      try {
        const bytes = await buildWorkspacePdfBytes(pdfToolState.pages, true);
        const suf = pdfToolState.wmConfig.enabled && pdfToolState.wmConfig.exportSuffix ? '-' + sanitizeFilenamePart(pdfToolState.wmConfig.exportSuffix) : '';
        const stem = (sources[0]?.name || 'van-ban').replace(/\.pdf$/i, '');
        downloadBlob(new Blob([bytes], { type: 'application/pdf' }), `${stem}${suf || '-da-xu-ly'}.pdf`);
        msg('Đã tạo & tải xuống tệp PDF mới.');
      } catch (e) {
        msg('Lỗi xuất PDF: ' + (e.message || e));
      } finally {
        renderPdfTab();
      }
    };
  }

  /* ----- Hình 2: Chèn File theo vị trí ----- */
  function openInsertFileModal() {
    const ov = q('#vts-modal'); if (!ov) return;
    const max = pdfToolState.pages.length;
    const firstSel = pdfToolState.pages.findIndex(p => p.selected);
    let posType = 'after'; // before | after | start | end
    let pageNum = firstSel >= 0 ? firstSel + 1 : 1;

    const previewText = () => {
      if (posType === 'start') return 'Chèn tệp vào đầu tài liệu (trước trang 1).';
      if (posType === 'end') return `Chèn tệp vào cuối tài liệu (sau trang ${max}).`;
      const n = Math.max(1, Math.min(max, pageNum));
      if (posType === 'before') return n <= 1 ? 'Chèn tệp vào đầu tài liệu (trước trang 1).' : `Chèn tệp giữa trang ${n - 1} và ${n}.`;
      return n >= max ? `Chèn tệp vào cuối tài liệu (sau trang ${max}).` : `Chèn tệp giữa trang ${n} và ${n + 1}.`;
    };

    ov.innerHTML = `<div class="vts-dlg wide" style="max-width:660px" role="dialog" aria-modal="true">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
        <div>
          <div style="font-size:11px;font-weight:800;letter-spacing:.05em;color:var(--mu)">— BỘ XỬ LÝ PDF · V2.0</div>
          <h3 style="margin:4px 0 2px;font-size:20px">Chèn File theo vị trí</h3>
          <p class="mu" style="margin:0;font-size:13px">Chọn vị trí chính xác, khác với Thêm File (luôn nối cuối).</p>
        </div>
        <button type="button" class="btn vts-modal-x" id="ins-x" title="Đóng">×</button>
      </div>
      <div style="margin-top:14px">
        <label>Vị trí chèn</label>
        <select id="ins-pos">
          <option value="before">Trước trang số</option>
          <option value="after" selected>Sau trang số</option>
          <option value="start">Đầu tài liệu</option>
          <option value="end">Cuối tài liệu</option>
        </select>
        <div id="ins-num-row" style="margin-top:10px">
          <label>Trang mốc (1–${max})</label>
          <input id="ins-pg" type="number" min="1" max="${max}" value="${pageNum}">
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">
            <button type="button" class="btn" id="ins-q-first">Trang đầu</button>
            <button type="button" class="btn" id="ins-q-sel">Sau trang đã chọn</button>
            <button type="button" class="btn" id="ins-q-last">Trang cuối</button>
          </div>
        </div>
        <div class="it ok" id="ins-pv" style="margin:14px 0 8px;font-weight:700;color:var(--ok)">${esc(previewText())}</div>
        <div class="mu" style="font-size:12px">Chèn toàn bộ trang từ tệp nguồn. Có thể Hoàn tác.</div>
      </div>
      <input type="file" id="ins-file" multiple accept=".pdf" style="display:none">
      <div class="bar" style="margin-top:14px;justify-content:flex-end">
        <button type="button" class="btn" id="ins-no">Hủy</button>
        <button type="button" class="btn p" id="ins-go">Chọn File để chèn</button>
      </div>
    </div>`;

    ov.classList.add('on'); ov.setAttribute('aria-hidden', 'false');
    const close = () => { ov.classList.remove('on'); ov.setAttribute('aria-hidden', 'true'); ov.innerHTML = ''; };
    const syncUi = () => {
      q('#ins-num-row').style.display = (posType === 'start' || posType === 'end') ? 'none' : '';
      q('#ins-pv').textContent = previewText();
    };
    q('#ins-pos').onchange = e => { posType = e.target.value; syncUi(); };
    q('#ins-pg').oninput = e => { pageNum = parseInt(e.target.value, 10) || 1; syncUi(); };
    q('#ins-q-first').onclick = () => { posType = 'before'; pageNum = 1; q('#ins-pos').value = 'before'; q('#ins-pg').value = 1; syncUi(); };
    q('#ins-q-sel').onclick = () => {
      const si = pdfToolState.pages.findIndex(p => p.selected);
      posType = 'after'; pageNum = si >= 0 ? si + 1 : 1;
      q('#ins-pos').value = 'after'; q('#ins-pg').value = pageNum; syncUi();
    };
    q('#ins-q-last').onclick = () => { posType = 'end'; q('#ins-pos').value = 'end'; syncUi(); };
    q('#ins-x').onclick = close; q('#ins-no').onclick = close;
    ov.onclick = e => { if (e.target === ov) close(); };

    const finp = q('#ins-file');
    q('#ins-go').onclick = () => finp.click();
    finp.onchange = async () => {
      if (!finp.files.length) return;
      let idx = max;
      if (posType === 'start') idx = 0;
      else if (posType === 'end') idx = max;
      else if (posType === 'before') idx = Math.max(0, Math.min(max, pageNum - 1));
      else idx = Math.max(0, Math.min(max, pageNum));
      const files = [...finp.files];
      close();
      await addFilesToWorkspace(files, idx);
    };
  }

  /* ----- Ảnh → PDF (chuyển nhiều ảnh thành PDF) ----- */
  function openImageToPdfModal() {
    const ov = q('#vts-modal'); if (!ov) return;
    let items = []; // { id, name, file, url, w, h }
    let paperSize = 'auto'; // auto | a4p | a4l
    let marginMode = 'small'; // none | small | doc

    const draw = () => {
      ov.innerHTML = `<div class="vts-dlg wide" style="max-width:740px" role="dialog" aria-modal="true">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <div>
            <div style="font-size:11px;font-weight:800;letter-spacing:.05em;color:var(--mu)">— BỘ XỬ LÝ PDF · CHUYỂN ĐỔI ẢNH</div>
            <h3 style="margin:2px 0">Chuyển ảnh thành tệp PDF</h3>
          </div>
          <button type="button" class="btn vts-modal-x" id="i2p-x" title="Đóng">×</button>
        </div>
        <div class="drop" id="i2p-drop">
          <input type="file" id="i2p-inp" multiple accept=".png,.jpg,.jpeg,.webp,.bmp,image/*" style="display:none">
          <b>Chọn hoặc kéo thả ảnh (PNG, JPG, WebP)</b>
          <div class="mu" style="font-size:12px;margin-top:4px">Sắp xếp thứ tự ảnh bằng ↑ / ↓ rồi tải về hoặc đưa vào Bàn xử lý PDF</div>
        </div>
        <div class="row" style="margin-top:10px">
          <div>
            <label>Khổ trang PDF</label>
            <select id="i2p-sz">
              <option value="auto"${paperSize === 'auto' ? ' selected' : ''}>Tự động khớp kích thước ảnh gốc</option>
              <option value="a4p"${paperSize === 'a4p' ? ' selected' : ''}>Khổ A4 dọc (210 × 297 mm)</option>
              <option value="a4l"${paperSize === 'a4l' ? ' selected' : ''}>Khổ A4 ngang (297 × 210 mm)</option>
            </select>
          </div>
          <div>
            <label>Lề ảnh trên trang</label>
            <select id="i2p-mar">
              <option value="none"${marginMode === 'none' ? ' selected' : ''}>Không lề (tràn trang)</option>
              <option value="small"${marginMode === 'small' ? ' selected' : ''}>Lề gọn (8 mm)</option>
              <option value="doc"${marginMode === 'doc' ? ' selected' : ''}>Lề tài liệu (15 mm)</option>
            </select>
          </div>
        </div>
        <div style="max-height:240px;overflow-y:auto;margin-top:10px">
          ${items.length ? items.map((it, i) => `
            <div class="pdf-list-item">
              <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1">
                <img src="${it.url}" style="width:42px;height:52px;object-fit:cover;border-radius:6px;border:1px solid var(--bd)">
                <div style="min-width:0"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${i + 1}. ${esc(it.name)}</b><span class="mu" style="font-size:12px">${it.w}×${it.h}px</span></div>
              </div>
              <div class="bar" style="margin:0">
                <button type="button" class="btn i2p-up" data-i="${i}" style="padding:3px 8px"${i === 0 ? ' disabled' : ''}>↑</button>
                <button type="button" class="btn i2p-dn" data-i="${i}" style="padding:3px 8px"${i === items.length - 1 ? ' disabled' : ''}>↓</button>
                <button type="button" class="btn d i2p-del" data-i="${i}" style="padding:3px 8px">×</button>
              </div>
            </div>`).join('') : '<p class="mu" style="margin:8px 0">Chưa có ảnh nào được chọn.</p>'}
        </div>
        <div class="bar" style="margin-top:14px;justify-content:flex-end">
          <button type="button" class="btn" id="i2p-no">Hủy</button>
          <button type="button" class="btn" id="i2p-to-ws"${!items.length ? ' disabled' : ''}>+ Nạp vào Bàn xử lý PDF</button>
          <button type="button" class="btn p" id="i2p-dl"${!items.length ? ' disabled' : ''}>Tạo &amp; Tải PDF (${items.length} ảnh)</button>
        </div>
      </div>`;

      const close = () => { items.forEach(it => URL.revokeObjectURL(it.url)); ov.classList.remove('on'); ov.setAttribute('aria-hidden', 'true'); ov.innerHTML = ''; };
      q('#i2p-x').onclick = close; q('#i2p-no').onclick = close;
      ov.onclick = e => { if (e.target === ov) close(); };

      const addImgs = async files => {
        for (const f of [...(files || [])]) {
          if (!/^image\//.test(f.type) && !/\.(png|jpe?g|webp|bmp)$/i.test(f.name || '')) continue;
          const url = URL.createObjectURL(f);
          const dim = await loadImgEl(url);
          items.push({ id: Math.random(), name: f.name, file: f, url, w: dim?.naturalWidth || 800, h: dim?.naturalHeight || 1100 });
        }
        draw();
      };
      q('#i2p-drop').onclick = () => q('#i2p-inp').click();
      q('#i2p-drop').ondragover = e => { e.preventDefault(); q('#i2p-drop').classList.add('ov'); };
      q('#i2p-drop').ondragleave = () => q('#i2p-drop').classList.remove('ov');
      q('#i2p-drop').ondrop = e => { e.preventDefault(); q('#i2p-drop').classList.remove('ov'); addImgs(e.dataTransfer.files); };
      q('#i2p-inp').onchange = e => addImgs(e.target.files);
      q('#i2p-sz').onchange = e => { paperSize = e.target.value; };
      q('#i2p-mar').onchange = e => { marginMode = e.target.value; };
      qa('.i2p-up').forEach(b => b.onclick = () => { const i = +b.dataset.i; [items[i - 1], items[i]] = [items[i], items[i - 1]]; draw(); });
      qa('.i2p-dn').forEach(b => b.onclick = () => { const i = +b.dataset.i; [items[i], items[i + 1]] = [items[i + 1], items[i]]; draw(); });
      qa('.i2p-del').forEach(b => b.onclick = async () => {
        const i = +b.dataset.i;
        if (typeof uiConfirm === 'function' && !(await uiConfirm('Bạn có chắc muốn xóa ảnh “' + (items[i]?.name || 'này') + '”?', 'Xác nhận xóa ảnh'))) return;
        URL.revokeObjectURL(items[i].url); items.splice(i, 1); draw();
      });

      const buildPdfFileFromImages = async () => {
        const lib = await ensurePdfLib();
        const doc = await lib.PDFDocument.create();
        const padPt = marginMode === 'none' ? 0 : marginMode === 'small' ? 23 : 42;
        for (const it of items) {
          let emb;
          if (/png$/i.test(it.name) || it.file.type === 'image/png') {
            emb = await doc.embedPng(await it.file.arrayBuffer());
          } else if (/jpe?g$/i.test(it.name) || it.file.type === 'image/jpeg') {
            emb = await doc.embedJpg(await it.file.arrayBuffer());
          } else {
            const im = await loadImgEl(it.url);
            const cv = document.createElement('canvas');
            cv.width = im.naturalWidth; cv.height = im.naturalHeight;
            const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.drawImage(im, 0, 0);
            const jpg = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.92));
            emb = await doc.embedJpg(await jpg.arrayBuffer());
          }
          const pw = paperSize === 'a4p' ? 595.28 : paperSize === 'a4l' ? 841.89 : emb.width;
          const ph = paperSize === 'a4p' ? 841.89 : paperSize === 'a4l' ? 595.28 : emb.height;
          const pg = doc.addPage([pw, ph]);
          const maxW = Math.max(10, pw - padPt * 2), maxH = Math.max(10, ph - padPt * 2);
          const sc = Math.min(maxW / emb.width, maxH / emb.height);
          const dw = emb.width * sc, dh = emb.height * sc;
          pg.drawImage(emb, { x: (pw - dw) / 2, y: (ph - dh) / 2, width: dw, height: dh });
        }
        return await doc.save({ useObjectStreams: true });
      };

      q('#i2p-dl').onclick = async () => {
        try {
          q('#i2p-dl').disabled = true; q('#i2p-dl').textContent = 'Đang tạo PDF...';
          const bytes = await buildPdfFileFromImages();
          downloadBlob(new Blob([bytes], { type: 'application/pdf' }), `${iso().replace(/-/g, '.')}. anh-sang-pdf.pdf`);
          msg(`Đã chuyển ${items.length} ảnh thành PDF.`);
          close();
        } catch (e) { msg('Lỗi chuyển ảnh sang PDF: ' + (e.message || e)); draw(); }
      };

      q('#i2p-to-ws').onclick = async () => {
        try {
          q('#i2p-to-ws').disabled = true; q('#i2p-to-ws').textContent = 'Đang nạp...';
          const bytes = await buildPdfFileFromImages();
          const f = new File([bytes], `Anh-sang-PDF-${items.length}-trang.pdf`, { type: 'application/pdf' });
          close();
          await addFilesToWorkspace([f]);
        } catch (e) { msg('Lỗi tạo PDF: ' + (e.message || e)); draw(); }
      };
    };

    ov.classList.add('on'); ov.setAttribute('aria-hidden', 'false');
    draw();
  }

  /* ----- Nén PDF thông minh (Cấu trúc + Gộp luồng trùng + Tối ưu ảnh nhúng & scan) ----- */
  async function deflateRawBytes(u8) {
    if (typeof CompressionStream === 'undefined' || !u8 || !u8.length) return null;
    try {
      const cs = new CompressionStream('deflate');
      const w = cs.writable.getWriter();
      const [, ab] = await Promise.all([
        w.write(u8).then(() => w.close()),
        new Response(cs.readable).arrayBuffer()
      ]);
      const out = new Uint8Array(ab);
      return out.length < u8.length ? out : null;
    } catch (_) {
      return null;
    }
  }

  async function inflateRawBytes(u8) {
    if (typeof DecompressionStream === 'undefined' || !u8 || !u8.length) return null;
    try {
      const ds = new DecompressionStream('deflate');
      const w = ds.writable.getWriter();
      const [, ab] = await Promise.all([
        w.write(u8).then(() => w.close()),
        new Response(ds.readable).arrayBuffer()
      ]);
      return new Uint8Array(ab);
    } catch (_) {
      return null;
    }
  }

  async function recompressEmbeddedJpeg(bytes, maxDim, quality, grayscale) {
    const blob = new Blob([bytes], { type: 'image/jpeg' });
    const url = URL.createObjectURL(blob);
    try {
      const im = await loadImgEl(url);
      if (!im) return null;
      const sw = im.naturalWidth || im.width || 0;
      const sh = im.naturalHeight || im.height || 0;
      if (sw < 16 || sh < 16) return null;
      const sc = Math.min(1, maxDim / Math.max(sw, sh));
      const dw = Math.max(8, Math.round(sw * sc));
      const dh = Math.max(8, Math.round(sh * sc));
      const cv = document.createElement('canvas');
      cv.width = dw; cv.height = dh;
      const ctx = cv.getContext('2d');
      if (grayscale) ctx.filter = 'grayscale(100%)';
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, dw, dh);
      ctx.drawImage(im, 0, 0, dw, dh);
      const outBlob = await new Promise(r => cv.toBlob(r, 'image/jpeg', quality));
      if (!outBlob) return null;
      const outU8 = new Uint8Array(await outBlob.arrayBuffer());
      if (outU8.length < bytes.length * 0.94) {
        return { bytes: outU8, width: dw, height: dh };
      }
      return null;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function recompressFlateImage(raw, sw, sh, channels, maxDim, quality, grayscale) {
    if (sw < 24 || sh < 24 || (channels !== 1 && channels !== 3)) return null;
    const rawPx = await inflateRawBytes(raw);
    if (!rawPx || rawPx.length !== sw * sh * channels) return null;
    const cvSrc = document.createElement('canvas');
    cvSrc.width = sw; cvSrc.height = sh;
    const ctxSrc = cvSrc.getContext('2d');
    const imgData = ctxSrc.createImageData(sw, sh);
    const d = imgData.data;
    if (channels === 3) {
      for (let i = 0, j = 0; i < rawPx.length; i += 3, j += 4) {
        d[j] = rawPx[i];
        d[j + 1] = rawPx[i + 1];
        d[j + 2] = rawPx[i + 2];
        d[j + 3] = 255;
      }
    } else {
      for (let i = 0, j = 0; i < rawPx.length; i++, j += 4) {
        const v = rawPx[i];
        d[j] = v; d[j + 1] = v; d[j + 2] = v; d[j + 3] = 255;
      }
    }
    ctxSrc.putImageData(imgData, 0, 0);

    const sc = Math.min(1, maxDim / Math.max(sw, sh));
    const dw = Math.max(8, Math.round(sw * sc));
    const dh = Math.max(8, Math.round(sh * sc));
    const cvOut = document.createElement('canvas');
    cvOut.width = dw; cvOut.height = dh;
    const ctxOut = cvOut.getContext('2d');
    if (grayscale) ctxOut.filter = 'grayscale(100%)';
    ctxOut.fillStyle = '#ffffff';
    ctxOut.fillRect(0, 0, dw, dh);
    ctxOut.drawImage(cvSrc, 0, 0, dw, dh);
    const outBlob = await new Promise(r => cvOut.toBlob(r, 'image/jpeg', quality));
    if (!outBlob) return null;
    const outU8 = new Uint8Array(await outBlob.arrayBuffer());
    if (outU8.length < raw.length * 0.90) {
      return { bytes: outU8, width: dw, height: dh };
    }
    return null;
  }

  function stripSourceBeforeCopy(srcDoc, pageIndices, lib) {
    const { PDFName } = lib;
    let stripped = 0;
    const cat = srcDoc.catalog;
    if (cat && cat.dict) {
      for (const k of ['Metadata', 'PieceInfo', 'StructTreeRoot', 'MarkInfo', 'OCProperties', 'AF', 'Outlines']) {
        const kn = PDFName.of(k);
        if (cat.dict.has(kn)) { cat.dict.delete(kn); stripped++; }
      }
    }
    const pages = srcDoc.getPages();
    const seenIdx = new Set(pageIndices || []);
    for (const idx of seenIdx) {
      const pg = pages[idx];
      if (!pg || !pg.node || !pg.node.dict) continue;
      for (const k of ['Metadata', 'PieceInfo', 'Thumb', 'StructParents', 'Tabs', 'AA']) {
        const kn = PDFName.of(k);
        if (pg.node.dict.has(kn)) { pg.node.dict.delete(kn); stripped++; }
      }
    }
    return stripped;
  }

  function dedupePdfStreams(pdfDoc, lib) {
    try {
      const { PDFDict, PDFArray, PDFRawStream, PDFStream, PDFRef, PDFName } = lib;
      const isStream = obj => obj && (obj instanceof PDFRawStream || (PDFStream && obj instanceof PDFStream));
      const buckets = new Map();
      const replaceMap = new Map();

      const hashBytes = u8 => {
        let h1 = 2166136261, h2 = 5381;
        for (let i = 0; i < u8.length; i++) {
          h1 = Math.imul(h1 ^ u8[i], 16777619) >>> 0;
          h2 = ((h2 << 5) + h2 + u8[i]) >>> 0;
        }
        return `${u8.length}:${h1}:${h2}`;
      };
      const dictSig = dict => {
        const items = [];
        for (const [k, v] of dict.entries()) {
          const ks = k.toString();
          if (ks === '/Length') continue;
          items.push(`${ks}=${v.toString()}`);
        }
        items.sort();
        return items.join('|');
      };
      const sameBytes = (a, b) => {
        if (a.length !== b.length) return false;
        for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
        return true;
      };

      for (const [ref, obj] of pdfDoc.context.enumerateIndirectObjects()) {
        if (!isStream(obj) || !obj.dict || !obj.contents || obj.contents.length < 64) continue;
        const tp = obj.dict.get(PDFName.of('Type'));
        const tps = tp ? tp.toString() : '';
        if (tps === '/ObjStm' || tps === '/XRef' || tps === '/Sig') continue;
        const key = `${hashBytes(obj.contents)}::${dictSig(obj.dict)}`;
        const list = buckets.get(key);
        if (!list) {
          buckets.set(key, [{ ref, bytes: obj.contents }]);
        } else {
          const match = list.find(item => sameBytes(item.bytes, obj.contents));
          if (match) {
            replaceMap.set(ref.toString(), match.ref);
          } else {
            list.push({ ref, bytes: obj.contents });
          }
        }
      }

      if (!replaceMap.size) return 0;

      const rewriteVal = val => {
        if (!val) return val;
        if (val instanceof PDFRef) {
          return replaceMap.get(val.toString()) || val;
        }
        if (val instanceof PDFDict) {
          for (const [k, v] of val.entries()) {
            const nv = rewriteVal(v);
            if (nv !== v) val.set(k, nv);
          }
          return val;
        }
        if (val instanceof PDFArray) {
          for (let i = 0; i < val.size(); i++) {
            const v = val.get(i);
            const nv = rewriteVal(v);
            if (nv !== v) val.set(i, nv);
          }
          return val;
        }
        if (isStream(val) && val.dict) {
          rewriteVal(val.dict);
          return val;
        }
        return val;
      };

      for (const [ref, obj] of pdfDoc.context.enumerateIndirectObjects()) {
        if (!replaceMap.has(ref.toString())) rewriteVal(obj);
      }
      if (pdfDoc.context.trailerInfo) {
        for (const k of Object.keys(pdfDoc.context.trailerInfo)) {
          const tv = pdfDoc.context.trailerInfo[k];
          const ntv = rewriteVal(tv);
          if (ntv !== tv) pdfDoc.context.trailerInfo[k] = ntv;
        }
      }

      const stillReferenced = new Set();
      const collectRefs = val => {
        if (!val) return;
        if (val instanceof PDFRef) { stillReferenced.add(val.toString()); return; }
        if (val instanceof PDFDict) { for (const [, v] of val.entries()) collectRefs(v); return; }
        if (val instanceof PDFArray) { for (let i = 0; i < val.size(); i++) collectRefs(val.get(i)); return; }
        if (isStream(val) && val.dict) collectRefs(val.dict);
      };
      for (const [ref, obj] of pdfDoc.context.enumerateIndirectObjects()) {
        if (!replaceMap.has(ref.toString())) collectRefs(obj);
      }
      if (pdfDoc.context.trailerInfo) {
        Object.values(pdfDoc.context.trailerInfo).forEach(collectRefs);
      }

      let deletedCount = 0;
      if (typeof pdfDoc.context.delete === 'function') {
        for (const [ref] of pdfDoc.context.enumerateIndirectObjects()) {
          const key = ref.toString();
          if (replaceMap.has(key) && !stillReferenced.has(key)) {
            pdfDoc.context.delete(ref);
            deletedCount++;
          }
        }
      }
      return deletedCount || replaceMap.size;
    } catch (_) {
      return 0;
    }
  }

  async function optimizePdfStructureAndImages(pdfDoc, lib, opts) {
    const { recompressImages, maxDim, jpegQuality, grayscale } = opts || {};
    const stats = { strippedMeta: 0, deflatedStreams: 0, recompressedImages: 0 };
    const { PDFName, PDFRawStream } = lib;

    try {
      pdfDoc.setTitle('');
      pdfDoc.setAuthor('');
      pdfDoc.setSubject('');
      pdfDoc.setKeywords([]);
      pdfDoc.setProducer('');
      pdfDoc.setCreator('');
    } catch (_) {}

    const cat = pdfDoc.catalog;
    if (cat && cat.dict) {
      for (const k of ['Metadata', 'PieceInfo', 'StructTreeRoot', 'MarkInfo', 'OCProperties', 'AF', 'Outlines']) {
        const kn = PDFName.of(k);
        if (cat.dict.has(kn)) { cat.dict.delete(kn); stats.strippedMeta++; }
      }
    }
    for (const pg of pdfDoc.getPages()) {
      if (pg.node && pg.node.dict) {
        for (const k of ['Metadata', 'PieceInfo', 'Thumb', 'StructParents', 'Tabs', 'AA']) {
          const kn = PDFName.of(k);
          if (pg.node.dict.has(kn)) { pg.node.dict.delete(kn); stats.strippedMeta++; }
        }
      }
    }

    const entries = pdfDoc.context.enumerateIndirectObjects();
    for (const [ref, obj] of entries) {
      if (!(obj instanceof PDFRawStream) || !obj.dict) continue;
      const sub = obj.dict.lookup(PDFName.of('Subtype'));
      const flt = obj.dict.lookup(PDFName.of('Filter'));
      const raw = obj.contents;
      if (!raw || raw.length < 128) continue;

      if (recompressImages && sub && sub.toString() === '/Image' && !obj.dict.has(PDFName.of('SMask')) && !obj.dict.has(PDFName.of('Mask')) && !obj.dict.get(PDFName.of('ImageMask'))) {
        const fltStr = flt ? flt.toString() : '';
        if (fltStr === '/DCTDecode' && raw.length >= 2048) {
          const better = await recompressEmbeddedJpeg(raw, maxDim || 1400, jpegQuality || 0.72, !!grayscale);
          if (better) {
            const nd = obj.dict.clone(pdfDoc.context);
            nd.set(PDFName.of('Width'), lib.PDFNumber.of(better.width));
            nd.set(PDFName.of('Height'), lib.PDFNumber.of(better.height));
            nd.set(PDFName.of('Length'), lib.PDFNumber.of(better.bytes.length));
            if (grayscale) nd.set(PDFName.of('ColorSpace'), PDFName.of('DeviceGray'));
            pdfDoc.context.assign(ref, PDFRawStream.of(nd, better.bytes));
            stats.recompressedImages++;
          }
          continue;
        }
        if (fltStr === '/FlateDecode' && raw.length >= 4096 && !obj.dict.has(PDFName.of('DecodeParms'))) {
          const wObj = obj.dict.lookup(PDFName.of('Width'));
          const hObj = obj.dict.lookup(PDFName.of('Height'));
          const bpcObj = obj.dict.lookup(PDFName.of('BitsPerComponent'));
          const csObj = obj.dict.lookup(PDFName.of('ColorSpace'));
          const sw = wObj && typeof wObj.asNumber === 'function' ? wObj.asNumber() : 0;
          const sh = hObj && typeof hObj.asNumber === 'function' ? hObj.asNumber() : 0;
          const bpc = bpcObj && typeof bpcObj.asNumber === 'function' ? bpcObj.asNumber() : 0;
          const csStr = csObj ? csObj.toString() : '';
          const channels = csStr === '/DeviceRGB' ? 3 : (csStr === '/DeviceGray' ? 1 : 0);
          if (sw && sh && bpc === 8 && channels) {
            const better = await recompressFlateImage(raw, sw, sh, channels, maxDim || 1400, jpegQuality || 0.72, !!grayscale);
            if (better) {
              const nd = obj.dict.clone(pdfDoc.context);
              nd.set(PDFName.of('Filter'), PDFName.of('DCTDecode'));
              nd.set(PDFName.of('ColorSpace'), PDFName.of((grayscale || channels === 1) ? 'DeviceGray' : 'DeviceRGB'));
              nd.set(PDFName.of('Width'), lib.PDFNumber.of(better.width));
              nd.set(PDFName.of('Height'), lib.PDFNumber.of(better.height));
              nd.set(PDFName.of('Length'), lib.PDFNumber.of(better.bytes.length));
              nd.delete(PDFName.of('DecodeParms'));
              pdfDoc.context.assign(ref, PDFRawStream.of(nd, better.bytes));
              stats.recompressedImages++;
            }
            continue;
          }
        }
      }

      if (!flt && (!sub || sub.toString() !== '/Image')) {
        const def = await deflateRawBytes(raw);
        if (def) {
          const nd = obj.dict.clone(pdfDoc.context);
          nd.set(PDFName.of('Filter'), PDFName.of('FlateDecode'));
          nd.set(PDFName.of('Length'), lib.PDFNumber.of(def.length));
          pdfDoc.context.assign(ref, PDFRawStream.of(nd, def));
          stats.deflatedStreams++;
        }
      } else if (flt && flt.toString() === '/FlateDecode' && (!sub || sub.toString() !== '/Image') && !obj.dict.has(PDFName.of('DecodeParms'))) {
        const plain = await inflateRawBytes(raw);
        if (plain && plain.length) {
          const redef = await deflateRawBytes(plain);
          if (redef && redef.length < raw.length - 8) {
            const nd = obj.dict.clone(pdfDoc.context);
            nd.set(PDFName.of('Length'), lib.PDFNumber.of(redef.length));
            pdfDoc.context.assign(ref, PDFRawStream.of(nd, redef));
            stats.deflatedStreams++;
          }
        }
      }
    }
    return stats;
  }

  function estimateCompressedBytesByLevel(origBytes, vectorPages, scanPages, lvl, isGray) {
    const total = Math.max(1, vectorPages + scanPages);
    const scanFrac = scanPages / total;
    const vecFrac = vectorPages / total;
    let ratio = 0.9;
    if (lvl === 'light') {
      ratio = 0.88 + 0.06 * vecFrac;
    } else if (lvl === 'medium') {
      ratio = vecFrac * 0.78 + scanFrac * 0.50;
      if (isGray) ratio *= 0.88;
    } else if (lvl === 'strong') {
      ratio = vecFrac * 0.44 + scanFrac * 0.34;
      if (isGray) ratio *= 0.86;
    } else {
      ratio = vecFrac * 0.28 + scanFrac * 0.21;
    }
    const est = Math.max(Math.min(origBytes, 4096), Math.round(origBytes * ratio));
    const pct = origBytes > 0 ? Math.max(1, Math.round(((origBytes - est) / origBytes) * 100)) : 0;
    return { est, pct };
  }

  function openSmartCompressModal() {
    const ov = q('#vts-modal'); if (!ov) return;
    let level = 'medium';
    let grayscale = false;
    let busy = false;
    let result = pdfToolState.compressResult;
    const measuredByLevel = {};

    const draw = () => {
      const origTotal = pdfToolState.sources.reduce((a, b) => a + (b.size || 0), 0);
      const vectorPages = pdfToolState.pages.filter(p => p.hasText).length;
      const scanPages = pdfToolState.pages.length - vectorPages;
      const avgPerPage = pdfToolState.pages.length ? (origTotal / 1024 / pdfToolState.pages.length).toFixed(1) : '0';
      const levels = [
        { k: 'light', name: 'Nhẹ', desc: 'Giữ nguyên chữ & ảnh gốc' },
        { k: 'medium', name: 'Trung bình', desc: 'Tối ưu luồng & ảnh (145 DPI)' },
        { k: 'strong', name: 'Mạnh', desc: 'Nén sâu cấu trúc & ảnh (100 DPI)' },
        { k: 'ultra', name: 'Siêu nén', desc: 'Ép giảm tối đa (thang xám 58–80 DPI)' }
      ];

      ov.innerHTML = `<div class="vts-dlg wide" style="max-width:680px" role="dialog" aria-modal="true">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div>
            <div style="font-size:11px;font-weight:800;letter-spacing:.05em;color:var(--mu)">— BỘ XỬ LÝ PDF · CHỐNG TĂNG DUNG LƯỢNG</div>
            <h3 style="margin:2px 0">Nén PDF thông minh</h3>
          </div>
          <button type="button" class="btn vts-modal-x" id="cmp-x" title="Đóng">×</button>
        </div>
        <p class="mu" style="margin:6px 0 12px;font-size:13px">Loại bỏ cấu trúc thừa &amp; metadata, gộp luồng/font trùng lặp, tối ưu ảnh nhúng trong văn bản. Chọn mức <b>Mạnh</b> hoặc <b>Siêu nén</b> nếu muốn ép giảm dung lượng xuống thấp hơn nữa (kể cả tệp văn bản nhẹ).</p>
        <label>Mức độ nén</label>
        <select id="cmp-lvl"${busy ? ' disabled' : ''}>
          <option value="light"${level === 'light' ? ' selected' : ''}>Nhẹ – Giữ nguyên chữ &amp; ảnh gốc, xóa cấu trúc/metadata thừa &amp; gộp trùng lặp</option>
          <option value="medium"${level === 'medium' ? ' selected' : ''}>Trung bình – Giữ nguyên chữ vector; tối ưu cấu trúc + nén ảnh nhúng &amp; trang scan (145 DPI)</option>
          <option value="strong"${level === 'strong' ? ' selected' : ''}>Mạnh – Nén sâu cấu trúc, ảnh nhúng &amp; bản scan (100 DPI; tự động hạ thang xám nếu chưa giảm)</option>
          <option value="ultra"${level === 'ultra' ? ' selected' : ''}>Siêu nén – Ép giảm dung lượng tối đa (thang xám 58–80 DPI, giảm sâu cả tệp nhẹ)</option>
        </select>
        ${(level === 'strong' || level === 'medium') ? `<label style="display:flex;align-items:center;gap:8px;margin-top:8px;cursor:pointer;color:var(--tx)"><input type="checkbox" id="cmp-gray" style="width:auto;margin:0"${grayscale ? ' checked' : ''}${busy ? ' disabled' : ''}> Chuyển ảnh/trang sang thang xám để giảm thêm dung lượng</label>` : ''}
        <div id="cmp-prog" class="mu" style="margin-top:10px;font-size:12.5px">Tổng dung lượng gốc: <b>${fmtBytes(origTotal)}</b> (${pdfToolState.pages.length} trang · ~${avgPerPage} KB/trang · ${vectorPages} trang chữ vector, ${scanPages} trang ảnh scan)</div>
        <div class="cmp-est-grid">
          ${levels.map(lv => {
            const meas = measuredByLevel[lv.k];
            const estInfo = estimateCompressedBytesByLevel(origTotal, vectorPages, scanPages, lv.k, grayscale || lv.k === 'ultra');
            const szLabel = meas ? `${fmtBytes(meas.newSize)} (Thực tế · -${meas.pct}%)` : `~${fmtBytes(estInfo.est)} (Ước tính · -${estInfo.pct}%)`;
            return `<button type="button" class="cmp-est-card${level === lv.k ? ' on' : ''}" data-cmplv="${lv.k}"${busy ? ' disabled' : ''}>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
                <b>${lv.name}</b>
                <span style="font-size:11.5px;font-weight:700;color:${meas ? 'var(--ok)' : 'var(--pr)'}">${esc(szLabel)}</span>
              </div>
              <div class="mu" style="font-size:11.5px;margin-top:2px">${lv.desc}</div>
            </button>`;
          }).join('')}
        </div>
        ${result ? `<div class="it ok" style="margin-top:10px">
          <b>Kết quả tối ưu:</b> ${fmtBytes(result.origSize)} → <b>${fmtBytes(result.newSize)}</b>
          (${result.pct > 0 ? 'Giảm ' + result.pct + '%' : esc(result.note || 'Tệp gốc đã tối ưu sẵn')}).
          ${result.detail ? `<div class="mu" style="font-size:12px;margin-top:4px">${esc(result.detail)}</div>` : ''}
          <div class="bar" style="margin-top:8px"><button type="button" class="btn p" id="cmp-dl">⬇ Tải xuống PDF đã tối ưu</button></div>
        </div>` : ''}
        <div class="bar" style="margin-top:14px;justify-content:flex-end">
          <button type="button" class="btn" id="cmp-no">Đóng</button>
          <button type="button" class="btn p" id="cmp-run"${busy ? ' disabled' : ''}>${busy ? 'Đang tối ưu...' : 'Thực hiện nén PDF'}</button>
        </div>
      </div>`;

      const close = () => { ov.classList.remove('on'); ov.setAttribute('aria-hidden', 'true'); ov.innerHTML = ''; renderPdfTab(); };
      q('#cmp-x').onclick = close; q('#cmp-no').onclick = close;
      ov.onclick = e => { if (e.target === ov && !busy) close(); };
      q('#cmp-lvl').onchange = e => { level = e.target.value; draw(); };
      qa('[data-cmplv]').forEach(b => b.onclick = () => { if (!busy) { level = b.dataset.cmplv; draw(); } });
      if (q('#cmp-gray')) q('#cmp-gray').onchange = e => { grayscale = e.target.checked; draw(); };
      if (q('#cmp-dl') && result) q('#cmp-dl').onclick = () => downloadBlob(new Blob([result.bytes], { type: 'application/pdf' }), result.fileName);

      q('#cmp-run').onclick = async () => {
        if (busy) return;
        busy = true; draw();
        try {
          const lib = await ensurePdfLib();
          const baselineBytes = await buildWorkspacePdfBytes(pdfToolState.pages, false);
          const isSingleOriginal = pdfToolState.sources.length === 1 &&
            pdfToolState.pages.length === pdfToolState.sources[0].pageCount &&
            pdfToolState.pages.every((p, i) => p.sourcePageIndex === i && p.rotate === 0);
          const origSize = isSingleOriginal ? pdfToolState.sources[0].size : baselineBytes.length;
          const origBytes = isSingleOriginal ? pdfToolState.sources[0].bytes : baselineBytes;

          let bestBytes = baselineBytes.length < origBytes.length ? baselineBytes : origBytes;
          let detailNotes = [];

          // Bước 1: Dựng lại bản sạch (chia sẻ font theo từng tệp nguồn, cắt bỏ StructTreeRoot/Metadata/Outlines, gộp luồng trùng & nén ảnh nhúng)
          if (q('#cmp-prog')) q('#cmp-prog').textContent = 'Đang làm sạch cấu trúc PDF, gộp luồng trùng & nén ảnh nhúng...';
          const cleanDoc = await lib.PDFDocument.create();
          const srcLoaded = new Map();
          const groupedIndices = new Map();
          for (const pMeta of pdfToolState.pages) {
            if (!groupedIndices.has(pMeta.sourceId)) groupedIndices.set(pMeta.sourceId, []);
            groupedIndices.get(pMeta.sourceId).push(pMeta.sourcePageIndex);
          }
          let strippedSrc = 0;
          for (const s of pdfToolState.sources) {
            const idxList = groupedIndices.get(s.id);
            if (!idxList || !idxList.length) continue;
            const sd = await lib.PDFDocument.load(s.bytes, { ignoreEncryption: true });
            strippedSrc += stripSourceBeforeCopy(sd, idxList, lib);
            srcLoaded.set(s.id, sd);
          }
          const copiedQueues = new Map();
          for (const [srcId, idxList] of groupedIndices.entries()) {
            const sd = srcLoaded.get(srcId);
            if (sd && idxList.length) copiedQueues.set(srcId, await cleanDoc.copyPages(sd, idxList));
          }
          for (let i = 0; i < pdfToolState.pages.length; i++) {
            const pMeta = pdfToolState.pages[i];
            const sd = srcLoaded.get(pMeta.sourceId);
            const srcPage = sd ? sd.getPages()[pMeta.sourcePageIndex] : null;
            const qPages = copiedQueues.get(pMeta.sourceId);
            const cp = qPages && qPages.length ? qPages.shift() : null;
            if (!cp) continue;
            sanitizeCopiedPdfPage(srcPage, cp, lib);
            if (pMeta.rotate) cp.setRotation(lib.degrees(((cp.getRotation().angle || 0) + pMeta.rotate) % 360));
            cleanDoc.addPage(cp);
          }
          const deduped1 = dedupePdfStreams(cleanDoc, lib);
          const isHighComp = level === 'strong' || level === 'ultra';
          const st1 = await optimizePdfStructureAndImages(cleanDoc, lib, {
            recompressImages: level !== 'light',
            maxDim: level === 'ultra' ? 860 : (level === 'strong' ? 1000 : 1400),
            jpegQuality: level === 'ultra' ? 0.38 : (level === 'strong' ? 0.50 : 0.72),
            grayscale: level === 'ultra' || ((level === 'strong' || level === 'medium') && grayscale)
          });
          const structBytes = await cleanDoc.save({ useObjectStreams: true, addDefaultPage: false, updateFieldAppearances: false });
          if (structBytes.length < bestBytes.length) {
            bestBytes = structBytes;
            const notes1 = [];
            if (strippedSrc || st1.strippedMeta) notes1.push('cắt bỏ cấu trúc & metadata thừa');
            if (deduped1) notes1.push(`gộp ${deduped1} luồng trùng lặp`);
            if (st1.recompressedImages) notes1.push(`nén ${st1.recompressedImages} ảnh nhúng`);
            if (st1.deflatedStreams) notes1.push(`tối ưu ${st1.deflatedStreams} luồng dữ liệu`);
            detailNotes = notes1;
          }

          // Bước 2: Thử nén kết xuất trang (hỗ trợ nấc giảm dần cho Mạnh / Siêu nén để ép giảm dung lượng khi tệp vẫn chưa nhỏ hơn bản gốc)
          const hasScan = pdfToolState.pages.some(p => !p.hasText);
          if (level !== 'light' && (hasScan || isHighComp)) {
            const pdfjs = await ensurePdfJs();
            const srcJs = new Map();
            for (const s of pdfToolState.sources) {
              if (!srcLoaded.has(s.id)) {
                const sd = await lib.PDFDocument.load(s.bytes, { ignoreEncryption: true });
                stripSourceBeforeCopy(sd, groupedIndices.get(s.id) || [], lib);
                srcLoaded.set(s.id, sd);
              }
              srcJs.set(s.id, await pdfjs.getDocument({ data: s.bytes.slice() }).promise);
            }

            const buildRasterCandidate = async ({ dpi, quality, gray, keepVector }) => {
              const dpiScale = dpi / 72;
              const outDoc = await lib.PDFDocument.create();
              const vecGrouped = new Map();
              if (keepVector) {
                for (const pMeta of pdfToolState.pages) {
                  if (!pMeta.hasText) continue;
                  if (!vecGrouped.has(pMeta.sourceId)) vecGrouped.set(pMeta.sourceId, []);
                  vecGrouped.get(pMeta.sourceId).push(pMeta.sourcePageIndex);
                }
              }
              const vecQueues = new Map();
              for (const [srcId, idxList] of vecGrouped.entries()) {
                const sd = srcLoaded.get(srcId);
                if (sd && idxList.length) vecQueues.set(srcId, await outDoc.copyPages(sd, idxList));
              }
              for (let i = 0; i < pdfToolState.pages.length; i++) {
                const pMeta = pdfToolState.pages[i];
                if (q('#cmp-prog')) q('#cmp-prog').textContent = `Đang tối ưu trang ${i + 1}/${pdfToolState.pages.length} (${dpi} DPI)...`;
                if (pMeta.hasText && keepVector) {
                  const vq = vecQueues.get(pMeta.sourceId);
                  const cp = vq && vq.length ? vq.shift() : null;
                  if (cp) {
                    if (pMeta.rotate) cp.setRotation(lib.degrees(((cp.getRotation().angle || 0) + pMeta.rotate) % 360));
                    outDoc.addPage(cp);
                  }
                } else {
                  const jsPage = await srcJs.get(pMeta.sourceId).getPage(pMeta.sourcePageIndex + 1);
                  const origVp = jsPage.getViewport({ scale: 1 });
                  const renderVp = jsPage.getViewport({ scale: dpiScale });
                  const cv = document.createElement('canvas');
                  cv.width = Math.max(1, Math.round(renderVp.width));
                  cv.height = Math.max(1, Math.round(renderVp.height));
                  const ctx = cv.getContext('2d');
                  if (gray) ctx.filter = 'grayscale(100%)';
                  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
                  await jsPage.render({ canvasContext: ctx, viewport: renderVp }).promise;
                  const jpgBlob = await new Promise(r => cv.toBlob(r, 'image/jpeg', quality));
                  const img = await outDoc.embedJpg(await jpgBlob.arrayBuffer());
                  const np = outDoc.addPage([origVp.width, origVp.height]);
                  np.drawImage(img, { x: 0, y: 0, width: origVp.width, height: origVp.height });
                  if (pMeta.rotate) np.setRotation(lib.degrees(pMeta.rotate % 360));
                }
              }
              dedupePdfStreams(outDoc, lib);
              await optimizePdfStructureAndImages(outDoc, lib, { recompressImages: false });
              return await outDoc.save({ useObjectStreams: true, addDefaultPage: false, updateFieldAppearances: false });
            };

            const passes = level === 'ultra'
              ? [
                  { dpi: 80, quality: 0.32, gray: true, keepVector: false },
                  { dpi: 68, quality: 0.24, gray: true, keepVector: false },
                  { dpi: 58, quality: 0.18, gray: true, keepVector: false }
                ]
              : level === 'strong'
                ? [
                    { dpi: 100, quality: 0.48, gray: grayscale, keepVector: false },
                    { dpi: 86, quality: 0.34, gray: true, keepVector: false },
                    { dpi: 72, quality: 0.24, gray: true, keepVector: false }
                  ]
                : [{ dpi: 145, quality: 0.70, gray: grayscale, keepVector: true }];

            for (const pass of passes) {
              const candBytes = await buildRasterCandidate(pass);
              if (candBytes.length < bestBytes.length) {
                bestBytes = candBytes;
                detailNotes.push(`tối ưu hiển thị ${pass.dpi} DPI${pass.gray ? ' thang xám' : ''}`);
                if (level === 'strong' && bestBytes.length < origSize) break;
                if (level === 'ultra' && bestBytes.length <= origSize * 0.65) break;
              }
            }
          }

          const savedBytes = Math.max(0, origSize - bestBytes.length);
          const pct = origSize > 0 && savedBytes > 0 ? Math.max(1, Math.round((savedBytes / origSize) * 100)) : 0;
          const stem = (pdfToolState.sources[0]?.name || 'tai-lieu').replace(/\.pdf$/i, '');
          const noGainDetail = (level === 'light' || level === 'medium')
            ? `Bản hiện tại (~${avgPerPage} KB/trang) đã tối ưu cấu trúc ở mức ${level === 'light' ? 'Nhẹ' : 'Trung bình'}. Nếu muốn ép giảm dung lượng xuống thấp hơn nữa, hãy chọn mức “Mạnh” hoặc “Siêu nén”.`
            : `Tệp đã ở mức dung lượng nhỏ nhất có thể (${fmtBytes(origSize)}) mà vẫn đảm bảo đọc được nội dung.`;
          result = pdfToolState.compressResult = {
            bytes: bestBytes,
            origSize,
            newSize: bestBytes.length,
            pct,
            note: pct === 0 ? (isHighComp ? 'Đã đạt mức nén nhỏ nhất khả thi' : 'Giữ nguyên bản gốc — chọn Mạnh/Siêu nén để ép giảm thêm') : '',
            detail: pct > 0
              ? `Đã ${detailNotes.length ? detailNotes.join(', ') : 'tối ưu luồng dữ liệu PDF'} (tiết kiệm ${fmtBytes(savedBytes)}).`
              : noGainDetail,
            fileName: `${stem}-da-nen.pdf`
          };
          measuredByLevel[level] = { newSize: bestBytes.length, pct };
          msg(pct > 0 ? `Đã nén giảm ${pct}% (${fmtBytes(origSize)} → ${fmtBytes(bestBytes.length)}).` : 'Không giảm thêm ở mức này — hãy thử chọn mức Mạnh hoặc Siêu nén.');
        } catch (e) {
          msg('Lỗi nén PDF: ' + (e.message || e));
        } finally {
          busy = false; draw();
        }
      };
    };
    ov.classList.add('on'); ov.setAttribute('aria-hidden', 'false'); draw();
  }

  /* ----- Xoay & Xóa thông minh ----- */
  function openSmartCleanModal() {
    const ov = q('#vts-modal'); if (!ov) return;
    const blanks = pdfToolState.pages.filter(p => p.blank).length;
    const selCount = pdfToolState.pages.filter(p => p.selected).length;
    let onlySelected = selCount > 0;

    const getTargets = () => (onlySelected && selCount > 0)
      ? pdfToolState.pages.filter(p => p.selected)
      : pdfToolState.pages;

    const draw = () => {
      const targets = getTargets();
      ov.innerHTML = `<div class="vts-dlg" role="dialog" aria-modal="true">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
          <h3 style="margin:0">Xoay &amp; Xóa thông minh</h3>
          <button type="button" class="btn vts-modal-x" id="cln-x-top" title="Đóng">×</button>
        </div>
        <p class="mu" style="margin:4px 0 10px">Hệ thống phát hiện <b>${blanks} trang nghi trắng</b> trong ${pdfToolState.pages.length} trang hiện tại.</p>
        ${selCount > 0 ? `<label style="display:flex;align-items:center;gap:8px;margin:0 0 10px;cursor:pointer;color:var(--tx)"><input type="checkbox" id="cln-sel-only" style="width:auto;margin:0"${onlySelected ? ' checked' : ''}> Chỉ xoay ${selCount} trang đang chọn (bỏ tích để áp dụng tất cả)</label>` : ''}
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:8px">
          <button type="button" class="btn" id="cln-rotl">↺ Trái -90°</button>
          <button type="button" class="btn" id="cln-rotr">↻ Phải +90°</button>
          <button type="button" class="btn" id="cln-rot180">⇅ Xoay 180°</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:14px">
          <button type="button" class="btn" id="cln-rot">🔄 Tự xoay đồng bộ hướng chính (${targets.length} trang)</button>
          <button type="button" class="btn warn" id="cln-del-blank"${blanks === 0 ? ' disabled' : ''}>🗑 Xóa ${blanks} trang nghi trắng</button>
        </div>
        <div class="bar"><button type="button" class="btn" id="cln-x">Đóng</button></div>
      </div>`;

      const close = () => { ov.classList.remove('on'); ov.setAttribute('aria-hidden', 'true'); ov.innerHTML = ''; renderPdfTab(); };
      q('#cln-x').onclick = close;
      q('#cln-x-top').onclick = close;
      ov.onclick = e => { if (e.target === ov) close(); };
      if (q('#cln-sel-only')) {
        q('#cln-sel-only').onchange = e => { onlySelected = e.target.checked; draw(); };
      }

      const applyRotateDelta = async (deltaDeg, label) => {
        const tgts = getTargets();
        if (!tgts.length) return;
        pushPdfUndo();
        tgts.forEach(p => { p.rotate = (((p.rotate || 0) + deltaDeg) % 360 + 360) % 360; });
        await Promise.all(tgts.map(refreshPageThumbRotation));
        pdfToolState.cleanDone = true;
        msg(`Đã ${label} cho ${tgts.length} trang.`);
        close();
      };

      q('#cln-rotl').onclick = () => applyRotateDelta(270, 'xoay trái -90°');
      q('#cln-rotr').onclick = () => applyRotateDelta(90, 'xoay phải +90°');
      q('#cln-rot180').onclick = () => applyRotateDelta(180, 'xoay 180°');

      q('#cln-rot').onclick = async () => {
        const tgts = getTargets();
        if (!tgts.length) return;
        pushPdfUndo();
        const isEffLand = p => ((p.rotate || 0) % 180 === 0) ? (p.width > p.height) : (p.height > p.width);
        const land = pdfToolState.pages.filter(isEffLand).length > pdfToolState.pages.length / 2;
        let changed = 0;
        const rotated = [];
        tgts.forEach(p => {
          if (isEffLand(p) !== land) {
            p.rotate = ((p.rotate || 0) + 90) % 360;
            changed++;
            rotated.push(p);
          }
        });
        await Promise.all(rotated.map(refreshPageThumbRotation));
        pdfToolState.cleanDone = true;
        msg(changed ? `Đã tự xoay ${changed} trang để đồng bộ.` : 'Tất cả trang đã cùng chiều.');
        close();
      };

      q('#cln-del-blank').onclick = () => {
        pushPdfUndo();
        pdfToolState.pages = pdfToolState.pages.filter(p => !p.blank);
        pdfToolState.cleanDone = true;
        msg(`Đã loại bỏ ${blanks} trang trắng.`);
        close();
      };
    };

    ov.classList.add('on'); ov.setAttribute('aria-hidden', 'false');
    draw();
  }

  /* ----- Nhận dạng chữ (OCR ngay trên Bàn xử lý) ----- */
  async function openWorkspaceOcrModal() {
    const ov = q('#vts-modal'); if (!ov) return;
    let busy = false;
    let forceAll = false;
    const formatOut = () => pdfToolState.pages.map((p, i) => `--- Trang ${i + 1} ---\n${p.ocrText || ''}`).join('\n\n').trim();
    let outText = formatOut();
    const draw = () => {
      const scanCnt = pdfToolState.pages.filter(p => !p.hasText).length;
      const totalCnt = pdfToolState.pages.length;
      const runLbl = busy
        ? 'Đang OCR...'
        : (forceAll || scanCnt === 0)
          ? `Quét lại chữ bằng OCR (${totalCnt} trang)`
          : `Chạy OCR các trang scan (${scanCnt}/${totalCnt})`;
      ov.innerHTML = `<div class="vts-dlg wide" style="max-width:740px" role="dialog" aria-modal="true">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <h3>Nhận dạng chữ tiếng Việt cục bộ (OCR)</h3>
          <button type="button" class="btn vts-modal-x" id="wocr-x" title="Đóng">×</button>
        </div>
        <p class="mu" style="margin:6px 0 8px">Quét lớp chữ có sẵn (giữ nguyên dòng/đoạn) hoặc chạy OCR ảnh cho trang scan / trang bị lỗi font. Dữ liệu chỉ xử lý trên trình duyệt.</p>
        <label style="display:flex;align-items:center;gap:8px;margin:0 0 8px;cursor:pointer;font-weight:500;color:var(--tx)">
          <input type="checkbox" id="wocr-force" style="width:auto;margin:0"${(forceAll || scanCnt === 0) ? ' checked' : ''}${busy ? ' disabled' : ''}>
          <span>Quét lại bằng hình ảnh OCR cho cả trang đã có lớp chữ (dùng khi PDF bị lỗi font/dính chữ)</span>
        </label>
        <div id="wocr-prog" class="mu" style="font-size:12.5px;margin-bottom:6px"></div>
        <textarea id="wocr-ta" style="min-height:260px;line-height:1.45">${esc(outText)}</textarea>
        <div class="bar" style="margin-top:10px;justify-content:flex-end">
          <button type="button" class="btn" id="wocr-copy">Sao chép chữ</button>
          <button type="button" class="btn p" id="wocr-run"${busy ? ' disabled' : ''}>${runLbl}</button>
        </div>
      </div>`;
      const close = () => { ov.classList.remove('on'); ov.setAttribute('aria-hidden', 'true'); ov.innerHTML = ''; renderPdfTab(); };
      q('#wocr-x').onclick = close; ov.onclick = e => { if (e.target === ov && !busy) close(); };
      const ta = q('#wocr-ta');
      if (ta) ta.oninput = () => { outText = ta.value; };
      const forceEl = q('#wocr-force');
      if (forceEl) forceEl.onchange = () => { forceAll = forceEl.checked; };
      q('#wocr-copy').onclick = async () => {
        const val = q('#wocr-ta')?.value || '';
        if (!val.trim()) { msg('Chưa có nội dung chữ để sao chép.'); return; }
        let copied = false;
        try {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            await navigator.clipboard.writeText(val);
            copied = true;
          }
        } catch (_) {}
        if (!copied && q('#wocr-ta')) {
          try {
            const box = q('#wocr-ta');
            box.focus();
            box.select();
            copied = !!document.execCommand('copy');
          } catch (_) {}
        }
        msg(copied ? 'Đã sao chép văn bản.' : 'Đã bôi đen toàn bộ văn bản — nhấn Ctrl+C để sao chép.');
      };
      q('#wocr-run').onclick = async () => {
        if (busy) return;
        const doForce = !!(q('#wocr-force')?.checked || forceAll || scanCnt === 0);
        forceAll = doForce;
        busy = true; draw();
        try {
          const pdfjs = await ensurePdfJs();
          const targets = pdfToolState.pages.filter(p => doForce || !p.hasText);
          if (targets.length) {
            const Tess = await ensureTesseract();
            const worker = await Tess.createWorker('vie');
            const jsMap = new Map();
            for (const s of pdfToolState.sources) jsMap.set(s.id, await pdfjs.getDocument({ data: s.bytes.slice() }).promise);
            for (let i = 0; i < pdfToolState.pages.length; i++) {
              const p = pdfToolState.pages[i];
              if (!doForce && p.hasText) continue;
              if (q('#wocr-prog')) q('#wocr-prog').textContent = `Đang OCR trang ${i + 1}/${pdfToolState.pages.length}...`;
              const pg = await jsMap.get(p.sourceId).getPage(p.sourcePageIndex + 1);
              const vp = pg.getViewport({ scale: 1.9 });
              const cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height;
              const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
              await pg.render({ canvasContext: ctx, viewport: vp }).promise;
              const ret = await worker.recognize(cv);
              p.ocrText = cleanPdfTextArtifacts((ret.data?.text || '').trim());
              p._tesseractDone = true;
            }
            await worker.terminate();
          }
          pdfToolState.ocrDone = true;
          outText = formatOut();
          msg(`Đã nhận dạng xong nội dung (${targets.length} trang).`);
        } catch (e) { msg('Lỗi OCR: ' + (e.message || e)); }
        finally { busy = false; draw(); }
      };
    };
    ov.classList.add('on'); ov.setAttribute('aria-hidden', 'false'); draw();
  }

  /* ----- Hình 3-4: Đặt mật khẩu AES-256 & Phân quyền PDF ----- */
  function openPasswordModal() {
    const ov = q('#vts-modal'); if (!ov) return;
    let pw1 = pdfToolState.secConfig?.password || '';
    let pw2 = pw1;
    let printMode = pdfToolState.secConfig?.printMode || 'full'; // full | low | none
    let editMode = pdfToolState.secConfig?.editMode || 'none';   // none | annot | forms | assembly | full
    let allowCopy = !!pdfToolState.secConfig?.allowCopy;

    const strengthInfo = s => {
      if (!s) return { label: 'Chưa nhập', pct: 0, color: '#94a3b8' };
      let pts = s.length >= 10 ? 2 : s.length >= 6 ? 1 : 0;
      if (/[A-Z]/.test(s) && /[a-z]/.test(s)) pts++;
      if (/\d/.test(s)) pts++;
      if (/[^A-Za-z0-9]/.test(s)) pts++;
      if (s.length < 6) return { label: 'Quá ngắn', pct: 20, color: '#dc2626' };
      if (pts <= 2) return { label: 'Trung bình', pct: 55, color: '#d97706' };
      return { label: 'Mạnh (Khuyên dùng)', pct: 100, color: '#15803d' };
    };

    const draw = () => {
      const stInfo = strengthInfo(pw1);
      ov.innerHTML = `<div class="vts-dlg wide" style="max-width:700px" role="dialog" aria-modal="true">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
          <div>
            <div style="font-size:11px;font-weight:800;letter-spacing:.05em;color:var(--mu)">— BỘ XỬ LÝ PDF · V2.0</div>
            <h3 style="margin:4px 0 2px;font-size:20px">Đặt mật khẩu</h3>
            <p class="mu" style="margin:0;font-size:13px">Đặt mật khẩu để bảo vệ tài liệu.</p>
          </div>
          <button type="button" class="btn vts-modal-x" id="pw-x" title="Đóng">×</button>
        </div>

        <div class="row" style="margin-top:12px">
          <div><label>Mật khẩu mở tệp</label><input type="password" id="pw-1" value="${at(pw1)}" placeholder="Tối thiểu 10 ký tự" autocomplete="new-password"></div>
          <div><label>Nhập lại mật khẩu</label><input type="password" id="pw-2" value="${at(pw2)}" autocomplete="new-password"></div>
        </div>
        <div style="margin:8px 0 12px">
          <div style="display:flex;justify-content:space-between;font-size:12px"><span class="mu">Mức bảo vệ</span><b id="pw-str-lbl" style="color:${stInfo.color}">${stInfo.label}</b></div>
          <div class="prog-bar" style="height:5px"><div id="pw-str-bar" class="prog-fill" style="width:${stInfo.pct}%;background:${stInfo.color}"></div></div>
        </div>

        <div class="row">
          <div>
            <label>In</label>
            <select id="pw-print">
              <option value="full"${printMode === 'full' ? ' selected' : ''}>Cho phép đầy đủ</option>
              <option value="low"${printMode === 'low' ? ' selected' : ''}>Chất lượng thấp</option>
              <option value="none"${printMode === 'none' ? ' selected' : ''}>Không cho phép</option>
            </select>
          </div>
          <div>
            <label>Chỉnh sửa</label>
            <select id="pw-edit">
              <option value="none"${editMode === 'none' ? ' selected' : ''}>Không cho phép</option>
              <option value="annot"${editMode === 'annot' ? ' selected' : ''}>Chú thích</option>
              <option value="forms"${editMode === 'forms' ? ' selected' : ''}>Điền biểu mẫu</option>
              <option value="assembly"${editMode === 'assembly' ? ' selected' : ''}>Sắp xếp trang</option>
              <option value="full"${editMode === 'full' ? ' selected' : ''}>Đầy đủ</option>
            </select>
          </div>
        </div>

        <label style="display:flex;align-items:center;gap:8px;margin-top:12px;cursor:pointer;color:var(--tx)">
          <input type="checkbox" id="pw-copy" style="width:auto;margin:0"${allowCopy ? ' checked' : ''}> Cho phép sao chép/trích xuất nội dung
        </label>

        <div style="border-left:3px solid var(--bd);padding:8px 12px;margin-top:14px;font-size:12.5px">
          <b>Kiểm tra bảo mật</b><br>
          <span class="mu">Mật khẩu không ghi vào lịch sử hoặc localStorage. Bản mã hóa phải thất bại khi mở không mật khẩu và mở thành công bằng mật khẩu đúng.</span>
        </div>

        <div class="bar" style="margin-top:16px;justify-content:flex-end">
          ${pdfToolState.secConfig ? '<button type="button" class="btn warn" id="pw-clr">Gỡ mật khẩu</button>' : ''}
          <button type="button" class="btn" id="pw-no">Hủy</button>
          <button type="button" class="btn p" id="pw-go">Mã hóa AES-256</button>
        </div>
      </div>`;

      const close = () => { ov.classList.remove('on'); ov.setAttribute('aria-hidden', 'true'); ov.innerHTML = ''; renderPdfTab(); };
      q('#pw-x').onclick = close; q('#pw-no').onclick = close;
      ov.onclick = e => { if (e.target === ov) close(); };
      q('#pw-1').oninput = e => {
        pw1 = e.target.value;
        const s = strengthInfo(pw1);
        q('#pw-str-lbl').textContent = s.label; q('#pw-str-lbl').style.color = s.color;
        q('#pw-str-bar').style.width = s.pct + '%'; q('#pw-str-bar').style.background = s.color;
      };
      q('#pw-2').oninput = e => { pw2 = e.target.value; };
      q('#pw-print').onchange = e => { printMode = e.target.value; };
      q('#pw-edit').onchange = e => { editMode = e.target.value; };
      q('#pw-copy').onchange = e => { allowCopy = e.target.checked; };
      if (q('#pw-clr')) q('#pw-clr').onclick = () => { pdfToolState.secConfig = null; msg('Đã gỡ cấu hình mật khẩu.'); close(); };

      q('#pw-go').onclick = async () => {
        pw1 = q('#pw-1') ? q('#pw-1').value : pw1;
        pw2 = q('#pw-2') ? q('#pw-2').value : pw2;
        if (pw1.length < 6) { msg('Mật khẩu tối thiểu 6 ký tự (khuyến nghị từ 10 ký tự).'); return; }
        if (pw1 !== pw2) { msg('Hai ô mật khẩu chưa khớp.'); return; }
        const btn = q('#pw-go');
        btn.disabled = true; btn.textContent = 'Đang mã hóa & kiểm tra...';
        try {
          pdfToolState.secConfig = { password: pw1, printMode, editMode, allowCopy };
          const bytes = await buildWorkspacePdfBytes(pdfToolState.pages, true);
          const algoUsed = (window.crypto && window.crypto.subtle) ? 'AES-256' : 'RC4';
          // Tự kiểm tra bằng pdf.js: thất bại khi không mật khẩu, thành công với mật khẩu đúng
          const pdfjs = await ensurePdfJs();
          let blockedWithoutPw = false;
          const t1 = pdfjs.getDocument({ data: bytes.slice() });
          try { await t1.promise; } catch (_) { blockedWithoutPw = true; } finally { try { t1.destroy(); } catch (_) {} }
          if (!blockedWithoutPw) throw new Error('Không xác minh được khóa bảo vệ.');
          const t2 = pdfjs.getDocument({ data: bytes.slice(), password: pw1 });
          try { await t2.promise; } finally { try { t2.destroy(); } catch (_) {} }

          const stem = (pdfToolState.sources[0]?.name || 'tai-lieu').replace(/\.pdf$/i, '');
          downloadBlob(new Blob([bytes], { type: 'application/pdf' }), `${stem}-bao-mat.pdf`);
          msg(`Đã mã hóa ${algoUsed}, xác minh mở khóa hợp lệ & tải tệp bảo mật.`);
          close();
        } catch (e) {
          msg('Lỗi mã hóa PDF: ' + (e.message || e));
          btn.disabled = false; btn.textContent = 'Mã hóa AES-256';
        }
      };
    };
    ov.classList.add('on'); ov.setAttribute('aria-hidden', 'false'); draw();
  }

  /* ----- Hình 5-9: Watermark & nhận diện tài liệu (Live Document Preview) ----- */
  function openWatermarkModal() {
    const ov = q('#vts-modal'); if (!ov) return;
    const cfg = { ...pdfToolState.wmConfig };
    let pvPage = 1;
    let advOpen = true;
    const total = pdfToolState.pages.length;

    const renderLiveDoc = async () => {
      const cv = q('#wm-live-cv');
      if (!cv || !total) return;
      const pMeta = pdfToolState.pages[Math.max(0, Math.min(total - 1, pvPage - 1))];
      const rot = (((pMeta.rotate || 0) % 360) + 360) % 360;
      const effW = (rot % 180 === 0) ? (pMeta.width || 595) : (pMeta.height || 842);
      const effH = (rot % 180 === 0) ? (pMeta.height || 842) : (pMeta.width || 595);
      const hiUrl = await getHiResPageUrl(pMeta);
      const [pgImg, hdrLogoImg, centerLogoImg] = await Promise.all([
        loadImgEl(hiUrl || pMeta.thumbDataUrl),
        cfg.showLogo ? loadImgEl(getHeaderLogoUrl(cfg)) : Promise.resolve(null),
        cfg.showCenterLogo ? loadImgEl(getCenterLogoUrl(cfg)) : Promise.resolve(null)
      ]);
      cv.width = 760;
      cv.height = Math.round(760 * (effH / effW));
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, cv.width, cv.height);
      const insetPt = getWmContentInsetPt(effW, effH, pvPage, total, cfg);
      const boxPt = calcWmFitBox(effW, effH, insetPt);
      const pxScale = cv.width / effW;
      const dxPx = boxPt.dx * pxScale;
      const dyPx = boxPt.topPt * pxScale;
      const dwBoxPx = boxPt.dw * pxScale;
      const dhBoxPx = boxPt.dh * pxScale;
      if (pgImg) {
        ctx.save();
        ctx.translate(dxPx + dwBoxPx / 2, dyPx + dhBoxPx / 2);
        ctx.rotate((rot * Math.PI) / 180);
        const dw = (rot % 180 === 0) ? dwBoxPx : dhBoxPx;
        const dh = (rot % 180 === 0) ? dhBoxPx : dwBoxPx;
        ctx.drawImage(pgImg, -dw / 2, -dh / 2, dw, dh);
        ctx.restore();
      }
      renderWmOverlayOnCanvas(ctx, cv.width, cv.height, pvPage, total, cfg, hdrLogoImg, centerLogoImg);
    };

    const draw = () => {
      ov.innerHTML = `<div class="vts-dlg wide" style="max-width:1100px" role="dialog" aria-modal="true">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
          <div>
            <div style="font-size:11px;font-weight:800;letter-spacing:.05em;color:var(--mu)">— BỘ XỬ LÝ PDF · V2.0</div>
            <h3 style="margin:4px 0 2px;font-size:21px">Watermark &amp; nhận diện tài liệu</h3>
            <p class="mu" style="margin:0;font-size:13px">Gắn logo chìm hoặc chuẩn hóa nhận diện bản phát hành. Trang x/y được cấu hình sẵn; các trường nhận diện có thể chỉnh sửa trực tiếp.</p>
          </div>
          <button type="button" class="btn vts-modal-x" id="wm-x" title="Đóng">×</button>
        </div>

        <div class="pdf-wm-split" style="margin-top:12px">
          <div style="max-height:66vh;overflow-y:auto;padding-right:4px">
            <b>1. Chọn mục đích</b>
            <div class="pdf-wm-purp">
              <button type="button" class="pdf-wm-card${cfg.purpose === 'dnic' || cfg.purpose === 'ddif' ? ' on' : ''}" data-purp="dnic">
                <span class="tag" style="background:#dbeafe;color:#1e3a8a;font-weight:800">DN</span><br>
                <b style="display:block;margin-top:6px">Nhận diện DNIC</b>
                <span class="mu" style="font-size:11.5px">Logo + đầu trang + footer + số trang.</span>
              </button>
              <button type="button" class="pdf-wm-card${cfg.purpose === 'title' ? ' on' : ''}" data-purp="title">
                <span class="tag" style="background:#fef3c7;color:#92400e;font-weight:800">T</span><br>
                <b style="display:block;margin-top:6px">Tài liệu có tiêu đề</b>
                <span class="mu" style="font-size:11.5px">Họp · trình lãnh đạo · đại biểu.</span>
              </button>
              <button type="button" class="pdf-wm-card${cfg.purpose === 'status' ? ' on' : ''}" data-purp="status">
                <span class="tag" style="background:#f1f5f9;color:#0f172a;font-weight:800">D</span><br>
                <b style="display:block;margin-top:6px">Dấu trạng thái</b>
                <span class="mu" style="font-size:11.5px">Dự thảo · nội bộ · bản xem trước.</span>
              </button>
            </div>

            <div style="margin-top:14px">
              <b>2. Nội dung cấu hình</b>
              <div style="border:1px solid var(--bd);border-radius:10px;padding:10px;margin-top:6px;background:var(--bg)">
                <label style="margin-top:0">Nội dung đầu trang</label>
                <input id="wm-hdr" value="${at(cfg.headerText)}" placeholder="TRUNG TÂM ĐỔI MỚI SÁNG TẠO ĐÀ NẴNG">
                ${cfg.purpose === 'title' ? `<div class="row" style="margin-top:8px">
                  <div><label style="margin-top:0">Tiêu đề / nhãn tài liệu</label><input id="wm-title" value="${at(cfg.docTitle)}" placeholder="TÀI LIỆU PHỤC VỤ HỌP"></div>
                  <div><label style="margin-top:0">Người / đơn vị nhận (không bắt buộc)</label><input id="wm-rcp" value="${at(cfg.recipient)}" placeholder="VD: Thành viên HĐQL"></div>
                </div>` : ''}
                ${cfg.purpose === 'status' ? `<div style="margin-top:8px">
                  <label style="margin-top:0">Dấu trạng thái</label>
                  <input id="wm-st" value="${at(cfg.statusText)}" placeholder="VD: DỰ THẢO, TÀI LIỆU NỘI BỘ, BẢN XEM TRƯỚC">
                </div>` : ''}
              </div>
            </div>

            <div style="margin-top:14px">
              <b>3. Hiển thị nhanh</b> <span class="mu" style="font-size:11.5px">(Trang x/y được cấu hình sẵn)</span>
              <div class="pdf-wm-chips">
                <label class="pdf-wm-chip"><input type="checkbox" id="wm-c-logo"${cfg.showLogo ? ' checked' : ''}> Logo đầu trang</label>
                <label class="pdf-wm-chip"><input type="checkbox" id="wm-c-hdr"${cfg.showHeader ? ' checked' : ''}> Nội dung đầu trang</label>
                <label class="pdf-wm-chip"><input type="checkbox" id="wm-c-ftr"${cfg.showFooter ? ' checked' : ''}> Footer</label>
                <label class="pdf-wm-chip"><input type="checkbox" id="wm-c-pgn"${cfg.showPageNum ? ' checked' : ''}> Trang x/y</label>
                <label class="pdf-wm-chip"><input type="checkbox" id="wm-c-clogo"${cfg.showCenterLogo ? ' checked' : ''}> Logo chìm (DNIC)</label>
              </div>
            </div>

            <div style="border:1px solid var(--bd);border-radius:10px;padding:10px;margin-top:12px">
              <div style="display:flex;justify-content:space-between;align-items:center;cursor:pointer" id="wm-adv-tog">
                <b>Tùy chỉnh nâng cao</b><span class="mu">${advOpen ? '−' : '+'}</span>
              </div>
              <div id="wm-adv-body" style="display:${advOpen ? 'block' : 'none'};margin-top:8px">
                <div class="row">
                  <div><label style="margin-top:0">Footer</label><input id="wm-ftr" value="${at(cfg.footerText)}" placeholder="DNIC - Tài liệu phát hành"></div>
                  <div>
                    <label style="margin-top:0">Trang áp dụng</label>
                    <select id="wm-scope">
                      <option value="all"${cfg.applyScope === 'all' ? ' selected' : ''}>Tất cả trang</option>
                      <option value="first"${cfg.applyScope === 'first' ? ' selected' : ''}>Chỉ trang đầu</option>
                      <option value="after1"${cfg.applyScope === 'after1' ? ' selected' : ''}>Từ trang 2 trở đi</option>
                    </select>
                  </div>
                </div>
                <div class="row" style="margin-top:8px">
                  <div>
                    <label style="margin-top:0">Kiểu dấu trạng thái</label>
                    <select id="wm-st-style">
                      <option value="corner"${cfg.statusStyle === 'corner' ? ' selected' : ''}>Nhãn góc phải</option>
                      <option value="diagonal"${cfg.statusStyle === 'diagonal' ? ' selected' : ''}>Chéo giữa trang</option>
                    </select>
                  </div>
                  <div>
                    <label style="margin-top:0">Chế độ màu</label>
                    <select id="wm-color">
                      <option value="navy"${cfg.colorMode === 'navy' ? ' selected' : ''}>Navy Đà Nẵng</option>
                      <option value="gray"${cfg.colorMode === 'gray' ? ' selected' : ''}>Xám trung tính</option>
                      <option value="amber"${cfg.colorMode === 'amber' ? ' selected' : ''}>Đỏ cam</option>
                    </select>
                  </div>
                </div>
                <div class="row" style="margin-top:8px">
                  <div><label style="margin-top:0">Hậu tố tên file xuất</label><input id="wm-suf" value="${at(cfg.exportSuffix)}"></div>
                  <div class="row" style="gap:6px">
                    <div><label style="margin-top:0">Lề trên (pt)</label><input id="wm-mtop" type="number" value="${cfg.marginTop}"></div>
                    <div><label style="margin-top:0">Lề dưới (pt)</label><input id="wm-mbot" type="number" value="${cfg.marginBottom}"></div>
                  </div>
                </div>
                <div class="row" style="margin-top:8px">
                  <div><label style="margin-top:0">Kích thước logo (<span id="wm-lsc-v">${cfg.logoScale}</span>%)</label><input id="wm-lsc" type="range" min="4" max="14" value="${cfg.logoScale}"></div>
                  <div><label style="margin-top:0">Độ mờ chìm/trạng thái (<span id="wm-opa-v">${cfg.opacity}</span>%)</label><input id="wm-opa" type="range" min="6" max="50" value="${cfg.opacity}"></div>
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;align-items:center">
                  <button type="button" class="btn${cfg.logoMode !== 'custom' ? ' on' : ''}" id="wm-logo-default">Logo mặc định (Đà Nẵng / DNIC)</button>
                  <label class="btn${cfg.logoMode === 'custom' ? ' on' : ''}" style="margin:0;cursor:pointer">Tải Logo/ảnh khác<input type="file" id="wm-logo-file" accept=".png,.jpg,.jpeg,.webp" style="display:none"></label>
                </div>
                <div class="vts-sec-warn" style="margin:10px 0 0">Các dấu <b>MẬT, TỐI MẬT, TUYỆT MẬT, KHẨN, HỎA TỐC</b> không được tạo như dấu trang trí.</div>
              </div>
            </div>
          </div>

          <div class="pdf-wm-pv-box">
            <div style="display:flex;justify-content:space-between;align-items:center;width:100%">
              <div><b>Live Document</b><br><span class="mu" style="font-size:11.5px">Kết quả thay đổi ngay khi chỉnh nội dung</span></div>
              <div style="display:flex;align-items:center;gap:6px">
                <button type="button" class="btn" id="wm-pv-prev" style="padding:3px 9px"${pvPage <= 1 ? ' disabled' : ''}>‹</button>
                <b style="font-size:12.5px">${pvPage}/${total}</b>
                <button type="button" class="btn" id="wm-pv-next" style="padding:3px 9px"${pvPage >= total ? ' disabled' : ''}>›</button>
              </div>
            </div>
            <canvas id="wm-live-cv" style="max-width:100%;max-height:56vh;width:auto;height:auto;border-radius:8px;box-shadow:0 4px 16px rgba(0,0,0,.15);background:#fff"></canvas>
          </div>
        </div>

        <div class="bar" style="margin-top:14px;justify-content:flex-end">
          <button type="button" class="btn" id="wm-no">Hủy</button>
          <button type="button" class="btn p" id="wm-go">Tạo bản PDF hoàn chỉnh</button>
        </div>
      </div>`;

      const close = () => { ov.classList.remove('on'); ov.setAttribute('aria-hidden', 'true'); ov.innerHTML = ''; renderPdfTab(); };
      q('#wm-x').onclick = close; q('#wm-no').onclick = close;
      ov.onclick = e => { if (e.target === ov) close(); };

      qa('[data-purp]').forEach(b => b.onclick = () => {
        cfg.purpose = b.dataset.purp;
        if (cfg.purpose === 'status') { cfg.showLogo = false; cfg.showHeader = false; cfg.footerText = 'BẢN DỰ THẢO - Không thay thế văn bản chính thức'; }
        else { cfg.showLogo = true; cfg.showHeader = true; }
        draw();
      });
      q('#wm-adv-tog').onclick = () => { advOpen = !advOpen; draw(); };
      q('#wm-pv-prev').onclick = () => { if (pvPage > 1) { pvPage--; draw(); } };
      q('#wm-pv-next').onclick = () => { if (pvPage < total) { pvPage++; draw(); } };

      const bindVal = (sel, key, num, lblSel) => {
        const el = q(sel); if (!el) return;
        el.oninput = () => {
          cfg[key] = num ? (+el.value || 0) : el.value;
          if (lblSel && q(lblSel)) q(lblSel).textContent = String(cfg[key]);
          renderLiveDoc();
        };
      };
      const bindChk = (sel, key) => {
        const el = q(sel); if (!el) return;
        el.onchange = () => { cfg[key] = el.checked; renderLiveDoc(); };
      };
      bindVal('#wm-hdr', 'headerText');
      bindVal('#wm-title', 'docTitle');
      bindVal('#wm-rcp', 'recipient');
      bindVal('#wm-st', 'statusText');
      bindVal('#wm-ftr', 'footerText');
      bindVal('#wm-suf', 'exportSuffix');
      bindVal('#wm-mtop', 'marginTop', true);
      bindVal('#wm-mbot', 'marginBottom', true);
      bindVal('#wm-lsc', 'logoScale', true, '#wm-lsc-v');
      bindVal('#wm-opa', 'opacity', true, '#wm-opa-v');
      bindChk('#wm-c-logo', 'showLogo');
      bindChk('#wm-c-hdr', 'showHeader');
      bindChk('#wm-c-ftr', 'showFooter');
      bindChk('#wm-c-pgn', 'showPageNum');
      bindChk('#wm-c-clogo', 'showCenterLogo');

      q('#wm-scope').onchange = e => { cfg.applyScope = e.target.value; renderLiveDoc(); };
      q('#wm-st-style').onchange = e => { cfg.statusStyle = e.target.value; renderLiveDoc(); };
      q('#wm-color').onchange = e => { cfg.colorMode = e.target.value; renderLiveDoc(); };
      q('#wm-logo-default').onclick = () => { cfg.logoMode = 'default'; draw(); };
      q('#wm-logo-file').onchange = e => {
        const f = e.target.files[0]; if (!f) return;
        const rd = new FileReader();
        rd.onload = async () => {
          cfg.customLogoUrl = await removeLogoBackground(rd.result);
          cfg.logoMode = 'custom';
          draw();
        };
        rd.readAsDataURL(f);
      };

      q('#wm-go').onclick = async () => {
        if (cfg.purpose === 'status' && RESTRICTED_STAMPS.test(cfg.statusText || '')) {
          msg('Không được tạo dấu mật/khẩn (MẬT, TỐI MẬT, TUYỆT MẬT, KHẨN, HỎA TỐC) bằng công cụ trang trí.');
          return;
        }
        const btn = q('#wm-go');
        btn.disabled = true; btn.textContent = 'Đang gắn nhận diện vào PDF...';
        try {
          cfg.enabled = true;
          pdfToolState.wmConfig = { ...cfg };
          const bytes = await buildWorkspacePdfBytes(pdfToolState.pages, true);
          const stem = (pdfToolState.sources[0]?.name || 'tai-lieu').replace(/\.pdf$/i, '');
          const suf = sanitizeFilenamePart(cfg.exportSuffix || 'nhan-dien');
          downloadBlob(new Blob([bytes], { type: 'application/pdf' }), `${stem}-${suf}.pdf`);
          msg('Đã gắn nhận diện & tải xuống bản PDF hoàn chỉnh.');
          close();
        } catch (e) {
          msg('Lỗi gắn nhận diện: ' + (e.message || e));
          btn.disabled = false; btn.textContent = 'Tạo bản PDF hoàn chỉnh';
        }
      };

      renderLiveDoc();
    };
    ov.classList.add('on'); ov.setAttribute('aria-hidden', 'false'); draw();
  }

  /* ----- Hình 10: Trích xuất và tách PDF ----- */
  function openExtractSplitModal(initTab) {
    const ov = q('#vts-modal'); if (!ov) return;
    const max = pdfToolState.pages.length;
    let tab = initTab || 'extract'; // extract | ranges | suggest
    let rangeSpec = `1-${max}`;
    let splitSpec = max >= 2 ? `1-${Math.ceil(max / 2)}, ${Math.ceil(max / 2) + 1}-${max}` : '1';

    const suggestSplitRanges = () => {
      const starts = [1];
      pdfToolState.pages.forEach((p, i) => {
        if (i === 0) return;
        const txt = p.ocrText || '';
        if (/CỘNG HÒA XÃ HỘI CHỦ NGHĨA|UBND THÀNH PHỐ|SỞ KHOA HỌC|QUYẾT ĐỊNH|THÔNG BÁO|KẾ HOẠCH/i.test(txt)) {
          starts.push(i + 1);
        }
      });
      if (starts.length <= 1) return `1-${max}`;
      const ranges = [];
      for (let i = 0; i < starts.length; i++) {
        const a = starts[i];
        const b = i + 1 < starts.length ? starts[i + 1] - 1 : max;
        ranges.push(a === b ? `${a}` : `${a}-${b}`);
      }
      return ranges.join(', ');
    };

    const draw = () => {
      let summaryHtml = '';
      if (tab === 'extract') {
        let cnt = 0;
        try { cnt = parsePageSelection(rangeSpec || `1-${max}`, max).length; } catch (_) { cnt = 0; }
        summaryHtml = `<b>${cnt} trang → 1 tệp PDF</b><br><span class="mu" style="font-size:12px">Ghép các trang ${esc(rangeSpec || '…')} theo thứ tự trong tài liệu.</span>`;
      } else {
        const spec = tab === 'suggest' ? suggestSplitRanges() : splitSpec;
        const groups = String(spec || '').split(/[,;]+/).map(s => s.trim()).filter(Boolean);
        summaryHtml = `<b>${groups.length} phần → 1 gói .ZIP</b><br><span class="mu" style="font-size:12px">Mỗi khoảng (${esc(spec)}) xuất thành một tệp PDF riêng bên trong tệp nén ZIP.</span>`;
      }

      ov.innerHTML = `<div class="vts-dlg wide" style="max-width:680px" role="dialog" aria-modal="true">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
          <div>
            <div style="font-size:11px;font-weight:800;letter-spacing:.05em;color:var(--mu)">— BỘ XỬ LÝ PDF · V2.0</div>
            <h3 style="margin:4px 0 2px;font-size:20px">Trích xuất và tách PDF</h3>
            <p class="mu" style="margin:0;font-size:13px">Nhập trang cần lấy, xem kết quả rồi xuất.</p>
          </div>
          <button type="button" class="btn vts-modal-x" id="es-x" title="Đóng">×</button>
        </div>

        <div class="pdf-seg3">
          <button type="button" class="${tab === 'extract' ? 'on' : ''}" data-estab="extract"><b>Trích xuất trang</b><br><span class="mu" style="font-size:11px">Ghép thành 1 PDF</span></button>
          <button type="button" class="${tab === 'ranges' ? 'on' : ''}" data-estab="ranges"><b>Tách theo khoảng</b><br><span class="mu" style="font-size:11px">Mỗi khoảng là 1 PDF</span></button>
          <button type="button" class="${tab === 'suggest' ? 'on' : ''}" data-estab="suggest"><b>Tách hồ sơ</b><br><span class="mu" style="font-size:11px">Quét và đề xuất</span></button>
        </div>

        <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:6px">
          <b>${max} trang trong bản làm việc</b>
          <span class="mu">Số trang theo thứ tự đang hiển thị</span>
        </div>

        <label>${tab === 'extract' ? 'Trang cần trích xuất' : 'Các khoảng trang tách tệp (ngăn cách bằng dấu phẩy)'}</label>
        <input id="es-inp" value="${at(tab === 'extract' ? rangeSpec : tab === 'suggest' ? suggestSplitRanges() : splitSpec)}" placeholder="VD: 1-5 hoặc 1,3,5,7,9">

        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;align-items:center">
          <span class="mu" style="font-size:12px">Ví dụ:</span>
          <button type="button" class="btn" id="es-ex1" style="padding:3px 9px;font-size:12px">1-${Math.min(5, max)}</button>
          <button type="button" class="btn" id="es-ex2" style="padding:3px 9px;font-size:12px">1,3,5</button>
          <button type="button" class="btn" id="es-all" style="padding:3px 9px;font-size:12px">Tất cả trang</button>
        </div>

        <p class="mu" style="font-size:12px;margin:10px 0">Dấu gạch ngang lấy một khoảng; dấu phẩy chọn thêm trang hoặc phân tách các phần.</p>
        <div class="it ok" id="es-sum" style="margin:0">${summaryHtml}</div>

        <div class="bar" style="margin-top:16px;justify-content:flex-end">
          <button type="button" class="btn" id="es-no">Hủy</button>
          <button type="button" class="btn p" id="es-go">${tab === 'extract' ? 'Trích xuất PDF' : 'Tách PDF (.ZIP)'}</button>
        </div>
      </div>`;

      const close = () => { ov.classList.remove('on'); ov.setAttribute('aria-hidden', 'true'); ov.innerHTML = ''; };
      q('#es-x').onclick = close; q('#es-no').onclick = close;
      ov.onclick = e => { if (e.target === ov) close(); };
      qa('[data-estab]').forEach(b => b.onclick = () => { tab = b.dataset.estab; draw(); });

      q('#es-inp').oninput = e => {
        if (tab === 'extract') rangeSpec = e.target.value;
        else splitSpec = e.target.value;
      };
      q('#es-ex1').onclick = () => { const v = `1-${Math.min(5, max)}`; if (tab === 'extract') rangeSpec = v; else splitSpec = v; draw(); };
      q('#es-ex2').onclick = () => { const v = max >= 5 ? '1,3,5' : '1'; if (tab === 'extract') rangeSpec = v; else splitSpec = v; draw(); };
      q('#es-all').onclick = () => { const v = `1-${max}`; if (tab === 'extract') rangeSpec = v; else splitSpec = v; draw(); };

      q('#es-go').onclick = async () => {
        const btn = q('#es-go');
        btn.disabled = true; btn.textContent = 'Đang xử lý...';
        try {
          const stem = (pdfToolState.sources[0]?.name || 'tai-lieu').replace(/\.pdf$/i, '');
          const rawSpec = q('#es-inp').value.trim() || `1-${max}`;
          if (tab === 'extract') {
            const pNums = parsePageSelection(rawSpec, max);
            const sub = pNums.map(n => pdfToolState.pages[n - 1]).filter(Boolean);
            const bytes = await buildWorkspacePdfBytes(sub, false);
            downloadBlob(new Blob([bytes], { type: 'application/pdf' }), `${stem}-trich-xuat.pdf`);
            msg(`Đã trích xuất ${sub.length} trang thành tệp PDF.`);
          } else {
            const Zip = await ensureJSZip();
            const zip = new Zip();
            const groups = rawSpec.split(/[,;]+/).map(s => s.trim()).filter(Boolean);
            for (let i = 0; i < groups.length; i++) {
              const pNums = parsePageSelection(groups[i], max);
              const sub = pNums.map(n => pdfToolState.pages[n - 1]).filter(Boolean);
              if (!sub.length) continue;
              const bytes = await buildWorkspacePdfBytes(sub, false);
              zip.file(`${stem}-phan-${i + 1}.pdf`, bytes);
            }
            const zBlob = await zip.generateAsync({ type: 'blob' });
            downloadBlob(zBlob, `${stem}-tach-ho-so.zip`);
            msg(`Đã tách thành ${groups.length} tệp PDF trong gói .ZIP.`);
          }
          close();
        } catch (e) {
          msg('Lỗi tách trang: ' + (e.message || e));
          btn.disabled = false; btn.textContent = tab === 'extract' ? 'Trích xuất PDF' : 'Tách PDF (.ZIP)';
        }
      };
    };
    ov.classList.add('on'); ov.setAttribute('aria-hidden', 'false'); draw();
  }

  /* ========================================================================
   * PHẦN 4: MENU HEADER GỌN GÀNG, CÀI ĐẶT OFFLINE & CẬP NHẬT BẢN MÁY TÍNH
   * ======================================================================== */
  let deferredInstallPrompt = null;
  const isStandalone = () =>
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    window.navigator.standalone === true;

  const isOfflineDesktopRunner = () =>
    (location.hostname === '127.0.0.1' && location.port === '8787') ||
    location.protocol === 'file:';

  const MICROSOFT_STORE_URL = 'https://apps.microsoft.com/detail/9p71rd3sh71q?hl=vi-VN&gl=VN';

  function updateNetworkAndInstallUI() {
    const netBadge = q('#vts-net-badge');
    if (netBadge) {
      netBadge.style.display = navigator.onLine === false ? '' : 'none';
    }
    const alreadyDesktopApp = isStandalone() || isOfflineDesktopRunner();
    const guideBtn = q('#vts-app-guide');
    if (guideBtn) {
      guideBtn.style.display = alreadyDesktopApp ? 'none' : 'flex';
    }
    const storeBtn = q('#vts-store-btn');
    if (storeBtn) {
      const cleanStore = /^https?:\/\//i.test(MICROSOFT_STORE_URL.trim()) ? MICROSOFT_STORE_URL.trim() : '';
      if (cleanStore && !alreadyDesktopApp) {
        storeBtn.href = cleanStore;
        storeBtn.style.display = 'flex';
      } else {
        storeBtn.style.display = 'none';
      }
    }
    const instBtn = q('#vts-install-btn');
    if (instBtn) {
      const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent || '');
      if (alreadyDesktopApp) {
        instBtn.style.display = 'none';
      } else if (deferredInstallPrompt || isIos) {
        instBtn.style.display = 'flex';
      }
    }
    // Nút Cập nhật phần mềm CHỈ hiển thị trên giao diện cài đặt thành công trên máy tính / app độc lập
    const updBtn = q('#vts-check-update');
    if (updBtn) {
      updBtn.style.display = alreadyDesktopApp ? 'flex' : 'none';
    }
  }

  // Consolidated Header Menu popover
  (function bindHeaderMenu() {
    const btn = q('#vts-app-menu-btn');
    const pop = q('#vts-app-menu-pop');
    const offBtn = q('#vts-app-offline-btn');
    const updBtn = q('#vts-check-update');
    if (btn && pop) {
      btn.onclick = e => {
        e.stopPropagation();
        const isOpen = pop.classList.toggle('on');
        btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      };
      document.addEventListener('click', e => {
        if (pop.classList.contains('on') && !pop.contains(e.target) && e.target !== btn) {
          pop.classList.remove('on');
          btn.setAttribute('aria-expanded', 'false');
        }
      });
    }
    if (offBtn) {
      offBtn.onclick = () => {
        if (pop) pop.classList.remove('on');
        openAppInstallModal();
      };
    }
    if (updBtn) {
      updBtn.onclick = async () => {
        if (pop) pop.classList.remove('on');
        updBtn.disabled = true;
        try {
          const curMeta = q('meta[name="app-version"]')?.getAttribute('content') || '';
          if (location.hostname === '127.0.0.1' && location.port === '8787') {
            let remoteOrigin = '';
            try {
              const or = await fetch('/app-origin.json?t=' + Date.now(), { cache: 'no-store' });
              if (or.ok) {
                const od = await or.json();
                remoteOrigin = (od && od.origin ? String(od.origin) : '').replace(/\/+$/, '');
              }
            } catch (_) {}
            if (!remoteOrigin) {
              msg('Không tìm thấy địa chỉ web gốc để đồng bộ. Hãy kết nối mạng và mở trang Tải & Cài bản Máy tính.');
              return;
            }
            const vr = await fetch(remoteOrigin + '/version.json?t=' + Date.now(), { cache: 'no-store' });
            if (!vr.ok) throw new Error('Không kết nối được máy chủ web.');
            const vd = await vr.json();
            if (vd && vd.v && curMeta && vd.v === curMeta) {
              msg('Phần mềm trên máy tính của bạn đã đồng bộ phiên bản mới nhất.');
              return;
            }
            msg('Đang tải và đồng bộ bản cập nhật mới về máy tính...');
            const up = await fetch('/__local_update', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ origin: remoteOrigin })
            });
            if (up.ok) {
              const res = await up.json().catch(() => ({}));
              if (res && res.ok) {
                msg('Đã cập nhật đồng bộ với bản Web — đang khởi động lại...');
                setTimeout(() => location.reload(), 700);
                return;
              }
            }
            msg('Đã có bản mới trên Web. Hãy mở ' + remoteOrigin + '/cai-dat.html để tải lại bộ cài nếu cần.');
            return;
          }

          const r = await fetch('/version.json?t=' + Date.now(), { cache: 'no-store' });
          if (r.ok) {
            const d = await r.json();
            if (d && d.v && curMeta && d.v !== curMeta) {
              if ('caches' in window) {
                const ks = await caches.keys();
                await Promise.all(ks.filter(k => k.startsWith('vts-shell-')).map(k => caches.delete(k)));
              }
              if ('serviceWorker' in navigator) {
                const reg = await navigator.serviceWorker.getRegistration();
                if (reg) {
                  await reg.update();
                  if (reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
                }
              }
              msg('Đã tìm thấy bản cập nhật mới — đang tải lại phần mềm...');
              setTimeout(() => location.replace(location.pathname + '?_v=' + encodeURIComponent(d.v) + location.hash), 600);
              return;
            }
          }
          if ('serviceWorker' in navigator) {
            const reg = await navigator.serviceWorker.getRegistration();
            if (reg) {
              await reg.update();
              if (reg.waiting) {
                reg.waiting.postMessage({ type: 'SKIP_WAITING' });
                msg('Đang kích hoạt bản cập nhật mới...');
                setTimeout(() => location.reload(), 600);
                return;
              }
            }
          }
          msg('Phần mềm trên máy tính của bạn đang ở phiên bản mới nhất.');
        } catch (_) {
          msg('Không kiểm tra được máy chủ cập nhật lúc này. Hãy kiểm tra kết nối Internet và thử lại.');
        } finally {
          updBtn.disabled = false;
        }
      };
    }

    const wlcMenuBtn = q('#vts-open-welcome');
    if (wlcMenuBtn) {
      wlcMenuBtn.onclick = () => {
        if (pop) pop.classList.remove('on');
        openWelcomeModal(true);
      };
    }
  })();

  function openAppInstallModal() {
    const ov = q('#vts-modal');
    if (!ov) return;
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent || '');
    const standalone = isStandalone() || isOfflineDesktopRunner();

    ov.innerHTML = `<div class="vts-dlg wide" role="dialog" aria-modal="true">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <h3 style="margin:0">Cài đặt lên máy tính &amp; Chế độ Offline</h3>
        <button type="button" class="btn" id="pwa-close">Đóng</button>
      </div>

      <div class="it ok" style="margin:0 0 10px">
        <b>1. Cài làm ứng dụng cửa sổ riêng từ trình duyệt (1 chạm, tự cập nhật)</b><br>
        ${standalone
          ? '<span style="color:var(--ok)">✓ Bạn đang mở Văn thư số ở chế độ ứng dụng độc lập trên thiết bị.</span>'
          : isIos
            ? 'Trên iPhone/iPad (Safari): nhấn nút <b>Chia sẻ (Share ⬆)</b> → chọn <b>Thêm vào MH chính (Add to Home Screen)</b>.'
            : 'Trên máy tính (Microsoft Edge / Google Chrome): cài nhanh để có biểu tượng ngoài Desktop và mở như phần mềm độc lập, luôn tự đồng bộ giao diện mới nhất với bản Web.'
        }
        ${!standalone && deferredInstallPrompt ? '<div style="margin-top:8px"><button type="button" class="btn p" id="pwa-trigger-prompt">⬇ Cài đặt ngay lên máy tính</button></div>' : ''}
      </div>

      <div class="it ok" style="margin:0 0 10px">
        <b>2. Cài đặt từ Microsoft Store / Gói Offline Windows</b><br>
        • <b>Xử lý cục bộ 100%:</b> Soạn thảo, Rà soát NĐ 30/2020/NĐ-CP &amp; HD 05-HD/VPTW, Xuất Word (<code>.docx</code>), Chuyển ảnh sang PDF &amp; Công cụ PDF.<br>
        • Xem chi tiết, tải gói cài đặt Windows hoặc cài từ Store tại <a href="/cai-dat.html"><b>Tải &amp; Cài bản Máy tính</b></a>${/^https?:\/\//i.test(MICROSOFT_STORE_URL.trim()) ? ` hoặc <a href="${MICROSOFT_STORE_URL.trim()}" target="_blank" rel="noopener noreferrer"><b>Mở Microsoft Store</b></a>` : ''}.<br>
        • Tham khảo <a href="/privacy.html"><b>Chính sách quyền riêng tư</b></a> về cam kết bảo mật dữ liệu cục bộ.<br>
        <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <button type="button" class="btn" id="pwa-prefetch-offline">⬇ Lưu sẵn thư viện (.docx, PDF) vào bộ nhớ trình duyệt</button>
          <span id="pwa-prefetch-msg" class="mu" style="font-size:12px"></span>
        </div>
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
   * PHẦN 5: HỘP THOẠI GIỚI THIỆU TỰ BẬT KHI MỚI TRUY CẬP (WEB & APP)
   * ======================================================================== */
  function openWelcomeModal(force) {
    const ov = q('#vts-modal');
    if (!ov) return;
    if (!force && ov.classList.contains('on')) return;
    const isAppMode = isStandalone() || isOfflineDesktopRunner();

    ov.innerHTML = `<div class="vts-wlc-dlg" role="dialog" aria-modal="true" aria-label="Giới thiệu Văn thư số thành phố Đà Nẵng">
      <button type="button" class="vts-wlc-close" id="vts-wlc-x" title="Đóng">×</button>
      <div class="vts-wlc-scroll">
      <div class="vts-wlc-top">
        <div class="vts-wlc-photo">
          <img src="/icons/welcome-hero.jpg" alt="Văn thư số thành phố Đà Nẵng">
        </div>
        <div class="vts-wlc-body">
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">
            <span class="vts-hero-pill"><span class="vts-hero-dot"></span> ${isAppMode ? 'PHIÊN BẢN ỨNG DỤNG MÁY TÍNH' : 'PHIÊN BẢN WEB TRỰC TUYẾN'}</span>
            <span class="vts-hero-eyebrow" style="margin:0">VĂN THƯ SỐ TP ĐÀ NẴNG</span>
          </div>
          <h2 style="margin:0;font-size:21px;line-height:1.25">Soạn thảo, rà soát thể thức &amp; xử lý hồ sơ điện tử</h2>
          <p class="mu" style="margin:0;font-size:13px;line-height:1.5">Hỗ trợ cán bộ, công chức, viên chức soạn thảo văn bản chuẩn NĐ 30/2020/NĐ-CP &amp; HD 05-HD/VPTW, rà soát lỗi chính tả – định dạng, đặt tên tệp lưu trữ thống nhất và xử lý PDF ngay trên thiết bị.</p>

          <div class="vts-wlc-feat">
            <div class="vts-wlc-ico" style="background:rgba(30,58,138,.12);color:var(--pr)">📝</div>
            <div><b style="font-size:13.5px">Soạn thảo &amp; Rà soát thể thức thông minh</b><div class="mu" style="font-size:12px">Tự căn chỉnh Quốc hiệu, Phiếu trình, xuất <code>.docx</code> chuẩn và rà soát chấm điểm theo NĐ 30/2020/NĐ-CP &amp; HD 05-HD/VPTW.</div></div>
          </div>
          <div class="vts-wlc-feat">
            <div class="vts-wlc-ico" style="background:rgba(234,88,12,.12);color:#ea580c">📑</div>
            <div><b style="font-size:13.5px">Bộ Công cụ PDF v2.0 &amp; Chuyển ảnh sang PDF</b><div class="mu" style="font-size:12px">Chèn vị trí, tách trang, nén tối ưu, đặt mật khẩu AES-256, gắn nhận diện DNIC &amp; quét OCR.</div></div>
          </div>
          <div class="vts-wlc-feat">
            <div class="vts-wlc-ico" style="background:rgba(21,128,61,.12);color:var(--ok)">📚</div>
            <div><b style="font-size:13.5px">Tổng hợp theo nguồn tài liệu &amp; Quy chuẩn văn bản</b><div class="mu" style="font-size:12px">AI đọc bám sát nguồn tài liệu do bạn cung cấp và tra cứu nhanh các quy chuẩn trình bày văn bản.</div></div>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px">
            <button type="button" class="vts-cta-orange" data-wlc-tab="soan">Bắt đầu Soạn thảo →</button>
            <button type="button" class="btn" data-wlc-tab="ra">Rà soát</button>
            <button type="button" class="btn" data-wlc-tab="pdf-tools">Công cụ PDF</button>
            <button type="button" class="btn" data-wlc-tab="tra">Quy chuẩn văn bản</button>
            <a href="/huong-dan.html" class="btn" style="text-decoration:none">📖 Tài liệu hướng dẫn sử dụng</a>
          </div>
        </div>
      </div>
      <div class="vts-wlc-foot">
        <div><b>🔒 An toàn cục bộ</b><br><span class="mu">Tài liệu xử lý trực tiếp trên máy bạn</span></div>
        <div><b>⚖ Song song 2 khối</b><br><span class="mu">Chính quyền (NĐ 30/2020/NĐ-CP) &amp; Khối Đảng (HD 05-HD/VPTW)</span></div>
        <div><b>🔄 Đồng bộ Web &amp; App</b><br><span class="mu">Giao diện &amp; tính năng thống nhất 100%</span></div>
      </div>
      </div>
    </div>`;

    ov.classList.add('on');
    ov.setAttribute('aria-hidden', 'false');
    const close = () => {
      try { sessionStorage.setItem('vts_wlc_seen', '1'); } catch (_) {}
      document.removeEventListener('keydown', onEsc);
      ov.classList.remove('on');
      ov.setAttribute('aria-hidden', 'true');
      ov.innerHTML = '';
    };
    const onEsc = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onEsc);
    q('#vts-wlc-x').onclick = close;
    ov.onclick = e => { if (e.target === ov) close(); };

    qa('[data-wlc-tab]').forEach(btn => {
    btn.onclick = () => {
      const t = btn.dataset.wlcTab;
      close();
      nav(t);
      if (t === 'pdf-tools') renderPdfTab();
    };
  });
  }

  /* ========================================================================
   * PHẦN 6: KẾT NỐI ĐIỀU HƯỚNG & EXPORT PUBLIC API
   * ======================================================================== */
  qa('#nav button').forEach(b => {
    b.addEventListener('click', () => {
      if (b.dataset.t === 'pdf-tools') renderPdfTab();
    });
  });

  renderPdfTab();

  try {
    if (!sessionStorage.getItem('vts_wlc_seen')) {
      setTimeout(() => openWelcomeModal(false), 120);
    }
  } catch (_) {
    setTimeout(() => openWelcomeModal(false), 120);
  }

  async function extractStructuredDocForReview(file) {
    if (!file) throw new Error('Không tìm thấy tệp để đọc.');
    if (file.size > 50 * 1024 * 1024) throw new Error('Tệp vượt quá giới hạn 50 MB.');
    const fn = String(file.name || '').toLowerCase();
    if (/\.doc$/i.test(fn)) {
      const text = extractLegacyDocText(await file.arrayBuffer());
      if (!text) throw new Error('Không đọc được nội dung chữ từ tệp .doc này — hãy lưu sang .docx hoặc .pdf rồi mở lại.');
      const blocks = text.split('\n').map(t => ({ type: 'p', text: t }));
      return { text, blocks, needsOcr: false, format: 'DOC', pageCount: 1 };
    }
    if (/\.docx$/i.test(fn)) {
      await ensureJSZip();
      const zip = await JSZip.loadAsync(await file.arrayBuffer());
      const xml = await zip.file('word/document.xml')?.async('string');
      if (!xml) throw new Error('Không tìm thấy nội dung word/document.xml trong tệp .docx');
      const stylesXml = await zip.file('word/styles.xml')?.async('string');
      const doc = new DOMParser().parseFromString(xml, 'application/xml');
      const lName = el => (el && (el.localName || (el.tagName || '').split(':').pop())) || '';
      const kids = (el, nm) => el ? [...el.children].filter(c => lName(c) === nm) : [];
      const kid = (el, nm) => kids(el, nm)[0] || null;
      const wAttr = (el, nm) => el ? (el.getAttribute('w:' + nm) ?? el.getAttribute(nm) ?? '') : '';
      const mapJc = v => v === 'center' ? 'c' : (v === 'right' || v === 'end') ? 'r' : (v === 'both' || v === 'distribute') ? 'j' : v ? 'l' : '';
      const dxaAttr = (el, nm) => {
        const raw = wAttr(el, nm);
        if (raw === '') return undefined;
        const n = Number(raw);
        return Number.isFinite(n) ? n : undefined;
      };

      const rawPStyles = {};
      const rawRStyles = {};
      const pStyles = {};
      const rStyles = {};
      const tblBorderedStyles = {};
      const tblStylesMeta = {};
      let defaultPStyleId = '';
      let defSz = 14;
      let defB = false;
      let defI = false;
      let defBf = 0;
      let defAf = 3;
      let defLineH = 0;
      let defLinePt = 0;
      const parseLineSpacing = sp => {
        if (!sp) return {};
        const lnRaw = wAttr(sp, 'line');
        const ln = lnRaw !== '' ? Number(lnRaw) : 0;
        if (!ln || !Number.isFinite(ln)) return {};
        const rule = String(wAttr(sp, 'lineRule') || 'auto').toLowerCase();
        if (rule === 'exact' || rule === 'atleast') {
          return { linePt: Math.round((ln / 20) * 10) / 10, lineH: 0 };
        }
        return { lineH: Math.round((ln / 240) * 100) / 100, linePt: 0 };
      };

      const parseStyleRPr = rPr => {
        if (!rPr) return {};
        const out = {};
        const bEl = kid(rPr, 'b');
        if (bEl) out.b = !/^(0|false)$/i.test(wAttr(bEl, 'val'));
        const iEl = kid(rPr, 'i');
        if (iEl) out.i = !/^(0|false)$/i.test(wAttr(iEl, 'val'));
        const uEl = kid(rPr, 'u');
        if (uEl) {
          const uv = wAttr(uEl, 'val');
          out.u = uv ? !/^(none|false|0)$/i.test(uv) : true;
        }
        const szVal = Number(wAttr(kid(rPr, 'sz'), 'val'));
        if (szVal > 0) out.sz = szVal / 2;
        const wVal = Number(wAttr(kid(rPr, 'w'), 'val'));
        if (wVal > 0) out.scaleX = wVal;
        return out;
      };

      if (stylesXml) {
        try {
          const sDoc = new DOMParser().parseFromString(stylesXml, 'application/xml');
          const dd = sDoc.getElementsByTagName('w:docDefaults')[0];
          if (dd) {
            const rpd = kid(kid(dd, 'rPrDefault'), 'rPr');
            const dr = parseStyleRPr(rpd);
            if (dr.sz) defSz = dr.sz;
            if (dr.b !== undefined) defB = dr.b;
            if (dr.i !== undefined) defI = dr.i;
            const ppd = kid(kid(dd, 'pPrDefault'), 'pPr');
            const spDef = kid(ppd, 'spacing');
            if (spDef) {
              const bVal = dxaAttr(spDef, 'before');
              const aVal = dxaAttr(spDef, 'after');
              if (bVal !== undefined) defBf = bVal / 20;
              if (aVal !== undefined) defAf = aVal / 20;
              const lsDef = parseLineSpacing(spDef);
              if (lsDef.lineH) defLineH = lsDef.lineH;
              if (lsDef.linePt) defLinePt = lsDef.linePt;
            }
          }
          const parseTblStyleNode = stEl => {
            const pPr = kid(stEl, 'pPr');
            const rPr = kid(stEl, 'rPr');
            const obj = { ...parseStyleRPr(rPr) };
            const jc = mapJc(wAttr(kid(pPr, 'jc'), 'val'));
            if (jc) obj.al = jc;
            const spEl = kid(pPr, 'spacing');
            if (spEl) {
              const bfVal = dxaAttr(spEl, 'before');
              const afVal = dxaAttr(spEl, 'after');
              if (bfVal !== undefined) obj.bf = bfVal / 20;
              if (afVal !== undefined) obj.af = afVal / 20;
              Object.assign(obj, parseLineSpacing(spEl));
            }
            return obj;
          };
          for (const stEl of [...sDoc.getElementsByTagName('*')].filter(n => lName(n) === 'style')) {
            const stType = wAttr(stEl, 'type');
            const stId = wAttr(stEl, 'styleId');
            if (!stId) continue;
            const basedOn = wAttr(kid(stEl, 'basedOn'), 'val');
            const isDef = /^(1|true)$/i.test(wAttr(stEl, 'default'));
            if (stType === 'paragraph') {
              if (isDef && !defaultPStyleId) defaultPStyleId = stId;
              const pPr = kid(stEl, 'pPr');
              const rPr = kid(stEl, 'rPr');
              const jc = mapJc(wAttr(kid(pPr, 'jc'), 'val'));
              const indEl = kid(pPr, 'ind');
              const spEl = kid(pPr, 'spacing');
              const pBdrBot = kid(kid(pPr, 'pBdr'), 'bottom');
              const rMeta = parseStyleRPr(rPr);
              const obj = { basedOn };
              if (jc) obj.al = jc;
              if (indEl) {
                const fl = dxaAttr(indEl, 'firstLine');
                const hg = dxaAttr(indEl, 'hanging');
                const lf = dxaAttr(indEl, 'left');
                if (fl !== undefined) obj.indCm = fl / 567;
                if (hg !== undefined) obj.hangCm = hg / 567;
                if (lf !== undefined) obj.leftCm = lf / 567;
              }
              if (spEl) {
                const bfVal = dxaAttr(spEl, 'before');
                const afVal = dxaAttr(spEl, 'after');
                if (bfVal !== undefined) obj.bf = bfVal / 20;
                if (afVal !== undefined) obj.af = afVal / 20;
                Object.assign(obj, parseLineSpacing(spEl));
              }
              if (pBdrBot) {
                obj.bdrBot = !/^(none|nil)$/i.test(wAttr(pBdrBot, 'val') || 'single');
              }
              Object.assign(obj, rMeta);
              rawPStyles[stId] = obj;
            } else if (stType === 'character') {
              const rPr = kid(stEl, 'rPr');
              rawRStyles[stId] = { basedOn, ...parseStyleRPr(rPr) };
            } else if (stType === 'table') {
              const tblPr = kid(stEl, 'tblPr');
              const bdrs = kid(tblPr, 'tblBorders');
              let hasB = /grid/i.test(stId);
              if (bdrs) {
                const sides = [...bdrs.children].map(s => wAttr(s, 'val')).filter(Boolean);
                if (sides.some(v => !/^(none|nil)$/i.test(v))) hasB = true;
                else if (sides.length) hasB = false;
              }
              tblBorderedStyles[stId] = hasB;
              tblStylesMeta[stId] = parseTblStyleNode(stEl);
            }
          }
          const resolveMap = (raw, cache, id, seen = new Set()) => {
            if (!id || !raw[id] || seen.has(id)) return {};
            if (cache[id]) return cache[id];
            seen.add(id);
            const cur = raw[id];
            const parent = cur.basedOn ? resolveMap(raw, cache, cur.basedOn, seen) : {};
            const merged = { ...parent, ...cur };
            delete merged.basedOn;
            cache[id] = merged;
            return merged;
          };
          Object.keys(rawPStyles).forEach(id => resolveMap(rawPStyles, pStyles, id));
          Object.keys(rawRStyles).forEach(id => resolveMap(rawRStyles, rStyles, id));
          if (defaultPStyleId && pStyles[defaultPStyleId]) {
            const dpSt = pStyles[defaultPStyleId];
            if (dpSt.sz && defSz === 14) defSz = dpSt.sz;
          }
        } catch (_) {}
      }

      const parseRPr = (rPr, base) => {
        if (!rPr) return { ...base };
        let out = { ...base };
        const rsId = wAttr(kid(rPr, 'rStyle'), 'val');
        if (rsId && rStyles[rsId]) {
          const rs = rStyles[rsId];
          if (rs.b !== undefined) out.b = rs.b;
          if (rs.i !== undefined) out.i = rs.i;
          if (rs.u !== undefined) out.u = rs.u;
          if (rs.sz !== undefined) out.sz = rs.sz;
          if (rs.scaleX !== undefined) out.scaleX = rs.scaleX;
        }
        const bEl = kid(rPr, 'b');
        if (bEl) out.b = !/^(0|false)$/i.test(wAttr(bEl, 'val'));
        const iEl = kid(rPr, 'i');
        if (iEl) out.i = !/^(0|false)$/i.test(wAttr(iEl, 'val'));
        const uEl = kid(rPr, 'u');
        if (uEl) {
          const uv = wAttr(uEl, 'val');
          out.u = uv ? !/^(none|false|0)$/i.test(uv) : true;
        }
        const szVal = Number(wAttr(kid(rPr, 'sz'), 'val'));
        if (szVal > 0) out.sz = szVal / 2;
        const wVal = Number(wAttr(kid(rPr, 'w'), 'val'));
        if (wVal > 0) out.scaleX = wVal;
        return out;
      };

      const parseCssLenPt = (raw, key) => {
        const m = String(raw || '').match(new RegExp('(?:^|;)\\s*' + key + '\\s*:\\s*([0-9.]+)(pt|in|cm|mm|px)?', 'i'));
        if (!m) return 0;
        const n = Number(m[1]) || 0;
        const unit = (m[2] || 'pt').toLowerCase();
        if (unit === 'pt') return n;
        if (unit === 'in') return n * 72;
        if (unit === 'cm') return n * 28.3465;
        if (unit === 'mm') return n * 2.83465;
        if (unit === 'px') return n * 0.75;
        return n;
      };

      const detectLineShapes = el => {
        if (!el || !el.getElementsByTagName) return 0;
        let maxPt = 0;
        const checkAll = [...el.getElementsByTagName('*')];
        for (const n of checkAll) {
          const ln = lName(n);
          if (ln === 'line') {
            const fromStr = n.getAttribute('from') || '';
            const toStr = n.getAttribute('to') || '';
            const parsePair = str => {
              const parts = String(str || '').split(',');
              const toPt = raw => {
                const m = String(raw || '').match(/^\s*(-?[0-9.]+)(pt|in|cm|mm|px)?/i);
                if (!m) return 0;
                const v = Number(m[1]) || 0;
                const u = (m[2] || 'pt').toLowerCase();
                if (u === 'in') return v * 72;
                if (u === 'cm') return v * 28.3465;
                if (u === 'mm') return v * 2.83465;
                if (u === 'px') return v * 0.75;
                return v;
              };
              return [toPt(parts[0]), toPt(parts[1])];
            };
            const [x1, y1] = parsePair(fromStr);
            const [x2, y2] = parsePair(toStr);
            const dxPt = Math.abs(x2 - x1);
            const dyPt = Math.abs(y2 - y1);
            const stW = parseCssLenPt(n.getAttribute('style') || '', 'width');
            const stH = parseCssLenPt(n.getAttribute('style') || '', 'height');
            if ((dyPt <= 10 && (dxPt >= 16 || stW >= 16)) || (stW >= 16 && stH <= 3)) {
              maxPt = Math.max(maxPt, dxPt || stW || 80);
            }
          } else if (ln === 'shape' || ln === 'rect') {
            const st = n.getAttribute('style') || '';
            const wPt = parseCssLenPt(st, 'width');
            const hPt = parseCssLenPt(st, 'height');
            if (wPt >= 24 && hPt <= 2.5) maxPt = Math.max(maxPt, wPt);
          } else if (ln === 'prstGeom' && (n.getAttribute('prst') === 'line' || n.getAttribute('prst') === 'straightConnector1')) {
            let p = n.parentElement;
            let cxPt = 0;
            for (let up = 0; up < 5 && p; up++) {
              const xfrm = [...p.children].find(c => lName(c) === 'xfrm');
              const ext = xfrm ? [...xfrm.children].find(c => lName(c) === 'ext') : null;
              const cx = ext ? Number(ext.getAttribute('cx') || 0) : 0;
              const cy = ext ? Number(ext.getAttribute('cy') || 0) : 0;
              if (cx >= 203200 && cy <= 127000 && cx >= cy * 3) {
                cxPt = Math.round(cx / 12700);
                break;
              }
              p = p.parentElement;
            }
            if (!cxPt) {
              let upEl = n.parentElement;
              for (let up = 0; up < 8 && upEl; up++) {
                const ext2 = [...upEl.children].find(c => lName(c) === 'extent');
                if (ext2) {
                  const cx = Number(ext2.getAttribute('cx') || 0);
                  const cy = Number(ext2.getAttribute('cy') || 0);
                  if (cx >= 203200 && cy <= 127000 && cx >= cy * 3) cxPt = Math.round(cx / 12700);
                  break;
                }
                upEl = upEl.parentElement;
              }
            }
            if (cxPt > 0) maxPt = Math.max(maxPt, cxPt);
          }
        }
        return maxPt;
      };

      const parseP = (pEl, tblFallback) => {
        const pPr = kid(pEl, 'pPr');
        const stId = wAttr(kid(pPr, 'pStyle'), 'val');
        const defBase = (defaultPStyleId && pStyles[defaultPStyleId]) ? pStyles[defaultPStyleId] : {};
        const expBase = (stId && stId !== defaultPStyleId && pStyles[stId]) ? pStyles[stId] : {};
        const stBase = { ...defBase, ...(tblFallback || {}), ...expBase };
        const jcRaw = wAttr(kid(pPr, 'jc'), 'val');
        const al = mapJc(jcRaw) || stBase.al || 'l';
        const indEl = kid(pPr, 'ind');
        const indCm = indEl && wAttr(indEl, 'firstLine') !== '' ? (+wAttr(indEl, 'firstLine') || 0) / 567 : (stBase.indCm || 0);
        const hangCm = indEl && wAttr(indEl, 'hanging') !== '' ? (+wAttr(indEl, 'hanging') || 0) / 567 : (stBase.hangCm || 0);
        const leftCm = indEl && wAttr(indEl, 'left') !== '' ? (+wAttr(indEl, 'left') || 0) / 567 : (stBase.leftCm || 0);
        const spEl = kid(pPr, 'spacing');
        const bf = spEl && wAttr(spEl, 'before') !== '' ? (+wAttr(spEl, 'before') || 0) / 20 : (stBase.bf ?? defBf);
        const af = spEl && wAttr(spEl, 'after') !== '' ? (+wAttr(spEl, 'after') || 0) / 20 : (stBase.af ?? defAf);
        const spLn = parseLineSpacing(spEl);
        const lineH = spLn.lineH !== undefined ? spLn.lineH : (stBase.lineH ?? defLineH);
        const linePt = spLn.linePt !== undefined ? spLn.linePt : (stBase.linePt ?? defLinePt);
        const pBdrBot = kid(kid(pPr, 'pBdr'), 'bottom');
        const bdrBot = pBdrBot ? !/^(none|nil)$/i.test(wAttr(pBdrBot, 'val') || 'single') : !!stBase.bdrBot;
        const pageBreakBefore = !!kid(pPr, 'pageBreakBefore');
        const sectPr = kid(pPr, 'sectPr');
        let sectBreak = null;
        if (sectPr) {
          const pgSz = kid(sectPr, 'pgSz');
          const orient = wAttr(pgSz, 'orient');
          const pw = Number(wAttr(pgSz, 'w')) || 0;
          const ph = Number(wAttr(pgSz, 'h')) || 0;
          sectBreak = (orient === 'landscape' || (pw > 0 && ph > 0 && pw > ph)) ? 'land' : 'port';
        }
        // IMPORTANT: In OOXML, <w:pPr><w:rPr> only styles the paragraph mark (¶), NOT child <w:r> runs.
        // Only paragraph style's rPr (stBase) and docDefaults apply to runs unless explicitly overridden.
        const pRunDefault = {
          b: (stBase.b !== undefined) ? stBase.b : defB,
          i: (stBase.i !== undefined) ? stBase.i : defI,
          u: (stBase.u !== undefined) ? stBase.u : false,
          sz: stBase.sz || defSz,
          scaleX: stBase.scaleX || 100
        };
        const pMarkSz = Number(wAttr(kid(kid(pPr, 'rPr'), 'sz'), 'val'));

        const runs = [];
        let hasBrPage = false;
        let hasVmlLine = false;
        let ruleWidthPt = 0;
        let inField = false;
        const visitRunContainer = node => {
          if (!node) return;
          for (const ch of node.children) {
            const nm = lName(ch);
            if (nm === 'hyperlink' || nm === 'ins' || nm === 'smartTag' || nm === 'fldSimple') {
              visitRunContainer(ch);
              continue;
            }
            if (nm === 'sdt') {
              visitRunContainer(kid(ch, 'sdtContent') || ch);
              continue;
            }
            if (nm === 'AlternateContent') {
              const detected = detectLineShapes(ch);
              if (detected > 0) {
                hasVmlLine = true;
                ruleWidthPt = Math.max(ruleWidthPt, detected);
              }
              const choice = kids(ch, 'Choice')[0];
              const fb = kids(ch, 'Fallback')[0];
              const beforeLen = runs.length;
              if (choice) visitRunContainer(choice);
              if (runs.length === beforeLen && fb) visitRunContainer(fb);
              continue;
            }
            if (nm !== 'r') continue;
            const fc = kid(ch, 'fldChar');
            if (fc) {
              const fType = wAttr(fc, 'fldCharType');
              if (fType === 'begin') inField = true;
              else if (fType === 'separate' || fType === 'end') inField = false;
              continue;
            }
            if (inField || kid(ch, 'instrText')) continue;
            const rp = parseRPr(kid(ch, 'rPr'), pRunDefault);
            for (const rc of ch.children) {
              const rnm = lName(rc);
              if (rnm === 't') {
                const tx = rc.textContent || '';
                if (tx) runs.push({ text: tx, b: rp.b, i: rp.i, u: rp.u, sz: rp.sz, scaleX: rp.scaleX });
              } else if (rnm === 'tab') {
                runs.push({ text: '\u00a0\u00a0\u00a0\u00a0', b: rp.b, i: rp.i, u: rp.u, sz: rp.sz, scaleX: rp.scaleX });
              } else if (rnm === 'br') {
                if (wAttr(rc, 'type') === 'page') hasBrPage = true;
                else runs.push({ text: '\n', b: rp.b, i: rp.i, u: rp.u, sz: rp.sz, scaleX: rp.scaleX });
              } else if (rnm === 'cr') {
                runs.push({ text: '\n', b: rp.b, i: rp.i, u: rp.u, sz: rp.sz, scaleX: rp.scaleX });
              } else if (rnm === 'pict' || rnm === 'drawing' || rnm === 'AlternateContent' || rnm === 'object') {
                const detected = detectLineShapes(rc);
                if (detected > 0) {
                  hasVmlLine = true;
                  ruleWidthPt = Math.max(ruleWidthPt, detected);
                }
              }
            }
          }
        };
        visitRunContainer(pEl);

        const mergedRuns = [];
        for (const r of runs) {
          const prev = mergedRuns[mergedRuns.length - 1];
          if (prev && prev.b === r.b && prev.i === r.i && prev.u === r.u && prev.sz === r.sz && prev.scaleX === r.scaleX) {
            prev.text += r.text;
          } else {
            mergedRuns.push({ ...r });
          }
        }
        const text = mergedRuns.map(r => r.text).join('').replace(/\s+/g, ' ').trim();
        const hasUnderlinedRule = !text && mergedRuns.some(r => r.u && r.text);
        const paraSz = (mergedRuns[0] && mergedRuns[0].sz) || (pMarkSz > 0 ? pMarkSz / 2 : pRunDefault.sz);
        return {
          type: (!text && (hasVmlLine || bdrBot || hasUnderlinedRule)) ? 'rule' : 'p',
          text,
          runs: mergedRuns,
          al,
          indCm,
          hangCm,
          leftCm,
          bf,
          af,
          lineH,
          linePt,
          sz: paraSz,
          bdrBot: bdrBot || hasVmlLine,
          inlineRule: hasVmlLine && !!text,
          ruleWidthPt: ruleWidthPt || 0,
          pageBreak: pageBreakBefore || hasBrPage,
          sectBreak
        };
      };

      const parseTbl = tblEl => {
        const tblPr = kid(tblEl, 'tblPr');
        const tblStyle = wAttr(kid(tblPr, 'tblStyle'), 'val');
        const tblBorders = kid(tblPr, 'tblBorders');
        let explicitBorder = null;
        if (tblBorders) {
          const vals = [...tblBorders.children].map(s => wAttr(s, 'val')).filter(Boolean);
          if (vals.some(v => !/^(none|nil)$/i.test(v))) explicitBorder = true;
          else if (vals.length) explicitBorder = false;
        }
        const tblMarEl = kid(tblPr, 'tblCellMar');
        let cellMar = null;
        if (tblMarEl) {
          const getPt = s => {
            const se = kid(tblMarEl, s);
            const v = se ? dxaAttr(se, 'w') : undefined;
            return v !== undefined ? Math.round((v / 20) * 10) / 10 : undefined;
          };
          const t = getPt('top'), l = getPt('left'), b = getPt('bottom'), r = getPt('right');
          if ([t, l, b, r].some(v => v !== undefined)) {
            cellMar = { top: t ?? 1, right: r ?? 3, bottom: b ?? 1, left: l ?? 3 };
          }
        }
        let gridCols = kids(kid(tblEl, 'tblGrid'), 'gridCol').map(c => Number(wAttr(c, 'w')) || 0).filter(Boolean);
        const trEls = kids(tblEl, 'tr');
        let cellHasBorder = false;
        const cells = [];
        const rows = [];
        const firstRowTcW = [];
        for (let rIdx = 0; rIdx < trEls.length; rIdx++) {
          const tr = trEls[rIdx];
          const cRow = [];
          const tRow = [];
          for (const tc of kids(tr, 'tc')) {
            const tcPr = kid(tc, 'tcPr');
            const tcBorders = kid(tcPr, 'tcBorders');
            if (tcBorders) {
              const vals = [...tcBorders.children].map(s => wAttr(s, 'val')).filter(Boolean);
              if (vals.some(v => !/^(none|nil)$/i.test(v))) cellHasBorder = true;
            }
            const span = Math.max(1, Number(wAttr(kid(tcPr, 'gridSpan'), 'val')) || 1);
            if (rIdx === 0) {
              const tcWEl = kid(tcPr, 'tcW');
              const tcWType = wAttr(tcWEl, 'type');
              const tcWVal = tcWEl && (tcWType !== 'auto') ? (Number(wAttr(tcWEl, 'w')) || 0) : 0;
              firstRowTcW.push(tcWVal);
            }
            const tblCellFallback = (typeof tblStylesMeta !== 'undefined' && tblStyle && tblStylesMeta[tblStyle]) ? tblStylesMeta[tblStyle] : null;
            const rawParas = kids(tc, 'p').map(cp => parseP(cp, tblCellFallback));
            while (rawParas.length && !rawParas[rawParas.length - 1].text && rawParas[rawParas.length - 1].type !== 'rule') {
              rawParas.pop();
            }
            const paras = rawParas;
            cRow.push({ span, paras });
            tRow.push(paras.map(p => p.text).filter(Boolean).join('\n'));
          }
          if (cRow.length) {
            cells.push(cRow);
            rows.push(tRow);
          }
        }
        if (!rows.length) return null;
        if ((!gridCols.length || gridCols.length < (cells[0]?.length || 0)) && firstRowTcW.every(w => w > 0)) {
          gridCols = firstRowTcW;
        }
        let borderless = false;
        if (explicitBorder === false && !cellHasBorder) {
          borderless = true;
        } else if (explicitBorder === true || cellHasBorder) {
          borderless = false;
        } else {
          borderless = tblStyle ? !tblBorderedStyles[tblStyle] : true;
        }
        const fullTblTxt = rows.flat().join('\n');
        const maxCols = Math.max(1, ...cells.map(r => r.length));
        if (explicitBorder !== true && !cellHasBorder && maxCols <= 2 && rows.length <= 3 &&
            /(ĐẢNG CỘNG SẢN|CỘNG HÒA XÃ HỘI|ĐỘC LẬP|Nơi nhận|T\/M|K\/T|TM\.|KT\.|CHỦ NHIỆM|GIÁM ĐỐC|CHỦ TỊCH|BÍ THƯ|Số[:\s])/i.test(fullTblTxt)) {
          borderless = true;
        }
        return {
          type: 'tbl',
          borderless,
          colWidths: gridCols,
          cellMar,
          rows,
          cells
        };
      };

      const body = doc.getElementsByTagName('w:body')[0];
      const blocks = [];
      const plainLines = [];
      let pageCount = 1;
      if (body) {
        for (const ch of body.children) {
          const ln = lName(ch);
          if (ln === 'p') {
            const p = parseP(ch);
            if (p.pageBreak) {
              blocks.push({ type: 'brk', brk: 'page' });
              pageCount++;
            }
            if (p.text || p.type === 'rule') {
              blocks.push(p);
              if (p.text) plainLines.push(p.text);
            }
            if (p.sectBreak) {
              blocks.push({ type: 'brk', brk: p.sectBreak });
              pageCount++;
            }
          } else if (ln === 'tbl') {
            const tblObj = parseTbl(ch);
            if (tblObj) {
              blocks.push(tblObj);
              if (tblObj.borderless) {
                tblObj.rows.forEach(r => r.forEach(c => {
                  if (c && c.trim()) plainLines.push(c.trim());
                }));
              } else {
                tblObj.rows.forEach(r => plainLines.push(r.map(c => c.replace(/\n+/g, ' ')).join(' | ')));
              }
            }
          }
        }
      } else {
        [...doc.getElementsByTagName('w:p')].forEach(pEl => {
          const p = parseP(pEl);
          if (p.text) { blocks.push(p); plainLines.push(p.text); }
        });
      }
      const bodySectPr = (body ? kid(body, 'sectPr') : null) || doc.getElementsByTagName('w:sectPr')[0] || null;
      const bodyOrient = bodySectPr ? wAttr(kid(bodySectPr, 'pgSz'), 'orient') : '';
      let pgMar = null;
      const pgMarEl = bodySectPr ? kid(bodySectPr, 'pgMar') : null;
      if (pgMarEl) {
        const toMm = attr => {
          const v = Number(wAttr(pgMarEl, attr));
          if (!Number.isFinite(v) || v <= 0) return null;
          return Math.max(5, Math.min(55, Math.round((v / 56.6929) * 10) / 10));
        };
        const t = toMm('top'), r = toMm('right'), b = toMm('bottom'), l = toMm('left');
        if (t || r || b || l) {
          pgMar = { top: t ?? 20, right: r ?? 20, bottom: b ?? 20, left: l ?? 30 };
        }
      }
      return {
        text: plainLines.join('\n'),
        blocks,
        needsOcr: false,
        format: 'DOCX',
        pageCount,
        initLand: bodyOrient === 'landscape',
        pgMar
      };
    }
    if (/\.pdf$/i.test(fn) || file.type === 'application/pdf') {
      const lib = await ensurePdfJs();
      const buf = new Uint8Array(await file.arrayBuffer());
      const pdf = await lib.getDocument({ data: buf }).promise;
      const blocks = [];
      const pageLines = [];
      const maxPages = Math.min(pdf.numPages, 60);
      for (let pno = 1; pno <= maxPages; pno++) {
        if (pno > 1) blocks.push({ type: 'brk', brk: 'page' });
        const page = await pdf.getPage(pno);
        const vp = page.getViewport({ scale: 1 });
        const tc = await page.getTextContent();
        const pgTxt = extractStructuredTextFromTextContent(tc);
        if (pgTxt) {
          pageLines.push(pgTxt);
          pgTxt.split('\n').forEach(ln => {
            if (!ln.trim()) {
              blocks.push({ type: 'p', text: '', runs: [], al: 'l', indCm: 0, bf: 0, af: 4, sz: 14 });
            } else if (ln.includes('   |   ')) {
              const parts = ln.split('   |   ').map(s => s.trim());
              if (parts.length === 2) {
                blocks.push({
                  type: 'tbl',
                  borderless: true,
                  colWidths: [4500, 4571],
                  rows: [[parts[0], parts[1]]],
                  cells: [[
                    { span: 1, paras: [{ type: 'p', text: parts[0], runs: [{ text: parts[0], b: false, i: false, u: false, sz: 13 }], al: 'c', indCm: 0, bf: 0, af: 2, sz: 13 }] },
                    { span: 1, paras: [{ type: 'p', text: parts[1], runs: [{ text: parts[1], b: false, i: false, u: false, sz: 13 }], al: 'c', indCm: 0, bf: 0, af: 2, sz: 13 }] }
                  ]]
                });
              } else {
                blocks.push({ type: 'p', text: ln, runs: [{ text: ln, b: false, i: false, u: false, sz: 14 }], al: 'j', indCm: 1.0, bf: 0, af: 4, sz: 14 });
              }
            } else {
              const isCtr = /^(?:Kính gửi:|QUYẾT ĐỊNH|THÔNG BÁO|KẾ HOẠCH|BÁO CÁO|TỜ TRÌNH|CỘNG HÒA|ĐẢNG CỘNG SẢN|Độc lập)/i.test(ln.trim());
              blocks.push({ type: 'p', text: ln, runs: [{ text: ln, b: isCtr, i: false, u: false, sz: 14 }], al: isCtr ? 'c' : 'j', indCm: isCtr ? 0 : 1.0, bf: 0, af: 4, sz: 14 });
            }
          });
        }
        if (vp.width > vp.height && pno === 1) {
          blocks.unshift({ type: 'brk', brk: 'land' });
        }
      }
      const text = pageLines.join('\n\n');
      const cleanLen = text.replace(/\s+/g, '').length;
      if (cleanLen < 20) {
        return { text: '', blocks: [], needsOcr: true, format: 'PDF', pageCount: pdf.numPages };
      }
      return { text, blocks, needsOcr: false, format: 'PDF', pageCount: pdf.numPages };
    }
    if (/\.(txt|md|csv|log)$/i.test(fn) || /^text\//i.test(file.type || '')) {
      const text = await file.text();
      return { text, blocks: text.split('\n').map(t => ({ type: 'p', text: t })), needsOcr: false, format: 'TXT', pageCount: 1 };
    }
    throw new Error('Định dạng không hỗ trợ rà soát. Hãy chọn tệp .doc, .docx, .pdf hoặc .txt.');
  }

  async function extractFileTextForReview(file) {
    const res = await extractStructuredDocForReview(file);
    return { text: res.text, needsOcr: res.needsOcr, format: res.format, pageCount: res.pageCount };
  }

  window.VtsTools = {
    openOcrModal,
    openAppInstallModal,
    openWelcomeModal,
    renderBatchTab,
    renderPdfTab,
    extractFileTextForReview,
    extractStructuredDocForReview,
    extractLegacyDocText,
    cleanPdfTextArtifacts
  };
})();
