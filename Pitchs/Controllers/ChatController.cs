using FieldFootsApi.Models;
using FieldFootsApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace FieldFootsApi.Controllers;

[ApiController]
[Route("api/chat")]
public class ChatController : ControllerBase
{
    private readonly ChatbotService _chat;

    public ChatController(ChatbotService chat)
    {
        _chat = chat;
    }

    [HttpPost]
    public async Task<IActionResult> TraLoiTinNhan([FromBody] ChatRequest req)
    {
        return Ok(await _chat.TraLoiTinNhanAsync(req));
    }
}
