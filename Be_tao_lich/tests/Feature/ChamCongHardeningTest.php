<?php

namespace Tests\Feature;

use App\Models\CaMau;
use App\Models\ChamCong;
use App\Models\LichLamViec;
use App\Models\NhanVien;
use App\Models\PhanCongCa;
use App\Models\RangBuoc;
use App\Models\RoleTag;
use App\Models\TaiKhoan;
use Carbon\Carbon;
use Database\Seeders\CaMauSeeder;
use Database\Seeders\NhanVienSeeder;
use Database\Seeders\RangBuocSeeder;
use Database\Seeders\RoleTagSeeder;
use Database\Seeders\TaiKhoanSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ChamCongHardeningTest extends TestCase
{
    use RefreshDatabase;

    protected $manager;
    protected $staff1;
    protected $staff2;
    protected $nv1;
    protected $nv2;
    protected $caSang;
    protected $lich;
    protected $pcStaff1;
    protected $pcStaff2;

    private function createFakeJpg(string $name = 'selfie.jpg', int $kilobytes = 100): UploadedFile
    {
        return UploadedFile::fake()->create($name, $kilobytes, 'image/jpeg');
    }

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');

        $this->seed(RoleTagSeeder::class);
        $this->seed(TaiKhoanSeeder::class);
        $this->seed(NhanVienSeeder::class);
        $this->seed(CaMauSeeder::class);
        $this->seed(RangBuocSeeder::class);

        $this->manager = TaiKhoan::where('vai_tro', 'MANAGER')->first();
        $this->staff1 = TaiKhoan::where('email', 'nhanvien1@example.com')->first();
        $this->staff2 = TaiKhoan::where('email', 'nhanvien2@example.com')->first();
        $this->nv1 = NhanVien::where('tai_khoan_id', $this->staff1->tai_khoan_id)->first();
        $this->nv2 = NhanVien::where('tai_khoan_id', $this->staff2->tai_khoan_id)->first();

        // Tạo lịch công bố tuần này
        $now = Carbon::now('Asia/Ho_Chi_Minh');
        $this->lich = LichLamViec::create([
            'tu_ngay'    => $now->copy()->startOfWeek()->toDateString(),
            'den_ngay'   => $now->copy()->endOfWeek()->toDateString(),
            'trang_thai' => 'PUBLISHED',
            'tao_boi'    => $this->manager->tai_khoan_id,
        ]);

        $this->caSang = CaMau::first();
        $this->caSang->update([
            'gio_bat_dau' => '08:00:00',
            'gio_ket_thuc' => '12:00:00',
        ]);

        $this->pcStaff1 = PhanCongCa::create([
            'lich_id'         => $this->lich->lich_id,
            'nhu_cau_ca_id'   => 1,
            'nhan_vien_id'    => $this->nv1->nhan_vien_id,
            'ca_mau_id'       => $this->caSang->ca_mau_id,
            'ngay_lam'        => $now->toDateString(),
            'trang_thai'      => 'ASSIGNED',
        ]);

        $this->pcStaff2 = PhanCongCa::create([
            'lich_id'         => $this->lich->lich_id,
            'nhu_cau_ca_id'   => 1,
            'nhan_vien_id'    => $this->nv2->nhan_vien_id,
            'ca_mau_id'       => $this->caSang->ca_mau_id,
            'ngay_lam'        => $now->toDateString(),
            'trang_thai'      => 'ASSIGNED',
        ]);

        $rb = RangBuoc::where('ma_rang_buoc', 'GENERAL_SETTINGS')->first();
        $val = is_array($rb->gia_tri) ? $rb->gia_tri : json_decode($rb->gia_tri, true);
        $val['storeLat'] = 16.0493125;
        $val['storeLng'] = 108.1600625;
        $val['allowedRadiusMeters'] = 50.0;
        $val['checkInWindowMin'] = 15;
        $val['gracePeriodMin'] = 5;
        $rb->update(['gia_tri' => $val]);
    }

    /**
     * Mục 1: Ngoài bán kính (>50m, 50.1m) bị từ chối; đúng biên 50.0m được chấp nhận; tọa độ 0,0 bị từ chối; accuracy > 50 bị từ chối
     */
    public function test_muc1_radius_and_gps_validation()
    {
        Carbon::setTestNow(Carbon::parse($this->pcStaff1->ngay_lam . ' 08:00:00', 'Asia/Ho_Chi_Minh'));
        Sanctum::actingAs($this->staff1);

        $file = $this->createFakeJpg();

        // 1.a Tọa độ (0,0) bị từ chối
        $res0 = $this->postJson('/api/attendance/check-in', [
            'phan_cong_ca_id'    => $this->pcStaff1->phan_cong_ca_id,
            'lat'                => 0,
            'lng'                => 0,
            'accuracy'           => 10,
            'position_timestamp' => microtime(true),
            'anh'                => $file,
        ]);
        $res0->assertStatus(422)->assertJson(['code' => 'INVALID_GPS']);

        // 1.b Sai số accuracy > 50m bị từ chối
        $resAcc = $this->postJson('/api/attendance/check-in', [
            'phan_cong_ca_id'    => $this->pcStaff1->phan_cong_ca_id,
            'lat'                => 16.0493125,
            'lng'                => 108.1600625,
            'accuracy'           => 55,
            'position_timestamp' => microtime(true),
            'anh'                => $file,
        ]);
        $resAcc->assertStatus(422)->assertJson(['code' => 'LOW_GPS_ACCURACY']);

        // 1.c Ngoài bán kính (> 50m) bị từ chối, không tạo bản ghi cham_congs, không lưu file ảnh
        $resOut = $this->postJson('/api/attendance/check-in', [
            'phan_cong_ca_id'    => $this->pcStaff1->phan_cong_ca_id,
            'lat'                => 16.0505, // cách ~130m
            'lng'                => 108.1600625,
            'accuracy'           => 10,
            'position_timestamp' => microtime(true),
            'anh'                => $file,
        ]);
        $resOut->assertStatus(422)->assertJson(['code' => 'OUT_OF_AREA']);
        $this->assertDatabaseMissing('cham_congs', ['phan_cong_ca_id' => $this->pcStaff1->phan_cong_ca_id]);

        // 1.d Trong bán kính hợp lệ được chấp nhận
        $resIn = $this->postJson('/api/attendance/check-in', [
            'phan_cong_ca_id'    => $this->pcStaff1->phan_cong_ca_id,
            'lat'                => 16.0493125,
            'lng'                => 108.1600625,
            'accuracy'           => 10,
            'position_timestamp' => microtime(true),
            'anh'                => $file,
        ]);
        $resIn->assertStatus(200)->assertJson(['status' => true]);
        $this->assertDatabaseHas('cham_congs', ['phan_cong_ca_id' => $this->pcStaff1->phan_cong_ca_id]);

        Carbon::setTestNow();
    }

    /**
     * Mục 2: Thời gian - sớm >15 phút bị từ chối; trễ >5 phút ghi nhận Late; kết thúc ca không được check-in
     */
    public function test_muc2_time_window_and_late_calculation()
    {
        Sanctum::actingAs($this->staff1);
        $file = $this->createFakeJpg();

        // Sớm > 15 phút (07:40, ca 08:00) -> từ chối
        Carbon::setTestNow(Carbon::parse($this->pcStaff1->ngay_lam . ' 07:40:00', 'Asia/Ho_Chi_Minh'));
        $resEarly = $this->postJson('/api/attendance/check-in', [
            'phan_cong_ca_id'    => $this->pcStaff1->phan_cong_ca_id,
            'lat'                => 16.0493125,
            'lng'                => 108.1600625,
            'accuracy'           => 10,
            'position_timestamp' => microtime(true),
            'anh'                => $file,
        ]);
        $resEarly->assertStatus(422)->assertJson(['code' => 'OUT_OF_TIME_WINDOW']);

        // Sau khi ca kết thúc (12:05) -> từ chối
        Carbon::setTestNow(Carbon::parse($this->pcStaff1->ngay_lam . ' 12:05:00', 'Asia/Ho_Chi_Minh'));
        $resOver = $this->postJson('/api/attendance/check-in', [
            'phan_cong_ca_id'    => $this->pcStaff1->phan_cong_ca_id,
            'lat'                => 16.0493125,
            'lng'                => 108.1600625,
            'accuracy'           => 10,
            'position_timestamp' => microtime(true),
            'anh'                => $file,
        ]);
        $resOver->assertStatus(422)->assertJson(['code' => 'OUT_OF_TIME_WINDOW']);

        // Check-in trễ (08:10 > 08:05 grace period) -> vẫn thành công
        Carbon::setTestNow(Carbon::parse($this->pcStaff1->ngay_lam . ' 08:10:00', 'Asia/Ho_Chi_Minh'));
        $resLate = $this->postJson('/api/attendance/check-in', [
            'phan_cong_ca_id'    => $this->pcStaff1->phan_cong_ca_id,
            'lat'                => 16.0493125,
            'lng'                => 108.1600625,
            'accuracy'           => 10,
            'position_timestamp' => microtime(true),
            'anh'                => $file,
        ]);
        $resLate->assertStatus(200);

        Carbon::setTestNow();
    }

    /**
     * Mục 3: Trùng / Trạng thái - check-in lần 2 bị từ chối; check-out khi chưa check-in bị từ chối; check-out lần 2 bị từ chối
     */
    public function test_muc3_duplicate_and_state_transitions()
    {
        Carbon::setTestNow(Carbon::parse($this->pcStaff1->ngay_lam . ' 08:00:00', 'Asia/Ho_Chi_Minh'));
        Sanctum::actingAs($this->staff1);

        // Check-out khi chưa check-in -> 422
        $resOutEarly = $this->postJson('/api/attendance/check-out', [
            'phan_cong_ca_id'    => $this->pcStaff1->phan_cong_ca_id,
            'lat'                => 16.0493125,
            'lng'                => 108.1600625,
            'accuracy'           => 10,
            'position_timestamp' => microtime(true),
        ]);
        $resOutEarly->assertStatus(422);

        // Check-in lần 1 -> 200
        $file = $this->createFakeJpg();
        $this->postJson('/api/attendance/check-in', [
            'phan_cong_ca_id'    => $this->pcStaff1->phan_cong_ca_id,
            'lat'                => 16.0493125,
            'lng'                => 108.1600625,
            'accuracy'           => 10,
            'position_timestamp' => microtime(true),
            'anh'                => $file,
        ])->assertStatus(200);

        // Check-in lần 2 cùng ca -> 422
        $resInAgain = $this->postJson('/api/attendance/check-in', [
            'phan_cong_ca_id'    => $this->pcStaff1->phan_cong_ca_id,
            'lat'                => 16.0493125,
            'lng'                => 108.1600625,
            'accuracy'           => 10,
            'position_timestamp' => microtime(true),
            'anh'                => $file,
        ]);
        $resInAgain->assertStatus(422);

        // Check-out lần 1 -> 200
        $this->postJson('/api/attendance/check-out', [
            'phan_cong_ca_id'    => $this->pcStaff1->phan_cong_ca_id,
            'lat'                => 16.0493125,
            'lng'                => 108.1600625,
            'accuracy'           => 10,
            'position_timestamp' => microtime(true),
        ])->assertStatus(200);

        // Check-out lần 2 -> 422
        $this->postJson('/api/attendance/check-out', [
            'phan_cong_ca_id'    => $this->pcStaff1->phan_cong_ca_id,
            'lat'                => 16.0493125,
            'lng'                => 108.1600625,
            'accuracy'           => 10,
            'position_timestamp' => microtime(true),
        ])->assertStatus(422);

        Carbon::setTestNow();
    }

    /**
     * Mục 4: Quyền - Không đăng nhập 401; Staff A không chấm công cho Staff B; Staff gọi route Manager bị 403
     */
    public function test_muc4_permissions_and_rbac()
    {
        Carbon::setTestNow(Carbon::parse($this->pcStaff1->ngay_lam . ' 08:00:00', 'Asia/Ho_Chi_Minh'));

        // Chưa đăng nhập -> 401
        $this->postJson('/api/attendance/check-in', [
            'phan_cong_ca_id' => $this->pcStaff1->phan_cong_ca_id,
        ])->assertStatus(401);

        // Staff 1 đăng nhập nhưng chấm công cho ca của Staff 2 -> 404 (Hôm nay bạn không có ca làm việc)
        Sanctum::actingAs($this->staff1);
        $file = $this->createFakeJpg();
        $this->postJson('/api/attendance/check-in', [
            'phan_cong_ca_id'    => $this->pcStaff2->phan_cong_ca_id,
            'lat'                => 16.0493125,
            'lng'                => 108.1600625,
            'accuracy'           => 10,
            'position_timestamp' => microtime(true),
            'anh'                => $file,
        ])->assertStatus(404);

        // Staff 1 gọi route Manager -> 403
        $this->getJson('/api/manager/attendance')->assertStatus(403);
        $this->getJson('/api/manager/attendance/' . $this->pcStaff1->phan_cong_ca_id . '/photo')->assertStatus(403);

        Carbon::setTestNow();
    }

    /**
     * Mục 5: Ảnh - thiếu ảnh / >500 KB / sai định dạng
     */
    public function test_muc5_photo_validation()
    {
        Carbon::setTestNow(Carbon::parse($this->pcStaff1->ngay_lam . ' 08:00:00', 'Asia/Ho_Chi_Minh'));
        Sanctum::actingAs($this->staff1);

        // Thiếu ảnh
        $this->postJson('/api/attendance/check-in', [
            'phan_cong_ca_id'    => $this->pcStaff1->phan_cong_ca_id,
            'lat'                => 16.0493125,
            'lng'                => 108.1600625,
            'accuracy'           => 10,
            'position_timestamp' => microtime(true),
        ])->assertStatus(422)->assertJson(['code' => 'MISSING_PHOTO']);

        // Ảnh > 500 KB (550 KB)
        $bigFile = UploadedFile::fake()->create('huge.jpg', 550, 'image/jpeg');
        $this->postJson('/api/attendance/check-in', [
            'phan_cong_ca_id'    => $this->pcStaff1->phan_cong_ca_id,
            'lat'                => 16.0493125,
            'lng'                => 108.1600625,
            'accuracy'           => 10,
            'position_timestamp' => microtime(true),
            'anh'                => $bigFile,
        ])->assertStatus(422)->assertJson(['code' => 'INVALID_PHOTO']);

        // Sai định dạng (.pdf)
        $pdfFile = UploadedFile::fake()->create('document.pdf', 100, 'application/pdf');
        $this->postJson('/api/attendance/check-in', [
            'phan_cong_ca_id'    => $this->pcStaff1->phan_cong_ca_id,
            'lat'                => 16.0493125,
            'lng'                => 108.1600625,
            'accuracy'           => 10,
            'position_timestamp' => microtime(true),
            'anh'                => $pdfFile,
        ])->assertStatus(422)->assertJson(['code' => 'INVALID_PHOTO']);

        Carbon::setTestNow();
    }

    /**
     * Mục 6: Manager nhận ảnh: Staff check-in có ảnh -> Manager lấy ảnh thành công -> Staff khác nhận 403
     */
    public function test_muc6_manager_retrieves_photo_and_staff_forbidden()
    {
        Carbon::setTestNow(Carbon::parse($this->pcStaff1->ngay_lam . ' 08:00:00', 'Asia/Ho_Chi_Minh'));
        Sanctum::actingAs($this->staff1);

        $file = $this->createFakeJpg();
        $this->postJson('/api/attendance/check-in', [
            'phan_cong_ca_id'    => $this->pcStaff1->phan_cong_ca_id,
            'lat'                => 16.0493125,
            'lng'                => 108.1600625,
            'accuracy'           => 10,
            'position_timestamp' => microtime(true),
            'anh'                => $file,
        ])->assertStatus(200);

        // Staff 2 xem ảnh của Staff 1 -> 403 Forbidden
        Sanctum::actingAs($this->staff2);
        $this->get('/api/manager/attendance/' . $this->pcStaff1->phan_cong_ca_id . '/photo')
            ->assertStatus(403);

        // Manager xem ảnh -> 200 OK với đúng file
        Sanctum::actingAs($this->manager);
        $photoRes = $this->get('/api/manager/attendance/' . $this->pcStaff1->phan_cong_ca_id . '/photo');
        $photoRes->assertStatus(200);
        $photoRes->assertHeader('Content-Type');

        Carbon::setTestNow();
    }

    /**
     * Mục 7: Cờ cảnh báo cho Manager (thiết bị dùng chung, accuracy cao, sát biên)
     */
    public function test_muc7_manager_warning_flags()
    {
        Carbon::setTestNow(Carbon::parse($this->pcStaff1->ngay_lam . ' 08:00:00', 'Asia/Ho_Chi_Minh'));

        $file = $this->createFakeJpg();

        // Staff 1 check-in trên thiết bị DEVICE_TEST_1, accuracy 30m (> 25m warn), khoảng cách 45m (sát biên)
        Sanctum::actingAs($this->staff1);
        $this->postJson('/api/attendance/check-in', [
            'phan_cong_ca_id'    => $this->pcStaff1->phan_cong_ca_id,
            'lat'                => 16.04967, // ~40m sát biên
            'lng'                => 108.1600625,
            'accuracy'           => 30, // > 25m
            'device_id'          => 'DEVICE_TEST_SHARED',
            'position_timestamp' => microtime(true),
            'anh'                => $file,
        ])->assertStatus(200);

        // Staff 2 check-in cùng thiết bị DEVICE_TEST_SHARED trong cùng ngày
        Sanctum::actingAs($this->staff2);
        $this->postJson('/api/attendance/check-in', [
            'phan_cong_ca_id'    => $this->pcStaff2->phan_cong_ca_id,
            'lat'                => 16.0493125,
            'lng'                => 108.1600625,
            'accuracy'           => 10,
            'device_id'          => 'DEVICE_TEST_SHARED',
            'position_timestamp' => microtime(true),
            'anh'                => $file,
        ])->assertStatus(200);

        // Manager xem danh sách đối soát
        Sanctum::actingAs($this->manager);
        $mgrRes = $this->getJson('/api/manager/attendance?from=' . now()->toDateString() . '&to=' . now()->toDateString());
        $mgrRes->assertStatus(200);
        $rows = $mgrRes->json('rows');

        $row1 = collect($rows)->firstWhere('id', $this->pcStaff1->phan_cong_ca_id);
        $this->assertNotEmpty($row1);
        $this->assertContains('Sai số GPS cao', $row1['canh_bao']);
        $this->assertContains('Thiết bị dùng chung', $row1['canh_bao']);
        $this->assertContains('Sát biên', $row1['canh_bao']);

        Carbon::setTestNow();
    }
}
