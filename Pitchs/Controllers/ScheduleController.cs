using FieldFootsApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace FieldFootsApi.Controllers;

[ApiController]
[Route("api/schedule")]
public class ScheduleController : ControllerBase
{
    private readonly ScheduleService _schedule;

    public ScheduleController(ScheduleService schedule)
    {
        _schedule = schedule;
    }

    [HttpGet]
    public async Task<IActionResult> LayMaTranLichSan([FromQuery] string? date = null)
    {
        return Ok(await _schedule.LayMaTranLichSanAsync(date));
    }
}
