using FieldFootsApi.Models;
using FieldFootsApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace FieldFootsApi.Controllers;

[ApiController]
[Route("api/reviews")]
public class ReviewsController : ControllerBase
{
    private readonly ReviewService _reviews;

    public ReviewsController(ReviewService reviews)
    {
        _reviews = reviews;
    }

    [HttpGet]
    public async Task<IActionResult> LayDanhSachDanhGia([FromQuery] string? filter = null)
    {
        return Ok(await _reviews.LayDanhSachDanhGiaAsync(filter));
    }

    [HttpPost]
    public async Task<IActionResult> GuiDanhGia([FromBody] CreateReviewRequest req)
    {
        var res = await _reviews.GuiDanhGiaAsync(req);
        return res.Ok ? Ok(res) : BadRequest(res);
    }

    [HttpPost("{id}/reply")]
    public async Task<IActionResult> PhanHoiDanhGia(string id, [FromBody] ReviewReplyRequest req)
    {
        var res = await _reviews.PhanHoiDanhGiaAsync(id, req);
        return res.Ok ? Ok(res) : BadRequest(res);
    }
}
