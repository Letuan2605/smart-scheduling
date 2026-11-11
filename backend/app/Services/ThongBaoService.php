<?php

namespace App\Services;

use App\Mail\ThongBaoMail;
use App\Models\NhanVien;
use App\Models\TaiKhoan;
use App\Models\ThongBao;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * Tạo thông báo trong hệ thống và gửi email tới tài khoản liên quan.
 * Lỗi gửi thông báo/mail không bao giờ làm hỏng nghiệp vụ chính.
 */
class ThongBaoService
{
    /** Gửi cho danh sách tai_khoan_id */
    public static function guiChoTaiKhoan(iterable $taiKhoanIds, string $tieuDe, string $noiDung, string $loai = 'system', ?string $duongDan = null): void
    {
        try {
            $ids = collect($taiKhoanIds)->filter()->unique()->values();
            if ($ids->isEmpty()) {
                return;
            }
            $tks = TaiKhoan::whereIn('tai_khoan_id', $ids)->where('trang_thai', '!=', 'LOCKED')->get();
            foreach ($tks as $tk) {
                $tb = ThongBao::create([
                    'tai_khoan_id' => $tk->tai_khoan_id,
                    'tieu_de' => $tieuDe,
                    'noi_dung' => $noiDung,
                    'loai' => $loai,
                    'duong_dan' => $duongDan,
                ]);
                if ($tk->email) {
                    try {
                        Mail::to($tk->email)->send(new ThongBaoMail($tieuDe, $noiDung, $duongDan));
                        $tb->update(['da_gui_mail' => true]);
                    } catch (\Throwable $e) {
                        Log::warning('Gửi mail thông báo thất bại: ' . $e->getMessage());
                    }
                }
            }
        } catch (\Throwable $e) {
            Log::error('Tạo thông báo thất bại: ' . $e->getMessage());
        }
    }

    /** Gửi cho tất cả quản lý */
    public static function guiChoQuanLy(string $tieuDe, string $noiDung, string $loai = 'system', ?string $duongDan = null): void
    {
        $ids = TaiKhoan::whereRaw('UPPER(vai_tro) = ?', ['MANAGER'])->pluck('tai_khoan_id');
        self::guiChoTaiKhoan($ids, $tieuDe, $noiDung, $loai, $duongDan);
    }

    /** Gửi cho các nhân viên (nhan_vien_id) */
    public static function guiChoNhanVien(iterable $nhanVienIds, string $tieuDe, string $noiDung, string $loai = 'system', ?string $duongDan = null): void
    {
        $ids = NhanVien::whereIn('nhan_vien_id', collect($nhanVienIds)->filter()->all())->pluck('tai_khoan_id');
        self::guiChoTaiKhoan($ids, $tieuDe, $noiDung, $loai, $duongDan);
    }

    /** Gửi cho nhân viên đang hoạt động thuộc một vai trò (role_tag_id), có thể loại trừ vài nhân viên */
    public static function guiChoNhanVienTheoVaiTro(?int $roleTagId, string $tieuDe, string $noiDung, string $loai = 'system', ?string $duongDan = null, array $loaiTru = []): void
    {
        $q = NhanVien::where('trang_thai', 'ACTIVE');
        if ($roleTagId) {
            $q->where('role_tag_id', $roleTagId);
        }
        if ($loaiTru) {
            $q->whereNotIn('nhan_vien_id', $loaiTru);
        }
        self::guiChoNhanVien($q->pluck('nhan_vien_id'), $tieuDe, $noiDung, $loai, $duongDan);
    }

    /** Gửi cho toàn bộ nhân viên (không phải quản lý) */
    public static function guiChoTatCaNhanVien(string $tieuDe, string $noiDung, string $loai = 'system', ?string $duongDan = null): void
    {
        $ids = TaiKhoan::whereRaw('UPPER(vai_tro) != ?', ['MANAGER'])->pluck('tai_khoan_id');
        self::guiChoTaiKhoan($ids, $tieuDe, $noiDung, $loai, $duongDan);
    }
}
