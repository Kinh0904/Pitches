namespace FieldFootsApi.Models;

/// <summary>
/// Nhân sự vận hành / Admin (bảng StaffMembers).
/// </summary>
public class StaffMember
{
    public string Id { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string Password { get; set; } = "123";
    public bool Active { get; set; } = true;
}
