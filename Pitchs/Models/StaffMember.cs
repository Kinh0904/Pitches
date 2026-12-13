namespace Pitchs.Models
{
    public class StaffMember
    {
        private String staffMemberID { get; set; } = String.Empty;
        private String userName { get; set; } = String.Empty;
        private String email { get; set; } = String.Empty;
        private String fullName { get; set; } = String.Empty;
        private String role { get; set; } = String.Empty;
        private String password { get; set; } = String.Empty;
        private bool active { get; set; }
    }
}
