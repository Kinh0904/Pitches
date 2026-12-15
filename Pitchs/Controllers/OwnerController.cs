using FieldFootsApi.Models;
using FieldFootsApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace FieldFootsApi.Controllers;

[ApiController]
[Route("api/owner")]
public class OwnerController : ControllerBase
{
    private readonly OwnerConfigService _owner;

    public OwnerController(OwnerConfigService owner)
    {
        _owner = owner;
    }

    [HttpGet("dashboard")]
    public async Task<IActionResult> LayThongKeDashboard() => Ok(await _owner.LayThongKeDashboardAsync());

    [HttpPut("policies")]
    public async Task<IActionResult> CapNhatChinhSach([FromBody] PolicyUpdateRequest req)
    {
        return Ok(await _owner.CapNhatChinhSachAsync(req));
    }

    [HttpPost("pitches/{pitchId}/toggle")]
    public async Task<IActionResult> BatTatSanBong(string pitchId)
    {
        var res = await _owner.BatTatSanBongAsync(pitchId);
        return res.Ok ? Ok(res) : NotFound(res);
    }

    // Quản lý Nhân sự (UC26)
    [HttpGet("staff")]
    public async Task<IActionResult> LayDanhSachNhanSu() => Ok(await _owner.LayDanhSachNhanSuAsync());

    [HttpPost("staff")]
    public async Task<IActionResult> ThemNhanSu([FromBody] StaffUpsertRequest req)
    {
        var res = await _owner.ThemNhanSuAsync(req);
        return res.Ok ? Ok(res) : BadRequest(res);
    }

    [HttpPut("staff/{id}")]
    public async Task<IActionResult> SuaNhanSu(string id, [FromBody] StaffUpsertRequest req)
    {
        var res = await _owner.SuaNhanSuAsync(id, req);
        return res.Ok ? Ok(res) : BadRequest(res);
    }

    [HttpDelete("staff/{id}")]
    public async Task<IActionResult> XoaNhanSu(string id)
    {
        var res = await _owner.XoaNhanSuAsync(id);
        return res.Ok ? Ok(res) : BadRequest(res);
    }

    // Quản lý Khung giờ & Giá (UC24)
    [HttpGet("timeslots")]
    public async Task<IActionResult> LayDanhSachKhungGio() => Ok(await _owner.LayDanhSachKhungGioAsync());

    [HttpPost("timeslots")]
    public async Task<IActionResult> ThemKhungGio([FromBody] TimeSlotUpsertRequest req)
    {
        var res = await _owner.ThemKhungGioAsync(req);
        return res.Ok ? Ok(res) : BadRequest(res);
    }

    [HttpPut("timeslots/{id}")]
    public async Task<IActionResult> SuaKhungGio(string id, [FromBody] TimeSlotUpsertRequest req)
    {
        var res = await _owner.SuaKhungGioAsync(id, req);
        return res.Ok ? Ok(res) : BadRequest(res);
    }

    [HttpDelete("timeslots/{id}")]
    public async Task<IActionResult> XoaKhungGio(string id)
    {
        var res = await _owner.XoaKhungGioAsync(id);
        return res.Ok ? Ok(res) : BadRequest(res);
    }

    // Quản lý Khách hàng & Chống bom sân (UC21)
    [HttpGet("customers")]
    public async Task<IActionResult> LayDanhSachKhachHang() => Ok(await _owner.LayDanhSachKhachHangAsync());

    [HttpPost("customers/{userId}/warn")]
    public async Task<IActionResult> CanhBaoBomSan(string userId)
    {
        var res = await _owner.CanhBaoBomSanAsync(userId);
        return res.Ok ? Ok(res) : NotFound(res);
    }

    [HttpPost("customers/{userId}/toggle-lock")]
    public async Task<IActionResult> KhoaHoacMoTaiKhoan(string userId)
    {
        var res = await _owner.KhoaHoacMoTaiKhoanAsync(userId);
        return res.Ok ? Ok(res) : NotFound(res);
    }
}
