(function () {
  'use strict';

  var PitchPro = window.PitchPro;
  var Store = PitchPro.Store;
  var XmlEngine = PitchPro.XmlEngine;
  var Common = PitchPro.Common;
  var esc = Common.esc;

  var state = Store.loadState();

  function postXmlJson(path, body) {
    return fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (data) {
        if (!response.ok) throw new Error(data.thongBao || data.error || 'Máy chủ từ chối yêu cầu XML.');
        return data;
      });
    });
  }

  var ui = {
    ownerTab: 'dashboard', // 'dashboard' | 'config' | 'xml'
    xpathInput: "//San[@loai='San11']/KhungGio[@trangThai='TRONG']",
    xpathResult: null,
    xmlConfigDraft: null,
    xmlValidationResult: null
  };

  function renderOwnerDashboardTab() {
    var totalRev = 0, recurringCount = 0, cancelCount = 0;
    for (var i = 0; i < state.bookings.length; i++) {
      var b = state.bookings[i];
      if (b.status === 'COMPLETED' || b.status === 'PLAYING' || b.status === 'CONFIRMED' || b.status === 'RECURRING') totalRev += (b.status === 'COMPLETED' ? b.totalAmount : b.depositAmount);
      if (b.type === 'RECURRING') recurringCount++;
      if (b.status.indexOf('CANCEL') === 0 || b.status === 'EXPIRED') cancelCount++;
    }
    var histTotal = 0;
    for (var d = 0; d < state.dailyRevenueHistory.length; d++) {
      var hd = state.dailyRevenueHistory[d];
      histTotal += hd.recurring + hd.single + hd.service;
    }
    var displayMonthRev = 148500000 + histTotal + totalRev;

    var svgBars = '', maxVal = 12000000;
    for (var idx = 0; idx < state.dailyRevenueHistory.length; idx++) {
      var item = state.dailyRevenueHistory[idx], x = 75 + idx * 88;
      var hRec = Math.round((item.recurring / maxVal) * 190), hSin = Math.round((item.single / maxVal) * 190), hSrv = Math.round((item.service / maxVal) * 190);
      var yRec = 215 - hRec, ySin = yRec - hSin, ySrv = ySin - hSrv;
      var totTr = ((item.recurring + item.single + item.service) / 1000000).toFixed(1) + 'Tr';
      svgBars += '<rect x="' + x + '" y="' + yRec + '" width="44" height="' + hRec + '" fill="#1B4332"/><rect x="' + x + '" y="' + ySin + '" width="44" height="' + hSin + '" fill="#10B981"/><rect x="' + x + '" y="' + ySrv + '" width="44" height="' + hSrv + '" rx="3" fill="#F59E0B"/><text x="' + (x + 22) + '" y="' + (ySrv - 7) + '" text-anchor="middle" fill="#0F172A" font-size="11" font-weight="700" font-family="Segoe UI">' + totTr + '</text><text x="' + (x + 22) + '" y="236" text-anchor="middle" fill="#475569" font-size="11.5" font-weight="700" font-family="Segoe UI">' + esc(item.day) + '</text>';
    }

    var pitchBars = [
      { name: 'Sân 11 - Số 1', pct: 89, color: '#059669' },
      { name: 'Sân 7 - Số 1', pct: 91, color: '#10b981' },
      { name: 'Sân 7 - Số 2', pct: 84, color: '#0284c7' },
      { name: 'Sân 5 - Số 1', pct: 82, color: '#1b4332' },
      { name: 'Sân 5 - Số 4', pct: 79, color: '#1b4332' },
      { name: 'Sân 11 - Số 2', pct: 74, color: '#f59e0b' }
    ].map(function (pb) {
      return '<div style="margin-bottom:10px;"><div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:700;"><span>' + pb.name + '</span><span>' + pb.pct + '%</span></div><div class="bar-bg"><div class="bar-fill" style="width:' + pb.pct + '%;background:' + pb.color + ';"></div></div></div>';
    }).join('');

    return (
      '<div class="grid-4"><div class="kpi-card"><div class="kpi-lbl">Tổng doanh thu (Ước tính Tháng)</div><div class="kpi-val" style="color:#1b4332;">' + Store.formatVND(displayMonthRev) + '</div><div class="kpi-sub">Bao gồm dữ liệu trực tiếp từ các đơn mới</div></div><div class="kpi-card"><div class="kpi-lbl">Tỷ lệ lấp đầy (11 sân)</div><div class="kpi-val" style="color:#0284c7;">81.2%</div><div class="kpi-sub">6 Sân 5 • 3 Sân 7 • 2 Sân 11</div></div><div class="kpi-card"><div class="kpi-lbl">Đơn đang hoạt động / Định kỳ</div><div class="kpi-val" style="color:#d97706;">' + state.bookings.length + ' đơn</div><div class="kpi-sub">Định kỳ: ' + recurringCount + ' • Đã/Đang hủy: ' + cancelCount + '</div></div><div class="kpi-card"><div class="kpi-lbl">Xuất dữ liệu Báo cáo (XML)</div><div style="margin-top:10px;"><button class="btn btn-dark" style="width:100%;" onclick="window.PitchPro.App.downloadRevenueReport()">⬇ Tải BaoCaoDoanhThu.xml</button></div></div></div>' +
      '<div class="grid-2"><div class="ops-card"><div class="card-header"><div class="card-title">Cơ cấu Doanh thu 7 ngày gần nhất <span class="uc-badge">UC27</span></div><div style="display:flex;gap:12px;font-size:11.5px;font-weight:700;"><span>■ Định kỳ (#1B4332)</span><span style="color:#059669;">■ Đặt lẻ</span><span style="color:#d97706;">■ Dịch vụ</span></div></div><svg viewBox="0 0 700 248" width="100%" height="248"><line x1="55" y1="25" x2="680" y2="25" stroke="#e2e8f0" stroke-dasharray="4 4"/><line x1="55" y1="120" x2="680" y2="120" stroke="#e2e8f0" stroke-dasharray="4 4"/><line x1="55" y1="215" x2="680" y2="215" stroke="#cbd5e1" stroke-width="1.5"/><text x="48" y="29" text-anchor="end" fill="#64748b" font-size="11">12Tr</text><text x="48" y="124" text-anchor="end" fill="#64748b" font-size="11">6Tr</text><text x="48" y="219" text-anchor="end" fill="#64748b" font-size="11">0đ</text>' + svgBars + '</svg></div><div class="ops-card"><div class="card-header"><div class="card-title">Hiệu suất &amp; Tỷ lệ Lấp đầy theo sân <span class="uc-badge">UC27</span></div></div>' + pitchBars + '</div></div>'
    );
  }

  function renderOwnerConfigTab() {
    var pol = state.policies;
    var slots = Store.getTimeSlots(state);
    var pitchRows = state.pitches.map(function (p) {
      return '<tr><td><strong>' + esc(p.id) + '</strong></td><td>' + esc(p.name) + '</td><td>' + esc(p.typeLabel) + '</td><td><span class="status-pill sp-green">Sân độc lập</span></td><td><button class="btn btn-sm ' + (p.active ? 'btn-outline' : 'btn-danger') + '" onclick="window.PitchPro.App.togglePitchActive(\'' + p.id + '\')">' + (p.active ? 'Đang khai thác' : 'Ngừng kinh doanh') + '</button></td></tr>';
    }).join('');
    var staffRows = state.staff.map(function (st) {
      return '<tr>' +
        '<td><strong>' + esc(st.username) + '</strong><div style="font-size:11px;color:#64748b;">' + esc(st.email || '') + '</div></td>' +
        '<td><strong>' + esc(st.fullName) + '</strong><div style="font-size:11.5px;color:#475569;">' + esc(st.role) + '</div></td>' +
        '<td>' + (st.active ? '<span class="status-pill sp-green">Hoạt động</span>' : '<span class="status-pill sp-gray">Đã khóa</span>') + '</td>' +
        '<td><div style="display:flex;gap:5px;flex-wrap:wrap;">' +
        '<button class="btn btn-sm btn-blue" onclick="window.PitchPro.App.openStaffModal(\'' + st.id + '\')">✏️ Sửa</button>' +
        '<button class="btn btn-sm btn-ghost-dark" onclick="window.PitchPro.App.toggleStaffActive(\'' + st.id + '\')">' + (st.active ? 'Khóa' : 'Mở') + '</button>' +
        '<button class="btn btn-sm btn-danger" onclick="window.PitchPro.App.openDeleteStaffModal(\'' + st.id + '\')">🗑️ Xóa</button>' +
        '</div></td></tr>';
    }).join('');

    var tierMap = { low: 'Thấp điểm', peak: 'Cao điểm', gold: 'Giờ vàng', late: 'Tối muộn' };
    var slotRows = slots.map(function (sl) {
      var pTypes = (sl.pitchTypes && sl.pitchTypes.length) ? sl.pitchTypes : ['San5', 'San7', 'San11'];
      var pts = (pTypes.length === 3)
        ? '<span class="status-pill sp-green">Tất cả (Sân 5, 7, 11)</span>'
        : pTypes.map(function (pt) {
            return '<span class="status-pill sp-blue" style="margin-right:4px;">' + esc(pt.replace('San', 'Sân ')) + '</span>';
          }).join('');
      var p5 = (sl.prices && typeof sl.prices.San5 === 'number') ? sl.prices.San5 : (pol.prices.San5[sl.tier] || 260000);
      var p7 = (sl.prices && typeof sl.prices.San7 === 'number') ? sl.prices.San7 : (pol.prices.San7[sl.tier] || 520000);
      var p11 = (sl.prices && typeof sl.prices.San11 === 'number') ? sl.prices.San11 : (pol.prices.San11[sl.tier] || 1100000);
      var priceParts = [];
      if (pTypes.indexOf('San5') !== -1) priceParts.push('S5: <strong>' + Store.formatVND(p5) + '</strong>');
      if (pTypes.indexOf('San7') !== -1) priceParts.push('S7: <strong>' + Store.formatVND(p7) + '</strong>');
      if (pTypes.indexOf('San11') !== -1) priceParts.push('S11: <strong>' + Store.formatVND(p11) + '</strong>');
      return '<tr>' +
        '<td><strong>' + esc(sl.id) + '</strong></td>' +
        '<td><strong>' + esc(sl.label) + '</strong><div style="font-size:11px;color:#64748b;">Bắt đầu: ' + esc(sl.start) + ' • Kết thúc: ' + esc(sl.end) + '</div></td>' +
        '<td><span class="status-pill sp-amber">' + esc(sl.tierLabel) + '</span> <span style="font-size:11px;color:#64748b;">(' + esc(tierMap[sl.tier] || sl.tier) + ')</span></td>' +
        '<td style="font-size:12px;">' + priceParts.join(' • ') + '</td>' +
        '<td>' + pts + '</td>' +
        '<td><div style="display:flex;gap:6px;flex-wrap:wrap;">' +
        '<button class="btn btn-sm btn-blue" onclick="window.PitchPro.App.openTimeSlotModal(\'' + sl.id + '\')">✏️ Sửa giờ &amp; giá</button>' +
        '<button class="btn btn-sm btn-danger" onclick="window.PitchPro.App.openDeleteTimeSlotModal(\'' + sl.id + '\')">🗑️ Xóa</button>' +
        '</div></td></tr>';
    }).join('');

    return (
      '<div class="ops-card"><div class="card-header"><div class="card-title">Cấu hình Bảng giá &amp; Chính sách Cọc / Giữ chỗ <span class="uc-badge amber">UC24 • UC25</span></div></div><div class="form-grid">' +
      '<div class="field"><label>Tỷ lệ tiền cọc tối thiểu (%)</label><input id="pol-dep" class="input" type="number" min="10" max="100" value="' + pol.depositPercent + '"/></div>' +
      '<div class="field"><label>Thời gian giữ slot chờ thanh toán (phút)</label><input id="pol-hold" class="input" type="number" min="5" max="60" value="' + pol.holdMinutes + '"/></div>' +
      '<div class="field"><label>Mốc hủy hoàn 100% cọc trước giờ đá (giờ)</label><input id="pol-refund" class="input" type="number" min="0" max="72" value="' + pol.refundCutoffHours + '"/></div>' +
      '<div class="field"><label>Ưu đãi khách đặt định kỳ (%)</label><input id="pol-rec" class="input" type="number" min="0" max="50" value="' + pol.recurringDiscountPercent + '"/></div>' +
      '<div class="field"><label>Giá Sân 5 giờ vàng (VNĐ)</label><input id="pol-p5" class="input" type="number" value="' + pol.prices.San5.gold + '"/></div>' +
      '<div class="field"><label>Giá Sân 7 giờ vàng (VNĐ)</label><input id="pol-p7" class="input" type="number" value="' + pol.prices.San7.gold + '"/></div>' +
      '<div class="field"><label>Giá Sân 11 giờ vàng (VNĐ)</label><input id="pol-p11" class="input" type="number" value="' + pol.prices.San11.gold + '"/></div></div>' +
      '<div style="margin-top:14px;text-align:right;"><button class="btn btn-primary" onclick="window.PitchPro.App.saveOwnerPolicies()">Lưu Chính sách &amp; Đồng bộ toàn hệ thống</button></div></div>' +

      '<div class="ops-card">' +
      '<div class="card-header"><div><div class="card-title">⏰ Quản lý Khung giờ &amp; Giá từng Khung cho các Sân (' + slots.length + ' khung giờ) <span class="uc-badge">UC24 • Khung giờ</span></div>' +
      '<div style="font-size:12px;color:#64748b;margin-top:2px;">Thêm khung giờ sáng/trưa hoặc chỉnh sửa giờ bắt đầu – kết thúc và đơn giá riêng cho từng loại sân 5, 7, 11.</div></div>' +
      '<button class="btn btn-primary" onclick="window.PitchPro.App.openTimeSlotModal(\'\')">+ Thêm khung giờ mới</button></div>' +
      '<table class="data-table"><thead><tr><th>Mã</th><th>Khung giờ thi đấu</th><th>Nhóm mức giá</th><th>Đơn giá cơ bản (S5 / S7 / S11)</th><th>Loại sân áp dụng</th><th>Thao tác</th></tr></thead><tbody>' + slotRows + '</tbody></table>' +
      '</div>' +

      '<div class="grid-2">' +
      '<div class="ops-card"><div class="card-header"><div class="card-title">Danh mục 11 Sân (6 Sân 5 • 3 Sân 7 • 2 Sân 11) <span class="uc-badge amber">UC23</span></div></div><table class="data-table"><thead><tr><th>Mã</th><th>Tên sân</th><th>Loại</th><th>Hình thức</th><th>Trạng thái</th></tr></thead><tbody>' + pitchRows + '</tbody></table></div>' +
      '<div class="ops-card"><div class="card-header"><div class="card-title">👥 Quản lý Nhân sự Vận hành (' + state.staff.length + ') <span class="uc-badge">UC26</span></div><button class="btn btn-sm btn-primary" onclick="window.PitchPro.App.openStaffModal(\'\')">+ Thêm nhân sự</button></div><table class="data-table"><thead><tr><th>Tài khoản</th><th>Họ tên &amp; Vai trò</th><th>Trạng thái</th><th>Thao tác (Thêm / Sửa / Xóa)</th></tr></thead><tbody>' + staffRows + '</tbody></table></div>' +
      '</div>'
    );
  }

  function renderOwnerXmlTab() {
    var cfgXml = ui.xmlConfigDraft !== null ? ui.xmlConfigDraft : XmlEngine.buildConfigXml(state);
    var schXml = XmlEngine.buildScheduleXml(state, state.activeDate);
    var valHtml = ui.xmlValidationResult ? (ui.xmlValidationResult.valid
      ? '<div style="background:#dcfce7;color:#166534;padding:9px 12px;border-radius:9px;font-size:12.5px;font-weight:700;margin-top:8px;">✓ Hợp lệ 100% theo quy tắc XSD (Cú pháp XML, miền giá trị @tyLeCoc và @giuChoPhut).</div>'
      : '<div style="background:#fee2e2;color:#991b1b;padding:9px 12px;border-radius:9px;font-size:12.5px;font-weight:700;margin-top:8px;">✕ Lỗi kiểm tra XSD:<br>' + ui.xmlValidationResult.errors.map(esc).join('<br>') + '</div>') : '';

    var xpResHtml = ui.xpathResult ? (!ui.xpathResult.ok
      ? '<div style="background:#fee2e2;color:#991b1b;padding:9px 12px;border-radius:9px;font-size:12.5px;font-weight:700;margin-top:8px;">' + esc(ui.xpathResult.error) + '</div>'
      : '<div style="background:#ecfdf5;border:1px solid #6ee7b7;border-radius:9px;padding:10px;margin-top:8px;font-size:12px;"><strong>Tìm thấy ' + ui.xpathResult.count + ' kết quả:</strong><pre style="margin-top:6px;white-space:pre-wrap;font-family:Consolas,monospace;color:#064e3b;">' + esc(ui.xpathResult.items.join('\n') || '(Không có node khớp)') + '</pre></div>') : '';

    return (
      '<div class="grid-2"><div class="ops-card"><div class="card-header"><div class="card-title">1. Cấu hình Hệ thống (XML + XSD Validation)</div><div style="display:flex;gap:6px;flex-wrap:wrap;"><button class="btn btn-sm btn-primary" onclick="window.PitchPro.App.validateXmlConfig()">✓ Kiểm tra XSD</button><button class="btn btn-sm btn-outline" onclick="window.PitchPro.App.loadXmlConfigFromServer()">↻ Nạp từ SQL</button><button class="btn btn-sm btn-outline" onclick="window.PitchPro.App.applyXmlConfigToServer()">⬆ Áp dụng vào SQL</button><button class="btn btn-sm btn-outline" onclick="window.PitchPro.App.downloadConfigXml()">⬇ Tải .xml</button></div></div><textarea id="xml-cfg-editor" class="xml-code" oninput="window.PitchPro.App.onXmlDraftInput(this.value)">' + esc(cfgXml) + '</textarea>' + valHtml + '</div>' +
      '<div class="ops-card"><div class="card-header"><div class="card-title">2. Truy vấn Lịch trống bằng XPath trực tiếp</div><button class="btn btn-sm btn-outline" onclick="window.PitchPro.App.downloadScheduleXml()">⬇ Tải lich_san.xml</button></div><div style="display:flex;gap:8px;margin-bottom:8px;"><input id="xpath-expr" class="input" value="' + esc(ui.xpathInput) + '" /><button class="btn btn-blue" onclick="window.PitchPro.App.execXPath()">Chạy XPath</button></div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;"><button class="btn btn-sm btn-ghost-dark" onclick="window.PitchPro.App.presetXPath(\'//San[@loai=\\\'San11\\\']/KhungGio[@trangThai=\\\'TRONG\\\']\')">Sân 11 còn trống</button><button class="btn btn-sm btn-ghost-dark" onclick="window.PitchPro.App.presetXPath(\'//San[@loai=\\\'San7\\\']/KhungGio[@trangThai=\\\'TRONG\\\']\')">Sân 7 còn trống</button><button class="btn btn-sm btn-ghost-dark" onclick="window.PitchPro.App.presetXPath(\'//KhungGio[@trangThai=\\\'BAO_TRI\\\']\')">Slot bảo trì</button><button class="btn btn-sm btn-ghost-dark" onclick="window.PitchPro.App.presetXPath(\'count(//KhungGio[@trangThai=\\\'TRONG\\\'])\')">Đếm tổng slot trống</button></div>' + xpResHtml + '<details style="margin-top:10px;"><summary style="cursor:pointer;font-size:12.5px;font-weight:700;color:#475569;">Xem dữ liệu lich_san.xml (' + esc(state.activeDate) + ')</summary><textarea class="xml-code" style="min-height:170px;margin-top:8px;" readonly>' + esc(schXml) + '</textarea></details></div></div>'
    );
  }

  function renderOwnerShell() {
    var tabsHtml =
      '<button class="tab-btn ' + (ui.ownerTab === 'dashboard' ? 'active' : '') + '" onclick="window.PitchPro.App.setOwnerTab(\'dashboard\')">📊 Dashboard &amp; Doanh thu (UC27)</button>' +
      '<button class="tab-btn ' + (ui.ownerTab === 'config' ? 'active' : '') + '" onclick="window.PitchPro.App.setOwnerTab(\'config\')">⚙️ 11 Sân, Bảng giá &amp; Chính sách (UC23–26)</button>' +
      '<button class="tab-btn ' + (ui.ownerTab === 'xml' ? 'active' : '') + '" onclick="window.PitchPro.App.setOwnerTab(\'xml\')">🧩 Trung tâm XML • XSD • XPath</button>';
    var body = ui.ownerTab === 'dashboard' ? renderOwnerDashboardTab() : ui.ownerTab === 'config' ? renderOwnerConfigTab() : renderOwnerXmlTab();
    return '<div class="subnav-bar"><div class="subnav-tabs">' + tabsHtml + '</div><span class="uc-badge amber">Chủ khu vận động (Owner)</span></div>' + body;
  }

  function openStaffModal(staffId) {
    var st = null;
    if (staffId) {
      for (var i = 0; i < state.staff.length; i++) if (state.staff[i].id === staffId) { st = state.staff[i]; break; }
    }
    var isEdit = Boolean(st);
    Common.openModal(
      '<div class="modal-head"><strong>' + (isEdit ? ('Chỉnh sửa Nhân sự ' + esc(st.id)) : 'Thêm Nhân sự Quản lý mới (UC26)') + '</strong><button class="modal-close" onclick="window.PitchPro.App.closeModal()">×</button></div>' +
      '<div class="form-grid" style="grid-template-columns:1fr 1fr;">' +
      '<div class="field"><label>Họ và tên</label><input id="st-fullname" class="input" value="' + esc(isEdit ? st.fullName : '') + '" placeholder="VD: Lê Hoàng Minh"/></div>' +
      '<div class="field"><label>Tên đăng nhập</label><input id="st-username" class="input" value="' + esc(isEdit ? st.username : '') + '" placeholder="VD: minh.admin"/></div>' +
      '<div class="field"><label>Email nhân sự</label><input id="st-email" class="input" type="email" value="' + esc(isEdit ? (st.email || '') : '') + '" placeholder="VD: minh@pitchpro.vn"/></div>' +
      '<div class="field"><label>Phân quyền / Ca trực</label><input id="st-role" class="input" value="' + esc(isEdit ? st.role : 'Điều phối Sân & Thu ngân') + '" placeholder="VD: Điều phối Ca Sáng"/></div>' +
      '<div class="field"><label>Mật khẩu đăng nhập</label><input id="st-password" class="input" type="text" value="' + esc(isEdit ? st.password : '123') + '" placeholder="Mặc định: 123"/></div>' +
      '<div class="field"><label>Trạng thái tài khoản</label><select id="st-active" class="select"><option value="true" ' + (!isEdit || st.active ? 'selected' : '') + '>Đang hoạt động</option><option value="false" ' + (isEdit && !st.active ? 'selected' : '') + '>Vô hiệu hóa</option></select></div>' +
      '</div>' +
      '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">' +
      '<button class="btn btn-ghost-dark" onclick="window.PitchPro.App.closeModal()">Hủy</button>' +
      '<button class="btn btn-primary" onclick="window.PitchPro.App.saveStaff(\'' + esc(staffId || '') + '\')">' + (isEdit ? 'Lưu thay đổi' : 'Thêm nhân sự') + '</button>' +
      '</div>'
    );
  }

  function openDeleteStaffModal(staffId) {
    var st = null;
    for (var i = 0; i < state.staff.length; i++) if (state.staff[i].id === staffId) { st = state.staff[i]; break; }
    if (!st) return;
    Common.openModal(
      '<div class="modal-head"><strong>Xác nhận Xóa Nhân sự</strong><button class="modal-close" onclick="window.PitchPro.App.closeModal()">×</button></div>' +
      '<p style="font-size:13.5px;color:#334155;">Bạn có chắc muốn xóa tài khoản nhân sự <strong>' + esc(st.fullName) + ' (' + esc(st.username) + ')</strong> không?</p>' +
      '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">' +
      '<button class="btn btn-ghost-dark" onclick="window.PitchPro.App.closeModal()">Hủy</button>' +
      '<button class="btn btn-danger" onclick="window.PitchPro.App.confirmDeleteStaff(\'' + st.id + '\')">🗑️ Xóa nhân sự</button>' +
      '</div>'
    );
  }

  function openTimeSlotModal(slotId) {
    var sl = slotId ? Common.getSlot(state, slotId) : null;
    var isEdit = Boolean(sl);
    var pTypes = (isEdit && sl.pitchTypes && sl.pitchTypes.length) ? sl.pitchTypes : ['San5', 'San7', 'San11'];
    var curTier = isEdit ? sl.tier : 'low';
    var polPrices = state.policies.prices;
    var defP5 = (isEdit && sl.prices && typeof sl.prices.San5 === 'number') ? sl.prices.San5 : (polPrices.San5[curTier] || 260000);
    var defP7 = (isEdit && sl.prices && typeof sl.prices.San7 === 'number') ? sl.prices.San7 : (polPrices.San7[curTier] || 520000);
    var defP11 = (isEdit && sl.prices && typeof sl.prices.San11 === 'number') ? sl.prices.San11 : (polPrices.San11[curTier] || 1100000);

    Common.openModal(
      '<div class="modal-head"><strong>' + (isEdit ? ('Chỉnh sửa Khung giờ &amp; Giá ' + esc(sl.id)) : 'Thêm Khung giờ &amp; Giá cho Sân bóng') + '</strong><button class="modal-close" onclick="window.PitchPro.App.closeModal()">×</button></div>' +
      '<div class="form-grid" style="grid-template-columns:1fr 1fr;">' +
      '<div class="field"><label>Giờ bắt đầu</label><input id="ts-start" class="input" type="time" value="' + esc(isEdit ? sl.start : '14:30') + '"/></div>' +
      '<div class="field"><label>Giờ kết thúc</label><input id="ts-end" class="input" type="time" value="' + esc(isEdit ? sl.end : '16:00') + '"/></div>' +
      '<div class="field"><label>Nhóm mức giá (Gợi ý giá)</label><select id="ts-tier" class="select" onchange="window.PitchPro.App.onTimeSlotTierChange(this.value)">' +
      '<option value="low" ' + (curTier === 'low' ? 'selected' : '') + '>Thấp điểm (low)</option>' +
      '<option value="peak" ' + (curTier === 'peak' ? 'selected' : '') + '>Cao điểm (peak)</option>' +
      '<option value="gold" ' + (curTier === 'gold' ? 'selected' : '') + '>Giờ vàng (gold)</option>' +
      '<option value="late" ' + (curTier === 'late' ? 'selected' : '') + '>Tối muộn (late)</option>' +
      '</select></div>' +
      '<div class="field"><label>Nhãn hiển thị trên lịch</label><input id="ts-tier-label" class="input" value="' + esc(isEdit ? sl.tierLabel : 'Khung chiều sớm') + '" placeholder="VD: Sáng sớm, Giờ vàng..."/></div>' +
      '</div>' +
      '<div style="margin-top:12px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;padding:12px;">' +
      '<div style="font-size:12.5px;font-weight:800;color:#065f46;margin-bottom:8px;">💰 Đơn giá cơ bản cho khung giờ này (VNĐ / trận)</div>' +
      '<div class="form-grid" style="grid-template-columns:1fr 1fr 1fr;gap:10px;">' +
      '<div class="field"><label>Giá Sân 5 (VNĐ)</label><input id="ts-price-San5" class="input" type="number" min="0" step="10000" value="' + defP5 + '"/></div>' +
      '<div class="field"><label>Giá Sân 7 (VNĐ)</label><input id="ts-price-San7" class="input" type="number" min="0" step="10000" value="' + defP7 + '"/></div>' +
      '<div class="field"><label>Giá Sân 11 (VNĐ)</label><input id="ts-price-San11" class="input" type="number" min="0" step="10000" value="' + defP11 + '"/></div>' +
      '</div>' +
      '<div style="font-size:11.5px;color:#047857;margin-top:6px;">Cuối tuần (Thứ 7 / Chủ Nhật) hệ thống tự động cộng thêm phụ thu ' + state.policies.weekendSurchargePercent + '% trên đơn giá này.</div>' +
      '</div>' +
      '<div class="field" style="margin-top:12px;"><label>Áp dụng cho loại sân:</label>' +
      '<div style="display:flex;gap:14px;flex-wrap:wrap;padding:8px 12px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;">' +
      '<label style="display:inline-flex;align-items:center;gap:6px;margin:0;cursor:pointer;font-size:13px;"><input id="ts-type-San5" type="checkbox" ' + (pTypes.indexOf('San5') !== -1 ? 'checked' : '') + '/> Sân 5 người</label>' +
      '<label style="display:inline-flex;align-items:center;gap:6px;margin:0;cursor:pointer;font-size:13px;"><input id="ts-type-San7" type="checkbox" ' + (pTypes.indexOf('San7') !== -1 ? 'checked' : '') + '/> Sân 7 người</label>' +
      '<label style="display:inline-flex;align-items:center;gap:6px;margin:0;cursor:pointer;font-size:13px;"><input id="ts-type-San11" type="checkbox" ' + (pTypes.indexOf('San11') !== -1 ? 'checked' : '') + '/> Sân 11 người</label>' +
      '</div></div>' +
      '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">' +
      '<button class="btn btn-ghost-dark" onclick="window.PitchPro.App.closeModal()">Hủy</button>' +
      '<button class="btn btn-primary" onclick="window.PitchPro.App.saveTimeSlot(\'' + esc(slotId || '') + '\')">' + (isEdit ? 'Lưu khung giờ &amp; giá' : 'Tạo khung giờ') + '</button>' +
      '</div>'
    );
  }

  function openDeleteTimeSlotModal(slotId) {
    var sl = Common.getSlot(state, slotId);
    if (!sl) return;
    Common.openModal(
      '<div class="modal-head"><strong>Xác nhận Xóa Khung giờ</strong><button class="modal-close" onclick="window.PitchPro.App.closeModal()">×</button></div>' +
      '<p style="font-size:13.5px;color:#334155;">Bạn có chắc muốn xóa khung giờ <strong>' + esc(sl.label) + ' (' + esc(sl.id) + ')</strong> khỏi ma trận lịch sân không?</p>' +
      '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">' +
      '<button class="btn btn-ghost-dark" onclick="window.PitchPro.App.closeModal()">Hủy</button>' +
      '<button class="btn btn-danger" onclick="window.PitchPro.App.confirmDeleteTimeSlot(\'' + sl.id + '\')">🗑️ Xóa khung giờ</button>' +
      '</div>'
    );
  }

  function render() {
    Common.renderTopNav('owner', state);
    Common.renderGlobalHoldBar(state, 'owner');
    var root = document.getElementById('app-root');
    if (root) root.innerHTML = renderOwnerShell();
  }

  Common.registerApp({
    getState: function () { return state; },
    getRole: function () { return 'owner'; },
    onRender: render,
    handlers: {
      setOwnerTab: function (tab) { ui.ownerTab = tab; render(); },
      saveOwnerPolicies: function () {
        state.policies.depositPercent = Number(document.getElementById('pol-dep').value) || 30;
        state.policies.holdMinutes = Number(document.getElementById('pol-hold').value) || 15;
        state.policies.refundCutoffHours = Number(document.getElementById('pol-refund').value) || 24;
        state.policies.recurringDiscountPercent = Number(document.getElementById('pol-rec').value) || 10;
        state.policies.prices.San5.gold = Number(document.getElementById('pol-p5').value) || 390000; state.policies.prices.San5.peak = state.policies.prices.San5.gold;
        state.policies.prices.San7.gold = Number(document.getElementById('pol-p7').value) || 740000; state.policies.prices.San7.peak = state.policies.prices.San7.gold;
        state.policies.prices.San11.gold = Number(document.getElementById('pol-p11').value) || 1650000; state.policies.prices.San11.peak = state.policies.prices.San11.gold;
        var slots = Store.getTimeSlots(state);
        for (var i = 0; i < slots.length; i++) {
          if (slots[i].tier === 'gold' || slots[i].tier === 'peak') {
            slots[i].prices = slots[i].prices || {};
            slots[i].prices.San5 = state.policies.prices.San5.gold;
            slots[i].prices.San7 = state.policies.prices.San7.gold;
            slots[i].prices.San11 = state.policies.prices.San11.gold;
          }
        }
        ui.xmlConfigDraft = null;
        Store.saveState(state);
        Common.showToast('Đã lưu chính sách mới & đồng bộ toàn hệ thống (UC24–25)!');
        render();
      },
      togglePitchActive: function (pid) { var p = Common.getPitch(state, pid); if (p) p.active = !p.active; Store.saveState(state); render(); },
      toggleStaffActive: function (sid) { for (var i = 0; i < state.staff.length; i++) if (state.staff[i].id === sid) state.staff[i].active = !state.staff[i].active; Store.saveState(state); render(); },
      openStaffModal: openStaffModal,
      saveStaff: function (staffId) {
        var fullName = (document.getElementById('st-fullname').value || '').trim();
        var username = (document.getElementById('st-username').value || '').trim();
        var email = (document.getElementById('st-email').value || '').trim();
        var role = (document.getElementById('st-role').value || '').trim() || 'Điều phối sân';
        var password = (document.getElementById('st-password').value || '').trim();
        var active = document.getElementById('st-active').value === 'true';
        if (!fullName || !username || !email || email.indexOf('@') === -1 || !password) {
          Common.showToast('Vui lòng nhập đầy đủ Họ tên, Tài khoản, Email hợp lệ và Mật khẩu!', 'red');
          return;
        }
        var unameLow = username.toLowerCase(), emailLow = email.toLowerCase();
        if (state.ownerAccount && (state.ownerAccount.username.toLowerCase() === unameLow || state.ownerAccount.email.toLowerCase() === emailLow)) {
          Common.showToast('Tài khoản hoặc Email trùng với tài khoản Chủ sân!', 'red');
          return;
        }
        for (var k = 0; k < state.staff.length; k++) {
          if (state.staff[k].id === staffId) continue;
          if (state.staff[k].username.toLowerCase() === unameLow || (state.staff[k].email && state.staff[k].email.toLowerCase() === emailLow)) {
            Common.showToast('Tài khoản hoặc Email đã tồn tại ở nhân sự khác!', 'red');
            return;
          }
        }
        if (staffId) {
          for (var i = 0; i < state.staff.length; i++) {
            if (state.staff[i].id === staffId) {
              state.staff[i].fullName = fullName;
              state.staff[i].username = username;
              state.staff[i].email = email;
              state.staff[i].role = role;
              state.staff[i].password = password;
              state.staff[i].active = active;
              break;
            }
          }
          Common.showToast('Đã cập nhật thông tin nhân sự ' + fullName + '!');
        } else {
          var maxAdm = 0;
          for (var j = 0; j < state.staff.length; j++) {
            var num = parseInt(state.staff[j].id.replace(/\D/g, ''), 10) || 0;
            if (num > maxAdm) maxAdm = num;
          }
          var newAdmId = 'ADM' + (maxAdm + 1);
          state.staff.push({ id: newAdmId, username: username, email: email, fullName: fullName, role: role, password: password, active: active });
          Common.showToast('Đã thêm nhân sự mới: ' + fullName + ' (' + username + ')!');
        }
        Store.saveState(state);
        Common.closeModal();
        render();
      },
      openDeleteStaffModal: openDeleteStaffModal,
      confirmDeleteStaff: function (staffId) {
        if (state.staff.length <= 1) {
          Common.showToast('Cần giữ lại ít nhất 1 tài khoản nhân sự quản lý!', 'red');
          Common.closeModal();
          return;
        }
        state.staff = state.staff.filter(function (st) { return st.id !== staffId; });
        if (state.currentStaffId === staffId && state.staff.length) {
          state.currentStaffId = state.staff[0].id;
        }
        Store.saveState(state);
        Common.closeModal();
        Common.showToast('Đã xóa nhân sự ' + staffId + ' khỏi danh sách!', 'amber');
        render();
      },
      openTimeSlotModal: openTimeSlotModal,
      onTimeSlotTierChange: function (tier) {
        var polPrices = state.policies.prices;
        var i5 = document.getElementById('ts-price-San5');
        var i7 = document.getElementById('ts-price-San7');
        var i11 = document.getElementById('ts-price-San11');
        if (i5 && polPrices.San5[tier] != null) i5.value = polPrices.San5[tier];
        if (i7 && polPrices.San7[tier] != null) i7.value = polPrices.San7[tier];
        if (i11 && polPrices.San11[tier] != null) i11.value = polPrices.San11[tier];
      },
      saveTimeSlot: function (slotId) {
        var start = (document.getElementById('ts-start').value || '').trim();
        var end = (document.getElementById('ts-end').value || '').trim();
        var tier = document.getElementById('ts-tier').value || 'low';
        var tierLabel = (document.getElementById('ts-tier-label').value || '').trim() || 'Khung giờ';
        var p5 = Number(document.getElementById('ts-price-San5').value);
        var p7 = Number(document.getElementById('ts-price-San7').value);
        var p11 = Number(document.getElementById('ts-price-San11').value);
        var pitchTypes = [];
        if (document.getElementById('ts-type-San5').checked) pitchTypes.push('San5');
        if (document.getElementById('ts-type-San7').checked) pitchTypes.push('San7');
        if (document.getElementById('ts-type-San11').checked) pitchTypes.push('San11');
        if (!start || !end || start >= end) {
          Common.showToast('Giờ bắt đầu phải nhỏ hơn giờ kết thúc!', 'red');
          return;
        }
        if (isNaN(p5) || p5 < 0 || isNaN(p7) || p7 < 0 || isNaN(p11) || p11 < 0) {
          Common.showToast('Giá sân phải là số >= 0!', 'red');
          return;
        }
        if (!pitchTypes.length) {
          Common.showToast('Vui lòng chọn ít nhất 1 loại sân áp dụng khung giờ này!', 'red');
          return;
        }
        var pricesObj = { San5: Math.round(p5), San7: Math.round(p7), San11: Math.round(p11) };
        var label = start + ' – ' + end;
        var slots = Store.getTimeSlots(state);
        if (slotId) {
          for (var i = 0; i < slots.length; i++) {
            if (slots[i].id === slotId) {
              slots[i].start = start;
              slots[i].end = end;
              slots[i].label = label;
              slots[i].tier = tier;
              slots[i].tierLabel = tierLabel;
              slots[i].pitchTypes = pitchTypes;
              slots[i].prices = pricesObj;
              break;
            }
          }
          Common.showToast('Đã cập nhật khung giờ & giá ' + label + '!');
        } else {
          var maxSl = 0;
          for (var j = 0; j < slots.length; j++) {
            var sNum = parseInt(slots[j].id.replace(/\D/g, ''), 10) || 0;
            if (sNum > maxSl) maxSl = sNum;
          }
          var newSlId = 'S' + (maxSl + 1);
          slots.push({ id: newSlId, start: start, end: end, label: label, tier: tier, tierLabel: tierLabel, pitchTypes: pitchTypes, prices: pricesObj });
          Common.showToast('Đã thêm khung giờ mới ' + label + ' (' + newSlId + ')!');
        }
        slots.sort(function (a, b) { return a.start.localeCompare(b.start); });
        state.timeSlots = slots;
        ui.xmlConfigDraft = null;
        Store.saveState(state);
        Common.closeModal();
        render();
      },
      openDeleteTimeSlotModal: openDeleteTimeSlotModal,
      confirmDeleteTimeSlot: function (slotId) {
        var slots = Store.getTimeSlots(state);
        if (slots.length <= 1) {
          Common.showToast('Phải có ít nhất 1 khung giờ hoạt động!', 'red');
          Common.closeModal();
          return;
        }
        state.timeSlots = slots.filter(function (s) { return s.id !== slotId; });
        ui.xmlConfigDraft = null;
        Store.saveState(state);
        Common.closeModal();
        Common.showToast('Đã xóa khung giờ ' + slotId + '!', 'amber');
        render();
      },
      onXmlDraftInput: function (val) { ui.xmlConfigDraft = val; },
      validateXmlConfig: function () {
        var xml = ui.xmlConfigDraft !== null ? ui.xmlConfigDraft : XmlEngine.buildConfigXml(state);
        postXmlJson('/api/xml/validate', { xmlContent: xml }).then(function (result) {
          ui.xmlValidationResult = { valid: result.valid, errors: result.errors || [] };
          render();
        }).catch(function (error) { Common.showToast(error.message, 'red'); });
      },
      loadXmlConfigFromServer: function () {
        fetch('/api/xml/config').then(function (response) {
          if (!response.ok) throw new Error('Không thể tải cấu hình XML từ máy chủ.');
          return response.text();
        }).then(function (xml) {
          ui.xmlConfigDraft = xml;
          ui.xmlValidationResult = null;
          render();
          Common.showToast('Đã nạp cấu hình XML hiện tại từ SQL Server.');
        }).catch(function (error) { Common.showToast(error.message, 'red'); });
      },
      applyXmlConfigToServer: function () {
        var editor = document.getElementById('xml-cfg-editor');
        var xml = editor ? editor.value : (ui.xmlConfigDraft !== null ? ui.xmlConfigDraft : XmlEngine.buildConfigXml(state));
        ui.xmlConfigDraft = xml;
        postXmlJson('/api/xml/config/import', { xmlContent: xml }).then(function (result) {
          ui.xmlValidationResult = { valid: true, errors: [] };
          render();
          Common.showToast(result.thongBao || 'Đã áp dụng cấu hình XML vào SQL Server.');
        }).catch(function (error) { Common.showToast(error.message, 'red'); });
      },
      downloadConfigXml: function () { XmlEngine.downloadXml('cau_hinh_san_bong.xml', ui.xmlConfigDraft !== null ? ui.xmlConfigDraft : XmlEngine.buildConfigXml(state)); },
      downloadScheduleXml: function () { XmlEngine.downloadXml('lich_san_' + state.activeDate + '.xml', XmlEngine.buildScheduleXml(state, state.activeDate)); },
      downloadRevenueReport: function () { XmlEngine.downloadXml('BaoCaoDoanhThu_PitchPro.xml', XmlEngine.buildRevenueReportXml(state)); },
      presetXPath: function (expr) {
        ui.xpathInput = expr;
        postXmlJson('/api/xml/xpath', { date: state.activeDate, xpath: expr }).then(function (result) {
          ui.xpathResult = { ok: result.ok, count: result.count, items: result.items || [] };
          render();
        }).catch(function (error) { ui.xpathResult = { ok: false, error: error.message }; render(); });
      },
      execXPath: function () {
        var inp = document.getElementById('xpath-expr');
        ui.xpathInput = inp ? inp.value : ui.xpathInput;
        postXmlJson('/api/xml/xpath', { date: state.activeDate, xpath: ui.xpathInput }).then(function (result) {
          ui.xpathResult = { ok: result.ok, count: result.count, items: result.items || [] };
          render();
        }).catch(function (error) { ui.xpathResult = { ok: false, error: error.message }; render(); });
      }
    }
  });

  try {
    var params = new URLSearchParams(window.location.search);
    var tParam = params.get('tab');
    if (tParam === 'dashboard' || tParam === 'config' || tParam === 'xml') {
      ui.ownerTab = tParam;
    }
  } catch (e) {}

  render();
})();
