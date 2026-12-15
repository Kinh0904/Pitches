using FieldFootsApi.Data;
using FieldFootsApi.Services;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddOpenApi();
builder.Services.AddSwaggerGen();

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader());
});

var fieldFootsConnection = new ConnectDB(builder.Configuration);
builder.Services.AddSingleton(fieldFootsConnection);
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(fieldFootsConnection.ConnectionString));

builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<ScheduleService>();
builder.Services.AddScoped<BookingService>();
builder.Services.AddScoped<CheckoutService>();
builder.Services.AddScoped<ServiceInventoryService>();
builder.Services.AddScoped<OwnerConfigService>();
builder.Services.AddScoped<ReviewService>();
builder.Services.AddScoped<ChatbotService>();
builder.Services.AddScoped<XmlEngineService>();
builder.Services.AddHostedService<HoldExpirationWorker>();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseSwagger();
app.UseSwaggerUI(options =>
{
    options.SwaggerEndpoint("/swagger/v1/swagger.json", "FieldFoots API v1");
    options.RoutePrefix = "swagger";
});

app.UseHttpsRedirection();
app.UseCors();

var legacyPageRoutes = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
{
    ["/index.html"] = "/home",
    ["/customer.html"] = "/customer",
    ["/admin.html"] = "/admin",
    ["/owner.html"] = "/owner"
};
app.Use(async (context, next) =>
{
    if (legacyPageRoutes.TryGetValue(context.Request.Path.Value ?? string.Empty, out var newPath))
    {
        context.Response.Redirect(newPath + context.Request.QueryString, permanent: false);
        return;
    }

    await next();
});

app.UseDefaultFiles();
app.UseStaticFiles();

app.UseAuthorization();

app.MapGet("/home", () => Results.File(
    Path.Combine(app.Environment.WebRootPath, "index.html"),
    "text/html; charset=utf-8"));
app.MapGet("/customer", () => Results.File(
    Path.Combine(app.Environment.WebRootPath, "customer.html"),
    "text/html; charset=utf-8"));
app.MapGet("/admin", () => Results.File(
    Path.Combine(app.Environment.WebRootPath, "admin.html"),
    "text/html; charset=utf-8"));
app.MapGet("/owner", () => Results.File(
    Path.Combine(app.Environment.WebRootPath, "owner.html"),
    "text/html; charset=utf-8"));

app.MapControllers();
app.MapGet("/api/schedule/health", async (AppDbContext database, CancellationToken cancellationToken) =>
{
    try
    {
        var connected = await database.Database.CanConnectAsync(cancellationToken);
        return connected
            ? Results.Ok(new { status = "healthy", database = "FieldFootsDb" })
            : Results.Problem(
                title: "Không thể kết nối tới cơ sở dữ liệu.",
                statusCode: StatusCodes.Status503ServiceUnavailable);
    }
    catch
    {
        return Results.Problem(
            title: "Không thể kết nối tới cơ sở dữ liệu.",
            statusCode: StatusCodes.Status503ServiceUnavailable);
    }
});

// Tạo database và dữ liệu mẫu nếu SQL Server đã sẵn sàng; API vẫn khởi động
// để có thể truy cập Swagger và endpoint health khi database chưa kết nối được.
try
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await db.Database.EnsureCreatedAsync();
    await DbInitializer.KhoiTaoDuLieuMauAsync(db);
}
catch (Exception ex)
{
    app.Logger.LogWarning(ex,
        "Không thể kết nối SQL Server lúc khởi động. Kiểm tra DefaultConnection hoặc chạy Data/FieldFoots_Database_Seed.sql.");
}

app.Run();
