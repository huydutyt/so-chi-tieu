/* Kết nối app với Google Apps Script: mỗi yêu cầu được ký bằng khóa riêng của máy.
   Khóa nằm trong IndexedDB dưới dạng không đọc ra được, kể cả bằng mã của trang. Không lưu giao dịch nào vào máy. */
window.LA_APP = true;
(() => {
  const mo = () => new Promise((ok, loi) => { const r = indexedDB.open('so-chi-tieu', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => ok(r.result); r.onerror = () => loi(new Error('Máy này đang chặn bộ nhớ của trang.')); });
  const kho = async (kieu, viec) => { const db = await mo(); return new Promise((ok, loi) => { const t = db.transaction('k', kieu), r = viec(t.objectStore('k')); t.oncomplete = () => { db.close(); ok(r.result); }; t.onerror = () => loi(t.error); }); };
  const cong = id => 'https://script.google.com/macros/s/' + id + '/exec';
  const hex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');
  const $ = id => document.getElementById(id);
  let may = null, cho = null;

  async function gui(id, o) {
    let r;
    try { r = await fetch(cong(id), { method: 'POST', body: JSON.stringify(o), credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' }); }
    catch (e) { throw new Error(navigator.onLine === false ? 'Máy đang không có mạng.' : 'Không nối được tới máy chủ Google.'); }
    try { return JSON.parse(await r.text()); } catch (e) { throw new Error('Máy chủ Google đang bận. Thử lại sau ít giây.'); }
  }

  /* Màn hình ghép máy: hiện một lần, khi máy chưa có khóa. */
  function ghep() {
    if (cho) return cho;
    $('app').hidden = true; $('man').hidden = true; $('ghep').hidden = false;
    $('ghepMh').hidden = !(/iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone);
    return cho = new Promise(ok => {
      const o = $('ghepMa'), loi = $('ghepLoi'), nut = $('ghepNut');
      $('ghepDan').onclick = async () => { try { o.value = (await navigator.clipboard.readText()).trim(); loi.textContent = ''; } catch (e) { loi.textContent = 'Hãy giữ vào ô bên trên rồi chọn Dán.'; o.focus(); } };
      $('ghep').onsubmit = async e => {
        e.preventDefault(); const m = o.value.trim().match(/^SCT1\.([\w-]{40,140})\.([0-9a-f]{64})$/);
        if (!m) { loi.textContent = 'Mã ghép chưa đúng. Hãy chép lại từ trang web.'; return; }
        nut.disabled = true; nut.textContent = 'Đang ghép…'; loi.textContent = '';
        try {
          const ten = /iPhone/.test(navigator.userAgent) ? 'iPhone' : /iPad/.test(navigator.userAgent) ? 'iPad' : /Android/.test(navigator.userAgent) ? 'Điện thoại Android' : /Windows/.test(navigator.userAgent) ? 'Máy tính Windows' : /Mac/.test(navigator.userAgent) ? 'Máy Mac' : 'Máy tính';
          const r = await gui(m[1], { app: 1, ghep: m[2], ten });
          if (!r.ok) throw new Error(r.loi);
          const khoa = await crypto.subtle.importKey('raw', new TextEncoder().encode(r.khoa), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
          may = { may: r.may, cong: m[1], khoa }; await kho('readwrite', s => s.put(may, 'may'));
          if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
          o.value = ''; $('ghep').hidden = true; $('app').hidden = false; cho = null; ok();
        } catch (x) { loi.textContent = x.message; } finally { nut.disabled = false; nut.textContent = 'Kết nối'; }
      };
    });
  }

  async function goi(ham, a, lan = 0) {
    if (!may) may = await kho('readonly', s => s.get('may'));
    if (!may) await ghep();
    const nd = JSON.stringify({ ham, a }), t = Date.now(), n = hex(16);
    const ky = btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign('HMAC', may.khoa, new TextEncoder().encode(t + '|' + n + '|' + nd)))));
    let r;
    try { r = await gui(may.cong, { app: 1, may: may.may, t, n, nd, ky }); }
    catch (e) { if (!lan && navigator.onLine !== false && ham === 'goiHam' && /^lay/.test(a[1])) { await new Promise(x => setTimeout(x, 1500)); return goi(ham, a, 1); } throw e; }
    if (r.ok) return r.kq;
    if (r.loi === 'MAY_LA') { may = null; await kho('readwrite', s => s.delete('may')); ghep().then(() => location.reload()); $('ghepLoi').textContent = 'Máy này đã bị ngắt. Muốn dùng tiếp thì ghép lại.'; throw new Error('Máy này chưa được ghép.'); }
    throw new Error(r.loi);
  }

  /* Đóng vai google.script để dùng lại nguyên giao diện của trang web. */
  const chay = (ok, loi) => new Proxy({}, { get: (_, k) => k === 'withSuccessHandler' ? f => chay(f, loi) : k === 'withFailureHandler' ? f => chay(ok, f) : (...a) => { goi(k, a).then(ok, loi); } });
  window.google = { script: { run: chay(() => {}, () => {}), history: { push: (_, __, h) => { if (location.hash.slice(1) !== h) history.pushState(null, '', '#' + h); }, setChangeHandler: f => addEventListener('popstate', () => f({ location: { hash: location.hash.slice(1) } })) } } };
  if (location.hash) history.replaceState(null, '', location.pathname);
  // iPhone mở từ màn hình chính: chừa chỗ cho đồng hồ và lớp mờ của iOS, giữ trang luôn cao bằng màn hình.
  if (navigator.standalone === true && /iPhone/.test(navigator.userAgent)) {
    // iOS hay báo khung trang thấp hơn màn hình đúng bằng phần đồng hồ, làm thanh dưới bị hở. Lấy thẳng chiều cao màn hình.
    const g = document.documentElement, cao = () => { const a = Math.max(screen.width, screen.height), b = Math.min(screen.width, screen.height); g.style.setProperty('--cao', (matchMedia('(orientation:landscape)').matches ? b : a) + 'px'); };
    g.classList.add('ios-app'); cao(); addEventListener('resize', cao);
  }
  if ('serviceWorker' in navigator) {
    const sw = navigator.serviceWorker, daCo = !!sw.controller;
    sw.register('sw.js').then(r => document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); })).catch(() => {});
    // Có bản mới thì tự nạp lại lúc đang ở màn hình khóa, không cắt ngang việc bạn đang làm.
    sw.addEventListener('controllerchange', () => { if (!daCo) return; const thu = () => { if (!$('man').hidden && !$('pin').value) location.reload(); else setTimeout(thu, 3000); }; thu(); });
  }
})();
