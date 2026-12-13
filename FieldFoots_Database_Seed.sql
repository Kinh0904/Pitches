-- ============================================================================
-- FIELDFOOTS / PITCHPRO ARENA — SQL SERVER DATABASE & SEED DATA
-- Tuong thich 100% voi Entity Framework Core (AppDbContext.cs)
-- Server muc tieu: DESKTOP-EE7SQSL\MSSQLSERVER04 | Database: FieldFootsDb
-- ============================================================================

SET NOCOUNT ON;
GO

IF DB_ID(N'FieldFootsDb') IS NULL
BEGIN
    CREATE DATABASE [FieldFootsDb];
END
GO

USE [FieldFootsDb];
GO

-- ============================================================================
-- 1. XOA BANG CU NEU TON TAI (THEO THU TU NGUOC KHOA NGOAI)
-- ============================================================================
IF OBJECT_ID(N'dbo.BookingServices', N'U') IS NOT NULL DROP TABLE [dbo].[BookingServices];
IF OBJECT_ID(N'dbo.Reviews', N'U') IS NOT NULL DROP TABLE [dbo].[Reviews];
IF OBJECT_ID(N'dbo.Maintenances', N'U') IS NOT NULL DROP TABLE [dbo].[Maintenances];
IF OBJECT_ID(N'dbo.Bookings', N'U') IS NOT NULL DROP TABLE [dbo].[Bookings];
IF OBJECT_ID(N'dbo.Notifications', N'U') IS NOT NULL DROP TABLE [dbo].[Notifications];
IF OBJECT_ID(N'dbo.DailyRevenueHistory', N'U') IS NOT NULL DROP TABLE [dbo].[DailyRevenueHistory];
IF OBJECT_ID(N'dbo.Services', N'U') IS NOT NULL DROP TABLE [dbo].[Services];
IF OBJECT_ID(N'dbo.TimeSlots', N'U') IS NOT NULL DROP TABLE [dbo].[TimeSlots];
IF OBJECT_ID(N'dbo.Pitches', N'U') IS NOT NULL DROP TABLE [dbo].[Pitches];
IF OBJECT_ID(N'dbo.BusinessPolicies', N'U') IS NOT NULL DROP TABLE [dbo].[BusinessPolicies];
IF OBJECT_ID(N'dbo.Users', N'U') IS NOT NULL DROP TABLE [dbo].[Users];
IF OBJECT_ID(N'dbo.StaffMembers', N'U') IS NOT NULL DROP TABLE [dbo].[StaffMembers];
IF OBJECT_ID(N'dbo.OwnerAccounts', N'U') IS NOT NULL DROP TABLE [dbo].[OwnerAccounts];
GO

-- ============================================================================
-- 2. TAO CAU TRUC 13 BANG DU LIEU
-- ============================================================================

-- 2.1 Tai khoan Chu san (Owner)
CREATE TABLE [dbo].[OwnerAccounts] (
    [Id]       NVARCHAR(40)  NOT NULL CONSTRAINT [PK_OwnerAccounts] PRIMARY KEY,
    [Username] NVARCHAR(60)  NOT NULL,
    [Email]    NVARCHAR(150) NOT NULL,
    [FullName] NVARCHAR(120) NOT NULL,
    [Password] NVARCHAR(120) NOT NULL
);

-- 2.2 Nhan su van hanh / Admin (UC26)
CREATE TABLE [dbo].[StaffMembers] (
    [Id]       NVARCHAR(40)  NOT NULL CONSTRAINT [PK_StaffMembers] PRIMARY KEY,
    [Username] NVARCHAR(60)  NOT NULL,
    [Email]    NVARCHAR(150) NOT NULL,
    [FullName] NVARCHAR(120) NOT NULL,
    [Role]     NVARCHAR(120) NOT NULL,
    [Password] NVARCHAR(120) NOT NULL,
    [Active]   BIT           NOT NULL CONSTRAINT [DF_StaffMembers_Active] DEFAULT (1)
);

-- 2.3 Khach hang thanh vien (UC03, UC05, UC21)
CREATE TABLE [dbo].[Users] (
    [Id]       NVARCHAR(40)  NOT NULL CONSTRAINT [PK_Users] PRIMARY KEY,
    [Username] NVARCHAR(60)  NOT NULL,
    [Name]     NVARCHAR(120) NOT NULL,
    [Phone]    NVARCHAR(20)  NOT NULL,
    [Email]    NVARCHAR(150) NOT NULL,
    [TeamName] NVARCHAR(120) NOT NULL,
    [Password] NVARCHAR(120) NOT NULL,
    [Warnings] INT           NOT NULL CONSTRAINT [DF_Users_Warnings] DEFAULT (0),
    [Locked]   BIT           NOT NULL CONSTRAINT [DF_Users_Locked]   DEFAULT (0)
);

-- 2.4 Chinh sach kinh doanh chung (UC24, UC25)
CREATE TABLE [dbo].[BusinessPolicies] (
    [Id]                       INT           IDENTITY(1,1) NOT NULL CONSTRAINT [PK_BusinessPolicies] PRIMARY KEY,
    [DepositPercent]           INT           NOT NULL,
    [HoldMinutes]              INT           NOT NULL,
    [RefundCutoffHours]        INT           NOT NULL,
    [RecurringDiscountPercent] INT           NOT NULL,
    [WeekendSurchargePercent]  INT           NOT NULL,
    [Prices]                   NVARCHAR(MAX) NOT NULL
);

-- 2.5 Danh muc 11 san bong doc lap (6 San 5, 3 San 7, 2 San 11)
CREATE TABLE [dbo].[Pitches] (
    [Id]          NVARCHAR(20)  NOT NULL CONSTRAINT [PK_Pitches] PRIMARY KEY,
    [Name]        NVARCHAR(100) NOT NULL,
    [Type]        NVARCHAR(20)  NOT NULL,
    [TypeLabel]   NVARCHAR(50)  NOT NULL,
    [Surface]     NVARCHAR(200) NOT NULL,
    [IsMerged]    BIT           NOT NULL CONSTRAINT [DF_Pitches_IsMerged] DEFAULT (0),
    [MergedFrom]  NVARCHAR(MAX) NOT NULL CONSTRAINT [DF_Pitches_MergedFrom] DEFAULT (N'[]'),
    [Active]      BIT           NOT NULL CONSTRAINT [DF_Pitches_Active] DEFAULT (1),
    [Rating]      FLOAT         NOT NULL CONSTRAINT [DF_Pitches_Rating] DEFAULT (5.0),
    [ReviewCount] INT           NOT NULL CONSTRAINT [DF_Pitches_ReviewCount] DEFAULT (0),
    CONSTRAINT [CK_Pitches_Type] CHECK ([Type] IN (N'San5', N'San7', N'San11'))
);

-- 2.6 Khung gio & Don gia rieng tung khung (UC24)
CREATE TABLE [dbo].[TimeSlots] (
    [Id]           NVARCHAR(20)  NOT NULL CONSTRAINT [PK_TimeSlots] PRIMARY KEY,
    [Start]        NVARCHAR(10)  NOT NULL,
    [End]          NVARCHAR(10)  NOT NULL,
    [Label]        NVARCHAR(30)  NOT NULL,
    [Tier]         NVARCHAR(20)  NOT NULL,
    [TierLabel]    NVARCHAR(50)  NOT NULL,
    [PitchTypes]   NVARCHAR(MAX) NOT NULL,
    [Prices_San5]  DECIMAL(18,0) NOT NULL,
    [Prices_San7]  DECIMAL(18,0) NOT NULL,
    [Prices_San11] DECIMAL(18,0) NOT NULL
);

-- 2.7 Danh muc & Ton kho 10 Dich vu di kem (UC08, UC17, UC19)
CREATE TABLE [dbo].[Services] (
    [Id]     NVARCHAR(20)  NOT NULL CONSTRAINT [PK_Services] PRIMARY KEY,
    [Name]   NVARCHAR(120) NOT NULL,
    [Unit]   NVARCHAR(40)  NOT NULL,
    [Price]  DECIMAL(18,0) NOT NULL CONSTRAINT [CK_Services_Price] CHECK ([Price] >= 0),
    [Stock]  INT           NOT NULL CONSTRAINT [CK_Services_Stock] CHECK ([Stock] >= 0),
    [Active] BIT           NOT NULL CONSTRAINT [DF_Services_Active] DEFAULT (1)
);

-- 2.8 Don dat san (UC06, UC07, UC09, UC10, UC12, UC14, UC15, UC16, UC20)
CREATE TABLE [dbo].[Bookings] (
    [Id]               NVARCHAR(40)  NOT NULL CONSTRAINT [PK_Bookings] PRIMARY KEY,
    [UserId]           NVARCHAR(40)  NOT NULL,
    [CustomerName]     NVARCHAR(120) NOT NULL,
    [CustomerPhone]    NVARCHAR(20)  NOT NULL,
    [PitchId]          NVARCHAR(20)  NOT NULL,
    [Date]             NVARCHAR(20)  NOT NULL,
    [SlotId]           NVARCHAR(20)  NOT NULL,
    [Type]             NVARCHAR(20)  NOT NULL,
    [Status]           NVARCHAR(40)  NOT NULL,
    [PitchPrice]       DECIMAL(18,0) NOT NULL,
    [DiscountAmount]   DECIMAL(18,0) NOT NULL CONSTRAINT [DF_Bookings_Discount] DEFAULT (0),
    [TotalAmount]      DECIMAL(18,0) NOT NULL,
    [DepositAmount]    DECIMAL(18,0) NOT NULL CONSTRAINT [DF_Bookings_Deposit] DEFAULT (0),
    [PaidFinal]        DECIMAL(18,0) NOT NULL CONSTRAINT [DF_Bookings_PaidFinal] DEFAULT (0),
    [CheckedInAt]      NVARCHAR(20)  NULL,
    [CheckedOutAt]     NVARCHAR(20)  NULL,
    [PaymentMethod]    NVARCHAR(20)  NULL,
    [HoldExpiresAt]    BIGINT        NULL,
    [CancelReason]     NVARCHAR(250) NULL,
    [HoursBeforeMatch] INT           NULL,
    [EligibleRefund]   BIT           NOT NULL CONSTRAINT [DF_Bookings_EligibleRefund] DEFAULT (0),
    [RefundAmount]     DECIMAL(18,0) NOT NULL CONSTRAINT [DF_Bookings_RefundAmount] DEFAULT (0),
    [RefundStatus]     NVARCHAR(30)  NULL,
    [RefundMethod]     NVARCHAR(30)  NULL,
    [Rated]            BIT           NOT NULL CONSTRAINT [DF_Bookings_Rated] DEFAULT (0),
    [Notes]            NVARCHAR(MAX) NOT NULL CONSTRAINT [DF_Bookings_Notes] DEFAULT (N''),
    CONSTRAINT [FK_Bookings_Users]     FOREIGN KEY ([UserId])  REFERENCES [dbo].[Users]([Id]),
    CONSTRAINT [FK_Bookings_Pitches]   FOREIGN KEY ([PitchId]) REFERENCES [dbo].[Pitches]([Id]),
    CONSTRAINT [FK_Bookings_TimeSlots] FOREIGN KEY ([SlotId])  REFERENCES [dbo].[TimeSlots]([Id])
);

-- 2.9 Chi tiet dich vu dat truoc (ONLINE) & phat sinh tai san (EXTRA)
CREATE TABLE [dbo].[BookingServices] (
    [Id]        INT           IDENTITY(1,1) NOT NULL CONSTRAINT [PK_BookingServices] PRIMARY KEY,
    [BookingId] NVARCHAR(40)  NOT NULL,
    [ServiceId] NVARCHAR(20)  NOT NULL,
    [Name]      NVARCHAR(120) NOT NULL,
    [Price]     DECIMAL(18,0) NOT NULL,
    [Qty]       INT           NOT NULL CONSTRAINT [CK_BookingServices_Qty] CHECK ([Qty] > 0),
    [Source]    NVARCHAR(20)  NOT NULL CONSTRAINT [CK_BookingServices_Source] CHECK ([Source] IN (N'ONLINE', N'EXTRA')),
    CONSTRAINT [FK_BookingServices_Bookings] FOREIGN KEY ([BookingId]) REFERENCES [dbo].[Bookings]([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_BookingServices_Services] FOREIGN KEY ([ServiceId]) REFERENCES [dbo].[Services]([Id])
);

-- 2.10 Lich bao tri san dot xuat (UC18)
CREATE TABLE [dbo].[Maintenances] (
    [Id]      NVARCHAR(40)  NOT NULL CONSTRAINT [PK_Maintenances] PRIMARY KEY,
    [PitchId] NVARCHAR(20)  NOT NULL,
    [Date]    NVARCHAR(20)  NOT NULL,
    [SlotIds] NVARCHAR(MAX) NOT NULL,
    [Reason]  NVARCHAR(250) NOT NULL,
    CONSTRAINT [FK_Maintenances_Pitches] FOREIGN KEY ([PitchId]) REFERENCES [dbo].[Pitches]([Id])
);

-- 2.11 Danh gia & Phan hoi cua Admin (UC13)
CREATE TABLE [dbo].[Reviews] (
    [Id]        NVARCHAR(40)   NOT NULL CONSTRAINT [PK_Reviews] PRIMARY KEY,
    [BookingId] NVARCHAR(40)   NOT NULL,
    [PitchId]   NVARCHAR(20)   NOT NULL,
    [UserName]  NVARCHAR(120)  NOT NULL,
    [Stars]     INT            NOT NULL CONSTRAINT [CK_Reviews_Stars] CHECK ([Stars] BETWEEN 1 AND 5),
    [Comment]   NVARCHAR(1000) NOT NULL,
    [CreatedAt] NVARCHAR(30)   NOT NULL,
    [Reply]     NVARCHAR(1000) NOT NULL CONSTRAINT [DF_Reviews_Reply]     DEFAULT (N''),
    [RepliedBy] NVARCHAR(120)  NOT NULL CONSTRAINT [DF_Reviews_RepliedBy] DEFAULT (N''),
    [RepliedAt] NVARCHAR(30)   NOT NULL CONSTRAINT [DF_Reviews_RepliedAt] DEFAULT (N''),
    CONSTRAINT [FK_Reviews_Bookings] FOREIGN KEY ([BookingId]) REFERENCES [dbo].[Bookings]([Id]),
    CONSTRAINT [FK_Reviews_Pitches]  FOREIGN KEY ([PitchId])   REFERENCES [dbo].[Pitches]([Id])
);

-- 2.12 Thong bao he thong (UC22)
CREATE TABLE [dbo].[Notifications] (
    [Id]      NVARCHAR(40)  NOT NULL CONSTRAINT [PK_Notifications] PRIMARY KEY,
    [Target]  NVARCHAR(30)  NOT NULL,
    [Title]   NVARCHAR(180) NOT NULL,
    [Message] NVARCHAR(500) NOT NULL,
    [Time]    NVARCHAR(20)  NOT NULL,
    [Read]    BIT           NOT NULL CONSTRAINT [DF_Notifications_Read] DEFAULT (0)
);

-- 2.13 Lich su doanh thu 7 ngay (Dashboard Owner UC27)
CREATE TABLE [dbo].[DailyRevenueHistory] (
    [Id]        INT           IDENTITY(1,1) NOT NULL CONSTRAINT [PK_DailyRevenueHistory] PRIMARY KEY,
    [Day]       NVARCHAR(30)  NOT NULL,
    [Recurring] DECIMAL(18,0) NOT NULL,
    [Single]    DECIMAL(18,0) NOT NULL,
    [Service]   DECIMAL(18,0) NOT NULL
);

-- Chi muc tang toc truy van lich & danh gia
CREATE NONCLUSTERED INDEX [IX_Bookings_Date_Pitch_Slot] ON [dbo].[Bookings] ([Date], [PitchId], [SlotId]);
CREATE NONCLUSTERED INDEX [IX_Bookings_UserId] ON [dbo].[Bookings] ([UserId]);
CREATE NONCLUSTERED INDEX [IX_Reviews_PitchId] ON [dbo].[Reviews] ([PitchId]);
GO

-- ============================================================================
-- 3. THEM DU LIEU MAU (SEED DATA)
-- ============================================================================

-- 3.1 Chu san (Owner)
INSERT INTO [dbo].[OwnerAccounts] ([Id], [Username], [Email], [FullName], [Password])
VALUES (N'OWN1', N'owner', N'owner@pitchpro.vn', N'Nguyễn Hoàng Nam', N'123');

-- 3.2 Nhan su Admin (3 tai khoan)
INSERT INTO [dbo].[StaffMembers] ([Id], [Username], [Email], [FullName], [Role], [Password], [Active])
VALUES
    (N'ADM1', N'admin',      N'admin@pitchpro.vn', N'Trần Quốc Bảo',   N'Điều phối Ca Tối',        N'123', 1),
    (N'ADM2', N'vy.admin',   N'vy@pitchpro.vn',    N'Nguyễn Thảo Vy',   N'Thu ngân & Kho dịch vụ',  N'123', 1),
    (N'ADM3', N'hung.admin', N'hung@pitchpro.vn',  N'Phạm Quang Hùng',  N'Điều phối Cuối tuần',     N'123', 1);

-- 3.3 Khach hang thanh vien (3 tai khoan + 1 tai khoan Walk-in he thong)
INSERT INTO [dbo].[Users] ([Id], [Username], [Name], [Phone], [Email], [TeamName], [Password], [Warnings], [Locked])
VALUES
    (N'U_CUST_1', N'khach',  N'Lê Minh Khôi',     N'0918224689', N'khach@pitchpro.vn',     N'FC Phủi Sài Gòn', N'123', 0, 0),
    (N'U_CUST_2', N'tuanfc', N'Nguyễn Minh Tuấn', N'0903881456', N'tuan.nguyen@gmail.com', N'Bách Khoa FC',    N'123', 1, 0),
    (N'U_CUST_3', N'namfc',  N'Trần Văn Nam',     N'0977112233', N'nam.tran@gmail.com',    N'Sài Gòn United',  N'123', 2, 0),
    (N'WALKIN',   N'walkin', N'Khách tại quầy',   N'0900000000', N'walkin@pitchpro.vn',    N'Khách Walk-in',   N'123', 0, 0);

-- 3.4 Chinh sach kinh doanh (Id = 1)
INSERT INTO [dbo].[BusinessPolicies]
    ([DepositPercent], [HoldMinutes], [RefundCutoffHours], [RecurringDiscountPercent], [WeekendSurchargePercent], [Prices])
VALUES
    (30, 15, 24, 10, 15,
     N'{"San5":{"Low":260000,"Peak":390000,"Gold":390000,"Late":330000},"San7":{"Low":520000,"Peak":740000,"Gold":740000,"Late":625000},"San11":{"Low":1100000,"Peak":1650000,"Gold":1650000,"Late":1350000}}');

-- 3.5 Danh muc 11 san doc lap (6 San 5, 3 San 7, 2 San 11)
INSERT INTO [dbo].[Pitches] ([Id], [Name], [Type], [TypeLabel], [Surface], [IsMerged], [MergedFrom], [Active], [Rating], [ReviewCount])
VALUES
    (N'S5-1',  N'Sân 5 - Số 1',  N'San5',  N'Sân 5 người',  N'Cỏ nhân tạo FIFA 50mm • Khu Sân 5',              0, N'[]', 1, 4.9, 28),
    (N'S5-2',  N'Sân 5 - Số 2',  N'San5',  N'Sân 5 người',  N'Cỏ nhân tạo FIFA 50mm • Khu Sân 5',              0, N'[]', 1, 4.8, 21),
    (N'S5-3',  N'Sân 5 - Số 3',  N'San5',  N'Sân 5 người',  N'Cỏ nhân tạo FIFA 50mm • Khu Sân 5',              0, N'[]', 1, 4.8, 19),
    (N'S5-4',  N'Sân 5 - Số 4',  N'San5',  N'Sân 5 người',  N'Gần khu vực căng tin • Khu Sân 5',               0, N'[]', 1, 4.7, 22),
    (N'S5-5',  N'Sân 5 - Số 5',  N'San5',  N'Sân 5 người',  N'Có lưới chắn nóc • Khu Sân 5',                   0, N'[]', 1, 4.7, 16),
    (N'S5-6',  N'Sân 5 - Số 6',  N'San5',  N'Sân 5 người',  N'Có lưới chắn nóc • Khu Sân 5',                   0, N'[]', 1, 4.6, 14),
    (N'S7-1',  N'Sân 7 - Số 1',  N'San7',  N'Sân 7 người',  N'Sân 7 độc lập chuẩn thi đấu • Cỏ Monofilament',  0, N'[]', 1, 5.0, 42),
    (N'S7-2',  N'Sân 7 - Số 2',  N'San7',  N'Sân 7 người',  N'Sân 7 độc lập • Đèn LED pha 400W',               0, N'[]', 1, 4.9, 31),
    (N'S7-3',  N'Sân 7 - Số 3',  N'San7',  N'Sân 7 người',  N'Sân 7 độc lập • Gần khán đài B',                 0, N'[]', 1, 4.8, 25),
    (N'S11-1', N'Sân 11 - Số 1', N'San11', N'Sân 11 người', N'Sân 11 tiêu chuẩn FIFA Quality Pro • Khán đài A', 0, N'[]', 1, 5.0, 18),
    (N'S11-2', N'Sân 11 - Số 2', N'San11', N'Sân 11 người', N'Sân 11 độc lập • Hệ thống thoát nước chuẩn',     0, N'[]', 1, 4.9, 12);

-- 3.6 4 Khung gio thi dau va gia rieng
INSERT INTO [dbo].[TimeSlots] ([Id], [Start], [End], [Label], [Tier], [TierLabel], [PitchTypes], [Prices_San5], [Prices_San7], [Prices_San11])
VALUES
    (N'S1', N'16:00', N'17:30', N'16:00 – 17:30', N'low',  N'Thấp điểm',  N'["San5","San7","San11"]', 260000, 520000, 1100000),
    (N'S2', N'17:30', N'19:00', N'17:30 – 19:00', N'peak', N'Cao điểm 1', N'["San5","San7","San11"]', 390000, 740000, 1650000),
    (N'S3', N'19:00', N'20:30', N'19:00 – 20:30', N'gold', N'Giờ vàng',   N'["San5","San7","San11"]', 390000, 740000, 1650000),
    (N'S4', N'20:30', N'22:00', N'20:30 – 22:00', N'late', N'Tối muộn',   N'["San5","San7","San11"]', 330000, 625000, 1350000);

-- 3.7 10 Dich vu di kem & ton kho
INSERT INTO [dbo].[Services] ([Id], [Name], [Unit], [Price], [Stock], [Active])
VALUES
    (N'SV1',  N'Bóng thi đấu chuẩn FIFA',             N'quả/trận', 50000,  14, 1),
    (N'SV2',  N'Bộ 14 Áo Pitch phân đội',             N'bộ/trận',  70000,  10, 1),
    (N'SV3',  N'Thùng nước suối & điện giải lạnh',    N'thùng',    120000, 22, 1),
    (N'SV4',  N'Nước điện giải Revive lạnh',          N'chai',     15000,  48, 1),
    (N'SV5',  N'Thùng đá lạnh & 15 ly nhựa',          N'thùng',    20000,  30, 1),
    (N'SV6',  N'Thuê Trọng tài điều khiển trận',      N'trận',     200000,  4, 1),
    (N'SV7',  N'Thuê Giày đinh TF đủ size',           N'đôi/trận', 40000,  20, 1),
    (N'SV8',  N'Găng tay thủ môn chuyên dụng',        N'đôi/trận', 35000,  12, 1),
    (N'SV9',  N'Băng keo thể thao & Bình xịt lạnh',   N'bộ',       45000,  25, 1),
    (N'SV10', N'Quay Highlight / Livestream trận đấu',N'trận',     350000,  3, 1);

-- 3.8 Don dat san mau (bao gom ca 3 don da hoan tat cho danh gia RV-1..RV-3)
DECLARE @HoldExpires BIGINT = DATEDIFF_BIG(SECOND, '1970-01-01', GETUTCDATE()) * 1000 + 600000;

INSERT INTO [dbo].[Bookings]
    ([Id], [UserId], [CustomerName], [CustomerPhone], [PitchId], [Date], [SlotId], [Type], [Status],
     [PitchPrice], [DiscountAmount], [TotalAmount], [DepositAmount], [PaidFinal],
     [CheckedInAt], [CheckedOutAt], [PaymentMethod], [HoldExpiresAt],
     [CancelReason], [HoursBeforeMatch], [EligibleRefund], [RefundAmount], [RefundStatus], [RefundMethod], [Rated], [Notes])
VALUES
    (N'BK-2038', N'U_CUST_1', N'FC Phủi Sài Gòn',  N'0918224689', N'S5-4',  N'2026-12-13', N'S1', N'SINGLE',    N'PLAYING',
     300000, 0, 465000, 110000, 0, N'16:02', NULL, NULL, NULL, NULL, NULL, 0, 0, NULL, NULL, 0, N'Đã check-in, khách gọi thêm nước tại sân'),

    (N'BK-2044', N'U_CUST_2', N'Nguyễn Minh Tuấn', N'0903881456', N'S5-4',  N'2026-12-13', N'S2', N'SINGLE',    N'CONFIRMED',
     450000, 0, 450000, 135000, 0, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, NULL, NULL, 0, N'Đặt qua điện thoại, chờ khách đến nhận sân (UC15)'),

    (N'BK-2030', N'U_CUST_2', N'Bách Khoa FC',     N'0903881456', N'S5-1',  N'2026-12-13', N'S2', N'RECURRING', N'RECURRING',
     450000, 45000, 455000, 136500, 0, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, NULL, NULL, 0, N'Hợp đồng định kỳ T7 hàng tuần'),

    (N'BK-2046', N'U_CUST_3', N'Sài Gòn United',   N'0977112233', N'S5-2',  N'2026-12-13', N'S2', N'SINGLE',    N'HOLDING',
     450000, 0, 450000, 135000, 0, NULL, NULL, NULL, @HoldExpires, NULL, NULL, 0, 0, NULL, NULL, 0, N'Đang giữ chỗ chờ quét VietQR'),

    (N'BK-2042', N'U_CUST_1', N'FC Phủi Sài Gòn',  N'0918224689', N'S5-5',  N'2026-12-13', N'S4', N'SINGLE',    N'CONFIRMED',
     380000, 0, 500000, 150000, 0, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, NULL, NULL, 0, N'Đã cọc VietQR thành công'),

    (N'BK-2048', N'U_CUST_3', N'FC Doanh Nhân',    N'0988776655', N'S11-1', N'2026-12-13', N'S3', N'SINGLE',    N'CONFIRMED',
     1898000, 0, 2098000, 629400, 0, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, NULL, NULL, 0, N'Giải giao hữu 11 người (Đã cọc 30%)'),

    (N'BK-2025', N'U_CUST_1', N'FC Phủi Sài Gòn',  N'0918224689', N'S7-1',  N'2026-12-12', N'S3', N'SINGLE',    N'COMPLETED',
     850000, 0, 990000, 255000, 735000, N'19:00', N'20:32', N'CASH', NULL, NULL, NULL, 0, 0, NULL, NULL, 0, N'Đã tất toán tại quầy, chờ khách đánh giá sân (UC13)'),

    (N'BK-2041', N'U_CUST_1', N'Anh Lê Hoàng',     N'0909555111', N'S5-6',  N'2026-12-13', N'S3', N'SINGLE',    N'CANCEL_REQUESTED',
     450000, 0, 450000, 150000, 0, NULL, NULL, NULL, NULL, N'Sự cố đèn pha Sân 5 - Số 6 (UC18 - Lỗi cơ sở)', 2, 1, 150000, N'PENDING', NULL, 0, N'Khóa bảo trì đèn pha - ưu tiên hoàn 100% cọc'),

    (N'BK-2035', N'U_CUST_2', N'FC Thiên Long',    N'0933444555', N'S7-2',  N'2026-12-15', N'S3', N'SINGLE',    N'CANCEL_REQUESTED',
     740000, 0, 740000, 222000, 0, NULL, NULL, NULL, NULL, N'Đội bận lịch công ty (Báo trước 48h >= 24h)', 48, 1, 222000, N'PENDING', NULL, 0, N'Khách gửi yêu cầu hủy hợp lệ qua UC12'),

    (N'BK-2010', N'U_CUST_1', N'FC Phủi Sài Gòn',  N'0918224689', N'S7-1',  N'2026-12-11', N'S3', N'SINGLE',    N'COMPLETED',
     740000, 0, 740000, 222000, 518000, N'19:00', N'20:30', N'QR', NULL, NULL, NULL, 0, 0, NULL, NULL, 1, N'Trận đã hoàn tất & đánh giá 5 sao'),

    (N'BK-2012', N'U_CUST_2', N'Bách Khoa FC',     N'0903881456', N'S5-1',  N'2026-12-10', N'S2', N'SINGLE',    N'COMPLETED',
     390000, 0, 390000, 117000, 273000, N'17:30', N'19:00', N'CASH', NULL, NULL, NULL, 0, 0, NULL, NULL, 1, N'Trận đã hoàn tất & đánh giá 5 sao'),

    (N'BK-2018', N'U_CUST_3', N'FC Doanh Nhân',    N'0988776655', N'S11-1', N'2026-12-11', N'S3', N'SINGLE',    N'COMPLETED',
     1650000, 0, 1650000, 495000, 1155000, N'19:00', N'20:30', N'QR', NULL, NULL, NULL, 0, 0, NULL, NULL, 1, N'Trận đã hoàn tất & đánh giá 4 sao');

-- 3.9 Chi tiet dich vu gan vao tung don
INSERT INTO [dbo].[BookingServices] ([BookingId], [ServiceId], [Name], [Price], [Qty], [Source])
VALUES
    (N'BK-2038', N'SV2', N'Bộ 14 Áo Pitch phân đội',          70000,  1, N'ONLINE'),
    (N'BK-2038', N'SV4', N'Nước điện giải Revive lạnh',       15000,  5, N'EXTRA'),
    (N'BK-2038', N'SV5', N'Thùng đá lạnh & 15 ly nhựa',       20000,  1, N'EXTRA'),
    (N'BK-2030', N'SV1', N'Bóng thi đấu chuẩn FIFA',          50000,  1, N'ONLINE'),
    (N'BK-2042', N'SV3', N'Thùng nước suối & điện giải lạnh', 120000, 1, N'ONLINE'),
    (N'BK-2048', N'SV6', N'Thuê Trọng tài điều khiển trận',   200000, 1, N'ONLINE'),
    (N'BK-2025', N'SV1', N'Bóng thi đấu chuẩn FIFA',          50000,  1, N'ONLINE'),
    (N'BK-2025', N'SV4', N'Nước điện giải Revive lạnh',       15000,  6, N'EXTRA');

-- 3.10 Lich bao tri san (UC18)
INSERT INTO [dbo].[Maintenances] ([Id], [PitchId], [Date], [SlotIds], [Reason])
VALUES
    (N'MT-01', N'S5-6', N'2026-12-13', N'["S2","S3","S4"]', N'Bảo trì tụ điện cột đèn pha số 2');

-- 3.11 Danh gia & Phan hoi Admin (UC13)
INSERT INTO [dbo].[Reviews] ([Id], [BookingId], [PitchId], [UserName], [Stars], [Comment], [CreatedAt], [Reply], [RepliedBy], [RepliedAt])
VALUES
    (N'RV-1', N'BK-2010', N'S7-1',  N'FC Phủi Sài Gòn', 5,
     N'Mặt cỏ êm, đèn sáng rõ, Sân 7 - Số 1 rộng rãi đá cực đã.', N'11/12/2026',
     N'Cảm ơn anh em FC Phủi Sài Gòn đã tin tưởng! Sân 7 - Số 1 luôn được bảo dưỡng hạt cao su hàng tuần ạ.',
     N'Trần Quốc Bảo (Admin)', N'11/12/2026 10:15'),

    (N'RV-2', N'BK-2012', N'S5-1',  N'Bách Khoa FC',    5,
     N'Nhân viên hỗ trợ check-in nhanh, nước uống ướp lạnh sẵn.', N'12/12/2026', N'', N'', N''),

    (N'RV-3', N'BK-2018', N'S11-1', N'FC Doanh Nhân',   4,
     N'Sân 11 rộng đẹp nhưng khu vực gửi xe giờ cao điểm hơi đông, mong sân bổ sung thêm nhân viên điều xe.', N'13/12/2026', N'', N'', N'');

-- 3.12 Thong bao
INSERT INTO [dbo].[Notifications] ([Id], [Target], [Title], [Message], [Time], [Read])
VALUES
    (N'NF-1', N'CUSTOMER', N'Nhắc lịch thi đấu hôm nay (UC22)', N'Sân 5 - Số 5 khung 20:30–22:00 sẽ bắt đầu sau 2 giờ nữa.', N'14:15', 0),
    (N'NF-2', N'CUSTOMER', N'Xác nhận đặt cọc thành công #BK-2042', N'Payment Gateway đã ghi nhận 150.000đ tiền cọc cho Sân 5 - Số 5 (13/12).', N'13:40', 0);

-- 3.13 Lich su doanh thu 7 ngay
INSERT INTO [dbo].[DailyRevenueHistory] ([Day], [Recurring], [Single], [Service])
VALUES
    (N'T2 (07/12)', 4800000, 1200000,  800000),
    (N'T3 (08/12)', 5600000, 1600000, 1000000),
    (N'T4 (09/12)', 5400000, 1550000,  950000),
    (N'T5 (10/12)', 5900000, 1650000, 1050000),
    (N'T6 (11/12)', 6200000, 2000000, 1200000),
    (N'T7 (12/12)', 6900000, 3100000, 1500000),
    (N'CN (13/12)', 6500000, 2900000, 1400000);
GO

-- ============================================================================
-- 4. KIEM TRA SO BAN GHI SAU KHI CHAY
-- ============================================================================
SELECT N'OwnerAccounts'       AS [Bang], COUNT(*) AS [SoDong] FROM [dbo].[OwnerAccounts]
UNION ALL SELECT N'StaffMembers',        COUNT(*) FROM [dbo].[StaffMembers]
UNION ALL SELECT N'Users',               COUNT(*) FROM [dbo].[Users]
UNION ALL SELECT N'BusinessPolicies',    COUNT(*) FROM [dbo].[BusinessPolicies]
UNION ALL SELECT N'Pitches',             COUNT(*) FROM [dbo].[Pitches]
UNION ALL SELECT N'TimeSlots',           COUNT(*) FROM [dbo].[TimeSlots]
UNION ALL SELECT N'Services',            COUNT(*) FROM [dbo].[Services]
UNION ALL SELECT N'Bookings',            COUNT(*) FROM [dbo].[Bookings]
UNION ALL SELECT N'BookingServices',     COUNT(*) FROM [dbo].[BookingServices]
UNION ALL SELECT N'Maintenances',        COUNT(*) FROM [dbo].[Maintenances]
UNION ALL SELECT N'Reviews',             COUNT(*) FROM [dbo].[Reviews]
UNION ALL SELECT N'Notifications',       COUNT(*) FROM [dbo].[Notifications]
UNION ALL SELECT N'DailyRevenueHistory', COUNT(*) FROM [dbo].[DailyRevenueHistory];
GO
