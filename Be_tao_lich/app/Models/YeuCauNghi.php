<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class YeuCauNghi extends Model
{
    use HasFactory;

    protected $table = 'yeu_cau_nghis';
    protected $primaryKey = 'yeu_cau_nghi_id';

    public $timestamps = true;

    protected $fillable = [
        'nhan_vien_id',
        'tu_ngay',
        'den_ngay',
        'ly_do',
        'trang_thai',
        'nguoi_duyet_id',
        'thoi_gian_duyet',
        'phan_cong_ca_id',
        'loai_nghi',
        'ghi_chu_quan_ly',
        'trang_thai_thay',
        'nguoi_thay_id',
        'ds_tu_choi',
        'thoi_gian_de_nghi_thay',
        'thoi_gian_nhan_thay',
        'da_mo_ca_truc',
    ];

    public function nhanVien()
    {
        return $this->belongsTo(NhanVien::class, 'nhan_vien_id', 'nhan_vien_id');
    }

    public function phanCongCa()
    {
        return $this->belongsTo(PhanCongCa::class, 'phan_cong_ca_id', 'phan_cong_ca_id');
    }

    public function nguoiThay()
    {
        return $this->belongsTo(NhanVien::class, 'nguoi_thay_id', 'nhan_vien_id');
    }
}
