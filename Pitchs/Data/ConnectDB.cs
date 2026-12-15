namespace FieldFootsApi.Data;

/// <summary>
/// Quản lý chuỗi kết nối SQL Server đọc từ appsettings.json (tương tự Pitchs/Data/ConnectDB.cs).
/// </summary>
public class ConnectDB
{
    public string ConnectionString { get; }

    public ConnectDB(IConfiguration configuration)
    {
        ConnectionString = LayChuoiKetNoi(configuration);
    }

    /// <summary>
    /// Lấy chuỗi kết nối DefaultConnection từ cấu hình.
    /// </summary>
    public static string LayChuoiKetNoi(IConfiguration configuration)
    {
        return configuration.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException("Không tìm thấy chuỗi kết nối 'DefaultConnection' trong appsettings.json.");
    }
}
