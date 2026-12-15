using FieldFootsApi.Data;
using FieldFootsApi.Models;
using Microsoft.EntityFrameworkCore;

namespace FieldFootsApi.Services;

/// <summary>
/// Bot Chat trợ lý cho Khách hàng & Quản lý (truy vấn trực tiếp SQL Server).
/// </summary>
public class ChatbotService
{
    private readonly AppDbContext _db;

    public ChatbotService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<object> TraLoiTinNhanAsync(ChatRequest req)
    {
        var role = (req.Role ?? "customer").Trim().ToLowerInvariant();
        var q = (req.Message ?? string.Empty).Trim().ToLowerInvariant();
        var dateStr = string.IsNullOrWhiteSpace(req.ActiveDate) ? DbInitializer.NgayMacDinh : req.ActiveDate.Trim();

        string reply;
        try
        {
            var pol = await _db.BusinessPolicies.FirstOrDefaultAsync() ?? new BusinessPolicy();

            if (role == "admin")
            {
                if (q.Contains("vận hành") || q.Contains("hôm nay") || q.Contains("tóm tắt") || q.Contains("lịch"))
                {
                    var playing = await _db.Bookings.CountAsync(b => b.Date == dateStr && b.Status == "PLAYING");
                    var confirmed = await _db.Bookings.CountAsync(b => b.Date == dateStr && (b.Status == "CONFIRMED" || b.Status == "RECURRING"));
                    var holding = await _db.Bookings.CountAsync(b => b.Date == dateStr && b.Status == "HOLDING");
                    var maint = await _db.Maintenances.CountAsync(m => m.Date == dateStr);
                    reply = $"📊 Tình hình ngày {dateStr}:\n• Đang thi đấu: {playing} sân\n• Đã đặt / Chờ check-in: {confirmed} đơn\n• Đang giữ chỗ chờ VietQR: {holding} đơn\n• Sân bảo trì: {maint} sân";
                }
                else if (q.Contains("hoàn cọc") || q.Contains("hủy") || q.Contains("uc20"))
                {
                    var reqs = await _db.Bookings.Where(b => b.Status == "CANCEL_REQUESTED").ToListAsync();
                    reply = reqs.Count == 0
                        ? "✓ Hiện không có đơn nào chờ duyệt hoàn cọc."
                        : $"💸 Có {reqs.Count} đơn chờ duyệt hoàn cọc (UC20):\n" +
                          string.Join("\n", reqs.Select(r => $"• #{r.Id} ({r.PitchId} - {r.CustomerName}): {(r.EligibleRefund ? r.DepositAmount : 0):N0}đ"));
                }
                else if (q.Contains("kho") || q.Contains("dịch vụ") || q.Contains("sắp hết"))
                {
                    var totalSrv = await _db.Services.CountAsync();
                    var low = await _db.Services.Where(s => s.Stock <= 12).ToListAsync();
                    reply = $"🥤 Tổng số dịch vụ: {totalSrv} món.\n" +
                            (low.Count > 0
                                ? "⚠ Sắp hết kho (<=12):\n" + string.Join("\n", low.Select(s => $"• {s.Name}: Còn {s.Stock} {s.Unit}"))
                                : "✓ Tất cả dịch vụ đều đủ tồn kho.");
                }
                else if (q.Contains("đánh giá") || q.Contains("phản hồi"))
                {
                    var allRev = await _db.Reviews.ToListAsync();
                    var unrep = allRev.Where(r => string.IsNullOrWhiteSpace(r.Reply)).ToList();
                    reply = $"⭐ Tổng {allRev.Count} đánh giá ({unrep.Count} chưa phản hồi):\n" +
                            (unrep.Count > 0
                                ? string.Join("\n", unrep.Select(r => $"• {r.UserName} ({r.PitchId} - {r.Stars}★): \"{r.Comment}\""))
                                : "✓ Đã phản hồi tất cả đánh giá!");
                }
                else if (q.Contains("bom") || q.Contains("cảnh báo"))
                {
                    var flagged = await _db.Users.Where(u => u.Warnings > 0 || u.Locked).ToListAsync();
                    reply = flagged.Count > 0
                        ? "🚫 Khách có cảnh báo bom sân (UC21):\n" + string.Join("\n", flagged.Select(u => $"• {u.TeamName}: {u.Warnings} cảnh báo{(u.Locked ? " [ĐANG KHÓA]" : "")}"))
                        : "✓ Chưa có khách nào bị cảnh báo.";
                }
                else
                {
                    reply = "🤖 Trợ lý Admin FieldFoots API: Hãy hỏi về vận hành hôm nay, hoàn cọc UC20, tồn kho dịch vụ, đánh giá chưa phản hồi hoặc cảnh báo bom sân.";
                }
            }
            else
            {
                if (q.Contains("trống") || q.Contains("sân nào") || q.Contains("còn sân"))
                {
                    var pitches = await _db.Pitches.Where(x => x.Active).ToListAsync();
                    var slots = await _db.TimeSlots.ToListAsync();
                    var bks = await _db.Bookings.Where(b => b.Date == dateStr).ToListAsync();
                    var mnts = await _db.Maintenances.Where(m => m.Date == dateStr).ToListAsync();

                    var c5 = 0; var c7 = 0; var c11 = 0;
                    foreach (var p in pitches)
                    {
                        foreach (var s in slots)
                        {
                            if (!ScheduleService.KiemTraKhungGioApDungChoSan(s, p)) continue;
                            if (ScheduleService.KiemTraTrangThaiO(pol, bks, mnts, dateStr, p, s).Status == "FREE")
                            {
                                if (p.Type == "San5") c5++;
                                else if (p.Type == "San7") c7++;
                                else if (p.Type == "San11") c11++;
                            }
                        }
                    }
                    reply = $"🏟️ Lượt TRỐNG ngày {dateStr}:\n• Sân 5 người (6 sân): còn {c5} lượt\n• Sân 7 người (3 sân): còn {c7} lượt\n• Sân 11 người (2 sân): còn {c11} lượt";
                }
                else if (q.Contains("giá") || q.Contains("bao nhiêu") || q.Contains("tiền"))
                {
                    reply = $"💰 Bảng giá cơ bản (cuối tuần +{pol.WeekendSurchargePercent}%):\n• Sân 5: {pol.Prices["San5"].Low:N0}đ – {pol.Prices["San5"].Gold:N0}đ/trận\n• Sân 7: {pol.Prices["San7"].Low:N0}đ – {pol.Prices["San7"].Gold:N0}đ/trận\n• Sân 11: {pol.Prices["San11"].Low:N0}đ – {pol.Prices["San11"].Gold:N0}đ/trận\nĐặt cố định tháng giảm {pol.RecurringDiscountPercent}%!";
                }
                else if (q.Contains("cọc") || q.Contains("hoàn") || q.Contains("hủy") || q.Contains("giữ chỗ"))
                {
                    reply = $"🔒 Chính sách Cọc & Hoàn tiền:\n• Cọc tối thiểu: {pol.DepositPercent}%\n• Giữ slot VietQR: {pol.HoldMinutes} phút\n• Báo hủy trước {pol.RefundCutoffHours}h (hoặc lỗi sân): Hoàn 100% cọc.";
                }
                else if (q.Contains("dịch vụ") || q.Contains("nước") || q.Contains("bóng") || q.Contains("trọng tài"))
                {
                    var activeSrv = await _db.Services.Where(s => s.Active).ToListAsync();
                    reply = $"🥤 Hiện có {activeSrv.Count} dịch vụ đi kèm:\n" +
                            string.Join("\n", activeSrv.Take(6).Select(s => $"• {s.Name}: {s.Price:N0}đ/{s.Unit}"));
                }
                else if (q.Contains("định kỳ") || q.Contains("cố định") || q.Contains("tháng"))
                {
                    reply = $"📅 Đặt cố định tháng (UC07) được giảm {pol.RecurringDiscountPercent}% tiền sân khi đặt theo tuần/tháng/quý.";
                }
                else
                {
                    reply = "🤖 Trợ lý Đặt sân FieldFoots API: Hỏi tôi về sân trống hôm nay, bảng giá 5/7/11, chính sách cọc hoàn tiền hoặc dịch vụ đi kèm nhé!";
                }
            }
        }
        catch (Exception)
        {
            reply = "⚠️ Backend chưa kết nối được SQL Server (FieldFootsDb). Vui lòng bật SQL Server và chạy script FieldFoots_Database_Seed.sql để Bot Chat đọc dữ liệu trực tiếp.";
        }

        return new
        {
            sender = "bot",
            source = "ASP.NET Core Web API (/api/chat)",
            reply,
            time = DateTime.Now.ToString("HH:mm")
        };
    }
}
