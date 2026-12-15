using FieldFootsApi.Data;
using FieldFootsApi.Models;
using Microsoft.EntityFrameworkCore;

namespace FieldFootsApi.Services;

/// <summary>
/// Xử lý đặt sân lẻ/định kỳ, giữ chỗ, xác nhận cọc VietQR, hủy/hoàn cọc và bảo trì sân.
/// </summary>
public class BookingService
{
    private readonly AppDbContext _db;

    public BookingService(AppDbContext db)
    {
        _db = db;
    }

    /// <summary>
    /// Lấy danh sách đơn đặt sân (có thể lọc theo người dùng hoặc ngày đá).
    /// </summary>
    public async Task<List<Booking>> LayDanhSachDonAsync(string? userId = null, string? date = null)
    {
        var query = _db.Bookings.AsQueryable();
        if (!string.IsNullOrWhiteSpace(userId)) query = query.Where(b => b.UserId == userId);
        if (!string.IsNullOrWhiteSpace(date)) query = query.Where(b => b.Date == date);

        var bookings = await query.ToListAsync();
        var ids = bookings.Select(b => b.Id).ToList();
        var allSrv = await _db.BookingServices.Where(bs => ids.Contains(bs.BookingId)).ToListAsync();

        foreach (var b in bookings)
        {
            b.DichVuOnline = allSrv.Where(x => x.BookingId == b.Id && x.Source == "ONLINE").ToList();
            b.DichVuPhatSinh = allSrv.Where(x => x.BookingId == b.Id && x.Source == "EXTRA").ToList();
        }
        return bookings;
    }

    /// <summary>
    /// Tạo đơn đặt sân lẻ (UC06) hoặc định kỳ (UC07) kèm giữ chỗ tạm.
    /// </summary>
    public async Task<KetQuaXuLy<List<Booking>>> TaoDonKhachHangAsync(CreateBookingRequest req)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == req.UserId);
        if (user is null) return new(false, "Không tìm thấy tài khoản khách hàng!");
        if (user.Locked) return new(false, "Tài khoản đang bị khóa do vi phạm bom sân (UC21)!");

        var pitch = await _db.Pitches.FirstOrDefaultAsync(p => p.Id == req.PitchId && p.Active);
        var slot = await _db.TimeSlots.FirstOrDefaultAsync(s => s.Id == req.SlotId);
        if (pitch is null || slot is null) return new(false, "Sân hoặc khung giờ không hợp lệ!");
        if (!ScheduleService.KiemTraKhungGioApDungChoSan(slot, pitch))
            return new(false, "Khung giờ này không áp dụng cho loại sân đã chọn!");

        var policy = await _db.BusinessPolicies.FirstOrDefaultAsync() ?? new BusinessPolicy();
        var sessions = req.Dates.Count > 0 ? req.Dates : new List<string> { DbInitializer.NgayMacDinh };

        var bookingsLienQuan = await _db.Bookings
            .Where(b => b.PitchId == pitch.Id && b.SlotId == slot.Id && sessions.Contains(b.Date))
            .ToListAsync();
        var maintLienQuan = await _db.Maintenances
            .Where(m => m.PitchId == pitch.Id && sessions.Contains(m.Date))
            .ToListAsync();

        decimal pitchSubtotal = 0;
        foreach (var dt in sessions)
        {
            var st = ScheduleService.KiemTraTrangThaiO(policy, bookingsLienQuan, maintLienQuan, dt, pitch, slot);
            if (st.Status != "FREE")
                return new(false, $"Khung giờ {dt} trên {pitch.Name} không còn trống ({st.Status})!");
            pitchSubtotal += ScheduleService.TinhGiaKhungGio(policy, pitch, slot, dt);
        }

        var isRecurring = req.Mode.Equals("RECURRING", StringComparison.OrdinalIgnoreCase);
        var discount = isRecurring
            ? Math.Round(pitchSubtotal * policy.RecurringDiscountPercent / 100m)
            : 0m;

        var chosenServices = new List<Models.BookingService>();
        decimal srvPerMatch = 0;
        if (req.ServiceQty is not null)
        {
            var dsDichVu = await _db.Services.Where(s => s.Active).ToListAsync();
            foreach (var kv in req.ServiceQty)
            {
                if (kv.Value <= 0) continue;
                var sv = dsDichVu.FirstOrDefault(s => s.Id == kv.Key);
                if (sv is null) continue;
                srvPerMatch += sv.Price * kv.Value;
                chosenServices.Add(new Models.BookingService
                {
                    ServiceId = sv.Id,
                    Name = sv.Name,
                    Price = sv.Price,
                    Qty = kv.Value,
                    Source = "ONLINE"
                });
            }
        }

        var total = Math.Max(0, pitchSubtotal - discount + srvPerMatch * sessions.Count);
        var dep = req.PayOption.Equals("FULL", StringComparison.OrdinalIgnoreCase)
            ? total
            : Math.Round(total * policy.DepositPercent / 100m);

        var holdExp = DateTimeOffset.UtcNow.AddMinutes(policy.HoldMinutes).ToUnixTimeMilliseconds();
        var primaryId = "BK-" + Random.Shared.Next(3000, 9000);
        var created = new List<Booking>();
        var lineItemsToAdd = new List<Models.BookingService>();

        for (var k = 0; k < sessions.Count; k++)
        {
            var isMain = k == 0;
            var bkId = isMain ? primaryId : $"{primaryId}-{k + 1}";
            var onlineList = isMain
                ? chosenServices.Select(c => new Models.BookingService
                {
                    BookingId = bkId,
                    ServiceId = c.ServiceId,
                    Name = c.Name,
                    Price = c.Price,
                    Qty = c.Qty,
                    Source = "ONLINE"
                }).ToList()
                : new List<Models.BookingService>();

            var b = new Booking
            {
                Id = bkId,
                UserId = user.Id,
                CustomerName = user.TeamName,
                CustomerPhone = user.Phone,
                PitchId = pitch.Id,
                Date = sessions[k],
                SlotId = slot.Id,
                Type = isRecurring ? "RECURRING" : "SINGLE",
                Status = "HOLDING",
                PitchPrice = ScheduleService.TinhGiaKhungGio(policy, pitch, slot, sessions[k]),
                DiscountAmount = isMain ? discount : 0,
                DichVuOnline = onlineList,
                TotalAmount = isMain ? total : 0,
                DepositAmount = isMain ? dep : 0,
                HoldExpiresAt = holdExp,
                Notes = isRecurring ? $"Hợp đồng định kỳ ({sessions.Count} buổi)" : "Đặt trận lẻ trực tuyến"
            };
            created.Add(b);
            lineItemsToAdd.AddRange(onlineList);
        }

        await _db.Bookings.AddRangeAsync(created);
        if (lineItemsToAdd.Count > 0) await _db.BookingServices.AddRangeAsync(lineItemsToAdd);
        await _db.SaveChangesAsync();

        return new(true, $"Đã tạo đơn giữ chỗ #{primaryId}.", created);
    }

    /// <summary>
    /// Xác nhận webhook thanh toán cọc VietQR thành công (UC09).
    /// </summary>
    public async Task<KetQuaXuLy<Booking>> XacNhanDatCocVietQrAsync(string bookingId)
    {
        var list = await _db.Bookings
            .Where(b => b.Id == bookingId || b.Id.StartsWith(bookingId + "-"))
            .ToListAsync();

        Booking? target = null;
        foreach (var b in list)
        {
            b.Status = b.Type == "RECURRING" ? "RECURRING" : "CONFIRMED";
            b.HoldExpiresAt = null;
            if (b.Id == bookingId) target = b;
        }
        if (target is null) return new(false, $"Không tìm thấy đơn #{bookingId}!");

        await _db.Notifications.AddAsync(new Notification
        {
            Id = "NF-" + DateTimeOffset.UtcNow.ToUnixTimeMilliseconds(),
            Target = "CUSTOMER",
            Title = $"Đặt sân thành công #{target.Id}",
            Message = $"Đã nhận {target.DepositAmount:N0}đ cho {target.PitchId} ({target.Date}).",
            Time = DateTime.Now.ToString("HH:mm"),
            Read = false
        });
        await _db.SaveChangesAsync();

        return new(true, $"Thanh toán cọc thành công đơn #{target.Id}.", target);
    }

    /// <summary>
    /// Admin tạo đơn đặt hộ tại quầy / qua điện thoại (UC14).
    /// </summary>
    public async Task<KetQuaXuLy<Booking>> TaoDonTaiQuayAsync(WalkInBookingRequest req)
    {
        var dateStr = string.IsNullOrWhiteSpace(req.Date) ? DbInitializer.NgayMacDinh : req.Date.Trim();
        var pitch = await _db.Pitches.FirstOrDefaultAsync(p => p.Id == req.PitchId && p.Active);
        var slot = await _db.TimeSlots.FirstOrDefaultAsync(s => s.Id == req.SlotId);
        if (pitch is null || slot is null) return new(false, "Sân hoặc khung giờ không tồn tại!");

        var policy = await _db.BusinessPolicies.FirstOrDefaultAsync() ?? new BusinessPolicy();
        var bookingsNgay = await _db.Bookings.Where(b => b.Date == dateStr && b.PitchId == pitch.Id).ToListAsync();
        var maintNgay = await _db.Maintenances.Where(m => m.Date == dateStr && m.PitchId == pitch.Id).ToListAsync();

        var st = ScheduleService.KiemTraTrangThaiO(policy, bookingsNgay, maintNgay, dateStr, pitch, slot);
        if (st.Status != "FREE") return new(false, $"Khung giờ hiện không trống ({st.Status})!");

        var price = ScheduleService.TinhGiaKhungGio(policy, pitch, slot, dateStr);
        var newId = "BK-" + Random.Shared.Next(4000, 9000);
        var bk = new Booking
        {
            Id = newId,
            UserId = "WALKIN",
            CustomerName = string.IsNullOrWhiteSpace(req.CustomerName) ? "Khách Walk-in Quầy" : req.CustomerName.Trim(),
            CustomerPhone = string.IsNullOrWhiteSpace(req.CustomerPhone) ? "0900000000" : req.CustomerPhone.Trim(),
            PitchId = pitch.Id,
            Date = dateStr,
            SlotId = slot.Id,
            Type = "SINGLE",
            Status = "CONFIRMED",
            PitchPrice = price,
            TotalAmount = price,
            Notes = "Admin tạo đơn tại quầy (UC14)"
        };

        await _db.Bookings.AddAsync(bk);
        await _db.SaveChangesAsync();
        return new(true, $"Đã tạo đơn tại quầy #{newId} (UC14).", bk);
    }

    /// <summary>
    /// Khách gửi yêu cầu hủy / đổi lịch (UC12).
    /// </summary>
    public async Task<KetQuaXuLy<Booking>> GuiYeuCauHuySanAsync(string bookingId, CancelBookingRequest req)
    {
        var bk = await _db.Bookings.FirstOrDefaultAsync(b => b.Id == bookingId);
        if (bk is null) return new(false, "Không tìm thấy đơn!");

        var policy = await _db.BusinessPolicies.FirstOrDefaultAsync() ?? new BusinessPolicy();
        bk.Status = "CANCEL_REQUESTED";
        bk.HoursBeforeMatch = req.HoursBeforeMatch;
        bk.EligibleRefund = req.HoursBeforeMatch >= policy.RefundCutoffHours;
        bk.RefundAmount = bk.EligibleRefund ? bk.DepositAmount : 0;
        bk.RefundStatus = "PENDING";
        bk.CancelReason = $"{(string.IsNullOrWhiteSpace(req.Reason) ? "Khách yêu cầu hủy" : req.Reason.Trim())} (Báo trước {req.HoursBeforeMatch}h)";
        bk.Notes = "Đã gửi yêu cầu hủy qua UC12, chờ Admin xử lý UC20";

        await _db.SaveChangesAsync();
        return new(true, $"Đã gửi yêu cầu hủy đơn #{bookingId}.", bk);
    }

    /// <summary>
    /// Admin duyệt hoàn cọc hoặc từ chối hoàn cọc (UC20).
    /// </summary>
    public async Task<KetQuaXuLy<Booking>> DuyetHoanCocAsync(string bookingId, RefundDecisionRequest req)
    {
        var bk = await _db.Bookings.FirstOrDefaultAsync(b => b.Id == bookingId);
        if (bk is null) return new(false, "Không tìm thấy đơn!");

        if (req.Approve)
        {
            var method = string.IsNullOrWhiteSpace(req.Method) ? "GATEWAY" : req.Method.Trim();
            bk.Status = "CANCELLED_REFUNDED";
            bk.RefundMethod = method;
            bk.RefundStatus = "DONE";
            bk.RefundAmount = bk.DepositAmount;
            await _db.Notifications.AddAsync(new Notification
            {
                Id = "NF-" + DateTimeOffset.UtcNow.ToUnixTimeMilliseconds(),
                Target = "CUSTOMER",
                Title = $"Hoàn tiền cọc thành công #{bk.Id}",
                Message = $"Số tiền {bk.DepositAmount:N0}đ đã được hoàn qua {method}.",
                Time = DateTime.Now.ToString("HH:mm"),
                Read = false
            });
            await _db.SaveChangesAsync();
            return new(true, $"Đã hoàn cọc #{bk.Id} qua {method}.", bk);
        }

        bk.Status = "CANCELLED_FORFEIT";
        bk.RefundStatus = "REJECTED";
        bk.RefundAmount = 0;
        await _db.SaveChangesAsync();
        return new(true, $"Đã từ chối hoàn cọc #{bk.Id} theo chính sách.", bk);
    }

    /// <summary>
    /// Khóa sân bảo trì đột xuất & chuyển các đơn bị ảnh hưởng sang hoàn cọc 100% (UC18).
    /// </summary>
    public async Task<KetQuaXuLy<Maintenance>> KhoaSanBaoTriAsync(MaintenanceRequest req)
    {
        var dateStr = string.IsNullOrWhiteSpace(req.Date) ? DbInitializer.NgayMacDinh : req.Date.Trim();
        var reason = string.IsNullOrWhiteSpace(req.Reason) ? "Bảo trì khẩn cấp (UC18)" : req.Reason.Trim();
        var mt = new Maintenance
        {
            Id = "MT-" + DateTimeOffset.UtcNow.ToUnixTimeMilliseconds(),
            PitchId = req.PitchId,
            Date = dateStr,
            SlotIds = new() { req.SlotId },
            Reason = reason
        };
        await _db.Maintenances.AddAsync(mt);

        var affectedBookings = await _db.Bookings.Where(x =>
            x.Date == dateStr && x.PitchId == req.PitchId && x.SlotId == req.SlotId &&
            (x.Status == "CONFIRMED" || x.Status == "RECURRING" || x.Status == "HOLDING")).ToListAsync();

        foreach (var b in affectedBookings)
        {
            b.Status = "CANCEL_REQUESTED";
            b.EligibleRefund = true;
            b.RefundAmount = b.DepositAmount;
            b.RefundStatus = "PENDING";
            b.CancelReason = $"Khóa bảo trì đột xuất: {reason} (UC18 - Lỗi cơ sở)";
            b.HoldExpiresAt = null;
            await _db.Notifications.AddAsync(new Notification
            {
                Id = "NF-" + DateTimeOffset.UtcNow.ToUnixTimeMilliseconds() + Random.Shared.Next(10, 99),
                Target = "CUSTOMER",
                Title = $"Thông báo Bảo trì sân #{b.Id} (UC18)",
                Message = $"Sân {req.PitchId} gặp sự cố. Đơn được ưu tiên hoàn 100% cọc.",
                Time = DateTime.Now.ToString("HH:mm"),
                Read = false
            });
        }

        await _db.SaveChangesAsync();
        return new(true, $"Đã khóa bảo trì {req.PitchId} ({req.SlotId}). {affectedBookings.Count} đơn bị ảnh hưởng chuyển Hoàn cọc 100%.", mt);
    }

    /// <summary>
    /// Mở lại lịch sân sau khi bảo trì xong.
    /// </summary>
    public async Task<KetQuaXuLy<object>> MoLaiSanBaoTriAsync(string mtId)
    {
        var mt = await _db.Maintenances.FirstOrDefaultAsync(m => m.Id == mtId);
        if (mt is null) return new(false, "Không tìm thấy lịch bảo trì!");
        _db.Maintenances.Remove(mt);
        await _db.SaveChangesAsync();
        return new(true, "Đã mở lại lịch sân.");
    }
}
