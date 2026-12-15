(function () {
  'use strict';

  var PitchPro = window.PitchPro;
  var Store = PitchPro.Store;
  var Common = PitchPro.Common;
  var esc = Common.esc;

  var state = Store.loadState();

  var ui = {
    loginTab: 'signin', // 'signin' | 'register' | 'forgot'
    loginIdInput: 'khach@pitchpro.vn',
    loginPwInput: '123',
    loginError: ''
  };

  function postAuthRequest(path, body) {
    return fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (data) {
        if (!response.ok || !data.ok) {
          throw new Error(data.thongBao || 'Không thể kết nối dịch vụ đăng nhập.');
        }
        return data;
      });
    });
  }

  function rememberAuthenticatedAccount(role, account) {
    if (!account || !account.id) throw new Error('API không trả về thông tin tài khoản hợp lệ.');

    if (role === 'customer') {
      account.password = '';
      var userIndex = state.users.findIndex(function (item) { return item.id === account.id; });
      if (userIndex >= 0) state.users[userIndex] = Object.assign(state.users[userIndex], account);
      else state.users.push(account);
      state.currentUserId = account.id;
    } else if (role === 'admin') {
      account.password = '';
      var staffIndex = state.staff.findIndex(function (item) { return item.id === account.id; });
      if (staffIndex >= 0) state.staff[staffIndex] = Object.assign(state.staff[staffIndex], account);
      else state.staff.push(account);
      state.currentStaffId = account.id;
    } else if (role === 'owner') {
      state.ownerAccount = account;
    } else {
      throw new Error('Vai trò tài khoản không được hỗ trợ.');
    }

    Store.saveState(state);
  }

  function renderLoginPage() {
    var formHtml = '';
    if (ui.loginTab === 'signin') {
      formHtml =
        '<div class="field"><label>Tài khoản hoặc Email</label>' +
        '<input id="login-id" class="input" value="' + esc(ui.loginIdInput) + '" placeholder="VD: khach@pitchpro.vn, admin@pitchpro.vn, owner@pitchpro.vn" /></div>' +
        '<div class="field"><label>Mật khẩu</label>' +
        '<input id="login-pw" class="input" type="password" value="' + esc(ui.loginPwInput) + '" placeholder="Mật khẩu demo: 123" onkeydown="if(event.key===\'Enter\')window.PitchPro.App.submitUnifiedLogin()" /></div>' +
        (ui.loginError ? '<div style="background:#fee2e2;color:#991b1b;padding:8px 11px;border-radius:9px;font-size:12.5px;font-weight:700;">' + esc(ui.loginError) + '</div>' : '') +
        '<button class="btn btn-primary" style="width:100%;padding:11px;font-size:14px;" onclick="window.PitchPro.App.submitUnifiedLogin()">Đăng nhập vào Hệ thống →</button>' +
        '<div><div style="font-size:11.5px;font-weight:700;color:#64748b;margin-bottom:6px;">Điền nhanh tài khoản Demo (Mật khẩu mặc định: 123):</div>' +
        '<div class="quick-role-grid">' +
        '<button class="quick-role-btn" onclick="window.PitchPro.App.fillLoginDemo(\'khach@pitchpro.vn\',\'123\')">⚽ Khách hàng<br><span style="color:#059669;font-weight:600;">khach@pitchpro.vn</span></button>' +
        '<button class="quick-role-btn" onclick="window.PitchPro.App.fillLoginDemo(\'admin@pitchpro.vn\',\'123\')">🛠️ Quản lý (Admin)<br><span style="color:#0284c7;font-weight:600;">admin@pitchpro.vn</span></button>' +
        '<button class="quick-role-btn" onclick="window.PitchPro.App.fillLoginDemo(\'owner@pitchpro.vn\',\'123\')">👑 Chủ sân (Owner)<br><span style="color:#d97706;font-weight:600;">owner@pitchpro.vn</span></button>' +
        '</div></div>';
    } else if (ui.loginTab === 'register') {
      formHtml =
        '<div class="form-grid" style="grid-template-columns:1fr 1fr;">' +
        '<div class="field"><label>Họ và tên</label><input id="reg-name" class="input" placeholder="Nguyễn Văn An" /></div>' +
        '<div class="field"><label>Tên đội bóng</label><input id="reg-team" class="input" placeholder="Anh Em FC" /></div>' +
        '<div class="field"><label>Số điện thoại</label><input id="reg-phone" class="input" placeholder="0909123456" /></div>' +
        '<div class="field"><label>Email</label><input id="reg-email" class="input" placeholder="an@gmail.com" /></div>' +
        '<div class="field"><label>Mật khẩu</label><input id="reg-pw" class="input" type="password" value="123" /></div>' +
        '<div class="field"><label>Mã OTP (Demo: 123456)</label><input id="reg-otp" class="input" value="123456" /></div>' +
        '</div>' +
        '<button class="btn btn-primary" style="width:100%;padding:11px;font-size:14px;" onclick="window.PitchPro.App.submitRegisterPage()">Xác thực OTP &amp; Tạo tài khoản (UC03)</button>';
    } else {
      formHtml =
        '<div class="field"><label>Email hoặc Số điện thoại đã đăng ký</label><input id="forgot-id" class="input" value="khach@pitchpro.vn" /></div>' +
        '<div style="background:#eff6ff;border:1px solid #bfdbfe;color:#1e40af;border-radius:10px;padding:10px;font-size:12.5px;">Hệ thống sẽ gửi liên kết đặt lại mật khẩu qua <strong>Notification Service</strong>.</div>' +
        '<button class="btn btn-blue" style="width:100%;padding:11px;" onclick="window.PitchPro.App.submitForgotPassword()">Gửi yêu cầu khôi phục (UC04)</button>';
    }

    return (
      '<div class="login-shell"><div class="login-grid">' +
      '<div class="login-hero">' +
      '<div>' +
      '<span class="uc-badge" style="font-size:11.5px;padding:4px 10px;">Nền tảng Quản lý Khu vận động Sân bóng</span>' +
      '<h1 style="font-size:28px;font-weight:900;color:#ffffff;margin-top:14px;line-height:1.25;">Cổng Đăng nhập Hợp nhất<br/>PitchPro Arena</h1>' +
      '<p style="color:#d1fae5;font-size:14px;margin-top:10px;">Một cổng vào duy nhất tự động phân quyền sang trang <strong>Khách hàng</strong>, <strong>Quản lý (Admin)</strong>, <strong>Chủ sân (Owner)</strong> hoặc truy cập nhanh với tư cách <strong>Khách vãng lai</strong>.</p>' +
      '</div>' +
      '<div style="display:flex;flex-direction:column;gap:10px;">' +
      '<div style="background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.22);border-radius:14px;padding:12px 14px;font-size:13px;color:#ecfdf5;">⚽ <strong>Cụm 11 sân riêng biệt:</strong> 6 Sân 5 người (Số 1–6), 3 Sân 7 người (Số 1–3) &amp; 2 Sân 11 người (Số 1–2).</div>' +
      '<div style="background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.22);border-radius:14px;padding:12px 14px;font-size:13px;color:#ecfdf5;">⏱ <strong>Giữ chỗ thông minh:</strong> Đặt trận lẻ, đặt cố định tháng giảm 10% &amp; thanh toán cọc VietQR.</div>' +
      '<div style="background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.22);border-radius:14px;padding:12px 14px;font-size:13px;color:#ecfdf5;">🤖 <strong>Trợ lý AI Chatbot &amp; XML/XSD:</strong> Hỗ trợ đặt sân nhanh, hóa đơn XSLT &amp; báo cáo doanh thu.</div>' +
      '</div></div>' +

      '<div class="login-card">' +
      '<div><h2 style="font-size:20px;font-weight:800;color:#0f172a;">Chào mừng đến PitchPro Arena</h2>' +
      '<p style="font-size:12.5px;color:#64748b;margin-top:2px;">Đăng nhập bằng tài khoản của bạn hoặc tiếp tục xem lịch với tư cách Khách vãng lai.</p></div>' +
      '<div class="login-tabs">' +
      '<button class="login-tab ' + (ui.loginTab === 'signin' ? 'active' : '') + '" onclick="window.PitchPro.App.setLoginTab(\'signin\')">Đăng nhập</button>' +
      '<button class="login-tab ' + (ui.loginTab === 'register' ? 'active' : '') + '" onclick="window.PitchPro.App.setLoginTab(\'register\')">Đăng ký (UC03)</button>' +
      '<button class="login-tab ' + (ui.loginTab === 'forgot' ? 'active' : '') + '" onclick="window.PitchPro.App.setLoginTab(\'forgot\')">Quên MK</button>' +
      '</div>' +
      formHtml +
      '<div class="guest-cta-box">' +
      '<div style="font-size:12px;color:#64748b;text-align:center;">Chỉ muốn xem danh sách sân và tra cứu khung giờ trống?</div>' +
      '<button class="btn btn-outline" style="width:100%;padding:10px;" onclick="window.PitchPro.App.enterAsGuest()">👀 Tiếp tục với tư cách Khách vãng lai (Guest)</button>' +
      '</div></div>' +
      '</div></div>'
    );
  }

  function render() {
    Common.renderTopNav('login', state);
    Common.renderGlobalHoldBar(state, 'login');
    var root = document.getElementById('app-root');
    if (root) root.innerHTML = renderLoginPage();
  }

  Common.registerApp({
    getState: function () { return state; },
    getRole: function () { return 'login'; },
    onRender: render,
    handlers: {
      setLoginTab: function (tab) {
        ui.loginTab = tab;
        ui.loginError = '';
        render();
      },
      fillLoginDemo: function (id, pw) {
        ui.loginTab = 'signin';
        ui.loginIdInput = id;
        ui.loginPwInput = pw;
        ui.loginError = '';
        render();
      },
      submitUnifiedLogin: function () {
        var idEl = document.getElementById('login-id');
        var pwEl = document.getElementById('login-pw');
        var idVal = idEl ? idEl.value : ui.loginIdInput;
        var pwVal = pwEl ? pwEl.value : ui.loginPwInput;
        ui.loginIdInput = idVal;
        ui.loginPwInput = pwVal;
        ui.loginError = '';
        if (!String(idVal || '').trim()) {
          ui.loginError = 'Vui lòng nhập tài khoản hoặc email!';
          render();
          return;
        }
        postAuthRequest('/api/auth/login', { identifier: idVal, password: pwVal })
          .then(function (result) {
            var auth = result.duLieu;
            if (!auth) throw new Error('API không trả về kết quả đăng nhập.');
            rememberAuthenticatedAccount(auth.role, auth.account);
            if (auth.role === 'customer') window.location.href = '/customer';
            else if (auth.role === 'admin') window.location.href = '/admin';
            else if (auth.role === 'owner') window.location.href = '/owner';
          })
          .catch(function (error) {
            ui.loginError = error.message || 'Đăng nhập thất bại.';
            render();
          });
      },
      submitRegisterPage: function () {
        var name = (document.getElementById('reg-name').value || '').trim() || 'Nguyễn Văn An';
        var team = (document.getElementById('reg-team').value || '').trim() || 'Anh Em FC';
        var phone = (document.getElementById('reg-phone').value || '').trim() || '0909123456';
        var email = (document.getElementById('reg-email').value || '').trim() || 'member@pitchpro.vn';
        var pw = (document.getElementById('reg-pw').value || '').trim() || '123';
        var otp = (document.getElementById('reg-otp').value || '').trim();
        if (otp !== '123456') {
          Common.showToast('Mã OTP không đúng (Nhập 123456)!', 'red');
          return;
        }
        postAuthRequest('/api/auth/register', {
          name: name,
          teamName: team,
          phone: phone,
          email: email,
          password: pw,
          otp: otp
        }).then(function (result) {
          var account = result.duLieu;
          if (!account) throw new Error('API không trả về tài khoản vừa đăng ký.');
          account.password = '';
          state.users.push(account);
          state.currentUserId = account.id;
          Store.addLog(state, 'Notification Service', 'UC03', 'Đã xác thực OTP đăng ký tài khoản cho đội ' + team);
          Store.saveState(state);
          window.location.href = '/customer';
        }).catch(function (error) {
          Common.showToast(error.message || 'Không thể tạo tài khoản.', 'red');
        });
      },
      submitForgotPassword: function () {
        var fId = (document.getElementById('forgot-id').value || '').trim();
        if (!fId) { Common.showToast('Vui lòng nhập email hoặc SĐT!', 'red'); return; }
        postAuthRequest('/api/auth/forgot-password', { identifier: fId }).then(function (result) {
          Store.addLog(state, 'Notification Service', 'UC04', result.thongBao || ('Đã ghi nhận yêu cầu khôi phục cho ' + fId));
          Store.saveState(state);
          Common.showToast(result.thongBao || 'Đã ghi nhận yêu cầu khôi phục mật khẩu.');
          ui.loginTab = 'signin';
          render();
        }).catch(function (error) {
          Common.showToast(error.message || 'Không thể gửi yêu cầu khôi phục.', 'red');
        });
      }
    }
  });

  try {
    var params = new URLSearchParams(window.location.search);
    var tParam = params.get('tab');
    if (tParam === 'signin' || tParam === 'register' || tParam === 'forgot') {
      ui.loginTab = tParam;
    }
  } catch (e) {}

  render();
})();
