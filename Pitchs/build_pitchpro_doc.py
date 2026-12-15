from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.enum.section import WD_SECTION

out = r'D:\Projects\Webs\Pitchs\Pitchs\Tai-lieu-cong-nghe-va-cau-truc-du-lieu-PitchPro.docx'
doc = Document()
sec = doc.sections[0]
sec.top_margin = Inches(0.65)
sec.bottom_margin = Inches(0.65)
sec.left_margin = Inches(0.72)
sec.right_margin = Inches(0.72)

NAVY = '17324D'
TEAL = '087E8B'
PALE = 'EAF2F6'
LIGHT = 'F5F8FA'
TEXT = '243746'
MUTED = '5B6B78'

styles = doc.styles
normal = styles['Normal']
normal.font.name = 'Aptos'
normal.font.size = Pt(10)
normal.font.color.rgb = RGBColor.from_string(TEXT)
normal.paragraph_format.space_after = Pt(5)
for style_name, size, color in [('Title', 24, NAVY), ('Heading 1', 16, NAVY), ('Heading 2', 12, TEAL)]:
    st = styles[style_name]
    st.font.name = 'Aptos Display' if style_name == 'Title' else 'Aptos'
    st.font.size = Pt(size)
    st.font.bold = True
    st.font.color.rgb = RGBColor.from_string(color)
    st.paragraph_format.space_before = Pt(10 if style_name != 'Title' else 0)
    st.paragraph_format.space_after = Pt(5)

# Word font fallback for Vietnamese and Office renderers.
for st in styles:
    try:
        st._element.rPr.rFonts.set(qn('w:eastAsia'), st.font.name or 'Aptos')
    except Exception:
        pass

header = sec.header.paragraphs[0]
header.text = 'PITCHPRO ARENA  |  TÀI LIỆU GIỚI THIỆU KỸ THUẬT'
header.alignment = WD_ALIGN_PARAGRAPH.RIGHT
for run in header.runs:
    run.font.name = 'Aptos'
    run.font.size = Pt(8)
    run.font.bold = True
    run.font.color.rgb = RGBColor.from_string(MUTED)

footer = sec.footer.paragraphs[0]
footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = footer.add_run('Tài liệu tổng quan công nghệ và dữ liệu  •  14/12/2026')
r.font.name = 'Aptos'; r.font.size = Pt(8); r.font.color.rgb = RGBColor.from_string(MUTED)

def shade(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = tcPr.find(qn('w:shd'))
    if shd is None:
        shd = OxmlElement('w:shd')
        tcPr.append(shd)
    shd.set(qn('w:fill'), fill)

def margins(cell, top=75, start=95, bottom=75, end=95):
    tc = cell._tc
    tcPr = tc.get_or_add_tcPr()
    tcMar = tcPr.first_child_found_in('w:tcMar')
    if tcMar is None:
        tcMar = OxmlElement('w:tcMar')
        tcPr.append(tcMar)
    for m, v in [('top',top),('start',start),('bottom',bottom),('end',end)]:
        el = tcMar.find(qn('w:'+m))
        if el is None:
            el = OxmlElement('w:'+m); tcMar.append(el)
        el.set(qn('w:w'), str(v)); el.set(qn('w:type'), 'dxa')

def repeat_header(row):
    trPr = row._tr.get_or_add_trPr()
    tblHeader = OxmlElement('w:tblHeader')
    tblHeader.set(qn('w:val'), 'true')
    trPr.append(tblHeader)

def set_cell_text(cell, text, bold=False, color=TEXT, size=9):
    cell.text = ''
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.space_before = Pt(0)
    run = p.add_run(text)
    run.font.name = 'Aptos'; run.font.size = Pt(size); run.font.bold = bold
    run.font.color.rgb = RGBColor.from_string(color)
    cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
    margins(cell)

def table(headers, rows, widths, font_size=9):
    t = doc.add_table(rows=1, cols=len(headers))
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.autofit = False
    t.style = 'Table Grid'
    for i, h in enumerate(headers):
        c=t.rows[0].cells[i]; set_cell_text(c,h,True,'FFFFFF',font_size); shade(c,NAVY); c.width=Inches(widths[i])
    repeat_header(t.rows[0])
    for ri, row in enumerate(rows):
        cells=t.add_row().cells
        for i, value in enumerate(row):
            set_cell_text(cells[i],value,False,TEXT,font_size); cells[i].width=Inches(widths[i])
            if ri % 2 == 1: shade(cells[i],LIGHT)
        trPr = t.rows[-1]._tr.get_or_add_trPr()
        trPr.append(OxmlElement('w:cantSplit'))
    doc.add_paragraph().paragraph_format.space_after = Pt(1)
    return t

def bullet(text):
    p=doc.add_paragraph(style='List Bullet')
    p.paragraph_format.space_after=Pt(2)
    p.add_run(text)
    return p

p=doc.add_paragraph(style='Title')
p.add_run('Công nghệ và cấu trúc dữ liệu\nWebsite PitchPro Arena')
p=doc.add_paragraph()
p.paragraph_format.space_after=Pt(10)
r=p.add_run('Tài liệu tổng quan dành cho người xem và người đánh giá dự án')
r.font.name='Aptos'; r.font.size=Pt(11); r.font.color.rgb=RGBColor.from_string(TEAL)

p=doc.add_paragraph()
p.add_run('Tóm tắt. ').bold=True
p.add_run('PitchPro Arena gồm giao diện web, backend ASP.NET Core Web API và cơ sở dữ liệu SQL Server. Website còn có các chức năng XML cho cấu hình, lịch sân, hóa đơn và báo cáo. Giao diện demo giữ một phần dữ liệu trong trình duyệt; backend cung cấp các API làm việc với SQL Server.')

h=doc.add_heading('1. Công nghệ sử dụng', level=1)
tech_rows=[
('Backend','C# và ASP.NET Core Web API trên .NET 10','Xử lý nghiệp vụ, cung cấp route trang và API JSON.'),
('Cơ sở dữ liệu','Microsoft SQL Server','Lưu tài khoản, sân, khung giờ, đơn đặt và dữ liệu vận hành.'),
('ORM','Entity Framework Core SQL Server 8.0.11','Ánh xạ model C# sang bảng SQL và thực hiện truy vấn.'),
('Giao diện','HTML, CSS, JavaScript thuần','Hiển thị trang khách, quản trị, chủ sân và các tương tác demo.'),
('Giao tiếp web','HTTP, JSON và Fetch API','Giao diện gửi yêu cầu tới API; API nhận và trả dữ liệu JSON/XML.'),
('API docs','OpenAPI và Swagger UI','Mô tả, liệt kê và thử các endpoint tại `/swagger`.'),
('XML','XML Serialization, XSD, XPath và XSLT','Tạo/kiểm tra XML, truy vấn lịch và chuyển hóa đơn XML thành HTML.'),
('Tác vụ nền','ASP.NET Core BackgroundService','Tự quét đơn giữ chỗ và xử lý đơn đã hết hạn.'),
('Trạng thái demo','Browser localStorage','Lưu trạng thái mẫu của giao diện trên trình duyệt.')]
table(['Phần','Công nghệ','Vai trò'],tech_rows,[1.22,2.18,3.55],8.8)

h=doc.add_heading('2. Các trang và nhóm API', level=1)
for x in [
    'Các trang web: `/home`, `/customer`, `/admin`, `/owner`.',
    'Các nhóm API: `/api/auth`, `/api/bookings`, `/api/owner`, `/api/schedule`, `/api/services`, `/api/reviews`, `/api/chat` và `/api/xml`.',
    'API xử lý đăng nhập/đăng ký, đặt sân, thanh toán và hoàn tiền, lịch sân, quản trị, tồn kho, đánh giá, chat và XML.',
    'Ứng dụng bật HTTPS redirection và CORS; cấu hình SQL Server nằm trong `appsettings.json`.'
]: bullet(x)

h=doc.add_heading('3. Cấu trúc dữ liệu SQL Server', level=1)
p=doc.add_paragraph('Backend định nghĩa 13 bảng trong Entity Framework Core. Các bảng lưu dữ liệu nghiệp vụ chính như sau:')
rows=[
('OwnerAccounts','Tài khoản chủ sân','Id, Username, Email, FullName'),
('StaffMembers','Tài khoản nhân viên và quyền vận hành','Id, Username, Email, Role, Active'),
('Users','Tài khoản và hồ sơ khách hàng','Id, Username, Name, Phone, Email, TeamName, Warnings, Locked'),
('BusinessPolicies','Chính sách đặt sân và giá','DepositPercent, HoldMinutes, RefundCutoffHours, Prices'),
('Pitches','Danh mục sân bóng','Id, Name, Type, IsMerged, Active, Rating'),
('TimeSlots','Khung giờ và giá theo loại sân','Id, Start, End, Tier, PitchTypes, PricesSan5/7/11'),
('Services','Dịch vụ và tồn kho','Id, Name, Unit, Price, Stock, Active'),
('Bookings','Đơn đặt sân và thanh toán','Id, UserId, PitchId, SlotId, Date, Status, các khoản tiền'),
('BookingServices','Dịch vụ gắn với đơn đặt','BookingId, ServiceId, Name, Qty, Price, Source'),
('Maintenances','Lịch bảo trì và khung giờ khóa','PitchId, Date, SlotIds, Reason'),
('Reviews','Đánh giá sân và phản hồi','BookingId, PitchId, Stars, Comment, Reply'),
('Notifications','Thông báo tới khách/người vận hành','Target, Title, Message, Time, Read'),
('DailyRevenueHistory','Lịch sử doanh thu theo ngày','Day, Recurring, Single, Service')]
table(['Bảng','Mục đích','Trường tiêu biểu'],rows,[1.47,2.15,3.33],8.4)

p=doc.add_paragraph()
p.add_run('Quan hệ chính. ').bold=True
p.add_run('Bookings tham chiếu Users, Pitches và TimeSlots. BookingServices tham chiếu Bookings và Services; Maintenances tham chiếu Pitches; Reviews tham chiếu Bookings và Pitches. Các khóa ngoại được khai báo trong script tạo database.')

h=doc.add_heading('4. Dữ liệu dạng JSON và cấu trúc trong trình duyệt', level=1)
for x in [
    'Một số thuộc tính nhiều giá trị được EF Core chuyển thành JSON trong cột SQL: BusinessPolicy.Prices, Pitch.MergedFrom, TimeSlot.PitchTypes và Maintenance.SlotIds.',
    'Danh sách dịch vụ thực tế của một đơn nằm ở bảng BookingServices; các thuộc tính DichVuOnline và DichVuPhatSinh trên model Booking không được ánh xạ trực tiếp thành cột.',
    'Trạng thái demo trong localStorage dùng khóa `pitchpro_arena_demo_v5`; gồm ngày đang chọn, ID người dùng/nhân viên hiện tại, sân, giá, khung giờ, dịch vụ, người dùng, nhân viên, đơn đặt, bảo trì, đánh giá, thông báo và doanh thu.'
]: bullet(x)

p=doc.add_paragraph()
p.add_run('Lưu ý về đồng bộ. ').bold=True
p.add_run('Backend đã có API nối SQL Server; đăng nhập và một số chức năng XML gọi API. Một số màn hình demo vẫn thao tác trên localStorage, nên dữ liệu trên trình duyệt có thể khác dữ liệu SQL Server.')

h=doc.add_heading('5. Quy trình XML trong website', level=1)
xml_rows=[
('Cấu hình sân','Xuất XML, kiểm tra `stadium_config.xsd`, nhập cấu hình hợp lệ vào SQL Server.'),
('Lịch sân','Tạo XML lịch dựa trên sân, khung giờ, đặt chỗ và bảo trì; hỗ trợ truy vấn XPath.'),
('Hóa đơn','Xuất XML hóa đơn; kiểm tra theo `invoice.xsd`; dùng XSLT để tạo bản HTML.'),
('Báo cáo','Xuất dữ liệu doanh thu/đơn hàng ở định dạng XML.')]
table(['Nghiệp vụ','Cách sử dụng XML'],xml_rows,[1.55,5.4],8.9)
p=doc.add_paragraph('Các schema nằm trong `XmlData/Schemas`; mẫu chuyển đổi hóa đơn nằm trong `XmlData/Templates`.')

h=doc.add_heading('6. Thư mục mã nguồn', level=1)
rows=[
('Controllers','Các endpoint REST và XML.'),
('Services','Nghiệp vụ đăng nhập, đặt sân, thanh toán, quản trị, chat và XML.'),
('Models','Entity SQL, DTO cho request/response và model XML.'),
('Data','DbContext, kết nối và script khởi tạo dữ liệu.'),
('wwwroot','Các trang HTML, stylesheet CSS và JavaScript của giao diện.'),
('XmlData','Schema XSD, template XSLT và thư mục dữ liệu XML.')]
table(['Thư mục','Nội dung'],rows,[1.55,5.4],9)

p=doc.add_paragraph()
p.paragraph_format.space_before=Pt(5)
r=p.add_run('Tài liệu được tổng hợp từ cấu hình và mã nguồn hiện có của dự án Pitchs.')
r.italic=True; r.font.size=Pt(8.5); r.font.color.rgb=RGBColor.from_string(MUTED)

doc.core_properties.title='Công nghệ và cấu trúc dữ liệu Website PitchPro Arena'
doc.core_properties.subject='Tổng quan kiến trúc, công nghệ và mô hình dữ liệu'
doc.core_properties.author='PitchPro Arena'
doc.save(out)
print(out)
