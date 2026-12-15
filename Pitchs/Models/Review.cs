namespace FieldFootsApi.Models;

/// <summary>
/// Đánh giá chất lượng sân của khách và phản hồi từ Quản lý (bảng Reviews).
/// </summary>
public class Review
{
    public string Id { get; set; } = string.Empty;
    public string BookingId { get; set; } = string.Empty;
    public string PitchId { get; set; } = string.Empty;
    public string UserName { get; set; } = string.Empty;
    public int Stars { get; set; } = 5;
    public string Comment { get; set; } = string.Empty;
    public string CreatedAt { get; set; } = string.Empty;
    public string Reply { get; set; } = string.Empty;
    public string RepliedBy { get; set; } = string.Empty;
    public string RepliedAt { get; set; } = string.Empty;
}
