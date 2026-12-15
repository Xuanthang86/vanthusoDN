/* ============================================================================
 * patch.js – Văn thư số thành phố Đà Nẵng (lõi mở rộng trên nền index.html)
 * Thứ tự nạp: index.html -> patch.js -> features.js -> tools.js
 * Các phần chính:
 *  1. CSS bổ sung (Rà soát Studio, Quy chuẩn, Lịch sử, Cấu hình đơn vị)
 *  2. Đồng bộ Khối Chính quyền (NĐ 30) / Khối Đảng (HD 05), xuất Word & In A4
 *  3. Danh bạ đơn vị phân cấp, sao lưu / khôi phục dữ liệu (.json) & Chế độ riêng tư
 *  4. Thư viện Quy chuẩn văn bản (#tra) & Quản lý Lịch sử theo thư mục/trạng thái (#ls)
 *  5. Rà soát Studio (#ra): kiểm tra theo yêu cầu từ file .docx/.pdf/.txt hoặc bản soạn
 * ============================================================================ */
(function(){
const NB='\u00a0',q=s=>document.querySelector(s),at=s=>esc(s).replace(/"/g,'&quot;');

/* ---------- CSS bổ sung ---------- */
const st=document.createElement('style');st.textContent=`#toast{top:50%!important;bottom:auto!important;transform:translate(-50%,-50%)!important;background:#1e3a8a!important;font-size:16px;font-weight:600;padding:18px 54px 18px 24px!important;text-align:center;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.45)!important;max-width:min(520px,90vw);cursor:pointer}#toast-x{position:absolute!important;right:8px!important;top:6px!important;width:34px!important;height:34px!important;min-width:34px!important;padding:0!important;margin:0!important;border-radius:50%!important;border:0!important;background:rgba(255,255,255,.22)!important;color:#fff!important;font-size:22px!important;font-weight:700!important;line-height:1!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;cursor:pointer}#toast-x:hover{background:rgba(255,255,255,.36)!important}.vts-modal-x{width:40px!important;height:40px!important;min-width:40px!important;padding:0!important;font-size:26px!important;font-weight:700!important;line-height:1!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;border-radius:10px!important}.vts-cf-legacy{display:none!important}
.cfg{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;margin-top:18px}.cfg>div{min-width:0;max-width:100%;border:1px solid var(--bd);border-radius:10px;padding:12px}@media(max-width:760px){.cfg{grid-template-columns:minmax(0,1fr)}}
.org-oo-row{display:flex;gap:6px;align-items:center}.org-oo-row select{flex:1;min-width:0}
.org-add-wrap{margin-top:8px;padding:10px;border:1px solid var(--bd);border-radius:10px;background:var(--bg);display:none}
#rs-lbl,#rs{display:none!important}
.ra-a4-frame .ra-tbl-grid,.ra-a4-frame .vts-doc-tbl{width:100%;border-collapse:collapse;margin:6pt 0;font-size:13pt;line-height:1.2;table-layout:fixed}
.ra-a4-frame .ra-tbl-grid td,.ra-a4-frame .ra-tbl-grid th,.ra-a4-frame .vts-doc-tbl td,.ra-a4-frame .vts-doc-tbl th{border:1px solid #000;padding:4pt 6pt;vertical-align:top;text-align:left;word-break:break-word}
.ra-a4-frame .ra-tbl-grid th,.ra-a4-frame .vts-doc-tbl th{font-weight:bold;text-align:center}
.ra-a4-frame .ra-tbl-layout{width:100%;border-collapse:collapse;border:0;margin:0 0 6pt 0;table-layout:fixed}
.ra-a4-frame .ra-tbl-layout td,.ra-a4-frame .ra-tbl-layout th{border:0!important;padding:1pt 2pt;vertical-align:top;word-break:break-word}
.ra-tpl-lock-box{margin-top:10px;border:1px solid #f97316;border-radius:10px;padding:10px;background:rgba(249,115,22,.05)}
.ra-tpl-lock-box h5{margin:0 0 8px;font-size:13px;color:#c2410c}
.lr{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr) minmax(0,1fr) auto;gap:6px;margin:5px 0}.lr input,.lr select{padding:7px;min-width:0;max-width:100%}
.lr3{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,.6fr) minmax(0,.95fr) auto;gap:6px;margin:5px 0}.lr3 input,.lr3 select{padding:7px;min-width:0;max-width:100%}
.btn.on{background:var(--pr);color:#fff;border-color:var(--pr)}.blk{margin-bottom:10px}
#cf .row{margin-bottom:4px}
.hs-fbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;background:var(--bg);border:1px solid var(--bd);border-radius:10px;margin-bottom:12px}
.hs-ftabs,.hs-facts{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.hs-ftabs .btn,.hs-facts .btn{padding:6px 10px;font-size:12.5px}
.lr2{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr) auto;gap:6px;margin:5px 0}.lr2 input,.lr2 select{padding:7px;min-width:0;max-width:100%}
.dir-acc{display:flex;flex-direction:column;gap:6px;margin-top:8px}
.dir-item{border:1px solid var(--bd);border-radius:10px;background:var(--bg);overflow:hidden}
.dir-hd{width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 11px;background:transparent;border:0;color:var(--tx);font:inherit;font-weight:700;cursor:pointer;text-align:left}
.dir-hd:hover{background:rgba(128,128,128,.08)}
.dir-body{padding:10px;border-top:1px solid var(--bd)}
.soan-org{border:1px solid var(--bd);border-radius:10px;padding:10px;margin:8px 0 4px;background:var(--bg);min-width:0;max-width:100%}
.soan-org label:first-child{margin-top:0}
.vts-dir-hint{font-size:11.5px;color:var(--mu);margin:4px 0 0;line-height:1.35;white-space:normal;word-break:break-word;max-width:100%}
/* Review Studio (2. Ra soat) */
.ra-shell{display:flex;flex-direction:column;gap:12px;margin-top:4px;min-width:0;max-width:100%}
.ra-topbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;background:var(--bg);border:1px solid var(--bd);border-radius:12px;min-width:0}
.ra-score-grp{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-width:0}
.ra-score-num{font-size:22px;font-weight:800;color:#ea580c;line-height:1}.ra-score-num span{font-size:12px;color:var(--mu);font-weight:600}
.ra-pill{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700;border:1px solid var(--bd);background:var(--cd)}
.ra-pill.er{color:var(--er);border-color:rgba(185,28,28,.25);background:rgba(185,28,28,.07)}
.ra-pill.wa{color:var(--pr);border-color:rgba(30,58,138,.25);background:rgba(30,58,138,.08)}
.ra-pill.ok{color:var(--ok);border-color:rgba(21,128,61,.25);background:rgba(21,128,61,.08)}
.ra-meta-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
@media(max-width:720px){.ra-meta-row{grid-template-columns:minmax(0,1fr)}}
.ra-meta-box{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 10px;padding:10px 12px;border:1px solid var(--bd);border-radius:12px;background:var(--cd);min-width:0}
.ra-meta-box>div{min-width:0;flex:1 1 150px}
.ra-meta-box .tag{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ra-grid{display:grid;grid-template-columns:minmax(180px,var(--ra-left,255px)) 12px minmax(280px,1fr) 12px minmax(260px,var(--ra-right,340px));gap:0;align-items:stretch}
.ra-grid.no-out{grid-template-columns:minmax(280px,1fr) 12px minmax(260px,var(--ra-right,340px))}
.ra-grid.no-iss{grid-template-columns:minmax(180px,var(--ra-left,255px)) 12px minmax(280px,1fr)}
.ra-grid.only-main{grid-template-columns:minmax(0,1fr)}
.ra-grid>*{min-width:0;max-width:100%}
.ra-split-bar{align-self:stretch;min-height:240px;display:flex;align-items:center;justify-content:center;cursor:col-resize;user-select:none;touch-action:none}
.ra-split-bar span{width:4px;height:56px;border-radius:99px;background:var(--bd);transition:background .15s,height .15s,width .15s}
.ra-split-bar:hover span,.ra-split-bar.on span{background:var(--pr);height:84px;width:5px}
@media(max-width:1180px){.ra-grid,.ra-grid.no-out{grid-template-columns:minmax(260px,1fr) 12px minmax(260px,var(--ra-right,330px));row-gap:10px}.ra-grid .ra-col-outline{grid-column:1 / -1}.ra-grid #ra-split-left{display:none!important}.ra-grid.no-iss{grid-template-columns:minmax(0,1fr);row-gap:10px}.ra-grid.no-iss .ra-col-outline{grid-column:auto}.ra-out-list{max-height:220px}}
@media(max-width:860px){.ra-grid,.ra-grid.no-out,.ra-grid.no-iss,.ra-grid.only-main{grid-template-columns:minmax(0,1fr);gap:12px}.ra-grid .ra-col-outline{grid-column:auto}.ra-split-bar{display:none!important}}
.ra-panel{border:1px solid var(--bd);border-radius:12px;background:var(--cd);padding:12px;min-width:0;max-width:100%}
.ra-out-list{display:flex;flex-direction:column;gap:6px;max-height:600px;overflow-y:auto;margin-top:8px}
.ra-out-item{display:flex;align-items:flex-start;gap:8px;padding:8px 9px;border:1px solid var(--bd);border-radius:9px;background:var(--bg);cursor:pointer;text-align:left;width:100%;font:inherit;color:var(--tx)}
.ra-out-item:hover,.ra-out-item.on{border-color:var(--pr);background:rgba(30,58,138,.06)}
.ra-out-idx{flex:none;width:22px;height:22px;border-radius:6px;background:var(--cd);border:1px solid var(--bd);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700}
.ra-out-item.warn .ra-out-idx{background:#fef3c7;color:#b45309;border-color:#f59e0b}
.ra-out-item.err .ra-out-idx{background:#fee2e2;color:#b91c1c;border-color:#ef4444}
.ra-paper-vp{background:#dfe4ed;border:1px solid var(--bd);border-radius:12px;padding:12px;overflow:auto;max-height:680px;min-height:320px;max-width:100%;min-width:0;-webkit-overflow-scrolling:touch}
:root[data-theme="dark"] .ra-paper-vp{background:#0b101b}
@media(prefers-color-scheme:dark){:root:not([data-theme="light"]) .ra-paper-vp{background:#0b101b}}
.ra-a4-stage{margin:0 auto;position:relative;overflow:hidden}
.ra-a4-frame{background:#fff;color:#000;width:210mm;min-width:210mm;min-height:260mm;padding:20mm 20mm 20mm 30mm;font:14pt/1.0 "Times New Roman",Times,serif;box-shadow:0 4px 18px rgba(0,0,0,.18);transform-origin:top left;margin:0;-webkit-text-size-adjust:100%;text-size-adjust:100%;box-sizing:border-box}
.ra-a4-frame.multi{display:flex;flex-direction:column;gap:14px;background:transparent!important;padding:0!important;min-height:0!important;box-shadow:none!important;width:fit-content;min-width:210mm}
.ra-a4-frame.vts-measuring .vts-pg{min-height:0!important}
.ra-a4-frame .vts-pg{cursor:default}
.ra-a4-frame [data-ra-p]{cursor:pointer}
.ra-p-focus{background:#fff7ed!important;outline:2px solid #f97316;border-radius:3px}
.ra-a4-frame .hd{display:grid;grid-template-columns:minmax(0,4121fr) minmax(0,4950fr);gap:0;text-align:center;font-size:13pt;line-height:1.0}
.ra-a4-frame .hd>div{min-width:0;padding:0 5pt;box-sizing:border-box}
.ra-a4-frame p{margin:0;text-align:justify;line-height:1.15}
.ra-a4-frame .ln{border-top:1px solid #000;width:40%;margin:2pt auto}
.ra-ftabs{display:grid;grid-template-columns:repeat(auto-fit,minmax(108px,1fr));gap:6px;margin:8px 0}
.ra-ftab{border:1px solid var(--bd);background:var(--bg);color:var(--tx);padding:6px 6px;border-radius:8px;font-size:11.5px;font-weight:600;cursor:pointer;text-align:center}
.ra-ftab.on{background:#fff7ed;border-color:#f97316;color:#c2410c}
:root[data-theme="dark"] .ra-ftab.on{background:rgba(249,115,22,.16);color:#fdba74}
@media(prefers-color-scheme:dark){:root:not([data-theme="light"]) .ra-ftab.on{background:rgba(249,115,22,.16);color:#fdba74}}
.ra-standby{border:2px dashed var(--bd);border-radius:14px;background:var(--bg);color:var(--tx);padding:28px 18px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:10px}
.ra-standby h3{margin:0;font-size:17px;color:var(--tx)}
.ra-standby p{margin:0;max-width:560px;font-size:13px;line-height:1.5}
.ra-iss-list{display:flex;flex-direction:column;gap:6px;max-height:175px;overflow-y:auto;margin-bottom:10px}
.ra-iss-item{padding:8px 10px;border:1px solid var(--bd);border-radius:9px;background:var(--bg);cursor:pointer;font-size:12.5px}
.ra-iss-item.on{border-color:#f97316;background:rgba(249,115,22,.07)}
.ra-det-box{border:1px solid var(--bd);border-radius:10px;padding:11px;background:var(--bg);font-size:12.5px;line-height:1.5;word-break:break-word}
.ra-det-box h4{margin:4px 0 8px;font-size:14.5px;color:var(--tx)}
.ra-det-sec{margin-top:8px;padding-top:8px;border-top:1px dashed var(--bd)}
.ra-exp-bar{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px}
.ra-exp-bar .btn{width:100%;text-align:center;white-space:nowrap;padding:8px 10px}
.ra-exp-wrap{grid-column:1 / -1;width:100%}
#ra-exp-docx{width:100%;display:flex;align-items:center;justify-content:center;gap:6px}
.ra-exp-pop{top:auto!important;bottom:calc(100% + 6px)!important;left:0!important;right:0!important;min-width:100%!important}
.ra-scan-card{display:grid;grid-template-columns:220px minmax(0,1fr);width:min(760px,95vw);border-radius:18px;overflow:hidden;background:#162032;color:#f1f5f9;box-shadow:0 24px 64px rgba(0,0,0,.5);border:1px solid rgba(148,163,184,.22)}
@media(max-width:680px){.ra-scan-card{grid-template-columns:minmax(0,1fr)}}
.ra-scan-vis{background:radial-gradient(circle at 50% 45%,#22324d 0%,#121a2a 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;gap:14px;position:relative}
.ra-scan-body{padding:24px 26px}
.ra-scan-doc{width:110px;height:142px;border-radius:10px;background:#fff;padding:14px 12px;position:relative;overflow:hidden;box-shadow:0 12px 30px rgba(0,0,0,.35)}
.ra-scan-line{height:8px;border-radius:4px;background:#cbd5e1;margin-bottom:9px}
.ra-scan-beam{position:absolute;left:0;right:0;height:3px;background:linear-gradient(90deg,transparent,#f97316,transparent);box-shadow:0 0 12px #f97316;animation:raBeam 1.2s ease-in-out infinite}
@keyframes raBeam{0%,100%{top:18%}50%{top:82%}}
.ra-scan-steps{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}
@media(max-width:540px){.ra-scan-steps{grid-template-columns:1fr}}
.ra-scan-st{padding:9px 10px;border-radius:10px;border:1px solid rgba(148,163,184,.2);background:rgba(255,255,255,.04);font-size:12.5px;display:flex;align-items:center;gap:8px}
.ra-scan-st.done{border-color:rgba(74,222,128,.45);background:rgba(21,128,61,.16);color:#bbf7d0}
.ra-scan-st.act{border-color:#f97316;background:rgba(249,115,22,.16);color:#fed7aa}
.ra-done-card{width:min(460px,94vw);border-radius:20px;overflow:hidden;background:var(--cd);color:var(--tx);box-shadow:0 24px 64px rgba(0,0,0,.45);text-align:center}
.ra-done-hero{background:linear-gradient(155deg,#0d3b3e 0%,#0b2833 100%);color:#fff;padding:24px 20px 20px;position:relative}
.ra-done-score{font-size:44px;font-weight:900;color:#fde047;line-height:1.05;margin-top:6px}
.ra-done-bars{display:flex;gap:5px;justify-content:center;padding:8px 18px;background:var(--cd);border-radius:999px;margin:-14px auto 12px;width:fit-content;box-shadow:0 4px 12px rgba(0,0,0,.1)}
.ra-done-bars span{width:24px;height:6px;border-radius:99px;background:#10b981}
@media(max-width:640px){.ra-shell{gap:8px}.ra-topbar{padding:8px 10px;gap:8px;flex-direction:column;align-items:stretch}.ra-score-grp{gap:6px}.ra-pill{padding:3px 8px;font-size:11.5px}.ra-topbar .bar{gap:5px}.ra-topbar .btn{padding:6px 9px;font-size:12.5px;white-space:normal;text-align:center}.ra-panel{padding:9px}.ra-paper-vp{padding:6px;max-height:460px;min-height:220px}.ra-out-list{max-height:200px}.ra-iss-list{max-height:200px}.ra-exp-bar .btn{white-space:normal;line-height:1.25;padding:8px}#ra .card>.bar .btn{flex:1 1 auto;text-align:center}.vts-ov{padding:10px;overflow-y:auto}.ra-scan-card,.ra-done-card{max-height:calc(100dvh - 20px);overflow-y:auto}.ra-scan-vis{padding:14px;gap:8px}.ra-scan-doc{width:82px;height:106px;padding:10px 8px}.ra-scan-body{padding:16px}.ra-done-hero{padding:18px 14px 16px}.ra-done-score{font-size:36px}}
.kb-hero{position:relative;overflow:hidden;border-radius:16px;padding:20px 24px;border:1px solid #f0d7b4;background:linear-gradient(125deg,#fff8ef 0%,#fdecd5 62%,#f9e2c4 100%);color:#1e293b;display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:14px}
.kb-hero .mu{color:#475569}
.kb-hero .tag{background:rgba(255,255,255,.86);color:#1e293b;border-color:rgba(180,83,9,.22)}
.kb-eyebrow{font-size:11px;font-weight:800;letter-spacing:.05em;color:#b45309;text-transform:uppercase;margin-bottom:4px}
.kb-hero-art{width:auto;min-width:268px;max-width:100%;height:auto;padding:12px 16px;border-radius:14px;background:rgba(255,255,255,.78);border:1px solid rgba(180,83,9,.22);display:flex;flex-direction:column;align-items:stretch;gap:7px;font-weight:700;color:#1e293b;box-shadow:0 4px 14px rgba(15,23,42,.06);flex:none}
@media(max-width:760px){.kb-hero{flex-direction:column;align-items:stretch}.kb-hero-art{min-width:0;width:100%}}
.kb-art-sub{font-size:11px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#b45309;text-align:center}
.kb-art-pills{display:flex;flex-direction:column;gap:5px}
.kb-art-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:5px 10px;border-radius:8px;font-size:12.5px;white-space:nowrap}
.kb-art-row.nd{background:rgba(30,58,138,.09);color:#1e3a8a;border:1px solid rgba(30,58,138,.2)}
.kb-art-row.hd{background:rgba(166,27,27,.09);color:#a61b1b;border:1px solid rgba(166,27,27,.2)}
.kb-art-row b{font-weight:800}
.kb-art-row span{font-size:11.5px;font-weight:600;opacity:.88}
:root[data-theme="dark"] .kb-hero{border-color:#42331f;background:linear-gradient(125deg,#1c2333 0%,#261f18 100%);color:#f1f5f9}
:root[data-theme="dark"] .kb-hero .mu{color:#cbd5e1}
:root[data-theme="dark"] .kb-hero .tag{background:rgba(15,23,42,.74);color:#e2e8f0;border-color:rgba(251,191,36,.28)}
:root[data-theme="dark"] .kb-eyebrow,:root[data-theme="dark"] .kb-art-sub{color:#fbbf24}
:root[data-theme="dark"] .kb-hero-art{background:rgba(15,23,42,.72);border-color:rgba(251,191,36,.28);color:#f1f5f9}
:root[data-theme="dark"] .kb-art-row.nd{background:rgba(59,130,246,.16);color:#93c5fd;border-color:rgba(147,197,253,.28)}
:root[data-theme="dark"] .kb-art-row.hd{background:rgba(239,68,68,.16);color:#fca5a5;border-color:rgba(252,165,165,.28)}
@media(prefers-color-scheme:dark){
 :root:not([data-theme="light"]) .kb-hero{border-color:#42331f;background:linear-gradient(125deg,#1c2333 0%,#261f18 100%);color:#f1f5f9}
 :root:not([data-theme="light"]) .kb-hero .mu{color:#cbd5e1}
 :root:not([data-theme="light"]) .kb-hero .tag{background:rgba(15,23,42,.74);color:#e2e8f0;border-color:rgba(251,191,36,.28)}
 :root:not([data-theme="light"]) .kb-eyebrow,:root:not([data-theme="light"]) .kb-art-sub{color:#fbbf24}
 :root:not([data-theme="light"]) .kb-hero-art{background:rgba(15,23,42,.72);border-color:rgba(251,191,36,.28);color:#f1f5f9}
 :root:not([data-theme="light"]) .kb-art-row.nd{background:rgba(59,130,246,.16);color:#93c5fd;border-color:rgba(147,197,253,.28)}
 :root:not([data-theme="light"]) .kb-art-row.hd{background:rgba(239,68,68,.16);color:#fca5a5;border-color:rgba(252,165,165,.28)}
}
.kb-filter-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}
.kb-seg{display:inline-flex;flex-wrap:wrap;gap:4px;background:var(--bg);border:1px solid var(--bd);border-radius:10px;padding:4px}
.kb-seg button{border:0;background:transparent;color:var(--mu);padding:6px 11px;border-radius:7px;font:inherit;font-weight:600;font-size:12.5px;cursor:pointer}
.kb-seg button.on{background:var(--cd);color:var(--pr);box-shadow:0 1px 4px rgba(0,0,0,.08)}
:root[data-theme="dark"] .kb-seg button.on{color:#93c5fd}
@media(prefers-color-scheme:dark){:root:not([data-theme="light"]) .kb-seg button.on{color:#93c5fd}}
.kb-layout{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(300px,420px);gap:14px;align-items:start}
@media(max-width:960px){.kb-layout{grid-template-columns:minmax(0,1fr)}}
@media(min-width:961px){#kb.kb-cards,.kb-detail{max-height:calc(100dvh - 156px);overflow-y:auto;overscroll-behavior:contain;scrollbar-gutter:stable}#kb.kb-cards{padding:2px 4px 6px 2px}}
.kb-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.kb-cards.list{grid-template-columns:minmax(0,1fr)}
@media(max-width:640px){.kb-cards{grid-template-columns:minmax(0,1fr)}}
.kb-card{border:1px solid var(--bd);border-radius:12px;padding:13px 14px;background:var(--bg);color:var(--tx);font:inherit;cursor:pointer;text-align:left;transition:border-color .15s,box-shadow .15s;display:flex;flex-direction:column;gap:6px}
.kb-card:hover,.kb-card.on{border-color:#f97316;background:var(--cd);box-shadow:0 6px 18px rgba(15,23,42,.07)}
.kb-card-hd{display:flex;align-items:center;justify-content:space-between;gap:8px}
.kb-card-title{display:flex;align-items:center;gap:8px;font-weight:700;font-size:14px;color:var(--tx)}
.kb-ico{width:28px;height:28px;border-radius:8px;background:rgba(249,115,22,.12);color:#c2410c;display:inline-flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;flex:none}
:root[data-theme="dark"] .kb-ico{background:rgba(249,115,22,.22);color:#fb923c}
@media(prefers-color-scheme:dark){:root:not([data-theme="light"]) .kb-ico{background:rgba(249,115,22,.22);color:#fb923c}}
.kb-detail{border:1px solid var(--bd);border-radius:14px;background:var(--cd);color:var(--tx);padding:16px;position:sticky;top:12px}
.kb-sec{margin-top:12px;padding-top:10px;border-top:1px solid var(--bd)}
.kb-sec-hd{font-size:13px;font-weight:700;color:var(--tx);margin-bottom:8px;display:flex;align-items:center;gap:6px}
.kb-sec-num{color:#ea580c;font-weight:800}
.kb-kv-table{display:flex;flex-direction:column;gap:4px}
.kb-kv-row{display:grid;grid-template-columns:125px minmax(0,1fr);gap:8px;padding:6px 9px;border-radius:8px;background:var(--bg);color:var(--tx);font-size:12.5px}
@media(max-width:480px){.kb-kv-row{grid-template-columns:minmax(0,1fr);gap:2px}}
@media(max-width:640px){.lr,.lr2,.lr3{grid-template-columns:minmax(0,1fr);gap:6px;padding:8px;border:1px solid var(--bd);border-radius:8px;margin:8px 0;background:var(--cd)}.lr button[data-x],.lr2 button[data-x],.lr3 button[data-x]{justify-self:end;width:auto;padding:4px 12px}.hs-fbar{flex-direction:column;align-items:stretch}.soan-org{padding:8px}}
.vts-combo-row{display:flex;align-items:center;gap:6px;margin-top:4px}
.vts-combo-row>*:first-child{flex:1;min-width:0}
.vts-combo-row>.row{display:grid;flex:1;min-width:0;margin-top:0!important}
.vts-combo-btn{flex:none!important;width:auto!important;padding:8px 10px!important;font-size:12px!important;white-space:nowrap}
.vts-combo-ta-hd{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:4px}
.vts-combo-ta-hd select{flex:1;min-width:140px;padding:6px 8px;font-size:12.5px}`;
document.head.appendChild(st);

/* ---------- Đổi tên ---------- */
document.title='Văn thư số thành phố Đà Nẵng';
q('header h1').textContent='Văn thư số thành phố Đà Nẵng';
q('#m-nn').textContent='Khối Chính quyền – NĐ 30/2020/NĐ-CP';
KB.forEach(k=>{k[0]=k[0].replace(/Nhà nước/g,'Chính quyền');k[1]=k[1].replace(/([Kk])hối Nhà nước/g,'$1hối Chính quyền')});

/* ---------- Thông báo giữa màn hình ---------- */
msg=function(t){const e=$('#toast');e.innerHTML='<span id="toast-txt"></span><button type="button" id="toast-x" aria-label="Đóng thông báo">×</button>';e.querySelector('#toast-txt').textContent=t;e.style.display='block';e.onclick=()=>e.style.display='none';e.querySelector('#toast-x').onclick=ev=>{ev.stopPropagation();e.style.display='none'};clearTimeout(window._tt2);window._tt2=setTimeout(()=>e.style.display='none',4500)};

/* ---------- Danh bạ lãnh đạo theo từng khối ---------- */
C.leadersD=C.leadersD||'BÍ THƯ | | T/M ĐẢNG UỶ\nPHÓ BÍ THƯ | | ';
leaders=function(){
 if(mode=='dang')return((C.leadersD||'').split('\n').map(x=>x.split('|').map(s=>s.trim())).filter(a=>a[0]));
 if(typeof getUnitLeadsByOrg==='function'&&typeof findCqOrgByConfig==='function'){
  const curO=findCqOrgByConfig();
  return getUnitLeadsByOrg(curO).map(x=>[String(x.role||'').trim(),String(x.name||'').trim(),String(x.power||'').trim()]).filter(a=>a[0]||a[1]);
 }
 return((C.leaders||'').split('\n').map(x=>x.split('|').map(s=>s.trim())).filter(a=>a[0]));
};

/* ---------- Bọc các hàm dựng văn bản ---------- */
const isQBase=()=>mode=='nn'&&['QC','QyĐ'].includes(S.type);
const isQ=()=>isQBase()&&!S.qcDirect;
const normSignRole=r=>{
 const s=String(r||'').trim();
 if(/^PHÓ\s+GIÁM ĐỐC\s+(?:TRUNG TÂM|SỞ)$/i.test(s))return 'PHÓ GIÁM ĐỐC';
 if(/^GIÁM ĐỐC\s+(?:TRUNG TÂM|SỞ)$/i.test(s))return 'GIÁM ĐỐC';
 return s;
};
const _isMeetingRole=r=>/^(?:CHỦ TỌA|THƯ KÝ)$/i.test(String(r||'').trim());
const _normLdpRole=r=>{
 const s=String(r||'').trim();
 if(/PHÓ/i.test(s))return 'PHÓ TRƯỞNG PHÒNG';
 if(/TRƯỞNG/i.test(s))return 'TRƯỞNG PHÒNG';
 return '';
};
function getPtCenterOrg(){
 const cqNodes=(OT&&Array.isArray(OT.cq))?OT.cq:[];
 const nonRooms=cqNodes.filter(x=>!isRoomNode(cqNodes,x));
 if(typeof S!=='undefined'&&S&&S._ptCenterId){
  if(S._ptCenterId==='__root__')return null;
  const hit=nonRooms.find(x=>x.id===S._ptCenterId);
  if(hit)return hit;
 }
 const curO=(typeof findCqOrgByConfig==='function')?findCqOrgByConfig():null;
 if(curO)return curO;
 return nonRooms.find(x=>x.id==='ttdmst')||nonRooms.find(x=>x.cat==='donvi')||nonRooms[0]||null;
}
function getPtCenterRooms(o){
 if(!o)return [];
 if(o.id==='ttdmst'||/TRUNG TÂM ĐỔI MỚI SÁNG TẠO/i.test(o.n||''))return(typeof getTtRooms==='function')?getTtRooms():[];
 if(o.id==='skhcn'){
  const fromDir=(C.dir&&Array.isArray(C.dir.soDepts)?C.dir.soDepts:[]).filter(x=>x&&(String(x.name||'').trim()||String(x.abbr||'').trim())).map(x=>({name:String(x.name||x.abbr).trim(),abbr:String(x.abbr||'').trim().toUpperCase()}));
  if(fromDir.length)return fromDir;
  const cqNodes=(OT&&Array.isArray(OT.cq))?OT.cq:[];
  return cqNodes.filter(x=>x.p==='skhcn'&&(x.cat==='phong'||x.id.startsWith('skhcn_'))).map(x=>({name:x.s||x.n,abbr:x.a||''}));
 }
 const unitRms=(typeof getUnitRoomsByOrg==='function')?getUnitRoomsByOrg(o):[];
 const cqNodes=(OT&&Array.isArray(OT.cq))?OT.cq:[];
 const childRms=cqNodes.filter(x=>x.p===o.id&&(isRoomNode(cqNodes,x)||x.cat==='phong')).map(x=>({name:x.s||x.n,abbr:x.a||''}));
 const seen=new Set(unitRms.map(r=>r.name.toLowerCase()));
 return [...unitRms,...childRms.filter(r=>!seen.has(r.name.toLowerCase()))];
}
window._vtsIsPtSkOrg=function(){
 const c=getPtCenterOrg();
 return Boolean(c&&c.id==='skhcn');
};
window._vtsGetPtHdr=function(){
 const c=getPtCenterOrg();
 const dvnClean=String((S&&S.dvn)||'').replace(/^Phòng\s+/i,'').trim();
 const rmUpper=dvnClean?(/^(?:PHÒNG|VĂN PHÒNG|TRUNG TÂM|BAN|CHI CỤC|THANH TRA)\b/i.test(dvnClean)?dvnClean.toUpperCase():('PHÒNG '+dvnClean.toUpperCase())):'';
 if(typeof S!=='undefined'&&S&&S._ptCenterId==='__root__'){
  return{p:'',o:rmUpper||(C.nO||'PHÒNG …')};
 }
 if(!c)return{p:C.nP||'',o:rmUpper||'PHÒNG …'};
 const pTxt=String(c.f||c.n||'').replace(/^ỦY BAN NHÂN DÂN\s+(THÀNH PHỐ ĐÀ NẴNG)$/i,'UBND $1');
 return{p:pTxt,o:rmUpper||'PHÒNG …'};
};
window._vtsGetPtRoomAbbr=function(){
 const dvnRaw=String((S&&S.dvn)||'').trim();
 if(!dvnRaw)return '';
 const dvnClean=dvnRaw.replace(/^Phòng\s+/i,'').trim().toLowerCase();
 const pools=[
  ...getPtCenterRooms(getPtCenterOrg()),
  ...(typeof getTtRooms==='function'?getTtRooms():[]),
  ...((C.dir&&Array.isArray(C.dir.soDepts))?C.dir.soDepts.map(x=>({name:String(x.name||'').trim(),abbr:String(x.abbr||'').trim().toUpperCase()})):[])
 ];
 if(C.dir&&C.dir.unitRooms){
  Object.values(C.dir.unitRooms).forEach(arr=>{
   if(Array.isArray(arr))arr.forEach(x=>{if(x&&x.name)pools.push({name:String(x.name).trim(),abbr:String(x.abbr||'').trim().toUpperCase()})});
  });
 }
 const hit=pools.find(r=>r&&r.abbr&&String(r.name||'').replace(/^Phòng\s+/i,'').trim().toLowerCase()===dvnClean);
 if(hit&&hit.abbr)return String(hit.abbr).trim().toUpperCase();
 const words=dvnRaw.replace(/^Phòng\s+/i,'').replace(/[-–,&/]+/g,' ').split(/\s+/).filter(w=>w&&!/^(?:và|của|tại)$/i.test(w));
 return words.map(w=>w.charAt(0)).join('').toUpperCase()||(S&&S.dv?String(S.dv).trim().toUpperCase():'');
};
window._vtsResolvePtDeptHdr=function(p){
 const raw=String(p||'').trim().replace(/^Ý\s+KIẾN(?:\s+PHÒNG)?\s+/i,'').trim();
 if(!raw)return '';
 const clean=raw.replace(/^Phòng\s+/i,'').trim().toLowerCase();
 const curO=getPtCenterOrg();
 const pools=[
  ...getPtCenterRooms(curO),
  ...(typeof getTtRooms==='function'?getTtRooms():[]),
  ...((C.dir&&Array.isArray(C.dir.soDepts))?C.dir.soDepts.map(x=>({name:String(x.name||'').trim(),abbr:String(x.abbr||'').trim().toUpperCase()})):[])
 ];
 if(C.dir&&C.dir.unitRooms){
  Object.values(C.dir.unitRooms).forEach(arr=>{
   if(Array.isArray(arr))arr.forEach(x=>{if(x&&x.name)pools.push({name:String(x.name).trim(),abbr:String(x.abbr||'').trim().toUpperCase()})});
  });
 }
 const hit=pools.find(r=>{
  if(!r)return false;
  const rn=String(r.name||'').replace(/^Phòng\s+/i,'').trim().toLowerCase();
  const ra=String(r.abbr||'').trim().toLowerCase();
  return (rn&&rn===clean)||(ra&&ra===clean);
 });
 if(hit&&hit.abbr){
  const ab=String(hit.abbr).trim().toUpperCase();
  const nmUp=String(hit.name||'').trim().toUpperCase();
  if(/^(?:THANH TRA|TRUNG TÂM|SỞ|BAN|CHI CỤC)(?=\s|$)/.test(nmUp))return nmUp;
  if(/^VĂN\s+PHÒNG(?=\s|$)/.test(nmUp)&&ab==='VP')return nmUp;
  return 'PHÒNG '+ab;
 }
 return '';
};
const _stripActivePtRoomFromPh=()=>{
 if(!S||typeof S.ph!=='string'||!S.ph.trim())return;
 const curDvn=String(S.dvn||'').replace(/^Phòng\s+/i,'').trim().toLowerCase();
 const curAbbr=(typeof window._vtsGetPtRoomAbbr==='function'?window._vtsGetPtRoomAbbr():'').trim().toLowerCase();
 if(!curDvn&&!curAbbr)return;
 const kept=S.ph.split('\n').map(x=>x.trim()).filter(Boolean).filter(line=>{
  const ln=line.replace(/^Phòng\s+/i,'').trim().toLowerCase();
  if(curDvn&&ln===curDvn)return false;
  if(curAbbr&&(ln===curAbbr||line.toLowerCase()==='phòng '+curAbbr))return false;
  return true;
 });
 const nextPh=kept.join('\n');
 if(nextPh!==S.ph)S.ph=nextPh;
};
const _mk=mkTpl;mkTpl=function(k){
 const r=_mk(k);
 if(mode=='dang'&&r.nn)r.nn=r.nn.replace('Lưu Văn phòng.','Lưu VP.');
 if(mode=='nn'&&['QC','QyĐ'].includes(k)){r.nd=r.nd.replace(/^\(Ban hành[^\n]*\n+/,'');r.qcDirect=false}
 if(mode=='nn'&&typeof getUnitLeadsByOrg==='function'&&typeof findCqOrgByConfig==='function'){
  const curO=(k==='PT')?getPtCenterOrg():findCqOrgByConfig();
  const uLeads=getUnitLeadsByOrg(curO);
  const gd=pickDirectorRow(uLeads);
  if(k==='PT'){
   r._ptCenterId=curO?.id||'';
   r.gd=(gd?.name||'').trim();
   r.gdRole='';
   const pgdRow=uLeads.find(x=>isPhoRole(x.role)&&String(x.name||'').trim());
   r.pgd=pgdRow?pgdRow.name.trim():'';
   r.dvn='';
   r.nt='';
   r.ntInfo='';
   r.ntRole='';
   r._ntNoDept=false;
   r.ldp='';
   r.ldpRole='';
   if(r.nd){
    r.nd=r.nd.replace(/^[ \t]*Người trình:.*$/m,'Người trình: …').replace(/^Vậy phòng\s+.*?\s+kính trình/m,'Vậy phòng … kính trình');
   }
  }else if(!['NQ','ĐA'].includes(k)&&TY(k)[3]!=='bb'){
   const curTen=String(S.ten||'').trim();
   const matchedLead=curTen?uLeads.find(x=>String(x.name||'').trim()===curTen):null;
   if(matchedLead){
    r.cv=_isMeetingRole(S.cv)?normSignRole(matchedLead.role||gd?.role||r.cv):(normSignRole(S.cv)||normSignRole(matchedLead.role)||r.cv);
    r.quyen=_isMeetingRole(S.cv)?(matchedLead.power||''):(S.quyen||'');
    r.ten=curTen;
   }else if(gd){r.cv=normSignRole(gd.role||r.cv);r.quyen=gd.power||'';r.ten=(gd.name||'').trim()}
   else{r.ten=''}
  }else if(TY(k)[3]==='bb'){
   const curTen=String(S.ten||'').trim();
   const keptInUnit=curTen&&uLeads.some(x=>String(x.name||'').trim()===curTen);
   if(!keptInUnit)r.ten=(gd?.name||'').trim();
  }
 }else if(k==='PT'){
  r.dvn='';r.nt='';r.ntInfo='';r.ntRole='';r._ntNoDept=false;r.ldp='';r.ldpRole='';
  if(r.nd)r.nd=r.nd.replace(/^[ \t]*Người trình:.*$/m,'Người trình: …').replace(/^Vậy phòng\s+.*?\s+kính trình/m,'Vậy phòng … kính trình');
 }
 return r;
};

const _healNonBbSigner=()=>{
 if(mode!=='nn'||!S||['NQ','ĐA'].includes(S.type)||kind()==='bb'||kind()==='pt')return;
 if(_isMeetingRole(S.cv)){
  const curO=(typeof findCqOrgByConfig==='function')?findCqOrgByConfig():null;
  const uLeads=(typeof getUnitLeadsByOrg==='function')?getUnitLeadsByOrg(curO):[];
  const gd=(typeof pickDirectorRow==='function')?pickDirectorRow(uLeads):null;
  const curTen=String(S.ten||'').trim();
  const matched=curTen?uLeads.find(x=>String(x.name||'').trim()===curTen):null;
  S.cv=normSignRole((matched&&matched.role)||(gd&&gd.role)||'GIÁM ĐỐC');
  if(!S.quyen&&matched&&matched.power)S.quyen=matched.power;
  else if(!S.quyen&&gd&&gd.power)S.quyen=gd.power;
  const cvEl=q('[data-k=cv]');if(cvEl&&cvEl.value!==S.cv)cvEl.value=S.cv;
 }
};
function _vtsDeptWithPrefix(dvnRaw){
 const dClean=String(dvnRaw||'').replace(/^Phòng\s+/i,'').trim();
 if(!dClean)return '';
 return /^(?:Phòng|Văn phòng|Thanh tra|Trung tâm|Ban|Chi cục)\b/i.test(dClean)?dClean:('Phòng '+dClean);
}
function _vtsFormatNtInfo(name,role,dept){
 const nm=String(name||'').trim();if(!nm)return '';
 let r=String(role||'Chuyên viên').trim();
 if(r)r=(r===r.toUpperCase())?r.charAt(0).toUpperCase()+r.slice(1).toLowerCase():r.charAt(0).toUpperCase()+r.slice(1);
 const d=String(dept||'').trim();
 let dPart='';
 if(d){
  const dClean=d.replace(/^Phòng\s+/i,'');
  if(/^Phòng\s+/i.test(d))dPart=/phòng$/i.test(r)?dClean:'phòng '+dClean;
  else dPart=d;
 }
 const tail=[r,dPart].filter(Boolean).join(' ');
 const out=tail?`${nm} - ${tail}`:nm;
 return out?(out.replace(/\.+$/,'')+'.'):'';
}
const _b=build;build=function(){let m;
 _healNonBbSigner();
 if(isQBase()){const t=S.type,dir=!!S.qcDirect;S.type='KH';try{m=_b()}finally{S.type=t}
  m.B[0].rs[0].x=name(t).toUpperCase();
  const qA=C.nA?'-'+C.nA:'';
  if(dir){const ab=TY(t)[2];m.L=m.L.map(o=>o.so?{...o,x:'Số:'+(S.so?' '+S.so:NB.repeat(14))+'/'+ab+qA}:o)}
  else{m.L=m.L.filter(o=>!o.so);
   const ri=m.B.findIndex(b=>b.rule);
   m.B.splice(ri+1,0,{rs:[{x:'Ban hành kèm theo Quyết định số'+NB.repeat(10)+'/QĐ'+qA,i:1}],al:'c',noSp:1,bf:0,af:0});
   if(m.B[ri+2]&&!m.B[ri+2].sp)m.B.splice(ri+2,0,{sp:1,sz:14});
   m.F={k:'none'}}
  m.plain=false}
 else m=_b();
 if(mode=='nn'&&m.F&&m.F.k!='pt'&&m.F.k!='none'&&m.F.c)m.F.c=normSignRole(m.F.c);
 if(mode=='nn'&&kind()=='bb'&&m.F.k=='bb')m.F.nr=[];
 if(kind()=='pt'){m.B=m.B.filter(b=>!b.rule);const sp={sp:1,sz:14};
  const ki=m.B.findIndex(b=>b.rs&&/^Kính gửi/.test(b.rs[0].x));
  if(ki>-1){if(ki>0)m.B[ki-1].af=0;m.B.splice(ki,0,sp)}
  const ni=m.B.findIndex(b=>b.rs&&/^[ \t]*Người trình/.test(b.rs[0].x));
  if(ni>-1){
   m.B[ni].noBf=true;m.B[ni].af=0;
   const ntNm=String(S.nt||'').trim();
   if(ntNm){
    const deptForNt=S._ntNoDept?'':_vtsDeptWithPrefix(S.dvn);
    const ntTxt=_vtsFormatNtInfo(ntNm,S.ntRole||'Chuyên viên',deptForNt);
    if(ntTxt){
     const ntClean=ntTxt.replace(/\.+$/,'');
     const lastRun=m.B[ni].rs[m.B[ni].rs.length-1];
     const hasEnd=lastRun&&typeof lastRun.x==='string'&&/\.\s*\/\.\s*$/.test(lastRun.x);
     m.B[ni].rs=[{x:'Người trình:',b:1},{x:' '+ntClean+(hasEnd?'./.':'.')}];
    }
   }
  }
  if(!String(S.dvn||'').trim()){
   m.B.forEach(b=>{
    if(b.rs&&b.rs[0]&&typeof b.rs[0].x==='string'&&/^Vậy phòng\s+/.test(b.rs[0].x)){
     b.rs[0].x=`Vậy phòng … kính trình ${S.kg||'Lãnh đạo'} xem xét, phê duyệt.`+(b.rs[0].x.endsWith('./.')?'./.':'');
    }
   });
  }}
 return m};

const _r=render;render=function(){_r();
 if(kind()=='bb'){const pEl=$('#paper');const host=pEl.classList.contains('multi')?(pEl.querySelector('.vts-pg:last-child')||pEl):pEl;const l=host.lastElementChild;if(l&&/Nơi nhận/.test(l.textContent))l.remove()}};

const _dx=docXml;docXml=function(){let x=_dx();
 if(kind()=='bb')x=x.replace(/<w:p>(?:(?!<w:p>).)*?Nơi nhận:<\/w:t><\/w:r><\/w:p>/s,'');
 return x};

const _ck=check;check=function(t){
 return _ck(t).filter(r=>!(kind()=='bb'&&/Thiếu Nơi nhận/.test(r[1]))&&!(isQBase()&&/kèm theo Quyết định/.test(r[1]))&&!(['TB','QC','QyĐ','BC','KH'].includes(S.type)&&/Kính gửi/.test(r[1]))&&!(isQ()&&(/Thiếu chức vụ hoặc họ tên/.test(r[1])||/Thiếu Nơi nhận/.test(r[1])||/chữ viết tắt phòng soạn thảo/.test(r[1])))).map(r=>[r[0],r[1].replace(/([Kk])hối Nhà nước/g,'$1hối Chính quyền')]);
};

let syncSoanOrg=()=>{},syncDvPicker=()=>{};
const _v=vis;vis=function(){_v();
 const kd=kind(),hideSo=(noSo()&&!S.qcDirect)||S.type==='ĐA',isNq=mode==='nn'&&S.type==='NQ';
 const fSo=q('#f-so'),fQcd=q('#f-qcd'),soanOrg=q('#soan-org'),fDv=q('#f-dv'),fCc=q('#f-cc'),fKg=q('#f-kg');
 if(fSo)fSo.style.display=hideSo?'none':'';
 if(fQcd)fQcd.style.display=isQBase()?'':'none';
 if(fDv)fDv.style.display=(mode==='nn'&&kd!=='pt'&&!isNq&&S.type!=='ĐA'&&!['QC','QyĐ'].includes(S.type))?'':'none';
 if(fCc&&(S.type==='CV'||S.type==='TB'||S.type==='BC'||S.type==='TTr'||kd=='pt'||S.type==='ĐA'||isQBase()))fCc.style.display='none';
 if(fKg&&['TB','QC','QyĐ','BC','KH'].includes(S.type))fKg.style.display='none';
 if(soanOrg)soanOrg.style.display=isNq?'none':'';
 if(kd=='bb'||isQ()||S.type==='ĐA'||isNq)$('#f-nn').style.display='none';
 if(isQ()||S.type==='ĐA')$('#f-sg').style.display='none';
 const isSkhcnOrg=mode==='nn'&&(/^SỞ KHOA HỌC VÀ CÔNG NGHỆ/i.test(String(C.nO||'').trim())||(typeof findCqOrgByConfig==='function'&&findCqOrgByConfig()?.id==='skhcn'));
 const dvLb=q('#f-dv label');if(dvLb)dvLb.textContent=isSkhcnOrg?'Chọn đơn vị soạn thảo':'Chọn phòng soạn';
 if(typeof fillLead==='function')fillLead();
 syncSoanOrg();if(typeof fillPtPickers==='function')fillPtPickers();syncDvPicker()};

const rsByMode={nn:{rs:'',res:''},dang:{rs:'',res:''}};
const _sm=setMode;setMode=function(m){const prev=mode,ch=m!=prev;
 if(ch&&q('#rs')){rsByMode[prev]={rs:q('#rs').value,res:q('#res')?q('#res').innerHTML:''}}
 _sm(m);$('#mtag').textContent=m=='nn'?'Khối Chính quyền – NĐ 30/2020/NĐ-CP':'Khối Đảng – HD 05-HD/VPTW';fillLead();
 if(typeof syncSoanOrg==='function')syncSoanOrg();
 if(typeof fillPtPickers==='function')fillPtPickers();
 if(ch){
  if(q('#rs')){const st=rsByMode[m]||{rs:'',res:''};q('#rs').value=st.rs;if(q('#res'))q('#res').innerHTML=st.res;if(!st.rs.trim()&&typeof window._vtsResetReview==='function')window._vtsResetReview()}
  if(q('#ai-out'))q('#ai-out').style.display='none';if(q('#ai-err'))q('#ai-err').innerHTML='';
  if(typeof syncModeFilters==='function')syncModeFilters(m);
  sync();render();
 }};

/* ---------- In / Lưu PDF (mở cửa sổ riêng) ---------- */
$('#print').onclick=()=>{const w=window.open('','_blank');
 if(!w){try{window.print()}catch(e){msg('Trình duyệt chặn cửa sổ in – hãy cho phép cửa sổ bật lên rồi bấm lại.')}return}
 const pEl=$('#paper'),hasMulti=pEl.classList.contains('multi');
 w.document.write('<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>'+esc(S.ty||'Văn bản')+'</title><style>@page{size:A4;margin:20mm 20mm 20mm 30mm}@page landPage{size:A4 landscape;margin:20mm 20mm 20mm 25mm}body{margin:0;font:14pt/1.0 "Times New Roman",Times,serif;color:#000}.hd{display:grid;grid-template-columns:minmax(0,3930fr) minmax(0,5141fr);gap:0;text-align:center;font-size:13pt;line-height:1.0}.hd>div{min-width:0;padding:0 2pt;box-sizing:border-box}p{margin:0;text-align:justify;line-height:1.0}.ln{border-top:1px solid #000;margin:2pt auto}.vts-doc-tbl{width:100%;border-collapse:collapse;margin:6pt 0;font-size:13pt;line-height:1.25}.vts-doc-tbl th,.vts-doc-tbl td{border:1px solid #000;padding:4pt 6pt;vertical-align:top;text-align:left}.vts-doc-tbl th{font-weight:bold;text-align:center}.vts-pg{position:relative;padding:0!important;width:auto!important;min-width:0!important;min-height:0!important;box-shadow:none!important}.vts-pg::before{display:none!important}.vts-pg[data-sec-pg]::after{content:attr(data-sec-pg);position:absolute;top:-11mm;left:50%;transform:translateX(-50%);font:13pt/1 "Times New Roman",Times,serif;color:#000}.vts-pg[data-sec-start="1"]:not(:first-child){page-break-before:always;break-before:page}.vts-pg.land{page:landPage}</style></head><body>'+pEl.innerHTML+'</body></html>');
 w.document.close();w.focus();setTimeout(()=>{w.print()},500);msg('Đã mở cửa sổ in – chọn “Lưu dưới dạng PDF” để lưu.')};

/* ---------- Danh mục đơn vị phân cấp ---------- */
const mk=(id,n,p,a,f,s,cat)=>({id,n,p,a:a||'',f:f||n,s:s||'',cat:cat||''});
const _orgSlug=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');
const SO=[['skhcn','SỞ KHOA HỌC VÀ CÔNG NGHỆ','SKHCN'],['snv','SỞ NỘI VỤ','SNV'],['stp','SỞ TƯ PHÁP','STP'],['stc','SỞ TÀI CHÍNH','STC'],['sct','SỞ CÔNG THƯƠNG','SCT'],['sxd','SỞ XÂY DỰNG','SXD'],['snn','SỞ NÔNG NGHIỆP VÀ MÔI TRƯỜNG','SNNMT'],['sgd','SỞ GIÁO DỤC VÀ ĐÀO TẠO','SGDĐT'],['syt','SỞ Y TẾ','SYT'],['svh','SỞ VĂN HÓA, THỂ THAO VÀ DU LỊCH','SVHTTDL'],['sdt','SỞ DÂN TỘC VÀ TÔN GIÁO','SDTTG'],['sng','SỞ NGOẠI VỤ','SNGV']];
const PHUONG_DN=['An Hải','An Khê','An Thắng','Bàn Thạch','Cẩm Lệ','Điện Bàn','Điện Bàn Bắc','Điện Bàn Đông','Hải Châu','Hải Vân','Hòa Cường','Hòa Khánh','Hòa Xuân','Hội An','Hội An Đông','Hội An Tây','Hương Trà','Liên Chiểu','Ngũ Hành Sơn','Quảng Phú','Sơn Trà','Tam Kỳ','Thanh Khê'];
const DAC_KHU_DN=['Hoàng Sa'];
const XA_DN=['Avương','Bà Nà','Bến Giằng','Bến Hiên','Chiên Đàn','Đại Lộc','Đắc Pring','Điện Bàn Tây','Đồng Dương','Đông Giang','Đức Phú','Duy Nghĩa','Duy Xuyên','Gò Nổi','Hà Nha','Hiệp Đức','Hòa Tiến','Hòa Vang','Hùng Sơn','Khâm Đức','La Dêê','La Êê','Lãnh Ngọc','Nam Giang','Nam Phước','Nam Trà My','Nông Sơn','Núi Thành','Phú Ninh','Phú Thuận','Phước Chánh','Phước Hiệp','Phước Năng','Phước Thành','Phước Trà','Quế Phước','Quế Sơn','Quế Sơn Trung','Sơn Cẩm Hà','Sông Kôn','Sông Vàng','Tam Anh','Tam Hải','Tam Mỹ','Tam Xuân','Tân Hiệp','Tây Giang','Tây Hồ','Thăng An','Thăng Bình','Thăng Điền','Thăng Phú','Thăng Trường','Thạnh Bình','Thạnh Mỹ','Thu Bồn','Thượng Đức','Tiên Phước','Trà Đốc','Trà Giáp','Trà Leng','Trà Liên','Trà Linh','Trà My','Trà Tân','Trà Tập','Trà Vân','Việt An','Vu Gia','Xuân Phú'];
const SKHCN_PHONG=[
 mk('skhcn_vp','VĂN PHÒNG SỞ','skhcn','VP','VĂN PHÒNG SỞ KHOA HỌC VÀ CÔNG NGHỆ','Văn phòng Sở Khoa học và Công nghệ thành phố Đà Nẵng','phong'),
 mk('skhcn_khtc','PHÒNG KẾ HOẠCH - TÀI CHÍNH','skhcn','KHTC','PHÒNG KẾ HOẠCH - TÀI CHÍNH','Phòng Kế hoạch - Tài chính','phong'),
 mk('skhcn_khshtt','PHÒNG KHOA HỌC VÀ SỞ HỮU TRÍ TUỆ','skhcn','KHSHTT','PHÒNG KHOA HỌC VÀ SỞ HỮU TRÍ TUỆ','Phòng Khoa học và Sở hữu trí tuệ','phong'),
 mk('skhcn_ptcn','PHÒNG PHÁT TRIỂN CÔNG NGHỆ VÀ ĐỔI MỚI SÁNG TẠO','skhcn','PTCN','PHÒNG PHÁT TRIỂN CÔNG NGHỆ VÀ ĐỔI MỚI SÁNG TẠO','Phòng Phát triển Công nghệ và Đổi mới sáng tạo','phong'),
 mk('skhcn_hts','PHÒNG HẠ TẦNG SỐ','skhcn','HTS','PHÒNG HẠ TẦNG SỐ','Phòng Hạ tầng số','phong'),
 mk('skhcn_cntt','PHÒNG CÔNG NGHỆ THÔNG TIN','skhcn','CNTT','PHÒNG CÔNG NGHỆ THÔNG TIN','Phòng Công nghệ thông tin','phong'),
 mk('skhcn_tcdlcl','PHÒNG TIÊU CHUẨN ĐO LƯỜNG CHẤT LƯỢNG','skhcn','TCDLCL','PHÒNG TIÊU CHUẨN ĐO LƯỜNG CHẤT LƯỢNG','Phòng Tiêu chuẩn đo lường chất lượng','phong')
];
const SKHCN_DONVI=[
 mk('ttdmst','TRUNG TÂM ĐỔI MỚI SÁNG TẠO','skhcn','TTĐMST','TRUNG TÂM ĐỔI MỚI SÁNG TẠO ĐÀ NẴNG','Trung tâm Đổi mới sáng tạo Đà Nẵng','donvi'),
 mk('dds','TRUNG TÂM CHUYỂN ĐỔI SỐ VÀ CÔNG NGHỆ CHIẾN LƯỢC','skhcn','DDS','TRUNG TÂM CHUYỂN ĐỔI SỐ VÀ CÔNG NGHỆ CHIẾN LƯỢC','Trung tâm Chuyển đổi số và Công nghệ chiến lược','donvi'),
 mk('ttud','TRUNG TÂM ỨNG DỤNG KHOA HỌC CÔNG NGHỆ VÀ TIÊU CHUẨN ĐO LƯỜNG CHẤT LƯỢNG','skhcn','','TRUNG TÂM ỨNG DỤNG KHOA HỌC CÔNG NGHỆ VÀ TIÊU CHUẨN ĐO LƯỜNG CHẤT LƯỢNG','Trung tâm Ứng dụng khoa học công nghệ và Tiêu chuẩn Đo lường Chất lượng','donvi'),
 mk('ttgs','TRUNG TÂM THÔNG TIN VÀ GIÁM SÁT, ĐIỀU HÀNH THÔNG MINH','skhcn','TTGSĐHTM','TRUNG TÂM THÔNG TIN VÀ GIÁM SÁT, ĐIỀU HÀNH THÔNG MINH','Trung tâm Thông tin và giám sát, điều hành thông minh','donvi')
];
const DEF={cq:[mk('ub','ỦY BAN NHÂN DÂN THÀNH PHỐ ĐÀ NẴNG','','UBND','UBND THÀNH PHỐ ĐÀ NẴNG','Ủy ban nhân dân thành phố Đà Nẵng'),
 ...SO.map(s=>mk(s[0],s[1],'ub',s[2],s[1]+' THÀNH PHỐ ĐÀ NẴNG')),
 mk('vpub','VĂN PHÒNG ỦY BAN NHÂN DÂN THÀNH PHỐ','ub','VP','VĂN PHÒNG UBND THÀNH PHỐ ĐÀ NẴNG'),mk('tt','THANH TRA THÀNH PHỐ','ub','TTr','THANH TRA THÀNH PHỐ ĐÀ NẴNG'),
 mk('bql','BAN QUẢN LÝ KHU CÔNG NGHỆ CAO VÀ CÁC KHU CÔNG NGHIỆP','ub','BQL','BAN QUẢN LÝ KHU CÔNG NGHỆ CAO VÀ CÁC KHU CÔNG NGHIỆP ĐÀ NẴNG'),
 mk('bqlcl','BAN QUẢN LÝ KHU KINH TẾ MỞ CHU LAI','ub','BQLKKT','BAN QUẢN LÝ KHU KINH TẾ MỞ CHU LAI THÀNH PHỐ ĐÀ NẴNG'),
 ...SKHCN_PHONG,
 ...SKHCN_DONVI,
 ...PHUONG_DN.map(nm=>mk('ubp_'+_orgSlug(nm),'ỦY BAN NHÂN DÂN PHƯỜNG '+nm.toUpperCase(),'','UBND','UBND PHƯỜNG '+nm.toUpperCase(),'Ủy ban nhân dân phường '+nm)),
 ...DAC_KHU_DN.map(nm=>mk('ubdk_'+_orgSlug(nm),'ỦY BAN NHÂN DÂN ĐẶC KHU '+nm.toUpperCase(),'','UBND','UBND ĐẶC KHU '+nm.toUpperCase(),'Ủy ban nhân dân đặc khu '+nm)),
 ...XA_DN.map(nm=>mk('ubx_'+_orgSlug(nm),'ỦY BAN NHÂN DÂN XÃ '+nm.toUpperCase(),'','UBND','UBND XÃ '+nm.toUpperCase(),'Ủy ban nhân dân xã '+nm))],
 dang:[mk('tu','THÀNH UỶ ĐÀ NẴNG',''),
 mk('du1','ĐẢNG UỶ SỞ KHOA HỌC VÀ CÔNG NGHỆ','tu','ĐU'),mk('db_skhcn','ĐẢNG BỘ SỞ KHOA HỌC VÀ CÔNG NGHỆ','tu','ĐB','ĐẢNG BỘ SỞ KHOA HỌC VÀ CÔNG NGHỆ'),mk('du2','ĐẢNG UỶ UBND THÀNH PHỐ ĐÀ NẴNG','tu','ĐU'),
 mk('b1','VĂN PHÒNG THÀNH UỶ','tu','VPTU'),mk('b2','BAN TỔ CHỨC THÀNH UỶ','tu','BTCTU'),mk('b3','UỶ BAN KIỂM TRA THÀNH UỶ','tu','UBKTTU'),mk('b4','BAN TUYÊN GIÁO VÀ DÂN VẬN THÀNH UỶ','tu','BTGDVTU'),
 mk('ubkt_skhcn','UỶ BAN KIỂM TRA','db_skhcn','UBKTĐU','UỶ BAN KIỂM TRA'),mk('ubkt_du1','UỶ BAN KIỂM TRA','du1','UBKTĐU','UỶ BAN KIỂM TRA'),
 mk('cb1','CHI BỘ TRUNG TÂM ĐỔI MỚI SÁNG TẠO','du1','CB','CHI BỘ TRUNG TÂM ĐỔI MỚI SÁNG TẠO')]};
const OT=ls.g('vts-org',null)||JSON.parse(JSON.stringify(DEF));
const isSohRoomNode=x=>x&&(x.cat==='phong'||/^skhcn_/.test(String(x.id||'')));
const isRoomNode=(nodes,x)=>(/^PHÒNG\b/i.test(x.n)&&(x.p==='ttdmst'||['qttc','pthst','tttk','cnsh','vmbd','pttt'].includes(x.id)))||isSohRoomNode(x);
(function migrateOrg(){
 if(!OT||!Array.isArray(OT.cq))return;
 if(!Array.isArray(OT.dang))OT.dang=JSON.parse(JSON.stringify(DEF.dang));
 let dirty=false;
 const beforeLen=OT.cq.length;
 OT.cq=OT.cq.filter(x=>!isRoomNode(OT.cq,x)&&x.p!=='ttdmst');
 if(OT.cq.length!==beforeLen)dirty=true;
 if(!OT._v7){
  const upsert=(arr,item)=>{if(isSohRoomNode(item))return;const cur=arr.find(x=>x.id==item.id);if(!cur){arr.push(JSON.parse(JSON.stringify(item)));dirty=true}else if(!cur.custom&&!cur.localEdited&&(cur.n!=item.n||cur.p!=item.p||cur.f!=item.f||cur.s!=item.s||cur.a!=item.a||cur.cat!=item.cat)){Object.assign(cur,item);dirty=true}};
  DEF.cq.forEach(item=>upsert(OT.cq,item));
  DEF.dang.forEach(item=>upsert(OT.dang,item));
  OT._v2=1;OT._v3=1;OT._v4=1;OT._v5=1;OT._v6=1;OT._v7=1;dirty=true;
 }
 if(dirty)ls.s('vts-org',OT);
 if(C.nP==='ỦY BAN NHÂN DÂN THÀNH PHỐ ĐÀ NẴNG'){C.nP='UBND THÀNH PHỐ ĐÀ NẴNG';const e=q('[data-c=nP]');if(e)e.value=C.nP}
 if(C.nO==='UBND THÀNH PHỐ ĐÀ NẴNG'&&!C.nP){C.nO='ỦY BAN NHÂN DÂN THÀNH PHỐ ĐÀ NẴNG';const e=q('[data-c=nO]');if(e)e.value=C.nO}
 if(C.nO=='TRUNG TÂM ĐỔI MỚI SÁNG TẠO ĐÀ NẴNG'){C.nO='TRUNG TÂM ĐỔI MỚI SÁNG TẠO';const e=q('[data-c=nO]');if(e)e.value=C.nO}
 const soRoomMatch=SKHCN_PHONG.find(r=>r.n===(C.nO||'').toUpperCase());
 if(soRoomMatch){
  C.nP='UBND THÀNH PHỐ ĐÀ NẴNG';
  C.nO='SỞ KHOA HỌC VÀ CÔNG NGHỆ';
  C.nA='SKHCN';
  C.nOn='Sở Khoa học và Công nghệ thành phố Đà Nẵng';
  C.dv=soRoomMatch.a||C.dv;
  ['nP','nO','nA','nOn','dv'].forEach(k=>{const e=q('[data-c='+k+']');if(e)e.value=C[k]});
 }
 const isOldTtRoom=/^PHÒNG\s+(?:THÔNG TIN - THỐNG KÊ|QUẢN TRỊ - TÀI CHÍNH|PHÁT TRIỂN HỆ SINH THÁI|CÔNG NGHỆ SINH HỌC|VI MẠCH|PHÁT TRIỂN THỊ TRƯỜNG)/i.test(C.nO||'');
 if(C.nP==='TRUNG TÂM ĐỔI MỚI SÁNG TẠO'||C.nP==='TRUNG TÂM ĐỔI MỚI SÁNG TẠO ĐÀ NẴNG'||isOldTtRoom){
  C.nP='SỞ KHOA HỌC VÀ CÔNG NGHỆ THÀNH PHỐ ĐÀ NẴNG';
  C.nO='TRUNG TÂM ĐỔI MỚI SÁNG TẠO';
  C.nA='TTĐMST';
  C.nOn='Trung tâm Đổi mới sáng tạo Đà Nẵng';
  ['nP','nO','nA','nOn'].forEach(k=>{const e=q('[data-c='+k+']');if(e)e.value=C[k]});
 }else if(C.nO==='TRUNG TÂM ĐỔI MỚI SÁNG TẠO'&&['TTTK','PTHST','QTTC','CNSH','VMBD','PTTT'].includes(C.nA)){
  C.nA='TTĐMST';const e=q('[data-c=nA]');if(e)e.value=C.nA;
 }
})();

const card=q('#cf .card'),kids=[...card.children],fi=t=>kids.findIndex(e=>e.tagName=='B'&&e.textContent.includes(t));
const ia=fi('Khối Nhà nước'),id_=fi('Khối Đảng'),il=fi('Danh bạ');
const Lc=document.createElement('div'),Rc=document.createElement('div');
kids.slice(ia,id_).forEach(e=>Lc.appendChild(e));kids.slice(id_,il).forEach(e=>Rc.appendChild(e));
Lc.firstElementChild.textContent='Khối Chính quyền';
const g=document.createElement('div');g.className='cfg';g.append(Lc,Rc);card.insertBefore(g,kids[il]);card.style.maxWidth='none';
kids[il].style.display='none';kids[il+1].style.display='none';
const ta=kids[il+2];

function setC(k,v){const e=q('[data-c='+k+']');if(e)e.value=v;C[k]=v}
const sent=s=>{s=s.toLowerCase();return(s[0].toUpperCase()+s.slice(1)).replace(/đà nẵng/g,'Đà Nẵng').replace(/kh&cn/g,'KH&CN')};

const isPhoRole=r=>/(?:PHÓ|P\.?\s*GĐ|PGĐ|P\.?\s*CT)/i.test(String(r||''));
const isGdRole=r=>!isPhoRole(r)&&(/GIÁM\s*ĐỐC|CHỦ\s*TỊCH|CHÁNH|TRƯỞNG|THỦ\s*TRƯỞNG|GĐ/i.test(String(r||''))||!String(r||'').trim());
const _nc=s=>String(s||'').replace(/\s+/g,' ').trim().toUpperCase().replace(/UỶ/g,'ỦY');
function findCqOrgByConfig(){
 const nO=_nc(C.nO),nP=_nc(C.nP);
 const nonRooms=(OT&&Array.isArray(OT.cq)?OT.cq:[]).filter(x=>!isRoomNode(OT.cq,x));
 if(nP){
  const pObj=nonRooms.find(p=>_nc(p.f)===nP||_nc(p.n)===nP);
  if(pObj){
   const child=nonRooms.find(x=>x.p===pObj.id&&(_nc(x.n)===nO||_nc(x.f)===nO));
   if(child)return child;
  }
 }
 return nonRooms.find(x=>_nc(x.n)===nO||_nc(x.f)===nO)||null;
}
function defaultUnitLeadRows(o){
 const up=String(o?.n||'').trim().toUpperCase();
 if(/^ỦY BAN NHÂN DÂN\b/.test(up))return[{role:'CHỦ TỊCH',name:'',power:''},{role:'PHÓ CHỦ TỊCH',name:'',power:'KT. CHỦ TỊCH'}];
 if(/^SỞ\b/.test(up))return[{role:'GIÁM ĐỐC',name:'',power:''},{role:'PHÓ GIÁM ĐỐC',name:'',power:'KT. GIÁM ĐỐC'}];
 if(/^(?:VĂN PHÒNG|THANH TRA)\b/.test(up)){
  const head=up.startsWith('THANH TRA')?'CHÁNH THANH TRA':'CHÁNH VĂN PHÒNG';
  return[{role:head,name:'',power:''},{role:'PHÓ '+head,name:'',power:'KT. '+head}];
 }
 if(/^BAN\b/.test(up))return[{role:'TRƯỞNG BAN',name:'',power:''},{role:'PHÓ TRƯỞNG BAN',name:'',power:'KT. TRƯỞNG BAN'}];
 if(/TRUNG TÂM/i.test(up)||o?.p==='skhcn'||o?.cat==='donvi')return[{role:'GIÁM ĐỐC',name:'',power:''},{role:'PHÓ GIÁM ĐỐC',name:'',power:'KT. GIÁM ĐỐC'}];
 return[{role:'THỦ TRƯỞNG ĐƠN VỊ',name:'',power:''},{role:'PHÓ THỦ TRƯỞNG ĐƠN VỊ',name:'',power:'KT. THỦ TRƯỞNG ĐƠN VỊ'}];
}
function getUnitLeadsByOrg(o){
 if(typeof ensureDir==='function'&&C&&C.dir)ensureDir();
 if(!o)return(C.dir&&Array.isArray(C.dir.ttLead))?C.dir.ttLead:[];
 if(o.id==='skhcn')return(C.dir&&Array.isArray(C.dir.soLead))?C.dir.soLead:[];
 if(o.id==='ttdmst'||/TRUNG TÂM ĐỔI MỚI SÁNG TẠO/i.test(o.n||''))return(C.dir&&Array.isArray(C.dir.ttLead))?C.dir.ttLead:[];
 const map=(C.dir&&C.dir.unitLeads&&typeof C.dir.unitLeads==='object')?C.dir.unitLeads:{};
 if(Array.isArray(map[o.id]))return map[o.id];
 return defaultUnitLeadRows(o);
}
function pickDirectorRow(list){
 if(!Array.isArray(list)||!list.length)return null;
 return list.find(x=>x&&!isPhoRole(x.role)&&(x.role||x.name))||list.find(x=>x&&!isPhoRole(x.role))||list[0];
}
function syncLeaderForSelectedOrg(o){
 if(!o||mode!=='nn')return;
 const uLeads=getUnitLeadsByOrg(o);
 const gd=pickDirectorRow(uLeads);
 const gdName=String(gd?.name||'').trim();
 if(kind()==='pt'){
  S._ptCenterId=o.id||'';
  S.gd=gdName;
  S.pgd='';
  return;
 }
 if(['NQ','ĐA'].includes(S.type))return;
 if(kind()==='bb'){
  S.cv='CHỦ TỌA';S.quyen='';S.ten=gdName;
  return;
 }
 S.cv=normSignRole((gd&&gd.role)?gd.role:(defaultUnitLeadRows(o)[0]?.role||'GIÁM ĐỐC'));
 S.quyen=(gd&&gd.power)?gd.power:'';
 S.ten=gdName;
}
function getUnitRoomsByOrg(o){
 if(!o)return [];
 if(o.id==='ttdmst'||/TRUNG TÂM ĐỔI MỚI SÁNG TẠO/i.test(o.n||''))return getTtRooms();
 if(o.id==='skhcn'){
  return (C.dir&&Array.isArray(C.dir.soDepts)?C.dir.soDepts:[]).filter(x=>x&&(String(x.name||'').trim()||String(x.abbr||'').trim())).map(x=>({name:String(x.name||x.abbr).trim(),abbr:String(x.abbr||'').trim().toUpperCase()}));
 }
 const map=(C.dir&&C.dir.unitRooms&&typeof C.dir.unitRooms==='object')?C.dir.unitRooms:{};
 const list=Array.isArray(map[o.id])?map[o.id]:[];
 const out=[],seen=new Set(),add=(name,abbr)=>{const s=String(name||'').trim();if(!s||seen.has(s.toLowerCase()))return;seen.add(s.toLowerCase());out.push({name:s,abbr:String(abbr||'').trim().toUpperCase()})};
 list.forEach(x=>add(x.name,x.abbr));
 const dMap=(C.dir&&C.dir.unitDepts&&typeof C.dir.unitDepts==='object')?C.dir.unitDepts:{};
 (Array.isArray(dMap[o.id])?dMap[o.id]:[]).forEach(x=>add(x.dept,''));
 const sMap=(C.dir&&C.dir.unitSpecialists&&typeof C.dir.unitSpecialists==='object')?C.dir.unitSpecialists:{};
 (Array.isArray(sMap[o.id])?sMap[o.id]:[]).forEach(x=>add(x.dept,''));
 return out;
}
function getUnitDeptsByOrg(o){
 if(typeof ensureDir==='function'&&C&&C.dir)ensureDir();
 if(!o||o.id==='ttdmst'||/TRUNG TÂM ĐỔI MỚI SÁNG TẠO/i.test(o.n||''))return(C.dir&&Array.isArray(C.dir.ttDepts))?C.dir.ttDepts:[];
 if(o.id==='skhcn'){
  const soHeads=(C.dir&&Array.isArray(C.dir.soDepts)?C.dir.soDepts:[]).filter(x=>String(x.head||'').trim()).map(x=>({
   dept:String(x.name||'').trim(),
   role:/^(?:Văn phòng|Thanh tra)/i.test(String(x.name||'').trim())?'CHÁNH VĂN PHÒNG':'TRƯỞNG PHÒNG',
   name:String(x.head||'').trim()
  }));
  const extraMap=(C.dir&&C.dir.unitDepts&&typeof C.dir.unitDepts==='object')?C.dir.unitDepts:{};
  const extra=Array.isArray(extraMap.skhcn)?extraMap.skhcn.map(x=>({dept:String(x?.dept||''),role:String(x?.role||''),name:String(x?.name||'')})):[];
  const seen=new Set(soHeads.map(x=>(x.dept+'|'+x.name).toLowerCase()));
  return [...soHeads,...extra.filter(x=>x.name.trim()&&!seen.has((x.dept+'|'+x.name).toLowerCase()))];
 }
 const map=(C.dir&&C.dir.unitDepts&&typeof C.dir.unitDepts==='object')?C.dir.unitDepts:{};
 const arr=Array.isArray(map[o.id])?map[o.id]:[];
 return arr.map(x=>({dept:String(x?.dept||''),role:String(x?.role||''),name:String(x?.name||'')}));
}
function getUnitSpecialistsByOrg(o){
 if(typeof ensureDir==='function'&&C&&C.dir)ensureDir();
 if(!o||o.id==='ttdmst'||/TRUNG TÂM ĐỔI MỚI SÁNG TẠO/i.test(o.n||''))return(C.dir&&Array.isArray(C.dir.specialists))?C.dir.specialists:[];
 const map=(C.dir&&C.dir.unitSpecialists&&typeof C.dir.unitSpecialists==='object')?C.dir.unitSpecialists:{};
 const arr=Array.isArray(map[o.id])?map[o.id]:[];
 return arr.map(x=>({dept:String(x?.dept||''),role:String(x?.role||'Chuyên viên'),name:String(x?.name||'')}));
}

function syncDvForSelectedOrg(o){
 if(!o||mode!=='nn')return;
 const applyDv=val=>{
  S.dv=val;setC('dv',val);
  const dvIn=q('[data-k=dv]');if(dvIn)dvIn.value=val;
  if(S.nn&&/^(-\s*Lưu:\s*VT,?)[^\n]*$/m.test(S.nn)){
   S.nn=val?S.nn.replace(/^(-\s*Lưu:\s*VT,?)[^\n]*$/m,`- Lưu: VT, ${val}.${C.drafter?' '+C.drafter:''}`):S.nn.replace(/^(-\s*Lưu:\s*VT,?)[^\n]*$/m,`- Lưu: VT.${C.drafter?' '+C.drafter:''}`);
   const nnIn=q('[data-k=nn]');if(nnIn)nnIn.value=S.nn;
  }
 };
 if(o.id==='skhcn'){
  const soChoices=[
   ...(C.dir?.soDepts||[]).map(x=>String(x.abbr||x.name||'').trim().toUpperCase()),
   ...OT.cq.filter(x=>x.p==='skhcn'&&!isRoomNode(OT.cq,x)).map(x=>String(x.a||x.s||x.n||'').trim().toUpperCase())
  ].filter(Boolean);
  const cur=String(S.dv||'').trim().toUpperCase();
  const nextDv=(cur&&soChoices.includes(cur))?S.dv:(soChoices[0]||'VP');
  if(nextDv!==S.dv)applyDv(nextDv);
 }else if(o.id==='ttdmst'||/TRUNG TÂM ĐỔI MỚI SÁNG TẠO/i.test(o.n||'')){
  const ttAbbrs=getTtRooms().map(r=>String(r.abbr||r.name||'').trim().toUpperCase()).filter(Boolean);
  const cur=String(S.dv||'').trim().toUpperCase();
  const nextDv=(cur&&ttAbbrs.includes(cur))?S.dv:(ttAbbrs[0]||'TTTK');
  if(nextDv!==S.dv)applyDv(nextDv);
 }else{
  const uRooms=getUnitRoomsByOrg(o);
  const uAbbrs=uRooms.map(r=>String(r.abbr||r.name||'').trim().toUpperCase()).filter(Boolean);
  const cur=String(S.dv||'').trim().toUpperCase();
  if(uAbbrs.length){
   const nextDv=(cur&&uAbbrs.includes(cur))?S.dv:(uRooms[0].abbr||uRooms[0].name);
   if(nextDv!==S.dv)applyDv(nextDv);
  }else{
   applyDv('');
  }
 }
}

function applyOrgPair(key,p,o){
 if(key==='cq'){
  setC('nP',p?p.f:'');
  if(o){
   setC('nO',o.n);
   if('a' in o)setC('nA',o.a||'');
   setC('nOn',o.s||sent(o.f||o.n));
   syncDvForSelectedOrg(o);
   syncLeaderForSelectedOrg(o);
   if(o.id&&typeof dirUnitKey!=='undefined'){
    if(o.id!=='skhcn'||(typeof openDirKey!=='undefined'&&(openDirKey==='ttDepts'||openDirKey==='specialists'))){
     dirUnitKey=o.id;
     if(typeof _redrawDir==='function')_redrawDir();
    }
   }
   if(typeof fillLead==='function')fillLead();
   if(typeof fillPtPickers==='function')fillPtPickers();
  }
 }else{
  setC('dP',p?p.f:'');
  if(o){setC('dO',o.n);if('a' in o)setC('dA',o.a||'')}
 }
}

const isProtectedOrgId=id=>['ub','tu'].includes(id)||/^(?:ubp|ubdk|ubx)_/.test(String(id||''));
function buildCqOptGroups(nodes,excludeFn,modeKind,dpFn){
 const avail=nodes.filter(x=>!excludeFn(x));
 const seen=new Set();
 const walkFrom=roots=>{
  const out=[],walk=pid=>{avail.filter(x=>(x.p||'')==pid).forEach(x=>{if(seen.has(x.id))return;seen.add(x.id);out.push(x);if(modeKind==='p')walk(x.id)})};
  roots.forEach(x=>{if(seen.has(x.id))return;seen.add(x.id);out.push(x);if(modeKind==='p')walk(x.id)});
  return out;
 };
 const roots=avail.filter(x=>!x.p);
 const cityRoots=roots.filter(x=>!/^(?:ubp|ubdk|ubx)_/.test(x.id));
 const pRoots=roots.filter(x=>x.id.startsWith('ubp_'));
 const dkRoots=roots.filter(x=>x.id.startsWith('ubdk_'));
 const xRoots=roots.filter(x=>x.id.startsWith('ubx_'));
 const fmt=x=>`<option value="${x.id}">${modeKind==='p'?'– '.repeat(dpFn(x))+esc(x.f):esc(x.n)}${(modeKind!=='p'&&x.a)?' ('+esc(x.a)+')':''}</option>`;
 const grp=(lbl,items)=>items.length?`<optgroup label="${at(lbl)}">${items.map(fmt).join('')}</optgroup>`:'';
 const g1=grp('UBND Thành phố & Sở, Ban, Ngành',walkFrom(cityRoots));
 const g2=grp(`UBND các Phường thuộc TP. Đà Nẵng (${pRoots.length})`,walkFrom(pRoots));
 const g3=grp(`UBND Đặc khu thuộc TP. Đà Nẵng (${dkRoots.length})`,walkFrom(dkRoots));
 const g4=grp(`UBND các Xã thuộc TP. Đà Nẵng (${xRoots.length})`,walkFrom(xRoots));
 const rest=avail.filter(x=>!seen.has(x.id));
 const g5=grp('Đơn vị khác',rest);
 return g1+g2+g3+g4+g5;
}

function buildSubOrgOptions(list,parentId){
 const fmt=x=>`<option value="${x.id}">${esc(x.n)}${x.a?' ('+esc(x.a)+')':''}</option>`;
 if(parentId==='skhcn'){
  const phongs=list.filter(x=>x.cat==='phong'||x.id.startsWith('skhcn_'));
  const donvis=list.filter(x=>!(x.cat==='phong'||x.id.startsWith('skhcn_')));
  let html='';
  if(phongs.length)html+=`<optgroup label="Các phòng thuộc Sở">${phongs.map(fmt).join('')}</optgroup>`;
  if(donvis.length)html+=`<optgroup label="Các đơn vị thuộc Sở">${donvis.map(fmt).join('')}</optgroup>`;
  return html||list.map(fmt).join('');
 }
 return list.map(fmt).join('');
}

function orgUI(box,key,F){const nodes=()=>OT[key],by=i=>nodes().find(x=>x.id==i),dp=x=>x.p&&by(x.p)?1+dp(by(x.p)):0;
 const w=document.createElement('div');
 w.innerHTML='<label class="lb-op">Chọn cơ quan chủ quản</label><select class="op"></select><label class="lb-oo">Chọn cơ quan ban hành</label><div class="org-oo-row"><select class="oo"></select><button type="button" class="btn edit-u" title="Sửa tên/ký hiệu trên thiết bị này">Sửa</button><button type="button" class="btn d del-u" title="Xóa cơ quan ban hành" style="display:none">×</button></div><div class="org-add-wrap"><label style="margin-top:0">Thêm đơn vị cấp dưới cho cơ quan chủ quản đang chọn</label><div class="row"><input class="on" maxlength="120" placeholder="TÊN ĐƠN VỊ (in hoa)"><input class="oa" maxlength="20" placeholder="Viết tắt (nếu có)"></div><div class="bar" style="margin-top:6px"><button type="button" class="btn p save-add-u">Lưu đơn vị mới</button><button type="button" class="btn cancel-add-u">Hủy</button></div></div><div class="bar" style="margin-top:8px"><button type="button" class="btn add-u">+ Thêm đơn vị</button><button type="button" class="btn rst-u">Khôi phục dữ liệu gốc</button></div>';
 box.firstElementChild.after(w);
 const sp=w.querySelector('.op'),so=w.querySelector('.oo'),addWrap=w.querySelector('.org-add-wrap'),bAdd=w.querySelector('.add-u'),bSaveAdd=w.querySelector('.save-add-u'),bCancelAdd=w.querySelector('.cancel-add-u'),bEdit=w.querySelector('.edit-u'),bDel=w.querySelector('.del-u'),bRst=w.querySelector('.rst-u');
 const isRoom=x=>key==='cq'&&isRoomNode(nodes(),x);
 const isExcl=x=>key==='cq'?(isRoom(x)||x.cat==='phong'||x.cat==='donvi'||['ttdmst','dds','ttud','ttgs'].includes(x.id)):(/^CHI BỘ\b/i.test(x.n)||/^U[YỶ]\s+BAN\s+KIỂM\s+TRA$/i.test(x.n)||x.p==='du1'||x.p==='db_skhcn');
 const tree=()=>{const out=[],seen=new Set(),walk=pid=>{nodes().filter(x=>(x.p||'')==pid&&!isExcl(x)).forEach(x=>{if(seen.has(x.id))return;seen.add(x.id);out.push(x);walk(x.id)})};walk('');nodes().filter(x=>!isExcl(x)&&!seen.has(x.id)).forEach(x=>out.push(x));return out};
 const updBtns=()=>{const cur=by(so.value);const hasChild=cur&&nodes().some(c=>c.p===cur.id&&!isRoom(c));const canDel=cur&&!isProtectedOrgId(cur.id)&&!hasChild;bDel.style.display=canDel?'':'none';bEdit.style.display=cur?'':'none'};
 const fillP=()=>{if(key==='cq'){sp.innerHTML='<option value="__root__">Không có (Ban hành trực tiếp)</option>'+buildCqOptGroups(nodes(),isExcl,'p',dp)}else{sp.innerHTML=tree().map(x=>`<option value="${x.id}">${'– '.repeat(dp(x))+esc(x.f)}</option>`).join('')}};
 const fillO=()=>{if(key==='cq'&&sp.value==='__root__'){so.innerHTML=buildCqOptGroups(nodes(),isRoom,'o',dp);updBtns();return}const list=nodes().filter(x=>(sp.value==='__root__'?!x.p:x.p==sp.value)&&!isRoom(x));so.innerHTML=buildSubOrgOptions(list,sp.value)||'<option value="">(chưa có đơn vị cấp dưới – bấm + Thêm đơn vị bên dưới)</option>';updBtns()};
 const apply=()=>{const p=sp.value==='__root__'?null:by(sp.value),o=by(so.value);applyOrgPair(key,p,o);updBtns();if(typeof sync==='function')sync();if(typeof syncSoanOrg==='function')syncSoanOrg();if(typeof syncDvPicker==='function')syncDvPicker();if(typeof fillPtPickers==='function')fillPtPickers();render()};
 const init=()=>{fillP();const nP=_nc(C[F.P]),nO=_nc(C[F.O]);if(key==='cq'&&!nP){sp.value='__root__'}else{const p=nodes().find(x=>!isExcl(x)&&(_nc(x.f)===nP||_nc(x.n)===nP));if(p)sp.value=p.id}fillO();const pool=nodes().filter(x=>(sp.value==='__root__'?!x.p:x.p==sp.value)&&!isRoom(x));const o=pool.find(x=>_nc(x.n)===nO||_nc(x.f)===nO)||(nO?pool.find(x=>_nc(x.n).indexOf(nO)===0):null);if(o)so.value=o.id;updBtns()};
 box._orgSync=init;
 sp.onchange=()=>{if(window._vtsDirty)window._vtsDirty.cf=true;fillO();apply()};
 so.onchange=()=>{if(window._vtsDirty)window._vtsDirty.cf=true;apply()};
 bAdd.onclick=()=>{
  const open=addWrap.style.display==='block';
  addWrap.style.display=open?'none':'block';
  if(!open)setTimeout(()=>w.querySelector('.on')?.focus(),20);
 };
 bCancelAdd.onclick=()=>{addWrap.style.display='none';w.querySelector('.on').value='';w.querySelector('.oa').value=''};
 bSaveAdd.onclick=()=>{
  const n=w.querySelector('.on').value.replace(/\s+/g,' ').trim().toUpperCase();
  const a=w.querySelector('.oa').value.replace(/\s+/g,'').trim().toUpperCase();
  if(n.length<3){msg('Tên đơn vị phải có ít nhất 3 ký tự.');return}
  const pid=sp.value==='__root__'?'':sp.value;
  if(nodes().some(x=>x.p==pid&&x.n==n)){msg('Đơn vị “'+n+'” đã tồn tại trong cơ quan chủ quản này.');return}
  if(nodes().filter(x=>x.custom).length>=30){msg('Tối đa 30 đơn vị tự thêm mỗi khối. Hãy xóa bớt đơn vị không dùng.');return}
  const nid=key+Date.now();
  const item=mk(nid,n,pid,a,'','',pid==='skhcn'?'donvi':'');item.custom=true;
  nodes().push(item);OT[key+'Dirty']=true;ls.s('vts-org',OT);
  if(window._vtsDirty)window._vtsDirty.cf=true;
  fillP();sp.value=pid||'__root__';fillO();so.value=nid;apply();w.querySelector('.on').value='';w.querySelector('.oa').value='';addWrap.style.display='none';msg('Đã thêm đơn vị “'+n+'” trên thiết bị.')};
 bEdit.onclick=()=>{
  const cur=by(so.value);if(!cur)return;
  const ov=q('#vts-modal');if(!ov)return;
  ov.innerHTML=`<div class="vts-dlg" role="dialog" aria-modal="true">
   <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><h3 style="margin:0">Sửa thông tin đơn vị</h3><button type="button" class="btn" id="eu-x">×</button></div>
   <p class="mu" style="margin:0 0 10px;font-size:12.5px">Chỉ áp dụng và lưu trên thiết bị của bạn, không đồng bộ dữ liệu chung của web.</p>
   <label style="margin-top:0">Tên cơ quan ban hành (in hoa)</label><input id="eu-n" maxlength="140" value="${at(cur.n||'')}">
   <label>Ký hiệu viết tắt (để trống nếu không có)</label><input id="eu-a" maxlength="24" value="${at(cur.a||'')}">
   <label>Tên viết thường (dùng trong câu văn bản)</label><input id="eu-s" maxlength="160" value="${at(cur.s||sent(cur.f||cur.n||''))}">
   <div class="bar" style="margin-top:14px;justify-content:flex-end"><button type="button" class="btn" id="eu-no">Hủy</button><button type="button" class="btn p" id="eu-ok">Áp dụng trên thiết bị</button></div>
  </div>`;
  ov.classList.add('on');ov.setAttribute('aria-hidden','false');
  const close=()=>{ov.classList.remove('on');ov.setAttribute('aria-hidden','true');ov.innerHTML=''};
  q('#eu-x').onclick=close;q('#eu-no').onclick=close;ov.onclick=e=>{if(e.target===ov)close()};
  q('#eu-ok').onclick=()=>{
   const nnVal=q('#eu-n').value.replace(/\s+/g,' ').trim().toUpperCase();
   const naVal=q('#eu-a').value.replace(/\s+/g,'').trim().toUpperCase();
   const nsVal=q('#eu-s').value.replace(/\s+/g,' ').trim();
   if(nnVal.length<3){msg('Tên đơn vị phải có ít nhất 3 ký tự.');return}
   cur.n=nnVal;cur.f=nnVal;cur.a=naVal;cur.s=nsVal||sent(nnVal);cur.localEdited=true;
   OT[key+'Dirty']=true;ls.s('vts-org',OT);
   if(window._vtsDirty)window._vtsDirty.cf=true;
   const pid=sp.value,curId=cur.id;fillP();sp.value=pid;fillO();so.value=curId;apply();close();msg('Đã cập nhật đơn vị trên thiết bị.')};
 };
 bDel.onclick=async()=>{
  const cur=by(so.value);if(!cur||isProtectedOrgId(cur.id))return;
  if(nodes().some(c=>c.p===cur.id&&!isRoom(c))){msg('Không thể xóa khi vẫn còn đơn vị cấp dưới trực thuộc.');return}
  if(!(await uiConfirm('Bạn có chắc muốn xóa đơn vị “'+cur.n+'”?','Xác nhận xóa đơn vị')))return;
  OT[key]=nodes().filter(x=>x.id!==cur.id);OT[key+'Dirty']=true;ls.s('vts-org',OT);
  if(window._vtsDirty)window._vtsDirty.cf=true;
  const pid=sp.value;fillP();sp.value=pid;fillO();apply();msg('Đã xóa đơn vị “'+cur.n+'”.')};
 bRst.onclick=async()=>{
  if(!(await uiConfirm('Bạn có chắc muốn khôi phục danh mục đơn vị gốc trên thiết bị?','Xác nhận khôi phục dữ liệu gốc','Khôi phục')))return;
  OT[key]=JSON.parse(JSON.stringify(DEF[key])).filter(x=>key!=='cq'||!isSohRoomNode(x));delete OT[key+'Dirty'];OT._v6=1;ls.s('vts-org',OT);
  if(window._vtsDirty)window._vtsDirty.cf=true;
  init();apply();msg('Đã khôi phục dữ liệu gốc.')};
 init()}

orgUI(Lc,'cq',{P:'nP',O:'nO',A:'nA',N:'nOn'});
orgUI(Rc,'dang',{P:'dP',O:'dO',A:'dA'});

/* ---------- Danh bạ nhân sự & phòng chuyên môn (Chính quyền) ---------- */
const DEF_DIR={
 ttLead:[
  {role:'GIÁM ĐỐC',name:'',power:''},
  {role:'PHÓ GIÁM ĐỐC',name:'',power:'KT. GIÁM ĐỐC'},
  {role:'PHÓ GIÁM ĐỐC',name:'',power:'KT. GIÁM ĐỐC'}
 ],
 ttRooms:[
  {name:'Phòng Thông tin - Thống kê',abbr:'TTTK'},
  {name:'Phòng Quản trị - Tài chính',abbr:'QTTC'},
  {name:'Phòng Phát triển hệ sinh thái đổi mới sáng tạo',abbr:'PTHST'},
  {name:'Phòng Công nghệ sinh học',abbr:'CNSH'},
  {name:'Phòng Vi mạch, bán dẫn và trí tuệ nhân tạo',abbr:'VMBD'},
  {name:'Phòng Phát triển thị trường khoa học và công nghệ',abbr:'PTTT'}
 ],
 ttDepts:[
  {dept:'Phòng Thông tin - Thống kê',role:'TRƯỞNG PHÒNG',name:''},
  {dept:'Phòng Thông tin - Thống kê',role:'PHÓ TRƯỞNG PHÒNG',name:''},
  {dept:'Phòng Quản trị - Tài chính',role:'TRƯỞNG PHÒNG',name:''},
  {dept:'Phòng Phát triển hệ sinh thái đổi mới sáng tạo',role:'TRƯỞNG PHÒNG',name:''},
  {dept:'Phòng Công nghệ sinh học',role:'TRƯỞNG PHÒNG',name:''},
  {dept:'Phòng Vi mạch, bán dẫn và trí tuệ nhân tạo',role:'TRƯỞNG PHÒNG',name:''},
  {dept:'Phòng Phát triển thị trường khoa học và công nghệ',role:'TRƯỞNG PHÒNG',name:''}
 ],
 specialists:[
  {dept:'Phòng Thông tin - Thống kê',role:'Chuyên viên',name:''}
 ],
 soLead:[
  {role:'GIÁM ĐỐC',name:'',power:''},
  {role:'PHÓ GIÁM ĐỐC',name:'',power:'KT. GIÁM ĐỐC'},
  {role:'PHÓ GIÁM ĐỐC',name:'',power:'KT. GIÁM ĐỐC'}
 ],
 soDepts:[
  {name:'Văn phòng Sở',abbr:'VP',head:''},
  {name:'Phòng Kế hoạch - Tài chính',abbr:'KHTC',head:''},
  {name:'Phòng Khoa học và Sở hữu trí tuệ',abbr:'KHSHTT',head:''},
  {name:'Phòng Phát triển Công nghệ và Đổi mới sáng tạo',abbr:'PTCN',head:''},
  {name:'Phòng Hạ tầng số',abbr:'HTS',head:''},
  {name:'Phòng Công nghệ thông tin',abbr:'CNTT',head:''},
  {name:'Phòng Tiêu chuẩn đo lường chất lượng',abbr:'TCDLCL',head:''}
 ],
 unitRooms:{},
 unitLeads:{},
 unitDepts:{},
 unitSpecialists:{}
};
const SO_DEPT_ABBR={'văn phòng sở':'VP','phòng kế hoạch - tài chính':'KHTC','phòng khoa học và sở hữu trí tuệ':'KHSHTT','phòng phát triển công nghệ và đổi mới sáng tạo':'PTCN','phòng hạ tầng số':'HTS','phòng công nghệ thông tin':'CNTT','phòng tiêu chuẩn đo lường chất lượng':'TCDLCL'};
const cloneDir=d=>JSON.parse(JSON.stringify(d));
function ensureDir(){
 const had=C.dir&&typeof C.dir==='object';
 if(!had){
  C.dir=cloneDir(DEF_DIR);
 }
 ['ttLead','ttRooms','ttDepts','specialists','soLead','soDepts'].forEach(k=>{
  if(!Array.isArray(C.dir[k]))C.dir[k]=cloneDir(DEF_DIR[k]);
 });
 const ttHasNames=C.dir.ttLead.some(x=>String(x?.name||'').trim());
 if(!ttHasNames){
  const old=(C.leaders||'').split('\n').map(x=>x.split('|').map(s=>s.trim())).filter(a=>a[0]&&a[1]);
  if(old.length){
   old.forEach(([role,name,power])=>{
    const isPgd=/PHÓ/i.test(role);
    const slot=C.dir.ttLead.find(x=>!String(x?.name||'').trim()&&(/PHÓ/i.test(x.role)===isPgd));
    if(slot){slot.role=normSignRole(role);slot.name=name;if(power)slot.power=power}
    else C.dir.ttLead.push({role:normSignRole(role),name,power:power||''});
   });
  }
 }
 if(!C.dir.unitRooms||typeof C.dir.unitRooms!=='object'||Array.isArray(C.dir.unitRooms))C.dir.unitRooms={};
 Object.keys(C.dir.unitRooms).forEach(uid=>{
  const arr=C.dir.unitRooms[uid];
  C.dir.unitRooms[uid]=Array.isArray(arr)?arr.map(x=>({name:String(x?.name||''),abbr:String(x?.abbr||'').toUpperCase()})):[];
 });
 if(!C.dir.unitLeads||typeof C.dir.unitLeads!=='object'||Array.isArray(C.dir.unitLeads))C.dir.unitLeads={};
 Object.keys(C.dir.unitLeads).forEach(uid=>{
  const arr=C.dir.unitLeads[uid];
  C.dir.unitLeads[uid]=Array.isArray(arr)?arr.map(x=>({role:normSignRole(x?.role||''),name:String(x?.name||''),power:String(x?.power||'')})):[];
 });
 if(!C.dir.unitDepts||typeof C.dir.unitDepts!=='object'||Array.isArray(C.dir.unitDepts))C.dir.unitDepts={};
 Object.keys(C.dir.unitDepts).forEach(uid=>{
  const arr=C.dir.unitDepts[uid];
  C.dir.unitDepts[uid]=Array.isArray(arr)?arr.map(x=>({dept:String(x?.dept||''),role:String(x?.role||''),name:String(x?.name||'')})):[];
 });
 if(!C.dir.unitSpecialists||typeof C.dir.unitSpecialists!=='object'||Array.isArray(C.dir.unitSpecialists))C.dir.unitSpecialists={};
 Object.keys(C.dir.unitSpecialists).forEach(uid=>{
  const arr=C.dir.unitSpecialists[uid];
  C.dir.unitSpecialists[uid]=Array.isArray(arr)?arr.map(x=>({dept:String(x?.dept||''),role:String(x?.role||'Chuyên viên'),name:String(x?.name||'')})):[];
 });
 C.dir.ttLead=C.dir.ttLead.map(x=>({role:normSignRole(x.role||''),name:String(x.name||''),power:String(x.power||'')}));
 C.dir.soLead=C.dir.soLead.map(x=>({role:normSignRole(x.role||''),name:String(x.name||''),power:String(x.power||'')}));
 C.dir.ttRooms=C.dir.ttRooms.map(x=>({name:String(x.name||''),abbr:String(x.abbr||'').toUpperCase()}));
 C.dir.ttDepts=C.dir.ttDepts.map(x=>({dept:String(x.dept||''),role:String(x.role||''),name:String(x.name||'')}));
 C.dir.specialists=C.dir.specialists.map(x=>({dept:String(x.dept||''),role:String(x.role||'Chuyên viên'),name:String(x.name||'')}));
 C.dir.soDepts=C.dir.soDepts.map(x=>{
  const nm=String(x.name||'');
  const abbr=('abbr' in x)?String(x.abbr||'').toUpperCase():(SO_DEPT_ABBR[nm.trim().toLowerCase()]||'');
  return{name:nm,abbr,head:String(x.head||'')};
 });
 const hasLegacySo=C.dir.soDepts.some(x=>/^(?:Phòng Quản lý Khoa học|Phòng Quản lý Công nghệ và Chuyên ngành|Thanh tra Sở)$/i.test(x.name));
 if(hasLegacySo&&C.dir.soDepts.every(x=>!x.head.trim()))C.dir.soDepts=cloneDir(DEF_DIR.soDepts);
}
ensureDir();

function syncDirToLegacy(){
 ensureDir();
 C.leaders=C.dir.ttLead.filter(x=>x.role||x.name).map(x=>[x.role,x.name,x.power].join(' | ')).join('\n');
 ta.value=C.leaders;
}
syncDirToLegacy();

function getTtRooms(){
 ensureDir();
 const out=[],seen=new Set(),add=(name,abbr)=>{const s=String(name||'').trim();if(!s||seen.has(s.toLowerCase()))return;seen.add(s.toLowerCase());out.push({name:s,abbr:String(abbr||'').trim().toUpperCase()})};
 C.dir.ttRooms.forEach(x=>add(x.name,x.abbr));
 C.dir.ttDepts.forEach(x=>add(x.dept,''));
 C.dir.specialists.forEach(x=>add(x.dept,''));
 return out;
}

function syncRoomsToOrg(){
 ensureDir();
 if(typeof syncDvPicker==='function')syncDvPicker();
 if(typeof fillPtPickers==='function')fillPtPickers();
 if(typeof fillLead==='function')fillLead();
}

const DIR_TABS=[
 ['soLead','Lãnh đạo Sở (Giám đốc, Phó Giám đốc)','+ Thêm lãnh đạo Sở','Chức vụ · Họ và tên · Quyền hạn ký (nếu có)'],
 ['ttLead','Lãnh đạo Trung tâm / Đơn vị (theo đơn vị chọn)','+ Thêm lãnh đạo','Chọn trung tâm / đơn vị bên dưới · Chức vụ · Họ và tên · Quyền hạn ký (nếu có)'],
 ['soDepts','Các phòng thuộc Sở','+ Thêm phòng thuộc Sở','Tên phòng thuộc Sở · Ký hiệu phòng (VD: VP, KHTC) · Lãnh đạo phòng (tùy chọn)'],
 ['ttRooms','Các phòng thuộc Trung tâm / Đơn vị (theo đơn vị chọn)','+ Thêm phòng','Chọn trung tâm / đơn vị bên dưới · Tên đầy đủ phòng · Viết tắt ký hiệu (VD: TTTK)'],
 ['ttDepts','Lãnh đạo phòng (theo đơn vị & từng phòng)','+ Thêm trưởng/phó phòng','Chọn trung tâm / đơn vị · Phòng · Chức danh (Trưởng/Phó phòng) · Họ và tên'],
 ['specialists','Chuyên viên (theo đơn vị & từng phòng)','+ Thêm chuyên viên','Chọn trung tâm / đơn vị · Phòng · Chức danh (VD: Chuyên viên) · Họ và tên']
];
const _initOrg=findCqOrgByConfig();
let openDirKey='ttLead',dirRoomFilter='__all__',dirUnitKey=(_initOrg&&_initOrg.id&&_initOrg.id!=='skhcn')?_initOrg.id:'ttdmst',_redrawDir=()=>{};

function staffDirUI(box,t){
 const h=document.createElement('b');h.style.cssText='display:block;margin-top:14px';h.textContent='Danh bạ nhân sự & phòng chuyên môn – Khối Chính quyền';
 const sub=document.createElement('p');sub.className='mu';sub.style.margin='4px 0 6px';sub.textContent='Nhấn vào từng nhóm bên dưới để mở/thu gọn và cấu hình danh sách sử dụng nhanh ở tab Soạn thảo.';
 const acc=document.createElement('div');acc.className='dir-acc';
 box.append(h,sub,acc,t);t.style.display='none';

 const getSelectableUnits=(includeSkhcn=false)=>{
  const units=OT.cq.filter(x=>x.p==='skhcn'&&!isRoomNode(OT.cq,x));
  if(includeSkhcn){
   const sk=OT.cq.find(x=>x.id==='skhcn');
   if(sk&&!units.some(u=>u.id==='skhcn'))units.unshift(sk);
  }
  const curO=findCqOrgByConfig();
  if(curO&&(includeSkhcn||curO.id!=='skhcn')&&!units.some(u=>u.id===curO.id))units.push(curO);
  return units;
 };
 const ensureUnitKey=(includeSkhcn=false)=>{
  const units=getSelectableUnits(includeSkhcn);
  if(!units.some(u=>u.id===dirUnitKey)){
   const curO=findCqOrgByConfig();
   dirUnitKey=(curO&&(includeSkhcn||curO.id!=='skhcn'))?curO.id:(units[0]?.id||'ttdmst');
  }
  return units;
 };
 const activeUnitLeadsArr=()=>{
  const units=ensureUnitKey(false);
  if(dirUnitKey==='ttdmst')return C.dir.ttLead;
  if(!Array.isArray(C.dir.unitLeads[dirUnitKey])){
   const uObj=units.find(u=>u.id===dirUnitKey);
   C.dir.unitLeads[dirUnitKey]=defaultUnitLeadRows(uObj);
  }
  return C.dir.unitLeads[dirUnitKey];
 };
 const activeUnitRoomsArr=()=>{
  ensureUnitKey(false);
  if(dirUnitKey==='ttdmst')return C.dir.ttRooms;
  if(!Array.isArray(C.dir.unitRooms[dirUnitKey]))C.dir.unitRooms[dirUnitKey]=[];
  return C.dir.unitRooms[dirUnitKey];
 };
 const activeUnitDeptsArr=()=>{
  ensureUnitKey(true);
  if(dirUnitKey==='ttdmst')return C.dir.ttDepts;
  if(!Array.isArray(C.dir.unitDepts[dirUnitKey]))C.dir.unitDepts[dirUnitKey]=[];
  return C.dir.unitDepts[dirUnitKey];
 };
 const activeUnitSpecialistsArr=()=>{
  ensureUnitKey(true);
  if(dirUnitKey==='ttdmst')return C.dir.specialists;
  if(!Array.isArray(C.dir.unitSpecialists[dirUnitKey]))C.dir.unitSpecialists[dirUnitKey]=[];
  return C.dir.unitSpecialists[dirUnitKey];
 };
 const activeUnitRoomsFor=uid=>{
  if(!uid||uid==='ttdmst')return getTtRooms();
  if(uid==='skhcn')return (C.dir.soDepts||[]).filter(x=>String(x.name||'').trim()).map(x=>({name:String(x.name||'').trim(),abbr:String(x.abbr||'').trim().toUpperCase()}));
  const out=[],seen=new Set(),add=(name,abbr)=>{const s=String(name||'').trim();if(!s||seen.has(s.toLowerCase()))return;seen.add(s.toLowerCase());out.push({name:s,abbr:String(abbr||'').trim().toUpperCase()})};
  (Array.isArray(C.dir.unitRooms[uid])?C.dir.unitRooms[uid]:[]).forEach(x=>add(x.name,x.abbr));
  (Array.isArray(C.dir.unitDepts[uid])?C.dir.unitDepts[uid]:[]).forEach(x=>add(x.dept,''));
  (Array.isArray(C.dir.unitSpecialists[uid])?C.dir.unitSpecialists[uid]:[]).forEach(x=>add(x.dept,''));
  return out;
 };
 const arrForKey=k=>k==='ttLead'?activeUnitLeadsArr():k==='ttRooms'?activeUnitRoomsArr():k==='ttDepts'?activeUnitDeptsArr():k==='specialists'?activeUnitSpecialistsArr():C.dir[k];
 const cntOf=k=>{
  if(k==='ttLead'){const a=activeUnitLeadsArr();return a.filter(x=>x.name.trim()).length+'/'+a.length}
  if(k==='ttRooms')return activeUnitRoomsArr().filter(x=>x.name.trim()||x.abbr.trim()).length;
  if(k==='soDepts')return C.dir.soDepts.filter(x=>x.name.trim()).length;
  if(k==='ttDepts'){const a=activeUnitDeptsArr();return a.filter(x=>x.name.trim()).length+'/'+a.length}
  if(k==='specialists'){const a=activeUnitSpecialistsArr();return a.filter(x=>x.name.trim()).length+'/'+a.length}
  return C.dir[k].filter(x=>x.name.trim()).length+'/'+C.dir[k].length;
 };

 const renderBody=(k)=>{
  const meta=DIR_TABS.find(x=>x[0]===k);
  const isUnitTab=['ttLead','ttRooms','ttDepts','specialists'].includes(k);
  const includeSkhcn=(k==='ttDepts'||k==='specialists');
  const units=isUnitTab?ensureUnitKey(includeSkhcn):[];
  const rooms=(k==='ttDepts'||k==='specialists')?activeUnitRoomsFor(dirUnitKey):[];
  const arr=arrForKey(k);
  let filterHtml='',rowsHtml='';
  if(isUnitTab){
   filterHtml+=`<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px"><span class="mu" style="white-space:nowrap;font-size:12.5px">Trung tâm / Đơn vị:</span><select id="dir-unit-sel" style="flex:1;min-width:180px">${units.map(u=>`<option value="${at(u.id)}"${u.id===dirUnitKey?' selected':''}>${esc(u.n)}${u.a?' ('+esc(u.a)+')':''}</option>`).join('')}</select></div>`;
  }
  if(k==='ttDepts'||k==='specialists'){
   if(dirRoomFilter!=='__all__'&&!rooms.some(r=>r.name===dirRoomFilter))dirRoomFilter='__all__';
   filterHtml+=`<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px"><span class="mu" style="white-space:nowrap;font-size:12.5px">Lọc theo phòng:</span><select id="dir-rm-flt" style="flex:1;min-width:160px"><option value="__all__">Tất cả các phòng (${arr.length})</option>${rooms.map(r=>`<option value="${at(r.name)}"${dirRoomFilter===r.name?' selected':''}>${esc(r.name)}${r.abbr?' ('+esc(r.abbr)+')':''}</option>`).join('')}</select></div>`;
  }
  const rmSelect=(val)=>{
   const opts=rooms.map(r=>`<option value="${at(r.name)}"${r.name===val?' selected':''}>${esc(r.name)}</option>`).join('');
   const extra=val&&!rooms.some(r=>r.name===val)?`<option value="${at(val)}" selected>${esc(val)}</option>`:'';
   return `<select data-f="dept">${extra}${opts}<option value=""${!val?' selected':''}>${rooms.length?'— Chọn phòng —':'— Chưa cấu hình phòng cho đơn vị này —'}</option></select>`;
  };
  if(k==='ttLead'||k==='soLead'){
   rowsHtml=arr.map((r,i)=>`<div class="lr" data-idx="${i}"><input maxlength="80" data-f="role" value="${at(r.role)}" placeholder="Chức vụ"><input maxlength="80" data-f="name" value="${at(r.name)}" placeholder="Họ và tên"><input maxlength="60" data-f="power" value="${at(r.power)}" placeholder="VD: KT. GIÁM ĐỐC"><button type="button" class="btn" data-x="${i}" title="Xóa">×</button></div>`).join('');
  }else if(k==='ttRooms'){
   rowsHtml=arr.map((r,i)=>`<div class="lr2" data-idx="${i}"><input maxlength="120" data-f="name" value="${at(r.name)}" placeholder="Tên phòng (VD: Phòng Hành chính - Tổng hợp)"><input maxlength="20" data-f="abbr" value="${at(r.abbr)}" placeholder="Ký hiệu (VD: HCTH)"><button type="button" class="btn" data-x="${i}" title="Xóa">×</button></div>`).join('');
  }else if(k==='ttDepts'){
   rowsHtml=arr.map((r,i)=>(dirRoomFilter!=='__all__'&&r.dept!==dirRoomFilter)?'':`<div class="lr" data-idx="${i}">${rmSelect(r.dept)}<input maxlength="60" data-f="role" value="${at(r.role)}" placeholder="TRƯỞNG PHÒNG / PHÓ TRƯỞNG PHÒNG"><input maxlength="80" data-f="name" value="${at(r.name)}" placeholder="Họ và tên"><button type="button" class="btn" data-x="${i}" title="Xóa">×</button></div>`).join('');
  }else if(k==='specialists'){
   rowsHtml=arr.map((r,i)=>(dirRoomFilter!=='__all__'&&r.dept!==dirRoomFilter)?'':`<div class="lr" data-idx="${i}">${rmSelect(r.dept)}<input maxlength="60" data-f="role" value="${at(r.role)}" placeholder="Chuyên viên"><input maxlength="80" data-f="name" value="${at(r.name)}" placeholder="Họ và tên"><button type="button" class="btn" data-x="${i}" title="Xóa">×</button></div>`).join('');
  }else{
   rowsHtml=arr.map((r,i)=>`<div class="lr3" data-idx="${i}"><input maxlength="120" data-f="name" value="${at(r.name)}" placeholder="Tên phòng thuộc Sở"><input maxlength="20" data-f="abbr" value="${at(r.abbr||'')}" placeholder="Ký hiệu (VD: VP)"><input maxlength="80" data-f="head" value="${at(r.head)}" placeholder="Lãnh đạo phòng (tùy chọn)"><button type="button" class="btn" data-x="${i}" title="Xóa">×</button></div>`).join('');
  }
  const emptyMsg=(!arr.length&&['ttRooms','ttDepts','specialists'].includes(k))?'Chưa cấu hình thông tin danh bạ trong Cấu hình đơn vị.':'Chưa có mục nào trong bộ lọc này.';
  return `<div class="dir-body">${filterHtml}<div class="mu" style="font-size:12px;margin-bottom:4px">${esc(meta[3])} (tối đa 60 mục)</div>${rowsHtml||`<p class="mu">${emptyMsg}</p>`}<div class="bar" style="margin-top:8px"><button type="button" class="btn" data-add="1">${esc(meta[2])}</button><button type="button" class="btn" data-rst="1">Khôi phục mẫu TTĐMST & Sở KH&CN</button></div></div>`;
 };

 const draw=()=>{
  ensureDir();
  const unitsAll=ensureUnitKey(openDirKey==='ttDepts'||openDirKey==='specialists');
  const actUnit=unitsAll.find(u=>u.id===dirUnitKey);
  const unitTag=actUnit?(actUnit.a||actUnit.s||actUnit.n):'';
  acc.innerHTML=DIR_TABS.map(([k,lbl])=>{
   const isOpen=openDirKey===k;
   const fullLbl=['ttLead','ttRooms','ttDepts','specialists'].includes(k)&&unitTag?`${lbl.replace(/\s*\(theo [^)]+\)/,'')} – ${unitTag}`:lbl;
   return `<div class="dir-item${isOpen?' on':''}" data-dk="${k}"><button type="button" class="dir-hd" data-dt="${k}" aria-expanded="${isOpen?'true':'false'}"><span>${esc(fullLbl)} <span class="mu dir-cnt" style="font-weight:400;font-size:12px">(${cntOf(k)})</span></span><span aria-hidden="true">${isOpen?'▾':'▸'}</span></button>${isOpen?renderBody(k):''}</div>`;
  }).join('');
 };

 const syncActiveSignerFromDir=()=>{
  if(mode!=='nn')return;
  const curO=findCqOrgByConfig();
  if(!curO)return;
  const isEditingCur=(openDirKey==='soLead'&&curO.id==='skhcn')||(openDirKey==='ttLead'&&curO.id===dirUnitKey);
  if(!isEditingCur)return;
  const gd=pickDirectorRow(getUnitLeadsByOrg(curO));
  if(!gd)return;
  if(kind()==='pt'){
   S.gd=(gd.name||'').trim();
   if(typeof sync==='function')sync();
   if(typeof render==='function')render();
   return;
  }
  if(['NQ','ĐA'].includes(S.type))return;
  const curRole=String(S.cv||'').trim().toUpperCase();
  const gdRole=String(gd.role||'').trim().toUpperCase();
  if(!isPhoRole(curRole)&&(!S.ten||curRole===gdRole||kind()==='bb')){
   if(kind()!=='bb'){S.cv=gd.role||S.cv;S.quyen=gd.power||''}
   S.ten=(gd.name||'').trim();
   if(typeof sync==='function')sync();
   if(typeof render==='function')render();
  }
 };

 const onEdit=e=>{
  if(!openDirKey)return;
  if(e.target.id==='dir-rm-flt'){dirRoomFilter=e.target.value;draw();return}
  if(e.target.id==='dir-unit-sel'){dirUnitKey=e.target.value;dirRoomFilter='__all__';draw();return}
  const inp=e.target.closest('[data-f]');if(!inp)return;
  const row=inp.closest('[data-idx]');if(!row)return;
  const idx=+row.dataset.idx;
  const targetArr=arrForKey(openDirKey);
  if(idx<0||!targetArr[idx])return;
  let val=inp.value.replace(/\|/g,'');
  if((openDirKey==='ttRooms'||openDirKey==='soDepts')&&inp.dataset.f==='abbr')val=val.toUpperCase();
  targetArr[idx][inp.dataset.f]=val;
  if(window._vtsDirty)window._vtsDirty.cf=true;
  if(openDirKey==='ttLead'&&dirUnitKey==='ttdmst')syncDirToLegacy();
  if(openDirKey==='ttRooms'||openDirKey==='soDepts')syncRoomsToOrg();
  syncActiveSignerFromDir();
  fillLead();fillPtPickers();if(typeof syncSoanOrg==='function')syncSoanOrg();
  const cntEl=acc.querySelector(`.dir-item[data-dk="${openDirKey}"] .dir-cnt`);
  if(cntEl)cntEl.textContent=`(${cntOf(openDirKey)})`;
 };
 acc.addEventListener('input',onEdit);
 acc.addEventListener('change',onEdit);
 acc.addEventListener('click',async e=>{
  const hd=e.target.closest('.dir-hd[data-dt]');
  if(hd){const k=hd.dataset.dt;openDirKey=(openDirKey===k?null:k);if(openDirKey==='ttLead'||openDirKey==='ttRooms')ensureUnitKey(false);else if(openDirKey==='ttDepts'||openDirKey==='specialists')ensureUnitKey(true);draw();return}
  if(!openDirKey)return;
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.x!=null){
   const targetArr=arrForKey(openDirKey);
   const idx=+b.dataset.x,item=targetArr[idx];if(!item)return;
   const lbl=[item.role,item.name||item.dept||item.abbr].filter(Boolean).join(' – ')||'mục này';
   if(!(await uiConfirm('Bạn có chắc muốn xóa “'+lbl+'” khỏi danh bạ?','Xác nhận xóa')))return;
   targetArr.splice(idx,1);
   if(window._vtsDirty)window._vtsDirty.cf=true;
   if(openDirKey==='ttLead'&&dirUnitKey==='ttdmst')syncDirToLegacy();
   if(openDirKey==='ttRooms'||openDirKey==='soDepts')syncRoomsToOrg();
   syncActiveSignerFromDir();
   draw();fillLead();fillPtPickers();return;
  }
  if(b.dataset.add){
   const targetArr=arrForKey(openDirKey);
   if(targetArr.length>=60){msg('Mỗi nhóm tối đa 60 mục.');return}
   const unitRms=activeUnitRoomsFor(dirUnitKey);
   const defRm=(dirRoomFilter!=='__all__'&&dirRoomFilter)||(unitRms[0]?.name)||'';
   const uObj=getSelectableUnits(true).find(u=>u.id===dirUnitKey);
   const phoDef=defaultUnitLeadRows(uObj)[1]||{role:'PHÓ GIÁM ĐỐC',name:'',power:'KT. GIÁM ĐỐC'};
   const emptyRow=openDirKey==='ttLead'?{role:phoDef.role,name:'',power:phoDef.power}:openDirKey==='soLead'?{role:'PHÓ GIÁM ĐỐC',name:'',power:'KT. GIÁM ĐỐC'}:openDirKey==='ttRooms'?{name:'',abbr:''}:openDirKey==='ttDepts'?{dept:defRm,role:'PHÓ TRƯỞNG PHÒNG',name:''}:openDirKey==='specialists'?{dept:defRm,role:'Chuyên viên',name:''}:{name:'',abbr:'',head:''};
   targetArr.push(emptyRow);if(window._vtsDirty)window._vtsDirty.cf=true;draw();return;
  }
  if(b.dataset.rst){
   if(!(await uiConfirm('Bạn có chắc muốn khôi phục danh bạ nhân sự & phòng chuyên môn về mẫu mặc định của Trung tâm Đổi mới sáng tạo và Sở KH&CN? Các tên tự nhập sẽ bị đặt lại.','Xác nhận khôi phục mẫu','Khôi phục')))return;
   C.dir=cloneDir(DEF_DIR);dirRoomFilter='__all__';if(window._vtsDirty)window._vtsDirty.cf=true;syncDirToLegacy();syncRoomsToOrg();syncActiveSignerFromDir();draw();fillLead();fillPtPickers();msg('Đã khôi phục mẫu danh bạ TTĐMST & Sở KH&CN.');
  }
 });
 _redrawDir=draw;
 draw();
}

function led(box,t,title){const h=document.createElement('b');h.style.cssText='display:block;margin-top:14px';h.textContent=title;const w=document.createElement('div');box.append(h,w,t);t.style.display='none';
 const rows=()=>t.value.split('\n').map(x=>x.split('|').map(s=>s.trim())).filter(a=>a.some(Boolean)),
 coll=()=>[...w.querySelectorAll('.lr')].map(r=>[...r.querySelectorAll('input')].map(i=>i.value.replace(/\|/g,'').trim())),
 save=a=>{t.value=a.map(r=>r.join(' | ')).join('\n');t.dispatchEvent(new Event('input',{bubbles:true}));if(window._vtsDirty)window._vtsDirty.cf=true},
 draw=(a=rows())=>{w.innerHTML='<div class="mu" style="font-size:12px">Chức vụ · Họ và tên · Quyền hạn ký (nếu có, tối đa 30 người)</div>'+a.map((r,i)=>`<div class="lr">${[0,1,2].map(j=>`<input maxlength="80" value="${at(r[j]||'')}" placeholder="${['Chức vụ','Họ và tên','VD: KT. GIÁM ĐỐC'][j]}">`).join('')}<button type="button" class="btn" data-x="${i}" title="Xóa">×</button></div>`).join('')+'<button type="button" class="btn" data-a="1">+ Thêm người</button>'};
 w.addEventListener('input',()=>save(coll()));
 w.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const a=coll();
  if(b.dataset.x!=null){const idx=+b.dataset.x,r=a[idx]||[];const lbl=[r[0],r[1]].filter(Boolean).join(' – ')||'mục này';if(!(await uiConfirm('Bạn có chắc muốn xóa “'+lbl+'” khỏi danh bạ lãnh đạo?','Xác nhận xóa')))return;a.splice(idx,1);save(a);draw()}
  else{
   if(a.length>=30){msg('Danh bạ lãnh đạo tối đa 30 người cho mỗi khối.');return}
   if(a.some(r=>!r[0]&&!r[1])){msg('Hãy nhập thông tin vào dòng trống hiện có trước khi thêm người mới.');return}
   a.push(['','','']);if(window._vtsDirty)window._vtsDirty.cf=true;draw(a)
  }});
 draw()}

staffDirUI(Lc,ta);
const t2=ta.cloneNode(false);t2.setAttribute('data-c','leadersD');t2.value=C.leadersD;
t2.addEventListener('input',()=>{C.leadersD=t2.value;fillLead()});
led(Rc,t2,'Danh bạ lãnh đạo – Khối Đảng (Bí thư, Phó Bí thư…)');

/* ---------- Chọn nhanh Cơ quan ban hành & Phòng soạn thảo tại tab Soạn thảo ---------- */
(function initSoanOrg(){
 const box=q('#soan-org');if(!box)return;
 box.className='soan-org';
 box.innerHTML='<div class="row"><div><label id="dr-lb-p">Chọn cơ quan chủ quản</label><select id="dr-org-p"></select></div><div><label id="dr-lb-o">Chọn cơ quan ban hành</label><select id="dr-org-o"></select><div id="dr-pt-room-wrap" class="vts-combo-row" style="display:none;margin-top:0"><input id="dr-pt-room-in" maxlength="120" placeholder="Nhập tên phòng soạn (VD: Văn phòng)"><button type="button" id="dr-pt-room-back" class="btn vts-combo-btn" title="Chọn từ danh sách">Danh bạ</button></div></div></div>';
 const sp=q('#dr-org-p'),so=q('#dr-org-o'),lbP=q('#dr-lb-p'),lbO=q('#dr-lb-o'),rmWrap=q('#dr-pt-room-wrap'),rmIn=q('#dr-pt-room-in'),rmBack=q('#dr-pt-room-back');
 let _ptRoomCustom=false;
 const key=()=>mode==='dang'?'dang':'cq';
 const nodes=()=>OT[key()],by=i=>nodes().find(x=>x.id==i),dp=x=>x.p&&by(x.p)?1+dp(by(x.p)):0;
 const isRoom=x=>key()==='cq'&&isRoomNode(nodes(),x);
 const isExcl=x=>key()==='cq'?(isRoom(x)||x.cat==='phong'||x.cat==='donvi'||['ttdmst','dds','ttud','ttgs'].includes(x.id)):(/^CHI BỘ\b/i.test(x.n)||/^U[YỶ]\s+BAN\s+KIỂM\s+TRA$/i.test(x.n)||x.p==='du1'||x.p==='db_skhcn');
 const isExclPt=x=>key()==='cq'?(isRoom(x)||x.cat==='phong'||x.id.startsWith('skhcn_')):isExcl(x);
 const isPt=()=>mode==='nn'&&kind()==='pt';
 const tree=()=>{const out=[],seen=new Set(),walk=pid=>{nodes().filter(x=>(x.p||'')==pid&&!isExcl(x)).forEach(x=>{if(seen.has(x.id))return;seen.add(x.id);out.push(x);walk(x.id)})};walk('');nodes().filter(x=>!isExcl(x)&&!seen.has(x.id)).forEach(x=>out.push(x));return out};
 const fillPtO=()=>{
  const center=sp.value==='__root__'?null:by(sp.value);
  const rooms=getPtCenterRooms(center);
  const dvnRaw=String(S.dvn||'').trim();
  const dvnClean=dvnRaw.replace(/^Phòng\s+/i,'').trim().toLowerCase();
  const matched=dvnClean?rooms.find(r=>r.name.replace(/^Phòng\s+/i,'').trim().toLowerCase()===dvnClean):null;
  let rmHint=q('#dr-pt-dir-hint');
  if(!rmHint&&rmWrap&&rmWrap.parentNode){
   rmHint=document.createElement('div');
   rmHint.id='dr-pt-dir-hint';
   rmHint.className='vts-dir-hint';
   rmHint.textContent='Chưa cấu hình phòng cho đơn vị này trong Cấu hình đơn vị';
   rmWrap.parentNode.appendChild(rmHint);
  }
  if(rmIn)rmIn.placeholder='Nhập tên phòng soạn (VD: Văn phòng)';
  if(!rooms.length){
   const useCustom=_ptRoomCustom||(!!dvnClean);
   so.innerHTML='<option value="">Chưa cấu hình danh bạ</option><option value="__custom__">✎ Nhập thông tin</option>';
   so.value=useCustom?'__custom__':'';
   so.style.display=useCustom?'none':'';
   if(rmWrap)rmWrap.style.display=useCustom?'':'none';
   if(rmBack)rmBack.style.display='';
   if(rmHint)rmHint.style.display='';
   if(rmIn&&document.activeElement!==rmIn)rmIn.value=useCustom?dvnRaw:'';
   return;
  }
  if(rmHint)rmHint.style.display='none';
  const useCustom=_ptRoomCustom||(!!dvnClean&&!matched);
  so.innerHTML='<option value="">Chọn phòng soạn</option>'+rooms.map(r=>`<option value="${at(r.name)}">${esc(r.name)}${r.abbr?' ('+esc(r.abbr)+')':''}</option>`).join('')+'<option value="__custom__">✎ Tự nhập tên phòng khác</option>';
  so.value=useCustom?'__custom__':(matched?matched.name:'');
  so.style.display=useCustom?'none':'';
  if(rmWrap)rmWrap.style.display=useCustom?'':'none';
  if(rmBack)rmBack.style.display='';
  if(rmIn&&document.activeElement!==rmIn)rmIn.value=useCustom?dvnRaw:'';
 };
 const fillO=()=>{const k=key();if(k==='cq'&&sp.value==='__root__'){so.innerHTML=buildCqOptGroups(nodes(),isRoom,'o',dp);return}const list=nodes().filter(x=>(sp.value==='__root__'?!x.p:x.p==sp.value)&&!isRoom(x));so.innerHTML=buildSubOrgOptions(list,sp.value)||'<option value="">(chưa có đơn vị cấp dưới – tự nhập ở Cấu hình đơn vị hoặc + Thêm đơn vị)</option>'};
 syncSoanOrg=()=>{
  const isNq=mode==='nn'&&S.type==='NQ';
  box.style.display=isNq?'none':'';
  if(isNq)return;
  if(isPt()){
   if(lbP)lbP.textContent='Chọn cơ quan chủ quản';
   if(lbO)lbO.textContent='Chọn phòng soạn';
   sp.innerHTML='<option value="__root__">Không có (Ban hành trực tiếp)</option>'+buildCqOptGroups(nodes(),isExclPt,'p',dp);
   const ptC=getPtCenterOrg();
   const curId=S._ptCenterId==='__root__'?'__root__':(ptC?ptC.id:'');
   if(curId==='__root__'){sp.value='__root__'}
   else if(curId&&sp.querySelector(`option[value="${curId}"]`)){sp.value=curId;S._ptCenterId=curId}
   else{const firstOpt=sp.querySelector('option[value="ttdmst"]')||sp.querySelector('optgroup option');if(firstOpt){sp.value=firstOpt.value;S._ptCenterId=firstOpt.value}}
   fillPtO();
   return;
  }
  _ptRoomCustom=false;
  so.style.display='';
  if(rmWrap)rmWrap.style.display='none';
  const rmHint=q('#dr-pt-dir-hint');if(rmHint)rmHint.style.display='none';
  if(lbP)lbP.textContent='Chọn cơ quan chủ quản';
  if(lbO)lbO.textContent='Chọn cơ quan ban hành';
  const k=key(),P=k==='dang'?C.dP:C.nP,O=k==='dang'?C.dO:C.nO;
  const nP=_nc(P),nO=_nc(O);
  if(k==='cq'){sp.innerHTML='<option value="__root__">Không có (Ban hành trực tiếp)</option>'+buildCqOptGroups(nodes(),isExcl,'p',dp)}
  else{sp.innerHTML=tree().map(x=>`<option value="${x.id}">${'– '.repeat(dp(x))+esc(x.f)}</option>`).join('')}
  if(k==='cq'&&!nP){sp.value='__root__'}
  else{const p=nodes().find(x=>!isExcl(x)&&(_nc(x.f)===nP||_nc(x.n)===nP));if(p)sp.value=p.id}
  fillO();
  const pool=nodes().filter(x=>(sp.value==='__root__'?!x.p:x.p==sp.value)&&!isRoom(x));
  const o=pool.find(x=>_nc(x.n)===nO||_nc(x.f)===nO)||(nO?pool.find(x=>_nc(x.n).indexOf(nO)===0):null);if(o)so.value=o.id;
 };
 const clearPtStaff=()=>{
  S.nt='';S.ntInfo='';S.ntRole='';S._ntNoDept=false;
  S.ldp='';S.ldpRole='';
  if(S.nd&&/^[ \t]*Người trình:/m.test(S.nd)){
   S.nd=S.nd.replace(/^[ \t]*Người trình:.*$/m,'Người trình: …');
  }
  if(typeof _ptComboMode!=='undefined'&&_ptComboMode){
   delete _ptComboMode['#pt-pick-nt'];
   delete _ptComboMode['#pt-pick-ldp'];
  }
  const ntEl=q('[data-k=nt]'),ldpEl=q('[data-k=ldp]'),ldpRoleEl=q('[data-k=ldpRole]');
  if(ntEl)ntEl.value='';
  if(ldpEl)ldpEl.value='';
  if(ldpRoleEl)ldpRoleEl.value='';
 };
 const applyPtSoan=isCenterChg=>{
  const prevCenterId=S._ptCenterId||'';
  const center=sp.value==='__root__'?null:by(sp.value);
  S._ptCenterId=sp.value==='__root__'?'__root__':(center?center.id:'');
  if(isCenterChg){
   if(center){
    const uLeads=getUnitLeadsByOrg(center);
    const gd=pickDirectorRow(uLeads);
    const pgdRow=uLeads.find(x=>isPhoRole(x.role)&&String(x.name||'').trim());
    S.pgd=pgdRow?pgdRow.name.trim():'';
    if(center.id==='skhcn'){
     if(S.gdRole==='LÃNH ĐẠO TRUNG TÂM')S.gdRole='LÃNH ĐẠO SỞ';
     else if(S.gdRole==='PHÓ GIÁM ĐỐC')S.gdRole='PHÓ GIÁM ĐỐC SỞ';
    }else{
     if(S.gdRole==='LÃNH ĐẠO SỞ')S.gdRole='LÃNH ĐẠO TRUNG TÂM';
     else if(S.gdRole==='PHÓ GIÁM ĐỐC SỞ')S.gdRole='PHÓ GIÁM ĐỐC';
     else if(S.gdRole==='GIÁM ĐỐC TRUNG TÂM')S.gdRole='';
    }
    if(/^LÃNH ĐẠO/i.test(S.gdRole||''))S.gd='';
    else if(isPhoRole(S.gdRole))S.gd=pgdRow?pgdRow.name.trim():'';
    else S.gd=(gd?.name||'').trim();
   }else{
    S.gd='';S.pgd='';
   }
   const rooms=getPtCenterRooms(center);
   const curDvn=String(S.dvn||'').replace(/^Phòng\s+/i,'').trim().toLowerCase();
   const centerChanged=prevCenterId!==S._ptCenterId;
   if(centerChanged||!curDvn||!rooms.some(r=>r.name.replace(/^Phòng\s+/i,'').trim().toLowerCase()===curDvn)){
    S.dvn='';
    clearPtStaff();
   }
   const curPh=String(S.ph||'').trim().toLowerCase();
   if(curPh&&!rooms.some(r=>{
    const rn=r.name.replace(/^Phòng\s+/i,'').trim().toLowerCase();
    const ra=String(r.abbr||'').trim().toLowerCase();
    return curPh.split('\n').some(ln=>{const t=ln.trim().replace(/^phòng\s+/i,'');return (rn&&t===rn)||(ra&&t===ra)});
   })){
    S.ph='';
   }
   _stripActivePtRoomFromPh();
   if(typeof _ptComboMode!=='undefined')_ptComboMode={};
  }else{
   const rmName=String(so.value||'').trim();
   const nextDvn=rmName?rmName.replace(/^Phòng\s+/i,'').trim():'';
   const roomChanged=_normRm(S.dvn)!==_normRm(nextDvn);
   S.dvn=nextDvn;
   const rooms=getPtCenterRooms(center);
   const rm=rmName?rooms.find(r=>r.name.trim().toLowerCase()===rmName.toLowerCase()):null;
   if(rm&&rm.abbr)S.dv=rm.abbr;
   else if(!nextDvn)S.dv='';
   _stripActivePtRoomFromPh();
   if(roomChanged)clearPtStaff();
  }
  fillPtPickers();sync();render();if(typeof saveDrafts==='function')saveDrafts();
 };
 const syncPtRoomText=raw=>{
  const rawTrim=String(raw||'').trim();
  const dvnClean=rawTrim.replace(/^Phòng\s+/i,'').trim();
  const roomChanged=_normRm(S.dvn)!==_normRm(dvnClean);
  S.dvn=dvnClean;
  const center=sp.value==='__root__'?null:by(sp.value);
  const rooms=getPtCenterRooms(center);
  const rm=dvnClean?rooms.find(r=>r.name.replace(/^Phòng\s+/i,'').trim().toLowerCase()===dvnClean.toLowerCase()):null;
  if(rm&&rm.abbr)S.dv=rm.abbr;
  else if(!dvnClean)S.dv='';
  else S.dv=dvnClean.replace(/[-–,&/]+/g,' ').split(/\s+/).filter(w=>w&&!/^(?:và|của|tại)$/i.test(w)).map(w=>w.charAt(0)).join('').toUpperCase();
  _stripActivePtRoomFromPh();
  if(roomChanged)clearPtStaff();
  fillPtPickers();sync();render();if(typeof saveDrafts==='function')saveDrafts();
 };
 const applySoan=()=>{
  const k=key(),p=sp.value==='__root__'?null:by(sp.value),o=by(so.value);
  applyOrgPair(k,p,o);
  if(k==='cq'&&Lc._orgSync)Lc._orgSync();
  if(k==='dang'&&Rc._orgSync)Rc._orgSync();
  sync();syncDvPicker();fillPtPickers();render();if(typeof saveDrafts==='function')saveDrafts();
 };
 sp.onchange=()=>{if(isPt()){_ptRoomCustom=false;applyPtSoan(true);fillPtO();return}fillO();applySoan()};
 so.onchange=()=>{
  if(isPt()){
   if(so.value==='__custom__'){
    _ptRoomCustom=true;
    so.style.display='none';
    if(rmWrap)rmWrap.style.display='';
    if(rmBack)rmBack.style.display='';
    if(rmIn){rmIn.value=String(S.dvn||'').trim();rmIn.focus()}
    return;
   }
   _ptRoomCustom=false;
   applyPtSoan(false);
   return;
  }
  applySoan();
 };
 if(rmIn)rmIn.oninput=()=>syncPtRoomText(rmIn.value);
 if(rmBack)rmBack.onclick=()=>{
  _ptRoomCustom=false;
  if(rmWrap)rmWrap.style.display='none';
  so.style.display='';
  const center=sp.value==='__root__'?null:by(sp.value);
  const rooms=getPtCenterRooms(center);
  const dvnClean=String(S.dvn||'').replace(/^Phòng\s+/i,'').trim().toLowerCase();
  const matched=dvnClean?rooms.find(r=>r.name.replace(/^Phòng\s+/i,'').trim().toLowerCase()===dvnClean):null;
  so.value=matched?matched.name:'';
 };
 if(q('#svcf'))q('#svcf').addEventListener('click',()=>{if(window._vtsDirty)window._vtsDirty.cf=false;if(Lc._orgSync)Lc._orgSync();if(Rc._orgSync)Rc._orgSync();fillLead();syncSoanOrg();fillPtPickers();syncDvPicker();sync();render()});

 const dvPick=q('#dv-pick'),dvIn=q('[data-k=dv]');
 const isSkhcnSelected=()=>{
  const nO=String(C.nO||'');
  const curO=findCqOrgByConfig();
  return curO?.id==='skhcn'||/^SỞ KHOA HỌC VÀ CÔNG NGHỆ/i.test(nO);
 };
 const getDvChoices=()=>{
  const nO=String(C.nO||'');
  const curO=findCqOrgByConfig();
  if(curO?.id==='ttdmst'||/TRUNG TÂM ĐỔI MỚI SÁNG TẠO/i.test(nO))return getTtRooms().map(r=>({name:r.name,abbr:r.abbr||'',grp:'Phòng thuộc Trung tâm'}));
  if(curO?.id==='skhcn'||/^SỞ KHOA HỌC VÀ CÔNG NGHỆ/i.test(nO)){
   const soPhongs=(C.dir?.soDepts||[]).filter(x=>String(x.name||'').trim()||String(x.abbr||'').trim()).map(x=>({name:String(x.name||x.abbr).trim(),abbr:String(x.abbr||'').trim().toUpperCase(),grp:'Các phòng thuộc Sở'}));
   const soUnits=OT.cq.filter(x=>x.p==='skhcn'&&!isRoom(x)).map(x=>({name:String(x.s||sent(x.n)).trim(),abbr:String(x.a||'').trim().toUpperCase(),grp:'Các đơn vị thuộc Sở'}));
   return [...soPhongs,...soUnits];
  }
  if(curO&&(curO.p==='skhcn'||curO.cat==='donvi')){
   const uR=getUnitRoomsByOrg(curO).map(r=>({name:r.name||r.abbr,abbr:r.abbr||'',grp:'Phòng thuộc đơn vị'}));
   if(uR.length)return uR;
  }
  const soPhongs=(C.dir?.soDepts||[]).filter(x=>String(x.name||'').trim()||String(x.abbr||'').trim()).map(x=>({name:String(x.name||x.abbr).trim(),abbr:String(x.abbr||'').trim().toUpperCase(),grp:'Các phòng thuộc Sở'}));
  const ttPhongs=getTtRooms().map(r=>({name:r.name,abbr:r.abbr||'',grp:'Các phòng thuộc Trung tâm'}));
  return [...soPhongs,...ttPhongs];
 };
 let _dvUiMode='',_dvLastS=null,_dvLastKey='';
 let dvWrap=q('#dv-custom-wrap'),dvBackBtn=q('#dv-back-btn');
 if(dvIn&&!dvWrap){
  dvWrap=document.createElement('div');
  dvWrap.id='dv-custom-wrap';
  dvWrap.className='vts-combo-row';
  dvWrap.style.marginTop='0';
  dvIn.parentNode.insertBefore(dvWrap,dvIn);
  dvWrap.appendChild(dvIn);
  dvBackBtn=document.createElement('button');
  dvBackBtn.type='button';
  dvBackBtn.id='dv-back-btn';
  dvBackBtn.className='btn vts-combo-btn';
  dvBackBtn.textContent='Danh bạ';
  dvBackBtn.onclick=()=>{_dvUiMode='pick';syncDvPicker()};
  dvWrap.appendChild(dvBackBtn);
 }
 if(dvPick)dvPick.style.marginBottom='0';
 syncDvPicker=()=>{
  if(!dvPick||!dvIn)return;
  const dk=mode+':'+S.type;if(_dvLastS!==S||_dvLastKey!==dk){_dvLastS=S;_dvLastKey=dk;_dvUiMode=''}
  const choices=getDvChoices();
  const isSk=isSkhcnSelected();
  const showPick=mode==='nn'&&!['ĐA','NQ','QC','QyĐ'].includes(S.type);
  let dvHint=q('#dv-dir-hint');
  if(!dvHint&&dvPick.parentNode){
   dvHint=document.createElement('div');
   dvHint.id='dv-dir-hint';
   dvHint.className='vts-dir-hint';
   dvHint.textContent='Chưa cấu hình thông tin danh bạ trong Cấu hình đơn vị';
   dvPick.parentNode.appendChild(dvHint);
  }
  if(!showPick){
   dvPick.style.display='none';
   if(dvWrap)dvWrap.style.display='';else dvIn.style.display='';
   if(dvBackBtn)dvBackBtn.style.display='none';
   if(dvHint)dvHint.style.display='none';
   dvIn.placeholder='Viết tắt phòng (VD: TTTK)';
   return;
  }
  const mkOpt=r=>`<option value="${at(r.abbr||r.name)}">${esc(r.name)}${r.abbr?' ('+esc(r.abbr)+')':''}</option>`;
  let bodyHtml='';
  if(choices.length){
   const grps=[];
   choices.forEach(r=>{const g=r.grp||'';if(!grps.includes(g))grps.push(g)});
   if(grps.length>1||(isSk&&grps.length>0)){
    bodyHtml=grps.map(g=>{
     const items=choices.filter(r=>(r.grp||'')===g);
     return `<optgroup label="${at(g)}">${items.map(mkOpt).join('')}</optgroup>`;
    }).join('');
   }else{
    bodyHtml=choices.map(mkOpt).join('');
   }
  }
  const emptyLbl=choices.length?'Chọn từ danh bạ':'Chưa cấu hình danh bạ';
  dvPick.innerHTML=`<option value="">${emptyLbl}</option>${bodyHtml}<option value="__custom__">✎ Nhập thông tin</option>`;
  dvIn.placeholder=choices.length?'Viết tắt phòng (VD: TTTK)':'Nhập viết tắt phòng (VD: TTTK)';
  if(dvHint)dvHint.style.display=choices.length?'none':'';
  const cur=String(S.dv||'').trim().toUpperCase();
  const match=choices.find(r=>(r.abbr&&r.abbr.toUpperCase()===cur)||r.name.toUpperCase()===cur);
  const useCustom=_dvUiMode==='custom'||(_dvUiMode!=='pick'&&!!cur&&!match);
  if(useCustom){
   dvPick.style.display='none';
   if(dvWrap)dvWrap.style.display='';else dvIn.style.display='';
   if(dvBackBtn)dvBackBtn.style.display='';
  }else{
   dvPick.style.display='';
   if(dvWrap)dvWrap.style.display='none';else dvIn.style.display='none';
   dvPick.value=match?(match.abbr||match.name):'';
  }
 };
 if(dvPick){
  dvPick.onchange=()=>{
   const ab=dvPick.value;
   if(ab==='__custom__'){_dvUiMode='custom';syncDvPicker();if(dvIn)dvIn.focus();return}
   _dvUiMode='pick';
   S.dv=ab||'';if(dvIn)dvIn.value=S.dv;
   if(window._vtsDirty)window._vtsDirty.soan=true;
   if(ab&&typeof applyDrafterToNn==='function')applyDrafterToNn(C.drafter||'',ab);
   if(q('[data-k=nn]'))q('[data-k=nn]').value=S.nn;
   syncDvPicker();render();if(typeof saveDrafts==='function')saveDrafts();
  };
 }
 if(dvIn){
  dvIn.addEventListener('input',()=>{
   _dvUiMode='custom';
  });
 }
 syncSoanOrg();
 syncDvPicker();
})();

/* ---------- Chọn nhanh người ký & nhân sự Phiếu trình ---------- */
const _normRm=s=>String(s||'').replace(/^Phòng\s+/i,'').trim().toLowerCase();
function _collectDirTiers(curO){
 ensureDir();
 const cqNodes=(OT&&Array.isArray(OT.cq))?OT.cq:[];
 const isSpecificCenter=Boolean(curO&&curO.id&&curO.id!=='skhcn'&&curO.id!=='ub');
 const nonSkhcnCur=isSpecificCenter?curO:null;
 const centerIds=[];
 const pushCid=id=>{if(id&&id!=='skhcn'&&!centerIds.includes(id))centerIds.push(id)};
 if(nonSkhcnCur)pushCid(nonSkhcnCur.id);
 pushCid('ttdmst');
 Object.keys(C.dir.unitLeads||{}).forEach(pushCid);
 Object.keys(C.dir.unitDepts||{}).forEach(pushCid);
 Object.keys(C.dir.unitRooms||{}).forEach(pushCid);
 Object.keys(C.dir.unitSpecialists||{}).forEach(pushCid);
 const orgById=id=>cqNodes.find(x=>x.id===id)||null;
 const orgTitle=id=>{const o=orgById(id);return o?(o.s||sent(o.n)):(id==='ttdmst'?'Trung tâm Đổi mới sáng tạo':'Trung tâm')};

 // 1. Lãnh đạo Sở
 const soLeadAll=(C.dir.soLead||[]).filter(x=>x&&(String(x.role||'').trim()||String(x.name||'').trim())).map(x=>({role:String(x.role||'').trim(),name:String(x.name||'').trim(),power:String(x.power||'').trim()}));
 const soLeadNamed=soLeadAll.filter(x=>x.name);

 // 2. Lãnh đạo Trung tâm / Đơn vị (tách biệt theo từng trung tâm nếu đang chọn đích danh trung tâm)
 let ttLeadAll=[];
 if(nonSkhcnCur){
  ttLeadAll=getUnitLeadsByOrg(nonSkhcnCur).filter(x=>x&&(String(x.role||'').trim()||String(x.name||'').trim())).map(x=>({role:String(x.role||'').trim(),name:String(x.name||'').trim(),power:String(x.power||'').trim(),unitId:nonSkhcnCur.id}));
 }else{
  const seenL=new Set(),collected=[];
  centerIds.forEach(uid=>{
   const arr=(uid==='ttdmst')?(C.dir.ttLead||[]):(Array.isArray(C.dir.unitLeads[uid])?C.dir.unitLeads[uid]:[]);
   arr.filter(x=>x&&String(x.name||'').trim()).forEach(x=>{
    const key=(String(x.role||'')+'|'+String(x.name||'')).trim().toLowerCase();
    if(seenL.has(key))return;seenL.add(key);
    collected.push({role:String(x.role||'').trim(),name:String(x.name||'').trim(),power:String(x.power||'').trim(),unitId:uid});
   });
  });
  if(collected.length)ttLeadAll=collected;
 }
 const ttLeadNamed=ttLeadAll.filter(x=>x.name);

 // 3. Phòng thuộc Sở (danh sách phòng + lãnh đạo phòng thuộc Sở)
 const soRooms=(C.dir.soDepts||[]).filter(x=>x&&(String(x.name||'').trim()||String(x.abbr||'').trim())).map(x=>({name:String(x.name||x.abbr).trim(),abbr:String(x.abbr||'').trim().toUpperCase(),head:String(x.head||'').trim()}));
 const soDeptNamed=[];
 const seenSoD=new Set();
 const pushSoD=d=>{
  if(!d.name)return;
  const k=(d.dept+'|'+d.name).toLowerCase();
  if(seenSoD.has(k))return;seenSoD.add(k);soDeptNamed.push(d);
 };
 soRooms.filter(x=>x.head).forEach(x=>pushSoD({dept:x.name,role:/^(?:Văn phòng|Thanh tra)/i.test(x.name)?'CHÁNH VĂN PHÒNG':'TRƯỞNG PHÒNG',name:x.head}));
 (Array.isArray(C.dir.unitDepts?.skhcn)?C.dir.unitDepts.skhcn:[]).filter(x=>x&&String(x.name||'').trim()).forEach(x=>pushSoD({dept:String(x.dept||'').trim(),role:String(x.role||'TRƯỞNG PHÒNG').trim(),name:String(x.name||'').trim()}));

 // 4. Phòng thuộc Trung tâm / Đơn vị (tách biệt theo từng trung tâm nếu chọn đích danh)
 let ttRooms=nonSkhcnCur?getPtCenterRooms(nonSkhcnCur):[];
 if(!isSpecificCenter){
  const seenR=new Set(),collectedR=[];
  centerIds.forEach(uid=>{
   const rms=(uid==='ttdmst')?getTtRooms():getUnitRoomsByOrg(orgById(uid)||{id:uid});
   rms.forEach(r=>{const k=_normRm(r.name);if(!k||seenR.has(k))return;seenR.add(k);collectedR.push(r)});
  });
  ttRooms=collectedR;
 }
 let ttDeptsAll=nonSkhcnCur?getUnitDeptsByOrg(nonSkhcnCur).filter(x=>x&&(String(x.name||'').trim()||String(x.dept||'').trim())):[];
 if(!isSpecificCenter&&!ttDeptsAll.some(x=>String(x.name||'').trim())){
  const seenD=new Set(),collectedD=[];
  centerIds.forEach(uid=>{
   const arr=(uid==='ttdmst')?(C.dir.ttDepts||[]):(Array.isArray(C.dir.unitDepts[uid])?C.dir.unitDepts[uid]:[]);
   arr.filter(x=>x&&String(x.name||'').trim()).forEach(x=>{
    const k=(String(x.dept||'')+'|'+String(x.name||'')).trim().toLowerCase();
    if(seenD.has(k))return;seenD.add(k);
    collectedD.push({dept:String(x.dept||'').trim(),role:String(x.role||'TRƯỞNG PHÒNG').trim(),name:String(x.name||'').trim()});
   });
  });
  if(collectedD.length)ttDeptsAll=collectedD;
 }
 const ttDeptNamed=ttDeptsAll.filter(x=>String(x.name||'').trim()).map(x=>({dept:String(x.dept||'').trim(),role:String(x.role||'TRƯỞNG PHÒNG').trim(),name:String(x.name||'').trim()}));

 // 5. Chuyên viên phòng
 const spSkhcn=(Array.isArray(C.dir.unitSpecialists?.skhcn)?C.dir.unitSpecialists.skhcn:[]).filter(x=>x&&String(x.name||'').trim()).map(x=>({dept:String(x.dept||'').trim(),role:String(x.role||'Chuyên viên').trim(),name:String(x.name||'').trim()}));
 let spTt=nonSkhcnCur?getUnitSpecialistsByOrg(nonSkhcnCur).filter(x=>x&&String(x.name||'').trim()):[];
 if(!isSpecificCenter&&!spTt.length){
  const seenS=new Set(),collectedS=[];
  centerIds.forEach(uid=>{
   const arr=(uid==='ttdmst')?(C.dir.specialists||[]):(Array.isArray(C.dir.unitSpecialists[uid])?C.dir.unitSpecialists[uid]:[]);
   arr.filter(x=>x&&String(x.name||'').trim()).forEach(x=>{
    const k=(String(x.dept||'')+'|'+String(x.name||'')).trim().toLowerCase();
    if(seenS.has(k))return;seenS.add(k);
    collectedS.push({dept:String(x.dept||'').trim(),role:String(x.role||'Chuyên viên').trim(),name:String(x.name||'').trim()});
   });
  });
  spTt=collectedS;
 }
 const spAll=[];
 const seenSp=new Set();
 [...spSkhcn,...spTt].forEach(x=>{
  const k=(String(x.dept||'')+'|'+String(x.name||'')).trim().toLowerCase();
  if(!x.name||seenSp.has(k))return;seenSp.add(k);spAll.push(x);
 });

 return{soLeadAll,soLeadNamed,ttLeadAll,ttLeadNamed,soRooms,soDeptNamed,ttRooms,ttDeptsAll,ttDeptNamed,spSkhcn,spTt,spAll,ttTitle:nonSkhcnCur?(nonSkhcnCur.s||sent(nonSkhcnCur.n)):(ttLeadNamed[0]?.unitId?orgTitle(ttLeadNamed[0].unitId):'Trung tâm')};
}

let _leadMap=[];
fillLead=function(){
 ensureDir();
 const sel=$('#lead'),dl=$('#dl-names');
 const curO=findCqOrgByConfig();
 const names=new Set();
 const addName=v=>{const s=String(v||'').trim();if(s)names.add(s)};
 const tiers=(mode==='dang')?null:_collectDirTiers(curO);
 if(mode==='dang'){
  (C.leadersD||'').split('\n').forEach(x=>{const p=x.split('|')[1];if(p)addName(p)});
 }else{
  tiers.soLeadNamed.forEach(x=>addName(x.name));
  tiers.ttLeadNamed.forEach(x=>addName(x.name));
  tiers.soDeptNamed.forEach(x=>addName(x.name));
  tiers.ttDeptNamed.forEach(x=>addName(x.name));
  tiers.spAll.forEach(x=>addName(x.name));
 }
 if(dl)dl.innerHTML=[...names].map(n=>`<option value="${at(n)}">`).join('');

 if(!sel)return;
 let leadHint=q('#lead-dir-hint');
 if(!leadHint&&sel.parentNode){
  leadHint=document.createElement('div');
  leadHint.id='lead-dir-hint';
  leadHint.className='vts-dir-hint';
  leadHint.textContent='Chưa cấu hình thông tin danh bạ trong Cấu hình đơn vị';
  sel.insertAdjacentElement('afterend',leadHint);
 }
 if(mode==='dang'){
  const ld=leaders();
  _leadMap=ld.map(a=>({cv:a[0]||'',ten:a[1]||'',quyen:a[2]||''}));
  sel.innerHTML='<option value="">Chọn từ danh bạ</option>'+_leadMap.map((x,i)=>`<option value="${i}">${esc(x.cv+(x.ten?' – '+x.ten:''))}</option>`).join('');
  if(leadHint)leadHint.style.display='none';
  return;
 }
 _leadMap=[];
 const grp=(title,items)=>{
  const opts=items.map(it=>{const idx=_leadMap.length;_leadMap.push(it.data);return `<option value="${idx}">${esc(it.label)}</option>`}).join('');
  return opts?`<optgroup label="${at(title)}">${opts}</optgroup>`:'';
 };
 const gSoLead=grp('Lãnh đạo Sở',tiers.soLeadAll.map(x=>({
  label:x.role+(x.name?' – '+x.name:''),
  data:{cv:x.role,ten:x.name,quyen:x.power}
 })));
 const ttLeadRows=tiers.ttLeadNamed.length?tiers.ttLeadNamed:tiers.ttLeadAll;
 const gTtLead=grp('Lãnh đạo '+tiers.ttTitle,ttLeadRows.map(x=>({
  label:x.role+(x.name?' – '+x.name:''),
  data:{cv:x.role,ten:x.name,quyen:x.power}
 })));
 const soDeptCv=nm=>{
  const up=String(nm||'').trim().toUpperCase();
  if(!up)return '';
  if(/^(VĂN PHÒNG|THANH TRA)\b/.test(up))return 'CHÁNH '+up;
  return 'TRƯỞNG '+up;
 };
 const soRoomItems=[];
 const seenSoL=new Set();
 tiers.soDeptNamed.forEach(x=>{
  const k=(x.dept+'|'+x.name).toLowerCase();
  if(seenSoL.has(k))return;seenSoL.add(k);
  const rUp=(x.role||'TRƯỞNG PHÒNG').trim().toUpperCase();
  const dClean=x.dept.replace(/^Phòng\s+/i,'');
  const cv=/^(?:VĂN PHÒNG|THANH TRA)/i.test(x.dept)?soDeptCv(x.dept):((/PHÒNG$/.test(rUp)&&dClean)?`${rUp} ${dClean.toUpperCase()}`:soDeptCv(x.dept));
  soRoomItems.push({label:`${x.dept} – ${x.name}`,data:{cv,ten:x.name,quyen:'TL. GIÁM ĐỐC'}});
 });
 tiers.soRooms.forEach(x=>{
  if(x.head&&seenSoL.has((x.name+'|'+x.head).toLowerCase()))return;
  if(!x.head&&tiers.soDeptNamed.some(d=>_normRm(d.dept)===_normRm(x.name)))return;
  soRoomItems.push({label:x.name+(x.head?' – '+x.head:''),data:{cv:soDeptCv(x.name),ten:x.head||'',quyen:'TL. GIÁM ĐỐC'}});
 });
 const gSoRooms=grp('Các phòng thuộc Sở',soRoomItems);

 const ttRoomItems=[];
 const seenTtD=new Set();
 tiers.ttDeptsAll.filter(x=>x.name||x.dept).forEach(x=>{
  const rUp=(x.role||'TRƯỞNG PHÒNG').trim().toUpperCase();
  const dRaw=String(x.dept||'').trim();
  const dClean=dRaw.replace(/^Phòng\s+/i,'');
  const cv=(/PHÒNG$/.test(rUp)&&dClean)?`${rUp} ${dClean.toUpperCase()}`:`${rUp} ${dRaw.toUpperCase()}`.trim();
  const shortDept=dClean||dRaw;
  if(x.name)seenTtD.add(_normRm(dRaw));
  ttRoomItems.push({label:`${x.role||'Trưởng/Phó phòng'} ${shortDept}${x.name?' – '+x.name:''}`,data:{cv,ten:x.name||'',quyen:'TL. GIÁM ĐỐC'}});
 });
 tiers.ttRooms.forEach(rm=>{
  const k=_normRm(rm.name);
  if(!k||seenTtD.has(k)||tiers.ttDeptsAll.some(x=>_normRm(x.dept)===k))return;
  seenTtD.add(k);
  const dClean=rm.name.trim().replace(/^Phòng\s+/i,'');
  ttRoomItems.push({label:`TRƯỞNG PHÒNG ${dClean}`,data:{cv:`TRƯỞNG PHÒNG ${dClean.toUpperCase()}`,ten:'',quyen:'TL. GIÁM ĐỐC'}});
 });
 const gTtRooms=grp('Các phòng thuộc '+tiers.ttTitle,ttRoomItems);

 const hasAnyNamed=!!(tiers.soLeadNamed.length||tiers.ttLeadNamed.length||tiers.soDeptNamed.length||tiers.ttDeptNamed.length||tiers.spAll.length||ttRoomItems.length||soRoomItems.length);
 if(leadHint)leadHint.style.display=hasAnyNamed?'none':'';

 if(mode==='nn'&&typeof S!=='undefined'&&S&&S.type==='CV'){
  sel.innerHTML='<option value="">Chọn từ danh bạ</option>'+gSoLead+gTtLead;
  return;
 }
 sel.innerHTML='<option value="">Chọn từ danh bạ</option>'+gSoLead+gTtLead+gSoRooms+gTtRooms;
};
$('#lead').onchange=()=>{const v=$('#lead').value;if(v==='')return;const it=_leadMap[+v];if(!it)return;S.cv=it.cv;S.ten=it.ten||'';S.quyen=it.quyen||'';sync();render()};

let _ptOptMap={},_ptComboMode={},_ptComboInit=false,_ptLastS=null,_ptLastKey='',_ptGdRoleChoices=[],_ptGdActiveChoice=null,_ptPhItems=[];
const _PT_FIELDS=[
 {sel:'#pt-kg-pick',k:'kg',target:'[data-k=kg]',multi:false,ptOnly:true,noEmptyHint:true,getVal:v=>String(v||'')},
 {sel:'#pt-pick-nt',k:'nt',target:'[data-k=nt]',multi:false,getVal:v=>v&&v.name||''},
 {sel:'#pt-pick-ldp',k:'ldp',targetRow:true,multi:false,getVal:v=>v&&v.name||''},
 {sel:'#pt-pick-ph',k:'ph',target:'[data-k=ph]',multi:true,getVal:v=>String(v||'')},
 {sel:'#pt-pick-gd',k:'gd',target:'[data-k=gd]',multi:false,getVal:v=>String(v||'')},
 {sel:'#pt-pick-pgd',k:'pgd',target:'[data-k=pgd]',multi:true,getVal:v=>String(v||'')},
 {sel:'#pt-pick-soph',k:'soPh',target:'[data-k=soPh]',multi:true,getVal:v=>String(v||'')},
 {sel:'#pt-pick-sopgd',k:'soPgd',target:'[data-k=soPgd]',multi:true,getVal:v=>String(v||'')},
 {sel:'#pt-pick-sogd',k:'soGd',target:'[data-k=soGd]',multi:false,getVal:v=>String(v||'')}
];
function _initPtCombos(){
 if(_ptComboInit)return;
 _ptComboInit=true;
 _PT_FIELDS.forEach(cfg=>{
  const sel=$(cfg.sel);if(!sel)return;
  let ctrl=cfg.targetRow?sel.nextElementSibling:q(cfg.target,sel.parentNode);
  if(!ctrl)return;
  if(cfg.multi){
   const wrap=document.createElement('div');
   wrap.className='vts-combo-ta-wrap';
   wrap.dataset.ptWrap=cfg.sel;
   ctrl.parentNode.insertBefore(wrap,ctrl);
   const hd=document.createElement('div');
   hd.className='vts-combo-ta-hd';
   const mini=document.createElement('select');
   mini.className='vts-mini-pick';
   mini.dataset.ptMini=cfg.sel;
   const backBtn=document.createElement('button');
   backBtn.type='button';
   backBtn.className='btn vts-combo-btn';
   backBtn.textContent='Danh bạ';
   backBtn.dataset.ptBack=cfg.sel;
   backBtn.onclick=()=>{_ptComboMode[cfg.sel]='pick';syncPtCombos()};
   hd.appendChild(mini);
   hd.appendChild(backBtn);
   wrap.appendChild(hd);
   wrap.appendChild(ctrl);
   mini.onchange=()=>{
    if(mini.value==='')return;
    const v=(_ptOptMap[cfg.sel]||[])[+mini.value];
    mini.value='';
    if(v==null)return;
    const val=cfg.getVal(v).trim();
    if(val){
     S[cfg.k]=appendLine(S[cfg.k],val);
     ctrl.value=S[cfg.k];
     if(window._vtsDirty)window._vtsDirty.soan=true;
     render();if(typeof saveDrafts==='function')saveDrafts();
    }
   };
   ctrl.addEventListener('input',()=>{
    _ptComboMode[cfg.sel]='custom';
   });
  }else{
   const wrap=document.createElement('div');
   wrap.className='vts-combo-row';
   wrap.dataset.ptWrap=cfg.sel;
   ctrl.parentNode.insertBefore(wrap,ctrl);
   ctrl.style.marginTop='0';
   wrap.appendChild(ctrl);
   const backBtn=document.createElement('button');
   backBtn.type='button';
   backBtn.className='btn vts-combo-btn';
   backBtn.textContent='Danh bạ';
   backBtn.dataset.ptBack=cfg.sel;
   backBtn.onclick=()=>{_ptComboMode[cfg.sel]='pick';syncPtCombos()};
   wrap.appendChild(backBtn);
   wrap.querySelectorAll('input,select').forEach(inp=>{
    inp.addEventListener('input',()=>{_ptComboMode[cfg.sel]='custom'});
   });
  }
 });
}
function _isPhLineForItem(ln,it){
 const l0=String(ln||'').trim().toLowerCase();
 if(!l0||!it)return false;
 const lClean=l0.replace(/^phòng\s+/i,'').trim();
 const vLow=String(it.val||'').trim().toLowerCase();
 const nClean=String(it.name||'').replace(/^Phòng\s+/i,'').trim().toLowerCase();
 const aLow=String(it.abbr||'').trim().toLowerCase();
 return l0===vLow||(nClean&&lClean===nClean)||(aLow&&(lClean===aLow||l0==='phòng '+aLow));
}
function syncPtCombos(){
 _initPtCombos();
 const pk=mode+':'+S.type;if(_ptLastS!==S||_ptLastKey!==pk){_ptLastS=S;_ptLastKey=pk;_ptComboMode={}}
 _PT_FIELDS.forEach(cfg=>{
  const sel=$(cfg.sel);if(!sel)return;
  const wrap=q(`[data-pt-wrap="${cfg.sel}"]`),backBtn=q(`[data-pt-back="${cfg.sel}"]`);
  let ptHint=q(`[data-pt-hint="${cfg.sel}"]`);
  if(cfg.ptOnly&&!(mode==='nn'&&typeof kind==='function'&&kind()==='pt')){
   sel.style.display='none';
   if(wrap)wrap.style.display='';
   if(backBtn)backBtn.style.display='none';
   if(ptHint)ptHint.style.display='none';
   return;
  }
  const opts=_ptOptMap[cfg.sel]||[],hasOpts=opts.length>0;
  const curRaw=String(S[cfg.k]||'').trim();
  if(!cfg.noEmptyHint&&!ptHint&&sel.parentNode){
   ptHint=document.createElement('div');
   ptHint.className='vts-dir-hint';
   ptHint.dataset.ptHint=cfg.sel;
   ptHint.textContent='Hãy cấu hình danh bạ trong mục Cấu hình đơn vị';
   const anchor=(wrap&&wrap.parentNode===sel.parentNode)?wrap:sel;
   anchor.insertAdjacentElement('afterend',ptHint);
  }
  if(cfg.sel==='#pt-pick-gd'&&mode==='nn'&&typeof kind==='function'&&kind()==='pt'){
   sel.style.display='none';
   const hideNameCtrl=Boolean(_ptGdActiveChoice&&(_ptGdActiveChoice.isBlank||_ptGdActiveChoice.hasDir));
   if(wrap)wrap.style.display=hideNameCtrl?'none':'';
   if(backBtn)backBtn.style.display='none';
   if(ptHint)ptHint.style.display=(hideNameCtrl||hasOpts)?'none':'';
   return;
  }
  if(cfg.sel==='#pt-pick-ph'&&mode==='nn'&&typeof kind==='function'&&kind()==='pt'&&hasOpts){
   const firstLine=curRaw.split('\n').map(x=>x.trim()).find(Boolean)||'';
   const mIdx=firstLine?_ptPhItems.findIndex(it=>_isPhLineForItem(firstLine,it)):-1;
   sel.style.display='';
   if(wrap)wrap.style.display='none';
   if(backBtn)backBtn.style.display='none';
   if(ptHint)ptHint.style.display='none';
   sel.value=mIdx>=0?String(mIdx):'';
   return;
  }
  if(ptHint)ptHint.style.display=hasOpts?'none':'';
  if(cfg.multi){
   const mini=q(`[data-pt-mini="${cfg.sel}"]`);
   if(mini){
    const clones=Array.from(sel.children).filter(c=>c.value!=='__custom__').map(c=>c.cloneNode(true));
    mini.innerHTML='';
    clones.forEach((c,ci)=>{if(ci===0&&c.tagName==='OPTION'&&c.value==='')c.textContent=hasOpts?'+ Thêm từ danh bạ':'Chưa cấu hình danh bạ';mini.appendChild(c)});
    mini.style.display=hasOpts?'':'none';
   }
   const lines=curRaw.split('\n').map(x=>x.trim()).filter(Boolean);
   const matchIdx=lines.length===1?opts.findIndex(v=>cfg.getVal(v).trim().toLowerCase()===lines[0].toLowerCase()):-1;
   const um=_ptComboMode[cfg.sel]||'';
   const useCustom=um==='custom'||(um!=='pick'&&(lines.length>1||(lines.length===1&&matchIdx<0)));
   if(useCustom){
    sel.style.display='none';
    if(wrap)wrap.style.display='';
    if(backBtn)backBtn.style.display='';
   }else{
    sel.style.display='';
    if(wrap)wrap.style.display='none';
    sel.value=matchIdx>=0?String(matchIdx):'';
   }
   return;
  }
  let matchIdx=-1;
  if(curRaw){
   if(cfg.sel==='#pt-pick-nt'){
    const roleL=String(S.ntRole||'').trim().toLowerCase(),dvnL=String(S.dvn||'').trim().toLowerCase();
    matchIdx=opts.findIndex(v=>v&&String(v.name||'').trim().toLowerCase()===curRaw.toLowerCase()&&(!roleL||String(v.role||'').trim().toLowerCase()===roleL)&&(!dvnL||!v.dept||String(v.dept||'').replace(/^Phòng\s+/i,'').trim().toLowerCase()===dvnL));
    if(matchIdx<0)matchIdx=opts.findIndex(v=>v&&String(v.name||'').trim().toLowerCase()===curRaw.toLowerCase());
   }else if(cfg.sel==='#pt-pick-ldp'){
    const rRole=String(S.ldpRole||'').trim().toUpperCase(),dvnL=String(S.dvn||'').trim().toLowerCase();
    matchIdx=opts.findIndex(v=>v&&String(v.name||'').trim().toLowerCase()===curRaw.toLowerCase()&&(!rRole||_normLdpRole(v.role)===rRole)&&(!dvnL||String(v.dept||'').replace(/^Phòng\s+/i,'').trim().toLowerCase()===dvnL));
    if(matchIdx<0)matchIdx=opts.findIndex(v=>v&&String(v.name||'').trim().toLowerCase()===curRaw.toLowerCase()&&(!rRole||_normLdpRole(v.role)===rRole));
    if(matchIdx<0)matchIdx=opts.findIndex(v=>v&&String(v.name||'').trim().toLowerCase()===curRaw.toLowerCase());
   }else{
    matchIdx=opts.findIndex(v=>cfg.getVal(v).trim().toLowerCase()===curRaw.toLowerCase());
   }
  }
  const um=_ptComboMode[cfg.sel]||'';
  const useCustom=um==='custom'||(um!=='pick'&&!!curRaw&&matchIdx<0);
  if(useCustom){
   sel.style.display='none';
   if(wrap)wrap.style.display='';
   if(backBtn)backBtn.style.display='';
  }else{
   sel.style.display='';
   if(wrap)wrap.style.display='none';
   sel.value=matchIdx>=0?String(matchIdx):'';
  }
 });
}
function fillPtPickers(){
 ensureDir();
 const EMPTY_DIR='Chưa cấu hình danh bạ';
 const setSel=(id,placeholder,groups,emptyHint,isMulti,noCustom)=>{
  const el=$(id);if(!el)return;
  _ptOptMap[id]=[];
  let optsHtml='',count=0;
  groups.forEach(g=>{
   const opts=g.items.filter(Boolean).map(it=>{const idx=_ptOptMap[id].length;_ptOptMap[id].push(it.val);count++;return `<option value="${idx}">${esc(it.label)}</option>`}).join('');
   if(opts)optsHtml+=g.title?`<optgroup label="${at(g.title)}">${opts}</optgroup>`:opts;
  });
  const topLabel=count?placeholder:(emptyHint||EMPTY_DIR);
  let html=`<option value="">${esc(topLabel)}</option>`+optsHtml;
  if(!(noCustom&&count))html+=`<option value="__custom__">${isMulti?'✎ Nhập thông tin / Nhiều dòng':'✎ Nhập thông tin'}</option>`;
  el.innerHTML=html;
 };
 const isPtMode=typeof kind==='function'&&kind()==='pt';
 const curO=isPtMode?getPtCenterOrg():findCqOrgByConfig();
 const tiers=_collectDirTiers(curO);
 const activeRm=(S.dvn||'').replace(/^Phòng\s+/i,'').trim().toLowerCase();
 const groupByDept=(list,prefixTitle,lblFn,valFn)=>{
  const map=new Map();
  list.forEach(x=>{const d=x.dept.trim()||'Khác';if(!map.has(d))map.set(d,[]);map.get(d).push({label:lblFn(x),val:valFn(x)})});
  const keys=[...map.keys()].sort((a,b)=>{
   const am=activeRm&&_normRm(a)===activeRm?1:0;
   const bm=activeRm&&_normRm(b)===activeRm?1:0;
   return bm-am;
  });
  return keys.map(k=>({title:prefixTitle?`${prefixTitle}: ${k}`:k,items:map.get(k)}));
 };

 const isPho=r=>isPhoRole(r);
 const isGd=r=>!isPhoRole(r);
 const soGd=tiers.soLeadNamed.filter(x=>isGd(x.role));
 const soPgd=tiers.soLeadNamed.filter(x=>isPho(x.role));
 const ttGd=tiers.ttLeadNamed.filter(x=>isGd(x.role));
 const ttPgd=tiers.ttLeadNamed.filter(x=>isPho(x.role));

 const fillDl=(id,arr)=>{const dl=$(id);if(!dl)return;const seen=new Set();dl.innerHTML=arr.map(x=>String(x||'').trim()).filter(s=>s&&!seen.has(s)&&(seen.add(s),true)).map(s=>`<option value="${at(s)}">`).join('')};
 const isSkOrg=Boolean(curO&&curO.id==='skhcn');
 const isCenterOrg=Boolean(curO&&curO.id!=='skhcn'&&curO.id!=='ub');
 const orgDepts=isPtMode?(isSkOrg?tiers.soDeptNamed:(isCenterOrg?tiers.ttDeptNamed:[...tiers.soDeptNamed,...tiers.ttDeptNamed])):[...tiers.soDeptNamed,...tiers.ttDeptNamed];
 const orgSps=isPtMode?(isSkOrg?tiers.spSkhcn:(isCenterOrg?tiers.spTt:tiers.spAll)):tiers.spAll;
 const roomSps=(isPtMode&&activeRm)?orgSps.filter(x=>_normRm(x.dept)===activeRm):orgSps;
 const roomDepts=(isPtMode&&activeRm)?orgDepts.filter(x=>_normRm(x.dept)===activeRm):orgDepts;

 fillDl('#dl-nt',(isPtMode&&activeRm)?[...roomSps.map(x=>x.name),...roomDepts.map(x=>x.name)]:[...(isCenterOrg?[]:soGd.map(x=>x.name)),...(isCenterOrg?[]:soPgd.map(x=>x.name)),...(isSkOrg?[]:ttGd.map(x=>x.name)),...(isSkOrg?[]:ttPgd.map(x=>x.name)),...orgDepts.map(x=>x.name),...orgSps.map(x=>x.name)]);
 fillDl('#dl-ldp',roomDepts.map(x=>x.name));
 fillDl('#dl-tt-gd',[...ttGd.map(x=>x.name),...soGd.map(x=>x.name)]);
 fillDl('#dl-so-gd',soGd.map(x=>x.name));

 // 1. Người trình: nếu đã chọn Phòng soạn trong Phiếu trình thì chỉ hiển thị chuyên viên thuộc đúng cơ quan & phòng đó; nếu chưa chọn phòng thì hiển thị theo thứ tự ưu tiên của cơ quan đang chọn
 const ntGroups=(isPtMode&&activeRm)
  ?groupByDept(roomSps,'Chuyên viên',x=>`${x.name} (${x.role||'Chuyên viên'})`,x=>({name:x.name,role:x.role||'Chuyên viên',dept:x.dept}))
  :[
   ...(((!isPtMode||!isCenterOrg)&&tiers.soLeadNamed.length)?[{title:'Lãnh đạo Sở',items:tiers.soLeadNamed.map(x=>({label:`${x.role} – ${x.name}`,val:{name:x.name,role:x.role||'Lãnh đạo Sở',dept:'',noDept:true}}))}]:[]),
   ...(((!isPtMode||!isSkOrg)&&tiers.ttLeadNamed.length)?[{title:'Lãnh đạo '+tiers.ttTitle,items:tiers.ttLeadNamed.map(x=>({label:`${x.role} – ${x.name}`,val:{name:x.name,role:x.role||'Lãnh đạo Trung tâm',dept:'',noDept:true}}))}]:[]),
   ...(((!isPtMode||!isCenterOrg)&&tiers.soDeptNamed.length)?[{title:'Phòng thuộc Sở',items:tiers.soDeptNamed.map(x=>({label:`${x.name} (${x.role} – ${x.dept})`,val:{name:x.name,role:x.role||'Trưởng phòng',dept:x.dept}}))}]:[]),
   ...(((!isPtMode||!isSkOrg)&&tiers.ttDeptNamed.length)?[{title:'Phòng thuộc '+tiers.ttTitle,items:tiers.ttDeptNamed.map(x=>({label:`${x.name} (${x.role} – ${x.dept})`,val:{name:x.name,role:x.role||'Trưởng phòng',dept:x.dept}}))}]:[]),
   ...groupByDept(orgSps,'Chuyên viên',x=>`${x.name} (${x.role||'Chuyên viên'})`,x=>({name:x.name,role:x.role||'Chuyên viên',dept:x.dept}))
  ];
 setSel('#pt-pick-nt','Chọn từ danh bạ',ntGroups,EMPTY_DIR);

 // 2. Lãnh đạo phòng: nếu đã chọn Phòng soạn trong Phiếu trình thì chỉ hiển thị lãnh đạo của đúng phòng đó
 let ldpGroups=[];
 if(isPtMode&&activeRm){
  if(roomDepts.length){
   if(isSkOrg){
    ldpGroups=[{title:'Phòng thuộc Sở',items:roomDepts.map(x=>({label:`${x.role} ${x.dept.replace(/^Phòng\s+/i,'')} – ${x.name}`,val:{name:x.name,role:x.role,dept:x.dept}}))}];
   }else{
    ldpGroups=groupByDept(roomDepts,isCenterOrg?('Phòng thuộc '+tiers.ttTitle):'Lãnh đạo phòng',x=>`${x.role} – ${x.name}`,x=>({name:x.name,role:x.role,dept:x.dept}));
   }
  }
 }else{
  ldpGroups=[
   ...(((!isPtMode||!isCenterOrg)&&tiers.soDeptNamed.length)?[{title:'Phòng thuộc Sở',items:tiers.soDeptNamed.map(x=>({label:`${x.role} ${x.dept.replace(/^Phòng\s+/i,'')} – ${x.name}`,val:{name:x.name,role:x.role,dept:x.dept}}))}]:[]),
   ...((!isPtMode||!isSkOrg)?groupByDept(tiers.ttDeptNamed,'Phòng thuộc '+(isCenterOrg?tiers.ttTitle:'Trung tâm'),x=>`${x.role} – ${x.name}`,x=>({name:x.name,role:x.role,dept:x.dept})):[])
  ];
 }
 setSel('#pt-pick-ldp','Chọn từ danh bạ',ldpGroups,EMPTY_DIR);

 // 3. Phòng liên quan: đúng theo cơ quan đang chọn, ẩn phòng đang trình và hiển thị theo ký hiệu phòng (VD: PHÒNG TTTK)
 const activeAbbr=(isPtMode&&typeof window._vtsGetPtRoomAbbr==='function'?window._vtsGetPtRoomAbbr():'').trim().toLowerCase();
 if(isPtMode)_stripActivePtRoomFromPh();
 const _keepPhRoom=r=>{
  if(!r||!String(r.name||'').trim())return false;
  if(!isPtMode)return true;
  const rn=String(r.name||'').replace(/^Phòng\s+/i,'').trim().toLowerCase();
  const ra=String(r.abbr||'').trim().toLowerCase();
  if(activeRm&&rn&&rn===activeRm)return false;
  if(activeAbbr&&ra&&ra===activeAbbr)return false;
  return true;
 };
 const _phItem=r=>{
  const nm=String(r.name||'').trim(),ab=String(r.abbr||'').trim().toUpperCase();
  const nmUp=nm.toUpperCase();
  const val=(ab&&!/^(?:THANH TRA|TRUNG TÂM|SỞ|BAN|CHI CỤC)(?=\s|$)/.test(nmUp)&&!(/^VĂN\s+PHÒNG(?=\s|$)/.test(nmUp)&&ab==='VP'))?('PHÒNG '+ab):nm;
  return{label:ab?`${nm} (${ab})`:nm,val,name:nm,abbr:ab};
 };
 const phGroups=[];
 if(curO&&curO.id==='skhcn'){
  const list=tiers.soRooms.filter(_keepPhRoom).map(_phItem);
  if(list.length)phGroups.push({title:'Các phòng thuộc Sở KH&CN',items:list});
 }else if(curO){
  const list=getPtCenterRooms(curO).filter(_keepPhRoom).map(_phItem);
  if(list.length)phGroups.push({title:'Các phòng thuộc '+(curO.s||sent(curO.n)),items:list});
 }else{
  const sList=tiers.soRooms.filter(_keepPhRoom).map(_phItem);
  const tList=tiers.ttRooms.filter(_keepPhRoom).map(_phItem);
  if(sList.length)phGroups.push({title:'Các phòng thuộc Sở',items:sList});
  if(tList.length)phGroups.push({title:'Các phòng thuộc '+tiers.ttTitle,items:tList});
 }
 _ptPhItems=phGroups.flatMap(g=>g.items||[]);
 setSel('#pt-pick-ph','Chọn từ danh bạ',phGroups,EMPTY_DIR,false,true);

 // 0. Kính gửi trong Phiếu trình (Lãnh đạo Trung tâm / Lãnh đạo Sở / Giám đốc / Phó Giám đốc)
 const kgOpts=isSkOrg
  ?['Lãnh đạo Sở','Giám đốc Sở','Phó Giám đốc Sở','Lãnh đạo','Giám đốc','Phó Giám đốc']
  :(isCenterOrg
   ?['Lãnh đạo Trung tâm','Giám đốc Trung tâm','Phó Giám đốc Trung tâm','Lãnh đạo','Giám đốc','Phó Giám đốc']
   :['Lãnh đạo','Giám đốc','Phó Giám đốc','Lãnh đạo Trung tâm','Lãnh đạo Sở']);
 setSel('#pt-kg-pick','— Chọn đối tượng kính trình —',[{title:'Đối tượng kính trình',items:kgOpts.map(v=>({label:v,val:v}))}],'');

 // Cập nhật nhãn, chức danh & lựa chọn lãnh đạo gộp 1 ô duy nhất trong Phiếu trình theo Sở vs Trung tâm
 const gdLbl=q('#pt-gd-lbl'),gdRoleEl=q('#pt-gd-role'),gdIn=q('[data-k=gd]');
 const phTxtEl=q('#pt-ph-txt'),pgdTxtEl=q('#pt-pgd-txt');
 const soSophLbl=q('#pt-soph-lbl'),soSophW=q('#soph-w'),soSopgdLbl=q('#pt-sopgd-lbl'),soSopgdW=q('#sopgd-w'),soSogdLbl=q('#pt-sogd-lbl'),soSogdW=q('#sogd-w');
 if(isPtMode){
  if(isSkOrg){
   if(gdLbl)gdLbl.textContent='Lãnh đạo Sở phê duyệt';
   if(S.gdRole==='LÃNH ĐẠO TRUNG TÂM')S.gdRole='LÃNH ĐẠO SỞ';
   else if(S.gdRole==='PHÓ GIÁM ĐỐC')S.gdRole='PHÓ GIÁM ĐỐC SỞ';
   if(gdIn)gdIn.placeholder='Họ tên Lãnh đạo Sở';
   if(phTxtEl)phTxtEl.textContent='Có ý kiến của phòng liên quan (thuộc Sở)';
   if(pgdTxtEl)pgdTxtEl.textContent='Có Phó Giám đốc Sở cho ý kiến';
   [soSophLbl,soSophW,soSopgdLbl,soSopgdW,soSogdLbl,soSogdW].forEach(el=>{if(el)el.style.display='none'});
  }else{
   if(gdLbl)gdLbl.textContent='Lãnh đạo Trung tâm';
   if(S.gdRole==='LÃNH ĐẠO SỞ')S.gdRole='LÃNH ĐẠO TRUNG TÂM';
   else if(S.gdRole==='PHÓ GIÁM ĐỐC SỞ')S.gdRole='PHÓ GIÁM ĐỐC';
   else if(S.gdRole==='GIÁM ĐỐC TRUNG TÂM')S.gdRole='';
   if(gdIn)gdIn.placeholder='Họ tên Giám đốc';
   if(phTxtEl)phTxtEl.textContent='Có ý kiến của phòng liên quan (thuộc Trung tâm)';
   if(pgdTxtEl)pgdTxtEl.textContent='Có Phó Giám đốc Trung tâm cho ý kiến';
   if(soSophLbl)soSophLbl.style.display='';
   if(soSophW)soSophW.style.display=S.soPhOn?'':'none';
   if(soSopgdLbl)soSopgdLbl.style.display='';
   if(soSopgdW)soSopgdW.style.display=S.soPgdOn?'':'none';
   if(soSogdLbl)soSogdLbl.style.display='';
   if(soSogdW)soSogdW.style.display=S.soGdOn?'':'none';
  }
 }

 // 4. Lãnh đạo Trung tâm / Lãnh đạo Sở: gộp chức danh + danh bạ thành 1 ô duy nhất
 const gdTitle=isSkOrg?'GIÁM ĐỐC SỞ':'GIÁM ĐỐC';
 const pgdTitle=isSkOrg?'PHÓ GIÁM ĐỐC SỞ':'PHÓ GIÁM ĐỐC';
 const ldTitle=isSkOrg?'LÃNH ĐẠO SỞ':'LÃNH ĐẠO TRUNG TÂM';
 const gdNamedPool=isSkOrg?soGd:(curO?ttGd:[...soGd,...ttGd]);
 const pgdNamedPool=isSkOrg?soPgd:(curO?ttPgd:[...soPgd,...ttPgd]);
 _ptGdRoleChoices=[];
 if(gdNamedPool.length){
  gdNamedPool.forEach(x=>_ptGdRoleChoices.push({role:'',name:x.name,label:`${gdTitle} – ${x.name}`,hasDir:true}));
 }else{
  _ptGdRoleChoices.push({role:'',name:'',label:gdTitle,hasDir:false});
 }
 if(pgdNamedPool.length){
  pgdNamedPool.forEach(x=>_ptGdRoleChoices.push({role:pgdTitle,name:x.name,label:`${pgdTitle} – ${x.name}`,hasDir:true}));
 }else{
  _ptGdRoleChoices.push({role:pgdTitle,name:'',label:pgdTitle,hasDir:false});
 }
 _ptGdRoleChoices.push({role:ldTitle,name:'',label:ldTitle,isBlank:true});
 if(gdRoleEl){
  gdRoleEl.innerHTML=_ptGdRoleChoices.map((c,i)=>`<option value="${i}">${esc(c.label)}</option>`).join('');
  let selIdx=-1;
  const curGdName=String(S.gd||'').trim().toLowerCase();
  if(/^LÃNH ĐẠO/i.test(S.gdRole||'')){
   selIdx=_ptGdRoleChoices.findIndex(c=>c.isBlank);
   if(isPtMode)S.gd='';
  }else if(isPhoRole(S.gdRole)){
   selIdx=_ptGdRoleChoices.findIndex(c=>!c.isBlank&&isPhoRole(c.role)&&curGdName&&c.name.toLowerCase()===curGdName);
   if(selIdx<0)selIdx=_ptGdRoleChoices.findIndex(c=>!c.isBlank&&isPhoRole(c.role));
  }else{
   selIdx=_ptGdRoleChoices.findIndex(c=>!c.isBlank&&!c.role&&curGdName&&c.name.toLowerCase()===curGdName);
   if(selIdx<0)selIdx=_ptGdRoleChoices.findIndex(c=>!c.isBlank&&!c.role);
  }
  if(selIdx<0)selIdx=0;
  _ptGdActiveChoice=_ptGdRoleChoices[selIdx]||null;
  if(isPtMode&&_ptGdActiveChoice&&_ptGdActiveChoice.hasDir)S.gd=_ptGdActiveChoice.name;
  gdRoleEl.value=String(selIdx);
 }

 const gdGroups=[];
 if(isSkOrg){
  const soAll=[...soGd,...soPgd];
  if(soAll.length)gdGroups.push({title:'Lãnh đạo Sở',items:soAll.map(x=>({label:`${x.role} – ${x.name}`,val:x.name}))});
 }else{
  if(!curO&&soGd.length)gdGroups.push({title:'Lãnh đạo Sở',items:soGd.map(x=>({label:`${x.role} – ${x.name}`,val:x.name}))});
  const ttAll=[...ttGd,...ttPgd];
  if(ttAll.length)gdGroups.push({title:'Lãnh đạo '+tiers.ttTitle,items:ttAll.map(x=>({label:`${x.role} – ${x.name}`,val:x.name}))});
 }
 setSel('#pt-pick-gd','Chọn từ danh bạ',gdGroups,EMPTY_DIR);

 const pgdGroups=[];
 if(soPgd.length&&(!curO||curO.id==='skhcn'))pgdGroups.push({title:'Lãnh đạo Sở',items:soPgd.map(x=>({label:`${x.role} – ${x.name}`,val:x.name}))});
 if(ttPgd.length&&!isSkOrg)pgdGroups.push({title:'Lãnh đạo '+tiers.ttTitle,items:ttPgd.map(x=>({label:`${x.role} – ${x.name}`,val:x.name}))});
 setSel('#pt-pick-pgd','Chọn từ danh bạ',pgdGroups,EMPTY_DIR,true);

 // 5. Phòng chuyên môn Sở, Phó Giám đốc Sở, Giám đốc Sở
 setSel('#pt-pick-soph','Chọn từ danh bạ',[
  {title:'Các phòng thuộc Sở KH&CN',items:tiers.soRooms.map(x=>({label:x.name+(x.head?' ('+x.head+')':''),val:x.name}))}
 ],EMPTY_DIR,true);

 setSel('#pt-pick-sopgd','Chọn từ danh bạ',[
  {title:'Lãnh đạo Sở',items:soPgd.map(x=>({label:`${x.role} – ${x.name}`,val:x.name}))}
 ],EMPTY_DIR,true);

 setSel('#pt-pick-sogd','Chọn từ danh bạ',[
  {title:'Lãnh đạo Sở',items:soGd.map(x=>({label:`${x.role} – ${x.name}`,val:x.name}))}
 ],EMPTY_DIR);

 syncPtCombos();
}

const shortName=nm=>{const ps=String(nm||'').trim().split(/\s+/).filter(Boolean);return ps.length?ps[ps.length-1]:''};
const formatNtInfo=(name,role,dept)=>_vtsFormatNtInfo(name,role,dept);
const applyDrafterToNn=(sn,dvVal)=>{
 C.drafter=sn||'';
 const dv=(dvVal||S.dv||C.dv||'TTTK').trim();
 const luLine=`- Lưu: VT, ${dv}.${C.drafter?' '+C.drafter:''}`;
 if(mode!=='dang'){
  if(!S.nn||!S.nn.trim())S.nn='- Như trên;\n'+luLine;
  else if(/^(-\s*Lưu:\s*VT,)[^\n]*$/m.test(S.nn))S.nn=S.nn.replace(/^(-\s*Lưu:\s*VT,)[^\n]*$/m,luLine);
  else S.nn=S.nn.trimEnd()+'\n'+luLine;
 }
};

const appendLine=(cur,val)=>{const lines=(cur||'').split('\n').map(x=>x.trim()).filter(Boolean);if(!lines.some(l=>l.toLowerCase()===val.toLowerCase()))lines.push(val);return lines.join('\n')};
const bindSel=(id,fn,onClear)=>{const el=$(id);if(!el)return;el.onchange=()=>{if(el.value==='__custom__'){_ptComboMode[id]='custom';syncPtCombos();const w=q(`[data-pt-wrap="${id}"]`);const f=w&&w.querySelector('input,textarea,select');if(f)f.focus();return}_ptComboMode[id]='pick';if(el.value===''){if(onClear)onClear();sync();vis();syncSoanOrg();fillPtPickers();render();return}const v=(_ptOptMap[id]||[])[+el.value];if(v==null)return;fn(v);sync();vis();syncSoanOrg();fillPtPickers();render()}};
bindSel('#pt-pick-nt',v=>{
 S.nt=v.name;
 S.ntRole=v.role||'Chuyên viên';
 S._ntNoDept=!!v.noDept;
 const allRooms=[...getPtCenterRooms(getPtCenterOrg()),...(typeof getTtRooms==='function'?getTtRooms():[]),...(C.dir&&Array.isArray(C.dir.soDepts)?C.dir.soDepts.map(x=>({name:String(x.name||'').trim(),abbr:String(x.abbr||'').trim().toUpperCase()})):[])];
 if(v.dept){
  S.dvn=v.dept.replace(/^Phòng\s+/i,'').trim();
  const rm=allRooms.find(r=>_normRm(r.name)===_normRm(v.dept));
  if(rm&&rm.abbr){setC('dv',rm.abbr);S.dv=rm.abbr}
  _stripActivePtRoomFromPh();
 }
 const deptFull=S._ntNoDept?'':(v.dept||_vtsDeptWithPrefix(S.dvn));
 const info=formatNtInfo(v.name,S.ntRole,deptFull);
 S.ntInfo=info;
 if(S.nd&&/^[ \t]*Người trình:/m.test(S.nd))S.nd=S.nd.replace(/^[ \t]*Người trình:.*$/m,'Người trình: '+info);
 applyDrafterToNn(shortName(v.name),S.dv||C.dv);
},()=>{S.nt='';S.ntInfo='';S.ntRole='';S._ntNoDept=false;if(S.nd&&/^[ \t]*Người trình:/m.test(S.nd))S.nd=S.nd.replace(/^[ \t]*Người trình:.*$/m,'Người trình: …')});
const ntIn=q('[data-k=nt]');
if(ntIn){
 const syncNtFromInput=isCommit=>{
  S._ntNoDept=false;
  const nm=(ntIn.value||S.nt||'').trim();
  const info=nm?formatNtInfo(nm,S.ntRole||'Chuyên viên',_vtsDeptWithPrefix(S.dvn)):'';
  S.ntInfo=info;
  if(S.nd&&/^[ \t]*Người trình:/m.test(S.nd)){
   S.nd=S.nd.replace(/^[ \t]*Người trình:.*$/m,'Người trình: '+(info||'…'));
  }
  if(isCommit){applyDrafterToNn(shortName(nm),S.dv||C.dv);sync();render()}
 };
 ntIn.addEventListener('input',()=>syncNtFromInput(false));
 ntIn.addEventListener('change',()=>syncNtFromInput(true));
}
bindSel('#pt-pick-ldp',v=>{
 S.ldp=v.name||'';
 S.ldpRole=_normLdpRole(v.role);
 if(v.dept){
  const prevDvn=_normRm(S.dvn);
  S.dvn=String(v.dept).replace(/^Phòng\s+/i,'').trim();
  const rmList=[...getPtCenterRooms(getPtCenterOrg()),...(typeof getTtRooms==='function'?getTtRooms():[]),...(C.dir&&Array.isArray(C.dir.soDepts)?C.dir.soDepts.map(x=>({name:String(x.name||'').trim(),abbr:String(x.abbr||'').trim().toUpperCase()})):[])];
  const rm=rmList.find(r=>_normRm(r.name)===_normRm(v.dept));
  if(rm&&rm.abbr)S.dv=rm.abbr;
  _stripActivePtRoomFromPh();
  if(!prevDvn&&S.nt&&!S._ntNoDept){
   const info=formatNtInfo(S.nt,S.ntRole||'Chuyên viên',_vtsDeptWithPrefix(S.dvn));
   S.ntInfo=info;
   if(S.nd&&/^[ \t]*Người trình:/m.test(S.nd))S.nd=S.nd.replace(/^[ \t]*Người trình:.*$/m,'Người trình: '+info);
  }
 }
 if(typeof saveDrafts==='function')saveDrafts();
},()=>{S.ldp='';S.ldpRole=''});
bindSel('#pt-kg-pick',v=>{S.kg=v},()=>{S.kg=''});
bindSel('#pt-pick-ph',v=>{S.phOn=true;S.ph=String(v||'')},()=>{S.ph=''});
bindSel('#pt-pick-gd',v=>{S.gd=v},()=>{S.gd=''});
const _gdRoleElBind=q('#pt-gd-role');
if(_gdRoleElBind){
 _gdRoleElBind.onchange=()=>{
  const it=_ptGdRoleChoices[+_gdRoleElBind.value];
  if(!it)return;
  _ptGdActiveChoice=it;
  S.gdRole=it.role||'';
  if(it.isBlank)S.gd='';
  else if(it.hasDir)S.gd=it.name||'';
  else{
   const curGdL=String(S.gd||'').trim().toLowerCase();
   if(curGdL&&_ptGdRoleChoices.some(x=>x.hasDir&&String(x.name||'').trim().toLowerCase()===curGdL))S.gd='';
  }
  if(window._vtsDirty)window._vtsDirty.soan=true;
  sync();vis();render();if(typeof saveDrafts==='function')saveDrafts();
 };
}
bindSel('#pt-pick-pgd',v=>{S.pgdOn=true;S.pgd=v},()=>{S.pgd=''});
bindSel('#pt-pick-soph',v=>{S.soPhOn=true;S.soPh=v},()=>{S.soPh=''});
bindSel('#pt-pick-sopgd',v=>{S.soPgdOn=true;S.soPgd=v},()=>{S.soPgd=''});
bindSel('#pt-pick-sogd',v=>{S.soGdOn=true;S.soGd=v},()=>{S.soGd=''});

const _syOrig=sync;sync=function(){_syOrig();syncPtCombos();syncDvPicker()};
const _typeEl=q('[data-k=type]');
if(_typeEl)_typeEl.addEventListener('change',()=>{
 if(mode==='nn'&&S.type==='PT'){
  S.nt='';S.ntInfo='';S.ntRole='';S._ntNoDept=false;S.dvn='';S.ldp='';S.ldpRole='';
  if(S.nd)S.nd=S.nd.replace(/^[ \t]*Người trình:.*$/m,'Người trình: …').replace(/^Vậy phòng\s+.*?\s+kính trình/m,'Vậy phòng … kính trình');
  vis();sync();render();if(typeof saveDrafts==='function')saveDrafts();
 }
});
const _cfiOrig=$('#cfi')&&$('#cfi').onclick;
if(_cfiOrig)$('#cfi').onclick=()=>{_cfiOrig();ensureDir();syncDirToLegacy();syncRoomsToOrg();_redrawDir();if(Lc._orgSync)Lc._orgSync();if(Rc._orgSync)Rc._orgSync();fillLead();syncSoanOrg();fillPtPickers();syncDvPicker();sync();render()};
syncSoanOrg();fillPtPickers();

/* ---------- Quy chuẩn văn bản (Hình 14-15) và Lịch sử theo khối ---------- */
let kbF='cq',kbKind='all',kbView='grid',kbSelId='kho-giay',kbDetOpen=true,hsF='cq',hsFolder='__all__',hsQ='',hsTypeF='',hsDateF='',hsStF='';
function seg(target,get,set,fn){const d=document.createElement('div');d.className='bar blk';
 d.innerHTML=[['','Tất cả'],['cq','Khối Chính quyền'],['dang','Khối Đảng']].map(x=>`<button class="btn" data-f="${x[0]}">${x[1]}</button>`).join('');
 const mark=()=>[...d.children].forEach(b=>b.classList.toggle('on',b.dataset.f==get()));
 d._mark=mark;
 d.onclick=e=>{const b=e.target.closest('button');if(!b)return;set(b.dataset.f);mark();fn()};mark();target.before(d);return d}

const KB_RICH_DEFAULT=[
 {id:'kho-giay',ico:'📏',group:'cq',kind:'rule',title:'Khổ giấy, lề và phông chữ',short:'Chọn khổ giấy, đặt lề và dùng phông chữ đúng trước khi soạn thảo.',law:'Nghị định 30/2020/NĐ-CP',date:'05/03/2020',sections:[
  {num:'01',title:'Thiết lập trang',rows:[['Khổ giấy','A4 · 210 × 297 mm'],['Hướng giấy','Theo chiều dài khổ A4'],['Lề trên / dưới','20–25 mm'],['Lề trái','30–35 mm'],['Lề phải','15–20 mm']],ref:'Phụ lục I · Phần I · Mục I.1–3'},
  {num:'02',title:'Chữ và số trang',rows:[['Phông / mã','Times New Roman · Unicode TCVN 6909:2001'],['Màu chữ','Đen'],['Cỡ / kiểu chữ','13–14 pt (nội dung) · Theo từng thành phần thể thức'],['Số trang','Từ 1 · chữ số Ả Rập · 13–14 pt · chữ đứng'],['Vị trí số trang','Giữa phần lề trên; không hiện số trang thứ nhất']],ref:'Phụ lục I · Phần I · Mục I.4–7'}
 ]},
 {id:'quoc-hieu',ico:'AT',group:'cq',kind:'rule',title:'Quốc hiệu – Tiêu ngữ',short:'Ghi đúng Quốc hiệu, Tiêu ngữ và bố trí hai dòng ở phần đầu văn bản.',law:'Nghị định 30/2020/NĐ-CP',date:'05/03/2020',sections:[
  {num:'01',title:'Quốc hiệu',rows:[['Nội dung','CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM'],['Kiểu chữ','In hoa · cỡ 12–13 pt · chữ đứng, đậm'],['Vị trí','Ô bên phải phần đầu văn bản']],ref:'Phụ lục I · Phần II · Mục 1a'},
  {num:'02',title:'Tiêu ngữ',rows:[['Nội dung','Độc lập - Tự do - Hạnh phúc'],['Kiểu chữ','Chữ thường · cỡ 13–14 pt · chữ đứng, đậm'],['Đường kẻ dưới','Nét liền dài bằng độ dài dòng Tiêu ngữ']],ref:'Phụ lục I · Phần II · Mục 1b'}
 ]},
 {id:'co-quan',ico:'🏛',group:'cq',kind:'rule',title:'Tên cơ quan ban hành',short:'Ghi tên cơ quan đúng thẩm quyền; phân biệt kiểu chữ của cơ quan chủ quản và cơ quan ban hành.',law:'Nghị định 30/2020/NĐ-CP',date:'05/03/2020',sections:[
  {num:'01',title:'Cơ quan chủ quản trực tiếp',rows:[['Kiểu chữ','In hoa · cỡ 12–13 pt · chữ đứng, không đậm'],['Ngắt dòng','Không tách cụm từ có nghĩa (VD: ĐỔI MỚI SÁNG TẠO)']],ref:'Phụ lục I · Phần II · Mục 2'},
  {num:'02',title:'Cơ quan, tổ chức ban hành',rows:[['Kiểu chữ','In hoa · cỡ 12–13 pt · chữ đứng, đậm'],['Đường kẻ dưới','Nét liền dài bằng 1/3 đến 1/2 độ dài dòng chữ, đặt cân đối']],ref:'Phụ lục I · Phần II · Mục 2'}
 ]},
 {id:'so-ky-hieu',ico:'#',group:'cq',kind:'rule',title:'Số, ký hiệu',short:'Ghi đúng số văn bản, chọn ký hiệu theo tên loại và đặt dấu phân cách đúng vị trí.',law:'Nghị định 30/2020/NĐ-CP',date:'05/03/2020',sections:[
  {num:'01',title:'Quy tắc đánh số',rows:[['Cấu trúc','Số: [số]/[Loại]-[Cơ quan] (VD: Số: 12/KH-TTĐMST)'],['Số nhỏ hơn 10','Phải ghi số 0 phía trước (01, 02… 09)'],['Công văn','Không ghi tên loại: Số: 15/TTĐMST-TTTK']],ref:'Phụ lục I · Phần II · Mục 3'},
  {num:'02',title:'Văn bản không có số',rows:[['Quy chế, Quy định','Ban hành kèm theo Quyết định (không có số riêng)'],['Phiếu trình, Biên bản','Theo mẫu nội bộ/hội họp (không đánh số phát hành)']],ref:'Phụ lục III · Mẫu 1.3, 1.9'}
 ]},
 {id:'ngay-thang',ico:'📅',group:'both',kind:'rule',title:'Địa danh và ngày ban hành',short:'Xác định địa danh, ghi đủ ngày ban hành và trình bày đúng quy cách.',law:'NĐ 30/2020 & HD 05-HD/VPTW',date:'2020–2026',sections:[
  {num:'01',title:'Định dạng chuẩn',rows:[['Mẫu trình bày','Đà Nẵng, ngày 05 tháng 01 năm 2026 · ngày 05 tháng 3 năm 2026'],['Kiểu chữ','Cỡ 13–14 pt · chữ nghiêng (NĐ 30) / đứng hoặc nghiêng (Đảng)'],['Quy tắc thêm số 0','Ngày 01–09 và tháng 01, 02 bắt buộc ghi số 0 phía trước; từ tháng 3 đến tháng 9 không ghi số 0']],ref:'Phụ lục I · Mục 4'}
 ]},
 {id:'ten-loai',ico:'📄',group:'cq',kind:'rule',title:'Tên loại và trích yếu',short:'Đặt tên loại và viết trích yếu rõ nội dung; phân biệt cách trình bày của Công văn.',law:'Nghị định 30/2020/NĐ-CP',date:'05/03/2020',sections:[
  {num:'01',title:'Văn bản có tên loại (QĐ, KH, BC, TB, TTr…)',rows:[['Tên loại','In hoa · cỡ 13–14 pt · chữ đứng, đậm'],['Trích yếu','Chữ thường · cỡ 13–14 pt · đứng, đậm; không kết thúc dấu chấm'],['Đường kẻ dưới','Nét liền dài bằng 1/3 đến 1/2 độ dài dòng chữ']],ref:'Phụ lục I · Mục 5a'},
  {num:'02',title:'Công văn',rows:[['Tên loại','Không ghi tên loại'],['Trích yếu','Đặt dưới Số, ký hiệu; bắt đầu bằng “V/v …” · cỡ 12–13 pt · chữ đứng']],ref:'Phụ lục I · Mục 5b'}
 ]},
 {id:'noi-dung',ico:'📝',group:'cq',kind:'rule',title:'Nội dung',short:'Trình bày lời văn, phần căn cứ và nội dung viện dẫn đúng quy cách.',law:'Nghị định 30/2020/NĐ-CP',date:'05/03/2020',sections:[
  {num:'01',title:'Đoạn văn & Căn cứ',rows:[['Thụt đầu dòng','1 cm hoặc 1,27 cm (thống nhất toàn văn bản)'],['Giãn đoạn & dòng','Khoảng cách đoạn tối thiểu 6 pt; giãn dòng đơn (1.0) – 1.5'],['Căn cứ (QĐ/NQ)','Chữ nghiêng; kết thúc bằng dấu chấm phẩy (;); dòng cuối dấu chấm (.)'],['Kết thúc nội dung','Phải kết thúc bằng ký hiệu “./.” trước phần ký']],ref:'Phụ lục I · Mục 6'}
 ]},
 {id:'cau-truc',ico:'📑',group:'cq',kind:'rule',title:'Cấu trúc văn bản',short:'Sắp xếp phần, chương, mục, điều, khoản, điểm theo thứ bậc dễ theo dõi.',law:'Nghị định 30/2020/NĐ-CP',date:'05/03/2020',sections:[
  {num:'01',title:'Thứ bậc đề mục',rows:[['Phần / Chương','Chữ đứng đậm, căn giữa (VD: Chương I + Tên chương)'],['Điều (QĐ/NQ/QC)','“Điều 1.” in đậm; tên điều viết ngay sau hoặc cùng dòng'],['Khoản / Điểm','1., 2. rồi đến a), b), c) hoặc mục I., 1., 1.1.']],ref:'Phụ lục I · Mục 6b'}
 ]},
 {id:'ky-vb',ico:'✍',group:'cq',kind:'rule',title:'Ký văn bản',short:'Chọn đúng quyền hạn ký và trình bày chức vụ, họ tên, chữ ký của người có thẩm quyền.',law:'Nghị định 30/2020/NĐ-CP',date:'05/03/2020',sections:[
  {num:'01',title:'Quyền hạn & chức vụ',rows:[['Quyền hạn ký','TM. (thay mặt), KT. (ký thay), TL. (thừa lệnh), TUQ. (thừa ủy quyền)'],['Chức vụ','In hoa · cỡ 13–14 pt · đứng, đậm'],['Họ và tên','Chữ thường · cỡ 13–14 pt · đứng, đậm (cách chức vụ khoảng 4–5 dòng)']],ref:'Phụ lục I · Mục 7'}
 ]},
 {id:'dau-vb',ico:'🛡',group:'both',kind:'rule',title:'Dấu và thông tin bổ sung',short:'Đặt dấu cơ quan, dấu khẩn và các thông tin bổ sung đúng vị trí, đúng trường hợp.',law:'NĐ 30/2020 & HD 05-HD/VPTW',date:'2020–2026',sections:[
  {num:'01',title:'Đóng dấu & chỉ dẫn',rows:[['Vị trí dấu','Trùm lên 1/3 chữ ký về phía bên trái (bản giấy) hoặc chữ ký số theo quy định'],['Mức độ khẩn','HỎA TỐC / THƯỢNG KHẨN / KHẨN (in hoa đậm, đặt góc trên phải/trái tùy khối)'],['Chính tả tên cơ quan','Chính quyền viết “Ủy”; Văn bản Đảng viết “Uỷ”']],ref:'Điều 33 NĐ 30/2020'}
 ]},
 {id:'noi-nhan',ico:'✉',group:'cq',kind:'rule',title:'Nơi nhận',short:'Ghi rõ người nhận, trình bày phần Kính gửi và danh sách Nơi nhận cuối văn bản.',law:'Nghị định 30/2020/NĐ-CP',date:'05/03/2020',sections:[
  {num:'01',title:'Kính gửi & Nơi nhận cuối trang',rows:[['Từ “Nơi nhận:”','Cỡ 12 pt · chữ nghiêng, đậm · lùi đầu dòng 1,27 cm'],['Danh sách nơi nhận','Cỡ 11 pt · gạch đầu dòng (-); kết thúc dấu chấm phẩy (;)'],['Dòng cuối','“- Lưu: VT, [Viết tắt phòng]. [Tên người soạn]” kết thúc dấu chấm (.)'],['Công văn','Bắt buộc có “Kính gửi:” và dòng đầu Nơi nhận ghi “- Như trên;”']],ref:'Phụ lục I · Mục 9'}
 ]},
 {id:'phu-luc',ico:'📎',group:'cq',kind:'rule',title:'Phụ lục và bản sao',short:'Trình bày phụ lục kèm theo và phân biệt yêu cầu của từng hình thức bản sao.',law:'Nghị định 30/2020/NĐ-CP',date:'05/03/2020',sections:[
  {num:'01',title:'Phụ lục văn bản',rows:[['Tiêu đề','“Phụ lục I” căn giữa, cỡ 14 pt đậm'],['Chỉ dẫn kèm theo','“(Kèm theo … số … ngày … tháng … năm … của …)” in nghiêng, căn giữa']],ref:'Phụ lục I · Phần III'}
 ]},
 {id:'viet-hoa',ico:'AT',group:'cq',kind:'rule',title:'Viết hoa',short:'Viết hoa đúng tên riêng, tên cơ quan và các trường hợp được quy định cụ thể.',law:'Nghị định 30/2020/NĐ-CP',date:'05/03/2020',sections:[
  {num:'01',title:'Quy tắc viết hoa hành chính',rows:[['Đầu câu & sau dấu chấm','Viết hoa chữ cái đầu âm tiết thứ nhất của câu hoàn chỉnh'],['Tên cơ quan, tổ chức','Viết hoa chữ cái đầu các từ/cụm từ chỉ loại hình, chức năng, lĩnh vực (VD: Sở Khoa học và Công nghệ)'],['Chức vụ, học vị','Viết hoa khi gắn với tên cơ quan cụ thể hoặc mở đầu đoạn (VD: Giám đốc Trung tâm)']],ref:'Phụ lục II · NĐ 30/2020/NĐ-CP'}
 ]},
 {id:'dau-cau',ico:'🛡',group:'cq',kind:'rule',title:'Dấu câu thể thức',short:'Đối chiếu dấu phân cách và dấu kết thúc ở từng thành phần của văn bản.',law:'Nghị định 30/2020/NĐ-CP',date:'05/03/2020',sections:[
  {num:'01',title:'Dấu phân cách bắt buộc',rows:[['Số & ký hiệu','Không có khoảng trắng hai bên dấu “/” và “-” (VD: Số: 12/KH-TTĐMST)'],['Căn cứ ban hành','Kết thúc dấu chấm phẩy (;); dòng “Theo đề nghị của …” kết thúc dấu chấm (.)'],['Kết thúc văn bản','Dấu chấm hết nội dung trước phần ký là “./.”'],['Nơi nhận cuối trang','Các dòng trên kết thúc “;”, dòng cuối “Lưu: VT, …” kết thúc dấu chấm “.”']],ref:'Phụ lục I · NĐ 30/2020/NĐ-CP'}
 ]},
 {id:'soan-thao-vb',ico:'📄',group:'cq',kind:'rule',title:'Soạn thảo văn bản',short:'Xác định loại văn bản, chuẩn bị nội dung và phân công trách nhiệm trước khi trình ký.',law:'Nghị định 30/2020/NĐ-CP',date:'05/03/2020',sections:[
  {num:'01',title:'Quy trình chuẩn bị dự thảo',rows:[['Xác định thẩm quyền','Chọn đúng tên loại (QĐ, KH, BC, TB, TTr, CV…) phù hợp nội dung công việc'],['Thu thập căn cứ','Ghi đầy đủ số, ký hiệu, ngày ban hành, cơ quan ban hành văn bản làm căn cứ'],['Đặt tên tệp chuẩn','YYYY.MM.DD. [Số-Ký hiệu]. [Loại] [Trích yếu không dấu]']],ref:'Điều 9–11 · NĐ 30/2020/NĐ-CP'}
 ]},
 {id:'duyet-kiem-tra',ico:'✍',group:'cq',kind:'rule',title:'Duyệt và kiểm tra trước khi ký',short:'Xác định người duyệt nội dung và người kiểm tra thể thức trước khi phát hành.',law:'Nghị định 30/2020/NĐ-CP',date:'05/03/2020',sections:[
  {num:'01',title:'Kiểm tra 2 vòng trước phát hành',rows:[['Kiểm tra nội dung','Lãnh đạo đơn vị soạn thảo duyệt tính pháp lý, số liệu và thẩm quyền ký'],['Kiểm tra thể thức','Văn thư rà soát Quốc hiệu, số/ký hiệu, ngày 2 chữ số, dấu câu và Nơi nhận'],['Trước khi cấp số','Bản trình ký giữ trống phần Số (hoặc ký hiệu chờ cấp), kiểm tra lại file .docx/PDF']],ref:'Điều 12–13 · NĐ 30/2020/NĐ-CP'}
 ]},
 {id:'mau-nd30',ico:'📋',group:'cq',kind:'rule',title:'10 Mẫu trình bày theo Phụ lục III',short:'Đối chiếu nhanh các mẫu 1.1 Nghị quyết, 1.2/1.3 Quyết định, 1.4 Tên loại, 1.5 Công văn, 1.7 Giấy mời, 1.9 Biên bản.',law:'Nghị định 30/2020/NĐ-CP',date:'05/03/2020',sections:[
  {num:'01',title:'Danh mục mẫu chính',rows:[['Mẫu 1.1 & 1.2/1.3','Nghị quyết, Quyết định cá biệt (trực tiếp / gián tiếp ban hành kèm theo)'],['Mẫu 1.4','Kế hoạch, Báo cáo, Thông báo, Tờ trình, Quy chế, Quy định, Đề án'],['Mẫu 1.5, 1.7, 1.9','Công văn (V/v), Giấy mời (Chủ trì/Thời gian/Địa điểm), Biên bản (Thư ký/Chủ tọa)']],ref:'Phụ lục III · NĐ 30/2020/NĐ-CP'}
 ]},
 {id:'phieu-trinh-dv',ico:'🗂',group:'cq',kind:'rule',title:'Quy ước đơn vị & Phiếu trình (TTĐMST)',short:'Chuẩn ký hiệu ban hành tại Trung tâm Đổi mới sáng tạo và các phòng chuyên môn.',law:'Quy chế văn thư đơn vị',date:'2026',sections:[
  {num:'01',title:'Ký hiệu & lưu hồ sơ',rows:[['Công văn','Số:      /TTĐMST-[Phòng] (VD: /TTĐMST-TTTK)'],['Văn bản có tên loại','/KH-TTĐMST, /QĐ-TTĐMST, /TB-TTĐMST, /BC-TTĐMST, /GM-TTĐMST'],['Phiếu trình','Không đánh số; có đủ khung ký Người trình, Lãnh đạo phòng, Phòng liên quan, Giám đốc/PGĐ']],ref:'Quy ước TTĐMST Đà Nẵng'}
 ]},
 {id:'dang-the-thuc',ico:'🚩',group:'dang',kind:'rule',title:'Thể thức văn bản của Đảng',short:'Tiêu đề ĐẢNG CỘNG SẢN VIỆT NAM, tên cơ quan cấp trên, số gạch nối và trích yếu văn bản Đảng.',law:'Hướng dẫn 05-HD/VPTW',date:'27/05/2026',sections:[
  {num:'01',title:'Phần đầu & Số ký hiệu',rows:[['Tiêu đề','ĐẢNG CỘNG SẢN VIỆT NAM · cỡ 15 pt in hoa đậm (có gạch chân)'],['Số, ký hiệu','Số 127-QĐ/TW (không có dấu hai chấm sau “Số”, gạch nối rồi gạch chéo)'],['Cơ quan ban hành','Cơ quan cấp trên 14 pt đứng; cơ quan ban hành 14 pt đứng đậm + dấu sao (*)']],ref:'HD 05-HD/VPTW · Phụ lục 2'},
  {num:'02',title:'Tên loại, trích yếu & dấu gạch',rows:[['Tên loại','In hoa đậm cỡ 15–16 pt'],['Trích yếu','Chữ thường viết thường chữ đầu, đậm cỡ 14–15 pt; dưới có 05 dấu gạch nối (- - - - -)'],['Chính tả bắt buộc','Viết “Uỷ” / “uỷ” theo hướng dẫn Văn phòng Trung ương']],ref:'HD 05-HD/VPTW · Phụ lục 2'}
 ]},
 {id:'dang-ky-so',ico:'🔏',group:'dang',kind:'rule',title:'Ký văn bản, nơi nhận & chữ ký số Đảng',short:'Quyền hạn T/M, T/L, dòng Lưu VP. và quy chuẩn ảnh chữ ký số PNG nền trong suốt.',law:'HD 05-HD/VPTW & HD 09-HD/VPTW',date:'03/06/2026',sections:[
  {num:'01',title:'Ký & Nơi nhận',rows:[['Quyền hạn ký','T/M ĐẢNG UỶ, T/L (thừa lệnh), KT. BÍ THƯ'],['Nơi nhận','Mỗi dòng ngăn cách dấu phẩy (,), dòng cuối “- Lưu VP.” kết thúc dấu chấm (.)'],['Chữ ký số điện tử','Màu xanh, định dạng PNG nền trong suốt đặt giữa chức vụ và họ tên']],ref:'HD 05-HD/VPTW & HD 09-HD/VPTW'}
 ]},
 {id:'can-cu-nd30',ico:'⚖',group:'cq',kind:'ref',title:'Nghị định 30/2020/NĐ-CP',short:'Nghị định của Chính phủ về công tác văn thư (ban hành ngày 05/03/2020).',law:'Chính phủ Việt Nam',date:'05/03/2020',sections:[
  {num:'01',title:'Thông tin văn bản căn cứ',rows:[['Số hiệu','30/2020/NĐ-CP'],['Phạm vi','Thể thức, kỹ thuật trình bày văn bản hành chính & bản sao văn bản'],['Phụ lục trọng tâm','Phụ lục I (Thể thức), Phụ lục II (Viết hoa), Phụ lục III (10 mẫu văn bản)']],ref:'Hiệu lực từ 05/03/2020'}
 ]},
 {id:'can-cu-399',ico:'⚖',group:'dang',kind:'ref',title:'Quy định 399-QĐ/TW & HD 05-HD/VPTW',short:'Quy định về thể loại, thẩm quyền ban hành và hướng dẫn thể thức văn bản của Đảng.',law:'Ban Bí thư / Văn phòng TW Đảng',date:'2026',sections:[
  {num:'01',title:'Căn cứ khối Đảng',rows:[['Quy định 399-QĐ/TW','Ban hành ngày 09/01/2026 về thể loại, thẩm quyền ban hành văn bản của Đảng'],['HD 05-HD/VPTW','Ban hành ngày 27/05/2026 hướng dẫn thể thức & kỹ thuật trình bày (thay HD 36-HD/VPTW)'],['HD 09-HD/VPTW','Ban hành ngày 03/06/2026 về xử lý văn bản điện tử và chữ ký số']],ref:'Áp dụng từ TW đến chi bộ'}
 ]}
];
let KB_RICH=[...KB_RICH_DEFAULT];
window.VTS_KB_DEFAULT=KB_RICH_DEFAULT;

function renderKbRich(){
 const traCard=q('#tra .card');if(!traCard)return;
 if(!q('#kb-shell')){
  traCard.innerHTML=`
   <div id="kb-shell">
    <div class="kb-hero">
     <div style="flex:1;min-width:0">
      <div class="kb-eyebrow">— THƯ VIỆN QUY CHUẨN</div>
      <h2 style="margin:0 0 6px;font-size:24px;font-weight:800">Quy chuẩn văn bản</h2>
      <p class="mu" style="margin:0 0 10px;font-size:13.5px">Tra cứu thể thức, kỹ thuật trình bày và căn cứ áp dụng để thống nhất cách soạn thảo.</p>
      <div style="display:flex;flex-wrap:wrap;gap:6px">
       <span class="tag">✓ Thể thức văn bản</span>
       <span class="tag">✓ Kỹ thuật trình bày</span>
       <span class="tag">✓ Căn cứ áp dụng</span>
      </div>
     </div>
     <div class="vts-hero-art kb-hero-art">
      <span class="kb-art-sub">Thể thức · Căn cứ</span>
      <div class="kb-art-pills">
       <div class="kb-art-row nd"><span>Nghị định</span><b>NĐ 30/2020/NĐ-CP</b></div>
       <div class="kb-art-row hd"><span>Hướng dẫn</span><b>HD 05-HD/VPTW</b></div>
      </div>
     </div>
    </div>
    <div class="kb-filter-bar">
     <div class="kb-seg" id="kb-grp-seg">
      <button type="button" data-kg="cq">Văn bản hành chính <span class="tag">NĐ 30/2020/NĐ-CP</span></button>
      <button type="button" data-kg="dang">Văn bản của Đảng <span class="tag">HD 05-HD/VPTW</span></button>
      <button type="button" data-kg="">Tất cả</button>
     </div>
     <div class="kb-seg" id="kb-kind-seg">
      <button type="button" data-kk="all">Tất cả</button>
      <button type="button" data-kk="rule">Quy tắc</button>
      <button type="button" data-kk="ref">Căn cứ</button>
     </div>
     <input id="q" placeholder="🔍 Tìm nội dung quy chuẩn (ký hiệu, cỡ chữ, lề, chữ ký số, nơi nhận…)" style="flex:1;min-width:210px">
     <div class="kb-seg" id="kb-view-seg">
      <button type="button" data-kv="grid" title="Dạng lưới">⊞ Lưới</button>
      <button type="button" data-kv="list" title="Dạng danh sách">☰ Danh sách</button>
     </div>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font-size:12.5px" class="mu">
     <span id="kb-count"></span>
    </div>
    <div class="kb-layout" id="kb-layout">
     <div id="kb" class="kb-cards"></div>
     <div id="kb-det" class="kb-detail"></div>
    </div>
   </div>`;
  q('#q').oninput=()=>kb();
  q('#kb-grp-seg').onclick=e=>{const b=e.target.closest('button[data-kg]');if(!b)return;kbF=b.dataset.kg;kbDetOpen=true;kb()};
  q('#kb-kind-seg').onclick=e=>{const b=e.target.closest('button[data-kk]');if(!b)return;kbKind=b.dataset.kk;kbDetOpen=true;kb()};
  q('#kb-view-seg').onclick=e=>{const b=e.target.closest('button[data-kv]');if(!b)return;kbView=b.dataset.kv;kb()};
 }
 q('#kb-grp-seg').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.kg===kbF));
 q('#kb-kind-seg').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.kk===kbKind));
 q('#kb-view-seg').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.kv===kbView));

 const term=(q('#q')?.value||'').toLowerCase().trim();
 const list=KB_RICH.filter(it=>{
  if(kbF&&it.group!=='both'&&it.group!==kbF)return false;
  if(kbKind!=='all'&&it.kind!==kbKind)return false;
  if(!term)return true;
  const hay=(it.title+' '+it.short+' '+it.law+' '+it.sections.map(s=>s.title+' '+s.rows.map(r=>r.join(' ')).join(' ')).join(' ')).toLowerCase();
  return hay.includes(term);
 });
 if(list.length&&!list.some(x=>x.id===kbSelId))kbSelId=list[0].id;
 const sel=list.find(x=>x.id===kbSelId)||list[0]||null;
 const cntEl=q('#kb-count');
 if(cntEl)cntEl.textContent=`Tổng ${list.length} nhóm nội dung`;
 const kbLayout=q('#kb-layout');
 const kbBox=q('#kb');
 kbBox.className='kb-cards'+(kbView==='list'?' list':'');
 kbBox.innerHTML=list.length?list.map(it=>`
  <button type="button" class="kb-card${sel&&sel.id===it.id&&kbDetOpen?' on':''}" data-kbid="${it.id}">
   <div class="kb-card-hd">
    <span class="kb-card-title"><span class="kb-ico">${esc(it.ico)}</span><span>${esc(it.title)}</span></span>
    <span class="mu" aria-hidden="true">›</span>
   </div>
   <div class="mu" style="font-size:12.5px;line-height:1.45">${esc(it.short)}</div>
  </button>`).join(''):'<p class="mu">Không tìm thấy quy chuẩn phù hợp từ khóa.</p>';
 kbBox.querySelectorAll('[data-kbid]').forEach(b=>b.onclick=()=>{kbSelId=b.dataset.kbid;kbDetOpen=true;kb();if(window.innerWidth<960)q('#kb-det')?.scrollIntoView({behavior:'smooth',block:'nearest'})});

 const det=q('#kb-det');
 if(det){
  if(!kbDetOpen){
   det.style.display='none';
   if(kbLayout)kbLayout.style.gridTemplateColumns='minmax(0,1fr)';
  }else{
   det.style.display='';
   if(kbLayout)kbLayout.style.gridTemplateColumns='';
   det.innerHTML=sel?`
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
     <div style="flex:1;min-width:0">
      <div style="font-size:11px;font-weight:800;color:var(--mu);letter-spacing:.04em">CHI TIẾT QUY CHUẨN</div>
      <div style="display:flex;align-items:center;gap:8px;margin-top:6px"><span class="kb-ico">${esc(sel.ico)}</span><b style="font-size:15.5px">${esc(sel.title)}</b></div>
      <div class="mu" style="font-size:12px;margin-top:4px;display:flex;justify-content:space-between;gap:8px"><span>${esc(sel.law)}</span><span>${esc(sel.date)}</span></div>
     </div>
     <button type="button" class="btn vts-modal-x" id="kb-det-close" title="Đóng bảng chi tiết" aria-label="Đóng bảng chi tiết">×</button>
    </div>
    ${sel.sections.map(s=>`<div class="kb-sec">
     <div class="kb-sec-hd"><span class="kb-sec-num">${esc(s.num)}</span><span>${esc(s.title)}</span></div>
     <div class="kb-kv-table">${s.rows.map(r=>`<div class="kb-kv-row"><span class="mu" style="font-weight:600">${esc(r[0])}</span><span><b>${esc(r[1])}</b></span></div>`).join('')}</div>
     ${s.ref?`<div class="mu" style="font-size:11.5px;margin-top:6px">📖 ${esc(s.ref)}</div>`:''}
    </div>`).join('')}
   `:'<p class="mu">Chọn một nhóm quy chuẩn bên trái để xem chi tiết.</p>';
   if(q('#kb-det-close'))q('#kb-det-close').onclick=()=>{kbDetOpen=false;kb()};
  }
 }
}
kb=renderKbRich;
window._vtsApplyKbRules=function(rules){KB_RICH=(Array.isArray(rules)&&rules.length)?rules:[...KB_RICH_DEFAULT];kb()};

const HS_STATUS_META={
 draft:{lbl:'Bản nháp',bg:'rgba(148,163,184,.18)',fg:'var(--mu)',bd:'rgba(148,163,184,.45)'},
 reviewed:{lbl:'Đã rà soát',bg:'rgba(245,158,11,.15)',fg:'#b45309',bd:'rgba(245,158,11,.4)'},
 exported:{lbl:'Đã xuất file',bg:'rgba(21,128,61,.14)',fg:'var(--ok)',bd:'rgba(21,128,61,.38)'}
};
const _normHsSt=st=>HS_STATUS_META[st]?st:'draft';

hist=function(){const hsRoot=$('#hs');if(!hsRoot)return;const h=ls.g('vts-hs',[]),folders=hsFolders();
 if(hsFolder!=='__all__'&&hsFolder!=='__none__'&&!folders.includes(hsFolder))hsFolder='__all__';
 const byMode=h.map((x,i)=>[x,i]).filter(([x])=>!hsF||x.mode==(hsF=='dang'?'dang':'nn'));
 const cntOf=f=>byMode.filter(([x])=>(x.folder||'')===f).length;
 const noneCnt=cntOf('');
 const byFolder=byMode.filter(([x])=>hsFolder==='__all__'?!0:hsFolder==='__none__'?!(x.folder||''):(x.folder||'')===hsFolder);
 const qTerm=hsQ.trim().toLowerCase();
 const typeOpts=[...new Set(byMode.map(([x])=>x.S?.type).filter(Boolean))];
 if(hsTypeF&&!typeOpts.includes(hsTypeF))hsTypeF='';

 const v=byFolder.filter(([x])=>{
  const st=_normHsSt(x.status);
  if(hsStF&&st!==hsStF)return false;
  if(hsTypeF&&(x.S?.type||'')!==hsTypeF)return false;
  const docDate=(x.S&&x.S.date)||'';
  const savedIso=x.t?new Date(x.t).toISOString().slice(0,10):'';
  if(hsDateF&&docDate!==hsDateF&&savedIso!==hsDateF)return false;
  if(qTerm){
   const dmyDoc=docDate?isoToDmy(docDate):'';
   const dmySaved=x.t?new Date(x.t).toLocaleDateString('vi-VN'):'';
   const tpObj=(T[x.mode]||T.nn).find(t=>t[0]===(x.S?.type||''));
   const hay=[x.name||'',x.S?.ty||'',x.S?.type||'',tpObj?tpObj[1]:'',x.folder||'',docDate,dmyDoc,dmySaved,HS_STATUS_META[st].lbl].join(' ').toLowerCase();
   if(!hay.includes(qTerm))return false;
  }
  return true;
 });

 const isCustomFd=hsFolder!=='__all__'&&hsFolder!=='__none__';
 const fbarHtml=`<div class="hs-ftabs"><button type="button" class="btn${hsFolder==='__all__'?' on':''}" data-hf="__all__">Tất cả (${byMode.length})</button>${folders.map(f=>`<button type="button" class="btn${hsFolder===f?' on':''}" data-hf="${at(f)}">📁 ${esc(f)} (${cntOf(f)})</button>`).join('')}${folders.length?`<button type="button" class="btn${hsFolder==='__none__'?' on':''}" data-hf="__none__">Chưa phân loại (${noneCnt})</button>`:''}</div><div class="hs-facts"><button type="button" class="btn" id="hs-add-fd">+ Thư mục mới</button>${isCustomFd?`<button type="button" class="btn" id="hs-ren-fd">Đổi tên thư mục</button><button type="button" class="btn" id="hs-del-fd">Xóa thư mục</button>`:''}</div>`;

 if(!q('#hs-controls')){
  hsRoot.innerHTML=`<div class="hs-fbar" id="hs-fbar"></div>
   <div id="hs-controls" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 10px;padding:10px;border:1px solid var(--bd);border-radius:10px;background:var(--bg)">
    <input id="hs-q" placeholder="🔍 Tìm theo trích yếu, tên bản lưu, loại VB, ngày (dd/mm/yyyy)..." style="flex:1;min-width:210px;margin:0">
    <select id="hs-type-f" style="width:auto;min-width:130px;max-width:100%;margin:0"></select>
    <input type="date" id="hs-date-f" title="Lọc theo ngày soạn / ngày lưu" style="width:auto;margin:0">
    <select id="hs-st-f" style="width:auto;min-width:135px;max-width:100%;margin:0">
     <option value="">Tất cả trạng thái</option>
     <option value="draft">Bản nháp</option>
     <option value="reviewed">Đã rà soát</option>
     <option value="exported">Đã xuất file</option>
    </select>
    <button type="button" class="btn" id="hs-clear-f" style="display:none">Xóa lọc</button>
   </div>
   <div id="hs-list"></div>`;
  q('#hs-q').oninput=e=>{hsQ=e.target.value;hist()};
  q('#hs-type-f').onchange=e=>{hsTypeF=e.target.value;hist()};
  q('#hs-date-f').onchange=e=>{hsDateF=e.target.value;hist()};
  q('#hs-st-f').onchange=e=>{hsStF=e.target.value;hist()};
  q('#hs-clear-f').onclick=()=>{hsQ='';hsTypeF='';hsDateF='';hsStF='';q('#hs-q').value='';q('#hs-date-f').value='';q('#hs-st-f').value='';hist()};
 }

 const fbarEl=q('#hs-fbar');if(fbarEl)fbarEl.innerHTML=fbarHtml;
 const typeSel=q('#hs-type-f');
 if(typeSel){
  typeSel.innerHTML='<option value="">Tất cả loại VB</option>'+typeOpts.map(tp=>{
   const tpObj=(T.nn.find(t=>t[0]===tp)||T.dang.find(t=>t[0]===tp));
   return `<option value="${at(tp)}">${esc(tpObj?`${tpObj[1]} (${tp})`:tp)}</option>`;
  }).join('');
  typeSel.value=hsTypeF;
 }
 if(q('#hs-q')&&document.activeElement!==q('#hs-q'))q('#hs-q').value=hsQ;
 if(q('#hs-date-f'))q('#hs-date-f').value=hsDateF;
 if(q('#hs-st-f'))q('#hs-st-f').value=hsStF;
 if(q('#hs-clear-f'))q('#hs-clear-f').style.display=(hsQ||hsTypeF||hsDateF||hsStF)?'':'none';

 const listHtml=v.length?v.map(([x,i])=>{
  const title=x.name||x.S.ty||'(Chưa có trích yếu)';
  const subTy=x.name&&x.S.ty&&x.name!==x.S.ty?` · Trích yếu: ${esc(x.S.ty)}`:'';
  const fdTag=x.folder?` <span class="tag">📁 ${esc(x.folder)}</span>`:'';
  const stKey=_normHsSt(x.status);
  const stMeta=HS_STATUS_META[stKey];
  const stBadge=` <span class="tag" style="background:${stMeta.bg};color:${stMeta.fg};border:1px solid ${stMeta.bd}">${esc(stMeta.lbl)}</span>`;
  const tpObj=(T[x.mode]||T.nn).find(t=>t[0]===(x.S?.type||''));
  const typeLbl=tpObj?`${tpObj[1]} (${x.S.type})`:(x.S?.type||'');
  const docDateLbl=x.S?.date?` · Ngày soạn: ${isoToDmy(x.S.date)||x.S.date}`:'';
  return `<div class="it ok" style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap"><div style="min-width:0;flex:1 1 260px"><b>${esc(title)}</b>${fdTag}${stBadge}<br><span class="mu">${x.mode=='nn'?'Khối Chính quyền':'Khối Đảng'} · ${esc(typeLbl)}${esc(docDateLbl)} · Lưu: ${new Date(x.t).toLocaleString('vi-VN')}${subTy}</span></div><div class="bar" style="margin:0;align-items:center"><select data-hs-st="${i}" title="Cập nhật trạng thái" style="width:auto;padding:5px 7px;font-size:12px;margin:0"><option value="draft"${stKey==='draft'?' selected':''}>Bản nháp</option><option value="reviewed"${stKey==='reviewed'?' selected':''}>Đã rà soát</option><option value="exported"${stKey==='exported'?' selected':''}>Đã xuất file</option></select><button class="btn" data-o="${i}">Mở</button><button class="btn" data-rn="${i}">Đổi tên</button><button class="btn" data-mv="${i}">Thư mục</button><button class="btn" data-d="${i}">Xóa</button></div></div>`;
 }).join(''):`<p class="mu">${(hsQ||hsTypeF||hsDateF||hsStF)?'Không tìm thấy bản lưu nào phù hợp bộ lọc hiện tại.':(isCustomFd?`Thư mục “${esc(hsFolder)}” chưa có bản lưu nào.`:'Chưa có bản nào được lưu.')}</p>`;

 const listEl=q('#hs-list');if(listEl)listEl.innerHTML=listHtml;
 $$('[data-hf]').forEach(b=>b.onclick=()=>{hsFolder=b.dataset.hf;hist()});
 const addFd=q('#hs-add-fd');if(addFd)addFd.onclick=async()=>{const nm=await uiPrompt('Tạo thư mục mới','','VD: Công văn 2026','Tạo');if(nm===null)return;if(!nm){msg('Tên thư mục không được để trống.');return}const f=_ensureFolder(nm);hsFolder=f;hist();msg('Đã tạo thư mục “'+f+'”.')};
 const renFd=q('#hs-ren-fd');if(renFd)renFd.onclick=async()=>{const oldF=hsFolder;const nm=await uiPrompt('Đổi tên thư mục',oldF,'Nhập tên thư mục mới...','Cập nhật');if(nm===null)return;if(!nm){msg('Tên thư mục không được để trống.');return}if(nm===oldF)return;const cur=hsFolders();if(cur.some(f=>f!==oldF&&f.toLowerCase()===nm.toLowerCase())){msg('Thư mục “'+nm+'” đã tồn tại.');return}saveHsFolders(cur.map(f=>f===oldF?nm:f));h.forEach(x=>{if(x.folder===oldF)x.folder=nm});ls.s('vts-hs',h);if(ls.g('vts-last-folder','')===oldF)ls.s('vts-last-folder',nm);hsFolder=nm;hist();msg('Đã đổi tên thư mục thành “'+nm+'”.')};
 const delFd=q('#hs-del-fd');if(delFd)delFd.onclick=async()=>{const oldF=hsFolder;if(!(await uiConfirm('Bạn có chắc muốn xóa thư mục “'+oldF+'”? Các bản lưu bên trong sẽ được chuyển về mục Chưa phân loại.','Xác nhận xóa thư mục')))return;saveHsFolders(hsFolders().filter(f=>f!==oldF));h.forEach(x=>{if(x.folder===oldF)x.folder=''});ls.s('vts-hs',h);if(ls.g('vts-last-folder','')===oldF)ls.s('vts-last-folder','');hsFolder='__all__';hist();msg('Đã xóa thư mục “'+oldF+'”.')};
 $$('[data-hs-st]').forEach(sel=>sel.onchange=()=>{const i=+sel.dataset.hsSt;if(!h[i])return;h[i].status=_normHsSt(sel.value);ls.s('vts-hs',h);hist();msg('Đã cập nhật trạng thái văn bản thành “'+HS_STATUS_META[h[i].status].lbl+'”.')});
 $$('[data-o]').forEach(b=>b.onclick=()=>{const x=h[b.dataset.o];setMode(x.mode);S=drafts[x.mode]={...blankDraft(x.mode),...x.S,_docStatus:_normHsSt(x.status)};if(!T[mode].some(t=>t[0]==S.type))S.type='CV';fillSel();vis();sync();syncSoanOrg();fillPtPickers();render();if(typeof saveDrafts==='function')saveDrafts();nav('soan')});
 $$('[data-rn]').forEach(b=>b.onclick=async()=>{const i=+b.dataset.rn,x=h[i];if(!x)return;const cur=x.name||x.S.ty||'';const nm=await uiPrompt('Đổi tên bản lưu',cur,'Nhập tên mới...','Cập nhật');if(nm===null)return;if(!nm){msg('Tên bản lưu không được để trống.');return}x.name=nm;ls.s('vts-hs',h);hist();msg('Đã đổi tên bản lưu.')});
 $$('[data-mv]').forEach(b=>b.onclick=async()=>{const i=+b.dataset.mv,x=h[i];if(!x)return;const r=await _folderDlg({title:'Chuyển vào thư mục',showName:false,defFolder:x.folder||'',okText:'Cập nhật'});if(!r)return;x.folder=r.folder||'';ls.s('vts-hs',h);hist();msg(x.folder?'Đã chuyển vào thư mục “'+x.folder+'”.':'Đã chuyển về mục Chưa phân loại.')});
 $$('[data-d]').forEach(b=>b.onclick=async()=>{const i=+b.dataset.d,x=h[i];if(!x)return;const title=x.name||x.S.ty||'(Bản lưu)';if(!(await uiConfirm('Bạn có chắc muốn xóa bản lưu “'+title+'” khỏi lịch sử?','Xác nhận xóa bản lưu')))return;h.splice(i,1);ls.s('vts-hs',h);hist();msg('Đã xóa bản lưu.')})};
const hsSeg=seg(q('#hs'),()=>hsF,v=>hsF=v,()=>hist());
function syncModeFilters(m){const f=m==='dang'?'dang':'cq';kbF=f;hsF=f;if(hsSeg._mark)hsSeg._mark();kb();hist()}

/* ---------- 2. Chế độ riêng tư & Xóa nhanh dữ liệu cục bộ ---------- */
(function initPrivacyControls(){
 const chk=q('#vts-private-mode'),st=q('#vts-priv-status'),badge=q('#vts-priv-badge'),wipeBtn=q('#vts-quick-wipe');
 const upd=()=>{
  if(chk)chk.checked=!!window._vtsPrivateMode;
  if(badge)badge.style.display=window._vtsPrivateMode?'':'none';
  if(st)st.textContent=window._vtsPrivateMode?'Đang bật: dự thảo & lịch sử chỉ giữ trong phiên hiện tại.':'';
 };
 upd();
 if(chk)chk.onchange=()=>{
  window._vtsPrivateMode=chk.checked;
  try{if(chk.checked)sessionStorage.setItem('vts-private-mode','1');else sessionStorage.removeItem('vts-private-mode')}catch(_){}
  upd();
  msg(chk.checked?'Đã bật chế độ riêng tư – bản lưu & lịch sử mới sẽ không ghi xuống localStorage.':'Đã tắt chế độ riêng tư.');
 };
 const openQuickWipeModal=()=>{
  const ov=q('#vts-modal');if(!ov)return;
  ov.innerHTML=`<div class="vts-dlg" role="dialog" aria-modal="true">
   <h3>Xóa nhanh dữ liệu cục bộ</h3>
   <p>Chọn phạm vi xóa dữ liệu đang lưu trên trình duyệt của bạn (hữu ích khi dùng máy công cộng hoặc bàn giao máy):</p>
   <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px">
    <button type="button" class="btn warn" id="vts-wipe-session">1. Chỉ xóa dự thảo đang soạn &amp; lịch sử văn bản (giữ nguyên cấu hình đơn vị)</button>
    <button type="button" class="btn d" id="vts-wipe-all">2. Xóa toàn bộ dữ liệu trên trình duyệt (cấu hình, danh bạ, lịch sử, hồ sơ, cache offline)</button>
   </div>
   <div class="bar"><button type="button" class="btn" id="vts-dlg-no">Đóng</button></div>
  </div>`;
  ov.classList.add('on');ov.setAttribute('aria-hidden','false');
  const close=()=>{ov.classList.remove('on');ov.setAttribute('aria-hidden','true');ov.innerHTML=''};
  ov.onclick=e=>{if(e.target===ov)close()};
  q('#vts-dlg-no').onclick=close;
  q('#vts-wipe-session').onclick=()=>{
   ['vts-hs','vts-hs-folders','vts-last-folder','vts-drafts-v1'].forEach(k=>{try{localStorage.removeItem(k)}catch(_){};delete _vtsMemStore[k]});
   drafts.nn=blankDraft('nn');drafts.dang=blankDraft('dang');S=drafts[mode];
   if(q('#rs'))q('#rs').value='';if(q('#res'))q('#res').innerHTML='';
   if(typeof window._vtsResetReview==='function')window._vtsResetReview();
   sync();vis();render();hist();close();
   msg('Đã xóa sạch dự thảo đang soạn và lịch sử văn bản.');
  };
  q('#vts-wipe-all').onclick=()=>{
   try{Object.keys(localStorage).forEach(k=>{if(/^vts-/.test(k))localStorage.removeItem(k)})}catch(_){}
   try{Object.keys(sessionStorage).forEach(k=>{if(/^vts-/.test(k))sessionStorage.removeItem(k)})}catch(_){}
   try{Object.keys(_vtsMemStore).forEach(k=>{delete _vtsMemStore[k]})}catch(_){}
   try{if(navigator.serviceWorker&&navigator.serviceWorker.controller)navigator.serviceWorker.controller.postMessage({type:'CLEAR_CACHES'})}catch(_){}
   close();msg('Đã xóa toàn bộ dữ liệu cục bộ – đang tải lại trang...');
   setTimeout(()=>location.reload(),600);
  };
 };
 window.VtsOpenQuickWipe=openQuickWipeModal;
 if(wipeBtn)wipeBtn.onclick=openQuickWipeModal;
})();

/* ---------- 3. Sửa thể thức hàng loạt & Hoàn tác (Undo) ---------- */
const _batchUndoStack=[];
function updateUndoButtons(){
 const has=_batchUndoStack.length>0;
 ['soan-fix-undo','ra-fix-undo'].forEach(id=>{const b=q('#'+id);if(b)b.style.display=has?'':'none'});
}
function cleanTextBatch(txt,isNn){
 const tokens=[];
 let t=String(txt||'').replace(/\r\n/g,'\n');
 t=t.replace(/\[\[BANG[^\]]*\]\][\s\S]*?\[\[\/BANG\]\]|\[\[(?:TRANG_NGANG|TRANG_DOC|NGAT_TRANG)\]\]/gi,m=>{
  const tok=`\uE000VTS${tokens.length}\uE001`;
  tokens.push(m);
  return tok;
 });
 t=t.replace(/[ \t]{2,}/g,' ');
 t=t.replace(/ ([,.;:!?])/g,(m,p,idx,str)=>{
  if(str.slice(Math.max(0,idx-2),idx+3).includes('./.'))return m;
  return p;
 });
 t=t.replace(/;{2,}/g,';').replace(/,{2,}/g,',');
 t=t.replace(/\.\s*;/g,';').replace(/;\s*\./g,(m,idx,str)=>str.slice(Math.max(0,idx-1),idx+3).includes('./.')?m:';');
 t=t.replace(/\.{2,}/g,(m,idx,str)=>{
  if(m.length>=3)return '…';
  if(str[idx-1]==='/'||str[idx+2]==='/')return m;
  return '.';
 });
 t=t.replace(/\/\.\/\.+/g,'./.');
 t=t.replace(/([,;:])([^\s\n\d./])/g,'$1 $2');
 t=t.replace(/\bngày\s+([1-9])\s+tháng/gi,'ngày 0$1 tháng');
 t=t.replace(/\btháng\s+([12])\s+năm/gi,'tháng 0$1 năm');
 t=t.replace(/\btháng\s+0([3-9])\s+năm/gi,'tháng $1 năm');
 t=isNn?t.replace(/Uỷ/g,'Ủy').replace(/uỷ/g,'ủy'):t.replace(/Ủy/g,'Uỷ').replace(/ủy/g,'uỷ');
 t=t.replace(/\uE000VTS(\d+)\uE001/g,(_,i)=>tokens[+i]||'');
 return t.split('\n').map(l=>l.trim()).filter((l,i,arr)=>l||(i>0&&arr[i-1])).join('\n').trim();
}
function _cleanRunsInPara(p,isNn){
 const cl=s=>cleanTextBatch(s,isNn);
 if(!p)return;
 if(Array.isArray(p.runs)&&p.runs.length){
  if(p.runs.length===1){
   p.runs[0].text=cl(p.runs[0].text||'');
  }else{
   p.runs.forEach((r,idx)=>{
    let x=String(r.text||'').replace(/[ \t]{2,}/g,' ');
    x=x.replace(/ ([,.;:!?])/g,(m,pt,i,str)=>str.slice(Math.max(0,i-2),i+3).includes('./.')?m:pt);
    x=x.replace(/;{2,}/g,';').replace(/,{2,}/g,',');
    x=x.replace(/\bngày\s+([1-9])\s+tháng/gi,'ngày 0$1 tháng');
    x=x.replace(/\btháng\s+([12])\s+năm/gi,'tháng 0$1 năm');
    x=x.replace(/\btháng\s+0([3-9])\s+năm/gi,'tháng $1 năm');
    x=isNn?x.replace(/Uỷ/g,'Ủy').replace(/uỷ/g,'ủy'):x.replace(/Ủy/g,'Uỷ').replace(/ủy/g,'uỷ');
    if(idx===0)x=x.replace(/^\s+/,'');
    if(idx===p.runs.length-1)x=x.replace(/\s+$/,'');
    r.text=x;
   });
  }
  p.text=p.runs.map(r=>r.text).join('').replace(/\s+/g,' ').trim();
 }else{
  p.text=cl(p.text||'');
 }
}
function cleanDocDataBatch(docData,isNn){
 if(!docData||!Array.isArray(docData.blocks))return docData;
 docData.blocks.forEach(blk=>{
  if(blk.type==='p')_cleanRunsInPara(blk,isNn);
  else if(blk.type==='tbl'&&Array.isArray(blk.cells)){
   blk.cells.forEach((row,ri)=>{
    row.forEach((cellObj,ci)=>{
     if(Array.isArray(cellObj.paras))cellObj.paras.forEach(cp=>_cleanRunsInPara(cp,isNn));
     if(blk.rows&&blk.rows[ri])blk.rows[ri][ci]=(cellObj.paras||[]).map(p=>p.text).filter(Boolean).join('\n');
    });
   });
  }
 });
 return docData;
}
function runBatchFix(fromReview){
 const rsEl=q('#rs');
 const curDocData=window._vtsGetRaDocData?window._vtsGetRaDocData():null;
 _batchUndoStack.push({
  mode,
  S:JSON.parse(JSON.stringify(S)),
  rs:rsEl?rsEl.value:'',
  res:q('#res')?q('#res').innerHTML:'',
  raDocData:curDocData?JSON.parse(JSON.stringify(curDocData)):null
 });
 if(_batchUndoStack.length>15)_batchUndoStack.shift();
 const isNn=mode!=='dang';
 if(/^\d$/.test(String(S.so||'').trim()))S.so='0'+String(S.so).trim();
 if(S.ty){
  S.ty=cleanTextBatch(S.ty,isNn).replace(/[.;,]+$/,'');
  if(!isNn&&kind()!='cv'&&S.ty)S.ty=S.ty.charAt(0).toLowerCase()+S.ty.slice(1);
 }
 if(S.kemTheo)S.kemTheo=cleanTextBatch(S.kemTheo,isNn);
 if(S.cc){
  const cl=S.cc.split('\n').map(x=>cleanTextBatch(x,isNn).replace(/[.;]+$/,'')).filter(Boolean);
  S.cc=cl.map((c,i)=>(i===cl.length-1&&isNn&&/^Theo đề nghị/i.test(c))?(c+'.'):(c+';')).join('\n');
 }
 if(S.nd){
  let nd=cleanTextBatch(S.nd,isNn);
  nd=nd.replace(/\/\.\/\.+$/,'./.');
  const kd=kind();
  if(S.type!=='ĐA'&&!isQBase()){
   if(nd.endsWith('.')&&!nd.endsWith('..')&&!nd.endsWith('./.')&&!/\/\.+\/?$/.test(nd))nd=nd.slice(0,-1)+'./.';
   else if(kd=='pt'&&nd&&!nd.endsWith('./.')&&!nd.endsWith('..'))nd+='./.';
  }
  S.nd=nd;
 }
 if(S.nn&&S.type!=='ĐA'&&!(isNn&&S.type==='NQ')&&kind()!=='bb'){
  const sep=isNn?';':',';
  const lines=S.nn.split('\n').map(x=>cleanTextBatch(x,isNn)).filter(Boolean).map(x=>x.startsWith('-')?x:'- '+x.replace(/^[-•+]\s*/,''));
  S.nn=lines.map((l,i)=>{
   const body=l.replace(/[;,.]+$/,'');
   if(i<lines.length-1)return body+sep;
   if(/Lưu:\s*VT/i.test(body)&&C.drafter&&!body.endsWith(C.drafter))return body+'. '+C.drafter;
   return body+'.';
  }).join('\n');
 }
 if(fromReview&&rsEl&&rsEl.value.trim()){
  let rv=cleanTextBatch(rsEl.value,isNn).replace(/\/\.\/\.+$/,'./.');
  if(rv.endsWith('.')&&!rv.endsWith('..')&&!rv.endsWith('./.')&&!/\/\.+\/?$/.test(rv))rv=rv.slice(0,-1)+'./.';
  rsEl.value=rv;
  if(curDocData)cleanDocDataBatch(curDocData,isNn);
  runCheck(rsEl.value);
 }
 sync();vis();render();updateUndoButtons();
 msg('Đã chuẩn hóa thể thức hàng loạt. Nếu chưa ưng ý, bấm “Hoàn tác sửa” để quay lại nguyên trạng.');
}
function undoBatchFix(){
 const snap=_batchUndoStack.pop();
 if(!snap){msg('Không còn thao tác sửa hàng loạt nào để hoàn tác.');return}
 if(snap.mode!==mode)setMode(snap.mode);
 Object.assign(S,snap.S);
 if(q('#rs')&&snap.rs!==undefined)q('#rs').value=snap.rs;
 if(q('#res')&&snap.res!==undefined)q('#res').innerHTML=snap.res;
 if(window._vtsSetRaDocData&&snap.raDocData!==undefined)window._vtsSetRaDocData(snap.raDocData);
 sync();vis();render();updateUndoButtons();
 msg('Đã hoàn tác về nguyên trạng trước khi sửa thể thức hàng loạt.');
}
if(q('#soan-fix-batch'))q('#soan-fix-batch').onclick=()=>runBatchFix(false);
if(q('#soan-fix-undo'))q('#soan-fix-undo').onclick=undoBatchFix;
if(q('#ra-fix-batch'))q('#ra-fix-batch').onclick=()=>runBatchFix(true);
if(q('#ra-fix-undo'))q('#ra-fix-undo').onclick=undoBatchFix;
window.VtsBatchFix={
 run:runBatchFix,
 undo:undoBatchFix,
 hasUndo:()=>_batchUndoStack.length>0,
 normalizeDraftObj:(d,m)=>{
  if(!d||typeof d!=='object')return d;
  const isNn=m!=='dang';
  if(d.so&&/^\d$/.test(String(d.so).trim()))d.so='0'+String(d.so).trim();
  if(d.ty)d.ty=cleanTextBatch(d.ty,isNn).replace(/[.;,]+$/,'');
  if(d.cc){
   const cl=d.cc.split('\n').map(x=>cleanTextBatch(x,isNn).replace(/[.;]+$/,'')).filter(Boolean);
   d.cc=cl.map((c,i)=>(i===cl.length-1&&isNn&&/^Theo đề nghị/i.test(c))?(c+'.'):(c+';')).join('\n');
  }
  if(d.nd){
   let nd=cleanTextBatch(d.nd,isNn).replace(/\/\.\/\.+$/,'./.');
   if(nd.endsWith('.')&&!nd.endsWith('..')&&!nd.endsWith('./.')&&!/\/\.+\/?$/.test(nd))nd=nd.slice(0,-1)+'./.';
   d.nd=nd;
  }
  return d;
 }
};

/* ---------- 4. Sao lưu & Khôi phục đa thiết bị (AES-256-GCM + SHA-256) ---------- */
(function initBackupRestoreUI(){
 const cfCard=q('#cf .card');if(!cfCard)return;
 const stripUnsafeKeys=(v,depth=0)=>{
  if(depth>12||v===null||typeof v!=='object')return v;
  if(Array.isArray(v))return v.map(x=>stripUnsafeKeys(x,depth+1));
  const out={};
  Object.keys(v).forEach(k=>{
   if(k==='__proto__'||k==='constructor'||k==='prototype')return;
   out[k]=stripUnsafeKeys(v[k],depth+1);
  });
  return out;
 };
 const wrap=document.createElement('div');
 wrap.style.cssText='margin-top:16px;padding:12px;border:1px solid var(--bd);border-radius:10px;background:var(--bg)';
 wrap.innerHTML=`<b>Sao lưu &amp; Khôi phục đa thiết bị (gói dữ liệu thống nhất .json)</b>
  <p class="mu" style="margin:4px 0 8px">Xuất toàn bộ cấu hình đơn vị, danh bạ lãnh đạo, bản nháp đang soạn, lịch sử văn bản và hồ sơ cá nhân sang thiết bị khác mà không làm mất dữ liệu trên máy cũ.</p>
  <div class="vts-sec-warn" style="margin:0 0 10px">Cảnh báo: Gói sao lưu có thể chứa danh bạ lãnh đạo và nội dung dự thảo. Nên đặt mật khẩu mã hóa AES-256 trước khi gửi qua mạng hoặc dùng trên thiết bị dùng chung.</div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:6px;margin-bottom:8px">
   <label style="margin:0;display:flex;align-items:center;gap:6px;font-weight:500;color:var(--tx)"><input type="checkbox" id="bk-sc-cf" checked style="width:auto"> Cấu hình đơn vị, danh bạ &amp; quy chế</label>
   <label style="margin:0;display:flex;align-items:center;gap:6px;font-weight:500;color:var(--tx)"><input type="checkbox" id="bk-sc-hs" checked style="width:auto"> Lịch sử văn bản &amp; thư mục</label>
   <label style="margin:0;display:flex;align-items:center;gap:6px;font-weight:500;color:var(--tx)"><input type="checkbox" id="bk-sc-pf" checked style="width:auto"> Hồ sơ định dạng cá nhân</label>
   <label style="margin:0;display:flex;align-items:center;gap:6px;font-weight:500;color:var(--tx)"><input type="checkbox" id="bk-sc-dr" checked style="width:auto"> Bản nháp đang soạn hiện tại</label>
  </div>
  <div class="row">
   <div><label>Mật khẩu mã hóa / giải mã (khuyến nghị, để trống nếu không mã hóa)</label><input type="password" id="bk-pass" autocomplete="new-password" placeholder="Nhập mật khẩu bảo vệ tệp sao lưu..."></div>
   <div style="display:flex;align-items:flex-end;gap:8px;flex-wrap:wrap">
    <button type="button" class="btn p" id="bk-export">Xuất gói sao lưu (.json)</button>
    <button type="button" class="btn" id="bk-import-btn">Nhập gói khôi phục (.json)</button>
    <button type="button" class="btn d" id="bk-quick-wipe">🗑 Xóa nhanh dữ liệu cục bộ</button>
    <input type="file" id="bk-import-file" accept=".json,application/json" style="display:none">
   </div>
  </div>
  <div id="bk-preview" style="margin-top:8px"></div>`;
 cfCard.appendChild(wrap);
 if(q('#bk-quick-wipe'))q('#bk-quick-wipe').onclick=()=>{if(typeof window.VtsOpenQuickWipe==='function')window.VtsOpenQuickWipe()};

 const b64e=u8=>{let s='';for(let i=0;i<u8.length;i++)s+=String.fromCharCode(u8[i]);return btoa(s)};
 const b64d=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
 async function sha256Hex(str){
  const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(str));
  return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('');
 }
 async function deriveKey(pass,salt,usage){
  const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,[usage]);
 }

 q('#bk-export').onclick=async()=>{
  $$('[data-c]').forEach(e=>{if(e.dataset.c)C[e.dataset.c]=e.value});
  const payload={exportedAt:new Date().toISOString(),app:'vanthuso-dn',version:2};
  if(q('#bk-sc-cf').checked){payload.config=C;payload.org=OT}
  if(q('#bk-sc-hs').checked){payload.history=ls.g('vts-hs',[]);payload.folders=ls.g('vts-hs-folders',[])}
  if(q('#bk-sc-pf').checked){payload.profiles=ls.g('vts-profiles-v1',null)}
  if(q('#bk-sc-dr').checked){payload.drafts={mode,nn:drafts.nn,dang:drafts.dang}}
  if(!payload.config&&!payload.history&&!payload.profiles&&!payload.drafts){msg('Hãy chọn ít nhất 1 nhóm dữ liệu để sao lưu.');return}

  const pass=(q('#bk-pass').value||'').trim();
  if(!pass&&payload.config){
   const ok=await uiConfirm('Tệp sao lưu có chứa thông tin cơ cấu tổ chức và danh bạ lãnh đạo nhưng bạn chưa đặt mật khẩu mã hóa. Bạn vẫn muốn tải tệp JSON thường chứ?','Cảnh báo bảo mật xuất dữ liệu','Vẫn tải tệp');
   if(!ok)return;
  }
  const plainJson=JSON.stringify(payload);
  const checksum=await sha256Hex(plainJson);
  let envelope;
  if(pass){
   if(!crypto?.subtle){msg('Trình duyệt không hỗ trợ Web Crypto API để mã hóa.');return}
   const salt=crypto.getRandomValues(new Uint8Array(16));
   const iv=crypto.getRandomValues(new Uint8Array(12));
   const key=await deriveKey(pass,salt,'encrypt');
   const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(plainJson));
   envelope={format:'vts-backup-v2',encrypted:true,alg:'AES-256-GCM/PBKDF2-SHA256',salt:b64e(salt),iv:b64e(iv),ciphertext:b64e(new Uint8Array(ct)),checksum};
  }else{
   envelope={format:'vts-backup-v2',encrypted:false,checksum,payload};
  }
  const blob=new Blob([JSON.stringify(envelope,null,2)],{type:'application/json'});
  const u=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=u;a.download=`VTS_Backup_${iso()}${pass?'_encrypted':''}.json`;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(u),10000);
  msg(pass?'Đã xuất và tải xuống gói sao lưu mã hóa AES-256 (dữ liệu thiết bị này vẫn được giữ nguyên).':'Đã xuất và tải xuống gói sao lưu JSON (dữ liệu thiết bị này vẫn được giữ nguyên).');
 };

 const finp=q('#bk-import-file');
 q('#bk-import-btn').onclick=()=>finp.click();
 finp.onchange=async()=>{
  const file=finp.files[0];finp.value='';
  if(!file)return;
  const pv=q('#bk-preview');
  try{
   const txt=await file.text();
   const env=stripUnsafeKeys(JSON.parse(txt));
   if(!env||env.format!=='vts-backup-v2'){throw new Error('Định dạng tệp sao lưu không hợp lệ hoặc không đúng phiên bản.')}
   let data=null;
   if(env.encrypted){
    let pass=(q('#bk-pass').value||'').trim();
    if(!pass){pass=await uiPrompt('Nhập mật khẩu giải mã tệp sao lưu','','Mật khẩu đã đặt khi xuất tệp...','Giải mã')||''}
    if(!pass)throw new Error('Cần nhập mật khẩu để giải mã tệp sao lưu.');
    try{
     const key=await deriveKey(pass,b64d(env.salt),'decrypt');
     const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64d(env.iv)},key,b64d(env.ciphertext));
     const plain=new TextDecoder().decode(pt);
     const sum=await sha256Hex(plain);
     if(env.checksum&&sum!==env.checksum)throw new Error('Sai mã kiểm tra toàn vẹn dữ liệu.');
     data=stripUnsafeKeys(JSON.parse(plain));
    }catch(_){throw new Error('Không giải mã được – mật khẩu không đúng hoặc tệp bị hỏng.')}
   }else{
    data=env.payload;
    if(!data||typeof data!=='object')throw new Error('Thiếu dữ liệu payload trong tệp.');
    if(env.checksum){
     const sum=await sha256Hex(JSON.stringify(data));
     if(sum!==env.checksum)throw new Error('Dữ liệu trong tệp có dấu hiệu bị chỉnh sửa (sai checksum SHA-256).');
    }
   }
   const cntHs=Array.isArray(data.history)?data.history.length:0;
   const cntPf=data.profiles&&Array.isArray(data.profiles.items)?data.profiles.items.length:0;
   pv.innerHTML=`<div class="it ok">
    <b>Xem trước gói khôi phục (${esc(file.name)})</b><br>
    <span class="mu">Ngày xuất: ${esc(data.exportedAt?new Date(data.exportedAt).toLocaleString('vi-VN'):'Không rõ')} · ${data.config?'Có cấu hình & danh bạ':'Không có cấu hình'} · ${cntHs} bản lưu lịch sử · ${cntPf} hồ sơ cá nhân${data.drafts?' · Có bản nháp':''}</span>
    <div class="bar" style="margin:8px 0 0">
     <button type="button" class="btn p" id="bk-apply-merge">Gộp thêm (giữ nguyên dữ liệu máy này)</button>
     <button type="button" class="btn d" id="bk-apply-replace">Ghi đè toàn bộ (có xác nhận)</button>
    </div>
   </div>`;
   const applyRestore=async(replaceMode)=>{
    const ok=await uiConfirm(replaceMode?'Chế độ Ghi đè sẽ thay thế cấu hình đơn vị, danh bạ, lịch sử văn bản, bản nháp và hồ sơ trên máy này bằng dữ liệu trong tệp sao lưu. Tiếp tục?':'Chế độ Gộp thêm sẽ giữ nguyên dữ liệu hiện có trên máy này và bổ sung các danh bạ, bản lưu, thư mục, hồ sơ chưa có từ tệp sao lưu.',replaceMode?'Xác nhận Ghi đè dữ liệu':'Xác nhận Gộp thêm dữ liệu',replaceMode?'Xác nhận Ghi đè':'Gộp thêm');
    if(!ok)return;
    if(data.config&&typeof data.config==='object'){
     C={...CD,...data.config};
     ls.s('vts-cf2',C);
     $$('[data-c]').forEach(e=>{if(e.dataset.c)e.value=C[e.dataset.c]||''});
    }
    if(data.org&&Array.isArray(data.org.cq)&&Array.isArray(data.org.dang)){
     if(replaceMode){OT.cq=data.org.cq;OT.dang=data.org.dang}
     else{
      ['cq','dang'].forEach(k=>{
       const seen=new Set(OT[k].map(x=>x.id));
       data.org[k].forEach(x=>{if(x&&x.id&&!seen.has(x.id))OT[k].push(x)});
      });
     }
     ls.s('vts-org',OT);
    }
    if(Array.isArray(data.history)){
     const cur=replaceMode?[]:ls.g('vts-hs',[]);
     const sig=x=>`${x.t}|${x.name||''}|${x.S?.ty||''}`;
     const seen=new Set(cur.map(sig));
     data.history.forEach(x=>{if(x&&!seen.has(sig(x))){seen.add(sig(x));cur.push({...x,status:_normHsSt(x.status)})}});
     cur.sort((a,b)=>b.t-a.t);
     ls.s('vts-hs',cur.slice(0,100));
    }
    if(Array.isArray(data.folders)){
     const curF=replaceMode?[]:hsFolders();
     saveHsFolders([...curF,...data.folders]);
    }
    if(data.profiles&&Array.isArray(data.profiles.items)){
     if(replaceMode){ls.s('vts-profiles-v1',data.profiles)}
     else{
      const curP=ls.g('vts-profiles-v1',{activeId:'default',items:[]});
      const seen=new Set((curP.items||[]).map(x=>x.id));
      data.profiles.items.forEach(x=>{if(x&&x.id&&!seen.has(x.id))curP.items.push(x)});
      ls.s('vts-profiles-v1',curP);
     }
    }
    if(data.drafts&&typeof data.drafts==='object'){
     if(replaceMode||!String(drafts.nn?.nd||'').trim()){if(data.drafts.nn)drafts.nn={...blankDraft('nn'),...data.drafts.nn}}
     if(replaceMode||!String(drafts.dang?.nd||'').trim()){if(data.drafts.dang)drafts.dang={...blankDraft('dang'),...data.drafts.dang}}
     S=drafts[mode];
     if(typeof saveDrafts==='function')saveDrafts();
    }
    ensureDir();syncDirToLegacy();if(_redrawDir)_redrawDir();
    if(Lc._orgSync)Lc._orgSync();if(Rc._orgSync)Rc._orgSync();
    fillLead();syncSoanOrg();fillPtPickers();sync();vis();render();hist();
    pv.innerHTML='<div class="it ok">Đã khôi phục dữ liệu thành công!</div>';
    msg('Đã khôi phục dữ liệu từ gói sao lưu.');
   };
   q('#bk-apply-merge').onclick=()=>applyRestore(false);
   q('#bk-apply-replace').onclick=()=>applyRestore(true);
  }catch(err){
   pv.innerHTML=`<div class="it er">${esc(err.message||'Không đọc được tệp sao lưu.')}</div>`;
  }
 };
})();

/* ---------- 5. Review Studio (2. Rà soát – Hình 11-13) ---------- */
(function initReviewStudio(){
 const root=q('#ra-studio-root');
 if(!root)return;
 const rsEl=q('#rs'),resEl=q('#res');
  const _readRaW=(k,def,min,max)=>{try{const v=parseInt(localStorage.getItem(k)||'',10);return(v>=min&&v<=max)?v:def}catch(_){return def}};
  const raSt={
   hasAnalyzed:false,
   docTitle:'',
   sourceKind:'none', // none | draft | docx
   activeTab:'all_open', // er | wa | resolved | ignored
   selId:null,
   zoom:window.innerWidth<=860?0.44:0.70,
   userZoomed:false,
   showOutline:window.innerWidth>860,
   showIssues:true,
   leftW:_readRaW('vts-ra-left',255,180,440),
   rightW:_readRaW('vts-ra-right',340,260,560),
   editOpen:false,
   focusParaIdx:-1,
   docData:null,
   tplLock:false,
   tplDraft:{so:'',ngay:'',ty:'',nd:''},
   issues:[], // { id, sev:'er'|'wa', state:'open'|'resolved'|'ignored', paraIdx, title, detect, why, action, snippet, rawMsg }
   score:null
  };
  let _raDrag=null;
  if(!window._vtsRaSplitBound){
   window._vtsRaSplitBound=true;
   window.addEventListener('pointermove',e=>{
    if(!_raDrag)return;
    const{side,grid,bar}=_raDrag;
    const rect=grid.getBoundingClientRect();
    const gw=rect.width||window.innerWidth||1200;
    if(side==='left'){
     const rightUsed=raSt.showIssues?raSt.rightW+12:0;
     const maxL=Math.max(200,gw-rightUsed-300);
     const w=Math.max(180,Math.min(440,Math.min(maxL,Math.round(e.clientX-rect.left))));
     raSt.leftW=w;
     grid.style.setProperty('--ra-left',w+'px');
    }else{
     const leftUsed=(raSt.showOutline&&window.innerWidth>1180)?raSt.leftW+12:0;
     const maxR=Math.max(260,gw-leftUsed-300);
     const w=Math.max(260,Math.min(560,Math.min(maxR,Math.round(rect.right-e.clientX))));
     raSt.rightW=w;
     grid.style.setProperty('--ra-right',w+'px');
    }
    applyA4Scale(true);
   });
   window.addEventListener('pointerup',()=>{
    if(!_raDrag)return;
    const{side,bar}=_raDrag;
    bar?.classList.remove('on');
    try{localStorage.setItem(side==='left'?'vts-ra-left':'vts-ra-right',String(side==='left'?raSt.leftW:raSt.rightW))}catch(_){}
    _raDrag=null;
    applyA4Scale(true);
   });
  }
  window._vtsGetRaDocData=()=>raSt.docData;
  window._vtsSetRaDocData=d=>{raSt.docData=d;if(raSt.hasAnalyzed)renderStudio()};
  function calcFitZoom(){
   const vp=q('.ra-paper-vp');
   if(!vp||!vp.clientWidth)return window.innerWidth<=640?0.42:0.70;
   const cs=getComputedStyle(vp);
   const padX=(parseFloat(cs.paddingLeft)||0)+(parseFloat(cs.paddingRight)||0);
   const avail=Math.max(220,vp.clientWidth-padX-6);
   const frm=q('#ra-a4-frame');
   const firstW=frm?Math.max(794,frm.scrollWidth||frm.offsetWidth||794):794;
   const maxDef=window.innerWidth<=860?0.95:0.70;
   return Math.max(0.30,Math.min(maxDef,+(avail/firstW).toFixed(3)));
  }
  function applyA4Scale(autoFit){
   const stg=q('#ra-a4-stage'),frm=q('#ra-a4-frame'),zPct=q('#ra-zoom-pct'),zFit=q('#ra-zoom-fit');
   if(!stg||!frm)return;
   if(autoFit&&!raSt.userZoomed)raSt.zoom=calcFitZoom();
   const pw=Math.max(frm.offsetWidth||794,frm.scrollWidth||0),ph=frm.scrollHeight||frm.offsetHeight||980;
   frm.style.transform=`scale(${raSt.zoom.toFixed(3)})`;
   stg.style.width=Math.round(pw*raSt.zoom)+'px';
   stg.style.height=Math.ceil(ph*raSt.zoom)+'px';
   if(zPct)zPct.textContent=Math.round(raSt.zoom*100)+'%';
   if(zFit)zFit.textContent=raSt.zoom>=0.98?'Vừa khung':'100%';
  }
  function _repaginateRaFrame(){
   const frm=q('#ra-a4-frame');
   if(!frm||!frm.classList.contains('multi')||raSt.sourceKind==='draft')return;
   const pgs0=Array.from(frm.children).filter(el=>el.classList&&el.classList.contains('vts-pg'));
   if(!pgs0.length)return;
   for(let i=pgs0.length-1;i>0;i--){
    const pg=pgs0[i],prev=pgs0[i-1];
    if(pg.dataset.secStart!=='1'&&pg.dataset.sec===prev.dataset.sec){
     while(pg.firstElementChild){
      const ch=pg.firstElementChild;
      if(ch.tagName==='TABLE'&&ch.dataset.cont==='1'&&prev.lastElementChild&&prev.lastElementChild.tagName==='TABLE'){
       const hc=ch.querySelector('tr[data-hdr-clone="1"]');if(hc)hc.remove();
       const tgt=prev.lastElementChild.tBodies[0]||prev.lastElementChild;
       Array.from(ch.querySelectorAll('tr')).forEach(tr=>tgt.appendChild(tr));
       ch.remove();
      }else if(ch.tagName==='P'&&ch.dataset.contP==='1'&&prev.lastElementChild&&prev.lastElementChild.tagName==='P'&&!prev.lastElementChild.children.length&&!ch.children.length){
       prev.lastElementChild.textContent=(prev.lastElementChild.textContent.replace(/\s+$/,'')+' '+ch.textContent.replace(/^\s+/,'')).trim();
       ch.remove();
      }else{
       prev.appendChild(ch);
      }
     }
     pg.remove();
    }
   }
   const firstPg=frm.querySelector('.vts-pg');
   if(!firstPg||firstPg.offsetWidth<100){
    const curPgs=Array.from(frm.querySelectorAll('.vts-pg'));
    curPgs.forEach((p,idx)=>p.setAttribute('data-pg',`Trang ${idx+1}/${curPgs.length} · ${p.classList.contains('land')?'A4 Ngang':'A4 Dọc'}`));
    return;
   }
   frm.classList.add('vts-measuring');
   try{
    Array.from(frm.querySelectorAll('.vts-pg')).forEach(pg=>{
     const tbl=pg.querySelector('.ra-tbl-layout');
     if(!tbl||!tbl.rows)return;
     for(const row of Array.from(tbl.rows)){
      if(!row.cells||row.cells.length!==2)continue;
      const td0=row.cells[0],td1=row.cells[1];
      const soP=Array.from(td0.querySelectorAll('p')).find(p=>/^Số(?:\s*:|\s+[\d.…\-–—\/]|[\-–—\/])/i.test(p.textContent.replace(/\u00a0/g,' ').trim()));
      const dtP=Array.from(td1.querySelectorAll('p')).find(p=>/ngày\s+(?:\d+|\.{2,}|…)\s+tháng\s+(?:\d+|\.{2,}|…)\s+năm/i.test(p.textContent.replace(/\u00a0/g,' ').trim()));
      if(!soP||!dtP)continue;
      Array.from(td1.querySelectorAll('p')).forEach(sp=>{if(sp.dataset.raSpacerHidden==='1'){sp.style.display='';delete sp.dataset.raSpacerHidden}});
      if(dtP.dataset.raOrigMt===undefined)dtP.dataset.raOrigMt=dtP.style.marginTop||'0pt';
      dtP.style.marginTop=dtP.dataset.raOrigMt;
      const z=(typeof raSt!=='undefined'&&raSt.zoom>0)?raSt.zoom:1;
      let delta=(soP.getBoundingClientRect().top-dtP.getBoundingClientRect().top)/z;
      if(delta<-2){
       let cur=dtP.previousElementSibling;
       while(cur&&delta<-2){
        const prev=cur.previousElementSibling;
        if(cur.tagName==='P'&&!cur.textContent.replace(/[\s\u00a0]/g,'')){
         cur.style.display='none';
         cur.dataset.raSpacerHidden='1';
         delta=(soP.getBoundingClientRect().top-dtP.getBoundingClientRect().top)/z;
        }
        cur=prev;
       }
      }
      if(delta>1.5){
       const curMt=parseFloat(getComputedStyle(dtP).marginTop)||0;
       dtP.style.marginTop=(curMt+delta).toFixed(2)+'px';
      }
     }
    });
    let pi=0;
    while(pi<frm.children.length&&pi<80){
     const pg=frm.children[pi];
     if(!pg.classList||!pg.classList.contains('vts-pg')){pi++;continue}
     const isLand=pg.classList.contains('land');
     const maxH=Math.round(pg.offsetWidth*(isLand?210/297:297/210))-10;
     const moved=[];
     let guard=0;
     while(pg.scrollHeight>maxH&&guard++<80){
      const last=pg.lastElementChild;
      if(!last)break;
      const onlyOne=pg.children.length===1;
      if(last.classList.contains('ra-tbl-grid')&&last.rows&&last.rows.length>2){
       pg.removeChild(last);
       const fitsWithout=pg.scrollHeight<=maxH;
       pg.appendChild(last);
       if(!fitsWithout&&!onlyOne){moved.unshift(last);pg.removeChild(last);continue}
       const hasHdr=!!last.querySelector('th')||last.rows.length>2;
       const minKeep=hasHdr?2:1;
       if(last.rows.length>minKeep){
        const contTbl=document.createElement('table');
        contTbl.className=last.className;
        contTbl.dataset.cont='1';
        const cg=last.querySelector('colgroup');
        if(cg)contTbl.appendChild(cg.cloneNode(true));
        const contBody=document.createElement('tbody');
        if(hasHdr){
         const hRow=last.rows[0].cloneNode(true);
         hRow.dataset.hdrClone='1';
         contBody.appendChild(hRow);
        }
        const spilledRows=[];
        while(pg.scrollHeight>maxH&&last.rows.length>minKeep){
         const tr=last.rows[last.rows.length-1];
         tr.remove();
         spilledRows.unshift(tr);
        }
        if(spilledRows.length){
         spilledRows.forEach(tr=>contBody.appendChild(tr));
         contTbl.appendChild(contBody);
         moved.unshift(contTbl);
         continue;
        }
       }
       if(!onlyOne){moved.unshift(last);pg.removeChild(last);continue}
       break;
      }
      if(last.tagName==='P'&&!last.children.length){
       const txt=last.textContent||'';
       if(txt.trim().length>=80){
        pg.removeChild(last);
        const fitsWithout=pg.scrollHeight<=maxH;
        pg.appendChild(last);
        if(!fitsWithout&&!onlyOne){moved.unshift(last);pg.removeChild(last);continue}
        const words=txt.split(/(\s+)/);
        if(words.length>=8){
         let lo=2,hi=words.length-2,best=0;
         while(lo<=hi){
          const mid=(lo+hi)>>1;
          last.textContent=words.slice(0,mid).join('').trimEnd();
          if(pg.scrollHeight<=maxH){best=mid;lo=mid+1}else hi=mid-1;
         }
         if(best>=4&&words.slice(0,best).join('').trim().length>=20){
          last.textContent=words.slice(0,best).join('').trimEnd();
          const restTxt=words.slice(best).join('').trimStart();
          if(restTxt){
           const p2=last.cloneNode(false);
           p2.style.textIndent='0';
           p2.dataset.contP='1';
           p2.textContent=restTxt;
           moved.unshift(p2);
          }
          continue;
         }
         last.textContent=txt;
        }
       }
      }
      if(onlyOne)break;
      moved.unshift(last);
      pg.removeChild(last);
     }
     while(moved.length&&moved[0].tagName==='P'&&!moved[0].children.length&&!moved[0].textContent.replace(/\u00a0/g,'').trim())moved.shift();
     if(moved.length){
      const nextPg=pg.cloneNode(false);
      nextPg.removeAttribute('data-sec-start');
      moved.forEach(n=>nextPg.appendChild(n));
      pg.after(nextPg);
     }
     pi++;
    }
   }finally{
    frm.classList.remove('vts-measuring');
   }
   const finalPgs=Array.from(frm.querySelectorAll('.vts-pg'));
   const total=finalPgs.length;
   let secPg=0;
   finalPgs.forEach((p,idx)=>{
    const l=p.classList.contains('land');
    if(p.dataset.secStart==='1')secPg=1;else secPg++;
    if(secPg>1)p.setAttribute('data-sec-pg',String(secPg));else p.removeAttribute('data-sec-pg');
    p.setAttribute('data-pg',`Trang ${idx+1}/${total} · ${l?'A4 Ngang':'A4 Dọc'}`);
   });
  }

 function computeCommonPreReleaseWarnings(txt,add,isDraft){
  const t=String(txt||''),all=isDraft?(t+'\n'+(S.ty||'')+'\n'+(S.kg||'')+'\n'+(S.tq||'')+'\n'+(S.kemTheo||'')):t;
  if(/\[(?:\s|\.{2,}|…|điền[^\]]*|nhập[^\]]*)\]|_{3,}|<\s*(?:điền|nhập|\.{2,}|…)[^>]*>|\bXXX\b/i.test(all)){
   add('wa','Còn chỗ trống hoặc ký hiệu tạm ([...], ___, <...>, XXX) chưa điền trước khi trình ký/đăng tải.');
  }
  const tNoEllipsis=t.replace(/\.{3,}|…/g,'').replace(/\.\/\./g,'');
  if(/;;|,,|\.;|;\.|\.\./.test(tNoEllipsis)){
   add('wa','Phát hiện lỗi trùng hoặc lệch dấu câu (VD “..”, “;;”, “.;”, “;.”).');
  }
  if(/ngày\s+(?:00|3[2-9]|[4-9]\d)\s+tháng/i.test(t)||/tháng\s+(?:00|1[3-9]|[2-9]\d)\s+năm/i.test(t)){
   add('er','Ngày hoặc tháng ban hành không hợp lệ (ngày > 31 hoặc tháng > 12).');
  }
  if(/ngày\s+(?:…|\.{2,}|_{2,})\s+tháng|tháng\s+(?:…|\.{2,}|_{2,})\s+năm/i.test(all)){
   add('wa','Còn bỏ trống ngày/tháng/năm ban hành (ngày … tháng … năm …).');
  }
  const dmSlash=t.match(/\b(\d{1,2})\/(\d{1,2})\/(20\d{2})\b/);
  if(dmSlash&&(dmSlash[1].length===1||dmSlash[2].length===1)){
   add('wa',`Định dạng ngày viết tắt “${dmSlash[0]}” chưa đủ 2 chữ số (nên ghi đủ dd/mm/yyyy).`);
  }
 }

 function computeExternalTextIssues(txt){
  const R=[],add=(l,m)=>R.push([l,m]),nn=mode==='nn',t=String(txt||''),L=t.split('\n').map(x=>x.trim()).filter(Boolean);
  if(!t.trim())return [['wa','Chưa có nội dung văn bản để rà soát.']];
  if(/…|\.{3}/.test(t))add('wa','Còn chỗ giữ chỗ “…” chưa điền.');
  if(/ {2,}/.test(t))add('wa','Có khoảng trắng kép trong nội dung.');
  if(/ [,.;:!?]/.test(t.replace(/\.\/\./g,'')))add('wa','Có dấu câu đứng sau khoảng trắng (VD “ ,”).');
  if(/[,;:]\S/.test(t.replace(/\d[,.]\d/g,'').replace(/\d:\d/g,'').replace(/https?:\S+/gi,'')))add('wa','Thiếu khoảng trắng sau dấu phẩy/chấm phẩy/hai chấm.');
  if(/ngày\s+[1-9]\s+tháng/i.test(t))add('er','Ngày từ 1 đến 9 phải ghi 0 phía trước (ngày 01… ngày 09).');
  if(/tháng\s+[12]\s+năm/i.test(t))add('wa','Tháng 1 và tháng 2 phải ghi 01, 02 khi viết ngày ban hành.');
  if(/tháng\s+0[3-9]\s+năm/i.test(t))add('wa','Từ tháng 3 đến tháng 9 không ghi số 0 phía trước (VD: tháng 3, tháng 9).');
  if(nn&&/uỷ/i.test(t))add('wa','Khối Chính quyền viết “Ủy”, không viết “Uỷ”.');
  if(!nn&&/ủy/i.test(t))add('wa','Văn bản Đảng viết “Uỷ”/“uỷ” theo hướng dẫn của Văn phòng Trung ương.');
  const cl=L.filter(x=>/^Căn cứ/.test(x));cl.forEach((x,i)=>{if(i<cl.length-1&&!/;$/.test(x))add('wa',`Căn cứ “${x.slice(0,45)}…” phải kết thúc bằng dấu chấm phẩy.`)});
  L.filter(x=>/^Theo đề nghị/.test(x)).forEach(x=>{if(nn&&!/\.$/.test(x))add('wa','Dòng “Theo đề nghị của …” khối Chính quyền kết thúc bằng dấu chấm.')});
  L.filter(x=>!/^(Căn cứ|[-•]|Điều|Chương|Thời gian|Địa điểm|Chủ trì|Thư ký|Thành phần|Tới dự|Nội dung|Nơi nhận:|T\/M\b|K\/T\b|TM\.|KT\.)/i.test(x)&&!/^[IVX]+\./.test(x)&&x.split(' ').length>14&&!/[.;:,\/]$/.test(x)).slice(0,3).forEach(x=>add('wa',`Đoạn “${x.slice(0,45)}…” không kết thúc bằng dấu câu.`));
  if(/(?:^|\n)\s*Số:?\s*(?:…|\.{2,}|_{2,})?\s*[\/-]/m.test(t)||/^Số:?\s*$/m.test(t)){
   add('wa','Thiếu số văn bản hoặc còn trống phần số trước dấu “/” (Số: .../...) khi ban hành trực tiếp.');
  }else if(/(?:^|\n)\s*Số:?\s+\d\s*[\/-]/m.test(t)){
   add('wa','Số văn bản nhỏ hơn 10 phải ghi thêm số 0 phía trước (01, 02…).');
  }
  const ftrIdx=L.findIndex(x=>/^(?:Nơi nhận:|T\/M\b|K\/T\b|TM\.|KT\.|TL\.|TUQ\.)/i.test(x));
  const lastBodyLine=ftrIdx>0?L[ftrIdx-1]:(L[L.length-1]||'');
  if(lastBodyLine&&!/[.\/]\s*$/.test(lastBodyLine)&&!/(Nơi nhận:|GIÁM ĐỐC|CHỦ TỊCH|BÍ THƯ|CHỦ NHIỆM)/i.test(lastBodyLine))add('wa','Nội dung chưa kết thúc bằng dấu chấm hoặc “./.” trước phần chữ ký.');
  computeCommonPreReleaseWarnings(t,add,false);
  return R;
 }

 function computeIssues(txt){
  const rawList=raSt.sourceKind==='docx'?computeExternalTextIssues(txt):check(String(txt||''));
  if(raSt.sourceKind!=='docx'){
   const addExtra=(l,m)=>{if(!rawList.some(x=>x[1]===m))rawList.push([l,m])};
   computeCommonPreReleaseWarnings(txt,addExtra,true);
  }
  const lines=String(txt||'').split('\n').map(l=>l.trim()).filter(Boolean);
  const findPara=(msgText)=>{
   const m=msgText.match(/“([^”]{2,60})”/);
   if(m){
    const needle=m[1].replace(/…$/,'').trim();
    if(needle.length>=2&&!/^(?:,|;|:|…|\.{2,}|;;|\.;|;\.)$/.test(needle)){
     const idx=lines.findIndex(l=>l.includes(needle));
     if(idx>=0)return idx+1;
    }
   }
   if(/khoảng trắng kép/i.test(msgText)){const i=lines.findIndex(l=>/ {2,}/.test(l));if(i>=0)return i+1;}
   if(/đứng sau khoảng trắng/i.test(msgText)){const i=lines.findIndex(l=>/ [,.;:!?]/.test(l.replace(/\.\/\./g,'')));if(i>=0)return i+1;}
   if(/Thiếu khoảng trắng sau dấu/i.test(msgText)){const i=lines.findIndex(l=>/[,;:]\S/.test(l.replace(/\d[,.]\d/g,'').replace(/\d:\d/g,'').replace(/https?:\S+/gi,'')));if(i>=0)return i+1;}
   if(/trùng hoặc lệch dấu câu/i.test(msgText)){const i=lines.findIndex(l=>/;;|,,|\.;|;\.|\.\./.test(l.replace(/\.{3,}|…/g,'').replace(/\.\/\./g,'')));if(i>=0)return i+1;}
   if(/không viết “Uỷ”/i.test(msgText)){const i=lines.findIndex(l=>/uỷ/i.test(l));if(i>=0)return i+1;}
   if(/Văn bản Đảng viết “Uỷ”/i.test(msgText)){const i=lines.findIndex(l=>/ủy/i.test(l));if(i>=0)return i+1;}
   if(/chỗ giữ chỗ|chỗ trống|ký hiệu tạm/i.test(msgText)){const i=lines.findIndex(l=>/…|\.{3}|\[(?:\s|\.{2,}|…|điền[^\]]*|nhập[^\]]*)\]|_{3,}|<\s*(?:điền|nhập|\.{2,}|…)[^>]*>|\bXXX\b/i.test(l));if(i>=0)return i+1;}
   if(/Định dạng ngày|ngày từ 1 đến 9|tháng 1 và tháng 2|từ tháng 3 đến tháng 9|ngày hoặc tháng|bỏ trống ngày/i.test(msgText)){const i=lines.findIndex(l=>/ngày\s+(?:\d+|…|\.{2,}|_{2,})\s+tháng|\b\d{1,2}\/\d{1,2}\/20\d{2}\b/i.test(l));if(i>=0)return i+1;}
   if(/Số nhỏ hơn 10|không có số|Thiếu số văn bản/i.test(msgText)){const i=lines.findIndex(l=>/^Số[:\s]/i.test(l));return i>=0?i+1:1;}
   if(/Trích yếu/i.test(msgText)){const i=lines.findIndex(l=>/^(?:V\/v|Về việc)\b/i.test(l));return i>=0?i+1:Math.min(2,Math.max(1,lines.length));}
   if(/Căn cứ/i.test(msgText)){const i=lines.findIndex(l=>/^Căn cứ/i.test(l));return i>=0?i+1:1;}
   if(/Theo đề nghị/i.test(msgText)){const i=lines.findIndex(l=>/^Theo đề nghị/i.test(l));return i>=0?i+1:1;}
   if(/Nơi nhận|Lưu:/i.test(msgText)){const i=lines.findIndex(l=>/^(?:Nơi nhận:|-\s*Lưu:)/i.test(l));return i>=0?i+1:Math.max(1,lines.length);}
   if(/\.\/\./.test(msgText)){
    const ftrIdx=lines.findIndex(l=>/^(?:Nơi nhận:|T\/M\b|K\/T\b|TM\.|KT\.|TL\.|TUQ\.|CHỦ NHIỆM|GIÁM ĐỐC|CHỦ TỊCH|BÍ THƯ)/i.test(l));
    if(ftrIdx>0)return ftrIdx;
    return Math.max(1,lines.length);
   }
   return 1;
  };
  const classify=(sev,msgText)=>{
   const lower=msgText.toLowerCase();
   let title='Cần kiểm tra thể thức';
   let why='Đảm bảo văn bản tuân thủ đúng quy chuẩn trình bày trước khi trình ký và phát hành.';
   let action='Kiểm tra lại thành phần liên quan hoặc bấm “Chuẩn hóa thể thức hàng loạt” để sửa nhanh.';
   if(lower.includes('cơ quan'))title='Thiếu thông tin cơ quan ban hành';
   else if(lower.includes('viết tắt cơ quan'))title='Thiếu tên viết tắt ký hiệu văn bản';
   else if(lower.includes('số nhỏ hơn 10')||lower.includes('không có số')||lower.includes('thiếu số văn bản')){title='Kiểm tra Số, ký hiệu văn bản';why='Theo Phụ lục I NĐ 30/2020/NĐ-CP, văn bản ban hành trực tiếp phải có số, ký hiệu hợp lệ; số nhỏ hơn 10 ghi thêm số 0 (01, 02…).';action='Kiểm tra số và ký hiệu ở phần đầu; bổ sung trước khi phát hành/đăng tải.';}
   else if(lower.includes('trích yếu')){title='Kiểm tra Trích yếu nội dung';why='Trích yếu phản ánh ngắn gọn nội dung chính, không kết thúc bằng dấu câu.';action='Chỉnh trích yếu ngắn gọn, bỏ dấu chấm/phẩy ở cuối.';}
   else if(lower.includes('ngày')||lower.includes('tháng'))title='Định dạng ngày tháng chưa chuẩn';
   else if(lower.includes('kính gửi'))title='Thiếu mục Kính gửi / Kính trình';
   else if(lower.includes('nơi nhận')||lower.includes('lưu:'))title='Kiểm tra phần Nơi nhận / Lưu VT';
   else if(lower.includes('khoảng trắng kép')){title='Lỗi khoảng trắng kép (thừa dấu cách)';action='Bấm nút “Chuẩn hóa thể thức hàng loạt” ở thanh trên hoặc sửa trực tiếp tại ô Sửa thủ công.';}
   else if(lower.includes('đứng sau khoảng trắng')){title='Dấu câu đứng sau khoảng trắng';action='Xóa khoảng trắng thừa trước dấu phẩy, chấm phẩy, dấu chấm hoặc bấm “Chuẩn hóa thể thức hàng loạt”.';}
   else if(lower.includes('thiếu khoảng trắng sau dấu')){title='Thiếu khoảng trắng sau dấu câu';action='Thêm 1 khoảng trắng sau dấu phẩy, chấm phẩy hoặc hai chấm.';}
   else if(lower.includes('trùng hoặc lệch dấu câu')){title='Lỗi trùng hoặc lệch dấu câu';action='Kiểm tra và bỏ bớt dấu câu bị lặp/lệch (VD “..”, “;;”, “.;”, “;.”).';}
   else if(lower.includes('không viết “uỷ”')||lower.includes('viết “uỷ”')){title='Quy ước chính tả chữ “Ủy / Uỷ”';why='Khối Chính quyền viết “Ủy” (dấu hỏi đặt trên y: ủ-y → ủ); văn bản Khối Đảng viết “Uỷ” theo hướng dẫn Văn phòng Trung ương.';action='Kiểm tra và thống nhất cách viết “Ủy/Uỷ” theo đúng khối ban hành.';}
   else if(lower.includes('căn cứ'))title='Dấu câu phần Căn cứ ban hành';
   else if(lower.includes('theo đề nghị'))title='Dấu câu dòng “Theo đề nghị của …”';
   else if(lower.includes('không kết thúc bằng dấu câu')){title='Đoạn văn chưa kết thúc bằng dấu câu';why='Các đoạn văn bản hoàn chỉnh trong phần nội dung cần kết thúc bằng dấu chấm (.) hoặc dấu câu phù hợp.';action='Kiểm tra cuối đoạn văn được đánh dấu và bổ sung dấu câu kết thúc nếu bị thiếu.';}
   else if(lower.includes('./.')||lower.includes('kết thúc bằng dấu chấm hoặc')){title='Kiểm tra ký hiệu kết thúc nội dung (./.)';why='Cuối phần nội dung văn bản hành chính trước khu vực ký cần kết thúc bằng “./.”.';action='Bổ sung “./.” vào cuối đoạn văn bản cuối cùng.';}
   else if(lower.includes('giữ chỗ')||lower.includes('chỗ trống')||lower.includes('ký hiệu tạm'))title='Còn chỗ trống / ký hiệu tạm (…, [...]) chưa điền';
   return {title,why,action};
  };

  const issues=[],seenIss=new Set();
  rawList.forEach(([sev,rawMsg],idx)=>{
   if(sev==='ok')return;
   const pIdx=findPara(rawMsg);
   const meta=classify(sev,rawMsg);
   const dedupKey=pIdx+'|'+meta.title+'|'+rawMsg;
   if(seenIss.has(dedupKey)||seenIss.has(rawMsg))return;
   seenIss.add(dedupKey);seenIss.add(rawMsg);
   const prev=raSt.issues.find(x=>x.rawMsg===rawMsg);
   issues.push({
    id:'iss-'+idx+'-'+Math.abs(rawMsg.length*31+pIdx*17),
    sev:sev==='er'?'er':'wa',
    state:prev?prev.state:'open',
    paraIdx:pIdx,
    title:meta.title,
    detect:rawMsg,
    why:meta.why,
    action:meta.action,
    snippet:lines[Math.max(0,pIdx-1)]||'',
    rawMsg
   });
  });

  if(raSt.sourceKind==='draft'&&(!S.so||!String(S.so).trim())&&(!noSo()||S.qcDirect)&&S.type!=='ĐA'){
   const numMsg='Dòng “'+soLine()+'” còn trống số đứng trước dấu “/” khi ban hành trực tiếp.';
   if(!issues.some(x=>x.detect===numMsg)){
    const prev=raSt.issues.find(x=>x.rawMsg===numMsg);
    issues.unshift({
     id:'iss-num-empty',
     sev:'wa',
     state:prev?prev.state:'open',
     paraIdx:1,
     title:'Thiếu số văn bản khi ban hành trực tiếp',
     detect:numMsg,
     why:'Cần kiểm tra số, ký hiệu trước khi trình ký chính thức hoặc đăng tải cổng thông tin.',
     action:'Trước khi phát hành, Văn thư cấp và điền số theo sổ đăng ký, kiểm tra cả số và ký hiệu; không tự tạo số.',
     snippet:soLine(),
     rawMsg:numMsg
    });
   }
  }
  raSt.issues=issues;
  const openEr=issues.filter(x=>x.sev==='er'&&x.state==='open').length;
  const openWa=issues.filter(x=>x.sev==='wa'&&x.state==='open').length;
  raSt.score=Math.max(40,Math.min(100,100-openEr*12-openWa*3));
  if(!issues.some(x=>x.id===raSt.selId))raSt.selId=issues[0]?.id||null;
 }

 function buildOutline(txt){
  const items=[];
  const lines=String(txt||'').split('\n').map(l=>l.trim()).filter(Boolean);
  if(raSt.sourceKind==='draft'){
   items.push({idx:1,label:(mode==='nn'?C.nP:C.dP)||'Cơ quan chủ quản',role:'Cơ quan, tổ chức chủ quản trực tiếp',para:1});
   items.push({idx:2,label:(mode==='nn'?C.nO:C.dO)||'Cơ quan ban hành',role:'Cơ quan, tổ chức ban hành văn bản',para:1});
   items.push({idx:3,label:mode==='nn'?'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM':'ĐẢNG CỘNG SẢN VIỆT NAM',role:mode==='nn'?'Quốc hiệu · Tiêu ngữ':'Tiêu đề văn bản Đảng',para:1});
   if(!noSo()&&S.type!=='ĐA')items.push({idx:'!',label:soLine(),role:'Số, ký hiệu văn bản',para:1,hasWarn:!S.so});
   if(S.ty)items.push({idx:4,label:S.ty,role:'Trích yếu nội dung văn bản',para:2});
   const dateLabel=(typeof dt==='function'&&S.date)?dt():`${C.place||'Đà Nẵng'}, ngày …`;
   items.push({idx:items.length+1,label:dateLabel,role:'Địa danh và ngày ban hành',para:2});
  }
  lines.forEach((l,i)=>{
   if(/^(Điều \d+\.|[IVX]+\.\s|Chương\s|Kính gửi:|Căn cứ\s)/i.test(l)||i<2&&raSt.sourceKind!=='draft'){
    items.push({idx:items.length+1,label:l.slice(0,55)+(l.length>55?'…':''),role:/^Điều/i.test(l)?'Điều khoản nội dung':/^Căn cứ/i.test(l)?'Căn cứ ban hành':/^Kính gửi/i.test(l)?'Nơi kính gửi':'Đoạn / Mục nội dung',para:i+1});
   }
  });
  return items.slice(0,22);
 }

 function _extractTplParts(txt){
  const lines=String(txt||'').split('\n');
  let so='',ngay='',ty='',bodyStart=0;
  for(let i=0;i<Math.min(lines.length,14);i++){
   const l=lines[i].trim();
   if(!so&&/^Số:\s*/i.test(l)){so=l;bodyStart=Math.max(bodyStart,i+1)}
   else if(!ngay&&/ngày\s+\d+\s+tháng\s+\d+\s+năm\s+\d+/i.test(l)){ngay=l;bodyStart=Math.max(bodyStart,i+1)}
   else if(!ty&&/^(?:V\/v|Về việc)\b/i.test(l)){ty=l;bodyStart=Math.max(bodyStart,i+1)}
  }
  return {so,ngay,ty,nd:lines.slice(bodyStart).join('\n').trim()||String(txt||'').trim()};
 }

 function _mergeTplDraftText(txt){
  if(!raSt.tplLock)return txt;
  const d=raSt.tplDraft||{};
  const headerLines=[];
  if(d.so)headerLines.push(d.so.trim());
  if(d.ngay)headerLines.push(d.ngay.trim());
  if(d.ty)headerLines.push(d.ty.trim());
  const body=String(d.nd||'').trim();
  return [...headerLines,body].filter(Boolean).join('\n');
 }

 function _applyTxtToParaNode(p,newLine){
  const t=String(newLine||'').trim();
  if(!p)return;
  p.text=t;
  if(!Array.isArray(p.runs)||!p.runs.length){
   p.runs=[{text:t,b:false,i:false,u:false,sz:p.sz||14}];
  }else if(p.runs.length===1){
   p.runs[0].text=t;
  }else{
   const oldJoined=p.runs.map(r=>r.text).join('').replace(/\s+/g,' ').trim();
   if(oldJoined!==t){
    const r0=p.runs[0];
    p.runs=[{text:t,b:!!r0.b,i:!!r0.i,u:!!r0.u,sz:r0.sz||p.sz||14}];
   }
  }
 }
 function syncEditedTextToDocData(newTxt,docData){
  if(!docData||!Array.isArray(docData.blocks)||!docData.blocks.length)return null;
  const slots=[];
  docData.blocks.forEach((blk,bi)=>{
   if(blk.type==='p'&&blk.text){
    slots.push({kind:'p',blk,orig:blk.text});
   }else if(blk.type==='tbl'&&Array.isArray(blk.cells)){
    if(blk.borderless){
     blk.cells.forEach((row,ri)=>row.forEach((cObj,ci)=>{
      (cObj.paras||[]).forEach(cp=>{if(cp.text)slots.push({kind:'cellP',blk,ri,ci,p:cp,orig:cp.text})});
     }));
    }else{
     blk.cells.forEach((row,ri)=>{
      const rowTxt=row.map(c=>(c.paras||[]).map(p=>p.text).filter(Boolean).join(' ')).join(' | ');
      if(rowTxt.trim())slots.push({kind:'row',blk,ri,orig:rowTxt});
     });
    }
   }
  });
  const newLines=String(newTxt||'').split('\n').map(l=>l.trim()).filter(Boolean);
  if(slots.length&&newLines.length===slots.length){
   slots.forEach((sl,idx)=>{
    const nl=newLines[idx];
    if(sl.kind==='p')_applyTxtToParaNode(sl.blk,nl);
    else if(sl.kind==='cellP'){
     _applyTxtToParaNode(sl.p,nl);
     if(sl.blk.rows&&sl.blk.rows[sl.ri])sl.blk.rows[sl.ri][sl.ci]=(sl.blk.cells[sl.ri][sl.ci].paras||[]).map(p=>p.text).filter(Boolean).join('\n');
    }else if(sl.kind==='row'){
     const parts=nl.split(/\s*\|\s*/);
     sl.blk.cells[sl.ri].forEach((cObj,ci)=>{
      const nv=parts[ci]!==undefined?parts[ci]:'';
      if(cObj.paras&&cObj.paras.length){
       _applyTxtToParaNode(cObj.paras[0],nv);
       cObj.paras=cObj.paras.slice(0,1);
      }else{
       cObj.paras=[{type:'p',text:nv,runs:[{text:nv,b:false,i:false,u:false,sz:13}],al:'l',indCm:0,hangCm:0,leftCm:0,bf:0,af:2,sz:13}];
      }
      if(sl.blk.rows&&sl.blk.rows[sl.ri])sl.blk.rows[sl.ri][ci]=nv;
     });
    }
   });
   return docData;
  }
  const hasHdrTbl=docData.blocks[0]&&docData.blocks[0].type==='tbl'&&docData.blocks[0].borderless;
  const lastIdx=docData.blocks.length-1;
  const hasFtrTbl=lastIdx>0&&docData.blocks[lastIdx]&&docData.blocks[lastIdx].type==='tbl'&&docData.blocks[lastIdx].borderless;
  let hdrCnt=0,ftrCnt=0;
  if(hasHdrTbl){
   docData.blocks[0].cells.forEach(r=>r.forEach(c=>(c.paras||[]).forEach(p=>{if(p.text)hdrCnt++})));
  }
  if(hasFtrTbl){
   docData.blocks[lastIdx].cells.forEach(r=>r.forEach(c=>(c.paras||[]).forEach(p=>{if(p.text)ftrCnt++})));
  }
  if(newLines.length>=hdrCnt+ftrCnt+1){
   const outBlocks=[];
   let li=0;
   if(hasHdrTbl){
    docData.blocks[0].cells.forEach((r,ri)=>r.forEach((c,ci)=>{
     (c.paras||[]).forEach(p=>{if(p.text){_applyTxtToParaNode(p,newLines[li++]||'');}});
     if(docData.blocks[0].rows&&docData.blocks[0].rows[ri])docData.blocks[0].rows[ri][ci]=(c.paras||[]).map(p=>p.text).filter(Boolean).join('\n');
    }));
    outBlocks.push(docData.blocks[0]);
   }
   const bodyEnd=newLines.length-ftrCnt;
   const oldBodyPs=docData.blocks.slice(hasHdrTbl?1:0,hasFtrTbl?lastIdx:docData.blocks.length).filter(b=>b.type==='p');
   for(let k=li;k<bodyEnd;k++){
    const txtLn=newLines[k];
    const matchOld=oldBodyPs.find(p=>p.text===txtLn);
    if(matchOld){
     outBlocks.push(JSON.parse(JSON.stringify(matchOld)));
    }else{
     const isCtr=/^(?:Kính gửi:|QUYẾT ĐỊNH|THÔNG BÁO|KẾ HOẠCH|BÁO CÁO|TỜ TRÌNH|CỘNG HÒA|ĐẢNG CỘNG SẢN|Độc lập)/i.test(txtLn);
     outBlocks.push({type:'p',text:txtLn,runs:[{text:txtLn,b:isCtr,i:false,u:false,sz:14}],al:isCtr?'c':'j',indCm:isCtr?0:1.27,hangCm:0,leftCm:0,bf:0,af:4,sz:14});
    }
   }
   if(hasFtrTbl){
    let fi=bodyEnd;
    docData.blocks[lastIdx].cells.forEach((r,ri)=>r.forEach((c,ci)=>{
     (c.paras||[]).forEach(p=>{if(p.text){_applyTxtToParaNode(p,newLines[fi++]||'');}});
     if(docData.blocks[lastIdx].rows&&docData.blocks[lastIdx].rows[ri])docData.blocks[lastIdx].rows[ri][ci]=(c.paras||[]).map(p=>p.text).filter(Boolean).join('\n');
    }));
    outBlocks.push(docData.blocks[lastIdx]);
   }
   docData.blocks=outBlocks;
   return docData;
  }
  return null;
 }

 function buildA4PreviewHtml(txt){
  if(raSt.sourceKind==='draft'&&q('#paper')&&q('#paper').innerHTML.trim()){
   return q('#paper').innerHTML;
  }
  const pgMar=raSt.docData&&raSt.docData.pgMar?raSt.docData.pgMar:null;
  const pgW=pgMar?(11906-Math.round((pgMar.left+pgMar.right)*56.7)):9071;
  const pgLandW=pgMar?(16838-Math.round((pgMar.top+pgMar.bottom)*56.7)):14570;
  const pgPadStyle=(pgMar&&!raSt.docData?.initLand)?`padding:${pgMar.top}mm ${pgMar.right}mm ${pgMar.bottom}mm ${pgMar.left}mm;`:'';
  const measureHeaderDxa=(txt,pt,b,it)=>{
   const s=String(txt||'');
   if(!s)return 0;
   const szPt=Number(pt)||13;
   let ctx=buildA4PreviewHtml._mCtx;
   if(ctx===undefined){
    try{
     const c=typeof document!=='undefined'?document.createElement('canvas'):null;
     ctx=c&&c.getContext?c.getContext('2d'):null;
    }catch(_){ctx=null}
    buildA4PreviewHtml._mCtx=ctx;
   }
   if(ctx){
    try{
     ctx.font=`${it?'italic ':''}${b?'bold ':''}${szPt}pt "Times New Roman", Times, serif`;
     const wPx=ctx.measureText(s).width;
     if(wPx>0)return wPx*15;
    }catch(_){}
   }
   return (typeof mw==='function'?mw(s,szPt,!!b):s.length*szPt*10.5)*1.08;
  };
  const trimRunsEdge=(runs)=>{
   if(!Array.isArray(runs)||!runs.length)return runs;
   const out=runs.map(r=>({...r}));
   while(out.length&&!String(out[0].text||'').replace(/^[\s\u00a0]+/,''))out.shift();
   if(out.length)out[0].text=String(out[0].text||'').replace(/^[\s\u00a0]+/,'');
   while(out.length&&!String(out[out.length-1].text||'').replace(/[\s\u00a0]+$/,''))out.pop();
   if(out.length)out[out.length-1].text=String(out[out.length-1].text||'').replace(/[\s\u00a0]+$/,'');
   return out;
  };
  const renderRunsHtml=(runs,fallbackTxt,defSz,noU)=>{
   if(!Array.isArray(runs)||!runs.length)return esc(fallbackTxt||'').replace(/ {2,}/g,m=>' '+'&nbsp;'.repeat(m.length-1)).replace(/\n/g,'<br>');
   return runs.map(r=>{
    let h=esc(r.text||'').replace(/ {2,}/g,m=>' '+'&nbsp;'.repeat(m.length-1)).replace(/\n/g,'<br>');
    if(!h)return '';
    if(r.u&&!noU)h=`<u>${h}</u>`;
    if(r.i)h=`<i>${h}</i>`;
    if(r.b)h=`<b>${h}</b>`;
    if(r.scaleX&&r.scaleX<100&&r.scaleX>=50){
     h=`<span style="display:inline-block;transform:scaleX(${(r.scaleX/100).toFixed(3)});transform-origin:center">${h}</span>`;
    }
    if(r.sz&&defSz&&Math.abs(r.sz-defSz)>=0.5)h=`<span style="font-size:${r.sz}pt">${h}</span>`;
    return h;
   }).join('');
  };
  const normFooterParas=paras=>{
   if(!Array.isArray(paras)||!paras.length)return [];
   const out=[];
   let i=0;
   while(i<paras.length&&!paras[i].text&&paras[i].type!=='rule')i++;
   while(i<paras.length){
    const cp=paras[i];
    if(!cp.text&&cp.type!=='rule'){
     let j=i+1;
     while(j<paras.length&&!paras[j].text&&paras[j].type!=='rule')j++;
     if(j<paras.length)out.push({type:'sigGap',heightPt:38});
     i=j;
     continue;
    }
    out.push(cp);
    i++;
   }
   return out;
  };
  const renderParaHtml=(p,pIdx,inCell,cellW,isBorderlessCell,isFooterCell)=>{
   const isFocus=pIdx>0&&pIdx===raSt.focusParaIdx;
   const pAttr=pIdx>0?` data-ra-p="${pIdx}"`:'';
   const cls=isFocus?' class="ra-p-focus"':'';
   if(p.type==='sigGap'){
    return `<div style="height:${p.heightPt||38}pt;line-height:1">&nbsp;</div>`;
   }
   if(p.type==='rule'){
    const jc=p.al==='r'?'flex-end':p.al==='l'?'flex-start':'center';
    let rwCss=inCell?'48%':'36%';
    if(p.ruleWidthPt>0){
     rwCss=cellW>0?`${Math.min(96,Math.max(24,Math.round((p.ruleWidthPt*20/cellW)*100)))}%`:`min(100%,${Math.round(p.ruleWidthPt)}pt)`;
    }
    return `<div${pAttr}${cls} style="box-sizing:border-box;height:8pt;margin:1pt 0 2pt 0;display:flex;align-items:center;justify-content:${jc}"><span style="display:block;width:${rwCss};border-top:1px solid #000"></span></div>`;
   }
   const alMap={c:'center',r:'right',j:'justify',l:'left'};
   const pTxtTrim=String(p.text||'').trim();
   const isMottoLine=/^(?:ĐẢNG\s+CỘNG\s+SẢN\s+VIỆT\s+NAM|CỘNG\s+HÒA\s+XÃ\s+HỘI\s+CHỦ\s+NGHĨA\s+VIỆT\s+NAM|ĐỘC\s+LẬP\s*[-–—]\s*TỰ\s+DO\s*[-–—]\s*HẠNH\s+PHÚC)(?=\s|$)/i.test(pTxtTrim);
   const forceCenterMotto=Boolean(isBorderlessCell&&isMottoLine&&p.al!=='r');
   const ta=forceCenterMotto?'center':(alMap[p.al]||(inCell?'left':'justify'));
   const indStyle=forceCenterMotto?'':((p.indCm>0)?`text-indent:${p.indCm.toFixed(2)}cm;`:(p.hangCm>0)?`text-indent:-${p.hangCm.toFixed(2)}cm;`:'');
   const leftStyle=forceCenterMotto?'':(p.leftCm>0?`margin-left:${p.leftCm.toFixed(2)}cm;`:'');
   let mt=Math.max(0,Number(p.bf)||0);
   let mb=Math.max(0,p.af!==undefined?Number(p.af):(inCell?2:4));
   let lh=inCell?(p.lineH>0?Math.max(1.12,Math.min(1.6,p.lineH)):1.15):(p.lineH>0?Math.max(1.15,Math.min(1.8,p.lineH)):1.18);
   if(isFooterCell){
    if(mt>40)mt=38;
    if(mb>40)mb=38;
    else mb=Math.max(2.5,mb);
    lh=Math.max(1.26,Math.min(1.42,Number(p.lineH)||1.28));
   }
   const sz=p.sz||(inCell?13:14);
   const hasNewline=Array.isArray(p.runs)?p.runs.some(r=>/\n/.test(r.text||'')):/\n/.test(p.text||'');
   const hasInlineRule=Boolean((p.inlineRule||(p.bdrBot&&(p.al==='c'||isMottoLine)))&&inCell);
   const ruleSpanCss=hasInlineRule?'border-bottom:1px solid #000;padding-bottom:1.5pt;':'';
   const noU=Boolean(hasInlineRule&&isMottoLine);
   const useRuns=(forceCenterMotto||hasInlineRule||(isBorderlessCell&&ta==='center'))?trimRunsEdge(p.runs):p.runs;
   const fitSingle=(subRuns,subTxt,subSz,applyRule)=>{
    let subHtml=renderRunsHtml(subRuns,subTxt,subSz,noU);
    const rCss=applyRule?ruleSpanCss:'';
    if(!(isBorderlessCell&&subTxt&&subTxt.length<=64&&cellW>600))return{html:subHtml,fitted:false};
    const extraIndentDxa=forceCenterMotto?0:Math.round((Math.max(0,p.leftCm||0)+Math.max(0,p.indCm||0))*567);
    const innerW=Math.max(360,Math.round(Math.max(360,cellW-extraIndentDxa)*0.96));
    let rawTw=0,effTw=0;
    if(Array.isArray(subRuns)&&subRuns.length>1){
     subRuns.forEach(r=>{
      const rw=measureHeaderDxa(r.text||'',r.sz||subSz,!!r.b,!!r.i);
      const sc=(r.scaleX&&r.scaleX>=50&&r.scaleX<=100)?r.scaleX/100:1;
      rawTw+=rw;effTw+=rw*sc;
     });
    }else{
     const r0=(Array.isArray(subRuns)&&subRuns[0])||null;
     rawTw=measureHeaderDxa(subTxt,(r0&&r0.sz)||subSz,!!(r0&&r0.b),!!(r0&&r0.i));
     const sc=(r0&&r0.scaleX&&r0.scaleX>=50&&r0.scaleX<=100)?r0.scaleX/100:1;
     effTw=rawTw*sc;
    }
    if(effTw>innerW*1.48)return{html:subHtml,fitted:false};
    if(effTw>innerW||rawTw>innerW){
     const jc=ta==='left'?'flex-start':ta==='right'?'flex-end':'center';
     const orig=ta==='left'?'left center':ta==='right'?'right center':'center';
     const extraSc=(effTw>innerW)?`transform:scaleX(${(innerW/effTw).toFixed(3)});transform-origin:${orig};`:'';
     return{html:`<span style="display:flex;justify-content:${jc};width:100%"><span style="flex:0 0 auto;white-space:nowrap;${rCss}${extraSc}">${subHtml}</span></span>`,fitted:true};
    }
    return{html:`<span style="display:inline-block;white-space:nowrap;${rCss}">${subHtml}</span>`,fitted:true};
   };
   const splitHeaderPair=()=>{
    if(!isBorderlessCell||hasNewline||hasInlineRule||p.bdrBot||pTxtTrim.length<18)return null;
    if(/^(?:Số|V\/v|Về việc|Kính gửi|Nơi nhận|ĐẢNG CỘNG SẢN|CỘNG HÒA|ĐỘC LẬP|Đà Nẵng|Ngày|\*|[-*•]|\d+[.)])(?=\s|:|$)/i.test(pTxtTrim))return null;
    const runs=Array.isArray(p.runs)?p.runs:[];
    if(runs.length>=2){
     const firstB=runs.findIndex(r=>r&&r.b&&String(r.text||'').trim().length>0);
     if(firstB>0){
      const leftPart=runs.slice(0,firstB),rightPart=runs.slice(firstB);
      const allLeftPlain=leftPart.every(r=>!r.b||!String(r.text||'').trim());
      const allRightBold=rightPart.every(r=>r.b||!String(r.text||'').trim());
      if(allLeftPlain&&allRightBold){
       const lClone=leftPart.map((r,idx)=>idx===leftPart.length-1?{...r,text:String(r.text||'').replace(/[\s\u00a0]+$/,'')}:r).filter(r=>r.text);
       const rClone=rightPart.map((r,idx)=>idx===0?{...r,text:String(r.text||'').replace(/^[\s\u00a0]+/,'')}:r).filter(r=>r.text);
       const lTxt=lClone.map(r=>r.text).join('').replace(/\s+/g,' ').trim();
       const rTxt=rClone.map(r=>r.text).join('').replace(/\s+/g,' ').trim();
       const rawJoined=runs.map(r=>r.text||'').join('');
       const hasWideGap=/[\s\u00a0]{2,}/.test(rawJoined);
       const isOrgPrefix=/^(?:ĐẢNG\s+(?:BỘ|[UỦ][YỶ])|CHI\s+BỘ|BAN\s+THƯỜNG\s+VỤ|UBND|[UỦ][YỶ]\s+BAN|SỞ|TRUNG\s+TÂM|CHI\s+CỤC|CỤC|BAN)(?=\s|$)/i.test(lTxt);
       if(lTxt.length>=8&&rTxt.length>=4&&lTxt===lTxt.toUpperCase()&&rTxt===rTxt.toUpperCase()&&(hasWideGap||isOrgPrefix)){
        return[{runs:lClone,text:lTxt,sz:(lClone[0]&&lClone[0].sz)||sz},{runs:rClone,text:rTxt,sz:(rClone[0]&&rClone[0].sz)||sz}];
       }
      }
     }
    }
    if(pTxtTrim===pTxtTrim.toUpperCase()){
     const pm=pTxtTrim.match(/^((?:ĐẢNG\s+(?:BỘ|[UỦ][YỶ])|CHI\s+BỘ|BAN\s+THƯỜNG\s+VỤ)\s+.+?)\s+([UỦ][YỶ]\s+BAN\s+KIỂM\s+TRA(?:\s+ĐẢNG\s+[UỦ][YỶ])?|VĂN\s+PHÒNG|BAN\s+TỔ\s+CHỨC|BAN\s+TUYÊN\s+GIÁO(?:\s+VÀ\s+DÂN\s+VẬN)?|CHI\s+BỘ(?=\s|$).*)$/)||
      pTxtTrim.match(/^((?:UBND|[UỦ][YỶ]\s+BAN\s+NHÂN\s+DÂN|SỞ\s+KHOA\s+HỌC\s+VÀ\s+CÔNG\s+NGHỆ)\s*(?:THÀNH\s+PHỐ\s+ĐÀ\s+NẴNG)?)\s+((?:SỞ|TRUNG\s+TÂM|CHI\s+CỤC|VĂN\s+PHÒNG|PHÒNG|BAN)\s+.+)$/);
     if(pm){
      const isB=runs.length>0?!!runs[0].b:false;
      const lT=pm[1].trim(),rT=pm[2].trim();
      return[{runs:[{text:lT,b:isB,i:false,u:false,sz}],text:lT,sz},{runs:[{text:rT,b:isB,i:false,u:false,sz}],text:rT,sz}];
     }
    }
    return null;
   };
   const hdrPair=splitHeaderPair();
   let bodyHtml='';
   let appliedRule=false;
   if(hdrPair){
    const h1=fitSingle(hdrPair[0].runs,hdrPair[0].text,hdrPair[0].sz,false);
    const h2=fitSingle(hdrPair[1].runs,hdrPair[1].text,hdrPair[1].sz,false);
    bodyHtml=`<span style="display:block">${h1.html}</span><span style="display:block">${h2.html}</span>`;
   }else{
    bodyHtml=renderRunsHtml(useRuns,p.text,sz,noU);
    if(!bodyHtml&&!p.bdrBot){
     const emptyH=p.linePt>=24?Math.min(40,p.linePt):(p.lineH>=2?Math.min(40,Math.round(p.lineH*sz)):0);
     if(emptyH>0)return `<p style="margin-top:${mt}pt;margin-bottom:${mb}pt;font-size:${sz}pt;height:${emptyH}pt;line-height:${emptyH}pt">&nbsp;</p>`;
     return `<p style="margin-top:${mt}pt;margin-bottom:${mb}pt;font-size:${sz}pt;line-height:${lh}">&nbsp;</p>`;
    }
    const isUpperHeader=pTxtTrim===pTxtTrim.toUpperCase()&&/[A-ZÀ-Ỹ]/.test(pTxtTrim)&&!/^[IVX]+\.\s|^\*+$|^SỐ\b/.test(pTxtTrim);
    const isHeaderLine=p.al==='c'||isMottoLine||isUpperHeader||/^(?:ĐẢNG\s+(?:BỘ|[UỦ][YỶ])|CHI\s+BỘ|[UỦ][YỶ]\s+BAN|SỞ\s|UBND|TRUNG\s+TÂM|PHÒNG\s|VĂN\s+PHÒNG|CHI\s+CỤC|THANH\s+TRA|BAN\s|HĐND|HỘI\s+ĐỒNG|Đà\s+Nẵng,\s*ngày)/i.test(pTxtTrim);
    if(isBorderlessCell&&pTxtTrim&&pTxtTrim.length<=64&&!hasNewline&&isHeaderLine&&!/^(?:(?:V\/v|Về việc|Kính gửi|Nơi nhận)(?=\s|:|$)|[-*•]\s|\d+[.)]\s)/i.test(pTxtTrim)){
     const res=fitSingle(useRuns,pTxtTrim,sz,hasInlineRule);
     bodyHtml=res.html;
     if(res.fitted)appliedRule=hasInlineRule;
    }
   }
   if(hasInlineRule&&!appliedRule){
    bodyHtml=`<span style="display:inline-block;border-bottom:1px solid #000;padding-bottom:1.5pt">${bodyHtml||'&nbsp;'}</span>`;
   }
   const bdr=(p.bdrBot&&!hasInlineRule)?'border-bottom:1px solid #000;padding-bottom:2pt;':'';
   return `<p${pAttr}${cls} style="margin-top:${mt}pt;margin-bottom:${mb}pt;${leftStyle}${indStyle}text-align:${ta};font-size:${sz}pt;line-height:${lh};${bdr}">${bodyHtml||'&nbsp;'}</p>`;
  };
  const renderRichTable=(blk,pRef,availW=pgW)=>{
   const cols=Math.max(1,...(blk.cells||blk.rows||[[]]).map(r=>r.length));
   const wRaw=Array.isArray(blk.colWidths)?blk.colWidths:[];
   const wSum=wRaw.slice(0,cols).reduce((a,b)=>a+(b||0),0);
   const rawDxa=(wRaw.length>=cols&&wSum>0)?wRaw.slice(0,cols):Array.from({length:cols},()=>Math.round(availW/cols));
   const dxaSum=rawDxa.reduce((a,b)=>a+(b||0),0)||availW;
   const colDxa=rawDxa.map(w=>Math.max(120,Math.round(availW*w/dxaSum)));
   const colGroup=(wRaw.length>=cols&&wSum>0)?`<colgroup>${rawDxa.map(w=>`<col style="width:${(w*100/dxaSum).toFixed(2)}%">`).join('')}</colgroup>`:'';
   const cls=blk.borderless?'ra-tbl-layout':'ra-tbl-grid';
   const cm=blk.cellMar;
   const tblTxt=(blk.rows||[]).flat().join('\n');
   const isFooterTbl=Boolean(blk.borderless&&/(Nơi nhận|T\/M\b|K\/T\b|TM\.|KT\.|TL\.|TUQ\.|CHỦ NHIỆM|GIÁM ĐỐC|CHỦ TỊCH|BÍ THƯ|TRƯỞNG PHÒNG)/i.test(tblTxt)&&!/(CỘNG HÒA XÃ HỘI|ĐẢNG CỘNG SẢN|ĐỘC LẬP)/i.test(tblTxt));
   const isHdr2=blk.borderless&&cols===2;
   const getCellPad=(colIdx,span)=>{
    if(isHdr2&&span===1){
     const top=isFooterTbl?Math.max(6,cm?cm.top:6):(cm?cm.top:1),bottom=cm?cm.bottom:1;
     const left=colIdx===1?Math.max(7,cm?cm.left:7):(cm?cm.left:2);
     const right=colIdx===0?Math.max(7,cm?cm.right:7):(cm?cm.right:2);
     return{top,right,bottom,left};
    }
    return cm||null;
   };
   const tdPadStyleDef=cm?` style="padding:${cm.top}pt ${cm.right}pt ${cm.bottom}pt ${cm.left}pt"`:'';
   if(Array.isArray(blk.cells)&&blk.cells.length){
    return `<table class="${cls}">${colGroup}<tbody>${blk.cells.map((row,ri)=>{
     let rowLineIdx=0;
     if(!blk.borderless){
      const hasRowTxt=row.some(c=>(c.paras||[]).some(p=>p.text));
      if(hasRowTxt){pRef.n++;rowLineIdx=pRef.n;}
     }
     let ciGrid=0;
     return `<tr>${row.map((c,ci)=>{
      const startCol=ciGrid;
      const span=Math.max(1,c.span||1);
      let cW=0;for(let k=0;k<span;k++)cW+=(colDxa[ciGrid+k]||Math.round(availW/cols));
      ciGrid+=span;
      const pad=getCellPad(startCol,span);
      const tdPadStyle=pad?` style="padding:${pad.top}pt ${pad.right}pt ${pad.bottom}pt ${pad.left}pt"`:'';
      const padHDxa=pad?(pad.left+pad.right)*20:(blk.borderless?80:240);
      const cellInnerW=Math.max(360,cW-padHDxa);
      const spanAttr=span>1?` colspan="${span}"`:'';
      const parasList=isFooterTbl?normFooterParas(c.paras):c.paras;
      const inner=(parasList&&parasList.length)?parasList.map((cp,pi)=>{
       if(blk.borderless){
        if(cp.text)pRef.n++;
        return renderParaHtml(cp,cp.text?pRef.n:0,true,cellInnerW,true,isFooterTbl);
       }
       return renderParaHtml(cp,(ci===0&&pi===0&&rowLineIdx)?rowLineIdx:0,true,cellInnerW,false,false);
      }).join(''):'<p style="margin:0;line-height:1.0">&nbsp;</p>';
      return `<td${spanAttr}${tdPadStyle}>${inner}</td>`;
     }).join('')}</tr>`;
    }).join('')}</tbody></table>`;
   }
   const rows=blk.rows||[];
   if(!rows.length)return '';
   return `<table class="${cls}">${colGroup}<tbody>${rows.map((r,ri)=>`<tr>${r.map(c=>ri===0&&!blk.borderless?`<th${tdPadStyleDef}>${esc(c)}</th>`:`<td${tdPadStyleDef}>${esc(c).replace(/\n/g,'<br>')}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  };
  const renderTable=(rows,hasHdr=true)=>{
   if(!rows||!rows.length)return '';
   return `<table class="ra-tbl-grid"><tbody>${rows.map((r,ri)=>`<tr>${r.map(c=>ri===0&&hasHdr?`<th>${esc(c)}</th>`:`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  };
  if(raSt.tplLock){
   const d=raSt.tplDraft||{};
   const out=[];
   if(d.so||d.ngay){
    out.push(`<div class="hd" style="margin-bottom:8pt"><div><b>${esc(d.so||'Số: …')}</b></div><div><i>${esc(d.ngay||'')}</i></div></div>`);
   }
   if(d.ty){
    out.push(`<p style="text-align:center;font-weight:bold;margin:6pt 0">${esc(d.ty)}</p>`);
   }
   const toks=(typeof _parseNdTokens==='function')?_parseNdTokens(d.nd||''):[{type:'p',text:d.nd||''}];
   const pages=[{land:false,secStart:true,html:out.join('')}];
   toks.forEach((tk,i)=>{
    if(tk.type==='tbl'){pages[pages.length-1].html+=renderTable(tk.rows,tk.hasHdr);return}
    if(tk.type==='brk'){const curLand=pages[pages.length-1].land;const nl=tk.brk==='land'?true:tk.brk==='port'?false:curLand;pages.push({land:nl,secStart:tk.brk!=='page',html:''});return}
    const ln=String(tk.text||'').trim();
    if(!ln){pages[pages.length-1].html+='<p style="margin:0;line-height:1.0">&nbsp;</p>';return}
    const isCtr=/^(?:PHỤ LỤC|CHƯƠNG\s|BÁO CÁO|KẾ HOẠCH|THÔNG BÁO|QUYẾT ĐỊNH|TỜ TRÌNH)/i.test(ln);
    pages[pages.length-1].html+=`<p data-ra-p="${i+1}" style="margin:0 0 5pt 0;text-align:${isCtr?'center':'justify'};${isCtr?'font-weight:bold;':'text-indent:1.27cm;'}line-height:1.18">${esc(ln)}</p>`;
   });
   let sec=-1;
   return pages.map(pg=>{if(pg.secStart)sec++;const stAttr=(pgPadStyle&&!pg.land)?` style="${pgPadStyle}"`:'';return `<div class="vts-pg${pg.land?' land':''}" data-sec="${sec}"${pg.secStart?' data-sec-start="1"':''}${stAttr}>${pg.html}</div>`}).join('');
  }
  if(raSt.docData&&Array.isArray(raSt.docData.blocks)&&raSt.docData.blocks.length){
   const pRef={n:0};
   const pages=[{land:!!raSt.docData.initLand,secStart:true,html:''}];
   raSt.docData.blocks.forEach(blk=>{
    if(blk.type==='brk'){
     const curPg=pages[pages.length-1];
     const nl=blk.brk==='land'?true:blk.brk==='port'?false:curPg.land;
     if(!curPg.html.trim()){curPg.land=nl;return}
     pages.push({land:nl,secStart:blk.brk!=='page',html:''});
     return;
    }
    const curAvailW=pages[pages.length-1].land?pgLandW:pgW;
    if(blk.type==='tbl'){
     pages[pages.length-1].html+=renderRichTable(blk,pRef,curAvailW);
     return;
    }
    if(blk.text)pRef.n++;
    pages[pages.length-1].html+=renderParaHtml(blk,blk.text?pRef.n:0,false,curAvailW,false);
   });
   let sec=-1;
   return pages.map(pg=>{if(pg.secStart)sec++;const stAttr=(pgPadStyle&&!pg.land)?` style="${pgPadStyle}"`:'';return `<div class="vts-pg${pg.land?' land':''}" data-sec="${sec}"${pg.secStart?' data-sec-start="1"':''}${stAttr}>${pg.html}</div>`}).join('');
  }
  const paras=String(txt||'').split('\n');
  const inner=paras.map((ln,i)=>{
   const isFocus=(i+1)===raSt.focusParaIdx;
   if(!ln.trim())return '<p style="margin:0;line-height:1.0">&nbsp;</p>';
   return `<p data-ra-p="${i+1}"${isFocus?' class="ra-p-focus"':''} style="margin:0 0 5pt 0;text-align:justify;text-indent:1.27cm;line-height:1.18">${esc(ln)}</p>`;
  }).join('');
  return `<div class="vts-pg" data-sec="0" data-sec-start="1">${inner}</div>`;
 }

 function openScanAnimationModal(txt,fileLabel){
  if(fileLabel)raSt.docTitle=fileLabel;
  const ov=q('#vts-modal');
  if(!ov){computeIssues(txt);renderStudio();return}
  const steps=['Đọc tài liệu','Nhận diện cấu trúc','Đối chiếu quy chuẩn','Hoàn thiện kết quả'];
  let cur=0,pct=18;
  const draw=(done)=>{
   ov.innerHTML=`<div class="ra-scan-card" role="dialog" aria-modal="true">
    <div class="ra-scan-vis">
     <div class="ra-scan-doc">
      <div class="ra-scan-line" style="width:58%;margin:0 auto 12px;background:#334155"></div>
      <div class="ra-scan-line" style="width:88%"></div>
      <div class="ra-scan-line" style="width:74%"></div>
      <div class="ra-scan-line" style="width:92%"></div>
      <div class="ra-scan-line" style="width:65%"></div>
      <div class="ra-scan-beam"></div>
     </div>
     <span style="font-size:12px;color:#86efac;font-weight:600">● Đọc trực tiếp trên thiết bị</span>
    </div>
    <div class="ra-scan-body">
     <div style="font-size:11px;font-weight:800;letter-spacing:.08em;color:#fb923c;text-transform:uppercase">VĂN THƯ SỐ · RÀ SOÁT THỂ THỨC</div>
     <h3 style="margin:6px 0 4px;font-size:21px;color:#fff">Đang nhận diện cấu trúc văn bản...</h3>
     <div style="font-size:12.5px;color:#94a3b8;margin-bottom:14px;word-break:break-word">${esc(raSt.docTitle)}</div>
     <div style="height:8px;border-radius:99px;background:#0f172a;overflow:hidden"><div style="width:${pct}%;height:100%;background:linear-gradient(90deg,#ea580c,#fb923c);transition:width .2s"></div></div>
     <div style="display:flex;justify-content:space-between;font-size:12px;margin-top:6px"><b style="color:#fff">${pct}%</b><span style="color:#94a3b8">Tiến trình rà soát</span></div>
     <div class="ra-scan-steps">${steps.map((s,i)=>`<div class="ra-scan-st ${i<cur?'done':i===cur?'act':''}"><span>${i<cur?'✓':i+1}</span><span>${esc(s)}</span></div>`).join('')}</div>
    </div>
   </div>`;
  };
  ov.classList.add('on');ov.setAttribute('aria-hidden','false');
  draw(false);
  const timer=setInterval(()=>{
   cur++;pct=Math.min(100,25+cur*25);
   if(cur<steps.length){draw(false)}
   else{
    clearInterval(timer);
    computeIssues(txt);
    renderStudio();
    openDoneSummaryModal();
   }
  },220);
 }

 function openDoneSummaryModal(){
  const ov=q('#vts-modal');if(!ov)return;
  const openEr=raSt.issues.filter(x=>x.sev==='er'&&x.state==='open').length;
  const openWa=raSt.issues.filter(x=>x.sev==='wa'&&x.state==='open').length;
  const sc=raSt.score;
  const badge=sc>=95?'HOÀN TẤT XUẤT SẮC':sc>=80?'ĐẠT YÊU CẦU CƠ BẢN':'CẦN RÀ SOÁT VÀ CHỈNH SỬA';
  const headline=openEr===0&&openWa===0?'Thể thức đã hoàn thiện chuẩn quy định.':openEr===0?`Thể thức tốt; còn ${openWa} mục cần kiểm tra thêm.`:`Phát hiện ${openEr} lỗi và ${openWa} điểm cần kiểm tra.`;
  ov.innerHTML=`<div class="ra-done-card" role="dialog" aria-modal="true">
   <div class="ra-done-hero">
    <button type="button" id="ra-done-x" aria-label="Đóng" style="position:absolute;right:12px;top:12px;background:rgba(255,255,255,.18);border:0;color:#fff;width:40px;height:40px;border-radius:50%;cursor:pointer;font-weight:700;font-size:26px;line-height:1;display:inline-flex;align-items:center;justify-content:center">×</button>
    <div style="display:inline-flex;align-items:center;gap:5px;padding:4px 12px;border-radius:99px;background:rgba(255,255,255,.12);font-size:11.5px;max-width:calc(100% - 96px);overflow:hidden;vertical-align:middle"><span style="flex:none">📄</span><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(raSt.docTitle)}</span></div>
    <div style="margin-top:12px;font-size:28px">🛡</div>
    <div class="ra-done-score">${sc}/100</div>
    <div style="font-size:12px;font-weight:800;letter-spacing:.06em;color:#6ee7b7;margin-top:4px">${badge} · ${sc}/100</div>
   </div>
   <div class="ra-done-bars"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
   <div style="padding:8px 22px 22px">
    <h3 style="margin:0 0 6px;font-size:20px">${esc(headline)}</h3>
    <p class="mu" style="margin:0 0 14px;font-size:13px">${openEr} lỗi cần sửa · ${openWa} mục cần kiểm tra. Vẫn cần rà soát nội dung chuyên môn và thẩm quyền trước khi phát hành.</p>
    <div class="it ok" style="text-align:left;margin:0 0 16px">
     <b>Đánh giá tổng hợp ${sc}/100</b><br>
     <span class="mu" style="font-size:12.5px">Bấm nút bên dưới để xem từng vị trí được đánh dấu trên bản A4 và sửa trực tiếp.</span>
    </div>
    <button type="button" class="btn p" id="ra-done-go" style="width:100%;padding:11px;font-size:14.5px;background:#0f766e;border-color:#0f766e">Hoàn tất &amp; Xem văn bản</button>
   </div>
  </div>`;
  const close=()=>{ov.classList.remove('on');ov.setAttribute('aria-hidden','true');ov.innerHTML=''};
  q('#ra-done-x').onclick=close;
  q('#ra-done-go').onclick=close;
  ov.onclick=e=>{if(e.target===ov)close()};
 }

 function bindDocInput(){
  const inp=q('#ra-open-doc');
  if(!inp)return;
  inp.onchange=async()=>{
   const f=inp.files&&inp.files[0];inp.value='';
   if(!f)return;
   try{
    msg('Đang đọc tài liệu “'+f.name+'”...');
    let res;
    if(window.VtsTools&&typeof window.VtsTools.extractStructuredDocForReview==='function'){
     res=await window.VtsTools.extractStructuredDocForReview(f);
    }else if(window.VtsTools&&typeof window.VtsTools.extractFileTextForReview==='function'){
     res=await window.VtsTools.extractFileTextForReview(f);
    }else{
     res={text:await f.text(),needsOcr:false};
    }
    if(res.needsOcr){
     msg('Tệp PDF này là bản scan ảnh chưa có lớp chữ — vui lòng dùng chức năng OCR trước khi rà soát.');
     return;
    }
    const docTxt=String(res.text||'').trim();
    if(!docTxt){
     msg('Không trích xuất được nội dung chữ từ tệp “'+f.name+'”.');
     return;
    }
    raSt.hasAnalyzed=true;
    raSt.sourceKind='docx';
    raSt.docTitle=f.name;
    raSt.docData=res.blocks?{blocks:res.blocks,format:res.format||'DOCX',initLand:!!res.initLand,pgMar:res.pgMar||null}:null;
    raSt.tplLock=false;
    raSt.tplDraft=_extractTplParts(docTxt);
    if(rsEl)rsEl.value=docTxt;
    openScanAnimationModal(docTxt,f.name);
   }catch(err){
    msg('Lỗi đọc tệp: '+(err&&err.message?err.message:String(err)));
   }
  };
 }

 function renderStudio(){
  if(!raSt.hasAnalyzed){
   if(resEl)resEl.innerHTML='';
   root.innerHTML=`<div class="ra-standby">
    <div style="font-size:34px;line-height:1">🛡️</div>
    <h3>Chưa có văn bản nào được đưa vào rà soát</h3>
    <p class="mu">Hệ thống chỉ rà soát khi bạn yêu cầu cụ thể cho một tài liệu. Hãy tải lên tệp <b>.doc / .docx / .pdf / .txt</b> hoặc chọn rà soát bản đang soạn.</p>
    <div class="bar" style="justify-content:center;margin:4px 0 0">
     <label class="btn p" style="margin:0;cursor:pointer;display:inline-flex;align-items:center;gap:6px">📂 Mở văn bản (.doc/.docx/.pdf/.txt)<input type="file" id="ra-open-doc" accept=".doc,.docx,.pdf,.txt,.md" style="display:none"></label>
     <button type="button" class="btn" id="ra-standby-draft">📝 Rà soát bản đang soạn</button>
    </div>
   </div>`;
   bindDocInput();
   q('#ra-standby-draft')?.addEventListener('click',()=>{
    const noCc=['CV','TB','BC','TTr','ĐA','QC','QyĐ'].includes(S.type)||kind()==='pt';
    const draftTxt=(!noCc&&S.cc?S.cc+'\n':'')+S.nd;
    if(!draftTxt.trim()){
     msg('Bản đang soạn hiện chưa có nội dung để rà soát.');
     return;
    }
    if(rsEl)rsEl.value=draftTxt;
    raSt.hasAnalyzed=true;
    raSt.sourceKind='draft';
    raSt.docData=null;
    raSt.tplLock=false;
    raSt.docTitle=(S.ty?S.ty:'Dự thảo '+name(S.type));
    openScanAnimationModal(draftTxt,raSt.docTitle);
   });
   return;
  }

  const txt=rsEl?rsEl.value:'';
  const erList=raSt.issues.filter(x=>x.sev==='er'&&x.state==='open');
  const waList=raSt.issues.filter(x=>x.sev==='wa'&&x.state==='open');
  const resList=raSt.issues.filter(x=>x.state==='resolved');
  const ignList=raSt.issues.filter(x=>x.state==='ignored');

  let shownList=raSt.issues.filter(x=>x.state==='open');
  if(raSt.activeTab==='er')shownList=erList;
  else if(raSt.activeTab==='wa')shownList=waList;
  else if(raSt.activeTab==='resolved')shownList=resList;
  else if(raSt.activeTab==='ignored')shownList=ignList;

  const sel=shownList.find(x=>x.id===raSt.selId)||shownList[0]||raSt.issues[0]||null;
  if(sel)raSt.selId=sel.id;
  const outline=buildOutline(txt);
  const lawTitle=mode==='nn'?'Nghị định 30/2020/NĐ-CP':'Hướng dẫn 05-HD/VPTW';
   const gridCls=(raSt.showOutline&&raSt.showIssues)?'':(!raSt.showOutline&&raSt.showIssues)?'no-out':(raSt.showOutline&&!raSt.showIssues)?'no-iss':'only-main';

   root.innerHTML=`<div class="ra-shell">
    <div class="ra-topbar">
     <div class="ra-score-grp">
      <div class="ra-score-num">${raSt.score??0}<span>/100</span></div>
      <span class="ra-pill er">${erList.length} lỗi cần sửa</span>
      <span class="ra-pill wa">${waList.length} cần kiểm tra</span>
      <span class="ra-pill ok">${resList.length} đã xử lý</span>
     </div>
     <div class="bar" style="margin:0;align-items:center">
      <button type="button" class="btn${raSt.showOutline?' on':''}" id="ra-tog-out">Cấu trúc</button>
      <button type="button" class="btn${raSt.showIssues?' on':''}" id="ra-tog-iss">Vấn đề</button>
      ${raSt.sourceKind==='docx'?`<button type="button" class="btn${raSt.tplLock?' on':''}" id="ra-lock-tpl" title="Giữ nguyên thể thức văn bản mẫu và chỉ thay phần nội dung mới">📌 Chốt thể thức mẫu</button>`:''}
      <label class="btn" style="margin:0;cursor:pointer;display:inline-flex;align-items:center;gap:5px">📂 Mở văn bản (.doc/.docx/.pdf/.txt)<input type="file" id="ra-open-doc" accept=".doc,.docx,.pdf,.txt,.md" style="display:none"></label>
      <button type="button" class="btn" id="ra-clear-btn" title="Xóa kết quả rà soát hiện tại">↻ Làm mới</button>
      <button type="button" class="btn" id="ra-zoom-out">−</button>
      <span class="mu" id="ra-zoom-pct" style="font-size:12px;min-width:38px;text-align:center">${Math.round(raSt.zoom*100)}%</span>
      <button type="button" class="btn" id="ra-zoom-in">+</button>
      <button type="button" class="btn" id="ra-zoom-fit">${raSt.zoom>=0.98?'Vừa khung':'100%'}</button>
     </div>
    </div>

    <div class="ra-grid ${gridCls}" id="ra-grid" style="--ra-left:${raSt.leftW}px;--ra-right:${raSt.rightW}px">
    ${raSt.showOutline?`<div class="ra-panel ra-col-outline">
     <div style="display:flex;justify-content:space-between;align-items:center">
      <b>Cấu trúc văn bản</b>
      <span class="tag">${outline.length} mục</span>
     </div>
     <div class="ra-out-list">
      ${outline.map(o=>`<button type="button" class="ra-out-item${o.hasWarn?' warn':''}${raSt.focusParaIdx===o.para?' on':''}" data-ra-para="${o.para}">
       <span class="ra-out-idx">${esc(String(o.idx))}</span>
       <span style="min-width:0;flex:1"><b style="display:block;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(o.label)}</b><span class="mu" style="font-size:11px">${esc(o.role)}</span></span>
      </button>`).join('')}
     </div>
    </div><div class="ra-split-bar" id="ra-split-left" role="separator" aria-orientation="vertical" title="Kéo để mở rộng / thu nhỏ cột Cấu trúc (nhấp đúp để mặc định)"><span></span></div>`:''}

    <div class="ra-panel" style="padding:10px">
     <div class="ra-paper-vp">
      <div class="ra-a4-stage" id="ra-a4-stage" style="width:${Math.round(794*raSt.zoom)}px">
       <div class="ra-a4-frame multi" id="ra-a4-frame" style="transform:scale(${raSt.zoom.toFixed(2)})">
        ${buildA4PreviewHtml(txt)}
       </div>
      </div>
     </div>
    </div>

    ${raSt.showIssues?`<div class="ra-split-bar" id="ra-split-right" role="separator" aria-orientation="vertical" title="Kéo để mở rộng / thu nhỏ cột Vấn đề (nhấp đúp để mặc định)"><span></span></div><div class="ra-panel">
     <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
      <b>Vấn đề được phát hiện</b>
      <span class="tag">${erList.length+waList.length} đang mở</span>
     </div>
     <div class="ra-ftabs">
      <button type="button" class="ra-ftab${raSt.activeTab==='all_open'?' on':''}" data-rtab="all_open">Tất cả mở (${erList.length+waList.length})</button>
      <button type="button" class="ra-ftab${raSt.activeTab==='er'?' on':''}" data-rtab="er">Lỗi cần sửa (${erList.length})</button>
      <button type="button" class="ra-ftab${raSt.activeTab==='wa'?' on':''}" data-rtab="wa">Cần kiểm tra (${waList.length})</button>
      <button type="button" class="ra-ftab${raSt.activeTab==='resolved'?' on':''}" data-rtab="resolved">Đã kiểm tra (${resList.length})</button>
      <button type="button" class="ra-ftab${raSt.activeTab==='ignored'?' on':''}" data-rtab="ignored">Bỏ qua (${ignList.length})</button>
     </div>
      <div class="ra-iss-list">
       ${shownList.length?shownList.map((it,i)=>`<div class="ra-iss-item${sel&&sel.id===it.id?' on':''}" data-rid="${it.id}">
        <div style="display:flex;justify-content:space-between;gap:6px;align-items:center;min-width:0">
         <b style="min-width:0">${String(i+1).padStart(2,'0')}. ${esc(it.title)}</b>
         <span class="tag" style="font-size:10.5px;flex-shrink:0">${it.sev==='er'?'Lỗi':'Kiểm tra'}</span>
        </div>
        <div class="mu" style="font-size:11.5px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Đoạn ${it.paraIdx}: ${esc(it.snippet||it.detect)}</div>
       </div>`).join(''):'<p class="mu" style="font-size:12px;margin:6px 0">Không có mục nào trong nhóm này.</p>'}
      </div>
     ${sel?`<div class="ra-det-box">
      <div style="display:flex;justify-content:space-between;font-size:11.5px" class="mu"><span>Đoạn ${sel.paraIdx}</span><span>${esc(lawTitle)}</span></div>
      <h4>${esc(sel.title)}</h4>
      <div><b>Nội dung phát hiện</b><br><span class="mu">${esc(sel.detect)}</span></div>
      <div class="ra-det-sec"><b>Vì sao cần lưu ý?</b><br><span class="mu">${esc(sel.why)}</span></div>
      <div class="ra-det-sec"><b>Cần thực hiện</b><br><span class="mu">${esc(sel.action)}</span></div>
      <div class="bar" style="margin:10px 0 0">
       <button type="button" class="btn" id="ra-man-edit">✏ Sửa thủ công</button>
       <button type="button" class="btn p" id="ra-mark-ok">${sel.state==='resolved'?'Mở lại':'✓ Đã kiểm tra'}</button>
       <button type="button" class="btn" id="ra-mark-ign">${sel.state==='ignored'?'Khôi phục':'Bỏ qua'}</button>
      </div>
      ${raSt.editOpen?`<div style="margin-top:8px">
       <textarea id="ra-edit-ta" style="min-height:110px;font-size:12.5px">${esc(txt)}</textarea>
       <div class="bar" style="margin:6px 0 0">
        <button type="button" class="btn p" id="ra-edit-save">Áp dụng &amp; Rà soát lại</button>
        <button type="button" class="btn" id="ra-edit-cancel">Đóng</button>
       </div>
      </div>`:''}
     </div>`:`<div class="ra-det-box">
      <b>Không còn vấn đề nào trong nhóm này</b>
      <p class="mu" style="margin:4px 0 8px">Bạn vẫn có thể sửa thủ công nội dung văn bản hoặc xuất tệp Word theo đúng thể thức hiện tại.</p>
      <div class="bar" style="margin:0">
       <button type="button" class="btn" id="ra-man-edit">✏ Sửa thủ công</button>
      </div>
      ${raSt.editOpen?`<div style="margin-top:8px">
       <textarea id="ra-edit-ta" style="min-height:110px;font-size:12.5px">${esc(txt)}</textarea>
       <div class="bar" style="margin:6px 0 0">
        <button type="button" class="btn p" id="ra-edit-save">Áp dụng &amp; Rà soát lại</button>
        <button type="button" class="btn" id="ra-edit-cancel">Đóng</button>
       </div>
      </div>`:''}
     </div>`}
     ${raSt.tplLock&&raSt.sourceKind==='docx'?`<div class="ra-tpl-lock-box">
      <h5>📌 Chốt thể thức mẫu — Thay nội dung mới</h5>
      <label style="margin-top:0">Số &amp; ký hiệu mới</label><input id="ra-tpl-so" value="${at(raSt.tplDraft.so||'')}" placeholder="VD: Số: 12/CV-TTĐMST">
      <label>Địa danh, ngày tháng mới</label><input id="ra-tpl-ngay" value="${at(raSt.tplDraft.ngay||'')}" placeholder="Đà Nẵng, ngày … tháng … năm 2026">
      <label>Trích yếu mới</label><input id="ra-tpl-ty" value="${at(raSt.tplDraft.ty||'')}" placeholder="V/v …">
      <label>Nội dung mới (hỗ trợ bảng [[BANG]]...[[/BANG]])</label><textarea id="ra-tpl-nd" style="min-height:110px;font-size:12.5px">${esc(raSt.tplDraft.nd||'')}</textarea>
      <div class="bar" style="margin:8px 0 0">
       <button type="button" class="btn p" id="ra-tpl-apply">Áp dụng &amp; Rà soát lại</button>
      </div>
     </div>`:''}
     <div class="ra-exp-bar">
      <div class="vts-exp-wrap ra-exp-wrap" id="ra-exp-wrap">
       <button type="button" class="btn p" id="ra-exp-docx" aria-haspopup="menu" aria-expanded="false">📄 Xuất Word để trình ký ▾</button>
       <div class="vts-exp-pop ra-exp-pop" id="ra-exp-pop" role="menu">
        <button type="button" class="vts-exp-item" data-ra-word-fmt="docx" role="menuitem">📄 Xuất Word (.docx)<small>Chuẩn OpenXML hiện đại (khuyên dùng)</small></button>
        <button type="button" class="vts-exp-item" data-ra-word-fmt="doc" role="menuitem">📝 Xuất Word (.doc)<small>Định dạng Word cổ điển (.doc)</small></button>
       </div>
      </div>
     </div>
    </div>`:''}
   </div>
  </div>`;

  const bindSplit=(id,side,defVal,lsKey)=>{
   const bar=q(id),grid=q('#ra-grid');
   if(!bar||!grid)return;
   bar.addEventListener('pointerdown',e=>{
    if(window.innerWidth<=860)return;
    if(side==='left'&&window.innerWidth<=1180)return;
    _raDrag={side,grid,bar};
    bar.classList.add('on');
    try{bar.setPointerCapture(e.pointerId)}catch(_){}
    e.preventDefault();
   });
   bar.addEventListener('dblclick',()=>{
    if(side==='left'){raSt.leftW=defVal;grid.style.setProperty('--ra-left',defVal+'px')}
    else{raSt.rightW=defVal;grid.style.setProperty('--ra-right',defVal+'px')}
    try{localStorage.removeItem(lsKey)}catch(_){}
    applyA4Scale(true);
   });
  };
  bindSplit('#ra-split-left','left',255,'vts-ra-left');
  bindSplit('#ra-split-right','right',340,'vts-ra-right');

  requestAnimationFrame(()=>{
   _repaginateRaFrame();
   applyA4Scale(true);
   if(raSt.focusParaIdx>0)q('#ra-a4-frame .ra-p-focus')?.scrollIntoView({behavior:'smooth',block:'center'});
  });
  q('#ra-tog-out')?.addEventListener('click',()=>{raSt.showOutline=!raSt.showOutline;renderStudio()});
  q('#ra-tog-iss')?.addEventListener('click',()=>{raSt.showIssues=!raSt.showIssues;renderStudio()});
  q('#ra-lock-tpl')?.addEventListener('click',()=>{
   raSt.tplLock=!raSt.tplLock;
   if(raSt.tplLock&&(!raSt.tplDraft||(!raSt.tplDraft.nd&&!raSt.tplDraft.so)))raSt.tplDraft=_extractTplParts(txt);
   renderStudio();
   msg(raSt.tplLock?'Đã chốt thể thức văn bản mẫu. Bạn có thể thay Số, Ngày, Trích yếu và Nội dung mới bên phải.':'Đã tắt chế độ chốt thể thức mẫu.');
  });
  q('#ra-tpl-apply')?.addEventListener('click',()=>{
   raSt.tplDraft={
    so:q('#ra-tpl-so')?.value||'',
    ngay:q('#ra-tpl-ngay')?.value||'',
    ty:q('#ra-tpl-ty')?.value||'',
    nd:q('#ra-tpl-nd')?.value||''
   };
   const merged=_mergeTplDraftText(txt);
   if(rsEl)rsEl.value=merged;
   runCheck(merged);
   msg('Đã áp dụng nội dung mới theo thể thức mẫu đã chốt.');
  });
  q('#ra-zoom-out')?.addEventListener('click',()=>{raSt.userZoomed=true;raSt.zoom=Math.max(0.30,+(raSt.zoom-0.1).toFixed(2));applyA4Scale(false)});
  q('#ra-zoom-in')?.addEventListener('click',()=>{raSt.userZoomed=true;raSt.zoom=Math.min(1.20,+(raSt.zoom+0.1).toFixed(2));applyA4Scale(false)});
  q('#ra-zoom-fit')?.addEventListener('click',()=>{if(raSt.zoom>=0.98){raSt.userZoomed=false;raSt.zoom=calcFitZoom();}else{raSt.userZoomed=true;raSt.zoom=1.0;}applyA4Scale(false)});

  bindDocInput();
  q('#ra-clear-btn')?.addEventListener('click',()=>{
   if(typeof window._vtsResetReview==='function')window._vtsResetReview();
   msg('Đã làm mới mục Rà soát.');
  });

  root.querySelectorAll('[data-ra-para]').forEach(b=>b.onclick=()=>{
   raSt.focusParaIdx=+b.dataset.raPara;
   renderStudio();
  });
  root.querySelectorAll('#ra-a4-frame [data-ra-p]').forEach(el=>el.onclick=()=>{
   raSt.focusParaIdx=+el.dataset.raP;
   renderStudio();
  });
  root.querySelectorAll('[data-rtab]').forEach(b=>b.onclick=()=>{
   raSt.activeTab=b.dataset.rtab;
   renderStudio();
  });
  root.querySelectorAll('[data-rid]').forEach(d=>d.onclick=()=>{
   raSt.selId=d.dataset.rid;
   const f=raSt.issues.find(x=>x.id===raSt.selId);
   if(f)raSt.focusParaIdx=f.paraIdx;
   renderStudio();
  });

  q('#ra-man-edit')?.addEventListener('click',()=>{raSt.editOpen=!raSt.editOpen;renderStudio()});
  q('#ra-edit-cancel')?.addEventListener('click',()=>{raSt.editOpen=false;renderStudio()});
  q('#ra-edit-save')?.addEventListener('click',()=>{
   const v=q('#ra-edit-ta')?.value||'';
   if(rsEl)rsEl.value=v;
   if(raSt.sourceKind==='draft'){const ccPref=S.cc?(S.cc+'\n'):'';S.nd=(ccPref&&v.startsWith(ccPref))?v.slice(ccPref.length):v;sync();render()}
   else if(raSt.docData){
    const updated=syncEditedTextToDocData(v,JSON.parse(JSON.stringify(raSt.docData)));
    raSt.docData=updated;
   }
   raSt.editOpen=false;
   runCheck(v);
   msg('Đã cập nhật nội dung và rà soát lại.');
  });

  q('#ra-mark-ok')?.addEventListener('click',()=>{
   if(!sel)return;
   sel.state=(sel.state==='resolved')?'open':'resolved';
   const openEr=raSt.issues.filter(x=>x.sev==='er'&&x.state==='open').length;
   const openWa=raSt.issues.filter(x=>x.sev==='wa'&&x.state==='open').length;
   raSt.score=Math.max(40,Math.min(100,100-openEr*12-openWa*3));
   renderStudio();
   msg(sel.state==='resolved'?'Đã đánh dấu mục này là Đã kiểm tra.':'Đã mở lại mục cần kiểm tra.');
  });
  q('#ra-mark-ign')?.addEventListener('click',()=>{
   if(!sel)return;
   sel.state=(sel.state==='ignored')?'open':'ignored';
   const openEr=raSt.issues.filter(x=>x.sev==='er'&&x.state==='open').length;
   const openWa=raSt.issues.filter(x=>x.sev==='wa'&&x.state==='open').length;
   raSt.score=Math.max(40,Math.min(100,100-openEr*12-openWa*3));
   renderStudio();
   msg(sel.state==='ignored'?'Đã chuyển mục này sang nhóm Bỏ qua.':'Đã khôi phục mục về danh sách mở.');
  });

  const exportRaWord=async(fmt)=>{
   fmt=fmt==='doc'?'doc':'docx';
   if(raSt.sourceKind==='draft'){
    if(typeof window._vtsExportDraftWord==='function')await window._vtsExportDraftWord(fmt);
    else $('#word')?.click();
    return;
   }
   const rawStem=(raSt.docTitle||'van-ban').replace(/\.[^.]+$/,'');
   const cleanStem=rawStem.replace(/^\d{4}[.\-_]\d{2}[.\-_]\d{2}[.\s_\-]*/,'').trim()||'van-ban';
   const stem=`${iso().replace(/-/g,'.')}. ${cleanStem}-da-ra-soat.${fmt}`;
   const dlBlob=(blob)=>{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=stem;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),10000);msg(`Đã xuất tệp Word (.${fmt}): ${stem}`)};
   try{
    if(fmt==='doc'){
     const pgMar=(raSt.docData&&raSt.docData.pgMar)||null;
     const mgTop=pgMar?pgMar.top:20,mgRight=pgMar?pgMar.right:20,mgBot=pgMar?pgMar.bottom:20,mgLeft=pgMar?pgMar.left:30;
     const mm2tw=mm=>Math.round(Number(mm||20)*56.7);
     const pgW=pgMar?Math.max(4000,11906-Math.round((mgLeft+mgRight)*56.7)):9071;
     const rtfEsc=s=>{let out='';const str=String(s??'').replace(/\r/g,'');for(let i=0;i<str.length;i++){const c=str.charCodeAt(i);if(c===92)out+='\\\\';else if(c===123)out+='\\{';else if(c===125)out+='\\}';else if(c===10)out+='\\line ';else if(c===160)out+='\\~';else if(c===9)out+='\\tab ';else if(c<32)continue;else if(c<128)out+=str[i];else{const signed=c>32767?c-65536:c;out+=`\\u${signed}?`}}return out};
     const trimDocRuns=(runs)=>{
      if(!Array.isArray(runs)||!runs.length)return runs;
      const out=runs.map(r=>({...r}));
      while(out.length&&!String(out[0].text||'').replace(/^[\s\u00a0]+/,''))out.shift();
      if(out.length)out[0].text=String(out[0].text||'').replace(/^[\s\u00a0]+/,'');
      while(out.length&&!String(out[out.length-1].text||'').replace(/[\s\u00a0]+$/,''))out.pop();
      if(out.length)out[out.length-1].text=String(out[out.length-1].text||'').replace(/[\s\u00a0]+$/,'');
      return out;
     };
     const _isFooterTbl=blk=>Boolean(blk&&blk.borderless&&/(Nơi nhận|T\/M\b|K\/T\b|TM\.|KT\.|TL\.|TUQ\.|CHỦ NHIỆM|GIÁM ĐỐC|CHỦ TỊCH|BÍ THƯ|TRƯỞNG PHÒNG)/i.test((blk.rows||[]).flat().join('\n'))&&!/(CỘNG HÒA XÃ HỘI|ĐẢNG CỘNG SẢN|ĐỘC LẬP)/i.test((blk.rows||[]).flat().join('\n')));
     const _normDocFtr=paras=>{
      if(!Array.isArray(paras)||!paras.length)return [];
      const out=[];let i=0;
      while(i<paras.length&&!paras[i].text&&paras[i].type!=='rule')i++;
      while(i<paras.length){
       const cp=paras[i];
       if(!cp.text&&cp.type!=='rule'){
        let j=i+1;while(j<paras.length&&!paras[j].text&&paras[j].type!=='rule')j++;
        if(j<paras.length)out.push({type:'sigGap',heightPt:38});
        i=j;continue;
       }
       out.push(cp);i++;
      }
      return out;
     };
     const rtfRule=(rwTw,totW,bf,af,inTbl,al)=>{
      const cl=Math.max(400,Math.min(totW-40,rwTw));
      let li=0,ri=0;
      if(al==='r'){li=Math.max(0,totW-cl)}
      else if(al==='l'){ri=Math.max(0,totW-cl)}
      else{li=Math.max(0,Math.round((totW-cl)/2));ri=li}
      return `\\pard\\plain${inTbl?'\\intbl':''}\\ql\\sb${bf||0}\\sa${af||0}\\sl-40\\slmult0\\li${li}\\ri${ri}\\brdrb\\brdrs\\brdrw15\\brdrcf1{\\f0\\fs2 }`;
     };
     const rtfRuns=(runs,fb,defSz,noU)=>{
      const arr=(Array.isArray(runs)&&runs.length)?runs:[{text:fb||'',b:false,i:false,u:false,sz:defSz}];
      return arr.map(r=>{
       const txt=String(r.text||'');if(!txt)return '';
       const szH=Math.round((r.sz||defSz)*2);
       const sc=(r.scaleX&&r.scaleX<100&&r.scaleX>=50)?`\\charscalex${Math.round(r.scaleX)}`:'';
       return `{${r.b?'\\b ':''}${r.i?'\\i ':''}${(r.u&&!noU)?'\\ul ':''}\\f0\\fs${szH}${sc} ${rtfEsc(txt)}}`;
      }).join('')||`{\\f0\\fs${Math.round(defSz*2)} }`;
     };
     const rtfPara=(p,inCell,isFtr,cellW)=>{
      const inTbl=inCell?'\\intbl':'';
      const wAvail=cellW||pgW;
      if(!p)return `\\pard\\plain${inTbl}\\ql\\f0\\fs${inCell?26:28} {\\f0\\fs${inCell?26:28} }`;
      if(p.type==='sigGap')return `\\pard\\plain${inTbl}\\ql\\sl${Math.round((p.heightPt||38)*20)}\\slmult1\\f0\\fs20 {\\f0\\fs20 }`;
      if(p.type==='rule'){
       const rw=p.ruleWidthPt>0?Math.round(p.ruleWidthPt*20):Math.round(wAvail*0.48);
       return rtfRule(rw,wAvail,20,40,inCell,p.al||'c');
      }
      const pTxtTrim=String(p.text||'').trim();
      const isMottoLine=/^(?:ĐẢNG\s+CỘNG\s+SẢN\s+VIỆT\s+NAM|CỘNG\s+HÒA\s+XÃ\s+HỘI\s+CHỦ\s+NGHĨA\s+VIỆT\s+NAM|ĐỘC\s+LẬP\s*[-–—]\s*TỰ\s+DO\s*[-–—]\s*HẠNH\s+PHÚC)(?=\s|$)/i.test(pTxtTrim);
      const forceCenterMotto=Boolean(inCell&&isMottoLine&&p.al!=='r');
      const jc=forceCenterMotto?'\\qc':({c:'\\qc',r:'\\qr',j:'\\qj',l:'\\ql'}[p.al]||(inCell?'\\ql':'\\qj'));
      const sz=p.sz||(inCell?13:14),szH=Math.round(sz*2);
      let bf=Math.max(0,Math.round((Number(p.bf)||0)*20)),af=Math.max(0,Math.round((p.af!==undefined?Number(p.af):(inCell?2:3))*20));
      let ln=inCell?260:280;
      if(isFtr){if(bf>800)bf=760;if(af>800)af=760;else af=Math.max(50,af);ln=290}
      const li=forceCenterMotto?0:(p.leftCm>0?Math.round(p.leftCm*567):0);
      const fi=forceCenterMotto?0:(p.indCm>0?Math.round(p.indCm*567):(p.hangCm>0?-Math.round(p.hangCm*567):0));
      const ind=(li?`\\li${li}`:'')+(fi?`\\fi${fi}`:'');
      const hasInlineRule=Boolean((p.inlineRule||(p.bdrBot&&(p.al==='c'||isMottoLine)))&&inCell);
      const useRuns=(forceCenterMotto||hasInlineRule)?trimDocRuns(p.runs):p.runs;
      const body=rtfRuns(useRuns,p.text,sz,Boolean(hasInlineRule&&isMottoLine));
      const bdr=(p.bdrBot&&!hasInlineRule)?'\\brdrb\\brdrs\\brdrw10\\brdrcf1':'';
      let line=`\\pard\\plain${inTbl}${jc}\\sb${bf}\\sa${af}\\sl${ln}\\slmult1${ind}${bdr}\\f0\\fs${szH} ${body}`;
      if(hasInlineRule){
       const tw=typeof mw==='function'?Math.min(wAvail-40,mw(pTxtTrim,sz,true)):Math.round(wAvail*0.7);
       line+=`${inCell?'\\par\n':'\\par\n'}${rtfRule(tw,wAvail,0,20,inCell,forceCenterMotto?'c':(p.al||'c'))}`;
      }
      return line;
     };
     const rtfRichTbl=(blk,totW)=>{
      const cols=Math.max(1,...(blk.cells||blk.rows||[[]]).map(r=>r.length));
      const wRaw=Array.isArray(blk.colWidths)?blk.colWidths:[];
      const wSum=wRaw.slice(0,cols).reduce((a,b)=>a+(b||0),0);
      const ws=(wRaw.length>=cols&&wSum>0)?Array.from({length:cols},(_,i)=>i===cols-1?totW-wRaw.slice(0,cols-1).reduce((s,v)=>s+Math.round(totW*v/wSum),0):Math.round(totW*wRaw[i]/wSum)):(()=>{const cw=Math.floor(totW/cols);return Array.from({length:cols},(_,i)=>i===cols-1?totW-cw*(cols-1):cw)})();
      const isFtr=_isFooterTbl(blk);
      const rowsSrc=(Array.isArray(blk.cells)&&blk.cells.length)?blk.cells:(blk.rows||[]).map(r=>r.map(c=>({span:1,paras:[{type:'p',text:c,runs:[{text:c,b:false,i:false,u:false,sz:13}],al:'l',indCm:0,hangCm:0,leftCm:0,bf:0,af:2,sz:13}]})));
      const bdr=blk.borderless?'':['t','l','b','r'].map(s=>`\\clbrdr${s}\\brdrs\\brdrw8\\brdrcf1`).join('');
      const pad=blk.borderless?`\\trgaph0\\trpaddl40\\trpaddr40\\trpaddt${isFtr?120:20}\\trpaddb20\\trpaddfl3\\trpaddfr3\\trpaddft3\\trpaddfb3`:'\\trgaph0\\trpaddl100\\trpaddr100\\trpaddt60\\trpaddb60\\trpaddfl3\\trpaddfr3\\trpaddft3\\trpaddfb3';
      return rowsSrc.map(row=>{
       let acc=0,ci=0;
       const cellDefs=[],cellBodies=[];
       row.forEach(c=>{
        const span=Math.max(1,c.span||1);
        let cw=0;for(let k=0;k<span;k++)cw+=(ws[ci+k]||Math.floor(totW/cols));
        ci+=span;acc+=cw;
        cellDefs.push(`${bdr}\\cellx${acc}`);
        const pList=isFtr?_normDocFtr(c.paras):c.paras;
        const inner=(pList&&pList.length)?pList.map(cp=>rtfPara(cp,true,isFtr,cw)).join('\\par\n'):rtfPara(null,true,isFtr,cw);
        cellBodies.push(inner+'\\cell');
       });
       return `\\trowd${pad}${cellDefs.join('')}\n${cellBodies.join('\n')}\n\\row\n`;
      }).join('');
     };
     const sectRtf=land=>land
      ?'\\lndscpsxn\\paperw16838\\paperh11906\\margt1134\\margr1134\\margb1134\\margl1417\\headery567\\footery567\\titlepg{\\header\\pard\\plain\\qc\\f0\\fs26{\\field{\\*\\fldinst{PAGE}}{\\fldrslt 2}}\\par}'
      :`\\paperw11906\\paperh16838\\margt${mm2tw(mgTop)}\\margr${mm2tw(mgRight)}\\margb${mm2tw(mgBot)}\\margl${mm2tw(mgLeft)}\\headery567\\footery567\\titlepg{\\header\\pard\\plain\\qc\\f0\\fs26{\\field{\\*\\fldinst{PAGE}}{\\fldrslt 2}}\\par}`;
     let curLand=!!(raSt.docData&&raSt.docData.initLand);
     let rtfBody=`{\\rtf1\\ansi\\ansicpg65001\\deff0\\nouicompat\n{\\fonttbl{\\f0\\froman\\fcharset0 Times New Roman;}}\n{\\colortbl;\\red0\\green0\\blue0;}\n\\viewkind1\\viewscale100\\uc1\n${sectRtf(curLand)}\n`;
     const emitTxtRtf=ln=>{
      const t=String(ln||'').trim();
      if(!t){rtfBody+='\\pard\\plain\\ql\\f0\\fs28 {\\f0\\fs28 }\\par\n';return}
      const isCtr=/^(?:CỘNG HÒA|ĐỘC LẬP|PHỤ LỤC|CHƯƠNG\s|QUYẾT ĐỊNH|THÔNG BÁO|KẾ HOẠCH|BÁO CÁO|TỜ TRÌNH|Kính gửi:)/i.test(t);
      rtfBody+=`\\pard\\plain${isCtr?'\\qc':'\\qj\\fi720'}\\sb40\\sa60\\sl280\\slmult1\\f0\\fs28 {${isCtr?'\\b ':''}\\f0\\fs28 ${rtfEsc(t)}}\\par\n`;
     };
     if(raSt.tplLock){
      const d=raSt.tplDraft||{};
      if(d.so||d.ngay){
       rtfBody+=`\\trowd\\trgaph0\\trpaddl40\\trpaddr40\\trpaddt20\\trpaddb20\\trpaddfl3\\trpaddfr3\\trpaddft3\\trpaddfb3\\cellx4121\\cellx9071\n\\pard\\plain\\intbl\\qc\\f0\\fs26 {\\b\\f0\\fs26 ${rtfEsc(d.so||'')}}\\cell\n\\pard\\plain\\intbl\\qc\\f0\\fs26 {\\i\\f0\\fs26 ${rtfEsc(d.ngay||'')}}\\cell\n\\row\n`;
      }
      if(d.ty)rtfBody+=`\\pard\\plain\\qc\\sb80\\sa120\\f0\\fs28 {\\b\\f0\\fs28 ${rtfEsc(d.ty)}}\\par\n`;
      const toks=(typeof _parseNdTokens==='function')?_parseNdTokens(d.nd||''):[{type:'p',text:d.nd||''}];
      toks.forEach(tk=>{
       if(tk.type==='tbl'){rtfBody+=rtfRichTbl({borderless:false,rows:tk.rows||[]},curLand?14000:pgW);return}
       if(tk.type==='brk'){const nl=tk.brk==='land'?true:tk.brk==='port'?false:curLand;if(nl!==curLand){curLand=nl;rtfBody+=`\\sect\\sectd\\pgnrestart${sectRtf(curLand)}\n`}else rtfBody+='\\pard\\plain\\page\\par\n';return}
       emitTxtRtf(tk.text);
      });
     }else if(raSt.docData&&Array.isArray(raSt.docData.blocks)&&raSt.docData.blocks.length){
      raSt.docData.blocks.forEach(blk=>{
       if(blk.type==='brk'){const nl=blk.brk==='land'?true:blk.brk==='port'?false:curLand;if(blk.brk==='land'||blk.brk==='port'){if(nl!==curLand){curLand=nl;rtfBody+=`\\sect\\sectd\\pgnrestart${sectRtf(curLand)}\n`}}else rtfBody+='\\pard\\plain\\page\\par\n';return}
       if(blk.type==='tbl')rtfBody+=rtfRichTbl(blk,curLand?14000:pgW);
       else rtfBody+=rtfPara(blk,false,false,curLand?14000:pgW)+'\\par\n';
      });
     }else{
      String(rsEl?.value||'').split('\n').forEach(emitTxtRtf);
     }
     rtfBody+='}';
     dlBlob(new Blob([rtfBody],{type:'application/msword'}));
     return;
    }
    if(typeof JSZip==='undefined'&&window._vtsLoadExt)await window._vtsLoadExt('JSZip','https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js');
    if(typeof JSZip==='undefined'){msg('Chưa tải được thư viện tạo .docx – kiểm tra kết nối mạng.');return}
    const Xw=s=>String(s??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const docPgMar=(raSt.docData&&raSt.docData.pgMar)||null;
    const raSectXml=land=>{
     if(land||!docPgMar)return _sectPrXml(land);
     const dxa=mm=>Math.max(284,Math.round(Number(mm||20)*56.7));
     return `<w:sectPr><w:headerReference w:type="default" r:id="rId2"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="${dxa(docPgMar.top)}" w:right="${dxa(docPgMar.right)}" w:bottom="${dxa(docPgMar.bottom)}" w:left="${dxa(docPgMar.left)}" w:header="567" w:footer="567" w:gutter="0"/><w:pgNumType w:start="1"/><w:titlePg/></w:sectPr>`;
    };
    const portContentDxa=docPgMar?Math.max(4000,11906-Math.round((docPgMar.left+docPgMar.right)*56.7)):9071;
    const _isDocxFooterTbl=blk=>Boolean(blk&&blk.borderless&&/(Nơi nhận|T\/M\b|K\/T\b|TM\.|KT\.|TL\.|TUQ\.|CHỦ NHIỆM|GIÁM ĐỐC|CHỦ TỊCH|BÍ THƯ|TRƯỞNG PHÒNG)/i.test((blk.rows||[]).flat().join('\n'))&&!/(CỘNG HÒA XÃ HỘI|ĐẢNG CỘNG SẢN|ĐỘC LẬP)/i.test((blk.rows||[]).flat().join('\n')));
    const _normDocxFtr=paras=>{
     if(!Array.isArray(paras)||!paras.length)return [];
     const out=[];let i=0;
     while(i<paras.length&&!paras[i].text&&paras[i].type!=='rule')i++;
     while(i<paras.length){
      const cp=paras[i];
      if(!cp.text&&cp.type!=='rule'){
       let j=i+1;while(j<paras.length&&!paras[j].text&&paras[j].type!=='rule')j++;
       if(j<paras.length)out.push({type:'sigGap',heightPt:38});
       i=j;continue;
      }
      out.push(cp);i++;
     }
     return out;
    };
    const emitRichPara=(p,inCell,isFtr)=>{
     if(!p)return dp([],{bf:0,af:0,ln:240,sz:28});
     if(p.type==='sigGap')return `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="${Math.round((p.heightPt||38)*20)}" w:lineRule="exact"/></w:pPr></w:p>`;
     if(p.type==='rule'){
      return '<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="000000"/></w:pBdr><w:spacing w:before="20" w:after="40" w:line="40" w:lineRule="exact"/><w:jc w:val="center"/><w:rPr><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr></w:pPr></w:p>';
     }
     const jc={c:'center',r:'right',j:'both',l:'left'}[p.al]||(inCell?'left':'both');
     const szHalf=Math.round((p.sz||(inCell?13:14))*2);
     let bf=Math.max(0,Math.round((Number(p.bf)||0)*20));
     let af=Math.max(0,Math.round((p.af!==undefined?Number(p.af):(inCell?2:3))*20));
     let ln=240;
     if(isFtr){
      if(bf>800)bf=760;
      if(af>800)af=760;else af=Math.max(50,af);
      ln=290;
     }
     const lDxa=p.leftCm>0?Math.round(p.leftCm*567):0;
     const flDxa=p.indCm>0?Math.round(p.indCm*567):0;
     const hgDxa=p.hangCm>0?Math.round(p.hangCm*567):0;
     const indXml=`<w:ind w:left="${lDxa}" w:right="0"${hgDxa?` w:hanging="${hgDxa}"`:''}${flDxa?` w:firstLine="${flDxa}"`:''}/>`;
     const bdrXml=(p.bdrBot||p.inlineRule)?'<w:pBdr><w:bottom w:val="single" w:sz="4" w:space="1" w:color="000000"/></w:pBdr>':'';
     const runsArr=Array.isArray(p.runs)&&p.runs.length?p.runs:[{text:p.text||'',b:false,i:false,u:false,sz:p.sz||(inCell?13:14)}];
     const runsXml=runsArr.map(r=>{
      const rSz=Math.round((r.sz||p.sz||(inCell?13:14))*2);
      const scXml=(r.scaleX&&r.scaleX<100&&r.scaleX>=50)?`<w:w w:val="${Math.round(r.scaleX)}"/>`:'';
      const parts=String(r.text||'').split('\n');
      const inner=parts.map((pt,pi)=>(pi>0?'<w:br/>':'')+`<w:t xml:space="preserve">${Xw(pt)}</w:t>`).join('');
      return `<w:r><w:rPr>${r.b?'<w:b/>':''}${r.i?'<w:i/>':''}${scXml}<w:sz w:val="${rSz}"/><w:szCs w:val="${rSz}"/>${r.u?'<w:u w:val="single"/>':''}</w:rPr>${inner}</w:r>`;
     }).join('');
     return `<w:p><w:pPr>${bdrXml}<w:spacing w:before="${bf}" w:after="${af}" w:line="${ln}" w:lineRule="auto"/>${indXml}<w:jc w:val="${jc}"/><w:rPr><w:sz w:val="${szHalf}"/><w:szCs w:val="${szHalf}"/></w:rPr></w:pPr>${runsXml}</w:p>`;
    };
    const emitRichTbl=(blk,totW)=>{
     const cols=Math.max(1,...(blk.cells||blk.rows||[[]]).map(r=>r.length));
     const wRaw=Array.isArray(blk.colWidths)?blk.colWidths:[];
     const wSum=wRaw.slice(0,cols).reduce((a,b)=>a+(b||0),0);
     const ws=(wRaw.length>=cols&&wSum>0)?Array.from({length:cols},(_,i)=>i===cols-1?totW-wRaw.slice(0,cols-1).reduce((s,v)=>s+Math.round(totW*v/wSum),0):Math.round(totW*wRaw[i]/wSum)):(()=>{const cw=Math.floor(totW/cols);return Array.from({length:cols},(_,i)=>i===cols-1?totW-cw*(cols-1):cw)})();
     const bdVal=blk.borderless?'nil':'single';
     const bdSz=blk.borderless?'0':'4';
     const bdXml=['top','left','bottom','right','insideH','insideV'].map(s=>`<w:${s} w:val="${bdVal}" w:sz="${bdSz}" w:space="0" w:color="000000"/>`).join('');
     const isFtr=_isDocxFooterTbl(blk);
     const marXml=blk.borderless?`<w:tblCellMar><w:top w:w="${isFtr?120:20}" w:type="dxa"/><w:left w:w="40" w:type="dxa"/><w:bottom w:w="20" w:type="dxa"/><w:right w:w="40" w:type="dxa"/></w:tblCellMar>`:'<w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar>';
     const rowsSrc=(Array.isArray(blk.cells)&&blk.cells.length)?blk.cells:(blk.rows||[]).map(r=>r.map(c=>({span:1,paras:[{type:'p',text:c,runs:[{text:c,b:false,i:false,u:false,sz:13}],al:'l',indCm:0,hangCm:0,leftCm:0,bf:0,af:2,sz:13}]})));
     const trsXml=rowsSrc.map(row=>{
      let ci=0;
      const tds=row.map(c=>{
       const span=Math.max(1,c.span||1);
       let cw=0;for(let k=0;k<span;k++)cw+=(ws[ci+k]||Math.floor(totW/cols));
       ci+=span;
       const pList=isFtr?_normDocxFtr(c.paras):c.paras;
       const pXml=(pList&&pList.length)?pList.map(cp=>emitRichPara(cp,true,isFtr)).join(''):dp([],{bf:0,af:0,ln:240,sz:26});
       return cell(cw,pXml,span>1?span:0);
      }).join('');
      return `<w:tr>${tds}</w:tr>`;
     }).join('');
     return `<w:tbl><w:tblPr><w:tblW w:w="${totW}" w:type="dxa"/><w:tblBorders>${bdXml}</w:tblBorders><w:tblLayout w:type="fixed"/>${marXml}</w:tblPr><w:tblGrid>${ws.map(w=>`<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${trsXml}</w:tbl>`;
    };

    let bodyXml='',curLand=false;
    const emitLine=ln=>{
     const t=String(ln||'').trim();
     if(!t){bodyXml+=dp([],{bf:0,af:0,ln:240,sz:28});return}
     const isCtr=/^(?:CỘNG HÒA|ĐỘC LẬP|PHỤ LỤC|CHƯƠNG\s|QUYẾT ĐỊNH|THÔNG BÁO|KẾ HOẠCH|BÁO CÁO|TỜ TRÌNH|Kính gửi:)/i.test(t);
     bodyXml+=dp([{x:t,b:isCtr}],{al:isCtr?'c':'j',ind:!isCtr,sz:28,bf:40,af:60,ln:240});
    };
    if(raSt.tplLock){
     const d=raSt.tplDraft||{};
     if(d.so||d.ngay)bodyXml+=tbl([4121,4950],[cell(4121,dp([{x:d.so||'',b:1}],{al:'c',sz:26,bf:0,af:0}))+cell(4950,dp([{x:d.ngay||'',i:1}],{al:'c',sz:26,bf:0,af:0}))],true)+dp([],{bf:0,af:0,ln:240});
     if(d.ty)bodyXml+=dp([{x:d.ty,b:1}],{al:'c',sz:28,bf:80,af:120});
     const toks=(typeof _parseNdTokens==='function')?_parseNdTokens(d.nd||''):[{type:'p',text:d.nd||''}];
     toks.forEach(tk=>{
      if(tk.type==='tbl'){bodyXml+=_docBorderTbl(tk,curLand?14000:portContentDxa);return}
      if(tk.type==='brk'){const nl=tk.brk==='land'?true:tk.brk==='port'?false:curLand;if(nl!==curLand){bodyXml+=`<w:p><w:pPr>${raSectXml(curLand)}</w:pPr></w:p>`;curLand=nl}else bodyXml+='<w:p><w:r><w:br w:type="page"/></w:r></w:p>';return}
      emitLine(tk.text);
     });
    }else if(raSt.docData&&Array.isArray(raSt.docData.blocks)&&raSt.docData.blocks.length){
     curLand=!!raSt.docData.initLand;
     raSt.docData.blocks.forEach(blk=>{
      if(blk.type==='brk'){
       const nl=blk.brk==='land'?true:blk.brk==='port'?false:curLand;
       if(blk.brk==='land'||blk.brk==='port'){
        if(nl!==curLand){bodyXml+=`<w:p><w:pPr>${raSectXml(curLand)}</w:pPr></w:p>`;curLand=nl}
       }else{
        bodyXml+='<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
       }
       return;
      }
      if(blk.type==='tbl')bodyXml+=emitRichTbl(blk,curLand?14000:portContentDxa);
      else bodyXml+=emitRichPara(blk,false);
     });
    }else{
     String(rsEl?.value||'').split('\n').forEach(emitLine);
    }
    const z=new JSZip(),W='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
    z.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/></Types>');
    z.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    z.file('word/_rels/document.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/></Relationships>');
    z.file('word/header1.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr ${W}><w:p><w:pPr><w:jc w:val="center"/><w:rPr><w:sz w:val="26"/><w:szCs w:val="26"/></w:rPr></w:pPr><w:r><w:rPr><w:sz w:val="26"/><w:szCs w:val="26"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:rPr><w:sz w:val="26"/><w:szCs w:val="26"/></w:rPr><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:rPr><w:sz w:val="26"/><w:szCs w:val="26"/></w:rPr><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:rPr><w:sz w:val="26"/><w:szCs w:val="26"/></w:rPr><w:t>2</w:t></w:r><w:r><w:rPr><w:sz w:val="26"/><w:szCs w:val="26"/></w:rPr><w:fldChar w:fldCharType="end"/></w:r></w:p></w:hdr>`);
    z.file('word/styles.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman"/><w:sz w:val="28"/><w:szCs w:val="28"/><w:lang w:val="vi-VN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults></w:styles>`);
    z.file('word/document.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${W} xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office"><w:body>${bodyXml}${raSectXml(curLand)}</w:body></w:document>`);
    dlBlob(await z.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',compression:'DEFLATE'}));
   }catch(e){msg('Không xuất được tệp Word: '+(e&&e.message?e.message:e))}
  };
  const raExpBtn=q('#ra-exp-docx'),raExpPop=q('#ra-exp-pop');
  raExpBtn?.addEventListener('click',e=>{
   e.stopPropagation();
   if(!raExpPop){exportRaWord('docx');return}
   const open=!raExpPop.classList.contains('on');
   raExpPop.classList.toggle('on',open);
   raExpBtn.setAttribute('aria-expanded',open?'true':'false');
  });
  raExpPop?.addEventListener('click',e=>{
   const it=e.target.closest('[data-ra-word-fmt]');
   if(!it)return;
   e.stopPropagation();
   raExpPop.classList.remove('on');
   raExpBtn?.setAttribute('aria-expanded','false');
   exportRaWord(it.dataset.raWordFmt||'docx');
  });
 }
 if(!window._vtsRaExpPopBound){
  window._vtsRaExpPopBound=true;
  const closeRaPop=()=>{const p=q('#ra-exp-pop'),b=q('#ra-exp-docx');if(p&&p.classList.contains('on')){p.classList.remove('on');b?.setAttribute('aria-expanded','false')}};
  document.addEventListener('click',e=>{if(!e.target.closest('#ra-exp-wrap'))closeRaPop()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeRaPop()});
 }

 window._vtsResetReview=function(){
  raSt.hasAnalyzed=false;
  raSt.sourceKind='none';
  raSt.docTitle='';
  raSt.docData=null;
  raSt.tplLock=false;
  raSt.issues=[];
  raSt.score=null;
  raSt.selId=null;
  raSt.editOpen=false;
  raSt.focusParaIdx=-1;
  if(rsEl)rsEl.value='';
  if(resEl)resEl.innerHTML='';
  renderStudio();
 };
 window._vtsSetExternalReview=function(txt,title){
  raSt.hasAnalyzed=true;
  raSt.sourceKind='docx';
  raSt.docData=null;
  raSt.tplLock=false;
  raSt.tplDraft=_extractTplParts(txt||'');
  raSt.docTitle=title||'Văn bản tải lên / OCR';
  if(rsEl)rsEl.value=txt||'';
  openScanAnimationModal(txt||'',raSt.docTitle);
 };

 const _rcOrig=runCheck;
 runCheck=function(txt){
  const str=String(txt||'');
  if(!str.trim()&&raSt.sourceKind!=='draft'){
   if(resEl)resEl.innerHTML='';
   return;
  }
  raSt.hasAnalyzed=true;
  if(raSt.sourceKind==='none'){
   raSt.sourceKind='docx';
   raSt.docTitle=raSt.docTitle||'Văn bản nhập / dán trực tiếp';
  }
  _rcOrig(str);
  if(raSt.sourceKind==='draft'&&S._docStatus!=='exported'){S._docStatus='reviewed';if(typeof saveDrafts==='function')saveDrafts()}
  computeIssues(str);
  renderStudio();
 };
 if(q('#pull'))q('#pull').onclick=()=>{
  const noCc=['CV','TB','BC','TTr','ĐA','QC','QyĐ'].includes(S.type)||kind()==='pt';
  const draftTxt=(!noCc&&S.cc?S.cc+'\n':'')+S.nd;
  if(rsEl)rsEl.value=draftTxt;
  raSt.hasAnalyzed=true;
  raSt.sourceKind='draft';
  raSt.docTitle=(S.ty?S.ty:'Dự thảo '+name(S.type));
  computeIssues(draftTxt);
  renderStudio();
  msg('Đã lấy nội dung từ bản soạn và rà soát.');
 };
 if(q('#torv'))q('#torv').onclick=()=>{
  const noCc=['CV','TB','BC','TTr','ĐA','QC','QyĐ'].includes(S.type)||kind()==='pt';
  const draftTxt=(!noCc&&S.cc?S.cc+'\n':'')+S.nd;
  if(rsEl)rsEl.value=draftTxt;
  raSt.hasAnalyzed=true;
  raSt.sourceKind='draft';
  raSt.docTitle=(S.ty?S.ty:'Dự thảo '+name(S.type));
  nav('ra');
  openScanAnimationModal(draftTxt,raSt.docTitle);
 };
 if(q('#run'))q('#run').onclick=()=>{
  const val=rsEl?rsEl.value:'';
  if(!val.trim()&&raSt.sourceKind!=='draft'){
   msg('Chưa có văn bản để rà soát. Hãy chọn tệp (.docx/.pdf/.txt), dán nội dung hoặc bấm "Lấy từ bản soạn".');
   return;
  }
  if(raSt.sourceKind==='none'){
   raSt.sourceKind='docx';
   raSt.docTitle='Văn bản nhập / dán trực tiếp';
  }
  raSt.hasAnalyzed=true;
  openScanAnimationModal(val,raSt.docTitle);
 };

 document.querySelectorAll('#nav button').forEach(b=>{
  if(b.dataset.t==='ra')b.addEventListener('click',()=>{
   renderStudio();
  });
 });

 const _schedRaFit=()=>requestAnimationFrame(()=>applyA4Scale(true));
 window.addEventListener('resize',_schedRaFit);
 window.addEventListener('orientationchange',()=>setTimeout(_schedRaFit,120));
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(_schedRaFit).observe(root);

 if(rsEl)rsEl.value='';
 if(resEl)resEl.innerHTML='';
 renderStudio();
})();

/* ---------- Làm mới ---------- */
if(drafts&&drafts.nn&&drafts.nn.type==='PT'){
 drafts.nn.nt='';drafts.nn.ntInfo='';drafts.nn.ntRole='';drafts.nn._ntNoDept=false;drafts.nn.dvn='';drafts.nn.ldp='';drafts.nn.ldpRole='';
 if(drafts.nn.nd){
  drafts.nn.nd=drafts.nn.nd.replace(/^[ \t]*Người trình:.*$/m,'Người trình: …').replace(/^Vậy phòng\s+.*?\s+kính trình/m,'Vậy phòng … kính trình');
 }
 if(mode==='nn'&&S===drafts.nn){
  S.nt='';S.ntInfo='';S.ntRole='';S._ntNoDept=false;S.dvn='';S.ldp='';S.ldpRole='';
  S.nd=drafts.nn.nd;
 }
 if(typeof saveDrafts==='function')saveDrafts();
}
if(mode==='nn'&&S&&S.cv)S.cv=normSignRole(S.cv);
_healNonBbSigner();
fillLead();setMode(mode);syncModeFilters(mode);
})();
