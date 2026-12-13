(function () {
  'use strict';

  var PitchPro = window.PitchPro;
  var Store = PitchPro.Store;
  var Common = PitchPro.Common;
  var esc = Common.esc;

  var state = Store.loadState();

  var ui = {
    isGuest: false,
    customerTab: 'search', // 'search' | 'booking' | 'history' | 'profile'
    pitchFilter: 'ALL',    // 'ALL' | 'San5' | 'San7' | 'San11'
    selectedSlot: { date: state.activeDate, pitchId: 'S7-1', slotId: 'S3' },
    showAllBookingServices: false,
    bookingDraft: {
      mode: 'RECURRING', // 'SINGLE' | 'RECURRING'
      daysOfWeek: [2, 4],
      weeksCount: 4,
      payOption: 'DEPOSIT',
      serviceQty: { SV1: 1, SV2: 1, SV3: 1, SV4: 0, SV5: 0, SV6: 0, SV7: 0, SV8: 0, SV9: 0, SV10: 0 }
    }
  };

  function getRole() {
    return ui.isGuest ? 'guest' : 'customer';
  }

  function getUser() {
    return Common.getCurrentUser(state, ui.isGuest);
  }

  function renderTurfMapSvg() {
    var d = state.activeDate;
    var slots = Store.getTimeSlots(state);
    var firstId = slots.length ? slots[0].id : 'S1';
    var sId = (ui.selectedSlot && Common.getSlot(state, ui.selectedSlot.slotId)) ? ui.selectedSlot.slotId : firstId;
    var selPitch = ui.selectedSlot ? ui.selectedSlot.pitchId : null;

    function getVisual(pId) {
      var st = Store.getSlotState(state, d, pId, sId);
      if (selPitch === pId && st.status === 'FREE') {
        return { label: 'Đang chọn', fill: 'rgba(16,185,129,0.72)', stroke: '#FCD34D', txt: '#FFFFFF', sw: '2.4', free: true };
      }
      if (st.status === 'MAINTENANCE') {
        return { label: 'Bảo trì', fill: 'rgba(239,68,68,0.48)', stroke: '#FCA5A5', txt: '#FECACA', sw: '1.4', free: false };
      }
      if (st.status === 'HOLDING') {
        return { label: 'Giữ chỗ', fill: 'rgba(245,158,11,0.45)', stroke: '#FCD34D', txt: '#FEF3C7', sw: '1.4', free: false };
      }
      if (st.status === 'BOOKED') {
        return { label: 'Đã đặt', fill: 'rgba(100,116,139,0.62)', stroke: '#CBD5E1', txt: '#E2E8F0', sw: '1.4', free: false };
      }
      return { label: 'Trống', fill: 'rgba(255,255,255,0.1)', stroke: '#6EE7B7', txt: '#A7F3D0', sw: '1.4', free: true };
    }

    function box(pId, title, x, y, w, h) {
      var v = getVisual(pId);
      var clickAttr = v.free ? ' style="cursor:pointer;" onclick="window.PitchPro.App.selectSlot(\'' + d + '\',\'' + pId + '\',\'' + sId + '\')"' : '';
      return '<g' + clickAttr + '>' +
        '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="' + v.fill + '" stroke="' + v.stroke + '" stroke-width="' + v.sw + '"/>' +
        '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 - 5) + '" text-anchor="middle" fill="#FFFFFF" font-size="11.5" font-weight="800" font-family="Segoe UI">' + title + '</text>' +
        '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 12) + '" text-anchor="middle" fill="' + v.txt + '" font-size="10" font-weight="700" font-family="Segoe UI">' + v.label + '</text>' +
        '</g>';
    }

    var svg = '';
    svg += '<rect x="10" y="10" width="208" height="176" rx="10" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.22)" stroke-width="1.2"/>';
    svg += '<text x="114" y="27" text-anchor="middle" fill="#D1FAE5" font-size="10.5" font-weight="800" font-family="Segoe UI">KHU SÂN 5 (6 SÂN)</text>';
    svg += box('S5-1', 'Sân 5.1', 18, 35, 60, 66);
    svg += box('S5-2', 'Sân 5.2', 84, 35, 60, 66);
    svg += box('S5-3', 'Sân 5.3', 150, 35, 60, 66);
    svg += box('S5-4', 'Sân 5.4', 18, 109, 60, 66);
    svg += box('S5-5', 'Sân 5.5', 84, 109, 60, 66);
    svg += box('S5-6', 'Sân 5.6', 150, 109, 60, 66);

    svg += '<rect x="228" y="10" width="198" height="176" rx="10" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.22)" stroke-width="1.2"/>';
    svg += '<text x="327" y="27" text-anchor="middle" fill="#D1FAE5" font-size="10.5" font-weight="800" font-family="Segoe UI">KHU SÂN 7 (3 SÂN)</text>';
    svg += box('S7-1', 'Sân 7.1', 236, 35, 56, 140);
    svg += box('S7-2', 'Sân 7.2', 299, 35, 56, 140);
    svg += box('S7-3', 'Sân 7.3', 362, 35, 56, 140);

    svg += '<rect x="436" y="10" width="194" height="176" rx="10" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.22)" stroke-width="1.2"/>';
    svg += '<text x="533" y="27" text-anchor="middle" fill="#FDE68A" font-size="10.5" font-weight="800" font-family="Segoe UI">KHU SÂN 11 (2 SÂN)</text>';
    svg += box('S11-1', 'Sân 11.1', 444, 35, 85, 140);
    svg += box('S11-2', 'Sân 11.2', 537, 35, 85, 140);

    return (
      '<svg viewBox="0 0 640 196" width="100%" height="196" style="border-radius:14px;background:#114B2F;border:2px solid rgba(255,255,255,0.25);">' +
      '<rect x="0" y="0" width="80" height="196" fill="#15803D" opacity="0.28"/>' +
      '<rect x="160" y="0" width="80" height="196" fill="#15803D" opacity="0.28"/>' +
      '<rect x="320" y="0" width="80" height="196" fill="#15803D" opacity="0.28"/>' +
      '<rect x="480" y="0" width="80" height="196" fill="#15803D" opacity="0.28"/>' +
      svg +
      '</svg>'
    );
  }

  function renderCustomerSearchTab() {
    var d = state.activeDate;
    var dateBtns = Store.DATES.map(function (dt) {
      return '<button class="date-btn ' + (dt.date === d ? 'active' : '') + '" onclick="window.PitchPro.App.setDate(\'' + dt.date + '\')">' +
        '<div class="d-day">' + dt.dayLabel + '</div><div class="d-num">' + dt.shortDate + '</div></button>';
    }).join('');

    var countSan5 = state.pitches.filter(function (p) { return p.active && p.type === 'San5'; }).length;
    var countSan7 = state.pitches.filter(function (p) { return p.active && p.type === 'San7'; }).length;
    var countSan11 = state.pitches.filter(function (p) { return p.active && p.type === 'San11'; }).length;
    var filters = [
      { id: 'ALL', label: 'Tất cả sân (' + (countSan5 + countSan7 + countSan11) + ')' },
      { id: 'San5', label: 'Sân 5 người (' + countSan5 + ')' },
      { id: 'San7', label: 'Sân 7 người (' + countSan7 + ')' },
      { id: 'San11', label: 'Sân 11 người (' + countSan11 + ')' }
    ];
    var filterHtml = filters.map(function (f) {
      return '<button class="filter-chip ' + (ui.pitchFilter === f.id ? 'active' : '') + '" onclick="window.PitchPro.App.setPitchFilter(\'' + f.id + '\')">' + f.label + '</button>';
    }).join('');

    var slots = Store.getTimeSlots(state);
    var rowsHtml = '';
    for (var pIdx = 0; pIdx < state.pitches.length; pIdx++) {
      var pitch = state.pitches[pIdx];
      if (!pitch.active) continue;
      if (ui.pitchFilter !== 'ALL' && pitch.type !== ui.pitchFilter) continue;

      var cellsHtml = '';
      for (var sIdx = 0; sIdx < slots.length; sIdx++) {
        var slot = slots[sIdx];
        if (!Store.isSlotApplicableToPitch(slot, pitch)) {
          cellsHtml += '<td class="slot-cell" style="background:#f8fafc;border:1px dashed #cbd5e1;color:#94a3b8;cursor:not-allowed;">' +
            '<div class="slot-main-txt">—</div>' +
            '<div class="slot-sub-txt">Không áp dụng</div></td>';
          continue;
        }
        var st = Store.getSlotState(state, d, pitch.id, slot.id);
        var price = Store.computeSlotPrice(state, pitch.id, slot.id, d);
        var isSel = ui.selectedSlot && ui.selectedSlot.date === d && ui.selectedSlot.pitchId === pitch.id && ui.selectedSlot.slotId === slot.id;

        if (isSel && st.status === 'FREE') {
          cellsHtml += '<td class="slot-cell slot-selected" onclick="window.PitchPro.App.selectSlot(\'' + d + '\',\'' + pitch.id + '\',\'' + slot.id + '\')">' +
            '<div class="slot-main-txt">' + Store.formatVND(price) + ' • Đang chọn</div>' +
            '<div class="slot-sub-txt">Bấm đặt sân bên dưới</div></td>';
        } else if (st.status === 'FREE') {
          cellsHtml += '<td class="slot-cell slot-free" onclick="window.PitchPro.App.selectSlot(\'' + d + '\',\'' + pitch.id + '\',\'' + slot.id + '\')">' +
            '<div class="slot-main-txt">' + Store.formatVND(price) + '</div>' +
            '<div class="slot-sub-txt">Trống</div></td>';
        } else if (st.status === 'HOLDING') {
          cellsHtml += '<td class="slot-cell slot-holding">' +
            '<div class="slot-main-txt">⏱ Giữ chỗ (<span class="live-countdown" data-expires="' + st.booking.holdExpiresAt + '">' + Common.formatCountdown(st.booking.holdExpiresAt) + '</span>)</div>' +
            '<div class="slot-sub-txt">Đang chờ thanh toán</div></td>';
        } else if (st.status === 'MAINTENANCE') {
          cellsHtml += '<td class="slot-cell slot-maint">' +
            '<div class="slot-main-txt">🛠 Bảo trì</div>' +
            '<div class="slot-sub-txt">' + esc(st.maintenance.reason) + '</div></td>';
        } else {
          cellsHtml += '<td class="slot-cell slot-booked">' +
            '<div class="slot-main-txt">Đã đặt</div>' +
            '<div class="slot-sub-txt">' + esc(st.booking.customerName) + '</div></td>';
        }
      }

      rowsHtml += '<tr>' +
        '<td class="pitch-cell ' + (pitch.type === 'San11' ? 'merged' : '') + '">' +
        '<div class="pitch-name">' + esc(pitch.name) + ' <span style="color:#d97706;font-size:11.5px;">★ ' + pitch.rating + '</span></div>' +
        '<div class="pitch-meta">' + esc(pitch.surface) + '</div></td>' + cellsHtml + '</tr>';
    }

    var selBar = '';
    if (ui.selectedSlot) {
      var sp = Common.getPitch(state, ui.selectedSlot.pitchId);
      var ss = Common.getSlot(state, ui.selectedSlot.slotId);
      if (sp && ss) {
        var sPrice = Store.computeSlotPrice(state, sp.id, ss.id, ui.selectedSlot.date);
        var depAmt = Math.round(sPrice * state.policies.depositPercent / 100);
        selBar = '<div class="sticky-summary">' +
          '<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">' +
          '<span class="status-pill sp-green">Đang chọn 1 khung giờ</span>' +
          '<span style="font-size:13.5px;font-weight:700;">' + esc(sp.name) + ' • ' + esc(Store.getDateInfo(ui.selectedSlot.date).dayLabel) + ' ' + esc(ui.selectedSlot.date) + ' (' + esc(ss.label) + ')</span>' +
          '<span style="font-size:16px;font-weight:800;color:#065f46;">' + Store.formatVND(sPrice) + '</span>' +
          '<span style="font-size:12px;color:#475569;">(Cọc ' + state.policies.depositPercent + '%: ' + Store.formatVND(depAmt) + ')</span></div>' +
          '<div style="display:flex;gap:10px;flex-wrap:wrap;">' +
          '<button class="btn btn-outline" onclick="window.PitchPro.App.goToBooking(\'SINGLE\')">Đặt trận lẻ ngay →</button>' +
          '<button class="btn btn-primary" onclick="window.PitchPro.App.goToBooking(\'RECURRING\')">Đặt cố định tháng (−' + state.policies.recurringDiscountPercent + '%) →</button>' +
          '</div></div>';
      }
    }

    var activeSlotObj = (ui.selectedSlot && Common.getSlot(state, ui.selectedSlot.slotId)) || slots[0];
    return (
      '<div class="grid-2">' +
      '<div class="glass-panel refracted">' +
      '<div class="card-header"><div class="card-title">📅 Chọn ngày &amp; Loại sân <span class="uc-badge">UC02</span></div></div>' +
      '<div class="date-strip">' + dateBtns + '</div>' +
      '<div class="chip-row">' + filterHtml + '</div>' +
      '<div class="glass-note"><strong>Quy mô 11 sân độc lập:</strong> Bao gồm 6 Sân 5 người (Số 1–6), 3 Sân 7 người (Số 1–3) và 2 Sân 11 người (Số 1–2) hoạt động tách biệt hoàn toàn. Bấm trực tiếp vào ô <strong>Trống</strong> hoặc trên sơ đồ để chọn sân.</div>' +
      '</div>' +
      '<div class="glass-panel">' +
      '<div class="card-header" style="margin-bottom:8px;"><div class="card-title">🏟️ Sơ đồ 6 Sân 5 • 3 Sân 7 • 2 Sân 11 <span class="uc-badge amber">UC01</span></div><span style="font-size:12px;color:#a7f3d0;font-weight:700;">Khung: ' + esc(activeSlotObj ? activeSlotObj.label : '') + '</span></div>' +
      renderTurfMapSvg() +
      '</div></div>' +
      '<div class="ops-card">' +
      '<div class="card-header">' +
      '<div class="card-title">⏱️ Ma trận Lịch trống — ' + esc(Store.getDateInfo(d).dayLabel) + ' (' + esc(Store.getDateInfo(d).shortDate) + ')</div>' +
      '<div class="legend-row">' +
      '<span class="leg-item"><span class="leg-dot" style="background:#fff;border-color:#10b981;"></span>Trống</span>' +
      '<span class="leg-item"><span class="leg-dot" style="background:#10b981;border-color:#047857;"></span>Đang chọn</span>' +
      '<span class="leg-item"><span class="leg-dot" style="background:#fef3c7;border-color:#f59e0b;"></span>Giữ chỗ</span>' +
      '<span class="leg-item"><span class="leg-dot" style="background:#e2e8f0;border-color:#94a3b8;"></span>Đã đặt</span>' +
      '<span class="leg-item"><span class="leg-dot" style="background:#fee2e2;border-color:#ef4444;"></span>Bảo trì</span>' +
      '</div></div>' +
      '<div class="matrix-wrap"><table class="matrix-table"><thead><tr><th>Danh mục Sân (6 Sân 5 • 3 Sân 7 • 2 Sân 11)</th>' +
      slots.map(function (s) { return '<th>' + esc(s.label) + '<div style="font-size:11px;font-weight:600;color:#64748b;">' + esc(s.tierLabel) + '</div></th>'; }).join('') +
      '</tr></thead><tbody>' + rowsHtml + '</tbody></table></div></div>' + selBar
    );
  }

  function generateRecurringDates(startDateStr, daysOfWeek, weeksCount) {
    var result = [], base = new Date(startDateStr + 'T00:00:00'), totalDays = weeksCount * 7;
    for (var i = 0; i < totalDays; i++) {
      var cur = new Date(base.getTime() + i * 86400000);
      if (daysOfWeek.indexOf(cur.getDay()) !== -1) {
        result.push(cur.getFullYear() + '-' + String(cur.getMonth() + 1).padStart(2, '0') + '-' + String(cur.getDate()).padStart(2, '0'));
      }
    }
    return result;
  }

  function renderCustomerBookingTab() {
    if (ui.isGuest) {
      return '<div class="ops-card"><div class="card-title">Vui lòng Đăng nhập để Đặt sân</div><p style="margin:10px 0;color:#475569;">Khách vãng lai chỉ có thể xem thông tin sân và lịch trống. Hãy đăng nhập hoặc đăng ký tài khoản để đặt sân và thanh toán cọc.</p><button class="btn btn-primary" onclick="window.PitchPro.App.goToLogin(\'signin\')">Đi tới Trang Đăng nhập →</button></div>';
    }
    var sel = ui.selectedSlot || { date: state.activeDate, pitchId: 'S7-1', slotId: 'S3' };
    var pitch = Common.getPitch(state, sel.pitchId) || state.pitches[0];
    var allSlots = Store.getTimeSlots(state);
    var appSlots = allSlots.filter(function (sl) { return Store.isSlotApplicableToPitch(sl, pitch); });
    if (!appSlots.length) appSlots = allSlots;
    var slot = Common.getSlot(state, sel.slotId);
    if (!slot || !Store.isSlotApplicableToPitch(slot, pitch)) slot = appSlots[0];

    var draft = ui.bookingDraft;
    var sessions = draft.mode === 'SINGLE' ? [sel.date] : generateRecurringDates('2026-12-15', draft.daysOfWeek, draft.weeksCount);
    if (sessions.length === 0) sessions = ['2026-12-15'];

    var conflicts = [], pitchSubtotal = 0;
    for (var i = 0; i < sessions.length; i++) {
      var dt = sessions[i], st = Store.getSlotState(state, dt, pitch.id, slot.id);
      if (st.status !== 'FREE') conflicts.push(dt + ' (' + st.status + ')');
      pitchSubtotal += Store.computeSlotPrice(state, pitch.id, slot.id, dt);
    }
    var discount = draft.mode === 'RECURRING' ? Math.round(pitchSubtotal * state.policies.recurringDiscountPercent / 100) : 0;

    var activeServices = state.services.filter(function (sv) { return sv.active; });
    var srvPerMatch = 0;
    for (var a = 0; a < activeServices.length; a++) {
      srvPerMatch += activeServices[a].price * (draft.serviceQty[activeServices[a].id] || 0);
    }

    var visibleServices = ui.showAllBookingServices ? activeServices : activeServices.slice(0, 4);
    var srvHtml = visibleServices.map(function (sv) {
      var q = draft.serviceQty[sv.id] || 0;
      return '<div class="srv-card ' + (q > 0 ? 'selected' : '') + '">' +
        '<div><div style="font-size:13px;font-weight:800;">' + esc(sv.name) + '</div>' +
        '<div style="font-size:12px;color:#059669;font-weight:700;">' + Store.formatVND(sv.price) + ' / ' + esc(sv.unit) + ' (Còn ' + sv.stock + ')</div></div>' +
        '<div class="qty-box">' +
        '<button class="qty-btn" title="Giảm" onclick="window.PitchPro.App.changeDraftService(\'' + sv.id + '\',-1)">−</button>' +
        '<strong style="min-width:20px;text-align:center;font-size:14px;">' + q + '</strong>' +
        '<button class="qty-btn" title="Tăng" onclick="window.PitchPro.App.changeDraftService(\'' + sv.id + '\',1)">+</button>' +
        '</div></div>';
    }).join('');

    var extraCount = activeServices.length - 4;
    var toggleSrvHtml = extraCount > 0
      ? '<div style="margin-top:12px;text-align:center;">' +
        '<button class="btn btn-sm btn-outline" onclick="window.PitchPro.App.toggleBookingServices()">' +
        (ui.showAllBookingServices ? 'Thu gọn danh sách dịch vụ ▴' : 'Xem thêm dịch vụ (+' + extraCount + ' dịch vụ khác) ▾') +
        '</button></div>'
      : '';

    var srvTotal = srvPerMatch * sessions.length, grandTotal = Math.max(0, pitchSubtotal - discount + srvTotal);
    var depAmount = Math.round(grandTotal * state.policies.depositPercent / 100), payNow = draft.payOption === 'DEPOSIT' ? depAmount : grandTotal;

    var dayPills = [{ d: 1, lbl: 'Thứ 2' }, { d: 2, lbl: 'Thứ 3' }, { d: 3, lbl: 'Thứ 4' }, { d: 4, lbl: 'Thứ 5' }, { d: 5, lbl: 'Thứ 6' }, { d: 6, lbl: 'Thứ 7' }, { d: 0, lbl: 'Chủ Nhật' }].map(function (dn) {
      var act = draft.daysOfWeek.indexOf(dn.d) !== -1;
      return '<button class="btn btn-sm ' + (act ? 'btn-dark' : 'btn-ghost-dark') + '" onclick="window.PitchPro.App.toggleRecurringDay(' + dn.d + ')">' + (act ? '✓ ' : '') + dn.lbl + '</button>';
    }).join('');

    var pitchOpts = state.pitches.filter(function (p) { return p.active; }).map(function (p) { return '<option value="' + p.id + '" ' + (p.id === pitch.id ? 'selected' : '') + '>' + esc(p.name) + '</option>'; }).join('');
    var slotOpts = appSlots.map(function (sl) { return '<option value="' + sl.id + '" ' + (sl.id === slot.id ? 'selected' : '') + '>' + esc(sl.label) + '</option>'; }).join('');

    return (
      '<div class="grid-booking"><div style="display:flex;flex-direction:column;gap:14px;">' +
      '<div class="ops-card"><div class="card-header"><div class="card-title">1. Hình thức Đặt sân <span class="uc-badge amber">UC06 / UC07</span></div></div>' +
      '<div class="grid-2" style="grid-template-columns:1fr 1.25fr;margin-bottom:14px;">' +
      '<div class="srv-card ' + (draft.mode === 'SINGLE' ? 'selected' : '') + '" style="cursor:pointer;" onclick="window.PitchPro.App.setDraftMode(\'SINGLE\')"><div><div style="font-weight:800;">Đặt trận lẻ (UC06)</div><div style="font-size:12px;color:#475569;">1 buổi ngày ' + esc(sel.date) + '</div></div><span class="status-pill ' + (draft.mode === 'SINGLE' ? 'sp-green' : 'sp-gray') + '">' + (draft.mode === 'SINGLE' ? 'Đang chọn' : 'Chọn') + '</span></div>' +
      '<div class="srv-card ' + (draft.mode === 'RECURRING' ? 'selected' : '') + '" style="cursor:pointer;" onclick="window.PitchPro.App.setDraftMode(\'RECURRING\')"><div><div style="font-weight:800;">Đặt cố định / Định kỳ (UC07)</div><div style="font-size:12px;color:#475569;">Hợp đồng theo tuần / tháng</div></div><span class="status-pill sp-amber">GIẢM ' + state.policies.recurringDiscountPercent + '%</span></div></div>' +
      '<div class="form-grid" style="margin-bottom:12px;"><div class="field"><label>Sân thi đấu</label><select class="select" onchange="window.PitchPro.App.changeDraftPitch(this.value)">' + pitchOpts + '</select></div><div class="field"><label>Khung giờ</label><select class="select" onchange="window.PitchPro.App.changeDraftSlot(this.value)">' + slotOpts + '</select></div>' +
      (draft.mode === 'RECURRING'
        ? '<div class="field"><label>Kỳ hạn đặt định kỳ</label><select class="select" onchange="window.PitchPro.App.setDraftWeeks(this.value)"><option value="2" ' + (draft.weeksCount === 2 ? 'selected' : '') + '>2 Tuần</option><option value="4" ' + (draft.weeksCount === 4 ? 'selected' : '') + '>1 Tháng (4 Tuần)</option><option value="12" ' + (draft.weeksCount === 12 ? 'selected' : '') + '>1 Quý (12 Tuần)</option></select></div>'
        : '<div class="field"><label>Ngày thi đấu</label><input class="input" type="date" value="' + esc(sel.date) + '" onchange="window.PitchPro.App.changeDraftDate(this.value)" /></div>') +
      '</div>' + (draft.mode === 'RECURRING' ? '<div style="margin-bottom:10px;"><div style="font-size:12px;font-weight:700;color:#475569;margin-bottom:6px;">Lặp lại vào các ngày trong tuần:</div><div style="display:flex;gap:6px;flex-wrap:wrap;">' + dayPills + '</div></div>' : '') +
      (conflicts.length === 0
        ? '<div style="background:#ecfdf5;border:1px solid #6ee7b7;border-radius:11px;padding:10px 12px;font-size:12.5px;color:#065f46;font-weight:700;">✓ Đã kiểm tra ' + sessions.length + '/' + sessions.length + ' buổi hợp lệ: ' + sessions.slice(0, 8).map(function (dt) { return '<span class="status-pill sp-green" style="margin:2px;">' + dt + '</span>'; }).join('') + (sessions.length > 8 ? ' ... (+' + (sessions.length - 8) + ' buổi)' : '') + '</div>'
        : '<div style="background:#fee2e2;border:1px solid #fca5a5;border-radius:11px;padding:10px 12px;font-size:12.5px;color:#991b1b;font-weight:700;">⚠ Phát hiện ' + conflicts.length + ' buổi trùng lịch: ' + esc(conflicts.join(', ')) + '</div>') +
      '</div><div class="ops-card"><div class="card-header"><div class="card-title">2. Chọn Dịch vụ Đi kèm <span class="uc-badge">UC08</span></div><span style="font-size:12px;color:#64748b;font-weight:700;">Đang hiện ' + visibleServices.length + '/' + activeServices.length + ' dịch vụ</span></div><div class="srv-grid">' + srvHtml + '</div>' + toggleSrvHtml + '</div></div>' +
      '<div class="ops-card"><div class="card-header"><div class="card-title">3. Tạm tính &amp; Giữ chỗ Cọc <span class="uc-badge">UC09</span></div></div>' +
      '<div style="display:flex;flex-direction:column;gap:8px;font-size:13px;border-bottom:1px dashed #cbd5e1;padding-bottom:12px;">' +
      '<div style="display:flex;justify-content:space-between;"><span>Tiền sân (' + sessions.length + ' buổi × ' + esc(pitch.name) + ')</span><strong>' + Store.formatVND(pitchSubtotal) + '</strong></div>' +
      (discount > 0 ? '<div style="display:flex;justify-content:space-between;color:#d97706;"><span>Ưu đãi đặt định kỳ (−' + state.policies.recurringDiscountPercent + '%)</span><strong>− ' + Store.formatVND(discount) + '</strong></div>' : '') +
      '<div style="display:flex;justify-content:space-between;"><span>Dịch vụ đi kèm (' + Store.formatVND(srvPerMatch) + ' × ' + sessions.length + ' buổi)</span><strong>' + Store.formatVND(srvTotal) + '</strong></div></div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 0;font-size:16px;font-weight:800;"><span>Tổng giá trị đơn</span><span style="font-size:20px;color:#1b4332;">' + Store.formatVND(grandTotal) + '</span></div>' +
      '<div class="grid-2" style="grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;">' +
      '<div class="srv-card ' + (draft.payOption === 'DEPOSIT' ? 'selected' : '') + '" style="cursor:pointer;" onclick="window.PitchPro.App.setPayOption(\'DEPOSIT\')"><div><div style="font-size:12px;font-weight:700;">Cọc tối thiểu ' + state.policies.depositPercent + '%</div><strong style="font-size:15px;color:#065f46;">' + Store.formatVND(depAmount) + '</strong></div></div>' +
      '<div class="srv-card ' + (draft.payOption === 'FULL' ? 'selected' : '') + '" style="cursor:pointer;" onclick="window.PitchPro.App.setPayOption(\'FULL\')"><div><div style="font-size:12px;font-weight:700;">Thanh toán 100%</div><strong style="font-size:15px;color:#065f46;">' + Store.formatVND(grandTotal) + '</strong></div></div></div>' +
      '<div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:10px;font-size:12px;color:#1e3a8a;margin-bottom:12px;">⏱ Slot được giữ trong <strong>' + state.policies.holdMinutes + ' phút</strong> để bạn hoàn tất chuyển khoản VietQR.</div>' +
      '<button class="btn btn-primary" style="width:100%;padding:12px;font-size:14px;" ' + (conflicts.length > 0 ? 'disabled style="opacity:0.5;width:100%;"' : '') + ' onclick="window.PitchPro.App.submitCustomerBooking()">🔒 Giữ chỗ (' + state.policies.holdMinutes + 'p) &amp; Mở VietQR (' + Store.formatVND(payNow) + ')</button></div></div>'
    );
  }

  function renderCustomerHistoryTab() {
    if (ui.isGuest) {
      return '<div class="ops-card"><div class="card-title">Lịch sử Đặt sân</div><p style="margin:10px 0;color:#475569;">Vui lòng đăng nhập để xem lịch sử đặt sân, gửi yêu cầu hủy/đổi lịch và đánh giá sân.</p><button class="btn btn-primary" onclick="window.PitchPro.App.goToLogin(\'signin\')">Đi tới Trang Đăng nhập →</button></div>';
    }
    var user = getUser();
    var myBookings = state.bookings.filter(function (b) { return !user || b.userId === user.id; });
    var rows = myBookings.map(function (b) {
      var p = Common.getPitch(state, b.pitchId), sl = Common.getSlot(state, b.slotId);
      var statusBadge = '<span class="status-pill sp-gray">' + esc(b.status) + '</span>';
      if (b.status === 'HOLDING') statusBadge = '<span class="status-pill sp-amber">⏱ Giữ chỗ (<span class="live-countdown" data-expires="' + b.holdExpiresAt + '">' + Common.formatCountdown(b.holdExpiresAt) + '</span>)</span>';
      else if (b.status === 'CONFIRMED') statusBadge = '<span class="status-pill sp-green">✓ Đã xác nhận cọc</span>';
      else if (b.status === 'RECURRING') statusBadge = '<span class="status-pill sp-blue">📅 Định kỳ</span>';
      else if (b.status === 'PLAYING') statusBadge = '<span class="status-pill sp-green">⚽ Đang thi đấu</span>';
      else if (b.status === 'COMPLETED') statusBadge = '<span class="status-pill sp-blue">🏁 Hoàn tất</span>';
      else if (b.status === 'CANCEL_REQUESTED') statusBadge = '<span class="status-pill sp-amber">⏳ Chờ duyệt hoàn cọc</span>';
      else if (b.status === 'CANCELLED_REFUNDED') statusBadge = '<span class="status-pill sp-green">💸 Đã hủy &amp; Hoàn cọc</span>';
      else if (b.status === 'EXPIRED') statusBadge = '<span class="status-pill sp-red">Hết hạn giữ chỗ</span>';

      var actions = '';
      if (b.status === 'HOLDING') actions += '<button class="btn btn-sm btn-primary" onclick="window.PitchPro.App.openPaymentModal(\'' + b.id + '\')">Quét VietQR</button> ';
      if (b.status === 'CONFIRMED' || b.status === 'RECURRING') actions += '<button class="btn btn-sm btn-amber" onclick="window.PitchPro.App.openCancelModal(\'' + b.id + '\')">Yêu cầu Hủy/Đổi (UC12)</button> ';
      if (b.status === 'COMPLETED' && !b.rated) actions += '<button class="btn btn-sm btn-blue" onclick="window.PitchPro.App.openReviewModal(\'' + b.id + '\')">★ Đánh giá (UC13)</button> ';
      if (b.status === 'COMPLETED') actions += '<button class="btn btn-sm btn-ghost-dark" onclick="window.PitchPro.App.openInvoiceModal(\'' + b.id + '\')">Xem Hóa đơn</button>';

      return '<tr><td><strong>#' + esc(b.id) + '</strong><div style="font-size:11px;color:#64748b;">' + esc(b.type) + '</div></td><td><strong>' + esc(p ? p.name : b.pitchId) + '</strong><div style="font-size:11.5px;color:#475569;">' + esc(b.date) + ' • ' + esc(sl ? sl.label : b.slotId) + '</div></td><td><strong>' + Store.formatVND(b.totalAmount) + '</strong><div style="font-size:11px;color:#059669;">Đã cọc: ' + Store.formatVND(b.depositAmount) + '</div></td><td>' + statusBadge + '<div style="font-size:11px;color:#64748b;margin-top:2px;">' + esc(b.notes || '') + '</div></td><td>' + (actions || '—') + '</td></tr>';
    }).join('');

    var reviewsHtml = state.reviews.map(function (rv) {
      var pObj = Common.getPitch(state, rv.pitchId);
      var replyBlock = rv.reply
        ? '<div class="admin-reply-box" style="margin-top:8px;"><strong>💬 Phản hồi từ ' + esc(rv.repliedBy || 'Quản lý sân') + ':</strong><div>' + esc(rv.reply) + '</div></div>'
        : '';
      return '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;"><div style="display:flex;justify-content:space-between;font-size:12.5px;"><strong>' + esc(rv.userName) + ' • ' + esc(pObj ? pObj.name : rv.pitchId) + '</strong><span style="color:#d97706;">' + '★'.repeat(rv.stars) + '</span></div><div style="font-size:12.5px;color:#334155;margin-top:4px;">' + esc(rv.comment) + '</div>' + replyBlock + '</div>';
    }).join('');

    return '<div class="ops-card"><div class="card-header"><div class="card-title">🧾 Lịch sử Đặt sân &amp; Theo dõi Trạng thái <span class="uc-badge">UC11 • UC12 • UC13</span></div></div><table class="data-table"><thead><tr><th>Mã đơn</th><th>Sân &amp; Khung giờ</th><th>Chi phí</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>' + (rows || '<tr><td colspan="5" style="text-align:center;padding:24px;color:#64748b;">Chưa có đơn đặt sân nào.</td></tr>') + '</tbody></table></div><div class="ops-card"><div class="card-header"><div class="card-title">⭐ Đánh giá gần đây từ Khách hàng &amp; Phản hồi của Sân <span class="uc-badge">UC13</span></div></div><div class="grid-2">' + reviewsHtml + '</div></div>';
  }

  function renderCustomerProfileTab() {
    var user = getUser();
    if (!user) return '<div class="ops-card"><div class="card-title">Bạn đang ở chế độ Khách vãng lai</div><p style="margin:10px 0;">Vui lòng đăng nhập hoặc đăng ký tài khoản thành viên để quản lý hồ sơ cá nhân.</p><button class="btn btn-primary" onclick="window.PitchPro.App.goToLogin(\'register\')">Đăng ký ngay (UC03)</button></div>';
    return (
      '<div class="ops-card"><div class="card-header"><div class="card-title">👤 Quản lý Thông tin Cá nhân &amp; Email <span class="uc-badge">UC05</span></div></div>' +
      '<div class="form-grid" style="grid-template-columns:repeat(2,1fr);">' +
      '<div class="field"><label>Họ và tên</label><input id="prof-name" class="input" value="' + esc(user.name) + '"/></div>' +
      '<div class="field"><label>Email liên hệ &amp; nhận hóa đơn</label><input id="prof-email" class="input" type="email" value="' + esc(user.email) + '" placeholder="email@domain.com"/></div>' +
      '<div class="field"><label>Số điện thoại liên hệ</label><input id="prof-phone" class="input" value="' + esc(user.phone) + '"/></div>' +
      '<div class="field"><label>Tên đội bóng đại diện</label><input id="prof-team" class="input" value="' + esc(user.teamName) + '"/></div>' +
      '</div>' +
      '<div style="margin-top:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">' +
      '<span style="font-size:12.5px;color:#475569;">Tài khoản: <strong>' + esc(user.username || user.email) + '</strong> • Cảnh báo bom sân: <strong>' + user.warnings + '</strong></span>' +
      '<button class="btn btn-primary" onclick="window.PitchPro.App.saveProfile()">Lưu cập nhật (UC05)</button></div></div>'
    );
  }

  function renderCustomerShell() {
    var user = getUser();
    var tabsHtml =
      '<button class="tab-btn ' + (ui.customerTab === 'search' ? 'active' : '') + '" onclick="window.PitchPro.App.setCustomerTab(\'search\')">🏟️ Tra cứu &amp; Lịch trống (UC01–02)</button>' +
      '<button class="tab-btn ' + (ui.customerTab === 'booking' ? 'active' : '') + '" onclick="window.PitchPro.App.setCustomerTab(\'booking\')">📅 Đặt lẻ / Định kỳ &amp; Cọc (UC06–09)</button>' +
      '<button class="tab-btn ' + (ui.customerTab === 'history' ? 'active' : '') + '" onclick="window.PitchPro.App.setCustomerTab(\'history\')">🧾 Lịch sử, Hủy &amp; Đánh giá (UC11–13)</button>' +
      '<button class="tab-btn ' + (ui.customerTab === 'profile' ? 'active' : '') + '" onclick="window.PitchPro.App.setCustomerTab(\'profile\')">👤 Hồ sơ cá nhân (UC05)</button>';

    var rightInfo = ui.isGuest
      ? '<span style="font-size:12.5px;color:#fde68a;font-weight:700;">Đăng nhập để đặt sân, chọn dịch vụ &amp; thanh toán cọc</span>'
      : '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;"><span style="font-size:13px;font-weight:700;color:#e2e8f0;">Đội: <strong style="color:#6ee7b7;">' + esc(user.teamName) + '</strong></span>' +
        (user.locked ? '<span class="uc-badge red">⚠ Tài khoản bị khóa (UC21)</span>' : '<span class="uc-badge">Thành viên</span>') + '</div>';

    var body = ui.customerTab === 'search' ? renderCustomerSearchTab()
      : ui.customerTab === 'booking' ? renderCustomerBookingTab()
      : ui.customerTab === 'history' ? renderCustomerHistoryTab()
      : renderCustomerProfileTab();

    return '<div class="subnav-bar"><div class="subnav-tabs">' + tabsHtml + '</div>' + rightInfo + '</div>' + body;
  }

  function openCancelModal(bookingId) {
    var b = null;
    for (var i = 0; i < state.bookings.length; i++) if (state.bookings[i].id === bookingId) b = state.bookings[i];
    if (!b) return;
    var p = Common.getPitch(state, b.pitchId);
    Common.openModal('<div class="modal-head"><strong>Gửi Yêu cầu Hủy / Đổi lịch (UC12)</strong><button class="modal-close" onclick="window.PitchPro.App.closeModal()">×</button></div><p style="font-size:13px;margin-bottom:10px;">Đơn <strong>#' + esc(b.id) + '</strong> (' + esc(p ? p.name : b.pitchId) + ' • ' + esc(b.date) + ') — Đã cọc: <strong>' + Store.formatVND(b.depositAmount) + '</strong></p><div class="field" style="margin-bottom:10px;"><label>Thời điểm gửi yêu cầu so với giờ bóng lăn (Chính sách ' + state.policies.refundCutoffHours + 'h)</label><select id="cancel-hours" class="select"><option value="36">Trước 36 giờ (Hợp lệ hoàn 100% cọc)</option><option value="4">Trước 4 giờ (Hủy sát giờ — Không hoàn cọc)</option></select></div><div class="field" style="margin-bottom:12px;"><label>Lý do hủy sân</label><input id="cancel-reason" class="input" value="Đội thay đổi lịch công tác đột xuất"/></div><div style="text-align:right;"><button class="btn btn-amber" onclick="window.PitchPro.App.submitCancelRequest(\'' + b.id + '\')">Gửi yêu cầu hủy (UC12)</button></div>');
  }

  function openReviewModal(bookingId) {
    Common.openModal('<div class="modal-head"><strong>Đánh giá Chất lượng Sân (UC13)</strong><button class="modal-close" onclick="window.PitchPro.App.closeModal()">×</button></div><div class="field" style="margin-bottom:10px;"><label>Số sao</label><select id="rev-stars" class="select"><option value="5">5 ★ — Tuyệt vời</option><option value="4">4 ★ — Rất tốt</option><option value="3">3 ★ — Bình thường</option><option value="2">2 ★ — Cần cải thiện</option></select></div><div class="field" style="margin-bottom:12px;"><label>Nhận xét mặt cỏ, ánh sáng, phục vụ</label><textarea id="rev-comment" class="textarea" style="min-height:80px;">Mặt cỏ êm, nhân viên phục vụ nhanh nhẹn!</textarea></div><div style="text-align:right;"><button class="btn btn-primary" onclick="window.PitchPro.App.submitReview(\'' + bookingId + '\')">Gửi đánh giá</button></div>');
  }

  function render() {
    var role = getRole();
    Common.renderTopNav(role, state);
    Common.renderGlobalHoldBar(state, role);
    var root = document.getElementById('app-root');
    if (root) root.innerHTML = renderCustomerShell();
    Common.renderChatbot();
  }

  Common.registerApp({
    getState: function () { return state; },
    getRole: getRole,
    onRender: render,
    handlers: {
      setCustomerTab: function (tab) { ui.customerTab = tab; render(); },
      setDate: function (d) { state.activeDate = d; if (ui.selectedSlot) ui.selectedSlot.date = d; Store.saveState(state); render(); },
      setPitchFilter: function (f) { ui.pitchFilter = f; render(); },
      selectSlot: function (dateStr, pitchId, slotId) { ui.selectedSlot = { date: dateStr, pitchId: pitchId, slotId: slotId }; render(); },
      toggleBookingServices: function () { ui.showAllBookingServices = !ui.showAllBookingServices; render(); },
      goToBooking: function (mode) {
        if (ui.isGuest) {
          window.location.href = 'index.html';
          return;
        }
        var user = getUser();
        if (user && user.locked) { Common.showToast('Tài khoản đang bị khóa do vi phạm bom sân (UC21)! Liên hệ Admin để mở khóa.', 'red'); return; }
        ui.bookingDraft.mode = mode;
        ui.customerTab = 'booking';
        render();
      },
      setDraftMode: function (mode) { ui.bookingDraft.mode = mode; render(); },
      changeDraftPitch: function (pid) {
        var slots = Store.getTimeSlots(state);
        var firstId = slots.length ? slots[0].id : 'S1';
        if (!ui.selectedSlot) ui.selectedSlot = { date: state.activeDate, pitchId: pid, slotId: firstId };
        ui.selectedSlot.pitchId = pid;
        var pObj = Common.getPitch(state, pid);
        var curSl = Common.getSlot(state, ui.selectedSlot.slotId);
        if (pObj && (!curSl || !Store.isSlotApplicableToPitch(curSl, pObj))) {
          for (var i = 0; i < slots.length; i++) {
            if (Store.isSlotApplicableToPitch(slots[i], pObj)) { ui.selectedSlot.slotId = slots[i].id; break; }
          }
        }
        render();
      },
      changeDraftSlot: function (sid) { if (!ui.selectedSlot) ui.selectedSlot = { date: state.activeDate, pitchId: 'S7-1', slotId: sid }; ui.selectedSlot.slotId = sid; render(); },
      changeDraftDate: function (dt) { if (!ui.selectedSlot) ui.selectedSlot = { date: dt, pitchId: 'S7-1', slotId: 'S3' }; ui.selectedSlot.date = dt; state.activeDate = dt; render(); },
      setDraftWeeks: function (w) { ui.bookingDraft.weeksCount = Number(w) || 4; render(); },
      toggleRecurringDay: function (d) {
        var idx = ui.bookingDraft.daysOfWeek.indexOf(d);
        if (idx === -1) ui.bookingDraft.daysOfWeek.push(d);
        else if (ui.bookingDraft.daysOfWeek.length > 1) ui.bookingDraft.daysOfWeek.splice(idx, 1);
        render();
      },
      changeDraftService: function (svId, delta) {
        var sv = null;
        for (var i = 0; i < state.services.length; i++) if (state.services[i].id === svId) { sv = state.services[i]; break; }
        var maxCap = sv ? Math.min(sv.stock, 20) : 20;
        ui.bookingDraft.serviceQty[svId] = Math.max(0, Math.min(maxCap, (ui.bookingDraft.serviceQty[svId] || 0) + delta));
        render();
      },
      setPayOption: function (opt) { ui.bookingDraft.payOption = opt; render(); },
      submitCustomerBooking: function () {
        if (ui.isGuest) { window.location.href = 'index.html'; return; }
        var user = getUser();
        if (user && user.locked) { Common.showToast('Tài khoản của bạn đang bị khóa (UC21)!', 'red'); return; }
        var sel = ui.selectedSlot, pitch = Common.getPitch(state, sel.pitchId), slot = Common.getSlot(state, sel.slotId), draft = ui.bookingDraft;
        var sessions = draft.mode === 'SINGLE' ? [sel.date] : generateRecurringDates('2026-12-15', draft.daysOfWeek, draft.weeksCount);
        if (!sessions.length) return;
        var pitchSubtotal = 0;
        for (var i = 0; i < sessions.length; i++) {
          if (Store.getSlotState(state, sessions[i], pitch.id, slot.id).status !== 'FREE') {
            Common.showToast('Khung giờ ' + sessions[i] + ' đã có người khác giữ/đặt!', 'red');
            return;
          }
          pitchSubtotal += Store.computeSlotPrice(state, pitch.id, slot.id, sessions[i]);
        }
        var discount = draft.mode === 'RECURRING' ? Math.round(pitchSubtotal * state.policies.recurringDiscountPercent / 100) : 0;
        var chosenServices = [], srvPerMatch = 0;
        for (var s = 0; s < state.services.length; s++) {
          var sv = state.services[s], q = draft.serviceQty[sv.id] || 0;
          if (q > 0) { srvPerMatch += sv.price * q; chosenServices.push({ serviceId: sv.id, name: sv.name, price: sv.price, qty: q }); }
        }
        var total = Math.max(0, pitchSubtotal - discount + srvPerMatch * sessions.length);
        var dep = draft.payOption === 'DEPOSIT' ? Math.round(total * state.policies.depositPercent / 100) : total;
        var holdExp = Date.now() + state.policies.holdMinutes * 60 * 1000;
        var primaryId = 'BK-' + Math.floor(3000 + Math.random() * 6000);
        for (var k = 0; k < sessions.length; k++) {
          var isMain = k === 0;
          state.bookings.unshift({
            id: isMain ? primaryId : primaryId + '-' + (k + 1), userId: user.id, customerName: user.teamName, customerPhone: user.phone,
            pitchId: pitch.id, date: sessions[k], slotId: slot.id, type: draft.mode, status: 'HOLDING',
            pitchPrice: Store.computeSlotPrice(state, pitch.id, slot.id, sessions[k]), discountAmount: isMain ? discount : 0,
            onlineServices: isMain ? chosenServices : [], extraServices: [], totalAmount: isMain ? total : 0, depositAmount: isMain ? dep : 0,
            paidFinal: 0, holdExpiresAt: holdExp, notes: draft.mode === 'RECURRING' ? ('Hợp đồng định kỳ (' + sessions.length + ' buổi)') : 'Đặt trận lẻ trực tuyến'
          });
        }
        Store.addLog(state, 'Timer / Scheduler', 'UC10', 'Đã khóa slot #' + primaryId + ' (' + pitch.id + ') trong ' + state.policies.holdMinutes + ' phút.');
        Store.saveState(state);
        ui.customerTab = 'history';
        render();
        Common.openPaymentModal(state, primaryId);
      },
      openCancelModal: openCancelModal,
      submitCancelRequest: function (bookingId) {
        var hrs = Number(document.getElementById('cancel-hours').value), reason = document.getElementById('cancel-reason').value || 'Khách yêu cầu hủy';
        for (var i = 0; i < state.bookings.length; i++) {
          var b = state.bookings[i];
          if (b.id === bookingId) {
            b.status = 'CANCEL_REQUESTED';
            b.hoursBeforeMatch = hrs;
            b.eligibleRefund = hrs >= state.policies.refundCutoffHours;
            b.refundAmount = b.eligibleRefund ? b.depositAmount : 0;
            b.cancelReason = reason + ' (Báo trước ' + hrs + 'h)';
            b.notes = 'Đã gửi yêu cầu hủy qua UC12, chờ Admin xử lý UC20';
            break;
          }
        }
        Store.saveState(state);
        Common.closeModal();
        Common.showToast('Đã gửi yêu cầu hủy đơn #' + bookingId + ' (UC12).');
        render();
      },
      openReviewModal: openReviewModal,
      submitReview: function (bookingId) {
        var stars = Number(document.getElementById('rev-stars').value), cmt = document.getElementById('rev-comment').value || '', bk = null;
        for (var i = 0; i < state.bookings.length; i++) if (state.bookings[i].id === bookingId) { bk = state.bookings[i]; bk.rated = true; break; }
        if (bk) {
          state.reviews.unshift({ id: 'RV-' + Date.now(), bookingId: bookingId, pitchId: bk.pitchId, userName: bk.customerName, stars: stars, comment: cmt, createdAt: '13/12/2026', reply: '', repliedBy: '', repliedAt: '' });
          var p = Common.getPitch(state, bk.pitchId);
          if (p) { p.rating = Number(((p.rating * p.reviewCount + stars) / (p.reviewCount + 1)).toFixed(1)); p.reviewCount += 1; }
        }
        Store.saveState(state);
        Common.closeModal();
        Common.showToast('Cảm ơn bạn đã đánh giá ' + stars + '★ (UC13)!');
        render();
      },
      saveProfile: function () {
        var user = getUser();
        if (!user) return;
        var emailVal = (document.getElementById('prof-email').value || '').trim();
        if (!emailVal || emailVal.indexOf('@') === -1) {
          Common.showToast('Vui lòng nhập địa chỉ Email hợp lệ!', 'red');
          return;
        }
        user.name = (document.getElementById('prof-name').value || '').trim() || user.name;
        user.email = emailVal;
        user.phone = (document.getElementById('prof-phone').value || '').trim() || user.phone;
        user.teamName = (document.getElementById('prof-team').value || '').trim() || user.teamName;
        Store.saveState(state);
        Common.showToast('Đã cập nhật hồ sơ cá nhân & Email (UC05)!');
        render();
      }
    }
  });

  try {
    var params = new URLSearchParams(window.location.search);
    if (params.get('guest') === '1') ui.isGuest = true;
    var tParam = params.get('tab');
    if (tParam === 'search' || tParam === 'booking' || tParam === 'history' || tParam === 'profile') {
      ui.customerTab = tParam;
    }
  } catch (e) {}

  Common.initChatbot({
    roleKey: 'customer',
    isGuest: ui.isGuest,
    getState: function () { return state; }
  });
  render();
  setInterval(function () { Common.processHoldingTimers(state); }, 1000);
})();
