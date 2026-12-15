using System.ComponentModel.DataAnnotations.Schema;

namespace FieldFootsApi.Models;

/// <summary>
/// Đơn đặt sân trực tuyến hoặc tại quầy (bảng Bookings).
/// </summary>
public class Booking
{
    public string Id { get; set; } = string.Empty;
    public string UserId { get; set; } = string.Empty;
    public string CustomerName { get; set; } = string.Empty;
    public string CustomerPhone { get; set; } = string.Empty;
    public string PitchId { get; set; } = string.Empty;
    public string Date { get; set; } = string.Empty;
    public string SlotId { get; set; } = string.Empty;
    public string Type { get; set; } = "SINGLE";
    public string Status { get; set; } = "HOLDING";
    public decimal PitchPrice { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public decimal DepositAmount { get; set; }
    public decimal PaidFinal { get; set; }
    public string? CheckedInAt { get; set; }
    public string? CheckedOutAt { get; set; }
    public string? PaymentMethod { get; set; }
    public long? HoldExpiresAt { get; set; }
    public string? CancelReason { get; set; }
    public int? HoursBeforeMatch { get; set; }
    public bool EligibleRefund { get; set; }
    public decimal RefundAmount { get; set; }
    public string? RefundStatus { get; set; }
    public string? RefundMethod { get; set; }
    public bool Rated { get; set; }
    public string Notes { get; set; } = string.Empty;

    [NotMapped]
    public List<BookingService> DichVuOnline { get; set; } = new();

    [NotMapped]
    public List<BookingService> DichVuPhatSinh { get; set; } = new();
}
