using System.ComponentModel.DataAnnotations.Schema;

namespace FieldFootsApi.Models;

/// <summary>
/// Khung giờ thi đấu và đơn giá theo loại sân (bảng TimeSlots).
/// </summary>
public class TimeSlot
{
    public string Id { get; set; } = string.Empty;
    public string Start { get; set; } = string.Empty;
    public string End { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;
    public string Tier { get; set; } = "low";
    public string TierLabel { get; set; } = string.Empty;
    public List<string> PitchTypes { get; set; } = new() { "San5", "San7", "San11" };

    [Column("Prices_San5")]
    public decimal PricesSan5 { get; set; }

    [Column("Prices_San7")]
    public decimal PricesSan7 { get; set; }

    [Column("Prices_San11")]
    public decimal PricesSan11 { get; set; }
}
