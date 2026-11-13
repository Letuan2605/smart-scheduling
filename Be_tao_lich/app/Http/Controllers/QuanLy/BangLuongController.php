<?php

namespace App\Http\Controllers\QuanLy;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BangLuongController extends Controller
{
    private function queryRows(string $from, string $to)
    {
        return DB::table('bang_luongs as bl')
            ->join('nhan_viens as nv', 'nv.nhan_vien_id', '=', 'bl.nhan_vien_id')
            ->leftJoin('role_tags as rt', 'rt.role_tag_id', '=', 'nv.role_tag_id')
            ->whereDate('bl.tu_ngay', $from)
            ->whereDate('bl.den_ngay', $to)
            ->select(
                'bl.bang_luong_id',
                'bl.nhan_vien_id',
                'bl.tu_ngay',
                'bl.den_ngay',
                'bl.tong_gio_lam',
                'bl.muc_luong_gio',
                'bl.tong_tien',
                'bl.trang_thai as payroll_status',
                'nv.ho_ten',
                'nv.loai_hop_dong',
                'nv.trang_thai as employee_status',
                'rt.ten_role'
            )
            ->orderBy('nv.nhan_vien_id')
            ->get();
    }

    private function formatRow(object $row): array
    {
        $employeeId = (int) $row->nhan_vien_id;
        $hours = (float) $row->tong_gio_lam;
        $basePay = (float) $row->tong_tien;

        return [
            'id' => 'NV' . str_pad((string) $employeeId, 3, '0', STR_PAD_LEFT),
            'employeeId' => 'NV' . str_pad((string) $employeeId, 3, '0', STR_PAD_LEFT),
            'rawEmployeeId' => $employeeId,
            'payrollId' => (int) $row->bang_luong_id,
            'name' => $row->ho_ten,
            'roleTag' => $row->ten_role ?: 'Nhân viên',
            'contract' => match ($row->loai_hop_dong) {
                'FULL_TIME' => 'Toàn thời gian',
                'PART_TIME' => 'Bán thời gian',
                default => $row->loai_hop_dong,
            },
            'employeeStatus' => $row->employee_status,
            'actualHours' => $hours,
            'holidayHours' => 0,
            'hourlyWage' => (float) $row->muc_luong_gio,
            'basePay' => $basePay,
            'openShiftBonus' => 0,
            'total' => $basePay,
            'netSalary' => $basePay,
            'shiftCount' => 0,
            'payrollStatus' => $row->payroll_status,
        ];
    }

    private function bonusRows(string $from, string $to)
    {
        return DB::table('dang_ky_ca_trongs as dk')
            ->join('ca_trongs as ct', 'ct.ca_trong_id', '=', 'dk.ca_trong_id')
            ->join('phan_cong_cas as pc', function ($join) {
                $join->on('pc.nhan_vien_id', '=', 'dk.nhan_vien_id')
                    ->on('pc.ngay_lam', '=', 'ct.ngay_lam')
                    ->on('pc.ca_mau_id', '=', 'ct.ca_mau_id');
            })
            ->join('cham_congs as cc', 'cc.phan_cong_ca_id', '=', 'pc.phan_cong_ca_id')
            ->leftJoin('ca_maus as cm', 'cm.ca_mau_id', '=', 'ct.ca_mau_id')
            ->where('dk.trang_thai', 'APPROVED')
            ->whereNotNull('cc.gio_ra')
            ->whereBetween('ct.ngay_lam', [$from, $to])
            ->where('ct.tien_thuong', '>', 0)
            ->select(
                'dk.dang_ky_ca_trong_id',
                'dk.nhan_vien_id',
                'ct.ngay_lam',
                'ct.tien_thuong',
                'cm.ten_ca'
            )
            ->distinct()
            ->get();
    }

    private function workedShiftCounts(string $from, string $to)
    {
        return DB::table('cham_congs as cc')
            ->join('phan_cong_cas as pc', 'pc.phan_cong_ca_id', '=', 'cc.phan_cong_ca_id')
            ->whereBetween('pc.ngay_lam', [$from, $to])
            ->whereNotNull('cc.gio_vao')
            ->whereNotNull('cc.gio_ra')
            ->select('pc.nhan_vien_id')
            ->selectRaw('COUNT(DISTINCT cc.cham_cong_id) as shift_count')
            ->groupBy('pc.nhan_vien_id')
            ->pluck('shift_count', 'nhan_vien_id');
    }

    private function missingCheckoutRows(string $from, string $to)
    {
        return DB::table('cham_congs as cc')
            ->join('phan_cong_cas as pc', 'pc.phan_cong_ca_id', '=', 'cc.phan_cong_ca_id')
            ->join('nhan_viens as nv', 'nv.nhan_vien_id', '=', 'pc.nhan_vien_id')
            ->leftJoin('ca_maus as cm', 'cm.ca_mau_id', '=', 'pc.ca_mau_id')
            ->whereBetween('pc.ngay_lam', [$from, $to])
            ->whereNotNull('cc.gio_vao')
            ->whereNull('cc.gio_ra')
            ->select('cc.cham_cong_id', 'pc.nhan_vien_id', 'nv.ho_ten', 'pc.ngay_lam', 'cm.ten_ca')
            ->get();
    }

    private function formatBonus(object $bonus): array
    {
        return [
            'id' => (int) $bonus->dang_ky_ca_trong_id,
            'date' => $bonus->ngay_lam,
            'shiftName' => trim($bonus->ten_ca ?: 'Ca trực mở'),
            'amount' => (float) $bonus->tien_thuong,
        ];
    }

    public function index(Request $request)
    {
        $validated = $request->validate([
            'from' => ['required', 'date_format:Y-m-d'],
            'to' => ['required', 'date_format:Y-m-d', 'after_or_equal:from'],
        ]);

        $records = $this->queryRows($validated['from'], $validated['to']);
        $shiftCounts = $this->workedShiftCounts($validated['from'], $validated['to']);
        $bonusesByEmployee = $this->bonusRows($validated['from'], $validated['to'])
            ->groupBy('nhan_vien_id')
            ->map(fn ($items) => $items->sum('tien_thuong'));
        $rows = $records->map(function ($record) use ($bonusesByEmployee) {
            $row = $this->formatRow($record);
            $row['openShiftBonus'] = (float) ($bonusesByEmployee[$record->nhan_vien_id] ?? 0);
            $row['total'] = $row['basePay'] + $row['openShiftBonus'];
            $row['netSalary'] = $row['total'];
            $row['shiftCount'] = (int) ($shiftCounts[$record->nhan_vien_id] ?? 0);
            return $row;
        })->values();
        $hours = $rows->sum('actualHours');
        $total = $rows->sum('total');
        $basePay = $rows->sum('basePay');
        $isLocked = $records->isNotEmpty() && $records->every(fn ($row) => strtoupper($row->payroll_status) === 'LOCKED');
        $missing = $this->missingCheckoutRows($validated['from'], $validated['to']);

        return response()->json([
            'status' => true,
            'data' => [
                'periodKey' => $validated['from'] . '_' . $validated['to'],
                'from' => $validated['from'],
                'to' => $validated['to'],
                'rows' => $rows,
                'totals' => [
                    'actualHours' => round($hours, 2),
                    'holidayHours' => 0,
                    'basePay' => $basePay,
                    'openShiftBonus' => $rows->sum('openShiftBonus'),
                    'total' => $total,
                    'payrollCost' => $total,
                    'employeeCount' => $rows->count(),
                    'shiftCount' => $rows->sum('shiftCount'),
                ],
                'isLocked' => $isLocked,
                'isEnded' => $validated['to'] < now()->toDateString(),
                'issues' => [
                    'missingCheckout' => $missing->count(),
                    'missingShifts' => $missing->map(fn ($shift) => [
                        'id' => (int) $shift->cham_cong_id,
                        'employeeId' => 'NV' . str_pad((string) $shift->nhan_vien_id, 3, '0', STR_PAD_LEFT),
                        'employeeName' => $shift->ho_ten,
                        'iso' => $shift->ngay_lam,
                        'shiftName' => trim($shift->ten_ca ?: 'Ca làm việc'),
                    ])->values(),
                ],
            ],
        ]);
    }

    public function show(Request $request, int $employeeId)
    {
        $validated = $request->validate([
            'from' => ['required', 'date_format:Y-m-d'],
            'to' => ['required', 'date_format:Y-m-d', 'after_or_equal:from'],
        ]);

        $record = $this->queryRows($validated['from'], $validated['to'])
            ->firstWhere('nhan_vien_id', $employeeId);

        if (!$record) {
            return response()->json(['status' => false, 'message' => 'Không tìm thấy bảng lương của nhân viên trong kỳ này.'], 404);
        }

        $row = $this->formatRow($record);
        $bonuses = $this->bonusRows($validated['from'], $validated['to'])
            ->where('nhan_vien_id', $employeeId)
            ->map(fn ($bonus) => $this->formatBonus($bonus))
            ->values();
        $hours = $row['actualHours'];
        $baseAmount = $row['basePay'];
        $bonusAmount = $bonuses->sum('amount');
        $amount = $baseAmount + $bonusAmount;

        return response()->json([
            'status' => true,
            'data' => [
                'employee' => [
                    'id' => $row['employeeId'],
                    'name' => $row['name'],
                    'roleTag' => $row['roleTag'],
                    'contract' => $row['contract'],
                    'hourlyWage' => $row['hourlyWage'],
                ],
                'periodLabel' => $validated['from'] . ' – ' . $validated['to'],
                'from' => $validated['from'],
                'to' => $validated['to'],
                'shifts' => [[
                    'id' => $row['payrollId'],
                    'date' => $validated['from'] . ' – ' . $validated['to'],
                    'shiftName' => 'Tổng hợp theo kỳ',
                    'scheduled' => '',
                    'checkIn' => '—',
                    'checkOut' => '—',
                    'hours' => $hours,
                    'basePay' => $baseAmount,
                    'totalPay' => $baseAmount,
                ]],
                'bonuses' => $bonuses,
                'totalHours' => $hours,
                'totalSalary' => $amount,
                'openShiftBonus' => $bonusAmount,
                'netPay' => $amount,
            ],
        ]);
    }

    public function setStatus(Request $request, string $status)
    {
        abort_unless(in_array($status, ['DRAFT', 'LOCKED'], true), 404);

        $validated = $request->validate([
            'from' => ['required', 'date_format:Y-m-d'],
            'to' => ['required', 'date_format:Y-m-d', 'after_or_equal:from'],
        ]);

        $updated = DB::table('bang_luongs')
            ->whereDate('tu_ngay', $validated['from'])
            ->whereDate('den_ngay', $validated['to'])
            ->update(['trang_thai' => $status, 'updated_at' => now()]);

        if ($updated === 0) {
            return response()->json(['status' => false, 'message' => 'Không có bảng lương trong kỳ này để cập nhật.'], 404);
        }

        return response()->json(['status' => true, 'statusValue' => $status]);
    }
}
