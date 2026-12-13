namespace Pitchs.Models
{
    public class User
    {
        private String userID { get; set; } = String.Empty;
        private String userName { get; set; } = String.Empty;
        private String name { get; set; } = String.Empty;
        private String phone { get; set; } = String.Empty;
        private String email { get; set; } = String.Empty;
        private String teamName { get; set; } = String.Empty;
        private String password { get; set; } = String.Empty;
        private int warnings { get; set; }
        private bool locked { get; set; }

    }
}
