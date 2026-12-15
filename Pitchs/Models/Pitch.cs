namespace FieldFootsApi.Models;

/// <summary>
/// Sân bóng trong khu vận động (bảng Pitches).
/// </summary>
public class Pitch
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = "San5";
    public string TypeLabel { get; set; } = string.Empty;
    public string Surface { get; set; } = string.Empty;
    public bool IsMerged { get; set; }
    public List<string> MergedFrom { get; set; } = new();
    public bool Active { get; set; } = true;
    public double Rating { get; set; } = 5.0;
    public int ReviewCount { get; set; }
}
