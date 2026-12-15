using FieldFootsApi.Data;
using FieldFootsApi.Models;
using Microsoft.EntityFrameworkCore;

namespace FieldFootsApi.Services;

/// <summary>
/// Quản lý danh mục dịch vụ đi kèm và tồn kho (UC19).
/// </summary>
public class ServiceInventoryService
{
    private readonly AppDbContext _db;

    public ServiceInventoryService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<Service>> LayDanhSachDichVuAsync(bool onlyActive = false)
    {
        return await _db.Services
            .Where(s => !onlyActive || s.Active)
            .OrderBy(s => s.Id)
            .ToListAsync();
    }

    public async Task<KetQuaXuLy<Service>> ThemDichVuAsync(ServiceUpsertRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Name))
            return new(false, "Vui lòng nhập tên dịch vụ!");
        if (req.Price < 0 || req.Stock < 0)
            return new(false, "Đơn giá và tồn kho phải >= 0!");

        var ids = await _db.Services.Select(s => s.Id).ToListAsync();
        var maxNum = ids
            .Select(id => int.TryParse(new string(id.Where(char.IsDigit).ToArray()), out var n) ? n : 0)
            .DefaultIfEmpty(0)
            .Max();

        var item = new Service
        {
            Id = "SV" + (maxNum + 1),
            Name = req.Name.Trim(),
            Unit = string.IsNullOrWhiteSpace(req.Unit) ? "lượt" : req.Unit.Trim(),
            Price = Math.Round(req.Price),
            Stock = req.Stock,
            Active = req.Active
        };

        await _db.Services.AddAsync(item);
        await _db.SaveChangesAsync();
        return new(true, $"Đã thêm dịch vụ mới {item.Name} ({item.Id}).", item);
    }

    public async Task<KetQuaXuLy<Service>> SuaDichVuAsync(string id, ServiceUpsertRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Name))
            return new(false, "Vui lòng nhập tên dịch vụ!");
        if (req.Price < 0 || req.Stock < 0)
            return new(false, "Đơn giá và tồn kho phải >= 0!");

        var sv = await _db.Services.FirstOrDefaultAsync(s => s.Id == id);
        if (sv is null) return new(false, $"Không tìm thấy dịch vụ {id}!");

        sv.Name = req.Name.Trim();
        sv.Unit = string.IsNullOrWhiteSpace(req.Unit) ? sv.Unit : req.Unit.Trim();
        sv.Price = Math.Round(req.Price);
        sv.Stock = req.Stock;
        sv.Active = req.Active;

        await _db.SaveChangesAsync();
        return new(true, $"Đã cập nhật dịch vụ {sv.Name}.", sv);
    }

    public async Task<KetQuaXuLy<Service>> NhapThemKhoAsync(string id, int qty)
    {
        var sv = await _db.Services.FirstOrDefaultAsync(s => s.Id == id);
        if (sv is null) return new(false, $"Không tìm thấy dịch vụ {id}!");

        sv.Stock = Math.Max(0, sv.Stock + qty);
        await _db.SaveChangesAsync();
        return new(true, $"Đã cập nhật tồn kho {sv.Name}: {sv.Stock}.", sv);
    }

    public async Task<KetQuaXuLy<Service>> BatTatDichVuAsync(string id)
    {
        var sv = await _db.Services.FirstOrDefaultAsync(s => s.Id == id);
        if (sv is null) return new(false, $"Không tìm thấy dịch vụ {id}!");

        sv.Active = !sv.Active;
        await _db.SaveChangesAsync();
        return new(true, $"Đã đổi trạng thái bán {sv.Name}.", sv);
    }

    public async Task<KetQuaXuLy<object>> XoaDichVuAsync(string id)
    {
        var sv = await _db.Services.FirstOrDefaultAsync(s => s.Id == id);
        if (sv is null) return new(false, $"Không tìm thấy dịch vụ {id}!");

        var dangSuDung = await _db.BookingServices.AnyAsync(x => x.ServiceId == id);
        if (dangSuDung)
        {
            sv.Active = false;
            await _db.SaveChangesAsync();
            return new(true, $"Dịch vụ {id} đã phát sinh trong hóa đơn cũ nên hệ thống tự chuyển sang Tạm ẩn để bảo toàn dữ liệu.");
        }

        _db.Services.Remove(sv);
        await _db.SaveChangesAsync();
        return new(true, $"Đã xóa dịch vụ {id} (UC19).");
    }
}
