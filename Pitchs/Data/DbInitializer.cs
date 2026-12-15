using FieldFootsApi.Models;
using Microsoft.EntityFrameworkCore;

namespace FieldFootsApi.Data;

/// <summary>
/// Khởi tạo dữ liệu mẫu ban đầu vào SQL Server khi database chưa có dữ liệu.
/// </summary>
public static class DbInitializer
{
    public const string NgayMacDinh = "2026-12-13";

    public static readonly List<object> NgayTrongTuan = new()
    {
        new { date = "2026-12-13", dayLabel = "Thứ Bảy", shortDate = "13/12/2026", isWeekend = true },
        new { date = "2026-12-14", dayLabel = "Chủ Nhật", shortDate = "14/12/2026", isWeekend = true },
        new { date = "2026-12-15", dayLabel = "Thứ Hai", shortDate = "15/12/2026", isWeekend = false },
        new { date = "2026-12-16", dayLabel = "Thứ Ba", shortDate = "16/12/2026", isWeekend = false },
        new { date = "2026-12-17", dayLabel = "Thứ Tư", shortDate = "17/12/2026", isWeekend = false }
    };

    /// <summary>
    /// Nạp đầy đủ dữ liệu mẫu cho 13 bảng SQL Server nếu bảng Pitches đang trống.
    /// </summary>
    public static async Task KhoiTaoDuLieuMauAsync(AppDbContext db)
    {
        if (await db.Pitches.AnyAsync()) return;

        var hanGiuCho = DateTimeOffset.UtcNow.AddMinutes(9).AddSeconds(15).ToUnixTimeMilliseconds();

        await db.OwnerAccounts.AddAsync(new OwnerAccount());

        await db.StaffMembers.AddRangeAsync(
            new StaffMember { Id = "ADM1", Username = "admin", Email = "admin@pitchpro.vn", FullName = "Trần Quốc Bảo", Role = "Điều phối Ca Tối", Password = "123", Active = true },
            new StaffMember { Id = "ADM2", Username = "vy.admin", Email = "vy@pitchpro.vn", FullName = "Nguyễn Thảo Vy", Role = "Thu ngân & Kho dịch vụ", Password = "123", Active = true },
            new StaffMember { Id = "ADM3", Username = "hung.admin", Email = "hung@pitchpro.vn", FullName = "Phạm Quang Hùng", Role = "Điều phối Cuối tuần", Password = "123", Active = true }
        );

        await db.Users.AddRangeAsync(
            new User { Id = "U_CUST_1", Username = "khach", Name = "Lê Minh Khôi", Phone = "0918224689", Email = "khach@pitchpro.vn", TeamName = "FC Phủi Sài Gòn", Password = "123", Warnings = 0, Locked = false },
            new User { Id = "U_CUST_2", Username = "tuanfc", Name = "Nguyễn Minh Tuấn", Phone = "0903881456", Email = "tuan.nguyen@gmail.com", TeamName = "Bách Khoa FC", Password = "123", Warnings = 1, Locked = false },
            new User { Id = "U_CUST_3", Username = "namfc", Name = "Trần Văn Nam", Phone = "0977112233", Email = "nam.tran@gmail.com", TeamName = "Sài Gòn United", Password = "123", Warnings = 2, Locked = false },
            new User { Id = "WALKIN", Username = "walkin", Name = "Khách tại quầy", Phone = "0900000000", Email = "walkin@pitchpro.vn", TeamName = "Khách Walk-in", Password = "123", Warnings = 0, Locked = false }
        );

        await db.BusinessPolicies.AddAsync(new BusinessPolicy());

        await db.Pitches.AddRangeAsync(
            new Pitch { Id = "S5-1", Name = "Sân 5 - Số 1", Type = "San5", TypeLabel = "Sân 5 người", Surface = "Cỏ nhân tạo FIFA 50mm • Khu Sân 5", Active = true, Rating = 4.9, ReviewCount = 28 },
            new Pitch { Id = "S5-2", Name = "Sân 5 - Số 2", Type = "San5", TypeLabel = "Sân 5 người", Surface = "Cỏ nhân tạo FIFA 50mm • Khu Sân 5", Active = true, Rating = 4.8, ReviewCount = 21 },
            new Pitch { Id = "S5-3", Name = "Sân 5 - Số 3", Type = "San5", TypeLabel = "Sân 5 người", Surface = "Cỏ nhân tạo FIFA 50mm • Khu Sân 5", Active = true, Rating = 4.8, ReviewCount = 19 },
            new Pitch { Id = "S5-4", Name = "Sân 5 - Số 4", Type = "San5", TypeLabel = "Sân 5 người", Surface = "Gần khu vực căng tin • Khu Sân 5", Active = true, Rating = 4.7, ReviewCount = 22 },
            new Pitch { Id = "S5-5", Name = "Sân 5 - Số 5", Type = "San5", TypeLabel = "Sân 5 người", Surface = "Có lưới chắn nóc • Khu Sân 5", Active = true, Rating = 4.7, ReviewCount = 16 },
            new Pitch { Id = "S5-6", Name = "Sân 5 - Số 6", Type = "San5", TypeLabel = "Sân 5 người", Surface = "Có lưới chắn nóc • Khu Sân 5", Active = true, Rating = 4.6, ReviewCount = 14 },
            new Pitch { Id = "S7-1", Name = "Sân 7 - Số 1", Type = "San7", TypeLabel = "Sân 7 người", Surface = "Sân 7 độc lập chuẩn thi đấu • Cỏ Monofilament", Active = true, Rating = 5.0, ReviewCount = 42 },
            new Pitch { Id = "S7-2", Name = "Sân 7 - Số 2", Type = "San7", TypeLabel = "Sân 7 người", Surface = "Sân 7 độc lập • Đèn LED pha 400W", Active = true, Rating = 4.9, ReviewCount = 31 },
            new Pitch { Id = "S7-3", Name = "Sân 7 - Số 3", Type = "San7", TypeLabel = "Sân 7 người", Surface = "Sân 7 độc lập • Gần khán đài B", Active = true, Rating = 4.8, ReviewCount = 25 },
            new Pitch { Id = "S11-1", Name = "Sân 11 - Số 1", Type = "San11", TypeLabel = "Sân 11 người", Surface = "Sân 11 tiêu chuẩn FIFA Quality Pro • Khán đài A", Active = true, Rating = 5.0, ReviewCount = 18 },
            new Pitch { Id = "S11-2", Name = "Sân 11 - Số 2", Type = "San11", TypeLabel = "Sân 11 người", Surface = "Sân 11 độc lập • Hệ thống thoát nước chuẩn", Active = true, Rating = 4.9, ReviewCount = 12 }
        );

        await db.TimeSlots.AddRangeAsync(
            new TimeSlot { Id = "S1", Start = "16:00", End = "17:30", Label = "16:00 – 17:30", Tier = "low", TierLabel = "Thấp điểm", PitchTypes = new() { "San5", "San7", "San11" }, PricesSan5 = 260000, PricesSan7 = 520000, PricesSan11 = 1100000 },
            new TimeSlot { Id = "S2", Start = "17:30", End = "19:00", Label = "17:30 – 19:00", Tier = "peak", TierLabel = "Cao điểm 1", PitchTypes = new() { "San5", "San7", "San11" }, PricesSan5 = 390000, PricesSan7 = 740000, PricesSan11 = 1650000 },
            new TimeSlot { Id = "S3", Start = "19:00", End = "20:30", Label = "19:00 – 20:30", Tier = "gold", TierLabel = "Giờ vàng", PitchTypes = new() { "San5", "San7", "San11" }, PricesSan5 = 390000, PricesSan7 = 740000, PricesSan11 = 1650000 },
            new TimeSlot { Id = "S4", Start = "20:30", End = "22:00", Label = "20:30 – 22:00", Tier = "late", TierLabel = "Tối muộn", PitchTypes = new() { "San5", "San7", "San11" }, PricesSan5 = 330000, PricesSan7 = 625000, PricesSan11 = 1350000 }
        );

        await db.Services.AddRangeAsync(
            new Service { Id = "SV1", Name = "Bóng thi đấu chuẩn FIFA", Unit = "quả/trận", Price = 50000, Stock = 14, Active = true },
            new Service { Id = "SV2", Name = "Bộ 14 Áo Pitch phân đội", Unit = "bộ/trận", Price = 70000, Stock = 10, Active = true },
            new Service { Id = "SV3", Name = "Thùng nước suối & điện giải lạnh", Unit = "thùng", Price = 120000, Stock = 22, Active = true },
            new Service { Id = "SV4", Name = "Nước điện giải Revive lạnh", Unit = "chai", Price = 15000, Stock = 48, Active = true },
            new Service { Id = "SV5", Name = "Thùng đá lạnh & 15 ly nhựa", Unit = "thùng", Price = 20000, Stock = 30, Active = true },
            new Service { Id = "SV6", Name = "Thuê Trọng tài điều khiển trận", Unit = "trận", Price = 200000, Stock = 4, Active = true },
            new Service { Id = "SV7", Name = "Thuê Giày đinh TF đủ size", Unit = "đôi/trận", Price = 40000, Stock = 20, Active = true },
            new Service { Id = "SV8", Name = "Găng tay thủ môn chuyên dụng", Unit = "đôi/trận", Price = 35000, Stock = 12, Active = true },
            new Service { Id = "SV9", Name = "Băng keo thể thao & Bình xịt lạnh", Unit = "bộ", Price = 45000, Stock = 25, Active = true },
            new Service { Id = "SV10", Name = "Quay Highlight / Livestream trận đấu", Unit = "trận", Price = 350000, Stock = 3, Active = true }
        );

        await db.Bookings.AddRangeAsync(
            new Booking { Id = "BK-2038", UserId = "U_CUST_1", CustomerName = "FC Phủi Sài Gòn", CustomerPhone = "0918224689", PitchId = "S5-4", Date = "2026-12-13", SlotId = "S1", Type = "SINGLE", Status = "PLAYING", PitchPrice = 300000, DepositAmount = 110000, TotalAmount = 465000, CheckedInAt = "16:02", Notes = "Đã check-in, khách gọi thêm nước tại sân" },
            new Booking { Id = "BK-2044", UserId = "U_CUST_2", CustomerName = "Nguyễn Minh Tuấn", CustomerPhone = "0903881456", PitchId = "S5-4", Date = "2026-12-13", SlotId = "S2", Type = "SINGLE", Status = "CONFIRMED", PitchPrice = 450000, DepositAmount = 135000, TotalAmount = 450000, Notes = "Đặt qua điện thoại, chờ khách đến nhận sân (UC15)" },
            new Booking { Id = "BK-2030", UserId = "U_CUST_2", CustomerName = "Bách Khoa FC", CustomerPhone = "0903881456", PitchId = "S5-1", Date = "2026-12-13", SlotId = "S2", Type = "RECURRING", Status = "RECURRING", PitchPrice = 450000, DiscountAmount = 45000, DepositAmount = 136500, TotalAmount = 455000, Notes = "Hợp đồng định kỳ T7 hàng tuần" },
            new Booking { Id = "BK-2046", UserId = "U_CUST_3", CustomerName = "Sài Gòn United", CustomerPhone = "0977112233", PitchId = "S5-2", Date = "2026-12-13", SlotId = "S2", Type = "SINGLE", Status = "HOLDING", PitchPrice = 450000, DepositAmount = 135000, TotalAmount = 450000, HoldExpiresAt = hanGiuCho, Notes = "Đang giữ chỗ chờ quét VietQR" },
            new Booking { Id = "BK-2042", UserId = "U_CUST_1", CustomerName = "FC Phủi Sài Gòn", CustomerPhone = "0918224689", PitchId = "S5-5", Date = "2026-12-13", SlotId = "S4", Type = "SINGLE", Status = "CONFIRMED", PitchPrice = 380000, DepositAmount = 150000, TotalAmount = 500000, Notes = "Đã cọc VietQR thành công" },
            new Booking { Id = "BK-2048", UserId = "U_CUST_3", CustomerName = "FC Doanh Nhân", CustomerPhone = "0988776655", PitchId = "S11-1", Date = "2026-12-13", SlotId = "S3", Type = "SINGLE", Status = "CONFIRMED", PitchPrice = 1898000, DepositAmount = 629400, TotalAmount = 2098000, Notes = "Giải giao hữu 11 người (Đã cọc 30%)" },
            new Booking { Id = "BK-2025", UserId = "U_CUST_1", CustomerName = "FC Phủi Sài Gòn", CustomerPhone = "0918224689", PitchId = "S7-1", Date = "2026-12-12", SlotId = "S3", Type = "SINGLE", Status = "COMPLETED", PitchPrice = 850000, DepositAmount = 255000, TotalAmount = 990000, PaidFinal = 735000, CheckedInAt = "19:00", CheckedOutAt = "20:32", PaymentMethod = "CASH", Rated = false, Notes = "Đã tất toán tại quầy, chờ khách đánh giá sân (UC13)" },
            new Booking { Id = "BK-2041", UserId = "U_CUST_1", CustomerName = "Anh Lê Hoàng", CustomerPhone = "0909555111", PitchId = "S5-6", Date = "2026-12-13", SlotId = "S3", Type = "SINGLE", Status = "CANCEL_REQUESTED", PitchPrice = 450000, DepositAmount = 150000, TotalAmount = 450000, CancelReason = "Sự cố đèn pha Sân 5 - Số 6 (UC18 - Lỗi cơ sở)", HoursBeforeMatch = 2, EligibleRefund = true, RefundAmount = 150000, RefundStatus = "PENDING", Notes = "Khóa bảo trì đèn pha - ưu tiên hoàn 100% cọc" },
            new Booking { Id = "BK-2035", UserId = "U_CUST_2", CustomerName = "FC Thiên Long", CustomerPhone = "0933444555", PitchId = "S7-2", Date = "2026-12-15", SlotId = "S3", Type = "SINGLE", Status = "CANCEL_REQUESTED", PitchPrice = 740000, DepositAmount = 222000, TotalAmount = 740000, CancelReason = "Đội bận lịch công ty (Báo trước 48h >= 24h)", HoursBeforeMatch = 48, EligibleRefund = true, RefundAmount = 222000, RefundStatus = "PENDING", Notes = "Khách gửi yêu cầu hủy hợp lệ qua UC12" },
            new Booking { Id = "BK-2010", UserId = "U_CUST_1", CustomerName = "FC Phủi Sài Gòn", CustomerPhone = "0918224689", PitchId = "S7-1", Date = "2026-12-11", SlotId = "S3", Type = "SINGLE", Status = "COMPLETED", PitchPrice = 740000, DepositAmount = 222000, TotalAmount = 740000, PaidFinal = 518000, CheckedInAt = "19:00", CheckedOutAt = "20:30", PaymentMethod = "QR", Rated = true, Notes = "Trận đã hoàn tất & đánh giá 5 sao" },
            new Booking { Id = "BK-2012", UserId = "U_CUST_2", CustomerName = "Bách Khoa FC", CustomerPhone = "0903881456", PitchId = "S5-1", Date = "2026-12-10", SlotId = "S2", Type = "SINGLE", Status = "COMPLETED", PitchPrice = 390000, DepositAmount = 117000, TotalAmount = 390000, PaidFinal = 273000, CheckedInAt = "17:30", CheckedOutAt = "19:00", PaymentMethod = "CASH", Rated = true, Notes = "Trận đã hoàn tất & đánh giá 5 sao" },
            new Booking { Id = "BK-2018", UserId = "U_CUST_3", CustomerName = "FC Doanh Nhân", CustomerPhone = "0988776655", PitchId = "S11-1", Date = "2026-12-11", SlotId = "S3", Type = "SINGLE", Status = "COMPLETED", PitchPrice = 1650000, DepositAmount = 495000, TotalAmount = 1650000, PaidFinal = 1155000, CheckedInAt = "19:00", CheckedOutAt = "20:30", PaymentMethod = "QR", Rated = true, Notes = "Trận đã hoàn tất & đánh giá 4 sao" }
        );

        await db.BookingServices.AddRangeAsync(
            new BookingService { BookingId = "BK-2038", ServiceId = "SV2", Name = "Bộ 14 Áo Pitch phân đội", Price = 70000, Qty = 1, Source = "ONLINE" },
            new BookingService { BookingId = "BK-2038", ServiceId = "SV4", Name = "Nước điện giải Revive lạnh", Price = 15000, Qty = 5, Source = "EXTRA" },
            new BookingService { BookingId = "BK-2038", ServiceId = "SV5", Name = "Thùng đá lạnh & 15 ly nhựa", Price = 20000, Qty = 1, Source = "EXTRA" },
            new BookingService { BookingId = "BK-2030", ServiceId = "SV1", Name = "Bóng thi đấu chuẩn FIFA", Price = 50000, Qty = 1, Source = "ONLINE" },
            new BookingService { BookingId = "BK-2042", ServiceId = "SV3", Name = "Thùng nước suối & điện giải lạnh", Price = 120000, Qty = 1, Source = "ONLINE" },
            new BookingService { BookingId = "BK-2048", ServiceId = "SV6", Name = "Thuê Trọng tài điều khiển trận", Price = 200000, Qty = 1, Source = "ONLINE" },
            new BookingService { BookingId = "BK-2025", ServiceId = "SV1", Name = "Bóng thi đấu chuẩn FIFA", Price = 50000, Qty = 1, Source = "ONLINE" },
            new BookingService { BookingId = "BK-2025", ServiceId = "SV4", Name = "Nước điện giải Revive lạnh", Price = 15000, Qty = 6, Source = "EXTRA" }
        );

        await db.Maintenances.AddAsync(new Maintenance
        {
            Id = "MT-01", PitchId = "S5-6", Date = "2026-12-13", SlotIds = new() { "S2", "S3", "S4" }, Reason = "Bảo trì tụ điện cột đèn pha số 2"
        });

        await db.Reviews.AddRangeAsync(
            new Review { Id = "RV-1", BookingId = "BK-2010", PitchId = "S7-1", UserName = "FC Phủi Sài Gòn", Stars = 5, Comment = "Mặt cỏ êm, đèn sáng rõ, Sân 7 - Số 1 rộng rãi đá cực đã.", CreatedAt = "11/12/2026", Reply = "Cảm ơn anh em FC Phủi Sài Gòn đã tin tưởng! Sân 7 - Số 1 luôn được bảo dưỡng hạt cao su hàng tuần ạ.", RepliedBy = "Trần Quốc Bảo (Admin)", RepliedAt = "11/12/2026 10:15" },
            new Review { Id = "RV-2", BookingId = "BK-2012", PitchId = "S5-1", UserName = "Bách Khoa FC", Stars = 5, Comment = "Nhân viên hỗ trợ check-in nhanh, nước uống ướp lạnh sẵn.", CreatedAt = "12/12/2026" },
            new Review { Id = "RV-3", BookingId = "BK-2018", PitchId = "S11-1", UserName = "FC Doanh Nhân", Stars = 4, Comment = "Sân 11 rộng đẹp nhưng khu vực gửi xe giờ cao điểm hơi đông, mong sân bổ sung thêm nhân viên điều xe.", CreatedAt = "13/12/2026" }
        );

        await db.Notifications.AddRangeAsync(
            new Notification { Id = "NF-1", Target = "CUSTOMER", Title = "Nhắc lịch thi đấu hôm nay (UC22)", Message = "Sân 5 - Số 5 khung 20:30–22:00 sẽ bắt đầu sau 2 giờ nữa.", Time = "14:15", Read = false },
            new Notification { Id = "NF-2", Target = "CUSTOMER", Title = "Xác nhận đặt cọc thành công #BK-2042", Message = "Payment Gateway đã ghi nhận 150.000đ tiền cọc cho Sân 5 - Số 5 (13/12).", Time = "13:40", Read = false }
        );

        await db.DailyRevenueHistory.AddRangeAsync(
            new DailyRevenueHistory { Day = "T2 (07/12)", Recurring = 4800000, Single = 1200000, Service = 800000 },
            new DailyRevenueHistory { Day = "T3 (08/12)", Recurring = 5600000, Single = 1600000, Service = 1000000 },
            new DailyRevenueHistory { Day = "T4 (09/12)", Recurring = 5400000, Single = 1550000, Service = 950000 },
            new DailyRevenueHistory { Day = "T5 (10/12)", Recurring = 5900000, Single = 1650000, Service = 1050000 },
            new DailyRevenueHistory { Day = "T6 (11/12)", Recurring = 6200000, Single = 2000000, Service = 1200000 },
            new DailyRevenueHistory { Day = "T7 (12/12)", Recurring = 6900000, Single = 3100000, Service = 1500000 },
            new DailyRevenueHistory { Day = "CN (13/12)", Recurring = 6500000, Single = 2900000, Service = 1400000 }
        );

        await db.SaveChangesAsync();
    }
}
