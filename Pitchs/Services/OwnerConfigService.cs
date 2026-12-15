using FieldFootsApi.Data;
using FieldFootsApi.Models;
using Microsoft.EntityFrameworkCore;

namespace FieldFootsApi.Services;

/// <summary>
/// Quản lý cấu hình Chủ sân: Dashboard doanh thu, Chính sách cọc/giá, Khung giờ, 11 Sân, Nhân sự và Khách bom sân (UC21, UC23–27).
/// </summary>
public class OwnerConfigService
{
    private readonly AppDbContext _db;

    public OwnerConfigService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<object> LayThongKeDashboardAsync()
    {
        var bookings = await _db.Bookings.ToListAsync();
        var history = await _db.DailyRevenueHistory.OrderBy(d => d.Id).ToListAsync();
        var pitchCount = await _db.Pitches.CountAsync();

        var totalRev = bookings
            .Where(b => b.Status is "COMPLETED" or "PLAYING" or "CONFIRMED" or "RECURRING")
            .Sum(b => b.Status == "COMPLETED" ? b.TotalAmount : b.DepositAmount);
        var recurringCount = bookings.Count(b => b.Type == "RECURRING");
        var cancelCount = bookings.Count(b => b.Status.StartsWith("CANCEL", StringComparison.Ordinal) || b.Status == "EXPIRED");
        var histTotal = history.Sum(d => d.Recurring + d.Single + d.Service);

        return new
        {
            estimatedMonthRevenue = 148500000m + histTotal + totalRev,
            pitchCount,
            activeBookingCount = bookings.Count,
            recurringCount,
            cancelCount,
            dailyRevenueHistory = history
        };
    }

    public async Task<KetQuaXuLy<BusinessPolicy>> CapNhatChinhSachAsync(PolicyUpdateRequest req)
    {
        var policy = await _db.BusinessPolicies.FirstOrDefaultAsync();
        if (policy is null)
        {
            policy = new BusinessPolicy();
            await _db.BusinessPolicies.AddAsync(policy);
        }

        policy.DepositPercent = req.DepositPercent;
        policy.HoldMinutes = req.HoldMinutes;
        policy.RefundCutoffHours = req.RefundCutoffHours;
        policy.RecurringDiscountPercent = req.RecurringDiscountPercent;

        policy.Prices["San5"].Gold = req.GoldPriceSan5;
        policy.Prices["San5"].Peak = req.GoldPriceSan5;
        policy.Prices["San7"].Gold = req.GoldPriceSan7;
        policy.Prices["San7"].Peak = req.GoldPriceSan7;
        policy.Prices["San11"].Gold = req.GoldPriceSan11;
        policy.Prices["San11"].Peak = req.GoldPriceSan11;
        _db.Entry(policy).Property(p => p.Prices).IsModified = true;

        var goldenSlots = await _db.TimeSlots.Where(t => t.Tier == "gold" || t.Tier == "peak").ToListAsync();
        foreach (var sl in goldenSlots)
        {
            sl.PricesSan5 = req.GoldPriceSan5;
            sl.PricesSan7 = req.GoldPriceSan7;
            sl.PricesSan11 = req.GoldPriceSan11;
        }

        await _db.SaveChangesAsync();
        return new(true, "Đã lưu chính sách & đồng bộ toàn hệ thống (UC24–25).", policy);
    }

    public async Task<KetQuaXuLy<Pitch>> BatTatSanBongAsync(string pitchId)
    {
        var p = await _db.Pitches.FirstOrDefaultAsync(x => x.Id == pitchId);
        if (p is null) return new(false, $"Không tìm thấy sân {pitchId}!");

        p.Active = !p.Active;
        await _db.SaveChangesAsync();
        return new(true, $"Đã đổi trạng thái sân {p.Name}.", p);
    }

    // Quản lý Nhân sự (UC26)
    public async Task<List<StaffMember>> LayDanhSachNhanSuAsync()
    {
        return await _db.StaffMembers.OrderBy(s => s.Id).ToListAsync();
    }

    public async Task<KetQuaXuLy<StaffMember>> ThemNhanSuAsync(StaffUpsertRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.FullName) || string.IsNullOrWhiteSpace(req.Username) ||
            string.IsNullOrWhiteSpace(req.Email) || !req.Email.Contains('@') || string.IsNullOrWhiteSpace(req.Password))
            return new(false, "Vui lòng nhập đầy đủ Họ tên, Tài khoản, Email hợp lệ và Mật khẩu!");

        var uLow = req.Username.Trim().ToLowerInvariant();
        var eLow = req.Email.Trim().ToLowerInvariant();

        var ownerTrung = await _db.OwnerAccounts.AnyAsync(o => o.Username.ToLower() == uLow || o.Email.ToLower() == eLow);
        var staffTrung = await _db.StaffMembers.AnyAsync(s => s.Username.ToLower() == uLow || s.Email.ToLower() == eLow);
        if (ownerTrung || staffTrung)
            return new(false, "Tài khoản hoặc Email đã tồn tại!");

        var ids = await _db.StaffMembers.Select(s => s.Id).ToListAsync();
        var maxAdm = ids
            .Select(id => int.TryParse(new string(id.Where(char.IsDigit).ToArray()), out var n) ? n : 0)
            .DefaultIfEmpty(0).Max();

        var st = new StaffMember
        {
            Id = "ADM" + (maxAdm + 1),
            FullName = req.FullName.Trim(),
            Username = req.Username.Trim(),
            Email = req.Email.Trim(),
            Role = string.IsNullOrWhiteSpace(req.Role) ? "Điều phối Sân" : req.Role.Trim(),
            Password = req.Password.Trim(),
            Active = req.Active
        };

        await _db.StaffMembers.AddAsync(st);
        await _db.SaveChangesAsync();
        return new(true, $"Đã thêm nhân sự {st.FullName} ({st.Id}).", st);
    }

    public async Task<KetQuaXuLy<StaffMember>> SuaNhanSuAsync(string staffId, StaffUpsertRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.FullName) || string.IsNullOrWhiteSpace(req.Username) ||
            string.IsNullOrWhiteSpace(req.Email) || !req.Email.Contains('@') || string.IsNullOrWhiteSpace(req.Password))
            return new(false, "Vui lòng nhập đầy đủ Họ tên, Tài khoản, Email hợp lệ và Mật khẩu!");

        var st = await _db.StaffMembers.FirstOrDefaultAsync(x => x.Id == staffId);
        if (st is null) return new(false, "Không tìm thấy nhân sự!");

        var uLow = req.Username.Trim().ToLowerInvariant();
        var eLow = req.Email.Trim().ToLowerInvariant();
        var trungKhac = await _db.StaffMembers.AnyAsync(x => x.Id != staffId && (x.Username.ToLower() == uLow || x.Email.ToLower() == eLow));
        if (trungKhac) return new(false, "Tài khoản hoặc Email bị trùng với nhân sự khác!");

        st.FullName = req.FullName.Trim();
        st.Username = req.Username.Trim();
        st.Email = req.Email.Trim();
        st.Role = string.IsNullOrWhiteSpace(req.Role) ? st.Role : req.Role.Trim();
        st.Password = req.Password.Trim();
        st.Active = req.Active;

        await _db.SaveChangesAsync();
        return new(true, $"Đã cập nhật nhân sự {st.FullName}.", st);
    }

    public async Task<KetQuaXuLy<object>> XoaNhanSuAsync(string staffId)
    {
        var tongSo = await _db.StaffMembers.CountAsync();
        if (tongSo <= 1) return new(false, "Cần giữ lại ít nhất 1 tài khoản quản lý!");

        var st = await _db.StaffMembers.FirstOrDefaultAsync(s => s.Id == staffId);
        if (st is null) return new(false, "Không tìm thấy nhân sự!");

        _db.StaffMembers.Remove(st);
        await _db.SaveChangesAsync();
        return new(true, $"Đã xóa nhân sự {staffId}.");
    }

    // Quản lý Khung giờ & Giá riêng (UC24)
    public async Task<List<TimeSlot>> LayDanhSachKhungGioAsync()
    {
        return await _db.TimeSlots.OrderBy(t => t.Start).ToListAsync();
    }

    public async Task<KetQuaXuLy<TimeSlot>> ThemKhungGioAsync(TimeSlotUpsertRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Start) || string.IsNullOrWhiteSpace(req.End) ||
            string.Compare(req.Start, req.End, StringComparison.Ordinal) >= 0)
            return new(false, "Giờ bắt đầu phải nhỏ hơn giờ kết thúc!");
        if (req.PitchTypes.Count == 0)
            return new(false, "Phải chọn ít nhất 1 loại sân áp dụng!");
        if (req.PriceSan5 < 0 || req.PriceSan7 < 0 || req.PriceSan11 < 0)
            return new(false, "Đơn giá phải >= 0!");

        var ids = await _db.TimeSlots.Select(t => t.Id).ToListAsync();
        var maxId = ids
            .Select(id => int.TryParse(new string(id.Where(char.IsDigit).ToArray()), out var n) ? n : 0)
            .DefaultIfEmpty(0).Max();

        var slot = new TimeSlot
        {
            Id = "S" + (maxId + 1),
            Start = req.Start.Trim(),
            End = req.End.Trim(),
            Label = $"{req.Start.Trim()} – {req.End.Trim()}",
            Tier = string.IsNullOrWhiteSpace(req.Tier) ? "low" : req.Tier.Trim(),
            TierLabel = string.IsNullOrWhiteSpace(req.TierLabel) ? "Khung giờ" : req.TierLabel.Trim(),
            PitchTypes = req.PitchTypes.Distinct().ToList(),
            PricesSan5 = Math.Round(req.PriceSan5),
            PricesSan7 = Math.Round(req.PriceSan7),
            PricesSan11 = Math.Round(req.PriceSan11)
        };

        await _db.TimeSlots.AddAsync(slot);
        await _db.SaveChangesAsync();
        return new(true, $"Đã thêm khung giờ mới {slot.Label} ({slot.Id}).", slot);
    }

    public async Task<KetQuaXuLy<TimeSlot>> SuaKhungGioAsync(string slotId, TimeSlotUpsertRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Start) || string.IsNullOrWhiteSpace(req.End) ||
            string.Compare(req.Start, req.End, StringComparison.Ordinal) >= 0)
            return new(false, "Giờ bắt đầu phải nhỏ hơn giờ kết thúc!");
        if (req.PitchTypes.Count == 0)
            return new(false, "Phải chọn ít nhất 1 loại sân áp dụng!");

        var slot = await _db.TimeSlots.FirstOrDefaultAsync(t => t.Id == slotId);
        if (slot is null) return new(false, $"Không tìm thấy khung giờ {slotId}!");

        slot.Start = req.Start.Trim();
        slot.End = req.End.Trim();
        slot.Label = $"{slot.Start} – {slot.End}";
        slot.Tier = string.IsNullOrWhiteSpace(req.Tier) ? slot.Tier : req.Tier.Trim();
        slot.TierLabel = string.IsNullOrWhiteSpace(req.TierLabel) ? slot.TierLabel : req.TierLabel.Trim();
        slot.PitchTypes = req.PitchTypes.Distinct().ToList();
        slot.PricesSan5 = Math.Round(req.PriceSan5);
        slot.PricesSan7 = Math.Round(req.PriceSan7);
        slot.PricesSan11 = Math.Round(req.PriceSan11);

        await _db.SaveChangesAsync();
        return new(true, $"Đã cập nhật khung giờ & giá {slot.Label}.", slot);
    }

    public async Task<KetQuaXuLy<object>> XoaKhungGioAsync(string slotId)
    {
        var count = await _db.TimeSlots.CountAsync();
        if (count <= 1) return new(false, "Phải giữ ít nhất 1 khung giờ hoạt động!");

        var slot = await _db.TimeSlots.FirstOrDefaultAsync(t => t.Id == slotId);
        if (slot is null) return new(false, "Không tìm thấy khung giờ!");

        _db.TimeSlots.Remove(slot);
        await _db.SaveChangesAsync();
        return new(true, $"Đã xóa khung giờ {slotId}.");
    }

    // Khách hàng & Chống bom sân (UC21)
    public async Task<List<User>> LayDanhSachKhachHangAsync()
    {
        return await _db.Users.Where(u => u.Id != "WALKIN").OrderBy(u => u.Id).ToListAsync();
    }

    public async Task<KetQuaXuLy<User>> CanhBaoBomSanAsync(string userId)
    {
        var u = await _db.Users.FirstOrDefaultAsync(x => x.Id == userId);
        if (u is null) return new(false, "Không tìm thấy khách hàng!");

        u.Warnings += 1;
        await _db.SaveChangesAsync();
        return new(true, $"Đã tăng cảnh báo cho {u.TeamName}: {u.Warnings} lần.", u);
    }

    public async Task<KetQuaXuLy<User>> KhoaHoacMoTaiKhoanAsync(string userId)
    {
        var u = await _db.Users.FirstOrDefaultAsync(x => x.Id == userId);
        if (u is null) return new(false, "Không tìm thấy khách hàng!");

        u.Locked = !u.Locked;
        await _db.SaveChangesAsync();
        return new(true, u.Locked ? $"Đã khóa tài khoản {u.TeamName}." : $"Đã mở khóa {u.TeamName}.", u);
    }
}
