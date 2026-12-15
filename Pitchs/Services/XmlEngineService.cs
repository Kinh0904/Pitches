using System.Text;
using System.Xml;
using System.Xml.Schema;
using System.Xml.Serialization;
using System.Xml.XPath;
using System.Xml.Xsl;
using System.Globalization;
using FieldFootsApi.Data;
using FieldFootsApi.Models;
using Microsoft.EntityFrameworkCore;

namespace FieldFootsApi.Services;

/// <summary>
/// Xử lý tạo XML cấu hình/lịch sân/hóa đơn/báo cáo, kiểm tra XSD, truy vấn XPath và biến đổi XSLT.
/// </summary>
public class XmlEngineService
{
    private readonly AppDbContext _db;
    private readonly IWebHostEnvironment _env;

    public XmlEngineService(AppDbContext db, IWebHostEnvironment env)
    {
        _db = db;
        _env = env;
    }

    public async Task<string> TaoXmlCauHinhAsync()
    {
        var pol = await _db.BusinessPolicies.FirstOrDefaultAsync() ?? new BusinessPolicy();
        var pitches = await _db.Pitches.OrderBy(p => p.Id).ToListAsync();
        var slots = await _db.TimeSlots.OrderBy(t => t.Start).ToListAsync();

        var cfg = new CauHinhKhuVanDongXml
        {
            ChinhSachKinhDoanh = new ChinhSachKinhDoanhXml
            {
                TyLeCoc = pol.DepositPercent,
                GiuChoPhut = pol.HoldMinutes,
                HuyHoanCocGio = pol.RefundCutoffHours,
                GiamGiaDinhKy = pol.RecurringDiscountPercent,
                PhuThuCuoiTuan = pol.WeekendSurchargePercent
            },
            BangGiaCoBan = pol.Prices.Select(kv => new GiaLoaiSanXml
            {
                Ma = kv.Key,
                ThapDiem = kv.Value.Low,
                CaoDiem = kv.Value.Peak,
                GioVang = kv.Value.Gold,
                ToiMuon = kv.Value.Late
            }).ToList(),
            DanhSachSan = pitches.Select(p => new SanXml
            {
                Ma = p.Id,
                Ten = p.Name,
                Loai = p.Type,
                LaSanGhep = p.IsMerged ? "true" : "false",
                HoatDong = p.Active ? "true" : "false",
                DanhGia = p.Rating
            }).ToList(),
            DanhSachKhungGio = slots.Select(s => new KhungGioCauHinhXml
            {
                Ma = s.Id,
                BatDau = s.Start,
                KetThuc = s.End,
                NhomGia = s.Tier,
                ApDung = s.PitchTypes.Count > 0 ? string.Join(",", s.PitchTypes) : "San5,San7,San11",
                GiaSan5 = s.PricesSan5,
                GiaSan7 = s.PricesSan7,
                GiaSan11 = s.PricesSan11
            }).ToList()
        };

        return ChuyenDoiSangXml(cfg);
    }

    public (bool hopLe, List<string> danhSachLoi) KiemTraXsdCauHinh(string xmlContent)
        => KiemTraXsd(xmlContent, "stadium_config.xsd");

    private (bool hopLe, List<string> danhSachLoi) KiemTraXsd(string xmlContent, string schemaFile)
    {
        var errors = new List<string>();
        if (string.IsNullOrWhiteSpace(xmlContent))
            return (false, new List<string> { "Nội dung XML đang trống." });

        try
        {
            var xsdPath = Path.Combine(_env.ContentRootPath, "XmlData", "Schemas", schemaFile);
            if (!File.Exists(xsdPath))
                return (false, new List<string> { $"Không tìm thấy schema: {schemaFile}." });

            var settings = new XmlReaderSettings
            {
                DtdProcessing = DtdProcessing.Prohibit,
                XmlResolver = null,
                ValidationType = ValidationType.Schema,
                MaxCharactersInDocument = 1_000_000
            };
            settings.Schemas.XmlResolver = null;
            using (var xsdReader = XmlReader.Create(xsdPath, new XmlReaderSettings
            {
                DtdProcessing = DtdProcessing.Prohibit,
                XmlResolver = null
            }))
            {
                settings.Schemas.Add(null, xsdReader);
            }
            settings.ValidationEventHandler += (_, e) => errors.Add($"XSD ({e.Severity}): {e.Message}");

            using var sr = new StringReader(xmlContent);
            using var reader = XmlReader.Create(sr, settings);
            while (reader.Read()) { }
        }
        catch (Exception ex)
        {
            errors.Add($"Lỗi cú pháp XML: {ex.Message}");
        }

        return (errors.Count == 0, errors);
    }

    public async Task<KetQuaXuLy<object>> NhapXmlCauHinhAsync(string xmlContent)
    {
        var (valid, errors) = KiemTraXsdCauHinh(xmlContent);
        if (!valid)
            return new(false, "Cấu hình XML không hợp lệ.", new { errors });

        CauHinhKhuVanDongXml? config;
        try
        {
            var serializer = new XmlSerializer(typeof(CauHinhKhuVanDongXml));
            var settings = new XmlReaderSettings
            {
                DtdProcessing = DtdProcessing.Prohibit,
                XmlResolver = null,
                MaxCharactersInDocument = 1_000_000
            };
            using var sr = new StringReader(xmlContent);
            using var reader = XmlReader.Create(sr, settings);
            config = serializer.Deserialize(reader) as CauHinhKhuVanDongXml;
        }
        catch (Exception ex)
        {
            return new(false, $"Không thể đọc cấu hình XML: {ex.Message}");
        }

        if (config is null || config.ChinhSachKinhDoanh is null)
            return new(false, "Cấu hình XML thiếu chính sách kinh doanh.");

        var duplicatePitch = config.DanhSachSan.GroupBy(x => x.Ma, StringComparer.OrdinalIgnoreCase).FirstOrDefault(g => g.Count() > 1);
        if (duplicatePitch is not null)
            return new(false, $"Mã sân '{duplicatePitch.Key}' bị lặp trong XML.");

        var duplicateSlot = config.DanhSachKhungGio.GroupBy(x => x.Ma, StringComparer.OrdinalIgnoreCase).FirstOrDefault(g => g.Count() > 1);
        if (duplicateSlot is not null)
            return new(false, $"Mã khung giờ '{duplicateSlot.Key}' bị lặp trong XML.");

        var duplicatePrice = config.BangGiaCoBan.GroupBy(x => x.Ma, StringComparer.OrdinalIgnoreCase).FirstOrDefault(g => g.Count() > 1);
        if (duplicatePrice is not null)
            return new(false, $"Mã bảng giá '{duplicatePrice.Key}' bị lặp trong XML.");

        var requiredPriceTypes = new HashSet<string>(StringComparer.OrdinalIgnoreCase) { "San5", "San7", "San11" };
        if (!requiredPriceTypes.SetEquals(config.BangGiaCoBan.Select(x => x.Ma)))
            return new(false, "XML phải có đúng ba nhóm giá: San5, San7 và San11.");

        foreach (var pitch in config.DanhSachSan)
        {
            if (string.IsNullOrWhiteSpace(pitch.Ma) || string.IsNullOrWhiteSpace(pitch.Ten)
                || pitch.Loai is not ("San5" or "San7" or "San11")
                || !bool.TryParse(pitch.LaSanGhep, out _) || !bool.TryParse(pitch.HoatDong, out _)
                || pitch.DanhGia is < 0 or > 5)
                return new(false, $"Thông tin sân '{pitch.Ma}' không hợp lệ.");
        }

        var allowedTypes = new HashSet<string>(StringComparer.OrdinalIgnoreCase) { "San5", "San7", "San11" };
        var allowedTiers = new HashSet<string>(StringComparer.OrdinalIgnoreCase) { "low", "peak", "gold", "late" };
        foreach (var slot in config.DanhSachKhungGio)
        {
            if (string.IsNullOrWhiteSpace(slot.Ma)
                || !TimeOnly.TryParseExact(slot.BatDau, "HH:mm", CultureInfo.InvariantCulture, DateTimeStyles.None, out var start)
                || !TimeOnly.TryParseExact(slot.KetThuc, "HH:mm", CultureInfo.InvariantCulture, DateTimeStyles.None, out var end)
                || end <= start || !allowedTiers.Contains(slot.NhomGia))
                return new(false, $"Khung giờ '{slot.Ma}' không hợp lệ.");

            var pitchTypes = slot.ApDung.Split(',', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries);
            if (pitchTypes.Length == 0 || pitchTypes.Any(type => !allowedTypes.Contains(type)))
                return new(false, $"Danh sách loại sân áp dụng cho khung giờ '{slot.Ma}' không hợp lệ.");
        }

        var transaction = await _db.Database.BeginTransactionAsync();
        try
        {
            var policy = await _db.BusinessPolicies.FirstOrDefaultAsync();
            if (policy is null)
            {
                policy = new BusinessPolicy();
                await _db.BusinessPolicies.AddAsync(policy);
            }

            policy.DepositPercent = config.ChinhSachKinhDoanh.TyLeCoc;
            policy.HoldMinutes = config.ChinhSachKinhDoanh.GiuChoPhut;
            policy.RefundCutoffHours = config.ChinhSachKinhDoanh.HuyHoanCocGio;
            policy.RecurringDiscountPercent = config.ChinhSachKinhDoanh.GiamGiaDinhKy;
            policy.WeekendSurchargePercent = config.ChinhSachKinhDoanh.PhuThuCuoiTuan;
            policy.Prices = config.BangGiaCoBan.ToDictionary(
                item => item.Ma,
                item => new BangGiaMucGio
                {
                    Low = item.ThapDiem,
                    Peak = item.CaoDiem,
                    Gold = item.GioVang,
                    Late = item.ToiMuon
                },
                StringComparer.OrdinalIgnoreCase);

            var pitches = await _db.Pitches.ToDictionaryAsync(x => x.Id, StringComparer.OrdinalIgnoreCase);
            foreach (var item in config.DanhSachSan)
            {
                if (!pitches.TryGetValue(item.Ma, out var pitch))
                {
                    pitch = new Pitch
                    {
                        Id = item.Ma,
                        TypeLabel = item.Loai switch { "San5" => "Sân 5 người", "San7" => "Sân 7 người", _ => "Sân 11 người" }
                    };
                    await _db.Pitches.AddAsync(pitch);
                }
                pitch.Name = item.Ten;
                pitch.Type = item.Loai;
                pitch.IsMerged = bool.Parse(item.LaSanGhep);
                pitch.Active = bool.Parse(item.HoatDong);
                pitch.Rating = item.DanhGia;
            }

            var slots = await _db.TimeSlots.ToDictionaryAsync(x => x.Id, StringComparer.OrdinalIgnoreCase);
            foreach (var item in config.DanhSachKhungGio)
            {
                if (!slots.TryGetValue(item.Ma, out var slot))
                {
                    slot = new TimeSlot { Id = item.Ma };
                    await _db.TimeSlots.AddAsync(slot);
                }
                slot.Start = item.BatDau;
                slot.End = item.KetThuc;
                slot.Label = $"{item.BatDau} – {item.KetThuc}";
                slot.Tier = item.NhomGia.ToLowerInvariant();
                slot.TierLabel = slot.Tier switch
                {
                    "low" => "Thấp điểm", "peak" => "Cao điểm", "gold" => "Giờ vàng", _ => "Tối muộn"
                };
                slot.PitchTypes = item.ApDung.Split(',', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries).ToList();
                slot.PricesSan5 = item.GiaSan5;
                slot.PricesSan7 = item.GiaSan7;
                slot.PricesSan11 = item.GiaSan11;
            }

            await _db.SaveChangesAsync();
            await transaction.CommitAsync();
            return new(true, "Đã kiểm tra XSD và áp dụng cấu hình XML vào SQL Server.", new
            {
                soSan = config.DanhSachSan.Count,
                soKhungGio = config.DanhSachKhungGio.Count,
                soNhomGia = config.BangGiaCoBan.Count
            });
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync();
            return new(false, $"Không thể áp dụng cấu hình XML: {ex.Message}");
        }
        finally
        {
            await transaction.DisposeAsync();
        }
    }

    public async Task<string> TaoXmlLichSanAsync(string? dateStr = null)
    {
        var targetDate = string.IsNullOrWhiteSpace(dateStr) ? DbInitializer.NgayMacDinh : dateStr.Trim();
        var pol = await _db.BusinessPolicies.FirstOrDefaultAsync() ?? new BusinessPolicy();
        var pitches = await _db.Pitches.OrderBy(p => p.Id).ToListAsync();
        var slots = await _db.TimeSlots.OrderBy(t => t.Start).ToListAsync();
        var bks = await _db.Bookings.Where(b => b.Date == targetDate).ToListAsync();
        var mnts = await _db.Maintenances.Where(m => m.Date == targetDate).ToListAsync();

        var doc = new LichSanTrongXml { Ngay = targetDate };
        foreach (var p in pitches)
        {
            var pXml = new SanLichXml
            {
                Ma = p.Id,
                Ten = p.Name,
                Loai = p.Type,
                LaSanGhep = p.IsMerged ? "true" : "false"
            };

            foreach (var s in slots)
            {
                if (!ScheduleService.KiemTraKhungGioApDungChoSan(s, p)) continue;
                var st = ScheduleService.KiemTraTrangThaiO(pol, bks, mnts, targetDate, p, s);
                var code = st.Status switch
                {
                    "FREE" => "TRONG",
                    "HOLDING" => "GIU_CHO",
                    "MAINTENANCE" => "BAO_TRI",
                    _ => "DA_DAT"
                };
                pXml.KhungGio.Add(new KhungGioLichXml
                {
                    Ma = s.Id,
                    BatDau = s.Start,
                    KetThuc = s.End,
                    TrangThai = code,
                    Gia = st.Price
                });
            }
            doc.San.Add(pXml);
        }

        return ChuyenDoiSangXml(doc);
    }

    public async Task<(bool ok, int count, List<string> items, string? error)> TruyVanXPathLichSanAsync(string? dateStr, string xpathExpr)
    {
        try
        {
            var xml = await TaoXmlLichSanAsync(dateStr);
            using var sr = new StringReader(xml);
            var doc = new XPathDocument(sr);
            var nav = doc.CreateNavigator();
            var eval = nav.Evaluate(xpathExpr);

            var outItems = new List<string>();
            if (eval is XPathNodeIterator it)
            {
                while (it.MoveNext())
                {
                    var cur = it.Current;
                    if (cur is not null)
                        outItems.Add(cur.NodeType == XPathNodeType.Element ? cur.OuterXml : $"{cur.Name} = \"{cur.Value}\"");
                }
            }
            else if (eval is not null)
            {
                outItems.Add($"{eval}");
            }

            return (true, outItems.Count, outItems, null);
        }
        catch (Exception ex)
        {
            return (false, 0, new List<string>(), $"Lỗi XPath: {ex.Message}");
        }
    }

    public async Task<string?> TaoXmlHoaDonAsync(string bookingId)
    {
        var bk = await _db.Bookings.FirstOrDefaultAsync(b => b.Id == bookingId);
        if (bk is null) return null;

        var pitch = await _db.Pitches.FirstOrDefaultAsync(p => p.Id == bk.PitchId);
        var slot = await _db.TimeSlots.FirstOrDefaultAsync(s => s.Id == bk.SlotId);
        var srvLines = await _db.BookingServices.Where(x => x.BookingId == bk.Id).ToListAsync();

        var items = srvLines.Select(s => new MucDichVuHoaDonXml
        {
            Nguon = s.Source == "EXTRA" ? "PhatSinhTaiSan" : "DatTruocOnline",
            Ten = s.Name,
            SoLuong = s.Qty,
            DonGia = s.Price,
            ThanhTien = s.Price * s.Qty
        }).ToList();

        var total = Math.Max(0, bk.PitchPrice - bk.DiscountAmount + items.Sum(x => x.ThanhTien));
        var due = Math.Max(0, total - bk.DepositAmount);

        var model = new HoaDonSanBongXml
        {
            MaDon = bk.Id,
            NgayXuat = bk.Date,
            KhachHang = new KhachHangHoaDonXml { Ten = bk.CustomerName, DienThoai = bk.CustomerPhone },
            ThongTinSan = new ThongTinSanHoaDonXml
            {
                MaSan = bk.PitchId,
                TenSan = pitch?.Name ?? bk.PitchId,
                KhungGio = slot?.Label ?? bk.SlotId,
                TienSan = bk.PitchPrice,
                GiamGia = bk.DiscountAmount
            },
            DichVu = items,
            ThanhToan = new ThanhToanHoaDonXml { TongCong = total, DaDatCoc = bk.DepositAmount, ConPhaiThu = due }
        };

        var xml = ChuyenDoiSangXml(model);
        var (valid, errors) = KiemTraXsd(xml, "invoice.xsd");
        if (!valid)
            throw new InvalidDataException("Hóa đơn XML không hợp lệ theo invoice.xsd: " + string.Join("; ", errors));
        return xml;
    }

    public async Task<string?> BienDoiHoaDonXsltAsync(string bookingId)
    {
        var xml = await TaoXmlHoaDonAsync(bookingId);
        if (xml is null) return null;

        var xsltPath = Path.Combine(_env.ContentRootPath, "XmlData", "Templates", "invoice_template.xslt");
        if (!File.Exists(xsltPath)) return $"<pre>{System.Net.WebUtility.HtmlEncode(xml)}</pre>";

        var xslt = new XslCompiledTransform();
        xslt.Load(xsltPath);

        using var xr = XmlReader.Create(new StringReader(xml));
        using var sw = new StringWriter();
        xslt.Transform(xr, null, sw);
        return sw.ToString();
    }

    public async Task<string> TaoXmlBaoCaoDoanhThuAsync()
    {
        var history = await _db.DailyRevenueHistory.OrderBy(d => d.Id).ToListAsync();
        var bookings = await _db.Bookings.ToListAsync();

        var model = new BaoCaoDoanhThuXml
        {
            DoanhThu7Ngay = history.Select(d => new DoanhThuNgayXml
            {
                Ten = d.Day,
                DatDinhKy = d.Recurring,
                DatLe = d.Single,
                DichVu = d.Service,
                Tong = d.Recurring + d.Single + d.Service
            }).ToList(),
            ThongKeDonHienTai = new ThongKeDonXml
            {
                TongSoDon = bookings.Count,
                Don = bookings.Select(b => new TomTatDonXml
                {
                    Ma = b.Id,
                    San = b.PitchId,
                    Ngay = b.Date,
                    TrangThai = b.Status,
                    TongTien = b.TotalAmount,
                    DaCoc = b.DepositAmount
                }).ToList()
            }
        };

        return ChuyenDoiSangXml(model);
    }

    private static string ChuyenDoiSangXml<T>(T value)
    {
        var serializer = new XmlSerializer(typeof(T));
        var ns = new XmlSerializerNamespaces();
        ns.Add(string.Empty, string.Empty);

        var settings = new XmlWriterSettings
        {
            Indent = true,
            Encoding = new UTF8Encoding(false),
            OmitXmlDeclaration = false
        };
        using var ms = new MemoryStream();
        using var xw = XmlWriter.Create(ms, settings);
        serializer.Serialize(xw, value, ns);
        return Encoding.UTF8.GetString(ms.ToArray());
    }
}
