<?php

namespace App\Http\Controllers;

use App\Models\DangKyCaTrong;
use App\Models\NhanVien;
use App\Models\PhanCongCa;
use App\Services\ThongBaoService;
use Carbon\Carbon;
use Illuminate\Http\Request;

/**
 * Xem & tính lương (Manager).
 * Quy tắc: chỉ tính các ca đã được phân công (ASSIGNED/CONFIRMED) và ĐÃ KẾT THÚC.
 *   - Lương cơ bản  = số giờ ca * mức lương giờ của nhân viên
 *   - Tăng theo hệ số = số giờ ca * mức lương giờ * (he_so_luong - 1)   (nếu hệ số > 1)
 *   - Thưởng ca trực mở = tien_thuong của các ca trực mở đã được duyệt cho nhân viên trong kỳ
 *   - Giờ ca đêm = giờ của ca có hệ số > 1 (ca đêm / phụ cấp)
 */
class LuongController extends Controller
{
    private const VALID_STATUS = ['ASSIGNED', 'CONFIRMED'];

    private function range(Request $request): array
    {
        $from = $request->input('from');
        $to = $request->input('to');
        if (!$from || !$to || !strtotime($from) || !strtotime($to)) {
            $from = Carbon::now()->startOfMonth()->format('Y-m-d');
            $to = Carbon::now()->endOfMonth()->format('Y-m-d');
        }
        return [Carbon::parse($from)->format('Y-m-d'), Carbon::parse($to)->format('Y-m-d')];
    }

    /** Danh sách ca đã kết thúc trong kỳ, kèm tiền từng ca */
    private function layCaDaKetThuc(string $from, string $to, ?int $nhanVienId = null)
    {
        $q = PhanCongCa::with('caMau')
            ->whereBetween('ngay_lam', [$from, $to])
            ->whereIn('trang_thai', self::VALID_STATUS);
        if ($nhanVienId) {
            $q->where('nhan_vien_id', $nhanVienId);
        }
        $now = Carbon::now();

        return $q->orderBy('ngay_lam')->get()->filter(function ($pc) use ($now) {
            if (!$pc->caMau) {
                return false;
            }
            $ngay = Carbon::parse($pc->ngay_lam)->format('Y-m-d');
            $end = Carbon::parse($ngay . ' ' . $pc->caMau->gio_ket_thuc);
            if ($pc->caMau->is_overnight) {
                $end->addDay();
            }
            return $end->lte($now);
        })->values();
    }

    private function tinhCa(PhanCongCa $pc, float $rate): array
    {
        $cm = $pc->caMau;
        $hours = round($cm->thoi_luong_phut / 60, 2);
        $coef = max(1.0, (float) ($cm->he_so_luong ?? 1));
        $base = round($hours * $rate);
        $surcharge = round($hours * $rate * ($coef - 1));
        return [
            'hours' => $hours,
            'coef' => $coef,
            'base' => $base,
            'surcharge' => $surcharge,
            'isNight' => $coef > 1,
        ];
    }

    private function thuongCaMo(int $nhanVienId, string $from, string $to)
    {
        return DangKyCaTrong::with(['caTrong.caMau'])
            ->where('nhan_vien_id', $nhanVienId)
            ->where('trang_thai', 'APPROVED')
            ->whereHas('caTrong', fn($q) => $q->whereBetween('ngay_lam', [$from, $to]))
            ->get()
            ->filter(fn($d) => (float) ($d->caTrong->tien_thuong ?? 0) > 0)
            ->values();
    }

    /** GET /api/payroll?from=&to= */
    public function index(Request $request)
    {
        try {
            [$from, $to] = $this->range($request);
            $nhanViens = NhanVien::with('roleTag')->where('trang_thai', '!=', 'RESIGNED')->get()->keyBy('nhan_vien_id');
            $shifts = $this->layCaDaKetThuc($from, $to)->groupBy('nhan_vien_id');

            $rows = [];
            foreach ($shifts as $nvId => $list) {
                $nv = $nhanViens->get($nvId);
                if (!$nv) {
                    continue;
                }
                $rate = (float) $nv->muc_luong_gio;
                $hours = $night = $base = $sur = 0;
                foreach ($list as $pc) {
                    $t = $this->tinhCa($pc, $rate);
                    $hours += $t['hours'];
                    $base += $t['base'];
                    $sur += $t['surcharge'];
                    if ($t['isNight']) {
                        $night += $t['hours'];
                    }
                }
                $bonus = $this->thuongCaMo((int) $nvId, $from, $to)->sum(fn($d) => (float) $d->caTrong->tien_thuong);
                $rows[] = [
                    'id' => $nv->ma_nhan_vien,
                    'nhanVienId' => $nv->nhan_vien_id,
                    'employeeId' => $nv->ma_nhan_vien,
                    'name' => $nv->ho_ten,
                    'roleTag' => $nv->roleTag->ten_role ?? $nv->roleTag->name ?? '',
                    'contract' => strtoupper((string) $nv->loai_hop_dong) === 'FULL_TIME' ? 'Full-time' : 'Part-time',
                    'hourlyWage' => $rate,
                    'actualHours' => round($hours, 1),
                    'nightHours' => round($night, 1),
                    'holidayHours' => 0,
                    'shiftCount' => $list->count(),
                    'basePay' => $base,
                    'surcharge' => $sur,
                    'openShiftBonus' => $bonus,
                    'total' => $base + $sur + $bonus,
                ];
            }
            usort($rows, fn($a, $b) => strcmp($a['employeeId'], $b['employeeId']));

            $totals = [
                'actualHours' => round(array_sum(array_column($rows, 'actualHours')), 1),
                'nightHours' => round(array_sum(array_column($rows, 'nightHours')), 1),
                'holidayHours' => 0,
                'basePay' => array_sum(array_column($rows, 'basePay')),
                'surcharge' => array_sum(array_column($rows, 'surcharge')),
                'openShiftBonus' => array_sum(array_column($rows, 'openShiftBonus')),
                'total' => array_sum(array_column($rows, 'total')),
                'payrollCost' => array_sum(array_column($rows, 'total')),
                'employeeCount' => count($rows),
                'shiftCount' => array_sum(array_column($rows, 'shiftCount')),
            ];

            return response()->json([
                'status' => true,
                'from' => $from,
                'to' => $to,
                'rows' => $rows,
                'totals' => $totals,
            ]);
        } catch (\Exception $e) {
            return response()->json(['status' => false, 'message' => 'Lỗi tính lương: ' . $e->getMessage()], 500);
        }
    }

    /** GET /api/payroll/{nhanVienId}?from=&to= (chi tiết phiếu lương) */
    public function show(Request $request, $id)
    {
        try {
            [$from, $to] = $this->range($request);
            $nvId = (int) preg_replace('/\D/', '', (string) $id);
            $nv = NhanVien::with('roleTag')->find($nvId);
            if (!$nv) {
                return response()->json(['status' => false, 'message' => 'Không tìm thấy nhân viên.'], 404);
            }
            $rate = (float) $nv->muc_luong_gio;

            $shiftRows = [];
            $hours = $base = $sur = 0;
            foreach ($this->layCaDaKetThuc($from, $to, $nvId) as $pc) {
                $t = $this->tinhCa($pc, $rate);
                $cm = $pc->caMau;
                $hours += $t['hours'];
                $base += $t['base'];
                $sur += $t['surcharge'];
                $shiftRows[] = [
                    'id' => $pc->phan_cong_ca_id,
                    'date' => Carbon::parse($pc->ngay_lam)->format('d/m/Y'),
                    'iso' => Carbon::parse($pc->ngay_lam)->format('Y-m-d'),
                    'shiftName' => $cm->ten_ca,
                    'scheduled' => substr($cm->gio_bat_dau, 0, 5) . ' - ' . substr($cm->gio_ket_thuc, 0, 5),
                    'checkIn' => substr($cm->gio_bat_dau, 0, 5),
                    'checkOut' => substr($cm->gio_ket_thuc, 0, 5),
                    'status' => 'On-Time',
                    'adjusted' => false,
                    'hours' => $t['hours'],
                    'coefficient' => $t['coef'],
                    'basePay' => $t['base'],
                    'totalPay' => $t['base'] + $t['surcharge'],
                ];
            }

            $bonuses = [];
            $bonusSum = 0;
            foreach ($this->thuongCaMo($nvId, $from, $to) as $d) {
                $amount = (float) $d->caTrong->tien_thuong;
                $bonusSum += $amount;
                $bonuses[] = [
                    'id' => $d->dang_ky_ca_trong_id,
                    'date' => Carbon::parse($d->caTrong->ngay_lam)->format('d/m/Y'),
                    'shiftName' => $d->caTrong->caMau->ten_ca ?? '',
                    'amount' => $amount,
                ];
            }

            return response()->json([
                'status' => true,
                'employee' => [
                    'id' => $nv->ma_nhan_vien,
                    'name' => $nv->ho_ten,
                    'roleTag' => $nv->roleTag->ten_role ?? $nv->roleTag->name ?? '',
                    'contract' => strtoupper((string) $nv->loai_hop_dong) === 'FULL_TIME' ? 'Full-time' : 'Part-time',
                    'hourlyWage' => $rate,
                ],
                'from' => $from,
                'to' => $to,
                'shifts' => $shiftRows,
                'bonuses' => $bonuses,
                'totalHours' => round($hours, 1),
                'totalSalary' => $base + $sur,
                'openShiftBonus' => $bonusSum,
                'netPay' => $base + $sur + $bonusSum,
            ]);
        } catch (\Exception $e) {
            return response()->json(['status' => false, 'message' => 'Lỗi tải phiếu lương: ' . $e->getMessage()], 500);
        }
    }

    /**
     * POST /api/payroll/notify  { from, to }
     * Chốt/gửi bảng lương: thông báo + email phiếu lương cho từng nhân viên có lương trong kỳ.
     */
    public function notify(Request $request)
    {
        [$from, $to] = $this->range($request);
        $res = $this->index($request)->getData(true);
        if (empty($res['status'])) {
            return response()->json($res, 500);
        }
        $f = Carbon::parse($from)->format('d/m/Y');
        $t = Carbon::parse($to)->format('d/m/Y');
        foreach ($res['rows'] as $r) {
            ThongBaoService::guiChoNhanVien(
                [$r['nhanVienId']],
                'Bảng lương đã được chốt',
                "Lương kỳ {$f} - {$t}: {$r['actualHours']} giờ, tổng nhận " . number_format($r['total'], 0, ',', '.') . ' đ.',
                'payroll',
                '/employees/profile'
            );
        }
        ThongBaoService::guiChoQuanLy(
            'Đã chốt bảng lương',
            "Bảng lương kỳ {$f} - {$t} đã được chốt cho " . count($res['rows']) . ' nhân viên.',
            'payroll',
            '/manager/payroll'
        );
        return response()->json(['status' => true, 'message' => 'Đã gửi thông báo bảng lương tới nhân viên.']);
    }
}
