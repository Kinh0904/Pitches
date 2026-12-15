namespace FieldFootsApi.Models;

/// <summary>
/// Lịch khóa bảo trì sân (bảng Maintenances).
/// </summary>
public class Maintenance
{
    public string Id { get; set; } = string.Empty;
    public string PitchId { get; set; } = string.Empty;
    public string Date { get; set; } = string.Empty;
    public List<string> SlotIds { get; set; } = new();
    public string Reason { get; set; } = string.Empty;
}
