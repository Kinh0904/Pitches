namespace Pitchs.Models
{
    public class BusinessPolicy
    {
        private int businessPolicyID { get; set; }
        private int depositPercent { get; set; }
        private int holdMinutes { get; set; }
        private int refundCutoffHours { get; set; }
        private int recurringDiscountPercent { get; set; }
        private int weekendSurchargePercent { get; set; }
        private String prices { get; set; } = String.Empty;
    }
}
