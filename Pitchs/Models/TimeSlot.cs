namespace Pitchs.Models
{
    public class TimeSlot
    {
        private String timeSlotID { get; set; } = String.Empty;
        private String start { get; set; } = String.Empty;
        private String end { get; set; } = String.Empty;
        private String label { get; set; } = String.Empty;
        private String tier { get; set; } = String.Empty;
        private String tierLabel { get; set; } = String.Empty;
        private String pitchTypes { get; set; } = String.Empty;
        private decimal pricesSan5 { get; set; }
        private decimal pricesSan7 { get; set; }
        private decimal pricesSan11 { get; set; }
    }
}
