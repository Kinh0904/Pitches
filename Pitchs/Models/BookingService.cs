namespace FieldFootsApi.Models;

/// <summary>
/// Chi tiết dịch vụ đặt trước online hoặc phát sinh tại sân (bảng BookingServices).
/// </summary>
public class BookingService
{
    public int Id { get; set; }
    public string BookingId { get; set; } = string.Empty;
    public string ServiceId { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int Qty { get; set; }
    public string Source { get; set; } = "ONLINE";
}
