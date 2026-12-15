using FieldFootsApi.Data;
using FieldFootsApi.Models;
using Microsoft.EntityFrameworkCore;

namespace FieldFootsApi.Services;

/// <summary>
/// Xử lý đăng nhập 4 vai trò, đăng ký OTP, quên mật khẩu và cập nhật hồ sơ khách hàng.
/// </summary>
public class AuthService
{
    private readonly AppDbContext _db;

    public AuthService(AppDbContext db)
    {
        _db = db;
    }

    /// <summary>
    /// Đăng nhập hợp nhất (Chủ sân, Quản lý Admin, Khách hàng).
    /// </summary>
    public async Task<KetQuaXuLy<object>> DangNhapAsync(LoginRequest req)
    {
        var idTrim = (req.Identifier ?? string.Empty).Trim().ToLowerInvariant();
        var pw = req.Password ?? string.Empty;
        if (string.IsNullOrEmpty(idTrim))
            return new(false, "Vui lòng nhập tài khoản hoặc email!");

        var ow = await _db.OwnerAccounts.FirstOrDefaultAsync(x =>
            x.Username.ToLower() == idTrim || x.Email.ToLower() == idTrim);
        if (ow is not null)
        {
            return ow.Password == pw
                ? new KetQuaXuLy<object>(true, "Đăng nhập Chủ sân thành công.", new
                {
                    role = "owner",
                    account = new { ow.Id, ow.Username, ow.Email, ow.FullName }
                })
                : new KetQuaXuLy<object>(false, "Sai mật khẩu tài khoản Chủ sân!");
        }

        var st = await _db.StaffMembers.FirstOrDefaultAsync(s =>
            s.Username.ToLower() == idTrim || s.Email.ToLower() == idTrim);
        if (st is not null)
        {
            if (!st.Active) return new(false, "Tài khoản nhân viên đã bị vô hiệu hóa!");
            return st.Password == pw
                ? new(true, "Đăng nhập Quản lý thành công.", new
                {
                    role = "admin",
                    account = new { st.Id, st.Username, st.Email, st.FullName, st.Role, st.Active }
                })
                : new(false, "Sai mật khẩu tài khoản Quản lý!");
        }

        var u = await _db.Users.FirstOrDefaultAsync(x =>
            x.Username.ToLower() == idTrim || x.Email.ToLower() == idTrim || x.Phone == idTrim);
        if (u is not null)
        {
            if (u.Locked) return new(false, "Tài khoản khách hàng đã bị khóa!");
            return u.Password == pw
                ? new(true, "Đăng nhập Khách hàng thành công.", new
                {
                    role = "customer",
                    account = new { u.Id, u.Username, u.Name, u.Phone, u.Email, u.TeamName, u.Warnings, u.Locked }
                })
                : new(false, "Sai mật khẩu tài khoản Khách hàng!");
        }

        return new(false, $"Không tìm thấy tài khoản \"{req.Identifier}\" trong hệ thống!");
    }

    /// <summary>
    /// Đăng ký tài khoản khách hàng mới với mã OTP xác thực.
    /// </summary>
    public async Task<KetQuaXuLy<object>> DangKyTaiKhoanAsync(RegisterRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Otp) || req.Otp.Trim() != "123456")
            return new(false, "Mã OTP không đúng (Mã demo: 123456)!");

        var email = (req.Email ?? string.Empty).Trim();
        var phone = (req.Phone ?? string.Empty).Trim();
        var username = string.IsNullOrWhiteSpace(phone) ? email : phone;
        if (string.IsNullOrWhiteSpace(email) || !email.Contains('@'))
            return new(false, "Địa chỉ Email không hợp lệ!");

        if (string.IsNullOrWhiteSpace(req.Password))
            return new(false, "Vui lòng nhập mật khẩu!");

        var emailLower = email.ToLowerInvariant();
        var usernameLower = username.ToLowerInvariant();
        var trungEmail = await _db.OwnerAccounts.AnyAsync(x => x.Email.ToLower() == emailLower)
            || await _db.StaffMembers.AnyAsync(x => x.Email.ToLower() == emailLower)
            || await _db.Users.AnyAsync(x => x.Email.ToLower() == emailLower);
        var trungTenDangNhap = await _db.OwnerAccounts.AnyAsync(x => x.Username.ToLower() == usernameLower)
            || await _db.StaffMembers.AnyAsync(x => x.Username.ToLower() == usernameLower)
            || await _db.Users.AnyAsync(x => x.Username.ToLower() == usernameLower);
        var trungSoDienThoai = !string.IsNullOrWhiteSpace(phone)
            && await _db.Users.AnyAsync(x => x.Phone == phone);
        if (trungEmail || trungTenDangNhap || trungSoDienThoai)
            return new(false, "Email, tên đăng nhập hoặc số điện thoại đã được sử dụng!");

        var nguoiDungMoi = new User
        {
            Id = "U_CUST_" + Guid.NewGuid().ToString("N"),
            Username = username,
            Name = string.IsNullOrWhiteSpace(req.Name) ? "Khách hàng mới" : req.Name.Trim(),
            TeamName = string.IsNullOrWhiteSpace(req.TeamName) ? "Đội bóng mới" : req.TeamName.Trim(),
            Phone = phone,
            Email = email,
            Password = req.Password
        };

        await _db.Users.AddAsync(nguoiDungMoi);
        await _db.Notifications.AddAsync(new Notification
        {
            Id = "NF-" + Guid.NewGuid().ToString("N"),
            Target = "CUSTOMER",
            Title = $"Chào mừng đội {nguoiDungMoi.TeamName}",
            Message = "Tài khoản thành viên của bạn đã được xác thực OTP thành công (UC03).",
            Time = DateTime.Now.ToString("HH:mm"),
            Read = false
        });
        await _db.SaveChangesAsync();

        return new(true, "Đăng ký tài khoản thành công.", new
        {
            nguoiDungMoi.Id,
            nguoiDungMoi.Username,
            nguoiDungMoi.Name,
            nguoiDungMoi.Phone,
            nguoiDungMoi.Email,
            nguoiDungMoi.TeamName,
            nguoiDungMoi.Warnings,
            nguoiDungMoi.Locked
        });
    }

    /// <summary>
    /// Ghi nhận yêu cầu khôi phục mật khẩu (UC04).
    /// </summary>
    public async Task<KetQuaXuLy<object>> QuenMatKhauAsync(ForgotPasswordRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Identifier))
            return new(false, "Vui lòng nhập email hoặc số điện thoại!");

        await _db.Notifications.AddAsync(new Notification
        {
            Id = "NF-" + DateTimeOffset.UtcNow.ToUnixTimeMilliseconds(),
            Target = "CUSTOMER",
            Title = "Khôi phục mật khẩu (UC04)",
            Message = $"Đã gửi liên kết đặt lại mật khẩu tới {req.Identifier.Trim()}.",
            Time = DateTime.Now.ToString("HH:mm"),
            Read = false
        });
        await _db.SaveChangesAsync();

        return new(true, $"Đã gửi hướng dẫn khôi phục mật khẩu tới {req.Identifier} (UC04).");
    }

    /// <summary>
    /// Cập nhật thông tin cá nhân và Email khách hàng (UC05).
    /// </summary>
    public async Task<KetQuaXuLy<User>> CapNhatHoSoAsync(string userId, UpdateProfileRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Email) || !req.Email.Contains('@'))
            return new(false, "Vui lòng nhập địa chỉ Email hợp lệ!");

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId);
        if (user is null) return new(false, "Không tìm thấy người dùng!");

        if (!string.IsNullOrWhiteSpace(req.Name)) user.Name = req.Name.Trim();
        user.Email = req.Email.Trim();
        if (!string.IsNullOrWhiteSpace(req.Phone)) user.Phone = req.Phone.Trim();
        if (!string.IsNullOrWhiteSpace(req.TeamName)) user.TeamName = req.TeamName.Trim();

        await _db.SaveChangesAsync();
        return new(true, "Đã cập nhật hồ sơ cá nhân & Email (UC05).", user);
    }
}
