/* Trang Hỏi AI: hỏi về sổ, hỏi cách dùng, hoặc nhắn để ghi khoản mới.
   Mỗi người dùng khóa Gemini của chính mình. Khóa nằm trên máy này, đã mã hóa, không vào bản sao lưu, không gửi cho ai ngoài Google.
   Gửi cho Gemini: câu người dùng gõ, tên các nhóm, tổng tiền từng nhóm theo tháng (chỉ khi sổ không lấy từ Google), phần hướng dẫn của app và điều đã dặn nhớ.
   KHÔNG gửi: từng khoản trong sổ, nội dung chuyển khoản, nơi chi, số dư, ngân hàng. Gemini chỉ trả về yêu cầu tra, máy này tự tra trong sổ rồi hiện số.
   Tệp này nạp trước giao-dien.js và dùng chung các hàm vẽ ở đó (el, so, ngay, di…). */
window.HOI_AI = (() => {
  const NOI = window.APP_NOI, GOC = 'https://generativelanguage.googleapis.com/v1beta/', LAY_KHOA = 'https://aistudio.google.com/apikey';
  let nho = null, dang = null, phienAi = '', o = null, khungDs = null, khuon = 0, huongDan = null; // nho: phần cất trên máy {khoa, may, het, nhoM, ds}
  const maSo = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');

  /* ---------- Cất trên máy, mã hóa AES-256-GCM bằng khóa không đọc ra được ---------- */
  async function mo() {
    if (nho) return nho;
    const [k, b] = await Promise.all(['ai-k', 'ai'].map(x => NOI.kho('readonly', s => s.get(x))));
    let v = {}; if (k && b) try { v = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.iv }, k, b.ma))); } catch (e) { v = {}; }
    if (v.may) v.may = v.may.filter(laNhe); // Máy đã bật từ bản 24 còn nhớ cả mẫu mạnh: bỏ ra.
    return nho = nho || { khoa: '', may: [], het: {}, nhoM: [], ds: [], ...v };
  }
  let hang = Promise.resolve();
  const cat = () => hang = hang.catch(() => {}).then(async () => {
    let k = await NOI.kho('readonly', s => s.get('ai-k'));
    if (!k) { k = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); await NOI.kho('readwrite', s => s.put(k, 'ai-k')); }
    // Sổ trên máy chủ thì không để lại lượt hỏi trên máy, giống cách app xử lý bản sao số liệu.
    const iv = crypto.getRandomValues(new Uint8Array(12)), chu = JSON.stringify({ ...nho, ds: ri() ? nho.ds.slice(-20) : [] });
    await NOI.kho('readwrite', async0(iv, await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(chu))));
  });
  const async0 = (iv, ma) => s => s.put({ iv, ma }, 'ai');

  /* ---------- Bộ nhớ của từng người: đi theo sổ, nên cùng tài khoản Google thì máy nào cũng nhớ ---------- */
  const NHO_TOI = 30, dsNho = () => (ri() && ri().aiNho ? ri().aiNho() : nho.nhoM) || [];
  async function datNho(ds) { while (ds.length > NHO_TOI) ds.shift(); if (ri() && ri().aiNho) await ri().datAiNho(ds); else { nho.nhoM = ds; await cat(); } }
  const HA_DAN = /\b(nho|quen|tu (gio|nay)|lan sau|luon|(toi|minh|em|anh) (thich|khong thich|muon)|goi (toi|minh|em|anh)|dung (bao gio|noi)|mac dinh)\b/;

  /* ---------- Gemini ---------- */
  const ngayMy = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date()); // Lượt miễn phí tính theo ngày ở Mỹ.
  const baoMa = (ma, chu, ngay) => Object.assign(new Error(chu), { ma, ngay });
  async function gui(duong, than, khoa, dung) {
    let r, d = {};
    try { r = await fetch(GOC + duong, { method: than ? 'POST' : 'GET', headers: { 'x-goog-api-key': khoa, ...(than ? { 'content-type': 'application/json' } : {}) }, body: than ? JSON.stringify(than) : undefined, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', signal: dung }); }
    catch (e) { throw baoMa(0, navigator.onLine === false ? 'Máy đang không có mạng.' : e.name === 'AbortError' ? 'Gemini trả lời chậm quá. Thử lại sau ít phút.' : 'Không nối được tới Gemini.'); }
    const chu = await r.text(); try { d = JSON.parse(chu); } catch (e) { /* Google trả trang lỗi không phải JSON. */ }
    if (r.ok) return d;
    const loi = String((d.error || {}).message || '').replace(/AIza[\w-]+/g, '…');
    if (r.status === 401 || r.status === 403 || (r.status === 400 && /api key/i.test(loi))) throw baoMa(401, 'Khóa Gemini không dùng được. Bấm Khóa và bộ nhớ để dán khóa khác.');
    if (/location is not supported/i.test(loi)) throw baoMa(451, 'Google chưa mở Gemini ở nơi bạn đang nối mạng. Tắt VPN rồi thử lại.');
    if (r.status === 429) { const h = /"retryDelay"\s*:\s*"([\d.]+)s"/.exec(chu); throw Object.assign(baoMa(429, 'Khóa của bạn đang bị Google giới hạn lượt. Bạn thử lại sau ít phút nhé.', /per ?day/i.test(chu)), { cho: h ? Math.ceil(+h[1]) + 1 : 20 }); }
    if (r.status >= 500) throw baoMa(r.status, 'Gemini đang quá tải. Thử lại sau ít phút.');
    throw baoMa(r.status, 'Gemini báo lỗi ' + r.status + '. ' + loi.slice(0, 160));
  }
  /** Chỉ dùng mẫu nhẹ Flash-Lite: lượt miễn phí nhiều, trả lời nhanh (Huy chốt 26/12/2026). Mới trước cũ sau, Google ra mẫu mới thì app tự theo. */
  const laNhe = m => /-flash-lite(-preview)?$/.test(m);
  async function doMay(khoa) {
    const ds = ((await gui('models?pageSize=200', null, khoa)).models || []).filter(x => !x.supportedGenerationMethods || x.supportedGenerationMethods.includes('generateContent')).map(x => String(x.name).replace('models/', '')).filter(x => /^gemini-[\d.]+-flash-lite(-preview)?$/.test(x) && parseFloat(x.slice(7)) >= 2.5);
    const thu = x => /preview/.test(x) ? 1 : 0, ra = ds.sort((a, b) => thu(a) - thu(b) || parseFloat(b.slice(7)) - parseFloat(a.slice(7)));
    if (!ra.length) throw baoMa(404, 'Khóa này chưa có mẫu Gemini nhẹ nào dùng được.');
    return ra.slice(0, 3);
  }
  function thanHoi(may, lenh, luot) {
    const g = {}; if (parseFloat(may.slice(7)) >= 3 && khuon < 2) g.thinkingConfig = { thinkingLevel: 'low' };
    if (khuon === 0) g.responseFormat = { text: { mimeType: 'application/json', schema: KHUON } }; else { g.responseMimeType = 'application/json'; if (khuon === 1) g.responseJsonSchema = KHUON; }
    return { systemInstruction: { parts: [{ text: lenh }] }, contents: luot, generationConfig: g };
  }
  async function motMay(may, lenh, luot, dung) {
    for (;;) {
      const k = khuon; let d;
      try { d = await gui('models/' + may + ':generateContent', thanHoi(may, lenh, luot), nho.khoa, dung); }
      catch (e) { if (e.ma === 400 && k < 2) { if (khuon === k) khuon++; continue; } throw e; } // Google đổi cách khai khuôn trả lời thì thử cách khác.
      const u = (d.candidates || [])[0] || {}, t = ((u.content || {}).parts || []).filter(p => p.text && !p.thought).map(p => p.text).join('').trim();
      if (!t) throw baoMa(502, 'Gemini không trả lời được câu này. Thử hỏi cách khác.');
      try { const j = JSON.parse(t.replace(/^```(?:json)?\s*|\s*```$/g, '')); if (j && typeof j === 'object') return { may, j }; } catch (e) { /* xuống dưới */ }
      throw baoMa(502, u.finishReason === 'MAX_TOKENS' ? 'Câu trả lời dài quá. Hãy hỏi hẹp hơn.' : 'Gemini trả lời chưa đúng khuôn. Hãy thử lại.');
    }
  }
  /** Hỏi từng mẫu nhẹ. Báo bận thì sang mẫu kế ngay; chậm quá 8 giây thì hỏi thêm một mẫu nữa, ai xong trước lấy trước. */
  function hoiMot(lenh, luot) {
    const nay = ngayMy(), ds = nho.may.filter(m => nho.het[m] !== nay);
    if (!ds.length) return Promise.reject(baoMa(429, 'Khóa của bạn đã hết lượt miễn phí hôm nay. Google cấp lại khoảng 14 đến 15 giờ mỗi ngày.', true));
    return new Promise((ok, loi) => {
      let i = 0, chay = 0, xong = false, cuoi = null, hen = 0; const dung = new AbortController(), het = setTimeout(() => dung.abort(), 75000);
      const thoi = f => { if (xong) return; xong = true; clearTimeout(het); clearTimeout(hen); dung.abort(); f(); };
      const tiep = () => {
        if (xong) return; clearTimeout(hen);
        if (i >= ds.length) { if (!chay) thoi(() => loi(nho.may.every(m => nho.het[m] === nay) ? baoMa(429, 'Khóa của bạn đã hết lượt miễn phí hôm nay. Google cấp lại khoảng 14 đến 15 giờ mỗi ngày.', true) : cuoi)); return; }
        const may = ds[i++]; chay++; hen = setTimeout(() => { if (chay < 2) tiep(); }, 8000);
        motMay(may, lenh, luot, dung.signal).then(r => thoi(() => ok(r)), e => {
          chay--; if (xong) return; if (e.ngay) { nho.het = { ...nho.het, [may]: nay }; cat(); }
          if (e.ma === 401 || e.ma === 451) return thoi(() => loi(e)); cuoi = cuoi && cuoi.ma >= 500 ? cuoi : e; tiep();
        });
      };
      tiep();
    });
  }

  /** Hết phần của phút này hoặc Google quá tải thì tự chờ đúng số giây Google hẹn rồi hỏi lại, tối đa 5 lần. Hết lượt cả ngày thì báo ngay. */
  async function hoiGem(lenh, luot, x) {
    for (let lan = 0; ; lan++) {
      try { return await hoiMot(lenh, luot); }
      catch (e) {
        const g = e.ma === 429 && !e.ngay ? Math.min(60, e.cho || 20) : e.ma === 500 || e.ma === 503 ? 5 : 0; if (!g || lan >= 5 || !D) throw e;
        x.cho = { toi: Date.now() + g * 1000, dong: e.ma !== 429 }; veDs(); const nhip = setInterval(() => { const o = khungDs && khungDs.querySelector('.aiCho'); if (o) o.textContent = chuCho(x); }, 1000);
        await new Promise(ok => setTimeout(ok, g * 1000)); clearInterval(nhip); delete x.cho; if (!D) throw e; veDs();
      }
    }
  }
  const chuCho = x => !x.cho ? 'Đang nghĩ…' : (x.cho.dong ? 'Gemini đang quá tải.' : 'Khóa của bạn hết lượt trong phút này.') + ' App tự hỏi lại sau ' + Math.max(0, Math.ceil((x.cho.toi - Date.now()) / 1000)) + ' giây, bạn không cần bấm.';

  /* ---------- Khuôn trả lời ---------- */
  const chu = d => ({ type: 'string', description: d }), nguyen = d => ({ type: 'integer', description: d }), nhieu = (items, d) => ({ type: 'array', items, description: d }), vat = (properties, required) => ({ type: 'object', properties, required });
  const NUT = () => ({
    hom: ['Hôm nay', () => di('hom')], gd: ['Giao dịch', () => di('gd')], lich: ['Lịch chi tiêu', () => di('gd', { xem: 'lich' })], ct: ['Chi tiêu', () => di('ct')], nl: ['Nhìn lại tháng', () => di('nl')], kh: ['Ngân sách', () => di('kh')], vi: ['Ví', () => di('vi')], gt: ['Sắp trả', () => di('gt')], db: ['Dự báo', () => di('db')],
    ghi: ['Ghi bằng tay', () => themGd()], duyet: ['Xếp các khoản chưa có nhóm', () => moXep()], muc: ['Đặt mức chi mỗi ngày', () => suaMuc()], so_du: ['Nhập số dư', () => suaSoDu()], ngan_sach_moi: ['Tạo ngân sách', () => suaNs()], goi_moi: ['Thêm gói tự gia hạn', () => suaGoi()], vi_moi: ['Thêm ví', () => suaVi()], chuyen: ['Chuyển tiền giữa các ví', () => chuyenTien()], nhom_moi: ['Thêm nhóm', () => suaNhom()], luat_moi: ['Thêm luật tự xếp', () => suaLuat()],
    nhom: ['Các nhóm', caiMuc('Nhóm')], luat: ['Luật tự xếp', caiMuc('Luật tự xếp')], bao_mat: ['Bảo mật', caiMuc('Bảo mật')], giao_dien: ['Giao diện', caiMuc('Giao diện')], ky: ['Kỳ tính tiền', caiMuc('Kỳ tính tiền')], cai: ['Cài đặt', () => di('cai')], khoa_ai: ['Khóa và bộ nhớ', () => moCai()],
    noi_bank: ['Tự ghi từ ngân hàng', () => di('nt')], tim: ['Tìm giao dịch', () => moTim()],
    ...(D && D.dan ? { dan: ['Dán tin nhắn ngân hàng', () => moDan()] } : {}), ...(coNha() ? { nha: ['Cả nhà', () => di('nha')] } : {}),
    ...(ri() ? { noi_email: ['Nối qua email ngân hàng', () => ntDi('thu', -1)], noi_sepay: ['Nối qua SePay', () => ntDi('sepay', -1)], noi_android: ['Nối qua thông báo Android', () => ntDi('an', -1)], noi_sms: ['Nối qua SMS iPhone', () => ntDi('sms', -1)], sao_ke: ['Nhập sao kê', () => chonSaoKe()], dl: ['Dữ liệu của tôi', () => di('dl')], ...(ri().tt.mail ? {} : { dang_nhap: ['Đăng nhập Google', () => ri().dangNhap()] }), moi: ['Mời người khác', () => moiDung()] } : {})
  });
  const caiMuc = m => () => { S.moC = m; di('cai'); };
  const TEN_NUT = ['hom', 'gd', 'lich', 'ct', 'nl', 'kh', 'vi', 'gt', 'db', 'ghi', 'duyet', 'muc', 'so_du', 'ngan_sach_moi', 'goi_moi', 'vi_moi', 'chuyen', 'nhom_moi', 'luat_moi', 'nhom', 'luat', 'bao_mat', 'giao_dien', 'ky', 'cai', 'khoa_ai', 'noi_bank', 'noi_email', 'noi_sepay', 'noi_android', 'noi_sms', 'sao_ke', 'dan', 'dl', 'dang_nhap', 'moi', 'nha', 'tim'];
  const KIEU = ['tong', 'nhom', 'noi', 'ngay', 'thang', 'khoan', 'ngan_sach', 'vi', 'sap_tra', 'con_tieu', 'chua_nhom'];
  const KHUON = vat({
    chu: chu('câu trả lời cho người dùng, tiếng Việt'),
    ghi: nhieu(vat({ loai: { type: 'string', enum: ['chi', 'thu'] }, tien: nguyen('số đồng, đã đổi ra số đầy đủ'), nd: chu('nội dung ngắn, dưới 60 ký tự, giữ chữ của người dùng'), nhom: chu('đúng tên một nhóm trong danh sách, không chắc thì để trống'), luc: chu('YYYY-MM-DDTHH:MM'), vi: chu('ví hay nơi trả người dùng nhắc tới, không nhắc thì để trống') }, ['loai', 'tien', 'nd', 'nhom', 'luc']), 'các khoản mới người dùng nhờ ghi'),
    sua: nhieu(vat({ so: nguyen('số thứ tự trong danh sách VỪA GHI'), xoa: { type: 'boolean' }, tien: nguyen('số tiền mới'), nhom: chu('nhóm mới'), luc: chu('lúc mới, YYYY-MM-DDTHH:MM'), ghi_chu: chu('ghi chú mới') }, ['so']), 'sửa hoặc xóa khoản trong danh sách VỪA GHI'),
    tra: nhieu(vat({ kieu: { type: 'string', enum: KIEU }, ten: chu('tên ngắn của phần số liệu này'), tu: chu('từ ngày YYYY-MM-DD, để trống là từ đầu sổ'), den: chu('đến ngày YYYY-MM-DD'), loai: { type: 'string', enum: ['chi', 'thu'] }, nhom: nhieu({ type: 'string' }, 'chỉ lấy các nhóm này'), chua: nhieu({ type: 'string' }, 'chỉ lấy khoản có một trong các chữ này ở nội dung, nơi chi, ghi chú, nhãn'), it: nguyen('từ bao nhiêu tiền'), nhieu: nguyen('tới bao nhiêu tiền'), xep: { type: 'string', enum: ['moi', 'lon'] }, so: nguyen('số dòng, tối đa 30'), so_tu: chu('kỳ để so: từ ngày'), so_den: chu('kỳ để so: đến ngày') }, ['kieu']), 'số liệu máy cần tra và hiện, tối đa 4'),
    xep: nhieu(vat({ chua: nhieu({ type: 'string' }, 'khoản có một trong các chữ này'), nhom_cu: chu('chỉ xét khoản đang ở nhóm này'), nhom: chu('nhóm mới') }, ['nhom']), 'người dùng nhờ chuyển các khoản ĐÃ CÓ trong sổ sang nhóm khác'),
    tu_khoa: nhieu(vat({ nhom: chu('tên nhóm'), tu: nhieu({ type: 'string' }, 'chữ hay gặp trong nội dung giao dịch, không dấu, chữ thường') }, ['nhom', 'tu']), 'chỉ khi người dùng nhờ phân loại các khoản chưa có nhóm'),
    mo: nhieu({ type: 'string', enum: TEN_NUT }, 'nút mở đúng chỗ trong app, tối đa 3'),
    nho: nhieu({ type: 'string' }, 'điều người dùng dặn nhớ lâu dài'), quen: nhieu({ type: 'string' }, 'mã các điều cần bỏ khỏi bộ nhớ'),
    hoi: nhieu({ type: 'string' }, 'tối đa 2 câu người dùng có thể hỏi tiếp, dưới 50 ký tự')
  }, ['chu']);

  const LENH = [
    'Bạn là trợ lý trong app Sổ chi tiêu của một người dùng ở Việt Nam. Trả lời bằng tiếng Việt, câu ngắn, dễ hiểu, xưng "mình", gọi "bạn". Luôn trả về một vật JSON đúng khuôn.',
    'QUAN TRỌNG VỀ SỐ LIỆU: bạn KHÔNG thấy từng khoản, nơi chi, ví hay số dư. Bạn điền "tra" để máy của người dùng tự tra. Kết quả hiện CÙNG LÚC, ngay dưới "chu". Vì vậy "chu" là một câu ngắn viết như kết quả đã có sẵn bên dưới, ví dụ "Đây là các nhóm bạn chi nhiều nhất tháng này." TUYỆT ĐỐI không hứa sẽ làm: không viết "mình tra cho bạn nhé", "để mình xem", "chờ mình chút". Không đoán số, không nói "mình không có dữ liệu". Có bảng TỔNG TIỀN THEO THÁNG thì được dùng số trong bảng để nhận xét, khuyên nhủ, và vẫn điền "tra" để người dùng thấy số chính xác.',
    'CÁC KIỂU TRA: tong (tổng một kỳ, trung bình ngày, so với kỳ khác nếu điền so_tu, so_den); nhom (chia theo nhóm); noi (chia theo nơi chi, cửa hàng, người nhận); ngay (từng ngày); thang (từng tháng); khoan (liệt kê từng khoản, xep "lon" là lớn trước, "moi" là mới trước); ngan_sach (ngân sách còn bao nhiêu); vi (số dư các ví); sap_tra (thẻ, gói, trả góp sắp tới, dùng den để chọn tới ngày nào); con_tieu (hôm nay và từ nay tới cuối kỳ còn tiêu được bao nhiêu); chua_nhom (các khoản chưa có nhóm). Hỏi về một món hay một nơi (cà phê, Grab, Shopee) thì dùng "chua" với vài cách viết, không dùng "nhom". Không nói kỳ nào thì lấy tháng này. So sánh hai tháng: tu, den là kỳ đang hỏi, so_tu, so_den là kỳ kia, cùng số ngày nếu kỳ đang hỏi chưa hết.',
    'GHI KHOẢN MỚI: người dùng kể đã mua, trả, nhận tiền kèm số tiền ("phở 45k", "hôm qua đổ xăng 80 nghìn, cà phê 35") thì điền "ghi", mỗi thứ một dòng. k, nghìn, ngàn là 1.000; tr, củ, triệu là 1.000.000; "1tr2" là 1.200.000; "lít", "xị" là 100.000; số nhỏ không đơn vị cho món thường ngày ("cà phê 35") là nghìn. Chọn nhóm hợp nhất trong danh sách theo đúng loại chi hay thu. Không nói lúc nào thì lấy đúng giờ hiện tại; "sáng" 08:00, "trưa" 12:00, "chiều" 16:00, "tối" 19:00 nếu lúc đó đã qua. Thiếu số tiền thì hỏi lại, đừng ghi. Câu hỏi hoặc dự định ("nếu tôi mua… thì sao") thì KHÔNG ghi. Khi có "ghi" thì "chu" chỉ là một câu rất ngắn, máy sẽ hiện các khoản đã ghi.',
    'SỬA KHOẢN VỪA GHI: người dùng nói sai, đổi tiền, đổi nhóm, xóa khoản vừa ghi thì điền "sua" theo số thứ tự trong VỪA GHI, đừng ghi lại lần nữa.',
    'PHÂN LOẠI: nhờ phân loại các khoản chưa có nhóm thì điền "tu_khoa": với mỗi nhóm trong danh sách, 15 đến 30 chữ hay gặp ở Việt Nam trong nội dung chuyển khoản, tên thương hiệu, tên quán, loại hàng. Chỉ chọn chữ đủ riêng, ít nhất 3 ký tự, không dùng chữ chung như "chuyen", "thanh toan", "tien". Nhờ chuyển hẳn một loại khoản sang nhóm khác ("mọi khoản Grab là Đi lại") thì điền "xep". Cả hai việc máy sẽ cho người dùng xem lại rồi mới lưu.',
    'CÁCH DÙNG APP: trả lời theo phần CÁCH DÙNG và HƯỚNG DẪN NỐI NGÂN HÀNG ở dưới, đi thẳng vào các bước, đánh số, chọn cách hợp với ngân hàng và loại máy người dùng nói. Chưa biết ngân hàng hay loại máy thì nêu cách dễ nhất rồi hỏi lại một câu. Điền "mo" để có nút mở đúng chỗ. Không bịa nút hay tính năng không có trong hướng dẫn; không biết thì nói không biết.',
    'BỘ NHỚ: chỉ điền "nho" khi người dùng dặn nhớ hoặc nói một sở thích dùng lâu dài. Mỗi điều một câu dưới 120 ký tự. Bỏ điều cũ thì điền mã vào "quen". Luôn làm theo bộ nhớ khi trả lời và khi chọn nhóm.',
    'Không hỏi và không nhắc lại số tài khoản, số thẻ, mật khẩu, mã OTP. Không khuyên mua bán chứng khoán, tiền số hay vay nợ cụ thể. Chuyện không liên quan tới tiền bạc hay app thì trả lời một câu rồi quay lại sổ. Chữ thường, được dùng **đậm**, danh sách đánh số hoặc gạch đầu dòng. Không dùng bảng, không dùng biểu tượng cảm xúc.'
  ].join('\n\n');

  const cachDung = () => [
    'CÁCH DÙNG APP',
    'Hôm nay (nút hom): đã chi hôm nay, mức chi mỗi ngày, cảnh báo, việc cần làm, còn tiêu được bao nhiêu, 14 hoặc 30 ngày gần đây. Nút Gọn, Chi tiết ở đầu trang để xem ít hay nhiều.',
    'Giao dịch (gd): xem danh sách, lịch, hoặc theo nơi chi; đổi tháng bằng hai mũi tên; bấm Lọc để lọc theo nhóm, ví, nhãn. Bấm vào một khoản để đổi nhóm, thêm ghi chú, gắn nhãn, chia khoản, xóa. Giữ dấu chọn "Nhớ nhóm này" thì lần sau khoản cùng nội dung tự vào nhóm đó.',
    'Ghi một khoản (ghi): nút dấu cộng, nhập số tiền, nội dung, nhóm, ví trả, lúc nào. Hoặc nhắn ngay ở trang Hỏi AI này, ví dụ "phở 45k, gửi xe 5k".',
    'Xếp nhóm (duyet): xem từng khoản chưa có nhóm rồi chạm chọn. App tự xếp theo lựa chọn trước, từ khóa và luật. Luật tự xếp (luat, luat_moi): "có chữ X thì vào nhóm Y". Nhóm (nhom, nhom_moi): thêm, đổi tên, đổi màu, hình.',
    'Chi tiêu (ct): tiền đi đâu theo nhóm, xu hướng nhiều tháng, thu và chi. Nhìn lại tháng (nl): tóm tắt một tháng. Dự báo (db): số dư 90 ngày tới và thử "nếu mua món này".',
    'Ngân sách (kh, ngan_sach_moi): đặt mức cho một hay nhiều nhóm mỗi tháng, app báo khi sắp hết. Cũng ở đây có sự kiện, ví dụ chuyến đi, tự gom các khoản trong khoảng ngày.',
    'Ví (vi, vi_moi, chuyen): tài khoản chính, tiền mặt, ví điện tử, quỹ tiết kiệm có mục tiêu; chuyển tiền giữa các ví để không bị tính là chi. Số dư tài khoản chính (so_du): nhập một lần, sau đó tự cập nhật.',
    'Sắp trả (gt, goi_moi): thẻ tín dụng, gói tự gia hạn như Netflix, trả góp, nhắc trước ngày trả.',
    'Mức chi mỗi ngày (muc): app tự tính hoặc bạn tự đặt. Kỳ tính tiền (ky): theo tháng, theo ngày nhận lương, hoặc từ một ngày cố định.',
    'Bảo mật (bao_mat): đặt mã PIN, Face ID hoặc vân tay, thời gian hỏi lại. Nút con mắt ở đầu trang để ẩn số tiền. Giao diện (giao_dien): nền sáng, tối, năm bảng màu.',
    ri() ? 'Dữ liệu của tôi (dl): sổ nằm trên máy này. Đăng nhập Google (dang_nhap) để tự sao lưu vào Google Drive của chính người dùng và đồng bộ nhiều máy: đăng nhập cùng một tài khoản Google trên máy khác là có cùng sổ. Ở đây cũng có Đồng bộ ngay, đặt mật khẩu bản sao lưu, nhập sao kê, dán tin nhắn ngân hàng, xuất Excel, tải bản sao, ngắt Google, xóa hết. Hiện tại: ' + (ri().tt.mail ? 'đã đăng nhập Google' : 'chưa đăng nhập Google') + '.' : 'Sổ này nằm trên máy chủ Google của chủ sổ, tự đồng bộ giữa các máy đã ghép.',
    'Tự ghi từ ngân hàng (noi_bank): hiện ' + (D.baoCuoi ? 'đã nối, đang nhận giao dịch.' : 'chưa nối.') + (ri() ? ' Các cách: email ngân hàng (noi_email), SePay (noi_sepay), thông báo trên Android (noi_android), SMS trên iPhone (noi_sms), nhập sao kê (sao_ke), dán tin nhắn (dan). Mỗi cách có hướng dẫn từng bước kèm hình trong app.' : ''),
    'Cài app: iPhone mở link bằng Safari, bấm Chia sẻ, Thêm vào Màn hình chính. Android mở bằng Chrome, menu ba chấm, Thêm vào Màn hình chính hoặc Cài đặt. ' + (ri() ? 'Mời người khác (moi): gửi link, mỗi người có sổ riêng, không ai xem được sổ của nhau.' : ''),
    'Hỏi AI (khoa_ai): dùng khóa Gemini miễn phí của chính người dùng, xem và xóa điều đã nhớ, xóa các lượt hỏi, gỡ khóa.',
    'Máy đang dùng: ' + (laAndroid ? 'Android' : laIOS ? 'iPhone hoặc iPad' : 'máy tính') + '.'
  ].join('\n');
  /** Nguyên văn trang hướng dẫn nối ngân hàng, đọc từ chính app. */
  async function docHuongDan() {
    if (huongDan) return huongDan;
    try {
      const r = await fetch('huong-dan.html', { cache: 'no-cache' }); if (!r.ok) return '';
      const d = new DOMParser().parseFromString(await r.text(), 'text/html'); d.querySelectorAll('script,style,svg,head').forEach(x => x.remove());
      d.querySelectorAll('h1,h2,h3,h4,p,li,div,section,summary,tr,dt,dd').forEach(x => x.prepend('\n')); d.querySelectorAll('span,b,td').forEach(x => x.append(' '));
      return huongDan = d.body.textContent.replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim().slice(0, 24000);
    } catch (e) { return ''; }
  }
  const HOI_CACH = /noi|lien ket|dong bo|ngan hang|email|gmail|sepay|sms|tin nhan|thong bao|iphone|android|sao ke|tu ghi|tu dong|huong dan|cach|the nao|lam sao|cai dat|cai app|loi|khong (duoc|thay|vao|hien)|bidv|vietcom|vcb|techcom|mb ?bank|vietin|agribank|vpbank|acb|tpbank|sacom|vib|momo|zalopay|timo|cake|macrodroid|phim tat|sao luu|dang nhap|google|drive/;

  /* ---------- Những gì được gửi ---------- */
  /** Sổ có dữ liệu lấy từ Gmail, Google Forms hay Sheets thì không gửi cả số tổng: quy định của Google không cho chuyển dữ liệu đó đi. */
  const coTong = () => { if (CHE) return false; const t = ri() && ri().tt; return !t || !(t.thu || t.thuKq || t.hop || t.sepay); };
  function tongThang() {
    const ra = []; for (let k = 5; k >= 0; k--) { const m = dich(D.hienTai, -k), t = kyThang(m), ds = trong(t.tu, t.den); if (!ds.length) continue;
      const dong = loai => theoNhom(ds, loai).slice(0, 14).map(x => x.ten + ' ' + soN(Math.round(x.t / 1000) * 1000)).join('; ');
      ra.push('Tháng ' + m + (m === D.hienTai ? ' (chưa hết)' : '') + '. Chi ' + soN(tongCua(ds, 'chi')) + ': ' + (dong('chi') || 'không có') + '. Thu ' + soN(tongCua(ds, 'thu')) + '.'); }
    return ra.join('\n');
  }
  const cheSo = s => s.replace(/\d[\d ]{9,}\d/g, x => x.replace(/ /g, '').length >= 10 && !/000$/.test(x.replace(/ /g, '')) ? '[số đã che]' : x);
  /** Các khoản ghi bằng chat, mới nhất cuối cùng, để người dùng sửa bằng lời. Chỉ gồm những gì họ vừa gõ ở đây. */
  const vuaGhi = () => nho.ds.flatMap(x => x.ghi || []).map(id => timGd(id)).filter(Boolean).slice(-8);
  async function noiDung(h) {
    const can = HOI_CACH.test(kd(h)) || nho.ds.slice(-1).some(x => HOI_CACH.test(kd(x.h))), vg = vuaGhi(), bn = dsNho();
    const ngucanh = ['BÂY GIỜ: ' + bayGio() + ', ' + ngayDai(D.nay) + '. Tháng này: ' + kyThang(D.hienTai).tu + ' đến ' + kyThang(D.hienTai).den + '.',
      'NHÓM CHI: ' + D.nhom.filter(n => n.loai === 'chi').map(n => n.ten).join('; '), 'NHÓM THU: ' + D.nhom.filter(n => n.loai === 'thu').map(n => n.ten).join('; '), 'NHÓM KHÔNG TÍNH VÀO THU CHI: ' + D.nhom.filter(n => n.loai === 'bo_qua').map(n => n.ten).join('; '),
      'BỘ NHỚ: ' + (bn.length ? bn.map(x => x.id + ' = ' + x.chu).join(' | ') : 'chưa có'),
      vg.length ? 'VỪA GHI: ' + vg.map((g, i) => (i + 1) + '. ' + [g.nd, soN(g.tien) + ' đ', g.nhom, g.t].join(', ')).join(' | ') : '',
      coTong() ? 'TỔNG TIỀN THEO THÁNG (đồng, đã làm tròn)\n' + tongThang() : 'Không có bảng tổng tiền. Mọi con số để máy tự hiện qua "tra".', cachDung(), can ? 'HƯỚNG DẪN NỐI NGÂN HÀNG\n' + await docHuongDan() : ''].filter(Boolean).join('\n\n');
    const luot = []; nho.ds.slice(-6).forEach(x => { if (x.kq) luot.push({ role: 'user', parts: [{ text: x.h }] }, { role: 'model', parts: [{ text: JSON.stringify({ chu: String(x.kq.chu || '').slice(0, 1500), ...(x.kq.tra && x.kq.tra.length ? { tra: x.kq.tra } : {}) }) }] }); });
    luot.push({ role: 'user', parts: [{ text: cheSo(h) }] });
    return [LENH + '\n\n' + ngucanh, luot];
  }

  /* ---------- Làm theo câu trả lời, ngay trên máy ---------- */
  const chuS = (x, n) => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().slice(0, n), mang = x => Array.isArray(x) ? x : [], laNgay = x => /^\d{4}-\d{2}-\d{2}$/.test(x || '') && !isNaN(Date.parse(x));
  const dungNhom = (ten, loai) => { const k = kd(String(ten || '')); return (loai ? nhomCua(loai) : D.nhom.map(n => n.ten)).find(n => kd(n) === k) || ''; };
  const lucDung = x => { const t = String(x || '').slice(0, 16); try { kiemLuc(t); } catch (e) { return ''; } return isNaN(Date.parse(t + ':00Z')) || t < '2000' ? '' : t; };
  function viDung(x) { const k = kd(chuS(x, 40)); if (!k) return 'tm'; if (/tien mat/.test(k)) return 'tm'; const v = dsNguon().find(([, t]) => kd(t).includes(k) || k.includes(kd(t))); return v ? v[0] : 'tm'; }
  function ghiKhoan(ds) {
    const ids = [];
    mang(ds).slice(0, 20).forEach(x => { const tien = Math.round(Number(x && x.tien)), loai = x && x.loai === 'thu' ? 'thu' : 'chi'; if (!(tien > 0) || tien > 1e12) return;
      const nd = chuS(x.nd, 120), t = lucDung(x.luc) || bayGio(), k = khoaNd(loai, nd);
      // Nội dung này bạn từng xếp nhóm rồi thì theo bạn, không theo AI.
      const cu = k && moiTruoc(D.giaoDich.filter(g => g.loai === loai && g.nhom !== CHUA && khoaNd(g.loai, g.nd) === k))[0], ma = maMoi('-tay');
      ngay('themGiaoDich', [{ ma, loai, tien, nd, t, nhom: cu ? cu.nhom : dungNhom(x.nhom, loai), lech: '', nguon: viDung(x.vi) }]); ids.push(ma); });
    if (ids.length) bao(ids.length > 1 ? 'Đã ghi ' + ids.length + ' khoản' : 'Đã ghi', 'Hoàn tác', () => { ids.filter(timGd).forEach(id => ngay('xoaGiaoDich', [id])); bao('Đã hoàn tác'); });
    return ids;
  }
  function suaKhoan(ds, vg) {
    const xong = [];
    mang(ds).slice(0, 8).forEach(x => { const g = vg[Number(x && x.so) - 1]; if (!g || !timGd(g.id)) return;
      if (x.xoa) { const du = { ...g }; ngay('xoaGiaoDich', [g.id], 'Đã xóa ' + tenGd(g), 'Hoàn tác', () => ngay('khoiPhuc', [g.id], 'Đã khôi phục', null, null, du)); return; }
      const tien = Math.round(Number(x.tien)), nhom = dungNhom(x.nhom, g.loai) || g.nhom;
      ngay('suaGiaoDich', [g.id, nhom, x.ghi_chu ? chuS(x.ghi_chu, 300) : g.ghiChu, nhom !== g.nhom, { tien: tien > 0 && tien <= 1e12 ? tien : g.tien, t: lucDung(x.luc) || g.t }, g.nhan], 'Đã sửa'); xong.push(g.id); });
    return xong;
  }
  const chuCua = g => ' ' + kd([g.nd, g.ghiChu, g.cuaHang, g.nhan.join(' ')].join(' ')).replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  const coChu = (g, ds) => { const c = chuCua(g); return ds.some(k => c.includes(k)); };
  const tuTim = ds => mang(ds).map(x => kd(chuS(x, 60)).replace(/[^a-z0-9]+/g, ' ').trim()).filter(Boolean);
  /** Đoán nhóm cho các khoản chưa có nhóm: nơi quen trước, rồi tới từ khóa AI đưa ra. Trả [{id, nhom}]. */
  function doanXep(tuKhoa) {
    const kho = mang(tuKhoa).flatMap(x => { const n = dungNhom(x && x.nhom); return n ? tuTim(x.tu).filter(t => t.length > 2).map(t => [' ' + t + ' ', n]) : []; }).sort((a, b) => b[0].length - a[0].length);
    return canXep().slice(0, 200).map(g => { const k = khoaNoi(g), co = nhomCua(g.loai), quen = !g.chung && k && moiTruoc(D.giaoDich.filter(x => x.loai === g.loai && x.nhom !== CHUA && khoaNoi(x) === k))[0], c = chuCua(g), t = kho.find(([w, n]) => co.includes(n) && c.includes(w)); return { id: g.id, nhom: quen ? quen.nhom : t ? t[1] : '' }; }).filter(x => x.nhom);
  }
  function doiXep(ds) {
    const ra = new Map();
    mang(ds).slice(0, 6).forEach(x => { const cu = dungNhom(x && x.nhom_cu), tu = tuTim(x && x.chua); if (!tu.length && !cu && kd((x || {}).nhom_cu || '') !== kd(CHUA)) return; const chuaN = kd((x || {}).nhom_cu || '') === kd(CHUA);
      moiTruoc(D.giaoDich).forEach(g => { const n = dungNhom(x.nhom, g.loai); if (n && g.nhom !== n && !ra.has(g.id) && (!cu || g.nhom === cu) && (!chuaN || g.nhom === CHUA) && (!tu.length || coChu(g, tu)) && ra.size < 200) ra.set(g.id, n); }); });
    return [...ra].map(([id, nhom]) => ({ id, nhom }));
  }

  /* ---------- Tra sổ và vẽ kết quả ---------- */
  const tenKhoang = (a, z) => a === kyThang(a.slice(0, 7)).tu && (z === kyThang(a.slice(0, 7)).den || (z === D.nay && a.slice(0, 7) === D.hienTai)) ? 'Tháng ' + (+a.slice(5, 7)) + '/' + a.slice(0, 4) : a === z ? (a === D.nay ? 'Hôm nay' : 'Ngày ' + ngayGon(a)) : ngayGon(a) + ' đến ' + ngayGon(z) + (z.slice(0, 4) !== D.nay.slice(0, 4) ? '/' + z.slice(0, 4) : '');
  function loc(q, a, z) { const b = boQua(), n = mang(q.nhom).map(x => kd(x) === kd(CHUA) ? CHUA : dungNhom(x)).filter(Boolean), tu = tuTim(q.chua), it = Number(q.it) || 0, tran = Number(q.nhieu) || Infinity, loai = q.loai === 'thu' ? 'thu' : 'chi';
    return trong(a, z).filter(g => g.loai === loai && (n.length ? n.includes(g.nhom) : !b.has(g.nhom)) && (!tu.length || coChu(g, tu)) && g.tien >= it && g.tien <= tran); }
  function veTra(q) {
    const kieu = KIEU.includes(q.kieu) ? q.kieu : 'tong', dau = dauTien().slice(0, 10), th = kyThang(D.hienTai);
    let a = laNgay(q.tu) ? q.tu : q.tu === '' ? dau : th.tu, z = laNgay(q.den) ? q.den : D.nay; if (z < a) [a, z] = [z, a]; if (a < dau) a = dau; if (z < a) z = a;
    const ten = (t, ...x) => el('section', { class: 'tam aiS' }, el('div', { class: 'aiD' }, el('b', { chu: t }), ...x)), O = (t, ph, ...x) => { const e = ten(t, ph ? el('span', { class: 'phu', chu: ph }) : ''); e.append(...x.flat().filter(Boolean)); return e; }, tenQ = chuS(q.ten, 60);
    const thua = (n, m, f) => n > m ? lk('Xem cả ' + n, f) : '';
    if (kieu === 'ngan_sach') { const ds = nsDang(); return O(tenQ || 'Ngân sách đang chạy', '', ds.length ? ds.map(hangNS) : [phu('Bạn chưa đặt ngân sách nào.'), el('button', { class: 'nut', chu: 'Tạo ngân sách', onclick: () => suaNs() })]); }
    if (kieu === 'vi') { const ds = D.nguon; return O(tenQ || 'Số dư các ví', '', CT && !ds.some(n => n.loai === 'chinh') ? hangVi({ id: '', ten: 'Tài khoản chính', loai: 'chinh', gia: CT.soDu }) : '', ds.map(hangVi), !ds.length && !CT ? [phu('Chưa có số dư nào.'), el('button', { class: 'nut', chu: 'Nhập số dư', onclick: () => suaSoDu() })] : ''); }
    if (kieu === 'sap_tra') { const den = laNgay(q.den) && q.den >= D.nay ? q.den : cong(D.nay, 30), xs = sapToi(den); return O(tenQ || 'Sắp phải trả', 'Tới ' + ngayGon(den), xs.length ? [soTo(xs.reduce((s, x) => s + x.tien, 0), 'vua'), ...xs.slice(0, 12).map(hangToi)] : phu('Không có khoản nào hẹn trả.')); }
    if (kieu === 'chua_nhom') { const xs = canXep(); return O(tenQ || 'Khoản chưa có nhóm', xs.length + ' khoản', xs.length ? [...xs.slice(0, 8).map(g => hangGd(g, true)), el('button', { class: 'nut', chu: 'Xếp từng khoản', onclick: () => moXep() })] : phu('Mọi khoản đã có nhóm.')); }
    if (kieu === 'con_tieu') { const m = mucHom(), con = m.han - m.da; return O(tenQ || 'Còn tiêu được', '', el('div', { class: 'aiH2' }, m.han ? el('div', {}, phu(con >= 0 ? 'Hôm nay còn' : 'Hôm nay đã vượt'), soTo(Math.abs(con), 'vua'), phu('Mức ' + so(m.han) + ' mỗi ngày')) : el('div', {}, phu('Chưa có mức mỗi ngày'), lk('Đặt mức chi', suaMuc)), CT ? el('div', {}, phu(CT.con < 0 ? 'Đang thiếu' : 'Tới ' + ngayGon(CT.den) + ' còn'), soTo(Math.abs(CT.con), 'vua'), lk('Cách tính', moCach)) : el('div', {}, phu('Nhập số dư để biết còn tiêu được bao nhiêu'), lk('Nhập số dư', suaSoDu)))); }
    const thuQ = q.loai === 'thu', xs = loc(q, a, z), tong = xs.reduce((s, g) => s + g.tien, 0), khoang = tenKhoang(a, z), nhan = tenQ || (thuQ ? 'Đã nhận' : 'Đã chi');
    if (!xs.length) return O(nhan, khoang, phu('Không có khoản nào khớp.'));
    if (kieu === 'khoan') { const n = Math.min(30, Math.max(1, Number(q.so) || 10)), ds = (q.xep === 'lon' ? [...xs].sort((x, y) => y.tien - x.tien) : moiTruoc(xs)); return O(nhan, khoang + ', ' + xs.length + ' khoản, ' + so(tong), ds.slice(0, n).map(g => hangGd(g, true)), ds.length > n ? phu('Còn ' + (ds.length - n) + ' khoản nữa.') : ''); }
    if (kieu === 'nhom' || kieu === 'noi') {
      const g = {}; xs.forEach(x => { const k = kieu === 'nhom' ? x.nhom : khoaNoi(x), y = g[k] ??= { k, ten: kieu === 'nhom' ? x.nhom : tenNoi(x), nhom: x.nhom, t: 0, n: 0 }; y.t += x.tien; y.n++; });
      const ds = Object.values(g).sort((x, y) => y.t - x.t), n = Math.min(30, Math.max(3, Number(q.so) || 8)), max = ds[0].t;
      return O(nhan, khoang, soTo(tong, 'vua'), ds.slice(0, n).map(x => el('button', { class: 'h', onclick: () => kieu === 'nhom' ? di('gd', { nhom: x.ten, xem: 'ds', thang: z.slice(0, 7) }) : di('noi', { noi: x.k, k: 0 }) }, oIc(x.nhom), el('span', { class: 't' }, el('span', { class: 't1', style: 'display:block', chu: x.ten }), thanh(x.t / max, mauN(x.nhom)), phu(Math.round(x.t / tong * 100) + '%, ' + x.n + ' khoản')), el('span', { class: 's so', chu: so(x.t) }))), ds.length > n ? phu('Còn ' + (ds.length - n) + (kieu === 'nhom' ? ' nhóm nữa.' : ' nơi nữa.')) : '');
    }
    const soNgay = cach(a, z) + 1;
    if (kieu === 'ngay' && soNgay <= 62 && soNgay > 1) { const t = {}; xs.forEach(g => { const d = g.t.slice(0, 10); t[d] = (t[d] || 0) + g.tien; }); const buoc = Math.ceil(soNgay / 8), ds = Array.from({ length: soNgay }, (_, i) => { const d = cong(a, i); return { n: d, t: t[d] || 0, chu: i % buoc ? '' : ngayGon(d) }; }), top = ds.reduce((x, y) => y.t > x.t ? y : x);
      return O(nhan, khoang, soTo(tong, 'vua'), phu('Trung bình ' + so(Math.round(tong / soNgay)) + ' mỗi ngày. Cao nhất ' + ngayGon(top.n) + ', ' + so(top.t) + '.'), cotNgay(ds, { W: Math.max(280, Math.min(660, rong() - 40)), H: 150, f: d => di('gd', { xem: 'ds', ngayL: d, k: viTriNgay(d) }) })); }
    if (kieu === 'thang' || (kieu === 'ngay' && soNgay > 62)) { const t = {}; for (let m = a.slice(0, 7); m <= z.slice(0, 7); m = dich(m, 1)) t[m] = 0; xs.forEach(g => t[g.t.slice(0, 7)] += g.tien); const ds = Object.entries(t).reverse().slice(0, 18), max = Math.max(...ds.map(x => x[1]), 1);
      return O(nhan, khoang, ds.map(([m, v]) => el('button', { class: 'h', onclick: () => di('gd', { thang: m, xem: 'ds' }) }, el('span', { class: 't' }, el('span', { class: 't1', style: 'display:block', chu: 'Tháng ' + (+m.slice(5)) + '/' + m.slice(0, 4) }), thanh(v / max)), el('span', { class: 's so', chu: so(v) })))); }
    const coSo = laNgay(q.so_tu) && laNgay(q.so_den) && q.so_den >= q.so_tu, cu = coSo ? loc(q, q.so_tu, q.so_den).reduce((s, g) => s + g.tien, 0) : 0;
    return O(nhan, khoang, soTo(tong, 'vua'), phu(xs.length + ' khoản' + (soNgay > 1 ? ', trung bình ' + so(Math.round(tong / soNgay)) + ' mỗi ngày' : '') + '.'), coSo ? el('div', { class: 'phu' }, lech(tong, cu, thuQ ? 'it' : 'nhieu'), ' so với ' + tenKhoang(q.so_tu, q.so_den) + ', ' + so(cu)) : '');
  }
  function veGhi(x) {
    const ds = x.ghi.map(id => [id, timGd(id)]), co = ds.filter(y => y[1]).map(y => y[1]);
    const trung = g => D.giaoDich.find(y => y.id !== g.id && !y.id.endsWith('-tay') && !y.goc && y.loai === g.loai && y.tien === g.tien && Math.abs(Date.parse(y.t + 'Z') - Date.parse(g.t + 'Z')) <= 864e5);
    return el('section', { class: 'tam aiS' }, el('div', { class: 'aiD' }, el('b', { chu: co.length ? 'Đã ghi vào sổ' : 'Đã bỏ các khoản này' }), co.length > 1 ? el('span', { class: 'phu so', chu: so(co.reduce((s, g) => s + (g.loai === 'chi' ? g.tien : 0), 0)) }) : ''),
      ...co.flatMap(g => { const t = trung(g); return [hangGd(g, true), t ? el('div', { class: 'aiT' }, el('span', { class: 'phu vg', chu: 'Ngân hàng đã báo một khoản cùng số tiền lúc ' + lucGon(t.t) + '.' }), lk('Bỏ khoản vừa ghi', () => ngay('xoaGiaoDich', [g.id], 'Đã bỏ khoản ghi trùng', 'Hoàn tác', () => ngay('khoiPhuc', [g.id], 'Đã khôi phục', null, null, { ...g })))) : '']; }).filter(Boolean),
      co.length ? phu('Bấm vào khoản để sửa, hoặc nhắn “phở là 50k”.') : '');
  }
  function veXep(x) {
    const co = x.de.ds.map(y => ({ y, g: timGd(y.id) })).filter(p => p.g), con = canXep().length;
    if (x.de.xong) return el('section', { class: 'tam aiS' }, el('div', { class: 'kqM' }, ic('xong'), el('div', {}, el('b', { chu: 'Đã xếp ' + x.de.xong + ' khoản' }), con ? phu('Còn ' + con + ' khoản chưa có nhóm.') : '')), con ? el('button', { class: 'nut', chu: 'Xếp nốt từng khoản', onclick: () => moXep() }) : '');
    if (!co.length) return el('section', { class: 'tam aiS' }, phu(x.de.kieu === 'xep' ? 'Không có khoản nào cần đổi.' : con ? 'Chưa đoán được khoản nào. Bạn chọn nhanh từng khoản, app sẽ nhớ cho lần sau.' : 'Mọi khoản đã có nhóm.'), con ? el('button', { class: 'nut', chu: 'Xếp từng khoản', onclick: () => moXep() }) : '');
    const luu = el('button', { class: 'nut sang', chu: 'Xếp ' + co.length + ' khoản', onclick: () => { const cu = co.map(p => ({ id: p.g.id, nhom: p.g.nhom })), viec = co.map(p => ({ id: p.g.id, nhom: p.y.nhom, nho: !p.g.chung })); x.de.xong = viec.length; ngay('xepNhieu', [viec], 'Đã xếp ' + viec.length + ' khoản', 'Hoàn tác', () => { x.de.xong = 0; ngay('xepNhieu', [cu], 'Đã hoàn tác'); cat(); }); cat(); } });
    return el('section', { class: 'tam aiS' }, el('div', { class: 'aiD' }, el('b', { chu: 'Xem lại rồi bấm xếp' }), el('span', { class: 'phu', chu: co.length + ' khoản' })),
      ...co.slice(0, x.het ? 200 : 12).map(p => el('div', { class: 'h aiX' }, oIc(p.y.nhom), el('span', { class: 't' }, el('span', { class: 't1', style: 'display:block', chu: tenGd(p.g) }), phu(ngayGon(p.g.t) + ', ' + so(p.g.tien))), (() => { const s = el('select', { class: 'chonL', 'aria-label': 'Nhóm cho ' + tenGd(p.g), onchange: e => { if (e.target.value) p.y.nhom = e.target.value; else x.de.ds = x.de.ds.filter(y => y !== p.y); cat(); veDs(); } }, ...nhomCua(p.g.loai).map(n => el('option', { value: n, chu: n })), el('option', { value: '', chu: 'Bỏ qua khoản này' })); s.value = p.y.nhom; return s; })())),
      co.length > 12 && !x.het ? lk('Xem cả ' + co.length + ' khoản', () => { x.het = 1; veDs(); }) : '', el('div', { class: 'hang' }, luu), x.de.kieu !== 'xep' && con > co.length ? phu('Còn ' + (con - co.length) + ' khoản chưa đoán được, bạn chọn tay sau.') : '');
  }
  /** Chữ của AI: đoạn, danh sách, chữ đậm. Dựng bằng phần tử, không bao giờ đưa thẳng vào HTML. */
  function veChu(t) {
    const dam = s => String(s).split(/(\*\*[^*]+\*\*)/).filter(Boolean).map(x => /^\*\*[^*]+\*\*$/.test(x) ? el('b', { chu: x.slice(2, -2) }) : x.replace(/`/g, '')), ra = el('div', { class: 'aiC' }); let ds = null, kieu = '';
    String(t || '').slice(0, 8000).split('\n').forEach(d => { const s = d.trim(), so1 = s.match(/^(\d+)[.)]\s+(.*)/), gach = s.match(/^[-*•]\s+(.*)/);
      if (!s) return; if (so1 || gach) { const k = so1 ? 'ol' : 'ul'; if (k === 'ul' && kieu === 'ol' && /^\s/.test(d) && ds.lastChild) { ds.lastChild.append(el('div', { class: 'aiG' }, ...dam(gach[1]))); return; } if (kieu !== k) { ds = el(k, k === 'ol' && +so1[1] > 1 ? { start: so1[1] } : {}); ra.append(ds); kieu = k; } ds.append(el('li', {}, ...dam(so1 ? so1[2] : gach[1]))); return; }
      if (kieu === 'ol' && /^\s{2,}/.test(d) && ds.lastChild) { ds.lastChild.append(el('div', { class: 'aiG' }, ...dam(s))); return; } kieu = ''; ra.append(el('p', {}, ...dam(s.replace(/^#+\s*/, '')))); });
    return ra;
  }

  /* ---------- Trang ---------- */
  const MAU = () => [D.giaoDich.length ? 'Tháng này tôi tiêu vào đâu nhiều nhất?' : 'App này dùng thế nào?', 'Hôm nay còn tiêu được bao nhiêu?', ri() || !D.baoCuoi ? 'Làm sao để ngân hàng tự ghi vào sổ?' : 'So tháng này với tháng trước', canXep().length ? 'Phân loại giúp tôi các khoản chưa có nhóm' : 'Khoản nào lớn nhất tháng này?'];
  function veLuot(x, cuoi) {
    const kq = x.kq || {}, nut = NUT(), chayNut = [...new Set(mang(kq.mo))].filter(k => nut[k]).slice(0, 3);
    return el('article', { class: 'aiL' }, el('div', { class: 'aiH', chu: x.h }),
      x.dang ? el('div', { class: 'aiN', role: 'status' }, el('i'), el('i'), el('i'), el('span', { class: 'phu aiCho', chu: chuCho(x) })) : '',
      x.loi ? el('div', { class: 'aiE' }, el('span', { chu: x.loi }), el('div', { class: 'hang' }, el('button', { class: 'nut', chu: 'Thử lại', onclick: () => { nho.ds = nho.ds.filter(y => y !== x); gui1(x.h); } }), x.ma === 401 ? el('button', { class: 'nut', chu: 'Đổi khóa', onclick: () => moCai() }) : '')) : '',
      kq.chu ? veChu(mang(kq.tra).length ? boHua(kq.chu) : kq.chu) : '', x.dan ? el('div', { class: 'hang' }, el('button', { class: 'nut sang', chu: 'Đọc tin nhắn này', onclick: () => moDan() }), el('button', { class: 'nut', chu: 'Vẫn gửi cho AI', onclick: () => { nho.ds = nho.ds.filter(y => y !== x); gui1(x.h, true); } })) : '',
      x.ghi && x.ghi.length ? veGhi(x) : '', x.de ? veXep(x) : '', ...mang(kq.tra).slice(0, 4).map(q => { try { return veTra(q || {}); } catch (e) { console.error(e); return ''; } }),
      chayNut.length ? el('div', { class: 'hang' }, ...chayNut.map(k => el('button', { class: 'nut', onclick: nut[k][1] }, nut[k][0], ic('toi')))) : '',
      x.nho && x.nho.length ? el('div', { class: 'phu' }, ...x.nho.map(n => el('div', { class: 'aiM' }, el('span', { chu: 'Đã nhớ: ' + n.chu }), dsNho().some(y => y.id === n.id) ? lk('Bỏ', async () => { await datNho(dsNho().filter(y => y.id !== n.id)); veDs(); }) : el('span', { chu: '(đã bỏ)' })))) : '',
      cuoi && !dang && mang(kq.hoi).length ? el('div', { class: 'hang' }, ...mang(kq.hoi).slice(0, 2).map(h => el('button', { class: 'chip', chu: chuS(h, 70), onclick: () => gui1(chuS(h, 70)) }))) : '');
  }
  /** Kết quả đã nằm ngay dưới, nên bỏ những câu hứa kiểu "mình tra cho bạn nhé" nếu AI vẫn viết. */
  const boHua = t => String(t || '').replace(/[,;]?\s*(?:(?:để|chờ|đợi)\s+)?mình\s+(?:(?:sẽ|đang)\s+)?(?:tra|tìm|kiểm tra|xem|tính|liệt kê)(?:\s+(?:cứu|lại|thử|giúp|cho|ngay|bạn|xem|luôn|chút|một|nhé|nha|đây))*\s*(?=[.!:…\n]|$)/giu, '').replace(/([.!?:…])\s*[.!:…]+/g, '$1').replace(/^[\s.,!:…]+/, '').trim();
  function veDs() {
    if (!khungDs || !D || !nho) return;
    khungDs.replaceChildren(...(nho.ds.length ? nho.ds.slice(-20).map((x, i, a) => veLuot(x, i === a.length - 1)) : [el('div', { class: 'aiR' }, el('h2', { chu: 'Nhắn để ghi, hoặc hỏi về sổ' }), phu('Ví dụ nhắn “sáng ăn phở 45k, đổ xăng 80k”. AI tách từng khoản và chọn nhóm giúp bạn.'), el('div', { class: 'hang' }, ...MAU().map(h => el('button', { class: 'chip', chu: h, onclick: () => gui1(h) }))))]));
    if (o) o.nut.disabled = !!dang;
  }
  function khungGo() {
    if (o) return o.e;
    const t = el('textarea', { class: 'nhapo', rows: 1, maxlength: 1200, placeholder: 'Nhắn cho AI', 'aria-label': 'Nhắn cho AI', enterkeyhint: 'send' }), b = el('button', { class: 'nut sang tron', 'aria-label': 'Gửi' }, ic('len')), cao = () => { t.style.height = 'auto'; t.style.height = Math.min(160, t.scrollHeight) + 'px'; };
    const chay = () => { const h = t.value.trim(); if (!h || dang) return; t.value = ''; cao(); if (camUng.matches) t.blur(); gui1(h); };
    t.oninput = cao; t.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); chay(); } }; b.onclick = chay;
    o = { t, nut: b, e: el('div', { class: 'aiB' }, t, b) }; return o.e;
  }
  const chuGui = () => 'Gửi Gemini: câu bạn gõ, tên nhóm' + (coTong() ? ', tổng từng nhóm' : '') + '. ';
  function trang() {
    if (!ri() && phienAi !== phien) { if (nho) nho.ds = []; phienAi = phien; } // Sổ trên máy chủ: khóa app là quên các lượt hỏi.
    if (!nho) { mo().then(() => { if (TR === 'ai' && D) ve(); }, e => bao(e.message)); return [el('div', { class: 'xuong' }, el('i'), el('i'))]; }
    if (!nho.khoa) return caiKhoa();
    khungDs = el('div', { class: 'aiW', 'aria-live': 'polite' }); const co = o && document.activeElement === o.t, e = khungGo(); veDs();
    if (co) queueMicrotask(() => o.t.focus({ preventScroll: true }));
    return [el('div', { class: 'aiP' }, khungDs, el('div', { class: 'aiF' }, e, el('div', { class: 'phu aiG0' }, el('span', { class: 'aiGui', chu: chuGui() }), el('span', { chu: 'AI có thể nhầm. ' }), lk('Khóa và bộ nhớ', () => moCai()))))];
  }
  /* Ba hình cho người chưa từng lấy khóa. Vẽ lại bằng manN như phần nối ngân hàng, không phải ảnh chụp trang của Google. */
  const HINH_KHOA = [
    ['Đăng nhập Gmail', 'Google hỏi điều khoản thì đánh dấu đồng ý rồi bấm tiếp.', [['tieu', 'Điều khoản sử dụng'], ['tich', 'Tôi đồng ý', 1, 1], ['phai', ['nut', 'Tiếp tục', 2]]]],
    ['Tạo khóa', 'Danh sách đã có sẵn khóa thì bỏ qua bước này.', [['tieu', 'API Keys'], ['phai', ['nut', 'Create API key', 1]], ['duong'], ['chu', 'Chưa có khóa nào']]],
    ['Chép khóa', 'Bấm vào khóa, chép nguyên cả chuỗi rồi quay lại đây.', [['tieu', 'API Keys'], ['o', 'Khóa của bạn', 'AQ.Ab8RN6…'], ['phai', ['nut', 'Copy key', 1]]]]
  ];
  const DANG_KHOA = /(?:AIza[\w-]{30,}|AQ\.[\w.-]{20,})/;
  let daMoTrang = false;
  function caiKhoa() {
    const k = el('input', { class: 'nhapo', type: 'password', autocomplete: 'off', placeholder: 'Dán khóa vào đây', 'aria-label': 'Khóa Gemini' }), loi = el('div', { class: 'loi', role: 'alert', hidden: true }), luu = el('button', { class: 'nut', chu: 'Bật Hỏi AI' }), tay = el('div', { class: 'aiKt', hidden: true }, k, el('div', {}, luu));
    const bat = async v => { const may = await doMay(v).catch(e => { throw e.ma === 401 ? new Error('Google không nhận khóa này. Hãy chép lại, hoặc tạo khóa mới.') : e; }); Object.assign(nho, { khoa: v, may, het: {}, doLuc: Date.now() }); await cat(); daMoTrang = false; dongHop(); if (TR === 'ai') ve(); else di('ai'); bao('Đã bật Hỏi AI'); };
    const hienTay = () => { tay.hidden = false; nutTay.hidden = true; k.focus(); }, nutTay = lk('Dán bằng tay', hienTay);
    const batTay = () => lamHop(luu, loi, async () => { const v = (k.value.match(DANG_KHOA) || [k.value.trim()])[0]; if (!/^[\w.-]{20,200}$/.test(v)) throw new Error('Chuỗi này không giống khóa Gemini. Hãy chép lại nguyên khóa.'); await bat(v); }, 'Đang thử khóa…').then(x => { if (!x) k.focus(); });
    luu.onclick = batTay; k.addEventListener('keydown', e => { if (e.key === 'Enter') batTay(); }); k.addEventListener('paste', () => setTimeout(() => { if (DANG_KHOA.test(k.value) && !luu.disabled) batTay(); }));
    // Chỉ lấy chuỗi đúng dạng khóa. Thứ khác đang nằm trong bộ nhớ tạm (mật khẩu, tin nhắn) thì không giữ, không gửi đi đâu.
    const dan = el('button', { class: 'nut' + (daMoTrang ? ' sang' : ''), chu: 'Dán khóa và bật' });
    dan.onclick = () => lamHop(dan, loi, async () => {
      let v; try { v = await navigator.clipboard.readText(); } catch (e) { hienTay(); throw new Error('Máy chưa cho app đọc bộ nhớ tạm. Hãy giữ vào ô dưới rồi chọn Dán.'); }
      const m = v.match(DANG_KHOA); if (!m) { hienTay(); throw new Error(v.trim() ? 'Thứ vừa chép không giống khóa Gemini. Hãy chép lại khóa, hoặc dán vào ô dưới.' : 'Chưa thấy khóa nào được chép. Hãy mở trang lấy khóa, chép khóa rồi bấm lại.'); }
      await bat(m[0]);
    }, 'Đang thử khóa…');
    const mo1 = el('a', { class: 'nut' + (daMoTrang ? '' : ' sang'), href: LAY_KHOA, target: '_blank', rel: 'noopener noreferrer', chu: 'Mở trang lấy khóa', onclick: () => { daMoTrang = true; mo1.classList.remove('sang'); dan.classList.add('sang'); } });
    return [el('div', { class: 'hep aiK' }, el('h2', { chu: 'Bật Hỏi AI bằng tài khoản Google của bạn' }), el('p', { chu: 'Nhắn để ghi chi tiêu, hỏi về sổ, hỏi cách dùng app. AI là Gemini của Google, chạy bằng khóa miễn phí của riêng bạn. Làm một lần trên mỗi máy.' }),
      el('ol', { class: 'aiKh', tabindex: '0', 'aria-label': 'Ba bước lấy khóa' }, ...HINH_KHOA.map(([t, l, o], i) => el('li', {}, el('b', { chu: (i + 1) + '. ' + t }), phu(l), manN({ url: 'aistudio.google.com', o }, t)))), phu('Hình vẽ minh họa, trang của Google có thể khác đôi chút.'),
      el('div', { class: 'hang' }, mo1, dan), loi, tay, el('div', {}, nutTay),
      el('section', { class: 'viec doc aiY' }, el('div', {}, el('b', { chu: 'Nên biết trước khi bật' }), dsCham(['Gửi cho Gemini: câu bạn gõ, tên các nhóm' + (coTong() ? ', tổng tiền từng nhóm mỗi tháng' : '') + ' và điều bạn dặn nhớ.', 'Không gửi: từng khoản trong sổ, nội dung chuyển khoản, nơi chi, số dư. Máy bạn tự tra những phần này.', 'Với khóa miễn phí, Google được dùng nội dung gửi lên để cải thiện sản phẩm và có thể có người đọc. Đừng gõ số tài khoản hay mật khẩu.', 'Google yêu cầu người dùng khóa từ 18 tuổi. Mỗi khóa có số lượt hỏi miễn phí giới hạn trong ngày.', 'Khóa được mã hóa và chỉ nằm trên máy này. Máy khác thì dán lại một lần.']))))];
  }
  function moCai() {
    if (!nho) return mo().then(moCai); const bn = dsNho();
    hop(el('h2', { chu: 'Khóa và bộ nhớ' }), phu(chuGui() + 'Không gửi từng khoản, nơi chi, số dư.'), nho.khoa ? el('div', { class: 'aiM' }, el('div', {}, el('b', { chu: 'Khóa Gemini của bạn đang bật' }), phu('Kết thúc bằng …' + nho.khoa.slice(-4) + ', chỉ nằm trên máy này.')), lk('Gỡ khóa', () => hoiChac('Gỡ khóa Gemini?', 'Hỏi AI sẽ tắt trên máy này. Sổ và bộ nhớ vẫn còn. Muốn hủy hẳn khóa thì xóa nó ở trang lấy khóa của Google.', 'Gỡ khóa', async () => { Object.assign(nho, { khoa: '', may: [], het: {} }); await cat(); if (TR === 'ai') ve(); }), 'do')) : el('button', { class: 'nut', chu: 'Dán khóa', onclick: () => { dongHop(); di('ai'); } }),
      el('section', {}, el('h3', { chu: 'AI đang nhớ' }), bn.length ? el('div', {}, ...bn.map(x => el('div', { class: 'aiM' }, el('span', { chu: x.chu }), lk('Bỏ', async () => { await datNho(dsNho().filter(y => y.id !== x.id)); moCai(); if (TR === 'ai') veDs(); })))) : phu('Chưa có gì. Hãy dặn, ví dụ “nhớ là Circle K luôn vào Ăn uống”.'), phu(ri() ? (ri().tt.mail ? 'Bộ nhớ đi cùng sổ trong Google Drive của ' + ri().tt.mail + '. Mỗi tài khoản một bộ nhớ riêng.' : 'Bộ nhớ nằm cùng sổ trên máy này. Đăng nhập Google thì máy khác của bạn cũng có.') : 'Bộ nhớ chỉ nằm trên máy này.', { style: 'margin-top:8px' })),
      nho.ds.length ? el('div', {}, lk('Xóa ' + nho.ds.length + ' lượt hỏi', async () => { nho.ds = []; await cat(); dongHop(); if (TR === 'ai') ve(); })) : '', el('div', { class: 'doi' }, el('span'), nutDong()));
  }
  const laTinNganHang = h => { const k = kd(h); return h.length > 45 && /\b(so du|sd|sdc|so du cuoi|tk|gd)\b/.test(k) && /\d{3}[.,]\d{3}/.test(h) && /vnd|vcb|tk|\bgd\b/.test(k); };
  async function gui1(h, van) {
    if (dang || !h) return; await mo(); if (TR !== 'ai') di('ai'); if (!nho.khoa) { if (o) o.t.value = h; return; }
    if (!van && D.dan && laTinNganHang(h)) { nho.ds.push({ h, luc: Date.now(), dan: 1, kq: { chu: 'Đây giống tin nhắn của ngân hàng. App đọc được ngay trên máy, không cần gửi cho AI. Bấm nút dưới rồi dán lại tin nhắn.' } }); cat(); veDs(); return cuonCuoi(); }
    const x = { h, luc: Date.now(), dang: 1 }; dang = x; const vg = vuaGhi(), truoc = nho.ds; let n = null;
    try { n = await noiDung(h); } catch (e) { console.error(e); }
    nho.ds = [...truoc, x].slice(-20); veDs(); cuonCuoi();
    try {
      if (!n) throw new Error('Chưa đọc được sổ. Hãy thử lại.');
      if (Date.now() - (nho.doLuc || 0) > 7 * 864e5 || !nho.may.length) await doMay(nho.khoa).then(may => { nho.may = may; nho.doLuc = Date.now(); }, e => { if (e.ma === 401) throw e; });
      const { j } = await hoiGem(...n, x); if (!D) { delete x.dang; x.loi = 'App đã khóa giữa chừng nên chưa làm gì. Hãy gửi lại.'; return; }
      x.kq = { chu: chuS0(j.chu), tra: mang(j.tra).slice(0, 4), mo: mang(j.mo).slice(0, 3), hoi: mang(j.hoi).slice(0, 2) }; delete x.dang; dang = null;
      const g = ghiKhoan(j.ghi); if (g.length) x.ghi = g; const s = suaKhoan(j.sua, vg); if (s.length) x.ghi = [...(x.ghi || []), ...s];
      if (mang(j.xep).length) x.de = { kieu: 'xep', ds: doiXep(j.xep) }; else if (mang(j.tu_khoa).length) x.de = { kieu: 'tu', ds: doanXep(j.tu_khoa) };
      if (HA_DAN.test(kd(h))) { const ds = [...dsNho()], bo = new Set(mang(j.quen).map(String)), con = ds.filter(y => !bo.has(y.id)), moi = []; mang(j.nho).slice(0, 3).forEach(c => { const t = chuS(c, 160); if (t && !con.some(y => kd(y.chu) === kd(t))) { const m = { id: maSo(4), chu: t, luc: Date.now() }; con.push(m); moi.push(m); } }); if (moi.length || con.length !== ds.length) { await datNho(con); if (moi.length) x.nho = moi; } }
      if (!x.kq.chu && !x.ghi && !x.de && !x.kq.tra.length) x.kq.chu = 'Mình chưa hiểu ý bạn. Bạn nói rõ hơn được không?';
    } catch (e) { x.loi = e.message; x.ma = e.ma; } finally { delete x.dang; delete x.cho; dang = null; cat(); if (D && TR === 'ai') { veDs(); cuonCuoi(); } }
  }
  const chuS0 = t => String(t == null ? '' : t).trim().slice(0, 8000);
  const cuonCuoi = () => requestAnimationFrame(() => { const e = khungDs && khungDs.lastElementChild; if (e && e.classList.contains('aiL')) e.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); });
  return NOI ? { trang, mo: h => { if (h) { mo().then(() => gui1(h)); } else di('ai'); }, cai: moCai } : null;
})();
