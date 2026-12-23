const $ = id => document.getElementById(id);
const CHUA = 'Chưa phân loại', LA_APP = !!window.LA_APP;
const PHIEN_BAN = '21, ngày 23/12';
/* App trên iPhone cuộn trong khung giữa, còn lại thì cuộn cả trang. */
const cuon = y => { const t=document.documentElement.classList.contains('ios-app')?$('trang'):null; if(y==null) return t?t.scrollTop:scrollY; if(t) t.scrollTop=y; else scrollTo(0,y); };
const TAT = ''; // Link iCloud của phím tắt dùng chung, không chứa mã của ai.
const APP_URL = 'https://huydutyt.github.io/so-chi-tieu/';
const LY_DO = {'ghi nhớ':'Xếp theo lựa chọn trước của bạn','từ khóa':'Xếp theo nội dung chuyển khoản','cửa hàng':'Nhận ra tên cửa hàng','hóa đơn Grab':'Khớp với hóa đơn Grab trong Gmail','tự chọn':'Bạn đã tự chọn nhóm','nhập tay':'Bạn nhập tay','giữa tài khoản':'Chuyển giữa hai tài khoản của bạn, không tính là thu chi','luật':'Xếp theo luật bạn đặt'};
let CHE=false;
const soN = n => Math.round(n).toLocaleString('vi-VN');
const so = n => CHE ? '••••• đ' : soN(n)+' đ';
const tron = n => so(Math.round(n/1000)*1000);
const gon = n => { if(CHE) return '•••'; const a=Math.abs(n), f=(x,d)=>x.toLocaleString('vi-VN',{maximumFractionDigits:d}); return a>=1e9?f(n/1e9,2)+' tỷ':a>=1e6?f(n/1e6,a>=1e7?1:2)+' tr':a>=1e3?f(n/1e3,0)+'k':String(Math.round(n)); };
const kd = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
const dich = (m,k) => new Date(Date.UTC(+m.slice(0,4), +m.slice(5,7)-1+k, 1)).toISOString().slice(0,7);
const cong = (s,n) => new Date(Date.parse(s+'T00:00Z')+n*864e5).toISOString().slice(0,10);
const cach = (a,b) => Math.round((Date.parse(b+'T00:00Z')-Date.parse(a+'T00:00Z'))/864e5);
const thu7 = s => (new Date(s+'T00:00Z').getUTCDay()+6)%7;
const ngayGon = s => (+s.slice(8,10))+'/'+(+s.slice(5,7));
const lucGon = t => t.slice(11,16)+' ngày '+ngayGon(t);
const ngayDai = s => new Date(s.slice(0,10)+'T12:00').toLocaleDateString('vi-VN',{weekday:'long'})+', '+ngayGon(s)+(D&&s.slice(0,4)!==D.nay.slice(0,4)?'/'+s.slice(0,4):'');
const bayGio = () => new Date(Date.now()+252e5).toISOString().slice(0,16);
const nhapTien = v => v.replace(/[*xX:/]/g,c=>c==='/'||c===':'?'÷':'×').replace(/-/g,'−').replace(/[^\d+−×÷]/g,'').replace(/^[+−×÷]+/,'').replace(/[+−×÷]+(?=[+−×÷])/g,'').replace(/\d+/g,n=>n.slice(0,15).replace(/^0+(?=\d)/,'').replace(/\B(?=(\d{3})+$)/g,'.')).replace(/[+−×÷]/g,' $& ');
const coPhep = v => /[+−×÷]/.test(v);
/* Tính nhân chia trước, cộng trừ sau. Dấu còn dở ở cuối thì bỏ qua. */
function tinhTien(v){ const t=v.replace(/[^\d+−×÷]/g,'').replace(/[+−×÷]+$/,'').match(/\d+|[+−×÷]/g)||[]; if(!t.length) return 0; const s=[Number(t[0])]; for(let i=1;i<t.length;i+=2){ const n=Number(t[i+1]); if(t[i]==='×') s.push(s.pop()*n); else if(t[i]==='÷') s.push(n?s.pop()/n:NaN); else s.push(t[i]==='−'?-n:n); } const r=Math.round(s.reduce((a,b)=>a+b,0)); return Number.isFinite(r)?r:0; }
const docTien = (v,te) => te&&te!=='VND' ? Number(v.replace(',','.')) : tinhTien(String(v));
const giaGoi = (n,te) => te==='VND' ? so(n) : CHE ? '•••• '+te : n.toLocaleString('vi-VN',{minimumFractionDigits:2,maximumFractionDigits:2})+' '+te;
function el(tag,o={},...con){ const e=document.createElement(tag); for(const k in o){ if(o[k]==null||o[k]===false) continue; if(k==='chu') e.textContent=o[k]; else if(k.startsWith('on')) e[k]=o[k]; else e.setAttribute(k,o[k]===true?'':o[k]); } e.append(...con.flat().filter(x=>x!=null&&x!==false&&x!=='')); return e; }
function sv(tag,o={},...con){ const e=document.createElementNS('http://www.w3.org/2000/svg',tag); for(const k in o) if(o[k]!=null) e.setAttribute(k,o[k]); e.append(...con); return e; }
const N = {
 tim:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', mat:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', nham:'<path d="M3 3l18 18M10 5.300A9 9 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3 3.700M6.500 7A17 17 0 0 0 2 12s4 7 10 7a9 9 0 0 0 4.500-1.200"/>',
 cong:'<path d="M12 5v14M5 12h14"/>', nha:'<path d="M4 11 12 4l8 7v9H4z"/>', ds:'<path d="M5 7h14M5 12h14M5 17h9"/>', kh:'<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="3.500"/>', them:'<circle cx="6" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="18" cy="12" r="1"/>',
 nguoi:'<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 2.500-6.500 6.500-6.500s6.500 2.500 6.500 6.500M16 4.800a3.500 3.500 0 0 1 0 6.400M18.500 14c2 .9 3 3 3 6"/>',
 lui:'<path d="M15 5l-7 7 7 7"/>', toi:'<path d="M9 5l7 7-7 7"/>', len:'<path d="M5 15l7-7 7 7"/>', xuong:'<path d="M5 9l7 7 7-7"/>', bo:'<path d="M6 6l12 12M18 6 6 18"/>', tai:'<path d="M20 11a8 8 0 1 0-2.300 6.300M20 5v6h-6"/>', xong:'<path d="M5 13l5 5 9-11"/>',
 chinh:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>', dong:'<path d="M4 6c8 0 8 5 16 5M4 18c8 0 8-5 16-5"/>', the:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18"/>', bc:'<path d="M5 20V11M12 20V4M19 20v-6"/>',
 tron:'<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M16 3.500A9 9 0 0 1 20.500 8H16z"/>', vi:'<path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 7a2 2 0 0 1 2-2h10v2"/><path d="M16 13.500h.01"/>', lich:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>', doi:'<path d="M4 9h14l-4-4M20 15H6l4 4"/>', bao:'<path d="M12 4 3 19h18zM12 10v4M12 16.500h.01"/>', du:'<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>', nhin:'<path d="M12 6v6l4 2M4 12a8 8 0 1 0 2.500-5.800M4 4v4h4"/>',
 thu:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 8 8 6 8-6"/>', chuong:'<path d="M6 17V11a6 6 0 0 1 12 0v6l2 1H4zM10 21h4"/>', tinn:'<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4a2 2 0 0 1-2-2zM8 8.500h8M8 12h5"/>'
};
const ic = t => { const s=sv('svg',{class:'ic',viewBox:'0 0 24 24','aria-hidden':'true'}); s.innerHTML=N[t]; return s; };
/* Hình của từng nhóm, vẽ trên khung 120 x 120. */
const V = {
 nha:'<path d="M60 26 22 58v44h76V58z" fill="#fff"/><path d="M14 62 60 22l46 40" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><rect x="50" y="72" width="20" height="30" rx="2" fill="#16407a"/><rect x="76" y="66" width="13" height="13" rx="2" fill="#ffd057"/><rect x="31" y="66" width="13" height="13" rx="2" fill="#ffd057"/>',
 an:'<path d="M20 62h80c0 26-16 40-40 40S20 88 20 62z" fill="#fff"/><path d="M28 60c4-16 12-4 16-12s12-6 16 2 12-8 18 2 10 0 14 8z" fill="#ffd057"/><path d="M66 56 96 14M76 58l30-38" stroke="#7a3512" stroke-width="5" stroke-linecap="round"/><rect x="44" y="102" width="32" height="6" rx="3" fill="#fff"/><path d="M34 74c8 6 16 6 24 0s16-6 26 0" stroke="#00a888" stroke-width="4" fill="none" stroke-linecap="round"/>',
 viec:'<rect x="24" y="30" width="72" height="50" rx="7" fill="#fff"/><rect x="31" y="37" width="58" height="36" rx="3" fill="#3b2a05"/><path d="m53 46 16 9-16 9z" fill="#ffd057"/><path d="M14 84h92l-7 14H21z" fill="#fff"/>',
 choi:'<path d="M34 44h52c16 0 24 16 24 34 0 20-16 20-24 8l-5-8H39l-5 8c-8 12-24 12-24-8 0-18 8-34 24-34z" fill="#fff"/><path d="M37 54v16M29 62h16" stroke="#8d1f51" stroke-width="6" stroke-linecap="round"/><circle cx="78" cy="68" r="5" fill="#ffd057"/><circle cx="90" cy="58" r="5" fill="#338ced"/>',
 mua:'<path d="M28 46h64l7 58H21z" fill="#fff"/><path d="M44 56V38c0-20 32-20 32 0v18" fill="none" stroke="#0d5a18" stroke-width="6" stroke-linecap="round"/><path d="M46 80c8 9 20 9 28 0" stroke="#0aac23" stroke-width="5" fill="none" stroke-linecap="round"/>',
 xe:'<path d="M12 74c0-10 8-12 18-13l12-17c3-4 6-5 10-5h22c5 0 8 2 11 6l10 16c10 1 15 4 15 13v12H12z" fill="#fff"/><path d="M42 60l9-12h10v12zM66 48h9l9 12H66z" fill="#4636a0"/><circle cx="34" cy="88" r="11" fill="#1b1a3a"/><circle cx="34" cy="88" r="4.500" fill="#fff"/><circle cx="87" cy="88" r="11" fill="#1b1a3a"/><circle cx="87" cy="88" r="4.500" fill="#fff"/>',
 nguoi:'<circle cx="40" cy="42" r="15" fill="#fff"/><circle cx="82" cy="46" r="13" fill="#ffd057"/><path d="M14 100c0-26 10-38 26-38s26 12 26 38z" fill="#fff"/><path d="M70 100c0-14-2-24-7-31 5-4 11-6 19-6 16 0 25 12 25 37z" fill="#ffd057"/>',
 gio:'<path d="M16 54h88l-9 46H25z" fill="#fff"/><path d="M36 52 50 26M84 52 70 26" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M40 66v22M60 66v22M80 66v22" stroke="#7d2323" stroke-width="6" stroke-linecap="round"/>',
 den:'<path d="M60 18c-20 0-33 14-33 32 0 14 8 21 14 29 3 4 4 8 4 11h30c0-3 1-7 4-11 6-8 14-15 14-29 0-18-13-32-33-32z" fill="#ffd057"/><path d="M50 58l10 10 10-10M60 68v22" stroke="#6b4a00" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="45" y="94" width="30" height="7" rx="3.500" fill="#fff"/><rect x="50" y="104" width="20" height="6" rx="3" fill="#fff"/>',
 suc:'<path d="M60 102S18 76 18 48c0-24 30-30 42-10 12-20 42-14 42 10 0 28-42 54-42 54z" fill="#fff"/><path d="M60 48v28M46 62h28" stroke="#d13f3f" stroke-width="8" stroke-linecap="round"/>',
 bay:'<path d="M12 66 108 26 78 104 56 78z" fill="#fff"/><path d="M56 78 108 26 48 72v26z" fill="#ffd057"/>',
 qua:'<rect x="22" y="52" width="76" height="50" rx="5" fill="#fff"/><rect x="16" y="38" width="88" height="18" rx="4" fill="#fff"/><path d="M60 38v64" stroke="#d13f6f" stroke-width="10"/><path d="M60 38C40 38 34 18 46 18c10 0 14 20 14 20s4-20 14-20c12 0 6 20-14 20z" fill="none" stroke="#ffd057" stroke-width="6"/>',
 meo:'<path d="M26 26l18 14h32l18-14v42c0 20-14 32-34 32S26 88 26 68z" fill="#fff"/><circle cx="46" cy="62" r="5" fill="#1b1a3a"/><circle cx="74" cy="62" r="5" fill="#1b1a3a"/><path d="M54 76l6 5 6-5" stroke="#d13f6f" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 tien:'<rect x="12" y="36" width="96" height="54" rx="8" fill="#fff"/><circle cx="60" cy="63" r="15" fill="#0a821c"/><path d="M60 55v16" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="26" cy="63" r="4" fill="#0a821c"/><circle cx="94" cy="63" r="4" fill="#0a821c"/>',
 the:'<rect x="14" y="34" width="92" height="60" rx="9" fill="#fff"/><rect x="14" y="46" width="92" height="13" fill="#1b1a3a"/><rect x="24" y="72" width="28" height="10" rx="3" fill="#ffd057"/>',
 doi:'<path d="M26 46h60M72 30l16 16-16 16M94 78H34M48 62 32 78l16 16" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 hoi:'<path d="M42 46c0-26 38-26 38-2 0 16-19 16-19 32" stroke="#fff" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="61" cy="96" r="7" fill="#ffd057"/>',
 khac:'<rect x="24" y="28" width="30" height="30" rx="8" fill="#fff"/><rect x="66" y="28" width="30" height="30" rx="15" fill="#ffd057"/><rect x="24" y="70" width="30" height="30" rx="15" fill="#fff"/><rect x="66" y="70" width="30" height="30" rx="8" fill="#fff"/>'
};
const hinh = (t,o) => { const s=sv('svg',{viewBox:'0 0 120 120','aria-hidden':'true',...o}); s.innerHTML=V[t]||V.khac; return s; };
/* [đầy, vơi] cho áp phích: chữ trắng đọc rõ trên cả hai. */
const PH = [['#565e84','#282d47'],['#1f6fc4','#16345c'],['#bd4f17','#4b2512'],['#00806a','#0f3d3a'],['#a06a00','#4a370f'],['#c93a77','#4c1c38'],['#0a7f1c','#123d20'],['#6f5dd3','#2c2a5c'],['#c74444','#4d2027'],['#5f688f','#2b3048']];
const MAU_N = ['Xám','Xanh dương','Cam','Xanh ngọc','Vàng đất','Hồng','Xanh lá','Tím','Đỏ','Xám xanh'];
const GOC = {'Nhà ở':[1,'nha'],'Gia đình':[2,'nguoi'],'Ăn uống':[3,'an'],'Học tập & công việc':[4,'viec'],'Giải trí':[5,'choi'],'Mua sắm':[6,'mua'],'Di chuyển':[7,'xe'],'Siêu thị & tiện lợi':[8,'gio'],'Hóa đơn':[9,'den'],'Sức khỏe':[9,'suc'],'Rút tiền mặt':[9,'tien'],'Chi khác':[9,'khac'],'Trả thẻ tín dụng':[0,'the'],'Lương':[1,'tien'],'Hoàn tiền':[3,'doi'],'Khoản thu khác':[9,'tien'],'Chuyển nội bộ':[0,'doi'],[CHUA]:[0,'hoi']};
const kieuN = ten => { const m=D&&D.cai.mau[ten]; return m&&V[m[1]]?m:GOC[ten]||[9,'khac']; };
const mauN = ten => `var(--c${kieuN(ten)[0]})`;
const oIc = ten => el('span',{class:'o-ic',style:'--m:'+PH[kieuN(ten)[0]][0]},hinh(kieuN(ten)[1]));
const cham = ten => el('i',{style:'--m:'+mauN(ten)});

/* ---------- Gọi máy chủ ---------- */
const NHOP = { lay(){ try{ return localStorage.getItem('phien')||''; }catch(e){ return ''; } }, dat(p){ try{ p?localStorage.setItem('phien',p):localStorage.removeItem('phien'); }catch(e){} } };
const M = window.APP_MAY||null; // Phần dành riêng cho app: bản sao đã mã hóa, Face ID.
let phien=M?'':NHOP.lay(), cham0=Date.now(), anLuc=0, D=null, DS='', SD=null, CT=null, dangTai=false;
const goiMay = (ham,...a) => new Promise((ok,loi) => google.script.run.withSuccessHandler(ok).withFailureHandler(loi)[ham](...a));
const goi2 = (im,ham,a) => goiMay('goiHam',phien,ham,a,im).catch(e=>{ if(String(e.message).includes('KHOA_PIN')){ khoaMan(); throw new Error('Sổ đang khóa. Hãy mở khóa trước.'); } throw e; });
const goi = (ham,...a) => goi2(false,ham,a);
let hen; function bao(t,nut,viec,lau){ $('bao').textContent=t; if(nut) $('bao').append(el('button',{chu:nut,onclick:()=>{ $('bao').hidden=true; viec(); }})); $('bao').hidden=false; clearTimeout(hen); hen=setTimeout(()=>$('bao').hidden=true,lau||(nut?8000:3500)); }
async function tai(im,keo){
  if(dangTai) return; dangTai=true; document.querySelectorAll('.nut-tai').forEach(n=>n.classList.toggle('quay',!im));
  const lan=LAN;
  try{ const s=await goi2(!!im&&!keo,'layDuLieu',[]); if(!D||(lan===LAN&&!choGui.length)) nhan(s,im); } // Vừa bấm gì trong lúc tải thì bỏ bản này: lượt lưu sẽ mang về bản mới hơn.
  catch(e){ if($('man').hidden&&(!im||!D)){ if(D) bao('Không tải được: '+e.message); else $('trang').replaceChildren(el('div',{class:'trong'},el('p',{chu:'Chưa tải được: '+e.message}),el('button',{class:'nut',style:'margin-top:14px',chu:'Thử lại',onclick:()=>tai()}))); } }
  finally{ dangTai=false; document.querySelectorAll('.nut-tai').forEach(n=>n.classList.remove('quay')); }
}
function nhan(s,im){
  const dau=!D; if(im&&s===DS) return; docDL(s); ghiNho(); if(choGui.length) chayHang();
  if(dau){ CHE=D.cai.che; veDau(); }
  if(im&&$('trang').contains(document.activeElement)&&/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)) return;
  ve();
}
/* Số dư và số còn tiêu được đi cùng một lượt với số liệu, nên không phải hỏi máy chủ hai lần. */
function docDL(s){ DS=s; D=JSON.parse(s); D.moi??=[]; D.suKien??=[]; BQ=null; choGui.forEach(v=>{ try{ apNgay(v); }catch(e){ console.error(e); } }); chotDL(); }
function chotDL(){ CT=D.ct&&!D.ct.thieu?D.ct:null; SD=D.sd||null; BQ=null; DAU=''; }
/* Giữ một bản sao đã mã hóa trên máy để lần sau mở là thấy ngay, rồi mới hỏi máy chủ xem có gì mới. */
const canCat = () => choGui.filter(v=>v.nen&&LAP.has(v.ham)).map(({ham,a,du,luc})=>({ham,a,du,luc}));
let henN; function ghiNho(gap){ if(!M) return; clearTimeout(henN); henN=setTimeout(()=>{ if(!D) return; M.ghiKhoa({sau:D.khoaSau,pin:D.coPin,mat:D.mat}); const cho=canCat(); M.ghiBan(cho.length?{dl:DS,cho}:{dl:DS}); },gap&&choGui.length?0:400); }
function nhoCho(){ if(D) try{ localStorage.setItem('cho',JSON.stringify({tr:TR,xem:S.xem,k:S.k,kieu:S.kieu,y:Math.round(cuon()),t:Date.now()})); }catch(e){} }

/* ---------- Số liệu ---------- */
let BQ=null, DAU=''; // Hai thứ này được hỏi hàng trăm lần mỗi lần vẽ, nên chỉ tính một lần cho mỗi bộ số liệu.
const boQua = () => BQ||(BQ=new Set(D.nhom.filter(n=>n.loai==='bo_qua').map(n=>n.ten)));
const tongCua = (ds,loai) => { const b=boQua(); return ds.reduce((s,g)=>s+(g.loai===loai&&!b.has(g.nhom)?g.tien:0),0); };
const trong = (a,z) => D.giaoDich.filter(g=>g.t>=a&&g.t<=z+(z.length===10?'T99':''));
const khoangChi = (a,z) => tongCua(trong(a,z),'chi');
const dauTien = () => DAU||(DAU=D.giaoDich.reduce((m,g)=>g.t<m?g.t:m,bayGio()));
const theoNhom = (ds,loai) => { const b=boQua(), g={}; ds.forEach(x=>{ if(x.loai===loai&&!b.has(x.nhom)){ const o=g[x.nhom]??={ten:x.nhom,t:0,n:0}; o.t+=x.tien; o.n++; } }); return Object.values(g).sort((a,b)=>b.t-a.t); };
const kyThang = m => ({tu:m+'-01',den:cong(dich(m,1)+'-01',-1)});
/* Giao dịch và Dòng tiền xem theo tháng tròn. Trang Hôm nay theo kỳ lương, vì "còn tiêu được" phải tính tới ngày lương về. */
const xemThang = () => S.kieu!=='luong'&&['gd','dt','noi','ct','nl'].includes(TR);
const cacKy = () => { if(!xemThang()) return D.ky; const ra=[]; for(let m=dauTien().slice(0,7);m<=D.hienTai&&ra.length<120;m=dich(m,1)) ra.push(kyThang(m)); return ra; };
const viTri = (ks,k) => ks.findIndex(x=>x.tu===k.tu&&x.den===k.den);
const kySo = (i=S.k) => { if(S.thang&&i===S.k) return kyThang(S.thang); const ks=cacKy(); return ks[Math.max(0,ks.length-1-i)]; };
const theoThang = k => k.tu.slice(8)==='01'&&cong(k.den,1).slice(8)==='01'&&cach(k.tu,k.den)<31;
const tenKy = k => theoThang(k)?'Tháng '+(+k.tu.slice(5,7))+'/'+k.tu.slice(0,4):ngayGon(k.tu)+' đến '+ngayGon(k.den);
/* Kỳ đang chạy thì so với đúng chừng ấy ngày của kỳ trước. */
function kyTruoc(i=S.k){
  const k=kySo(i), ks=cacKy(), j=viTri(ks,k)-1; if(j<0) return null;
  const t=ks[j]; if(dauTien().slice(0,10)>cong(t.tu,3)) return null;
  const nay=k.den>=D.nay; let den=t.den; if(nay){ const x=cong(t.tu,cach(k.tu,D.nay)); if(x<t.den) den=x+bayGio().slice(10); }
  return {...t,ds:trong(t.tu,den),nay};
}
/* Chuyển khoản nhập từ sao kê có dạng "người nhận · lời nhắn". Lời nhắn chung chung thì bỏ bớt. */
const nguoiNhan = g => g.nd.includes(' · ')?g.nd.split(' · ')[0].trim():'';
const gonNd = nd => { const [a,b]=nd.split(' · '); return b&&(/^[A-Z0-9]*\d[A-Z0-9]*( ?…\d+)?$/.test(b.trim())||/(^|\s)(chuyen|ck)(\s(khoan|tien))?(\snhanh)?(\squa zalo)?\s*$/.test(kd(b)))?a:nd; };
const tenGd = g => g.ghiChu||g.cuaHang||gonNd(g.nd)||'(không có nội dung)';
const khoaNoi = g => g.cuaHang?kd(g.cuaHang):nguoiNhan(g)?kd(nguoiNhan(g)):kd(g.nd).replace(/[^a-z0-9]+/g,' ').split(' ').filter(t=>t&&!/\d/.test(t)&&!/^(chuyen|tien|khoan|den|tu|cho|tai|ck|ft|gd|qr|mbvcb|napas)$/.test(t)).slice(0,5).join(' ')||kd(g.nd);
const chuLuat = g => g.cuaHang?kd(g.cuaHang):kd(nguoiNhan(g)||g.nd).replace(/[^a-z0-9]+/g,' ').trim().split(/ ?\S*\d\S* ?/).find(t=>t.length>3)?.split(' ').slice(0,5).join(' ').replace(/ chuyen( tien| khoan)?$/,'')||'';
const tenNoi = g => g.cuaHang||nguoiNhan(g)||g.nd.slice(0,60)||'(không có nội dung)';
const tenNguon = id => id==='the'?'Thẻ tín dụng':id==='tm'?'Tiền mặt':(D.nguon.find(n=>n.id===id)||{}).ten||'';
const nguonPhu = g => { const n=D.nguon.find(x=>x.id===g.nguon); return n&&n.loai==='chinh'?'':tenNguon(g.nguon); };
const dsNguon = () => [...(D.nguon.some(n=>n.id==='tm')?[]:[['tm','Tiền mặt']]),...D.nguon.map(n=>[n.id,n.ten]),...(D.the?[['the','Thẻ tín dụng']]:[])];
const nhomCua = loai => D.nhom.filter(n=>n.loai===loai||n.loai==='bo_qua').map(n=>n.ten);
const nhomChi = () => [...D.nhom.filter(n=>n.loai==='chi').map(n=>n.ten),CHUA];
const canDuyet = () => { const m=new Set(D.moi); return [...canXep(),...moiTruoc(D.giaoDich.filter(g=>m.has(g.id)&&g.nhom!==CHUA))]; };
const canXep = () => D.giaoDich.filter(g=>g.nhom===CHUA).sort((a,b)=>a.t<b.t?1:-1);
const moiTruoc = ds => [...ds].sort((a,b)=>a.t<b.t?1:a.t>b.t?-1:0);
const tatNhan = () => [...new Set(D.giaoDich.flatMap(g=>g.nhan))].sort();

/* Đoán vài nhóm hay dùng cho một khoản: giống nơi, gần số tiền, hay gặp. */
function doanNhom(g,n){
  const d={}, co=new Set(nhomCua(g.loai)), k=khoaNoi(g), tu=k.split(' ').filter(t=>t.length>2);
  D.giaoDich.forEach(x=>{ if(x.loai!==g.loai||!co.has(x.nhom)||x.id===g.id) return; const y=khoaNoi(x), r=x.tien/g.tien;
    d[x.nhom]=(d[x.nhom]||0)+.15+(y===k?20:tu.filter(t=>(' '+y+' ').includes(' '+t+' ')).length*2)+(r>.6&&r<1.7?.6:0); });
  const xs=Object.entries(d).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  return [...xs,...nhomCua(g.loai).filter(x=>!d[x])].slice(0,n);
}
/* Các khoản sẽ trả từ nay tới một ngày. Cùng cách tính với máy chủ. */
function sapToi(den){
  const ra=[], tg=D.tyGia;
  D.goi.filter(g=>g.chay&&g.ngayToi).forEach(g=>{ for(let n=g.ngayToi,k=0;n<=den&&k<14;k++){ ra.push({ten:g.ten,ngay:n,tien:Math.round(g.tien*(tg[g.te]||1)),uoc:g.te!=='VND',mo:()=>suaGoi(g)}); n=g.chuKy==='tuan'?cong(n,7):congTh(g.ngayToi,(g.chuKy==='nam'?12:1)*(k+1)); } });
  if(D.the) D.the.saoKe.filter(s=>s.con&&s.han<=den).forEach(s=>ra.push({loai:'the',ten:'Trả thẻ tín dụng',ngay:s.han,tien:s.con,phu:s.ngay<0?'đã quá hạn':'sao kê '+ngayGon(s.chot),mo:()=>suaSaoKe(s.chot,s)}));
  return ra.sort((a,b)=>a.ngay<b.ngay?-1:1);
}
/* ---------- Bấm là đổi ngay ----------
   Màn hình = số liệu lần cuối nhận từ máy chủ (DS) + những việc đang chờ lưu (choGui) làm lại lần lượt lên trên.
   Lưu xong việc nào thì bỏ việc đó khỏi hàng. Không lưu được thì cũng bỏ ra, nên màn hình tự trở về đúng như cũ. */
let choGui=[], dangGui=false, treo=false, LAN=0, phienCu='', choKhoa=false;
const maMoi = duoi => [...crypto.getRandomValues(new Uint8Array(4))].map(b=>b.toString(16).padStart(2,'0')).join('')+duoi;
const timGd = id => D.giaoDich.find(g=>g.id===id);
const gopN = (a,b) => { const co=new Set(); return [...a,...b].map(x=>String(x).replace(/[|,]/g,' ').replace(/\s+/g,' ').trim().slice(0,24)).filter(x=>{ const k=kd(x).replace(/[^a-z0-9]+/g,' ').trim()||x; if(!x||co.has(k)) return false; co.add(k); return true; }).slice(0,5); };
/* Giống khoaNho_ trên máy chủ: phần nội dung ổn định để nhận ra giao dịch tương tự. */
function khoaNd(loai,nd){
  let s=String(nd||'').replace(/GD THE\s+(?:TREN INTERNET|QUA POS)(?:\s+SO THE\s+\S+)?(?:\s+NGAY\s+[\d\/]+)?(?:\s+TAI\b)?/gi,' ').replace(/\sSO THE\s+\S+\s+NGAY\s+[\d\/]+/gi,' ').replace(/\s(?:APPCODE|TID)\s+\S*/gi,' ').trim();
  if(loai==='chi') s=s.replace(/^[A-Z ]{5,40}?\s+(?=(?:chuyen|thanh toan|tra|ck)\b)/,'');
  return kd(s).replace(/[^a-z0-9]+/g,' ').split(' ').filter(t=>t&&!/\d/.test(t)).join(' ');
}
function lanNhom(g,nhom){ const k=khoaNd(g.loai,g.nd); D.giaoDich.forEach(x=>{ if(x!==g&&x.loai===g.loai&&!x.goc&&!['tự chọn','nhập tay','luật'].includes(x.cach)&&khoaNd(x.loai,x.nd)===k){ x.nhom=nhom; x.cach='ghi nhớ'; } }); }
const daXem = ids => { const x=new Set(ids); D.moi=D.moi.filter(i=>!x.has(i)); };
const boMuc = (k,f) => { if(D[k]) D[k]=D[k].filter(x=>!f(x)); };
/* Mỗi việc đổi số liệu trên máy đúng như máy chủ sẽ đổi. Trả về 0 nghĩa là còn phần phải chờ máy chủ tính. */
const DOI = {
  xepNhieu(ds){ daXem(ds.map(o=>o.id)); ds.forEach(o=>{ const g=timGd(o.id); if(!g) return; if(o.nhan&&o.nhan.length) g.nhan=gopN(g.nhan,o.nhan); if(!o.nhom) return; g.nhom=o.nhom; if(g.cach!=='nhập tay') g.cach='tự chọn'; if(o.nho&&o.nhom!==CHUA&&!g.chung) lanNhom(g,o.nhom); }); },
  suaGiaoDich(id,nhom,ghi,nho,sua,nhan){ const g=timGd(id); if(!g) return; daXem([id]); g.nhom=nhom; g.ghiChu=String(ghi||'').slice(0,300); if(nhan) g.nhan=gopN([],nhan); if(id.endsWith('-tay')&&sua&&!g.goc){ g.tien=sua.tien; g.t=sua.t; } else if(g.cach!=='nhập tay') g.cach='tự chọn'; if(nho&&nhom!==CHUA&&!g.chung) lanNhom(g,nhom); },
  themGiaoDich(o){
    if(timGd(o.ma)) return; const nd=String(o.nd||'').replace(/\s+/g,' ').trim().slice(0,300), k=khoaNd(o.loai,nd), n=o.t.slice(0,10);
    const cu=!o.nhom&&k?moiTruoc(D.giaoDich.filter(g=>g.loai===o.loai&&g.nhom!==CHUA&&khoaNd(g.loai,g.nd)===k))[0]:null, nhom=o.nhom||(cu?cu.nhom:CHUA);
    const sk=o.loai==='chi'&&!['Nhà ở','Hóa đơn','Trả thẻ tín dụng','Chuyển nội bộ'].includes(nhom)?D.suKien.filter(s=>s.tuGan&&n>=s.tu&&n<=s.den).map(s=>s.nhan):[];
    D.giaoDich.push({id:o.ma,t:o.t,loai:o.loai,tien:o.tien,nhom,nd,ghiChu:'',cuaHang:'',cach:'nhập tay',nguon:o.lech?'':String(o.nguon||''),nhan:gopN([],sk),goc:'',chung:false});
    if(o.lech) D.lech=D.lech.map(x=>x.id===o.lech&&x.loai===o.loai?{...x,tien:x.tien-o.tien}:x).filter(x=>x.tien>0);
  },
  xoaGiaoDich(id){ boMuc('giaoDich',g=>g.id===id); daXem([id]); },
  khoiPhuc(id){ if(!timGd(id)&&this.du) D.giaoDich.push({...this.du}); },
  chiaGiaoDich(id,phan){ const g=timGd(id); if(!g||g.goc) return; const cach=g.cach==='nhập tay'?g.cach:'tự chọn';
    phan.slice(1).forEach(p=>D.giaoDich.push({...g,id:p.ma,tien:p.tien,nhom:p.nhom,ghiChu:p.ghiChu,cach,goc:id})); Object.assign(g,{tien:phan[0].tien,nhom:phan[0].nhom,ghiChu:phan[0].ghiChu||g.ghiChu,cach,goc:id}); },
  gopLai(goc){ const g=timGd(goc); if(!g||g.goc!==goc) return; g.tien=D.giaoDich.reduce((s,x)=>x.goc===goc?s+x.tien:s,0); boMuc('giaoDich',x=>x!==g&&x.goc===goc); g.goc=''; },
  luuCai(o){ const c=D.cai; if(o.tt) c.tt=[...o.tt]; if(o.an) c.an=[...o.an]; if(o.che!=null) c.che=!!o.che; if(o.nhom) c.mau={...c.mau,[o.nhom]:[Number(o.m)||0,o.h]};
    if(o.dem!=null){ c.dem=o.dem; const t=D.ct; if(t&&!t.thieu){ t.dem=o.dem; t.con=t.soDu-t.tong-o.dem; t.moiNgay=Math.floor(Math.max(0,t.con)/t.ngay/1000)*1000; } }
    if(o.ky!=null){ c.ky=o.ky; return 0; } },
  luuKhoaSau(n){ D.khoaSau=n; }, anTienThongBao(v){ D.anBao=!!v; }, daXemSai(){ D.saiMa=D.saiApp=null; }, boLech(id){ boMuc('lech',x=>x.id===id); }, boGoiY(k){ boMuc('goiY',x=>x.khoa===k); }, bietGia(id){ const g=D.goi.find(x=>x.id===id); if(g) g.tang=null; },
  xoaNganSach(id){ boMuc('nganSach',x=>x.id===id); }, xoaGoi(id){ boMuc('goi',x=>x.id===id); }, xoaLuat(id){ boMuc('luat',x=>x.id===id); }, xoaSuKien(id){ boMuc('suKien',x=>x.id===id); }, xoaNguon(id){ boMuc('nguon',x=>x.id===id); if(D.sd) delete D.sd[id]; }
};
/* Gửi lại bao nhiêu lần cũng ra một kết quả, nên mất mạng giữa chừng thì cứ gửi lại, không sợ ghi trùng. */
const LAP = new Set(['xepNhieu','suaGiaoDich','themGiaoDich','xoaGiaoDich','khoiPhuc','chiaGiaoDich','gopLai','luuCai','luuKhoaSau','anTienThongBao','daXemSai','boLech','boGoiY','bietGia','chuyenVi','giaoDichQuy']);

/* Ngân sách và ví tự ghi do máy chủ tính. Trong lúc chờ thì cộng trừ đúng phần vừa đổi. */
const demNS = () => { const b=boQua(); return D.nganSach.map(s=>{ const tk=String(s.tuKhoa||'').split(',').map(x=>kd(x).trim()).filter(Boolean); return D.giaoDich.reduce((t,g)=>{ const n=g.t.slice(0,10); return g.loai==='chi'&&n>=s.tu&&n<=s.den&&!b.has(g.nhom)&&(!s.nhom.length||s.nhom.includes(g.nhom))&&(!tk.length||tk.some(k=>(' '+kd(g.nd+' '+g.ghiChu+' '+g.cuaHang).replace(/[^a-z0-9]+/g,' ')).includes(' '+k)))?t+g.tien:t; },0); }); };
const demVi = () => { const o={}; D.giaoDich.forEach(g=>{ if(/^q-|^tm$/.test(g.nguon)) o[g.nguon]=(o[g.nguon]||0)+(g.loai==='thu'?g.tien:-g.tien); }); return o; };
const DOI_TIEN = new Set(['xepNhieu','suaGiaoDich','themGiaoDich','xoaGiaoDich','khoiPhuc','chiaGiaoDich','gopLai']);
/** Làm một việc lên D. Trả về true nếu màn hình đã đủ, 0 nếu còn chờ máy chủ, false nếu việc này chỉ máy chủ làm được. */
function apNgay(v){
  const f=DOI[v.ham]; if(!f) return false;
  if(!DOI_TIEN.has(v.ham)) return f.apply(v,v.a)===0?0:true;
  const a=demNS(), x=demVi(); f.apply(v,v.a); const b=demNS(), y=demVi();
  D.nganSach.forEach((s,i)=>s.chi+=b[i]-a[i]); if(D.sd) Object.keys(D.sd).forEach(k=>D.sd[k]+=(y[k]||0)-(x[k]||0));
  return true;
}
function themViec(v){
  if(treo&&!v.nen){ v.loi(new Error(loiTreo())); return false; }
  LAN++; choGui.push(v); let co=false; try{ co=apNgay(v); }catch(e){ console.error(e); }
  if(co!==false){ chotDL(); ve(); }
  ghiNho(true); chayHang(); return co;
}
/** Đổi ngay trên màn hình, lưu ngầm phía sau. */
function ngay(ham,a,tb,nut,viec,du){ const v={ham,a,nen:true,luc:Date.now()}; if(du) v.du=du; if(themViec(v)===true){ if(tb) bao(tb,nut,viec); } else if(choGui.includes(v)){ v.sau=tb; bao('Đang lưu…',null,null,20000); } }

const laMang = e => /không có mạng|không nối được|đang bận|NetworkError|Failed to fetch|Load failed|HTTP 0|timeout|timed out|khóa quá lâu|holding the lock/i.test(e&&e.message);
const doiGiay = ms => new Promise(ok=>{ const h=setTimeout(xong,ms); function xong(){ clearTimeout(h); removeEventListener('online',xong); ok(); } addEventListener('online',xong); });
const hetGio = (p,ms) => Promise.race([p,new Promise((_,loi)=>setTimeout(()=>loi(new Error('Máy chủ Google đang bận. Thử lại sau ít giây.')),ms))]);
/* Mạng chập chờn thì tự gửi lại. Không có mạng thì giữ đó, có mạng là gửi tiếp. */
const loiTreo = () => navigator.onLine===false?'Máy đang không có mạng.':'Mạng hoặc máy chủ Google đang trục trặc. Thử lại sau ít phút.';
/* Giữ việc nền lại, trả các bảng đang chờ về cho người dùng, vì những việc đó không tự gửi lại được. */
function giuLai(){ treo=true; const tra=choGui.filter(x=>!x.nen); if(tra.length){ LAN++; choGui=choGui.filter(x=>x.nen); if(D){ docDL(DS); ve(); } boCho(tra,new Error(loiTreo())); } if(D) bao(navigator.onLine===false?'Chưa có mạng. App giữ thay đổi này và tự lưu khi có mạng lại.':'Chưa lưu được vì mạng hoặc Google trục trặc. App giữ lại và tự lưu sau.'); }
async function guiMay(v,a){
  let baoRoi=false;
  for(let i=0;;) try{ const p=goiMay('goiHam',phien||phienCu,v.ham,a,false); return await (LAP.has(v.ham)?hetGio(p,75000):p); }
  catch(e){ if(!laMang(e)||!LAP.has(v.ham)) throw e; if(v.nen&&(i>=2||navigator.onLine===false)){ if(!baoRoi) giuLai(); baoRoi=true; await doiGiay(20000); continue; } if(i>=2) throw e; await doiGiay([1200,4000][i++]); }
}
/* Gửi từng việc theo đúng thứ tự đã bấm. Nhiều lần xếp nhóm liền nhau thì gộp thành một lượt gửi. */
async function chayHang(){
  if(dangGui) return; dangGui=true; const hong=[];
  try{ while(choGui.length){
    const v=choGui[0], cum=[v];
    if(v.ham==='xepNhieu'&&!v.rieng) for(const x of choGui.slice(1)){ if(x.ham!=='xepNhieu'||x.rieng||cum.reduce((s,y)=>s+y.a[0].length,x.a[0].length)>200) break; cum.push(x); }
    let s, loi=null; try{ s=await guiMay(v,cum.length>1?[cum.flatMap(x=>x.a[0])]:v.a); }catch(e){ loi=e; } treo=false;
    if(loi&&String(loi.message).includes('KHOA_PIN')){ if(D) khoaMan(); boCho(choGui.filter(x=>!x.nen),new Error('Sổ đang khóa. Hãy mở khóa trước.')); choGui=choGui.filter(x=>x.nen); break; } // Mở khóa xong thì gửi tiếp.
    if(loi&&cum.length>1&&!laMang(loi)){ cum.forEach(x=>x.rieng=1); continue; } // Có một khoản sai thì gửi riêng từng khoản, để các khoản khác vẫn được lưu.
    const ra=choGui.splice(0,cum.length); LAN++;
    if(!loi){ if(D) nhanNen(s); ra.forEach(x=>{ if(x.ok) x.ok(); if(x.sau&&D) bao(x.sau); }); continue; }
    if(D){ docDL(DS); ghiNho(true); ve(); }
    boCho(ra.filter(x=>!x.nen),loi); const nen=ra.filter(x=>x.nen); hong.push(...nen);
    if(nen.length&&D) bao((hong.length>1?`Chưa lưu được ${hong.length} thay đổi`:'Chưa lưu được')+', đã trả lại như cũ. '+loi.message,'Thử lại',()=>hong.splice(0).forEach(x=>themViec({ham:x.ham,a:x.a,du:x.du,nen:true,luc:Date.now()})),60000);
  } }finally{ dangGui=false; }
  if(!D&&choKhoa&&!choGui.length) goiMay('goiHam',phienCu,'khoaLai',[phienCu],true).catch(()=>{});
  if(!choGui.length){ phienCu=''; choKhoa=false; if(D) ghiNho(true); else if(M) M.xoaBan(); }
}
const boCho = (ds,loi) => ds.forEach(x=>{ if(x.loi) x.loi(loi); });
/* Máy chủ trả lời xong một việc nền. Đúng như đang hiện thì không vẽ lại, để trang không giật khi đang xem. */
function nhanNen(s){
  const cu=JSON.stringify(D); docDL(s); ghiNho(true); if(JSON.stringify(D)===cu) return;
  const f=document.activeElement; if($('trang').contains(f)&&/^(INPUT|SELECT|TEXTAREA)$/.test(f.tagName)&&f.type!=='checkbox') return;
  ve();
}
const lam = (ham,...a) => new Promise((ok,loi)=>themViec({ham,a,ok,loi}));
const lamNhanh = (ham,tb,...a) => ngay(ham,a,tb);
/* ---------- Khung trang ---------- */
let TR='hom', S={k:0,xem:'ds',nhom:null,nguon:null,nhan:null,noi:null,ngay:null,them:60,chon:null,thang:null,ngayT:null,bang:false,kieu:null,loai:null};
const TRANG=[['hom','Hôm nay','nha'],['gd','Giao dịch','ds'],['ct','Chi tiêu','tron'],['kh','Ngân sách','kh'],['vi','Ví','vi'],['gt','Sắp trả','lich']];
const TEN_TR={...Object.fromEntries(TRANG),khac:'Mục khác',cai:'Cài đặt',noi:'Nơi chi',dt:'Chi tiêu',bc:'Chi tiêu',nl:'Chi tiêu',db:'Dự báo',nha:'Cả nhà',nt:'Tự ghi',dl:'Dữ liệu của tôi'}, THUOC={noi:'gd',dt:'ct',bc:'ct',nl:'ct',db:'gt'};
function di(t,o={},cu){ if(!TEN_TR[t]) t='hom'; TR=t; Object.assign(S,{kieu:null,loai:null,nhom:null,nguon:null,nhan:null,ngay:null,them:60,chon:null,thang:null,bang:false},o); veDau(); if(D) ve(); cuon(0); if(!cu) try{ google.script.history.push(null,null,t); }catch(e){} }
try{ google.script.history.setChangeHandler(e=>{ if(D) di(e.location.hash||'hom',{},true); }); }catch(e){}
function veDau(){
  const nut=([t,ten])=>el('button',{'aria-current':(THUOC[TR]||TR)===t?'page':null,chu:ten,onclick:()=>di(t)}), d=['hom','gd','noi','kh'];
  $('dhT').replaceChildren(...TRANG.map(nut),...(coNha()?[nut(['nha','Cả nhà'])]:[])); $('hieu').textContent=TR==='hom'?'Sổ chi tiêu':TEN_TR[TR];
  const tron=(i,ten,f,c='')=>el('button',{class:'nut tron '+c,'aria-label':ten,title:ten,onclick:f},ic(i));
  $('nutT').replaceChildren(el('button',{class:'nut',title:'Tìm (phím /)','aria-label':'Tìm',onclick:()=>D&&moTim()},ic('tim'),el('span',{class:'chuN',chu:'Tìm'})),tron(CHE?'nham':'mat',CHE?'Hiện số tiền':'Ẩn số tiền',()=>{ if(!D) return; CHE=!CHE; veDau(); ve(); }),tron('chinh','Cài đặt',()=>di('cai'),'them'),el('button',{class:'nut sang them','aria-label':'Thêm giao dịch',onclick:()=>D&&themGd()},ic('cong'),el('span',{class:'chuN',chu:'Thêm'})));
  const t2=(t,ten,i,on)=>el('button',{'aria-current':on?'page':null,onclick:()=>di(t)},ic(i),ten);
  $('duoi').replaceChildren(t2('hom','Hôm nay','nha',TR==='hom'),t2('gd','Giao dịch','ds',TR==='gd'||TR==='noi'),el('button',{class:'cong','aria-label':'Thêm giao dịch',onclick:()=>D&&themGd()},ic('cong')),t2('kh','Ngân sách','kh',TR==='kh'),t2('khac','Mục khác','them',!d.includes(TR)));
}
function ve(){ if(!D) return; const y=cuon(); $('mach').hidden=true; $('trang').replaceChildren(...{hom:tHom,gd:tGd,ct:tCt,dt:tDt,nl:tNl,kh:tKh,vi:tVi,gt:tGt,db:tDb,bc:tBc,cai:tCai,khac:tKhac,noi:tNoi,nha:tNha,nt:ri()?tNtRieng:tNt,dl:tDl}[TR]().flat().filter(Boolean)); cuon(y); chaoNha(); }
const rong = () => $('trang').clientWidth-(innerWidth<=820?40:72);
const lk = (chu,onclick,c='') => el('button',{class:'lk '+c,chu,onclick});
const dauM = (ten,...phai) => el('div',{class:'dauM'},el('h2',{chu:ten}),...phai);
const phu = (chu,o={}) => el('div',{class:'phu',chu,...o});
const khoi = (...c) => el('section',{class:'khoi'},...c);
const doan = (ds,gt,f,nhan) => el('div',{class:'doan',role:'group','aria-label':nhan},...ds.map(([g,t])=>el('button',{'aria-pressed':String(g===gt),chu:t,onclick:()=>f(g)})));
const soTo = (n,c='') => { const e=el('div',{class:'to so '+c}); e.append(CHE?'•••••••':(n<0?'−':'')+soN(Math.abs(n)),el('small',{chu:'đ'})); return e; };
function chonKy(){ const k=kySo(), t=S.thang, dau=dauTien().slice(0,7), i=t?(t>dau?1:0):viTri(cacKy(),k), het=t?t>=D.hienTai:S.k<=0, f=n=>()=>{ if(t) S.thang=dich(t,n); else S.k-=n; S.ngay=null; S.them=60; ve(); };
  return el('div',{class:'dauM g ky',style:'gap:6px;margin:0'},el('button',{class:'nut tron','aria-label':'Kỳ trước',disabled:i<=0,onclick:f(-1)},ic('lui')),el('h2',{style:'min-width:9.500em;text-align:center',chu:tenKy(k),'aria-live':'polite'}),el('button',{class:'nut tron','aria-label':'Kỳ sau',disabled:het,onclick:f(1)},ic('toi'))); }
function hienM(x,y,ds){ const h=$('mach'); h.replaceChildren(...ds.map(t=>el('div',{chu:t}))); h.hidden=false; const r=h.getBoundingClientRect(); h.style.left=Math.max(8,Math.min(innerWidth-r.width-8,x-r.width/2))+'px'; h.style.top=Math.max(8,y-r.height-14)+'px'; }
function mach(e,f){
  const h=$('mach'), hien=(x,y)=>hienM(x,y,f()), an=()=>h.hidden=true;
  e.addEventListener('pointermove',v=>hien(v.clientX,v.clientY)); e.addEventListener('pointerleave',an); e.addEventListener('blur',an);
  e.addEventListener('focus',()=>{ if(e.matches(':focus-visible')){ const r=e.getBoundingClientRect(); hien(r.left+r.width/2,r.top+8); } });
}
function hangGd(g,coNgay){
  const can=g.nhom===CHUA, phuC=[coNgay&&ngayGon(g.t)+(g.t.slice(0,4)!==D.nay.slice(0,4)?'/'+g.t.slice(0,4):''), nguonPhu(g), g.goc&&'đã chia', ...g.nhan.map(n=>'#'+n)].filter(Boolean), ch=S.chon&&TR==='gd', co=ch&&S.chon.has(g.id);
  return el('button',{class:'h'+(co?' da':''),'aria-pressed':ch?String(co):null,onclick:()=>{ if(!ch) return mo(g); co?S.chon.delete(g.id):S.chon.add(g.id); ve(); }},
    ch?el('span',{class:'o-ic',style:'--m:'+(co?'var(--xanh)':'var(--nen3)')+';color:var(--tren-xanh)'},co?ic('xong'):''):oIc(g.nhom),
    el('span',{class:'t'},el('span',{class:'t1',style:'display:block',chu:tenGd(g)}),el('span',{class:'phu'},can?el('span',{class:'vg',chu:'Chọn nhóm'}):g.nhom,phuC.length?', '+phuC.join(', '):'')),
    el('span',{class:'s so'+(g.loai==='thu'?' vao':''),chu:(g.loai==='thu'?'+':'')+so(g.tien)}));
}
function theoNgay(xs,n=S.them){ const o=el('div',{class:'dsG'+(S.chon?' chonT':'')}); let ngay=''; const b=boQua(), c={}, v={};
  xs.forEach(x=>{ if(!b.has(x.nhom)){ const q=x.loai==='chi'?c:v, d=x.t.slice(0,10); q[d]=(q[d]||0)+x.tien; } });
  xs.slice(0,n).forEach(g=>{ const d=g.t.slice(0,10); if(d!==ngay){ ngay=d; o.append(el('div',{class:'ngayT'},el('span',{chu:d===D.nay?'Hôm nay':d===cong(D.nay,-1)?'Hôm qua':ngayDai(d)}),el('span',{class:'so'},v[d]?el('span',{class:'vaoN',chu:'+'+so(v[d])}):'',c[d]?el('span',{chu:so(c[d])}):''))); } o.append(hangGd(g)); });
  if(xs.length>n) o.append(el('button',{class:'nut',style:'margin-top:16px',chu:`Xem thêm ${xs.length-n} khoản`,onclick:()=>{ S.them+=200; ve(); }})); return o; }
const thanh = (p,mau,vach) => { const v=el('span',{class:'v'}), i=el('i',{style:(mau?'--m:'+mau+';':'')+'width:'+Math.max(0,Math.min(100,p*100))+'%'}); i.hidden=!(p>0); v.append(i); if(vach!=null) v.append(el('b',{style:`left:calc(${Math.min(1,vach)*100}% - 2px)`})); return v; };
const dongM = (t,p) => el('span',{class:'tren'},el('span',{chu:t}),el('span',{class:'so',chu:p}));
const xemNhom = ten => { const h=TR==='hom'||TR==='bc'; di('gd',{k:h?0:S.k,kieu:h?null:S.kieu,thang:h?null:S.thang,nhom:ten,xem:'ds'}); }, xemNguon = id => di('gd',{nguon:id,xem:'ds'});

/* ---------- Hôm nay ---------- */
function tHom(){
  S.k=0; const M={ap:mAp,can:mCan,toi:mToi,gan:mGan,tuan:mTuan}, may=innerWidth>820, ks=D.cai.tt.filter(m=>!D.cai.an.includes(m)).map(m=>khoi(...M[m]())), ra=[heroHom(),buocDau()];
  if(!may) return [...ra,el('div',{class:'hai'},...ks)];
  // Hai cột: mục kế tiếp vào cột đang ngắn hơn, để không có khoảng trống lớn.
  const cot2=[el('div',{class:'cotH'}),el('div',{class:'cotH'})], cao=[0,0]; ks.forEach(k=>{ const c=cao[1]<cao[0]?1:0; cot2[c].append(k); cao[c]+=3+k.querySelectorAll('.h,.cb,.viec,.ngay7').length*2+(k.querySelector('.thanhP')?4:0); });
  return [...ra,el('div',{class:'hai'},...cot2)];
}
const lanSau = k => k.luong?'kỳ lương '+ngayGon(cong(k.den,1)):'hết ngày '+ngayGon(k.den);
function heroHom(){
  const k=kySo(0), o=el('section');
  if(CT&&!CT.thieu){
    const c=CT, thieu=c.con<0;
    o.append(el('div',{class:'dan',chu:(thieu?'Đang thiếu để trả các khoản hẹn tới ':'Còn tiêu được tới ')+lanSau(k)}),soTo(Math.abs(c.con)));
    o.append(el('div',{class:'dan'},thieu?'Số dư hiện tại ít hơn các khoản sẽ trả. ':[el('span',{class:'vg so',chu:so(c.moiNgay)+' mỗi ngày'}),` trong ${c.ngay} ngày. `],lk('Cách tính',moCach)));
    if(k.tre) o.append(phu('Lương kỳ này chưa về, nên app tạm tính tới hết hôm nay.'));
    const x=neDuBao(), n=x?Math.max(7,cach(D.nay,k.den)):0; if(!x||x.co<7) return o;
    const ds=dungDuong(x,1,null,n), t=thapNhat(ds);
    return el('div',{class:'dauH'},o,el('button',{class:'dbN',onclick:()=>di('db'),'aria-label':`Dự báo: nếu tiêu như thường lệ, số dư thấp nhất ${am(trU(t.so))} vào ngày ${ngayGon(t.ngay)}. Mở trang Dự báo`},veDuong(ds,Math.min(500,rong()),innerWidth<=820?118:170,{gon:true,moc:D.cai.dem}),el('span',{class:'phu'},t.so<D.cai.dem?el('b',{class:'do',chu:'Có thể thiếu tiền'}):'Nếu tiêu như thường lệ, thấp nhất còn '+am(trU(t.so)),` ngày ${ngayGon(t.ngay)}`)));
  }
  const ds=trong(k.tu,k.den), chi=tongCua(ds,'chi'), cho=D.coSoDu;
  o.append(el('div',{class:'dan',chu:theoThang(k)?'Đã tiêu trong tháng này':'Đã tiêu từ '+ngayGon(k.tu)}),soTo(chi),el('div',{class:'dan'},soSanh(0)));
  if(!cho&&!(D.nha&&D.nha.nhan&&D.giaoDich.length<3)) o.append(el('div',{style:'margin-top:18px;display:flex;flex-wrap:wrap;gap:12px 18px;align-items:center'},el('button',{class:'nut sang',chu:'Nhập số dư tài khoản',onclick:suaSoDu}),el('span',{class:'phu',style:'max-width:34em',chu:'Để tính bạn còn tiêu được bao nhiêu mỗi ngày tới '+lanSau(k)+'.'})));
  return o;
}
function soSanh(i){ const k=kySo(i), t=kyTruoc(i), c=khoangChi(k.tu,k.den), K=theoThang(k)?'tháng':'kỳ'; if(!t) return `Chưa đủ số liệu để so với ${K} trước.`; const a=tongCua(t.ds,'chi'), l=c-a, e=el('span',{},(t.nay?`Cùng lúc này ${K} trước tiêu `:`${K[0].toUpperCase()+K.slice(1)} trước tiêu `)); e.append(el('span',{class:'so',chu:so(a)}),l?`, ${t.nay?K+' này':K+' đó'} ${l>0?'nhiều hơn ':'ít hơn '}`:', bằng nhau',l?el('b',{class:'so'+(l>0?' vg':''),chu:so(Math.abs(l))}):'','.'); return e; }
function moCach(){
  const c=CT, h=(t,s,p)=>el('div',{class:'h'},el('span',{class:'t'},el('span',{class:'t1',style:'display:block',chu:t}),p?phu(p):''),el('span',{class:'s so',chu:s}));
  hop(el('h2',{chu:'Cách tính số còn tiêu được'}),el('div',{},h('Số dư tài khoản chính',so(c.soDu),(c.tay?'bạn nhập lúc ':'theo thông báo lúc ')+lucGon(c.luc)),
    ...c.khoan.map(x=>h(x.ten,'−'+so(x.tien),ngayGon(x.ngay)+(x.uoc?', tính theo tỷ giá ước chừng':''))),c.dem?h('Tiền luôn giữ lại','−'+so(c.dem)):'',h('Còn tiêu được',(c.con<0?'−':'')+so(Math.abs(c.con)),`chia cho ${c.ngay} ngày, tới hết ${ngayGon(c.den)}`)),
    el('div',{class:'hang'},el('button',{class:'chip',chu:'Sửa số dư',onclick:()=>{ dongHop(); suaSoDu(); }}),el('button',{class:'chip',chu:'Sửa tiền giữ lại',onclick:()=>{ dongHop(); suaGiu(); }})),nutDong());
}
function suaSoDu(){ bieu({ten:'Số dư tài khoản chính',mo:'Nhập một lần. Sau đó web tự cập nhật theo thông báo ngân hàng. Số này không ghi vào Google Sheet.',v:{so:''},o:[{k:'so',nhan:'Số dư hiện tại (đồng)',kieu:'tien',ph:'0'}],luu:async v=>{ if(v.so==='') throw new Error('Hãy nhập số dư.'); await lam('datSoDu',docTien(v.so)); bao('Đã lưu số dư'); }}); }
function suaGiu(){ bieu({ten:'Tiền luôn giữ lại',mo:'Web trừ khoản này trước khi tính số còn tiêu được, ví dụ tiền phòng khi cần gấp.',v:{so:D.cai.dem?String(D.cai.dem):''},o:[{k:'so',nhan:'Số tiền (đồng)',kieu:'tien',ph:'0'}],luu:async v=>{ await lam('luuCai',{dem:docTien(v.so)}); bao('Đã lưu'); }}); }
/* Tháng này tiêu vào đâu: một thanh chia phần, bên dưới là bốn nhóm lớn nhất. */
function mAp(){
  const k=kyThang(D.hienTai), ds=trong(k.tu,k.den), chi=tongCua(ds,'chi'), nhom=theoNhom(ds,'chi'), pt=phanTram(nhom.map(x=>x.t)), th='Tháng '+(+D.hienTai.slice(5));
  if(!chi) return [dauM(th+' chưa tiêu gì'),phu('Khi có khoản chi đầu tiên, các nhóm sẽ hiện ở đây.')];
  const lon=nhom.slice(0,6), con=nhom.slice(6).reduce((s,x)=>s+x.t,0);
  return [el('div',{class:'dauM'},el('h2',{},th+' đã tiêu ',el('span',{class:'so',chu:gon(chi)})),lk('Xem',()=>di('ct'))),el('div',{class:'thanhP','aria-hidden':'true'},...lon.map(x=>el('i',{style:`flex:${x.t};background:${mauN(x.ten)}`})),con?el('i',{style:`flex:${con};background:var(--c0)`}):''),
    el('div',{class:'chuP'},...nhom.slice(0,4).map((x,i)=>el('button',{onclick:()=>xemNhom(x.ten),'aria-label':`${x.ten}: ${chuPt(pt[i],x.t)}, ${so(x.t)}`},cham(x.ten),el('span',{chu:x.ten}),el('b',{chu:chuPt(pt[i],x.t)}))))];
}
function canhBao(){
  const coToi=!D.cai.an.includes('toi'); // Khoản sắp trả đã nằm ở mục Sắp tới thì không nhắc lại ở đây.
  const h=(chu,...nut)=>el('div',{class:'cb'},el('span',{chu}),el('span',{},...nut)), link=g=>g.link?[el('a',{class:'lk',href:g.link,target:'_blank',rel:'noopener noreferrer',chu:'Mở trang của gói'})]:[];
  return [...(D.the?D.the.saoKe.filter(x=>x.con&&x.ngay<=(coToi?1:7)&&x.ngay>=-30).map(x=>h(`Thẻ tín dụng còn phải trả ${so(x.con)}, ${x.ngay<0?'đã quá hạn '+ngayGon(x.han):x.ngay?'còn '+x.ngay+' ngày tới hạn '+ngayGon(x.han):'hôm nay là hạn trả'}.`,lk('Xem',()=>di('gt')))):[]),
    ...(D.the&&D.the.thieu?[h(`Sao kê thẻ chốt ${ngayGon(D.the.thieu)} chưa nhập.`,lk('Nhập sao kê',()=>suaSaoKe(D.the.thieu)))]:[]),
    ...D.nguon.filter(n=>n.loai==='moi').map(n=>h('Có giao dịch từ một tài khoản mới. Đây là quỹ hay tài khoản nào?',lk('Đặt tên',()=>suaVi(n)))),
    ...D.lech.map(x=>h(`Có thể sót khoản ${x.loai} ${so(x.tien)}, trong khoảng ${lucGon(x.tu)} đến ${lucGon(x.den)}.`,lk('Ghi vào',()=>themGd({lech:x.id,loai:x.loai,tien:String(x.tien),t:x.den})),lk('Bỏ qua',()=>lamNhanh('boLech','Đã bỏ qua',x.id)))),
    ...D.goi.filter(g=>g.biTru).map(g=>h(`${g.ten} đã hủy nhưng vẫn bị trừ ${so(g.biTru.tien)} ngày ${ngayGon(g.biTru.ngay)}.`,...link(g))),
    ...D.goi.filter(g=>g.tang).map(g=>h(`${g.ten} tăng giá từ ${giaGoi(g.tang.tu,g.tang.te)} lên ${giaGoi(g.tang.len,g.tang.te)}.`,lk('Xem gói',()=>suaGoi(g)),lk('Đã biết',()=>lamNhanh('bietGia','Đã ghi nhận',g.id,g.tang.len)))),
    ...(nenLui()?[h(`Tháng ${+dich(D.hienTai,-1).slice(5)} đã khép lại.`,lk('Nhìn lại',()=>di('nl',{k:1})))]:[]),
    ...D.goi.filter(g=>g.chay&&g.con<=(g.chuKy==='nam'?14:3)&&!(coToi&&g.ngayToi<=kySo(0).den)).map(g=>h(`${g.ten} sẽ trừ ${giaGoi(g.tien,g.te)} ${g.con?'sau '+g.con+' ngày, vào '+ngayGon(g.ngayToi):'hôm nay'}.`,...link(g))),
    ...(D.saiMa&&D.saiMa.n>=5?[h(`Có ${D.saiMa.n} lần gửi sai mã bí mật, gần nhất ${lucGon(D.saiMa.t)}.`,lk('Xem',()=>{ S.moC='Bảo mật'; di('cai'); }),lk('Đã biết',()=>lamNhanh('daXemSai','Đã xóa cảnh báo')))]:[])];
}
function mCan(){
  const chua=canXep().length, moi=canDuyet().length-chua, cb=canhBao(), dau=dauM('Cần bạn xem');
  if(!chua&&!moi&&!cb.length) return [dau,el('div',{class:'trong',chu:'Mọi khoản đã có nhóm và không có gì cần để ý.'})];
  return [dau,chua||moi?el('div',{class:'viec'},el('div',{},el('b',{chu:chua?chua+' khoản chưa có nhóm':moi+' khoản mới'}),phu(chua&&moi?`và ${moi} khoản mới tự xếp, xem qua cho chắc`:chua?'Mỗi khoản một chạm':'App đã tự xếp, xem qua cho chắc')),el('button',{class:'nut sang',chu:'Xem nhanh',onclick:moXep})):'',...(cb.length<2?cb:[lk(cb.length+' việc khác cần xem',()=>hop(el('h2',{chu:'Cần bạn xem'}),el('div',{onclick:e=>{ if(e.target.closest('.lk')) setTimeout(()=>{ if($('hop').open&&!$('bieu').open) dongHop(); }); }},...canhBao()),nutDong()))])];
}
function xepMot(g,n){ const cu=g.nhom; ngay('xepNhieu',[[{id:g.id,nhom:n}]],'Đã xếp vào '+n,'Hoàn tác',()=>ngay('xepNhieu',[[{id:g.id,nhom:cu}]],'Đã hoàn tác')); }
function hangToi(x){ return el(x.mo?'button':'div',{class:'h',onclick:x.mo},el('span',{class:'nd'},el('b',{chu:+x.ngay.slice(8)}),el('span',{chu:'th '+(+x.ngay.slice(5,7))})),el('span',{class:'t'},el('span',{class:'t1',style:'display:block',chu:x.ten}),x.phu?el('span',{class:'phu',chu:x.phu}):''),x.tien!=null?el('span',{class:'s so',chu:(x.uoc&&!CHE?'khoảng ':'')+so(x.tien)}):''); }
function mToi(){
  const k=kySo(0), xs=sapToi(k.den), tong=xs.reduce((s,x)=>s+x.tien,0), n=3;
  return [dauM('Sắp trả',tong?el('span',{class:'phu so',chu:'giữ sẵn '+so(tong)}):''),...(xs.length?xs.slice(0,n).map(hangToi):[el('div',{class:'trong',chu:'Không có khoản nào hẹn trả tới '+ngayGon(k.den)+'.'})]),xs.length>n?lk(`Xem cả ${xs.length} khoản`,()=>di('gt')):''];
}
function mGan(){ const xs=moiTruoc(D.giaoDich).slice(0,4); return [dauM('Gần đây',lk('Xem tất cả',()=>di('gd',{k:0,xem:'ds'}))),...(xs.length?xs.map(g=>hangGd(g,true)):[el('div',{class:'trong'},'Chưa có giao dịch. ',ri()?lk('Nối ngân hàng',()=>di('nt')):lk('Kết nối iPhone',()=>{ S.moC='Kết nối iPhone'; di('cai'); }))])]; }
function mTuan(){
  const t=thu7(D.nay), hai=cong(D.nay,-t), tong=khoangChi(hai,D.nay), ng=[0,1,2,3,4,5,6].map(i=>{ const n=cong(hai,i); return {n,t:khoangChi(n,n)}; }), max=Math.max(1,...ng.map(x=>x.t)), a=cong(hai,-7), z=cong(hai,-1), dong=[], du=dauTien().slice(0,10)<=a;
  if(du){ const c=tongCua(trong(a,cong(D.nay,-7)+bayGio().slice(10)),'chi'), l=tong-c; dong.push('Tới giờ này tuần trước: '+so(c)+(l?', tuần này '+(l>0?'nhiều hơn ':'ít hơn ')+so(Math.abs(l)):'')+'.'); const top=theoNhom(trong(a,z),'chi')[0]; if(top) dong.push(`Cả tuần trước ${so(khoangChi(a,z))}, nhiều nhất là ${top.ten} (${so(top.t)}).`); }
  return [dauM('Tuần này',el('b',{class:'so',chu:so(tong)})),el('div',{class:'ngay7'},...ng.map((x,i)=>{ const c=el('i',{style:'height:'+(x.t?Math.max(4,x.t/max*88):0)+'px'}), e=el('div',{class:i===t?'nay':'',tabindex:0,role:'img','aria-label':`${ngayGon(x.n)}: ${so(x.t)}`},c,i===6?'CN':'T'+(i+2)); mach(e,()=>[ngayDai(x.n),so(x.t)]); return e; })),...dong.map(d=>phu(d))];
}

/* ---------- Giao dịch ---------- */
function tGd(){
  if(!['ds','lich','noi'].includes(S.xem)) S.xem='ds';
  const k=kySo(), ca=trong(k.tu,k.den), b=boQua(), chip=(n,on,f,m)=>el('button',{class:'chip','aria-pressed':String(on),onclick:()=>{ f(); S.them=60; ve(); }},m||'',n);
  const co=theoNhom(ca,'chi').map(x=>x.ten), khac=[...new Set(ca.map(g=>g.nhom))].filter(n=>!co.includes(n)), can=ca.filter(g=>g.nhom===CHUA).length;
  if(S.nhom&&!co.includes(S.nhom)&&!khac.includes(S.nhom)) khac.unshift(S.nhom);
  const ng=[...new Set(ca.map(g=>g.nguon))].filter(n=>n&&tenNguon(n)), nh=[...new Set(ca.flatMap(g=>g.nhan))];
  const goc=moiTruoc(ca.filter(g=>(!S.nhom||g.nhom===S.nhom)&&(!S.nguon||g.nguon===S.nguon)&&(!S.nhan||g.nhan.includes(S.nhan)))), xs=S.loai&&S.xem==='ds'?goc.filter(g=>g.loai===S.loai&&(!b.has(g.nhom)||S.nhom)):goc, chi=tongCua(goc,'chi'), thu=tongCua(goc,'thu'), loc=S.nhom||S.nguon||S.nhan, bo=xs.filter(g=>b.has(g.nhom)).reduce((s,g)=>s+g.tien,0);
  const dau=el('div',{style:'display:flex;flex-wrap:wrap;gap:14px 24px;align-items:center;justify-content:space-between'},chonKy(),doan([['ds','Danh sách'],['lich','Lịch'],['noi','Nơi']],S.xem,g=>{ S.xem=g; S.chon=null; ve(); },'Cách xem'));
  const tom=el('div',{style:'margin:20px 0 20px'},!chi&&!thu&&bo?soTo(bo,'vua'):el('div',{class:'haiSo'},...[['chi','Đã tiêu',chi],['thu','Đã nhận',thu]].map(([l,t,v])=>el('button',{'aria-pressed':String(S.loai===l&&S.xem==='ds'),'aria-label':t+' '+so(v)+', chạm để chỉ xem các khoản này',onclick:()=>{ S.loai=S.loai===l&&S.xem==='ds'?null:l; S.xem='ds'; S.them=60; S.chon=null; ve(); }},el('span',{class:'phu',chu:t}),el('b',{class:'so'+(l==='thu'&&v?' vaoN':''),chu:(l==='thu'&&v?'+':'')+so(v)})))),el('div',{class:'dauM g',style:'margin:6px 0 0'},phu(loc?'Đang lọc: '+(S.nhom||(S.nguon?tenNguon(S.nguon):'#'+S.nhan)):S.loai&&S.xem==='ds'?'Chỉ hiện khoản '+(S.loai==='thu'?'nhận':'chi')+'. Chạm lại để bỏ.':thu>=chi?'Còn lại '+so(thu-chi):'Tiêu hơn nhận '+so(chi-thu)),S.chon?lk('Thôi chọn',()=>{ S.chon=null; ve(); }):lk(loc?'Đổi lọc':'Lọc',()=>loc1())));
  const loc1=()=>{ const o=(nhan,gt,ds,f)=>{ const e=el('select',{class:'nhapo'},el('option',{value:'',chu:'Tất cả'}),...ds.map(([g,t])=>el('option',{value:g,chu:t}))); e.value=gt||''; e.onchange=()=>{ f(e.value||null); S.them=60; ve(); }; return el('label',{class:'ten'},nhan,e); };
    hop(el('h2',{chu:'Lọc giao dịch'}),o('Nhóm',S.nhom,[...co,...khac].map(n=>[n,n]),v=>S.nhom=v),ng.length?o('Trả từ',S.nguon,ng.map(n=>[n,tenNguon(n)]),v=>S.nguon=v):'',nh.length?o('Nhãn',S.nhan,nh.map(n=>[n,'#'+n]),v=>S.nhan=v):'',S.xem==='ds'?lk('Chọn nhiều khoản để đổi nhóm hoặc gắn nhãn',()=>{ dongHop(); S.chon=new Set(); ve(); }):'',el('div',{class:'doi'},el('button',{class:'nut',chu:'Bỏ lọc',onclick:()=>{ Object.assign(S,{loai:null,nhom:null,nguon:null,nhan:null}); dongHop(); ve(); }}),el('button',{class:'nut sang',chu:'Xem',onclick:dongHop}))); };
  const hangL=can&&!loc?el('button',{class:'lk vg',chu:can+' khoản cần xếp nhóm',onclick:()=>{ S.nhom=CHUA; ve(); }}):'';
  const than=S.xem==='lich'?lich(k,xs):S.xem==='noi'?noiChi(xs):el('div',{},xs.length?theoNgay(xs):el('div',{class:'trong',chu:D.giaoDich.length?'Không có giao dịch nào phù hợp.':ri()?'Chưa có giao dịch. Bấm dấu cộng để ghi khoản đầu tiên.':'Chưa có giao dịch. Mở Cài đặt, mục Kết nối iPhone để bắt đầu.'}),S.chon?thanhChon(xs):'');
  return S.xem==='lich'?[dau,tom,hangL,than]:[el('div',{class:'hep'},dau,tom,hangL,than)];
}
/* Bảng nhóm chi theo từng tháng, tháng mới nhất đứng đầu. Chạm một ô để xem đúng các khoản đó. */
function bangThang(){
  if(!D.giaoDich.length) return el('div',{class:'trong',chu:'Chưa có giao dịch.'});
  const dau=dauTien(), ms=[]; for(let m=D.hienTai;m>=dau.slice(0,7)&&ms.length<12;m=dich(m,-1)) ms.push(m);
  const o=ms.map(m=>{ const ds=trong(m+'-01',m+'-31'); return {m,thu:tongCua(ds,'thu'),chi:tongCua(ds,'chi'),n:Object.fromEntries(theoNhom(ds,'chi').map(x=>[x.ten,x.t]))}; });
  const tong={}; o.forEach(x=>Object.entries(x.n).forEach(([n,t])=>tong[n]=(tong[n]||0)+t)); const nhom=Object.keys(tong).sort((a,b)=>tong[b]-tong[a]);
  const nam=new Set(ms.map(m=>m.slice(0,4))).size>1, tien=innerWidth<=820?gon:so, toi=(m,n)=>di('gd',{xem:'ds',thang:m,nhom:n||null});
  const o1=(v,m,n,c='')=>el('td',{class:c},v?el('button',{class:'so','aria-label':`${n||'Tất cả'}, tháng ${+m.slice(5)}: ${so(v)}`,chu:tien(v),onclick:()=>toi(m,n)}):el('span',{class:'phu',chu:'–'}));
  const hang=(ten,ks,c)=>el('tr',{class:c},el('th',{scope:'row'},ten),...ks);
  return el('div',{},el('div',{class:'bangT'},el('table',{},
      el('thead',{},el('tr',{},el('th',{scope:'col',chu:'Nhóm'}),...ms.map(m=>el('th',{scope:'col'},el('button',{chu:'T'+(+m.slice(5))+(nam?'/'+m.slice(2,4):''),'aria-label':'Xem tháng '+(+m.slice(5))+'/'+m.slice(0,4),onclick:()=>toi(m)}))))),
      el('tbody',{},hang('Tổng tiêu',o.map(x=>o1(x.chi,x.m)),'tongT'),...nhom.map(n=>hang(el('span',{class:'tenT'},cham(n),el('span',{chu:n})),o.map(x=>o1(x.n[n]||0,x.m,n)))),
        hang('Đã nhận',o.map(x=>el('td',{},x.thu?el('button',{class:'so vaoN','aria-label':`Đã nhận, tháng ${+x.m.slice(5)}: ${so(x.thu)}`,chu:tien(x.thu),onclick:()=>di('gd',{xem:'ds',thang:x.m,loai:'thu'})}):el('span',{class:'phu',chu:'–'}))),'duoiT'),hang('Còn lại',o.map(x=>{ const l=x.thu-x.chi; return el('td',{class:'so'+(l<0?' vg':''),chu:(l<0?'−':'')+tien(Math.abs(l))}); }))))),
    phu([`Tháng ${+ms[0].slice(5)} tính tới hôm nay`,ms.at(-1)===dau.slice(0,7)&&+dau.slice(8,10)>3?`tháng ${+dau.slice(5,7)} chỉ có số liệu từ ${ngayGon(dau)}`:''].filter(Boolean).join(', ')+'. Chạm một ô để xem các khoản.',{style:'margin-top:14px'}));
}
function thanhChon(xs){
  const ds=D.giaoDich.filter(g=>S.chon.has(g.id)), n=ds.length, tong=ds.reduce((s,g)=>s+(g.loai==='chi'?g.tien:-g.tien),0);
  return el('div',{class:'thanhC'},el('span',{},el('b',{chu:n+' khoản'}),n?el('span',{class:'so',chu:', '+so(Math.abs(tong))}):''),el('span',{class:'hang'},el('button',{class:'chip',chu:n===xs.length?'Bỏ hết':'Chọn hết',onclick:()=>{ S.chon=new Set(n===xs.length?[]:xs.map(g=>g.id)); ve(); }}),el('button',{class:'chip',disabled:!n,chu:'Đổi nhóm',onclick:()=>doiNhieu(ds)}),el('button',{class:'chip',disabled:!n,chu:'Gắn nhãn',onclick:()=>nhanNhieu(ds)})));
}
function doiNhieu(ds,xong){
  const l=[...new Set(ds.map(g=>g.loai))]; if(l.length>1) return bao('Hãy chọn riêng khoản chi hoặc khoản thu.'); if(ds.length>200) return bao('Mỗi lần đổi tối đa 200 khoản.');
  bieu({ten:`Đổi nhóm cho ${ds.length} khoản`,v:{nhom:''},o:[{k:'nhom',nhan:'Nhóm mới',kieu:'chon',ds:nhomCua(l[0]).map(n=>[n,n])}],luu:async v=>{ if(!v.nhom) throw new Error('Hãy chọn nhóm.'); S.chon=null; ngay('xepNhieu',[ds.map(g=>({id:g.id,nhom:v.nhom}))],'Đã đổi nhóm'); }});
}
function nhanNhieu(ds){ if(ds.length>200) return bao('Mỗi lần gắn tối đa 200 khoản.'); bieu({ten:`Gắn nhãn cho ${ds.length} khoản`,mo:'Nhãn gom các khoản khác nhóm về cùng một chuyện, ví dụ một chuyến đi.',v:{nhan:''},o:[oNhan()],luu:async v=>{ const n=tachNhan(v.nhan); if(!n.length) throw new Error('Hãy nhập nhãn.'); S.chon=null; ngay('xepNhieu',[ds.map(g=>({id:g.id,nhan:n}))],'Đã gắn nhãn'); }}); }
const tachNhan = v => v.split(',').map(x=>x.replace(/^\s*#/,'').trim()).filter(Boolean);
const oNhan = () => ({k:'nhan',nhan:'Nhãn, cách nhau bằng dấu phẩy',ph:'Ví dụ: Đà Lạt, làm video',dai:120,san:tatNhan()});
const gonL = n => gon(n).replace(' tr','tr'); // Ô lịch hẹp, bỏ dấu cách cho vừa.
function lich(k,xs){
  const o=el('div',{class:'lich'},...['T2','T3','T4','T5','T6','T7','CN'].map(t=>el('span',{chu:t}))), ngay=[]; for(let n=k.tu;n<=k.den;n=cong(n,1)) ngay.push(n);
  const b=boQua(), c={}, vao={}, luong=new Set(); xs.forEach(g=>{ const n=g.t.slice(0,10); if(!b.has(g.nhom)){ const q=g.loai==='chi'?c:vao; q[n]=(q[n]||0)+g.tien; } if(g.nhom==='Lương') luong.add(n); });
  const v=Object.values(c).sort((x,y)=>x-y), q=p=>v[Math.min(v.length-1,Math.floor(v.length*p))]||0, muc=t=>!t?-1:t>q(.9)?4:t>q(.7)?3:t>q(.4)?2:t>q(.15)?1:0, toi={}; sapToi(k.den).forEach(x=>(toi[x.ngay]??=[]).push(x));
  if(!S.ngay||S.ngay<k.tu||S.ngay>k.den) S.ngay=D.nay>=k.tu&&D.nay<=k.den?D.nay:v.length?Object.keys(c).sort().at(-1):k.tu;
  if(thu7(k.tu)) o.append(el('div',{style:'grid-column:span '+thu7(k.tu)}));
  ngay.forEach(n=>{ const t=c[n]||0, m=muc(t), sau=n>D.nay, x=toi[n];
    o.append(el('button',{class:'o2 '+(sau?'toi':luong.has(n)?'luong':m<0?'khong':'m'+m)+(n===D.nay?' nay':''),'aria-pressed':String(S.ngay===n),'aria-label':`${ngayDai(n)}: ${sau?(x?x.map(y=>y.ten).join(', '):'chưa tới'):so(t)+(vao[n]?', nhận '+so(vao[n]):'')}`,onclick:()=>{ S.ngay=n; ve(); }},el('span',{class:'n',chu:n===k.tu||n.slice(8)==='01'?ngayGon(n):+n.slice(8)}),el('b',{class:'so',chu:sau?(x?(x.length>1?x.length+' khoản':x[0].ten):''):t?gonL(t):''}),vao[n]&&!sau?el('b',{class:'so vaoL',chu:'+'+gonL(vao[n])}):'')); });
  const cua=moiTruoc(xs.filter(g=>g.t.startsWith(S.ngay))), hen=S.ngay>=D.nay?(toi[S.ngay]||[]):[];
  return el('div',{class:'lich2',style:'margin-top:26px'},el('div',{},o,phu('Càng sáng là tiêu càng nhiều. Số có dấu + là tiền nhận. Vàng là ngày có lương.',{style:'margin-top:14px'})),
    el('div',{},dauM(ngayDai(S.ngay),el('b',{class:'so'},vao[S.ngay]?el('span',{class:'vaoN',chu:'+'+so(vao[S.ngay])}):'',c[S.ngay]?el('span',{chu:so(c[S.ngay])}):'')),...hen.map(hangToi),...cua.map(g=>hangGd(g)),!hen.length&&!cua.length?el('div',{class:'trong',chu:S.ngay>D.nay?'Chưa có khoản nào hẹn ngày này.':'Không có giao dịch.'}):''));
}
function gomNoi(xs,loai='chi'){ const b=boQua(), g={}; xs.forEach(x=>{ if(x.loai!==loai||b.has(x.nhom)) return; const k=khoaNoi(x), o=g[k]??={k,ten:tenNoi(x),t:0,n:0,nh:{}}; o.t+=x.tien; o.n++; o.nh[x.nhom]=(o.nh[x.nhom]||0)+x.tien; }); return Object.values(g).map(o=>({...o,nhom:Object.entries(o.nh).sort((a,b)=>b[1]-a[1])[0][0]})).sort((a,b)=>b.t-a.t); }
function hangNoi(o,max,vao){ return el('button',{class:'h',onclick:()=>di('noi',{noi:o.k,k:S.k,kieu:S.kieu})},oIc(o.nhom),el('span',{class:'t'},el('span',{class:'t1',style:'display:block',chu:o.ten}),thanh(o.t/max,mauN(o.nhom)),el('span',{class:'phu',chu:o.n+' lần'})),el('span',{class:'s so'+(vao?' vao':''),chu:(vao?'+':'')+so(o.t)})); }
function noiChi(xs){ const ds=gomNoi(xs), vao=gomNoi(xs,'thu'); return el('div',{style:'margin-top:26px'},vao.length?el('section',{style:'margin-bottom:34px'},dauM('Nhận từ đâu'),...vao.slice(0,S.them).map(o=>hangNoi(o,vao[0].t,true))):'',dauM('Chi ở đâu'),...(ds.length?ds.slice(0,S.them).map(o=>hangNoi(o,ds[0].t)):[el('div',{class:'trong',chu:'Chưa có khoản chi nào.'})]),ds.length>S.them?el('button',{class:'nut',style:'margin-top:16px',chu:`Xem thêm ${ds.length-S.them} nơi`,onclick:()=>{ S.them+=200; ve(); }}):''); }
function tNoi(){
  const xs=moiTruoc(D.giaoDich.filter(g=>S.noi!=null&&khoaNoi(g)===S.noi)); if(!xs.length){ TR='gd'; veDau(); return tGd(); }
  const g=xs[0], chi=xs.filter(x=>x.loai==='chi'), tong=chi.reduce((s,x)=>s+x.tien,0), nhan=xs.reduce((s,x)=>s+(x.loai==='thu'?x.tien:0),0), ks=cacKy().slice(-6).map(k=>({ten:tenKy(k),nhan:theoThang(k)?'T'+(+k.tu.slice(5,7)):ngayGon(k.tu),chi:chi.reduce((s,x)=>s+(x.t>=k.tu&&x.t<=k.den+'T99'?x.tien:0),0)})), ds=chi.length?chi:xs;
  return [lk('Quay lại',()=>di('gd',{xem:'noi',k:S.k,kieu:S.kieu})),el('div',{style:'display:flex;gap:16px;align-items:center;margin:14px 0 18px'},oIc(g.nhom),el('h2',{style:'overflow-wrap:anywhere',chu:tenNoi(g)})),
    el('div',{class:'dan',chu:chi.length?'Tổng đã tiêu ở đây':'Tổng đã nhận từ đây'}),soTo(chi.length?tong:nhan,'vua'),phu(`${ds.length} lần từ ${ngayGon(ds.at(-1).t)}/${ds.at(-1).t.slice(0,4)}, trung bình ${tron((chi.length?tong:nhan)/ds.length)}`+(chi.length&&nhan?`, nhận lại ${so(nhan)}`:'')+'.'),
    el('div',{class:'hang',style:'margin-top:18px'},el('button',{class:'nut sang',chu:'Luôn xếp vào…',onclick:()=>suaLuat({chu:chuLuat(g),loai:g.loai,nhom:g.nhom===CHUA?'':g.nhom},true)}),el('button',{class:'nut',chu:`Đổi nhóm cả ${ds.length} khoản`,onclick:()=>doiNhieu(ds)})),
    el('div',{class:'hai'},khoi(dauM('Các lần giao dịch'),...xs.slice(0,S.them).map(x=>hangGd(x,true)),xs.length>S.them?lk('Xem thêm',()=>{ S.them+=200; ve(); }):''),khoi(dauM(xemThang()?'Theo từng tháng':'Theo từng kỳ'),chi.length?cot(ks,[['chi','Chi']],Math.min(460,rong())):phu('Chưa có khoản chi.')))];
}
/* ---------- Mảnh hình dùng chung ---------- */
const nhomIc = b => b.nhom.length?b.nhom[0]:'Chi khác';
const mauNS = (ten,t,h) => t>h?'var(--do)':h&&t<h&&t/h>=.9?'var(--vang)':mauN(ten);
/* Phần trăm làm tròn sao cho cộng lại đúng 100. */
function phanTram(ds){
  const t=ds.reduce((a,b)=>a+b,0); if(!t) return ds.map(()=>0);
  const x=ds.map(v=>v/t*100), n=x.map(Math.floor); let du=100-n.reduce((a,b)=>a+b,0);
  x.map((v,i)=>[v-n[i],i]).sort((a,b)=>b[0]-a[0]).forEach(([,i])=>{ if(du-->0) n[i]++; }); return n;
}
const chuPt = (n,t) => t>0&&n===0?'<1%':n+'%';
function vongTien(p,mau,giua,r=44,d=9){
  const W=2*r+d+2, C=2*Math.PI*r, s=sv('svg',{viewBox:`0 0 ${W} ${W}`,'aria-hidden':'true'}), v=(m,x)=>sv('circle',{cx:W/2,cy:W/2,r,fill:'none','stroke-width':d,style:'stroke:'+m,...x});
  s.append(v('var(--nen3)')); if(p>0) s.append(v(mau,{'stroke-linecap':'round','stroke-dasharray':`${Math.max(.004,Math.min(1,p))*C} ${C+1}`,transform:`rotate(-90 ${W/2} ${W/2})`}));
  return el('span',{class:'vong'},s,giua);
}
/* Vòng tròn chia phần: nhóm lớn nhất bắt đầu ở vị trí 12 giờ, đi theo chiều kim đồng hồ. */
function vongChia(ds,chuTren,chuGiua){
  const W=200,r1=66,r2=95,t=ds.reduce((s,x)=>s+x.t,0), s=sv('svg',{viewBox:`0 0 ${W} ${W}`,role:'group','aria-label':'Chi tiêu theo nhóm'}); let a=-Math.PI/2;
  ds.forEach(x=>{
    const da=x.t/t*2*Math.PI, k=ds.length>1?Math.min(.016,da/4):0, b=a+k, e=a+da-k, P=(r,z)=>`${(W/2+r*Math.cos(z)).toFixed(2)} ${(W/2+r*Math.sin(z)).toFixed(2)}`, L=e-b>Math.PI?1:0;
    const g=sv('g',x.f?{tabindex:0,role:'button','aria-label':`${x.ten}: ${x.pt}, ${so(x.t)}`}:{role:'img','aria-label':`${x.ten}: ${x.pt}, ${so(x.t)}`});
    g.append(ds.length===1?sv('circle',{cx:W/2,cy:W/2,r:(r1+r2)/2,fill:'none','stroke-width':r2-r1,style:'stroke:'+x.mau}):sv('path',{d:`M${P(r2,b)}A${r2} ${r2} 0 ${L} 1 ${P(r2,e)}L${P(r1,e)}A${r1} ${r1} 0 ${L} 0 ${P(r1,b)}Z`,style:'fill:'+x.mau}));
    if(x.f){ g.addEventListener('click',x.f); g.addEventListener('keydown',v=>{ if(v.key==='Enter'||v.key===' '){ v.preventDefault(); x.f(); } }); }
    mach(g,()=>[x.ten,x.pt+', '+so(x.t)]); s.append(g); a+=da; });
  return el('div',{class:'tronC'},s,el('div',{class:'tronG'},el('span',{class:'phu',chu:chuTren}),el('b',{class:'so',chu:chuGiua})));
}
const congTh = (s,k) => { const m=dich(s,k), c=new Date(Date.UTC(+m.slice(0,4),+m.slice(5),0)).getUTCDate(); return m+'-'+String(Math.min(+s.slice(8,10),c)).padStart(2,'0'); };

/* ---------- Dự báo số dư ----------
 * Số dư hiện tại, trừ các khoản đã hẹn và khoản lớn lặp lại mỗi tháng, trừ mức tiêu thường ngày, cộng lương dự kiến.
 */
const tuGoi = ten => kd(ten).replace(/[^a-z0-9]+/g,' ').trim().split(' ').find(t=>t.length>=5&&!['premium','subscription','membership','thang','cuoc'].includes(t))||kd(ten).replace(/[^a-z0-9]/g,'');
const thuocGoi = ds => { const t=ds.map(g=>tuGoi(g.ten)).filter(Boolean); return g=>{ const c=kd(g.cuaHang+g.nd).replace(/[^a-z0-9]/g,''); return t.some(x=>c.includes(x)); }; };
let DB_NHO=null;
function neDuBao(){
  if(!CT) return null; if(DB_NHO&&DB_NHO.d===D) return DB_NHO.kq;
  const SN=90, nay=D.nay, het=cong(nay,SN), b=boQua(), chinh=(D.nguon.find(n=>n.loai==='chinh')||{}).id, dau=dauTien().slice(0,10), co=cach(dau,nay), laGoi=thuocGoi(D.goi.filter(g=>g.chay));
  const chi=D.giaoDich.filter(g=>g.loai==='chi'&&!b.has(g.nhom)&&(!g.nguon||g.nguon===chinh||g.nguon==='the')&&g.t.slice(0,10)<nay&&g.t>=cong(nay,-100)&&!laGoi(g)).map(g=>({...g,noi:khoaNoi(g),ngay:g.t.slice(0,10)}));
  // Khoản lớn lặp lại mỗi tháng: cùng nơi, gần bằng tiền, cách nhau chừng một tháng.
  const lap=[], bo=new Set(), cung=(z,x,l)=>z.noi===x.noi&&z.nhom===x.nhom&&Math.abs(z.tien-x.tien)<=x.tien*l;
  moiTruoc(chi.filter(g=>g.tien>=2e5&&g.t>=cong(nay,-40))).forEach(x=>{
    // Nơi ghé nhiều lần một tháng thì không phải khoản cố định, đã nằm trong mức tiêu thường ngày.
    const giong=chi.filter(z=>cung(z,x,.25)); if(bo.has(x.id)||giong.filter(z=>z.ngay>=cong(nay,-31)).length>1||giong.length>4||!giong.some(z=>{ const c=cach(z.ngay,x.ngay); return c>=24&&c<=37&&cung(z,x,.15); })) return;
    giong.forEach(z=>bo.add(z.id)); lap.push({ten:x.ghiChu||tenNoi(x),tien:x.tien,goc:x.ngay}); });
  // Mức tiêu thường ngày: trung bình các tuần gần đây, bỏ tuần tiêu nhiều nhất nếu đủ số liệu.
  // Khoản từ 1 triệu mà không đều hằng tháng thì để riêng, kẻo một lần đóng tiền nhà làm mức mỗi ngày bị đội lên.
  const LON=1e6, con=chi.filter(g=>!bo.has(g.id)), le=con.filter(g=>g.tien<LON), tuan=[];
  for(let i=0;i<12;i++){ const z=cong(nay,-1-7*i), a=cong(z,-6); if(a<dau&&i) break; tuan.push(le.reduce((s,g)=>s+(g.ngay>=a&&g.ngay<=z?g.tien:0),0)); }
  const dung=tuan.length>4?[...tuan].sort((x,y)=>x-y).slice(0,-1):tuan, tb=dung.reduce((x,y)=>x+y,0)/dung.length, lechT=dung.length>1?Math.sqrt(dung.reduce((s,x)=>s+(x-tb)**2,0)/(dung.length-1)):tb*.4;
  const soN1=Math.min(co,Math.max(1,tuan.length)*7)||1, tuN=cong(nay,-soN1), moiTh=t=>t/soN1*30.4, lonT=moiTh(con.reduce((s,g)=>s+(g.tien>=LON&&g.ngay>=tuN?g.tien:0),0));
  const thuT=moiTh(D.giaoDich.reduce((s,g)=>s+(g.loai==='thu'&&g.nhom!=='Lương'&&!b.has(g.nhom)&&(!g.nguon||g.nguon===chinh)&&g.t>=tuN?g.tien:0),0));
  // Lương: lấy mức giữa của ba tháng gần nhất có lương.
  const lg={}; D.giaoDich.forEach(g=>{ if(g.loai!=='thu'||g.nhom!=='Lương') return; const o=lg[g.t.slice(0,7)]??={t:0,n:'9'}; o.t+=g.tien; if(g.t.slice(0,10)<o.n) o.n=g.t.slice(0,10); });
  const ls=Object.values(lg).sort((x,y)=>x.n<y.n?-1:1).slice(-3), luong=ls.length?[...ls].sort((x,y)=>x.t-y.t)[Math.floor((ls.length-1)/2)].t:0, sk=[];
  const them=(n,ten,tien,o)=>{ if(n<=het) sk.push({ngay:n<nay?nay:n,ten,tien,...o}); };
  // Ngày lặp lại hằng tháng tính từ mốc cũ. Trễ vài ngày thì coi như ngày mai mới tới.
  const moiThang=(goc,tre)=>{ const ra=[]; for(let k=1;k<10;k++){ const n=congTh(goc,k); if(n>het) break; if(n>nay) ra.push(n); else if(cach(n,nay)<=tre&&congTh(goc,k+1)>nay) ra.push(cong(nay,1)); } return ra; };
  if(luong) moiThang(ls.at(-1).n,31).forEach(n=>them(n,'Lương dự kiến',luong,{luong:true}));
  sapToi(het).filter(x=>x.loai!=='the').forEach(x=>them(x.ngay,x.ten,-x.tien));
  CT.khoan.filter(x=>x.loai==='the').forEach(x=>them(x.ngay,x.ten,-x.tien));
  if(D.the) D.the.traGop.filter(x=>x.con).forEach(x=>{ for(let i=1;i<=x.con;i++){ const n=congTh(D.the.hanDoan,i); if(n>nay) them(n,'Trả góp '+x.ten,-x.moi); } });
  lap.forEach(x=>moiThang(x.goc,5).forEach(n=>them(n,x.ten,-x.tien,{lap:true})));
  sk.sort((x,y)=>x.ngay<y.ngay?-1:x.ngay>y.ngay?1:y.tien-x.tien);
  const kq={so0:CT.soDu,sk,moiNgay:tb/7,lechT,tuan:dung.length,co,luong,SN,lonT,thuT}; DB_NHO={d:D,kq}; return kq;
}
/* Dựng số dư từng ngày. nhip: tiêu nhanh hay chậm hơn thường lệ. mua: khoản định mua thêm. */
function dungDuong(x,nhip=1,mua=null,n=x.SN){
  const them={}; x.sk.forEach(s=>them[s.ngay]=(them[s.ngay]||0)+s.tien);
  if(mua) for(let i=0;i<mua.gop;i++){ const d=congTh(mua.ngay,i); them[d]=(them[d]||0)-Math.round(mua.tien/mua.gop); }
  const ra=[], moi=x.moiNgay*nhip+(DB.ca?(x.lonT-x.thuT)/30.4:0); let v=x.so0;
  for(let i=0;i<=n;i++){ const d=cong(D.nay,i); if(i) v-=moi; v+=them[d]||0; const l=x.lechT*.8*Math.sqrt(i/7); ra.push({ngay:d,so:v,lo:v-l,hi:v+l}); }
  return ra;
}
const thapNhat = (ds,tu='') => ds.filter(x=>x.ngay>=tu).reduce((m,x)=>x.so<m.so?x:m);
const am = n => (n<0&&!CHE?'−':'')+so(Math.abs(n)), amG = n => (n<0&&!CHE?'−':'')+gon(Math.abs(n)), trU = n => Math.round(n/1e4)*1e4;
function veDuong(ds,W,H,o={}){
  const T=o.gon?30:16, B=o.gon?22:46, n=ds.length-1, moc=o.moc||0, hi=Math.max(...ds.map(x=>o.gon?x.so:x.hi),moc,1), lo=Math.min(0,...ds.map(x=>o.gon?x.so:x.lo),...(o.mua||[]).map(x=>x.so)), X=i=>7+i*(W-14)/n, Y=v=>T+(H-T-B)*(1-(v-lo)/(hi-lo));
  const D1=(xs,f)=>xs.map((x,i)=>X(i).toFixed(1)+','+Y(f(x)).toFixed(1)), t=thapNhat(ds);
  const s=sv('svg',{class:'bd duong',viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':`Số dư dự kiến từ ${ngayGon(ds[0].ngay)} tới ${ngayGon(ds[n].ngay)}. Thấp nhất ${am(trU(t.so))} vào ${ngayGon(t.ngay)}.`,tabindex:o.gon?null:0});
  if(o.gon) s.append(sv('polygon',{points:`${X(0)},${Y(lo)} ${D1(ds,x=>x.so).join(' ')} ${X(n)},${Y(lo)}`,style:'fill:var(--xanh)',opacity:.12}));
  else {
    s.append(sv('polygon',{points:D1(ds,x=>x.hi).join(' ')+' '+D1(ds,x=>x.lo).reverse().join(' '),style:'fill:var(--xanh)',opacity:.22}));
    [[0,lo<0&&'0 đ'],[moc,moc&&'giữ lại '+gon(moc)]].filter(x=>x[1]).forEach(([v,c])=>s.append(sv('line',{x1:7,x2:W-7,y1:Y(v),y2:Y(v),style:'stroke:var(--phu)','stroke-dasharray':'3 5'}),sv('text',{x:W-7,y:Y(v)-6,'text-anchor':'end',style:'paint-order:stroke;stroke:var(--nen);stroke-width:4px;fill:var(--chu)'},c)));
  }
  s.append(sv('polyline',{points:D1(ds,x=>x.so).join(' '),fill:'none',style:'stroke:var(--xanh)','stroke-width':o.gon?3:2.5,'stroke-linejoin':'round','stroke-linecap':'round',opacity:o.mua?.45:1}));
  if(o.mua) s.append(sv('polyline',{points:D1(o.mua,x=>x.so).join(' '),fill:'none',style:'stroke:var(--vang)','stroke-width':2.5,'stroke-dasharray':'7 5','stroke-linejoin':'round'}));
  s.append(sv('text',{x:7,y:H-4},'Hôm nay'),sv('text',{x:W-7,y:H-4,'text-anchor':'end'},ngayGon(ds[n].ngay)));
  const xs=o.mua||ds, d=thapNhat(xs), xd=X(xs.indexOf(d)), yd=!o.gon&&Y(d.so)+22<=H-22?Y(d.so)+22:Y(d.so)-13, neo=xd<80?'start':xd>W-80?'end':'middle';
  s.append(sv('circle',{cx:xd,cy:Y(d.so),r:6,style:`fill:var(--${d.so<moc?'do':'vang'});stroke:var(--nen);stroke-width:2`}),sv('text',{x:neo==='start'?Math.max(7,xd-6):neo==='end'?W-7:xd,y:yd,'text-anchor':neo,class:'nhanD'},ngayGon(d.ngay)+': '+amG(trU(d.so))));
  if(o.gon) return s;
  const v=sv('line',{y1:T-10,y2:H-B,style:'stroke:var(--phu)',visibility:'hidden'}); s.append(v); let j=0;
  const cho=(i,x,y)=>{ j=Math.max(0,Math.min(n,i)); v.setAttribute('x1',X(j)); v.setAttribute('x2',X(j)); v.setAttribute('visibility','visible'); hienM(x,y,[ngayDai(ds[j].ngay),am(trU(ds[j].so)),...(o.mua?['nếu mua: '+am(trU(o.mua[j].so))]:[])]); }, an=()=>{ v.setAttribute('visibility','hidden'); $('mach').hidden=true; };
  s.addEventListener('pointermove',e=>{ const r=s.getBoundingClientRect(); cho(Math.round(((e.clientX-r.left)/r.width*W-7)/(W-14)*n),e.clientX,Math.min(e.clientY,r.top+60)); }); s.addEventListener('pointerleave',an); s.addEventListener('blur',an);
  s.addEventListener('keydown',e=>{ const b={ArrowRight:1,ArrowLeft:-1}[e.key]; if(!b) return; e.preventDefault(); const r=s.getBoundingClientRect(), k=Math.max(0,Math.min(n,j+b)); cho(k,r.left+X(k)/W*r.width,r.top+40); });
  return s;
}
const DB0={ngay:90,nhip:1,ca:false,tien:'',khi:'nay',luc:'',gop:'1'};
let DB={...DB0};
function tDb(){
  const dau=tabT(), x=neDuBao();
  if(!x) return [dau,el('div',{class:'hep',style:'margin-top:24px;display:grid;gap:14px;justify-items:start'},el('h2',{chu:'Cần số dư để dự báo'}),phu('Nhập số dư tài khoản chính một lần. Sau đó app tự cập nhật theo thông báo ngân hàng.'),el('button',{class:'nut sang',chu:'Nhập số dư tài khoản',onclick:suaSoDu}))];
  const ds=dungDuong(x,DB.nhip,null,DB.ngay), t=thapNhat(ds), moc=D.cai.dem, ky=x.sk.find(s=>s.luong), W=Math.min(620,rong()), het=cong(D.nay,DB.ngay), bd=el('div'), kqM=el('div',{'aria-live':'polite'});
  const docMua=()=>{ const tien=docTien(DB.tien), ngay=DB.khi==='nay'?D.nay:DB.luc; return tien&&ngay>=D.nay&&ngay<=het?{tien,ngay,gop:+DB.gop}:null; };
  const veM=()=>{ const m=docMua(); bd.replaceChildren(veDuong(ds,W,230,{moc,mua:m&&dungDuong(x,DB.nhip,m,DB.ngay)})); kqM.replaceChildren(...(m?[loiMua(x,m,moc)]:DB.tien&&DB.khi==='luc'?[phu('Chọn một ngày từ hôm nay tới '+ngayGon(het)+'.')]:[])); };
  const oT=el('input',{class:'nhapo tien',id:'muaT',inputmode:'text',autocomplete:'off',placeholder:'0'}); oT.value=DB.tien; oT.oninput=()=>{ oT.value=DB.tien=nhapTien(oT.value); veM(); };
  const oN=el('input',{class:'nhapo',type:'date',min:D.nay,max:het,'aria-label':'Ngày định mua'}); oN.hidden=DB.khi==='nay'; oN.value=DB.luc; oN.onchange=()=>{ DB.luc=oN.value; veM(); };
  const chon=(xs,k,nhan,f)=>{ const o=el('div',{class:'hang',role:'radiogroup','aria-label':nhan}), v=()=>o.replaceChildren(...xs.map(([g,c])=>el('button',{type:'button',class:'chip',role:'radio','aria-checked':String(DB[k]===g),chu:c,onclick:()=>{ DB[k]=g; v(); f(); }}))); v(); return el('div',{class:'o'},el('span',{class:'phu',chu:nhan}),o); };
  let i=0; const dong=x.sk.filter(s=>s.ngay<=het).map(s=>{ while(ds[i].ngay<s.ngay) i++; return {...s,con:ds[i].so}; }), n=S.them>60?999:8; veM();
  return [dau,el('div',{class:'dbL'},
    el('section',{},el('div',{class:'dan',chu:t.so<0?'Có thể thiếu tiền vào '+ngayGon(t.ngay):t.so<moc?'Có thể xuống dưới mức giữ lại vào '+ngayGon(t.ngay):'Số dư thấp nhất, vào '+ngayGon(t.ngay)}),soTo(trU(t.so),'vua'),
      phu(!ky?'Chưa tính lương, vì chưa có khoản nào thuộc nhóm Lương.':t.ngay<ky.ngay?`Trước khi lương về, dự kiến ${ngayGon(ky.ngay)}.`:'Đã tính lương dự kiến.'),el('div',{style:'margin:16px 0 14px'},bd),
      doan([[30,'30 ngày'],[60,'60 ngày'],[90,'90 ngày']],DB.ngay,g=>{ DB.ngay=g; ve(); },'Dự báo bao lâu'),
      el('div',{style:'margin-top:18px'},chon([[1,'Như thường lệ'],[.8,'Bớt 20%'],[1.2,'Thêm 20%']],'nhip',`Mỗi ngày tiêu ${tron(x.moiNgay*DB.nhip)}`,ve)),x.lonT||x.thuT?congTac('Tính cả các khoản không đều',DB.ca,v=>{ DB.ca=v; ve(); },[x.lonT?`Khoản chi từ 1 triệu trở lên: khoảng ${so(trU(x.lonT))} mỗi tháng.`:'',x.thuT?`Thu ngoài lương: khoảng ${so(trU(x.thuT))} mỗi tháng.`:''].filter(Boolean).join(' ')):''),
    el('section',{class:'khung'},el('h2',{chu:'Thử mua một món'}),el('label',{class:'ten',for:'muaT'},'Giá món đồ (đồng)',oT),
      chon([['nay','Hôm nay'],['luc','Chọn ngày']],'khi','Mua lúc nào',()=>{ if(DB.khi==='luc'&&!DB.luc) DB.luc=oN.value=ky&&ky.ngay<=het?ky.ngay:D.nay; oN.hidden=DB.khi==='nay'; veM(); }),oN,chon([['1','Một lần'],['3','Góp 3 tháng'],['6','Góp 6 tháng'],['12','Góp 12 tháng']],'gop','Trả tiền',veM),kqM)),
    el('section',{class:'cach hep'},dauM('Các khoản đã tính'),...(dong.length?dong.slice(0,n).map(s=>el('div',{class:'h'},el('span',{class:'nd'},el('b',{chu:+s.ngay.slice(8)}),el('span',{chu:'th '+(+s.ngay.slice(5,7))})),el('span',{class:'t'},el('span',{class:'t1',style:'display:block',chu:s.ten}),phu((s.lap?'Lặp lại mỗi tháng, sau':'Sau')+' đó còn '+am(trU(s.con)))),el('span',{class:'s so'+(s.tien>0?' vao':''),chu:(s.tien>0?'+':'')+so(Math.abs(s.tien))}))):[phu('Chưa có khoản hẹn nào.')]),
      dong.length>n?lk(`Xem cả ${dong.length} khoản`,()=>{ S.them=200; ve(); }):'',
      phu(`Đây là ước tính. Mức tiêu mỗi ngày lấy từ ${x.tuan} tuần gần nhất${x.co<28?', số liệu còn ít nên chưa thật sát':''}. Vùng mờ là khoảng dao động thường gặp. Tiền gửi quỹ chưa tính${DB.ca||!(x.lonT||x.thuT)?'':', các khoản không đều cũng vậy'}.`,{style:'margin-top:14px'}))];
}
const congTac = (ten,co,f,mo) => { const i=el('input',{type:'checkbox'}); i.checked=co; i.onchange=()=>f(i.checked); return el('label',{class:'nho',style:'margin-top:16px'},i,el('span',{},ten,mo?phu(mo):'')); };
function loiMua(x,m,moc){
  const d0=dungDuong(x,DB.nhip,null,DB.ngay), a=thapNhat(d0,m.ngay), b=thapNhat(dungDuong(x,DB.nhip,m,DB.ngay),m.ngay), khi=m.ngay===D.nay?'hôm nay':'ngày '+ngayGon(m.ngay), gop=m.gop>1?`, mỗi tháng ${so(Math.round(m.tien/m.gop))}`:'';
  if(b.so>=moc) return el('p',{class:'kqM'},ic('xong'),el('span',{},el('b',{chu:`Mua được ${khi}${gop}. `}),`Lúc thấp nhất, ngày ${ngayGon(b.ngay)}, bạn còn ${so(trU(b.so))}.`));
  const ra=[el('b',{chu:`Mua ${khi}${gop} thì ngày ${ngayGon(b.ngay)} bạn thiếu ${so(trU(moc-b.so))}`+(moc?' so với mức giữ lại. ':'. ')})]; if(a.so<moc) ra.push('Kể cả không mua, lúc đó cũng đã thiếu. ');
  // Ngày sớm nhất mà từ đó về sau lúc nào cũng còn đủ.
  let som='', tu=Infinity; if(m.gop===1) for(let i=d0.length-1;i>=0&&d0[i].ngay>=m.ngay;i--){ tu=Math.min(tu,d0[i].so); if(tu-m.tien<moc) break; som=d0[i].ngay; }
  ra.push(som?`Đợi tới ${ngayGon(som)} là đủ.`:m.gop===1?`Trong ${DB.ngay} ngày tới chưa có lúc nào đủ. Thử trả góp hoặc giảm mức tiêu.`:'Thử giảm mức tiêu hoặc kéo dài kỳ góp.');
  return el('p',{class:'kqM thieu'},ic('bao'),el('span',{},...ra));
}

/* ---------- Chi tiêu theo phần trăm ---------- */
const nenLui = () => +D.nay.slice(8)<=5&&dauTien().slice(0,7)<D.hienTai; // Đầu tháng thì nhìn lại tháng trước.
const tabC = () => el('div',{class:'tabP'},doan([['ct','Phần trăm'],['dt','Dòng tiền'],['bc','Xu hướng'],['nl','Nhìn lại']],TR,t=>di(t,{k:t==='nl'&&!S.k&&nenLui()?1:S.k}),'Cách xem chi tiêu'));
const tabT = () => el('div',{class:'tabP'},doan([['gt','Sắp trả'],['db','Dự báo']],TR,t=>di(t),'Sắp tới'));
const hangPt = (ten,t,pt,max,mau,f) => el(f?'button':'div',{class:'ptR',onclick:f},el('span',{class:'tren'},el('b',{class:'pt',chu:pt}),el('span',{class:'ten',chu:ten}),el('b',{class:'so',chu:so(t)})),thanh(t/max,mau));
function tCt(){
  const k=kySo(), ds=trong(k.tu,k.den), chi=tongCua(ds,'chi'), thu=tongCua(ds,'thu'), nhom=theoNhom(ds,'chi'), dau=el('div',{class:'dauT'},tabC(),chonKy());
  if(!chi&&!thu) return [dau,el('div',{class:'trong',chu:D.giaoDich.length?'Tháng này chưa có giao dịch.':'Chưa có giao dịch.'})];
  const pt=phanTram(nhom.map(x=>x.t)), xs=nhom.map((x,i)=>({...x,pt:chuPt(pt[i],x.t),mau:mauN(x.ten),f:()=>xemNhom(x.ten)}));
  const lat=xs.length>7?[...xs.slice(0,6),{ten:`${xs.length-6} nhóm khác`,t:xs.slice(6).reduce((s,x)=>s+x.t,0),pt:chuPt(pt.slice(6).reduce((a,b)=>a+b,0),1),mau:'var(--c0)'}]:xs;
  const t=kyTruoc(), cu=t?tongCua(t.ds,'chi'):0, l=chi-cu, cuN=t?Object.fromEntries(theoNhom(t.ds,'chi').map(x=>[x.ten,x.t])):{}, tang=cu?xs.map(x=>({n:x.ten,l:x.t-(cuN[x.ten]||0)})).sort((a,b)=>b.l-a.l)[0]:null, t0=dauTien();
  const ben=[]; if(xs.length) ben.push(phu('Nhiều nhất'),el('b',{class:'lon',chu:`${xs[0].ten}, ${xs[0].pt}`}));
  if(cu&&l) ben.push(phu(`Tổng ${l>0?'nhiều hơn':'ít hơn'} ${t.nay?'cùng lúc này ':''}tháng trước ${gon(Math.abs(l))}`,{style:'margin-top:8px'})); else if(k.tu.slice(0,7)===t0.slice(0,7)&&+t0.slice(8,10)>3) ben.push(phu('Chỉ có số liệu từ '+ngayGon(t0)+'.',{style:'margin-top:8px'}));
  if(tang&&tang.l>0) ben.push(phu(`Tăng nhiều nhất: ${tang.n}, thêm ${gon(tang.l)}`,{style:'margin-top:4px'}));
  return [dau,el('div',{class:'ctL'},el('section',{class:'ctT'},chi?vongChia(lat,'Đã tiêu',gon(chi)):'',el('div',{},...ben)),
    el('section',{class:'ctD'},...xs.map(x=>hangPt(x.ten,x.t,x.pt,xs[0].t,x.mau,x.f)),
      el('div',{style:'margin-top:26px'},dauM('Đã nhận',el('b',{class:'so'+(thu?' vaoN':''),chu:(thu?'+':'')+so(thu)})),...theoNhom(ds,'thu').map(n=>el('button',{class:'dongT',onclick:()=>di('gd',{k:S.k,xem:'ds',nhom:n.ten,loai:'thu'})},el('span',{chu:n.ten}),el('span',{class:'so',chu:so(n.t)}))),el('div',{class:'ngat'}),el('div',{class:'dongT'},el('span',{chu:thu>=chi?'Còn lại':'Tiêu hơn nhận'}),el('span',{class:'so'+(thu<chi?' vg':''),chu:so(Math.abs(thu-chi))})))))];
}
/* Nhìn lại một tháng: vài con số đáng nhớ thay cho cả bảng dài. */
function tNl(){
  const k=kySo(), ds=trong(k.tu,k.den), b=boQua(), chiD=ds.filter(g=>g.loai==='chi'&&!b.has(g.nhom)), chi=tongCua(ds,'chi'), thu=tongCua(ds,'thu'), dau=el('div',{class:'dauT'},tabC(),chonKy());
  if(!chiD.length) return [dau,el('div',{class:'trong',chu:'Tháng này chưa có khoản chi nào để nhìn lại.'})];
  const t=kyTruoc(), nhom=theoNhom(ds,'chi'), cu=t?Object.fromEntries(theoNhom(t.ds,'chi').map(x=>[x.ten,x.t])):{}, moi=Object.fromEntries(nhom.map(x=>[x.ten,x.t])), doi=t?[...new Set([...Object.keys(moi),...Object.keys(cu)])].map(n=>({n,l:(moi[n]||0)-(cu[n]||0)})).sort((a,c)=>c.l-a.l):[], giam=doi.at(-1);
  const lon=chiD.reduce((m,g)=>g.tien>m.tien?g:m), hay=gomNoi(ds).sort((a,c)=>c.n-a.n||c.t-a.t)[0], ngay={}; chiD.forEach(g=>{ const n=g.t.slice(0,10); ngay[n]=(ngay[n]||0)+g.tien; });
  const top=Object.entries(ngay).sort((a,c)=>c[1]-a[1])[0], d0=dauTien().slice(0,10), tu=d0>k.tu?d0:k.tu, den=k.den<D.nay?k.den:D.nay, soN1=cach(tu,den)+1, khong=soN1-Object.keys(ngay).filter(n=>n>=tu&&n<=den).length, laGoi=thuocGoi(D.goi), tG=chiD.filter(laGoi).reduce((s,g)=>s+g.tien,0), giu=thu-chi;
  const o=(nhan,to,nho,f)=>el(f?'button':'div',{class:'nlO',onclick:f},el('span',{class:'phu',chu:nhan}),el('b',{chu:to}),nho?el('span',{class:'phu',chu:nho}):'');
  return [dau,el('div',{style:'margin-top:22px'},el('div',{class:'dan',chu:k.den<D.nay?`${tenKy(k)} bạn đã tiêu`:'Tháng này tới hôm nay đã tiêu'}),soTo(chi,'vua'),el('div',{class:'dan'},soSanh(S.k))),
    el('div',{class:'nlL'},o('Nhiều nhất',nhom[0].ten,`${so(nhom[0].t)}, ${phanTram(nhom.map(x=>x.t))[0]}% tổng chi`,()=>xemNhom(nhom[0].ten)),
      doi.length&&doi[0].l>0?o('Tăng nhiều nhất',doi[0].n,'thêm '+so(doi[0].l),()=>xemNhom(doi[0].n)):'',giam&&giam.l<0?o('Giảm nhiều nhất',giam.n,'bớt '+so(-giam.l),()=>xemNhom(giam.n)):'',
      o('Khoản lớn nhất',so(lon.tien),`${tenGd(lon)}, ${ngayGon(lon.t)}`,()=>mo(lon)),hay&&hay.n>1?o('Ghé nhiều nhất',hay.ten,`${hay.n} lần, ${so(hay.t)}`,()=>di('noi',{noi:hay.k,k:S.k})):'',
      o('Ngày tiêu nhiều nhất',ngayDai(top[0]),so(top[1]),()=>di('gd',{k:S.k,xem:'lich',ngay:top[0]})),o('Ngày không tiêu gì',khong+' ngày',`trong ${soN1} ngày`),o('Trung bình mỗi ngày',tron(chi/soN1)),
      thu?o(giu>=0?'Để dành được':'Tiêu quá số nhận',so(Math.abs(giu)),giu>=0?`${Math.round(giu/thu*100)}% số tiền nhận được`:`nhận ${so(thu)}`):'',tG?o('Các gói tự gia hạn',so(tG),chuPt(Math.round(tG/chi*100),tG)+' tổng chi',()=>di('gt')):'')];
}

/* ---------- Ngân sách ---------- */
const nsDang = () => D.nganSach.filter(b=>b.bat&&D.nay>=b.tu&&D.nay<=b.den);
/* Con số chung: ngân sách tính mọi khoản nếu có, không thì cộng các ngân sách cùng ngày kết thúc và không trùng nhóm. */
function gopNS(co){
  const tat=co.find(b=>!b.nhom.length&&!b.tuKhoa); if(tat) return {han:tat.han,chi:tat.chi,den:tat.den};
  const theo={}; co.forEach(b=>{ if(b.nhom.length&&!b.tuKhoa) (theo[b.den]??=[]).push(b); }); const ds=Object.values(theo).sort((a,b)=>b.length-a.length)[0]; if(!ds) return null;
  const n=ds.flatMap(b=>b.nhom); if(new Set(n).size<n.length) return null; return {han:ds.reduce((s,b)=>s+b.han,0),chi:ds.reduce((s,b)=>s+b.chi,0),den:ds[0].den};
}
const tyNS = b => b.han?b.chi/b.han:b.chi?9:0;
const theoNgay1 = (con,n) => so(Math.floor(con/n/1000)*1000);
function theNS(b,den){
  const du=b.han-b.chi, p=tyNS(b), tt=du<0?'Vượt '+so(-du):du?'Còn '+so(du):'Vừa đủ', nhanh=du>0&&p>=.5&&p>b.troi+.15&&D.giaoDich.filter(g=>g.loai==='chi'&&g.t>=b.tu&&(!b.nhom.length||b.nhom.includes(g.nhom))).length>3, them=nhanh?'Đang tiêu nhanh':b.den!==den?'tới '+ngayGon(b.den):'', n=nhomIc(b);
  return el('button',{class:'theN',onclick:()=>moNS(b),'aria-label':`${b.ten}: ${tt.toLowerCase()}, đã tiêu ${so(b.chi)} trên ${so(b.han)}`+(them?', '+them.toLowerCase():'')},vongTien(p,mauNS(n,b.chi,b.han),oIc(n)),el('b',{class:'ten',chu:b.ten}),el('span',{class:du<0?'do so':'so',chu:tt}),el('span',{class:'phu so',chu:`${gon(b.chi)} trên ${gon(b.han)}`}),them?el('span',{class:nhanh?'phu vg':'phu',chu:them}):'');
}
function tKh(){
  const co=nsDang(), g=gopNS(co), khac=D.nganSach.filter(b=>!co.includes(b)), n=g?cach(D.nay,g.den)+1:0, con=g?g.han-g.chi:0, xau=co.filter(b=>b.chi>b.han).length;
  const dau=!D.nganSach.length?el('div',{class:'hep'},el('h2',{chu:'Đặt mức chi cho từng nhóm'}),phu('App và thông báo iPhone sẽ cho biết bạn đã dùng tới đâu.',{style:'margin-top:4px'}))
    :g?el('div',{},el('div',{class:'dan',chu:con<0?'Đã vượt ngân sách':'Còn tiêu được'}),soTo(Math.abs(con),'vua'),phu(con>0?`${n} ngày nữa, khoảng ${theoNgay1(con,n)} mỗi ngày`+(xau?`. ${xau} mục đã vượt.`:''):`Còn ${n} ngày, tới ${ngayGon(g.den)}.`))
    :el('div',{class:'dan',chu:co.length?(xau?`${xau} trong ${co.length} ngân sách đã vượt mức`:`Cả ${co.length} ngân sách đang trong mức`):'Chưa có ngân sách nào đang chạy'});
  return [dau,D.nganSach.length?el('div',{class:'luoiN'},...[...co].sort((a,b)=>tyNS(b)-tyNS(a)).map(b=>theNS(b,g&&g.den)),el('button',{class:'theN moi',onclick:()=>suaNs()},ic('cong'),'Tạo ngân sách')):goiYNS(),
    khac.length?el('details',{},el('summary',{chu:`${khac.length} ngân sách không chạy`}),...khac.map(b=>el('button',{class:'h',onclick:()=>suaNs(b)},oIc(nhomIc(b)),el('span',{class:'t'},el('span',{class:'t1',style:'display:block',chu:b.ten}),phu(!b.bat?'đang tạm dừng':D.nay<b.tu?'bắt đầu '+ngayGon(b.tu):'đã kết thúc '+ngayGon(b.den))),el('span',{class:'s so',chu:so(b.tien)})))):'',
    el('section',{class:'cach hep'},...mSk())];
}
function goiYNS(){
  const t=kyThang(dich(D.hienTai,-1)), co=trong(t.tu,t.den).length, k=co?t:kyThang(D.hienTai), ds=theoNhom(trong(k.tu,k.den),'chi').filter(x=>x.ten!==CHUA).slice(0,6), len=v=>Math.ceil(v/1e5)*1e5;
  return el('div',{class:'hep',style:'margin-top:20px;display:grid;gap:14px;justify-items:start'},ds.length?phu(`Gợi ý theo số bạn đã tiêu ${co?'tháng trước':'tháng này'}. Bấm một nhóm, sửa số nếu muốn rồi lưu.`):'',el('div',{class:'hang'},...ds.map(x=>el('button',{class:'chip',onclick:()=>suaNs({nhom:[x.ten],tien:len(x.t),chuKy:'thang'})},cham(x.ten),x.ten+' '+gon(len(x.t))))),el('button',{class:'nut sang',chu:'Tạo ngân sách',onclick:()=>suaNs()}));
}
function moNS(b){
  const du=b.han-b.chi, con=cach(D.nay,b.den)+1, tk=b.tuKhoa.split(',').map(x=>kd(x).trim()).filter(Boolean), q=boQua(), ds=moiTruoc(trong(b.tu,b.den).filter(g=>g.loai==='chi'&&!q.has(g.nhom)&&(!b.nhom.length||b.nhom.includes(g.nhom))&&(!tk.length||tk.some(k=>(' '+kd(g.nd+' '+g.ghiChu+' '+g.cuaHang)).includes(' '+k)))));
  const h=(t,s)=>el('div',{class:'dongT'},el('span',{chu:t}),el('span',{class:'so',chu:s})), n=nhomIc(b);
  hop(el('div',{class:'dauV'},vongTien(tyNS(b),mauNS(n,b.chi,b.han),oIc(n)),el('div',{},el('h2',{chu:b.ten}),phu(ngayGon(b.tu)+' đến '+ngayGon(b.den)))),
    el('div',{},el('div',{class:'dan',chu:du<0?'Đã vượt':'Còn tiêu được'}),soTo(Math.abs(du),'vua'),du>0?phu(`${con} ngày nữa, khoảng ${theoNgay1(du,con)} mỗi ngày`):''),
    el('div',{},h('Đã tiêu',so(b.chi)),h('Mức mỗi kỳ',so(b.tien)),b.du?h(b.du>0?'Dư từ kỳ trước chuyển sang':'Lố từ kỳ trước trừ đi',(b.du>0?'+':'−')+so(Math.abs(b.du))):''),
    ds.length?el('div',{},el('h3',{chu:ds.length+' khoản đã tính'}),...ds.slice(0,12).map(hangHop),ds.length>12&&b.nhom.length===1?lk('Xem tất cả',()=>{ dongHop(); di('gd',{xem:'ds',nhom:b.nhom[0]}); }):''):'',
    el('div',{class:'doi nutluu'},el('button',{class:'nut',chu:'Đóng',onclick:dongHop}),el('button',{class:'nut sang',chu:'Sửa',onclick:()=>{ dongHop(); suaNs(b); }})));
}
/* Một dòng giao dịch đặt trong hộp: chạm thì mở khoản đó. */
const hangHop = g => { const c=S.chon; S.chon=null; const h=hangGd(g,true); S.chon=c; h.onclick=()=>{ dongHop(); setTimeout(()=>mo(g)); }; return h; };

/* ---------- Sự kiện ---------- */
const cuaSK = s => { const q=boQua(); return moiTruoc(D.giaoDich.filter(g=>g.nhan.includes(s.nhan)&&!q.has(g.nhom))); };
const tongSK = ds => ds.reduce((s,g)=>s+(g.loai==='chi'?g.tien:-g.tien),0);
function mSk(){
  const xs=[...D.suKien].sort((a,b)=>a.den<b.den?1:-1), ra=[dauM('Sự kiện',lk('Tạo sự kiện',()=>suaSk()))]; if(!xs.length) return [...ra,phu('Gom chi của một chuyến đi, đám cưới hay dịp Tết vào một chỗ, dù các khoản nằm ở nhiều nhóm.')];
  xs.forEach((s,i)=>{ const t=tongSK(cuaSK(s)), qua=s.tien&&t>s.tien; ra.push(el('button',{class:'muc'+(i?'':' dau1'),onclick:()=>moSk(s)},dongM(s.ten,s.tien?so(t)+' / '+so(s.tien):so(t)),s.tien?thanh(t/s.tien,qua?'var(--do)':''):'',el('span',{class:qua?'phu do':'phu',chu:`${ngayGon(s.tu)} đến ${ngayGon(s.den)}`+(D.nay<s.tu?', sắp tới':D.nay<=s.den?`, còn ${cach(D.nay,s.den)+1} ngày`:'')+(s.tien?qua?`, vượt ${so(t-s.tien)}`:`, còn ${so(s.tien-t)}`:'')}))); });
  return ra;
}
function moSk(s){
  const ds=cuaSK(s), t=tongSK(ds), nhom=theoNhom(ds,'chi'), pt=phanTram(nhom.map(x=>x.t)), n=Math.max(1,cach(s.tu,s.den>D.nay&&D.nay>=s.tu?D.nay:s.den)+1), qua=s.tien&&t>s.tien;
  hop(el('div',{},el('h2',{chu:s.ten}),phu(`${ngayGon(s.tu)} đến ${ngayGon(s.den)}`)),el('div',{},soTo(t,'vua'),s.tien?thanh(t/s.tien,qua?'var(--do)':''):'',phu([s.tien?(qua?`vượt ${so(t-s.tien)} so với dự tính`:`còn ${so(s.tien-t)} trong ${so(s.tien)}`):'',t?`trung bình ${tron(t/n)} mỗi ngày`:''].filter(Boolean).join(', '))),
    nhom.length?el('div',{},...nhom.map((x,i)=>hangPt(x.ten,x.t,chuPt(pt[i],x.t),nhom[0].t,mauN(x.ten)))):phu('Chưa có khoản nào.'),el('div',{class:'hang'},el('button',{class:'chip',chu:'Chọn khoản để gắn vào',onclick:()=>ganSk(s)})),
    ds.length?el('div',{},el('h3',{chu:ds.length+' khoản'}),...ds.slice(0,40).map(hangHop)):'',el('div',{class:'doi nutluu'},el('button',{class:'nut',chu:'Đóng',onclick:dongHop}),el('button',{class:'nut sang',chu:'Sửa',onclick:()=>{ dongHop(); suaSk(s); }})));
}
function ganSk(s){
  const q=boQua(), ds=moiTruoc(D.giaoDich.filter(g=>g.loai==='chi'&&!q.has(g.nhom)&&!g.nhan.includes(s.nhan)&&g.t>=cong(s.tu,-30)&&g.t<=cong(s.den,3)+'T99')).slice(0,120), c=new Set(), loi=el('div',{class:'loi',role:'alert',hidden:true});
  const luu=el('button',{class:'nut sang',disabled:true,chu:'Gắn',onclick:()=>{ ngay('xepNhieu',[[...c].map(id=>({id,nhan:[s.nhan]}))],`Đã gắn ${c.size} khoản`); moSk(D.suKien.find(x=>x.id===s.id)||s); }});
  const dong=g=>{ const h=hangGd(g,true); h.setAttribute('aria-pressed','false'); h.prepend(el('span',{class:'tich','aria-hidden':'true'},ic('xong'))); h.onclick=()=>{ const co=!c.has(g.id); co?c.add(g.id):c.delete(g.id); h.setAttribute('aria-pressed',String(co)); luu.disabled=!c.size; luu.textContent=c.size?`Gắn ${c.size} khoản`:'Gắn'; }; return h; };
  hop(el('div',{},el('h2',{chu:'Gắn vào '+s.ten}),phu('Có cả các khoản từ 30 ngày trước đó, để gom vé và phòng đặt sớm.')),el('div',{},...(ds.length?ds.map(dong):[phu('Không có khoản nào để gắn.')])),loi,el('div',{class:'doi nutluu'},el('button',{class:'nut',chu:'Hủy',onclick:()=>moSk(s)}),luu));
}

/* ---------- Ví ---------- */
const LOAI_VI={chinh:'Tài khoản chính',nh:'Ngân hàng khác',vdt:'Ví điện tử',tien:'Tiền mặt',quy:'Quỹ tiết kiệm',khac:'Tài khoản khác',moi:'Tài khoản mới'}, MAU_VI={chinh:1,nh:3,vdt:5,tien:2,quy:6,khac:8,moi:9};
const chuVi = t => { const w=t.trim().split(/\s+/); return (w.length>1?w[0][0]+w[1][0]:t.slice(0,2)).toUpperCase(); };
const dauVi = n => el('span',{class:'dm',style:'--m:'+PH[n.mau==null?MAU_VI[n.loai]??9:n.mau][0],'aria-hidden':'true',chu:chuVi(n.ten)});
const soVi = n => SD&&SD[n.id]!=null?SD[n.id]:null;
function tVi(){
  const thu=['chinh','nh','vdt','tien','khac','quy','moi'], vi=[...D.nguon].sort((a,b)=>thu.indexOf(a.loai)-thu.indexOf(b.loai)), trongT=vi.filter(n=>n.tinh!==false), ngoai=vi.filter(n=>n.tinh===false), tong=trongT.reduce((s,n)=>s+(soVi(n)||0),0), no=D.the?D.the.chi+D.the.saoKe.reduce((s,x)=>s+x.con,0):0;
  const dong=(n,mo1,phuC,v,f)=>el('button',{class:'h',onclick:f},dauVi(n),el('span',{class:'t'},el('span',{class:'t1',style:'display:block',chu:mo1}),phu(phuC)),v);
  const h=n=>{ const v=soVi(n), nhap=n.loai==='chinh'&&v==null, cach1=n.tay?'tự ghi':'tự cập nhật';
    return dong(n,n.ten,n.loai==='moi'?'Chạm để đặt tên':n.ten===LOAI_VI[n.loai]?cach1[0].toUpperCase()+cach1.slice(1):LOAI_VI[n.loai]+', '+cach1,el('span',{class:'s so',chu:v!=null?am(v):nhap?'Nhập số dư':'Chưa rõ'}),()=>n.loai==='moi'?suaVi(n):nhap?suaSoDu():moVi(n)); };
  const ngoaiT=[D.the?dong({ten:'Tín dụng',mau:7},'Thẻ tín dụng',no?'Đang nợ':'Không nợ',el('span',{class:'s so',chu:am(-no)}),()=>di('gt')):'',...ngoai.map(h)].filter(Boolean);
  return [el('div',{class:'dan',chu:'Tổng cộng'}),soTo(tong,'vua'),no?phu(`Trừ nợ thẻ thì còn ${am(tong-no)}`):'',el('div',{class:'hang',style:'margin-top:18px'},el('button',{class:'nut sang',onclick:()=>suaVi()},ic('cong'),'Thêm ví'),el('button',{class:'nut',onclick:()=>chuyenTien()},ic('doi'),'Chuyển tiền')),
    el('div',{class:'hai',style:'margin-top:30px'},khoi(dauM('Tính vào tổng'),...trongT.map(h),D.nguon.some(n=>n.id==='tm')?'':dong({ten:'Tiền Mặt',loai:'tien'},'Tiền mặt','Chạm để nhập số tiền đang có',ic('toi'),()=>suaVi({id:'tm',ten:'Tiền mặt',loai:'tien',tay:true,moi:true}))),
      el('div',{class:'cotH'},ngoaiT.length?khoi(dauM('Không tính vào tổng'),...ngoaiT):'',khoi(dauM('Ngân hàng khác tự cập nhật'),phu('Mỗi ngân hàng cần một phím tắt riêng trên iPhone. Khi có thông báo đầu tiên, ví sẽ tự hiện ở đây.'),lk('Xem cách làm',cachNH))))];
}
function cachNH(){
  hop(el('h2',{chu:'Thêm ngân hàng tự cập nhật'}),el('ol',{class:'buoc'},...['Bật thông báo biến động số dư trong app ngân hàng đó.','Mở app Phím tắt, nhân đôi phím tắt đang dùng cho ngân hàng chính.','Trong bản sao, đổi app gửi thông báo sang ngân hàng mới. Các phần khác giữ nguyên.','Chờ một giao dịch thật. Ví của ngân hàng đó sẽ tự hiện ở trang Ví.'].map(t=>el('li',{chu:t}))),
    phu('Mỗi ngân hàng viết thông báo một kiểu. Nếu có giao dịch mà ví chưa hiện, xem tab ChuaHieu trong bảng tính: mẫu thông báo nằm ở đó, mọi chữ số đã được che.'),nutDong());
}
function moVi(n){
  const v=soVi(n), m=n.thang, con=(t,s)=>s?el('div',{class:'dongT'},el('span',{chu:t}),el('span',{class:'so',chu:so(s)})):'', thieu=n.muc-v, nut=(chu,f)=>el('button',{class:'chip',chu,onclick:()=>{ dongHop(); f(); }});
  hop(el('div',{class:'dauV'},dauVi(n),el('div',{},el('h2',{chu:n.ten}),phu(LOAI_VI[n.loai]+(n.tay?', tự ghi':', tự cập nhật')))),v==null?phu('Chưa có số dư. Số dư sẽ hiện khi có thông báo tiếp theo.'):soTo(v,'vua'),
    n.muc&&v!=null?el('div',{},thanh(v/n.muc),phu(`${Math.round(v/n.muc*100)}% mục tiêu ${so(n.muc)}`+(n.han?`, trước ${ngayGon(n.han)}/${n.han.slice(0,4)}`+(thieu>0&&n.han>D.nay?`, cần thêm ${tron(thieu/Math.max(1,Math.ceil(cach(D.nay,n.han)/30.4)))} mỗi tháng`:''):''))):'',
    m.vao||m.ra||m.tieu?el('div',{},el('h3',{chu:'Tháng này'}),con('Tiền vào',m.vao),con('Đã tiêu',m.tieu),con('Chuyển đi',m.ra)):phu('Tháng này chưa có giao dịch.'),
    el('div',{class:'hang'},n.tay?nut(n.loai==='quy'?'Gửi, rút, tiêu, lãi':'Ghi khoản mới',()=>n.loai==='quy'?gdQuy(n):themGd({nguon:n.id})):'',nut('Chuyển tiền',()=>chuyenTien(n.id)),nut('Xem giao dịch',()=>xemNguon(n.id))),
    el('div',{class:'doi'},el('button',{class:'nut',chu:'Đóng',onclick:dongHop}),el('button',{class:'nut sang',chu:'Sửa',onclick:()=>{ dongHop(); suaVi(n); }})));
}
/* ---------- Mã QR ----------
 * Tự vẽ ngay trong trang (chuẩn ISO 18004, mức sửa lỗi M), nên mã ghép không phải gửi cho dịch vụ nào. */
function maQR(chu){
  const EC=[0,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24], KH=[0,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10], bs=[...new TextEncoder().encode(chu)];
  const tho=v=>{ let r=(16*v+128)*v+64; if(v>1){ const a=(v/7|0)+2; r-=(25*a-10)*a-55; if(v>6) r-=36; } return r>>3; }, chua=v=>tho(v)-EC[v]*KH[v];
  let v=1; while(v<16&&chua(v)*8<4+(v<10?8:16)+bs.length*8) v++; if(v>15) throw new Error('Mã quá dài.');
  const bit=[], them=(x,n)=>{ for(let i=n-1;i>=0;i--) bit.push(x>>i&1); }; them(4,4); them(bs.length,v<10?8:16); bs.forEach(b=>them(b,8)); const cap=chua(v)*8; them(0,Math.min(4,cap-bit.length)); them(0,(8-bit.length%8)%8); for(let p=236;bit.length<cap;p^=253) them(p,8);
  const dl=[]; for(let i=0;i<bit.length;i+=8) dl.push(bit.slice(i,i+8).reduce((a,b)=>a*2+b,0));
  // Phần sửa lỗi Reed-Solomon trên trường GF(256).
  const nhan=(x,y)=>{ let z=0; for(let i=7;i>=0;i--){ z=(z<<1)^((z>>7)*285); z^=(y>>i&1)*x; } return z; }, n=EC[v]; let g=Array(n).fill(0); g[n-1]=1; for(let i=0,r=1;i<n;i++){ for(let j=0;j<n;j++){ g[j]=nhan(g[j],r); if(j+1<n) g[j]^=g[j+1]; } r=nhan(r,2); }
  const du=d=>{ const r=Array(n).fill(0); d.forEach(b=>{ const f=b^r.shift(); r.push(0); g.forEach((c,i)=>r[i]^=nhan(c,f)); }); return r; };
  const k=KH[v], T=tho(v), ngan=k-T%k, dai=T/k|0, khoi=[]; for(let i=0,p=0;i<k;i++){ const d=dl.slice(p,p+=dai-n+(i<ngan?0:1)); khoi.push([d,du(d)]); }
  const ra=[]; for(let i=0;i<=dai-n;i++) khoi.forEach(([d])=>{ if(i<d.length) ra.push(d[i]); }); for(let i=0;i<n;i++) khoi.forEach(([,e])=>ra.push(e[i]));
  // Vẽ các ô cố định rồi rải số liệu theo đường zíc zắc.
  const W=v*4+17, m=Array.from({length:W},()=>Array(W).fill(0)), c=Array.from({length:W},()=>Array(W).fill(false)), dat=(x,y,b)=>{ if(x>=0&&y>=0&&x<W&&y<W){ m[y][x]=b?1:0; c[y][x]=true; } };
  for(let i=0;i<W;i++){ dat(6,i,i%2===0); dat(i,6,i%2===0); }
  [[3,3],[W-4,3],[3,W-4]].forEach(([x,y])=>{ for(let a=-4;a<=4;a++) for(let b=-4;b<=4;b++){ const d=Math.max(Math.abs(a),Math.abs(b)); dat(x+a,y+b,d!==2&&d!==4); } });
  if(v>1){ const a=(v/7|0)+2, b=Math.ceil((W-13)/(a*2-2))*2, vt=[6]; for(let i=a-2;i>=0;i--) vt.push(W-7-i*b); vt.forEach((x,i)=>vt.forEach((y,j)=>{ if((!i&&!j)||(!i&&j===a-1)||(i===a-1&&!j)) return; for(let p=-2;p<=2;p++) for(let q=-2;q<=2;q++) dat(x+p,y+q,Math.max(Math.abs(p),Math.abs(q))!==1); })); }
  const kieu=mk=>{ let r=mk; for(let i=0;i<10;i++) r=(r<<1)^((r>>9)*0x537); const b=(mk<<10|r)^0x5412, o=i=>b>>i&1; for(let i=0;i<=5;i++) dat(8,i,o(i)); dat(8,7,o(6)); dat(8,8,o(7)); dat(7,8,o(8)); for(let i=9;i<15;i++) dat(14-i,8,o(i)); for(let i=0;i<8;i++) dat(W-1-i,8,o(i)); for(let i=8;i<15;i++) dat(8,W-15+i,o(i)); dat(8,W-8,1); }; kieu(0);
  if(v>6){ let r=v; for(let i=0;i<12;i++) r=(r<<1)^((r>>11)*0x1f25); const b=v<<12|r; for(let i=0;i<18;i++){ const x=W-11+i%3,y=i/3|0; dat(x,y,b>>i&1); dat(y,x,b>>i&1); } }
  let i=0; for(let x=W-1;x>=1;x-=2){ if(x===6) x=5; for(let y=0;y<W;y++) for(let j=0;j<2;j++){ const X=x-j, Y=((x+1)&2)===0?W-1-y:y; if(!c[Y][X]&&i<ra.length*8){ m[Y][X]=ra[i>>3]>>(7-(i&7))&1; i++; } } }
  const MAT=[(x,y)=>(x+y)%2,(x,y)=>y%2,(x)=>x%3,(x,y)=>(x+y)%3,(x,y)=>((x/3|0)+(y/2|0))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2], lat=k=>{ for(let y=0;y<W;y++) for(let x=0;x<W;x++) if(!c[y][x]&&MAT[k](x,y)===0) m[y][x]^=1; };
  const phat=()=>{ let p=0,d=0; for(const L of [m,m[0].map((_,x)=>m.map(h=>h[x]))]) L.forEach(h=>{ let l=1; for(let x=1;x<=W;x++){ if(x<W&&h[x]===h[x-1]) l++; else { if(l>4) p+=l-2; l=1; } } const s=h.join(''); for(let q=s.search(/(?=10111010000|00001011101)/),o=0;q>=0;){ p+=40; o+=q+1; q=s.slice(o).search(/(?=10111010000|00001011101)/); } }); for(let y=0;y<W;y++) for(let x=0;x<W;x++){ d+=m[y][x]; if(x&&y&&m[y][x]===m[y-1][x]&&m[y][x]===m[y][x-1]&&m[y][x]===m[y-1][x-1]) p+=3; } return p+Math.floor(Math.abs(d*20-W*W*10)/(W*W))*10; };
  let tot=[1e9,0]; for(let k=0;k<8;k++){ lat(k); kieu(k); const p=phat(); if(p<tot[0]) tot=[p,k]; lat(k); } lat(tot[1]); kieu(tot[1]); return m;
}
function hinhQR(chu){ const m=maQR(chu), W=m.length+8; let d=''; m.forEach((h,y)=>h.forEach((b,x)=>{ if(b) d+=`M${x+4} ${y+4}h1v1h-1z`; })); return el('div',{class:'qr'},sv('svg',{viewBox:`0 0 ${W} ${W}`,role:'img','aria-label':'Mã QR để ghép máy','shape-rendering':'crispEdges'},sv('rect',{width:W,height:W,fill:'#fff'}),sv('path',{d,fill:'#131627'}))); }

/* ---------- Mời một máy vào sổ ---------- */
const chepChu = async(o,chu,tb) => { try{ await navigator.clipboard.writeText(chu); }catch(e){ o.focus(); o.setSelectionRange(0,chu.length); if(!document.execCommand('copy')) return bao('Hãy giữ vào ô để chép'); } bao(tb); };
/* Mã nằm sau dấu # nên trình duyệt không gửi nó cho máy chủ nào khi mở link. */
function hopMoi(ten,mo,ma,han){
  const link=APP_URL+'#'+ma, o=el('input',{class:'nhapo',readonly:true,'aria-label':'Link mời'}); o.value=link;
  hop(el('h2',{chu:ten}),phu(mo),hinhQR(link),o,phu(han),el('div',{class:'doi nutluu'},el('button',{class:'nut',chu:'Xong',onclick:()=>{ dongHop(); tai(true); }}),el('button',{class:'nut sang',autofocus:true,chu:'Chép link',onclick:()=>chepChu(o,link,'Đã chép link')})));
}
const congNhan = () => (D.link.match(/\/s\/([\w-]+)\/exec/)||[])[1];
async function moiNguoi(n){
  const c=congNhan(); if(!c) return bao('Hãy lưu link cổng nhận trong Cài đặt, mục Kết nối iPhone trước.');
  let ma; try{ ma='SCT1.'+c+'.'+await goi('moiNha',n.id); }catch(e){ return bao(e.message); }
  hopMoi('Mời '+n.ten,'Mở camera trên máy của '+n.ten+' rồi quét mã này. Ở xa thì chép link và gửi riêng cho '+n.ten+'. App sẽ chỉ các bước còn lại.',ma,'Dùng một lần, hết hạn sau 24 giờ. Ai có link này đều vào được sổ của '+n.ten+', nên đừng đăng vào nhóm chung.');
}

/* ---------- Trang Cả nhà ---------- */
let NHA=null, nhaDang=false, nhaT=null;
const coNha = () => !!D&&!!D.nha&&!ri()&&(!D.nha.chu||D.nha.ds.length>0);
const mauNg = i => `var(--c${[1,2,3,5,7,4,6,8,9][i%9]})`;
const dau2 = ten => { const t=ten.trim().split(/\s+/); return (t.length>1?t[0][0]+t[t.length-1][0]:ten.slice(0,1)).toUpperCase(); };
const huyHieu = (ten,i) => el('span',{class:'dm','aria-hidden':'true',style:'--m:'+PH[[1,2,3,5,7,4,6,8,9][i%9]][0],chu:dau2(ten)});
async function taiNha(){ if(nhaDang) return; nhaDang=true; const goc=DS; try{ NHA={...JSON.parse(await goi('layNha')),goc}; }catch(e){ NHA={loi:e.message,goc}; } nhaDang=false; if(TR==='nha'&&D) ve(); }
const cauGop = 'Chỉ gồm tổng tiền từng nhóm mỗi tháng. Không có tên nơi chi, khoản thu hay số dư. Không góp thì cũng không xem được trang Cả nhà.';
function tNha(){
  const n=D.nha; if(!n) return [el('div',{class:'trong',chu:'Mục này cần bản máy chủ mới hơn.'})];
  if(n.chu&&!n.ds.length) return tKhac();
  const ra=[];
  if(n.chia){ if(!NHA||NHA.goc!==DS) taiNha(); if(NHA&&NHA.ds) ra.push(...tongNha()); else ra.push(NHA&&NHA.loi?el('div',{class:'trong'},el('p',{chu:'Chưa tải được: '+NHA.loi}),el('button',{class:'nut',style:'margin-top:14px',chu:'Thử lại',onclick:()=>{ NHA=null; ve(); }})):el('div',{class:'xuong','aria-label':'Đang tải'},el('i'),el('i'),el('i'))); }
  else ra.push(el('div',{class:'khung',style:'max-width:560px'},el('h2',{chu:'Xem tổng chi cả nhà'}),phu('Góp tổng chi của bạn để cùng xem với những người đã góp. '+cauGop),el('div',{},el('button',{class:'nut sang',chu:'Góp tổng chi của tôi',onclick:e=>{ e.currentTarget.disabled=true; lamNhanh('luuChia','Đã góp',true); }}))));
  if(n.chu) ra.push(quanNha());
  if(n.chia) ra.push(el('div',{class:'cach hep'},congTac('Góp tổng chi của tôi vào trang này',true,()=>lamNhanh('luuChia','Đã ngừng góp',false),cauGop)));
  return ra;
}
function tongNha(){
  const ds=NHA.ds, t=nhaT&&nhaT<=NHA.thang&&nhaT>=NHA.tu?nhaT:NHA.thang, tong=(x,m)=>Object.values(x.th[m]||{}).reduce((a,b)=>a+b,0), ng=ds.map(x=>({...x,t:tong(x,t)})).sort((a,b)=>b.t-a.t), T=ng.reduce((a,x)=>a+x.t,0), pt=phanTram(ng.map(x=>x.t));
  const f=k=>()=>{ nhaT=dich(t,k); ve(); }, nhom={}; ng.forEach(x=>Object.entries(x.th[t]||{}).forEach(([k,v])=>{ (nhom[k]??={ten:k,t:0,ng:[]}).t+=v; nhom[k].ng.push({ten:x.ten,i:x.i,t:v}); })); const xs=Object.values(nhom).sort((a,b)=>b.t-a.t), pn=phanTram(xs.map(x=>x.t)), M=xs[0]?.t||1;
  const truoc=[1,2,3].map(k=>dich(t,-k)).filter(m=>m>=NHA.tu).map(m=>ds.reduce((a,x)=>a+tong(x,m),0)).filter(Boolean), tb=truoc.length?truoc.reduce((a,b)=>a+b,0)/truoc.length:0;
  const dai=(ps,cao)=>el('div',{class:'thanhP',style:`height:${cao}px;margin:0`,'aria-hidden':'true'},...ps.filter(p=>p.t>0).map(p=>el('i',{style:`flex:${p.t} 1 0;background:${mauNg(p.i)}`})));
  return [el('div',{class:'dauM g ky',style:'gap:6px;margin:0'},el('button',{class:'nut tron','aria-label':'Tháng trước',disabled:t<=NHA.tu,onclick:f(-1)},ic('lui')),el('h2',{style:'min-width:9.500em;text-align:center',chu:'Tháng '+(+t.slice(5))+'/'+t.slice(0,4),'aria-live':'polite'}),el('button',{class:'nut tron','aria-label':'Tháng sau',disabled:t>=NHA.thang,onclick:f(1)},ic('toi'))),
    el('section',{style:'margin-top:18px'},el('div',{class:'dan',chu:ds.length>1?`Cả nhà đã tiêu, gộp ${ds.length} người`:'Đã tiêu, mới có mình bạn góp'}),soTo(T),tb?phu(`Trung bình ${truoc.length>1?truoc.length+' tháng':'tháng'} trước đó ${so(tron0(tb))}${truoc.length>1?' mỗi tháng':''}.`):''),
    el('div',{class:'hai',style:'margin-top:34px'},khoi(dauM('Từng người'),T?dai(ng,26):'',...ng.map((x,k)=>el('div',{class:'h'+(k?'':' dau1')},huyHieu(x.ten,x.i),el('span',{class:'t'},el('span',{class:'t1',style:'display:block',chu:x.ten+(x.toi?' (bạn)':'')}),phu(T?chuPt(pt[k],x.t):'Chưa tiêu khoản nào')),el('span',{class:'s so',chu:so(x.t)})))),
      khoi(dauM('Từng nhóm'),...(xs.length?xs.map((x,k)=>el('button',{class:'ptR',onclick:()=>hop(el('h2',{chu:x.ten}),phu(so(x.t)+' trong tháng '+(+t.slice(5))),el('div',{},...x.ng.sort((a,b)=>b.t-a.t).map(p=>el('div',{class:'h'},huyHieu(p.ten,p.i),el('span',{class:'t'},el('span',{class:'t1',chu:p.ten})),el('span',{class:'s so',chu:so(p.t)})))),nutDong())},el('span',{class:'tren'},el('span',{class:'pt so',chu:chuPt(pn[k],x.t)}),el('span',{class:'ten',chu:x.ten}),el('span',{class:'so',chu:so(x.t)})),el('div',{style:`width:${Math.max(3,x.t/M*100)}%;margin:8px 0 2px`},dai(x.ng,8)))):[el('div',{class:'trong',chu:'Tháng này chưa có khoản chi nào.'})])))];
}
const tron0 = n => Math.round(n/1000)*1000;

/* ---------- Chủ sổ thêm, mời, ngắt người nhà (chỉ trên trang web) ---------- */
function quanNha(){
  const n=D.nha, tt=x=>[x.may.length?x.may.length+' máy đã ghép':x.moi?'Đang chờ ghép, link còn hạn tới '+lucGon(new Date(x.moi+252e5).toISOString().slice(0,16)):'Chưa ghép máy nào',x.may.length?(x.noi?'đã nối thông báo':'chưa nối thông báo'):'',x.chia?'có góp tổng chi':''].filter(Boolean).join(', ');
  return el('section',{class:'cach hep'},dauM('Người trong nhà',LA_APP?'':lk('Thêm người',themNguoi)),...n.ds.map((x,k)=>el(LA_APP?'div':'button',{class:'h'+(k?'':' dau1'),onclick:LA_APP?null:()=>moNguoi(x.id)},huyHieu(x.ten,k+1),el('span',{class:'t'},el('span',{class:'t1',style:'display:block',chu:x.ten}),phu(tt(x))),LA_APP?'':ic('toi'))),
    LA_APP?phu('Thêm hoặc bớt người trên trang web Sổ chi tiêu.',{style:'margin-top:8px'}):el('div',{class:'viec',style:'margin-top:18px'},el('div',{},el('b',{chu:'Phím tắt cho người nhà'}),phu(n.tat?'Đã có link. Người nhà bấm một lần là nối được thông báo ngân hàng.':'Làm một lần để người nhà khỏi phải tự dựng phím tắt.')),el('button',{class:'nut',chu:n.tat?'Đổi link':'Làm ngay',onclick:suaTat})));
}
function themNguoi(){
  const n=D.nha, cu=new Set(n.ds.map(x=>x.id));
  bieu({cho:true,ten:'Thêm người nhà',mo:'App tạo một sổ riêng cho người này. Mất khoảng 10 giây.',v:{ten:'',toi:n.ten},o:[{k:'ten',nhan:'Tên người nhà',ph:'Ví dụ: Mẹ',dai:30},{k:'toi',nhan:'Tên của bạn, để người nhà nhận ra',ph:'Ví dụ: anh Hai',dai:30,hien:()=>!n.ten}],
    luu:async v=>{ if(!v.ten.trim()) throw new Error('Hãy nhập tên người nhà.'); if(!n.ten){ if(!v.toi.trim()) throw new Error('Hãy nhập tên của bạn.'); await goi('luuNha',{chu:true,ten:v.toi}); } await lam('luuNha',{ten:v.ten}); di('nha'); const m=D.nha.ds.find(x=>!cu.has(x.id)); if(m) setTimeout(()=>moiNguoi(m),60); }});
}
function moNguoi(id){
  const x=D.nha.ds.find(n=>n.id===id); if(!x) return dongHop(); const ngay=t=>ngayGon(new Date(t+252e5).toISOString()), loi=el('div',{class:'loi',role:'alert',hidden:true});
  const hoi=(chu,xn,f)=>{ const b=lk(chu,async()=>{ if(!b.dataset.hoi){ b.dataset.hoi=1; b.textContent=xn; return; } if(await lamHop(b,loi,f,'Đang làm…')) moNguoi(id); },'do'); return b; };
  hop(el('h2',{chu:x.ten}),x.may.length?el('div',{},...x.may.map(m=>el('div',{class:'h'},el('span',{class:'t'},el('span',{class:'t1',style:'display:block',chu:m.ten}),phu('Ghép ngày '+ngay(m.t))),hoi('Ngắt','Bấm lần nữa để ngắt',async()=>{ await lam('xoaMayNha',id,m.id); bao('Đã ngắt '+m.ten); })))):phu('Chưa ghép máy nào.'),loi,
    el('div',{class:'doi'},el('button',{class:'nut',chu:'Đổi tên',onclick:()=>{ dongHop(); bieu({ten:'Đổi tên',v:{ten:x.ten},o:[{k:'ten',nhan:'Tên',dai:30}],luu:async v=>{ await lam('luuNha',{id,ten:v.ten}); bao('Đã đổi tên'); }}); }}),el('button',{class:'nut sang',chu:x.may.length?'Ghép thêm máy':'Lấy mã mời',onclick:()=>moiNguoi(x)})),
    el('div',{style:'display:flex;justify-content:center'},hoi('Xóa sổ của '+x.ten,'Xóa hẳn mọi khoản đã ghi? Bấm lần nữa',async()=>{ await lam('xoaNha',id); bao('Đã xóa sổ của '+x.ten); })),nutDong());
}
function suaTat(){
  bieu({ten:'Phím tắt cho người nhà',mo:el('ol',{class:'buoc'},...['Trên iPhone (iOS 27 trở lên), mở Phím tắt, giữ vào phím tắt Sổ chi tiêu đang dùng rồi chọn Nhân đôi.','Trong bản sao, thêm tác vụ Văn bản lên đầu và để trống.','Ở tác vụ Lấy nội dung của URL: xóa địa chỉ cũ rồi chọn biến Văn bản, sau đó xóa hẳn dòng khoa.','Mở phần Chi tiết, thẻ Thiết lập, thêm câu hỏi khi nhập cho ô Văn bản, ghi: Dán mã nhận.','Kiểm lại: bản sao không còn địa chỉ và mã bí mật của bạn ở đâu.','Bấm Chia sẻ, Sao chép liên kết iCloud, rồi dán vào ô dưới. Sau đó tắt phần tự động của bản sao để nó không chạy trên máy bạn.'].map(t=>el('li',{chu:t}))),
    v:{l:D.nha.tat},o:[{k:'l',nhan:'Liên kết iCloud của phím tắt',ph:'https://www.icloud.com/shortcuts/…',dai:120}],luu:async v=>{ await lam('luuTat',v.l); bao(v.l.trim()?'Đã lưu link phím tắt':'Đã bỏ link phím tắt'); }});
}

/* ---------- Phía người nhà: lời chào, nối thông báo, các bước đầu ---------- */
let daChao=false;
function chaoNha(){
  const n=D&&D.nha; if(daChao||ri()||!LA_APP||!n||n.chu||n.chon||$('hop').open||$('bieu').open||!$('man').hidden) return; daChao=true;
  let gop=true; const chu=n.chuTen||'chủ sổ', loi=el('div',{class:'loi',role:'alert',hidden:true}), nut=el('button',{class:'nut sang',chu:'Bắt đầu',onclick:async()=>{ if(await lamHop(nut,loi,()=>lam('luuChia',gop))) dongHop(); }});
  hop(el('h2',{chu:'Chào '+n.ten}),el('p',{chu:`Đây là sổ riêng của bạn. Sổ nằm trong Google của ${chu}, nên ngoài bạn ra chỉ ${chu} mở bảng tính là đọc được.`}),congTac('Góp tổng chi của tôi vào trang Cả nhà',true,v=>gop=v,'Người nhà chỉ thấy tổng từng nhóm, không thấy bạn mua gì, ở đâu.'),loi,nut);
}
const laAndroid = /Android/.test(navigator.userAgent), laIOS = /iPhone|iPad/.test(navigator.userAgent);
/* Mỗi lần chỉ nhắc một việc, bấm một nút là làm. Bấm Để sau thì thôi nhắc việc đó. */
let boB=new Set(); try{ boB=new Set(JSON.parse(localStorage.getItem('bo-buoc')||'[]')); }catch(e){}
const luuNho = (k,v) => { try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} };
function buocDau(){
  const n=D.nha; if(!n||!n.nhan) return '';
  const x=[...(ri()?viecRieng():[]),['app',!LA_APP&&!D.may.length,'Đưa app vào điện thoại','Quét một mã là xong.','Lấy mã',ghepMoi],['nt',LA_APP&&!ri()&&!D.baoCuoi&&!(KM==='cu'),'Để app tự ghi chi tiêu',laAndroid?'Nối ngân hàng một lần, 3 lần bấm.':'Nối ngân hàng một lần, sau đó không phải nhập gì.','Nối ngay',()=>di('nt')],['pin',LA_APP&&!coKhoa()&&D.giaoDich.length>0,'Đặt mã PIN','Để người cầm máy không xem được sổ.','Đặt mã',()=>moDatPin()],['cai',!!(M&&M.coCai&&M.coCai()),'Đưa app ra màn hình chính','Lần sau mở nhanh hơn.','Thêm',()=>M.caiApp()]].find(x=>x[1]&&(x[6]||!boB.has(x[0])));
  return x?el('div',{class:'viec dauB'},el('div',{},el('b',{chu:x[2]}),x[3]?phu(x[3]):'',x[6]?'':lk('Để sau',()=>{ boB.add(x[0]); luuNho('bo-buoc',[...boB]); ve(); })),el('button',{class:'nut sang',chu:x[4],onclick:x[5]})):'';
}
/* Safari từ iOS 26 luôn báo là "OS 18_6" trở lên, nên số nhỏ hơn chắc chắn là máy chưa cập nhật. */
const iosCu = (()=>{ const m=navigator.userAgent.match(/iPhone OS (\d+)_(\d+)/); return !!m&&(+m[1]<18||(+m[1]===18&&+m[2]<6)); })();
let NHAN=null, KM=laAndroid?'an':iosCu?'cu':'moi', NH=new Set(), BN=0, choNT=0; try{ NH=new Set(JSON.parse(localStorage.getItem('nh')||'[]')); BN=+localStorage.getItem('bn')||0; }catch(e){}
const mucNt = () => [phu('Nối một lần, sau đó không phải nhập gì.'),el('div',{},el('button',{class:'nut',chu:D.baoCuoi?'Xem':'Nối ngay',onclick:()=>di('nt')})),el('div',{},lk('Đổi mã nhận',async()=>{ try{ NHAN=await goi('layNhan',true); BN=1; try{ localStorage.setItem('bn',1); }catch(e){} di('nt'); bao('Đã đổi mã. Hãy nối lại.'); }catch(e){ bao(e.message); } }))];
/* Tên gói trên Google Play, tên app và tên hiện trên nút. Tệp cài cho Android chỉ đọc thông báo của những app được chọn ở đây. */
const NH_AN=[['com.VCB','VCB Digibank','Vietcombank'],['vn.com.techcombank.bb.app','Techcombank Mobile','Techcombank'],['com.mbmobile','MB Bank','MB Bank'],['com.vnpay.bidv','BIDV SmartBanking','BIDV'],['com.vietinbank.ipay','VietinBank iPay','VietinBank'],['com.vnpay.Agribank3g','Agribank Plus','Agribank'],['com.vnpay.vpbankonline','VPBank NEO','VPBank'],['mobile.acb.com.vn','ACB ONE','ACB'],['com.tpb.mb.gprsandroid','TPBank Mobile','TPBank'],['com.sacombank.ewallet','Sacombank Pay','Sacombank'],['com.vib.myvib2','MyVIB','VIB'],['com.mservice.momotransfer','MoMo','MoMo'],['vn.com.vng.zalopay','ZaloPay','ZaloPay']];
/* Tệp cài cho MacroDroid: có thông báo của app đã chọn thì gửi tên app, tiêu đề và nội dung về sổ. */
const MAU_AN='SCT\n{not_app_name}\n{not_title}\n{notification}\n~~~\n{not_text_big}';
function tepMacro(nhan,goi){
  // Hộp nhận là biểu mẫu Google thì gửi bằng tham số trên địa chỉ, MacroDroid tự mã hóa chữ. Còn lại thì gửi trong thân yêu cầu.
  const f=nhan.match(/^(https:\/\/docs\.google\.com\/forms\/[^?]+)\?.*?(entry\.\d+)=$/), bm=f?{u:f[1],loai:0,q:[{paramName:'submit',paramValue:'Submit'},{paramName:f[2],paramValue:MAU_AN}]}:{u:nhan,loai:1,q:[]};
  const so=()=>Math.floor(Math.random()*9e15)+1, chung={disableLogging:false,m_comment:'',m_constraintList:[],m_isDisabled:false,m_isOrCondition:false};
  return JSON.stringify({globalVariables:[],macro:{exportedActionBlocks:[],isActionBlock:false,isExtra:false,isFavourite:false,lastEditedTimestamp:Date.now(),localVariables:[],m_GUID:so(),m_category:'Sổ chi tiêu',m_completed:true,m_constraintList:[],m_description:'Gửi thông báo ngân hàng vào Sổ chi tiêu.',m_descriptionOpen:false,m_enabled:true,m_excludeLog:false,m_headingColor:-11382190,m_isOrCondition:false,m_name:'Sổ chi tiêu',
    m_triggerList:[{enableRegex:false,ignoreCase:true,m_applicationNameList:goi.map(x=>x[1]),m_exactMatch:false,m_excludeApps:false,m_excludes:false,m_ignoreOngoing:true,m_option:0,m_packageNameList:goi.map(x=>x[0]),m_soundOption:0,m_supressMultiples:true,m_textContent:'',matchOptionMessage:0,matchOptionTitle:0,separateTitleAndMessage:false,m_SIGUID:so(),m_classType:'NotificationTrigger',...chung}],
    m_actionList:[{requestConfig:{allowAnyCertificate:false,basicAuthEnabled:false,basicAuthPassword:'',basicAuthUsername:'',blockNextAction:false,clientCertEnabled:false,contentBodyDynamicFileName:'',contentBodyFileDisplayName:'',contentBodyFileUri:'',contentBodyFolderDisplayName:'',contentBodyFolderUri:'',contentBodySource:0,contentBodyText:bm.q.length?'':MAU_AN,contentType:'text/plain',followRedirects:true,headerParams:[],localFileUri:'',prettifyJson:false,queryParams:bm.q,requestTimeOutSeconds:30,requestType:bm.loai,saveResponseFileName:'',saveResponseFolderPathDisplayName:'',saveResponseFolderPathUri:'',saveResponseType:0,saveReturnCodeToVariable:false,saveReturnHeadersToVariable:false,urlToOpen:bm.u,useLocalFileUri:false,useStaticContentBodyFile:true},m_SIGUID:so(),m_classType:'HttpRequestAction',...chung}]},macroExportVersion:1});
}
const buocNT = n => { BN=n; try{ localStorage.setItem('bn',n); }catch(e){} ve(); cuon(0); };
function tNt(){
  const n=D.nha, chu=n.chu?'':n.chuTen||'chủ sổ'; if(!n.nhan) return tCai();
  if(!NHAN) goi('layNhan').then(x=>{ NHAN=x; if(TR==='nt') ve(); }).catch(e=>bao(e.message));
  const khung=(...x)=>[el('div',{class:'hep',style:'display:grid;gap:22px;margin-top:14px;max-width:560px'},...x)], chan=(...x)=>el('div',{class:'hang',style:'gap:4px 22px;margin-top:6px'},...x);
  const khac=()=>lk('Máy tôi là loại khác',()=>hop(el('h2',{chu:'Bạn dùng máy nào?'}),...[['an','Android','Samsung, Xiaomi, Oppo, Vivo…'],['moi','iPhone 11 trở lên','Kể cả iPhone SE 2020'],['cu','iPhone đời cũ hơn','iPhone XS, XR, X, 8…']].map(([k,t,p])=>el('button',{class:'h',onclick:()=>{ KM=k; dongHop(); buocNT(0); }},el('span',{class:'t'},el('span',{class:'t1',style:'display:block',chu:t}),phu(p)),ic('toi')))));
  if(D.baoCuoi&&(!BN||BN>(KM==='an'?3:2))) return khung(el('div',{class:'kqM'},ic('xong'),el('div',{},el('b',{chu:'App đang tự ghi'}),phu('Thông báo gần nhất '+lucGon(D.baoCuoi)+'.'))),laAndroid?phu('Nếu có lúc app ngừng tự ghi, vào Cài đặt của máy, mục Pin của MacroDroid, chọn Không hạn chế.'):'',chan(lk('Cài lại trên máy này',()=>buocNT(-1)),lk('Thông báo chưa đọc được',moLa)));
  if(!NHAN) return khung(el('div',{class:'xuong'},el('i'),el('i')));
  const tay=()=>el('div',{class:'viec',style:'margin:0'},el('div',{},el('b',{chu:'Dán tin nhắn ngân hàng'}),phu('Chép tin báo số dư rồi dán vào, app tự đọc và ghi.')),el('button',{class:'nut sang',chu:'Dán tin',onclick:moDan}));
  if(KM==='cu') return khung(el('h2',{chu:'iPhone này chưa tự ghi được'}),phu('Apple chỉ cho đọc thông báo từ iOS 27. iPhone 11 trở lên thì vào Cài đặt, Cài đặt chung, Cập nhật phần mềm rồi quay lại đây. Máy cũ hơn thì ghi bằng cách dưới.'),tay(),phu('Hoặc bấm dấu cộng, gõ số tiền và vài chữ, app tự xếp nhóm.'),
    el('details',{},el('summary',{chu:'Tự ghi qua tin nhắn SMS, cần làm nhiều bước'}),el('ol',{class:'buoc',style:'margin-top:12px'},...['Bật SMS báo số dư trong app ngân hàng. Dịch vụ này thường mất phí, và có ngân hàng chỉ nhắn cho khoản lớn.','Bấm Chép mã nhận ở dưới.','Mở app Phím tắt, thẻ Tự động hóa, bấm dấu cộng, chọn Tin nhắn. Ô Tin nhắn có chứa gõ VND. Chọn Chạy ngay lập tức.','Thêm tác vụ Lấy nội dung của URL, dán mã nhận vào ô URL.','Mở rộng tác vụ: Phương thức là POST, Nội dung yêu cầu là JSON, thêm trường Văn bản tên noi_dung, giá trị là Đầu vào phím tắt. Bấm Xong.'].map(t=>el('li',{chu:t}))),el('div',{style:'margin-top:12px'},el('button',{class:'nut',chu:'Chép mã nhận',onclick:()=>chepNhan('Đã chép mã nhận')}))),chan(khac()));
  const tat=NHAN.tat||TAT; if(KM==='moi'&&!tat) return khung(el('h2',{chu:'Sắp xong'}),phu(chu?`Còn thiếu phím tắt do ${chu} chuẩn bị. Nhắc ${chu} mở trang Cả nhà trên web để làm. Trong lúc chờ, bạn ghi bằng cách dưới.`:'Phím tắt chung chưa sẵn sàng. Trong lúc chờ, bạn ghi bằng cách dưới.'),tay(),chan(khac()));
  const cai=()=>{ const g=NH_AN.filter(x=>NH.has(x[0])); if(!g.length) return bao('Hãy chọn ngân hàng bạn dùng'); const u=URL.createObjectURL(new Blob([tepMacro(NHAN.nhan,g)],{type:'application/octet-stream'})); el('a',{href:u,download:'So_chi_tieu.macro'}).click(); setTimeout(()=>URL.revokeObjectURL(u),60000); buocNT(3); };
  const mo=(chu,href,f)=>el('a',{class:'nut sang',href,target:/^https/.test(href)?'_blank':null,rel:'noopener noreferrer',chu,onclick:f}), k=Math.max(1,BN);
  const ds=KM==='an'?[['Cài MacroDroid','App miễn phí, giúp chuyển thông báo ngân hàng vào sổ.',mo('Mở Google Play','https://play.google.com/store/apps/details?id=com.arlosoft.macrodroid',()=>setTimeout(()=>buocNT(2),600)),'Đã cài rồi'],
      ['Bạn dùng ngân hàng nào?','Chỉ thông báo của các app bạn chọn được đọc.',el('div',{class:'hang',role:'group','aria-label':'Ngân hàng và ví'},...NH_AN.map(x=>el('button',{type:'button',class:'chip','aria-pressed':String(NH.has(x[0])),chu:x[2],onclick:()=>{ NH.has(x[0])?NH.delete(x[0]):NH.add(x[0]); luuNho('nh',[...NH]); ve(); }}))),el('button',{class:'nut sang',chu:'Cài vào MacroDroid',onclick:cai})],
      ['Mở tệp vừa tải, bấm lưu','Bấm So_chi_tieu.macro ở thanh thông báo. MacroDroid mở ra, bấm nút lưu, rồi cho phép đọc thông báo.',el('button',{class:'nut sang',chu:'Tôi làm xong rồi',onclick:()=>buocNT(4)}),lk('Tải lại tệp',cai)]]
    :[['Thêm phím tắt','Bấm nút dưới. Khi máy hỏi mã thì giữ vào ô, chọn Dán, rồi bấm Thêm phím tắt.',mo('Mở phím tắt',tat,()=>{ chepNhan('Đã chép mã, chỉ cần dán'); setTimeout(()=>buocNT(2),900); })],
      ['Bật lên','Mở phím tắt vừa thêm, bấm vào phần Thông báo, chọn app ngân hàng của bạn rồi bật công tắc.',mo('Mở app Phím tắt','shortcuts://'),el('button',{class:'nut',chu:'Tôi làm xong rồi',onclick:()=>buocNT(3)}),lk('Chép lại mã',()=>chepNhan('Đã chép mã'))]];
  if(k>ds.length){ if(!choNT) choNT=setInterval(()=>{ if(TR!=='nt'||(D&&D.baoCuoi)){ clearInterval(choNT); choNT=0; return; } if(!document.hidden) tai(true); },20000);
    return khung(el('h2',{chu:'Đang chờ giao dịch đầu tiên'}),phu('Khi ngân hàng báo có tiền ra hoặc vào, khoản đó tự hiện trong app. Bạn cứ dùng bình thường.'),KM==='an'?phu('Để máy không tắt MacroDroid: vào Cài đặt của máy, mục Pin của MacroDroid, chọn Không hạn chế.'):'',el('div',{},el('button',{class:'nut sang',chu:'Về trang Hôm nay',onclick:()=>di('hom')})),chan(lk('Làm lại các bước',()=>buocNT(1)),lk('Thông báo chưa đọc được',moLa))); }
  const [ten,mt,...nut]=ds[k-1];
  return khung(el('div',{},phu(`Bước ${k} trên ${ds.length}`),el('h2',{style:'margin-top:2px',chu:ten})),phu(mt),...nut.map(x=>el('div',{},typeof x==='string'?lk(x,()=>buocNT(k+1)):x)),chan(k>1?lk('Bước trước',()=>buocNT(k-1)):'',khac()));
}
async function chepNhan(tb){ try{ await navigator.clipboard.writeText(NHAN.nhan); bao(tb); }catch(e){ const o=el('input',{class:'nhapo',readonly:true,'aria-label':'Mã nhận'}); o.value=NHAN.nhan; hop(el('h2',{chu:'Chép mã nhận'}),phu('Giữ vào ô, chọn tất cả rồi chép. Đừng gửi mã này cho ai.'),o,nutDong()); } }
/* Dán một tin nhắn ngân hàng, cho máy không tự gửi được. */
function moDan(){
  const o=el('textarea',{rows:5,maxlength:2000,placeholder:'Ví dụ: TK 0123xxx456 -45,000VND luc 08:15 23/12/2026. SD 1,200,000VND. ND an sang','aria-label':'Tin nhắn ngân hàng'}), loi=el('div',{class:'loi',role:'alert',hidden:true}); o.oninput=()=>{ loi.hidden=true; };
  const luu=el('button',{class:'nut sang',chu:'Ghi vào sổ',onclick:async()=>{ const cu=new Set(D.giaoDich.map(g=>g.id)); if(await lamHop(luu,loi,()=>lam('danTin',o.value),'Đang đọc…')){ dongHop(); const g=D.giaoDich.find(x=>!cu.has(x.id)); bao(g?`Đã ghi ${so(g.tien)}, nhóm ${g.nhom}`:'Đã ghi',g?'Xem':'',()=>mo(g)); } }});
  hop(el('h2',{chu:'Dán tin nhắn ngân hàng'}),phu('Chép cả tin báo biến động số dư rồi dán vào đây. App đọc số tiền, ngày giờ, nội dung và tự xếp nhóm.'),o,navigator.clipboard&&navigator.clipboard.readText?el('div',{},el('button',{class:'chip',chu:'Dán từ bộ nhớ tạm',onclick:async()=>{ try{ o.value=(await navigator.clipboard.readText()).slice(0,2000); loi.hidden=true; }catch(e){ o.focus(); bao('Hãy giữ vào ô rồi chọn Dán'); } }})):'',loi,el('div',{class:'doi nutluu'},el('button',{class:'nut',chu:'Hủy',onclick:dongHop}),luu));
}
/* Ngân hàng lạ: xem mẫu đã che số để biết app không đọc được chỗ nào. */
async function moLa(){
  let ds; try{ ds=await goi('layLa'); }catch(e){ return bao(e.message); }
  const chu=ds.map(x=>x.chu).join('\n'), o=el('textarea',{rows:8,readonly:true,'aria-label':'Mẫu thông báo'}); o.value=chu;
  hop(el('h2',{chu:'Thông báo chưa đọc được'}),phu(ds.length?'Mọi chữ số đã được che, nhưng có thể còn tên người. Xem lại trước khi gửi cho người khác nhờ xem giúp.':'Chưa có thông báo nào bị bỏ qua.'),ds.length?o:'',el('div',{class:'doi'},el('button',{class:'nut',chu:'Đóng',onclick:dongHop}),ds.length?el('button',{class:'nut sang',chu:'Chép mẫu',onclick:()=>chepChu(o,chu,'Đã chép mẫu')}):''));
}
/* ---------- Sổ trên máy: sao lưu Google, dữ liệu của tôi, nhập sao kê ---------- */
const ri = () => window.RI||null;
window.riDoi = () => { if(!D||!ri()) return; if(['dl','nt'].includes(TR)&&ranh()) ve(); else if(TR==='hom'&&ranh()){ const o=document.querySelector('#trang .dauB'), n=buocDau(); if(!!o!==!!n) ve(); } };
window.riVe = async viec => { if(viec==='thu'){ bao('Đã bật đọc email ngân hàng'); ntDi(''); } else if(viec==='hop'||viec==='sepay'){ try{ if(viec==='sepay') await ri().taoSepay(); else NHAN={nhan:await ri().layNhan(),ri:true}; }catch(e){ bao(e.message); } if(NT.m) ntDi(NT.m,Math.max(1,NT.b)); else di('nt'); } else { bao('Đã nối với Google'); if(D&&TR!=='hom') ve(); } };
const lucMs = t => { const s=new Date(t+252e5).toISOString(); return s.slice(0,10)===bayGio().slice(0,10)?s.slice(11,16)+' hôm nay':lucGon(s.slice(0,16)); };
const dongBoTay = async() => { const r=ri(), t=r.tt; if(!t.the) return r.dangNhap(t.thu?r.Q_SO+' '+r.Q_THU:r.Q_SO,{im:true}); try{ await r.dongBo({nem:true}); bao('Đã đồng bộ'); }catch(e){ if(ri().tt.tt==='mk') hoiMk(); else bao(e.message); } };
const chuTT = t => !t.mail?'Sổ chỉ nằm trên máy này':t.tt==='dang'?'Đang đồng bộ…':t.tt==='mk'?'Bản sao lưu có mật khẩu':t.tt==='mat'?'Bản sao lưu đã bị xóa':t.tt==='mang'?'Đang không có mạng':t.tt==='loi'?'Chưa đồng bộ được':t.luc?'Đồng bộ '+lucMs(t.luc):'Chưa đồng bộ lần nào';

/* Việc cần nhắc ở trang Hôm nay, xếp theo mức cần. */
function viecRieng(){
  const t=ri().tt, n=D.giaoDich.length, tuan=t.luc&&Date.now()-t.luc>7*864e5;
  return [['mk',t.tt==='mk','Bản sao lưu có mật khẩu','Nhập một lần để đồng bộ tiếp.','Nhập',hoiMk,1],['mat',t.tt==='mat','Bản sao lưu đã bị xóa','Tạo lại từ sổ trên máy này?','Tạo lại',()=>lamGoogle(()=>ri().taoLai(),'Đã tạo lại bản sao lưu'),1],
    ['db',!!t.mail&&!t.the&&t.tt==='cho'&&(t.doi||t.hop||t.thu||t.sepay||tuan),t.hop||t.thu||t.sepay?'Lấy giao dịch mới':'Có thay đổi chưa sao lưu',t.luc?'Lần trước '+lucMs(t.luc)+'.':'','Đồng bộ',dongBoTay,1],
    ['nt',!D.baoCuoi&&!t.hop&&!t.thu&&!t.sepay,'Để app tự ghi chi tiêu','Nối ngân hàng một lần, sau đó không phải nhập gì.','Nối ngay',()=>di('nt')],
    ['gg',!t.mail&&n>=3,'Sao lưu sổ','Mất máy vẫn lấy lại được. Bản sao nằm trong Google của bạn.','Đăng nhập',()=>ri().dangNhap()]];
}
async function lamGoogle(f,tb){ try{ await f(); if(tb) bao(tb); }catch(e){ bao(e.message); } if(D) ve(); }
function hoiMk(){ bieu({cho:true,ten:'Mật khẩu bản sao lưu',mo:'Mật khẩu bạn đã đặt trên máy kia. Máy này nhớ sau khi nhập đúng.',v:{m:''},o:[{k:'m',nhan:'Mật khẩu',kieu:'mk'}],luu:async v=>{ if(!v.m) throw new Error('Hãy nhập mật khẩu.'); await ri().dongBo({mk:v.m,nem:true}); await tai(); bao('Đã mở và đồng bộ'); }}); }
function datMk(){ const co=ri().tt.mk; bieu({cho:true,ten:co?'Đổi mật khẩu bản sao lưu':'Đặt mật khẩu bản sao lưu',mo:'Ai vào được Google Drive của bạn cũng không mở được sổ nếu thiếu mật khẩu này. Quên mật khẩu thì không ai mở lại được bản sao lưu, chỉ còn sổ trên máy.',v:{a:'',b:''},o:[{k:'a',nhan:'Mật khẩu, ít nhất 8 ký tự',kieu:'mk'},{k:'b',nhan:'Nhập lại',kieu:'mk'}],
  luu:async v=>{ if(v.a.length<8) throw new Error('Mật khẩu cần ít nhất 8 ký tự.'); if(v.a!==v.b) throw new Error('Hai lần nhập chưa giống nhau.'); await ri().datMk(v.a); bao('Đã khóa bản sao lưu bằng mật khẩu'); ve(); },xoa:co?Object.assign(async()=>{ await ri().datMk(''); bao('Đã bỏ mật khẩu'); ve(); },{ten:'Bỏ mật khẩu'}):null}); }

const hangV = (i,ten,mo,f,dau) => el('button',{class:'h'+(dau?' dau1':''),onclick:f},el('span',{class:'o-ic',style:'--m:var(--nen2)'},ic(i)),el('span',{class:'t'},el('span',{class:'t1',style:'display:block',chu:ten}),phu(mo)),ic('toi'));
function tDl(){
  const r=ri(); if(!r) return tCai(); const t=r.tt, xau=['mk','mat','loi','mang'].includes(t.tt);
  return [el('div',{class:'hep',style:'display:grid;gap:34px;margin-top:12px'},
    t.mail?el('section',{style:'display:grid;gap:14px'},el('div',{class:'kqM'+(xau||t.doi?' thieu':'')},ic(xau?'bao':t.doi?'tai':'xong'),el('div',{},el('b',{chu:chuTT(t)}),phu(xau&&t.loi?t.loi:t.doi&&t.tt!=='dang'?'Còn thay đổi chưa đưa lên Google.':'Sao lưu trong Google Drive của '+t.mail+'.'))),
        el('div',{class:'hang'},t.tt==='mk'?el('button',{class:'nut sang',chu:'Nhập mật khẩu',onclick:hoiMk}):t.tt==='mat'?el('button',{class:'nut sang',chu:'Tạo lại bản sao lưu',onclick:()=>lamGoogle(()=>r.taoLai(),'Đã tạo lại bản sao lưu')}):el('button',{class:'nut sang',disabled:t.tt==='dang',chu:'Đồng bộ ngay',onclick:dongBoTay}),el('button',{class:'nut',chu:t.mk?'Đổi mật khẩu bản sao lưu':'Đặt mật khẩu bản sao lưu',onclick:datMk})))
      :el('section',{class:'viec doc',style:'margin:0'},el('div',{},el('b',{chu:'Sổ chỉ nằm trên máy này'}),phu('Mất máy hoặc xóa trình duyệt là mất sổ. Đăng nhập Google để tự sao lưu vào Drive của chính bạn và dùng được trên nhiều máy.')),el('button',{class:'nut sang',chu:'Đăng nhập Google',onclick:()=>r.dangNhap()})),
    el('section',{},dauM('Thêm giao dịch'),hangV('dong','Tự ghi từ ngân hàng',t.hop||t.thu||t.sepay||D.baoCuoi?'Đang bật'+(D.baoCuoi?', gần nhất '+lucGon(D.baoCuoi):''):'Email, SePay, thông báo, SMS: chọn cách hợp với bạn',()=>di('nt'),true),hangV('ds','Nhập sao kê','Tệp Excel, PDF hoặc CSV tải từ app ngân hàng',chonSaoKe),hangV('cong','Dán tin nhắn ngân hàng','Chép tin báo số dư rồi dán vào',moDan)),
    el('section',{},dauM('Mang đi'),hangV('du','Xuất ra Excel',D.giaoDich.length+' giao dịch',()=>luuTep(r.xuatExcel(D),'So chi tieu '+D.nay+'.xlsx'),true),hangV('nhin','Tải bản sao đầy đủ','Một tệp để cất riêng, mở lại được trên máy khác',async()=>{ try{ luuTep(await r.xuatSo(),'So chi tieu '+D.nay+'.sct'); }catch(e){ bao(e.message); } }),hangV('tai','Mở bản sao đã tải','Gộp vào sổ đang có, không ghi đè',()=>chonTep('.sct,application/octet-stream',nhapBan))),
    el('section',{},dauM('Quyền của bạn'),t.mail?hangV('nham','Ngắt kết nối Google','Thu lại quyền của app. Sổ trên máy và bản trên Drive vẫn còn',()=>hoiChac('Ngắt kết nối Google?','App ngừng sao lưu, ngừng đọc email và hộp nhận. Bản đã lưu trong Google Drive vẫn còn, bạn xóa trong Drive lúc nào cũng được.','Ngắt kết nối',async()=>{ await r.ngat(); bao('Đã ngắt kết nối'); ve(); }),true):'',hangV('bo','Xóa hết dữ liệu','Xóa sổ trên máy này'+(t.mail?', và cả bản trên Google nếu bạn muốn':''),xoaHetHoi,!t.mail)),
    el('p',{class:'phu'},'Người làm app không có máy chủ giữ dữ liệu của bạn. ',el('a',{class:'lk',href:'quyen-rieng-tu.html',target:'_blank',rel:'noopener',chu:'Quyền riêng tư'})))];
}
function hoiChac(ten,mo,nut,f){ const loi=el('div',{class:'loi',role:'alert',hidden:true}), b=el('button',{class:'nut sang',chu:nut,onclick:async()=>{ if(await lamHop(b,loi,f,'Đang làm…')) dongHop(); }}); hop(el('h2',{chu:ten}),phu(mo),loi,el('div',{class:'doi'},el('button',{class:'nut',chu:'Hủy',onclick:dongHop}),b)); }
function xoaHetHoi(){
  const t=ri().tt; let drive=false; const loi=el('div',{class:'loi',role:'alert',hidden:true}), o=el('input',{class:'nhapo',autocomplete:'off',autocapitalize:'characters','aria-label':'Gõ XOA để xác nhận',placeholder:'XOA'});
  const b=el('button',{class:'nut sang',chu:'Xóa hết',onclick:()=>lamHop(b,loi,async()=>{ if(kd(o.value.trim())!=='xoa') throw new Error('Hãy gõ XOA để xác nhận.'); await ri().xoaHet(drive); },'Đang xóa…')});
  hop(el('h2',{chu:'Xóa hết dữ liệu?'}),phu(`Xóa ${D.giaoDich.length} giao dịch, ngân sách và cài đặt trên máy này. Không khôi phục được.`),t.mail?congTac('Xóa luôn bản sao lưu và hộp nhận trong Google của tôi',false,v=>drive=v,'Máy khác đang dùng chung sổ vẫn giữ sổ của nó cho tới khi bạn xóa ở đó.'):'',el('label',{class:'ten'},'Gõ XOA để xác nhận',o),loi,el('div',{class:'doi'},el('button',{class:'nut',chu:'Hủy',onclick:dongHop}),b));
}
/* Điện thoại: mở bảng chia sẻ để chọn nơi cất. Máy tính: tải thẳng xuống. */
async function luuTep(blob,ten){
  const f=new File([blob],ten,{type:blob.type}); if(camUng.matches&&navigator.canShare&&navigator.canShare({files:[f]})){ try{ await navigator.share({files:[f]}); return; }catch(e){ if(e.name==='AbortError') return; } }
  const u=URL.createObjectURL(blob); el('a',{href:u,download:ten}).click(); setTimeout(()=>URL.revokeObjectURL(u),60000); bao('Đã tải '+ten);
}
function chonTep(accept,f){ const o=el('input',{type:'file',accept,hidden:true}); o.onchange=()=>{ const t=o.files[0]; o.remove(); if(t) f(t); }; document.body.append(o); o.click(); }
async function nhapBan(tep,mk){ try{ const co=await ri().nhapSo(tep,mk); await tai(); bao(co?'Đã gộp bản sao vào sổ':'Sổ đã có đủ mọi thứ trong bản sao này'); }catch(e){ if(e.ma!=='MK'&&e.ma!=='MK_SAI') return bao(e.message); hoiMkTep('Bản sao này có mật khẩu',e.ma==='MK_SAI'?e.message:'',m=>nhapBan(tep,m)); } }
function hoiMkTep(ten,loiCu,f){ bieu({cho:true,ten,mo:loiCu||'Nhập mật khẩu để mở. App không lưu mật khẩu này.',v:{m:''},o:[{k:'m',nhan:'Mật khẩu của tệp',kieu:'mk'}],luu:async v=>{ if(!v.m) throw new Error('Hãy nhập mật khẩu.'); setTimeout(()=>f(v.m),50); }}); }

/* ---------- Nhập sao kê ---------- */
const chonSaoKe = () => chonTep('.xlsx,.csv,.pdf,.txt,application/pdf,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',t=>docTep(t));
async function docTep(tep,mk){
  hop(el('h2',{chu:'Đang đọc sao kê'}),phu(tep.name),el('div',{class:'xuong'},el('i'),el('i')));
  let k; try{ k=await ri().docSaoKe(tep,mk); }catch(e){ dongHop(); if(e.ma==='MK_PDF') return hoiMkTep('Sao kê này có mật khẩu',mk?e.message:'Ngân hàng thường ghi cách đặt mật khẩu trong thư gửi kèm sao kê. App không lưu mật khẩu này.',m=>docTep(tep,m)); return hop(el('h2',{chu:'Chưa đọc được tệp này'}),phu(e.message),nutDong()); }
  const ds=k.ds, tong=l=>ds.reduce((s,x)=>s+(x.loai===l?x.tien:0),0), t=ds.map(x=>x.t).sort((a,b)=>a-b), ng=x=>ngayGon(new Date(x+252e5).toISOString()), vi=[...D.nguon.filter(n=>!/^q-|^tm$/.test(n.id)||n.loai==='chinh'),...(D.the?[{id:'the',ten:'Thẻ tín dụng',loai:'the'}]:[])];
  const cung=vi.find(n=>k.nh&&n.ten.includes(k.nh)); let nguon=(cung||vi.find(n=>n.loai==='chinh'&&(!k.nh||!vi.some(x=>x.loai==='nh'))))?.id||'moi', nh=k.nh||NH_RI.find(x=>NH.has(x[0]))?.[2]||'Vietcombank'; const loi=el('div',{class:'loi',role:'alert',hidden:true}), cho=el('div',{style:'display:grid;gap:14px'});
  const veC=()=>cho.replaceChildren(...(vi.length?[phu('Sao kê này của'),el('div',{class:'hang',role:'group','aria-label':'Tài khoản'},...vi.map(n=>el('button',{type:'button',class:'chip','aria-pressed':String(nguon===n.id),chu:n.ten,onclick:()=>{ nguon=n.id; veC(); }})),el('button',{type:'button',class:'chip','aria-pressed':String(nguon==='moi'),chu:'Tài khoản khác',onclick:()=>{ nguon='moi'; veC(); }}))]:[]),nguon==='moi'?el('label',{class:'ten'},'Ngân hàng nào?',el('select',{class:'nhapo',onchange:e=>nh=e.target.value},...[...new Set([...NH_AN.map(x=>x[2]),'Timo','Cake','Shinhan Bank','MSB','HDBank','OCB','Ngân hàng khác'])].map(x=>el('option',{value:x,chu:x,selected:x===nh})))):'');
  veC(); const luu=el('button',{class:'nut sang',chu:`Ghi ${ds.length} khoản`,onclick:async()=>{ let kq; if(await lamHop(luu,loi,async()=>{ kq=await ri().nhapSaoKe(ds,nguon==='moi'?'':nguon,nh,k.tk); await tai(); },'Đang ghi…')){ dongHop(); bao(`Đã ghi ${kq.ghi} khoản`+(kq.trung?`, bỏ ${kq.trung} khoản đã có`:''),'Xem',()=>di('gd')); } }});
  hop(el('h2',{chu:`Tìm thấy ${ds.length} giao dịch`}),phu(`Từ ${ng(t[0])} đến ${ng(t.at(-1))}. Tiền ra ${so(tong('chi'))}, tiền vào ${so(tong('thu'))}. Khoản nào sổ đã có thì tự bỏ qua.`),
    el('div',{},...ds.slice(-3).reverse().map((x,i)=>el('div',{class:'h'+(i?'':' dau1')},el('span',{class:'t'},el('span',{class:'t1 hai2',chu:x.nd||'(không có nội dung)'}),phu(ng(x.t))),el('span',{class:'s so',chu:(x.loai==='thu'?'+':'')+so(x.tien)})))),cho,loi,el('div',{class:'doi nutluu'},el('button',{class:'nut',chu:'Hủy',onclick:dongHop}),luu));
}

/* ---------- Mời người khác dùng app ---------- */
function moiDung(){
  const o=el('input',{class:'nhapo',readonly:true,'aria-label':'Link app'}); o.value=APP_URL; const gui=async()=>{ if(navigator.share&&camUng.matches){ try{ return await navigator.share({title:'Sổ chi tiêu',url:APP_URL}); }catch(e){ if(e.name==='AbortError') return; } } chepChu(o,APP_URL,'Đã chép link'); };
  hop(el('h2',{chu:'Mời người khác'}),phu('Quét mã hoặc gửi link này cho người nhà, bạn bè. Ai mở cũng có một sổ riêng nằm trên máy của họ. Bạn không xem được sổ của họ, họ cũng không xem được sổ của bạn.'),hinhQR(APP_URL),o,el('div',{class:'doi nutluu'},el('button',{class:'nut',chu:'Xong',onclick:dongHop}),el('button',{class:'nut sang',chu:camUng.matches?'Gửi link':'Chép link',onclick:gui})));
}

/* ---------- Tự ghi từ ngân hàng ----------
   Người dùng chọn ngân hàng, app xếp các cách nối theo mức dễ, mỗi cách có hướng dẫn từng bước (nội dung nằm trong app/huongdan.json). */
const NH_RI = [...NH_AN,['timo','Timo','Timo'],['cake','Cake','Cake']];
let NT={m:'',b:0}, ntBan=false, ntTb=null; try{ NT={...NT,...JSON.parse(localStorage.getItem('nt-b')||'{}')}; }catch(e){}
const ntDi = (m,b=0) => { NT={hop:['an','ios','sms'].includes(m)&&b>0?m:NT.hop,m,b}; ntTb=null; luuNho('nt-b',NT); if(TR==='nt'){ ve(); cuon(0); } else di('nt'); };
const CACH = () => ri().HD.cach, cachCo = id => id!=='ios'||!!TAT, nhChon = () => NH_RI.filter(x=>NH.has(x[0])).map(x=>x[2]);
const phuNh = (c,ten) => c.ngan[0]==='*'?ten:ten.filter(x=>c.ngan.includes(x));
/* Cách nào đang chạy trên sổ này. */
const dangNoi = (id,t) => id==='thu'?t.thu:id==='sepay'?!!(t.mail&&t.sepay&&t.sepay.cot):id==='an'||id==='ios'||id==='sms'?!!(t.mail&&t.hop&&NT.hop===id):false;
/* Chữ nằm trong [[ ]] là tên nút trên màn hình, vẽ thành hình nút cho dễ tìm. */
const chuNut = s => String(s).replace('{mail}',ri().tt.mail||'đúng tài khoản Google này').split(/(\[\[.+?\]\][.,:]?)/).filter(Boolean).map(x=>{ const m=x.match(/^\[\[(.+?)\]\](.?)$/); if(!m) return x; const b=el('b',{class:'nutG',chu:m[1]}); return m[2]?el('span',{style:'white-space:nowrap'},b,m[2]):b; });
const khungN = (...x) => [el('div',{class:'hep',style:'display:grid;gap:22px;margin-top:14px;max-width:560px'},...x)], chanN = (...x) => el('div',{class:'hang',style:'gap:4px 22px;margin-top:6px'},...x);
function tNtRieng(){
  const t=ri().tt, c=CACH().find(x=>x.id===NT.m&&cachCo(x.id)), co=t.thu||t.mail&&(t.hop||t.sepay);
  if(c) return NT.b<0?gioiThieuCach(c):buocCach(c);
  if(NT.m==='cach') return chonCach(); if(co&&NT.m!=='nh') return dangGhi(t); return chonNh();
}
function chonNh(){
  const ten=nhChon();
  return khungN(el('div',{},phu('Bước 1 trên 2'),el('h2',{style:'margin-top:2px',chu:'Bạn dùng ngân hàng nào?'})),phu('Chọn hết các nơi bạn hay dùng. App sẽ xếp cách nối dễ nhất lên đầu.'),
    el('div',{class:'hang',role:'group','aria-label':'Ngân hàng và ví'},...NH_RI.map(x=>el('button',{type:'button',class:'chip','aria-pressed':String(NH.has(x[0])),chu:x[2],onclick:()=>{ NH.has(x[0])?NH.delete(x[0]):NH.add(x[0]); luuNho('nh',[...NH]); ve(); }}))),
    el('div',{},el('button',{class:'nut sang',disabled:!ten.length,chu:'Tiếp tục',onclick:()=>ntDi('cach')})),chanN(lk('Ngân hàng của tôi không có ở đây',()=>ntDi('cach')),el('a',{class:'lk',href:'huong-dan.html',target:'_blank',rel:'noopener',chu:'Xem hết các cách'})));
}
/* Xếp các cách theo số ngân hàng phủ được, rồi theo mức dễ trên máy này. */
function xepCach(ten){
  const de={an:['an','thu','sepay'],moi:['ios','thu','sepay','sms'],cu:['thu','sepay','sms']}[KM]||[];
  return CACH().filter(c=>cachCo(c.id)&&(c.tay||de.includes(c.id))).map(c=>({c,phu:phuNh(c,ten),de:c.tay?90:de.indexOf(c.id)})).filter(x=>x.phu.length||x.c.ngan[0]==='*'||!ten.length).sort((a,b)=>(!!a.c.tay-!!b.c.tay)||(a.c.id==='sms')-(b.c.id==='sms')||b.phu.length-a.phu.length||a.de-b.de);
}
function chonCach(){
  const ten=nhChon(), t=ri().tt, ds=xepCach(ten), tuDong=ds.filter(x=>!x.c.tay), nhat=tuDong.find(x=>!dangNoi(x.c.id,t)), dung=x=>x.phu.length&&x.phu.length<ten.length?'Dùng cho '+x.phu.join(', '):x.c.ngan[0]==='*'||!ten.length?x.c.may:'Dùng cho '+x.phu.join(', ');
  const daPhu=new Set(tuDong.filter(x=>x.c.id!=='sms').flatMap(x=>x.phu)), chua=ten.filter(x=>!daPhu.has(x)), dong=(x,i)=>{ const h=hangV(x.c.ic,x.c.ten,dung(x)+(x.c.tay?'':', '+x.c.buoc.filter(b=>!b.chi||ten.includes(b.chi)).length+' bước'),()=>ntDi(x.c.id,-1),!i); if(dangNoi(x.c.id,t)) h.insertBefore(el('span',{class:'phu',style:'flex:none',chu:'Đang dùng'}),h.lastChild); return h; };
  return khungN(el('div',{},phu('Bước 2 trên 2'),el('h2',{style:'margin-top:2px',chu:'Chọn cách nối'})),
    nhat?el('div',{class:'viec doc',style:'margin:0'},el('div',{},el('span',{class:'phu',style:'color:var(--xanh)',chu:'Nên dùng'}),el('b',{chu:nhat.c.ten}),phu(nhat.c.gon),phu(dung(nhat)+'.',{style:'margin-top:8px'})),el('button',{class:'nut sang',chu:'Làm theo hướng dẫn',onclick:()=>ntDi(nhat.c.id,-1)})):'',
    chua.length?phu(`${chua.join(', ')} chưa có cách tự động dễ dàng trên máy này${KM==='an'||!TAT?'':'. iPhone 11 trở lên thì cập nhật iOS 27 là đọc được thông báo'}. Bạn nhập sao kê mỗi tuần hoặc mỗi tháng, app tự bỏ khoản trùng.`):'',
    tuDong.filter(x=>x!==nhat).length?el('section',{},dauM('Cách tự động khác'),...tuDong.filter(x=>x!==nhat).map(dong)):'',el('section',{},dauM('Làm bằng tay'),...ds.filter(x=>x.c.tay).map(dong)),
    phu('Dùng nhiều cách cùng lúc cũng được. Khoản nào trùng, app chỉ ghi một lần.'),
    chanN(lk('Chọn lại ngân hàng',()=>ntDi('nh')),laAndroid?'':lk('Máy tôi là loại khác',()=>chonMay(()=>ntDi('cach')))));
}
const chonMay = f => hop(el('h2',{chu:'Bạn dùng máy nào?'}),...[['an','Android','Samsung, Xiaomi, Oppo, Vivo…'],['moi','iPhone 11 trở lên','Kể cả iPhone SE 2020'],['cu','iPhone đời cũ hơn','iPhone XS, XR, X, 8…']].map(([k,t,p])=>el('button',{class:'h',onclick:()=>{ KM=k; dongHop(); f(); }},el('span',{class:'t'},el('span',{class:'t1',style:'display:block',chu:t}),phu(p)),ic('toi'))));
const dsCham = xs => el('ul',{class:'buoc'},...xs.map(x=>el('li',{chu:x})));
function gioiThieuCach(c){
  return khungN(el('h2',{chu:c.ten}),el('p',{chu:c.gon}),el('section',{},el('h3',{style:'margin-bottom:8px',chu:'Cần có sẵn'}),dsCham(c.can)),el('section',{},el('h3',{style:'margin-bottom:8px',chu:'Nên biết trước'}),dsCham(c.biet)),
    el('div',{},el('button',{class:'nut sang',chu:'Bắt đầu',onclick:()=>ntDi(c.id,0)})),chanN(lk('Chọn cách khác',()=>ntDi('cach'))));
}
/* Hình phác màn hình người dùng sẽ gặp, nút cần bấm được khoanh. */
const hinhNut = h => el('div',{class:'hinhN',role:'img','aria-label':`Màn hình ${h.dau}, bấm nút ${h.nut.find(x=>x[0]==='*').slice(1)}`},el('span',{chu:h.dau}),el('i'),el('i'),el('div',{},...h.nut.map(x=>el('b',{class:x[0]==='*'?'dung':null,chu:x.replace('*','')}))));
const xongN = (chu,mo) => el('div',{class:'kqM',role:'status'},ic('xong'),el('div',{},el('b',{chu}),mo?phu(mo):''));
const thieuN = (chu,mo) => el('div',{class:'kqM thieu',role:'status'},ic('bao'),el('div',{},el('b',{chu}),mo?phu(mo):''));
function buocCach(c){
  const ten=nhChon(), bs=c.buoc.filter(b=>!b.chi||ten.includes(b.chi)), k=Math.min(NT.b,bs.length-1), b=bs[k], cuoi=k===bs.length-1, qua=()=>cuoi?ntDi(''):ntDi(c.id,k+1), v=b.nut&&b.nut.viec?viecN(b.nut.viec,b.nut.chu,qua):null, xong=v&&v.xong;
  const nut=v?(v.xong||el('button',{class:'nut sang',disabled:ntBan,chu:ntBan?'Đang làm…':v.chu,onclick:async()=>{ if(ntBan) return; ntBan=true; ve(); try{ await v.lam(); }catch(e){ if(e.ma!=='GG') bao(e.message); } ntBan=false; if(TR==='nt') ve(); }})):b.nut?el('a',{class:'nut sang',href:b.nut.di,target:/^https/.test(b.nut.di)?'_blank':null,rel:'noopener noreferrer',chu:b.nut.chu}):'';
  const chiMot=v&&!xong&&['sepay_tao','hop','thu'].includes(b.nut.viec), tay=v&&['saoke','dan'].includes(b.nut.viec);
  return khungN(el('div',{},phu(bs.length>1?`${c.ten}, bước ${k+1} trên ${bs.length}`:c.ten),bs.length>1?el('div',{class:'tienB','aria-hidden':'true'},...bs.map((_,i)=>el('i',{class:i<=k?'co':null}))):'',el('h2',{style:'margin-top:14px',chu:b.ten})),
    b.mo?el('p',{chu:b.mo}):'',b.lam.length?el('ol',{class:'lamN'},...b.lam.map(x=>el('li',{},el('span',{},...chuNut(x))))):'',b.hinh?hinhNut(b.hinh):'',b.chuY?el('div',{class:'chuYN'},ic('bao'),el('span',{chu:b.chuY})):'',
    nut?el('div',{},nut):'',ntTb&&b.nut&&ntTb.viec===b.nut.viec?ntTb.o:'',
    tay?'':el('div',{class:'hang'},k?el('button',{class:'nut',chu:'Bước trước',onclick:()=>ntDi(c.id,k-1)}):'',chiMot?'':el('button',{class:'nut'+(xong||!nut?' sang':''),chu:cuoi?'Xong':xong||!nut?'Bước tiếp':'Làm xong rồi, bước tiếp',onclick:qua})),
    b.loi?el('section',{class:'loiN'},el('h3',{chu:'Gặp trục trặc?'}),...b.loi.map(([h,d])=>el('details',{},el('summary',{chu:h}),el('p',{class:'phu'},...chuNut(d))))):'',
    chanN(lk('Chọn cách khác',()=>ntDi('cach')),tay&&k?lk('Bước trước',()=>ntDi(c.id,k-1)):''));
}
/* Việc app tự làm trong từng bước. xong: đã làm rồi thì hiện kết quả thay cho nút. */
function viecN(viec,chu,qua){
  const r=ri(), t=r.tt, tb=o=>{ ntTb={viec,o}; }, lay=async()=>{ await r.dongBo({nem:true}); await tai(true); };
  if(viec==='sepay_tao') return {chu:t.mail?chu:'Đăng nhập Google và tạo bảng',xong:t.mail&&t.sepay?xongN('Đã tạo bảng “'+r.TEN_SP+'”','Nằm trong Google Drive của '+t.mail+'.'):null,lam:async()=>{ await r.taoSepay(); qua(); }};
  if(viec==='sepay_kiem') return {chu,lam:async()=>{ await lay(); const s=r.tt.sepay; if(!s) return tb(thieuN('Chưa có bảng nhận','Bảng đã bị xóa. Quay lại bước 1 để tạo lại.')); tb(!s.cot?thieuN('Chưa thấy SePay trong bảng','Xem lại bước trước: chọn đúng bảng “'+r.TEN_SP+'”, rồi bấm tới Hoàn tất.'):!s.n?xongN('SePay đã nối đúng bảng','Khi có khoản đầu tiên, nó tự vào sổ. Bạn cứ dùng bình thường.'):xongN(`Chạy tốt, đã nhận ${s.n} khoản`,'Các khoản này đã có trong sổ.')); }};
  if(viec==='hop') return {chu:t.mail?chu:'Đăng nhập Google và tạo hộp nhận',xong:t.mail&&t.hop?xongN('Đã có hộp nhận','Nằm trong Google của '+t.mail+'.'):null,lam:async()=>{ if(!t.mail) return r.dangNhap(undefined,{viec:'hop'}); NHAN={nhan:await r.layNhan(),ri:true}; qua(); }};
  if(viec==='hop_kiem') return {chu,lam:async()=>{ const cu=D.baoCuoi, n=D.giaoDich.length; await lay(); tb(D.baoCuoi&&D.baoCuoi!==cu?xongN('Chạy tốt',`Vừa nhận ${Math.max(1,D.giaoDich.length-n)} khoản mới.`):D.baoCuoi?xongN('Đang nhận bình thường','Khoản gần nhất '+lucGon(D.baoCuoi)+'.'):thieuN('Chưa nhận được khoản nào','Có thể ngân hàng chưa báo khoản nào từ lúc nối. Đã có giao dịch mà vẫn vậy thì xem lại các bước trước.')); }};
  if(viec==='thu') return {chu,xong:t.thu?xongN('Đã bật đọc email','Đọc hộp thư '+t.mail+'.'):null,lam:()=>r.batThu(true)};
  if(viec==='macro') return {chu,lam:async()=>{ const x=NH_AN.filter(x=>NH.has(x[0])); if(!x.length){ bao('Hãy chọn ngân hàng bạn dùng'); return ntDi('nh'); } if(!NHAN||!NHAN.ri) NHAN={nhan:await r.layNhan(),ri:true}; const u=URL.createObjectURL(new Blob([tepMacro(NHAN.nhan,x)],{type:'application/octet-stream'})); el('a',{href:u,download:'So_chi_tieu.macro'}).click(); setTimeout(()=>URL.revokeObjectURL(u),60000); tb(xongN('Đã tải tệp','Chỉ thông báo của '+x.map(y=>y[2]).join(', ')+' được đọc.')); }};
  if(viec==='tat') return {chu,lam:async()=>{ if(!NHAN||!NHAN.ri) NHAN={nhan:await r.layNhan(),ri:true}; await chepNhan('Đã chép mã, chỉ cần dán'); window.open(TAT,'_blank','noopener'); }};
  if(viec==='sms_chep') return {chu,lam:async()=>{ const u=await r.layNhan(); NHAN={nhan:u,ri:true}; const cu=NHAN.nhan; NHAN.nhan=u+'SCT%0ASMS%0A%0A'; await chepNhan('Đã chép mã nhận'); NHAN.nhan=cu; tb(xongN('Đã chép mã nhận','Quay lại app Phím tắt và dán vào ô URL.')); }};
  if(viec==='saoke') return {chu,lam:async()=>chonSaoKe()}; if(viec==='dan') return {chu,lam:async()=>moDan()};
  return {chu,lam:async()=>{}};
}
/* Đã có ít nhất một cách đang chạy. */
function dangGhi(t){
  const r=ri(), s=t.sepay, dong=[], hopTen={an:'Thông báo trên Android',ios:'Thông báo trên iPhone',sms:'Tin nhắn SMS'}[NT.hop]||'Hộp nhận thông báo', hopM=NT.hop||(KM==='an'?'an':TAT?'ios':'sms');
  if(t.thu) dong.push(['thu','Email ngân hàng',t.mail,()=>qlNoi('Email ngân hàng','App tìm thư của ngân hàng trong '+t.mail+'.','Ngừng đọc email',()=>r.batThu(false),'thu')]);
  if(t.mail&&s) dong.push(['dong','SePay',!s.cot?'Chưa nối xong, bấm để làm tiếp':s.n?`Đã nhận ${s.n} khoản`+(s.t?', gần nhất '+lucMs(s.t):''):'Đã nối, đang chờ khoản đầu tiên',()=>s.cot?qlNoi('SePay','SePay ghi vào bảng “'+r.TEN_SP+'” trong Google Drive của bạn. Muốn SePay thôi nhận giao dịch thì gỡ ngân hàng trong my.sepay.vn, riêng TPBank phải gọi tổng đài ngân hàng.','Ngừng đọc bảng này',()=>r.boSepay(),'sepay',el('a',{class:'nut',href:'https://docs.google.com/spreadsheets/d/'+encodeURIComponent(s.id)+'/edit',target:'_blank',rel:'noopener noreferrer',chu:'Mở bảng'})):ntDi('sepay',1)]);
  if(t.mail&&t.hop) dong.push(['chuong',hopTen,D.baoCuoi?'Khoản gần nhất '+lucGon(D.baoCuoi):'Chưa nhận khoản nào',()=>qlNoi(hopTen,'Thông báo đi vào hộp nhận trong Google của bạn rồi app đọc ra.','Ngừng nhận',()=>r.boHop(),hopM)]);
  const chay=t.thu||s&&s.cot||t.hop&&D.baoCuoi;
  return khungN(chay?xongN('App đang tự ghi',(D.baoCuoi?'Khoản gần nhất '+lucGon(D.baoCuoi)+'. ':'Chưa có khoản nào mới. ')+chuTT(t)+'.'):thieuN('Chưa nối xong','Bấm vào dòng dưới để làm tiếp.'),
    el('section',{},...dong.map((x,i)=>hangV(x[0],x[1],x[2],x[3],!i))),
    el('div',{class:'hang'},el('button',{class:'nut sang',disabled:t.tt==='dang',chu:'Lấy giao dịch mới',onclick:dongBoTay}),el('button',{class:'nut',chu:'Thêm cách nối khác',onclick:()=>ntDi(nhChon().length?'cach':'nh')})),
    phu(t.the||t.tt==='dang'?'App tự lấy khoản mới mỗi lần bạn mở.':'Mỗi lần mở app, bấm Lấy giao dịch mới một cái là xong.'),chanN(lk('Thông báo chưa đọc được',moLa)));
}
function qlNoi(ten,mo,nut,f,id,them){ const loi=el('div',{class:'loi',role:'alert',hidden:true}), b=el('button',{class:'nut',chu:nut,onclick:async()=>{ if(await lamHop(b,loi,f,'Đang làm…')){ dongHop(); if(TR==='nt') ve(); bao('Đã ngừng'); } }});
  hop(el('h2',{chu:ten}),phu(mo),loi,el('div',{class:'hang'},b,them||''),el('div',{class:'doi'},el('button',{class:'nut',chu:'Xem lại hướng dẫn',onclick:()=>{ dongHop(); ntDi(id,0); }}),el('button',{class:'nut sang',chu:'Đóng',onclick:dongHop}))); }
/* ---------- Biểu đồ cột ---------- */
function cot(xs,loai,W){
  const H=230,T=16,B=30,L=58,max=Math.max(1,...xs.flatMap(x=>loai.map(l=>x[l[0]]))), mu=10**Math.floor(Math.log10(max)), dinh=[1,1.5,2,3,4,5,8,10].map(k=>k*mu).find(v=>v>=max), y=v=>T+(H-T-B)*(1-v/dinh), rg=(W-L)/xs.length, day=Math.min(24,rg*.3), s=sv('svg',{class:'bd',viewBox:`0 0 ${W} ${H}`,role:'group','aria-label':loai.map(l=>l[1]).join(' và ')+' theo thời gian'});
  [0,.5,1].forEach(p=>s.append(sv('line',{x1:L,x2:W,y1:y(dinh*p),y2:y(dinh*p),stroke:'var(--ke)'}),sv('text',{x:L-10,y:y(dinh*p)+4,'text-anchor':'end'},p?gon(dinh*p):'0')));
  xs.forEach((x,i)=>{ const a=L+rg*i, c=a+rg/2, n=loai.length, g=sv('g',{tabindex:0,role:'img','aria-label':x.ten+': '+loai.map(l=>l[1]+' '+so(x[l[0]])).join(', ')});
    g.append(sv('rect',{class:'o',x:a+2,y:4,width:rg-4,height:H-B-4,rx:8}));
    loai.forEach((l,j)=>{ const v=x[l[0]]; if(!v) return; const h=Math.max(2,y(0)-y(v)), r=Math.min(4,h), x0=c-(n*day+(n-1)*2)/2+j*(day+2); g.append(sv('path',{style:'fill:'+(l[0]==='thu'?'var(--thu)':'var(--chi)'),d:`M${x0} ${y(0)}v${-(h-r)}q0 ${-r} ${r} ${-r}h${day-2*r}q${r} 0 ${r} ${r}v${h-r}z`})); });
    g.append(sv('text',{x:c,y:H-8,'text-anchor':'middle',style:x.nay?'fill:var(--chu);font-weight:700':null},x.nhan)); mach(g,()=>[x.ten,...loai.map(l=>l[1]+' '+so(x[l[0]]))]); s.append(g); });
  return s;
}
const chuGiai = () => el('div',{class:'cg phu'},...[['thu','Nhận'],['chi','Tiêu']].map(([m,t])=>el('span',{},el('i',{style:`background:var(--${m})`}),t)));

/* ---------- Dòng tiền ---------- */
function tDt(){
  const k=kySo(), ds=trong(k.tu,k.den), thu=tongCua(ds,'thu'), chi=tongCua(ds,'chi'), l=thu-chi, t=kyTruoc();
  const K=theoThang(k)?'tháng':'kỳ', doiKieu=g=>{ const ks0=kySo(), giua=ks0.den>D.nay?D.nay:cong(ks0.tu,14); S.kieu=g==='luong'?g:null; S.thang=null; const ks=cacKy(), j=ks.findIndex(x=>x.tu<=giua&&x.den>=giua); S.k=j<0?0:ks.length-1-j; ve(); };
  const ra=[el('div',{class:'dauT'},tabC(),chonKy()),D.cai.ky==='thang'?'':el('div',{style:'margin-top:16px'},doan([['thang','Theo tháng'],['luong',D.cai.ky==='luong'?'Theo kỳ lương':'Theo kỳ']],S.kieu==='luong'?'luong':'thang',doiKieu,'Cách chia thời gian')),el('div',{style:'margin-top:22px'},el('div',{class:'dan',chu:l>=0?'Nhận nhiều hơn tiêu':'Tiêu nhiều hơn nhận'}),soTo(Math.abs(l),'vua'),el('div',{class:'dan'},'Nhận ',el('span',{class:'so',chu:so(thu)}),', tiêu ',el('span',{class:'so',chu:so(chi)}),'.')),thu||chi?dongTien(ds,thu,chi):el('div',{class:'trong',chu:(K==='tháng'?'Tháng này':'Kỳ này')+' chưa có giao dịch.'})];
  const a=Object.fromEntries(theoNhom(ds,'chi').map(x=>[x.ten,x.t])), b=t?Object.fromEntries(theoNhom(t.ds,'chi').map(x=>[x.ten,x.t])):{}, doi=t?[...new Set([...Object.keys(a),...Object.keys(b)])].map(n=>({n,a:a[n]||0,b:b[n]||0})).filter(x=>x.a!==x.b).sort((x,y)=>Math.abs(y.a-y.b)-Math.abs(x.a-x.b)):[], max=Math.max(1,...doi.flatMap(x=>[x.a,x.b]));
  const kys=cacKy().slice(-6).map(x=>{ const d=trong(x.tu,x.den); return {ten:tenKy(x),nhan:theoThang(x)?'T'+(+x.tu.slice(5,7)):ngayGon(x.tu),thu:tongCua(d,'thu'),chi:tongCua(d,'chi'),nay:x.tu===k.tu}; });
  ra.push(el('div',{class:'hai'},khoi(dauM(`Thay đổi so với ${K} trước`),t?phu(t.nay?`Mỗi bên tính ${cach(k.tu,D.nay)+1} ngày đầu ${K}. Vạch đứng là ${K} trước.`:`Vạch đứng là ${K} trước.`):phu(`Cần đủ một ${K} trước đó để so sánh.`),...doi.slice(0,5).map(x=>el('button',{class:'muc',onclick:()=>xemNhom(x.n)},dongM(x.n,so(x.a)),thanh(x.a/max,mauN(x.n),x.b/max),el('span',{class:'phu so',chu:(x.a>x.b?'nhiều hơn ':'ít hơn ')+so(Math.abs(x.a-x.b))})))),
    khoi(el('div',{class:'dauM'},el('h2',{chu:theoThang(k)?'Các tháng gần đây':'Các kỳ gần đây'}),chuGiai()),cot(kys,[['thu','Nhận'],['chi','Tiêu']],Math.min(540,rong())),phu(kys.length>1&&!theoThang(k)?'Nhãn dưới cột là ngày bắt đầu kỳ.':''))));
  return ra;
}
function dongTien(ds,thu,chi){
  const dt=innerWidth<=820, W=Math.min(1108,rong()), X0=dt?0:210, X1=dt?Math.round(W*.46):Math.round(Math.min(W*.72,W-318)), bw=dt?9:12, cao=dt?260:340;
  let vao=theoNhom(ds,'thu').map(x=>({n:x.ten==='Lương'&&false?'':x.ten,t:x.t,m:'var(--thu)',f:()=>xemNhom(x.ten)}));
  if(vao.length>3) vao=[...vao.slice(0,2),{n:`${vao.length-2} nguồn khác`,t:vao.slice(2).reduce((s,x)=>s+x.t,0),m:'var(--thu)'}];
  if(chi>thu) vao.push({n:'Từ số dư có sẵn',t:chi-thu,m:'var(--c9)'});
  let xs=theoNhom(ds,'chi').map(x=>({n:x.ten,t:x.t,m:mauN(x.ten),f:()=>xemNhom(x.ten)})); const nh=dt?7:9;
  if(xs.length>nh) xs=[...xs.slice(0,nh-1),{n:`${xs.length-nh+1} nhóm khác`,t:xs.slice(nh-1).reduce((s,x)=>s+x.t,0),m:'var(--c9)'}];
  if(thu>chi) xs.push({n:'Còn lại',t:thu-chi,m:'var(--vang)'});
  const tong=Math.max(thu,chi), k=cao/tong, hs=xs.map(x=>Math.max(dt?32:36,x.t*k+8)), dau=hs.map((_,i)=>hs.slice(0,i).reduce((a,b)=>a+b,0)), hv=vao.map(x=>Math.max(dt?6:46,x.t*k)), cv=hv.reduce((a,b)=>a+b,0)+14*(vao.length-1), H=Math.max(hs.reduce((a,b)=>a+b,0),cv)+4;
  const s=sv('svg',{class:'bd dong',viewBox:`0 0 ${W} ${H}`,role:'group','aria-label':'Tiền đi từ đâu tới đâu','style':'margin-top:26px'}); let y=(H-cv)/2; const q=vao.map((v,i)=>{ const t=v.t*k, o={y:y+(hv[i]-t)/2,c:t,v,t}; o.y0=o.y; y+=hv[i]+14; return o; }); let qi=0;
  const f=dt?13:16, nut=(o,ten)=>{ const g=sv('g',{tabindex:0,role:'button','aria-label':`${ten}: ${so(o.t)}`}); if(o.f){ g.addEventListener('click',o.f); g.addEventListener('keydown',e=>{ if(e.key==='Enter') o.f(); }); } mach(g,()=>[ten,so(o.t),Math.round(o.t/tong*100)+'%']); return g; };
  xs.forEach((x,i)=>{ const g=nut(x,x.n), h=x.t*k, y1=dau[i]+hs[i]/2-h/2, cy=dau[i]+hs[i]/2+f*.35; let yy=y1, can=h;
    while(can>.01&&qi<q.length){ const a=q[qi], t=Math.min(can,a.c), mx=(X0+bw+X1)/2; g.append(sv('path',{style:'fill:'+x.m,d:`M${X0+bw} ${a.y}C${mx} ${a.y} ${mx} ${yy} ${X1} ${yy}V${yy+t}C${mx} ${yy+t} ${mx} ${a.y+t} ${X0+bw} ${a.y+t}Z`})); a.y+=t; a.c-=t; yy+=t; can-=t; if(a.c<.01) qi++; }
    g.append(sv('rect',{x:X1,y:y1,width:bw,height:Math.max(3,h),rx:3,style:'fill:'+x.m}),sv('rect',{class:'o',x:X1,y:dau[i],width:W-X1,height:hs[i],rx:8,style:'fill-opacity:.5'}));
    const ten=dt&&x.n.length>17?x.n.slice(0,16)+'…':x.n; g.append(sv('text',{x:X1+bw+(dt?8:14),y:cy,style:`font-size:${f}px`},ten),sv('text',{x:W-(dt?0:10),y:cy,'text-anchor':'end',style:`font-size:${f}px`},dt?gon(x.t):so(x.t))); s.append(g); });
  q.forEach(o=>{ const g=nut(o.v,o.v.n); g.append(sv('rect',{x:X0,y:o.y0,width:bw,height:Math.max(3,o.t),rx:4,style:'fill:'+o.v.m})); if(!dt) g.append(sv('text',{x:X0-16,y:o.y0+o.t/2-4,'text-anchor':'end',style:'font-size:16px'},o.v.n),sv('text',{x:X0-16,y:o.y0+o.t/2+18,'text-anchor':'end',style:'font-size:16px'},so(o.v.t))); s.append(g); });
  return [dt?phu('Từ trái: '+vao.map(v=>v.n+' '+gon(v.t)).join(', ')+'.',{style:'margin-top:18px'}):'',s].filter(Boolean);
}

const THU=[['1','Thứ Hai'],['2','Thứ Ba'],['3','Thứ Tư'],['4','Thứ Năm'],['5','Thứ Sáu'],['6','Thứ Bảy'],['7','Chủ nhật']];
const KY={ky:'Mỗi kỳ lương',tuan:'Mỗi tuần',thang:'Mỗi tháng',nam:'Mỗi năm',khoang:'Khoảng ngày riêng'};
/* ---------- Gói và thẻ ---------- */
const CK={tuan:'tuần',thang:'tháng',nam:'năm'};
function tGt(){
  const den=cong(D.nay,30), xs=sapToi(den), tong=xs.reduce((s,x)=>s+x.tien,0);
  return [tabT(),el('div',{class:'dan',style:'margin-top:18px',chu:'Sẽ trả trong 30 ngày tới'}),soTo(tong,'vua'),xs.length?lichTra(xs):'',
    el('div',{class:'hai'},khoi(...mThe()),khoi(...mGoi()))];
}
/* Lịch năm tuần: ngày nào có khoản hẹn trả thì tô màu. Chạm vào để xem riêng ngày đó. */
function lichTra(xs){
  const dau=cong(D.nay,-thu7(D.nay)), theo={}; xs.forEach(x=>{ const n=x.ngay<D.nay?D.nay:x.ngay; (theo[n]??=[]).push(x); });
  const o=el('div',{class:'lich tra'},...['T2','T3','T4','T5','T6','T7','CN'].map(t=>el('span',{chu:t}))); if(S.ngayT&&!theo[S.ngayT]) S.ngayT=null;
  for(let i=0;i<35;i++){ const n=cong(dau,i), x=theo[n], qua=n<D.nay, so1=el('span',{class:'n',chu:i===0||n.slice(8)==='01'?ngayGon(n):+n.slice(8)});
    o.append(x?el('button',{class:'o2 m3'+(n===D.nay?' nay':''),'aria-pressed':String(S.ngayT===n),'aria-label':`${ngayDai(n)}: ${x.map(y=>y.ten+' '+so(y.tien)).join(', ')}`,onclick:()=>{ S.ngayT=S.ngayT===n?null:n; ve(); }},so1,el('b',{class:'so',chu:gonL(x.reduce((s,y)=>s+y.tien,0))})):el('div',{class:'o2 khong'+(n===D.nay?' nay':'')+(qua?' qua':'')},so1)); }
  const ds=S.ngayT?theo[S.ngayT]:xs; return el('div',{class:'lich2',style:'margin-top:24px'},o,el('div',{},dauM(S.ngayT?ngayDai(S.ngayT):'Theo thứ tự ngày',S.ngayT?lk('Xem tất cả',()=>{ S.ngayT=null; ve(); }):''),...ds.slice(0,S.ngayT?99:6).map(hangToi),!S.ngayT&&xs.length>6?phu(`và ${xs.length-6} khoản sau đó`):''));
}
function mThe(){
  const t=D.the, ra=[dauM('Thẻ tín dụng',lk(t?'Thẻ …'+t.duoi:'Thiết lập',suaThe))];
  if(!t) return [...ra,phu('Theo dõi số đã quẹt trong kỳ, hạn trả và phần còn nợ. Khoản trả thẻ không bị tính là tiêu lần nữa.')];
  ra.push(el('button',{class:'muc dau1',onclick:()=>xemNguon('the')},dongM('Kỳ này đã quẹt',so(t.chi)),el('span',{class:'phu',chu:`${ngayGon(t.tu)} đến ${ngayGon(t.den)}`+(t.nhom.length?', nhiều nhất là '+t.nhom.slice(0,2).map(n=>n[0]+' '+gon(n[1])).join(' và '):'')+(t.conLai?', hạn mức còn '+gon(t.conLai):'')})));
  if(t.thieu) ra.push(el('div',{class:'cb'},el('span',{chu:`Sao kê chốt ${ngayGon(t.thieu)} chưa nhập. Nhập để web nhắc hạn trả.`}),el('span',{},lk('Nhập sao kê',()=>suaSaoKe(t.thieu)))));
  t.saoKe.slice(0,3).forEach(x=>{ const tt=!x.con?'đã trả đủ':x.ngay<0?`quá hạn ${ngayGon(x.han)}, còn ${so(x.con)}`:`còn ${so(x.con)}, hạn ${ngayGon(x.han)} (${x.ngay?x.ngay+' ngày':'hôm nay'})`+(x.daTra<x.toiThieu?`, tối thiểu ${so(x.toiThieu-x.daTra)}`:'');
    ra.push(el('button',{class:'muc',onclick:()=>suaSaoKe(x.chot,x)},dongM('Sao kê '+ngayGon(x.chot),so(x.tong)),thanh(x.tong?x.daTra/x.tong:1),el('span',{class:'phu'+(x.con&&x.ngay<=7?' vg':''),chu:tt}))); });
  ra.push(el('div',{class:'dauM',style:'margin-top:34px'},el('h2',{chu:'Trả góp'}),lk('Thêm',()=>suaGop())));
  if(!t.traGop.length) ra.push(phu('Chưa có khoản trả góp nào.'));
  t.traGop.forEach(x=>ra.push(el('button',{class:'muc',onclick:()=>suaGop(x)},dongM(x.ten,x.con?'còn '+so(x.conTien):'đã xong'),thanh(x.da/x.ky),el('span',{class:'phu',chu:x.con?`Kỳ ${x.da} trên ${x.ky}, mỗi kỳ ${so(x.moi)}, xong ${ngayGon(x.xong)}/${x.xong.slice(0,4)}`:`Đủ ${x.ky} kỳ`}))));
  return ra;
}
function mGoi(){
  const xs=[...D.goi].sort((a,b)=>b.chay-a.chay||(a.ngayToi<b.ngayToi?-1:1)), ra=[dauM('Gói tự gia hạn',lk('Thêm gói',()=>suaGoi()))], nam=xs.filter(g=>g.chay).reduce((s,g)=>s+g.tien*(D.tyGia[g.te]||1)*{tuan:52,thang:12,nam:1}[g.chuKy],0);
  if(nam) ra.push(phu(`Trung bình ${tron(nam/12)} mỗi tháng, ${tron(nam)} mỗi năm`+(xs.some(g=>g.chay&&g.te!=='VND')?', gói ngoại tệ tính theo tỷ giá ước chừng.':'.')));
  else if(!xs.length) ra.push(phu('Chưa có gói nào. '+(D.coThu===false?'Bấm Thêm gói để ghi gói đầu tiên.':'Thêm tay, hoặc bật tìm trong Gmail bên dưới.')));
  xs.forEach((g,i)=>ra.push(el('button',{class:'muc'+(g.chay?'':' tat')+(i?'':' dau1'),onclick:()=>suaGoi(g)},dongM(g.ten,giaGoi(g.tien,g.te)+' / '+CK[g.chuKy]),el('span',{class:'phu'},g.chay?`Trừ ngày ${ngayGon(g.ngayToi)}${g.chuKy==='nam'?'/'+g.ngayToi.slice(0,4):''}, ${g.con?'còn '+g.con+' ngày':'hôm nay'}`:`Đã hủy, dùng đến ${ngayGon(g.ngayToi)}`,g.chay&&g.giaCu?el('span',{class:'vg',chu:`, tăng từ ${giaGoi(g.giaCu,g.te)}`}):''))));
  D.goiY.forEach(g=>ra.push(el('div',{class:'cb'},el('span',{chu:`${g.ten} ${so(g.tien)} lặp lại mỗi tháng. Đây có phải gói tự gia hạn?`}),el('span',{},lk('Theo dõi',()=>suaGoi({ten:g.ten,tien:g.tien,ngayToi:g.ngayToi,goiY:g.khoa})),lk('Không phải',()=>lamNhanh('boGoiY','Đã bỏ qua',g.khoa))))));
  const c=el('input',{type:'checkbox'}); c.checked=D.thuGoi;
  c.onchange=async()=>{ const b=c.checked; c.disabled=true; if(b) bao('Đang tìm trong Gmail, có thể mất một phút…'); try{ await lam('batThuGoi',b); bao(b?'Đã tìm xong':'Đã tắt'); }catch(e){ c.checked=!b; c.disabled=false; bao('Chưa làm được: '+e.message); } };
  if(D.coThu!==false) ra.push(el('label',{class:'nho',style:'margin-top:18px'},c,el('span',{},'Tự tìm gói trong Gmail',phu('Chỉ đọc thư về thanh toán, gia hạn và hủy gói của Netflix, Linkvertise, Stripe, ElevenLabs, Roblox, Discord, Kaspersky, Google Play và ChatGPT. Không gửi, không xóa thư.'))));
  return ra;
}

/* ---------- Báo cáo ---------- */
function tBc(){
  if(S.bang) return [tabC(),el('div',{style:'margin-top:16px'},lk('Quay lại xu hướng',()=>{ S.bang=false; ve(); })),bangThang()];
  const nay=D.hienTai, xs=[-5,-4,-3,-2,-1,0].map(k=>{ const m=dich(nay,k), ds=D.giaoDich.filter(g=>g.t.startsWith(m)); return {m,ten:'Tháng '+(+m.slice(5))+'/'+m.slice(0,4),nhan:'T'+(+m.slice(5)),thu:tongCua(ds,'thu'),chi:tongCua(ds,'chi'),nay:!k}; }).filter((x,i,a)=>i>2||a.slice(0,i+1).some(y=>y.chi||y.thu)), co=xs.filter(x=>x.chi||x.thu), dau=dauTien().slice(0,7), du=co.filter(x=>x.m!==nay&&(x.m>dau||+dauTien().slice(8,10)<=3)), tb=du.length?du.reduce((s,x)=>s+x.chi,0)/du.length:0;
  const tat=D.giaoDich.filter(g=>g.t.slice(0,7)>=xs[0].m), nhom=theoNhom(tat,'chi'), tong=nhom.reduce((s,x)=>s+x.t,0), noi=gomNoi(tat).slice(0,5), b=boQua(), nh=tatNhan().map(n=>{ const d=D.giaoDich.filter(g=>g.nhan.includes(n)&&!b.has(g.nhom)); return {n,k:d.length,t:d.reduce((s,g)=>s+(g.loai==='chi'?g.tien:-g.tien),0)}; }).sort((a,c)=>c.t-a.t);
  return [tabC(),el('div',{class:'dan',style:'margin-top:20px',chu:du.length===1?du[0].ten+' đã tiêu':tb?`Trung bình mỗi tháng đã tiêu`:'Tháng này đã tiêu'}),soTo(du.length===1?tb:tb?Math.round(tb/1000)*1000:xs.at(-1).chi,'vua'),
    el('div',{class:'hai',style:'margin-top:34px'},khoi(el('div',{class:'dauM'},el('h2',{chu:'Các tháng gần đây'}),chuGiai()),cot(xs,[['thu','Nhận'],['chi','Tiêu']],Math.min(560,rong())),
        xs.length>1?lk('Xem bảng từng nhóm theo tháng',()=>{ S.bang=true; ve(); }):''),
      khoi(...mTuan()),
      khoi(dauM('Tiêu vào đâu trong 6 tháng'),...nhom.slice(0,6).map((x,i)=>el('button',{class:'muc'+(i?'':' dau1'),onclick:()=>moNhom6(x.ten,xs)},dongM(x.ten,so(x.t)),thanh(x.t/nhom[0].t,mauN(x.ten))))),
      khoi(dauM('Nơi chi nhiều nhất'),...noi.map(o=>hangNoi(o,noi[0].t))),
      nh.length?khoi(dauM('Theo nhãn'),...nh.map((x,i)=>el('button',{class:'muc'+(i?'':' dau1'),onclick:()=>moTim('#'+x.n)},dongM('#'+x.n,(x.t<0?'+':'')+so(Math.abs(x.t))),phu(x.k+' khoản, mọi thời gian')))):'')];
}
function moNhom6(ten,xs){ const b=xs.map(x=>({...x,chi:D.giaoDich.reduce((s,g)=>s+(g.loai==='chi'&&g.nhom===ten&&g.t.startsWith(x.m)?g.tien:0),0)}));
  hop(el('div',{style:'display:flex;gap:14px;align-items:center'},oIc(ten),el('h2',{chu:ten})),cot(b,[['chi','Tiêu']],Math.min(500,innerWidth-64)),el('div',{class:'doi'},el('button',{class:'nut',chu:'Đóng',onclick:dongHop}),el('button',{class:'nut sang',chu:'Xem kỳ này',onclick:()=>{ dongHop(); di('gd',{k:0,nhom:ten,xem:'ds'}); }}))); }
function tKhac(){ return [el('div',{class:'hep'},...[['ct','Chi tiêu','tron','Phần trăm từng nhóm, dòng tiền, xu hướng'],['vi','Ví','vi','Tài khoản, tiền mặt, quỹ, ngân hàng khác'],['gt','Sắp trả','lich','Lịch trả, gói tự gia hạn, thẻ, trả góp'],['db','Dự báo','du','Số dư 90 ngày tới, thử mua một món'],['nl','Nhìn lại tháng','nhin','Vài con số đáng nhớ của mỗi tháng'],...(coNha()?[['nha','Cả nhà','nguoi','Tổng chi của những người đã góp']]:[]),...(ri()?[['dl','Dữ liệu của tôi','du',chuTT(ri().tt)]]:[]),['cai','Cài đặt','chinh','Bảo mật, nhóm, luật, kỳ, giao diện']].map(([t,ten,i,mo],k)=>el('button',{class:'h'+(k?'':' dau1'),onclick:()=>di(t,t==='nl'&&nenLui()?{k:1}:{k:0})},el('span',{class:'o-ic',style:'--m:var(--nen2)'},ic(i)),el('span',{class:'t'},el('span',{class:'t1',style:'display:block',chu:ten}),phu(mo)),ic('toi'))),!D.nha||D.nha.chu?hangV('nguoi','Mời người nhà, bạn bè','Mỗi người một sổ riêng, trên máy của họ',moiDung):''),el('button',{class:'nut nut-tai',style:'margin-top:26px',onclick:()=>tai()},ic('tai'),'Tải lại số liệu')]; }

/* ---------- Cài đặt ---------- */
const TEN_M={ap:'Tháng này tiêu vào đâu',can:'Cần bạn xem',toi:'Sắp trả',gan:'Gần đây',tuan:'Tuần này'};
let nenG='toi'; try{ nenG=localStorage.getItem('nen')||'toi'; }catch(e){}
function apNen(){ const s=nenG==='sang'||(nenG==='may'&&matchMedia('(prefers-color-scheme: light)').matches); document.documentElement.dataset.nen=s?'sang':'toi'; }
apNen(); matchMedia('(prefers-color-scheme: light)').addEventListener('change',apNen);
function tCai(){
  const c=D.cai, luu=o=>lamNhanh('luuCai','',o), bat=(ten,co,f,mo)=>{ const i=el('input',{type:'checkbox'}); i.checked=co; i.onchange=()=>f(i.checked); return el('label',{class:'nho'},i,el('span',{},ten,mo?phu(mo):'')); };
  const doiCho=(i,n)=>()=>{ const t=[...c.tt]; [t[i],t[i+n]]=[t[i+n],t[i]]; luu({tt:t}); };
  const kyG=c.ky==='luong'||c.ky==='thang'?c.ky:'ngay';
  const nhom=loai=>D.nhom.filter(n=>n.loai===loai).map(n=>el('button',{class:'chip',onclick:()=>suaNhom(n)},cham(n.ten),n.ten));
  const cum=(ten,mo,...x)=>{ const d=el('details',{class:'cum'},el('summary',{},el('span',{},el('h3',{chu:ten}),phu(mo)),ic('toi')),el('div',{class:'than'},...x)); d.open=S.moC===ten; d.ontoggle=()=>{ if(d.open){ S.moC=ten; d.parentNode.querySelectorAll('details.cum').forEach(y=>{ if(y!==d) y.open=false; }); } else if(S.moC===ten) S.moC=null; }; return d; };
  return [el('div',{class:'hep',style:'margin-top:10px'},
    cum('Kỳ tính tiền',c.ky==='luong'?'Theo ngày nhận lương':c.ky==='thang'?'Theo tháng':'Từ ngày '+c.ky,doan([['luong','Theo lương'],['thang','Tháng'],['ngay','Từ ngày…']],kyG,g=>g==='ngay'?suaNgayKy():luu({ky:g}),'Cách tính kỳ'),phu(c.ky==='luong'?(kySo(0).luong?`Kỳ mới bắt đầu mỗi khi có khoản thu thuộc nhóm Lương. Kỳ này từ ${ngayGon(kySo(0).tu)}.`:'Chưa thấy khoản thu nào thuộc nhóm Lương, nên web tạm tính theo tháng.'):c.ky==='thang'?'Kỳ bắt đầu ngày 1 hằng tháng.':`Kỳ bắt đầu ngày ${c.ky} hằng tháng.`),
      el('div',{class:'hang'},el('button',{class:'chip',chu:c.dem?'Luôn giữ lại '+so(c.dem):'Đặt tiền luôn giữ lại',onclick:suaGiu}),el('button',{class:'chip',chu:D.coSoDu?'Nhập lại số dư':'Nhập số dư tài khoản',onclick:suaSoDu}))),
    cum('Giao diện','Nền, che số tiền, trang Hôm nay',doan([['toi','Tối'],['sang','Sáng'],['may','Theo máy']],nenG,g=>{ nenG=g; try{ localStorage.setItem('nen',g); }catch(e){} apNen(); ve(); },'Nền'),bat('Che số tiền mỗi khi mở trang',c.che,v=>luu({che:v}),'Bấm biểu tượng con mắt để hiện.'),
      el('div',{},el('h3',{chu:'Trang Hôm nay'}),...c.tt.map((m,i)=>el('div',{class:'h',style:'min-height:52px;padding:4px 0'},bat(TEN_M[m],!c.an.includes(m),v=>luu({an:v?c.an.filter(x=>x!==m):[...c.an,m]})),el('span',{style:'margin-left:auto;display:flex;gap:4px'},el('button',{class:'nut tron','aria-label':'Đưa '+TEN_M[m]+' lên',disabled:!i,onclick:doiCho(i,-1)},ic('len')),el('button',{class:'nut tron','aria-label':'Đưa '+TEN_M[m]+' xuống',disabled:i===c.tt.length-1,onclick:doiCho(i,1)},ic('xuong'))))))),
    cum('Nhóm','Màu, hình và từ khóa tự xếp',el('div',{class:'hang'},...nhom('chi')),phu('Khoản thu'),el('div',{class:'hang'},...nhom('thu')),phu('Không tính vào thu chi'),el('div',{class:'hang'},...nhom('bo_qua')),el('div',{},el('button',{class:'chip vien',chu:'Thêm nhóm',onclick:()=>suaNhom()}))),
    cum('Luật tự xếp',D.luat.length?D.luat.length+' luật':'Chưa có luật nào',el('div',{},el('button',{class:'chip vien',chu:'Thêm luật',onclick:()=>suaLuat()})),...(D.luat.length?D.luat.map(l=>el('button',{class:'h'+(l.bat?'':' tat'),onclick:()=>suaLuat(l)},oIc(l.nhom),el('span',{class:'t'},el('span',{class:'t1',style:'display:block',chu:(l.chu?'Có chữ “'+l.chu+'”':'Mọi khoản '+l.loai)+(l.tu||l.den?(l.chu?', ':' ')+(l.tu&&l.den?'từ '+so(l.tu)+' đến '+so(l.den):l.tu?'từ '+so(l.tu):'tới '+so(l.den)):'')}),phu('Xếp vào '+l.nhom+(l.nhan.length?', nhãn '+l.nhan.map(n=>'#'+n).join(' '):'')+(l.bat?'':', đang tắt'))))):[el('div',{class:'trong',chu:'Chưa có luật nào. Ví dụ: nơi có chữ “circle k” thì vào Siêu thị & tiện lợi.'})])),
    cum('Bảo mật',tomBaoMat(),...mucBaoMat(bat)),
    ri()?el('div',{},cum('Dữ liệu của tôi',chuTT(ri().tt),phu('Sao lưu, nhập sao kê, xuất Excel, xóa.'),el('div',{},el('button',{class:'nut',chu:'Mở',onclick:()=>di('dl')}))),cum('Tự ghi từ ngân hàng',D.baoCuoi?'Khoản gần nhất '+lucGon(D.baoCuoi):'Email, SePay, thông báo, SMS',el('div',{},el('button',{class:'nut',chu:D.baoCuoi?'Xem':'Nối ngay',onclick:()=>di('nt')})))):D.nha?el('div',{},D.nha.chu?cum('Mời người nhà, bạn bè','Mỗi người một sổ riêng, trên máy của họ',phu('Ai mở link cũng có sổ riêng và tự giữ dữ liệu của mình. Bạn không xem được sổ của họ.'),el('div',{},el('button',{class:'nut',chu:'Lấy link và mã quét',onclick:moiDung})),coNha()?el('div',{},el('button',{class:'nut',chu:'Mở trang Cả nhà',onclick:()=>di('nha')})):''):cum('Tự ghi từ ngân hàng',D.baoCuoi?'Thông báo gần nhất '+lucGon(D.baoCuoi):'Chưa nối',...mucNt()),D.nha.chu&&D.nha.nhan&&LA_APP?cum('Tự ghi từ ngân hàng',D.baoCuoi?'Thông báo gần nhất '+lucGon(D.baoCuoi):'Chưa nối',...mucNt()):''):'',
    LA_APP?'':cum('App trên điện thoại và máy tính',D.may.length?D.may.length+' máy đã ghép':'Chưa ghép máy nào',...mucApp()),
    LA_APP?'':cum('Kết nối iPhone',D.baoCuoi?'Thông báo gần nhất '+lucGon(D.baoCuoi):'Link và mã bí mật',ketNoi())),el('button',{class:'nut nut-tai',style:'margin-top:26px',onclick:()=>tai()},ic('tai'),'Tải lại số liệu'),phu('Phiên bản '+PHIEN_BAN+(LA_APP?`, khung ${innerHeight}/${screen.height}`:''),{style:'margin-top:16px'})];
}
const TEN_SAU=[[0,'Mỗi lần mở'],[60,'Sau 1 giờ'],[1440,'Sau 1 ngày'],[10080,'Sau 7 ngày'],[-1,'Không hỏi lại']];
const coKhoa = () => D.coPin||(M&&D.mat);
const tomBaoMat = () => !coKhoa()?'Đang tắt khóa':[D.coPin?'Mã PIN':'',M&&D.mat?M.tenMat:''].filter(Boolean).join(' và ')+', hỏi lại '+(TEN_SAU.find(x=>x[0]===D.khoaSau)||['','sau 1 ngày'])[1].toLowerCase().replace('không hỏi lại','không bao giờ');
function mucBaoMat(bat){
  // Công tắc chỉ đổi khi máy chủ đã nhận, nên vẽ lại ngay để nó không nhảy trước.
  const gat=f=>v=>{ ve(); f(v); };
  return [
    bat('Hỏi mã PIN',D.coPin,gat(v=>v?moDatPin():tatPin()),'Tắt thì ai cầm được máy đã mở màn hình đều xem được sổ.'),
    M&&M.coMat?bat('Mở bằng '+M.tenMat,D.mat,gat(async v=>{ try{ if(v) nhan(await M.batMat(phien)); else await lam('tatMat'); bao(v?'Đã bật '+M.tenMat:'Đã tắt '+M.tenMat); }catch(e){ bao(e.name==='NotAllowedError'?'Bạn chưa xác nhận '+M.tenMat:e.message); } }),'Chỉ bật cho máy này. Khuôn mặt không rời khỏi máy, sổ chỉ nhận lời xác nhận.'):'',
    coKhoa()?el('div',{style:'display:grid;gap:10px;margin:6px 0 4px'},el('b',{chu:'Hỏi lại khi không dùng app'}),el('div',{class:'hang',role:'radiogroup','aria-label':'Hỏi lại khi không dùng app'},...TEN_SAU.map(([g,t])=>el('button',{class:'chip',role:'radio','aria-checked':String(D.khoaSau===g),chu:t,onclick:()=>lamNhanh('luuKhoaSau','Đã lưu',g)})))):'',
    M&&!ri()?bat('Mở nhanh bằng bản sao trên máy',M.giuBan(),v=>{ M.datGiu(v); if(v) ghiNho(); bao(v?'Lần sau mở app sẽ thấy số ngay':'Đã xóa bản sao trên máy'); },'Bản sao được mã hóa AES-256 và tự xóa khi app khóa.'):'',
    ri()?'':bat('Ẩn số tiền trong thông báo iPhone',D.anBao,v=>lamNhanh('anTienThongBao',v?'Thông báo iPhone sẽ không hiện số tiền':'Thông báo iPhone sẽ hiện số tiền',v),'Bật nếu bạn không muốn người khác đọc được trên màn hình khóa.'),
    el('div',{class:'hang'},D.coPin?el('button',{class:'chip',chu:'Đổi mã PIN',onclick:()=>moDatPin()}):'',coKhoa()?el('button',{class:'chip',chu:'Khóa ngay',onclick:()=>khoaMan(true)}):'',LA_APP?'':el('button',{class:'chip',chu:'Đổi mã bí mật',onclick:moDoiKhoa})),
    ri()?phu('Sổ trên máy này được mã hóa AES-256. Quên PIN thì phải xóa sổ trên máy rồi lấy lại từ bản sao lưu.'):phu(D.saiMa?`Có ${D.saiMa.n} lần gửi sai mã bí mật, gần nhất ${lucGon(D.saiMa.t)}.`:'Chưa có lần nào gửi sai mã bí mật.'),D.saiApp?phu(`Có ${D.saiApp.n} lần ghép máy sai mã hoặc máy lạ gọi vào, gần nhất ${lucGon(D.saiApp.t)}. Tất cả đã bị chặn.`):''];
}
function tatPin(){ bieu({cho:true,ten:'Tắt mã PIN',mo:ri()?'Sổ sẽ mở thẳng trên máy này. Bạn bật lại lúc nào cũng được.':'Sổ sẽ mở thẳng, không hỏi PIN trên mọi máy đã ghép. Bạn bật lại lúc nào cũng được.',v:{cu:''},o:[{k:'cu',nhan:'Mã PIN hiện tại',kieu:'pin'}],luu:async v=>{ phien=await goi('datPin',v.cu,''); NHOP.dat(''); await tai(); bao('Đã tắt mã PIN'); }}); }
function mucApp(){
  const ngay=t=>ngayGon(new Date(t+252e5).toISOString());
  return [phu('Mỗi máy có một khóa riêng. Mất máy thì bấm Ngắt, máy đó không xem được gì nữa.'),...D.may.map(m=>el('div',{class:'h'},el('span',{class:'t'},el('span',{class:'t1',style:'display:block',chu:m.ten}),phu('Ghép ngày '+ngay(m.t)+(m.cuoi?', dùng gần nhất '+ngay(m.cuoi):''))),lk('Ngắt',e=>{ const n=e.currentTarget; if(n.dataset.hoi){ lamNhanh('xoaMay','Đã ngắt '+m.ten,m.id); return; } n.dataset.hoi=1; n.textContent='Bấm lần nữa để ngắt'; },'do'))),
    el('div',{class:'hang'},el('button',{class:'nut sang',chu:'Ghép máy mới',onclick:ghepMoi}))];
}
async function ghepMoi(){
  const c=congNhan(); if(!c) return bao('Hãy lưu link cổng nhận trong mục Kết nối iPhone trước.');
  let ma; try{ ma='SCT1.'+c+'.'+await goi('taoGhep'); }catch(e){ return bao(e.message); }
  hopMoi('Ghép máy mới','Mở camera trên máy muốn ghép rồi quét mã này, hoặc chép link và mở ngay trên máy đó.',ma,'Dùng một lần, hết hạn sau 10 phút. Ai có link này đều vào được sổ của bạn, nên đừng gửi cho ai.');
}
function suaNgayKy(){ bieu({ten:'Kỳ bắt đầu từ ngày',v:{n:Number(D.cai.ky)>0?String(D.cai.ky):'1'},o:[{k:'n',nhan:'Ngày trong tháng',kieu:'ds',ds:Array.from({length:28},(_,i)=>[String(i+1),'Ngày '+(i+1)])}],luu:async v=>{ await lam('luuCai',{ky:Number(v.n)}); bao('Đã đổi cách tính kỳ'); }}); }
let henK;
function hienKhoa(k){ const o=$('khoa'); if(!o) return; o.value=k; clearTimeout(henK); henK=setTimeout(()=>{ const x=$('khoa'); if(x) x.value=''; },120000); }
function ketNoi(){
  const chep=id=>async()=>{ const o=$(id); if(!o.value) return bao(id==='khoa'?'Bấm Hiện trước, rồi chép':'Ô này đang trống'); try{ await navigator.clipboard.writeText(o.value); bao('Đã chép'); }catch(e){ o.focus(); o.setSelectionRange(0,o.value.length); bao(document.execCommand('copy')?'Đã chép':'Hãy giữ vào ô để chép'); } };
  const link=el('input',{id:'link',class:'nhapo',inputmode:'url',autocomplete:'off',placeholder:'https://script.google.com/macros/s/…/exec'}), khoa=el('input',{id:'khoa',class:'nhapo',readonly:true,placeholder:'Đang ẩn'}); link.value=D.link;
  return el('div',{},el('div',{style:'display:grid;gap:16px'},el('label',{class:'ten'},'Link cổng nhận (link triển khai loại “Bất kỳ ai”)',link),el('div',{class:'hang'},el('button',{class:'chip',chu:'Lưu link',onclick:async()=>{ try{ link.value=D.link=await goi('luuLink',link.value); bao('Đã lưu link'); }catch(e){ bao(e.message); } }}),el('button',{class:'chip',chu:'Chép link',onclick:chep('link')})),
    el('label',{class:'ten'},'Mã bí mật (đừng gửi cho ai)',khoa),el('div',{class:'hang'},el('button',{class:'chip',chu:'Hiện hoặc ẩn',onclick:async()=>{ if(khoa.value){ khoa.value=''; return; } try{ hienKhoa(await goi('layKhoa')); }catch(e){ bao(e.message); } }}),el('button',{class:'chip',chu:'Chép mã',onclick:chep('khoa')})),
    D.coThu===false?'':phu(D.hoaDon?'Đọc hóa đơn Grab lần cuối: '+lucGon(D.hoaDon)+'.':'Chưa đọc hóa đơn Grab.'),D.baoCuoi?phu('Thông báo ngân hàng gần nhất: '+lucGon(D.baoCuoi)+'.'):''));
}
/* ---------- Bàn phím tính tiền ---------- */
/* Trên điện thoại, chạm ô tiền thì hiện bàn phím riêng có cộng trừ nhân chia. Máy tính thì gõ thẳng 120000+35000. */
const camUng = matchMedia('(pointer:coarse)');
let oTien=null;
const phim=el('div',{class:'phim',role:'group','aria-label':'Bàn phím tính tiền',hidden:true});
const kqTien=el('div',{class:'phu kqT','aria-live':'polite',hidden:true});
function hienKq(){ if(!oTien) return; const co=coPhep(oTien.value); kqTien.hidden=!co; if(co) kqTien.textContent='= '+tinhTien(oTien.value).toLocaleString('vi-VN')+' đ'; }
function bamPhim(p){ if(!oTien) return; let v=oTien.value.replace(/[. ]/g,''); if(p==='C') v=''; else if(p==='xoa') v=v.slice(0,-1); else if(p==='='){ v=v?String(Math.max(0,tinhTien(v))):''; } else if(/^\d{4,}$/.test(p)) v=/[+−×÷]$/.test(v)?v+p:p; else v+=p; oTien.value=v; oTien.dispatchEvent(new Event('input',{bubbles:true})); hienKq(); oTien.scrollLeft=9999; }
function dungPhim(){
  const dem={}; if(D) D.giaoDich.slice(-150).forEach(g=>{ if(g.loai==='chi'&&g.tien%1000===0) dem[g.tien]=(dem[g.tien]||0)+1; });
  const nhanh=Object.entries(dem).filter(x=>x[1]>1&&x[0]>=1000).sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x[0]);
  const nut=(p,chu,o={})=>el('button',{type:'button',class:'ph '+(o.c||''),'aria-label':o.ten,onpointerdown:e=>{ e.preventDefault(); bamPhim(p); if(navigator.vibrate) navigator.vibrate(8); },onclick:e=>{ if(!e.detail) bamPhim(p); },chu});
  phim.replaceChildren(...[nhanh.length?el('div',{class:'phN'},...nhanh.map(t=>nut(t,(+t).toLocaleString('vi-VN'),{c:'nh'}))):'',el('div',{class:'phL'},
    nut('C','C',{c:'dau',ten:'Xóa hết'}),nut('÷','÷',{c:'dau',ten:'Phép chia'}),nut('×','×',{c:'dau',ten:'Phép nhân'}),nut('xoa','⌫',{c:'dau',ten:'Xóa một số'}),
    nut('7','7'),nut('8','8'),nut('9','9'),nut('−','−',{c:'dau',ten:'Phép trừ'}),nut('4','4'),nut('5','5'),nut('6','6'),nut('+','+',{c:'dau',ten:'Phép cộng'}),
    nut('1','1'),nut('2','2'),nut('3','3'),el('button',{type:'button',class:'ph xong',chu:'Xong',onpointerdown:e=>e.preventDefault(),onclick:()=>{ bamPhim('='); const o=oTien; anPhim(); o&&o.blur(); }}),nut('0','0'),nut('000','000'),nut('=','=',{c:'dau',ten:'Bằng'}))].filter(Boolean));
}
function anPhim(){ phim.hidden=true; kqTien.hidden=true; phim.replaceChildren(); kqTien.textContent=''; oTien=null; }
document.addEventListener('focusin',e=>{ const o=e.target; if(!(o instanceof HTMLInputElement&&o.classList.contains('tien'))||o.inputMode==='decimal'){ if(/^(INPUT|SELECT|TEXTAREA)$/.test(o.tagName)) anPhim(); return; } // Chạm nút thì giữ nguyên bố cục, kẻo nút chạy khỏi ngón tay.
  oTien=o; o.after(kqTien); hienKq(); if(!camUng.matches) return; dungPhim(); const h=o.closest('dialog'); if(!h) return; h.append(phim); phim.hidden=false; setTimeout(()=>o.closest('.o,label,.phanC').scrollIntoView({block:'center'}),30); });
document.addEventListener('pointerdown',e=>{ const o=e.target; if(camUng.matches&&o instanceof HTMLInputElement&&o.classList.contains('tien')&&o.inputMode==='text') o.inputMode='none'; },true);
document.addEventListener('input',e=>{ if(e.target===oTien) hienKq(); });
['hop','bieu'].forEach(i=>$(i).addEventListener('close',anPhim));

/* ---------- Biểu mẫu ---------- */
/* Lưu lâu quá một nhịp thì đóng bảng và lưu ngầm. Không lưu được thì mở lại đúng những gì vừa nhập. cho:true là việc phải đứng chờ, như đổi mã PIN. */
function bieu(cai,loiCu=''){
  const {ten,mo='',o,v,luu,xoa,doi,cho}=cai;
  const ve=()=>{ khung.forEach(([x,k])=>{ k.hidden=x.hien?!x.hien(v):false; if(x.goiY) k.querySelector('.goi-y').textContent=x.goiY(v); }); };
  const dat=(k,g)=>{ v[k]=g; if(doi) doi(k,v); ve(); };
  const khung=o.map(x=>{
    const id='b_'+x.k; let n;
    if(x.kieu==='chon'||x.kieu==='nhieu'){
      n=el('div',{class:'hang',role:x.kieu==='chon'?'radiogroup':'group','aria-label':x.nhan});
      const chip=()=>n.replaceChildren(...x.ds.map(([g,t])=>{ const co=x.kieu==='chon'?v[x.k]===g:v[x.k].includes(g);
        return el('button',{type:'button',class:'chip',...(x.kieu==='chon'?{role:'radio','aria-checked':String(co)}:{'aria-pressed':String(co)}),onclick:()=>{ dat(x.k,x.kieu==='chon'?g:co?v[x.k].filter(y=>y!==g):[...v[x.k],g]); chip(); }},...(x.k.startsWith('nhom')&&g?[cham(g)]:[]),t); })); chip();
    } else if(x.kieu==='mau'||x.kieu==='hinh'){ n=el('div',{class:'hang',role:'radiogroup','aria-label':x.nhan}); const lai=()=>n.replaceChildren(...(x.kieu==='mau'?MAU_N.map((t,i)=>[String(i),t]):Object.keys(V).map((t,i)=>[t,'Hình '+(i+1)])).map(([g,t])=>el('button',{type:'button',role:'radio','aria-checked':String(v[x.k]===g),'aria-label':t,title:t,class:'chonM',style:'--m:'+(x.kieu==='mau'?PH[+g][0]:'var(--nen3)'),onclick:()=>{ dat(x.k,g); lai(); }},x.kieu==='hinh'?hinh(g):''))); lai(); }
    else if(x.kieu==='bat'){ const c=el('input',{type:'checkbox',id}); c.checked=!!v[x.k]; c.onchange=()=>dat(x.k,c.checked); n=el('label',{class:'nho'},c,el('span',{chu:x.nhan})); }
    else if(x.kieu==='ds'){ n=el('select',{id},...x.ds.map(([g,t])=>el('option',{value:g,chu:t}))); n.value=String(v[x.k]); n.onchange=()=>dat(x.k,n.value); }
    else { n=el('input',{id,autocomplete:'off',type:{ngay:'date',luc:'datetime-local',mk:'password'}[x.kieu]||'text',placeholder:x.ph||'',maxlength:x.kieu==='pin'?6:x.dai||300}); n.value=v[x.k]??''; if(x.kieu==='pin'){ n.className='kin'; n.inputMode='numeric'; }
      if(x.kieu==='tien'){ n.className='tien'; n.inputMode=(v.te||'VND')==='VND'?'text':'decimal'; const f=()=>{ if((v.te||'VND')==='VND') n.value=nhapTien(n.value); }; f(); n.oninput=()=>{ f(); dat(x.k,n.value); }; } else n.oninput=()=>dat(x.k,n.value); }
    const k=el('div',{class:'o'}); if(x.san&&x.san.length) n.oninput=(i=>()=>dat(x.k,i.value))(n), n=el('div',{style:'display:grid;gap:9px'},n,el('div',{class:'hang'},...x.san.slice(0,12).map(t=>el('button',{type:'button',class:'chip',chu:'#'+t,onclick:()=>{ const i=$(id), c=tachNhan(i.value); if(!c.includes(t)) c.push(t); i.value=c.join(', '); dat(x.k,i.value); }})))); if(x.kieu!=='bat') k.append(el('label',{class:'phu',for:id,chu:x.nhan})); k.append(n); if(x.goiY) k.append(el('div',{class:'phu goi-y'})); return [x,k];
  });
  $('bieuTen').textContent=ten; $('bieuMo').replaceChildren(mo); $('bieuO').replaceChildren(...khung.map(k=>k[1])); $('bieuLoi').textContent=loiCu; $('bieuLoi').hidden=!loiCu; ve();
  const chay=async(nut,viec,chu)=>{ const cu=nut.textContent, CHAM={}; nut.disabled=true; nut.textContent=chu; $('bieuLoi').hidden=true;
    const p=(async()=>viec())(); let kq; try{ kq=await (cho?p:Promise.race([p,new Promise(ok=>setTimeout(()=>ok(CHAM),150))])); $('bieu').close(); }catch(e){ if(D){ $('bieuLoi').textContent=e.message; $('bieuLoi').hidden=false; } } finally{ nut.disabled=false; nut.textContent=cu; }
    if(kq!==CHAM) return; bao(chu,null,null,20000);
    p.catch(e=>{ if(!D) return; const lai=()=>bieu(cai,e.message); if($('hop').open||$('bieu').open){ bao('Chưa lưu được: '+e.message,null,null,8000); const doi=()=>{ if(!D) return; const h=['bieu','hop'].map($).find(x=>x.open); if(h) h.addEventListener('close',()=>setTimeout(doi),{once:true}); else lai(); }; doi(); } else{ $('bao').hidden=true; lai(); } }); };
  $('bieu').firstElementChild.onsubmit=e=>{ e.preventDefault(); chay($('bieuLuu'),()=>luu(v),'Đang lưu…'); };
  const x=$('bieuXoa'); x.hidden=!xoa; const tX=xoa&&xoa.ten||'Xóa'; x.textContent=tX; let lan=0; x.onclick=()=>{ if(!lan++){ x.textContent='Bấm lần nữa để '+tX.toLowerCase(); return; } chay(x,xoa,'Đang làm…'); };
  $('bieuHuy').onclick=()=>$('bieu').close(); $('bieu').showModal();
  if(loiCu){ const l=$('bieuLoi'); l.tabIndex=-1; l.focus(); anPhim(); l.scrollIntoView({block:'center'}); } // Mở lại vì lưu lỗi: cho thấy lý do trước, chưa bật bàn phím.
}
/* Kiểm ngay trên máy, cùng quy tắc với máy chủ, để báo sai trước khi đóng bảng. */
function kiemTien(n){ if(!(n>0)||n>1e12) throw new Error('Số tiền phải lớn hơn 0.'); }
function kiemLuc(t){ if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(t)) throw new Error('Ngày giờ chưa đúng.'); if(Date.parse(t+':00+07:00')>Date.now()+864e5) throw new Error('Ngày giờ đang ở tương lai.'); }
function themGd(san={}){
  const nhomX=l=>[['','Tự xếp'],...nhomCua(l).map(n=>[n,n])];
  bieu({ten:san.lech?'Ghi khoản bị sót':'Thêm giao dịch',mo:san.lech?'Nếu đây là nhiều khoản gộp lại, hãy sửa số tiền và ghi từng khoản. Phần còn thiếu sẽ vẫn được nhắc.':el('span',{},'Dùng cho tiền mặt hoặc khoản ngân hàng không báo. ',D.dan?lk('Dán tin nhắn ngân hàng',()=>{ $('bieu').close(); moDan(); }):''),
    v:{loai:'chi',tien:'',nhomC:'',nhomT:'',nd:'',t:bayGio(),nguon:'tm',...san},
    o:[{k:'tien',nhan:'Số tiền (đồng)',kieu:'tien',ph:'0'},{k:'loai',nhan:'Loại',kieu:'chon',ds:[['chi','Khoản chi'],['thu','Khoản thu']]},{k:'nd',nhan:'Nội dung',ph:'Ví dụ: cà phê với Nam',goiY:v=>{ const s=D.suKien.find(x=>x.tuGan&&v.t.slice(0,10)>=x.tu&&v.t.slice(0,10)<=x.den); return s&&v.loai==='chi'?'Sẽ được gắn vào sự kiện '+s.ten+'.':''; }},
      {k:'nhomC',nhan:'Nhóm',kieu:'chon',ds:nhomX('chi'),hien:v=>v.loai==='chi',goiY:()=>'“Tự xếp” đoán nhóm từ nội dung. Nếu ghi lẻ từng khoản tiền mặt, hãy chuyển lần rút ATM sang nhóm Chuyển nội bộ để không bị tính hai lần.'},
      {k:'nhomT',nhan:'Nhóm',kieu:'chon',ds:nhomX('thu'),hien:v=>v.loai==='thu'},{k:'nguon',nhan:'Trả từ',kieu:'chon',ds:dsNguon(),hien:v=>!v.lech},{k:'t',nhan:'Lúc',kieu:'luc'}],
    luu:async v=>{ const tien=docTien(v.tien); kiemTien(tien); kiemLuc(v.t); ngay('themGiaoDich',[{ma:maMoi('-tay'),loai:v.loai,tien,nd:v.nd,t:v.t,nhom:v.loai==='chi'?v.nhomC:v.nhomT,lech:v.lech||'',nguon:v.nguon}],'Đã thêm'); }});
}
function suaNs(b={}){
  const v={ten:'',nhom:[],tuKhoa:'',chuKy:'thang',canhBao:'80',bat:true,...b,don:b.donDu==='ca'?'ca':b.donDu?'co':'',tien:b.tien?String(b.tien):'',mT:'1',mTh:'1',mN:'1',tu:D.nay,den:cong(D.nay,6)};
  if(b.id){ v.canhBao=String(b.canhBao); if(b.chuKy==='khoang'){ v.tu=b.moc; v.den=b.denNgay; } else if(b.chuKy!=='ky') v[{tuan:'mT',thang:'mTh',nam:'mN'}[b.chuKy]]=b.moc; }
  const day=(a,z)=>Array.from({length:z-a+1},(_,i)=>a+i);
  bieu({ten:b.id?'Sửa ngân sách':'Ngân sách mới',v,
    o:[{k:'tien',nhan:'Số tiền tối đa mỗi kỳ (đồng)',kieu:'tien',ph:'0',goiY:v=>{ const tk=v.tuKhoa.split(',').map(x=>kd(x).trim()).filter(Boolean), a=cong(D.nay,-30), q=boQua();
        const t=D.giaoDich.reduce((s,g)=>s+(g.loai==='chi'&&!q.has(g.nhom)&&g.t>=a&&(!v.nhom.length||v.nhom.includes(g.nhom))&&(!tk.length||tk.some(k=>(' '+kd(g.nd+' '+g.ghiChu+' '+g.cuaHang)).includes(' '+k)))?g.tien:0),0); return '30 ngày qua bạn đã chi '+so(t)+' cho phần này.'; }},
      {k:'nhom',nhan:'Tính cho nhóm nào (chọn được nhiều nhóm)',kieu:'nhieu',ds:nhomChi().map(n=>[n,n]),goiY:v=>v.nhom.length?'':'Chưa chọn nhóm nào: tính tất cả khoản chi.'},
      {k:'tuKhoa',nhan:'Chỉ tính khoản có chữ (không bắt buộc)',ph:'Ví dụ: grab, shopee'},
      {k:'ten',nhan:'Tên ngân sách (không bắt buộc)',ph:'Ví dụ: Ăn ngoài',dai:60},
      {k:'chuKy',nhan:'Chu kỳ',kieu:'chon',ds:Object.entries(KY),goiY:v=>v.chuKy==='ky'?'Kỳ này: '+tenKy(kySo(0))+'.':''},
      {k:'mT',nhan:'Tuần bắt đầu từ',kieu:'ds',ds:THU,hien:v=>v.chuKy==='tuan'},{k:'mTh',nhan:'Tháng bắt đầu từ ngày',kieu:'ds',ds:day(1,28).map(n=>[String(n),'Ngày '+n]),hien:v=>v.chuKy==='thang',goiY:()=>'Muốn tính theo ngày nhận lương thì chọn “Mỗi kỳ lương”.'},
      {k:'mN',nhan:'Năm bắt đầu từ',kieu:'ds',ds:day(1,12).map(n=>[String(n),'Tháng '+n]),hien:v=>v.chuKy==='nam'},{k:'tu',nhan:'Từ ngày',kieu:'ngay',hien:v=>v.chuKy==='khoang'},{k:'den',nhan:'Đến hết ngày',kieu:'ngay',hien:v=>v.chuKy==='khoang'},
      {k:'canhBao',nhan:'Báo trên iPhone khi đã dùng',kieu:'ds',ds:[50,60,70,80,90,100].map(n=>[String(n),n+'%'])},
      {k:'don',nhan:'Hết kỳ còn dư hoặc bị lố thì sao',kieu:'chon',ds:[['','Tính lại từ đầu'],['co','Cộng phần dư sang kỳ sau'],['ca','Cộng dư, trừ lố']],hien:v=>v.chuKy!=='khoang'},{k:'bat',nhan:'Đang dùng (bỏ chọn để tạm dừng)',kieu:'bat',hien:()=>!!b.id}],
    luu:async v=>{ await lam('luuNganSach',{id:b.id||'',ten:v.ten,nhom:v.nhom,tuKhoa:v.tuKhoa,tien:docTien(v.tien),chuKy:v.chuKy,moc:{ky:'1',tuan:v.mT,thang:v.mTh,nam:v.mN,khoang:v.tu}[v.chuKy],denNgay:v.den,canhBao:v.canhBao,donDu:v.don==='ca'?'ca':!!v.don,bat:v.bat}); bao('Đã lưu ngân sách'); },
    xoa:b.id?async()=>{ await lam('xoaNganSach',b.id); bao('Đã xóa ngân sách'); }:null});
}
function suaGoi(g={}){
  const v={ten:'',te:'VND',chuKy:'thang',ngayToi:D.nay,link:'',chay:true,...g,tien:g.tien?(g.te&&g.te!=='VND'?String(g.tien).replace('.',','):String(g.tien)):''};
  bieu({ten:g.id?'Sửa gói đăng ký':'Thêm gói đăng ký',mo:g.id&&g.link?el('a',{href:g.link,target:'_blank',rel:'noopener noreferrer',class:'lk',chu:'Mở trang của gói để hủy hoặc đổi gói'}):'',v,
    o:[{k:'ten',nhan:'Tên gói',ph:'Ví dụ: iCloud+',dai:60},{k:'tien',nhan:'Số tiền mỗi kỳ',kieu:'tien',ph:'0'},{k:'te',nhan:'Tiền tệ',kieu:'ds',ds:[...new Set(['VND','USD','SGD','EUR',v.te])].map(x=>[x,x])},
      {k:'chuKy',nhan:'Trừ tiền',kieu:'chon',ds:[['tuan','Mỗi tuần'],['thang','Mỗi tháng'],['nam','Mỗi năm']]},{k:'ngayToi',nhan:g.id&&!g.chay?'Dùng được đến':'Ngày trừ tiền tới',kieu:'ngay'},
      {k:'link',nhan:'Link trang hủy (không bắt buộc)',ph:'https://'},{k:'chay',nhan:'Còn tự gia hạn (bỏ chọn nếu bạn đã hủy)',kieu:'bat',hien:()=>!!g.id}],
    luu:async v=>{ await lam('luuGoi',{id:g.id||'',ten:v.ten,tien:docTien(v.tien,v.te),te:v.te,chuKy:v.chuKy,ngayToi:v.ngayToi,link:v.link,chay:v.chay,goiY:g.goiY||''}); bao('Đã lưu gói'); },
    xoa:g.id?async()=>{ await lam('xoaGoi',g.id); bao('Đã xóa gói khỏi danh sách'); }:null});
}
function suaNhom(n){
  const goc=n&&D.nhomGoc.includes(n.ten), k=n?kieuN(n.ten):[9,'khac'], v={ten:'',loai:'chi',...(n||{}),tuKhoa:n?n.tuKhoa:'',mau:String(k[0]),hinh:k[1]};
  bieu({ten:n?n.ten:'Nhóm mới',v,
    o:[...(n?[]:[{k:'ten',nhan:'Tên nhóm',ph:'Ví dụ: Thú cưng',dai:40},{k:'loai',nhan:'Loại',kieu:'chon',ds:[['chi','Khoản chi'],['thu','Khoản thu']]}]),{k:'mau',nhan:'Màu',kieu:'mau'},{k:'hinh',nhan:'Hình',kieu:'hinh'},{k:'tuKhoa',nhan:'Từ khóa, cách nhau bằng dấu phẩy',ph:'thuc an cho meo, thu y',dai:1000,goiY:()=>'Có dấu hay không dấu đều được. Từ khóa mới áp dụng cho giao dịch từ nay về sau.'}],
    luu:async v=>{ const ten=n?n.ten:v.ten.replace(/\s+/g,' ').trim(); if(!n||v.tuKhoa!==n.tuKhoa) await lam('luuNhom',{ten,loai:v.loai,tuKhoa:v.tuKhoa,moi:!n}); if(!n||v.mau!==String(k[0])||v.hinh!==k[1]) await lam('luuCai',{nhom:ten,m:Number(v.mau),h:v.hinh}); bao('Đã lưu nhóm'); }, xoa:n&&!goc?async()=>{ await lam('xoaNhom',n.ten); bao('Đã xóa nhóm'); }:null});
}
function suaThe(){
  const t=D.the||{duoi:'',chot:20,han:5};
  bieu({ten:'Thẻ tín dụng',mo:'Chỉ cần 4 số cuối để nhận ra thông báo của thẻ. Đừng nhập cả số thẻ.',v:{duoi:t.duoi,chot:String(t.chot),han:String(t.han)},
    o:[{k:'duoi',nhan:'4 số cuối của thẻ',ph:'0000',dai:4},{k:'chot',nhan:'Ngày chốt sao kê hằng tháng',kieu:'ds',ds:Array.from({length:28},(_,i)=>[String(i+1),'Ngày '+(i+1)]),goiY:()=>'Thẻ Everyday chốt ngày 20. Nếu rơi vào cuối tuần, web tự lùi về thứ Sáu.'},
      {k:'han',nhan:'Ngày đến hạn trả hằng tháng',kieu:'ds',ds:Array.from({length:28},(_,i)=>[String(i+1),'Ngày '+(i+1)]),goiY:()=>'Các kỳ của bạn đều đến hạn ngày 5. Nếu rơi vào cuối tuần, web tự dời sang thứ Hai.'}],
    luu:async v=>{ await lam('luuThe',v); bao('Đã lưu thẻ'); }});
}
function suaSaoKe(chot,cu){
  bieu({ten:'Sao kê chốt '+ngayGon(chot),mo:'Xem trong app ngân hàng, mục thẻ tín dụng, rồi nhập ba số này.',v:{tong:cu?String(cu.tong):'',toiThieu:cu?String(cu.toiThieu):'',han:cu?cu.han:D.the.hanDoan},
    o:[{k:'tong',nhan:'Tổng phải trả (đồng)',kieu:'tien',ph:'0'},{k:'toiThieu',nhan:'Mức trả tối thiểu (đồng)',kieu:'tien',ph:'0'},{k:'han',nhan:'Hạn trả',kieu:'ngay',goiY:()=>!cu?'Web tính theo ngày đến hạn hằng tháng. Hãy đối chiếu lại với app.':''}],
    luu:async v=>{ if(!v.han) throw new Error('Hãy chọn hạn trả.'); await lam('luuSaoKe',{chot,han:v.han,tong:docTien(v.tong),toiThieu:docTien(v.toiThieu)}); bao('Đã lưu sao kê'); }, xoa:cu?async()=>{ await lam('xoaSaoKe',chot); bao('Đã xóa sao kê'); }:null});
}
function suaGop(x){
  bieu({ten:x?'Khoản trả góp':'Thêm khoản trả góp',mo:'Xem trong sao kê thẻ, phần trả góp. Mỗi lần chốt sao kê, web tự cộng thêm một kỳ.',v:{ten:x?x.ten:'',goc:x?String(x.goc):'',moi:x?String(x.moi):'',ky:x?String(x.ky):'12',da:x?String(x.da):'0'},
    o:[{k:'ten',nhan:'Tên',ph:'Ví dụ: Điện thoại',dai:60},{k:'goc',nhan:'Tổng tiền trả góp (đồng)',kieu:'tien',ph:'0'},{k:'moi',nhan:'Trả mỗi kỳ (đồng)',kieu:'tien',ph:'0'},{k:'ky',nhan:'Tổng số kỳ',kieu:'ds',ds:Array.from({length:60},(_,i)=>[String(i+1),(i+1)+' kỳ'])},
      {k:'da',nhan:'Số kỳ đã lên sao kê, tính đến hôm nay',kieu:'ds',ds:Array.from({length:61},(_,i)=>[String(i),i+' kỳ'])}],
    luu:async v=>{ await lam('luuTraGop',{id:x?x.id:'',ten:v.ten,goc:docTien(v.goc),moi:docTien(v.moi),ky:v.ky,da:v.da}); bao('Đã lưu khoản trả góp'); }, xoa:x?async()=>{ await lam('xoaTraGop',x.id); bao('Đã xóa khoản trả góp'); }:null});
}
function suaVi(n){
  const moi=!n||n.moi, tay=!n||n.tay, v={ten:n&&n.loai!=='moi'?n.ten:'',loai:n&&n.loai!=='moi'?n.loai:n?'nh':'nh',so:'',mau:n&&n.mau!=null?String(n.mau):'',tinh:!n||n.tinh!==false,muc:n&&n.muc?String(n.muc):'',han:n&&n.han||''};
  const loai=[...(tay?[]:[['chinh','Tài khoản chính']]),...(tay?[['tien','Tiền mặt']]:[]),['nh','Ngân hàng'],['vdt','Ví điện tử'],['quy','Quỹ tiết kiệm'],['khac','Khác']];
  bieu({ten:moi?(n?'Ví tiền mặt':'Thêm ví'):n.loai==='moi'?'Đặt tên tài khoản':'Sửa '+n.ten,mo:n?'':el('span',{},'Ví này do bạn tự ghi. Muốn ngân hàng tự cập nhật thì ',lk('xem cách làm',()=>{ $('bieu').close(); cachNH(); }),'.'),v,
    o:[...(n&&n.id==='tm'?[]:[{k:'ten',nhan:'Tên ví',ph:'Ví dụ: Vietcombank, MoMo',dai:40},{k:'loai',nhan:'Loại',kieu:'chon',ds:loai}]),
      {k:'so',nhan:moi?'Số tiền đang có (đồng)':'Đặt lại số dư (bỏ trống nếu giữ nguyên)',kieu:'tien',ph:'0',hien:()=>tay},{k:'muc',nhan:'Mục tiêu (không bắt buộc)',kieu:'tien',ph:'0',hien:v=>v.loai==='quy'},{k:'han',nhan:'Muốn đạt trước ngày (không bắt buộc)',kieu:'ngay',hien:v=>v.loai==='quy'},
      {k:'mau',nhan:'Màu',kieu:'mau'},{k:'tinh',nhan:'Tính vào tổng số tiền của tôi',kieu:'bat'}],
    luu:async v=>{ await lam('luuNguon',{id:n?n.id:'',ten:v.ten||(n?n.ten:''),loai:v.loai,so:v.so===''?(moi&&tay?0:''):docTien(v.so),muc:docTien(v.muc),han:v.han,mau:v.mau,tinh:v.tinh}); bao('Đã lưu ví'); },
    xoa:n&&n.tay&&!moi?async()=>{ await lam('xoaNguon',n.id); bao('Đã xóa ví, giao dịch cũ vẫn còn'); }:null});
}
function chuyenTien(tu){
  const vi=D.nguon.map(n=>[n.id,n.ten]), tay=id=>(D.nguon.find(n=>n.id===id)||{}).tay; if(vi.length<2||!D.nguon.some(n=>n.tay)) return bao('Cần thêm ít nhất một ví tự ghi, ví dụ Tiền mặt.');
  const den=(D.nguon.find(n=>n.id!==tu&&(n.tay||tay(tu)))||{}).id, v={tu:tu||(D.nguon.find(n=>n.loai==='chinh'&&n.id!==den)||D.nguon.find(n=>n.id!==den)).id,den,tien:'',nd:'',t:bayGio()};
  bieu({ten:'Chuyển tiền giữa hai ví',mo:'Không tính là thu hay chi.',v,o:[{k:'tien',nhan:'Số tiền (đồng)',kieu:'tien',ph:'0'},{k:'tu',nhan:'Từ ví',kieu:'ds',ds:vi},{k:'den',nhan:'Sang ví',kieu:'ds',ds:vi,goiY:v=>{ const a=[v.tu,v.den].filter(x=>!tay(x)); return a.length===1?`Phía ${tenNguon(a[0])} do thông báo ngân hàng tự ghi, app chỉ ghi ví còn lại nên không bị tính hai lần.`:a.length?'Hai tài khoản này tự cập nhật, không cần ghi.':''; }},{k:'nd',nhan:'Ghi chú (không bắt buộc)',dai:200},{k:'t',nhan:'Lúc',kieu:'luc'}],
    luu:async v=>{ await lam('chuyenVi',{ma:v.ma??=maMoi('-tay'),ma2:v.ma2??=maMoi('-tay'),tu:v.tu,den:v.den,tien:docTien(v.tien),nd:v.nd,t:v.t}); bao('Đã chuyển'); }});
}
function suaSk(s){
  const v={ten:'',tu:D.nay,den:cong(D.nay,3),tuGan:true,ganCu:!s,...(s||{}),tien:s&&s.tien?String(s.tien):''};
  bieu({ten:s?'Sửa sự kiện':'Tạo sự kiện',mo:s?'':'Ví dụ một chuyến đi, đám cưới, dịp Tết.',v,o:[{k:'ten',nhan:'Tên',ph:'Ví dụ: Đà Lạt tháng 1',dai:40},{k:'tu',nhan:'Từ ngày',kieu:'ngay'},{k:'den',nhan:'Đến hết ngày',kieu:'ngay'},{k:'tien',nhan:'Dự tính tiêu (không bắt buộc)',kieu:'tien',ph:'0'},
      {k:'tuGan',nhan:'Tự gắn mọi khoản chi trong những ngày này, trừ nhà ở và hóa đơn',kieu:'bat'},{k:'ganCu',nhan:'Gắn luôn các khoản đã có trong khoảng ngày này',kieu:'bat'}],
    luu:async v=>{ await lam('luuSuKien',{id:s?s.id:'',ten:v.ten,tu:v.tu,den:v.den,tien:docTien(v.tien),tuGan:v.tuGan,ganCu:v.ganCu}); bao('Đã lưu sự kiện'); },xoa:s?async()=>{ await lam('xoaSuKien',s.id); bao('Đã xóa sự kiện, các khoản vẫn còn'); }:null});
}
function gdQuy(n){
  bieu({ten:n.ten,v:{kieu:'gui',tien:'',nd:'',nhom:'',t:bayGio()},
    o:[{k:'kieu',nhan:'Việc cần ghi',kieu:'chon',ds:[['gui','Gửi vào'],['rut','Rút ra'],['tieu','Tiêu từ quỹ'],['lai','Tiền lãi']],goiY:v=>({gui:'Chuyển nội bộ, không tính là chi.',rut:'Chuyển nội bộ, không tính là thu.',tieu:'Tính là khoản chi.',lai:'Tính là khoản thu.'})[v.kieu]},{k:'tien',nhan:'Số tiền (đồng)',kieu:'tien',ph:'0'},{k:'nd',nhan:'Nội dung (không bắt buộc)'},
      {k:'nhom',nhan:'Nhóm',kieu:'chon',ds:[['','Tự xếp'],...D.nhom.filter(x=>x.loai==='chi').map(x=>[x.ten,x.ten])],hien:v=>v.kieu==='tieu'},{k:'t',nhan:'Lúc',kieu:'luc'}],
    luu:async v=>{ await lam('giaoDichQuy',{ma:v.ma??=maMoi('-tay'),id:n.id,kieu:v.kieu,tien:docTien(v.tien),nd:v.nd,nhom:v.nhom,t:v.t}); bao('Đã ghi'); }});
}
function moDatPin(mo){
  bieu({cho:true,ten:D.coPin?'Đổi mã PIN':'Đặt mã PIN',mo:mo||'Bạn chọn được bao lâu thì hỏi lại trong Cài đặt, Bảo mật. Đừng dùng mã PIN của ngân hàng.',v:{cu:'',moi:'',lai:''},
    o:[{k:'cu',nhan:'Mã PIN hiện tại',kieu:'pin',hien:()=>D.coPin},{k:'moi',nhan:'Mã PIN mới, 6 số',kieu:'pin'},{k:'lai',nhan:'Nhập lại mã mới',kieu:'pin'}],
    luu:async v=>{ if(!/^\d{6}$/.test(v.moi)) throw new Error('Mã PIN phải gồm 6 chữ số.'); if(v.moi!==v.lai) throw new Error('Hai lần nhập chưa giống nhau.'); phien=await goi('datPin',v.cu,v.moi); if(!M&&D.khoaSau) NHOP.dat(phien); await tai(); bao('Đã đặt mã PIN'); }});
}
function moDoiKhoa(){
  bieu({cho:true,ten:'Đổi mã bí mật',mo:'Mã cũ mất hiệu lực ngay. Sau đó bạn phải dán mã mới vào ô khoa trong các phím tắt trên iPhone, nếu không giao dịch mới sẽ không được ghi.',v:{ok:false},o:[{k:'ok',nhan:'Tôi sẽ cập nhật phím tắt ngay sau khi đổi',kieu:'bat'}],
    luu:async v=>{ if(!v.ok) throw new Error('Hãy đánh dấu vào ô xác nhận.'); const k=await goi('doiKhoa'); S.moC='Kết nối iPhone'; di('cai'); hienKhoa(k); setTimeout(()=>$('khoa').scrollIntoView({block:'center'}),50); bao('Đã đổi. Chép mã mới vào phím tắt.'); }});
}
function suaLuat(l={},tu){
  const v={loai:'chi',chu:'',nhom:'',bat:true,apDung:!l.id,...l,tu:l.tu?nhapTien(String(l.tu)):'',den:l.den?nhapTien(String(l.den)):'',nhan:(l.nhan||[]).join(', ')}; v.nhomC=v.loai==='chi'?v.nhom:''; v.nhomT=v.loai==='thu'?v.nhom:'';
  const khop=v=>{ const tk=v.chu.split(',').map(x=>kd(x).trim()).filter(Boolean), a=docTien(v.tu), z=docTien(v.den); if(!tk.length&&!a&&!z) return ''; const n=D.giaoDich.filter(g=>g.loai===v.loai&&(!a||g.tien>=a)&&(!z||g.tien<=z)&&(!tk.length||tk.some(t=>(' '+kd(g.nd+' '+g.cuaHang).replace(/[^a-z0-9]+/g,' ')).includes(' '+t)))).length; return `Khoảng ${n} giao dịch đã có khớp với luật này.`; };
  bieu({ten:l.id?'Sửa luật':'Luật tự xếp',mo:'Khoản mới khớp đủ các điều kiện dưới đây sẽ tự vào nhóm bạn chọn.',v,
    o:[{k:'loai',nhan:'Loại',kieu:'chon',ds:[['chi','Khoản chi'],['thu','Khoản thu']]},{k:'chu',nhan:'Nội dung hoặc nơi có chữ (nhiều chữ thì cách nhau bằng dấu phẩy)',ph:'Ví dụ: tran b, tiem nuoc',dai:300,goiY:khop},{k:'tu',nhan:'Từ số tiền (không bắt buộc)',kieu:'tien',ph:'0'},{k:'den',nhan:'Tới số tiền (không bắt buộc)',kieu:'tien',ph:'0'},
      {k:'nhomC',nhan:'Xếp vào',kieu:'chon',ds:nhomCua('chi').map(n=>[n,n]),hien:v=>v.loai==='chi'},{k:'nhomT',nhan:'Xếp vào',kieu:'chon',ds:nhomCua('thu').map(n=>[n,n]),hien:v=>v.loai==='thu'},oNhan(),
      {k:'apDung',nhan:'Xếp luôn các giao dịch cũ khớp luật, trừ khoản bạn đã tự chọn',kieu:'bat'},{k:'bat',nhan:'Đang dùng (bỏ chọn để tạm tắt)',kieu:'bat',hien:()=>!!l.id}],
    luu:async v=>{ await lam('luuLuat',{id:l.id||'',loai:v.loai,chu:v.chu,tu:docTien(v.tu),den:docTien(v.den),nhom:v.loai==='chi'?v.nhomC:v.nhomT,nhan:tachNhan(v.nhan),bat:v.bat,apDung:v.apDung}); bao('Đã lưu luật'); },
    xoa:l.id?async()=>{ await lam('xoaLuat',l.id); bao('Đã xóa luật'); }:null});
}

/* ---------- Hộp giao dịch ---------- */
let sauHop=null;
function hop(...c){ $('hop').replaceChildren(el('div',{class:'trongD'},...c)); if(!$('hop').open) $('hop').showModal(); $('hop').scrollTop=0; }
const dongHop = () => { if($('hop').open) $('hop').close(); };
$('hop').addEventListener('close',()=>{ if(!$('hop').open) $('hop').replaceChildren(); const f=sauHop; sauHop=null; if(f) f(); });
const nutDong = () => el('button',{class:'nut',chu:'Đóng',onclick:dongHop});
[$('hop'),$('bieu')].forEach(d=>d.addEventListener('click',e=>{ if(e.target===d&&d===$('hop')) d.close(); }));
async function lamHop(nut,loi,viec,chu='Đang lưu…'){ const cu=nut.textContent; nut.disabled=true; nut.textContent=chu; loi.hidden=true; try{ await viec(); return true; }catch(e){ loi.textContent=e.message; loi.hidden=false; nut.disabled=false; nut.textContent=cu; return false; } }
function mo(g){
  let nhom=g.nhom; const tay=g.id.endsWith('-tay')&&!g.goc, loi=el('div',{class:'loi',role:'alert',hidden:true}), nn=el('div',{class:'hang',role:'radiogroup','aria-label':'Nhóm'});
  const veN=()=>nn.replaceChildren(...[...new Set([...doanNhom(g,3),...nhomCua(g.loai)])].map(n=>el('button',{type:'button',class:'chip',role:'radio','aria-checked':String(n===nhom),onclick:()=>{ nhom=n; veN(); }},cham(n),n))); veN();
  const ghi=el('textarea',{rows:1,maxlength:300,placeholder:'Ví dụ: ăn trưa với Nam'}), nhan=el('input',{class:'nhapo',maxlength:120,autocomplete:'off',placeholder:'Ví dụ: Đà Lạt, làm video'}), nho=el('input',{type:'checkbox'}), soT=el('input',{class:'nhapo tien',inputmode:'text',autocomplete:'off'}), luc=el('input',{class:'nhapo',type:'datetime-local'});
  ghi.value=g.ghiChu; nhan.value=g.nhan.join(', '); nho.checked=!g.chung&&!/^chuyen (khoan|tien)|\bchuyen\b/.test(kd(g.nd)); soT.value=nhapTien(String(g.tien)); soT.oninput=()=>soT.value=nhapTien(soT.value); luc.value=g.t;
  const san=tatNhan().filter(n=>!g.nhan.includes(n)).slice(0,8), noi=D.giaoDich.filter(x=>khoaNoi(x)===khoaNoi(g)).length, anh=g.goc?D.giaoDich.filter(x=>x.goc===g.goc):[];
  const luu=el('button',{class:'nut sang',chu:'Lưu',onclick:()=>{ const sua=tay?{tien:docTien(soT.value),t:luc.value}:null; try{ if(sua){ kiemTien(sua.tien); kiemLuc(sua.t); } }catch(e){ loi.textContent=e.message; loi.hidden=false; return; } dongHop(); ngay('suaGiaoDich',[g.id,nhom===g.nhom?(timGd(g.id)||g).nhom:nhom,ghi.value,!g.chung&&nho.checked,sua,tachNhan(nhan.value)],'Đã lưu'); }});
  hop(el('div',{},el('div',{class:'to vua so',style:'margin:0 0 6px'},(g.loai==='thu'?'+':'')+(CHE?'•••••':soN(g.tien)),el('small',{chu:'đ'})),el('div',{class:'t1',chu:[g.cuaHang,g.nd].filter(Boolean).join(', ')||'(không có nội dung)'}),phu(g.t.slice(11)+', '+ngayDai(g.t)+(tenNguon(g.nguon)?', '+tenNguon(g.nguon):'')),phu(LY_DO[g.cach]||'')),
    anh.length?el('div',{},...anh.map(x=>el('div',{class:'h',style:'min-height:0;padding:8px 0'},el('span',{class:'t',chu:(x.id===g.id?'Phần này: ':'')+x.nhom+(x.ghiChu?', '+x.ghiChu:'')}),el('span',{class:'s so',chu:so(x.tien)})))):'',
    nn,tay?el('div',{class:'doi'},el('label',{class:'ten'},'Số tiền',soT),el('label',{class:'ten'},'Lúc',luc)):'',el('label',{class:'ten'},'Ghi chú',ghi),el('div',{style:'display:grid;gap:9px'},el('label',{class:'ten'},'Nhãn, cách nhau bằng dấu phẩy',nhan),san.length?el('div',{class:'hang'},...san.map(t=>el('button',{type:'button',class:'chip',chu:'#'+t,onclick:e=>{ const c=tachNhan(nhan.value); if(!c.includes(t)) c.push(t); nhan.value=c.join(', '); e.currentTarget.remove(); }}))):''),
    g.chung?(g.nhom===CHUA?phu('Thông báo không cho biết cửa hàng hay mục đích, nên lựa chọn này chỉ áp dụng cho khoản này. Lần sau ghi rõ khi chuyển, ví dụ “an trua”, để tự xếp nhóm.'):''):el('label',{class:'nho'},nho,el('span',{chu:'Nhớ nhóm này cho các giao dịch cùng nội dung'})),
    loi,el('div',{class:'doi nutluu'},el('button',{class:'nut',chu:'Hủy',onclick:dongHop}),luu),
    el('div',{style:'display:flex;flex-wrap:wrap;gap:4px 22px;justify-content:center'},noi>1?lk(`Xem ${noi} lần ở nơi này`,()=>{ dongHop(); di('noi',{noi:khoaNoi(g),k:S.k,kieu:TR==='hom'?null:S.kieu}); }):'',g.goc?lk('Gộp lại thành một khoản',()=>{ dongHop(); ngay('gopLai',[g.goc],'Đã gộp lại'); }):lk('Chia khoản này',()=>chia(g)),
      g.goc?'':lk('Xóa',()=>{ const du={...(timGd(g.id)||g)}; dongHop(); ngay('xoaGiaoDich',[g.id],'Đã xóa giao dịch','Hoàn tác',()=>ngay('khoiPhuc',[g.id],'Đã khôi phục',null,null,du)); },'do')));
}
function chia(g){
  const p=[{tien:'',nhom:g.nhom,ghi:''},{tien:'',nhom:CHUA,ghi:''}], o=el('div',{style:'display:grid;gap:14px'}), con=el('div',{'aria-live':'polite'}), ds=[CHUA,...nhomCua(g.loai)];
  const luu=el('button',{class:'nut sang',chu:'Chia',onclick:()=>{ dongHop(); ngay('chiaGiaoDich',[g.id,p.map((x,i)=>({tien:docTien(x.tien),nhom:x.nhom,ghiChu:x.ghi.replace(/\s+/g,' ').trim(),...(i?{ma:maMoi('-ch')}:{})}))],'Đã chia khoản này'); }});
  const tinh=()=>{ const l=g.tien-p.reduce((s,x)=>s+docTien(x.tien),0); con.textContent=l?(l>0?'Còn '+soN(l)+' đ chưa chia':'Đang chia thừa '+soN(-l)+' đ'):'Vừa đủ'; con.className=l?'vg':'phu'; luu.disabled=l!==0||p.some(x=>!docTien(x.tien)); };
  const veP=()=>{ o.replaceChildren(...p.map((x,i)=>{ const t=el('input',{class:'nhapo tien',inputmode:'text',placeholder:'Số tiền','aria-label':'Số tiền phần '+(i+1),autocomplete:'off'}), n=el('select',{class:'nhapo','aria-label':'Nhóm phần '+(i+1)},...ds.map(k=>el('option',{value:k,chu:k}))), c=el('input',{class:'nhapo',maxlength:300,placeholder:'Ghi chú','aria-label':'Ghi chú phần '+(i+1),autocomplete:'off'});
      t.value=x.tien; n.value=x.nhom; c.value=x.ghi; t.oninput=()=>{ t.value=x.tien=nhapTien(t.value); tinh(); }; t.onfocus=()=>{ const l=g.tien-p.reduce((s,y)=>s+(y===x?0:docTien(y.tien)),0); if(!x.tien&&l>0&&l<g.tien){ t.value=x.tien=nhapTien(String(l)); tinh(); t.select(); } }; n.onchange=()=>x.nhom=n.value; c.oninput=()=>x.ghi=c.value;
      return el('div',{class:'phanC'},t,n,el('button',{class:'nut tron',style:'width:40px;min-height:40px','aria-label':'Bỏ phần '+(i+1),disabled:p.length<3,onclick:()=>{ p.splice(i,1); veP(); }},ic('bo')),c); }),p.length<8?el('button',{class:'chip vien',style:'justify-self:start',chu:'Thêm phần',onclick:()=>{ p.push({tien:'',nhom:CHUA,ghi:''}); veP(); }}):''); tinh(); };
  veP(); hop(el('div',{},el('h2',{chu:'Chia '+soN(g.tien)+' đ'}),phu(tenGd(g)+'. Tổng các phần phải bằng đúng số tiền này.')),o,con,el('div',{class:'doi nutluu'},el('button',{class:'nut',chu:'Hủy',onclick:dongHop}),luu));
}

/* ---------- Xem nhanh: khoản chưa có nhóm thì chọn, khoản app tự xếp thì vuốt để duyệt ---------- */
function moXep(){
  const ds=canDuyet().map(g=>({...g})), tong=ds.length; if(!tong) return bao('Mọi khoản đã xem xong.'); let i=0, het=false, sua1=false; const daXep=new Map();
  sauHop=()=>{ if(daXep.size&&D) bao(`Đã xem ${daXep.size} khoản`); };
  const veX=()=>{
    while(i<tong&&daXep.get(ds[i].id)==='nho') i++;
    if(i>=tong) return dongHop();
    const g=ds[i], quen=g.nhom!==CHUA&&!sua1, nn=doanNhom(g,6), tat=nhomCua(g.loai), nho=el('input',{type:'checkbox'});
    const ke=()=>{ i++; het=sua1=false; veX(); };
    const chon=n=>{ ngay('xepNhieu',[[n?{id:g.id,nhom:n,nho:nho.checked}:{id:g.id}]]); daXep.set(g.id,n||g.nhom); if(n&&nho.checked){ const k=khoaNoi(g); ds.slice(i+1).forEach(x=>{ if(x.loai===g.loai&&khoaNoi(x)===k) daXep.set(x.id,'nho'); }); } ke(); };
    const the=el('div',{class:'theX'+(quen?' keo':'')},el('div',{class:'to vua so',style:'margin:0 0 8px'},(g.loai==='thu'?'+':'')+(CHE?'•••••':soN(g.tien)),el('small',{chu:'đ'})),el('div',{class:'t1',style:'font-size:1.13rem',chu:tenGd(g)}),phu(g.t.slice(11)+', '+ngayDai(g.t)+(nguonPhu(g)?', '+nguonPhu(g):'')),quen?el('div',{class:'dungN'},oIc(g.nhom),el('span',{},el('b',{chu:g.nhom}),phu(LY_DO[g.cach]||'App tự xếp'))):'');
    if(quen) vuot(the,()=>chon(),()=>{ sua1=true; veX(); });
    hop(el('div',{class:'dauM g',style:'margin:0'},el('h2',{chu:quen?'Xếp vậy đúng chưa?':'Chọn nhóm'}),el('span',{class:'phu',chu:`${i+1} trên ${tong}`})),thanh(i/tong),the,
      quen?el('div',{class:'doi'},el('button',{class:'nut',chu:'Đổi nhóm',onclick:()=>{ sua1=true; veX(); }}),el('button',{class:'nut sang',chu:'Đúng rồi',onclick:()=>chon()})):el('div',{class:'nhomX'},...(het?tat:nn).map((n,j)=>el('button',{class:j||het?'':'dau',onclick:()=>chon(n)},oIc(n),n))),
      quen?(camUng.matches?phu('Vuốt phải nếu đúng, vuốt trái để đổi nhóm.',{style:'text-align:center'}):''):g.chung?'':el('label',{class:'nho'},nho,el('span',{chu:'Lần sau cùng nội dung thì tự xếp như vậy'})),
      el('div',{class:'hang',style:'justify-content:space-between'},el('button',{class:'chip luiX','aria-label':'Quay lại',disabled:!i&&!sua1,onclick:()=>{ if(sua1) sua1=false; else i--; het=false; veX(); }},ic('lui')),!quen&&!het&&tat.length>nn.length?el('button',{class:'chip',chu:'Nhóm khác',onclick:()=>{ het=true; veX(); }}):'',el('button',{class:'chip',chu:'Để sau',onclick:()=>{ i++; het=sua1=false; veX(); }}),el('button',{class:'chip',chu:'Xong',onclick:dongHop})));
  }; veX();
}
/* Vuốt ngang một thẻ. Chỉ bắt đầu khi ngón tay đi ngang rõ ràng, để không cản việc cuộn dọc. */
function vuot(e,phai,trai){
  let x0=0,y0=0,dx=0,keo=false,id=null; const dat=(x,c)=>{ e.style.transition=c?'transform .16s ease-out,opacity .16s':'none'; e.style.transform=x?`translateX(${x}px) rotate(${x/28}deg)`:''; e.dataset.huong=x>70?'phai':x<-70?'trai':''; };
  e.addEventListener('pointerdown',v=>{ if(v.pointerType==='mouse'&&v.button) return; x0=v.clientX; y0=v.clientY; dx=0; keo=false; id=v.pointerId; });
  e.addEventListener('pointermove',v=>{ if(id!==v.pointerId) return; dx=v.clientX-x0; if(!keo){ if(Math.abs(dx)<10) return; if(Math.abs(v.clientY-y0)>Math.abs(dx)){ id=null; return; } keo=true; try{ e.setPointerCapture(id); }catch(x){} } dat(dx); });
  const tha=v=>{ if(id!==v.pointerId) return; id=null; if(!keo) return; const f=v.type==='pointerup'&&(dx>90?phai:dx<-90?trai:null); if(!f) return dat(0,true); dat(dx>0?innerWidth:-innerWidth,true); e.style.opacity=0; setTimeout(()=>{ if(e.isConnected) f(); },150); };
  e.addEventListener('pointerup',tha); e.addEventListener('pointercancel',tha);
}

/* ---------- Tìm trong mọi thời gian ---------- */
function moTim(dau=''){
  const o=el('input',{class:'nhapo',type:'search',placeholder:'Nơi chi, ghi chú, nhóm, số tiền','aria-label':'Tìm giao dịch',autocomplete:'off'}), ra=el('div',{style:'min-height:46vh'});
  const tim=()=>{ const q=kd(o.value.trim()), sN=q.replace(/[.\s]/g,''); if(!q){ ra.replaceChildren(phu('Gõ không dấu cũng tìm được. Gõ # để tìm theo nhãn, hoặc gõ số tiền.')); return; }
    const xs=moiTruoc(D.giaoDich.filter(g=>q[0]==='#'?g.nhan.some(n=>kd(n).startsWith(q.slice(1))):kd([g.nd,g.ghiChu,g.nhom,g.cuaHang,g.nhan.join(' '),tenNguon(g.nguon)].join(' ')).includes(q)||(/^\d{3,}$/.test(sN)&&String(g.tien).startsWith(sN)))), chi=tongCua(xs,'chi');
    ra.replaceChildren(phu(xs.length?`${xs.length} khoản`+(chi?', đã tiêu '+so(chi):''):'Không tìm thấy. Thử một chữ ngắn hơn.'),...xs.slice(0,60).map(g=>hangGd2(g)),xs.length>60?phu('Đang hiện 60 khoản mới nhất. Gõ thêm chữ để thu hẹp.',{style:'margin-top:12px'}):''); };
  const hangGd2=g=>{ const c=S.chon; S.chon=null; const h=hangGd(g,true); S.chon=c; h.onclick=()=>{ dongHop(); setTimeout(()=>mo(g)); }; return h; };
  o.value=dau; o.oninput=tim; hop(el('div',{class:'dauM g',style:'margin:0;gap:10px'},o,el('button',{class:'nut tron',style:'flex:none','aria-label':'Đóng',onclick:dongHop},ic('bo'))),ra); tim(); o.focus();
}

/* ---------- Khóa và tự làm mới ---------- */
async function khoaMan(tay){
  // Còn việc chưa lưu xong thì gửi nốt bằng phiên cũ rồi mới đóng phiên.
  if(choGui.length){ phienCu=phien||phienCu; choKhoa=tay===true; } else if(tay===true) goiMay('goiHam',phien,'khoaLai',[phien],true).catch(()=>{});
  sauHop=null; phien=''; NHOP.dat(''); D=null; DS=''; SD=null; CT=null; Object.assign(S,{k:0,xem:'ds',nhom:null,nguon:null,nhan:null,noi:null,ngay:null,chon:null,thang:null,ngayT:null,bang:false}); DB_NHO=null; BQ=null; DAU=''; DB={...DB0}; TR='hom'; clearTimeout(henK); clearTimeout(henN);
  ['hop','bieu'].forEach(i=>$(i).open&&$(i).close()); ['trang','hop','bieuO','bieuMo','bieuTen','bieuLoi','mach','bao'].forEach(i=>$(i).replaceChildren()); $('bieu').firstElementChild.onsubmit=null; $('bieuXoa').onclick=null;
  anPhim();
  $('mach').hidden=$('bao').hidden=true; $('app').hidden=true; $('man').hidden=false; $('manLoi').textContent=''; $('pin').value='';
  let k={pin:true}; if(M){ const cho=canCat(); if(cho.length) M.ghiBan({cho}); else M.xoaBan(); k=await M.docKhoa()||k; if(!k.mat&&!k.pin) k.pin=true; }
  const mat=!!(M&&k.mat); $('manMat').hidden=!mat; if(mat) $('manMat').textContent='Mở bằng '+M.tenMat; ['manNhan','pin','manMo'].forEach(i=>$(i).hidden=!k.pin); $('manMo').classList.toggle('sang',!mat);
  if(mat) $('manMat').focus(); else $('pin').focus();
}
function moMan(r){ const o=JSON.parse(r); phien=o.phien; cham0=Date.now(); $('pin').value=''; $('man').hidden=true; $('app').hidden=false; troLai(); veDau(); nhan(o.dl); if(!M&&D.khoaSau) NHOP.dat(phien); }
async function thuMo(nut,chu,viec){ if(nut.disabled) return; const cu=nut.textContent; nut.disabled=true; nut.textContent=chu; $('manLoi').textContent='';
  const lan=LAN; try{ moMan(await viec()); if(lan!==LAN&&!choGui.length) tai(true); }catch(x){ if($('man').hidden&&!D) $('man').hidden=false; $('manLoi').textContent=x.name==='NotAllowedError'?'Chưa xác nhận được. Bấm để thử lại.':x.message; $('pin').value=''; if($('manMat').hidden) $('pin').focus(); } finally{ nut.disabled=false; nut.textContent=cu; } }
$('man').onsubmit=e=>{ e.preventDefault(); const p=$('pin').value; if(p.length===6) thuMo($('manMo'),'Đang mở…',()=>goiMay('moVaLay',p)); };
$('manMat').onclick=()=>thuMo($('manMat'),'Đang mở…',()=>M.moMat());
$('pin').oninput=e=>{ e.target.value=e.target.value.replace(/\D/g,''); if(e.target.value.length===6) $('man').requestSubmit(); };
/* Mở lại đúng trang đang xem dở, kể cả khi iPhone đã tắt app để lấy bộ nhớ. */
let choY=0; function troLai(){ try{ const c=JSON.parse(localStorage.getItem('cho')); if(!c||Date.now()-c.t>864e5||!TEN_TR[c.tr]||c.tr==='noi') return; TR=c.tr; Object.assign(S,{xem:c.xem||'ds',k:c.k||0,kieu:c.kieu||null}); choY=c.y||0; if(choY) requestAnimationFrame(()=>cuon(choY)); }catch(e){} }
const ranh = () => D&&!document.hidden&&!$('hop').open&&!$('bieu').open&&!choGui.length;
const qua = () => D&&coKhoa()&&D.khoaSau>=0&&Date.now()-cham0>(D.khoaSau?D.khoaSau*60000:300000);
document.addEventListener('visibilitychange',()=>{ document.body.classList.toggle('an',document.hidden);
  if(document.hidden){ anLuc=Date.now(); nhoCho(); if(M&&D) M.ghiKhoa({cuoi:Date.now()}); return; }
  if(qua()||(D&&coKhoa()&&D.khoaSau===0&&Date.now()-anLuc>60000)) return khoaMan(); cham0=Date.now(); if(ranh()&&Date.now()-anLuc>5000) tai(true,true); });
addEventListener('pagehide',()=>{ nhoCho(); });
if(!M) addEventListener('beforeunload',e=>{ if(choGui.length){ e.preventDefault(); e.returnValue=''; } }); // Trang web không cất được việc đang chờ, nên hỏi trước khi đóng.
['pointerdown','keydown'].forEach(k=>addEventListener(k,()=>cham0=Date.now(),true));
setInterval(()=>{ if(qua()) khoaMan(); },10000);
setInterval(()=>{ if(ranh()&&!S.chon) tai(true); },60000);
addEventListener('keydown',e=>{ if(e.key==='/'&&D&&!$('hop').open&&!$('bieu').open&&!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)){ e.preventDefault(); moTim(); } });
let rongCu=innerWidth, henR; addEventListener('resize',()=>{ clearTimeout(henR); henR=setTimeout(()=>{ if(innerWidth!==rongCu){ rongCu=innerWidth; ve(); } },200); });
/* Trên iPhone, khi mở từ màn hình chính: nếu trang phủ cả chỗ đồng hồ thì chừa chỗ cho nó. Nếu không thì để nguyên. */
function chuaCho(){
  const ip=/iPhone/.test(navigator.userAgent), app=ip&&(navigator.standalone===true||matchMedia('(display-mode: standalone)').matches), kin=ip&&innerHeight>innerWidth&&screen.height-innerHeight<20, g=document.documentElement.style;
  g.setProperty('--dinh',(kin?screen.height>=852?59:screen.height>=812?47:20:0)+'px'); g.setProperty('--day',app||kin?'14px':'0px');
}
chuaCho(); addEventListener('resize',chuaCho);
/* Mở app: có bản sao thì hiện ngay rồi làm mới ngầm; quá hạn thì xóa bản sao và hỏi khóa. */
(async()=>{
  veDau(); if(!M) return tai();
  const k=await M.docKhoa().catch(()=>null);
  const b=k&&await M.docBan().catch(()=>null);
  choGui=(b&&b.cho||[]).filter(v=>Date.now()-v.luc<25*864e5).map(v=>({...v,nen:true}));
  if(k&&(k.pin||k.mat)&&k.sau>=0&&(!k.sau||Date.now()-(k.cuoi||0)>k.sau*60000)) return khoaMan();
  if(!b||!b.dl){ troLai(); veDau(); return tai(false); }
  // Lần trước app bị tắt khi chưa lưu xong: hiện lại và lưu nốt.
  try{ troLai(); veDau(); docDL(b.dl); CHE=D.cai.che; veDau(); ve(); if(choY) cuon(choY); }catch(e){ D=null; DS=''; choGui=[]; return tai(); }
  M.ghiKhoa({cuoi:Date.now()}); if(choGui.length) await chayHang(); if(!D) return;
  const lan=LAN;
  try{ const s=await goi2(false,'layDuLieu',[]); if(lan===LAN) nhan(s,true); }catch(e){ if(D) bao(navigator.onLine===false?'Không có mạng, đang xem số liệu lần trước':'Chưa cập nhật được: '+e.message); }
})();
