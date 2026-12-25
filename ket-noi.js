/* App có hai kiểu sổ. Sổ trên máy (mặc định): mọi thứ nằm trong máy, phần này ở so-rieng.js. Sổ trên máy chủ: máy đã ghép bằng mã, dùng đường nối bên dưới.
   Kết nối app với Google Apps Script. Mỗi yêu cầu và câu trả lời đều được mã hóa AES-256 rồi ký HMAC-SHA256 bằng khóa riêng của máy.
   Khóa nằm trong IndexedDB dưới dạng không đọc ra được, kể cả bằng mã của trang.
   Bản sao số liệu trên máy (nếu bật) được mã hóa AES-256-GCM và bị xóa ngay khi app khóa. */
window.LA_APP = true;
(() => {
  const mo = () => new Promise((ok, loi) => { const r = indexedDB.open('so-chi-tieu', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => ok(r.result); r.onerror = () => loi(new Error('Máy này đang chặn bộ nhớ của trang.')); });
  const kho = async (kieu, viec) => { const db = await mo(); return new Promise((ok, loi) => { const t = db.transaction('k', kieu), r = viec(t.objectStore('k')); t.oncomplete = () => { db.close(); ok(r.result); }; t.onerror = () => loi(t.error); }); };
  const cong = id => 'https://script.google.com/macros/s/' + id + '/exec';
  const hex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');
  const $ = id => document.getElementById(id);
  let may = null, cho = null, khoaAes = null, caiDat = null, vaoRi = null;
  if (!HTMLFormElement.prototype.requestSubmit) HTMLFormElement.prototype.requestSubmit = function () { if (this.checkValidity()) this.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })); }; // iPhone trước iOS 16.
  const chu = s => new TextEncoder().encode(s), b64 = a => { a = new Uint8Array(a); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s); };
  const giai64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const ky = async s => new Uint8Array(await crypto.subtle.sign('HMAC', may.khoa, chu(s)));
  const aes = async () => khoaAes || (khoaAes = await crypto.subtle.importKey('raw', await ky('sct-ma-v1'), 'AES-CTR', false, ['encrypt', 'decrypt']));

  async function gui(id, o) {
    let r;
    try { r = await fetch(cong(id), { method: 'POST', body: JSON.stringify(o), credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' }); }
    catch (e) { throw new Error(navigator.onLine === false ? 'Máy đang không có mạng.' : 'Không nối được tới máy chủ Google.'); }
    try { return JSON.parse(await r.text()); } catch (e) { throw new Error('Máy chủ Google đang bận. Thử lại sau ít giây.'); }
  }

  /* Link mời có dạng …/#SCT1…. Phần sau dấu # không bao giờ được gửi đi khi mở trang. */
  const LINK = (location.hash.match(/^#(SCT1\.[\w-]{40,140}\.[0-9a-f]{64})$/) || [])[1] || '', boLink = () => { if (location.hash.startsWith('#SCT1')) history.replaceState(null, '', location.pathname); };
  /* Google đưa về app với thẻ ra vào ở sau dấu #. Lấy ra rồi xóa khỏi thanh địa chỉ ngay. */
  let VE = /(?:^#|&)state=[0-9a-f]{32}(?:&|$)/.test(location.hash) ? location.hash : ''; if (VE) history.replaceState(null, '', location.pathname);
  const laIos = /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1), trongAppKhac = /Zalo|FBAN|FBAV|FB_IAB|Instagram|Line\//i.test(navigator.userAgent);
  const chep = async s => { try { await navigator.clipboard.writeText(s); $('ghepLoi').textContent = 'Đã chép.'; } catch (e) { $('ghepLoi').textContent = 'Máy không cho chép. Hãy chép link ở thanh địa chỉ.'; } };

  /* ---------- Sổ trên máy ---------- */
  const HIEN = ['Dau', 'Cho', 'Mk', 'Cai', 'Ngoai', 'Nhap'], man = k => { $('app').hidden = true; $('man').hidden = true; $('ghep').hidden = false; HIEN.forEach(x => { $('ghep' + x).hidden = x !== k; }); };
  const xongMan = () => { $('ghep').hidden = true; $('app').hidden = false; $('ghepLoi').textContent = ''; };
  const taiRieng = () => vaoRi || (vaoRi = new Promise((ok, loi) => { const s = document.createElement('script'); s.src = 'so-rieng.js'; s.onload = () => ok(window.RIENG); s.onerror = () => { vaoRi = null; loi(new Error('Chưa tải được app. Kiểm tra mạng rồi thử lại.')); }; document.head.append(s); }));
  const batRieng = r => { window.RI = r; window.APP_MAY.ghiBan = o => (o.cho ? ghiBan({ cho: o.cho }) : xoaBan()).catch(() => {}); r.khiDoi = () => window.riDoi && window.riDoi(); };
  /** Vừa đăng nhập xong: lấy sổ từ Google Drive về, hoặc đưa sổ trên máy lên. */
  async function tuGoogle(r, co) {
    const v = VE; VE = ''; if (!co) { man('Cho'); $('ghepChoT').textContent = 'Đang mở sổ của bạn trong Google Drive…'; }
    try { const k = await r.nhanVeGoogle(v); if (k.loi) throw new Error(k.loi); if (co) { r.sauDangNhap(k).then(() => window.riVe && window.riVe(k.viec)).catch(e => window.bao && window.bao(e.message)); return true; }
      for (let mk; ;) try { await r.dongBo({ moi: true, nem: true, mk }); return true; } catch (e) { if (e.ma !== 'MK' && e.ma !== 'MK_SAI') throw e; man('Mk'); $('ghepLoi').textContent = e.ma === 'MK_SAI' ? e.message : ''; mk = await new Promise(ok => { $('ghepMkO').value = ''; $('ghepMkO').focus(); $('ghep').onsubmit = x => { x.preventDefault(); if ($('ghepMkO').value) ok($('ghepMkO').value); }; }); man('Cho'); $('ghepChoT').textContent = 'Đang mở khóa bản sao lưu…'; }
    } catch (e) { if (co) { setTimeout(() => window.bao && window.bao(e.message), 900); return true; } $('ghepLoi').textContent = e.message; return false; }
  }
  /** Trả về true nếu máy này dùng sổ trên máy và đã mở được. */
  async function vaoSo() {
    const co = !!await kho('readonly', s => s.get('so')); if (!co && !VE) return false;
    const r = await taiRieng(); if (co) await r.nap(); if (VE && !await tuGoogle(r, co)) return false; batRieng(r); r.khoiDong(); return true;
  }
  /** Màn hình đầu tiên: một nút là dùng được ngay. */
  function batDau() {
    if (cho) return cho;
    if (!$('ghepLoi').textContent) $('ghepLoi').textContent = '';
    man(trongAppKhac ? 'Ngoai' : laIos && !navigator.standalone && !$('ghepLoi').textContent ? 'Cai' : 'Dau'); $('ghepCaiMa').hidden = true; $('ghepChep').hidden = true;
    $('ghepChep2').onclick = () => chep(location.href); $('ghepLuon').onclick = () => man('Dau');
    return cho = new Promise(ok => {
      const chay = (nut, chu, f) => async () => { const cu = nut.textContent; nut.disabled = true; nut.textContent = chu; $('ghepLoi').textContent = ''; try { await f(); } catch (e) { $('ghepLoi').textContent = e.message; } nut.disabled = false; nut.textContent = cu; };
      $('ghepMoi').onclick = chay($('ghepMoi'), 'Đang mở…', async () => { const r = await taiRieng(); await r.taoMoi(); await r.nap(true); batRieng(r); xongMan(); cho = null; ok(); });
      $('ghepGg').onclick = chay($('ghepGg'), 'Đang mở Google…', async () => { const r = await taiRieng(); r.dangNhap(); await new Promise(x => setTimeout(x, 6000)); });
      $('ghepCo').onclick = () => { cho = null; ghep(true).then(ok); };
    });
  }

  /* Màn hình ghép máy: hiện một lần, khi máy chưa có khóa. */
  function ghep(nhapTay) {
    if (cho) return cho;
    $('app').hidden = true; $('man').hidden = true; $('ghep').hidden = false;
    const coLink = LINK && !nhapTay, kieu = coLink && trongAppKhac ? 'Ngoai' : coLink && laIos && !navigator.standalone ? 'Cai' : 'Nhap';
    const hien = man; hien(kieu); $('ghepCaiMa').hidden = $('ghepChep').hidden = false;
    $('ghepMh').hidden = !(laIos && !navigator.standalone && !coLink);
    // iPhone: bỏ tệp khai báo app để màn hình chính nhớ nguyên link này, mở app ra là tự ghép.
    if (kieu === 'Cai') document.querySelectorAll('link[rel=manifest]').forEach(x => x.remove());
    $('ghepChep').onclick = () => chep(LINK); $('ghepChep2').onclick = () => chep(location.href);
    $('ghepLuon').onclick = () => { hien('Nhap'); $('ghepMa').value = LINK; $('ghep').requestSubmit(); };
    return cho = new Promise(ok => {
      const o = $('ghepMa'), loi = $('ghepLoi'), nut = $('ghepNut');
      $('ghepDan').onclick = async () => { try { o.value = (await navigator.clipboard.readText()).trim(); loi.textContent = ''; } catch (e) { loi.textContent = 'Hãy giữ vào ô bên trên rồi chọn Dán.'; o.focus(); } };
      $('ghep').onsubmit = async e => {
        e.preventDefault(); const m = o.value.trim().replace(/^.*#(?=SCT1\.)/, '').match(/^SCT1\.([\w-]{40,140})\.([0-9a-f]{64})$/);
        if (!m) { loi.textContent = 'Mã chưa đúng. Hãy chép lại cả link hoặc cả mã.'; return; }
        nut.disabled = true; nut.textContent = 'Đang ghép…'; loi.textContent = '';
        try {
          const ten = /iPhone/.test(navigator.userAgent) ? 'iPhone' : /iPad/.test(navigator.userAgent) ? 'iPad' : /Android/.test(navigator.userAgent) ? 'Điện thoại Android' : /Windows/.test(navigator.userAgent) ? 'Máy tính Windows' : /Mac/.test(navigator.userAgent) ? 'Máy Mac' : 'Máy tính';
          const r = await gui(m[1], { app: 1, ghep: m[2], ten });
          if (!r.ok) throw new Error(r.loi);
          const khoa = await crypto.subtle.importKey('raw', new TextEncoder().encode(r.khoa), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
          may = { may: r.may, cong: m[1], khoa, dau: m[2].slice(0, 8) }; khoaAes = null; await kho('readwrite', s => s.put(may, 'may'));
          if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
          boLink(); o.value = ''; $('ghep').hidden = true; $('app').hidden = false; cho = null; ok();
        } catch (x) { loi.textContent = x.message; } finally { nut.disabled = false; nut.textContent = 'Kết nối'; }
      };
      if (coLink && kieu === 'Nhap') { o.value = LINK; $('ghep').requestSubmit(); }
    });
  }

  let mo1 = null, daNgat = false;
  const layMay = async () => { if (!may) { may = await kho('readonly', s => s.get('may')); khoaAes = null; } return may; };
  async function goi(ham, a, lan = 0, san) {
    if (daNgat) throw new Error('Máy này chưa được ghép.'); // Vừa bị ngắt: không cất lại số liệu, không gửi việc của sổ cũ sang sổ mới. Ghép xong thì trang tự nạp lại.
    if (window.RI) return window.RI.goi(ham, a, san);
    if (!await layMay()) {
      if (LINK) await ghep(); else { if (!mo1) mo1 = vaoSo().then(async x => { if (!x) await batDau(); else if (!$('ghep').hidden) xongMan(); }).finally(() => { mo1 = null; }); await mo1; }
      if (window.RI) return window.RI.goi(ham, a, san);
    } else if (LINK && location.hash.startsWith('#SCT1')) { boLink(); if (may.dau !== LINK.split('.')[2].slice(0, 8)) setTimeout(() => window.bao && window.bao('Máy này đã ghép với một sổ rồi. Hãy mở link trên máy của người được mời.'), 1500); }
    const { t, n } = san || { t: Date.now(), n: hex(16) }, k = await aes(), dem = async c => ({ name: 'AES-CTR', length: 128, counter: (await ky('iv|' + t + '|' + n + '|' + c)).slice(0, 16) });
    const nd = b64(await crypto.subtle.encrypt(await dem('q'), k, chu(JSON.stringify({ ham, a }))));
    let r;
    try {
      r = await gui(may.cong, { app: 2, may: may.may, t, n, nd, ky: b64(await ky(t + '|' + n + '|' + nd)), ...(window.DecompressionStream ? {} : { kn: 1 }) });
      if (r.m) {
        if (r.ky !== b64(await ky('r|' + n + '|' + r.m))) throw new Error('Câu trả lời đã bị thay đổi trên đường truyền.');
        const nen = await crypto.subtle.decrypt(await dem('r'), k, giai64(r.m));
        r = JSON.parse(new Uint8Array(nen)[0] === 123 ? new TextDecoder().decode(nen) : await new Response(new Blob([nen]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
      } else if (r.ok) throw new Error('Câu trả lời không được mã hóa.');
    }
    catch (e) { if (!lan && navigator.onLine !== false && ham === 'goiHam' && /^lay/.test(a[1])) { await new Promise(x => setTimeout(x, 1500)); return goi(ham, a, 1, san && null); } throw e; }
    if (r.ok) return r.kq;
    if (r.loi === 'MAY_LA') { may = null; daNgat = true; await hangBan.catch(() => {}); await kho('readwrite', s => { ['ban', 'kb', 'khoa', 'ai', 'ai-k'].forEach(x => s.delete(x)); return s.delete('may'); }); ghep(true).then(() => location.reload()); $('ghepLoi').textContent = 'Máy này đã bị ngắt. Muốn dùng tiếp thì ghép lại.'; throw new Error('Máy này chưa được ghép.'); }
    throw new Error(r.loi);
  }

  /* ---------- Bản sao đã mã hóa để mở nhanh ---------- */
  const giuBan = () => { try { return localStorage.getItem('giu-ban') !== '0'; } catch (e) { return true; } };
  /* Ghi và xóa bản sao phải đúng thứ tự: lượt ghi trước đó không được đè lên sau khi app đã khóa hoặc đã bị ngắt. */
  let hangBan = Promise.resolve(); const noiBan = f => hangBan = hangBan.then(f, f);
  const xoaBan0 = () => kho('readwrite', s => { s.delete('kb'); return s.delete('ban'); }).catch(() => {}), xoaBan = () => noiBan(xoaBan0), ghiBan = o => noiBan(() => ghiBan0(o));
  async function ghiBan0(o) {
    if (daNgat) return; const k = await docKhoa(); if (!giuBan()) return xoaBan0(); if (k && (k.pin || k.mat) && k.sau === 0) { if (!o.cho) return xoaBan0(); o = { cho: o.cho }; }
    let kb = await kho('readonly', s => s.get('kb')); if (!kb) { kb = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); await kho('readwrite', s => s.put(kb, 'kb')); }
    const iv = crypto.getRandomValues(new Uint8Array(12)), ma = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, kb, chu(JSON.stringify(o)));
    await kho('readwrite', s => s.put({ iv, ma }, 'ban'));
  }
  async function docBan() {
    if (!giuBan() || (!await layMay() && !await kho('readonly', s => s.get('so')))) return null;
    const [b, kb] = await Promise.all(['ban', 'kb'].map(x => kho('readonly', s => s.get(x)))); if (!b || !kb) return null;
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.iv }, kb, b.ma)));
  }
  const docKhoa = () => kho('readonly', s => s.get('khoa'));
  const ghiKhoa = o => kho('readwrite', s => { const r = s.get('khoa'); r.onsuccess = () => s.put({ cuoi: Date.now(), ...(r.result || {}), ...o }, 'khoa'); return r; }); // Đọc và ghi trong cùng một lượt, để hai lần ghi sát nhau không đè nhau.

  /* ---------- Face ID, vân tay, Windows Hello ---------- */
  const ua = navigator.userAgent, tenMat = /iPhone/.test(ua) ? 'Face ID' : /iPad|Mac/.test(ua) ? 'Touch ID' : /Windows/.test(ua) ? 'Windows Hello' : 'vân tay hoặc khuôn mặt';
  const u64 = a => b64(a).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''), tuU64 = s => giai64(s.replace(/-/g, '+').replace(/_/g, '/'));
  const thach = () => { const san = { t: Date.now(), n: hex(16) }; return [san, chu(san.t + '|' + san.n)]; };
  async function batMat(phien) {
    const [san, challenge] = thach();
    const c = await navigator.credentials.create({ publicKey: { challenge, rp: { name: 'Sổ chi tiêu', id: location.hostname }, user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'Sổ chi tiêu', displayName: 'Sổ chi tiêu' }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000, attestation: 'none' } });
    const r = c.response, kq = await goi('goiHam', [phien, 'batMat', [{ id: c.id, khoa: b64(r.getPublicKey()), alg: r.getPublicKeyAlgorithm(), cd: b64(r.clientDataJSON) }], false], 0, san);
    await ghiKhoa({ mat: true, idMat: c.id }); return kq;
  }
  async function moMat() {
    const k = await docKhoa(), [san, challenge] = thach();
    if (!k || !k.idMat) throw new Error('Máy này chưa bật ' + tenMat + '. Hãy nhập mã PIN.');
    const c = await navigator.credentials.get({ publicKey: { challenge, rpId: location.hostname, allowCredentials: [{ type: 'public-key', id: tuU64(k.idMat), transports: ['internal'] }], userVerification: 'required', timeout: 60000 } }), r = c.response;
    return goi('moMat', [{ id: c.id, ad: b64(r.authenticatorData), cd: b64(r.clientDataJSON), sg: b64(r.signature) }], 0, san);
  }
  window.APP_MAY = { docBan, ghiBan: o => ghiBan(o).catch(() => {}), xoaBan, docKhoa, ghiKhoa: o => ghiKhoa(o).catch(() => {}), giuBan, datGiu: v => { try { localStorage.setItem('giu-ban', v ? '1' : '0'); } catch (e) {} if (!v) xoaBan(); }, batMat, moMat, tenMat, coMat: false, coCai: () => !!caiDat, caiApp: async () => { const c = caiDat; if (!c) return; caiDat = null; c.prompt(); await c.userChoice.catch(() => {}); if (window.ve) window.ve(); } };
  // Android và máy tính: trình duyệt cho phép cài thì hiện một bước "Đưa app ra màn hình chính".
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); caiDat = e; if (window.ve) window.ve(); });
  if (window.PublicKeyCredential && PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable) PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().then(x => { window.APP_MAY.coMat = x; }).catch(() => {});

  /* Đóng vai google.script để dùng lại nguyên giao diện của trang web. */
  const chay = (ok, loi) => new Proxy({}, { get: (_, k) => k === 'withSuccessHandler' ? f => chay(f, loi) : k === 'withFailureHandler' ? f => chay(ok, f) : (...a) => { goi(k, a).then(ok, loi); } });
  window.google = { script: { run: chay(() => {}, () => {}), history: { push: (_, __, h) => { if (location.hash.slice(1) !== h) history.pushState(null, '', '#' + h); }, setChangeHandler: f => addEventListener('popstate', () => f({ location: { hash: location.hash.slice(1) } })) } } };
  window.APP_NOI = { kho, b64, giai64, hex };
  if (location.hash && !LINK) history.replaceState(null, '', location.pathname);
  // iPhone mở từ màn hình chính: chừa chỗ cho đồng hồ và lớp mờ của iOS, giữ trang luôn cao bằng màn hình.
  if (navigator.standalone === true && /iPhone/.test(navigator.userAgent)) {
    // iOS hay báo khung trang thấp hơn màn hình đúng bằng phần đồng hồ, làm thanh dưới bị hở. Lấy thẳng chiều cao màn hình.
    const g = document.documentElement, cao = () => { const a = Math.max(screen.width, screen.height), b = Math.min(screen.width, screen.height); g.style.setProperty('--cao', (matchMedia('(orientation:landscape)').matches ? b : a) + 'px'); };
    g.classList.add('ios-app'); cao(); addEventListener('resize', cao);
  }
  if ('serviceWorker' in navigator) {
    const sw = navigator.serviceWorker, daCo = !!sw.controller;
    sw.register('sw.js').then(r => document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); })).catch(() => {});
    // Có bản mới thì nạp lại lúc vừa mở, lúc đang khóa hoặc lúc bạn rời app, không cắt ngang việc bạn đang làm.
    sw.addEventListener('controllerchange', () => { if (!daCo) return; const thu = () => { if (document.hidden || (!$('man').hidden && !$('pin').value) || performance.now() < 4000) location.reload(); else setTimeout(thu, 2000); }; document.addEventListener('visibilitychange', () => { if (document.hidden) location.reload(); }); thu(); });
  }
})();
