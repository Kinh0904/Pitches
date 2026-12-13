namespace Pitchs.Models
{
    public class Booking
    {
        private String bookingID { get; set; } = String.Empty;
        private String userID { get; set; } = String.Empty;
        private String customerName { get; set; } = String.Empty;
        private String customerPhone { get; set; } = String.Empty;
        private String pitchID { get; set; } = String.Empty;
        private String date { get; set; } = String.Empty;
        private String slotID { get; set; } = String.Empty;
        private String type { get; set; } = String.Empty;
        private String status { get; set; } = String.Empty;
        private decimal pitchPrice { get; set; }
        private decimal discountAmount { get; set; }
        private decimal totalAmount { get; set; }
        private decimal depositAmount { get; set; }
        private decimal paidFinal { get; set; }
        private String? checkedInAt { get; set; }
        private String? checkedOutAt { get; set; }
        private String? paymentMethod { get; set; }
        private long? holdExpiresAt { get; set; }
        private String? cancelReason { get; set; }
        private int? hoursBeforeMatch { get; set; }
        private bool eligibleRefund { get; set; }
        private decimal refundAmount { get; set; }
        private String? refundStatus { get; set; }
        private String? refundMethod { get; set; }
        private bool rated { get; set; }
        private String notes { get; set; } = String.Empty;
    }
}
