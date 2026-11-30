/* patch.js – Văn thư số thành phố Đà Nẵng – bản vá 1 (chạy sau script chính của index.html) */
(function(){
const NB='\u00a0',q=s=>document.querySelector(s),at=s=>esc(s).replace(/"/g,'&quot;');

/* ---------- CSS bổ sung ---------- */
const st=document.createElement('style');st.textContent=`#toast{top:50%!important;bottom:auto!important;transform:translate(-50%,-50%)!important;background:#1e3a8a!important;font-size:16px;font-weight:600;padding:18px 28px;text-align:center;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.45)!important;max-width:min(520px,90vw);cursor:pointer}
.cfg{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;margin-top:18px}.cfg>div{min-width:0;max-width:100%;border:1px solid var(--bd);border-radius:10px;padding:12px}@media(max-width:760px){.cfg{grid-template-columns:minmax(0,1fr)}}
.lr{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr) minmax(0,1fr) auto;gap:6px;margin:5px 0}.lr input,.lr select{padding:7px;min-width:0;max-width:100%}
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
@media(max-width:640px){.lr,.lr2{grid-template-columns:minmax(0,1fr);gap:6px;padding:8px;border:1px solid var(--bd);border-radius:8px;margin:8px 0;background:var(--cd)}.lr button[data-x],.lr2 button[data-x]{justify-self:end;width:auto;padding:4px 12px}.hs-fbar{flex-direction:column;align-items:stretch}.soan-org{padding:8px}}`;
document.head.appendChild(st);

/* ---------- Đổi tên ---------- */
document.title='Văn thư số thành phố Đà Nẵng';
q('header h1').textContent='Văn thư số thành phố Đà Nẵng';
q('#m-nn').textContent='Khối Chính quyền – NĐ 30/2020';
KB.forEach(k=>{k[0]=k[0].replace(/Nhà nước/g,'Chính quyền');k[1]=k[1].replace(/([Kk])hối Nhà nước/g,'$1hối Chính quyền')});
KB.push(['Cảnh báo tệp cài đặt (SmartScreen / Code Signing)','Nếu tải gói cài đặt máy tính (như DDIF_Office_v2.0_Setup.exe) mà Windows hiện “Unknown publisher” hoặc SmartScreen cảnh báo: đây là hiện tượng phổ biến khi tệp cài đặt chưa được ký số bằng chứng thư số Code Signing hợp lệ. Quản trị viên nên thực hiện Code Signing chính thức cho bản phát hành và công bố mã kiểm tra SHA-256 trên trang tải chính thức; người dùng KHÔNG tắt chính sách bảo mật/chống virus của cơ quan mà chỉ cài khi đã đối chiếu đúng nguồn phát hành và mã SHA-256.']);

/* ---------- Thông báo giữa màn hình ---------- */
msg=function(t){const e=$('#toast');e.textContent=t;e.style.display='block';e.onclick=()=>e.style.display='none';clearTimeout(window._tt2);window._tt2=setTimeout(()=>e.style.display='none',4500)};

/* ---------- Danh bạ lãnh đạo theo từng khối ---------- */
C.leadersD=C.leadersD||'BÍ THƯ | | T/M ĐẢNG UỶ\nPHÓ BÍ THƯ | | ';
C.unitRules=Object.assign({unitName:'Quy chế văn thư Trung tâm Đổi mới sáng tạo Đà Nẵng',requireSoZeroPad:true,requireSlashDot:true,checkUnitAbbr:true,forbiddenTerms:'',requiredNotice:''},C.unitRules||{});
leaders=function(){return((mode=='dang'?C.leadersD:C.leaders)||'').split('\n').map(x=>x.split('|').map(s=>s.trim())).filter(a=>a[0])};

/* ---------- Bọc các hàm dựng văn bản ---------- */
const isQBase=()=>mode=='nn'&&['QC','QyĐ'].includes(S.type);
const isQ=()=>isQBase()&&!S.qcDirect;
const _mk=mkTpl;mkTpl=function(k){const r=_mk(k);if(mode=='dang'&&r.nn)r.nn=r.nn.replace('Lưu Văn phòng.','Lưu VP.');if(mode=='nn'&&['QC','QyĐ'].includes(k)){r.nd=r.nd.replace(/^\(Ban hành[^\n]*\n+/,'');r.qcDirect=false}return r};

const _b=build;build=function(){let m;
 if(isQBase()){const t=S.type,dir=!!S.qcDirect;S.type='KH';try{m=_b()}finally{S.type=t}
  m.B[0].rs[0].x=name(t).toUpperCase();
  if(dir){const ab=TY(t)[2];m.L=m.L.map(o=>o.so?{...o,x:'Số:'+(S.so?' '+S.so:NB.repeat(14))+'/'+ab+'-'+C.nA}:o)}
  else{m.L=m.L.filter(o=>!o.so);
   const ri=m.B.findIndex(b=>b.rule);
   m.B.splice(ri+1,0,{rs:[{x:'Ban hành kèm theo Quyết định số'+NB.repeat(10)+'/QĐ-'+C.nA,i:1}],al:'c',noSp:1,bf:0,af:0});
   if(m.B[ri+2]&&!m.B[ri+2].sp)m.B.splice(ri+2,0,{sp:1,sz:14});
   m.F={k:'none'}}
  m.plain=false}
 else m=_b();
 if(mode=='nn'&&kind()=='bb'&&m.F.k=='bb')m.F.nr=[];
 if(kind()=='pt'){m.B=m.B.filter(b=>!b.rule);const sp={sp:1,sz:14};
  const ki=m.B.findIndex(b=>b.rs&&/^Kính gửi/.test(b.rs[0].x));
  if(ki>-1){if(ki>0)m.B[ki-1].af=0;m.B.splice(ki,0,sp)}
  const ni=m.B.findIndex(b=>b.rs&&/^Người trình/.test(b.rs[0].x));
  if(ni>-1)m.B[ni].noBf=true}
 return m};

const _r=render;render=function(){_r();
 if(kind()=='bb'){const l=$('#paper').lastElementChild;if(l&&/Nơi nhận/.test(l.textContent))l.remove()}};

const _dx=docXml;docXml=function(){let x=_dx();
 if(kind()=='bb')x=x.replace(/<w:p>(?:(?!<w:p>).)*?Nơi nhận:<\/w:t><\/w:r><\/w:p>/s,'');
 return x};

const _ck=check;check=function(t){
 const list=_ck(t).filter(r=>!(kind()=='bb'&&/Thiếu Nơi nhận/.test(r[1]))&&!(isQBase()&&/kèm theo Quyết định/.test(r[1]))&&!(isQ()&&(/Thiếu chức vụ hoặc họ tên/.test(r[1])||/Thiếu Nơi nhận/.test(r[1])||/chữ viết tắt phòng soạn thảo/.test(r[1])))).map(r=>[r[0],r[1].replace(/([Kk])hối Nhà nước/g,'$1hối Chính quyền')]);
 const ur=C.unitRules||{};
 if(ur.forbiddenTerms&&String(ur.forbiddenTerms).trim()){
  const terms=String(ur.forbiddenTerms).split(/[,;\n]/).map(s=>s.trim()).filter(Boolean);
  const full=[S.ty,S.cc,S.nd,t].join('\n').toLowerCase();
  terms.forEach(term=>{if(full.includes(term.toLowerCase()))list.splice(Math.max(0,list.length-1),0,['wa',`Quy chế đơn vị: phát hiện từ/cụm từ cần kiểm tra lại “${term}”.`])});
 }
 if(ur.unitName&&String(ur.unitName).trim()){
  const extra=ur.requiredNotice&&String(ur.requiredNotice).trim()?' '+String(ur.requiredNotice).trim():'';
  list.push(['ok',`Đã áp dụng quy chế đơn vị: ${String(ur.unitName).trim()}.${extra}`]);
 }
 return list;
};

const _v=vis;vis=function(){_v();
 const kd=kind(),hideSo=(noSo()&&!S.qcDirect)||S.type==='ĐA';
 const fSo=q('#f-so'),fQcd=q('#f-qcd');
 if(fSo)fSo.style.display=hideSo?'none':'';
 if(fQcd)fQcd.style.display=isQBase()?'':'none';
 if(kd=='bb'||isQ()||S.type==='ĐA'||(mode=='nn'&&S.type==='NQ'))$('#f-nn').style.display='none';
 if(isQ()||S.type==='ĐA')$('#f-sg').style.display='none'};

const rsByMode={nn:{rs:'',res:''},dang:{rs:'',res:''}};
const _sm=setMode;setMode=function(m){const prev=mode,ch=m!=prev;
 if(ch&&q('#rs')){rsByMode[prev]={rs:q('#rs').value,res:q('#res')?q('#res').innerHTML:''}}
 _sm(m);$('#mtag').textContent=m=='nn'?'Khối Chính quyền – NĐ 30/2020':'Khối Đảng – HD 05-HD/VPTW';fillLead();
 if(typeof syncSoanOrg==='function')syncSoanOrg();
 if(ch){
  if(q('#rs')){const st=rsByMode[m]||{rs:'',res:''};q('#rs').value=st.rs;if(q('#res'))q('#res').innerHTML=st.res}
  if(q('#ai-out'))q('#ai-out').style.display='none';if(q('#ai-err'))q('#ai-err').innerHTML='';
  if(typeof syncModeFilters==='function')syncModeFilters(m);
  sync();render();
 }};

/* ---------- In / Lưu PDF (mở cửa sổ riêng) ---------- */
$('#print').onclick=()=>{const w=window.open('','_blank');
 if(!w){try{window.print()}catch(e){msg('Trình duyệt chặn cửa sổ in – hãy cho phép cửa sổ bật lên rồi bấm lại.')}return}
 w.document.write('<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>'+esc(S.ty||'Văn bản')+'</title><style>@page{size:A4;margin:20mm 20mm 20mm 30mm}body{margin:0;font:14pt/1.0 "Times New Roman",Times,serif;color:#000}.hd{display:grid;grid-template-columns:minmax(0,4121fr) minmax(0,4950fr);gap:0;text-align:center;font-size:13pt;line-height:1.0}.hd>div{min-width:0}p{margin:0;text-align:justify;line-height:1.0}.ln{border-top:1px solid #000;margin:2pt auto}</style></head><body>'+$('#paper').innerHTML+'</body></html>');
 w.document.close();w.focus();setTimeout(()=>{w.print()},500);msg('Đã mở cửa sổ in – chọn “Lưu dưới dạng PDF” để lưu.')};

/* ---------- Danh mục đơn vị phân cấp ---------- */
const mk=(id,n,p,a,f,s)=>({id,n,p,a:a||'',f:f||n,s:s||''});
const SO=[['skhcn','SỞ KHOA HỌC VÀ CÔNG NGHỆ','SKHCN'],['snv','SỞ NỘI VỤ','SNV'],['stp','SỞ TƯ PHÁP','STP'],['stc','SỞ TÀI CHÍNH','STC'],['sct','SỞ CÔNG THƯƠNG','SCT'],['sxd','SỞ XÂY DỰNG','SXD'],['snn','SỞ NÔNG NGHIỆP VÀ MÔI TRƯỜNG','SNNMT'],['sgd','SỞ GIÁO DỤC VÀ ĐÀO TẠO','SGDĐT'],['syt','SỞ Y TẾ','SYT'],['svh','SỞ VĂN HÓA, THỂ THAO VÀ DU LỊCH','SVHTTDL'],['sdt','SỞ DÂN TỘC VÀ TÔN GIÁO','SDTTG'],['sng','SỞ NGOẠI VỤ','SNGV']];
const DEF={cq:[mk('ub','UBND THÀNH PHỐ ĐÀ NẴNG',''),
 ...SO.map(s=>mk(s[0],s[1],'ub',s[2],s[1]+' THÀNH PHỐ ĐÀ NẴNG')),
 mk('vpub','VĂN PHÒNG ỦY BAN NHÂN DÂN THÀNH PHỐ','ub','VP'),mk('tt','THANH TRA THÀNH PHỐ','ub','TTr'),
 mk('bql','BAN QUẢN LÝ KHU CÔNG NGHỆ CAO VÀ CÁC KHU CÔNG NGHIỆP','ub','BQL'),
 mk('ttdmst','TRUNG TÂM ĐỔI MỚI SÁNG TẠO','skhcn','TTĐMST','TRUNG TÂM ĐỔI MỚI SÁNG TẠO ĐÀ NẴNG','Trung tâm Đổi mới sáng tạo Đà Nẵng'),
 mk('qttc','PHÒNG QUẢN TRỊ - TÀI CHÍNH','ttdmst','QTTC','PHÒNG QUẢN TRỊ - TÀI CHÍNH','Phòng Quản trị - Tài chính'),
 mk('pthst','PHÒNG PHÁT TRIỂN HỆ SINH THÁI ĐỔI MỚI SÁNG TẠO','ttdmst','PTHST','PHÒNG PHÁT TRIỂN HỆ SINH THÁI ĐỔI MỚI SÁNG TẠO','Phòng Phát triển hệ sinh thái đổi mới sáng tạo'),
 mk('tttk','PHÒNG THÔNG TIN - THỐNG KÊ','ttdmst','TTTK','PHÒNG THÔNG TIN - THỐNG KÊ','Phòng Thông tin - Thống kê'),
 mk('cnsh','PHÒNG CÔNG NGHỆ SINH HỌC','ttdmst','CNSH','PHÒNG CÔNG NGHỆ SINH HỌC','Phòng Công nghệ sinh học'),
 mk('vmbd','PHÒNG VI MẠCH, BÁN DẪN VÀ TRÍ TUỆ NHÂN TẠO','ttdmst','VMBD','PHÒNG VI MẠCH, BÁN DẪN VÀ TRÍ TUỆ NHÂN TẠO','Phòng Vi mạch, bán dẫn và trí tuệ nhân tạo'),
 mk('pttt','PHÒNG PHÁT TRIỂN THỊ TRƯỜNG KHOA HỌC VÀ CÔNG NGHỆ','ttdmst','PTTT','PHÒNG PHÁT TRIỂN THỊ TRƯỜNG KHOA HỌC VÀ CÔNG NGHỆ','Phòng Phát triển thị trường khoa học và công nghệ')],
 dang:[mk('tu','THÀNH UỶ ĐÀ NẴNG',''),
 mk('du1','ĐẢNG UỶ SỞ KHOA HỌC VÀ CÔNG NGHỆ','tu','ĐU'),mk('du2','ĐẢNG UỶ UBND THÀNH PHỐ ĐÀ NẴNG','tu','ĐU'),
 mk('b1','VĂN PHÒNG THÀNH UỶ','tu','VPTU'),mk('b2','BAN TỔ CHỨC THÀNH UỶ','tu','BTCTU'),mk('b3','UỶ BAN KIỂM TRA THÀNH UỶ','tu','UBKTTU'),mk('b4','BAN TUYÊN GIÁO VÀ DÂN VẬN THÀNH UỶ','tu','BTGDVTU'),
 mk('cb1','CHI BỘ TRUNG TÂM ĐỔI MỚI SÁNG TẠO','du1','CB','CHI BỘ TRUNG TÂM ĐỔI MỚI SÁNG TẠO')]};
const OT=ls.g('vts-org',null)||DEF;
const isRoomNode=(nodes,x)=>/^PHÒNG\b/i.test(x.n)&&!nodes.some(c=>c.p===x.id);
(function migrateOrg(){
 if(!OT||!Array.isArray(OT.cq))return;
 let dirty=false;
 const upsert=(item)=>{const cur=OT.cq.find(x=>x.id==item.id);if(!cur){OT.cq.push(item);dirty=true}else if(cur.n!=item.n||cur.p!=item.p||cur.f!=item.f||cur.s!=item.s||cur.a!=item.a){Object.assign(cur,item);dirty=true}};
 upsert(mk('skhcn','SỞ KHOA HỌC VÀ CÔNG NGHỆ','ub','SKHCN','SỞ KHOA HỌC VÀ CÔNG NGHỆ THÀNH PHỐ ĐÀ NẴNG'));
 upsert(mk('ttdmst','TRUNG TÂM ĐỔI MỚI SÁNG TẠO','skhcn','TTĐMST','TRUNG TÂM ĐỔI MỚI SÁNG TẠO ĐÀ NẴNG','Trung tâm Đổi mới sáng tạo Đà Nẵng'));
 [
  mk('qttc','PHÒNG QUẢN TRỊ - TÀI CHÍNH','ttdmst','QTTC','PHÒNG QUẢN TRỊ - TÀI CHÍNH','Phòng Quản trị - Tài chính'),
  mk('pthst','PHÒNG PHÁT TRIỂN HỆ SINH THÁI ĐỔI MỚI SÁNG TẠO','ttdmst','PTHST','PHÒNG PHÁT TRIỂN HỆ SINH THÁI ĐỔI MỚI SÁNG TẠO','Phòng Phát triển hệ sinh thái đổi mới sáng tạo'),
  mk('tttk','PHÒNG THÔNG TIN - THỐNG KÊ','ttdmst','TTTK','PHÒNG THÔNG TIN - THỐNG KÊ','Phòng Thông tin - Thống kê'),
  mk('cnsh','PHÒNG CÔNG NGHỆ SINH HỌC','ttdmst','CNSH','PHÒNG CÔNG NGHỆ SINH HỌC','Phòng Công nghệ sinh học'),
  mk('vmbd','PHÒNG VI MẠCH, BÁN DẪN VÀ TRÍ TUỆ NHÂN TẠO','ttdmst','VMBD','PHÒNG VI MẠCH, BÁN DẪN VÀ TRÍ TUỆ NHÂN TẠO','Phòng Vi mạch, bán dẫn và trí tuệ nhân tạo'),
  mk('pttt','PHÒNG PHÁT TRIỂN THỊ TRƯỜNG KHOA HỌC VÀ CÔNG NGHỆ','ttdmst','PTTT','PHÒNG PHÁT TRIỂN THỊ TRƯỜNG KHOA HỌC VÀ CÔNG NGHỆ','Phòng Phát triển thị trường khoa học và công nghệ')
 ].forEach(upsert);
 if(dirty)ls.s('vts-org',OT);
 if(C.nO=='TRUNG TÂM ĐỔI MỚI SÁNG TẠO ĐÀ NẴNG'){C.nO='TRUNG TÂM ĐỔI MỚI SÁNG TẠO';const e=q('[data-c=nO]');if(e)e.value=C.nO}
 if(C.nP=='TRUNG TÂM ĐỔI MỚI SÁNG TẠO'){C.nP='TRUNG TÂM ĐỔI MỚI SÁNG TẠO ĐÀ NẴNG';const e=q('[data-c=nP]');if(e)e.value=C.nP}
 const curO=OT.cq.find(x=>x.n===C.nO||x.f===C.nO);
 const curP=OT.cq.find(x=>x.f===C.nP||x.n===C.nP)||(curO&&curO.p?OT.cq.find(x=>x.id===curO.p):null);
 if(curO&&isRoomNode(OT.cq,curO)){
  if(curP&&curP.a&&C.nA!==curP.a){C.nA=curP.a;const e=q('[data-c=nA]');if(e)e.value=C.nA}
  if(curO.a){
   C.dv=curO.a;const e=q('[data-c=dv]');if(e)e.value=C.dv;
   if(drafts.nn){drafts.nn.dv=curO.a;drafts.nn.nn=(drafts.nn.nn||'').replace(/^(-\s*Lưu:\s*VT,)[^\n]*$/m,(a,b)=>`${b} ${curO.a}.${C.drafter?' '+C.drafter:''}`)}
  }
  const rmClean=(curO.s||curO.n).replace(/^Phòng\s+/i,'');
  C.dvn=rmClean;const e2=q('[data-c=dvn]');if(e2)e2.value=rmClean;
  if(drafts.nn)drafts.nn.dvn=rmClean;
 }else if(curO&&curO.a&&['TTTK','PTHST','QTTC','CNSH','VMBD','PTTT'].includes(C.nA)){
  C.nA=curO.a;const e=q('[data-c=nA]');if(e)e.value=C.nA;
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
const sent=s=>{s=s.toLowerCase();return(s[0].toUpperCase()+s.slice(1)).replace(/đà nẵng/g,'Đà Nẵng')};

function applyOrgPair(key,p,o){
 if(key==='cq'){
  if(p)setC('nP',p.f);
  if(o){
   setC('nO',o.n);
   if(isRoomNode(OT.cq,o)&&p&&p.a){
    setC('nA',p.a);
    if(o.a){
     setC('dv',o.a);
     if(drafts.nn){
      drafts.nn.dv=o.a;
      drafts.nn.nn=(drafts.nn.nn||'').replace(/^(-\s*Lưu:\s*VT,)[^\n]*$/m,(a,b)=>`${b} ${o.a}.${C.drafter?' '+C.drafter:''}`);
     }
    }
    const rmClean=(o.s||sent(o.f)).replace(/^Phòng\s+/i,'');
    setC('dvn',rmClean);
    if(drafts.nn)drafts.nn.dvn=rmClean;
   }else{
    if(o.a)setC('nA',o.a);
   }
   setC('nOn',o.s||sent(o.f));
  }
 }else{
  if(p)setC('dP',p.f);
  if(o){setC('dO',o.n);if(o.a)setC('dA',o.a)}
 }
}

function orgUI(box,key,F){const nodes=()=>OT[key],by=i=>nodes().find(x=>x.id==i),dp=x=>x.p&&by(x.p)?1+dp(by(x.p)):0;
 const w=document.createElement('div');
 w.innerHTML='<label class="lb-op">Chọn cơ quan chủ quản</label><select class="op"></select><label class="lb-oo">Chọn cơ quan ban hành</label><select class="oo"></select><label>Thêm đơn vị cấp dưới cho cơ quan chủ quản đang chọn (lưu cục bộ trên trình duyệt)</label><div class="row"><input class="on" maxlength="120" placeholder="TÊN ĐƠN VỊ (in hoa)"><input class="oa" maxlength="20" placeholder="Viết tắt (nếu có)"></div><div class="bar" style="margin-top:6px"><button type="button" class="btn add-u">+ Thêm đơn vị</button><button type="button" class="btn del-u" style="display:none">Xóa đơn vị tự thêm</button><button type="button" class="btn rst-u" style="display:none">Khôi phục gốc</button></div>';
 box.firstElementChild.after(w);
 const lbP=w.querySelector('.lb-op'),lbO=w.querySelector('.lb-oo'),sp=w.querySelector('.op'),so=w.querySelector('.oo'),bAdd=w.querySelector('.add-u'),bDel=w.querySelector('.del-u'),bRst=w.querySelector('.rst-u');
 const isRoom=x=>isRoomNode(nodes(),x);
 const tree=()=>{const out=[],seen=new Set(),walk=pid=>{nodes().filter(x=>(x.p||'')==pid&&!isRoom(x)).forEach(x=>{if(seen.has(x.id))return;seen.add(x.id);out.push(x);walk(x.id)})};walk('');nodes().filter(x=>!isRoom(x)&&!seen.has(x.id)).forEach(x=>out.push(x));return out};
 const updLbls=()=>{const p=by(sp.value),isTt=key==='cq'&&p&&(p.id==='ttdmst'||/TRUNG TÂM ĐỔI MỚI SÁNG TẠO/i.test(p.n||p.f||''));lbP.textContent=isTt?'Chọn cơ quan ban hành':'Chọn cơ quan chủ quản';lbO.textContent=isTt?'Chọn phòng soạn văn bản':'Chọn cơ quan ban hành'};
 const updBtns=()=>{const cur=by(so.value);const hasCustom=nodes().some(x=>x.custom);bDel.style.display=(cur&&cur.custom&&!nodes().some(c=>c.p===cur.id))?'':'none';bRst.style.display=hasCustom?'':'none'};
 const fillP=()=>{sp.innerHTML=tree().map(x=>`<option value="${x.id}">${'– '.repeat(dp(x))+esc(x.f)}</option>`).join('')};
 const fillO=()=>{so.innerHTML=nodes().filter(x=>x.p==sp.value).map(x=>`<option value="${x.id}">${esc(x.n)}${x.custom?' (tự thêm)':''}</option>`).join('')||'<option value="">(chưa có đơn vị cấp dưới)</option>';updLbls();updBtns()};
 const apply=()=>{const p=by(sp.value),o=by(so.value);applyOrgPair(key,p,o);updLbls();updBtns();if(typeof sync==='function')sync();if(typeof syncSoanOrg==='function')syncSoanOrg();if(typeof fillPtPickers==='function')fillPtPickers();render()};
 const init=()=>{fillP();const p=nodes().find(x=>!isRoom(x)&&x.f==C[F.P]);if(p)sp.value=p.id;fillO();const o=nodes().find(x=>x.p==sp.value&&(x.n==C[F.O]||x.f==C[F.O]||C[F.O]&&x.n.indexOf(C[F.O])===0));if(o)so.value=o.id;updLbls();updBtns()};
 box._orgSync=init;
 sp.onchange=()=>{fillO();apply()};so.onchange=apply;
 bAdd.onclick=()=>{
  const n=w.querySelector('.on').value.replace(/\s+/g,' ').trim().toUpperCase();
  const a=w.querySelector('.oa').value.replace(/\s+/g,'').trim().toUpperCase();
  if(n.length<3){msg('Tên đơn vị phải có ít nhất 3 ký tự.');return}
  const pid=sp.value;
  if(nodes().some(x=>x.p==pid&&x.n==n)){msg('Đơn vị “'+n+'” đã tồn tại trong cơ quan chủ quản này.');return}
  if(nodes().filter(x=>x.custom).length>=30){msg('Tối đa 30 đơn vị tự thêm mỗi khối. Hãy xóa bớt đơn vị không dùng.');return}
  const nid=key+Date.now();
  const item=mk(nid,n,pid,a);item.custom=true;
  nodes().push(item);ls.s('vts-org',OT);
  fillP();sp.value=pid;fillO();so.value=nid;apply();w.querySelector('.on').value='';w.querySelector('.oa').value='';msg('Đã thêm đơn vị “'+n+'” (chỉ lưu trên trình duyệt của bạn).')};
 bDel.onclick=async()=>{
  const cur=by(so.value);if(!cur||!cur.custom)return;
  if(nodes().some(c=>c.p===cur.id)){msg('Không thể xóa khi vẫn còn đơn vị cấp dưới trực thuộc.');return}
  if(!(await uiConfirm('Bạn có chắc muốn xóa đơn vị tự thêm “'+cur.n+'”?','Xác nhận xóa đơn vị')))return;
  OT[key]=nodes().filter(x=>x.id!==cur.id);ls.s('vts-org',OT);
  const pid=sp.value;fillP();sp.value=pid;fillO();apply();msg('Đã xóa đơn vị tự thêm “'+cur.n+'”.')};
 bRst.onclick=async()=>{
  if(!(await uiConfirm('Bạn có chắc muốn xóa tất cả đơn vị tự thêm và khôi phục danh mục gốc?','Xác nhận khôi phục gốc','Khôi phục')))return;
  OT[key]=nodes().filter(x=>!x.custom);ls.s('vts-org',OT);
  init();apply();msg('Đã khôi phục danh mục đơn vị gốc.')};
 init()}

function led(box,t,title){const h=document.createElement('b');h.style.cssText='display:block;margin-top:14px';h.textContent=title;const w=document.createElement('div');box.append(h,w,t);t.style.display='none';
 const rows=()=>t.value.split('\n').map(x=>x.split('|').map(s=>s.trim())).filter(a=>a.some(Boolean)),
 coll=()=>[...w.querySelectorAll('.lr')].map(r=>[...r.querySelectorAll('input')].map(i=>i.value.replace(/\|/g,'').trim())),
 save=a=>{t.value=a.map(r=>r.join(' | ')).join('\n');t.dispatchEvent(new Event('input',{bubbles:true}))},
 draw=(a=rows())=>{w.innerHTML='<div class="mu" style="font-size:12px">Chức vụ · Họ và tên · Quyền hạn ký (nếu có, tối đa 30 người)</div>'+a.map((r,i)=>`<div class="lr">${[0,1,2].map(j=>`<input maxlength="80" value="${at(r[j]||'')}" placeholder="${['Chức vụ','Họ và tên','VD: KT. GIÁM ĐỐC'][j]}">`).join('')}<button type="button" class="btn" data-x="${i}" title="Xóa">×</button></div>`).join('')+'<button type="button" class="btn" data-a="1">+ Thêm người</button>'};
 w.addEventListener('input',()=>save(coll()));
 w.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const a=coll();
  if(b.dataset.x!=null){const idx=+b.dataset.x,r=a[idx]||[];const lbl=[r[0],r[1]].filter(Boolean).join(' – ')||'mục này';if(!(await uiConfirm('Bạn có chắc muốn xóa “'+lbl+'” khỏi danh bạ lãnh đạo?','Xác nhận xóa')))return;a.splice(idx,1);save(a);draw()}
  else{
   if(a.length>=30){msg('Danh bạ lãnh đạo tối đa 30 người cho mỗi khối.');return}
   if(a.some(r=>!r[0]&&!r[1])){msg('Hãy nhập thông tin vào dòng trống hiện có trước khi thêm người mới.');return}
   a.push(['','','']);draw(a)
  }});
 draw()}

orgUI(Lc,'cq',{P:'nP',O:'nO',A:'nA',N:'nOn'});
orgUI(Rc,'dang',{P:'dP',O:'dO',A:'dA'});

/* ---------- Danh bạ nhân sự & phòng chuyên môn (Chính quyền) ---------- */
const DEF_DIR={
 ttLead:[
  {role:'GIÁM ĐỐC TRUNG TÂM',name:'',power:''},
  {role:'PHÓ GIÁM ĐỐC TRUNG TÂM',name:'',power:'KT. GIÁM ĐỐC'},
  {role:'PHÓ GIÁM ĐỐC TRUNG TÂM',name:'',power:'KT. GIÁM ĐỐC'}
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
  {role:'GIÁM ĐỐC SỞ',name:'',power:''},
  {role:'PHÓ GIÁM ĐỐC SỞ',name:'',power:'KT. GIÁM ĐỐC'},
  {role:'PHÓ GIÁM ĐỐC SỞ',name:'',power:'KT. GIÁM ĐỐC'}
 ],
 soDepts:[
  {name:'Văn phòng Sở',head:''},
  {name:'Phòng Kế hoạch - Tài chính',head:''},
  {name:'Phòng Quản lý Khoa học',head:''},
  {name:'Phòng Quản lý Công nghệ và Chuyên ngành',head:''},
  {name:'Phòng Chuyển đổi số',head:''},
  {name:'Phòng Bưu chính, Viễn thông và An toàn thông tin',head:''},
  {name:'Thanh tra Sở',head:''}
 ]
};
const cloneDir=d=>JSON.parse(JSON.stringify(d));
function ensureDir(){
 const had=C.dir&&typeof C.dir==='object';
 if(!had){
  C.dir=cloneDir(DEF_DIR);
  const old=(C.leaders||'').split('\n').map(x=>x.split('|').map(s=>s.trim())).filter(a=>a[0]&&a[1]);
  old.forEach(([role,name,power])=>{
   const isPgd=/PHÓ/i.test(role);
   const slot=C.dir.ttLead.find(x=>!x.name&&(/PHÓ/i.test(x.role)===isPgd));
   if(slot){slot.role=role;slot.name=name;if(power)slot.power=power}
   else C.dir.ttLead.push({role,name,power:power||''});
  });
 }
 ['ttLead','ttRooms','ttDepts','specialists','soLead','soDepts'].forEach(k=>{
  if(!Array.isArray(C.dir[k]))C.dir[k]=cloneDir(DEF_DIR[k]);
 });
 C.dir.ttLead=C.dir.ttLead.map(x=>({role:String(x.role||''),name:String(x.name||''),power:String(x.power||'')}));
 C.dir.soLead=C.dir.soLead.map(x=>({role:String(x.role||''),name:String(x.name||''),power:String(x.power||'')}));
 C.dir.ttRooms=C.dir.ttRooms.map(x=>({name:String(x.name||''),abbr:String(x.abbr||'').toUpperCase()}));
 C.dir.ttDepts=C.dir.ttDepts.map(x=>({dept:String(x.dept||''),role:String(x.role||''),name:String(x.name||'')}));
 C.dir.specialists=C.dir.specialists.map(x=>({dept:String(x.dept||''),role:String(x.role||'Chuyên viên'),name:String(x.name||'')}));
 C.dir.soDepts=C.dir.soDepts.map(x=>({name:String(x.name||''),head:String(x.head||'')}));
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
 if(OT&&Array.isArray(OT.cq))OT.cq.filter(x=>x.p==='ttdmst'||isRoomNode(OT.cq,x)).forEach(x=>add(x.s||sent(x.n),x.a));
 C.dir.ttDepts.forEach(x=>add(x.dept,''));
 C.dir.specialists.forEach(x=>add(x.dept,''));
 return out;
}

function syncRoomsToOrg(){
 ensureDir();
 if(!OT||!Array.isArray(OT.cq))return;
 const baseRooms=C.dir.ttRooms.filter(x=>x.name.trim());
 baseRooms.forEach(rm=>{
  const up=rm.name.trim().toUpperCase(),ab=rm.abbr.trim().toUpperCase();
  const ex=OT.cq.find(x=>x.p==='ttdmst'&&(x.n.toUpperCase()===up||(x.s&&x.s.toLowerCase()===rm.name.trim().toLowerCase())));
  if(ex){if(ab)ex.a=ab}
  else{const item=mk('rm'+Date.now()+Math.random().toString(36).slice(2,5),up,'ttdmst',ab,up,rm.name.trim());item.custom=true;OT.cq.push(item)}
 });
 ls.s('vts-org',OT);
 if(Lc._orgSync)Lc._orgSync();
 if(typeof syncSoanOrg==='function')syncSoanOrg();
}

const DIR_TABS=[
 ['soLead','Lãnh đạo Sở (Giám đốc, Phó Giám đốc)','+ Thêm lãnh đạo Sở','Chức vụ · Họ và tên · Quyền hạn ký (nếu có)'],
 ['ttLead','Lãnh đạo Trung tâm (Giám đốc, Phó Giám đốc)','+ Thêm lãnh đạo Trung tâm','Chức vụ · Họ và tên · Quyền hạn ký (nếu có)'],
 ['soDepts','Các phòng thuộc Sở','+ Thêm phòng thuộc Sở','Tên phòng thuộc Sở · Lãnh đạo phòng (tùy chọn)'],
 ['ttRooms','Các phòng thuộc Trung tâm','+ Thêm phòng thuộc Trung tâm','Tên đầy đủ phòng · Viết tắt ký hiệu CV (VD: TTTK, PTHST)'],
 ['ttDepts','Lãnh đạo phòng (theo từng phòng)','+ Thêm trưởng/phó phòng','Phòng · Chức danh (Trưởng/Phó phòng) · Họ và tên'],
 ['specialists','Chuyên viên (theo từng phòng)','+ Thêm chuyên viên','Phòng · Chức danh (VD: Chuyên viên) · Họ và tên']
];
let openDirKey='ttLead',dirRoomFilter='__all__',_redrawDir=()=>{};

function staffDirUI(box,t){
 const h=document.createElement('b');h.style.cssText='display:block;margin-top:14px';h.textContent='Danh bạ nhân sự & phòng chuyên môn – Khối Chính quyền';
 const sub=document.createElement('p');sub.className='mu';sub.style.margin='4px 0 6px';sub.textContent='Nhấn vào từng nhóm bên dưới để mở/thu gọn và cấu hình danh sách sử dụng nhanh ở tab Soạn thảo.';
 const acc=document.createElement('div');acc.className='dir-acc';
 box.append(h,sub,acc,t);t.style.display='none';

 const cntOf=k=>k==='soDepts'||k==='ttRooms'?C.dir[k].filter(x=>x.name.trim()).length:C.dir[k].filter(x=>x.name.trim()).length+'/'+C.dir[k].length;

 const renderBody=(k,rooms)=>{
  const meta=DIR_TABS.find(x=>x[0]===k);
  const arr=C.dir[k];
  let filterHtml='',rowsHtml='';
  if(k==='ttDepts'||k==='specialists'){
   if(dirRoomFilter!=='__all__'&&!rooms.some(r=>r.name===dirRoomFilter))dirRoomFilter='__all__';
   filterHtml=`<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px"><span class="mu" style="white-space:nowrap;font-size:12.5px">Lọc theo phòng:</span><select id="dir-rm-flt" style="flex:1;min-width:160px"><option value="__all__">Tất cả các phòng (${arr.length})</option>${rooms.map(r=>`<option value="${at(r.name)}"${dirRoomFilter===r.name?' selected':''}>${esc(r.name)}${r.abbr?' ('+esc(r.abbr)+')':''}</option>`).join('')}</select></div>`;
  }
  const rmSelect=(val)=>{
   const opts=rooms.map(r=>`<option value="${at(r.name)}"${r.name===val?' selected':''}>${esc(r.name)}</option>`).join('');
   const extra=val&&!rooms.some(r=>r.name===val)?`<option value="${at(val)}" selected>${esc(val)}</option>`:'';
   return `<select data-f="dept">${extra}${opts}<option value=""${!val?' selected':''}>— Chọn phòng —</option></select>`;
  };
  if(k==='ttLead'||k==='soLead'){
   rowsHtml=arr.map((r,i)=>`<div class="lr" data-idx="${i}"><input maxlength="80" data-f="role" value="${at(r.role)}" placeholder="Chức vụ"><input maxlength="80" data-f="name" value="${at(r.name)}" placeholder="Họ và tên"><input maxlength="60" data-f="power" value="${at(r.power)}" placeholder="VD: KT. GIÁM ĐỐC"><button type="button" class="btn" data-x="${i}" title="Xóa">×</button></div>`).join('');
  }else if(k==='ttRooms'){
   rowsHtml=arr.map((r,i)=>`<div class="lr2" data-idx="${i}"><input maxlength="120" data-f="name" value="${at(r.name)}" placeholder="Tên phòng (VD: Phòng Thông tin - Thống kê)"><input maxlength="20" data-f="abbr" value="${at(r.abbr)}" placeholder="Viết tắt (VD: TTTK)"><button type="button" class="btn" data-x="${i}" title="Xóa">×</button></div>`).join('');
  }else if(k==='ttDepts'){
   rowsHtml=arr.map((r,i)=>(dirRoomFilter!=='__all__'&&r.dept!==dirRoomFilter)?'':`<div class="lr" data-idx="${i}">${rmSelect(r.dept)}<input maxlength="60" data-f="role" value="${at(r.role)}" placeholder="TRƯỞNG PHÒNG / PHÓ TRƯỞNG PHÒNG"><input maxlength="80" data-f="name" value="${at(r.name)}" placeholder="Họ và tên"><button type="button" class="btn" data-x="${i}" title="Xóa">×</button></div>`).join('');
  }else if(k==='specialists'){
   rowsHtml=arr.map((r,i)=>(dirRoomFilter!=='__all__'&&r.dept!==dirRoomFilter)?'':`<div class="lr" data-idx="${i}">${rmSelect(r.dept)}<input maxlength="60" data-f="role" value="${at(r.role)}" placeholder="Chuyên viên"><input maxlength="80" data-f="name" value="${at(r.name)}" placeholder="Họ và tên"><button type="button" class="btn" data-x="${i}" title="Xóa">×</button></div>`).join('');
  }else{
   rowsHtml=arr.map((r,i)=>`<div class="lr2" data-idx="${i}"><input maxlength="120" data-f="name" value="${at(r.name)}" placeholder="Tên phòng thuộc Sở"><input maxlength="80" data-f="head" value="${at(r.head)}" placeholder="Lãnh đạo phòng (tùy chọn)"><button type="button" class="btn" data-x="${i}" title="Xóa">×</button></div>`).join('');
  }
  return `<div class="dir-body">${filterHtml}<div class="mu" style="font-size:12px;margin-bottom:4px">${esc(meta[3])} (tối đa 60 mục)</div>${rowsHtml||'<p class="mu">Chưa có mục nào trong bộ lọc này.</p>'}<div class="bar" style="margin-top:8px"><button type="button" class="btn" data-add="1">${esc(meta[2])}</button><button type="button" class="btn" data-rst="1">Khôi phục mẫu TTĐMST & Sở KH&CN</button></div></div>`;
 };

 const draw=()=>{
  ensureDir();
  const rooms=getTtRooms();
  acc.innerHTML=DIR_TABS.map(([k,lbl])=>{
   const isOpen=openDirKey===k;
   return `<div class="dir-item${isOpen?' on':''}" data-dk="${k}"><button type="button" class="dir-hd" data-dt="${k}" aria-expanded="${isOpen?'true':'false'}"><span>${esc(lbl)} <span class="mu dir-cnt" style="font-weight:400;font-size:12px">(${cntOf(k)})</span></span><span aria-hidden="true">${isOpen?'▾':'▸'}</span></button>${isOpen?renderBody(k,rooms):''}</div>`;
  }).join('');
 };

 const onEdit=e=>{
  if(!openDirKey)return;
  if(e.target.id==='dir-rm-flt'){dirRoomFilter=e.target.value;draw();return}
  const inp=e.target.closest('[data-f]');if(!inp)return;
  const row=inp.closest('[data-idx]');if(!row)return;
  const idx=+row.dataset.idx;
  if(idx<0||!C.dir[openDirKey][idx])return;
  let val=inp.value.replace(/\|/g,'');
  if(openDirKey==='ttRooms'&&inp.dataset.f==='abbr')val=val.toUpperCase();
  C.dir[openDirKey][idx][inp.dataset.f]=val;
  if(openDirKey==='ttLead')syncDirToLegacy();
  if(openDirKey==='ttRooms')syncRoomsToOrg();
  fillLead();fillPtPickers();if(typeof syncSoanOrg==='function')syncSoanOrg();
  const cntEl=acc.querySelector(`.dir-item[data-dk="${openDirKey}"] .dir-cnt`);
  if(cntEl)cntEl.textContent=`(${cntOf(openDirKey)})`;
 };
 acc.addEventListener('input',onEdit);
 acc.addEventListener('change',onEdit);
 acc.addEventListener('click',async e=>{
  const hd=e.target.closest('.dir-hd[data-dt]');
  if(hd){const k=hd.dataset.dt;openDirKey=(openDirKey===k?null:k);draw();return}
  if(!openDirKey)return;
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.x!=null){
   const idx=+b.dataset.x,item=C.dir[openDirKey][idx];if(!item)return;
   const lbl=[item.role,item.name||item.dept].filter(Boolean).join(' – ')||'mục này';
   if(!(await uiConfirm('Bạn có chắc muốn xóa “'+lbl+'” khỏi danh bạ?','Xác nhận xóa')))return;
   C.dir[openDirKey].splice(idx,1);
   if(openDirKey==='ttLead')syncDirToLegacy();
   if(openDirKey==='ttRooms')syncRoomsToOrg();
   draw();fillLead();fillPtPickers();return;
  }
  if(b.dataset.add){
   if(C.dir[openDirKey].length>=60){msg('Mỗi nhóm tối đa 60 mục.');return}
   const defRm=(dirRoomFilter!=='__all__'&&dirRoomFilter)||(getTtRooms()[0]?.name)||'';
   const emptyRow=openDirKey==='ttLead'?{role:'PHÓ GIÁM ĐỐC TRUNG TÂM',name:'',power:'KT. GIÁM ĐỐC'}:openDirKey==='soLead'?{role:'PHÓ GIÁM ĐỐC SỞ',name:'',power:'KT. GIÁM ĐỐC'}:openDirKey==='ttRooms'?{name:'',abbr:''}:openDirKey==='ttDepts'?{dept:defRm,role:'PHÓ TRƯỞNG PHÒNG',name:''}:openDirKey==='specialists'?{dept:defRm,role:'Chuyên viên',name:''}:{name:'',head:''};
   C.dir[openDirKey].push(emptyRow);draw();return;
  }
  if(b.dataset.rst){
   if(!(await uiConfirm('Bạn có chắc muốn khôi phục danh bạ nhân sự & phòng chuyên môn về mẫu mặc định của Trung tâm Đổi mới sáng tạo và Sở KH&CN? Các tên tự nhập sẽ bị đặt lại.','Xác nhận khôi phục mẫu','Khôi phục')))return;
   C.dir=cloneDir(DEF_DIR);dirRoomFilter='__all__';syncDirToLegacy();syncRoomsToOrg();draw();fillLead();fillPtPickers();msg('Đã khôi phục mẫu danh bạ TTĐMST & Sở KH&CN.');
  }
 });
 _redrawDir=draw;
 draw();
}

function led(box,t,title){const h=document.createElement('b');h.style.cssText='display:block;margin-top:14px';h.textContent=title;const w=document.createElement('div');box.append(h,w,t);t.style.display='none';
 const rows=()=>t.value.split('\n').map(x=>x.split('|').map(s=>s.trim())).filter(a=>a.some(Boolean)),
 coll=()=>[...w.querySelectorAll('.lr')].map(r=>[...r.querySelectorAll('input')].map(i=>i.value.replace(/\|/g,'').trim())),
 save=a=>{t.value=a.map(r=>r.join(' | ')).join('\n');t.dispatchEvent(new Event('input',{bubbles:true}))},
 draw=(a=rows())=>{w.innerHTML='<div class="mu" style="font-size:12px">Chức vụ · Họ và tên · Quyền hạn ký (nếu có, tối đa 30 người)</div>'+a.map((r,i)=>`<div class="lr">${[0,1,2].map(j=>`<input maxlength="80" value="${at(r[j]||'')}" placeholder="${['Chức vụ','Họ và tên','VD: KT. GIÁM ĐỐC'][j]}">`).join('')}<button type="button" class="btn" data-x="${i}" title="Xóa">×</button></div>`).join('')+'<button type="button" class="btn" data-a="1">+ Thêm người</button>'};
 w.addEventListener('input',()=>save(coll()));
 w.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const a=coll();
  if(b.dataset.x!=null){const idx=+b.dataset.x,r=a[idx]||[];const lbl=[r[0],r[1]].filter(Boolean).join(' – ')||'mục này';if(!(await uiConfirm('Bạn có chắc muốn xóa “'+lbl+'” khỏi danh bạ lãnh đạo?','Xác nhận xóa')))return;a.splice(idx,1);save(a);draw()}
  else{
   if(a.length>=30){msg('Danh bạ lãnh đạo tối đa 30 người cho mỗi khối.');return}
   if(a.some(r=>!r[0]&&!r[1])){msg('Hãy nhập thông tin vào dòng trống hiện có trước khi thêm người mới.');return}
   a.push(['','','']);draw(a)
  }});
 draw()}

staffDirUI(Lc,ta);
const t2=ta.cloneNode(false);t2.setAttribute('data-c','leadersD');t2.value=C.leadersD;
t2.addEventListener('input',()=>{C.leadersD=t2.value;fillLead()});
led(Rc,t2,'Danh bạ lãnh đạo – Khối Đảng (Bí thư, Phó Bí thư…)');

/* ---------- Chọn nhanh Cơ quan / Phòng ban hành ngay tại tab Soạn thảo ---------- */
let syncSoanOrg=()=>{};
(function initSoanOrg(){
 const box=q('#soan-org');if(!box)return;
 box.className='soan-org';
 box.innerHTML='<div class="row"><div><label id="dr-lb-p">Chọn cơ quan chủ quản</label><select id="dr-org-p"></select></div><div><label id="dr-lb-o">Chọn cơ quan ban hành</label><select id="dr-org-o"></select></div></div>';
 const lbP=q('#dr-lb-p'),lbO=q('#dr-lb-o'),sp=q('#dr-org-p'),so=q('#dr-org-o');
 const key=()=>mode==='dang'?'dang':'cq';
 const nodes=()=>OT[key()],by=i=>nodes().find(x=>x.id==i),dp=x=>x.p&&by(x.p)?1+dp(by(x.p)):0;
 const isRoom=x=>isRoomNode(nodes(),x);
 const tree=()=>{const out=[],seen=new Set(),walk=pid=>{nodes().filter(x=>(x.p||'')==pid&&!isRoom(x)).forEach(x=>{if(seen.has(x.id))return;seen.add(x.id);out.push(x);walk(x.id)})};walk('');nodes().filter(x=>!isRoom(x)&&!seen.has(x.id)).forEach(x=>out.push(x));return out};
 const updLbls=()=>{const p=by(sp.value),isTt=key()==='cq'&&p&&(p.id==='ttdmst'||/TRUNG TÂM ĐỔI MỚI SÁNG TẠO/i.test(p.n||p.f||''));lbP.textContent=isTt?'Chọn cơ quan ban hành':'Chọn cơ quan chủ quản';lbO.textContent=isTt?'Chọn phòng soạn văn bản':'Chọn cơ quan ban hành'};
 const fillO=()=>{so.innerHTML=nodes().filter(x=>x.p==sp.value).map(x=>`<option value="${x.id}">${esc(x.n)}${x.custom?' (tự thêm)':''}</option>`).join('')||'<option value="">(chưa có đơn vị cấp dưới)</option>';updLbls()};
 syncSoanOrg=()=>{
  const k=key(),P=k==='dang'?C.dP:C.nP,O=k==='dang'?C.dO:C.nO;
  sp.innerHTML=tree().map(x=>`<option value="${x.id}">${'– '.repeat(dp(x))+esc(x.f)}</option>`).join('');
  const p=nodes().find(x=>!isRoom(x)&&x.f==P);if(p)sp.value=p.id;
  fillO();
  const o=nodes().find(x=>x.p==sp.value&&(x.n==O||x.f==O||(O&&x.n.indexOf(O)===0)));if(o)so.value=o.id;
  updLbls();
 };
 const applySoan=()=>{
  const k=key(),p=by(sp.value),o=by(so.value);
  applyOrgPair(k,p,o);
  if(k==='cq'&&Lc._orgSync)Lc._orgSync();
  if(k==='dang'&&Rc._orgSync)Rc._orgSync();
  sync();fillPtPickers();render();
 };
 sp.onchange=()=>{fillO();applySoan()};
 so.onchange=applySoan;
 syncSoanOrg();
})();

/* ---------- Chọn nhanh người ký & nhân sự Phiếu trình ---------- */
let _leadMap=[];
fillLead=function(){
 ensureDir();
 const sel=$('#lead'),dl=$('#dl-names');
 const names=new Set();
 const addName=v=>{const s=String(v||'').trim();if(s)names.add(s)};
 C.dir.ttLead.forEach(x=>addName(x.name));
 C.dir.soLead.forEach(x=>addName(x.name));
 C.dir.ttDepts.forEach(x=>addName(x.name));
 C.dir.specialists.forEach(x=>addName(x.name));
 C.dir.soDepts.forEach(x=>addName(x.head));
 (C.leadersD||'').split('\n').forEach(x=>{const p=x.split('|')[1];if(p)addName(p)});
 if(dl)dl.innerHTML=[...names].map(n=>`<option value="${at(n)}">`).join('');

 if(!sel)return;
 if(mode==='dang'){
  const ld=leaders();
  _leadMap=ld.map(a=>({cv:a[0]||'',ten:a[1]||'',quyen:a[2]||''}));
  sel.innerHTML='<option value="">— chọn —</option>'+_leadMap.map((x,i)=>`<option value="${i}">${esc(x.cv+(x.ten?' – '+x.ten:''))}</option>`).join('');
  return;
 }
 _leadMap=[];
 const grp=(title,items)=>{
  const opts=items.map(it=>{const idx=_leadMap.length;_leadMap.push(it.data);return `<option value="${idx}">${esc(it.label)}</option>`}).join('');
  return opts?`<optgroup label="${at(title)}">${opts}</optgroup>`:'';
 };
 const g1=grp('Lãnh đạo Sở',C.dir.soLead.filter(x=>x.role||x.name).map(x=>({
  label:x.role+(x.name?' – '+x.name:' (chưa nhập tên)'),
  data:{cv:x.role,ten:x.name,quyen:x.power}
 })));
 const g2=grp('Lãnh đạo Trung tâm',C.dir.ttLead.filter(x=>x.role||x.name).map(x=>({
  label:x.role+(x.name?' – '+x.name:' (chưa nhập tên)'),
  data:{cv:x.role,ten:x.name,quyen:x.power}
 })));
 const soDeptCv=nm=>{
  const up=String(nm||'').trim().toUpperCase();
  if(!up)return '';
  if(/^(VĂN PHÒNG|THANH TRA)\b/.test(up))return 'CHÁNH '+up;
  return 'TRƯỞNG '+up;
 };
 const g3=grp('Các phòng thuộc Sở',C.dir.soDepts.filter(x=>x.name.trim()).map(x=>({
  label:x.name+(x.head?' – '+x.head:' (chưa nhập tên)'),
  data:{cv:soDeptCv(x.name),ten:x.head||'',quyen:'TL. GIÁM ĐỐC'}
 })));
 const ttItems=C.dir.ttDepts.filter(x=>x.name||x.dept).map(x=>{
  const rUp=(x.role||'TRƯỞNG PHÒNG').trim().toUpperCase();
  const dRaw=String(x.dept||'').trim();
  const dClean=dRaw.replace(/^Phòng\s+/i,'');
  const cv=(/PHÒNG$/.test(rUp)&&dClean)?`${rUp} ${dClean.toUpperCase()}`:`${rUp} ${dRaw.toUpperCase()}`.trim();
  const shortDept=dClean||dRaw;
  return{label:`${x.role||'Trưởng/Phó phòng'} ${shortDept}${x.name?' – '+x.name:' (chưa nhập tên)'}`,data:{cv,ten:x.name||'',quyen:'TL. GIÁM ĐỐC'}};
 });
 const seenTt=new Set(C.dir.ttDepts.map(x=>String(x.dept||'').trim().toLowerCase()).filter(Boolean));
 getTtRooms().forEach(rm=>{
  const k=rm.name.trim().toLowerCase();
  if(!k||seenTt.has(k))return;
  seenTt.add(k);
  const dClean=rm.name.trim().replace(/^Phòng\s+/i,'');
  ttItems.push({label:`TRƯỞNG PHÒNG ${dClean} (chưa nhập tên)`,data:{cv:`TRƯỞNG PHÒNG ${dClean.toUpperCase()}`,ten:'',quyen:'TL. GIÁM ĐỐC'}});
 });
 const g4=grp('Các phòng thuộc Trung tâm',ttItems);
 sel.innerHTML='<option value="">— chọn từ danh bạ —</option>'+g1+g2+g3+g4;
};
$('#lead').onchange=()=>{const v=$('#lead').value;if(v==='')return;const it=_leadMap[+v];if(!it)return;S.cv=it.cv;S.ten=it.ten||'';S.quyen=it.quyen||'';sync();render()};

let _ptOptMap={};
function fillPtPickers(){
 ensureDir();
 const setSel=(id,placeholder,groups,emptyHint)=>{
  const el=$(id);if(!el)return;
  _ptOptMap[id]=[];
  let html=`<option value="">${esc(placeholder)}</option>`,count=0;
  groups.forEach(g=>{
   const opts=g.items.filter(Boolean).map(it=>{const idx=_ptOptMap[id].length;_ptOptMap[id].push(it.val);count++;return `<option value="${idx}">${esc(it.label)}</option>`}).join('');
   if(opts)html+=g.title?`<optgroup label="${at(g.title)}">${opts}</optgroup>`:opts;
  });
  if(!count&&emptyHint)html+=`<option value="" disabled>${esc(emptyHint)}</option>`;
  el.innerHTML=html;
 };
 const spFilled=C.dir.specialists.filter(x=>x.name.trim());
 const dpFilled=C.dir.ttDepts.filter(x=>x.name.trim());
 const ttFilled=C.dir.ttLead.filter(x=>x.name.trim());
 const soFilled=C.dir.soLead.filter(x=>x.name.trim());
 const rooms=getTtRooms().map(r=>r.name);
 const soRooms=C.dir.soDepts.filter(x=>x.name.trim());
 const activeRm=(S.dvn||'').trim().toLowerCase();
 const groupByDept=(list,lblFn,valFn)=>{
  const map=new Map();
  list.forEach(x=>{const d=x.dept.trim()||'Khác';if(!map.has(d))map.set(d,[]);map.get(d).push({label:lblFn(x),val:valFn(x)})});
  const keys=[...map.keys()].sort((a,b)=>{
   const am=activeRm&&a.replace(/^Phòng\s+/i,'').toLowerCase()===activeRm?1:0;
   const bm=activeRm&&b.replace(/^Phòng\s+/i,'').toLowerCase()===activeRm?1:0;
   return bm-am;
  });
  return keys.map(k=>({title:k,items:map.get(k)}));
 };

 const isPho=r=>/(?:PHÓ|P\.?\s*GĐ|PGĐ)/i.test(String(r||''));
 const isGd=r=>!isPho(r)&&(/GIÁM\s*ĐỐC|GĐ/i.test(String(r||''))||!String(r||'').trim());
 const ttGd=ttFilled.filter(x=>isGd(x.role));
 const ttPgd=ttFilled.filter(x=>isPho(x.role));
 const soGd=soFilled.filter(x=>isGd(x.role));
 const soPgd=soFilled.filter(x=>isPho(x.role));
 const fillDl=(id,arr)=>{const dl=$(id);if(!dl)return;const seen=new Set();dl.innerHTML=arr.map(x=>String(x||'').trim()).filter(s=>s&&!seen.has(s)&&(seen.add(s),true)).map(s=>`<option value="${at(s)}">`).join('')};
 fillDl('#dl-nt',[...spFilled.map(x=>x.name),...dpFilled.map(x=>x.name)]);
 fillDl('#dl-ldp',dpFilled.map(x=>x.name));
 fillDl('#dl-tt-gd',ttGd.map(x=>x.name));
 fillDl('#dl-so-gd',soGd.map(x=>x.name));

 setSel('#pt-pick-nt','— Chọn nhanh Người trình —',[
  ...groupByDept(spFilled,x=>`${x.name} (${x.role||'Chuyên viên'})`,x=>({name:x.name,role:x.role||'Chuyên viên',dept:x.dept})),
  ...(dpFilled.length?[{title:'Trưởng / Phó phòng',items:dpFilled.map(x=>({label:`${x.name} (${x.role} – ${x.dept})`,val:{name:x.name,role:x.role||'Trưởng phòng',dept:x.dept}}))}]:[])
 ],'Chưa có tên chuyên viên – nhập ở tab 5. Cấu hình đơn vị');

 setSel('#pt-pick-ldp','— Chọn nhanh Lãnh đạo phòng —',
  groupByDept(dpFilled,x=>`${x.role} – ${x.name}`,x=>({name:x.name,role:x.role,dept:x.dept})),
 'Chưa có tên Trưởng/Phó phòng – nhập ở tab 5. Cấu hình đơn vị');

 setSel('#pt-pick-dvn','— Chọn nhanh phòng trình —',[
  {title:'Các phòng thuộc Trung tâm',items:rooms.map(r=>({label:r,val:r}))}
 ]);

 setSel('#pt-pick-ph','+ Thêm phòng liên quan thuộc Trung tâm',[
  {title:'Các phòng thuộc Trung tâm',items:rooms.map(r=>({label:r,val:r}))}
 ]);

 setSel('#pt-pick-gd','— Chọn nhanh Giám đốc Trung tâm —',[
  {title:'Giám đốc Trung tâm',items:ttGd.map(x=>({label:`${x.role} – ${x.name}`,val:x.name}))}
 ],'Chưa có tên Giám đốc Trung tâm – nhập ở tab 5. Cấu hình đơn vị');

 setSel('#pt-pick-pgd','+ Chọn nhanh Phó Giám đốc Trung tâm',[
  {title:'Phó Giám đốc Trung tâm',items:ttPgd.map(x=>({label:`${x.role} – ${x.name}`,val:x.name}))}
 ],'Chưa có tên Phó Giám đốc Trung tâm – nhập ở tab 5. Cấu hình đơn vị');

 setSel('#pt-pick-soph','+ Thêm phòng thuộc Sở',[
  {title:'Các phòng thuộc Sở KH&CN',items:soRooms.map(x=>({label:x.name+(x.head?' ('+x.head+')':''),val:x.name}))}
 ]);

 setSel('#pt-pick-sopgd','+ Chọn nhanh Phó Giám đốc Sở',[
  {title:'Phó Giám đốc Sở',items:soPgd.map(x=>({label:`${x.role} – ${x.name}`,val:x.name}))}
 ],'Chưa có tên Phó Giám đốc Sở – nhập ở tab 5. Cấu hình đơn vị');

 setSel('#pt-pick-sogd','— Chọn nhanh Giám đốc Sở —',[
  {title:'Giám đốc Sở',items:soGd.map(x=>({label:`${x.role} – ${x.name}`,val:x.name}))}
 ],'Chưa có tên Giám đốc Sở – nhập ở tab 5. Cấu hình đơn vị');
}

const shortName=nm=>{const ps=String(nm||'').trim().split(/\s+/).filter(Boolean);return ps.length?ps[ps.length-1]:''};
const formatNtInfo=(name,role,dept)=>{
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
 return tail?`${nm} - ${tail}`:nm;
};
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
const bindSel=(id,fn)=>{const el=$(id);if(!el)return;el.onchange=()=>{if(el.value==='')return;const v=(_ptOptMap[id]||[])[+el.value];el.value='';if(v==null)return;fn(v);sync();vis();syncSoanOrg();render()}};
bindSel('#pt-pick-nt',v=>{
 S.nt=v.name;
 S.ntRole=v.role||'Chuyên viên';
 if(v.dept){
  S.dvn=v.dept.replace(/^Phòng\s+/i,'');
  const rm=getTtRooms().find(r=>r.name.trim().toLowerCase()===v.dept.trim().toLowerCase());
  if(rm&&rm.abbr){setC('dv',rm.abbr);S.dv=rm.abbr}
 }
 const deptFull=v.dept||(S.dvn?'Phòng '+S.dvn:'');
 const info=formatNtInfo(v.name,S.ntRole,deptFull);
 S.ntInfo=info;
 if(S.nd&&/^Người trình:/m.test(S.nd))S.nd=S.nd.replace(/^Người trình:.*$/m,'Người trình: '+info);
 applyDrafterToNn(shortName(v.name),S.dv||C.dv);
});
const ntIn=q('[data-k=nt]');
if(ntIn)ntIn.addEventListener('change',()=>{
 const nm=(S.nt||'').trim();
 const prevInfo=S.ntInfo||'';
 const info=nm?formatNtInfo(nm,S.ntRole||'Chuyên viên',S.dvn?'Phòng '+S.dvn:''):'';
 S.ntInfo=info;
 if(S.nd&&/^Người trình:/m.test(S.nd)){
  const curLine=(S.nd.match(/^Người trình:\s*(.*)$/m)||[])[1]||'';
  if(!curLine||curLine==='…'||curLine===prevInfo)S.nd=S.nd.replace(/^Người trình:.*$/m,'Người trình: '+(info||'…'));
 }
 applyDrafterToNn(shortName(nm),S.dv||C.dv);
 sync();render();
});
bindSel('#pt-pick-ldp',v=>{S.ldp=v.name;S.ldpRole=/^(TRƯỞNG PHÒNG|PHÓ TRƯỞNG PHÒNG)$/i.test(v.role)?v.role.toUpperCase():'';if(!S.dvn&&v.dept)S.dvn=v.dept.replace(/^Phòng\s+/i,'')});
bindSel('#pt-pick-dvn',v=>{S.dvn=String(v).replace(/^Phòng\s+/i,'')});
bindSel('#pt-pick-ph',v=>{S.phOn=true;S.ph=appendLine(S.ph,String(v).replace(/^Phòng\s+/i,''));});
bindSel('#pt-pick-gd',v=>{S.gd=v});
bindSel('#pt-pick-pgd',v=>{S.pgdOn=true;S.pgd=appendLine(S.pgd,v);});
bindSel('#pt-pick-soph',v=>{S.soPhOn=true;S.soPh=appendLine(S.soPh,v);});
bindSel('#pt-pick-sopgd',v=>{S.soPgdOn=true;S.soPgd=appendLine(S.soPgd,v);});
bindSel('#pt-pick-sogd',v=>{S.soGdOn=true;S.soGd=v});

const _cfiOrig=$('#cfi')&&$('#cfi').onclick;
if(_cfiOrig)$('#cfi').onclick=()=>{_cfiOrig();ensureDir();syncDirToLegacy();syncRoomsToOrg();_redrawDir();fillLead();fillPtPickers();syncSoanOrg()};
const _usetplOrig=$('#usetpl')&&$('#usetpl').onclick;
if(_usetplOrig)$('#usetpl').onclick=()=>{_usetplOrig();if(kind()=='pt'){ensureDir();const isP=r=>/(?:PHÓ|P\.?\s*GĐ|PGĐ)/i.test(String(r||''));const gd=C.dir.ttLead.find(x=>!isP(x.role)&&/GIÁM\s*ĐỐC|GĐ/i.test(x.role)&&x.name);const pgd=C.dir.ttLead.find(x=>isP(x.role)&&x.name);if(gd)S.gd=gd.name;if(pgd)S.pgd=pgd.name;sync();render()}};
fillPtPickers();syncSoanOrg();

/* ---------- Tra cứu và Lịch sử theo khối ---------- */
let kbF='cq',hsF='cq',hsFolder='__all__';
function seg(target,get,set,fn){const d=document.createElement('div');d.className='bar blk';
 d.innerHTML=[['','Tất cả'],['cq','Khối Chính quyền'],['dang','Khối Đảng']].map(x=>`<button class="btn" data-f="${x[0]}">${x[1]}</button>`).join('');
 const mark=()=>[...d.children].forEach(b=>b.classList.toggle('on',b.dataset.f==get()));
 d._mark=mark;
 d.onclick=e=>{const b=e.target.closest('button');if(!b)return;set(b.dataset.f);mark();fn()};mark();target.before(d);return d}
kb=function(){const s=$('#q').value.toLowerCase();
 $('#kb').innerHTML=KB.filter(k=>{const dg=/Đảng/.test(k[0]),ch=/^(Ngày tháng|Văn bản liên quan|Cảnh báo tệp cài đặt)/.test(k[0]);return(!kbF||ch||(kbF=='dang')==dg)&&(k[0]+k[1]).toLowerCase().includes(s)}).map(k=>{const dg=/Đảng/.test(k[0]),ch=/^(Ngày tháng|Văn bản liên quan|Cảnh báo tệp cài đặt)/.test(k[0]);const tag=ch?'Chung 2 khối':(dg?'Khối Đảng':'Khối Chính quyền');return `<div class="it ok"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>${esc(k[0])}</b><span class="tag">${tag}</span></div>${esc(k[1])}</div>`}).join('')||'<p class="mu">Không có kết quả.</p>'};
$('#q').oninput=()=>kb();
hist=function(){const h=ls.g('vts-hs',[]),folders=hsFolders();
 if(hsFolder!=='__all__'&&hsFolder!=='__none__'&&!folders.includes(hsFolder))hsFolder='__all__';
 const byMode=h.map((x,i)=>[x,i]).filter(([x])=>!hsF||x.mode==(hsF=='dang'?'dang':'nn'));
 const cntOf=f=>byMode.filter(([x])=>(x.folder||'')===f).length;
 const noneCnt=cntOf('');
 const v=byMode.filter(([x])=>hsFolder==='__all__'?!0:hsFolder==='__none__'?!(x.folder||''):(x.folder||'')===hsFolder);
 const isCustomFd=hsFolder!=='__all__'&&hsFolder!=='__none__';
 const fbar=`<div class="hs-fbar"><div class="hs-ftabs"><button type="button" class="btn${hsFolder==='__all__'?' on':''}" data-hf="__all__">Tất cả (${byMode.length})</button>${folders.map(f=>`<button type="button" class="btn${hsFolder===f?' on':''}" data-hf="${at(f)}">📁 ${esc(f)} (${cntOf(f)})</button>`).join('')}${folders.length?`<button type="button" class="btn${hsFolder==='__none__'?' on':''}" data-hf="__none__">Chưa phân loại (${noneCnt})</button>`:''}</div><div class="hs-facts"><button type="button" class="btn" id="hs-add-fd">+ Thư mục mới</button>${isCustomFd?`<button type="button" class="btn" id="hs-ren-fd">Đổi tên thư mục</button><button type="button" class="btn" id="hs-del-fd">Xóa thư mục</button>`:''}</div></div>`;
 const listHtml=v.length?v.map(([x,i])=>{const title=x.name||x.S.ty||'(Chưa có trích yếu)';const subTy=x.name&&x.S.ty&&x.name!==x.S.ty?` · Trích yếu: ${esc(x.S.ty)}`:'';const fdTag=x.folder?` <span class="tag">📁 ${esc(x.folder)}</span>`:'';return `<div class="it ok" style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap"><div><b>${esc(title)}</b>${fdTag}<br><span class="mu">${x.mode=='nn'?'Khối Chính quyền':'Khối Đảng'} · ${esc(x.S.type)} · ${new Date(x.t).toLocaleString('vi-VN')}${subTy}</span></div><div class="bar" style="margin:0"><button class="btn" data-o="${i}">Mở</button><button class="btn" data-rn="${i}">Đổi tên</button><button class="btn" data-mv="${i}">Thư mục</button><button class="btn" data-d="${i}">Xóa</button></div></div>`}).join(''):`<p class="mu">${isCustomFd?`Thư mục “${esc(hsFolder)}” chưa có bản lưu nào.`:'Chưa có bản nào được lưu.'}</p>`;
 $('#hs').innerHTML=fbar+listHtml;
 $$('[data-hf]').forEach(b=>b.onclick=()=>{hsFolder=b.dataset.hf;hist()});
 const addFd=q('#hs-add-fd');if(addFd)addFd.onclick=async()=>{const nm=await uiPrompt('Tạo thư mục mới','','VD: Công văn 2026','Tạo');if(nm===null)return;if(!nm){msg('Tên thư mục không được để trống.');return}const f=_ensureFolder(nm);hsFolder=f;hist();msg('Đã tạo thư mục “'+f+'”.')};
 const renFd=q('#hs-ren-fd');if(renFd)renFd.onclick=async()=>{const oldF=hsFolder;const nm=await uiPrompt('Đổi tên thư mục',oldF,'Nhập tên thư mục mới...','Cập nhật');if(nm===null)return;if(!nm){msg('Tên thư mục không được để trống.');return}if(nm===oldF)return;const cur=hsFolders();if(cur.some(f=>f!==oldF&&f.toLowerCase()===nm.toLowerCase())){msg('Thư mục “'+nm+'” đã tồn tại.');return}saveHsFolders(cur.map(f=>f===oldF?nm:f));h.forEach(x=>{if(x.folder===oldF)x.folder=nm});ls.s('vts-hs',h);if(ls.g('vts-last-folder','')===oldF)ls.s('vts-last-folder',nm);hsFolder=nm;hist();msg('Đã đổi tên thư mục thành “'+nm+'”.')};
 const delFd=q('#hs-del-fd');if(delFd)delFd.onclick=async()=>{const oldF=hsFolder;if(!(await uiConfirm('Bạn có chắc muốn xóa thư mục “'+oldF+'”? Các bản lưu bên trong sẽ được chuyển về mục Chưa phân loại.','Xác nhận xóa thư mục')))return;saveHsFolders(hsFolders().filter(f=>f!==oldF));h.forEach(x=>{if(x.folder===oldF)x.folder=''});ls.s('vts-hs',h);if(ls.g('vts-last-folder','')===oldF)ls.s('vts-last-folder','');hsFolder='__all__';hist();msg('Đã xóa thư mục “'+oldF+'”.')};
 $$('[data-o]').forEach(b=>b.onclick=()=>{const x=h[b.dataset.o];setMode(x.mode);S=drafts[x.mode]={...blankDraft(x.mode),...x.S};if(!T[mode].some(t=>t[0]==S.type))S.type='KH';fillSel();vis();sync();syncSoanOrg();fillPtPickers();render();nav('soan')});
 $$('[data-rn]').forEach(b=>b.onclick=async()=>{const i=+b.dataset.rn,x=h[i];if(!x)return;const cur=x.name||x.S.ty||'';const nm=await uiPrompt('Đổi tên bản lưu',cur,'Nhập tên mới...','Cập nhật');if(nm===null)return;if(!nm){msg('Tên bản lưu không được để trống.');return}x.name=nm;ls.s('vts-hs',h);hist();msg('Đã đổi tên bản lưu.')});
 $$('[data-mv]').forEach(b=>b.onclick=async()=>{const i=+b.dataset.mv,x=h[i];if(!x)return;const r=await _folderDlg({title:'Chuyển vào thư mục',showName:false,defFolder:x.folder||'',okText:'Cập nhật'});if(!r)return;x.folder=r.folder||'';ls.s('vts-hs',h);hist();msg(x.folder?'Đã chuyển vào thư mục “'+x.folder+'”.':'Đã chuyển về mục Chưa phân loại.')});
 $$('[data-d]').forEach(b=>b.onclick=async()=>{const i=+b.dataset.d,x=h[i];if(!x)return;const title=x.name||x.S.ty||'(Bản lưu)';if(!(await uiConfirm('Bạn có chắc muốn xóa bản lưu “'+title+'” khỏi lịch sử?','Xác nhận xóa bản lưu')))return;h.splice(i,1);ls.s('vts-hs',h);hist();msg('Đã xóa bản lưu.')})};
const kbSeg=seg(q('#kb'),()=>kbF,v=>kbF=v,()=>kb());
const hsSeg=seg(q('#hs'),()=>hsF,v=>hsF=v,()=>hist());
function syncModeFilters(m){const f=m==='dang'?'dang':'cq';kbF=f;hsF=f;if(kbSeg._mark)kbSeg._mark();if(hsSeg._mark)hsSeg._mark();kb();hist()}

/* ---------- 1. Quy chế văn thư riêng của đơn vị (tab 5) ---------- */
(function initUnitRulesUI(){
 const cfCard=q('#cf .card');if(!cfCard)return;
 const box=document.createElement('div');
 box.style.cssText='margin-top:16px;padding:12px;border:1px solid var(--bd);border-radius:10px;background:var(--bg)';
 box.innerHTML=`<b>Quy chế văn thư &amp; kiểm tra đặc thù của đơn vị</b>
  <p class="mu" style="margin:4px 0 8px">Đồng bộ theo quy chế văn thư của đơn vị (ngoài khung chung NĐ 30/2020 và HD 05-HD/VPTW).</p>
  <div class="row">
   <div><label>Tên quy chế / quy định áp dụng</label><input id="ur-name" maxlength="160" placeholder="VD: Quy chế văn thư Trung tâm Đổi mới sáng tạo"></div>
   <div><label>Ghi chú nhắc rà soát khi kiểm tra</label><input id="ur-notice" maxlength="180" placeholder="VD: Kiểm tra phân cấp ký thay trước khi trình"></div>
  </div>
  <label>Từ / cụm từ nhạy cảm hoặc cần cảnh báo khi xuất hiện (phân cách bằng dấu phẩy)</label>
  <input id="ur-forbid" maxlength="300" placeholder="VD: Mật, Tuyệt mật, Tối mật, Lưu hành nội bộ">`;
 const svBar=q('#svcf')?.parentElement;
 if(svBar)cfCard.insertBefore(box,svBar);else cfCard.appendChild(box);
 const syncUr=()=>{
  C.unitRules=C.unitRules||{};
  if(q('#ur-name'))q('#ur-name').value=C.unitRules.unitName||'';
  if(q('#ur-notice'))q('#ur-notice').value=C.unitRules.requiredNotice||'';
  if(q('#ur-forbid'))q('#ur-forbid').value=C.unitRules.forbiddenTerms||'';
 };
 syncUr();
 box.addEventListener('input',()=>{
  C.unitRules=C.unitRules||{};
  C.unitRules.unitName=q('#ur-name')?.value||'';
  C.unitRules.requiredNotice=q('#ur-notice')?.value||'';
  C.unitRules.forbiddenTerms=q('#ur-forbid')?.value||'';
 });
 window._vtsSyncUnitRulesUI=syncUr;
})();

/* ---------- 2. Chế độ riêng tư & Xóa nhanh dữ liệu cục bộ ---------- */
(function initPrivacyControls(){
 const chk=q('#vts-private-mode'),st=q('#vts-priv-status'),wipeBtn=q('#vts-quick-wipe');
 const upd=()=>{
  if(chk)chk.checked=!!window._vtsPrivateMode;
  if(st)st.textContent=window._vtsPrivateMode?'Đang bật: dự thảo & lịch sử chỉ giữ trong phiên hiện tại.':'';
 };
 upd();
 if(chk)chk.onchange=()=>{
  window._vtsPrivateMode=chk.checked;
  try{if(chk.checked)sessionStorage.setItem('vts-private-mode','1');else sessionStorage.removeItem('vts-private-mode')}catch(_){}
  upd();
  msg(chk.checked?'Đã bật chế độ riêng tư – bản lưu & lịch sử mới sẽ không ghi xuống localStorage.':'Đã tắt chế độ riêng tư.');
 };
 if(wipeBtn)wipeBtn.onclick=()=>{
  const ov=q('#vts-modal');if(!ov)return;
  ov.innerHTML=`<div class="vts-dlg" role="dialog" aria-modal="true">
   <h3>Xóa nhanh dữ liệu cục bộ</h3>
   <p>Chọn phạm vi xóa dữ liệu đang lưu trên trình duyệt của bạn:</p>
   <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px">
    <button type="button" class="btn warn" id="vts-wipe-session">1. Chỉ xóa dự thảo đang soạn &amp; lịch sử văn bản (giữ nguyên cấu hình đơn vị)</button>
    <button type="button" class="btn d" id="vts-wipe-all">2. Xóa toàn bộ dữ liệu trên trình duyệt (cấu hình, danh bạ, lịch sử, hồ sơ)</button>
   </div>
   <div class="bar"><button type="button" class="btn" id="vts-dlg-no">Đóng</button></div>
  </div>`;
  ov.classList.add('on');ov.setAttribute('aria-hidden','false');
  const close=()=>{ov.classList.remove('on');ov.setAttribute('aria-hidden','true');ov.innerHTML=''};
  ov.onclick=e=>{if(e.target===ov)close()};
  q('#vts-dlg-no').onclick=close;
  q('#vts-wipe-session').onclick=()=>{
   ['vts-hs','vts-hs-folders','vts-last-folder'].forEach(k=>{try{localStorage.removeItem(k)}catch(_){};delete _vtsMemStore[k]});
   drafts.nn=blankDraft('nn');drafts.dang=blankDraft('dang');S=drafts[mode];
   if(q('#rs'))q('#rs').value='';if(q('#res'))q('#res').innerHTML='';
   sync();vis();render();hist();close();
   msg('Đã xóa sạch dự thảo phiên hiện tại và lịch sử văn bản.');
  };
  q('#vts-wipe-all').onclick=()=>{
   try{Object.keys(localStorage).forEach(k=>{if(/^vts-/.test(k))localStorage.removeItem(k)})}catch(_){}
   try{Object.keys(sessionStorage).forEach(k=>{if(/^vts-/.test(k))sessionStorage.removeItem(k)})}catch(_){}
   close();msg('Đã xóa toàn bộ dữ liệu cục bộ – đang tải lại trang...');
   setTimeout(()=>location.reload(),600);
  };
 };
})();

/* ---------- 3. Sửa thể thức hàng loạt & Hoàn tác (Undo) ---------- */
const _batchUndoStack=[];
function updateUndoButtons(){
 const has=_batchUndoStack.length>0;
 ['soan-fix-undo','ra-fix-undo'].forEach(id=>{const b=q('#'+id);if(b)b.style.display=has?'':'none'});
}
function cleanTextBatch(txt,isNn){
 let t=String(txt||'').replace(/\r\n/g,'\n');
 t=t.replace(/[ \t]{2,}/g,' ');
 t=t.replace(/ ([,.;:!?])/g,(m,p,idx,str)=>{
  if(str.slice(Math.max(0,idx-2),idx+3).includes('./.'))return m;
  return p;
 });
 t=t.replace(/([,;:])([^\s\n\d./])/g,'$1 $2');
 t=t.replace(/\bngày\s+([1-9])\s+tháng/gi,'ngày 0$1 tháng');
 t=t.replace(/\btháng\s+([1-9])\s+năm/gi,'tháng 0$1 năm');
 t=isNn?t.replace(/Uỷ/g,'Ủy').replace(/uỷ/g,'ủy'):t.replace(/Ủy/g,'Uỷ').replace(/ủy/g,'uỷ');
 return t.split('\n').map(l=>l.trim()).filter((l,i,arr)=>l||(i>0&&arr[i-1])).join('\n').trim();
}
function runBatchFix(fromReview){
 const rsEl=q('#rs');
 _batchUndoStack.push({
  mode,
  S:JSON.parse(JSON.stringify(S)),
  rs:rsEl?rsEl.value:'',
  res:q('#res')?q('#res').innerHTML:''
 });
 if(_batchUndoStack.length>15)_batchUndoStack.shift();
 const isNn=mode!=='dang';
 if(/^\d$/.test(String(S.so||'').trim()))S.so='0'+String(S.so).trim();
 if(S.ty){
  S.ty=cleanTextBatch(S.ty,isNn).replace(/[.;,]+$/,'');
  if(!isNn&&kind()!='cv'&&S.ty)S.ty=S.ty.charAt(0).toLowerCase()+S.ty.slice(1);
 }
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
 sync();vis();render();updateUndoButtons();
 msg('Đã hoàn tác về nguyên trạng trước khi sửa thể thức hàng loạt.');
}
if(q('#soan-fix-batch'))q('#soan-fix-batch').onclick=()=>runBatchFix(false);
if(q('#soan-fix-undo'))q('#soan-fix-undo').onclick=undoBatchFix;
if(q('#ra-fix-batch'))q('#ra-fix-batch').onclick=()=>runBatchFix(true);
if(q('#ra-fix-undo'))q('#ra-fix-undo').onclick=undoBatchFix;
window.VtsBatchFix={run:runBatchFix,undo:undoBatchFix,hasUndo:()=>_batchUndoStack.length>0};

/* ---------- 4. Sao lưu & Khôi phục đa thiết bị (AES-256-GCM + SHA-256) ---------- */
(function initBackupRestoreUI(){
 const cfCard=q('#cf .card');if(!cfCard)return;
 const wrap=document.createElement('div');
 wrap.style.cssText='margin-top:16px;padding:12px;border:1px solid var(--bd);border-radius:10px;background:var(--bg)';
 wrap.innerHTML=`<b>Sao lưu &amp; Khôi phục đa thiết bị (tệp .json)</b>
  <p class="mu" style="margin:4px 0 8px">Xuất toàn bộ cấu hình, danh bạ lãnh đạo, lịch sử văn bản và hồ sơ cá nhân để chuyển sang máy tính hoặc điện thoại khác. Dữ liệu trên máy hiện tại được giữ nguyên.</p>
  <div class="vts-sec-warn" style="margin:0 0 10px">Cảnh báo: Gói sao lưu có thể chứa danh sách nhân sự, lãnh đạo và nội dung văn bản. Nên đặt mật khẩu mã hóa AES-256 trước khi gửi qua mạng hoặc lưu lên thiết bị dùng chung.</div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:6px;margin-bottom:8px">
   <label style="margin:0;display:flex;align-items:center;gap:6px;font-weight:500;color:var(--tx)"><input type="checkbox" id="bk-sc-cf" checked style="width:auto"> Cấu hình đơn vị, danh bạ &amp; quy chế</label>
   <label style="margin:0;display:flex;align-items:center;gap:6px;font-weight:500;color:var(--tx)"><input type="checkbox" id="bk-sc-hs" checked style="width:auto"> Lịch sử văn bản &amp; thư mục</label>
   <label style="margin:0;display:flex;align-items:center;gap:6px;font-weight:500;color:var(--tx)"><input type="checkbox" id="bk-sc-pf" checked style="width:auto"> Hồ sơ định dạng cá nhân</label>
   <label style="margin:0;display:flex;align-items:center;gap:6px;font-weight:500;color:var(--tx)"><input type="checkbox" id="bk-sc-dr" style="width:auto"> Bản nháp đang soạn hiện tại</label>
  </div>
  <div class="row">
   <div><label>Mật khẩu mã hóa / giải mã (khuyến nghị, để trống nếu không mã hóa)</label><input type="password" id="bk-pass" autocomplete="new-password" placeholder="Nhập mật khẩu bảo vệ tệp sao lưu..."></div>
   <div style="display:flex;align-items:flex-end;gap:8px;flex-wrap:wrap">
    <button type="button" class="btn p" id="bk-export">Tạo &amp; tải tệp sao lưu (.json)</button>
    <button type="button" class="btn" id="bk-import-btn">Nạp tệp sao lưu (.json)</button>
    <input type="file" id="bk-import-file" accept=".json,application/json" style="display:none">
   </div>
  </div>
  <div id="bk-preview" style="margin-top:8px"></div>`;
 cfCard.appendChild(wrap);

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
  msg(pass?'Đã tạo và tải xuống gói sao lưu đã mã hóa AES-256.':'Đã tạo và tải xuống tệp sao lưu JSON.');
 };

 const finp=q('#bk-import-file');
 q('#bk-import-btn').onclick=()=>finp.click();
 finp.onchange=async()=>{
  const file=finp.files[0];finp.value='';
  if(!file)return;
  const pv=q('#bk-preview');
  try{
   const txt=await file.text();
   const env=JSON.parse(txt);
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
     data=JSON.parse(plain);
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
     <button type="button" class="btn p" id="bk-apply-merge">Khôi phục kiểu Gộp thêm (giữ dữ liệu hiện có)</button>
     <button type="button" class="btn d" id="bk-apply-replace">Khôi phục kiểu Thay thế hoàn toàn</button>
    </div>
   </div>`;
   const applyRestore=async(replaceMode)=>{
    const ok=await uiConfirm(replaceMode?'Thay thế hoàn toàn sẽ ghi đè cấu hình, lịch sử và hồ sơ hiện có trên máy này bằng dữ liệu từ tệp sao lưu. Tiếp tục?':'Gộp thêm sẽ giữ nguyên dữ liệu hiện có và bổ sung các mục chưa có từ tệp sao lưu (cấu hình đơn vị sẽ được cập nhật nếu có trong gói).',replaceMode?'Xác nhận Thay thế dữ liệu':'Xác nhận Gộp dữ liệu',replaceMode?'Thay thế':'Gộp dữ liệu');
    if(!ok)return;
    if(data.config&&typeof data.config==='object'){
     C={...CD,...data.config};
     ls.s('vts-cf2',C);
     $$('[data-c]').forEach(e=>{if(e.dataset.c)e.value=C[e.dataset.c]||''});
     if(window._vtsSyncUnitRulesUI)window._vtsSyncUnitRulesUI();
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
     data.history.forEach(x=>{if(x&&!seen.has(sig(x))){seen.add(sig(x));cur.push(x)}});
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
     if(data.drafts.nn)drafts.nn={...blankDraft('nn'),...data.drafts.nn};
     if(data.drafts.dang)drafts.dang={...blankDraft('dang'),...data.drafts.dang};
     S=drafts[mode];
    }
    ensureDir();syncDirToLegacy();if(_redrawDir)_redrawDir();
    if(Lc._orgSync)Lc._orgSync();if(Rc._orgSync)Rc._orgSync();
    fillLead();fillPtPickers();syncSoanOrg();sync();vis();render();hist();
    pv.innerHTML='<div class="it ok">Đã khôi phục dữ liệu thành công!</div>';
    msg('Đã khôi phục dữ liệu từ tệp sao lưu.');
   };
   q('#bk-apply-merge').onclick=()=>applyRestore(false);
   q('#bk-apply-replace').onclick=()=>applyRestore(true);
  }catch(err){
   pv.innerHTML=`<div class="it er">${esc(err.message||'Không đọc được tệp sao lưu.')}</div>`;
  }
 };
})();

/* ---------- Làm mới ---------- */
fillLead();setMode(mode);syncModeFilters(mode);
})();
