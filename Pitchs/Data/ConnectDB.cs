namespace Pitchs.Data
{
    public class ConnectDB
    {
        public string ConnectionString { get; }

        public ConnectDB(IConfiguration configuration)
        {
            ConnectionString = configuration.GetConnectionString("DefaultConnection")
                ?? throw new InvalidOperationException(
                    "Connection string 'DefaultConnection' was not found.");
        }
    }
}
