using FieldFootsApi.Data;
using FieldFootsApi.Models;
using Microsoft.EntityFrameworkCore;

namespace FieldFootsApi.Services;

public record TrangThaiOKhungGio(
    string PitchId,
    string SlotId,
    string Status,
    decimal Price,
    bool Applicable,
    string? CustomerName,
    long? HoldExpiresAt,
    string? MaintenanceReason);

/// <summary>
/// Tính toán ma trận lịch trống 5 trạng thái và đơn giá sân theo khung giờ / cuối tuần.
/// </summary>
public class ScheduleService
{
    private readonly AppDbContext _db;
    private static readonly string[] TrangThaiDangGiuHoacDat = { "HOLDING", "CONFIRMED", "RECURRING", "PLAYING" };

    public ScheduleService(AppDbContext db)
    {
        _db = db;
    }

    public static bool KiemTraCuoiTuan(string dateStr)
    {
        if (DateOnly.TryParse(dateStr, out var d))
            return d.DayOfWeek is DayOfWeek.Saturday or DayOfWeek.Sunday;
        return false;
    }

    public static bool KiemTraKhungGioApDungChoSan(TimeSlot slot, Pitch pitch)
    {
        if (slot.PitchTypes.Count == 0) return true;
        return slot.PitchTypes.Contains(pitch.Type);
    }

    public static decimal TinhGiaKhungGio(BusinessPolicy policy, Pitch pitch, TimeSlot slot, string dateStr)
    {
        decimal basePrice = pitch.Type switch
        {
            "San5" => slot.PricesSan5 > 0 ? slot.PricesSan5 : LayGiaTheoChinhSach(policy, "San5", slot.Tier),
            "San7" => slot.PricesSan7 > 0 ? slot.PricesSan7 : LayGiaTheoChinhSach(policy, "San7", slot.Tier),
            "San11" => slot.PricesSan11 > 0 ? slot.PricesSan11 : LayGiaTheoChinhSach(policy, "San11", slot.Tier),
            _ => 350000
        };

        if (KiemTraCuoiTuan(dateStr))
        {
            basePrice = Math.Round(basePrice * (1m + policy.WeekendSurchargePercent / 100m) / 1000m) * 1000m;
        }
        return basePrice;
    }

    private static decimal LayGiaTheoChinhSach(BusinessPolicy policy, string pitchType, string tier)
    {
        if (!policy.Prices.TryGetValue(pitchType, out var table)) return 350000;
        return tier switch
        {
            "low" => table.Low,
            "peak" => table.Peak,
            "gold" => table.Gold,
            "late" => table.Late,
            _ => table.Low
        };
    }

    public static TrangThaiOKhungGio KiemTraTrangThaiO(
        BusinessPolicy policy,
        List<Booking> bookingsNgay,
        List<Maintenance> maintNgay,
        string dateStr,
        Pitch pitch,
        TimeSlot slot)
    {
        var apDung = KiemTraKhungGioApDungChoSan(slot, pitch);
        var price = apDung ? TinhGiaKhungGio(policy, pitch, slot, dateStr) : 0;

        if (!apDung)
            return new(pitch.Id, slot.Id, "UNAVAILABLE", 0, false, null, null, null);

        var maint = maintNgay.FirstOrDefault(m =>
            m.Date == dateStr && m.PitchId == pitch.Id && m.SlotIds.Contains(slot.Id));
        if (maint is not null)
            return new(pitch.Id, slot.Id, "MAINTENANCE", price, true, null, null, maint.Reason);

        var bk = bookingsNgay.FirstOrDefault(b =>
            b.Date == dateStr && b.PitchId == pitch.Id && b.SlotId == slot.Id &&
            TrangThaiDangGiuHoacDat.Contains(b.Status));
        if (bk is not null)
        {
            var st = bk.Status == "HOLDING" ? "HOLDING" : "BOOKED";
            return new(pitch.Id, slot.Id, st, price, true, bk.CustomerName, bk.HoldExpiresAt, null);
        }

        return new(pitch.Id, slot.Id, "FREE", price, true, null, null, null);
    }

    /// <summary>
    /// Lấy toàn bộ ma trận lịch trống của 11 sân theo ngày.
    /// </summary>
    public async Task<object> LayMaTranLichSanAsync(string? dateStr)
    {
        var targetDate = string.IsNullOrWhiteSpace(dateStr) ? DbInitializer.NgayMacDinh : dateStr.Trim();
        var policy = await _db.BusinessPolicies.FirstOrDefaultAsync() ?? new BusinessPolicy();
        var pitches = await _db.Pitches.Where(p => p.Active).OrderBy(p => p.Id).ToListAsync();
        var slots = await _db.TimeSlots.OrderBy(s => s.Start).ToListAsync();
        var bookingsNgay = await _db.Bookings.Where(b => b.Date == targetDate).ToListAsync();
        var maintNgay = await _db.Maintenances.Where(m => m.Date == targetDate).ToListAsync();

        var cells = new List<TrangThaiOKhungGio>();
        foreach (var p in pitches)
        {
            foreach (var s in slots)
            {
                cells.Add(KiemTraTrangThaiO(policy, bookingsNgay, maintNgay, targetDate, p, s));
            }
        }

        return new
        {
            date = targetDate,
            dates = DbInitializer.NgayTrongTuan,
            pitches,
            timeSlots = slots,
            policies = policy,
            cells
        };
    }
}
