<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');


// Tự động dọn dẹp ảnh check-in quá hạn lưu trữ hằng ngày
Schedule::command('cham-cong:xoa-anh-cu')->daily();
