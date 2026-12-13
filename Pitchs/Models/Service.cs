namespace Pitchs.Models
{
    public class Service
    {
        private String serviceID { get; set; } = String.Empty;
        private String name { get; set; } = String.Empty;
        private String unit { get; set; } = String.Empty;
        private decimal price { get; set; }
        private int stock { get; set; }
        private bool active { get; set; }
    }
}
