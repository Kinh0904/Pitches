using FieldFootsApi.Models;
using FieldFootsApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace FieldFootsApi.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly AuthService _auth;

    public AuthController(AuthService auth)
    {
        _auth = auth;
    }

    [HttpPost("login")]
    public async Task<IActionResult> DangNhap([FromBody] LoginRequest req)
    {
        var res = await _auth.DangNhapAsync(req);
        return res.Ok ? Ok(res) : Unauthorized(res);
    }

    [HttpPost("register")]
    public async Task<IActionResult> DangKyTaiKhoan([FromBody] RegisterRequest req)
    {
        var res = await _auth.DangKyTaiKhoanAsync(req);
        return res.Ok ? Ok(res) : BadRequest(res);
    }

    [HttpPost("forgot-password")]
    public async Task<IActionResult> QuenMatKhau([FromBody] ForgotPasswordRequest req)
    {
        var res = await _auth.QuenMatKhauAsync(req);
        return res.Ok ? Ok(res) : BadRequest(res);
    }

    [HttpPut("profile/{userId}")]
    public async Task<IActionResult> CapNhatHoSo(string userId, [FromBody] UpdateProfileRequest req)
    {
        var res = await _auth.CapNhatHoSoAsync(userId, req);
        return res.Ok ? Ok(res) : BadRequest(res);
    }
}
