namespace Pitchs.Models
{
    public class DailyRevenueHistory
    {
        private int dailyRevenueHistoryID { get; set; }
        private String day { get; set; } = String.Empty;
        private decimal recurring { get; set; }
        private decimal single { get; set; }
        private decimal service { get; set; }
    }
}
