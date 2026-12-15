namespace FieldFootsApi.Models;

public record LoginRequest(string Identifier, string Password);

public record RegisterRequest(
    string Name,
    string TeamName,
    string Phone,
    string Email,
    string Password,
    string Otp);

public record ForgotPasswordRequest(string Identifier);

public record UpdateProfileRequest(string Name, string Email, string Phone, string TeamName);

public record CreateBookingRequest(
    string UserId,
    string PitchId,
    string SlotId,
    string Mode,
    List<string> Dates,
    string PayOption,
    Dictionary<string, int>? ServiceQty);

public record WalkInBookingRequest(string CustomerName, string CustomerPhone, string PitchId, string SlotId, string? Date);

public record CancelBookingRequest(int HoursBeforeMatch, string? Reason);

public record RefundDecisionRequest(bool Approve, string? Method);

public record MaintenanceRequest(string PitchId, string SlotId, string? Date, string? Reason);

public record ExtraServiceDeltaRequest(string ServiceId);

public record CheckoutPaymentRequest(string Method);

public record ServiceUpsertRequest(string Name, string Unit, decimal Price, int Stock, bool Active);

public record RestockRequest(int Qty);

public record StaffUpsertRequest(
    string FullName,
    string Username,
    string Email,
    string Role,
    string Password,
    bool Active);

public record TimeSlotUpsertRequest(
    string Start,
    string End,
    string Tier,
    string TierLabel,
    List<string> PitchTypes,
    decimal PriceSan5,
    decimal PriceSan7,
    decimal PriceSan11);

public record PolicyUpdateRequest(
    int DepositPercent,
    int HoldMinutes,
    int RefundCutoffHours,
    int RecurringDiscountPercent,
    decimal GoldPriceSan5,
    decimal GoldPriceSan7,
    decimal GoldPriceSan11);

public record CreateReviewRequest(string BookingId, int Stars, string Comment);

public record ReviewReplyRequest(string Reply, string? RepliedBy);

public record ChatRequest(string Role, string Message, string? UserId, string? ActiveDate);

public record XmlValidateRequest(string XmlContent);

public record XPathQueryRequest(string? Date, string XPath);

public record KetQuaXuLy<T>(bool Ok, string ThongBao, T? DuLieu = default);
