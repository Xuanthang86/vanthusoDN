/* ============================================================================
 * features.js – Phân hệ Hồ sơ cá nhân, Tối ưu hóa .docx, Trợ lý AI & Đánh giá
 * Thứ tự nạp: index.html -> patch.js -> features.js -> tools.js
 * Các phần chính:
 *  1. Hồ sơ cá nhân hóa thể thức (vts-profiles-v1) & tích hợp xuất/xem trước
 *  2. Tối ưu hóa tệp .docx tải lên (kiểm tra & sửa thể thức hàng loạt)
 *  3. Trợ lý AI soạn thảo & tổng hợp bám sát nguồn tài liệu (bảo mật định danh)
 *  4. Đánh giá trải nghiệm người dùng (/api/reviews)
 * ============================================================================ */
(function () {
  const q = s => document.querySelector(s);
  const qa = s => [...document.querySelectorAll(s)];
  const at = s => esc(s).replace(/"/g, '&quot;');

  /* ---------- CSS bổ sung ---------- */
  const css = document.createElement('style');
  css.textContent = `
  .opt-grid{display:grid;grid-template-columns:minmax(320px,520px) minmax(0,1fr);gap:16px}.opt-grid>*{min-width:0;max-width:100%}
  .dg-grid{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(320px,540px);gap:16px}.dg-grid>*{min-width:0;max-width:100%}
  @media(max-width:1020px){.opt-grid,.dg-grid{grid-template-columns:minmax(0,1fr)}}
  .dg-grid .chips{gap:6px;margin:6px 0 8px}
  .dg-grid .chip{padding:5px 10px;font-size:12.5px}
  .dg-grid .kpi-row{grid-template-columns:repeat(3,minmax(0,1fr))}
  .dg-grid .kpi .mu{white-space:nowrap;font-size:12.5px}
  .mar-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
  @media(max-width:560px){.dg-grid .kpi-row{grid-template-columns:repeat(auto-fit,minmax(130px,1fr))}.dg-grid .kpi .mu{white-space:normal}.mar-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .mar-grid span{display:block;font-size:11px;color:var(--mu);margin-bottom:2px}
  .mar-grid input{padding:6px 7px;text-align:center}
  .ai-conn-bar{margin-top:8px;padding:8px 10px;border:1px solid var(--bd);border-radius:8px;background:var(--cd);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12.5px}
  .ai-conn-bar.need{border-color:var(--pr);background:rgba(30,58,138,.05)}
  .drop{border:2px dashed var(--bd);border-radius:12px;padding:22px 16px;text-align:center;background:var(--bg);cursor:pointer;transition:.15s border-color,.15s background}
  .drop.ov{border-color:var(--pr);background:rgba(30,58,138,.08)}
  .kpi-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:10px 0}
  .kpi{background:var(--bg);border:1px solid var(--bd);border-radius:10px;padding:10px 12px;min-width:0;word-break:break-word}
  .kpi b{font-size:16px;display:block}
  .tbl-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%;margin:10px 0}
  .tbl-cmp{width:100%;border-collapse:collapse;font-size:13px;margin:0}
  .tbl-cmp th,.tbl-cmp td{border:1px solid var(--bd);padding:7px 9px;text-align:left;vertical-align:top}
  .tbl-cmp th{background:var(--bg);color:var(--mu)}
  .stars{display:flex;gap:6px;align-items:center;margin:8px 0}
  .star-btn{background:none;border:0;font-size:32px;line-height:1;cursor:pointer;color:#cbd5e1;padding:2px 4px;transition:transform .1s,color .1s}
  .star-btn.on,.star-btn.hv{color:#f59e0b}
  .star-btn:hover{transform:scale(1.12)}
  .chips{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
  .chip{border:1px solid var(--bd);background:var(--bg);color:var(--tx);padding:7px 12px;border-radius:99px;cursor:pointer;font-size:13px;font-weight:500;transition:.15s}
  .chip.on{background:var(--pr);color:#fff;border-color:var(--pr)}
  .rbar{display:flex;align-items:center;gap:8px;font-size:13px;margin:4px 0}
  .rbar-track{flex:1;height:8px;background:var(--bg);border-radius:99px;overflow:hidden;border:1px solid var(--bd)}
  .rbar-fill{height:100%;background:#f59e0b}
  .prof-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 10px;background:var(--bg);border:1px solid var(--bd);border-radius:10px;margin:8px 0}
  .ai-box{border:1px solid var(--pr);background:var(--bg);border-radius:10px;padding:10px 12px;margin:10px 0}
  .ai-box summary{cursor:pointer;font-weight:700;color:var(--pr);display:flex;align-items:center;justify-content:space-between;list-style:none}
  .ai-box summary::-webkit-details-marker{display:none}
  .ai-out{background:var(--cd);border:1px solid var(--bd);border-radius:8px;padding:10px;margin-top:10px;font-size:13px}
  .ai-pre{white-space:pre-wrap;font:13px/1.45 "Times New Roman",Times,serif;max-height:220px;overflow-y:auto;background:var(--bg);border:1px solid var(--bd);border-radius:6px;padding:8px;margin:6px 0}
  .ai-err{border-left:4px solid var(--er);background:var(--cd);padding:8px 10px;border-radius:6px;margin-top:8px;font-size:13px;color:var(--er)}
  .ai-mode-seg{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:var(--cd);border:1px solid var(--bd);border-radius:9px;padding:3px;margin:8px 0}
  .ai-mode-seg button{border:0;background:transparent;color:var(--mu);padding:7px 8px;border-radius:7px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;transition:.15s}
  .ai-mode-seg button.on{background:var(--pr);color:#fff}
  .ai-src-box{border:1px dashed var(--bd);border-radius:9px;padding:9px 10px;background:var(--cd);margin:6px 0}
  .ai-src-list{display:flex;flex-direction:column;gap:5px;max-height:175px;overflow-y:auto;margin-top:6px}
  .ai-src-item{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 8px;border:1px solid var(--bd);border-radius:8px;background:var(--bg);font-size:12.5px}
  .ai-src-item label{margin:0;display:flex;align-items:center;gap:6px;cursor:pointer;color:var(--tx);font-weight:600;min-width:0;flex:1}
  .ai-src-item input[type=checkbox]{width:auto;margin:0;flex:none}
  .ai-src-title{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .ai-priv-note{padding:7px 9px;border:1px solid var(--bd);border-radius:8px;background:rgba(21,128,61,.07);font-size:12px;line-height:1.45;color:var(--tx);margin:6px 0}
  .ai-status-box{margin-top:8px;padding:7px 10px;border:1px solid var(--bd);border-left:4px solid var(--pr);border-radius:7px;background:var(--cd);font-size:12.5px;line-height:1.45;color:var(--tx)}
  .ai-status-box.ok{border-left-color:var(--ok)}
  .gy-wrap{max-width:980px;margin:0 auto}
  .gy-card{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(240px,300px);gap:22px;align-items:center}
  @media(max-width:820px){.gy-card{grid-template-columns:minmax(0,1fr)}}
  .gy-qr-box{background:var(--bg);border:1px solid var(--bd);border-radius:14px;padding:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px}
  .gy-qr-frame{width:200px;height:200px;background:#fff;border:1px solid var(--bd);border-radius:12px;display:flex;align-items:center;justify-content:center;padding:8px;overflow:hidden;color:#64748b}
  .gy-qr-frame img,.gy-qr-frame svg{width:100%;height:100%;object-fit:contain;display:block}
  .gy-url-pill{margin-top:10px;padding:7px 10px;border-radius:8px;background:var(--bg);border:1px dashed var(--bd);font-size:12px;color:var(--mu);word-break:break-all}
  .btn.disabled{opacity:.55;cursor:not-allowed;pointer-events:none}
  @media(max-width:560px){.ai-mode-seg{grid-template-columns:1fr}}
  `;
  document.head.appendChild(css);

  /* ========================================================================
   * PHẦN 1: HỒ SƠ CÁ NHÂN HÓA THỂ THỨC & TÍCH HỢP XUẤT/HIỂN THỊ
   * ======================================================================== */
  const PF_KEY = 'vts-profiles-v1';
  const defaultProfile = (id = 'default', name = 'Cá nhân mặc định') => ({
    id,
    name,
    authorName: '',
    deptAbbr: C.dv || 'TTTK',
    deptFull: C.dvn || '',
    defaultSignerRole: '',
    defaultSignerName: '',
    defaultSignerPower: '',
    fontSizePt: 14,
    lineHeight: 1.0,
    indentCm: 1.27,
    marginPreset: 'nd30',
    marginsMm: { top: 20, bottom: 20, left: 30, right: 20 },
    autoNormalizeText: true,
    perType: {},
    v: 3
  });

  function loadProfiles() {
    const raw = ls.g(PF_KEY, null);
    if (raw && Array.isArray(raw.items) && raw.items.length) {
      let dirty = false;
      raw.items.forEach(p => {
        if (!p.v || p.v < 2) {
          if (p.marginPreset === 'nd30' && p.marginsMm && p.marginsMm.right === 15) {
            p.marginsMm.right = 20;
          }
          if (p.lineHeight === 1.3) p.lineHeight = 1.0;
          p.v = 2;
          dirty = true;
        }
        if (p.v < 3) {
          if (p.indentCm === 1 || p.indentCm === undefined) p.indentCm = 1.27;
          p.v = 3;
          dirty = true;
        }
      });
      if (dirty) ls.s(PF_KEY, raw);
      return raw;
    }
    return { activeId: 'default', items: [defaultProfile()] };
  }
  let PF = loadProfiles();
  const saveProfiles = () => ls.s(PF_KEY, PF);
  const activeProfile = () => PF.items.find(x => x.id === PF.activeId) || PF.items[0];

  function effectiveFormat(docType) {
    const p = activeProfile();
    const ov = (p.perType && p.perType[docType]) || {};
    return {
      fontSizePt: Number(ov.fontSizePt || p.fontSizePt || 14),
      lineHeight: Number(ov.lineHeight || p.lineHeight || 1.0),
      indentCm: ov.indentCm !== undefined ? Number(ov.indentCm) : Number(p.indentCm ?? 1.27),
      marginsMm: { ...(p.marginsMm || { top: 20, bottom: 20, left: 30, right: 20 }), ...(ov.marginsMm || {}) },
      autoNormalizeText: p.autoNormalizeText !== false
    };
  }

  /* Thanh chọn hồ sơ cá nhân nhanh ngay trong tab Soạn thảo */
  (function mountEditorProfileBar() {
    const card = q('#soan .grid .card');
    if (!card) return;
    const bar = document.createElement('div');
    bar.className = 'prof-bar';
    bar.id = 'soan-prof-bar';
    bar.innerHTML = `<span class="mu" style="font-size:12px;font-weight:600">Hồ sơ cá nhân:</span>
      <select id="soan-prof-sel" style="width:auto;flex:1;min-width:120px;max-width:100%;padding:6px 8px"></select>
      <button type="button" class="btn" id="soan-prof-apply" style="padding:6px 10px;font-size:12px">Áp dụng định dạng</button>
      <button type="button" class="btn" id="soan-prof-go" style="padding:6px 10px;font-size:12px">Tối ưu file</button>`;
    const firstLabel = [...card.children].find(el => el.tagName === 'LABEL');
    if (firstLabel) card.insertBefore(bar, firstLabel);
    else card.appendChild(bar);
  })();

  function refreshEditorProfileSelect() {
    const sel = q('#soan-prof-sel');
    if (!sel) return;
    sel.innerHTML = PF.items.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('');
    sel.value = activeProfile().id;
  }

  function applyProfileDefaultsToDraft() {
    const p = activeProfile();
    if (mode === 'nn') {
      if (p.deptAbbr) S.dv = p.deptAbbr;
      if (p.deptFull) S.dvn = p.deptFull;
      if (S.dv && S.nn) {
        S.nn = S.nn.replace(/^(-\s*Lưu:\s*VT,)[^\n]*$/m, (_, b) => `${b} ${S.dv}.${C.drafter ? ' ' + C.drafter : ''}`);
      }
    }
    if (p.defaultSignerRole && !S.cv) S.cv = p.defaultSignerRole;
    if (p.defaultSignerName && !S.ten) S.ten = p.defaultSignerName;
    if (p.defaultSignerPower && !S.quyen) S.quyen = p.defaultSignerPower;
    sync();
    render();
  }

  /* Bọc render() & docXml() để áp dụng thể thức cá nhân hóa thật sự trên bản xem trước và file .docx */
  const _baseRender = render;
  render = function () {
    _baseRender();
    const fmt = effectiveFormat(S.type);
    const paper = q('#paper');
    if (!paper) return;
    paper.style.fontSize = fmt.fontSizePt + 'pt';
    paper.style.lineHeight = String(fmt.lineHeight);
    paper.style.padding = `${fmt.marginsMm.top}mm ${fmt.marginsMm.right}mm ${fmt.marginsMm.bottom}mm ${fmt.marginsMm.left}mm`;
    qa('#paper p').forEach(el => {
      if (el.style.textIndent) el.style.textIndent = fmt.indentCm + 'cm';
      if (el.style.lineHeight) el.style.lineHeight = String(fmt.lineHeight);
    });
    if (typeof scheduleFitPaper === 'function') scheduleFitPaper();
  };

  const _baseDocXml = docXml;
  docXml = function () {
    let xml = _baseDocXml();
    const fmt = effectiveFormat(S.type);
    const bodySz = Math.round(fmt.fontSizePt * 2);
    const lineVal = Math.round(fmt.lineHeight * 240);
    const indentTwips = Math.round(fmt.indentCm * 567);
    const mm2tw = mm => Math.round(Number(mm) * 56.7);

    if (bodySz !== 28) {
      xml = xml.replace(/(<w:jc w:val="both"\/>\s*<w:rPr><w:sz w:val=")28(")/g, `$1${bodySz}$2`);
      xml = xml.replace(/(<w:sz w:val=")28("\/>\s*<w:szCs w:val=")28(")/g, `$1${bodySz}$2${bodySz}$3`);
    }
    if (lineVal !== 240) {
      xml = xml.replace(/(<w:spacing w:before="(?:0|120)" w:after="(?:0|120)" )w:line="240"([^>]*\/><w:ind[^>]*\/><w:jc w:val="both")/g, `$1w:line="${lineVal}"$2`);
    }
    xml = xml.replace(/w:firstLine="(?:567|720)"/g, `w:firstLine="${indentTwips}"`);
    xml = xml.replace(
      /<w:pgMar w:top="\d+" w:right="\d+" w:bottom="\d+" w:left="\d+"/,
      `<w:pgMar w:top="${mm2tw(fmt.marginsMm.top)}" w:right="${mm2tw(fmt.marginsMm.right)}" w:bottom="${mm2tw(fmt.marginsMm.bottom)}" w:left="${mm2tw(fmt.marginsMm.left)}"`
    );
    return xml;
  };

  /* ========================================================================
   * PHẦN 2: PHÂN TÍCH & TỐI ƯU HÓA FILE UPLOAD (.docx / .pdf)
   * ======================================================================== */
  let lastAnalysis = null;

  function normalizeTextRules(text, isStateMode) {
    let t = (text || '').replace(/\r\n/g, '\n');
    // Chuẩn hóa khoảng trắng & dấu câu
    t = t.replace(/[ \t]{2,}/g, ' ');
    t = t.replace(/ ([,.;:!?])/g, (m, p, idx, str) => {
      if (str.slice(Math.max(0, idx - 2), idx + 3).includes('./.')) return m;
      return p;
    });
    t = t.replace(/([,;:])([^\s\n\d./])/g, '$1 $2');
    // Chuẩn hóa ngày (01..09) và tháng (tháng 01, 02; từ tháng 3 đến 9 không ghi số 0)
    t = t.replace(/\bngày\s+([1-9])\s+tháng/gi, 'ngày 0$1 tháng');
    t = t.replace(/\btháng\s+([12])\s+năm/gi, 'tháng 0$1 năm');
    t = t.replace(/\btháng\s+0([3-9])\s+năm/gi, 'tháng $1 năm');
    // Chuẩn hóa Ủy / Uỷ theo khối
    if (isStateMode) t = t.replace(/Uỷ/g, 'Ủy').replace(/uỷ/g, 'ủy');
    else t = t.replace(/Ủy/g, 'Uỷ').replace(/ủy/g, 'uỷ');
    // Trim từng dòng và bỏ dòng trống dư
    const lines = t.split('\n').map(l => l.trim()).filter((l, i, arr) => l || (i > 0 && arr[i - 1]));
    return lines.join('\n').trim();
  }

  function detectDocType(lines, rawText) {
    const joined = rawText;
    const upperLines = lines.slice(0, 18).map(l => l.toUpperCase());
    const map = [
      ['NQ', /^(NGHỊ QUYẾT)\b/],
      ['QĐ', /^(QUYẾT ĐỊNH)\b/],
      ['QyĐ', /^(QUY ĐỊNH)\b/],
      ['QC', /^(QUY CHẾ)\b/],
      ['KH', /^(KẾ HOẠCH)\b/],
      ['BC', /^(BÁO CÁO)\b/],
      ['TB', /^(THÔNG BÁO)\b/],
      ['TTr', /^(TỜ TRÌNH)\b/],
      ['PT', /^(PHIẾU TRÌNH)\b/],
      ['BB', /^(BIÊN BẢN)\b/],
      ['GM', /^(GIẤY MỜI)\b/],
      ['ĐA', /^(ĐỀ ÁN)\b/],
      ['CT', /^(CHỈ THỊ)\b/],
      ['KL', /^(KẾT LUẬN)\b/],
      ['TT', /^(THÔNG TRI)\b/],
      ['HD', /^(HƯỚNG DẪN)\b/],
      ['CTr', /^(CHƯƠNG TRÌNH)\b/]
    ];
    for (const [code, rx] of map) {
      if (upperLines.some(l => rx.test(l))) return code;
    }
    if (/V\/v\s+/i.test(joined) || /Kính gửi\s*:/i.test(joined)) return 'CV';
    return 'KH';
  }

  function analyzeExtractedData(lines, meta, fileName) {
    const rawText = lines.join('\n');
    const isDang = /ĐẢNG CỘNG SẢN VIỆT NAM|T\/M ĐẢNG UỶ|THÀNH UỶ|CHI BỘ/i.test(rawText) && !/CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM/i.test(rawText);
    const detectedMode = isDang ? 'dang' : 'nn';
    const detectedType = detectDocType(lines, rawText);

    // Số văn bản
    let so = '';
    const soMatch = rawText.match(/Số\s*:?\s*(\d{1,4})\s*[/-]/i);
    if (soMatch) so = soMatch[1].length === 1 ? '0' + soMatch[1] : soMatch[1];

    // Ngày ban hành
    let date = iso();
    const dtMatch = rawText.match(/ngày\s+(\d{1,2})\s+tháng\s+(\d{1,2})\s+năm\s+(\d{4})/i);
    if (dtMatch) {
      const dd = dtMatch[1].padStart(2, '0');
      const mm = dtMatch[2].padStart(2, '0');
      date = `${dtMatch[3]}-${mm}-${dd}`;
    }

    // Trích yếu
    let ty = '';
    const vvMatch = rawText.match(/V\/v\s+([^\n]+)/i);
    if (vvMatch) ty = vvMatch[1].trim().replace(/[.;]+$/, '');

    // Kính gửi / Kính trình
    let kg = '';
    const kgMatch = rawText.match(/Kính\s+(?:gửi|trình)\s*:\s*([^\n]+)/i);
    if (kgMatch) kg = kgMatch[1].trim();

    // Căn cứ & Nội dung & Nơi nhận & Người ký
    const ccLines = [];
    const bodyLines = [];
    const nnLines = [];
    let inNn = false;
    let passedTypeTitle = false;
    let tqLines = [];
    const typeNameUpper = (T[detectedMode].find(t => t[0] === detectedType) || ['', ''])[1].toUpperCase();

    for (let i = 0; i < lines.length; i++) {
      const l = lines[i].trim();
      if (!l) continue;
      // Bỏ qua phần quốc hiệu / cơ quan / số / ngày tháng ở đầu nếu đã nhận diện
      if (i < 10 && (/^(CỘNG HÒA XÃ HỘI|Độc lập - Tự do|ĐẢNG CỘNG SẢN|Số\s*:?|V\/v\s+|\*+$|[- ]{4,}$)/i.test(l) || /ngày\s+\d{1,2}\s+tháng\s+\d{1,2}\s+năm\s+\d{4}/i.test(l))) {
        continue;
      }
      if (i < 8 && l === l.toUpperCase() && l.length > 4 && l !== typeNameUpper && !/^(CHƯƠNG|I+\.|QUYẾT)/.test(l)) {
        // Có thể là tên cơ quan ở header
        if (i < 5) continue;
      }
      if (!passedTypeTitle && typeNameUpper && l.toUpperCase() === typeNameUpper) {
        passedTypeTitle = true;
        if (!ty && lines[i + 1] && !/^(Căn cứ|Kính|QUYẾT|Điều|I+\.)/i.test(lines[i + 1])) {
          ty = lines[i + 1].trim().replace(/[.;]+$/, '');
          i++;
        }
        continue;
      }
      if (/^Nơi nhận\s*:/i.test(l)) {
        inNn = true;
        const after = l.replace(/^Nơi nhận\s*:\s*/i, '').trim();
        if (after) nnLines.push(after);
        continue;
      }
      if (inNn) {
        // Dừng Nơi nhận nếu gặp phần ký
        if (/^(KT\.|TM\.|T\/M|TL\.|TUQ\.|GIÁM ĐỐC|PHÓ GIÁM ĐỐC|CHỦ TỊCH|BÍ THƯ|CHỦ TỌA|THƯ KÝ)\b/.test(l)) {
          inNn = false;
        } else {
          nnLines.push(l);
          continue;
        }
      }
      if (/^Kính\s+(?:gửi|trình)\s*:/i.test(l)) continue;
      if (/^(Căn cứ|Xét|Theo đề nghị của)\b/i.test(l) && bodyLines.length === 0) {
        ccLines.push(l);
        continue;
      }
      if ((detectedType === 'QĐ' || detectedType === 'NQ') && /^(GIÁM ĐỐC|CHỦ TỊCH|ỦY BAN|HỘI ĐỒNG)/.test(l) && bodyLines.length === 0) {
        tqLines.push(l);
        continue;
      }
      if (/^(QUYẾT ĐỊNH|QUYẾT NGHỊ)\s*:?$/i.test(l) && bodyLines.length === 0) continue;
      bodyLines.push(l);
    }

    // Thử tách người ký ở cuối bodyLines
    let quyen = '', cv = '', ten = '';
    while (bodyLines.length > 0 && nnLines.length === 0) {
      const last = bodyLines[bodyLines.length - 1];
      if (/^(KT\.|TM\.|T\/M|TL\.|TUQ\.)/i.test(last)) {
        quyen = last;
        bodyLines.pop();
      } else if (/^(GIÁM ĐỐC|PHÓ GIÁM ĐỐC|CHỦ TỊCH|PHÓ CHỦ TỊCH|BÍ THƯ|PHÓ BÍ THƯ|CHỦ TỌA|TRƯỞNG PHÒNG)/i.test(last)) {
        cv = last;
        bodyLines.pop();
      } else if (bodyLines.length >= 2 && /^[A-ZÀ-Ỹ][a-zà-ỹ]+(\s+[A-ZÀ-Ỹ][a-zà-ỹ]+){1,4}$/.test(last) && !/[.;:!?]$/.test(last)) {
        ten = last;
        bodyLines.pop();
      } else break;
    }

    // Kiểm tra các vấn đề định dạng phát hiện
    const issues = [];
    if (meta.fontFamily && !/Times New Roman/i.test(meta.fontFamily)) {
      issues.push(`Phông chữ file gốc là "${meta.fontFamily}" → Chuẩn quy định bắt buộc "Times New Roman".`);
    }
    if (meta.fontSizePt && (meta.fontSizePt < 13 || meta.fontSizePt > 15)) {
      issues.push(`Cỡ chữ phổ biến là ${meta.fontSizePt}pt → NĐ 30/2020 quy định 13–14pt (Văn bản Đảng 14–15pt).`);
    }
    if (meta.marginsMm) {
      const { top, bottom, left, right } = meta.marginsMm;
      if (left < 28 || right < 14 || top < 18 || bottom < 18) {
        issues.push(`Lề trang hiện tại (${top}/${bottom}/${left}/${right} mm) lệch chuẩn A4 (trên/dưới 20–25mm, trái 30–35mm, phải 15–20mm).`);
      }
    }
    if (meta.tableCount || meta.drawingCount) {
      const notes = [];
      if (meta.tableCount) notes.push(`${meta.tableCount} bảng biểu${meta.mergedCellCount ? ` (${meta.mergedCellCount} ô gộp)` : ''}`);
      if (meta.drawingCount) notes.push(`${meta.drawingCount} hình ảnh/biểu đồ/đối tượng vẽ`);
      issues.push(`Phát hiện cấu trúc phức tạp (${notes.join(', ')}): nội dung bảng đã được trích dạng dòng văn bản; cần đối chiếu và căn chỉnh lại bảng/biểu đồ trên tệp .docx gốc trước khi trình ký.`);
    }
    if (meta.sections && meta.sections.length >= 3) {
      issues.push(`Văn bản dài có ${meta.sections.length} đề mục/chương mục lớn (${meta.sections.slice(0, 4).join(', ')}${meta.sections.length > 4 ? '…' : ''}). Khuyến nghị rà soát ngắt trang và căn lề bảng biểu.`);
    }
    if (/ {2,}/.test(rawText)) issues.push('Có khoảng trắng kép trong văn bản → sẽ tự động loại bỏ.');
    if (/ngày\s+[1-9]\s+tháng/i.test(rawText) || /tháng\s+[12]\s+năm/i.test(rawText) || /tháng\s+0[3-9]\s+năm/i.test(rawText)) {
      issues.push('Định dạng ngày/tháng chưa đúng quy chuẩn (ngày 01–09; tháng 01, 02 có số 0; tháng 3–9 không ghi số 0) → sẽ tự động chuẩn hóa.');
    }
    if (detectedMode === 'nn' && /uỷ/i.test(rawText)) issues.push('Dùng "Uỷ" trong văn bản Chính quyền → sẽ tự động chuyển thành "Ủy".');
    if (detectedMode === 'dang' && /ủy/i.test(rawText)) issues.push('Dùng "Ủy" trong văn bản Đảng → sẽ tự động chuyển thành "Uỷ".');

    // Tối ưu hóa nội dung theo chuẩn + hồ sơ cá nhân
    const prof = activeProfile();
    const isState = detectedMode === 'nn';
    const cleanCc = ccLines.map((c, idx) => {
      let s = normalizeTextRules(c, isState).replace(/[.;]+$/, '');
      if (idx === ccLines.length - 1 && /^Theo đề nghị/i.test(s) && isState) return s + '.';
      return s + ';';
    });

    let cleanBody = normalizeTextRules(bodyLines.join('\n'), isState);
    if (cleanBody) {
      if (cleanBody.endsWith('.') && !cleanBody.endsWith('..') && !cleanBody.endsWith('./.')) {
        cleanBody = cleanBody.slice(0, -1) + './.';
      } else if (!/[.\/…]\s*$/.test(cleanBody)) {
        cleanBody += './.';
      }
    }

    const dvUse = prof.deptAbbr || S.dv || C.dv || 'TTTK';
    const sep = isState ? ';' : ',';
    let cleanNn = nnLines.map(x => normalizeTextRules(x, isState).replace(/^[-•+]\s*/, '- ')).filter(Boolean);
    if (!cleanNn.length) {
      cleanNn = isState
        ? ['- Như trên;', `- Lưu: VT, ${dvUse}.`]
        : ['- Như trên,', '- Lưu VP.'];
    } else {
      cleanNn = cleanNn.map((x, idx) => {
        let line = x.startsWith('-') ? x : '- ' + x;
        line = line.replace(/[;,.]+$/, '');
        if (/Lưu\s*:/i.test(line) && isState && dvUse) {
          line = `- Lưu: VT, ${dvUse}`;
        }
        return idx < cleanNn.length - 1 ? line + sep : line + '.';
      });
    }

    return {
      fileName,
      meta,
      issues,
      detectedMode,
      detectedType,
      draft: {
        type: detectedType,
        so,
        date,
        ty: ty || fileName.replace(/\.[^.]+$/, ''),
        tq: tqLines.join('\n'),
        cc: cleanCc.join('\n'),
        kg,
        dv: dvUse,
        nd: cleanBody,
        nn: cleanNn.join('\n'),
        quyen: quyen || prof.defaultSignerPower || '',
        cv: cv || prof.defaultSignerRole || (isState ? 'GIÁM ĐỐC' : 'BÍ THƯ'),
        ten: ten || prof.defaultSignerName || '',
        qcDirect: detectedMode === 'nn' && ['QC', 'QyĐ'].includes(detectedType) && !!(so || ten || nnLines.length)
      }
    };
  }

  let optUndoSnap = null;

  async function parseUploadedFile(file) {
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (ext === 'doc') {
      throw new Error('Định dạng .doc cũ chưa hỗ trợ trực tiếp trên trình duyệt. Hãy mở file trong Word và chọn Lưu dạng .docx hoặc .pdf rồi tải lại.');
    }
    if (['png', 'jpg', 'jpeg', 'webp', 'bmp'].includes(ext)) {
      return { needOcr: true, file };
    }
    if (ext !== 'docx' && ext !== 'pdf') {
      throw new Error('Chỉ hỗ trợ file .docx (Word), .pdf (PDF) hoặc ảnh scan (.png/.jpg/.webp).');
    }
    if (ext === 'docx') {
      if (typeof JSZip === 'undefined' && window._vtsLoadExt) {
        await window._vtsLoadExt('JSZip', 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js');
      }
      if (typeof JSZip === 'undefined') throw new Error('Chưa tải được JSZip để đọc file .docx.');
      const zip = await JSZip.loadAsync(file);
      const docFile = zip.file('word/document.xml');
      if (!docFile) throw new Error('File .docx không hợp lệ (thiếu word/document.xml).');
      const docXmlStr = await docFile.async('string');
      const stylesFile = zip.file('word/styles.xml');
      const stylesXmlStr = stylesFile ? await stylesFile.async('string') : '';

      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(docXmlStr, 'application/xml');
      const stylesDoc = stylesXmlStr ? parser.parseFromString(stylesXmlStr, 'application/xml') : null;

      const lines = [];
      const sections = [];
      const fontCount = {};
      const sizeCount = {};
      const lineSpCount = {};
      const indentCount = {};
      let tableCount = 0;
      let mergedCellCount = 0;
      const drawingCount = xmlDoc.getElementsByTagName('w:drawing').length
        + xmlDoc.getElementsByTagName('w:pict').length
        + xmlDoc.getElementsByTagName('c:chart').length;

      const collectParagraphStyle = (p) => {
        const rFonts = p.getElementsByTagName('w:rFonts')[0];
        const fName = rFonts && (rFonts.getAttribute('w:ascii') || rFonts.getAttribute('w:hAnsi'));
        if (fName) fontCount[fName] = (fontCount[fName] || 0) + 1;

        const szEl = p.getElementsByTagName('w:sz')[0];
        const szVal = szEl && parseInt(szEl.getAttribute('w:val'), 10);
        if (szVal) {
          const pt = szVal / 2;
          if (pt >= 10 && pt <= 20) sizeCount[pt] = (sizeCount[pt] || 0) + 1;
        }

        const spEl = p.getElementsByTagName('w:spacing')[0];
        const lnVal = spEl && parseInt(spEl.getAttribute('w:line'), 10);
        if (lnVal && lnVal >= 200 && lnVal <= 480) {
          const mult = Math.round((lnVal / 240) * 100) / 100;
          lineSpCount[mult] = (lineSpCount[mult] || 0) + 1;
        }

        const indEl = p.getElementsByTagName('w:ind')[0];
        const flVal = indEl && parseInt(indEl.getAttribute('w:firstLine'), 10);
        if (flVal && flVal > 100 && flVal < 1500) {
          const cm = Math.round((flVal / 567) * 100) / 100;
          indentCount[cm] = (indentCount[cm] || 0) + 1;
        }
      };

      const bodyEl = xmlDoc.getElementsByTagName('w:body')[0];
      const topNodes = bodyEl ? [...bodyEl.children] : [...xmlDoc.getElementsByTagName('w:p')];
      topNodes.forEach(node => {
        const ln = node.localName || node.tagName;
        if (ln === 'p' || ln === 'w:p') {
          const ts = [...node.getElementsByTagName('w:t')].map(t => t.textContent).join('');
          const text = ts.replace(/\s+/g, ' ').trim();
          if (text) {
            lines.push(text);
            if (/^(Chương\s+[IVXLC\d]+|Mục\s+\d+|Phần\s+[IVXLC\d]+|PHỤ LỤC)/i.test(text) && sections.length < 25) {
              sections.push(text.slice(0, 60));
            }
          }
          collectParagraphStyle(node);
        } else if (ln === 'tbl' || ln === 'w:tbl') {
          tableCount++;
          mergedCellCount += node.getElementsByTagName('w:gridSpan').length + node.getElementsByTagName('w:vMerge').length;
          const rows = [...node.children].filter(ch => (ch.localName || ch.tagName).endsWith('tr'));
          rows.forEach(tr => {
            const cells = [...tr.children].filter(ch => (ch.localName || ch.tagName).endsWith('tc'));
            const cellTexts = cells.map(tc => {
              const ps = [...tc.getElementsByTagName('w:p')];
              ps.forEach(collectParagraphStyle);
              return ps.map(p => [...p.getElementsByTagName('w:t')].map(t => t.textContent).join('').replace(/\s+/g, ' ').trim()).filter(Boolean).join(' / ');
            }).filter(Boolean);
            if (cellTexts.length && tableCount > 1) {
              // Bỏ qua bảng đầu tiên thường là bảng Quốc hiệu/Số hiệu ở phần đầu
              lines.push(cellTexts.join(' | '));
            } else if (cellTexts.length && tableCount === 1) {
              // Vẫn đẩy các ô để analyzeExtractedData nhận diện Số hiệu / Ngày tháng / Trích yếu
              cellTexts.forEach(ct => lines.push(ct));
            }
          });
        }
      });

      if (stylesDoc) {
        const defRPr = stylesDoc.getElementsByTagName('w:rPrDefault')[0];
        if (defRPr) {
          const rf = defRPr.getElementsByTagName('w:rFonts')[0];
          const fn = rf && (rf.getAttribute('w:ascii') || rf.getAttribute('w:hAnsi'));
          if (fn && !Object.keys(fontCount).length) fontCount[fn] = 1;
          const sz = defRPr.getElementsByTagName('w:sz')[0];
          const sv = sz && parseInt(sz.getAttribute('w:val'), 10);
          if (sv && !Object.keys(sizeCount).length) sizeCount[sv / 2] = 1;
        }
      }

      const topKey = obj => Object.entries(obj).sort((a, b) => b[1] - a[1])[0]?.[0];
      const pgMar = xmlDoc.getElementsByTagName('w:pgMar')[0];
      const tw2mm = v => v ? Math.round(parseInt(v, 10) / 56.7) : null;
      const marginsMm = pgMar ? {
        top: tw2mm(pgMar.getAttribute('w:top')) || 20,
        bottom: tw2mm(pgMar.getAttribute('w:bottom')) || 20,
        left: tw2mm(pgMar.getAttribute('w:left')) || 30,
        right: tw2mm(pgMar.getAttribute('w:right')) || 20
      } : null;

      return analyzeExtractedData(lines, {
        format: 'DOCX',
        fontFamily: topKey(fontCount) || 'Times New Roman',
        fontSizePt: Number(topKey(sizeCount)) || 14,
        lineHeight: Number(topKey(lineSpCount)) || 1.0,
        indentCm: Number(topKey(indentCount)) || 1.27,
        marginsMm,
        tableCount: Math.max(0, tableCount - 1),
        mergedCellCount,
        drawingCount,
        sections
      }, file.name);
    }

    if (typeof pdfjsLib === 'undefined' && window._vtsLoadExt) {
      await window._vtsLoadExt('pdfjsLib', 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
    }
    if (typeof pdfjsLib === 'undefined') {
      throw new Error('Chưa tải được thư viện đọc PDF (pdf.js). Hãy kiểm tra kết nối mạng và thử lại.');
    }
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const buf = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
    const lines = [];
    const sections = [];
    const sizeCount = {};
    const fontCount = {};

    for (let pno = 1; pno <= pdf.numPages; pno++) {
      const page = await pdf.getPage(pno);
      const tc = await page.getTextContent();
      const styles = tc.styles || {};
      const rows = new Map();
      for (const item of tc.items) {
        const str = (item.str || '').replace(/\s+/g, ' ');
        if (!str.trim()) continue;
        const y = Math.round((item.transform?.[5] || 0) / 3) * 3;
        const x = item.transform?.[4] || 0;
        if (!rows.has(y)) rows.set(y, []);
        rows.get(y).push({ x, str });

        const hPt = Math.round(Math.hypot(item.transform?.[0] || 0, item.transform?.[1] || 0));
        if (hPt >= 10 && hPt <= 20) sizeCount[hPt] = (sizeCount[hPt] || 0) + str.length;
        const ff = styles[item.fontName]?.fontFamily;
        if (ff) fontCount[ff] = (fontCount[ff] || 0) + str.length;
      }
      const ys = [...rows.keys()].sort((a, b) => b - a);
      for (const y of ys) {
        const parts = rows.get(y).sort((a, b) => a.x - b.x).map(p => p.str.trim()).filter(Boolean);
        const line = parts.join(' ').replace(/\s+/g, ' ').trim();
        if (line) {
          lines.push(line);
          if (/^(Chương\s+[IVXLC\d]+|Mục\s+\d+|Phần\s+[IVXLC\d]+|PHỤ LỤC)/i.test(line) && sections.length < 25) {
            sections.push(line.slice(0, 60));
          }
        }
      }
    }
    if (!lines.length) {
      return { needOcr: true, file };
    }
    const topKey = obj => Object.entries(obj).sort((a, b) => b[1] - a[1])[0]?.[0];
    return analyzeExtractedData(lines, {
      format: `PDF (${pdf.numPages} trang)`,
      fontFamily: topKey(fontCount) || null,
      fontSizePt: Number(topKey(sizeCount)) || null,
      lineHeight: null,
      indentCm: null,
      marginsMm: null,
      sections
    }, file.name);
  }

  function renderOptTab() {
    const el = q('#opt');
    if (!el) return;
    const p = activeProfile();
    const curType = (lastAnalysis && lastAnalysis.detectedType) || S.type || 'KH';
    const eff = effectiveFormat(curType);
    const learnedTypes = Object.keys(p.perType || {});

    el.innerHTML = `<div class="vts-sec-warn"><b>Lưu ý:</b> Không nhập thông tin mật hoặc nhạy cảm cao trực tiếp lên website. Luôn đối chiếu lại tệp .docx / PDF xuất ra với quy định thể thức hiện hành và quy chế đơn vị trước khi trình ký hoặc phát hành.</div>
    <div class="opt-grid">
      <div class="card">
        <b>Hồ sơ tối ưu thể thức theo cá nhân</b>
        <p class="mu" style="margin:4px 0 10px">Mỗi cá nhân có thể lưu thói quen soạn thảo riêng (cỡ chữ, lề, thụt dòng, phòng ban, người ký) và tối ưu riêng theo từng loại văn bản.</p>
        <label>Chọn hồ sơ cá nhân</label>
        <div class="row">
          <select id="pf-sel">${PF.items.map(x => `<option value="${esc(x.id)}"${x.id === p.id ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
          <div class="bar" style="margin:0">
            <button type="button" class="btn" id="pf-add">+ Hồ sơ mới</button>
            ${PF.items.length > 1 ? '<button type="button" class="btn" id="pf-del">Xóa</button>' : ''}
          </div>
        </div>
        <div class="row">
          <div><label>Tên hồ sơ / Cá nhân</label><input id="pf-name" maxlength="80" value="${at(p.name)}"></div>
          <div><label>Phòng viết tắt mặc định</label><input id="pf-dv" maxlength="20" value="${at(p.deptAbbr || '')}" placeholder="VD: TTTK"></div>
        </div>
        <div class="row">
          <div><label>Chức vụ người ký hay dùng</label><input id="pf-cv" maxlength="80" value="${at(p.defaultSignerRole || '')}" placeholder="VD: GIÁM ĐỐC"></div>
          <div><label>Họ tên người ký hay dùng</label><input id="pf-ten" maxlength="80" value="${at(p.defaultSignerName || '')}" list="dl-names"></div>
        </div>
        <b style="display:block;margin-top:14px">Thông số định dạng chuẩn cá nhân (áp dụng cả xem trước & xuất .docx)</b>
        <div class="row">
          <div><label>Cỡ chữ nội dung (pt)</label>
            <select id="pf-sz">
              <option value="13"${p.fontSizePt == 13 ? ' selected' : ''}>13 pt (NĐ 30/2020 – gọn)</option>
              <option value="14"${p.fontSizePt == 14 ? ' selected' : ''}>14 pt (NĐ 30/2020 & Đảng – chuẩn)</option>
              <option value="15"${p.fontSizePt == 15 ? ' selected' : ''}>15 pt (Khối Đảng – chữ lớn)</option>
            </select>
          </div>
          <div><label>Giãn dòng đoạn văn</label>
            <select id="pf-lh">
              <option value="1"${p.lineHeight == 1 ? ' selected' : ''}>1.0 (chuẩn)</option>
              <option value="1.15"${p.lineHeight == 1.15 ? ' selected' : ''}>1.15 (vừa)</option>
              <option value="1.3"${p.lineHeight == 1.3 ? ' selected' : ''}>1.3 (rộng)</option>
              <option value="1.5"${p.lineHeight == 1.5 ? ' selected' : ''}>1.5 (thoáng)</option>
            </select>
          </div>
        </div>
        <div class="row">
          <div><label>Thụt đầu dòng</label>
            <select id="pf-ind">
              <option value="1.27"${p.indentCm == 1.27 ? ' selected' : ''}>1.27 cm (0.5 inch – chuẩn đơn vị)</option>
              <option value="1"${p.indentCm == 1 ? ' selected' : ''}>1.0 cm (chuẩn NĐ 30 tối thiểu)</option>
              <option value="0"${p.indentCm == 0 ? ' selected' : ''}>Không thụt đầu dòng</option>
            </select>
          </div>
          <div><label>Lề trang A4 (mm: trên/dưới/trái/phải)</label>
            <div class="mar-grid">
              <div><span>Trên</span><input type="number" id="pf-mar-top" min="5" max="50" value="${Number(p.marginsMm?.top ?? 20)}"></div>
              <div><span>Dưới</span><input type="number" id="pf-mar-bottom" min="5" max="50" value="${Number(p.marginsMm?.bottom ?? 20)}"></div>
              <div><span>Trái</span><input type="number" id="pf-mar-left" min="5" max="50" value="${Number(p.marginsMm?.left ?? 30)}"></div>
              <div><span>Phải</span><input type="number" id="pf-mar-right" min="5" max="50" value="${Number(p.marginsMm?.right ?? 20)}"></div>
            </div>
            <div style="margin-top:6px"><button type="button" class="btn" id="pf-mar-std" style="padding:4px 9px;font-size:12px">Chuẩn (20/20/30/20)</button></div>
          </div>
        </div>
        <label style="display:flex;align-items:center;gap:6px;cursor:pointer;margin-top:10px">
          <input type="checkbox" id="pf-norm" style="width:auto"${p.autoNormalizeText !== false ? ' checked' : ''}> Tự động chuẩn hóa dấu câu, ngày tháng, Ủy/Uỷ khi tối ưu file
        </label>
        <div class="bar" style="margin-top:12px">
          <button type="button" class="btn p" id="pf-save">Lưu hồ sơ cá nhân</button>
          <button type="button" class="btn" id="pf-apply-now">Áp dụng vào bản đang soạn</button>
        </div>
        ${learnedTypes.length ? `<div style="margin-top:8px"><span class="mu" style="font-size:12px">Đã cá nhân hóa theo loại văn bản:</span> <div class="chips">${learnedTypes.map(k => `<span class="tag">${esc(k)}: ${p.perType[k].fontSizePt || p.fontSizePt}pt · thụt ${p.perType[k].indentCm ?? p.indentCm}cm</span>`).join('')}</div></div>` : ''}
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <b>Tải lên file văn bản để phân tích & tối ưu thể thức</b>
          <button type="button" class="btn" id="opt-open-ocr" style="font-size:12px">Quét OCR bản scan (PDF/Ảnh)</button>
        </div>
        <p class="mu" style="margin:4px 0 10px">Hỗ trợ <b>.docx</b> (kể cả văn bản dài, bảng biểu), <b>.pdf</b>, và <b>ảnh/PDF scan</b> (tiền xử lý + OCR tiếng Việt cục bộ ngay trên trình duyệt).</p>
        <div class="drop" id="opt-drop">
          <input type="file" id="opt-file" accept=".docx,.pdf,.png,.jpg,.jpeg,.webp" style="display:none">
          <b>Kéo thả file văn bản vào đây hoặc bấm để chọn file</b>
          <div class="mu" style="margin-top:4px;font-size:12px">Tự nhận diện Khối, Loại văn bản, Căn cứ, Bảng biểu, Nơi nhận, Lề, Font và tối ưu theo hồ sơ "${esc(p.name)}"</div>
        </div>
        <div id="opt-result" style="margin-top:14px">${renderAnalysisHtml(lastAnalysis, eff)}</div>
      </div>
    </div>`;

    bindOptEvents();
  }

  function renderAnalysisHtml(a, eff) {
    if (!a) return '<p class="mu">Chưa có file nào được tải lên. Hãy chọn file .docx, .pdf hoặc bấm "Quét OCR bản scan" cho tài liệu scan/ảnh.</p>';
    const m = a.meta;
    const modeLabel = a.detectedMode === 'nn' ? 'Khối Chính quyền (NĐ 30/2020)' : 'Khối Đảng (HD 05-HD/VPTW)';
    const typeObj = (T[a.detectedMode].find(t => t[0] === a.detectedType) || T[a.detectedMode][0]);
    const structSummary = [
      m.tableCount ? `${m.tableCount} bảng` : '',
      m.mergedCellCount ? `${m.mergedCellCount} ô gộp` : '',
      m.drawingCount ? `${m.drawingCount} hình/biểu đồ` : '',
      m.sections && m.sections.length ? `${m.sections.length} chương/mục` : ''
    ].filter(Boolean).join(' · ') || 'Văn bản thuần đoạn văn';

    return `
      <div class="kpi-row">
        <div class="kpi"><span class="mu">Tệp đã tải</span><b>${esc(a.fileName)}</b></div>
        <div class="kpi"><span class="mu">Khối nhận diện</span><b>${esc(modeLabel)}</b></div>
        <div class="kpi"><span class="mu">Loại văn bản</span><b>${esc(typeObj[1])} (${esc(a.detectedType)})</b></div>
        <div class="kpi"><span class="mu">Cấu trúc / Cảnh báo</span><b>${esc(structSummary)} (${a.issues.length} mục)</b></div>
      </div>
      <div class="tbl-wrap"><table class="tbl-cmp">
        <thead><tr><th>Tiêu chí thể thức</th><th>File gốc tải lên</th><th>Tối ưu theo chuẩn & cá nhân</th></tr></thead>
        <tbody>
          <tr><td>Phông chữ</td><td>${esc(m.fontFamily || `Chưa rõ (${m.format || 'PDF'})`)}</td><td>Times New Roman</td></tr>
          <tr><td>Cỡ chữ nội dung</td><td>${m.fontSizePt ? m.fontSizePt + ' pt' : 'Chưa rõ'}</td><td>${eff.fontSizePt} pt</td></tr>
          <tr><td>Giãn dòng / Thụt đầu dòng</td><td>${m.lineHeight ? m.lineHeight + ' / ' + (m.indentCm ?? '?') + ' cm' : 'Chưa rõ'}</td><td>${eff.lineHeight} / ${eff.indentCm} cm</td></tr>
          <tr><td>Lề A4 (Trên/Dưới/Trái/Phải)</td><td>${m.marginsMm ? `${m.marginsMm.top}/${m.marginsMm.bottom}/${m.marginsMm.left}/${m.marginsMm.right} mm` : 'Chưa rõ'}</td><td>${eff.marginsMm.top}/${eff.marginsMm.bottom}/${eff.marginsMm.left}/${eff.marginsMm.right} mm</td></tr>
          <tr><td>Trích yếu nhận diện</td><td colspan="2">${esc(a.draft.ty || '(Chưa nhận diện)')}</td></tr>
        </tbody>
      </table></div>
      ${a.issues.length ? a.issues.map(i => `<div class="it wa">${esc(i)}</div>`).join('') : '<div class="it ok">Cấu trúc và thông số cơ bản phù hợp thể thức quy định.</div>'}
      <div class="bar" style="margin-top:12px;align-items:center">
        <button type="button" class="btn p" id="opt-to-editor">Tối ưu & Nạp vào Soạn thảo</button>
        <button type="button" class="btn" id="opt-fix-batch" style="border-color:var(--wn);color:#92400e">Sửa thể thức hàng loạt</button>
        <button type="button" class="btn undo" id="opt-fix-undo" style="display:${optUndoSnap ? '' : 'none'}">Hoàn tác sửa</button>
        <select id="opt-ai-provider" style="width:auto;min-width:160px;max-width:100%;padding:7px 8px" title="Chọn công cụ AI"></select>
        <button type="button" class="btn" id="opt-ai-polish" style="border-color:var(--pr);color:var(--pr)">AI biên tập câu từ & nạp Soạn thảo</button>
        <button type="button" class="btn" id="opt-dl-docx">Xuất ngay Word (.docx) đã tối ưu</button>
        <button type="button" class="btn" id="opt-learn">Học thói quen file vào hồ sơ cá nhân</button>
        <button type="button" class="btn" id="opt-to-review">Gửi sang Rà soát</button>
      </div>
      <div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:12px;align-items:center">
        <label style="display:flex;align-items:center;gap:6px;margin:0;font-size:12.5px;font-weight:600;color:var(--tx);cursor:pointer">
          <input type="checkbox" id="opt-ai-redact" checked style="width:auto;margin:0">
          🛡 Ẩn thông tin định danh (CCCD, SĐT, email, STK, MST) trước khi gửi AI
        </label>
      </div>
      <div id="opt-ai-conn-panel"></div>
      <div id="opt-ai-status"></div>
      <div id="opt-ai-err"></div>
    `;
  }

  function bindOptEvents() {
    const p = activeProfile();
    const sel = q('#pf-sel');
    if (sel) sel.onchange = () => {
      PF.activeId = sel.value;
      saveProfiles();
      refreshEditorProfileSelect();
      renderOptTab();
      render();
      msg('Đã chuyển sang hồ sơ "' + activeProfile().name + '".');
    };
    const addBtn = q('#pf-add');
    if (addBtn) addBtn.onclick = () => {
      if (PF.items.length >= 10) { msg('Tối đa 10 hồ sơ cá nhân trên trình duyệt này.'); return; }
      const idx = PF.items.length + 1;
      const np = defaultProfile('pf-' + Date.now(), 'Hồ sơ cá nhân ' + idx);
      PF.items.push(np);
      PF.activeId = np.id;
      saveProfiles();
      refreshEditorProfileSelect();
      renderOptTab();
      msg('Đã tạo hồ sơ mới.');
    };
    const delBtn = q('#pf-del');
    if (delBtn) delBtn.onclick = async () => {
      if (PF.items.length <= 1) return;
      if (!(await uiConfirm(`Bạn có chắc muốn xóa hồ sơ cá nhân "${p.name}"?`, 'Xác nhận xóa hồ sơ'))) return;
      PF.items = PF.items.filter(x => x.id !== p.id);
      PF.activeId = PF.items[0].id;
      saveProfiles();
      refreshEditorProfileSelect();
      renderOptTab();
      render();
      msg('Đã xóa hồ sơ.');
    };

    const readFormToProfile = () => {
      const clampMm = (v, d) => {
        const n = Math.round(Number(v));
        return Number.isFinite(n) ? Math.min(50, Math.max(5, n)) : d;
      };
      p.name = q('#pf-name').value.trim() || 'Hồ sơ cá nhân';
      p.deptAbbr = q('#pf-dv').value.trim();
      p.defaultSignerRole = q('#pf-cv').value.trim();
      p.defaultSignerName = q('#pf-ten').value.trim();
      p.fontSizePt = Number(q('#pf-sz').value) || 14;
      p.lineHeight = Number(q('#pf-lh').value) || 1.0;
      p.indentCm = Number(q('#pf-ind').value);
      p.marginPreset = 'custom';
      p.marginsMm = {
        top: clampMm(q('#pf-mar-top')?.value, 20),
        bottom: clampMm(q('#pf-mar-bottom')?.value, 20),
        left: clampMm(q('#pf-mar-left')?.value, 30),
        right: clampMm(q('#pf-mar-right')?.value, 20)
      };
      p.autoNormalizeText = q('#pf-norm').checked;
      saveProfiles();
      refreshEditorProfileSelect();
    };

    const marStdBtn = q('#pf-mar-std');
    if (marStdBtn) marStdBtn.onclick = () => {
      if (q('#pf-mar-top')) q('#pf-mar-top').value = 20;
      if (q('#pf-mar-bottom')) q('#pf-mar-bottom').value = 20;
      if (q('#pf-mar-left')) q('#pf-mar-left').value = 30;
      if (q('#pf-mar-right')) q('#pf-mar-right').value = 20;
      readFormToProfile();
      render();
      msg('Đã đặt lề trang A4 về chuẩn (20/20/30/20 mm).');
    };

    const saveBtn = q('#pf-save');
    if (saveBtn) saveBtn.onclick = () => {
      readFormToProfile();
      render();
      renderOptTab();
      msg('Đã lưu hồ sơ "' + p.name + '".');
    };

    const applyBtn = q('#pf-apply-now');
    if (applyBtn) applyBtn.onclick = () => {
      readFormToProfile();
      applyProfileDefaultsToDraft();
      nav('soan');
      msg('Đã áp dụng định dạng cá nhân "' + p.name + '" vào bản soạn thảo.');
    };

    const drop = q('#opt-drop'), finp = q('#opt-file');
    if (drop && finp) {
      drop.onclick = () => finp.click();
      drop.ondragover = e => { e.preventDefault(); drop.classList.add('ov'); };
      drop.ondragleave = () => drop.classList.remove('ov');
      drop.ondrop = e => {
        e.preventDefault();
        drop.classList.remove('ov');
        if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
      };
      finp.onchange = () => { if (finp.files[0]) handleFile(finp.files[0]); };
    }

    const openOcrBtn = q('#opt-open-ocr');
    if (openOcrBtn) openOcrBtn.onclick = () => {
      if (window.VtsTools && typeof window.VtsTools.openOcrModal === 'function') {
        window.VtsTools.openOcrModal(null, applyOcrResultToOpt);
      } else {
        msg('Bộ công cụ OCR đang được tải, vui lòng thử lại sau giây lát.');
      }
    };

    const optBatchBtn = q('#opt-fix-batch');
    if (optBatchBtn && lastAnalysis) optBatchBtn.onclick = () => {
      optUndoSnap = JSON.stringify(lastAnalysis.draft);
      const d = lastAnalysis.draft;
      const isState = lastAnalysis.detectedMode === 'nn';
      if (typeof window.VtsBatchFix?.normalizeDraftObj === 'function') {
        window.VtsBatchFix.normalizeDraftObj(d, lastAnalysis.detectedMode);
      } else {
        if (d.nd) d.nd = normalizeTextRules(d.nd, isState);
        if (d.cc) d.cc = normalizeTextRules(d.cc, isState);
      }
      renderOptTab();
      msg('Đã chuẩn hóa thể thức hàng loạt cho văn bản tải lên. Bấm "Hoàn tác sửa" nếu cần khôi phục.');
    };
    const optUndoBtn = q('#opt-fix-undo');
    if (optUndoBtn && lastAnalysis && optUndoSnap) optUndoBtn.onclick = () => {
      try {
        lastAnalysis.draft = JSON.parse(optUndoSnap);
        optUndoSnap = null;
        renderOptTab();
        msg('Đã hoàn tác thao tác sửa hàng loạt.');
      } catch (_) {}
    };

    const toEd = q('#opt-to-editor');
    if (toEd && lastAnalysis) toEd.onclick = () => {
      setMode(lastAnalysis.detectedMode);
      Object.assign(S, lastAnalysis.draft);
      sync();
      vis();
      render();
      nav('soan');
      msg('Đã tối ưu thể thức từ file "' + lastAnalysis.fileName + '" và nạp vào Soạn thảo.');
    };

    const optSel = q('#opt-ai-provider');
    if (optSel) {
      populateProviderSelect(optSel);
      renderAiConnections();
    }

    const optAi = q('#opt-ai-polish');
    if (optAi && lastAnalysis) optAi.onclick = async () => {
      const errBox = q('#opt-ai-err');
      const stBox = q('#opt-ai-status');
      if (errBox) errBox.innerHTML = '';
      if (stBox) stBox.innerHTML = '';
      const origTxt = optAi.textContent;
      optAi.disabled = true;
      optAi.textContent = 'Đang xử lý AI...';
      const redactPII = q('#opt-ai-redact') ? q('#opt-ai-redact').checked : true;
      const updateStage = st => {
        if (!stBox || !st) return;
        const badge = st.redactedCount
          ? ` (đã che ${st.redactedCount} mục: ${(st.redactedTypes || []).join(', ')})`
          : (redactPII ? ' (không phát hiện dữ liệu định danh nhạy cảm)' : ' (không bật ẩn định danh)');
        if (st.stage === 'redact') {
          stBox.innerHTML = `<div class="ai-status-box">🛡 <b>Bước 1/3:</b> Đang kiểm tra &amp; ẩn thông tin định danh trước khi gửi${esc(badge)}...</div>`;
        } else if (st.stage === 'calling') {
          stBox.innerHTML = `<div class="ai-status-box">⚡ <b>Bước 2/3:</b> Đang gửi nội dung qua <b>${esc(st.providerLabel || 'AI')}</b>${esc(badge)}...</div>`;
        } else if (st.stage === 'done') {
          stBox.innerHTML = `<div class="ai-status-box ok">✓ <b>Bước 3/3 — Hoàn tất:</b> ${esc(st.provider || 'AI')}${st.redactedCount ? ` · Đã bảo vệ ${st.redactedCount} mục định danh &amp; tự khôi phục cục bộ.` : '.'}</div>`;
        }
      };
      try {
        const d = lastAnalysis.draft;
        const orgName = lastAnalysis.detectedMode === 'dang' ? C.dO : C.nO;
        const res = await callAiPolish({
          mode: lastAnalysis.detectedMode,
          docType: lastAnalysis.detectedType,
          docTypeName: (T[lastAnalysis.detectedMode].find(t => t[0] === lastAnalysis.detectedType) || [])[1] || lastAnalysis.detectedType,
          orgName,
          editStyle: 'polish',
          provider: optSel ? optSel.value : selectedAiProvider,
          redactPII,
          restorePII: true,
          rawInfo: '',
          currentDraft: { ty: d.ty || '', cc: d.cc || '', nd: d.nd || '' }
        }, updateStage);
        populateProviderSelect(q('#ai-provider'));
        populateProviderSelect(q('#opt-ai-provider'));
        renderAiConnections();
        setMode(lastAnalysis.detectedMode);
        Object.assign(S, d);
        if (res.ty) S.ty = res.ty;
        if (res.cc && res.cc.length) S.cc = res.cc.join('\n');
        if (res.nd) S.nd = res.nd;
        sync();
        vis();
        render();
        nav('soan');
        msg('AI (' + (res.provider || 'AI Tự động') + ') đã biên tập mượt mà & nạp vào Soạn thảo.');
      } catch (e) {
        if (stBox) stBox.innerHTML = '';
        const safeErr = sanitizeAiErr(e && e.message ? e.message : 'Không thể kết nối AI.');
        if (errBox) errBox.innerHTML = `<div class="ai-err">${esc(safeErr)}</div>`;
        msg(safeErr);
      } finally {
        optAi.disabled = false;
        optAi.textContent = origTxt;
      }
    };

    const dlBtn = q('#opt-dl-docx');
    if (dlBtn && lastAnalysis) dlBtn.onclick = async () => {
      const snapS = { ...S }, snapM = mode;
      try {
        Object.assign(S, lastAnalysis.draft);
        mode = lastAnalysis.detectedMode;
        const blob = await makeDocx();
        const soArg = typeof curSoKyHieu === 'function' ? curSoKyHieu() : '';
        const fn = typeof docFn === 'function'
          ? docFn(lastAnalysis.detectedType, lastAnalysis.draft.date || S.date, lastAnalysis.draft.ty || lastAnalysis.fileName, soArg)
          : `${lastAnalysis.detectedType}.docx`;
        const u = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = u;
        a.download = fn;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(u), 10000);
        msg('Đã xuất file Word (.docx) tối ưu theo chuẩn & hồ sơ cá nhân.');
      } catch (e) {
        msg('Không xuất được tệp: ' + (e.message || e));
      } finally {
        Object.assign(S, snapS);
        mode = snapM;
      }
    };

    const learnBtn = q('#opt-learn');
    if (learnBtn && lastAnalysis) learnBtn.onclick = () => {
      const m = lastAnalysis.meta;
      const t = lastAnalysis.detectedType;
      p.perType = p.perType || {};
      const clampedSz = m.fontSizePt ? (m.fontSizePt <= 13 ? 13 : m.fontSizePt >= 15 ? 15 : 14) : p.fontSizePt;
      const clampedInd = m.indentCm !== null && m.indentCm !== undefined ? (m.indentCm === 0 ? 0 : m.indentCm >= 1.15 ? 1.27 : 1.0) : p.indentCm;
      const clampedLh = m.lineHeight ? (m.lineHeight <= 1.2 ? 1.15 : m.lineHeight >= 1.4 ? 1.5 : 1.3) : p.lineHeight;
      p.perType[t] = {
        fontSizePt: clampedSz,
        indentCm: clampedInd,
        lineHeight: clampedLh,
        marginsMm: m.marginsMm ? {
          top: Math.min(25, Math.max(20, m.marginsMm.top)),
          bottom: Math.min(25, Math.max(20, m.marginsMm.bottom)),
          left: Math.min(35, Math.max(30, m.marginsMm.left)),
          right: Math.min(20, Math.max(15, m.marginsMm.right))
        } : p.marginsMm
      };
      if (lastAnalysis.draft.cv && !p.defaultSignerRole) p.defaultSignerRole = lastAnalysis.draft.cv;
      if (lastAnalysis.draft.ten && !p.defaultSignerName) p.defaultSignerName = lastAnalysis.draft.ten;
      saveProfiles();
      renderOptTab();
      render();
      msg(`Đã học thói quen định dạng loại "${t}" (chuẩn hóa trong khung NĐ 30/2020) vào hồ sơ "${p.name}".`);
    };

    const toRev = q('#opt-to-review');
    if (toRev && lastAnalysis) toRev.onclick = () => {
      const txt = (lastAnalysis.draft.cc ? lastAnalysis.draft.cc + '\n' : '') + lastAnalysis.draft.nd;
      q('#rs').value = txt;
      nav('ra');
      if (typeof window._vtsSetExternalReview === 'function') window._vtsSetExternalReview(txt, lastAnalysis.fileName || 'Văn bản từ Tối ưu file');
      else runCheck(txt);
    };
  }

  function applyOcrResultToOpt(text, fileName) {
    const rawLines = String(text || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (!rawLines.length) {
      msg('Không trích xuất được nội dung văn bản từ bản scan.');
      return;
    }
    optUndoSnap = null;
    lastAnalysis = analyzeExtractedData(rawLines, {
      format: 'OCR (Scan cục bộ)',
      fontFamily: null,
      fontSizePt: null,
      lineHeight: null,
      indentCm: null,
      marginsMm: null
    }, fileName || 'ban-scan-ocr.txt');
    renderOptTab();
    msg('Đã quét OCR và phân tích thể thức xong.');
  }

  async function handleFile(file) {
    try {
      const parsed = await parseUploadedFile(file);
      if (parsed && parsed.needOcr) {
        if (window.VtsTools && typeof window.VtsTools.openOcrModal === 'function') {
          msg('Tệp là ảnh hoặc PDF scan không có lớp chữ. Đang mở bộ tiền xử lý & OCR cục bộ...');
          window.VtsTools.openOcrModal(parsed.file, applyOcrResultToOpt);
        } else {
          msg('File là bản scan ảnh. Hãy chọn "Quét OCR bản scan (PDF/Ảnh)".');
        }
        return;
      }
      optUndoSnap = null;
      lastAnalysis = parsed;
      renderOptTab();
      msg('Đã phân tích xong file "' + file.name + '".');
    } catch (e) {
      msg(e.message || 'Không đọc được tệp đã chọn.');
    }
  }

  /* ========================================================================
   * PHẦN 3: NGƯỜI DÙNG ĐÁNH GIÁ TRẢI NGHIỆM (CHỌN SAO + GỢI Ý NHANH)
   * ======================================================================== */
  const RV_KEY = 'vts-reviews-v1';
  const STAR_LABELS = {
    1: '1/5 – Chưa hài lòng, cần khắc phục',
    2: '2/5 – Còn nhiều điểm chưa thuận tiện',
    3: '3/5 – Bình thường, đáp ứng cơ bản',
    4: '4/5 – Tốt, dễ sử dụng',
    5: '5/5 – Rất hài lòng, chuẩn và hữu ích!'
  };
  const DEFAULT_SUGGESTIONS_POS = [
    'Giao diện rõ ràng, dễ thao tác',
    'Đúng thể thức NĐ 30/2020 & HD 05-HD/VPTW',
    'Xuất file Word (.docx) nhanh, đúng chuẩn',
    'Mẫu soạn sẵn đầy đủ, tiết kiệm thời gian',
    'Rà soát lỗi thể thức chính xác',
    'Cấu hình đơn vị & danh bạ lãnh đạo rất tiện',
    'Tối ưu hóa file tải lên rất hữu ích'
  ];
  const DEFAULT_SUGGESTIONS_IMP = [
    'Cần thêm mẫu văn bản chuyên ngành',
    'Cần tối ưu thêm căn lề khi xuất Word',
    'Cấu hình đơn vị cần trực quan hơn',
    'Cần hướng dẫn sử dụng chi tiết hơn',
    'Rà soát cần bắt thêm lỗi chính tả',
    'Muốn đồng bộ dữ liệu giữa nhiều máy'
  ];
  let SUGGESTIONS_POS = [...DEFAULT_SUGGESTIONS_POS];
  let SUGGESTIONS_IMP = [...DEFAULT_SUGGESTIONS_IMP];
  window.VTS_REVIEW_DEFAULTS = { pos: [...DEFAULT_SUGGESTIONS_POS], imp: [...DEFAULT_SUGGESTIONS_IMP] };
  window._vtsApplyReviewTags = function (tags) {
    if (tags && typeof tags === 'object') {
      SUGGESTIONS_POS = Array.isArray(tags.pos) && tags.pos.length ? tags.pos : [...DEFAULT_SUGGESTIONS_POS];
      SUGGESTIONS_IMP = Array.isArray(tags.imp) && tags.imp.length ? tags.imp : [...DEFAULT_SUGGESTIONS_IMP];
    } else {
      SUGGESTIONS_POS = [...DEFAULT_SUGGESTIONS_POS];
      SUGGESTIONS_IMP = [...DEFAULT_SUGGESTIONS_IMP];
    }
    if (typeof renderDgTab === 'function') renderDgTab();
  };

  const VS_KEY = 'vts-visits-v1';
  let visitCount = Number(ls.g(VS_KEY, 0)) || 0;
  let rvState = { stars: 5, hover: 0, tags: new Set(), note: '' };
  let reviews = ls.g(RV_KEY, []);

  async function syncVisits() {
    const visited = sessionStorage.getItem('vts-visited-v1');
    if (!visited) {
      sessionStorage.setItem('vts-visited-v1', '1');
      visitCount += 1;
      ls.s(VS_KEY, visitCount);
    }
    try {
      const r = await fetch('/api/visits', {
        method: visited ? 'GET' : 'POST',
        headers: { Accept: 'application/json' }
      });
      const ct = r.headers.get('content-type') || '';
      if (r.ok && ct.includes('application/json')) {
        const d = await r.json();
        if (d && Number.isFinite(Number(d.visits))) {
          visitCount = Math.max(visitCount, Number(d.visits));
          ls.s(VS_KEY, visitCount);
          if (q('#dg.on')) renderDgTab();
        }
      }
    } catch (_) {}
  }

  async function syncServerReviews() {
    try {
      const r = await fetch('/api/reviews', { headers: { Accept: 'application/json' } });
      const ct = r.headers.get('content-type') || '';
      if (r.ok && ct.includes('application/json')) {
        const list = await r.json();
        if (Array.isArray(list) && list.length) {
          const seen = new Set(reviews.map(x => x.id));
          list.forEach(x => { if (x && x.id && !seen.has(x.id)) reviews.push(x); });
          reviews.sort((a, b) => b.ts - a.ts);
          ls.s(RV_KEY, reviews.slice(0, 100));
          if (q('#dg.on')) renderDgTab();
        }
      }
    } catch (_) {
      /* Bỏ qua nếu chạy trên static host không có API */
    }
  }

  function renderDgTab() {
    const el = q('#dg');
    if (!el) return;
    const chips = rvState.stars >= 4
      ? [...SUGGESTIONS_POS, ...SUGGESTIONS_IMP]
      : [...SUGGESTIONS_IMP, ...SUGGESTIONS_POS];

    const total = reviews.length;
    const avg = total ? (reviews.reduce((s, r) => s + r.stars, 0) / total).toFixed(1) : '—';
    const counts = [5, 4, 3, 2, 1].map(st => reviews.filter(r => r.stars === st).length);

    el.innerHTML = `<div class="dg-grid">
      <div class="card">
        <b>Đánh giá trải nghiệm của bạn</b>
        <label style="margin-top:8px">1. Mức độ hài lòng</label>
        <div class="stars" id="dg-stars" style="margin:4px 0">
          ${[1, 2, 3, 4, 5].map(i => `<button type="button" class="star-btn${i <= (rvState.hover || rvState.stars) ? ' on' : ''}" data-s="${i}" title="${i} sao">★</button>`).join('')}
        </div>
        <div id="dg-star-lbl" style="font-weight:600;color:var(--pr);margin-bottom:6px">${STAR_LABELS[rvState.stars]}</div>

        <label style="margin-top:6px">2. Chọn nhanh nhận xét gợi ý (có thể chọn nhiều)</label>
        <div class="chips" id="dg-chips">
          ${chips.map(c => `<button type="button" class="chip${rvState.tags.has(c) ? ' on' : ''}" data-c="${at(c)}">${esc(c)}</button>`).join('')}
        </div>

        <label style="margin-top:6px">3. Góp ý thêm (tùy chọn – không bắt buộc)</label>
        <input id="dg-note" maxlength="500" value="${at(rvState.note)}">
        <div class="bar" style="margin-top:12px">
          <button type="button" class="btn p" id="dg-submit">Gửi đánh giá</button>
          <button type="button" class="btn" id="dg-reset">Làm lại</button>
        </div>
        <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--bd);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
          <span class="mu" style="font-size:12.5px">Cần báo lỗi chi tiết hoặc gửi phản hồi qua biểu mẫu / mã QR?</span>
          <button type="button" class="btn" id="dg-go-gy">💬 Mở mục Góp ý</button>
        </div>
      </div>

      <div class="card">
        <b>Thống kê & Lịch sử đánh giá</b>
        <div class="kpi-row">
          <div class="kpi"><span class="mu">Điểm trung bình</span><b>${avg} / 5 ★</b></div>
          <div class="kpi"><span class="mu">Tổng lượt đánh giá</span><b>${total} lượt</b></div>
          <div class="kpi"><span class="mu">Lượt truy cập</span><b>${visitCount.toLocaleString('vi-VN')} lượt</b></div>
        </div>
        <div style="margin:10px 0">
          ${[5, 4, 3, 2, 1].map((st, idx) => {
            const pct = total ? Math.round((counts[idx] / total) * 100) : 0;
            return `<div class="rbar"><span style="width:42px">${st} sao</span><div class="rbar-track"><div class="rbar-fill" style="width:${pct}%"></div></div><span class="mu" style="width:38px;text-align:right">${counts[idx]}</span></div>`;
          }).join('')}
        </div>
        <b style="display:block;margin:12px 0 6px">Các đánh giá gần đây</b>
        <div id="dg-list">
          ${total ? reviews.slice(0, 20).map(r => `
            <div class="it ok">
              <div style="display:flex;justify-content:space-between;gap:8px">
                <b style="color:#d97706">${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</b>
                <span class="mu" style="font-size:12px">${new Date(r.ts).toLocaleString('vi-VN')}</span>
              </div>
              ${r.tags && r.tags.length ? `<div class="chips" style="margin:6px 0">${r.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''}
              ${r.note ? `<div>${esc(r.note)}</div>` : ''}
            </div>`).join('') : '<p class="mu">Chưa có đánh giá nào. Hãy là người đầu tiên gửi đánh giá!</p>'}
        </div>
      </div>
    </div>`;

    bindDgEvents();
  }

  function bindDgEvents() {
    qa('#dg-stars .star-btn').forEach(b => {
      const val = Number(b.dataset.s);
      b.onmouseenter = () => {
        rvState.hover = val;
        qa('#dg-stars .star-btn').forEach(x => x.classList.toggle('hv', Number(x.dataset.s) <= val));
      };
      b.onmouseleave = () => {
        rvState.hover = 0;
        qa('#dg-stars .star-btn').forEach(x => x.classList.remove('hv'));
      };
      b.onclick = () => {
        rvState.stars = val;
        renderDgTab();
      };
    });

    qa('#dg-chips .chip').forEach(c => {
      c.onclick = () => {
        const txt = c.dataset.c;
        if (rvState.tags.has(txt)) rvState.tags.delete(txt);
        else rvState.tags.add(txt);
        c.classList.toggle('on');
      };
    });

    const noteEl = q('#dg-note');
    if (noteEl) noteEl.oninput = () => { rvState.note = noteEl.value; };

    const resetBtn = q('#dg-reset');
    if (resetBtn) resetBtn.onclick = () => {
      rvState = { stars: 5, hover: 0, tags: new Set(), note: '' };
      renderDgTab();
    };

    const subBtn = q('#dg-submit');
    if (subBtn) subBtn.onclick = async () => {
      const entry = {
        id: 'rv-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        stars: rvState.stars,
        tags: [...rvState.tags],
        note: (rvState.note || '').trim(),
        ts: Date.now()
      };
      reviews.unshift(entry);
      ls.s(RV_KEY, reviews.slice(0, 100));
      try {
        await fetch('/api/reviews', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(entry)
        });
      } catch (_) {}
      rvState = { stars: 5, hover: 0, tags: new Set(), note: '' };
      renderDgTab();
      msg('Cảm ơn bạn đã gửi đánh giá trải nghiệm!');
    };

    const goGyBtn = q('#dg-go-gy');
    if (goGyBtn) goGyBtn.onclick = () => {
      nav('gy');
      renderGyTab();
    };
  }

  /* ========================================================================
   * PHẦN 4B: GÓP Ý & BÁO LỖI QUA BIỂU MẪU TRỰC TUYẾN & MÃ QR (#gy)
   * ======================================================================== */
  const FEEDBACK_OWNER_CONFIG = {
    formUrl: '',
    qrImageUrl: '',
    title: 'Góp ý & Báo lỗi Văn thư số Đà Nẵng',
    note: 'Gửi phản hồi trực tiếp qua biểu mẫu trực tuyến hoặc quét mã QR bằng điện thoại. Phần cấu hình đường dẫn và mã QR chỉ dành cho chủ sở hữu hệ thống.'
  };
  let fbCfg = { ...FEEDBACK_OWNER_CONFIG, claimed: false };
  let fbOwnerToken = '';

  function generateQrSvg(text) {
    const bytes = new TextEncoder().encode(String(text || ''));
    const SPECS = {
      1: [16, 10, 1, 16, 0, 0, []],
      2: [28, 16, 1, 28, 0, 0, [6, 18]],
      3: [44, 26, 1, 44, 0, 0, [6, 22]],
      4: [64, 18, 2, 32, 0, 0, [6, 26]],
      5: [86, 24, 2, 43, 0, 0, [6, 30]],
      6: [108, 16, 4, 27, 0, 0, [6, 34]],
      7: [124, 18, 4, 31, 0, 0, [6, 22, 38]],
      8: [154, 22, 2, 38, 2, 39, [6, 24, 42]],
      9: [182, 22, 3, 36, 2, 37, [6, 26, 46]],
      10: [216, 26, 4, 43, 1, 44, [6, 28, 50]]
    };
    let ver = 1;
    while (ver <= 10) {
      const capBits = SPECS[ver][0] * 8;
      const hdrBits = 4 + (ver <= 9 ? 8 : 16);
      if (hdrBits + bytes.length * 8 <= capBits) break;
      ver++;
    }
    if (ver > 10) return '';
    const [dataCap, ecLen, b1Cnt, b1Len, b2Cnt, b2Len, alignPos] = SPECS[ver];

    const bits = [];
    const pushBits = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    pushBits(4, 4);
    pushBits(bytes.length, ver <= 9 ? 8 : 16);
    for (const b of bytes) pushBits(b, 8);
    const maxBits = dataCap * 8;
    const term = Math.min(4, maxBits - bits.length);
    for (let i = 0; i < term; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    const dataCw = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
      dataCw.push(byte);
    }
    const padBytes = [0xec, 0x11];
    let pIdx = 0;
    while (dataCw.length < dataCap) dataCw.push(padBytes[pIdx++ % 2]);

    const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
    for (let i = 0, x = 1; i < 255; i++) {
      EXP[i] = x; EXP[i + 255] = x; LOG[x] = i;
      x = (x << 1) ^ (x & 128 ? 0x11d : 0);
    }
    const gfMul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
    let gen = [1];
    for (let i = 0; i < ecLen; i++) {
      const next = new Array(gen.length + 1).fill(0);
      const r = EXP[i];
      for (let j = 0; j < gen.length; j++) {
        next[j] ^= gen[j];
        next[j + 1] ^= gfMul(gen[j], r);
      }
      gen = next;
    }
    const rsEncode = block => {
      const rem = new Uint8Array(block.length + ecLen);
      rem.set(block);
      for (let i = 0; i < block.length; i++) {
        const coef = rem[i];
        if (!coef) continue;
        for (let j = 0; j < gen.length; j++) rem[i + j] ^= gfMul(gen[j], coef);
      }
      return Array.from(rem.slice(block.length));
    };

    const dataBlocks = [], ecBlocks = [];
    let off = 0;
    for (let i = 0; i < b1Cnt; i++) {
      const blk = dataCw.slice(off, off + b1Len);
      off += b1Len;
      dataBlocks.push(blk);
      ecBlocks.push(rsEncode(blk));
    }
    for (let i = 0; i < b2Cnt; i++) {
      const blk = dataCw.slice(off, off + b2Len);
      off += b2Len;
      dataBlocks.push(blk);
      ecBlocks.push(rsEncode(blk));
    }
    const finalCw = [];
    const maxDataLen = Math.max(b1Len, b2Len || 0);
    for (let i = 0; i < maxDataLen; i++) {
      for (const blk of dataBlocks) if (i < blk.length) finalCw.push(blk[i]);
    }
    for (let i = 0; i < ecLen; i++) {
      for (const blk of ecBlocks) finalCw.push(blk[i]);
    }

    const size = ver * 4 + 17;
    const mat = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));
    const setF = (r, c, v) => {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        mat[r][c] = v ? 1 : 0;
        isFunc[r][c] = 1;
      }
    };
    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const on = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6 &&
            (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setF(r0 + dr, c0 + dc, on ? 1 : 0);
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (let i = 8; i < size - 8; i++) {
      setF(6, i, i % 2 === 0 ? 1 : 0);
      setF(i, 6, i % 2 === 0 ? 1 : 0);
    }
    for (const r of alignPos) {
      for (const c of alignPos) {
        if ((r === 6 && c === 6) || (r === 6 && c === size - 7) || (r === size - 7 && c === 6)) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const on = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
            setF(r + dr, c + dc, on ? 1 : 0);
          }
        }
      }
    }
    for (let i = 0; i < 9; i++) {
      if (i !== 6) { setF(8, i, 0); setF(i, 8, 0); }
    }
    for (let i = size - 8; i < size; i++) setF(8, i, 0);
    for (let i = size - 7; i < size; i++) setF(i, 8, 0);
    setF(4 * ver + 9, 8, 1);

    const VERSION_BITS = { 7: 0x07c94, 8: 0x085bc, 9: 0x09a99, 10: 0x0a4d3 };
    if (ver >= 7) {
      const vb = VERSION_BITS[ver];
      for (let i = 0; i < 18; i++) {
        const bit = (vb >>> i) & 1;
        const r = Math.floor(i / 3), c = size - 11 + (i % 3);
        setF(r, c, bit);
        setF(c, r, bit);
      }
    }

    const dataBits = [];
    for (const cw of finalCw) for (let b = 7; b >= 0; b--) dataBits.push((cw >>> b) & 1);
    let bitIdx = 0;
    for (let col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col = 5;
      const up = ((size - 1 - col) >> 1) % 2 === 0;
      for (let step = 0; step < size; step++) {
        const r = up ? size - 1 - step : step;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (!isFunc[r][c]) mat[r][c] = bitIdx < dataBits.length ? dataBits[bitIdx++] : 0;
        }
      }
    }

    const FORMAT_M = [0x5412, 0x5125, 0x5e7c, 0x5b4b, 0x45f9, 0x40ce, 0x4f97, 0x4aa0];
    const maskFn = [
      (r, c) => (r + c) % 2 === 0,
      (r) => r % 2 === 0,
      (_r, c) => c % 3 === 0,
      (r, c) => (r + c) % 3 === 0,
      (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
      (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
      (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
      (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
    ];
    const applyMaskAndFormat = m => {
      const g = mat.map((row, r) => row.map((v, c) => (!isFunc[r][c] && maskFn[m](r, c) ? v ^ 1 : v)));
      const fmt = FORMAT_M[m];
      for (let i = 0; i < 6; i++) g[8][i] = (fmt >>> (14 - i)) & 1;
      g[8][7] = (fmt >>> 8) & 1;
      g[8][8] = (fmt >>> 7) & 1;
      g[7][8] = (fmt >>> 6) & 1;
      for (let i = 0; i < 6; i++) g[5 - i][8] = (fmt >>> i) & 1;
      for (let i = 0; i < 7; i++) g[size - 1 - i][8] = (fmt >>> (14 - i)) & 1;
      for (let i = 0; i < 8; i++) g[8][size - 8 + i] = (fmt >>> (7 - i)) & 1;
      return g;
    };
    const penalty = g => {
      let p = 0;
      for (let r = 0; r < size; r++) {
        let run = 1;
        for (let c = 1; c < size; c++) {
          if (g[r][c] === g[r][c - 1]) run++;
          else { if (run >= 5) p += run - 2; run = 1; }
        }
        if (run >= 5) p += run - 2;
      }
      for (let c = 0; c < size; c++) {
        let run = 1;
        for (let r = 1; r < size; r++) {
          if (g[r][c] === g[r - 1][c]) run++;
          else { if (run >= 5) p += run - 2; run = 1; }
        }
        if (run >= 5) p += run - 2;
      }
      for (let r = 0; r < size - 1; r++) {
        for (let c = 0; c < size - 1; c++) {
          const s = g[r][c] + g[r][c + 1] + g[r + 1][c] + g[r + 1][c + 1];
          if (s === 0 || s === 4) p += 3;
        }
      }
      return p;
    };

    let bestGrid = null, bestScore = Infinity;
    for (let m = 0; m < 8; m++) {
      const g = applyMaskAndFormat(m);
      const sc = penalty(g);
      if (sc < bestScore) { bestScore = sc; bestGrid = g; }
    }

    const qz = 2;
    const dim = size + qz * 2;
    const rects = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (bestGrid[r][c]) rects.push(`<rect x="${c + qz}" y="${r + qz}" width="1" height="1"/>`);
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" shape-rendering="crispEdges" role="img" aria-label="Mã QR biểu mẫu góp ý"><rect width="${dim}" height="${dim}" fill="#ffffff"/><g fill="#0f172a">${rects.join('')}</g></svg>`;
  }

  function safeHttpUrl(u) {
    const s = String(u || '').trim();
    if (!s) return '';
    try {
      const p = new URL(s);
      if (p.protocol === 'https:' || p.protocol === 'http:') return p.href;
    } catch (_) {}
    return '';
  }

  function safeQrSrc(u) {
    const s = String(u || '').trim();
    if (!s) return '';
    if (/^\/icons\/[A-Za-z0-9_.-]+$/.test(s)) return s;
    if (/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/i.test(s)) return s;
    return safeHttpUrl(s);
  }

  function openFeedbackOwnerModal() {
    const ov = q('#vts-modal');
    if (!ov) return;
    const drawModal = (statusTxt, isOk) => {
      const passLbl = fbCfg.claimed
        ? 'Mã xác thực chủ sở hữu (OWNER_PASSCODE)'
        : 'Thiết lập mã chủ sở hữu lần đầu (tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt)';
      ov.innerHTML = `<div class="vts-dlg" style="width:min(520px,100%);max-height:90vh;overflow-y:auto" role="dialog" aria-modal="true">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">
          <h3 style="margin:0">🔐 Cấu hình Link &amp; Mã QR Góp ý (Chủ sở hữu)</h3>
          <button type="button" class="btn" id="fb-modal-close" style="padding:4px 10px">✕</button>
        </div>
        <p style="margin:0 0 10px;font-size:12.5px">Chỉ chủ sở hữu website mới được phép cập nhật đường dẫn form (Google Forms / Microsoft Forms / cổng góp ý) và hình ảnh mã QR.</p>
        ${!fbOwnerToken ? `
          <label for="fb-owner-pass" style="margin-top:4px">${esc(passLbl)}</label>
          <input type="password" id="fb-owner-pass" autocomplete="current-password" placeholder="Nhập mã chủ sở hữu...">
          <div class="bar" style="margin:10px 0 0;justify-content:flex-end">
            <button type="button" class="btn p" id="fb-auth-submit">Xác nhận mở khóa</button>
          </div>
        ` : `
          <label for="fb-in-title">Tiêu đề khu vực góp ý</label>
          <input type="text" id="fb-in-title" maxlength="140" value="${at(fbCfg.title || '')}" placeholder="Góp ý &amp; Báo lỗi Văn thư số Đà Nẵng">
          <label for="fb-in-url">Đường dẫn biểu mẫu góp ý (https://...)</label>
          <input type="url" id="fb-in-url" maxlength="500" value="${at(fbCfg.formUrl || '')}" placeholder="https://forms.gle/...">
          <label for="fb-in-qr">Link ảnh mã QR tùy chọn (hoặc để trống để tự tạo QR từ Link trên)</label>
          <input type="text" id="fb-in-qr" value="${at(fbCfg.qrImageUrl || '')}" placeholder="/icons/qr-gop-y.png hoặc https://... (để trống = tự sinh QR)">
          <div style="margin-top:6px;display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <input type="file" id="fb-in-qr-file" accept="image/png,image/jpeg,image/webp" style="display:none">
            <button type="button" class="btn" id="fb-pick-qr-file" style="padding:6px 10px;font-size:12px">🖼 Tải ảnh QR từ máy (PNG/JPG)</button>
            <button type="button" class="btn" id="fb-clear-qr" style="padding:6px 10px;font-size:12px">↺ Dùng QR tự động từ link</button>
          </div>
          <label for="fb-in-note">Ghi chú hướng dẫn ngắn</label>
          <textarea id="fb-in-note" rows="2" maxlength="300" placeholder="Quét mã QR hoặc bấm nút bên dưới để gửi góp ý trực tiếp...">${esc(fbCfg.note || '')}</textarea>
          <div class="bar" style="margin:12px 0 0;justify-content:space-between">
            <button type="button" class="btn" id="fb-owner-logout">Khóa lại</button>
            <button type="button" class="btn p" id="fb-save-cfg">💾 Lưu cấu hình Góp ý</button>
          </div>
        `}
        ${statusTxt ? `<div style="margin-top:10px;font-size:12.5px;font-weight:600;color:${isOk ? 'var(--ok)' : 'var(--er)'}">${esc(statusTxt)}</div>` : ''}
      </div>`;

      const close = () => {
        ov.classList.remove('on');
        ov.setAttribute('aria-hidden', 'true');
        ov.innerHTML = '';
      };
      if (q('#fb-modal-close')) q('#fb-modal-close').onclick = close;
      ov.onclick = e => { if (e.target === ov) close(); };

      if (!fbOwnerToken && q('#fb-auth-submit')) {
        const doAuth = async () => {
          const pass = (q('#fb-owner-pass')?.value || '').trim();
          if (!pass) { drawModal('Vui lòng nhập mã chủ sở hữu.', false); return; }
          if (!fbCfg.claimed && (pass.length < 8 || !/[A-Z]/.test(pass) || !/[a-z]/.test(pass) || !/[0-9]/.test(pass) || !/[^A-Za-z0-9\s]/.test(pass))) {
            drawModal('Mật khẩu phải tối thiểu 8 ký tự, bao gồm chữ cái in hoa, chữ cái in thường, số và ký tự đặc biệt.', false);
            return;
          }
          try {
            const r = await fetch('/api/feedback-config', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'auth', passcode: pass })
            });
            const d = await r.json().catch(() => ({}));
            if (!r.ok || !d.token) {
              drawModal(d.error || 'Xác thực không thành công.', false);
              return;
            }
            fbOwnerToken = d.token;
            fbCfg.claimed = true;
            drawModal('Đã mở khóa quyền cấu hình chủ sở hữu.', true);
          } catch (_) {
            drawModal('Không kết nối được máy chủ cấu hình.', false);
          }
        };
        q('#fb-auth-submit').onclick = doAuth;
        if (q('#fb-owner-pass')) {
          q('#fb-owner-pass').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); doAuth(); } };
          setTimeout(() => q('#fb-owner-pass')?.focus(), 20);
        }
      }

      if (fbOwnerToken) {
        if (q('#fb-owner-logout')) q('#fb-owner-logout').onclick = () => {
          fbOwnerToken = '';
          drawModal('Đã khóa phiên quản trị chủ sở hữu.', true);
        };
        if (q('#fb-pick-qr-file') && q('#fb-in-qr-file')) {
          q('#fb-pick-qr-file').onclick = () => q('#fb-in-qr-file').click();
          q('#fb-in-qr-file').onchange = () => {
            const f = q('#fb-in-qr-file').files[0];
            q('#fb-in-qr-file').value = '';
            if (!f) return;
            if (f.size > 160 * 1024) { drawModal('Ảnh QR tối đa 160 KB (hoặc để trống để hệ thống tự sinh QR nét cao).', false); return; }
            const fr = new FileReader();
            fr.onload = () => {
              if (q('#fb-in-qr')) q('#fb-in-qr').value = String(fr.result || '');
            };
            fr.readAsDataURL(f);
          };
        }
        if (q('#fb-clear-qr')) q('#fb-clear-qr').onclick = () => {
          if (q('#fb-in-qr')) q('#fb-in-qr').value = '';
        };
        if (q('#fb-save-cfg')) q('#fb-save-cfg').onclick = async () => {
          const formUrl = (q('#fb-in-url')?.value || '').trim();
          const qrImageUrl = (q('#fb-in-qr')?.value || '').trim();
          const title = (q('#fb-in-title')?.value || '').trim();
          const note = (q('#fb-in-note')?.value || '').trim();
          if (formUrl && !safeHttpUrl(formUrl)) {
            drawModal('Đường dẫn biểu mẫu phải bắt đầu bằng https:// hoặc http://.', false);
            return;
          }
          if (qrImageUrl && !safeQrSrc(qrImageUrl)) {
            drawModal('Ảnh QR phải là URL http/https hợp lệ, /icons/... hoặc ảnh PNG/JPG/WebP.', false);
            return;
          }
          try {
            const r = await fetch('/api/feedback-config', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + fbOwnerToken
              },
              body: JSON.stringify({ formUrl, qrImageUrl, title, note })
            });
            const d = await r.json().catch(() => ({}));
            if (!r.ok) {
              if (r.status === 401) fbOwnerToken = '';
              drawModal(d.error || 'Lưu cấu hình thất bại.', false);
              return;
            }
            if (d.config) fbCfg = { ...fbCfg, ...d.config };
            renderGyTab();
            drawModal('✓ Đã lưu link & mã QR góp ý mới nhất.', true);
          } catch (_) {
            drawModal('Không kết nối được API lưu cấu hình.', false);
          }
        };
      }
    };
    ov.classList.add('on');
    ov.setAttribute('aria-hidden', 'false');
    drawModal('', false);
  }

  function renderGyTab() {
    const el = q('#gy');
    if (!el) return;
    const validForm = safeHttpUrl(fbCfg.formUrl);
    const validQr = safeQrSrc(fbCfg.qrImageUrl);
    const title = fbCfg.title || FEEDBACK_OWNER_CONFIG.title;
    const note = fbCfg.note || FEEDBACK_OWNER_CONFIG.note;

    let qrInner = '<span style="font-size:12.5px;padding:12px">Chưa cấu hình Link / mã QR góp ý.<br><small>Chủ sở hữu cấu hình qua nút quản trị hoặc trang Quản trị hệ thống.</small></span>';
    let qrCap = 'Khu vực hiển thị mã QR góp ý';
    if (validQr) {
      qrInner = `<img src="${at(validQr)}" alt="Mã QR biểu mẫu góp ý">`;
      qrCap = 'Quét mã QR để mở biểu mẫu góp ý';
    } else if (validForm) {
      const svg = generateQrSvg(validForm);
      if (svg) {
        qrInner = svg;
        qrCap = 'Mã QR tự tạo từ đường dẫn biểu mẫu (quét bằng Zalo/Camera)';
      } else {
        qrInner = '<span style="font-size:12px;padding:12px">Đường dẫn quá dài, hãy bấm nút Mở biểu mẫu góp ý.</span>';
      }
    }

    el.innerHTML = `<div class="gy-wrap">
      <div class="card gy-card">
        <div>
          <div style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:rgba(30,58,138,.09);color:var(--pr);font-size:12px;font-weight:700;margin-bottom:10px">
            💬 KÊNH TIẾP NHẬN GÓP Ý &amp; BÁO LỖI CHÍNH THỨC
          </div>
          <h2 style="margin:0 0 6px;font-size:20px">${esc(title)}</h2>
          <p class="mu" style="margin:0 0 12px;font-size:13.5px;line-height:1.5">${esc(note)}</p>
          <div class="it ok" style="margin:0 0 12px;font-size:13px">
            🔒 <b>Biểu mẫu độc lập:</b> Không thu thập nội dung văn bản đang soạn thảo. Nếu gặp lỗi hiển thị, sai lệch thể thức hoặc muốn đề xuất mẫu biểu mới, anh/chị vui lòng mở biểu mẫu góp ý hoặc quét mã QR bên cạnh.
          </div>
          ${validForm ? `<div class="gy-url-pill">Đường dẫn chính thức: ${esc(validForm)}</div>` : ''}
          <div class="bar" style="margin:14px 0 0">
            <a href="${validForm ? at(validForm) : '#gop-y'}" ${validForm ? 'target="_blank" rel="noopener noreferrer"' : 'aria-disabled="true"'} id="fb-open-link" class="btn p${validForm ? '' : ' disabled'}">${validForm ? '📋 Mở biểu mẫu góp ý' : '📋 Chưa gắn đường dẫn góp ý'}</a>
            <button type="button" class="btn" id="fb-owner-open">🔐 Cấu hình Link / QR (Chủ sở hữu)</button>
            <button type="button" class="btn" id="gy-go-dg">★ Quay lại Đánh giá</button>
          </div>
        </div>
        <div class="gy-qr-box">
          <div class="gy-qr-frame" id="fb-qr-frame">${qrInner}</div>
          <div class="mu" style="font-size:12px;font-weight:600">${esc(qrCap)}</div>
        </div>
      </div>
    </div>`;

    const ownerBtn = q('#fb-owner-open');
    if (ownerBtn) ownerBtn.onclick = openFeedbackOwnerModal;
    const backDgBtn = q('#gy-go-dg');
    if (backDgBtn) backDgBtn.onclick = () => { nav('dg'); renderDgTab(); };
    const openLink = q('#fb-open-link');
    if (openLink) openLink.onclick = e => { if (!validForm) e.preventDefault(); };
  }

  async function syncFeedbackConfig() {
    try {
      const r = await fetch('/api/feedback-config', { headers: { Accept: 'application/json' }, cache: 'no-store' });
      if (!r.ok) return;
      const ct = r.headers.get('content-type') || '';
      if (!ct.includes('application/json')) return;
      const d = await r.json();
      if (d && typeof d === 'object') {
        fbCfg = {
          formUrl: d.formUrl || FEEDBACK_OWNER_CONFIG.formUrl || '',
          qrImageUrl: d.qrImageUrl || FEEDBACK_OWNER_CONFIG.qrImageUrl || '',
          title: d.title || FEEDBACK_OWNER_CONFIG.title,
          note: d.note || FEEDBACK_OWNER_CONFIG.note,
          claimed: Boolean(d.claimed),
          hasEnvPasscode: Boolean(d.hasEnvPasscode)
        };
        renderGyTab();
      }
    } catch (_) {}
  }

  /* ========================================================================
   * PHẦN 4: TRỢ LÝ AI BIÊN TẬP & HOÀN THIỆN NỘI DUNG VĂN BẢN (ĐA CÔNG CỤ AI)
   * ======================================================================== */
  const AI_CONNS_KEY = 'vts-ai-conns-v1';
  const AI_OLLAMA_MODEL_KEY = 'vts-ollama-model';
  const AI_PROVIDERS = [
    { id: 'auto', label: 'AI Tự động (ưu tiên sẵn có)', builtIn: true },
    { id: 'ollama', label: 'AI Cục bộ Offline (Ollama)', local: true },
    { id: 'openai', label: 'ChatGPT (OpenAI)', match: /^(?:openai\/)?gpt-4o|^openai\/gpt-4\.1|^gpt-4\.1/i, fallbacks: ['gpt-4o-mini', 'openai/gpt-4o'] },
    { id: 'gemini', label: 'Google Gemini', match: /gemini-2\.5-flash|gemini-2\.0-flash|gemini/i, fallbacks: ['google/gemini-2.5-flash', 'gemini-2.0-flash'] },
    { id: 'claude', label: 'Claude (Anthropic)', match: /claude.*sonnet|claude.*haiku|claude/i, fallbacks: ['claude-sonnet-4', 'anthropic/claude-3-7-sonnet'] },
    { id: 'deepseek', label: 'DeepSeek', match: /deepseek-chat|deepseek/i, fallbacks: ['deepseek-chat', 'deepseek/deepseek-chat'] },
    { id: 'grok', label: 'Grok (xAI)', match: /grok-3|grok/i, fallbacks: ['x-ai/grok-3-mini', 'grok-beta'] },
    { id: 'groq', label: 'Groq (Llama 3.3)', serverOnly: true },
    { id: 'workers_ai', label: 'Cloudflare Workers AI', serverOnly: true }
  ];

  let availableProviders = { free_auto: true };
  let aiConns = ls.g(AI_CONNS_KEY, {});
  let selectedAiProvider = ls.g('vts-ai-prov', 'auto');
  let ollamaModel = ls.g(AI_OLLAMA_MODEL_KEY, 'qwen2.5:7b');
  let cachedPuterModels = null;

  const hasPuter = () => typeof window.puter !== 'undefined' && window.puter && window.puter.auth && window.puter.ai;
  const isPuterSignedIn = () => {
    try { return hasPuter() && Boolean(window.puter.auth.isSignedIn()); } catch (_) { return false; }
  };
  const isToolConnected = id => {
    if (id === 'auto' || id === 'free_auto' || id === 'ollama') return true;
    if (availableProviders[id]) return true;
    return Boolean(aiConns[id]) && isPuterSignedIn();
  };

  function populateProviderSelect(sel) {
    if (!sel) return;
    sel.innerHTML = AI_PROVIDERS
      .filter(p => !p.serverOnly || availableProviders[p.id])
      .map(p => {
        const tag = p.id === 'auto'
          ? ' ✓'
          : p.local
            ? ' (Không cần Internet)'
            : (availableProviders[p.id]
              ? ' ✓ (Máy chủ)'
              : (isToolConnected(p.id) ? ' ✓ (Đã kết nối)' : ' (Chưa kết nối)'));
        return `<option value="${p.id}">${esc(p.label + tag)}</option>`;
      }).join('');
    sel.value = AI_PROVIDERS.some(x => x.id === selectedAiProvider && (!x.serverOnly || availableProviders[x.id]))
      ? selectedAiProvider
      : 'auto';
    sel.onchange = () => {
      selectedAiProvider = sel.value;
      ls.s('vts-ai-prov', selectedAiProvider);
      qa('#ai-provider, #opt-ai-provider').forEach(o => { if (o !== sel) o.value = selectedAiProvider; });
      renderAiConnections();
    };
  }

  function renderAiConnections() {
    const panels = qa('#ai-conn-panel, #opt-ai-conn-panel');
    if (!panels.length) return;
    const id = selectedAiProvider || 'auto';
    if (id === 'auto' || id === 'free_auto') {
      panels.forEach(el => {
        el.innerHTML = `<div class="mu" style="font-size:11.5px;margin-top:4px">AI trực tuyến cần kết nối Internet. Khi cài App dùng Offline không mạng, hãy chọn <b>AI Cục bộ Offline (Ollama)</b>.</div>`;
      });
      return;
    }
    if (id === 'ollama') {
      const html = `<div class="ai-conn-bar" style="flex-direction:column;align-items:stretch;gap:6px">
        <div><b>AI Cục bộ Offline (Ollama)</b> — chạy trực tiếp trên máy tính của bạn (<code>http://localhost:11434</code>), <b>không gửi dữ liệu ra ngoài và dùng được khi mất mạng</b>.</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
          <input class="ollama-model-in" value="${at(ollamaModel)}" placeholder="Tên model (VD: qwen2.5:7b, llama3.2)" style="flex:1;min-width:160px;padding:5px 8px;font-size:12.5px">
          <button type="button" class="btn ollama-test-btn" style="padding:5px 10px;font-size:12px">Kiểm tra Ollama</button>
        </div>
        <div class="mu" style="font-size:11.5px">Nếu chưa cài trên máy: tải Ollama miễn phí tại <i>ollama.com</i>, chạy <code>ollama pull qwen2.5:7b</code> và đặt biến <code>OLLAMA_ORIGINS=*</code> nếu cần.</div>
      </div>`;
      panels.forEach(el => { el.innerHTML = html; });
      qa('.ollama-model-in').forEach(inp => {
        inp.oninput = () => {
          ollamaModel = inp.value.trim() || 'qwen2.5:7b';
          ls.s(AI_OLLAMA_MODEL_KEY, ollamaModel);
          qa('.ollama-model-in').forEach(o => { if (o !== inp) o.value = inp.value; });
        };
      });
      qa('.ollama-test-btn').forEach(btn => {
        btn.onclick = async () => {
          btn.disabled = true;
          try {
            const r = await fetch('http://localhost:11434/api/tags');
            if (!r.ok) throw new Error('Ollama trả mã ' + r.status);
            const d = await r.json();
            const names = Array.isArray(d?.models) ? d.models.map(m => m.name).filter(Boolean) : [];
            if (names.length && !names.includes(ollamaModel)) {
              ollamaModel = names[0];
              ls.s(AI_OLLAMA_MODEL_KEY, ollamaModel);
              qa('.ollama-model-in').forEach(o => { o.value = ollamaModel; });
            }
            msg(names.length ? `Đã kết nối Ollama Offline (${names.length} model: ${names.slice(0, 3).join(', ')}).` : 'Ollama đã bật nhưng chưa tải model nào (chạy: ollama pull qwen2.5:7b).');
          } catch (_) {
            msg('Không kết nối được Ollama tại http://localhost:11434. Hãy bật Ollama trên máy tính của bạn.');
          } finally {
            btn.disabled = false;
          }
        };
      });
      return;
    }
    const tool = AI_PROVIDERS.find(x => x.id === id);
    const label = tool ? tool.label : id;
    const onServer = Boolean(availableProviders[id]);
    const connected = onServer || (Boolean(aiConns[id]) && isPuterSignedIn());

    const html = connected
      ? `<div class="ai-conn-bar">
           <span><b style="color:var(--ok)">✓ Đã kết nối ${esc(label)}</b>${onServer ? ' (qua máy chủ)' : ' — sẵn sàng biên tập'}</span>
           ${!onServer ? `<button type="button" class="btn" data-ai-disc="${esc(id)}" style="padding:4px 10px;font-size:12px">Ngắt kết nối</button>` : ''}
         </div>`
      : `<div class="ai-conn-bar need">
           <span><b>${esc(label)}</b> chưa kết nối${aiConns[id] && !isPuterSignedIn() ? ' (cần đăng nhập lại)' : ''}.</span>
           <button type="button" class="btn p" data-ai-conn="${esc(id)}" style="padding:5px 12px;font-size:12.5px">Kết nối ${esc(label)}</button>
         </div>`;

    panels.forEach(el => { el.innerHTML = html; });

    qa('[data-ai-conn]').forEach(b => {
      b.onclick = async () => {
        const cid = b.dataset.aiConn;
        b.disabled = true;
        try {
          await ensurePuterToolConnected(cid);
          selectedAiProvider = cid;
          ls.s('vts-ai-prov', cid);
          populateProviderSelect(q('#ai-provider'));
          populateProviderSelect(q('#opt-ai-provider'));
          renderAiConnections();
          const t = AI_PROVIDERS.find(x => x.id === cid);
          msg(`Đã kết nối ${t ? t.label : cid} để sử dụng trực tiếp cho lần này và các lần sau.`);
        } catch (e) {
          msg(e.message || 'Chưa hoàn tất kết nối công cụ AI.');
        } finally {
          b.disabled = false;
        }
      };
    });

    qa('[data-ai-disc]').forEach(b => {
      b.onclick = () => {
        const did = b.dataset.aiDisc;
        delete aiConns[did];
        ls.s(AI_CONNS_KEY, aiConns);
        populateProviderSelect(q('#ai-provider'));
        populateProviderSelect(q('#opt-ai-provider'));
        renderAiConnections();
        msg('Đã ngắt kết nối công cụ AI.');
      };
    });
  }

  async function ensurePuterToolConnected(id) {
    if (!hasPuter() && window._vtsLoadExt) {
      try { await window._vtsLoadExt('puter', 'https://js.puter.com/v2/'); } catch (_) {}
    }
    if (!hasPuter()) {
      throw new Error('Không tải được trình kết nối AI (js.puter.com). Hãy kiểm tra kết nối mạng hoặc tắt trình chặn script.');
    }
    if (!isPuterSignedIn()) {
      await window.puter.auth.signIn();
    }
    if (!isPuterSignedIn()) {
      throw new Error('Bạn chưa hoàn tất đăng nhập kết nối AI.');
    }
    aiConns[id] = true;
    ls.s(AI_CONNS_KEY, aiConns);
  }

  async function detectAiProviders() {
    try {
      const resp = await fetch('/api/ai/polish', { headers: { Accept: 'application/json' } });
      const ct = resp.headers.get('content-type') || '';
      if (resp.ok && ct.includes('application/json')) {
        const d = await resp.json();
        if (d && d.providers) {
          availableProviders = d.providers;
          populateProviderSelect(q('#ai-provider'));
          populateProviderSelect(q('#opt-ai-provider'));
          renderAiConnections();
        }
      }
    } catch (_) {}
  }

  function buildClientPrompts({ mode = 'nn', docType = 'KH', docTypeName = 'Kế hoạch', orgName = '', editStyle = 'polish', rawInfo = '', currentDraft = {}, strictSources = false, sources = [], userPrompt = '', redactPII = false }) {
    const isState = mode !== 'dang';
    const piiRule = redactPII
      ? 'BẢO MẬT ĐỊNH DANH: Dữ liệu đã được ẩn/khử định danh thành các thẻ như [CCCD_1], [SĐT_1], [EMAIL_1], [STK_1], [MST_1], [NGÀY_SINH_1]. Hãy GIỮ NGUYÊN các thẻ này đúng nguyên văn trong kết quả.'
      : '';

    if (strictSources && Array.isArray(sources) && sources.length > 0) {
      const sourceBlocks = sources
        .map((s, idx) => `--- [Nguồn ${idx + 1}: ${String(s.title || `Tài liệu ${idx + 1}`).trim()}] ---\n${String(s.content || '').trim()}`)
        .join('\n\n');

      const systemInstruction = [
        'Bạn là chuyên gia văn thư - lưu trữ và tổng hợp báo cáo hành chính Việt Nam theo mô hình tài liệu khép kín, am hiểu Nghị định 30/2020/NĐ-CP (Khối Chính quyền) và Hướng dẫn 05-HD/VPTW (Khối Đảng).',
        `Chế độ hiện tại: ${isState ? "Khối Chính quyền (NĐ 30/2020/NĐ-CP) - BẮT BUỘC viết 'Ủy'/'ủy'." : "Khối Đảng (HD 05-HD/VPTW) - BẮT BUỘC viết 'Uỷ'/'uỷ', trích yếu viết thường chữ cái đầu."}`,
        `Loại văn bản mục tiêu: ${docTypeName} (mã ${docType}).`,
        orgName ? `Cơ quan ban hành: ${orgName}.` : '',
        piiRule,
        'NGUYÊN TẮC BẢO MẬT & BÁM SÁT NGUỒN TUYỆT ĐỐI:',
        '1. CHỈ ĐƯỢC PHÉP đọc, tổng hợp, trích xuất dữ liệu từ danh sách CÁC NGUỒN TÀI LIỆU do người dùng cung cấp bên dưới.',
        '2. TUYỆT ĐỐI KHÔNG tự bịa đặt, suy diễn số liệu, ngày tháng, tên người, tên đơn vị, văn bản quy phạm hoặc sự kiện không có trong các nguồn đã cấp.',
        "3. Nếu yêu cầu của người dùng hỏi về chi tiết không có trong nguồn, phải ghi rõ '(Chưa có dữ liệu trong nguồn tài liệu đã cung cấp)' hoặc dùng '…' thay vì tự điền.",
        "4. Trong phần 'nd': trình bày đúng bố cục thể thức của loại văn bản đang chọn; không đưa Quốc hiệu, Số ký hiệu, Nơi nhận, Chữ ký vào 'nd'; kết thúc 'nd' bằng './.'. Gắn tham chiếu [Nguồn 1], [Nguồn 2] ở các ý trích xuất để người soạn dễ đối chiếu.",
        "5. Trong phần 'cc': chỉ liệt kê các căn cứ thực sự xuất hiện trong nguồn tài liệu (mỗi dòng kết thúc ';' hoặc '.' nếu là 'Theo đề nghị...').",
        '6. Trả về duy nhất JSON hợp lệ gồm 4 khóa: ty (string), cc (string[]), nd (string), summary (string - nêu rõ đã trích từ những [Nguồn X] nào và lưu ý nếu có mục thiếu dữ liệu trong nguồn).'
      ].filter(Boolean).join('\n');

      const contents = [
        '=== KHO NGUỒN TÀI LIỆU ĐƯỢC PHÉP SỬ DỤNG ===',
        sourceBlocks,
        '=== YÊU CẦU SOẠN THẢO / BÁO CÁO CỦA NGƯỜI DÙNG ===',
        String(userPrompt || rawInfo || `Hãy tổng hợp và soạn thảo ${docTypeName} chỉ dựa trên các nguồn tài liệu trên.`).trim()
      ].join('\n\n');

      return { systemInstruction, contents };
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
    if (rawInfo && rawInfo.trim()) parts.push('=== THÔNG TIN GỐC ===\n' + rawInfo.trim());
    if (currentDraft && (currentDraft.ty || currentDraft.cc || currentDraft.nd)) {
      parts.push(
        '=== BẢN NHÁP HIỆN CÓ ===\n' +
          (currentDraft.ty ? `Trích yếu: ${currentDraft.ty}\n` : '') +
          (currentDraft.cc ? `Căn cứ:\n${currentDraft.cc}\n` : '') +
          (currentDraft.nd ? `Nội dung:\n${currentDraft.nd}` : '')
      );
    }
    if (!parts.length) parts.push(`Hãy gợi ý nội dung mẫu hoàn chỉnh cho loại văn bản ${docTypeName}.`);

    return { systemInstruction, contents: parts.join('\n\n') };
  }

  function parseAiRawOutput(raw, providerLabel) {
    let text = '';
    if (typeof raw === 'string') text = raw;
    else if (raw && raw.message && typeof raw.message.content === 'string') text = raw.message.content;
    else if (raw && raw.message && Array.isArray(raw.message.content)) {
      text = raw.message.content.map(x => (typeof x === 'string' ? x : (x?.text || ''))).join('');
    } else if (raw && typeof raw.text === 'string') text = raw.text;
    else text = String(raw || '');

    const s = text.trim();
    const fenced = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const candidate = (fenced ? fenced[1] : s).trim();
    const jsonSlice = candidate.match(/\{[\s\S]*\}/);
    if (jsonSlice) {
      try {
        const obj = JSON.parse(jsonSlice[0]);
        if (obj && (typeof obj.nd === 'string' || typeof obj.ty === 'string')) {
          let ndOut = String(obj.nd || '').trim();
          if (ndOut.endsWith('.') && !ndOut.endsWith('..') && !ndOut.endsWith('./.')) ndOut = ndOut.slice(0, -1) + './.';
          return {
            ty: String(obj.ty || '').trim(),
            cc: Array.isArray(obj.cc) ? obj.cc.map(x => String(x).trim()).filter(Boolean) : [],
            nd: ndOut,
            summary: String(obj.summary || '').trim(),
            provider: providerLabel
          };
        }
      } catch (_) {}
    }
    let ty = '', cc = [], nd = s;
    const tyM = s.match(/(?:^|\n)\s*(?:Trích yếu|V\/v)\s*:\s*(.+)/i);
    if (tyM) ty = tyM[1].trim();
    const ndIdx = s.search(/(?:^|\n)\s*Nội dung(?:\s+văn bản)?\s*:/i);
    const ccIdx = s.search(/(?:^|\n)\s*Căn cứ(?:\s+ban hành)?\s*:/i);
    if (ndIdx >= 0) {
      nd = s.slice(ndIdx).replace(/^\s*Nội dung(?:\s+văn bản)?\s*:\s*/i, '').trim();
      if (ccIdx >= 0 && ccIdx < ndIdx) {
        cc = s.slice(ccIdx, ndIdx).replace(/^\s*Căn cứ(?:\s+ban hành)?\s*:\s*/i, '').split('\n').map(x => x.trim()).filter(Boolean);
      }
    }
    if (nd.endsWith('.') && !nd.endsWith('..') && !nd.endsWith('./.')) nd = nd.slice(0, -1) + './.';
    return { ty, cc, nd, summary: '', provider: providerLabel };
  }

  async function resolvePuterModelCandidates(providerId) {
    const tool = AI_PROVIDERS.find(x => x.id === providerId);
    const fallbacks = tool?.fallbacks || ['gpt-4o-mini'];
    try {
      if (!cachedPuterModels && window.puter.ai.listModels) {
        const list = await window.puter.ai.listModels();
        if (Array.isArray(list)) {
          cachedPuterModels = list.map(m => (typeof m === 'string' ? m : (m?.id || m?.name || ''))).filter(Boolean);
        }
      }
      if (cachedPuterModels && tool?.match) {
        const matched = cachedPuterModels.filter(m => tool.match.test(m)).slice(0, 3);
        if (matched.length) return [...new Set([...matched, ...fallbacks])];
      }
    } catch (_) {}
    return fallbacks;
  }

  async function callPuterAi(providerId, payload) {
    await ensurePuterToolConnected(providerId);
    const { systemInstruction, contents } = buildClientPrompts(payload);
    const models = await resolvePuterModelCandidates(providerId);
    const tool = AI_PROVIDERS.find(x => x.id === providerId);
    let lastErr = null;
    for (const model of models) {
      try {
        const resp = await window.puter.ai.chat(
          [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: contents }
          ],
          { model }
        );
        return parseAiRawOutput(resp, `${tool ? tool.label : providerId} (${model})`);
      } catch (e) {
        lastErr = e;
      }
    }
    throw new Error(lastErr?.message || `Không thể gọi ${tool ? tool.label : providerId} lúc này.`);
  }

  async function callPollinationsBrowser(payload) {
    const { systemInstruction, contents } = buildClientPrompts(payload);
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
      let errMsg = `AI tự động đang tạm bận (${resp.status}).`;
      try {
        const d = JSON.parse(txt);
        if (d?.error?.code === 'FREE_LIMIT') {
          errMsg = 'AI tự động đang giới hạn 1 lượt mỗi 45 giây. Bạn có thể đợi vài giây hoặc kết nối ChatGPT / Google Gemini / Claude ngay bên dưới để dùng liên tục.';
        } else if (d?.error?.message) errMsg = d.error.message;
      } catch (_) {}
      throw new Error(errMsg);
    }
    return parseAiRawOutput(txt, 'AI Tự động');
  }

  async function callOllamaLocal(payload) {
    const { systemInstruction, contents } = buildClientPrompts(payload);
    const model = ollamaModel || 'qwen2.5:7b';
    let resp;
    try {
      resp = await fetch('http://localhost:11434/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          stream: false,
          format: 'json',
          messages: [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: contents }
          ]
        })
      });
    } catch (_) {
      throw new Error('Không kết nối được Ollama cục bộ tại http://localhost:11434. Hãy mở ứng dụng Ollama trên máy tính (chạy ngoại tuyến) hoặc chuyển sang AI Tự động khi có Internet.');
    }
    if (!resp.ok) {
      const t = await resp.text().catch(() => '');
      throw new Error(`Ollama trả lỗi (${resp.status}): ${t.slice(0, 120) || 'Kiểm tra tên model đang cài.'}`);
    }
    const data = await resp.json();
    const raw = data?.message?.content || data?.response || '';
    return parseAiRawOutput(raw, `Ollama Offline (${model})`);
  }

  function sanitizeAiErr(s) {
    return String(s || 'Không thể xử lý yêu cầu AI.')
      .replace(/\b(AIza[0-9A-Za-z_-]{20,}|sk-[A-Za-z0-9_-]{16,}|gsk_[A-Za-z0-9_-]{16,})\b/g, '[REDACTED_KEY]')
      .slice(0, 320);
  }

  function redactPiiLocal(input, state) {
    let text = String(input || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
    if (!text) return '';
    const c = state.counters;
    const hit = state.hitTypes;
    const put = (key, orig) => {
      state.tokenMap[key] = orig;
      return key;
    };

    text = text.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, m => {
      c.email += 1; hit.add('Email');
      return put(`[EMAIL_${c.email}]`, m);
    });
    text = text.replace(/((?:CCCD|CMND|căn cước(?:\s+công dân)?|chứng minh(?:\s+nhân dân)?|số định danh|hộ chiếu)\s*(?:số|:)?\s*)([A-Z]?\d[\d.\s-]{7,14}\d)/gi, (_m, pre, val) => {
      c.id += 1; hit.add('CCCD/CMND');
      return `${pre}${put(`[CCCD_${c.id}]`, val)}`;
    });
    text = text.replace(/\b0\d{11}\b/g, m => {
      c.id += 1; hit.add('CCCD/CMND');
      return put(`[CCCD_${c.id}]`, m);
    });
    text = text.replace(/((?:STK|số tài khoản|tài khoản(?:\s+ngân hàng)?)\s*(?:số|:)?\s*)(\d[\d.\s-]{6,18}\d)/gi, (_m, pre, val) => {
      c.bank += 1; hit.add('Số tài khoản');
      return `${pre}${put(`[STK_${c.bank}]`, val)}`;
    });
    text = text.replace(/((?:MST|mã số thuế)\s*(?:số|:)?\s*)(\d{10}(?:-\d{3})?)/gi, (_m, pre, val) => {
      c.tax += 1; hit.add('Mã số thuế');
      return `${pre}${put(`[MST_${c.tax}]`, val)}`;
    });
    text = text.replace(/(?:\+84|(?<![\d.])0)(?:3|5|7|8|9|2\d)(?:[.\s-]?\d){7,9}\b/g, m => {
      c.phone += 1; hit.add('SĐT');
      return put(`[SĐT_${c.phone}]`, m);
    });
    text = text.replace(/((?:sinh ngày|ngày sinh)\s*(?::)?\s*)(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4})/gi, (_m, pre, val) => {
      c.dob += 1; hit.add('Ngày sinh');
      return `${pre}${put(`[NGÀY_SINH_${c.dob}]`, val)}`;
    });
    return text;
  }

  function restorePiiLocal(str, tokenMap) {
    if (!str || !tokenMap) return str;
    return String(str).replace(/\[(?:EMAIL|CCCD|STK|MST|SĐT|NGÀY_SINH)_\d+\]/g, k => (k in tokenMap ? tokenMap[k] : k));
  }

  function prepareRedactedPayload(payload) {
    if (payload.redactPII === false) {
      return { cleanPayload: { ...payload, redactPII: false }, tokenMap: {}, redactedCount: 0, redactedTypes: [] };
    }
    const state = {
      counters: { email: 0, phone: 0, id: 0, bank: 0, tax: 0, dob: 0 },
      hitTypes: new Set(),
      tokenMap: {}
    };
    const mask = v => (v ? redactPiiLocal(v, state) : v);
    const cd = payload.currentDraft || {};
    const cleanPayload = {
      ...payload,
      redactPII: true,
      rawInfo: mask(payload.rawInfo || ''),
      userPrompt: mask(payload.userPrompt || ''),
      currentDraft: {
        ty: mask(cd.ty || ''),
        cc: mask(cd.cc || ''),
        nd: mask(cd.nd || '')
      },
      sources: Array.isArray(payload.sources)
        ? payload.sources.map(s => ({ title: s.title, content: mask(s.content || '') }))
        : []
    };
    const c = state.counters;
    const redactedCount = c.email + c.phone + c.id + c.bank + c.tax + c.dob;
    return { cleanPayload, tokenMap: state.tokenMap, redactedCount, redactedTypes: [...state.hitTypes] };
  }

  async function callAiPolish(payload, onStage) {
    const provider = payload.provider || 'auto';
    const providerObj = AI_PROVIDERS.find(p => p.id === provider);
    const providerLabel = providerObj ? providerObj.label : 'AI Tự động';
    const prep = prepareRedactedPayload(payload);
    const sendPayload = prep.cleanPayload;
    const notify = typeof onStage === 'function' ? onStage : () => {};

    if (sendPayload.redactPII) {
      notify({ stage: 'redact', redactedCount: prep.redactedCount, redactedTypes: prep.redactedTypes });
    }
    notify({ stage: 'calling', providerLabel, redactedCount: prep.redactedCount, redactedTypes: prep.redactedTypes });

    const finalize = res => {
      const shouldRestore = payload.restorePII !== false && prep.redactedCount > 0;
      const out = {
        ...res,
        ty: shouldRestore ? restorePiiLocal(res.ty || '', prep.tokenMap) : (res.ty || ''),
        cc: Array.isArray(res.cc) ? res.cc.map(x => (shouldRestore ? restorePiiLocal(x, prep.tokenMap) : x)) : [],
        nd: shouldRestore ? restorePiiLocal(res.nd || '', prep.tokenMap) : (res.nd || ''),
        redactedCount: Math.max(prep.redactedCount, res.redactedCount || 0),
        redactedTypes: prep.redactedTypes.length ? prep.redactedTypes : (res.redactedTypes || []),
        restored: shouldRestore
      };
      notify({
        stage: 'done',
        provider: out.provider || providerLabel,
        redactedCount: out.redactedCount,
        redactedTypes: out.redactedTypes,
        restored: shouldRestore
      });
      return out;
    };

    if (provider === 'ollama') {
      return finalize(await callOllamaLocal(sendPayload));
    }
    const isBrowserPuterTool = ['openai', 'gemini', 'claude', 'deepseek', 'grok'].includes(provider);

    if (isBrowserPuterTool && !availableProviders[provider]) {
      return finalize(await callPuterAi(provider, sendPayload));
    }

    try {
      const resp = await fetch('/api/ai/polish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sendPayload)
      });
      const ct = resp.headers.get('content-type') || '';
      if (resp.ok && ct.includes('application/json')) {
        return finalize(await resp.json());
      }
      const errData = ct.includes('application/json') ? await resp.json().catch(() => null) : null;
      if (provider !== 'auto' && provider !== 'free_auto') {
        throw new Error(sanitizeAiErr(errData?.error || ('Lỗi máy chủ AI (' + resp.status + ').')));
      }
    } catch (err) {
      if (provider !== 'auto' && provider !== 'free_auto') throw err;
    }

    try {
      return finalize(await callPollinationsBrowser(sendPayload));
    } catch (browserErr) {
      const connectedTool = AI_PROVIDERS.find(p => !p.builtIn && !p.serverOnly && isToolConnected(p.id));
      if (connectedTool) {
        return finalize(await callPuterAi(connectedTool.id, sendPayload));
      }
      throw new Error(sanitizeAiErr(browserErr?.message || browserErr));
    }
  }

  async function extractAiSourceFile(file) {
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (ext === 'docx') {
      if (typeof JSZip === 'undefined' && window._vtsLoadExt) {
        await window._vtsLoadExt('JSZip', 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js');
      }
      if (typeof JSZip === 'undefined') throw new Error('Chưa tải được thư viện đọc .docx.');
      const zip = await JSZip.loadAsync(file);
      const docXml = await zip.file('word/document.xml')?.async('string');
      if (!docXml) throw new Error('Tệp .docx không có nội dung văn bản.');
      const xd = new DOMParser().parseFromString(docXml, 'application/xml');
      const lines = [...xd.getElementsByTagName('w:p')]
        .map(p => [...p.getElementsByTagName('w:t')].map(t => t.textContent).join('').replace(/\s+/g, ' ').trim())
        .filter(Boolean);
      return lines.join('\n').slice(0, 40000);
    }
    if (ext === 'pdf' || file.type === 'application/pdf') {
      if (typeof pdfjsLib === 'undefined' && window._vtsLoadExt) {
        await window._vtsLoadExt('pdfjsLib', 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
      }
      if (typeof pdfjsLib === 'undefined') throw new Error('Chưa tải được thư viện đọc PDF.');
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
      const chunks = [];
      for (let pno = 1; pno <= Math.min(pdf.numPages, 40); pno++) {
        const page = await pdf.getPage(pno);
        const tc = await page.getTextContent();
        const txt = tc.items.map(it => it.str || '').join(' ').replace(/\s+/g, ' ').trim();
        if (txt) chunks.push(`[Trang ${pno}] ${txt}`);
      }
      if (!chunks.length) throw new Error('Tệp PDF này là bản scan ảnh chưa có lớp chữ (hãy OCR trước rồi dán văn bản vào nguồn).');
      return chunks.join('\n').slice(0, 40000);
    }
    const rawTxt = await file.text();
    return String(rawTxt || '').trim().slice(0, 40000);
  }

  (function mountAiBoxInEditor() {
    const card = q('#soan .grid .card');
    if (!card) return;
    const ndLabel = [...card.querySelectorAll('label')].find(lb => lb.textContent.includes('Nội dung văn bản'));
    const box = document.createElement('details');
    box.className = 'ai-box';
    box.id = 'ai-box';

    /* Lưu nguồn chỉ trong RAM phiên làm việc (mô hình khép kín, không ghi vào localStorage hay lịch sử) */
    const aiSources = [];
    let aiWorkMode = 'polish'; // 'polish' | 'notebook'
    let showPasteSource = false;

    box.innerHTML = `
      <summary>
        <span>✨ Trợ lý AI soạn thảo &amp; tổng hợp từ nguồn tài liệu</span>
      </summary>
      <div style="margin-top:8px">
        <div class="ai-mode-seg" id="ai-mode-seg">
          <button type="button" class="on" data-aimode="polish">✨ Biên tập câu từ</button>
          <button type="button" data-aimode="notebook">📚 Soạn nội dung theo nguồn</button>
        </div>

        <div id="ai-pane-polish">
          <p class="mu" style="margin:0 0 6px;font-size:12px">Dán thông tin gốc, gạch đầu dòng thô hoặc ý chính cần trình bày. AI sẽ biên tập lại câu từ suôn mượt, cô đọng, bỏ ý trùng lặp và đúng thể thức NĐ 30/2020/NĐ-CP hoặc HD 05-HD/VPTW.</p>
          <label style="margin-top:4px">Thông tin gốc / ghi chú thô (tùy chọn nếu đã có nội dung bên dưới)</label>
          <textarea id="ai-raw" style="min-height:86px" placeholder="VD: Họp giao ban tuần tới sáng thứ Hai lúc 8h tại phòng họp số 2, đánh giá tiến độ chuyển đổi số quý II, các phòng báo cáo kết quả, hoàn thành trước 15/5..."></textarea>
          <div style="margin-top:6px">
            <label style="margin-top:4px">Chế độ biên tập</label>
            <select id="ai-style">
              <option value="polish">Biên tập suôn mượt, bỏ lặp nội dung</option>
              <option value="draft">Hoàn thiện thành văn bản từ ghi chú thô</option>
              <option value="concise">Rút gọn cô đọng, súc tích hơn nữa</option>
            </select>
          </div>
        </div>

        <div id="ai-pane-notebook" style="display:none">
          <div class="ai-priv-note">
            <b>🔒 Bảo mật theo mô hình khép kín:</b>
            Tệp <code>.docx</code>, <code>.pdf</code>, <code>.txt</code> được tách chữ <b>trực tiếp trên trình duyệt</b>, chỉ giữ tạm trong RAM phiên làm việc (không lưu vào lịch sử/máy chủ, không dùng huấn luyện mô hình). AI <b>chỉ được phép đọc các nguồn bên dưới</b> và trích dẫn <code>[Nguồn X]</code> — không tự bịa số liệu ngoài nguồn. Để xử lý hoàn toàn nội bộ không qua Internet, chọn <b>AI Cục bộ Offline (Ollama)</b> bên dưới.
          </div>
          <div class="ai-src-box">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
              <b style="font-size:12.5px">Nguồn tài liệu cung cấp (<span id="ai-src-stat">0 nguồn · 0 ký tự</span>)</b>
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                <input type="file" id="ai-src-files" multiple accept=".docx,.pdf,.txt,.md,.csv" style="display:none">
                <button type="button" class="btn" id="ai-src-upload" style="padding:4px 9px;font-size:12px">+ Tải file (.docx/.pdf/.txt)</button>
                <button type="button" class="btn" id="ai-src-paste-btn" style="padding:4px 9px;font-size:12px">+ Dán văn bản nguồn</button>
              </div>
            </div>
            <div id="ai-src-paste-box" style="display:none;margin-top:8px;padding-top:8px;border-top:1px dashed var(--bd)">
              <input id="ai-src-paste-title" placeholder="Tên nguồn (VD: Báo cáo số 12/BC-TTTK hoặc Ghi chú họp...)" style="margin-bottom:6px;font-size:12.5px;padding:6px 8px">
              <textarea id="ai-src-paste-body" style="min-height:80px;font-size:12.5px" placeholder="Dán toàn bộ nội dung tài liệu tham khảo vào đây..."></textarea>
              <div class="bar" style="margin:6px 0 0">
                <button type="button" class="btn p" id="ai-src-paste-add" style="padding:5px 10px;font-size:12px">Thêm vào kho nguồn</button>
                <button type="button" class="btn" id="ai-src-paste-cancel" style="padding:5px 10px;font-size:12px">Đóng</button>
              </div>
            </div>
            <div id="ai-src-list" class="ai-src-list">
              <div class="mu" style="font-size:12px;padding:4px 0">Chưa có nguồn tài liệu nào. Hãy tải tệp hoặc dán văn bản liên quan để AI chỉ đọc và soạn từ các nguồn này.</div>
            </div>
          </div>

          <label style="margin-top:6px">Yêu cầu soạn thảo / tổng hợp báo cáo từ các nguồn trên</label>
          <textarea id="ai-nb-prompt" style="min-height:76px" placeholder="VD: Tổng hợp số liệu và tiến độ thực hiện từ các nguồn trên thành Báo cáo kết quả công tác quý, nêu rõ kiến nghị đề xuất có trong nguồn..."></textarea>
          <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:5px" id="ai-nb-chips">
            <button type="button" class="chip" style="padding:3px 9px;font-size:11.5px" data-nbq="Tổng hợp đầy đủ kết quả, số liệu, mốc thời gian và kiến nghị có trong các nguồn thành văn bản hoàn chỉnh.">Tổng hợp báo cáo</button>
            <button type="button" class="chip" style="padding:3px 9px;font-size:11.5px" data-nbq="Chỉ trích xuất các nội dung đề nghị phối hợp, đầu mối và thời hạn từ nguồn để soạn Công văn.">Soạn Công văn từ nguồn</button>
            <button type="button" class="chip" style="padding:3px 9px;font-size:11.5px" data-nbq="Tóm tắt các điểm trọng tâm, thuận lợi, khó khăn và đề xuất để trình lãnh đạo xem xét.">Tóm tắt trình lãnh đạo</button>
          </div>
          <label style="display:flex;align-items:center;gap:6px;margin:8px 0 2px;cursor:pointer;color:var(--tx);font-weight:600;font-size:12.5px">
            <input type="checkbox" id="ai-strict-chk" checked style="width:auto;margin:0">
            Khóa nguồn nghiêm ngặt (chỉ sử dụng dữ liệu từ các nguồn đã chọn, không tự suy diễn ngoài nguồn)
          </label>
        </div>

        <div style="margin-top:6px">
          <label style="margin-top:4px">Công cụ AI sử dụng</label>
          <select id="ai-provider"></select>
        </div>
        <div id="ai-conn-panel"></div>
        <div style="margin-top:8px;display:flex;flex-direction:column;gap:4px">
          <label style="display:flex;align-items:center;gap:6px;margin:0;cursor:pointer;color:var(--tx);font-weight:600;font-size:12.5px">
            <input type="checkbox" id="ai-redact-chk" checked style="width:auto;margin:0">
            🛡 Ẩn thông tin định danh (CCCD, SĐT, email, STK, MST, ngày sinh) trước khi gửi AI
          </label>
          <label style="display:flex;align-items:center;gap:6px;margin:0;cursor:pointer;color:var(--mu);font-weight:500;font-size:12px">
            <input type="checkbox" id="ai-restore-chk" checked style="width:auto;margin:0">
            ↩ Tự khôi phục thông tin gốc về máy khi áp dụng kết quả AI
          </label>
        </div>
        <div style="margin-top:8px">
          <button type="button" class="btn p" id="ai-run" style="width:100%">✨ Biên tập với AI</button>
        </div>
        <div id="ai-status-box"></div>
        <div id="ai-err"></div>
        <div id="ai-out" style="display:none"></div>
      </div>
    `;
    if (ndLabel && ndLabel.parentNode) ndLabel.parentNode.insertBefore(box, ndLabel);
    else card.appendChild(box);

    const renderSourcesList = () => {
      const listEl = q('#ai-src-list');
      const statEl = q('#ai-src-stat');
      const activeSources = aiSources.filter(s => s.enabled);
      const totalChars = activeSources.reduce((sum, s) => sum + s.content.length, 0);
      if (statEl) statEl.textContent = `${activeSources.length}/${aiSources.length} nguồn bật · ${totalChars.toLocaleString('vi-VN')}/160.000 ký tự`;
      if (!listEl) return;
      if (!aiSources.length) {
        listEl.innerHTML = '<div class="mu" style="font-size:12px;padding:4px 0">Chưa có nguồn tài liệu nào. Hãy tải tệp hoặc dán văn bản liên quan để AI chỉ đọc và soạn từ các nguồn này.</div>';
        return;
      }
      listEl.innerHTML = aiSources.map((s, idx) => `
        <div class="ai-src-item">
          <label title="${at(s.title)}">
            <input type="checkbox" data-aisrc-tog="${idx}"${s.enabled ? ' checked' : ''}>
            <span><b>[Nguồn ${idx + 1}]</b></span>
            <span class="ai-src-title">${esc(s.title)}</span>
            <span class="mu" style="font-size:11px;flex:none">(${s.content.length.toLocaleString('vi-VN')} kt)</span>
          </label>
          <button type="button" class="btn" data-aisrc-del="${idx}" style="padding:2px 7px;font-size:12px" title="Xóa nguồn">×</button>
        </div>`).join('');
      qa('[data-aisrc-tog]').forEach(ch => {
        ch.onchange = () => {
          const idx = +ch.dataset.aisrcTog;
          if (aiSources[idx]) aiSources[idx].enabled = ch.checked;
          renderSourcesList();
        };
      });
      qa('[data-aisrc-del]').forEach(b => {
        b.onclick = () => {
          aiSources.splice(+b.dataset.aisrcDel, 1);
          renderSourcesList();
        };
      });
    };

    qa('#ai-mode-seg button').forEach(b => {
      b.onclick = () => {
        aiWorkMode = b.dataset.aimode;
        qa('#ai-mode-seg button').forEach(x => x.classList.toggle('on', x === b));
        if (q('#ai-pane-polish')) q('#ai-pane-polish').style.display = aiWorkMode === 'polish' ? '' : 'none';
        if (q('#ai-pane-notebook')) q('#ai-pane-notebook').style.display = aiWorkMode === 'notebook' ? '' : 'none';
        if (q('#ai-run')) q('#ai-run').textContent = aiWorkMode === 'notebook' ? '📚 Tổng hợp & Soạn thảo từ nguồn đã chọn' : '✨ Biên tập với AI';
      };
    });

    const srcFileIn = q('#ai-src-files');
    if (q('#ai-src-upload') && srcFileIn) {
      q('#ai-src-upload').onclick = () => srcFileIn.click();
      srcFileIn.onchange = async () => {
        const files = [...(srcFileIn.files || [])];
        srcFileIn.value = '';
        if (!files.length) return;
        let added = 0;
        for (const f of files) {
          if (aiSources.length >= 12) { msg('Tối đa 12 nguồn tài liệu mỗi phiên.'); break; }
          try {
            const content = await extractAiSourceFile(f);
            if (!content) continue;
            aiSources.push({ title: f.name, content, enabled: true });
            added++;
          } catch (e) {
            msg(`Không đọc được “${f.name}”: ${e.message || e}`);
          }
        }
        renderSourcesList();
        if (added) msg(`Đã nạp ${added} nguồn tài liệu vào RAM phiên làm việc.`);
      };
    }

    if (q('#ai-src-paste-btn')) {
      q('#ai-src-paste-btn').onclick = () => {
        showPasteSource = !showPasteSource;
        if (q('#ai-src-paste-box')) q('#ai-src-paste-box').style.display = showPasteSource ? 'block' : 'none';
      };
    }
    if (q('#ai-src-paste-cancel')) {
      q('#ai-src-paste-cancel').onclick = () => {
        showPasteSource = false;
        if (q('#ai-src-paste-box')) q('#ai-src-paste-box').style.display = 'none';
      };
    }
    if (q('#ai-src-paste-add')) {
      q('#ai-src-paste-add').onclick = () => {
        if (aiSources.length >= 12) { msg('Tối đa 12 nguồn tài liệu mỗi phiên.'); return; }
        const title = (q('#ai-src-paste-title')?.value || '').trim() || `Nguồn dán #${aiSources.length + 1}`;
        const content = (q('#ai-src-paste-body')?.value || '').trim().slice(0, 40000);
        if (!content) { msg('Hãy dán nội dung tài liệu nguồn trước khi thêm.'); return; }
        aiSources.push({ title, content, enabled: true });
        if (q('#ai-src-paste-title')) q('#ai-src-paste-title').value = '';
        if (q('#ai-src-paste-body')) q('#ai-src-paste-body').value = '';
        showPasteSource = false;
        if (q('#ai-src-paste-box')) q('#ai-src-paste-box').style.display = 'none';
        renderSourcesList();
        msg(`Đã thêm nguồn “${title}”.`);
      };
    }

    qa('#ai-nb-chips button').forEach(b => {
      b.onclick = () => {
        const nb = q('#ai-nb-prompt');
        if (nb) { nb.value = b.dataset.nbq || ''; nb.focus(); }
      };
    });

    populateProviderSelect(q('#ai-provider'));
    renderAiConnections();
    detectAiProviders();
    window.addEventListener('vts-puter-ready', () => {
      populateProviderSelect(q('#ai-provider'));
      populateProviderSelect(q('#opt-ai-provider'));
      renderAiConnections();
    });

    let lastAiResult = null;
    const runBtn = q('#ai-run');
    const stEl = q('#ai-status-box');
    const errEl = q('#ai-err');
    const outEl = q('#ai-out');

    if (runBtn) runBtn.onclick = async () => {
      errEl.innerHTML = '';
      if (stEl) stEl.innerHTML = '';
      const provider = q('#ai-provider')?.value || selectedAiProvider || 'auto';
      const redactPII = q('#ai-redact-chk') ? q('#ai-redact-chk').checked : true;
      const restorePII = q('#ai-restore-chk') ? q('#ai-restore-chk').checked : true;
      const isNotebook = aiWorkMode === 'notebook';
      let payload;

      if (isNotebook) {
        const activeSrcs = aiSources.filter(s => s.enabled).map(s => ({ title: s.title, content: s.content }));
        const userPrompt = (q('#ai-nb-prompt')?.value || '').trim();
        const strictSources = q('#ai-strict-chk')?.checked !== false;
        if (!activeSrcs.length) {
          errEl.innerHTML = '<div class="ai-err">Vui lòng tải lên hoặc dán ít nhất 1 nguồn tài liệu để AI đọc và tổng hợp.</div>';
          return;
        }
        if (!userPrompt) {
          errEl.innerHTML = '<div class="ai-err">Vui lòng nhập yêu cầu soạn thảo / báo cáo từ các nguồn đã cung cấp.</div>';
          return;
        }
        payload = {
          mode,
          docType: S.type,
          docTypeName: name(S.type),
          orgName: mode === 'dang' ? C.dO : C.nO,
          editStyle: 'draft',
          provider,
          redactPII,
          restorePII,
          strictSources,
          sources: activeSrcs,
          userPrompt,
          rawInfo: userPrompt,
          currentDraft: strictSources ? {} : { ty: S.ty || '', cc: S.cc || '', nd: S.nd || '' }
        };
      } else {
        const rawInfo = (q('#ai-raw')?.value || '').trim();
        const editStyle = q('#ai-style')?.value || 'polish';
        if (!rawInfo && !(S.nd || '').trim() && !(S.ty || '').trim()) {
          errEl.innerHTML = '<div class="ai-err">Hãy nhập thông tin gốc vào ô trên hoặc điền nháp ở ô Nội dung văn bản rồi bấm lại.</div>';
          return;
        }
        payload = {
          mode,
          docType: S.type,
          docTypeName: name(S.type),
          orgName: mode === 'dang' ? C.dO : C.nO,
          editStyle,
          provider,
          redactPII,
          restorePII,
          rawInfo,
          currentDraft: {
            ty: S.ty || '',
            cc: S.cc || '',
            nd: S.nd || ''
          }
        };
      }

      const orig = runBtn.textContent;
      runBtn.disabled = true;
      runBtn.textContent = isNotebook ? 'Đang đọc nguồn & soạn thảo...' : 'Đang biên tập...';
      outEl.style.display = 'none';

      const onStage = st => {
        if (!stEl || !st) return;
        const piiTxt = st.redactedCount
          ? `đã ẩn ${st.redactedCount} mục (${(st.redactedTypes || []).join(', ')})`
          : (redactPII ? 'không thấy dữ liệu định danh nhạy cảm' : 'chưa bật ẩn định danh');
        if (st.stage === 'redact') {
          stEl.innerHTML = `<div class="ai-status-box">🛡 <b>Bước 1/3:</b> Đang rà soát &amp; khử thông tin định danh trên trình duyệt (${esc(piiTxt)})...</div>`;
        } else if (st.stage === 'calling') {
          stEl.innerHTML = `<div class="ai-status-box">⚡ <b>Bước 2/3:</b> Đang xử lý qua <b>${esc(st.providerLabel || 'AI')}</b> (${esc(piiTxt)})...</div>`;
        } else if (st.stage === 'done') {
          const restNote = st.redactedCount
            ? (st.restored ? ' · Đã khôi phục nguyên bản về máy bạn.' : ' · Đang giữ dạng thẻ ẩn để kiểm tra.')
            : '';
          stEl.innerHTML = `<div class="ai-status-box ok">✓ <b>Bước 3/3 — Hoàn tất:</b> ${esc(st.provider || 'AI')} (${esc(piiTxt)})${esc(restNote)}</div>`;
        }
      };

      try {
        const res = await callAiPolish(payload, onStage);
        populateProviderSelect(q('#ai-provider'));
        populateProviderSelect(q('#opt-ai-provider'));
        renderAiConnections();

        lastAiResult = res;
        outEl.className = 'ai-out';
        outEl.style.display = 'block';
        outEl.innerHTML = `
          <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:6px;flex-wrap:wrap">
            <b>${isNotebook ? 'Nội dung tổng hợp từ nguồn tài liệu' : 'Đề xuất đã biên tập'}</b>
            <span style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
              ${res.redactedCount ? `<span class="tag" style="background:rgba(21,128,61,.12);color:#15803d">🛡 Đã ẩn ${res.redactedCount} mục định danh</span>` : ''}
              <span class="tag">${esc(res.provider || 'AI Tự động')}</span>
            </span>
          </div>
          ${res.summary ? `<div class="it ok" style="margin:4px 0 8px">${esc(res.summary)}</div>` : ''}
          ${res.ty ? `<div><span class="mu">Trích yếu:</span> <b>${esc(res.ty)}</b></div>` : ''}
          ${res.cc && res.cc.length ? `<div style="margin-top:4px"><span class="mu">Căn cứ (${res.cc.length} dòng):</span><div class="ai-pre" style="max-height:90px">${esc(res.cc.join('\n'))}</div></div>` : ''}
          <div><span class="mu">Nội dung đề xuất:</span><div class="ai-pre">${esc(res.nd || '')}</div></div>
          <div class="bar" style="margin:8px 0 0">
            <button type="button" class="btn p" id="ai-apply-all">Áp dụng toàn bộ (Trích yếu, Căn cứ, Nội dung)</button>
            <button type="button" class="btn" id="ai-apply-nd">Chỉ thay Nội dung</button>
            <button type="button" class="btn" id="ai-close">Đóng</button>
          </div>
        `;
        q('#ai-apply-all').onclick = () => {
          if (!lastAiResult) return;
          if (lastAiResult.ty) S.ty = lastAiResult.ty;
          if (lastAiResult.cc && lastAiResult.cc.length) S.cc = lastAiResult.cc.join('\n');
          if (lastAiResult.nd) S.nd = lastAiResult.nd;
          sync();
          render();
          msg('Đã áp dụng nội dung AI vào văn bản đang soạn.');
        };
        q('#ai-apply-nd').onclick = () => {
          if (!lastAiResult) return;
          if (lastAiResult.nd) S.nd = lastAiResult.nd;
          sync();
          render();
          msg('Đã cập nhật phần Nội dung văn bản từ gợi ý AI.');
        };
        q('#ai-close').onclick = () => { outEl.style.display = 'none'; };
      } catch (e) {
        if (stEl) stEl.innerHTML = '';
        errEl.innerHTML = `<div class="ai-err">${esc(sanitizeAiErr(e.message || 'Không thể kết nối công cụ AI lúc này.'))}</div>`;
      } finally {
        runBtn.disabled = false;
        runBtn.textContent = orig;
      }
    };
  })();

  /* ========================================================================
   * PHẦN 5: KẾT NỐI SỰ KIỆN ĐIỀU HƯỚNG & KHỞI TẠO
   * ======================================================================== */
  qa('#nav button').forEach(b => {
    b.addEventListener('click', () => {
      if (b.dataset.t === 'opt') renderOptTab();
      if (b.dataset.t === 'dg') renderDgTab();
      if (b.dataset.t === 'gy') renderGyTab();
    });
  });

  const hdrFeedbackBtn = q('#vts-app-feedback');
  if (hdrFeedbackBtn) {
    hdrFeedbackBtn.addEventListener('click', () => {
      const pop = q('#vts-app-menu-pop');
      const btn = q('#vts-app-menu-btn');
      if (pop) pop.classList.remove('on');
      if (btn) btn.setAttribute('aria-expanded', 'false');
      nav('gy');
      renderGyTab();
    });
  }

  const soanProfSel = q('#soan-prof-sel');
  if (soanProfSel) soanProfSel.onchange = () => {
    PF.activeId = soanProfSel.value;
    saveProfiles();
    render();
    msg('Đã chọn hồ sơ cá nhân "' + activeProfile().name + '".');
  };
  const soanProfApply = q('#soan-prof-apply');
  if (soanProfApply) soanProfApply.onclick = () => {
    applyProfileDefaultsToDraft();
    msg('Đã áp dụng thông tin & định dạng hồ sơ "' + activeProfile().name + '".');
  };
  const soanProfGo = q('#soan-prof-go');
  if (soanProfGo) soanProfGo.onclick = () => {
    nav('opt');
    renderOptTab();
  };

  window.VtsFeatures = {
    analyzeFile: handleFile,
    openTab: renderOptTab
  };

  function syncManualUpdateBadge(cfg) {
    try {
      const m = cfg && cfg.manual;
      const serverVer = Number(m && m.version) || 1;
      let appliedVer = 1;
      try {
        const v = Number(localStorage.getItem('vts-manual-applied-ver') || 1);
        if (Number.isFinite(v) && v >= 1) appliedVer = v;
      } catch (_) {}
      const hasUpdate = serverVer > appliedVer && (Boolean(m && m.data) || serverVer > 1);
      const manLink = document.getElementById('vts-app-manual');
      const menuBtn = document.getElementById('vts-app-menu-btn');
      if (manLink) {
        manLink.textContent = hasUpdate
          ? ('📖 Tài liệu hướng dẫn sử dụng · 🔄 Bản mới v' + serverVer)
          : '📖 Tài liệu hướng dẫn sử dụng';
        manLink.style.color = hasUpdate ? '#b45309' : '';
        manLink.style.fontWeight = hasUpdate ? '700' : '';
      }
      if (menuBtn) {
        if (hasUpdate) {
          menuBtn.innerHTML = '⚙ Tiện ích &amp; App <span style="background:#f59e0b;color:#0f172a;padding:1px 6px;border-radius:6px;font-size:10.5px;font-weight:800">Mới</span> ▾';
        } else {
          menuBtn.textContent = '⚙ Tiện ích & App ▾';
        }
      }
    } catch (_) {}
  }

  let _lastSiteSync = 0;
  async function syncSiteConfig() {
    _lastSiteSync = Date.now();
    try {
      const r = await fetch('/api/site-config', { cache: 'no-store', headers: { Accept: 'application/json' } });
      const ct = r.headers.get('content-type') || '';
      if (!r.ok || !ct.includes('application/json')) return;
      const cfg = await r.json();
      if (!cfg || typeof cfg !== 'object') return;
      window.__VTS_SITE_CONFIG = cfg;
      syncManualUpdateBadge(cfg);
      if (cfg.reviewTags && typeof window._vtsApplyReviewTags === 'function') {
        window._vtsApplyReviewTags(cfg.reviewTags);
      }
      if (Array.isArray(cfg.kbRules) && cfg.kbRules.length && typeof window._vtsApplyKbRules === 'function') {
        window._vtsApplyKbRules(cfg.kbRules);
      }
      if (cfg.docTemplates && typeof window._vtsApplyDocTemplates === 'function') {
        window._vtsApplyDocTemplates(cfg.docTemplates);
      }
      if (cfg.feedbackConfig && typeof cfg.feedbackConfig === 'object') {
        fbCfg = {
          ...fbCfg,
          formUrl: cfg.feedbackConfig.formUrl || fbCfg.formUrl || '',
          qrImageUrl: cfg.feedbackConfig.qrImageUrl || fbCfg.qrImageUrl || '',
          title: cfg.feedbackConfig.title || fbCfg.title,
          note: cfg.feedbackConfig.note || fbCfg.note
        };
        renderGyTab();
      }
    } catch (_) {}
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - _lastSiteSync > 15000) {
      syncSiteConfig();
    }
  });

  refreshEditorProfileSelect();
  renderOptTab();
  renderDgTab();
  renderGyTab();
  render();
  syncServerReviews();
  syncVisits();
  syncSiteConfig();
  syncFeedbackConfig();

  try {
    const h = (location.hash || '').toLowerCase();
    const t = new URLSearchParams(location.search).get('tab');
    if (h === '#gop-y' || h === '#gy' || t === 'gy') {
      nav('gy');
      renderGyTab();
    } else if (h === '#danh-gia' || h === '#dg' || t === 'dg') {
      nav('dg');
      renderDgTab();
    }
  } catch (_) {}
})();
