using FieldFootsApi.Models;
using FieldFootsApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace FieldFootsApi.Controllers;

[ApiController]
[Route("api/bookings")]
public class BookingsController : ControllerBase
{
    private readonly Services.BookingService _bookings;
    private readonly CheckoutService _checkout;

    public BookingsController(Services.BookingService bookings, CheckoutService checkout)
    {
        _bookings = bookings;
        _checkout = checkout;
    }

    [HttpGet]
    public async Task<IActionResult> LayDanhSachDon([FromQuery] string? userId = null, [FromQuery] string? date = null)
    {
        return Ok(await _bookings.LayDanhSachDonAsync(userId, date));
    }

    [HttpPost]
    public async Task<IActionResult> TaoDonKhachHang([FromBody] CreateBookingRequest req)
    {
        var res = await _bookings.TaoDonKhachHangAsync(req);
        return res.Ok ? Ok(res) : BadRequest(res);
    }

    [HttpPost("walk-in")]
    public async Task<IActionResult> TaoDonTaiQuay([FromBody] WalkInBookingRequest req)
    {
        var res = await _bookings.TaoDonTaiQuayAsync(req);
        return res.Ok ? Ok(res) : BadRequest(res);
    }

    [HttpPost("{id}/vietqr-webhook")]
    public async Task<IActionResult> XacNhanDatCocVietQr(string id)
    {
        var res = await _bookings.XacNhanDatCocVietQrAsync(id);
        return res.Ok ? Ok(res) : NotFound(res);
    }

    [HttpPost("{id}/cancel")]
    public async Task<IActionResult> GuiYeuCauHuySan(string id, [FromBody] CancelBookingRequest req)
    {
        var res = await _bookings.GuiYeuCauHuySanAsync(id, req);
        return res.Ok ? Ok(res) : NotFound(res);
    }

    [HttpPost("{id}/refund")]
    public async Task<IActionResult> DuyetHoanCoc(string id, [FromBody] RefundDecisionRequest req)
    {
        var res = await _bookings.DuyetHoanCocAsync(id, req);
        return res.Ok ? Ok(res) : NotFound(res);
    }

    [HttpPost("{id}/checkin")]
    public async Task<IActionResult> XacNhanCheckIn(string id)
    {
        var res = await _checkout.XacNhanCheckInAsync(id);
        return res.Ok ? Ok(res) : NotFound(res);
    }

    [HttpPost("{id}/extra-services")]
    public async Task<IActionResult> ThemDichVuPhatSinh(string id, [FromBody] ExtraServiceDeltaRequest req)
    {
        var res = await _checkout.ThemDichVuPhatSinhAsync(id, req.ServiceId);
        return res.Ok ? Ok(res) : BadRequest(res);
    }

    [HttpDelete("{id}/extra-services/{serviceId}")]
    public async Task<IActionResult> GiamDichVuPhatSinh(string id, string serviceId)
    {
        var res = await _checkout.GiamDichVuPhatSinhAsync(id, serviceId);
        return res.Ok ? Ok(res) : BadRequest(res);
    }

    [HttpGet("{id}/checkout-preview")]
    public async Task<IActionResult> XemTruocThanhToanCheckOut(string id)
    {
        var res = await _checkout.XemTruocThanhToanCheckOutAsync(id);
        return res.Ok ? Ok(res) : NotFound(res);
    }

    [HttpPost("{id}/checkout-confirm")]
    public async Task<IActionResult> XacNhanThanhToanCheckOut(string id, [FromBody] CheckoutPaymentRequest req)
    {
        var res = await _checkout.XacNhanThanhToanCheckOutAsync(id, req);
        return res.Ok ? Ok(res) : BadRequest(res);
    }

    [HttpPost("maintenance")]
    public async Task<IActionResult> KhoaSanBaoTri([FromBody] MaintenanceRequest req)
    {
        return Ok(await _bookings.KhoaSanBaoTriAsync(req));
    }

    [HttpDelete("maintenance/{mtId}")]
    public async Task<IActionResult> MoLaiSanBaoTri(string mtId)
    {
        var res = await _bookings.MoLaiSanBaoTriAsync(mtId);
        return res.Ok ? Ok(res) : NotFound(res);
    }
}
