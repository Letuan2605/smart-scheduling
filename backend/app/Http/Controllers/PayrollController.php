<?php

namespace App\Http\Controllers;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PayrollController extends Controller
{
    public function index(Request $request)
    {
        $range = $this->validatedRange($request);
        $periodKey = $this->periodKey($request, $range['from'], $range['to']);

        return response()->json($this->summary($range['from'], $range['to'], $periodKey, $request->query('label')));
    }

    public function calculate(Request $request)
    {
        $range = $this->validatedRange($request);
        $periodKey = $this->periodKey($request, $range['from'], $range['to']);
        $rows = $this->workRows($range['from'], $range['to']);
        $completed = [];
        $missingShifts = [];

        foreach ($rows as $row) {
            if ($row['checkIn'] && !$row['checkOut'] && $row['shiftEndAt'] && $row['shiftEndAt']->lt(now())) {
                $missingShifts[] = [
                    'id' => $row['id'],
                    'employeeId' => $row['employeeId'],
                    'iso' => $row['iso'],
                    'shiftName' => $row['shiftName'],
                ];
            }
            if ($row['hours'] > 0) {
                $completed[] = $row;
            }
        }

        $grouped = [];
        foreach ($completed as $row) {
            $employeeId = $row['employeeKey'];
            if (!isset($grouped[$employeeId])) {
                $grouped[$employeeId] = [
                    'employeeId' => $employeeId,
                    'employeeCode' => $row['employeeId'],
                    'name' => $row['name'],
                    'contract' => $row['contract'],
                    'roleTag' => $row['roleTag'],
                    'hourlyWage' => $row['hourlyWage'],
                    'actualHours' => 0.0,
                    'nightHours' => 0.0,
                    'holidayHours' => 0.0,
                    'basePay' => 0.0,
                    'surcharge' => 0.0,
                    'openShiftBonus' => 0,
                    'total' => 0.0,
                    'shiftCount' => 0,
                ];
            }

            $basePay = $row['hours'] * $row['hourlyWage'];
            $surcharge = $basePay * max(0, $row['coefficient'] - 1);
            $grouped[$employeeId]['actualHours'] += $row['hours'];
            $grouped[$employeeId]['nightHours'] += $row['nightHours'];
            $grouped[$employeeId]['basePay'] += $basePay;
            $grouped[$employeeId]['surcharge'] += $surcharge;
            $grouped[$employeeId]['total'] += $basePay + $surcharge;
            $grouped[$employeeId]['shiftCount']++;
        }

        DB::transaction(function () use ($grouped, $range) {
            $locked = DB::table('bang_luongs')
                ->where('tu_ngay', $range['from'])
                ->where('den_ngay', $range['to'])
                ->whereIn('trang_thai', ['DA_CHOT', 'LOCKED'])
                ->exists();
            if ($locked) {
                throw ValidationException::withMessages([
                    'period' => 'Kỳ lương đã chốt, không thể tính lại.',
                ]);
            }

            DB::table('bang_luongs')
                ->where('tu_ngay', $range['from'])
                ->where('den_ngay', $range['to'])
                ->delete();

            foreach ($grouped as $employee) {
                DB::table('bang_luongs')->insert([
                    'nhan_vien_id' => $employee['employeeId'],
                    'tu_ngay' => $range['from'],
                    'den_ngay' => $range['to'],
                    'tong_gio_lam' => round($employee['actualHours'], 2),
                    'muc_luong_gio' => $employee['hourlyWage'],
                    'tong_tien' => round($employee['total']),
                    'trang_thai' => 'DA_TINH',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        });

        $data = $this->summary($range['from'], $range['to'], $periodKey, $request->input('label'));
        $data['issues'] = [
            'missingCheckout' => count($missingShifts),
            'missingShifts' => $missingShifts,
        ];

        return response()->json($data);
    }

    public function lock(Request $request, string $periodKey)
    {
        $range = $this->validatedRange($request);
        $updated = DB::table('bang_luongs')
            ->where('tu_ngay', $range['from'])
            ->where('den_ngay', $range['to'])
            ->update(['trang_thai' => 'DA_CHOT']);

        abort_if($updated === 0, 422, 'Chưa có dữ liệu lương trong kỳ để chốt.');

        $accountIds = DB::table('bang_luongs as b')
            ->join('nhan_viens as n', 'n.nhan_vien_id', '=', 'b.nhan_vien_id')
            ->where('b.tu_ngay', $range['from'])
            ->where('b.den_ngay', $range['to'])
            ->whereNotNull('n.tai_khoan_id')
            ->pluck('n.tai_khoan_id')
            ->unique();
        foreach ($accountIds as $accountId) {
            app(\App\Services\AppNotificationService::class)->sendToAccount((int) $accountId, [
                'title' => 'Bảng lương đã được chốt',
                'content' => 'Bảng lương kỳ ' . $range['from'] . ' - ' . $range['to'] . ' đã được chốt.',
                'type' => 'payroll',
                'link' => '/employees/profile',
                'related_id' => $periodKey,
            ]);
        }

        return response()->json([
            'status' => true,
            'periodKey' => $periodKey,
            'isLocked' => true,
        ]);
    }

    public function unlock(Request $request, string $periodKey)
    {
        $range = $this->validatedRange($request);
        DB::table('bang_luongs')
            ->where('tu_ngay', $range['from'])
            ->where('den_ngay', $range['to'])
            ->whereIn('trang_thai', ['DA_CHOT', 'LOCKED'])
            ->update(['trang_thai' => 'DA_TINH']);

        return response()->json([
            'status' => true,
            'periodKey' => $periodKey,
            'isLocked' => false,
        ]);
    }

    public function employeeDetail(Request $request, string $periodKey, string $employeeId)
    {
        $range = $this->validatedRange($request);
        $employeeKey = $this->employeeKey($employeeId);
        abort_unless($employeeKey, 404, 'Không tìm thấy nhân viên.');

        $rows = array_values(array_filter(
            $this->workRows($range['from'], $range['to'], $employeeKey),
            fn ($row) => $row['hours'] > 0 || $row['checkIn']
        ));
        abort_if(count($rows) === 0, 404, 'Không có dữ liệu chấm công trong kỳ này.');

        $employee = $rows[0];
        $basePay = array_sum(array_map(fn ($row) => $row['hours'] * $row['hourlyWage'], $rows));
        $surcharge = array_sum(array_map(
            fn ($row) => $row['hours'] * $row['hourlyWage'] * max(0, $row['coefficient'] - 1),
            $rows
        ));
        $totalHours = array_sum(array_column($rows, 'hours'));

        return response()->json([
            'employee' => [
                'id' => $employee['employeeId'],
                'name' => $employee['name'],
                'roleTag' => $employee['roleTag'],
                'contract' => $employee['contract'],
                'hourlyWage' => $employee['hourlyWage'],
            ],
            'periodLabel' => $request->query('label'),
            'from' => $range['from'],
            'to' => $range['to'],
            'shifts' => array_map(fn ($row) => [
                'id' => $row['id'],
                'date' => $row['iso'],
                'shiftName' => $row['shiftName'],
                'scheduled' => $row['scheduled'],
                'checkIn' => $row['checkIn'] ?? '—',
                'checkOut' => $row['checkOut'] ?? '—',
                'hours' => $row['hours'],
                'coefficient' => $row['coefficient'],
                'basePay' => round($row['hours'] * $row['hourlyWage']),
                'totalPay' => round($row['hours'] * $row['hourlyWage'] * $row['coefficient']),
                'status' => $row['checkIn'] && !$row['checkOut'] ? 'Missing-Checkout' : 'On-Time',
                'adjusted' => false,
            ], $rows),
            'bonuses' => [],
            'totalHours' => round($totalHours, 2),
            'totalSalary' => round($basePay + $surcharge),
            'openShiftBonus' => 0,
            'netPay' => round($basePay + $surcharge),
        ]);
    }

    public function wageRates()
    {
        $rates = DB::table('nhan_viens')
            ->orderBy('nhan_vien_id')
            ->get(['nhan_vien_id', 'muc_luong_gio'])
            ->mapWithKeys(fn ($row) => [
                sprintf('NV%03d', $row->nhan_vien_id) => (int) $row->muc_luong_gio,
            ]);

        return response()->json(['rates' => $rates]);
    }

    public function updateWageRates(Request $request)
    {
        $validated = $request->validate([
            'rates' => ['required', 'array'],
            'rates.*' => ['required', 'numeric', 'min:0'],
        ]);

        foreach ($validated['rates'] as $employeeId => $rate) {
            $key = $this->employeeKey((string) $employeeId);
            abort_unless($key, 422, 'Mã nhân viên không hợp lệ.');
            DB::table('nhan_viens')
                ->where('nhan_vien_id', $key)
                ->update(['muc_luong_gio' => $rate, 'updated_at' => now()]);
        }

        return $this->wageRates();
    }

    private function summary(string $from, string $to, string $periodKey, ?string $label): array
    {
        $workRows = $this->workRows($from, $to);
        $workRowsByEmployee = collect($workRows)
            ->groupBy('employeeKey');
        $records = DB::table('bang_luongs as payroll')
            ->join('nhan_viens as employee', 'employee.nhan_vien_id', '=', 'payroll.nhan_vien_id')
            ->leftJoin('role_tags as role', 'role.role_tag_id', '=', 'employee.role_tag_id')
            ->where('payroll.tu_ngay', $from)
            ->where('payroll.den_ngay', $to)
            ->orderBy('employee.ho_ten')
            ->get([
                'payroll.nhan_vien_id',
                'payroll.tong_gio_lam',
                'payroll.muc_luong_gio',
                'payroll.tong_tien',
                'payroll.trang_thai',
                'employee.ho_ten',
                'employee.loai_hop_dong',
                'role.ten_role',
            ]);

        $rows = $records->map(function ($record) use ($workRowsByEmployee) {
            $shifts = $workRowsByEmployee->get((int) $record->nhan_vien_id, collect())->all();
            $actualHours = (float) $record->tong_gio_lam;
            $basePay = round($actualHours * (float) $record->muc_luong_gio);
            $total = (float) $record->tong_tien;

            return [
                'employeeId' => sprintf('NV%03d', $record->nhan_vien_id),
                'employeeKey' => (int) $record->nhan_vien_id,
                'name' => $record->ho_ten,
                'contract' => $record->loai_hop_dong ?? 'Không xác định',
                'role' => $record->ten_role ?? 'Nhân viên',
                'roleTag' => $record->ten_role ?? 'Nhân viên',
                'roles' => [$record->ten_role ?? 'Nhân viên'],
                'hourlyWage' => (int) $record->muc_luong_gio,
                'actualHours' => $actualHours,
                'nightHours' => round(array_sum(array_column($shifts, 'nightHours')), 2),
                'holidayHours' => 0,
                'basePay' => $basePay,
                'surcharge' => max(0, $total - $basePay),
                'openShiftBonus' => 0,
                'total' => $total,
                'shiftCount' => count(array_filter($shifts, fn ($shift) => $shift['hours'] > 0)),
                'status' => in_array(strtoupper((string) $record->trang_thai), ['DA_CHOT', 'LOCKED'], true)
                    ? 'locked'
                    : 'calculated',
            ];
        })->values();

        $isLocked = $records->isNotEmpty()
            && $records->every(fn ($record) => in_array(strtoupper((string) $record->trang_thai), ['DA_CHOT', 'LOCKED'], true));
        $totals = [
            'actualHours' => round($rows->sum('actualHours'), 2),
            'nightHours' => round($rows->sum('nightHours'), 2),
            'holidayHours' => 0,
            'basePay' => $rows->sum('basePay'),
            'surcharge' => $rows->sum('surcharge'),
            'openShiftBonus' => 0,
            'total' => $rows->sum('total'),
            'payrollCost' => $rows->sum('total'),
            'employeeCount' => $rows->count(),
            'shiftCount' => $rows->sum('shiftCount'),
        ];
        $missingShifts = array_values(array_map(
            fn ($row) => [
                'id' => $row['id'],
                'employeeId' => $row['employeeId'],
                'iso' => $row['iso'],
                'shiftName' => $row['shiftName'],
            ],
            array_filter(
                $workRows,
                fn ($row) => $row['checkIn'] && !$row['checkOut'] && $row['shiftEndAt'] && $row['shiftEndAt']->lt(now())
            )
        ));

        return [
            'periodKey' => $periodKey,
            'periodLabel' => $label ?: $from . ' – ' . $to,
            'from' => $from,
            'to' => $to,
            'rows' => $rows,
            'totals' => $totals,
            'isLocked' => $isLocked,
            'isEnded' => Carbon::parse($to)->startOfDay()->lt(now()->startOfDay()),
            'overlapError' => '',
            'issues' => [
                'missingCheckout' => count($missingShifts),
                'missingShifts' => $missingShifts,
            ],
        ];
    }

    private function workRows(string $from, string $to, ?int $employeeId = null): array
    {
        $query = DB::table('phan_cong_cas as assignment')
            ->join('nhan_viens as employee', 'employee.nhan_vien_id', '=', 'assignment.nhan_vien_id')
            ->leftJoin('role_tags as role', 'role.role_tag_id', '=', 'employee.role_tag_id')
            ->leftJoin('ca_maus as shift', 'shift.ca_mau_id', '=', 'assignment.ca_mau_id')
            ->leftJoin('cham_congs as attendance', 'attendance.phan_cong_ca_id', '=', 'assignment.phan_cong_ca_id')
            ->whereBetween('assignment.ngay_lam', [$from, $to])
            ->whereNotIn('assignment.trang_thai', ['DA_HUY', 'CANCELLED']);

        if ($employeeId !== null) {
            $query->where('assignment.nhan_vien_id', $employeeId);
        }

        return $query->orderBy('assignment.ngay_lam')
            ->get([
                'assignment.phan_cong_ca_id',
                'assignment.nhan_vien_id',
                'assignment.ngay_lam',
                'employee.ho_ten',
                'employee.loai_hop_dong',
                'employee.muc_luong_gio',
                'role.ten_role',
                'shift.ten_ca',
                'shift.gio_bat_dau',
                'shift.gio_ket_thuc',
                'shift.he_so_luong',
                'attendance.gio_vao',
                'attendance.gio_ra',
            ])
            ->map(function ($row) {
                $date = (string) $row->ngay_lam;
                $checkIn = $this->dateTime($row->gio_vao, $date);
                $checkOut = $this->dateTime($row->gio_ra, $date);
                $scheduledStart = $row->gio_bat_dau ? Carbon::parse($date . ' ' . $row->gio_bat_dau) : null;
                $shiftEndAt = $row->gio_ket_thuc ? Carbon::parse($date . ' ' . $row->gio_ket_thuc) : null;
                if ($scheduledStart && $shiftEndAt && $shiftEndAt->lte($scheduledStart)) {
                    $shiftEndAt->addDay();
                }
                $hours = 0.0;
                if ($checkIn && $checkOut && $checkOut->gt($checkIn)) {
                    $hours = round($checkIn->diffInMinutes($checkOut) / 60, 2);
                }
                $start = $row->gio_bat_dau ? substr((string) $row->gio_bat_dau, 0, 5) : '—';
                $end = $row->gio_ket_thuc ? substr((string) $row->gio_ket_thuc, 0, 5) : '—';

                return [
                    'id' => (int) $row->phan_cong_ca_id,
                    'employeeKey' => (int) $row->nhan_vien_id,
                    'employeeId' => sprintf('NV%03d', $row->nhan_vien_id),
                    'name' => $row->ho_ten,
                    'contract' => $row->loai_hop_dong ?? 'Không xác định',
                    'roleTag' => $row->ten_role ?? 'Nhân viên',
                    'hourlyWage' => (float) $row->muc_luong_gio,
                    'iso' => $date,
                    'shiftName' => $row->ten_ca ?? 'Ca làm',
                    'scheduled' => $start . ' - ' . $end,
                    'checkIn' => $checkIn?->format('H:i'),
                    'checkOut' => $checkOut?->format('H:i'),
                    'shiftEndAt' => $shiftEndAt,
                    'hours' => $hours,
                    'nightHours' => $checkIn && $checkOut ? $this->nightHours($checkIn, $checkOut) : 0.0,
                    'coefficient' => max(1, (float) ($row->he_so_luong ?? 1)),
                ];
            })
            ->all();
    }

    private function dateTime(mixed $value, string $date): ?Carbon
    {
        if (!$value) {
            return null;
        }

        $value = (string) $value;
        return Carbon::parse(strlen($value) <= 8 ? $date . ' ' . $value : $value);
    }

    private function nightHours(Carbon $start, Carbon $end): float
    {
        $minutes = 0;
        $day = $start->copy()->startOfDay();
        $lastDay = $end->copy()->startOfDay();

        while ($day->lte($lastDay)) {
            foreach ([
                [$day->copy(), $day->copy()->setTime(6, 0)],
                [$day->copy()->setTime(22, 0), $day->copy()->addDay()->startOfDay()],
            ] as [$nightStart, $nightEnd]) {
                $overlapStart = $start->gt($nightStart) ? $start : $nightStart;
                $overlapEnd = $end->lt($nightEnd) ? $end : $nightEnd;
                if ($overlapEnd->gt($overlapStart)) {
                    $minutes += $overlapStart->diffInMinutes($overlapEnd);
                }
            }
            $day->addDay();
        }

        return round($minutes / 60, 2);
    }

    private function validatedRange(Request $request): array
    {
        $validated = $request->validate([
            'from' => ['required', 'date_format:Y-m-d'],
            'to' => ['required', 'date_format:Y-m-d', 'after_or_equal:from'],
            'periodKey' => ['nullable', 'string', 'max:80'],
            'label' => ['nullable', 'string', 'max:120'],
        ]);

        return ['from' => $validated['from'], 'to' => $validated['to']];
    }

    private function periodKey(Request $request, string $from, string $to): string
    {
        return (string) $request->input('periodKey', $from . '_' . $to);
    }

    private function employeeKey(string $employeeId): ?int
    {
        if (ctype_digit($employeeId)) {
            return (int) $employeeId;
        }
        if (preg_match('/^NV0*(\d+)$/i', $employeeId, $matches)) {
            return (int) $matches[1];
        }

        return null;
    }
}
