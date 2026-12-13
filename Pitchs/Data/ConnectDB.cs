using Microsoft.Data.SqlClient;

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

        public SqlConnection CreateConnection() => new(ConnectionString);

        public async Task TestConnectionAsync(CancellationToken cancellationToken = default)
        {
            await using var connection = CreateConnection();
            await connection.OpenAsync(cancellationToken);
        }
    }
}
