using FieldFootsApi.Models;
using FieldFootsApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace FieldFootsApi.Controllers;

[ApiController]
[Route("api/xml")]
public class XmlController : ControllerBase
{
    private readonly XmlEngineService _xml;

    public XmlController(XmlEngineService xml)
    {
        _xml = xml;
    }

    [HttpGet("config")]
    public async Task<IActionResult> TaoXmlCauHinh()
    {
        return Content(await _xml.TaoXmlCauHinhAsync(), "application/xml; charset=utf-8");
    }

    [HttpPost("validate")]
    public IActionResult KiemTraXsdCauHinh([FromBody] XmlValidateRequest req)
    {
        var (hopLe, danhSachLoi) = _xml.KiemTraXsdCauHinh(req.XmlContent);
        return Ok(new { valid = hopLe, errors = danhSachLoi });
    }

    [HttpPost("config/import")]
    public async Task<IActionResult> NhapXmlCauHinh([FromBody] XmlValidateRequest req)
    {
        var result = await _xml.NhapXmlCauHinhAsync(req.XmlContent);
        return result.Ok ? Ok(result) : BadRequest(result);
    }

    [HttpGet("schedule")]
    public async Task<IActionResult> TaoXmlLichSan([FromQuery] string? date = null)
    {
        return Content(await _xml.TaoXmlLichSanAsync(date), "application/xml; charset=utf-8");
    }

    [HttpPost("xpath")]
    public async Task<IActionResult> TruyVanXPathLichSan([FromBody] XPathQueryRequest req)
    {
        var (ok, count, items, error) = await _xml.TruyVanXPathLichSanAsync(req.Date, req.XPath);
        return ok ? Ok(new { ok, count, items }) : BadRequest(new { ok, error });
    }

    [HttpGet("invoice/{bookingId}")]
    public async Task<IActionResult> TaoXmlHoaDon(string bookingId)
    {
        var xml = await _xml.TaoXmlHoaDonAsync(bookingId);
        return xml is null ? NotFound() : Content(xml, "application/xml; charset=utf-8");
    }

    [HttpGet("invoice/{bookingId}/html")]
    public async Task<IActionResult> BienDoiHoaDonXslt(string bookingId)
    {
        var html = await _xml.BienDoiHoaDonXsltAsync(bookingId);
        return html is null ? NotFound() : Content(html, "text/html; charset=utf-8");
    }

    [HttpGet("revenue-report")]
    public async Task<IActionResult> TaoXmlBaoCaoDoanhThu()
    {

        return Content(await _xml.TaoXmlBaoCaoDoanhThuAsync(), "application/xml; charset=utf-8");

    }
}
