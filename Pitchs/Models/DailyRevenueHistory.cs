namespace FieldFootsApi.Models;

/// <summary>
/// Lịch sử doanh thu 7 ngày cho Dashboard Chủ sân (bảng DailyRevenueHistory).
/// </summary>
public class DailyRevenueHistory
{
    public int Id { get; set; }
    public string Day { get; set; } = string.Empty;
    public decimal Recurring { get; set; }
    public decimal Single { get; set; }
    public decimal Service { get; set; }
}
