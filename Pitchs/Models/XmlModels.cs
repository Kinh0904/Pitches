using System.Xml.Serialization;

namespace FieldFootsApi.Models;

[XmlRoot("KhuVanDong")]
public class CauHinhKhuVanDongXml
{
    [XmlAttribute("ten")]
    public string Ten { get; set; } = "PitchPro Arena";

    [XmlAttribute("coSo")]
    public string CoSo { get; set; } = "Nam Sài Gòn";

    [XmlElement("ChinhSachKinhDoanh")]
    public ChinhSachKinhDoanhXml ChinhSachKinhDoanh { get; set; } = new();

    [XmlArray("BangGiaCoBan"), XmlArrayItem("LoaiSan")]
    public List<GiaLoaiSanXml> BangGiaCoBan { get; set; } = new();

    [XmlArray("DanhSachSan"), XmlArrayItem("San")]
    public List<SanXml> DanhSachSan { get; set; } = new();

    [XmlArray("DanhSachKhungGio"), XmlArrayItem("KhungGio")]
    public List<KhungGioCauHinhXml> DanhSachKhungGio { get; set; } = new();
}

public class ChinhSachKinhDoanhXml
{
    [XmlAttribute("tyLeCoc")]
    public int TyLeCoc { get; set; }

    [XmlAttribute("giuChoPhut")]
    public int GiuChoPhut { get; set; }

    [XmlAttribute("huyHoanCocGio")]
    public int HuyHoanCocGio { get; set; }

    [XmlAttribute("giamGiaDinhKy")]
    public int GiamGiaDinhKy { get; set; }

    [XmlAttribute("phuThuCuoiTuan")]
    public int PhuThuCuoiTuan { get; set; }
}

public class GiaLoaiSanXml
{
    [XmlAttribute("ma")]
    public string Ma { get; set; } = string.Empty;

    [XmlAttribute("thapDiem")]
    public decimal ThapDiem { get; set; }

    [XmlAttribute("caoDiem")]
    public decimal CaoDiem { get; set; }

    [XmlAttribute("gioVang")]
    public decimal GioVang { get; set; }

    [XmlAttribute("toiMuon")]
    public decimal ToiMuon { get; set; }
}

public class SanXml
{
    [XmlAttribute("ma")]
    public string Ma { get; set; } = string.Empty;

    [XmlAttribute("ten")]
    public string Ten { get; set; } = string.Empty;

    [XmlAttribute("loai")]
    public string Loai { get; set; } = string.Empty;

    [XmlAttribute("laSanGhep")]
    public string LaSanGhep { get; set; } = "false";

    [XmlAttribute("hoatDong")]
    public string HoatDong { get; set; } = "true";

    [XmlAttribute("danhGia")]
    public double DanhGia { get; set; }
}

public class KhungGioCauHinhXml
{
    [XmlAttribute("ma")]
    public string Ma { get; set; } = string.Empty;

    [XmlAttribute("batDau")]
    public string BatDau { get; set; } = string.Empty;

    [XmlAttribute("ketThuc")]
    public string KetThuc { get; set; } = string.Empty;

    [XmlAttribute("nhomGia")]
    public string NhomGia { get; set; } = string.Empty;

    [XmlAttribute("apDung")]
    public string ApDung { get; set; } = string.Empty;

    [XmlAttribute("giaSan5")]
    public decimal GiaSan5 { get; set; }

    [XmlAttribute("giaSan7")]
    public decimal GiaSan7 { get; set; }

    [XmlAttribute("giaSan11")]
    public decimal GiaSan11 { get; set; }
}

[XmlRoot("LichSanTrong")]
public class LichSanTrongXml
{
    [XmlAttribute("ngay")]
    public string Ngay { get; set; } = string.Empty;

    [XmlElement("San")]
    public List<SanLichXml> San { get; set; } = new();
}

public class SanLichXml
{
    [XmlAttribute("ma")]
    public string Ma { get; set; } = string.Empty;

    [XmlAttribute("ten")]
    public string Ten { get; set; } = string.Empty;

    [XmlAttribute("loai")]
    public string Loai { get; set; } = string.Empty;

    [XmlAttribute("laSanGhep")]
    public string LaSanGhep { get; set; } = "false";

    [XmlElement("KhungGio")]
    public List<KhungGioLichXml> KhungGio { get; set; } = new();
}

public class KhungGioLichXml
{
    [XmlAttribute("ma")]
    public string Ma { get; set; } = string.Empty;

    [XmlAttribute("batDau")]
    public string BatDau { get; set; } = string.Empty;

    [XmlAttribute("ketThuc")]
    public string KetThuc { get; set; } = string.Empty;

    [XmlAttribute("trangThai")]
    public string TrangThai { get; set; } = "TRONG";

    [XmlAttribute("gia")]
    public decimal Gia { get; set; }
}

[XmlRoot("HoaDonSanBong")]
public class HoaDonSanBongXml
{
    [XmlAttribute("maDon")]
    public string MaDon { get; set; } = string.Empty;

    [XmlAttribute("ngayXuat")]
    public string NgayXuat { get; set; } = string.Empty;

    [XmlElement("CoSo")]
    public CoSoHoaDonXml CoSo { get; set; } = new();

    [XmlElement("KhachHang")]
    public KhachHangHoaDonXml KhachHang { get; set; } = new();

    [XmlElement("ThongTinSan")]
    public ThongTinSanHoaDonXml ThongTinSan { get; set; } = new();

    [XmlArray("DichVu"), XmlArrayItem("Muc")]
    public List<MucDichVuHoaDonXml> DichVu { get; set; } = new();

    [XmlElement("ThanhToan")]
    public ThanhToanHoaDonXml ThanhToan { get; set; } = new();
}

public class CoSoHoaDonXml
{
    [XmlAttribute("ten")]
    public string Ten { get; set; } = "PitchPro Arena — Nam Sài Gòn";

    [XmlAttribute("mst")]
    public string Mst { get; set; } = "0318889999";
}

public class KhachHangHoaDonXml
{
    [XmlAttribute("ten")]
    public string Ten { get; set; } = string.Empty;

    [XmlAttribute("dienThoai")]
    public string DienThoai { get; set; } = string.Empty;
}

public class ThongTinSanHoaDonXml
{
    [XmlAttribute("maSan")]
    public string MaSan { get; set; } = string.Empty;

    [XmlAttribute("tenSan")]
    public string TenSan { get; set; } = string.Empty;

    [XmlAttribute("khungGio")]
    public string KhungGio { get; set; } = string.Empty;

    [XmlAttribute("tienSan")]
    public decimal TienSan { get; set; }

    [XmlAttribute("giamGia")]
    public decimal GiamGia { get; set; }
}

public class MucDichVuHoaDonXml
{
    [XmlAttribute("nguon")]
    public string Nguon { get; set; } = string.Empty;

    [XmlAttribute("ten")]
    public string Ten { get; set; } = string.Empty;

    [XmlAttribute("soLuong")]
    public int SoLuong { get; set; }

    [XmlAttribute("donGia")]
    public decimal DonGia { get; set; }

    [XmlAttribute("thanhTien")]
    public decimal ThanhTien { get; set; }
}

public class ThanhToanHoaDonXml
{
    [XmlAttribute("tongCong")]
    public decimal TongCong { get; set; }

    [XmlAttribute("daDatCoc")]
    public decimal DaDatCoc { get; set; }

    [XmlAttribute("conPhaiThu")]
    public decimal ConPhaiThu { get; set; }
}

[XmlRoot("BaoCaoDoanhThu")]
public class BaoCaoDoanhThuXml
{
    [XmlAttribute("khuVanDong")]
    public string KhuVanDong { get; set; } = "PitchPro Arena";

    [XmlAttribute("ky")]
    public string Ky { get; set; } = "2026-12";

    [XmlArray("DoanhThu7Ngay"), XmlArrayItem("Ngay")]
    public List<DoanhThuNgayXml> DoanhThu7Ngay { get; set; } = new();

    [XmlElement("ThongKeDonHienTai")]
    public ThongKeDonXml ThongKeDonHienTai { get; set; } = new();
}

public class DoanhThuNgayXml
{
    [XmlAttribute("ten")]
    public string Ten { get; set; } = string.Empty;

    [XmlAttribute("datDinhKy")]
    public decimal DatDinhKy { get; set; }

    [XmlAttribute("datLe")]
    public decimal DatLe { get; set; }

    [XmlAttribute("dichVu")]
    public decimal DichVu { get; set; }

    [XmlAttribute("tong")]
    public decimal Tong { get; set; }
}

public class ThongKeDonXml
{
    [XmlAttribute("tongSoDon")]
    public int TongSoDon { get; set; }

    [XmlElement("Don")]
    public List<TomTatDonXml> Don { get; set; } = new();
}

public class TomTatDonXml
{
    [XmlAttribute("ma")]
    public string Ma { get; set; } = string.Empty;

    [XmlAttribute("san")]
    public string San { get; set; } = string.Empty;

    [XmlAttribute("ngay")]
    public string Ngay { get; set; } = string.Empty;

    [XmlAttribute("trangThai")]
    public string TrangThai { get; set; } = string.Empty;

    [XmlAttribute("tongTien")]
    public decimal TongTien { get; set; }

    [XmlAttribute("daCoc")]
    public decimal DaCoc { get; set; }
}
