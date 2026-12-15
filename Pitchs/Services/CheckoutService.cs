using FieldFootsApi.Data;
using FieldFootsApi.Models;
using Microsoft.EntityFrameworkCore;

namespace FieldFootsApi.Services;

/// <summary>
/// Xử lý Check-in nhận sân, cộng/trừ dịch vụ phát sinh tại quầy và tất toán Check-out (UC15–17).
/// </summary>
public class CheckoutService
{
    private readonly AppDbContext _db;

    public CheckoutService(AppDbContext db)
    {
        _db = db;
    }

    /// <summary>
    /// Xác nhận Check-in cho khách nhận sân (UC15).
    /// </summary>
    public async Task<KetQuaXuLy<Booking>> XacNhanCheckInAsync(string bookingId)
    {
        var bk = await _db.Bookings.FirstOrDefaultAsync(b => b.Id == bookingId);
        if (bk is null) return new(false, "Không tìm thấy đơn đặt sân!");

        bk.Status = "PLAYING";
        bk.CheckedInAt = DateTime.Now.ToString("HH:mm");
        await _db.SaveChangesAsync();
        await NapChiTietDichVuDonAsync(bk);
        return new(true, $"Đã xác nhận Check-in #{bookingId} (UC15).", bk);
    }

    /// <summary>
    /// Thêm 1 đơn vị dịch vụ phát sinh tại sân và trừ tồn kho (UC17).
    /// </summary>
    public async Task<KetQuaXuLy<Booking>> ThemDichVuPhatSinhAsync(string bookingId, string serviceId)
    {
        var sv = await _db.Services.FirstOrDefaultAsync(s => s.Id == serviceId);
        if (sv is null || !sv.Active || sv.Stock <= 0)
            return new(false, "Dịch vụ không khả dụng hoặc đã hết tồn kho!");

        var bk = await _db.Bookings.FirstOrDefaultAsync(b => b.Id == bookingId);
        if (bk is null) return new(false, "Không tìm thấy phiếu Check-out!");

        sv.Stock -= 1;
        var item = await _db.BookingServices.FirstOrDefaultAsync(x =>
            x.BookingId == bk.Id && x.ServiceId == serviceId && x.Source == "EXTRA");
        if (item is not null)
        {
            item.Qty += 1;
        }
        else
        {
            await _db.BookingServices.AddAsync(new Models.BookingService
            {
                BookingId = bk.Id,
                ServiceId = sv.Id,
                Name = sv.Name,
                Price = sv.Price,
                Qty = 1,
                Source = "EXTRA"
            });
        }

        await _db.SaveChangesAsync();
        await TinhLaiTongTienDonAsync(bk);
        await _db.SaveChangesAsync();
        await NapChiTietDichVuDonAsync(bk);
        return new(true, $"Đã thêm {sv.Name} vào hóa đơn #{bk.Id}.", bk);
    }

    /// <summary>
    /// Giảm bớt 1 đơn vị dịch vụ phát sinh tại sân và hoàn lại kho.
    /// </summary>
    public async Task<KetQuaXuLy<Booking>> GiamDichVuPhatSinhAsync(string bookingId, string serviceId)
    {
        var bk = await _db.Bookings.FirstOrDefaultAsync(b => b.Id == bookingId);
        if (bk is null) return new(false, "Không tìm thấy đơn!");

        var item = await _db.BookingServices.FirstOrDefaultAsync(x =>
            x.BookingId == bk.Id && x.ServiceId == serviceId && x.Source == "EXTRA");
        if (item is null) return new(false, "Dịch vụ không có trong phiếu!");

        item.Qty -= 1;
        var sv = await _db.Services.FirstOrDefaultAsync(s => s.Id == serviceId);
        if (sv is not null) sv.Stock += 1;
        if (item.Qty <= 0) _db.BookingServices.Remove(item);

        await _db.SaveChangesAsync();
        await TinhLaiTongTienDonAsync(bk);
        await _db.SaveChangesAsync();
        await NapChiTietDichVuDonAsync(bk);
        return new(true, "Đã cập nhật dịch vụ phát sinh.", bk);
    }

    /// <summary>
    /// Bước 1 Check-out: Xem trước số tiền cần thu (KHÔNG làm đổi trạng thái PLAYING của đơn).
    /// </summary>
    public async Task<KetQuaXuLy<object>> XemTruocThanhToanCheckOutAsync(string bookingId)
    {
        var bk = await _db.Bookings.FirstOrDefaultAsync(b => b.Id == bookingId);
        if (bk is null) return new(false, "Không tìm thấy đơn!");

        await NapChiTietDichVuDonAsync(bk);
        var conPhaiThu = Math.Max(0, bk.TotalAmount - bk.DepositAmount);
        return new(true, "Xem trước thông tin thanh toán (chưa tất toán).", new
        {
            booking = bk,
            dueAmount = conPhaiThu
        });
    }

    /// <summary>
    /// Bước 2 Check-out: Chỉ chuyển trạng thái COMPLETED khi nhân viên bấm "Thanh toán thành công".
    /// </summary>
    public async Task<KetQuaXuLy<Booking>> XacNhanThanhToanCheckOutAsync(string bookingId, CheckoutPaymentRequest req)
    {
        var bk = await _db.Bookings.FirstOrDefaultAsync(b => b.Id == bookingId);
        if (bk is null) return new(false, "Không tìm thấy đơn!");

        var method = string.IsNullOrWhiteSpace(req.Method) ? "CASH" : req.Method.Trim().ToUpperInvariant();
        await TinhLaiTongTienDonAsync(bk);
        bk.Status = "COMPLETED";
        bk.PaidFinal = Math.Max(0, bk.TotalAmount - bk.DepositAmount);
        bk.CheckedOutAt = DateTime.Now.ToString("HH:mm");
        bk.PaymentMethod = method;
        bk.Notes = $"Đã tất toán ({method}) & xuất hóa đơn XML/XSLT";

        await _db.SaveChangesAsync();
        await NapChiTietDichVuDonAsync(bk);
        return new(true, $"Thanh toán thành công đơn #{bk.Id}!", bk);
    }

    private async Task TinhLaiTongTienDonAsync(Booking bk)
    {
        var lines = await _db.BookingServices.Where(x => x.BookingId == bk.Id).ToListAsync();
        var srvSum = lines.Sum(x => x.Price * x.Qty);
        bk.TotalAmount = Math.Max(0, bk.PitchPrice - bk.DiscountAmount + srvSum);
    }

    private async Task NapChiTietDichVuDonAsync(Booking bk)
    {
        var lines = await _db.BookingServices.Where(x => x.BookingId == bk.Id).ToListAsync();
        bk.DichVuOnline = lines.Where(x => x.Source == "ONLINE").ToList();
        bk.DichVuPhatSinh = lines.Where(x => x.Source == "EXTRA").ToList();
    }
}
