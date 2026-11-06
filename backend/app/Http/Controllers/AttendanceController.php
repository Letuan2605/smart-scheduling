<?php

namespace App\Http\Controllers;

use App\Services\AppNotificationService;
use App\Models\PhanCongCa;
use App\Models\TaiKhoan;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AttendanceController extends Controller
{
    public function config()
    {
        return response()->json([
            'store_latitude' => (float) config('services.attendance.store_latitude'),
            'store_longitude' => (float) config('services.attendance.store_longitude'),
            'allowed_radius_meters' => (int) config('services.attendance.allowed_radius_meters'),
            'check_in_window_minutes' => (int) config('services.attendance.check_in_window_minutes'),
        ]);
    }

    public function index(Request $request)
    {
        $employee = $this->employee($request->user());
        $validated = $request->validate([
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d'],
        ]);
        $query = DB::table('phan_cong_cas as assignment')
            ->join('ca_maus as shift', 'shift.ca_mau_id', '=', 'assignment.ca_mau_id')
            ->leftJoin('cham_congs as attendance', 'attendance.phan_cong_ca_id', '=', 'assignment.phan_cong_ca_id')
            ->where('assignment.nhan_vien_id', $employee->nhan_vien_id)
            ->orderByDesc('assignment.ngay_lam')
            ->orderByDesc('shift.gio_bat_dau');
        if (!empty($validated['from'])) {
            $query->whereDate('assignment.ngay_lam', '>=', $validated['from']);
        }
        if (!empty($validated['to'])) {
            $query->whereDate('assignment.ngay_lam', '<=', $validated['to']);
        }

        $now = $this->now();
        $records = $query->get([
            'assignment.phan_cong_ca_id',
            'assignment.ngay_lam',
            'assignment.trang_thai as assignment_status',
            'shift.ten_ca',
            'shift.gio_bat_dau',
            'shift.gio_ket_thuc',
            'attendance.cham_cong_id',
            'attendance.gio_vao',
            'attendance.gio_ra',
            'attendance.trang_thai as attendance_status',
        ])->map(fn ($row) => $this->toClientRecord($row, $employee, $now));

        return response()->json(['records' => $records]);
    }

    public function checkIn(Request $request)
    {
        $employee = $this->employee($request->user());
        $validated = $request->validate([
            'shift_id' => ['required', 'string', 'max:40'],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'accuracy' => ['nullable', 'numeric', 'min:0'],
        ]);
        $assignmentId = $this->assignmentId($validated['shift_id']);
        $now = $this->now();
        $windowMinutes = (int) config('services.attendance.check_in_window_minutes');
        $record = DB::transaction(function () use ($employee, $assignmentId, $validated, $now, $windowMinutes) {
            $assignment = $this->assignment($employee->nhan_vien_id, $assignmentId, true);
            $start = $this->scheduledDateTime($assignment->ngay_lam, $assignment->gio_bat_dau);
            $end = $this->scheduledDateTime($assignment->ngay_lam, $assignment->gio_ket_thuc);
            if ($now->lt($start->copy()->subMinutes($windowMinutes)) || $now->gt($end)) {
                throw ValidationException::withMessages(['shift_id' => 'Chỉ có thể chấm công trong khung giờ của ca làm.']);
            }
            $this->assertLocation((float) $validated['latitude'], (float) $validated['longitude']);

            $attendance = DB::table('cham_congs')
                ->where('phan_cong_ca_id', $assignmentId)
                ->lockForUpdate()
                ->first();
            if ($attendance && $attendance->gio_vao) {
                throw ValidationException::withMessages(['shift_id' => 'Ca này đã được chấm công vào.']);
            }

            $status = $now->gt($start) ? 'LATE' : 'ON_TIME';
            $values = [
                'gio_vao' => $now->format('Y-m-d H:i:s'),
                'vi_tri_vao' => json_encode([
                    'latitude' => (float) $validated['latitude'],
                    'longitude' => (float) $validated['longitude'],
                    'accuracy' => isset($validated['accuracy']) ? (float) $validated['accuracy'] : null,
                ]),
                'trang_thai' => $status,
                'updated_at' => now(),
            ];
            if ($attendance) {
                DB::table('cham_congs')->where('cham_cong_id', $attendance->cham_cong_id)->update($values);
                $id = $attendance->cham_cong_id;
            } else {
                $values['phan_cong_ca_id'] = $assignmentId;
                $values['gio_ra'] = null;
                $values['vi_tri_ra'] = null;
                $values['created_at'] = now();
                $id = DB::table('cham_congs')->insertGetId($values, 'cham_cong_id');
            }
            return ['id' => $id, 'status' => strtolower($status), 'check_in_at' => $now->format('Y-m-d H:i:s')];
        });

        return response()->json(['success' => true, 'record' => $record]);
    }

    public function checkOut(Request $request)
    {
        $employee = $this->employee($request->user());
        $validated = $request->validate([
            'shift_id' => ['required', 'string', 'max:40'],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'accuracy' => ['nullable', 'numeric', 'min:0'],
        ]);
        $assignmentId = $this->assignmentId($validated['shift_id']);
        $now = $this->now();
        $record = DB::transaction(function () use ($employee, $assignmentId, $validated, $now) {
            $this->assignment($employee->nhan_vien_id, $assignmentId, true);
            $this->assertLocation((float) $validated['latitude'], (float) $validated['longitude']);
            $attendance = DB::table('cham_congs')
                ->where('phan_cong_ca_id', $assignmentId)
                ->lockForUpdate()
                ->first();
            if (!$attendance || !$attendance->gio_vao) {
                throw ValidationException::withMessages(['shift_id' => 'Bạn cần chấm công vào trước khi chấm công ra.']);
            }
            if ($attendance->gio_ra) {
                throw ValidationException::withMessages(['shift_id' => 'Ca này đã được chấm công ra.']);
            }
            if ($now->lt(Carbon::parse($attendance->gio_vao, $this->timezone()))) {
                throw ValidationException::withMessages(['shift_id' => 'Thời gian chấm công ra không hợp lệ.']);
            }

            DB::table('cham_congs')->where('cham_cong_id', $attendance->cham_cong_id)->update([
                'gio_ra' => $now->format('Y-m-d H:i:s'),
                'vi_tri_ra' => json_encode([
                    'latitude' => (float) $validated['latitude'],
                    'longitude' => (float) $validated['longitude'],
                    'accuracy' => isset($validated['accuracy']) ? (float) $validated['accuracy'] : null,
                ]),
                'trang_thai' => 'COMPLETED',
                'updated_at' => now(),
            ]);

            $checkInAt = Carbon::parse($attendance->gio_vao, $this->timezone());
            return [
                'id' => $attendance->cham_cong_id,
                'check_out_at' => $now->format('Y-m-d H:i:s'),
                'worked_minutes' => max(0, $checkInAt->diffInMinutes($now)),
            ];
        });

        return response()->json([
            'success' => true,
            'record' => $record,
            'serverTime' => substr($record['check_out_at'], 11, 5),
            'workedMinutes' => $record['worked_minutes'],
        ]);
    }

    public function explanations(Request $request)
    {
        $employee = $this->employee($request->user());
        $rows = DB::table('attendance_explanations as explanation')
            ->join('phan_cong_cas as assignment', 'assignment.phan_cong_ca_id', '=', 'explanation.phan_cong_ca_id')
            ->join('ca_maus as shift', 'shift.ca_mau_id', '=', 'assignment.ca_mau_id')
            ->where('explanation.nhan_vien_id', $employee->nhan_vien_id)
            ->orderByDesc('explanation.created_at')
            ->get([
                'explanation.id',
                'explanation.phan_cong_ca_id',
                'explanation.proposed_in',
                'explanation.proposed_out',
                'explanation.reason',
                'explanation.status',
                'explanation.manager_note',
                'explanation.created_at',
                'assignment.ngay_lam',
                'shift.ten_ca',
            ]);

        return response()->json(['explanations' => $rows->map(fn ($row) => $this->toClientExplanation($row))]);
    }

    public function submitExplanation(Request $request, AppNotificationService $notifications)
    {
        $employee = $this->employee($request->user());
        $validated = $request->validate([
            'shiftId' => ['required', 'string', 'max:40'],
            'proposedIn' => ['nullable', 'date_format:H:i'],
            'proposedOut' => ['nullable', 'date_format:H:i'],
            'reason' => ['required', 'string', 'max:2000'],
        ]);
        $assignmentId = $this->assignmentId($validated['shiftId']);
        $assignment = $this->assignment($employee->nhan_vien_id, $assignmentId);
        $shiftEnd = $this->scheduledDateTime($assignment->ngay_lam, $assignment->gio_ket_thuc);
        if ($shiftEnd->gt($this->now())) {
            throw ValidationException::withMessages(['shiftId' => 'Chỉ có thể giải trình ca đã kết thúc.']);
        }
        $exists = DB::table('attendance_explanations')
            ->where('nhan_vien_id', $employee->nhan_vien_id)
            ->where('phan_cong_ca_id', $assignmentId)
            ->where('status', 'PENDING')
            ->exists();
        if ($exists) {
            throw ValidationException::withMessages(['shiftId' => 'Ca này đã có giải trình đang chờ xử lý.']);
        }
        $id = DB::table('attendance_explanations')->insertGetId([
            'phan_cong_ca_id' => $assignmentId,
            'nhan_vien_id' => $employee->nhan_vien_id,
            'proposed_in' => $validated['proposedIn'] ?? null,
            'proposed_out' => $validated['proposedOut'] ?? null,
            'reason' => trim($validated['reason']),
            'status' => 'PENDING',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $notifications->sendToRole('MANAGER', [
            'title' => 'Giải trình chấm công mới',
            'content' => $employee->ho_ten . ' đã gửi giải trình chấm công cho ca ngày ' . $assignment->ngay_lam . '.',
            'email_content' => $employee->ho_ten . ' đã gửi giải trình chấm công cho ca ngày ' . $assignment->ngay_lam
                . ".
Lý do: " . trim($validated['reason']),
            'type' => 'attendance',
            'link' => '/manager/attendance',
            'related_id' => $id,
        ]);

        return response()->json(['success' => true, 'explanation' => $this->findExplanation($id)], 201);
    }

    public function cancelExplanation(Request $request, int $id)
    {
        $employee = $this->employee($request->user());
        $explanation = DB::table('attendance_explanations')
            ->where('id', $id)
            ->where('nhan_vien_id', $employee->nhan_vien_id)
            ->first();
        abort_unless($explanation, 404, 'Không tìm thấy giải trình.');
        if ($explanation->status !== 'PENDING') {
            throw ValidationException::withMessages(['status' => 'Chỉ có thể hủy giải trình đang chờ duyệt.']);
        }
        DB::table('attendance_explanations')->where('id', $id)->update([
            'status' => 'CANCELLED',
            'updated_at' => now(),
        ]);

        return response()->json(['success' => true]);
    }

    private function employee(?TaiKhoan $account)
    {
        abort_unless($account && strtoupper($account->vai_tro) === 'STAFF', 403, 'Chỉ nhân viên mới có thể chấm công.');
        $employee = $account->nhanVien;
        abort_unless($employee, 404, 'Tài khoản chưa được liên kết với hồ sơ nhân viên.');
        return $employee;
    }

    private function assignment(int $employeeId, int $assignmentId, bool $lock = false): object
    {
        $query = DB::table('phan_cong_cas as assignment')
            ->join('ca_maus as shift', 'shift.ca_mau_id', '=', 'assignment.ca_mau_id')
            ->where('assignment.phan_cong_ca_id', $assignmentId)
            ->where('assignment.nhan_vien_id', $employeeId);
        if ($lock) {
            $query->lockForUpdate();
        }
        $assignment = $query->first([
            'assignment.phan_cong_ca_id',
            'assignment.ngay_lam',
            'assignment.trang_thai',
            'shift.gio_bat_dau',
            'shift.gio_ket_thuc',
        ]);
        abort_unless($assignment, 404, 'Không tìm thấy ca làm của bạn.');
        if (in_array(strtoupper((string) $assignment->trang_thai), ['CANCELLED', 'CANCELED', 'REMOVED'], true)) {
            throw ValidationException::withMessages(['shift_id' => 'Ca làm này đã bị hủy.']);
        }
        return $assignment;
    }

    private function assignmentId(string $value): int
    {
        if (!preg_match('/^(?:shift_)?(\d+)$/', trim($value), $matches)) {
            throw ValidationException::withMessages(['shift_id' => 'Mã ca làm không hợp lệ.']);
        }
        return (int) $matches[1];
    }

    private function assertLocation(float $latitude, float $longitude): void
    {
        $distance = $this->distance(
            $latitude,
            $longitude,
            (float) config('services.attendance.store_latitude'),
            (float) config('services.attendance.store_longitude')
        );
        if ($distance > (int) config('services.attendance.allowed_radius_meters')) {
            throw ValidationException::withMessages(['location' => 'Bạn đang ở ngoài khu vực cho phép chấm công.']);
        }
    }

    private function distance(float $latitude1, float $longitude1, float $latitude2, float $longitude2): float
    {
        $radians = static fn (float $degrees): float => deg2rad($degrees);
        $latitudeDelta = $radians($latitude2 - $latitude1);
        $longitudeDelta = $radians($longitude2 - $longitude1);
        $value = sin($latitudeDelta / 2) ** 2
            + cos($radians($latitude1)) * cos($radians($latitude2)) * sin($longitudeDelta / 2) ** 2;
        return 6371000 * 2 * atan2(sqrt($value), sqrt(1 - $value));
    }

    private function toClientRecord(object $row, object $employee, Carbon $now): array
    {
        $start = $this->scheduledDateTime($row->ngay_lam, $row->gio_bat_dau);
        $end = $this->scheduledDateTime($row->ngay_lam, $row->gio_ket_thuc);
        $checkOut = $row->gio_ra ? Carbon::parse($row->gio_ra, $this->timezone()) : null;
        $status = match (true) {
            !$row->gio_vao && $end->lt($now) => 'absent',
            !$row->gio_vao => 'upcoming',
            $row->gio_vao && !$row->gio_ra && $end->lt($now) => 'missing_checkout',
            $row->gio_vao && !$row->gio_ra => 'in_progress',
            $checkOut && $checkOut->lt($end) => 'early_departure',
            Carbon::parse($row->gio_vao, $this->timezone())->gt($start) => 'late',
            default => 'completed',
        };
        if (in_array(strtoupper((string) $row->attendance_status), ['LATE'], true) && $row->gio_ra) {
            $status = 'late';
        }

        return [
            'id' => 'shift_' . $row->phan_cong_ca_id,
            'shift_id' => 'shift_' . $row->phan_cong_ca_id,
            'phan_cong_ca_id' => (int) $row->phan_cong_ca_id,
            'employee_id' => (int) $employee->nhan_vien_id,
            'employee_email' => $employee->taiKhoan?->email,
            'employee' => ['id' => (int) $employee->nhan_vien_id, 'email' => $employee->taiKhoan?->email],
            'iso' => $row->ngay_lam,
            'date' => $row->ngay_lam,
            'check_in_at' => $row->gio_vao,
            'check_out_at' => $row->gio_ra,
            'checkIn' => $row->gio_vao,
            'checkOut' => $row->gio_ra,
            'status' => $status,
            'locked' => false,
            'shift' => [
                'id' => 'shift_' . $row->phan_cong_ca_id,
                'shift_name' => $row->ten_ca,
                'start_time' => substr((string) $row->gio_bat_dau, 0, 5),
                'end_time' => substr((string) $row->gio_ket_thuc, 0, 5),
                'date' => $row->ngay_lam,
            ],
            'shiftName' => $row->ten_ca,
            'scheduled' => substr((string) $row->gio_bat_dau, 0, 5) . ' - ' . substr((string) $row->gio_ket_thuc, 0, 5),
            'start_time' => substr((string) $row->gio_bat_dau, 0, 5),
            'end_time' => substr((string) $row->gio_ket_thuc, 0, 5),
        ];
    }

    private function toClientExplanation(object $row): array
    {
        return [
            'id' => (int) $row->id,
            'shiftId' => 'shift_' . $row->phan_cong_ca_id,
            'attendanceId' => null,
            'employeeId' => null,
            'date' => $row->ngay_lam,
            'shiftName' => $row->ten_ca,
            'proposedIn' => $row->proposed_in ? substr((string) $row->proposed_in, 0, 5) : '',
            'proposedOut' => $row->proposed_out ? substr((string) $row->proposed_out, 0, 5) : '',
            'reason' => $row->reason,
            'status' => strtolower((string) $row->status),
            'managerNote' => $row->manager_note ?? '',
            'createdAt' => $row->created_at,
        ];
    }

    private function findExplanation(int $id): array
    {
        $row = DB::table('attendance_explanations as explanation')
            ->join('phan_cong_cas as assignment', 'assignment.phan_cong_ca_id', '=', 'explanation.phan_cong_ca_id')
            ->join('ca_maus as shift', 'shift.ca_mau_id', '=', 'assignment.ca_mau_id')
            ->where('explanation.id', $id)
            ->first([
                'explanation.id',
                'explanation.phan_cong_ca_id',
                'explanation.proposed_in',
                'explanation.proposed_out',
                'explanation.reason',
                'explanation.status',
                'explanation.manager_note',
                'explanation.created_at',
                'assignment.ngay_lam',
                'shift.ten_ca',
            ]);
        abort_unless($row, 404, 'Không tìm thấy giải trình.');
        return $this->toClientExplanation($row);
    }

    private function scheduledDateTime(string $date, string $time): Carbon
    {
        return Carbon::parse($date . ' ' . $time, $this->timezone());
    }

    private function now(): Carbon
    {
        return Carbon::now($this->timezone());
    }

    private function timezone(): string
    {
        return (string) config('services.attendance.timezone', 'Asia/Ho_Chi_Minh');
    }
}
