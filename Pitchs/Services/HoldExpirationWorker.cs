using FieldFootsApi.Data;
using Microsoft.EntityFrameworkCore;

namespace FieldFootsApi.Services;

/// <summary>
/// Tác vụ chạy ngầm định kỳ quét và tự động hủy các đơn HOLDING hết hạn giữ chỗ trong SQL Server (UC10).
/// </summary>
public class HoldExpirationWorker : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<HoldExpirationWorker> _logger;

    public HoldExpirationWorker(IServiceScopeFactory scopeFactory, ILogger<HoldExpirationWorker> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await QuetVaHuyDonGiuChoHetHanAsync(stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogDebug(ex, "HoldExpirationWorker bỏ qua chu kỳ quét khi chưa kết nối được SQL Server.");
            }

            await Task.Delay(TimeSpan.FromSeconds(15), stoppingToken);
        }
    }

    private async Task QuetVaHuyDonGiuChoHetHanAsync(CancellationToken stoppingToken)
    {
        using var scope = _scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        var nowMs = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
        var overdue = await db.Bookings
            .Where(b => b.Status == "HOLDING" && b.HoldExpiresAt != null && b.HoldExpiresAt <= nowMs)
            .ToListAsync(stoppingToken);

        if (overdue.Count == 0) return;

        var policy = await db.BusinessPolicies.FirstOrDefaultAsync(stoppingToken);
        var holdMins = policy?.HoldMinutes ?? 15;

        foreach (var b in overdue)
        {
            b.Status = "EXPIRED";
            b.HoldExpiresAt = null;
            b.Notes = $"Hết hạn giữ chỗ {holdMins} phút — Worker tự hủy (UC10)";
        }

        await db.SaveChangesAsync(stoppingToken);
        _logger.LogInformation("HoldExpirationWorker đã hủy {Count} đơn giữ chỗ quá hạn.", overdue.Count);
    }
}
