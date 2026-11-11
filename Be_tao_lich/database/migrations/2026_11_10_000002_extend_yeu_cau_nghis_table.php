<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** [tên cột => callback tạo cột] - chỉ thêm cột còn thiếu (một số DB đã có sẵn) */
    private function columns(): array
    {
        return [
            'phan_cong_ca_id'         => fn(Blueprint $t) => $t->unsignedBigInteger('phan_cong_ca_id')->nullable(),
            'ca_mau_id'               => fn(Blueprint $t) => $t->unsignedBigInteger('ca_mau_id')->nullable(),
            'loai_nghi'               => fn(Blueprint $t) => $t->string('loai_nghi', 30)->nullable(),
            'ghi_chu_quan_ly'         => fn(Blueprint $t) => $t->text('ghi_chu_quan_ly')->nullable(),
            'trang_thai_thay'         => fn(Blueprint $t) => $t->string('trang_thai_thay', 20)->default('NONE'), // NONE | PENDING | CONFIRMED
            'nguoi_thay_id'           => fn(Blueprint $t) => $t->unsignedBigInteger('nguoi_thay_id')->nullable(),
            'ds_tu_choi'              => fn(Blueprint $t) => $t->text('ds_tu_choi')->nullable(), // JSON nhan_vien_id đã từ chối
            'thoi_gian_de_nghi_thay'  => fn(Blueprint $t) => $t->dateTime('thoi_gian_de_nghi_thay')->nullable(),
            'thoi_gian_nhan_thay'     => fn(Blueprint $t) => $t->dateTime('thoi_gian_nhan_thay')->nullable(),
            'da_mo_ca_truc'           => fn(Blueprint $t) => $t->boolean('da_mo_ca_truc')->default(false),
        ];
    }

    public function up(): void
    {
        foreach ($this->columns() as $name => $make) {
            if (!Schema::hasColumn('yeu_cau_nghis', $name)) {
                Schema::table('yeu_cau_nghis', fn(Blueprint $t) => $make($t));
            }
        }
    }

    public function down(): void
    {
        // Chỉ gỡ các cột do migration này chắc chắn thêm (không đụng cột có sẵn từ trước)
        $drop = array_values(array_filter(
            ['trang_thai_thay', 'nguoi_thay_id', 'ds_tu_choi', 'thoi_gian_de_nghi_thay', 'thoi_gian_nhan_thay', 'da_mo_ca_truc'],
            fn($c) => Schema::hasColumn('yeu_cau_nghis', $c)
        ));
        if ($drop) {
            Schema::table('yeu_cau_nghis', fn(Blueprint $t) => $t->dropColumn($drop));
        }
    }
};
