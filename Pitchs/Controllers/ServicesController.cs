using FieldFootsApi.Models;
using FieldFootsApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace FieldFootsApi.Controllers;

[ApiController]
[Route("api/services")]
public class ServicesController : ControllerBase
{
    private readonly ServiceInventoryService _services;

    public ServicesController(ServiceInventoryService services)
    {
        _services = services;
    }

    [HttpGet]
    public async Task<IActionResult> LayDanhSachDichVu([FromQuery] bool onlyActive = false)
    {
        return Ok(await _services.LayDanhSachDichVuAsync(onlyActive));
    }

    [HttpPost]
    public async Task<IActionResult> ThemDichVu([FromBody] ServiceUpsertRequest req)
    {
        var res = await _services.ThemDichVuAsync(req);
        return res.Ok ? Ok(res) : BadRequest(res);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> SuaDichVu(string id, [FromBody] ServiceUpsertRequest req)
    {
        var res = await _services.SuaDichVuAsync(id, req);
        return res.Ok ? Ok(res) : BadRequest(res);
    }

    [HttpPost("{id}/restock")]
    public async Task<IActionResult> NhapThemKho(string id, [FromBody] RestockRequest req)
    {
        var res = await _services.NhapThemKhoAsync(id, req.Qty);
        return res.Ok ? Ok(res) : NotFound(res);
    }

    [HttpPost("{id}/toggle")]
    public async Task<IActionResult> BatTatDichVu(string id)
    {
        var res = await _services.BatTatDichVuAsync(id);
        return res.Ok ? Ok(res) : NotFound(res);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> XoaDichVu(string id)
    {
        var res = await _services.XoaDichVuAsync(id);
        return res.Ok ? Ok(res) : NotFound(res);
    }
}
