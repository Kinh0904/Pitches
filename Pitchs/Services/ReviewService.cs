using FieldFootsApi.Data;
using FieldFootsApi.Models;
using Microsoft.EntityFrameworkCore;

namespace FieldFootsApi.Services;

/// <summary>
/// Quản lý đánh giá chất lượng sân của khách hàng và phản hồi của Admin (UC13).
/// </summary>
public class ReviewService
{
    private readonly AppDbContext _db;

    public ReviewService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<Review>> LayDanhSachDanhGiaAsync(string? filter = null)
    {
        var all = await _db.Reviews.OrderByDescending(r => r.CreatedAt).ToListAsync();
        return all.Where(r => filter?.ToUpperInvariant() switch
        {
            "UNREPLIED" => string.IsNullOrWhiteSpace(r.Reply),
            "REPLIED" => !string.IsNullOrWhiteSpace(r.Reply),
            _ => true
        }).ToList();
    }

    public async Task<KetQuaXuLy<Review>> GuiDanhGiaAsync(CreateReviewRequest req)
    {
        var bk = await _db.Bookings.FirstOrDefaultAsync(b => b.Id == req.BookingId);
        if (bk is null) return new(false, "Không tìm thấy đơn để đánh giá!");

        bk.Rated = true;
        var stars = Math.Clamp(req.Stars, 1, 5);
        var rv = new Review
        {
            Id = "RV-" + DateTimeOffset.UtcNow.ToUnixTimeMilliseconds(),
            BookingId = bk.Id,
            PitchId = bk.PitchId,
            UserName = bk.CustomerName,
            Stars = stars,
            Comment = req.Comment.Trim(),
            CreatedAt = DateTime.Now.ToString("dd/MM/yyyy")
        };
        await _db.Reviews.AddAsync(rv);

        var pitch = await _db.Pitches.FirstOrDefaultAsync(p => p.Id == bk.PitchId);
        if (pitch is not null)
        {
            pitch.Rating = Math.Round((pitch.Rating * pitch.ReviewCount + stars) / (pitch.ReviewCount + 1), 1);
            pitch.ReviewCount += 1;
        }

        await _db.SaveChangesAsync();
        return new(true, "Cảm ơn bạn đã gửi đánh giá sân (UC13).", rv);
    }

    public async Task<KetQuaXuLy<Review>> PhanHoiDanhGiaAsync(string reviewId, ReviewReplyRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Reply))
            return new(false, "Vui lòng nhập nội dung phản hồi!");

        var rv = await _db.Reviews.FirstOrDefaultAsync(r => r.Id == reviewId);
        if (rv is null) return new(false, "Không tìm thấy đánh giá!");

        var by = string.IsNullOrWhiteSpace(req.RepliedBy) ? "Quản lý (Admin)" : req.RepliedBy.Trim();
        rv.Reply = req.Reply.Trim();
        rv.RepliedBy = by;
        rv.RepliedAt = DateTime.Now.ToString("dd/MM/yyyy HH:mm");

        await _db.Notifications.AddAsync(new Notification
        {
            Id = "NF-" + DateTimeOffset.UtcNow.ToUnixTimeMilliseconds(),
            Target = "CUSTOMER",
            Title = $"Quản lý đã phản hồi đánh giá sân {rv.PitchId}",
            Message = $"{by}: \"{rv.Reply}\"",
            Time = DateTime.Now.ToString("HH:mm"),
            Read = false
        });

        await _db.SaveChangesAsync();
        return new(true, "Đã gửi phản hồi đánh giá khách hàng.", rv);
    }
}
