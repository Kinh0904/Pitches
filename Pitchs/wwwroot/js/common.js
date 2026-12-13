(function () {
  'use strict';
  window.PitchPro = window.PitchPro || {};

  // ===========================================================================
  // 1. STORE (Shared State, Seed Data, Auth & Pricing Helpers)
  // ===========================================================================
  var STORAGE_KEY = 'pitchpro_arena_demo_v5';

  var DATES = [
    { date: '2026-12-13', dayLabel: 'Thứ Bảy', shortDate: '13/12/2026', isWeekend: true },
    { date: '2026-12-14', dayLabel: 'Chủ Nhật', shortDate: '14/12/2026', isWeekend: true },
    { date: '2026-12-15', dayLabel: 'Thứ Hai', shortDate: '15/12/2026', isWeekend: false },
    { date: '2026-12-16', dayLabel: 'Thứ Ba', shortDate: '16/12/2026', isWeekend: false },
    { date: '2026-12-17', dayLabel: 'Thứ Tư', shortDate: '17/12/2026', isWeekend: false }
  ];

  var DEFAULT_TIME_SLOTS = [
    { id: 'S1', start: '16:00', end: '17:30', label: '16:00 – 17:30', tier: 'low', tierLabel: 'Thấp điểm', pitchTypes: ['San5', 'San7', 'San11'], prices: { San5: 260000, San7: 520000, San11: 1100000 } },
    { id: 'S2', start: '17:30', end: '19:00', label: '17:30 – 19:00', tier: 'peak', tierLabel: 'Cao điểm 1', pitchTypes: ['San5', 'San7', 'San11'], prices: { San5: 390000, San7: 740000, San11: 1650000 } },
    { id: 'S3', start: '19:00', end: '20:30', label: '19:00 – 20:30', tier: 'gold', tierLabel: 'Giờ vàng', pitchTypes: ['San5', 'San7', 'San11'], prices: { San5: 390000, San7: 740000, San11: 1650000 } },
    { id: 'S4', start: '20:30', end: '22:00', label: '20:30 – 22:00', tier: 'late', tierLabel: 'Tối muộn', pitchTypes: ['San5', 'San7', 'San11'], prices: { San5: 330000, San7: 625000, San11: 1350000 } }
  ];

  function cloneDefaultSlots() {
    return DEFAULT_TIME_SLOTS.map(function (s) {
      return {
        id: s.id, start: s.start, end: s.end, label: s.label,
        tier: s.tier, tierLabel: s.tierLabel, pitchTypes: s.pitchTypes.slice(),
        prices: { San5: s.prices.San5, San7: s.prices.San7, San11: s.prices.San11 }
      };
    });
  }

  function getTimeSlots(state) {
    return (state && state.timeSlots && state.timeSlots.length) ? state.timeSlots : DEFAULT_TIME_SLOTS;
  }

  function isSlotApplicableToPitch(slot, pitch) {
    if (!slot || !pitch) return true;
    if (!slot.pitchTypes || !slot.pitchTypes.length) return true;
    return slot.pitchTypes.indexOf(pitch.type) !== -1;
  }

  function createInitialState() {
    var now = Date.now();
    return {
      activeDate: '2026-12-13',
      currentUserId: 'U_CUST_1',
      currentStaffId: 'ADM1',
      ownerAccount: {
        id: 'OWN1',
        username: 'owner',
        email: 'owner@pitchpro.vn',
        fullName: 'Nguyễn Hoàng Nam',
        password: '123'
      },
      timeSlots: cloneDefaultSlots(),
      pitches: [
        { id: 'S5-1', name: 'Sân 5 - Số 1', type: 'San5', typeLabel: 'Sân 5 người', surface: 'Cỏ nhân tạo FIFA 50mm • Khu Sân 5', isMerged: false, mergedFrom: [], active: true, rating: 4.9, reviewCount: 28 },
        { id: 'S5-2', name: 'Sân 5 - Số 2', type: 'San5', typeLabel: 'Sân 5 người', surface: 'Cỏ nhân tạo FIFA 50mm • Khu Sân 5', isMerged: false, mergedFrom: [], active: true, rating: 4.8, reviewCount: 21 },
        { id: 'S5-3', name: 'Sân 5 - Số 3', type: 'San5', typeLabel: 'Sân 5 người', surface: 'Cỏ nhân tạo FIFA 50mm • Khu Sân 5', isMerged: false, mergedFrom: [], active: true, rating: 4.8, reviewCount: 19 },
        { id: 'S5-4', name: 'Sân 5 - Số 4', type: 'San5', typeLabel: 'Sân 5 người', surface: 'Gần khu vực căng tin • Khu Sân 5', isMerged: false, mergedFrom: [], active: true, rating: 4.7, reviewCount: 22 },
        { id: 'S5-5', name: 'Sân 5 - Số 5', type: 'San5', typeLabel: 'Sân 5 người', surface: 'Có lưới chắn nóc • Khu Sân 5', isMerged: false, mergedFrom: [], active: true, rating: 4.7, reviewCount: 16 },
        { id: 'S5-6', name: 'Sân 5 - Số 6', type: 'San5', typeLabel: 'Sân 5 người', surface: 'Có lưới chắn nóc • Khu Sân 5', isMerged: false, mergedFrom: [], active: true, rating: 4.6, reviewCount: 14 },
        { id: 'S7-1', name: 'Sân 7 - Số 1', type: 'San7', typeLabel: 'Sân 7 người', surface: 'Sân 7 độc lập chuẩn thi đấu • Cỏ Monofilament', isMerged: false, mergedFrom: [], active: true, rating: 5.0, reviewCount: 42 },
        { id: 'S7-2', name: 'Sân 7 - Số 2', type: 'San7', typeLabel: 'Sân 7 người', surface: 'Sân 7 độc lập • Đèn LED pha 400W', isMerged: false, mergedFrom: [], active: true, rating: 4.9, reviewCount: 31 },
        { id: 'S7-3', name: 'Sân 7 - Số 3', type: 'San7', typeLabel: 'Sân 7 người', surface: 'Sân 7 độc lập • Gần khán đài B', isMerged: false, mergedFrom: [], active: true, rating: 4.8, reviewCount: 25 },
        { id: 'S11-1', name: 'Sân 11 - Số 1', type: 'San11', typeLabel: 'Sân 11 người', surface: 'Sân 11 tiêu chuẩn FIFA Quality Pro • Khán đài A', isMerged: false, mergedFrom: [], active: true, rating: 5.0, reviewCount: 18 },
        { id: 'S11-2', name: 'Sân 11 - Số 2', type: 'San11', typeLabel: 'Sân 11 người', surface: 'Sân 11 độc lập • Hệ thống thoát nước chuẩn', isMerged: false, mergedFrom: [], active: true, rating: 4.9, reviewCount: 12 }
      ],
      policies: {
        depositPercent: 30,
        holdMinutes: 15,
        refundCutoffHours: 24,
        recurringDiscountPercent: 10,
        weekendSurchargePercent: 15,
        prices: {
          San5: { low: 260000, peak: 390000, gold: 390000, late: 330000 },
          San7: { low: 520000, peak: 740000, gold: 740000, late: 625000 },
          San11: { low: 1100000, peak: 1650000, gold: 1650000, late: 1350000 }
        }
      },
      services: [
        { id: 'SV1', name: 'Bóng thi đấu chuẩn FIFA', unit: 'quả/trận', price: 50000, stock: 14, active: true },
        { id: 'SV2', name: 'Bộ 14 Áo Pitch phân đội', unit: 'bộ/trận', price: 70000, stock: 10, active: true },
        { id: 'SV3', name: 'Thùng nước suối & điện giải lạnh', unit: 'thùng', price: 120000, stock: 22, active: true },
        { id: 'SV4', name: 'Nước điện giải Revive lạnh', unit: 'chai', price: 15000, stock: 48, active: true },
        { id: 'SV5', name: 'Thùng đá lạnh & 15 ly nhựa', unit: 'thùng', price: 20000, stock: 30, active: true },
        { id: 'SV6', name: 'Thuê Trọng tài điều khiển trận', unit: 'trận', price: 200000, stock: 4, active: true },
        { id: 'SV7', name: 'Thuê Giày đinh TF đủ size', unit: 'đôi/trận', price: 40000, stock: 20, active: true },
        { id: 'SV8', name: 'Găng tay thủ môn chuyên dụng', unit: 'đôi/trận', price: 35000, stock: 12, active: true },
        { id: 'SV9', name: 'Băng keo thể thao & Bình xịt lạnh', unit: 'bộ', price: 45000, stock: 25, active: true },
        { id: 'SV10', name: 'Quay Highlight / Livestream trận đấu', unit: 'trận', price: 350000, stock: 3, active: true }
      ],
      users: [
        { id: 'U_CUST_1', username: 'khach', name: 'Lê Minh Khôi', phone: '0918224689', email: 'khach@pitchpro.vn', teamName: 'FC Phủi Sài Gòn', password: '123', warnings: 0, locked: false },
        { id: 'U_CUST_2', username: 'tuanfc', name: 'Nguyễn Minh Tuấn', phone: '0903881456', email: 'tuan.nguyen@gmail.com', teamName: 'Bách Khoa FC', password: '123', warnings: 1, locked: false },
        { id: 'U_CUST_3', username: 'namfc', name: 'Trần Văn Nam', phone: '0977112233', email: 'nam.tran@gmail.com', teamName: 'Sài Gòn United', password: '123', warnings: 2, locked: false }
      ],
      staff: [
        { id: 'ADM1', username: 'admin', email: 'admin@pitchpro.vn', fullName: 'Trần Quốc Bảo', role: 'Điều phối Ca Tối', password: '123', active: true },
        { id: 'ADM2', username: 'vy.admin', email: 'vy@pitchpro.vn', fullName: 'Nguyễn Thảo Vy', role: 'Thu ngân & Kho dịch vụ', password: '123', active: true },
        { id: 'ADM3', username: 'hung.admin', email: 'hung@pitchpro.vn', fullName: 'Phạm Quang Hùng', role: 'Điều phối Cuối tuần', password: '123', active: true }
      ],
      bookings: [
        {
          id: 'BK-2038', userId: 'U_CUST_1', customerName: 'FC Phủi Sài Gòn', customerPhone: '0918224689',
          pitchId: 'S5-4', date: '2026-12-13', slotId: 'S1', type: 'SINGLE',
          status: 'PLAYING', pitchPrice: 300000, discountAmount: 0,
          onlineServices: [{ serviceId: 'SV2', name: 'Bộ 14 Áo Pitch phân đội', price: 70000, qty: 1 }],
          extraServices: [
            { serviceId: 'SV4', name: 'Nước điện giải Revive lạnh', price: 15000, qty: 5 },
            { serviceId: 'SV5', name: 'Thùng đá lạnh & 15 ly nhựa', price: 20000, qty: 1 }
          ],
          totalAmount: 465000, depositAmount: 110000, paidFinal: 0,
          checkedInAt: '16:02', holdExpiresAt: null, notes: 'Đã check-in, khách gọi thêm nước tại sân'
        },
        {
          id: 'BK-2044', userId: 'U_CUST_2', customerName: 'Nguyễn Minh Tuấn', customerPhone: '0903881456',
          pitchId: 'S5-4', date: '2026-12-13', slotId: 'S2', type: 'SINGLE',
          status: 'CONFIRMED', pitchPrice: 450000, discountAmount: 0,
          onlineServices: [], extraServices: [],
          totalAmount: 450000, depositAmount: 135000, paidFinal: 0,
          checkedInAt: null, holdExpiresAt: null, notes: 'Đặt qua điện thoại, chờ khách đến nhận sân (UC15)'
        },
        {
          id: 'BK-2030', userId: 'U_CUST_2', customerName: 'Bách Khoa FC', customerPhone: '0903881456',
          pitchId: 'S5-1', date: '2026-12-13', slotId: 'S2', type: 'RECURRING',
          status: 'RECURRING', pitchPrice: 450000, discountAmount: 45000,
          onlineServices: [{ serviceId: 'SV1', name: 'Bóng thi đấu chuẩn FIFA', price: 50000, qty: 1 }],
          extraServices: [],
          totalAmount: 455000, depositAmount: 136500, paidFinal: 0,
          checkedInAt: null, holdExpiresAt: null, notes: 'Hợp đồng định kỳ T7 hàng tuần'
        },
        {
          id: 'BK-2046', userId: 'U_CUST_3', customerName: 'Sài Gòn United', customerPhone: '0977112233',
          pitchId: 'S5-2', date: '2026-12-13', slotId: 'S2', type: 'SINGLE',
          status: 'HOLDING', pitchPrice: 450000, discountAmount: 0,
          onlineServices: [], extraServices: [],
          totalAmount: 450000, depositAmount: 135000, paidFinal: 0,
          checkedInAt: null, holdExpiresAt: now + (9 * 60 + 15) * 1000, notes: 'Đang giữ chỗ chờ quét VietQR'
        },
        {
          id: 'BK-2042', userId: 'U_CUST_1', customerName: 'FC Phủi Sài Gòn', customerPhone: '0918224689',
          pitchId: 'S5-5', date: '2026-12-13', slotId: 'S4', type: 'SINGLE',
          status: 'CONFIRMED', pitchPrice: 380000, discountAmount: 0,
          onlineServices: [{ serviceId: 'SV3', name: 'Thùng nước suối & điện giải lạnh', price: 120000, qty: 1 }],
          extraServices: [],
          totalAmount: 500000, depositAmount: 150000, paidFinal: 0,
          checkedInAt: null, holdExpiresAt: null, notes: 'Đã cọc VietQR thành công'
        },
        {
          id: 'BK-2048', userId: 'U_CUST_3', customerName: 'FC Doanh Nhân', customerPhone: '0988776655',
          pitchId: 'S11-1', date: '2026-12-13', slotId: 'S3', type: 'SINGLE',
          status: 'CONFIRMED', pitchPrice: 1898000, discountAmount: 0,
          onlineServices: [{ serviceId: 'SV6', name: 'Thuê Trọng tài điều khiển trận', price: 200000, qty: 1 }],
          extraServices: [],
          totalAmount: 2098000, depositAmount: 629400, paidFinal: 0,
          checkedInAt: null, holdExpiresAt: null, notes: 'Giải giao hữu 11 người (Đã cọc 30%)'
        },
        {
          id: 'BK-2025', userId: 'U_CUST_1', customerName: 'FC Phủi Sài Gòn', customerPhone: '0918224689',
          pitchId: 'S7-1', date: '2026-12-12', slotId: 'S3', type: 'SINGLE',
          status: 'COMPLETED', pitchPrice: 850000, discountAmount: 0,
          onlineServices: [{ serviceId: 'SV1', name: 'Bóng thi đấu chuẩn FIFA', price: 50000, qty: 1 }],
          extraServices: [{ serviceId: 'SV4', name: 'Nước điện giải Revive lạnh', price: 15000, qty: 6 }],
          totalAmount: 990000, depositAmount: 255000, paidFinal: 735000,
          checkedInAt: '19:00', checkedOutAt: '20:32', holdExpiresAt: null, rated: false,
          notes: 'Đã tất toán tại quầy, chờ khách đánh giá sân (UC13)'
        },
        {
          id: 'BK-2041', userId: 'U_CUST_1', customerName: 'Anh Lê Hoàng', customerPhone: '0909555111',
          pitchId: 'S5-6', date: '2026-12-13', slotId: 'S3', type: 'SINGLE',
          status: 'CANCEL_REQUESTED', pitchPrice: 450000, discountAmount: 0,
          onlineServices: [], extraServices: [],
          totalAmount: 450000, depositAmount: 150000, paidFinal: 0,
          cancelReason: 'Sự cố đèn pha Sân 5 - Số 6 (UC18 - Lỗi cơ sở)', hoursBeforeMatch: 2, eligibleRefund: true,
          refundAmount: 150000, refundStatus: 'PENDING',
          holdExpiresAt: null, notes: 'Khóa bảo trì đèn pha - ưu tiên hoàn 100% cọc'
        },
        {
          id: 'BK-2035', userId: 'U_CUST_2', customerName: 'FC Thiên Long', customerPhone: '0933444555',
          pitchId: 'S7-2', date: '2026-12-15', slotId: 'S3', type: 'SINGLE',
          status: 'CANCEL_REQUESTED', pitchPrice: 740000, discountAmount: 0,
          onlineServices: [], extraServices: [],
          totalAmount: 740000, depositAmount: 222000, paidFinal: 0,
          cancelReason: 'Đội bận lịch công ty (Báo trước 48h >= 24h)', hoursBeforeMatch: 48, eligibleRefund: true,
          refundAmount: 222000, refundStatus: 'PENDING',
          holdExpiresAt: null, notes: 'Khách gửi yêu cầu hủy hợp lệ qua UC12'
        }
      ],
      maintenances: [
        { id: 'MT-01', pitchId: 'S5-6', date: '2026-12-13', slotIds: ['S2', 'S3', 'S4'], reason: 'Bảo trì tụ điện cột đèn pha số 2' }
      ],
      reviews: [
        {
          id: 'RV-1', bookingId: 'BK-2010', pitchId: 'S7-1', userName: 'FC Phủi Sài Gòn',
          stars: 5, comment: 'Mặt cỏ êm, đèn sáng rõ, Sân 7 - Số 1 rộng rãi đá cực đã.', createdAt: '11/12/2026',
          reply: 'Cảm ơn anh em FC Phủi Sài Gòn đã tin tưởng! Sân 7 - Số 1 luôn được bảo dưỡng hạt cao su hàng tuần ạ.',
          repliedBy: 'Trần Quốc Bảo (Admin)', repliedAt: '11/12/2026 10:15'
        },
        {
          id: 'RV-2', bookingId: 'BK-2012', pitchId: 'S5-1', userName: 'Bách Khoa FC',
          stars: 5, comment: 'Nhân viên hỗ trợ check-in nhanh, nước uống ướp lạnh sẵn.', createdAt: '12/12/2026',
          reply: '', repliedBy: '', repliedAt: ''
        },
        {
          id: 'RV-3', bookingId: 'BK-2018', pitchId: 'S11-1', userName: 'FC Doanh Nhân',
          stars: 4, comment: 'Sân 11 rộng đẹp nhưng khu vực gửi xe giờ cao điểm hơi đông, mong sân bổ sung thêm nhân viên điều xe.', createdAt: '13/12/2026',
          reply: '', repliedBy: '', repliedAt: ''
        }
      ],
      notifications: [
        { id: 'NF-1', target: 'CUSTOMER', title: 'Nhắc lịch thi đấu hôm nay (UC22)', message: 'Sân 5 - Số 5 khung 20:30–22:00 sẽ bắt đầu sau 2 giờ nữa. Vui lòng có mặt trước 10 phút.', time: '14:15', read: false },
        { id: 'NF-2', target: 'CUSTOMER', title: 'Xác nhận đặt cọc thành công #BK-2042', message: 'Payment Gateway đã ghi nhận 150.000đ tiền cọc cho Sân 5 - Số 5 (13/12).', time: '13:40', read: false }
      ],
      secondaryLogs: [
        { id: 'LG-1', actor: 'Timer / Scheduler', uc: 'UC10', detail: 'Đang giám sát 1 đơn HOLDING (#BK-2046 Sân 5 - Số 2) — tự động nhả slot khi hết 15 phút.', time: '14:20:00' },
        { id: 'LG-2', actor: 'Payment Gateway', uc: 'UC09', detail: 'Webhook xác nhận thành công giao dịch cọc 150.000đ cho đơn #BK-2042.', time: '13:40:12' },
        { id: 'LG-3', actor: 'Notification Service', uc: 'UC22', detail: 'Đã đẩy thông báo sự cố đèn Sân 5 - Số 6 & hướng dẫn hoàn cọc 100% cho đơn #BK-2041.', time: '13:05:44' }
      ],
      dailyRevenueHistory: [
        { day: 'T2 (07/12)', recurring: 4800000, single: 1200000, service: 800000 },
        { day: 'T3 (08/12)', recurring: 5600000, single: 1600000, service: 1000000 },
        { day: 'T4 (09/12)', recurring: 5400000, single: 1550000, service: 950000 },
        { day: 'T5 (10/12)', recurring: 5900000, single: 1650000, service: 1050000 },
        { day: 'T6 (11/12)', recurring: 6200000, single: 2000000, service: 1200000 },
        { day: 'T7 (12/12)', recurring: 6900000, single: 3100000, service: 1500000 },
        { day: 'CN (13/12)', recurring: 6500000, single: 2900000, service: 1400000 }
      ]
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        var init = createInitialState();
        saveState(init);
        return init;
      }
      var parsed = JSON.parse(raw);
      if (!parsed.timeSlots || !parsed.timeSlots.length) {
        parsed.timeSlots = cloneDefaultSlots();
      } else {
        for (var i = 0; i < parsed.timeSlots.length; i++) {
          var ts = parsed.timeSlots[i];
          if (!ts.prices) {
            var polPrices = (parsed.policies && parsed.policies.prices) || {
              San5: { low: 260000, peak: 390000, gold: 390000, late: 330000 },
              San7: { low: 520000, peak: 740000, gold: 740000, late: 625000 },
              San11: { low: 1100000, peak: 1650000, gold: 1650000, late: 1350000 }
            };
            ts.prices = {
              San5: (polPrices.San5 && polPrices.San5[ts.tier]) || 260000,
              San7: (polPrices.San7 && polPrices.San7[ts.tier]) || 520000,
              San11: (polPrices.San11 && polPrices.San11[ts.tier]) || 1100000
            };
          }
        }
      }
      return parsed;
    } catch (e) {
      return createInitialState();
    }
  }

  function saveState(state) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function formatVND(amount) {
    var n = Math.round(Number(amount) || 0);
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';
  }

  function getDateInfo(dateStr) {
    for (var i = 0; i < DATES.length; i++) {
      if (DATES[i].date === dateStr) return DATES[i];
    }
    var d = new Date(dateStr + 'T00:00:00');
    var day = d.getDay();
    return { date: dateStr, dayLabel: day === 0 ? 'Chủ Nhật' : 'Thứ ' + (day + 1), shortDate: dateStr, isWeekend: day === 0 || day === 6 };
  }

  function computeSlotPrice(state, pitchId, slotId, dateStr) {
    var pitch = null;
    for (var i = 0; i < state.pitches.length; i++) if (state.pitches[i].id === pitchId) { pitch = state.pitches[i]; break; }
    var slots = getTimeSlots(state);
    var slot = null;
    for (var j = 0; j < slots.length; j++) if (slots[j].id === slotId) { slot = slots[j]; break; }
    if (!pitch || !slot) return 0;
    var typePrices = state.policies.prices[pitch.type] || state.policies.prices.San5;
    var base = (slot.prices && typeof slot.prices[pitch.type] === 'number' && !isNaN(slot.prices[pitch.type]))
      ? slot.prices[pitch.type]
      : (typePrices[slot.tier] || 350000);
    var dInfo = getDateInfo(dateStr);
    if (dInfo.isWeekend) base = Math.round(base * (1 + state.policies.weekendSurchargePercent / 100) / 1000) * 1000;
    return base;
  }

  function getRelatedPitchIds(state, pitchId) {
    var related = {};
    var target = null;
    for (var i = 0; i < state.pitches.length; i++) if (state.pitches[i].id === pitchId) { target = state.pitches[i]; break; }
    if (!target) return [];
    if (target.mergedFrom && target.mergedFrom.length) {
      for (var c = 0; c < target.mergedFrom.length; c++) related[target.mergedFrom[c]] = true;
    }
    for (var k = 0; k < state.pitches.length; k++) {
      var p = state.pitches[k];
      if (p.id !== pitchId && p.mergedFrom && p.mergedFrom.indexOf(pitchId) !== -1) related[p.id] = true;
    }
    delete related[pitchId];
    return Object.keys(related);
  }

  function getDirectMaintenance(state, dateStr, pitchId, slotId) {
    for (var i = 0; i < state.maintenances.length; i++) {
      var m = state.maintenances[i];
      if (m.date === dateStr && m.pitchId === pitchId && m.slotIds.indexOf(slotId) !== -1) return m;
    }
    return null;
  }

  function getDirectBooking(state, dateStr, pitchId, slotId) {
    var activeStatuses = ['HOLDING', 'CONFIRMED', 'RECURRING', 'PLAYING'];
    for (var i = 0; i < state.bookings.length; i++) {
      var b = state.bookings[i];
      if (b.date === dateStr && b.pitchId === pitchId && b.slotId === slotId && activeStatuses.indexOf(b.status) !== -1) return b;
    }
    return null;
  }

  function getSlotState(state, dateStr, pitchId, slotId) {
    var maint = getDirectMaintenance(state, dateStr, pitchId, slotId);
    if (maint) return { status: 'MAINTENANCE', maintenance: maint };

    var bk = getDirectBooking(state, dateStr, pitchId, slotId);
    if (bk) {
      return { status: bk.status === 'HOLDING' ? 'HOLDING' : 'BOOKED', rawStatus: bk.status, booking: bk };
    }

    var relIds = getRelatedPitchIds(state, pitchId);
    for (var i = 0; i < relIds.length; i++) {
      var relMaint = getDirectMaintenance(state, dateStr, relIds[i], slotId);
      if (relMaint) return { status: 'MAINTENANCE', maintenance: relMaint, lockedByPitchId: relIds[i] };
    }
    for (var j = 0; j < relIds.length; j++) {
      var relBk = getDirectBooking(state, dateStr, relIds[j], slotId);
      if (relBk && relBk.status !== 'HOLDING') {
        return { status: 'BOOKED', rawStatus: relBk.status, booking: relBk, lockedByPitchId: relIds[j] };
      }
    }
    for (var k = 0; k < relIds.length; k++) {
      var relHold = getDirectBooking(state, dateStr, relIds[k], slotId);
      if (relHold && relHold.status === 'HOLDING') {
        return { status: 'HOLDING', booking: relHold, lockedByPitchId: relIds[k] };
      }
    }
    return { status: 'FREE' };
  }

  function authenticate(state, identifier, password) {
    var idTrim = String(identifier || '').trim().toLowerCase();
    var pw = String(password || '');
    if (!idTrim) return { ok: false, error: 'Vui lòng nhập tài khoản hoặc email!' };

    var ow = state.ownerAccount;
    if (ow && (ow.username.toLowerCase() === idTrim || ow.email.toLowerCase() === idTrim)) {
      if (ow.password === pw) return { ok: true, role: 'owner', account: ow };
      return { ok: false, error: 'Sai mật khẩu tài khoản Chủ sân!' };
    }

    for (var i = 0; i < state.staff.length; i++) {
      var st = state.staff[i];
      if (st.username.toLowerCase() === idTrim || (st.email && st.email.toLowerCase() === idTrim)) {
        if (!st.active) return { ok: false, error: 'Tài khoản nhân viên đã bị vô hiệu hóa!' };
        if (st.password === pw) return { ok: true, role: 'admin', account: st };
        return { ok: false, error: 'Sai mật khẩu tài khoản Quản lý!' };
      }
    }

    for (var j = 0; j < state.users.length; j++) {
      var u = state.users[j];
      if ((u.username && u.username.toLowerCase() === idTrim) || u.email.toLowerCase() === idTrim || u.phone === idTrim) {
        if (u.password === pw) return { ok: true, role: 'customer', account: u };
        return { ok: false, error: 'Sai mật khẩu tài khoản Khách hàng!' };
      }
    }

    return { ok: false, error: 'Không tìm thấy tài khoản "' + identifier + '" trong hệ thống!' };
  }

  function addLog(state, actor, uc, detail) {
    var now = new Date();
    var hh = String(now.getHours()).padStart(2, '0');
    var mm = String(now.getMinutes()).padStart(2, '0');
    var ss = String(now.getSeconds()).padStart(2, '0');
    state.secondaryLogs.unshift({
      id: 'LG-' + Date.now() + Math.floor(Math.random() * 100),
      actor: actor, uc: uc, detail: detail, time: hh + ':' + mm + ':' + ss
    });
    if (state.secondaryLogs.length > 30) state.secondaryLogs.length = 30;
  }

  function addNotification(state, target, title, message) {
    var now = new Date();
    var hh = String(now.getHours()).padStart(2, '0');
    var mm = String(now.getMinutes()).padStart(2, '0');
    state.notifications.unshift({
      id: 'NF-' + Date.now() + Math.floor(Math.random() * 100),
      target: target, title: title, message: message, time: hh + ':' + mm, read: false
    });
    if (state.notifications.length > 25) state.notifications.length = 25;
  }

  var Store = {
    DATES: DATES,
    TIME_SLOTS: DEFAULT_TIME_SLOTS,
    getTimeSlots: getTimeSlots,
    isSlotApplicableToPitch: isSlotApplicableToPitch,
    loadState: loadState,
    saveState: saveState,
    formatVND: formatVND,
    getDateInfo: getDateInfo,
    computeSlotPrice: computeSlotPrice,
    getRelatedPitchIds: getRelatedPitchIds,
    getSlotState: getSlotState,
    authenticate: authenticate,
    addLog: addLog,
    addNotification: addNotification
  };
  window.PitchPro.Store = Store;

  // ===========================================================================
  // 2. XML ENGINE (Config XML, XSD Validate, XPath, XSLT Invoice, Report XML)
  // ===========================================================================
  function escapeXml(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }

  function buildConfigXml(state) {
    var pol = state.policies;
    var lines = [];
    lines.push('<?xml version="1.0" encoding="UTF-8"?>');
    lines.push('<KhuVanDong ten="PitchPro Arena" coSo="Nam Sài Gòn">');
    lines.push('  <ChinhSachKinhDoanh tyLeCoc="' + pol.depositPercent + '" giuChoPhut="' + pol.holdMinutes + '" huyHoanCocGio="' + pol.refundCutoffHours + '" giamGiaDinhKy="' + pol.recurringDiscountPercent + '" phuThuCuoiTuan="' + pol.weekendSurchargePercent + '" />');
    lines.push('  <BangGiaCoBan>');
    var types = Object.keys(pol.prices);
    for (var t = 0; t < types.length; t++) {
      var tp = types[t];
      var pr = pol.prices[tp];
      lines.push('    <LoaiSan ma="' + escapeXml(tp) + '" thapDiem="' + pr.low + '" caoDiem="' + pr.peak + '" gioVang="' + pr.gold + '" toiMuon="' + pr.late + '" />');
    }
    lines.push('  </BangGiaCoBan>');
    lines.push('  <DanhSachSan>');
    for (var i = 0; i < state.pitches.length; i++) {
      var p = state.pitches[i];
      var mergedAttr = p.mergedFrom && p.mergedFrom.length ? ' ghepTu="' + escapeXml(p.mergedFrom.join(',')) + '"' : '';
      lines.push('    <San ma="' + escapeXml(p.id) + '" ten="' + escapeXml(p.name) + '" loai="' + escapeXml(p.type) + '" laSanGhep="' + (p.isMerged ? 'true' : 'false') + '"' + mergedAttr + ' hoatDong="' + (p.active ? 'true' : 'false') + '" danhGia="' + p.rating + '" />');
    }
    lines.push('  </DanhSachSan>');
    lines.push('  <DanhSachKhungGio>');
    var slots = Store.getTimeSlots(state);
    for (var ts = 0; ts < slots.length; ts++) {
      var sl = slots[ts];
      var apDung = (sl.pitchTypes && sl.pitchTypes.length) ? sl.pitchTypes.join(',') : 'San5,San7,San11';
      var gp5 = (sl.prices && typeof sl.prices.San5 === 'number') ? sl.prices.San5 : (pol.prices.San5[sl.tier] || 260000);
      var gp7 = (sl.prices && typeof sl.prices.San7 === 'number') ? sl.prices.San7 : (pol.prices.San7[sl.tier] || 520000);
      var gp11 = (sl.prices && typeof sl.prices.San11 === 'number') ? sl.prices.San11 : (pol.prices.San11[sl.tier] || 1100000);
      lines.push('    <KhungGio ma="' + escapeXml(sl.id) + '" batDau="' + escapeXml(sl.start) + '" ketThuc="' + escapeXml(sl.end) + '" nhomGia="' + escapeXml(sl.tier) + '" apDung="' + escapeXml(apDung) + '" giaSan5="' + gp5 + '" giaSan7="' + gp7 + '" giaSan11="' + gp11 + '" />');
    }
    lines.push('  </DanhSachKhungGio>');
    lines.push('</KhuVanDong>');
    return lines.join('\n');
  }

  function validateConfigXml(xmlStr) {
    var errors = [];
    var parser = new DOMParser();
    var doc = parser.parseFromString(xmlStr, 'application/xml');
    var parseErr = doc.getElementsByTagName('parsererror');
    if (parseErr && parseErr.length > 0) return { valid: false, errors: ['Lỗi cú pháp XML: ' + parseErr[0].textContent.trim()] };
    var root = doc.documentElement;
    if (!root || root.nodeName !== 'KhuVanDong') return { valid: false, errors: ['XSD Rule: Thẻ gốc phải là <KhuVanDong>.'] };
    var policyNode = doc.getElementsByTagName('ChinhSachKinhDoanh')[0];
    if (!policyNode) errors.push('XSD Rule: Thiếu phần tử bắt buộc <ChinhSachKinhDoanh>.');
    else {
      var coc = Number(policyNode.getAttribute('tyLeCoc'));
      var giu = Number(policyNode.getAttribute('giuChoPhut'));
      var huy = Number(policyNode.getAttribute('huyHoanCocGio'));
      if (isNaN(coc) || coc < 10 || coc > 100) errors.push('XSD Rule: @tyLeCoc phải là số nguyên trong khoảng [10..100].');
      if (isNaN(giu) || giu < 5 || giu > 60) errors.push('XSD Rule: @giuChoPhut phải nằm trong khoảng [5..60] phút.');
      if (isNaN(huy) || huy < 0 || huy > 168) errors.push('XSD Rule: @huyHoanCocGio phải nằm trong khoảng [0..168] giờ.');
    }
    var sanNodes = doc.getElementsByTagName('San');
    var idMap = {};
    for (var i = 0; i < sanNodes.length; i++) {
      var ma = sanNodes[i].getAttribute('ma');
      if (!ma) errors.push('XSD Rule: Thẻ <San> thứ ' + (i + 1) + ' thiếu thuộc tính @ma.');
      else idMap[ma] = true;
    }
    for (var j = 0; j < sanNodes.length; j++) {
      if (sanNodes[j].getAttribute('laSanGhep') === 'true') {
        var ghepTu = sanNodes[j].getAttribute('ghepTu');
        if (!ghepTu) errors.push('XSD Rule: Sân ghép ' + sanNodes[j].getAttribute('ma') + ' bắt buộc khai báo @ghepTu.');
        else {
          var parts = ghepTu.split(',');
          for (var k = 0; k < parts.length; k++) {
            var childId = parts[k].trim();
            if (!idMap[childId]) errors.push('XSD KeyRef Error: Sân thành phần "' + childId + '" trong @ghepTu không tồn tại.');
          }
        }
      }
    }
    return { valid: errors.length === 0, errors: errors };
  }

  function buildScheduleXml(state, dateStr) {
    var slots = Store.getTimeSlots(state);
    var statusMap = { FREE: 'TRONG', HOLDING: 'GIU_CHO', BOOKED: 'DA_DAT', MAINTENANCE: 'BAO_TRI' };
    var lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<LichSanTrong ngay="' + escapeXml(dateStr) + '">'];
    for (var i = 0; i < state.pitches.length; i++) {
      var p = state.pitches[i];
      lines.push('  <San ma="' + escapeXml(p.id) + '" ten="' + escapeXml(p.name) + '" loai="' + escapeXml(p.type) + '" laSanGhep="' + (p.isMerged ? 'true' : 'false') + '">');
      for (var j = 0; j < slots.length; j++) {
        var s = slots[j];
        if (!Store.isSlotApplicableToPitch(s, p)) continue;
        var st = Store.getSlotState(state, dateStr, p.id, s.id);
        var price = Store.computeSlotPrice(state, p.id, s.id, dateStr);
        var statusCode = statusMap[st.status] || st.status;
        var extra = st.lockedByPitchId ? ' lienThong="' + escapeXml(st.lockedByPitchId) + '"' : '';
        lines.push('    <KhungGio ma="' + escapeXml(s.id) + '" batDau="' + s.start + '" ketThuc="' + s.end + '" trangThai="' + escapeXml(statusCode) + '" gia="' + price + '"' + extra + ' />');
      }
      lines.push('  </San>');
    }
    lines.push('</LichSanTrong>');
    return lines.join('\n');
  }

  function runXPathQuery(xmlStr, xpathExpr) {
    try {
      var parser = new DOMParser();
      var doc = parser.parseFromString(xmlStr, 'application/xml');
      var parseErr = doc.getElementsByTagName('parsererror');
      if (parseErr && parseErr.length > 0) return { ok: false, error: 'XML không hợp lệ.' };
      var res = doc.evaluate(xpathExpr, doc, null, XPathResult.ANY_TYPE, null);
      var out = [];
      if (res.resultType === XPathResult.NUMBER_TYPE) out.push('Number: ' + res.numberValue);
      else if (res.resultType === XPathResult.STRING_TYPE) out.push('String: ' + res.stringValue);
      else if (res.resultType === XPathResult.BOOLEAN_TYPE) out.push('Boolean: ' + res.booleanValue);
      else {
        var node = res.iterateNext();
        var serializer = new XMLSerializer();
        while (node) {
          out.push(node.nodeType === 1 ? serializer.serializeToString(node) : (node.nodeName + ' = "' + node.nodeValue + '"'));
          node = res.iterateNext();
        }
      }
      return { ok: true, count: out.length, items: out };
    } catch (e) {
      return { ok: false, error: 'Lỗi biểu thức XPath: ' + e.message };
    }
  }

  function buildInvoiceXml(booking, state) {
    var pitchName = booking.pitchId;
    for (var i = 0; i < state.pitches.length; i++) if (state.pitches[i].id === booking.pitchId) { pitchName = state.pitches[i].name; break; }
    var slotLabel = booking.slotId;
    var slots = Store.getTimeSlots(state);
    for (var j = 0; j < slots.length; j++) if (slots[j].id === booking.slotId) { slotLabel = slots[j].label; break; }
    var allSrv = (booking.onlineServices || []).concat(booking.extraServices || []);
    var srvTotal = 0;
    for (var k = 0; k < allSrv.length; k++) srvTotal += (allSrv[k].price * allSrv[k].qty);
    var finalTotal = Math.max(0, booking.pitchPrice - (booking.discountAmount || 0) + srvTotal);
    var remaining = Math.max(0, finalTotal - (booking.depositAmount || 0));

    var lines = [];
    lines.push('<?xml version="1.0" encoding="UTF-8"?>');
    lines.push('<HoaDonSanBong maDon="' + escapeXml(booking.id) + '" ngayXuat="' + escapeXml(booking.date) + '">');
    lines.push('  <CoSo ten="PitchPro Arena — Nam Sài Gòn" mst="0318889999" />');
    lines.push('  <KhachHang ten="' + escapeXml(booking.customerName) + '" dienThoai="' + escapeXml(booking.customerPhone || '') + '" />');
    lines.push('  <ThongTinSan maSan="' + escapeXml(booking.pitchId) + '" tenSan="' + escapeXml(pitchName) + '" khungGio="' + escapeXml(slotLabel) + '" tienSan="' + booking.pitchPrice + '" giamGia="' + (booking.discountAmount || 0) + '" />');
    lines.push('  <DichVu>');
    for (var x = 0; x < (booking.onlineServices || []).length; x++) {
      var os = booking.onlineServices[x];
      lines.push('    <Muc nguon="DatTruocOnline" ten="' + escapeXml(os.name) + '" soLuong="' + os.qty + '" donGia="' + os.price + '" thanhTien="' + (os.price * os.qty) + '" />');
    }
    for (var y = 0; y < (booking.extraServices || []).length; y++) {
      var es = booking.extraServices[y];
      lines.push('    <Muc nguon="PhatSinhTaiSan" ten="' + escapeXml(es.name) + '" soLuong="' + es.qty + '" donGia="' + es.price + '" thanhTien="' + (es.price * es.qty) + '" />');
    }
    lines.push('  </DichVu>');
    lines.push('  <ThanhToan tongCong="' + finalTotal + '" daDatCoc="' + (booking.depositAmount || 0) + '" conPhaiThu="' + remaining + '" />');
    lines.push('</HoaDonSanBong>');
    return lines.join('\n');
  }

  var INVOICE_XSLT = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">',
    '<xsl:output method="html" encoding="UTF-8" />',
    '<xsl:template match="/HoaDonSanBong">',
    '  <div style="font-family:Segoe UI,sans-serif;border:2px solid #1B4332;border-radius:12px;padding:18px;background:#fff;color:#0f172a;">',
    '    <div style="display:flex;justify-content:space-between;border-bottom:2px dashed #cbd5e1;padding-bottom:10px;margin-bottom:12px;">',
    '      <div><strong style="font-size:17px;color:#1B4332;"><xsl:value-of select="CoSo/@ten"/></strong><div style="font-size:12px;color:#475569;">MST: <xsl:value-of select="CoSo/@mst"/></div></div>',
    '      <div style="text-align:right;"><strong style="color:#047857;">HÓA ĐƠN TẤT TOÁN (XSLT)</strong><div style="font-size:12px;">Mã đơn: <b><xsl:value-of select="@maDon"/></b> • Ngày: <xsl:value-of select="@ngayXuat"/></div></div>',
    '    </div>',
    '    <div style="font-size:13px;margin-bottom:10px;">',
    '      <div><b>Khách hàng:</b> <xsl:value-of select="KhachHang/@ten"/> (<xsl:value-of select="KhachHang/@dienThoai"/>)</div>',
    '      <div><b>Sân thi đấu:</b> <xsl:value-of select="ThongTinSan/@tenSan"/> • Khung giờ: <xsl:value-of select="ThongTinSan/@khungGio"/></div>',
    '    </div>',
    '    <table style="width:100%;border-collapse:collapse;font-size:12.5px;margin-bottom:12px;">',
    '      <thead><tr style="background:#f1f5f9;"><th style="text-align:left;padding:7px;border:1px solid #cbd5e1;">Khoản mục</th><th style="text-align:center;padding:7px;border:1px solid #cbd5e1;">Nguồn</th><th style="text-align:center;padding:7px;border:1px solid #cbd5e1;">SL</th><th style="text-align:right;padding:7px;border:1px solid #cbd5e1;">Thành tiền</th></tr></thead>',
    '      <tbody>',
    '        <tr><td style="padding:7px;border:1px solid #cbd5e1;">Tiền thuê sân</td><td style="text-align:center;padding:7px;border:1px solid #cbd5e1;">Lịch sân</td><td style="text-align:center;padding:7px;border:1px solid #cbd5e1;">1</td><td style="text-align:right;padding:7px;border:1px solid #cbd5e1;"><xsl:value-of select="ThongTinSan/@tienSan"/>đ</td></tr>',
    '        <xsl:for-each select="DichVu/Muc">',
    '          <tr><td style="padding:7px;border:1px solid #cbd5e1;"><xsl:value-of select="@ten"/></td><td style="text-align:center;padding:7px;border:1px solid #cbd5e1;"><xsl:value-of select="@nguon"/></td><td style="text-align:center;padding:7px;border:1px solid #cbd5e1;"><xsl:value-of select="@soLuong"/></td><td style="text-align:right;padding:7px;border:1px solid #cbd5e1;"><xsl:value-of select="@thanhTien"/>đ</td></tr>',
    '        </xsl:for-each>',
    '      </tbody>',
    '    </table>',
    '    <div style="background:#ecfdf5;border:1px solid #10b981;border-radius:8px;padding:10px;font-size:13px;">',
    '      <div style="display:flex;justify-content:space-between;"><span>Tổng giá trị hóa đơn:</span><b><xsl:value-of select="ThanhToan/@tongCong"/>đ</b></div>',
    '      <div style="display:flex;justify-content:space-between;color:#059669;"><span>Đã đặt cọc trước:</span><b>-<xsl:value-of select="ThanhToan/@daDatCoc"/>đ</b></div>',
    '      <div style="display:flex;justify-content:space-between;font-size:16px;color:#1B4332;margin-top:4px;border-top:1px dashed #6ee7b7;padding-top:4px;"><span><b>CÒN PHẢI THU:</b></span><b><xsl:value-of select="ThanhToan/@conPhaiThu"/>đ</b></div>',
    '    </div>',
    '  </div>',
    '</xsl:template>',
    '</xsl:stylesheet>'
  ].join('\n');

  function transformInvoiceHtml(invoiceXmlStr) {
    try {
      var parser = new DOMParser();
      var xmlDoc = parser.parseFromString(invoiceXmlStr, 'application/xml');
      var xslDoc = parser.parseFromString(INVOICE_XSLT, 'application/xml');
      if (typeof XSLTProcessor !== 'undefined') {
        var proc = new XSLTProcessor();
        proc.importStylesheet(xslDoc);
        var frag = proc.transformToFragment(xmlDoc, document);
        var holder = document.createElement('div');
        holder.appendChild(frag);
        return { engine: 'XSLTProcessor', html: holder.innerHTML };
      }
    } catch (e) {}
    return { engine: 'Fallback', html: '<pre style="background:#0f172a;color:#a7f3d0;padding:12px;border-radius:8px;overflow:auto;">' + escapeXml(invoiceXmlStr) + '</pre>' };
  }

  function buildRevenueReportXml(state) {
    var lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<BaoCaoDoanhThu khuVanDong="PitchPro Arena" ky="2026-12">', '  <DoanhThu7Ngay>'];
    for (var i = 0; i < state.dailyRevenueHistory.length; i++) {
      var d = state.dailyRevenueHistory[i];
      lines.push('    <Ngay ten="' + escapeXml(d.day) + '" datDinhKy="' + d.recurring + '" datLe="' + d.single + '" dichVu="' + d.service + '" tong="' + (d.recurring + d.single + d.service) + '" />');
    }
    lines.push('  </DoanhThu7Ngay>', '  <ThongKeDonHienTai tongSoDon="' + state.bookings.length + '">');
    for (var j = 0; j < state.bookings.length; j++) {
      var b = state.bookings[j];
      lines.push('    <Don ma="' + escapeXml(b.id) + '" san="' + escapeXml(b.pitchId) + '" ngay="' + escapeXml(b.date) + '" trangThai="' + escapeXml(b.status) + '" tongTien="' + b.totalAmount + '" daCoc="' + b.depositAmount + '" />');
    }
    lines.push('  </ThongKeDonHienTai>', '</BaoCaoDoanhThu>');
    return lines.join('\n');
  }

  function downloadXml(filename, content) {
    var blob = new Blob([content], { type: 'application/xml;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  var XmlEngine = {
    buildConfigXml: buildConfigXml,
    validateConfigXml: validateConfigXml,
    buildScheduleXml: buildScheduleXml,
    runXPathQuery: runXPathQuery,
    buildInvoiceXml: buildInvoiceXml,
    transformInvoiceHtml: transformInvoiceHtml,
    buildRevenueReportXml: buildRevenueReportXml,
    downloadXml: downloadXml,
    INVOICE_XSLT: INVOICE_XSLT
  };
  window.PitchPro.XmlEngine = XmlEngine;

  // ===========================================================================
  // 3. API BRIDGE (Connects Chatbot & Endpoints when hosted on ASP.NET Web API)
  // ===========================================================================
  var isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  var Api = {
    connected: false,
    baseUrl: isHttp ? window.location.origin : '',
    call: function (method, path, body) {
      if (!isHttp) return Promise.reject(new Error('Offline file:// mode'));
      var opts = { method: method, headers: { 'Content-Type': 'application/json' } };
      if (body !== undefined) opts.body = JSON.stringify(body);
      return fetch(path, opts).then(function (r) { return r.json(); });
    },
    syncChat: function (roleKey, txt) {
      if (!isHttp) return Promise.resolve(null);
      return fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: roleKey, message: txt })
      }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    }
  };
  if (isHttp) {
    fetch('/api/schedule/health')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (info) { if (info && info.status === 'healthy') Api.connected = true; })
      .catch(function () {});
  }
  window.PitchPro.Api = Api;

  // ===========================================================================
  // 4. COMMON UI, MODAL, TOAST, TIMER, TOPNAV & CHATBOT CONTROLLERS
  // ===========================================================================
  var activePaymentBookingId = null;
  var onRenderCallback = null;
  var chatState = {
    enabled: false,
    roleKey: 'customer',
    isGuest: false,
    getState: null,
    open: false,
    messages: {
      customer: [
        {
          sender: 'bot',
          text: 'Xin chào! Tôi là Trợ lý Đặt sân PitchPro.\nTôi có thể giúp bạn kiểm tra sân 5/7/11 còn trống hôm nay, báo giá giờ vàng, chính sách cọc/hoàn tiền và dịch vụ đi kèm.',
          time: 'Bây giờ'
        }
      ],
      admin: [
        {
          sender: 'bot',
          text: 'Xin chào Quản lý! Tôi là Trợ lý Vận hành PitchPro.\nHãy hỏi tôi về lịch sân hôm nay, đơn chờ hoàn cọc (UC20), tồn kho dịch vụ (UC19), đánh giá chưa phản hồi hoặc cảnh báo bom sân.',
          time: 'Bây giờ'
        }
      ]
    }
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getPitch(state, pitchId) {
    for (var i = 0; i < state.pitches.length; i++) {
      if (state.pitches[i].id === pitchId) return state.pitches[i];
    }
    return null;
  }

  function getSlot(state, slotId) {
    var slots = Store.getTimeSlots(state);
    for (var i = 0; i < slots.length; i++) {
      if (slots[i].id === slotId) return slots[i];
    }
    return null;
  }

  function getCurrentUser(state, isGuest) {
    if (isGuest) return null;
    for (var i = 0; i < state.users.length; i++) {
      if (state.users[i].id === state.currentUserId) return state.users[i];
    }
    return state.users[0] || null;
  }

  function getCurrentStaff(state) {
    for (var i = 0; i < state.staff.length; i++) {
      if (state.staff[i].id === state.currentStaffId) return state.staff[i];
    }
    return state.staff[0] || null;
  }

  function nowHHMM() {
    var now = new Date();
    return String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  }

  function showToast(msg, tone) {
    var root = document.getElementById('toast-root');
    if (!root) return;
    var el = document.createElement('div');
    el.className = 'toast' + (tone ? ' ' + tone : '');
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3600);
  }

  function formatCountdown(expiresAt) {
    var diff = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
    var mins = Math.floor(diff / 60);
    var secs = diff % 60;
    return String(mins).padStart(2, '0') + ' : ' + String(secs).padStart(2, '0');
  }

  function updateCountdownElements() {
    var nodes = document.querySelectorAll('.live-countdown[data-expires]');
    for (var i = 0; i < nodes.length; i++) {
      var exp = Number(nodes[i].getAttribute('data-expires'));
      if (exp) nodes[i].textContent = formatCountdown(exp);
    }
  }

  function processHoldingTimers(state) {
    var now = Date.now();
    var expiredAny = false;
    for (var i = 0; i < state.bookings.length; i++) {
      var b = state.bookings[i];
      if (b.status === 'HOLDING' && b.holdExpiresAt && now >= b.holdExpiresAt) {
        b.status = 'EXPIRED';
        b.holdExpiresAt = null;
        b.notes = 'Hết hạn giữ chỗ ' + state.policies.holdMinutes + ' phút — Timer tự động hủy (UC10)';
        Store.addLog(state, 'Timer / Scheduler', 'UC10', 'Đã hủy tự động đơn quá hạn #' + b.id + ' (' + b.pitchId + ') và giải phóng slot.');
        Store.addNotification(state, 'CUSTOMER', 'Đơn giữ chỗ #' + b.id + ' đã hết hạn (UC10)', 'Slot ' + b.pitchId + ' (' + b.date + ') đã được mở lại do quá ' + state.policies.holdMinutes + ' phút chưa thanh toán cọc.');
        expiredAny = true;
      }
    }
    if (expiredAny) {
      Store.saveState(state);
      if (activePaymentBookingId) {
        for (var j = 0; j < state.bookings.length; j++) {
          if (state.bookings[j].id === activePaymentBookingId && state.bookings[j].status === 'EXPIRED') {
            closeModal();
            showToast('Đơn #' + state.bookings[j].id + ' đã hết hạn giữ chỗ! Hệ thống đã mở lại sân.', 'amber');
          }
        }
      }
      if (typeof onRenderCallback === 'function') onRenderCallback();
    } else {
      updateCountdownElements();
    }
  }

  function openModal(html, isWide) {
    var root = document.getElementById('modal-root');
    if (root) {
      root.innerHTML = '<div class="modal-backdrop" onclick="if(event.target===this)window.PitchPro.App.closeModal()"><div class="modal-box' + (isWide ? ' wide' : '') + '">' + html + '</div></div>';
    }
  }

  function closeModal() {
    activePaymentBookingId = null;
    var root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
  }

  function openPaymentModal(state, bookingId) {
    var b = null;
    for (var i = 0; i < state.bookings.length; i++) if (state.bookings[i].id === bookingId) b = state.bookings[i];
    if (!b) return;
    activePaymentBookingId = bookingId;
    var p = getPitch(state, b.pitchId);
    openModal(
      '<div class="modal-head"><strong>Cổng Thanh toán VietQR (UC09)</strong><button class="modal-close" onclick="window.PitchPro.App.closeModal()">×</button></div>' +
      '<div style="background:#fef3c7;border:1px solid #f59e0b;border-radius:10px;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;"><span style="font-size:12.5px;font-weight:700;color:#92400e;">⏱ Slot ' + esc(p ? p.name : b.pitchId) + ' đang được giữ riêng cho bạn:</span><span class="countdown-chip live-countdown" data-expires="' + b.holdExpiresAt + '">' + formatCountdown(b.holdExpiresAt) + '</span></div>' +
      '<div style="text-align:center;padding:10px 0;"><svg width="160" height="160" viewBox="0 0 156 156" style="border:1px solid #cbd5e1;border-radius:12px;padding:6px;background:#fff;"><rect x="8" y="8" width="38" height="38" fill="none" stroke="#0F172A" stroke-width="6"/><rect x="19" y="19" width="16" height="16" fill="#0F172A"/><rect x="110" y="8" width="38" height="38" fill="none" stroke="#0F172A" stroke-width="6"/><rect x="121" y="19" width="16" height="16" fill="#0F172A"/><rect x="8" y="110" width="38" height="38" fill="none" stroke="#0F172A" stroke-width="6"/><rect x="19" y="121" width="16" height="16" fill="#0F172A"/><rect x="58" y="14" width="38" height="14" fill="#0F172A"/><rect x="58" y="38" width="22" height="18" fill="#1B4332"/><rect x="18" y="64" width="120" height="14" fill="#0F172A"/><rect x="54" y="88" width="48" height="22" fill="#0F172A"/><rect x="64" y="122" width="70" height="20" fill="#1B4332"/></svg>' +
      '<div style="font-size:14px;margin-top:8px;">Số tiền cần chuyển: <strong style="font-size:18px;color:#1b4332;">' + Store.formatVND(b.depositAmount) + '</strong></div><div style="font-size:12.5px;color:#475569;">Nội dung CK: <strong>COC ' + esc(b.id) + '</strong> • MB Bank 9999 8888 6868</div></div>' +
      '<div style="display:flex;gap:10px;justify-content:center;margin-top:12px;flex-wrap:wrap;">' +
      '<button class="btn btn-primary" onclick="window.PitchPro.App.simulateWebhookSuccess(\'' + b.id + '\')">✅ Thanh toán thành công (Xác nhận CK)</button>' +
      '<button class="btn btn-amber" onclick="window.PitchPro.App.expireHoldingNow(\'' + b.id + '\')">⚡ Giả lập hết hạn giữ chỗ</button>' +
      '<button class="btn btn-ghost-dark" onclick="window.PitchPro.App.closeModal()">Đóng (Chưa thanh toán)</button></div>'
    );
  }

  function simulateWebhookSuccess(state, bookingId) {
    var target = null;
    for (var i = 0; i < state.bookings.length; i++) {
      var b = state.bookings[i];
      if (b.id === bookingId || b.id.indexOf(bookingId + '-') === 0) {
        b.status = b.type === 'RECURRING' ? 'RECURRING' : 'CONFIRMED';
        b.holdExpiresAt = null;
        if (b.id === bookingId) target = b;
      }
    }
    if (target) {
      Store.addLog(state, 'Payment Gateway', 'UC09', 'Webhook xác nhận thành công ' + Store.formatVND(target.depositAmount) + ' cho đơn #' + target.id);
      Store.addNotification(state, 'CUSTOMER', 'Đặt sân thành công #' + target.id, 'Đã nhận ' + Store.formatVND(target.depositAmount) + ' cho ' + target.pitchId + ' (' + target.date + ').');
      Store.saveState(state);
      closeModal();
      showToast('Thanh toán thành công! Đơn #' + target.id + ' đã được xác nhận.');
      if (typeof onRenderCallback === 'function') onRenderCallback();
    }
  }

  function expireHoldingNow(state, bookingId) {
    for (var i = 0; i < state.bookings.length; i++) {
      var b = state.bookings[i];
      if (b.id === bookingId || b.id.indexOf(bookingId + '-') === 0) b.holdExpiresAt = Date.now() - 1000;
    }
    processHoldingTimers(state);
  }

  function openInvoiceModal(state, bookingId) {
    var b = null;
    for (var i = 0; i < state.bookings.length; i++) if (state.bookings[i].id === bookingId) b = state.bookings[i];
    if (!b) return;
    var xmlStr = XmlEngine.buildInvoiceXml(b, state);
    var res = XmlEngine.transformInvoiceHtml(xmlStr);
    window.__lastInvoiceXml = { id: b.id, xml: xmlStr };
    openModal('<div class="modal-head"><strong>Hóa đơn Tất toán XML &amp; XSLT (' + esc(res.engine) + ')</strong><button class="modal-close" onclick="window.PitchPro.App.closeModal()">×</button></div>' + res.html + '<details style="margin-top:12px;"><summary style="cursor:pointer;font-size:12.5px;font-weight:700;color:#475569;">Xem mã nguồn XML gốc (HoaDonSanBong)</summary><textarea class="xml-code" style="min-height:170px;margin-top:8px;" readonly>' + esc(xmlStr) + '</textarea></details><div style="margin-top:12px;display:flex;justify-content:flex-end;gap:8px;"><button class="btn btn-outline" onclick="window.PitchPro.App.downloadLastInvoiceXml()">⬇ Tải HoaDon_' + esc(b.id) + '.xml</button><button class="btn btn-primary" onclick="window.PitchPro.App.closeModal()">Đóng</button></div>', true);
  }

  function downloadLastInvoiceXml() {
    if (window.__lastInvoiceXml) {
      XmlEngine.downloadXml('HoaDon_' + window.__lastInvoiceXml.id + '.xml', window.__lastInvoiceXml.xml);
    }
  }

  function openNotificationsModal(state, role) {
    for (var i = 0; i < state.notifications.length; i++) state.notifications[i].read = true;
    Store.saveState(state);
    renderTopNav(role, state);
    var items = state.notifications.map(function (nf) {
      return '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;margin-bottom:8px;"><div style="display:flex;justify-content:space-between;font-size:12.5px;"><strong>' + esc(nf.title) + '</strong><span style="color:#64748b;">' + esc(nf.time) + '</span></div><div style="font-size:12.5px;color:#334155;margin-top:4px;">' + esc(nf.message) + '</div></div>';
    }).join('');
    openModal('<div class="modal-head"><strong>Thông báo của bạn</strong><button class="modal-close" onclick="window.PitchPro.App.closeModal()">×</button></div>' + (items || '<p style="color:#64748b;">Chưa có thông báo mới.</p>'));
  }

  function renderTopNav(role, state) {
    var nav = document.getElementById('top-nav');
    if (!nav) return;

    var unread = 0;
    for (var j = 0; j < state.notifications.length; j++) if (!state.notifications[j].read) unread++;

    var brandHtml =
      '<div class="nav-brand">' +
      '<div class="brand-badge">PP</div>' +
      '<div>' +
      '<div class="brand-name">PITCHPRO ARENA</div>' +
      '<div class="brand-sub">Hệ thống Quản lý Khu vận động Sân bóng • 6 Sân 5 • 3 Sân 7 • 2 Sân 11</div>' +
      '</div></div>';

    var rightHtml = '';
    if (role === 'login') {
      rightHtml =
        '<div class="nav-actions">' +
        '<button class="glass-btn" onclick="window.PitchPro.App.enterAsGuest()">👀 Xem lịch với tư cách Khách vãng lai →</button>' +
        '</div>';
    } else if (role === 'guest') {
      rightHtml =
        '<div class="nav-actions">' +
        '<span class="uc-badge amber" style="font-size:12px;padding:5px 10px;">Chế độ Khách vãng lai</span>' +
        '<button class="glass-btn" onclick="window.PitchPro.App.goToLogin(\'signin\')">🔐 Đăng nhập / Đăng ký</button>' +
        '</div>';
    } else if (role === 'customer') {
      var user = getCurrentUser(state, false);
      rightHtml =
        '<div class="nav-actions">' +
        '<span style="font-size:13px;font-weight:700;color:#d1fae5;">👤 ' + esc(user ? user.teamName : 'Khách hàng') + '</span>' +
        '<button class="glass-btn" onclick="window.PitchPro.App.openNotificationsModal()" title="Thông báo">🔔 <span class="pill-count amber">' + unread + '</span></button>' +
        '<button class="glass-btn" onclick="window.PitchPro.App.logout()">Đăng xuất</button>' +
        '</div>';
    } else if (role === 'admin') {
      var st = getCurrentStaff(state);
      rightHtml =
        '<div class="nav-actions">' +
        '<span class="uc-badge" style="background:rgba(16,185,129,0.25);color:#a7f3d0;padding:5px 10px;">Admin: ' + esc(st ? st.fullName : 'Vận hành') + '</span>' +
        '<button class="glass-btn" onclick="window.PitchPro.App.openNotificationsModal()" title="Thông báo">🔔 <span class="pill-count amber">' + unread + '</span></button>' +
        '<button class="glass-btn" onclick="window.PitchPro.App.logout()">Đăng xuất</button>' +
        '</div>';
    } else if (role === 'owner') {
      rightHtml =
        '<div class="nav-actions">' +
        '<span class="uc-badge amber" style="color:#fde68a;padding:5px 10px;">Chủ sân: ' + esc(state.ownerAccount.fullName) + '</span>' +
        '<button class="glass-btn" onclick="window.PitchPro.App.openNotificationsModal()" title="Thông báo">🔔 <span class="pill-count amber">' + unread + '</span></button>' +
        '<button class="glass-btn" onclick="window.PitchPro.App.logout()">Đăng xuất</button>' +
        '</div>';
    }

    nav.innerHTML = brandHtml + rightHtml;
  }

  function renderGlobalHoldBar(state, role) {
    var bar = document.getElementById('global-hold-bar');
    if (!bar) return;
    if (role !== 'customer') {
      bar.hidden = true;
      return;
    }
    var user = getCurrentUser(state, false);
    var holdings = state.bookings.filter(function (b) {
      return b.status === 'HOLDING' && b.holdExpiresAt && (!user || b.userId === user.id);
    });
    if (holdings.length === 0) {
      bar.hidden = true;
      return;
    }
    var b = holdings[0];
    var p = getPitch(state, b.pitchId);
    bar.hidden = false;
    bar.innerHTML =
      '<div style="display:flex;align-items:center;gap:10px;font-size:13px;font-weight:700;color:#fef3c7;">' +
      '<span class="uc-badge amber">Đang giữ chỗ</span>' +
      '<span>⏱ Đơn <strong>#' + esc(b.id) + '</strong> (' + esc(p ? p.name : b.pitchId) + ' • ' + esc(b.date) + ') đang chờ thanh toán cọc:</span>' +
      '</div>' +
      '<div style="display:flex;align-items:center;gap:10px;">' +
      '<span class="countdown-chip live-countdown" data-expires="' + b.holdExpiresAt + '">' + formatCountdown(b.holdExpiresAt) + '</span>' +
      '<button class="btn btn-sm btn-primary" onclick="window.PitchPro.App.openPaymentModal(\'' + esc(b.id) + '\')">Mở VietQR</button>' +
      '</div>';
  }

  // ---------------------------------------------------------------------------
  // FLOATING AI CHATBOT (Shared between Customer/Guest & Admin pages)
  // ---------------------------------------------------------------------------
  function generateBotReply(state, roleKey, isGuest, rawText) {
    var q = String(rawText || '').toLowerCase();
    var d = state.activeDate;
    var pol = state.policies;

    if (roleKey === 'admin') {
      if (q.indexOf('vận hành') !== -1 || q.indexOf('hôm nay') !== -1 || q.indexOf('tóm tắt') !== -1 || q.indexOf('lịch') !== -1) {
        var playing = 0, confirmed = 0, holding = 0;
        for (var i = 0; i < state.bookings.length; i++) {
          var bk = state.bookings[i];
          if (bk.date === d) {
            if (bk.status === 'PLAYING') playing++;
            else if (bk.status === 'CONFIRMED' || bk.status === 'RECURRING') confirmed++;
            else if (bk.status === 'HOLDING') holding++;
          }
        }
        var maint = state.maintenances.filter(function (m) { return m.date === d; }).length;
        return '📊 Tình hình ngày ' + d + ':\n• Đang thi đấu: ' + playing + ' sân\n• Đã đặt / Chờ check-in: ' + confirmed + ' đơn\n• Đang giữ chỗ chờ VietQR: ' + holding + ' đơn\n• Sân bảo trì: ' + maint + ' sân\nBạn có thể nhấn tab "Điều phối & Check-out" để xử lý.';
      }
      if (q.indexOf('hoàn cọc') !== -1 || q.indexOf('hủy') !== -1 || q.indexOf('uc20') !== -1) {
        var reqs = state.bookings.filter(function (b) { return b.status === 'CANCEL_REQUESTED'; });
        if (reqs.length === 0) return '✓ Hiện không có đơn nào chờ duyệt hoàn cọc.';
        return '💸 Có ' + reqs.length + ' đơn chờ duyệt hoàn cọc (UC20):\n' + reqs.map(function (r) {
          return '• #' + r.id + ' (' + r.pitchId + ' - ' + r.customerName + '): Dự kiến hoàn ' + Store.formatVND(r.eligibleRefund ? r.depositAmount : 0);
        }).join('\n');
      }
      if (q.indexOf('kho') !== -1 || q.indexOf('dịch vụ') !== -1 || q.indexOf('sắp hết') !== -1) {
        var lowStock = state.services.filter(function (sv) { return sv.stock <= 12; });
        return '🥤 Tổng số dịch vụ hiện có: ' + state.services.length + ' món.\n' +
          (lowStock.length > 0
            ? '⚠ Dịch vụ tồn kho <= 12:\n' + lowStock.map(function (s) { return '• ' + s.name + ': Còn ' + s.stock + ' ' + s.unit; }).join('\n')
            : '✓ Tất cả dịch vụ đều đủ tồn kho.') +
          '\nVào tab "Kho dịch vụ (UC19)" để Thêm / Sửa / Xóa hoặc nhập kho.';
      }
      if (q.indexOf('đánh giá') !== -1 || q.indexOf('phản hồi') !== -1) {
        var unrep = state.reviews.filter(function (r) { return !r.reply || !r.reply.trim(); });
        return '⭐ Hiện có ' + state.reviews.length + ' đánh giá khách hàng, trong đó ' + unrep.length + ' đánh giá chưa phản hồi:\n' +
          (unrep.length ? unrep.map(function (r) { return '• ' + r.userName + ' (' + r.pitchId + ' - ' + r.stars + '★): "' + r.comment + '"'; }).join('\n') : '✓ Đã phản hồi hết tất cả đánh giá!');
      }
      if (q.indexOf('bom') !== -1 || q.indexOf('cảnh báo') !== -1 || q.indexOf('khách') !== -1) {
        var flagged = state.users.filter(function (u) { return u.warnings > 0 || u.locked; });
        return flagged.length
          ? '🚫 Danh sách khách có cảnh báo bom sân (UC21):\n' + flagged.map(function (u) { return '• ' + u.teamName + ' (' + u.phone + '): ' + u.warnings + ' cảnh báo' + (u.locked ? ' [ĐANG KHÓA]' : ''); }).join('\n')
          : '✓ Chưa có tài khoản khách hàng nào bị cảnh báo.';
      }
      if (q.indexOf('thanh toán') !== -1 || q.indexOf('check-out') !== -1 || q.indexOf('đóng') !== -1) {
        return '💳 Quy trình Check-out an toàn:\nKhi bấm "Thanh toán Tiền mặt" hoặc "Thanh toán VietQR", hộp thoại xác nhận sẽ mở ra. Bấm "Đóng (Chưa thanh toán)" sẽ thoát ra và giữ nguyên trạng thái ĐANG ĐÁ; chỉ khi bấm "✅ Thanh toán thành công" đơn mới hoàn tất và xuất hóa đơn XML.';
      }
      return '🤖 Tôi là Trợ lý Quản lý PitchPro. Bạn có thể hỏi nhanh:\n• Tóm tắt vận hành hôm nay\n• Đơn chờ duyệt hoàn cọc\n• Dịch vụ sắp hết kho\n• Đánh giá chưa phản hồi\n• Khách cảnh báo bom sân';
    }

    if (q.indexOf('trống') !== -1 || q.indexOf('sân nào') !== -1 || q.indexOf('còn sân') !== -1) {
      var counts = { San5: 0, San7: 0, San11: 0 };
      var botSlots = Store.getTimeSlots(state);
      for (var p = 0; p < state.pitches.length; p++) {
        var pitch = state.pitches[p];
        if (!pitch.active) continue;
        for (var s = 0; s < botSlots.length; s++) {
          if (!Store.isSlotApplicableToPitch(botSlots[s], pitch)) continue;
          if (Store.getSlotState(state, d, pitch.id, botSlots[s].id).status === 'FREE') counts[pitch.type]++;
        }
      }
      return '🏟️ Thống kê khung giờ TRỐNG ngày ' + d + ':\n• Sân 5 người (6 sân): còn ' + counts.San5 + ' lượt trống\n• Sân 7 người (3 sân): còn ' + counts.San7 + ' lượt trống\n• Sân 11 người (2 sân): còn ' + counts.San11 + ' lượt trống\nBạn có thể bấm trực tiếp vào ô màu trắng trên Ma trận lịch hoặc Sơ đồ để chọn sân!';
    }
    if (q.indexOf('giá') !== -1 || q.indexOf('bao nhiêu') !== -1 || q.indexOf('tiền') !== -1) {
      return '💰 Bảng giá cơ bản (ngày thường / cuối tuần +' + pol.weekendSurchargePercent + '%):\n• Sân 5 người: ' + Store.formatVND(pol.prices.San5.low) + ' – ' + Store.formatVND(pol.prices.San5.gold) + '/trận\n• Sân 7 người: ' + Store.formatVND(pol.prices.San7.low) + ' – ' + Store.formatVND(pol.prices.San7.gold) + '/trận\n• Sân 11 người: ' + Store.formatVND(pol.prices.San11.low) + ' – ' + Store.formatVND(pol.prices.San11.gold) + '/trận\nĐặt cố định tháng được GIẢM ngay ' + pol.recurringDiscountPercent + '%!';
    }
    if (q.indexOf('cọc') !== -1 || q.indexOf('hoàn') !== -1 || q.indexOf('hủy') !== -1 || q.indexOf('giữ chỗ') !== -1) {
      return '🔒 Chính sách Cọc & Hoàn tiền:\n• Cọc giữ sân tối thiểu: ' + pol.depositPercent + '% giá trị đơn\n• Thời gian giữ slot chờ VietQR: ' + pol.holdMinutes + ' phút\n• Báo hủy trước ' + pol.refundCutoffHours + ' giờ (hoặc lỗi bảo trì sân): Hoàn 100% tiền cọc!';
    }
    if (q.indexOf('dịch vụ') !== -1 || q.indexOf('nước') !== -1 || q.indexOf('bóng') !== -1 || q.indexOf('trọng tài') !== -1) {
      var listTxt = state.services.filter(function (sv) { return sv.active; }).slice(0, 6).map(function (sv) {
        return '• ' + sv.name + ': ' + Store.formatVND(sv.price) + '/' + sv.unit;
      }).join('\n');
      return '🥤 Hiện sân có ' + state.services.filter(function (sv) { return sv.active; }).length + ' dịch vụ đi kèm:\n' + listTxt + '\n... Bạn vào tab "Đặt lẻ / Định kỳ" mục 2 -> bấm "Xem thêm dịch vụ" để chọn đầy đủ nhé!';
    }
    if (q.indexOf('định kỳ') !== -1 || q.indexOf('cố định') !== -1 || q.indexOf('tháng') !== -1) {
      return '📅 Đặt cố định tháng (UC07) được giảm ' + pol.recurringDiscountPercent + '% tiền sân! Bạn chỉ cần chọn Sân & Giờ trên ma trận -> bấm "Đặt cố định tháng" -> chọn các thứ lặp lại và kỳ hạn (2 tuần / 1 tháng / 1 quý).';
    }
    if (q.indexOf('đơn') !== -1 || q.indexOf('lịch sử') !== -1) {
      if (isGuest) return '👀 Bạn đang ở chế độ Khách vãng lai. Hãy đăng nhập để xem và quản lý lịch sử đơn đặt sân của riêng bạn.';
      var cu = getCurrentUser(state, false);
      var myBks = state.bookings.filter(function (b) { return cu && b.userId === cu.id; }).slice(0, 3);
      return '🧾 Bạn có ' + myBks.length + ' đơn gần nhất:\n' + myBks.map(function (b) {
        return '• #' + b.id + ' (' + b.pitchId + ' • ' + b.date + '): ' + b.status;
      }).join('\n');
    }
    return '🤖 Tôi sẵn sàng hỗ trợ! Bạn có thể chọn câu hỏi gợi ý bên dưới hoặc hỏi tôi về:\n• Sân 5, 7, 11 còn trống hôm nay\n• Bảng giá & ưu đãi đặt cố định\n• Chính sách cọc, giữ chỗ & hoàn tiền\n• Các dịch vụ đi kèm tại sân';
  }

  function renderChatbot() {
    var root = document.getElementById('chatbot-root');
    if (!root) return;
    if (!chatState.enabled) {
      root.innerHTML = '';
      return;
    }

    var isAdmin = chatState.roleKey === 'admin';
    var roleKey = isAdmin ? 'admin' : 'customer';
    var fabLabel = isAdmin ? '🤖 Trợ lý Quản lý' : '🤖 Trợ lý Đặt sân';
    var headerTitle = isAdmin ? 'Bot Hỗ trợ Quản lý (Admin)' : 'Bot Hỗ trợ Khách hàng';

    var fabHtml = '<button class="chatbot-fab" onclick="window.PitchPro.App.toggleChat()">' +
      '<span class="chatbot-pulse"></span><span>' + fabLabel + '</span>' +
      (chatState.open ? '<span>▾</span>' : '') + '</button>';

    if (!chatState.open) {
      root.innerHTML = fabHtml;
      return;
    }

    var msgs = chatState.messages[roleKey] || [];
    var msgsHtml = msgs.map(function (m) {
      return '<div class="chat-msg ' + (m.sender === 'user' ? 'user' : 'bot') + '">' + esc(m.text) + '</div>';
    }).join('');

    var chips = isAdmin
      ? ['Tóm tắt vận hành hôm nay', 'Đơn chờ duyệt hoàn cọc', 'Dịch vụ sắp hết kho', 'Đánh giá chưa phản hồi']
      : ['Sân nào trống hôm nay?', 'Bảng giá sân 5, 7, 11', 'Chính sách cọc & hoàn tiền', 'Có dịch vụ đi kèm nào?'];

    var chipsHtml = chips.map(function (c) {
      return '<button class="chat-chip" onclick="window.PitchPro.App.sendChatQuick(\'' + esc(c) + '\')">' + esc(c) + '</button>';
    }).join('');

    root.innerHTML =
      '<div class="chatbot-panel">' +
      '<div class="chatbot-head">' +
      '<div><strong style="font-size:13.5px;">🤖 ' + headerTitle + '</strong><div style="font-size:11px;color:#d1fae5;">Trực tuyến • Đọc dữ liệu sân thời gian thực</div></div>' +
      '<div style="display:flex;gap:6px;align-items:center;">' +
      '<button class="btn btn-sm" style="background:rgba(255,255,255,0.18);color:#fff;padding:4px 8px;font-size:11px;" onclick="window.PitchPro.App.clearChatHistory()">Xóa</button>' +
      '<button class="modal-close" style="width:26px;height:26px;font-size:14px;background:rgba(255,255,255,0.22);color:#fff;" onclick="window.PitchPro.App.toggleChat()">×</button>' +
      '</div></div>' +
      '<div id="chat-msg-list" class="chatbot-messages">' + msgsHtml + '</div>' +
      '<div class="chat-quick-row">' + chipsHtml + '</div>' +
      '<div class="chatbot-input-bar">' +
      '<input id="chat-input-box" class="input" placeholder="Nhập câu hỏi của bạn..." onkeydown="if(event.key===\'Enter\')window.PitchPro.App.sendChatMessage()" />' +
      '<button class="btn btn-primary" onclick="window.PitchPro.App.sendChatMessage()">Gửi</button>' +
      '</div></div>' + fabHtml;

    var listEl = document.getElementById('chat-msg-list');
    if (listEl) listEl.scrollTop = listEl.scrollHeight;
  }

  function pushChatTurn(txt) {
    var st = typeof chatState.getState === 'function' ? chatState.getState() : Store.loadState();
    var roleKey = chatState.roleKey;
    chatState.messages[roleKey].push({ sender: 'user', text: txt, time: nowHHMM() });
    var reply = generateBotReply(st, roleKey, chatState.isGuest, txt);
    var botEntry = { sender: 'bot', text: reply, time: nowHHMM() };
    chatState.messages[roleKey].push(botEntry);
    renderChatbot();

    Api.syncChat(roleKey, txt).then(function (res) {
      if (res && res.reply) {
        botEntry.text = res.reply;
        var list = document.getElementById('chat-msg-list');
        if (list) {
          var bots = list.querySelectorAll('.chat-msg.bot');
          if (bots.length) bots[bots.length - 1].textContent = res.reply;
        }
      }
    });
  }

  function initChatbot(options) {
    chatState.enabled = true;
    chatState.roleKey = (options && options.roleKey) || 'customer';
    chatState.isGuest = Boolean(options && options.isGuest);
    chatState.getState = options && options.getState;
    renderChatbot();
  }

  function registerApp(options) {
    var getState = options.getState;
    var getRole = options.getRole;
    onRenderCallback = options.onRender;

    var baseHandlers = {
      closeModal: closeModal,
      downloadLastInvoiceXml: downloadLastInvoiceXml,
      openNotificationsModal: function () { openNotificationsModal(getState(), getRole()); },
      openPaymentModal: function (bookingId) { openPaymentModal(getState(), bookingId); },
      simulateWebhookSuccess: function (bookingId) { simulateWebhookSuccess(getState(), bookingId); },
      expireHoldingNow: function (bookingId) { expireHoldingNow(getState(), bookingId); },
      openInvoiceModal: function (bookingId) { openInvoiceModal(getState(), bookingId); },
      enterAsGuest: function () { window.location.href = 'customer.html?guest=1'; },
      goToLogin: function (tab) { window.location.href = tab ? ('index.html?tab=' + encodeURIComponent(tab)) : 'index.html'; },
      logout: function () { window.location.href = 'index.html'; },
      toggleChat: function () {
        chatState.open = !chatState.open;
        renderChatbot();
        if (chatState.open) {
          var inp = document.getElementById('chat-input-box');
          if (inp) inp.focus();
        }
      },
      sendChatQuick: function (txt) { pushChatTurn(txt); },
      sendChatMessage: function () {
        var inp = document.getElementById('chat-input-box');
        var txt = inp ? inp.value.trim() : '';
        if (!txt) return;
        pushChatTurn(txt);
        var nextInp = document.getElementById('chat-input-box');
        if (nextInp) nextInp.focus();
      },
      clearChatHistory: function () {
        var rk = chatState.roleKey;
        chatState.messages[rk] = [chatState.messages[rk][0]];
        renderChatbot();
      }
    };

    var merged = {};
    var k;
    for (k in baseHandlers) if (Object.prototype.hasOwnProperty.call(baseHandlers, k)) merged[k] = baseHandlers[k];
    var custom = options.handlers || {};
    for (k in custom) if (Object.prototype.hasOwnProperty.call(custom, k)) merged[k] = custom[k];

    window.PitchPro.App = merged;
  }

  window.PitchPro.Common = {
    esc: esc,
    getPitch: getPitch,
    getSlot: getSlot,
    getCurrentUser: getCurrentUser,
    getCurrentStaff: getCurrentStaff,
    nowHHMM: nowHHMM,
    showToast: showToast,
    formatCountdown: formatCountdown,
    updateCountdownElements: updateCountdownElements,
    processHoldingTimers: processHoldingTimers,
    openModal: openModal,
    closeModal: closeModal,
    openPaymentModal: openPaymentModal,
    openInvoiceModal: openInvoiceModal,
    renderTopNav: renderTopNav,
    renderGlobalHoldBar: renderGlobalHoldBar,
    initChatbot: initChatbot,
    renderChatbot: renderChatbot,
    registerApp: registerApp
  };
})();
