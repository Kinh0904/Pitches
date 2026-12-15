using System.Text.Json;
using FieldFootsApi.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;

namespace FieldFootsApi.Data;

/// <summary>
/// Cầu nối Entity Framework Core làm việc trực tiếp với 13 bảng SQL Server (FieldFootsDb).
/// </summary>
public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<OwnerAccount> OwnerAccounts => Set<OwnerAccount>();
    public DbSet<StaffMember> StaffMembers => Set<StaffMember>();
    public DbSet<User> Users => Set<User>();
    public DbSet<BusinessPolicy> BusinessPolicies => Set<BusinessPolicy>();
    public DbSet<Pitch> Pitches => Set<Pitch>();
    public DbSet<TimeSlot> TimeSlots => Set<TimeSlot>();
    public DbSet<Service> Services => Set<Service>();
    public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<BookingService> BookingServices => Set<BookingService>();
    public DbSet<Maintenance> Maintenances => Set<Maintenance>();
    public DbSet<Review> Reviews => Set<Review>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<DailyRevenueHistory> DailyRevenueHistory => Set<DailyRevenueHistory>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        var listStringComparer = new ValueComparer<List<string>>(
            (c1, c2) => (c1 ?? new()).SequenceEqual(c2 ?? new()),
            c => c == null ? 0 : c.Aggregate(0, (a, v) => HashCode.Combine(a, v.GetHashCode())),
            c => c == null ? new List<string>() : c.ToList());

        var dictPriceComparer = new ValueComparer<Dictionary<string, BangGiaMucGio>>(
            (d1, d2) => JsonSerializer.Serialize(d1, (JsonSerializerOptions?)null) == JsonSerializer.Serialize(d2, (JsonSerializerOptions?)null),
            d => JsonSerializer.Serialize(d, (JsonSerializerOptions?)null).GetHashCode(),
            d => JsonSerializer.Deserialize<Dictionary<string, BangGiaMucGio>>(
                     JsonSerializer.Serialize(d, (JsonSerializerOptions?)null), (JsonSerializerOptions?)null) ?? new());

        modelBuilder.Entity<OwnerAccount>().ToTable("OwnerAccounts");
        modelBuilder.Entity<StaffMember>().ToTable("StaffMembers");
        modelBuilder.Entity<User>().ToTable("Users");

        modelBuilder.Entity<BusinessPolicy>(entity =>
        {
            entity.ToTable("BusinessPolicies");
            entity.Property(b => b.Prices)
                .HasConversion(
                    v => JsonSerializer.Serialize(v, (JsonSerializerOptions?)null),
                    v => JsonSerializer.Deserialize<Dictionary<string, BangGiaMucGio>>(v, (JsonSerializerOptions?)null) ?? new())
                .Metadata.SetValueComparer(dictPriceComparer);
        });

        modelBuilder.Entity<Pitch>(entity =>
        {
            entity.ToTable("Pitches");
            entity.Property(p => p.MergedFrom)
                .HasConversion(
                    v => JsonSerializer.Serialize(v, (JsonSerializerOptions?)null),
                    v => JsonSerializer.Deserialize<List<string>>(v, (JsonSerializerOptions?)null) ?? new List<string>())
                .Metadata.SetValueComparer(listStringComparer);
        });

        modelBuilder.Entity<TimeSlot>(entity =>
        {
            entity.ToTable("TimeSlots");
            entity.Property(t => t.PitchTypes)
                .HasConversion(
                    v => JsonSerializer.Serialize(v, (JsonSerializerOptions?)null),
                    v => JsonSerializer.Deserialize<List<string>>(v, (JsonSerializerOptions?)null) ?? new List<string>())
                .Metadata.SetValueComparer(listStringComparer);
            entity.Property(t => t.PricesSan5).HasPrecision(18, 0);
            entity.Property(t => t.PricesSan7).HasPrecision(18, 0);
            entity.Property(t => t.PricesSan11).HasPrecision(18, 0);
        });

        modelBuilder.Entity<Service>(entity =>
        {
            entity.ToTable("Services");
            entity.Property(s => s.Price).HasPrecision(18, 0);
        });

        modelBuilder.Entity<Booking>(entity =>
        {
            entity.ToTable("Bookings");
            entity.Property(b => b.PitchPrice).HasPrecision(18, 0);
            entity.Property(b => b.DiscountAmount).HasPrecision(18, 0);
            entity.Property(b => b.TotalAmount).HasPrecision(18, 0);
            entity.Property(b => b.DepositAmount).HasPrecision(18, 0);
            entity.Property(b => b.PaidFinal).HasPrecision(18, 0);
            entity.Property(b => b.RefundAmount).HasPrecision(18, 0);
        });

        modelBuilder.Entity<BookingService>(entity =>
        {
            entity.ToTable("BookingServices");
            entity.Property(x => x.Price).HasPrecision(18, 0);
        });

        modelBuilder.Entity<Maintenance>(entity =>
        {
            entity.ToTable("Maintenances");
            entity.Property(m => m.SlotIds)
                .HasConversion(
                    v => JsonSerializer.Serialize(v, (JsonSerializerOptions?)null),
                    v => JsonSerializer.Deserialize<List<string>>(v, (JsonSerializerOptions?)null) ?? new List<string>())
                .Metadata.SetValueComparer(listStringComparer);
        });

        modelBuilder.Entity<Review>().ToTable("Reviews");
        modelBuilder.Entity<Notification>().ToTable("Notifications");

        modelBuilder.Entity<DailyRevenueHistory>(entity =>
        {
            entity.ToTable("DailyRevenueHistory");
            entity.Property(d => d.Recurring).HasPrecision(18, 0);
            entity.Property(d => d.Single).HasPrecision(18, 0);
            entity.Property(d => d.Service).HasPrecision(18, 0);
        });
    }
}
