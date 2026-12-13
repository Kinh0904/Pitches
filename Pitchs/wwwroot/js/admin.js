(function () {
  'use strict';

  var PitchPro = window.PitchPro;
  var Store = PitchPro.Store;
  var Common = PitchPro.Common;
  var esc = Common.esc;

  var state = Store.loadState();

  var ui = {
    adminTab: 'dispatch', // 'dispatch' | 'refunds' | 'services' | 'customers' | 'reviews'
    showAllCheckoutServices: false,
    reviewFilter: 'ALL',  // 'ALL' | 'UNREPLIED' | 'REPLIED'
    editingReplyId: null,
    activeCheckoutBookingId: null
  };

  function syncActiveCheckoutId() {
    var playing = null;
    for (var i = 0; i < state.bookings.length; i++) {
      if (state.bookings[i].status === 'PLAYING') {
        if (state.bookings[i].id === ui.activeCheckoutBookingId) return;
        if (!playing) playing = state.bookings[i].id;
      }
    }
    ui.activeCheckoutBookingId = playing;
  }

  function renderAdminDispatchTab() {
    var today = state.activeDate;
    var activeList = state.bookings.filter(function (b) { return b.date === today && (b.status === 'PLAYING' || b.status === 'CONFIRMED' || b.status === 'RECURRING' || b.status === 'HOLDING'); });
    var cardsHtml = activeList.map(function (b) {
      var p = Common.getPitch(state, b.pitchId), sl = Common.getSlot(state, b.slotId), userObj = null;
      for (var u = 0; u < state.users.length; u++) if (state.users[u].id === b.userId) userObj = state.users[u];
      var warnHtml = (userObj && userObj.warnings > 0) ? '<div style="background:#fef3c7;color:#92400e;font-size:11px;font-weight:700;padding:4px 8px;border-radius:6px;margin-top:6px;">⚠ UC21: Khách có ' + userObj.warnings + ' cảnh báo</div>' : '';
      var btn = b.status === 'PLAYING' ? '<button class="btn btn-sm btn-dark" style="width:100%;" onclick="window.PitchPro.App.selectCheckoutBooking(\'' + b.id + '\')">Mở Phiếu Check-out (UC16) →</button>'
        : (b.status === 'CONFIRMED' || b.status === 'RECURRING') ? '<button class="btn btn-sm btn-blue" style="width:100%;" onclick="window.PitchPro.App.checkInBooking(\'' + b.id + '\')">✓ Xác nhận Check-in (UC15)</button>'
        : '<button class="btn btn-sm btn-amber" style="width:100%;" onclick="window.PitchPro.App.openPaymentModal(\'' + b.id + '\')">Giữ chỗ (<span class="live-countdown" data-expires="' + b.holdExpiresAt + '">' + Common.formatCountdown(b.holdExpiresAt) + '</span>)</button>';
      var badge = b.status === 'PLAYING' ? '<span class="status-pill sp-green">ĐANG ĐÁ</span>' : (b.status === 'HOLDING' ? '<span class="status-pill sp-amber">GIỮ CHỖ</span>' : '<span class="status-pill sp-blue">ĐÃ ĐẶT</span>');
      return '<div style="border:1.5px solid ' + (b.id === ui.activeCheckoutBookingId ? '#10b981' : '#cbd5e1') + ';border-radius:13px;padding:12px;background:#fff;display:flex;flex-direction:column;justify-content:space-between;gap:8px;"><div><div style="display:flex;justify-content:space-between;align-items:center;gap:6px;"><strong>' + esc(p ? p.name : b.pitchId) + '</strong>' + badge + '</div><div style="font-size:12px;color:#334155;margin-top:5px;"><strong>#' + esc(b.id) + '</strong> • ' + esc(b.customerName) + '<br>Khung: <strong>' + esc(sl ? sl.label : b.slotId) + '</strong> • Cọc: ' + Store.formatVND(b.depositAmount) + '</div>' + warnHtml + '</div>' + btn + '</div>';
    }).join('');

    var maintHtml = state.maintenances.filter(function (m) { return m.date === today; }).map(function (m) {
      var mp = Common.getPitch(state, m.pitchId);
      return '<div style="border:1.5px solid #ef4444;background:#fef2f2;border-radius:13px;padding:12px;display:flex;flex-direction:column;justify-content:space-between;gap:8px;"><div><div style="display:flex;justify-content:space-between;"><strong>' + esc(mp ? mp.name : m.pitchId) + '</strong><span class="status-pill sp-red">BẢO TRÌ</span></div><div style="font-size:12px;color:#991b1b;margin-top:5px;">Khung: ' + esc(m.slotIds.join(', ')) + '<br>' + esc(m.reason) + '</div></div><button class="btn btn-sm btn-outline" style="border-color:#fca5a5;color:#b91c1c;" onclick="window.PitchPro.App.reopenMaintenance(\'' + m.id + '\')">Mở lại sân</button></div>';
    }).join('');

    var checkoutHtml = '', cb = null;
    for (var k = 0; k < state.bookings.length; k++) if (state.bookings[k].id === ui.activeCheckoutBookingId) { cb = state.bookings[k]; break; }
    if (!cb) {
      checkoutHtml = '<div class="ops-card"><div class="card-title">PHIẾU TẤT TOÁN &amp; TRẢ SÂN (UC16)</div><p style="margin-top:10px;color:#64748b;font-size:13px;">Chưa có sân nào đang thi đấu được chọn. Hãy bấm <strong>Xác nhận Check-in</strong> một đơn bên trái để mở phiếu Check-out.</p></div>';
    } else {
      var cp = Common.getPitch(state, cb.pitchId), csl = Common.getSlot(state, cb.slotId), onlineTotal = 0, extraTotal = 0;
      var onlineRows = (cb.onlineServices || []).map(function (s) { onlineTotal += s.price * s.qty; return '<div style="display:flex;justify-content:space-between;font-size:12.5px;"><span>' + esc(s.name) + ' × ' + s.qty + '</span><strong>' + Store.formatVND(s.price * s.qty) + '</strong></div>'; }).join('') || '<div style="font-size:12px;color:#64748b;">Không đặt dịch vụ trước</div>';
      var extraRows = (cb.extraServices || []).map(function (s) {
        extraTotal += s.price * s.qty;
        return '<div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;margin-bottom:3px;">' +
          '<span>' + esc(s.name) + ' × ' + s.qty + '</span>' +
          '<div style="display:flex;align-items:center;gap:6px;">' +
          '<strong>' + Store.formatVND(s.price * s.qty) + '</strong>' +
          '<button class="qty-btn" style="width:20px;height:20px;font-size:12px;border-radius:5px;" title="Giảm bớt" onclick="window.PitchPro.App.removeExtraService(\'' + cb.id + '\',\'' + s.serviceId + '\')">−</button>' +
          '</div></div>';
      }).join('') || '<div style="font-size:12px;color:#92400e;">Chưa có phát sinh thêm tại sân</div>';
      var tot = Math.max(0, cb.pitchPrice - (cb.discountAmount || 0) + onlineTotal + extraTotal), due = Math.max(0, tot - (cb.depositAmount || 0));

      var availExtra = state.services.filter(function (sv) { return sv.active && sv.stock > 0; });
      var visibleExtra = ui.showAllCheckoutServices ? availExtra : availExtra.slice(0, 4);
      var quickAddBtns = visibleExtra.map(function (sv) {
        return '<button class="btn btn-sm btn-ghost-dark" onclick="window.PitchPro.App.addExtraService(\'' + cb.id + '\',\'' + sv.id + '\')">+ ' + esc(sv.name) + ' (' + Store.formatVND(sv.price) + ')</button>';
      }).join('');
      var extraMoreCount = availExtra.length - 4;
      var moreExtraBtn = extraMoreCount > 0
        ? '<button class="btn btn-sm btn-outline" onclick="window.PitchPro.App.toggleCheckoutServices()">' +
          (ui.showAllCheckoutServices ? 'Thu gọn ▴' : 'Xem thêm (+' + extraMoreCount + ' dịch vụ) ▾') +
          '</button>'
        : '';

      checkoutHtml = '<div class="ops-card" style="border:2px solid #1b4332;">' +
        '<div class="card-header" style="border-bottom:1px solid #e2e8f0;padding-bottom:10px;"><div><div class="card-title">PHIẾU CHECK-OUT (UC16)</div><div style="font-size:12px;color:#059669;font-weight:700;">' + esc(cp ? cp.name : cb.pitchId) + ' • #' + esc(cb.id) + '</div></div><span class="status-pill sp-green">ĐANG MỞ</span></div>' +
        '<div style="background:#f8fafc;border-radius:10px;padding:9px 11px;font-size:12.5px;margin-bottom:10px;"><div><strong>Khách:</strong> ' + esc(cb.customerName) + ' (' + esc(cb.customerPhone || '') + ')</div><div><strong>Khung:</strong> ' + esc(csl ? csl.label : cb.slotId) + ' • Check-in: ' + esc(cb.checkedInAt || 'Đúng giờ') + '</div></div>' +
        '<div style="font-size:11.5px;font-weight:800;color:#475569;margin-bottom:4px;">1. CHI PHÍ ĐẶT TRƯỚC (ONLINE)</div>' +
        '<div style="display:flex;justify-content:space-between;font-size:13px;"><span>Tiền thuê sân</span><strong>' + Store.formatVND(cb.pitchPrice) + '</strong></div>' + onlineRows +
        '<div style="background:#fffbeb;border:1px dashed #f59e0b;border-radius:10px;padding:10px;margin:10px 0;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><span style="font-size:12px;font-weight:800;color:#92400e;">2. Dịch vụ phát sinh tại sân (UC17 — Trừ kho UC19)</span><span style="font-size:11px;color:#92400e;font-weight:700;">' + visibleExtra.length + '/' + availExtra.length + ' món</span></div>' +
        extraRows +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">' + quickAddBtns + moreExtraBtn + '</div></div>' +
        '<div style="border-top:1px solid #e2e8f0;padding-top:10px;display:flex;flex-direction:column;gap:5px;font-size:13px;">' +
        '<div style="display:flex;justify-content:space-between;"><span>Tổng hóa đơn</span><strong>' + Store.formatVND(tot) + '</strong></div>' +
        '<div style="display:flex;justify-content:space-between;color:#059669;"><span>Khấu trừ tiền cọc đã đóng</span><strong>− ' + Store.formatVND(cb.depositAmount) + '</strong></div>' +
        '<div style="background:#ecfdf5;border:1.5px solid #10b981;border-radius:10px;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;margin-top:4px;"><strong style="color:#065f46;font-size:12.5px;">CÒN PHẢI THU</strong><strong style="font-size:21px;color:#1b4332;">' + Store.formatVND(due) + '</strong></div></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px;">' +
        '<button class="btn btn-dark" onclick="window.PitchPro.App.openCheckoutPaymentModal(\'' + cb.id + '\',\'CASH\')">💵 Thanh toán Tiền mặt</button>' +
        '<button class="btn btn-blue" onclick="window.PitchPro.App.openCheckoutPaymentModal(\'' + cb.id + '\',\'QR\')">📱 Thanh toán VietQR</button>' +
        '</div></div>';
    }
    return '<div class="grid-booking"><div class="ops-card"><div class="card-header"><div class="card-title">Điều phối Lịch sân ngày ' + esc(today) + ' <span class="uc-badge">UC14 • UC15 • UC18</span></div><input class="input" style="width:170px;" type="date" value="' + esc(today) + '" onchange="window.PitchPro.App.setDate(this.value)"/></div><div class="grid-3" style="grid-template-columns:repeat(auto-fill,minmax(225px,1fr));">' + cardsHtml + maintHtml + '</div></div>' + checkoutHtml + '</div>';
  }

  function renderAdminRefundsTab() {
    var list = state.bookings.filter(function (b) { return b.status === 'CANCEL_REQUESTED' || b.status === 'CANCELLED_REFUNDED' || b.status === 'CANCELLED_FORFEIT'; });
    var rows = list.map(function (b) {
      var p = Common.getPitch(state, b.pitchId);
      var actions = b.status === 'CANCEL_REQUESTED'
        ? '<button class="btn btn-sm btn-blue" onclick="window.PitchPro.App.processRefund(\'' + b.id + '\',\'GATEWAY\')">Hoàn tự động qua Gateway</button> <button class="btn btn-sm btn-outline" onclick="window.PitchPro.App.processRefund(\'' + b.id + '\',\'UNC\')">Đính kèm UNC thủ công</button> <button class="btn btn-sm btn-ghost-dark" onclick="window.PitchPro.App.rejectRefund(\'' + b.id + '\')">Từ chối (Giữ cọc)</button>'
        : b.status === 'CANCELLED_REFUNDED' ? '<span class="status-pill sp-green">✓ Đã hoàn ' + Store.formatVND(b.refundAmount) + ' (' + esc(b.refundMethod || 'Gateway') + ')</span>'
        : '<span class="status-pill sp-gray">Đã giữ cọc phạt vi phạm</span>';
      return '<tr><td><strong>#' + esc(b.id) + '</strong> • ' + esc(p ? p.name : b.pitchId) + '<div style="font-size:11.5px;color:#64748b;">' + esc(b.customerName) + ' (' + esc(b.date) + ')</div></td><td>' + esc(b.cancelReason || 'Yêu cầu hủy từ khách') + '</td><td><strong style="color:' + (b.eligibleRefund ? '#059669' : '#64748b') + ';">' + Store.formatVND(b.eligibleRefund ? b.depositAmount : 0) + '</strong><div style="font-size:11px;color:#64748b;">Cọc đã thu: ' + Store.formatVND(b.depositAmount) + '</div></td><td>' + actions + '</td></tr>';
    }).join('');
    return '<div class="ops-card"><div class="card-header"><div class="card-title">💸 Hàng đợi Duyệt Hủy sân &amp; Đối soát Hoàn tiền cọc <span class="uc-badge amber">UC20 • Nhóm A.5</span></div></div><table class="data-table"><thead><tr><th>Đơn / Khách hàng</th><th>Lý do &amp; Thời điểm</th><th>Số tiền hoàn dự kiến</th><th>Xử lý &amp; Đối soát</th></tr></thead><tbody>' + (rows || '<tr><td colspan="4" style="text-align:center;padding:24px;color:#64748b;">Không có yêu cầu hủy/hoàn cọc nào.</td></tr>') + '</tbody></table></div>';
  }

  function renderAdminServicesTab() {
    var rows = state.services.map(function (sv) {
      var statusPill = sv.active
        ? '<span class="status-pill sp-green">Đang bán</span>'
        : '<span class="status-pill sp-gray">Đang tạm ẩn</span>';
      return '<tr>' +
        '<td><strong>' + esc(sv.id) + '</strong></td>' +
        '<td><strong>' + esc(sv.name) + '</strong><div style="font-size:11.5px;color:#64748b;">Đơn vị: ' + esc(sv.unit) + '</div></td>' +
        '<td><strong>' + Store.formatVND(sv.price) + '</strong></td>' +
        '<td><span class="status-pill ' + (sv.stock > 5 ? 'sp-green' : 'sp-amber') + '">' + sv.stock + '</span></td>' +
        '<td>' + statusPill + '</td>' +
        '<td><div style="display:flex;gap:6px;flex-wrap:wrap;">' +
        '<button class="btn btn-sm btn-outline" onclick="window.PitchPro.App.restockService(\'' + sv.id + '\', 10)">+10 Kho</button>' +
        '<button class="btn btn-sm btn-blue" onclick="window.PitchPro.App.openServiceModal(\'' + sv.id + '\')">✏️ Sửa</button>' +
        '<button class="btn btn-sm btn-ghost-dark" onclick="window.PitchPro.App.toggleServiceActive(\'' + sv.id + '\')">' + (sv.active ? 'Tạm ẩn' : 'Mở bán') + '</button>' +
        '<button class="btn btn-sm btn-danger" onclick="window.PitchPro.App.openDeleteServiceModal(\'' + sv.id + '\')">🗑️ Xóa</button>' +
        '</div></td></tr>';
    }).join('');
    return '<div class="ops-card">' +
      '<div class="card-header"><div class="card-title">🥤 Quản lý Danh mục &amp; Tồn kho Dịch vụ (' + state.services.length + ' món) <span class="uc-badge">UC19</span></div>' +
      '<button class="btn btn-primary" onclick="window.PitchPro.App.openServiceModal(\'\')">+ Thêm dịch vụ mới</button></div>' +
      '<table class="data-table"><thead><tr><th>Mã</th><th>Tên dịch vụ &amp; ĐVT</th><th>Đơn giá</th><th>Tồn kho</th><th>Trạng thái</th><th>Thao tác (Thêm / Sửa / Xóa)</th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="6" style="text-align:center;padding:24px;color:#64748b;">Chưa có dịch vụ nào.</td></tr>') +
      '</tbody></table></div>';
  }

  function renderAdminCustomersTab() {
    var rows = state.users.map(function (u) {
      return '<tr><td><strong>' + esc(u.teamName) + '</strong><div style="font-size:11.5px;color:#64748b;">' + esc(u.name) + ' • ' + esc(u.phone) + '</div></td><td>' + esc(u.email) + '</td><td><span class="status-pill ' + (u.warnings > 0 ? 'sp-amber' : 'sp-green') + '">' + u.warnings + ' lần cảnh báo</span></td><td>' + (u.locked ? '<span class="status-pill sp-red">Đang bị khóa (UC21)</span>' : '<span class="status-pill sp-green">Hoạt động</span>') + '</td><td><button class="btn btn-sm btn-amber" onclick="window.PitchPro.App.warnUser(\'' + u.id + '\')">+1 Cảnh báo bom sân</button> <button class="btn btn-sm ' + (u.locked ? 'btn-primary' : 'btn-danger') + '" onclick="window.PitchPro.App.toggleLockUser(\'' + u.id + '\')">' + (u.locked ? 'Mở khóa' : 'Khóa tài khoản') + '</button></td></tr>';
    }).join('');
    return '<div class="ops-card"><div class="card-header"><div class="card-title">🚫 Quản lý Tài khoản Khách hàng &amp; Xử lý Bom sân <span class="uc-badge">UC18 / UC21</span></div></div><table class="data-table"><thead><tr><th>Đội bóng / Khách</th><th>Email</th><th>Vi phạm</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  function renderAdminReviewsTab() {
    var total = state.reviews.length;
    var sumStars = 0, unrepliedCount = 0;
    for (var i = 0; i < total; i++) {
      sumStars += state.reviews[i].stars;
      if (!state.reviews[i].reply || !state.reviews[i].reply.trim()) unrepliedCount++;
    }
    var avg = total > 0 ? (sumStars / total).toFixed(1) : '5.0';

    var filtered = state.reviews.filter(function (rv) {
      var hasRep = Boolean(rv.reply && rv.reply.trim());
      if (ui.reviewFilter === 'UNREPLIED') return !hasRep;
      if (ui.reviewFilter === 'REPLIED') return hasRep;
      return true;
    });

    var cards = filtered.map(function (rv) {
      var pObj = Common.getPitch(state, rv.pitchId);
      var hasRep = Boolean(rv.reply && rv.reply.trim());
      var isEditing = !hasRep || ui.editingReplyId === rv.id;

      var replySection = '';
      if (!isEditing) {
        replySection =
          '<div class="admin-reply-box">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
          '<strong>💬 Phản hồi bởi ' + esc(rv.repliedBy || 'Quản lý') + ' (' + esc(rv.repliedAt || '') + ')</strong>' +
          '<button class="btn btn-sm btn-outline" onclick="window.PitchPro.App.startEditReply(\'' + rv.id + '\')">✏️ Sửa phản hồi</button>' +
          '</div>' +
          '<div style="margin-top:4px;">' + esc(rv.reply) + '</div></div>';
      } else {
        replySection =
          '<div style="display:flex;flex-direction:column;gap:8px;">' +
          '<textarea id="reply-input-' + esc(rv.id) + '" class="textarea" style="min-height:66px;" placeholder="Nhập nội dung phản hồi gửi tới khách hàng ' + esc(rv.userName) + '...">' + esc(rv.reply || '') + '</textarea>' +
          '<div style="display:flex;gap:8px;justify-content:flex-end;">' +
          (hasRep ? '<button class="btn btn-sm btn-ghost-dark" onclick="window.PitchPro.App.cancelEditReply()">Hủy</button>' : '') +
          '<button class="btn btn-sm btn-primary" onclick="window.PitchPro.App.submitReviewReply(\'' + rv.id + '\')">📨 Gửi phản hồi khách hàng</button>' +
          '</div></div>';
      }

      return '<div class="review-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">' +
        '<div><strong>' + esc(rv.userName) + '</strong> • <span style="color:#059669;font-weight:700;">' + esc(pObj ? pObj.name : rv.pitchId) + '</span> <span class="status-pill sp-gray">#' + esc(rv.bookingId) + '</span>' +
        '<div style="font-size:11.5px;color:#64748b;margin-top:2px;">Đánh giá ngày: ' + esc(rv.createdAt) + '</div></div>' +
        '<div style="display:flex;align-items:center;gap:8px;">' +
        '<span style="color:#d97706;font-size:15px;">' + '★'.repeat(rv.stars) + '<span style="color:#cbd5e1;">' + '★'.repeat(5 - rv.stars) + '</span></span>' +
        (hasRep ? '<span class="status-pill sp-green">✓ Đã phản hồi</span>' : '<span class="status-pill sp-amber">Chờ phản hồi</span>') +
        '</div></div>' +
        '<div style="font-size:13px;color:#0f172a;background:#fff;padding:10px 12px;border-radius:10px;border:1px solid #e2e8f0;">"' + esc(rv.comment) + '"</div>' +
        replySection +
        '</div>';
    }).join('');

    return (
      '<div class="ops-card">' +
      '<div class="card-header">' +
      '<div><div class="card-title">⭐ Xem Đánh giá &amp; Phản hồi Khách hàng <span class="uc-badge">UC13 • CSKH</span></div>' +
      '<div style="font-size:12.5px;color:#475569;margin-top:4px;">Điểm trung bình: <strong style="color:#d97706;">★ ' + avg + '/5.0</strong> (' + total + ' đánh giá • ' + unrepliedCount + ' chưa phản hồi)</div></div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
      '<button class="btn btn-sm ' + (ui.reviewFilter === 'ALL' ? 'btn-dark' : 'btn-ghost-dark') + '" onclick="window.PitchPro.App.setReviewFilter(\'ALL\')">Tất cả (' + total + ')</button>' +
      '<button class="btn btn-sm ' + (ui.reviewFilter === 'UNREPLIED' ? 'btn-amber' : 'btn-ghost-dark') + '" onclick="window.PitchPro.App.setReviewFilter(\'UNREPLIED\')">Chưa phản hồi (' + unrepliedCount + ')</button>' +
      '<button class="btn btn-sm ' + (ui.reviewFilter === 'REPLIED' ? 'btn-primary' : 'btn-ghost-dark') + '" onclick="window.PitchPro.App.setReviewFilter(\'REPLIED\')">Đã phản hồi (' + (total - unrepliedCount) + ')</button>' +
      '</div></div>' +
      '<div style="display:flex;flex-direction:column;gap:12px;">' + (cards || '<p style="color:#64748b;text-align:center;padding:20px;">Không có đánh giá phù hợp bộ lọc.</p>') + '</div>' +
      '</div>'
    );
  }

  function renderAdminShell() {
    syncActiveCheckoutId();
    var pendingRefunds = state.bookings.filter(function (b) { return b.status === 'CANCEL_REQUESTED'; }).length;
    var unrepliedReviews = state.reviews.filter(function (r) { return !r.reply || !r.reply.trim(); }).length;
    var tabsHtml =
      '<button class="tab-btn ' + (ui.adminTab === 'dispatch' ? 'active' : '') + '" onclick="window.PitchPro.App.setAdminTab(\'dispatch\')">🏟️ Điều phối &amp; Check-out (UC14–18)</button>' +
      '<button class="tab-btn ' + (ui.adminTab === 'refunds' ? 'active' : '') + '" onclick="window.PitchPro.App.setAdminTab(\'refunds\')">💸 Duyệt hủy &amp; Hoàn cọc (UC20) ' + (pendingRefunds ? '<span class="pill-count amber">' + pendingRefunds + '</span>' : '') + '</button>' +
      '<button class="tab-btn ' + (ui.adminTab === 'services' ? 'active' : '') + '" onclick="window.PitchPro.App.setAdminTab(\'services\')">🥤 Kho dịch vụ (UC19)</button>' +
      '<button class="tab-btn ' + (ui.adminTab === 'customers' ? 'active' : '') + '" onclick="window.PitchPro.App.setAdminTab(\'customers\')">🚫 Khách hàng &amp; Bom sân (UC21)</button>' +
      '<button class="tab-btn ' + (ui.adminTab === 'reviews' ? 'active' : '') + '" onclick="window.PitchPro.App.setAdminTab(\'reviews\')">⭐ Đánh giá &amp; Phản hồi ' + (unrepliedReviews ? '<span class="pill-count amber">' + unrepliedReviews + '</span>' : '') + '</button>';
    var rightActions = '<div style="display:flex;gap:8px;flex-wrap:wrap;"><button class="btn btn-sm btn-primary" onclick="window.PitchPro.App.openWalkInModal()">+ Tạo đơn Walk-in / ĐT (UC14)</button><button class="btn btn-sm btn-danger" onclick="window.PitchPro.App.openMaintenanceModal()">🛠 Khóa bảo trì (UC18)</button></div>';
    var body = ui.adminTab === 'dispatch' ? renderAdminDispatchTab()
      : ui.adminTab === 'refunds' ? renderAdminRefundsTab()
      : ui.adminTab === 'services' ? renderAdminServicesTab()
      : ui.adminTab === 'customers' ? renderAdminCustomersTab()
      : renderAdminReviewsTab();
    return '<div class="subnav-bar"><div class="subnav-tabs">' + tabsHtml + '</div>' + rightActions + '</div>' + body;
  }

  function openCheckoutPaymentModal(bookingId, method) {
    var b = null;
    for (var i = 0; i < state.bookings.length; i++) if (state.bookings[i].id === bookingId) b = state.bookings[i];
    if (!b) return;
    var p = Common.getPitch(state, b.pitchId);
    var sl = Common.getSlot(state, b.slotId);
    var allSrv = (b.onlineServices || []).concat(b.extraServices || []);
    var srvSum = 0;
    for (var k = 0; k < allSrv.length; k++) srvSum += (allSrv[k].price * allSrv[k].qty);
    var finalTotal = Math.max(0, b.pitchPrice - (b.discountAmount || 0) + srvSum);
    var due = Math.max(0, finalTotal - (b.depositAmount || 0));

    var qrBlock = method === 'QR'
      ? '<div style="text-align:center;margin:10px 0;"><svg width="144" height="144" viewBox="0 0 156 156" style="border:1px solid #cbd5e1;border-radius:12px;padding:6px;background:#fff;"><rect x="8" y="8" width="38" height="38" fill="none" stroke="#0F172A" stroke-width="6"/><rect x="19" y="19" width="16" height="16" fill="#0F172A"/><rect x="110" y="8" width="38" height="38" fill="none" stroke="#0F172A" stroke-width="6"/><rect x="121" y="19" width="16" height="16" fill="#0F172A"/><rect x="8" y="110" width="38" height="38" fill="none" stroke="#0F172A" stroke-width="6"/><rect x="19" y="121" width="16" height="16" fill="#0F172A"/><rect x="58" y="14" width="38" height="14" fill="#0F172A"/><rect x="58" y="38" width="22" height="18" fill="#1B4332"/><rect x="18" y="64" width="120" height="14" fill="#0F172A"/><rect x="54" y="88" width="48" height="22" fill="#0F172A"/><rect x="64" y="122" width="70" height="20" fill="#1B4332"/></svg><div style="font-size:12px;color:#475569;margin-top:4px;">Nội dung chuyển khoản: <strong>TT ' + esc(b.id) + '</strong></div></div>'
      : '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:10px 12px;font-size:12.5px;color:#334155;margin:10px 0;">💵 Hình thức thu: <strong>Tiền mặt trực tiếp tại quầy</strong>. Chỉ bấm <strong>"Thanh toán thành công"</strong> sau khi đã nhận đủ tiền của khách.</div>';

    Common.openModal(
      '<div class="modal-head"><strong>Xác nhận Thanh toán Check-out (UC16)</strong><button class="modal-close" title="Đóng mà chưa thanh toán" onclick="window.PitchPro.App.closeModal()">×</button></div>' +
      '<div style="background:#f8fafc;border-radius:10px;padding:10px 12px;font-size:13px;margin-bottom:10px;">' +
      '<div><strong>Đơn:</strong> #' + esc(b.id) + ' • ' + esc(p ? p.name : b.pitchId) + ' (' + esc(sl ? sl.label : b.slotId) + ')</div>' +
      '<div><strong>Khách hàng:</strong> ' + esc(b.customerName) + ' (' + esc(b.customerPhone || '') + ')</div>' +
      '</div>' +
      '<div style="display:flex;flex-direction:column;gap:6px;font-size:13px;border:1px solid #e2e8f0;border-radius:12px;padding:12px;">' +
      '<div style="display:flex;justify-content:space-between;"><span>Tổng hóa đơn sân &amp; dịch vụ:</span><strong>' + Store.formatVND(finalTotal) + '</strong></div>' +
      '<div style="display:flex;justify-content:space-between;color:#059669;"><span>Trừ tiền cọc đã đóng:</span><strong>− ' + Store.formatVND(b.depositAmount) + '</strong></div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;border-top:1px dashed #cbd5e1;padding-top:8px;font-size:15px;"><strong>SỐ TIỀN CÒN PHẢI THU:</strong><strong style="font-size:20px;color:#1b4332;">' + Store.formatVND(due) + '</strong></div>' +
      '</div>' +
      qrBlock +
      '<div style="background:#fffbeb;border:1px solid #fcd34d;border-radius:9px;padding:8px 10px;font-size:12px;color:#92400e;">⚠ Lưu ý: Nếu bấm <strong>Đóng</strong>, đơn vẫn giữ trạng thái <strong>ĐANG ĐÁ (Chưa thanh toán)</strong>.</div>' +
      '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:14px;flex-wrap:wrap;">' +
      '<button class="btn btn-ghost-dark" onclick="window.PitchPro.App.closeModal()">Đóng (Chưa thanh toán)</button>' +
      '<button class="btn btn-primary" onclick="window.PitchPro.App.confirmCheckoutPayment(\'' + b.id + '\',\'' + method + '\')">✅ Thanh toán thành công</button>' +
      '</div>'
    );
  }

  function openServiceModal(svId) {
    var sv = null;
    if (svId) {
      for (var i = 0; i < state.services.length; i++) if (state.services[i].id === svId) { sv = state.services[i]; break; }
    }
    var isEdit = Boolean(sv);
    Common.openModal(
      '<div class="modal-head"><strong>' + (isEdit ? ('Chỉnh sửa Dịch vụ ' + esc(sv.id)) : 'Thêm Dịch vụ mới (UC19)') + '</strong><button class="modal-close" onclick="window.PitchPro.App.closeModal()">×</button></div>' +
      '<div class="form-grid" style="grid-template-columns:1fr 1fr;">' +
      '<div class="field" style="grid-column:1 / -1;"><label>Tên dịch vụ</label><input id="sv-name" class="input" value="' + esc(isEdit ? sv.name : '') + '" placeholder="VD: Áo đấu CLB thuê lẻ"/></div>' +
      '<div class="field"><label>Đơn vị tính</label><input id="sv-unit" class="input" value="' + esc(isEdit ? sv.unit : 'lượt') + '" placeholder="VD: chai, quả/trận, bộ"/></div>' +
      '<div class="field"><label>Đơn giá (VNĐ)</label><input id="sv-price" class="input" type="number" min="0" value="' + (isEdit ? sv.price : 30000) + '"/></div>' +
      '<div class="field"><label>Số lượng tồn kho</label><input id="sv-stock" class="input" type="number" min="0" value="' + (isEdit ? sv.stock : 20) + '"/></div>' +
      '<div class="field"><label>Trạng thái kinh doanh</label><select id="sv-active" class="select"><option value="true" ' + (!isEdit || sv.active ? 'selected' : '') + '>Đang mở bán</option><option value="false" ' + (isEdit && !sv.active ? 'selected' : '') + '>Tạm ẩn</option></select></div>' +
      '</div>' +
      '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">' +
      '<button class="btn btn-ghost-dark" onclick="window.PitchPro.App.closeModal()">Hủy</button>' +
      '<button class="btn btn-primary" onclick="window.PitchPro.App.saveService(\'' + esc(svId || '') + '\')">' + (isEdit ? 'Lưu thay đổi' : 'Thêm dịch vụ') + '</button>' +
      '</div>'
    );
  }

  function openDeleteServiceModal(svId) {
    var sv = null;
    for (var i = 0; i < state.services.length; i++) if (state.services[i].id === svId) { sv = state.services[i]; break; }
    if (!sv) return;
    Common.openModal(
      '<div class="modal-head"><strong>Xác nhận Xóa Dịch vụ</strong><button class="modal-close" onclick="window.PitchPro.App.closeModal()">×</button></div>' +
      '<p style="font-size:13.5px;color:#334155;">Bạn có chắc chắn muốn xóa dịch vụ <strong>' + esc(sv.name) + ' (' + esc(sv.id) + ')</strong> khỏi danh mục không?</p>' +
      '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">' +
      '<button class="btn btn-ghost-dark" onclick="window.PitchPro.App.closeModal()">Hủy</button>' +
      '<button class="btn btn-danger" onclick="window.PitchPro.App.confirmDeleteService(\'' + sv.id + '\')">🗑️ Xóa dịch vụ</button>' +
      '</div>'
    );
  }

  function openWalkInModal() {
    var pitchOpts = state.pitches.filter(function (p) { return p.active; }).map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + '</option>'; }).join('');
    var slotOpts = Store.getTimeSlots(state).map(function (s) { return '<option value="' + s.id + '">' + esc(s.label) + '</option>'; }).join('');
    Common.openModal('<div class="modal-head"><strong>Tạo đơn Đặt hộ tại Quầy / Điện thoại (UC14)</strong><button class="modal-close" onclick="window.PitchPro.App.closeModal()">×</button></div><div class="form-grid" style="grid-template-columns:1fr 1fr;"><div class="field"><label>Tên khách / Đội bóng</label><input id="wk-name" class="input" value="Khách Walk-in Quầy"/></div><div class="field"><label>Số điện thoại</label><input id="wk-phone" class="input" value="0908776655"/></div><div class="field"><label>Chọn Sân</label><select id="wk-pitch" class="select">' + pitchOpts + '</select></div><div class="field"><label>Khung giờ (' + esc(state.activeDate) + ')</label><select id="wk-slot" class="select">' + slotOpts + '</select></div></div><div style="margin-top:14px;text-align:right;"><button class="btn btn-primary" onclick="window.PitchPro.App.submitWalkIn()">Xác nhận giữ sân ngay (UC14)</button></div>');
  }

  function openMaintenanceModal() {
    var pitchOpts = state.pitches.filter(function (p) { return p.active; }).map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + '</option>'; }).join('');
    var slotOpts = Store.getTimeSlots(state).map(function (s) { return '<option value="' + s.id + '">' + esc(s.label) + '</option>'; }).join('');
    Common.openModal('<div class="modal-head"><strong>Khóa Sân Bảo trì Đột xuất &amp; Xử lý Đơn ảnh hưởng (UC18)</strong><button class="modal-close" onclick="window.PitchPro.App.closeModal()">×</button></div><div class="form-grid" style="grid-template-columns:1fr 1fr;"><div class="field"><label>Sân gặp sự cố</label><select id="mt-pitch" class="select">' + pitchOpts + '</select></div><div class="field"><label>Khung giờ khóa (' + esc(state.activeDate) + ')</label><select id="mt-slot" class="select">' + slotOpts + '</select></div></div><div class="field" style="margin-top:10px;"><label>Lý do khóa bảo trì</label><input id="mt-reason" class="input" value="Mưa lớn ngập mặt sân / Sự cố đèn pha"/></div><div style="background:#fef2f2;border:1px solid #fca5a5;border-radius:10px;padding:10px;font-size:12px;color:#991b1b;margin-top:10px;">Nếu khung giờ đã có khách đặt cọc, hệ thống tự động chuyển đơn đó sang <strong>Hoàn cọc 100% (Lỗi cơ sở)</strong> &amp; gửi thông báo cho khách.</div><div style="margin-top:14px;text-align:right;"><button class="btn btn-danger" onclick="window.PitchPro.App.submitMaintenance()">Khóa sân &amp; Xử lý đơn ảnh hưởng</button></div>');
  }

  function render() {
    Common.renderTopNav('admin', state);
    Common.renderGlobalHoldBar(state, 'admin');
    var root = document.getElementById('app-root');
    if (root) root.innerHTML = renderAdminShell();
    Common.renderChatbot();
  }

  Common.registerApp({
    getState: function () { return state; },
    getRole: function () { return 'admin'; },
    onRender: render,
    handlers: {
      setAdminTab: function (tab) { ui.adminTab = tab; render(); },
      setDate: function (d) { state.activeDate = d; Store.saveState(state); render(); },
      toggleCheckoutServices: function () { ui.showAllCheckoutServices = !ui.showAllCheckoutServices; render(); },
      openWalkInModal: openWalkInModal,
      submitWalkIn: function () {
        var name = document.getElementById('wk-name').value || 'Khách Walk-in', phone = document.getElementById('wk-phone').value || '0900000000';
        var pid = document.getElementById('wk-pitch').value, sid = document.getElementById('wk-slot').value;
        var st = Store.getSlotState(state, state.activeDate, pid, sid);
        if (st.status !== 'FREE') { Common.showToast('Sân/khung giờ này hiện không trống (' + st.status + ')!', 'red'); return; }
        var price = Store.computeSlotPrice(state, pid, sid, state.activeDate), newId = 'BK-' + Math.floor(4000 + Math.random() * 5000);
        state.bookings.unshift({ id: newId, userId: 'WALKIN', customerName: name, customerPhone: phone, pitchId: pid, date: state.activeDate, slotId: sid, type: 'SINGLE', status: 'CONFIRMED', pitchPrice: price, discountAmount: 0, onlineServices: [], extraServices: [], totalAmount: price, depositAmount: 0, paidFinal: 0, notes: 'Admin tạo đơn tại quầy (UC14)' });
        Store.saveState(state);
        Common.closeModal();
        Common.showToast('Đã tạo đơn tại quầy #' + newId + ' (UC14).');
        render();
      },
      checkInBooking: function (bookingId) {
        for (var i = 0; i < state.bookings.length; i++) if (state.bookings[i].id === bookingId) {
          state.bookings[i].status = 'PLAYING';
          state.bookings[i].checkedInAt = Common.nowHHMM();
          ui.activeCheckoutBookingId = bookingId;
          break;
        }
        Store.saveState(state);
        Common.showToast('Đã xác nhận Check-in #' + bookingId + ' (UC15)!');
        render();
      },
      selectCheckoutBooking: function (bookingId) { ui.activeCheckoutBookingId = bookingId; render(); },
      addExtraService: function (bookingId, svId) {
        var sv = null;
        for (var i = 0; i < state.services.length; i++) if (state.services[i].id === svId) sv = state.services[i];
        if (!sv || sv.stock <= 0) { Common.showToast('Dịch vụ đã hết tồn kho!', 'red'); return; }
        for (var j = 0; j < state.bookings.length; j++) {
          var b = state.bookings[j];
          if (b.id === bookingId) {
            sv.stock -= 1;
            var found = false;
            for (var k = 0; k < b.extraServices.length; k++) if (b.extraServices[k].serviceId === svId) { b.extraServices[k].qty += 1; found = true; break; }
            if (!found) b.extraServices.push({ serviceId: sv.id, name: sv.name, price: sv.price, qty: 1 });
            var srvSum = 0; b.onlineServices.concat(b.extraServices).forEach(function (x) { srvSum += x.price * x.qty; });
            b.totalAmount = Math.max(0, b.pitchPrice - (b.discountAmount || 0) + srvSum);
            break;
          }
        }
        Store.saveState(state);
        render();
      },
      removeExtraService: function (bookingId, svId) {
        var sv = null;
        for (var i = 0; i < state.services.length; i++) if (state.services[i].id === svId) sv = state.services[i];
        for (var j = 0; j < state.bookings.length; j++) {
          var b = state.bookings[j];
          if (b.id === bookingId) {
            for (var k = 0; k < b.extraServices.length; k++) {
              if (b.extraServices[k].serviceId === svId) {
                b.extraServices[k].qty -= 1;
                if (sv) sv.stock += 1;
                if (b.extraServices[k].qty <= 0) b.extraServices.splice(k, 1);
                break;
              }
            }
            var srvSum = 0; b.onlineServices.concat(b.extraServices).forEach(function (x) { srvSum += x.price * x.qty; });
            b.totalAmount = Math.max(0, b.pitchPrice - (b.discountAmount || 0) + srvSum);
            break;
          }
        }
        Store.saveState(state);
        render();
      },
      openCheckoutPaymentModal: openCheckoutPaymentModal,
      confirmCheckoutPayment: function (bookingId, method) {
        var bk = null;
        for (var i = 0; i < state.bookings.length; i++) if (state.bookings[i].id === bookingId) {
          bk = state.bookings[i];
          bk.status = 'COMPLETED';
          bk.paidFinal = Math.max(0, bk.totalAmount - (bk.depositAmount || 0));
          bk.checkedOutAt = Common.nowHHMM();
          bk.paymentMethod = method;
          bk.notes = 'Đã tất toán (' + method + ') & xuất hóa đơn XML/XSLT';
          break;
        }
        if (bk) {
          if (method === 'QR') Store.addLog(state, 'Payment Gateway', 'UC16', 'Thu tất toán qua QR ' + Store.formatVND(bk.paidFinal) + ' cho đơn #' + bk.id);
          Store.saveState(state);
          Common.closeModal();
          syncActiveCheckoutId();
          render();
          Common.openInvoiceModal(state, bk.id);
          Common.showToast('Thanh toán thành công đơn #' + bk.id + '! Đã xuất hóa đơn XML/XSLT.');
        }
      },
      openMaintenanceModal: openMaintenanceModal,
      submitMaintenance: function () {
        var pid = document.getElementById('mt-pitch').value, sid = document.getElementById('mt-slot').value, reason = document.getElementById('mt-reason').value || 'Bảo trì khẩn cấp (UC18)', d = state.activeDate;
        state.maintenances.push({ id: 'MT-' + Date.now(), pitchId: pid, date: d, slotIds: [sid], reason: reason });
        var affected = 0;
        for (var i = 0; i < state.bookings.length; i++) {
          var b = state.bookings[i];
          if (b.date === d && b.pitchId === pid && b.slotId === sid && (b.status === 'CONFIRMED' || b.status === 'RECURRING' || b.status === 'HOLDING')) {
            b.status = 'CANCEL_REQUESTED'; b.eligibleRefund = true; b.refundAmount = b.depositAmount;
            b.cancelReason = 'Khóa bảo trì đột xuất: ' + reason + ' (UC18 - Lỗi cơ sở)'; affected++;
            Store.addNotification(state, 'CUSTOMER', 'Thông báo Bảo trì sân #' + b.id + ' (UC18)', 'Sân ' + pid + ' gặp sự cố (' + reason + '). Đơn của bạn được ưu tiên hoàn 100% cọc.');
            Store.addLog(state, 'Notification Service', 'UC18', 'Đã gửi cảnh báo bảo trì & hoàn cọc 100% cho đơn #' + b.id);
          }
        }
        Store.saveState(state);
        Common.closeModal();
        Common.showToast('Đã khóa bảo trì ' + pid + ' (' + sid + '). ' + (affected ? affected + ' đơn bị ảnh hưởng đã chuyển Hoàn cọc 100%!' : ''));
        render();
      },
      reopenMaintenance: function (mtId) { state.maintenances = state.maintenances.filter(function (m) { return m.id !== mtId; }); Store.saveState(state); Common.showToast('Đã mở lại lịch sân!'); render(); },
      processRefund: function (bookingId, method) {
        for (var i = 0; i < state.bookings.length; i++) {
          var b = state.bookings[i];
          if (b.id === bookingId) {
            b.status = 'CANCELLED_REFUNDED'; b.refundMethod = method; b.refundAmount = b.depositAmount;
            Store.addLog(state, 'Payment Gateway', 'UC20', 'Đã hoàn tiền cọc ' + Store.formatVND(b.depositAmount) + ' (' + method + ') cho đơn #' + b.id);
            Store.addNotification(state, 'CUSTOMER', 'Hoàn tiền cọc thành công #' + b.id, 'Số tiền ' + Store.formatVND(b.depositAmount) + ' đã được hoàn qua ' + method + '.');
            break;
          }
        }
        Store.saveState(state);
        Common.showToast('Đã hoàn cọc #' + bookingId + ' qua ' + method + '!');
        render();
      },
      rejectRefund: function (bookingId) {
        for (var i = 0; i < state.bookings.length; i++) if (state.bookings[i].id === bookingId) { state.bookings[i].status = 'CANCELLED_FORFEIT'; state.bookings[i].refundAmount = 0; break; }
        Store.saveState(state);
        Common.showToast('Đã từ chối hoàn cọc theo chính sách phạt hủy muộn.', 'amber');
        render();
      },
      restockService: function (svId, qty) { for (var i = 0; i < state.services.length; i++) if (state.services[i].id === svId) state.services[i].stock += qty; Store.saveState(state); Common.showToast('Đã nhập thêm +' + qty + ' vào kho!'); render(); },
      toggleServiceActive: function (svId) { for (var i = 0; i < state.services.length; i++) if (state.services[i].id === svId) state.services[i].active = !state.services[i].active; Store.saveState(state); render(); },
      openServiceModal: openServiceModal,
      saveService: function (svId) {
        var name = (document.getElementById('sv-name').value || '').trim();
        var unit = (document.getElementById('sv-unit').value || '').trim() || 'lượt';
        var price = Number(document.getElementById('sv-price').value);
        var stock = Number(document.getElementById('sv-stock').value);
        var active = document.getElementById('sv-active').value === 'true';
        if (!name) { Common.showToast('Vui lòng nhập tên dịch vụ!', 'red'); return; }
        if (isNaN(price) || price < 0 || isNaN(stock) || stock < 0) { Common.showToast('Đơn giá và tồn kho phải là số >= 0!', 'red'); return; }

        if (svId) {
          for (var i = 0; i < state.services.length; i++) {
            if (state.services[i].id === svId) {
              state.services[i].name = name;
              state.services[i].unit = unit;
              state.services[i].price = Math.round(price);
              state.services[i].stock = Math.round(stock);
              state.services[i].active = active;
              break;
            }
          }
          Common.showToast('Đã cập nhật dịch vụ ' + name + '!');
        } else {
          var maxNum = 0;
          for (var j = 0; j < state.services.length; j++) {
            var num = parseInt(state.services[j].id.replace(/\D/g, ''), 10) || 0;
            if (num > maxNum) maxNum = num;
          }
          var newId = 'SV' + (maxNum + 1);
          state.services.push({ id: newId, name: name, unit: unit, price: Math.round(price), stock: Math.round(stock), active: active });
          Common.showToast('Đã thêm dịch vụ mới: ' + name + ' (' + newId + ')!');
        }
        Store.saveState(state);
        Common.closeModal();
        render();
      },
      openDeleteServiceModal: openDeleteServiceModal,
      confirmDeleteService: function (svId) {
        state.services = state.services.filter(function (sv) { return sv.id !== svId; });
        Store.saveState(state);
        Common.closeModal();
        Common.showToast('Đã xóa dịch vụ ' + svId + ' khỏi danh mục!', 'amber');
        render();
      },
      warnUser: function (uid) { for (var i = 0; i < state.users.length; i++) if (state.users[i].id === uid) state.users[i].warnings += 1; Store.saveState(state); render(); },
      toggleLockUser: function (uid) { for (var i = 0; i < state.users.length; i++) if (state.users[i].id === uid) state.users[i].locked = !state.users[i].locked; Store.saveState(state); render(); },
      setReviewFilter: function (f) { ui.reviewFilter = f; render(); },
      startEditReply: function (rvId) { ui.editingReplyId = rvId; render(); },
      cancelEditReply: function () { ui.editingReplyId = null; render(); },
      submitReviewReply: function (rvId) {
        var inp = document.getElementById('reply-input-' + rvId);
        var txt = inp ? inp.value.trim() : '';
        if (!txt) { Common.showToast('Vui lòng nhập nội dung phản hồi!', 'red'); return; }
        var st = Common.getCurrentStaff(state);
        var adminLabel = (st ? st.fullName : 'Quản lý') + ' (Admin)';
        for (var i = 0; i < state.reviews.length; i++) {
          if (state.reviews[i].id === rvId) {
            state.reviews[i].reply = txt;
            state.reviews[i].repliedBy = adminLabel;
            state.reviews[i].repliedAt = '13/12/2026 ' + Common.nowHHMM();
            Store.addNotification(state, 'CUSTOMER', 'Quản lý đã phản hồi đánh giá sân ' + state.reviews[i].pitchId, adminLabel + ': "' + txt + '"');
            break;
          }
        }
        ui.editingReplyId = null;
        Store.saveState(state);
        Common.showToast('Đã gửi phản hồi đánh giá cho khách hàng!');
        render();
      }
    }
  });

  try {
    var params = new URLSearchParams(window.location.search);
    var tParam = params.get('tab');
    if (tParam === 'dispatch' || tParam === 'refunds' || tParam === 'services' || tParam === 'customers' || tParam === 'reviews') {
      ui.adminTab = tParam;
    }
  } catch (e) {}

  syncActiveCheckoutId();
  Common.initChatbot({
    roleKey: 'admin',
    isGuest: false,
    getState: function () { return state; }
  });
  render();
  setInterval(function () { Common.processHoldingTimers(state); }, 1000);
})();
