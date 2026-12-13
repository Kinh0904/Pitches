using Pitchs.Data;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();
builder.Services.AddSingleton<ConnectDB>();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseDefaultFiles();
app.UseStaticFiles();

app.UseAuthorization();

app.MapControllers();
app.MapGet("/api/schedule/health", async (ConnectDB database, CancellationToken cancellationToken) =>
{
    try
    {
        await database.TestConnectionAsync(cancellationToken);
        return Results.Ok(new { status = "healthy", database = "FieldFootsDb" });
    }
    catch
    {
        return Results.Problem(
            title: "Không thể kết nối tới cơ sở dữ liệu.",
            statusCode: StatusCodes.Status503ServiceUnavailable);
    }
});

app.Run();
