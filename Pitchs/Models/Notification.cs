namespace FieldFootsApi.Models;

/// <summary>
/// Thông báo hệ thống gửi người dùng (bảng Notifications).
/// </summary>
public class Notification
{
    public string Id { get; set; } = string.Empty;
    public string Target { get; set; } = "CUSTOMER";
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Time { get; set; } = string.Empty;
    public bool Read { get; set; }
}
