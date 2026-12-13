namespace Pitchs.Models
{
    public class Pitch
    {
        private String pitchID { get; set; } = String.Empty;
        private String name { get; set; } = String.Empty;
        private String type { get; set; } = String.Empty;
        private String typeLabel { get; set; } = String.Empty;
        private String surface { get; set; } = String.Empty;
        private bool isMerged { get; set; }
        private String mergedFrom { get; set; } = String.Empty;
        private bool active { get; set; }
        private double rating { get; set; }
        private int reviewCount { get; set; }
    }
}
