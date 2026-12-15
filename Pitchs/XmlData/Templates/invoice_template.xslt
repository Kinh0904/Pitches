<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" encoding="UTF-8" />
  <xsl:template match="/HoaDonSanBong">
    <div style="font-family:'Segoe UI',sans-serif;max-width:720px;margin:20px auto;border:2px solid #1B4332;border-radius:14px;padding:22px;background:#fff;color:#0f172a;">
      <div style="display:flex;justify-content:space-between;border-bottom:2px dashed #cbd5e1;padding-bottom:12px;margin-bottom:14px;">
        <div>
          <strong style="font-size:18px;color:#1B4332;"><xsl:value-of select="CoSo/@ten"/></strong>
          <div style="font-size:12px;color:#475569;">MST: <xsl:value-of select="CoSo/@mst"/></div>
        </div>
        <div style="text-align:right;">
          <strong style="color:#047857;">HÓA ĐƠN TẤT TOÁN (XSLT)</strong>
          <div style="font-size:12px;">Mã đơn: <b><xsl:value-of select="@maDon"/></b> • Ngày: <xsl:value-of select="@ngayXuat"/></div>
        </div>
      </div>
      <div style="font-size:13.5px;margin-bottom:12px;">
        <div><b>Khách hàng:</b> <xsl:value-of select="KhachHang/@ten"/> (<xsl:value-of select="KhachHang/@dienThoai"/>)</div>
        <div><b>Sân thi đấu:</b> <xsl:value-of select="ThongTinSan/@tenSan"/> • Khung giờ: <xsl:value-of select="ThongTinSan/@khungGio"/></div>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:14px;">
        <thead>
          <tr style="background:#f1f5f9;">
            <th style="text-align:left;padding:8px;border:1px solid #cbd5e1;">Khoản mục</th>
            <th style="text-align:center;padding:8px;border:1px solid #cbd5e1;">Nguồn</th>
            <th style="text-align:center;padding:8px;border:1px solid #cbd5e1;">SL</th>
            <th style="text-align:right;padding:8px;border:1px solid #cbd5e1;">Thành tiền</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="padding:8px;border:1px solid #cbd5e1;">Tiền thuê sân</td>
            <td style="text-align:center;padding:8px;border:1px solid #cbd5e1;">Lịch sân</td>
            <td style="text-align:center;padding:8px;border:1px solid #cbd5e1;">1</td>
            <td style="text-align:right;padding:8px;border:1px solid #cbd5e1;"><xsl:value-of select="ThongTinSan/@tienSan"/>đ</td>
          </tr>
          <xsl:for-each select="DichVu/Muc">
            <tr>
              <td style="padding:8px;border:1px solid #cbd5e1;"><xsl:value-of select="@ten"/></td>
              <td style="text-align:center;padding:8px;border:1px solid #cbd5e1;"><xsl:value-of select="@nguon"/></td>
              <td style="text-align:center;padding:8px;border:1px solid #cbd5e1;"><xsl:value-of select="@soLuong"/></td>
              <td style="text-align:right;padding:8px;border:1px solid #cbd5e1;"><xsl:value-of select="@thanhTien"/>đ</td>
            </tr>
          </xsl:for-each>
        </tbody>
      </table>
      <div style="background:#ecfdf5;border:1px solid #10b981;border-radius:10px;padding:12px;font-size:13.5px;">
        <div style="display:flex;justify-content:space-between;"><span>Tổng giá trị hóa đơn:</span><b><xsl:value-of select="ThanhToan/@tongCong"/>đ</b></div>
        <div style="display:flex;justify-content:space-between;color:#059669;"><span>Đã đặt cọc trước:</span><b>-<xsl:value-of select="ThanhToan/@daDatCoc"/>đ</b></div>
        <div style="display:flex;justify-content:space-between;font-size:16px;color:#1B4332;margin-top:6px;border-top:1px dashed #6ee7b7;padding-top:6px;">
          <span><b>CÒN PHẢI THU:</b></span>
          <b><xsl:value-of select="ThanhToan/@conPhaiThu"/>đ</b>
        </div>
      </div>
    </div>
  </xsl:template>
</xsl:stylesheet>
