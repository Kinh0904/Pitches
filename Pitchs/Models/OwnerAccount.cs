namespace FieldFootsApi.Models;

/// <summary>
/// Tài khoản Chủ sân (bảng OwnerAccounts).
/// </summary>
public class OwnerAccount
{
    public string Id { get; set; } = "OWN1";
    public string Username { get; set; } = "owner";
    public string Email { get; set; } = "owner@pitchpro.vn";
    public string FullName { get; set; } = "Nguyễn Hoàng Nam";
    public string Password { get; set; } = "123";
}
