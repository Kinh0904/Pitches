namespace FieldFootsApi.Models;

/// <summary>
/// Dịch vụ đi kèm và tồn kho tại sân (bảng Services).
/// </summary>
public class Service
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Unit { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int Stock { get; set; }
    public bool Active { get; set; } = true;
}
