namespace Pitchs.Models
{
    public class BookingService
    {
        private int bookingServiceID { get; set; }
        private String bookingID { get; set; } = String.Empty;
        private String serviceID { get; set; } = String.Empty;
        private String name { get; set; } = String.Empty;
        private decimal price { get; set; }
        private int qty { get; set; }
        private String source { get; set; } = String.Empty;
    }
}
