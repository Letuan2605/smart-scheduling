<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('thong_baos', function (Blueprint $table) {
            $table->id('thong_bao_id');
            $table->unsignedBigInteger('tai_khoan_id')->index();
            $table->string('tieu_de', 255);
            $table->text('noi_dung');
            $table->string('loai', 30)->default('system');
            $table->string('duong_dan', 255)->nullable();
            $table->boolean('da_doc')->default(false);
            $table->dateTime('doc_luc')->nullable();
            $table->boolean('da_gui_mail')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('thong_baos');
    }
};
