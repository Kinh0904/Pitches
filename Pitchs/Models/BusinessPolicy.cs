namespace FieldFootsApi.Models;

/// <summary>
/// Bảng giá theo mức giờ của một loại sân.
/// </summary>
public class BangGiaMucGio
{
    public decimal Low { get; set; }
    public decimal Peak { get; set; }
    public decimal Gold { get; set; }
    public decimal Late { get; set; }
}

/// <summary>
/// Chính sách kinh doanh chung toàn khu sân (bảng BusinessPolicies).
/// </summary>
public class BusinessPolicy
{
    public int Id { get; set; }
    public int DepositPercent { get; set; } = 30;
    public int HoldMinutes { get; set; } = 15;
    public int RefundCutoffHours { get; set; } = 24;
    public int RecurringDiscountPercent { get; set; } = 10;
    public int WeekendSurchargePercent { get; set; } = 15;

    public Dictionary<string, BangGiaMucGio> Prices { get; set; } = new()
    {
        ["San5"] = new BangGiaMucGio { Low = 260000, Peak = 390000, Gold = 390000, Late = 330000 },
        ["San7"] = new BangGiaMucGio { Low = 520000, Peak = 740000, Gold = 740000, Late = 625000 },
        ["San11"] = new BangGiaMucGio { Low = 1100000, Peak = 1650000, Gold = 1650000, Late = 1350000 }
    };
}
