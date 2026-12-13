namespace Pitchs.Models
{
    public class Review
    {
        private String reviewID { get; set; } = String.Empty;
        private String bookingID { get; set; } = String.Empty;
        private String pitchID { get; set; } = String.Empty;
        private String userName { get; set; } = String.Empty;
        private int stars { get; set; }
        private String comment { get; set; } = String.Empty;
        private String createdAt { get; set; } = String.Empty;
        private String reply { get; set; } = String.Empty;
        private String repliedBy { get; set; } = String.Empty;
        private String repliedAt { get; set; } = String.Empty;
    }
}
