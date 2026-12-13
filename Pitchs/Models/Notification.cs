namespace Pitchs.Models
{
    public class Notification
    {
        private String notificationID { get; set; } = String.Empty;
        private String target { get; set; } = String.Empty;
        private String title { get; set; } = String.Empty;
        private String message { get; set; } = String.Empty;
        private String time { get; set; } = String.Empty;
        private bool read { get; set; }
    }
}
