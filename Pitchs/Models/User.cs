namespace FieldFootsApi.Models;

/// <summary>
/// Khách hàng thành viên (bảng Users).
/// </summary>
public class User
{
    public string Id { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string TeamName { get; set; } = string.Empty;
    public string Password { get; set; } = "123";
    public int Warnings { get; set; }
    public bool Locked { get; set; }
}
