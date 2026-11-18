<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;
use App\Models\CaTrong;
use App\Models\DangKyCaTrong;
use App\Models\CaMau;
use App\Models\RoleTag;
use App\Models\NhuCauCa;
use App\Models\PhanCongCa;
use App\Models\LichLamViec;
use App\Models\YeuCauNghi;
use App\Models\NhanVien;

class CaTrongService
{
    /**
     * Map ca_mau_id sang code (morning, afternoon, evening)
     */
    public function getShiftCodeMap(): array
    {
        $caMaus = CaMau::where('trang_thai', 'ACTIVE')->get();
        $map = [];
        foreach ($caMaus as $cm) {
            $code = 'morning';
            if (stripos($cm->ten_ca, 'chiều') !== false) {
                $code = 'afternoon';
            } elseif (stripos($cm->ten_ca, 'tối') !== false) {
                $code = 'evening';
            }
            $map[$cm->ca_mau_id] = $code;
        }
        return [$caMaus->keyBy('ca_mau_id'), $map];
    }

    /**
     * Kiểm tra hai khoảng thời gian ca có bị trùng nhau không
     * Trả về true nếu trùng, false nếu không trùng (kể cả ca kế tiếp nhau có mốc kết thúc = mốc bắt đầu)
     */
    public function kiemTraTrungKhungGio(
        string $startA,
        string $endA,
        string $startB,
        string $endB
    ): bool {
        $aStartMin = (int)substr($startA, 0, 2) * 60 + (int)substr($startA, 3, 2);
        $aEndMin = (int)substr($endA, 0, 2) * 60 + (int)substr($endA, 3, 2);
        if ($aEndMin <= $aStartMin) $aEndMin += 1440;

        $bStartMin = (int)substr($startB, 0, 2) * 60 + (int)substr($startB, 3, 2);
        $bEndMin = (int)substr($endB, 0, 2) * 60 + (int)substr($endB, 3, 2);
        if ($bEndMin <= $bStartMin) $bEndMin += 1440;

        return max($aStartMin, $bStartMin) < min($aEndMin, $bEndMin);
    }

    /**
     * Format một bản ghi CaTrong đồng bộ 100% với Frontend expectations
     */
    public function formatCaTrong(CaTrong $ct, $caMaus = null, array $codeMap = [], ?string $currentUserEmployeeCode = null): array
    {
        if ($caMaus === null || empty($codeMap)) {
            [$caMaus, $codeMap] = $this->getShiftCodeMap();
        }

        $ngayLam = $ct->ngay_lam
            ? (is_string($ct->ngay_lam) ? substr($ct->ngay_lam, 0, 10) : $ct->ngay_lam->format('Y-m-d'))
            : ($ct->phanCongCa?->ngay_lam ?? '');

        $cmId = $ct->ca_mau_id ?? $ct->phanCongCa?->ca_mau_id;
        $cm = $caMaus[$cmId] ?? $ct->caMau ?? $ct->phanCongCa?->caMau;
        $sCode = $cmId ? ($codeMap[$cmId] ?? ('shift_' . $cmId)) : 'morning';

        $roleName = $ct->roleTag?->ten_role ?? 'Phục vụ';

        $gioBatDau = $cm ? substr($cm->gio_bat_dau, 0, 5) : '06:00';
        $gioKetThuc = $cm ? substr($cm->gio_ket_thuc, 0, 5) : '12:00';

        $claims = [];
        $hasClaimedByCurrent = false;
        $currentClaimStatus = null;

        $registrations = $ct->relationLoaded('dangKyCaTrongs')
            ? $ct->dangKyCaTrongs
            : $ct->dangKyCaTrongs()->with(['nhanVien.roleTag'])->get();

        foreach ($registrations as $dk) {
            $nv = $dk->nhanVien;
            $empCode = $nv
                ? ('NV' . str_pad($nv->nhan_vien_id, 3, '0', STR_PAD_LEFT))
                : ('NV' . str_pad($dk->nhan_vien_id, 3, '0', STR_PAD_LEFT));

            if ($currentUserEmployeeCode && ($empCode === $currentUserEmployeeCode || (string)$dk->nhan_vien_id === (string)$currentUserEmployeeCode)) {
                $hasClaimedByCurrent = true;
                $currentClaimStatus = strtolower($dk->trang_thai);
            }

            $claims[] = [
                'id'             => $dk->dang_ky_ca_trong_id,
                'registrationId' => $dk->dang_ky_ca_trong_id,
                'employeeId'     => $empCode,
                'nhan_vien_id'   => $dk->nhan_vien_id,
                'name'           => $nv ? $nv->ho_ten : ('Nhân viên #' . $dk->nhan_vien_id),
                'phone'          => $nv ? ($nv->so_dien_thoai ?? '') : '',
                'role'           => $nv?->roleTag?->ten_role ?? 'Nhân viên',
                'claimedAt'      => $dk->thoi_gian_dang_ky ? $dk->thoi_gian_dang_ky->format('Y-m-d H:i:s') : null,
                'status'         => strtolower($dk->trang_thai), // 'pending', 'approved', 'rejected'
                'note'           => $dk->ghi_chu ?? '',
                'reject_reason'  => $dk->ly_do_tu_choi ?? '',
            ];
        }

        $originText = match ($ct->nguon_goc) {
            'DEFICIENT_SCHEDULE' => 'Thiếu nhân sự từ lịch',
            'LEAVE_REPLACEMENT'  => 'Thay thế nhân viên nghỉ',
            'MANUAL_REPLACEMENT' => 'Tìm người thay thế ca',
            default              => 'Chủ động mở ca',
        };

        return [
            'id'                  => 'OS' . str_pad($ct->ca_trong_id, 3, '0', STR_PAD_LEFT),
            'raw_id'              => $ct->ca_trong_id,
            'ca_trong_id'         => $ct->ca_trong_id,
            'date'                => $ngayLam,
            'shiftCode'           => $sCode,
            'shiftName'           => $cm ? $cm->ten_ca : ('Ca #' . $cmId),
            'startTime'           => $gioBatDau,
            'endTime'             => $gioKetThuc,
            'role'                => $roleName,
            'roleTag'             => $roleName,
            'roles'               => [$roleName],
            'role_tag_id'         => $ct->role_tag_id,
            'needed'              => (int)$ct->so_luong_can,
            'claimed'             => (int)$ct->so_luong_da_nhan,
            'bonus'               => (float)$ct->tien_thuong,
            'note'                => $ct->mo_ta ?? '',
            'status'              => strtolower($ct->trang_thai), // 'open', 'filled', 'closed', 'cancelled'
            'cancelled'           => $ct->trang_thai === 'CANCELLED',
            'origin'              => $ct->nguon_goc,
            'origin_text'         => $originText,
            'phan_cong_ca_id'     => $ct->phan_cong_ca_id,
            'yeu_cau_nghi_id'     => $ct->yeu_cau_nghi_id,
            'claims'              => $claims,
            'has_claimed'         => $hasClaimedByCurrent,
            'my_claim_status'     => $currentClaimStatus,
            'version'             => $ct->updated_at ? $ct->updated_at->timestamp : 1,
        ];
    }

    /**
     * MANAGER: Lấy danh sách ca trực mở (kèm lọc theo tuần, status, role_tag_id)
     */
    public function layDanhSachCaTrongQuanLy(array $filters = []): array
    {
        [$caMaus, $codeMap] = $this->getShiftCodeMap();

        $query = CaTrong::with([
            'caMau',
            'roleTag',
            'phanCongCa.caMau',
            'phanCongCa.nhanVien',
            'dangKyCaTrongs.nhanVien.roleTag',
        ]);

        if (!empty($filters['status']) && $filters['status'] !== 'all') {
            $query->where('trang_thai', strtoupper($filters['status']));
        }

        if (!empty($filters['role_tag_id']) && $filters['role_tag_id'] !== 'all') {
            $query->where('role_tag_id', $filters['role_tag_id']);
        }

        if (!empty($filters['week']) && $filters['week'] !== 'all') {
            $weekMon = Carbon::parse($filters['week'])->startOfWeek(Carbon::MONDAY)->format('Y-m-d');
            $weekSun = Carbon::parse($filters['week'])->endOfWeek(Carbon::SUNDAY)->format('Y-m-d');
            $query->where(function ($q) use ($weekMon, $weekSun) {
                $q->whereBetween('ngay_lam', [$weekMon, $weekSun])
                  ->orWhereHas('phanCongCa', function ($pq) use ($weekMon, $weekSun) {
                      $pq->whereBetween('ngay_lam', [$weekMon, $weekSun]);
                  });
            });
        }

        $query->orderBy('ngay_lam', 'desc')->orderBy('ca_trong_id', 'desc');
        $shifts = $query->get();

        return $shifts->map(fn($ct) => $this->formatCaTrong($ct, $caMaus, $codeMap))->toArray();
    }

    /**
     * MANAGER: Lấy chi tiết một ca trực mở
     */
    public function layChiTietCaTrongQuanLy(int $caTrongId): ?array
    {
        $ct = CaTrong::with([
            'caMau',
            'roleTag',
            'phanCongCa.caMau',
            'phanCongCa.nhanVien',
            'dangKyCaTrongs.nhanVien.roleTag',
        ])->find($caTrongId);

        if (!$ct) return null;

        [$caMaus, $codeMap] = $this->getShiftCodeMap();
        return $this->formatCaTrong($ct, $caMaus, $codeMap);
    }

    /**
     * MANAGER: Lấy nguồn tạo ca (ca thiếu từ lịch OR-Tools và ca từ đơn nghỉ phép)
     */
    public function layNguonMoCa(?string $weekMonday): array
    {
        $weekMonday = $weekMonday ?: '2026-11-02';
        $mon = Carbon::parse($weekMonday)->startOfWeek(Carbon::MONDAY);
        $sun = $mon->copy()->addDays(6);
        $monDate = $mon->format('Y-m-d');
        $sunDate = $sun->format('Y-m-d');

        [$caMaus, $codeMap] = $this->getShiftCodeMap();
        $roleTags = RoleTag::where('trang_thai', 'ACTIVE')->get()->keyBy('role_tag_id');

        // NGUỒN 1: Ca còn thiếu từ kết quả tạo lịch tự động
        $lich = LichLamViec::where('tu_ngay', '<=', $monDate)
            ->where('den_ngay', '>=', $sunDate)
            ->orderBy('phien_ban', 'desc')
            ->first();

        $deficientShifts = [];
        if ($lich) {
            $demands = NhuCauCa::whereBetween('ngay_lam', [$monDate, $sunDate])
                ->select('ngay_lam', 'ca_mau_id', 'role_tag_id', DB::raw('SUM(so_luong_can) as total_required'))
                ->groupBy('ngay_lam', 'ca_mau_id', 'role_tag_id')
                ->get();

            $assignments = PhanCongCa::where('lich_id', $lich->lich_id)
                ->whereBetween('ngay_lam', [$monDate, $sunDate])
                ->select('ngay_lam', 'ca_mau_id', DB::raw('COUNT(*) as total_assigned'))
                ->groupBy('ngay_lam', 'ca_mau_id')
                ->get()
                ->keyBy(fn($item) => $item->ngay_lam . '_' . $item->ca_mau_id);

            foreach ($demands as $d) {
                $key = $d->ngay_lam . '_' . $d->ca_mau_id;
                $assignedCount = isset($assignments[$key]) ? (int)$assignments[$key]->total_assigned : 0;
                $missing = max(0, (int)$d->total_required - $assignedCount);
                if ($missing > 0) {
                    $cm = $caMaus[$d->ca_mau_id] ?? null;
                    $rt = $roleTags[$d->role_tag_id] ?? null;
                    $deficientShifts[] = [
                        'type'         => 'DEFICIENT_SCHEDULE',
                        'type_label'   => 'Thiếu nhân sự từ lịch',
                        'date'         => $d->ngay_lam,
                        'ca_mau_id'    => $d->ca_mau_id,
                        'shift_name'   => $cm ? $cm->ten_ca : ('Ca #' . $d->ca_mau_id),
                        'role_tag_id'  => $d->role_tag_id,
                        'role_name'    => $rt ? $rt->ten_role : 'Phục vụ',
                        'required'     => (int)$d->total_required,
                        'assigned'     => $assignedCount,
                        'missing'      => $missing,
                        'description'  => "Lịch ngày {$d->ngay_lam} ca {$cm?->ten_ca} còn thiếu {$missing} {$rt?->ten_role}",
                    ];
                }
            }
        }

        // NGUỒN 2: Ca bị ảnh hưởng do nhân viên xin nghỉ đã duyệt (APPROVED)
        $approvedLeaves = YeuCauNghi::with(['nhanVien.roleTag'])
            ->where('trang_thai', 'APPROVED')
            ->where('tu_ngay', '<=', $sunDate)
            ->where('den_ngay', '>=', $monDate)
            ->get();

        $leaveReplacements = [];
        foreach ($approvedLeaves as $leave) {
            $start = max($monDate, $leave->tu_ngay);
            $end = min($sunDate, $leave->den_ngay);

            $shifts = PhanCongCa::with(['caMau'])
                ->where('nhan_vien_id', $leave->nhan_vien_id)
                ->whereBetween('ngay_lam', [$start, $end])
                ->get();

            foreach ($shifts as $s) {
                $alreadyOpened = CaTrong::where('phan_cong_ca_id', $s->phan_cong_ca_id)
                    ->whereIn('trang_thai', ['OPEN', 'FILLED'])
                    ->exists();

                $cm = $s->caMau;
                $nv = $leave->nhanVien;
                $rt = $nv?->roleTag;

                $leaveReplacements[] = [
                    'type'             => 'LEAVE_REPLACEMENT',
                    'type_label'       => 'Thay thế nhân viên nghỉ',
                    'phan_cong_ca_id'  => $s->phan_cong_ca_id,
                    'yeu_cau_nghi_id'  => $leave->yeu_cau_nghi_id,
                    'date'             => $s->ngay_lam,
                    'ca_mau_id'        => $s->ca_mau_id,
                    'shift_name'       => $cm ? $cm->ten_ca : ('Ca #' . $s->ca_mau_id),
                    'role_tag_id'      => $nv?->role_tag_id,
                    'role_name'        => $rt ? $rt->ten_role : 'Phục vụ',
                    'employee_name'    => $nv ? $nv->ho_ten : ('NV #' . $leave->nhan_vien_id),
                    'leave_reason'     => $leave->ly_do,
                    'already_opened'   => $alreadyOpened,
                    'description'      => "Thay thế {$nv?->ho_ten} nghỉ ca {$cm?->ten_ca} ngày {$s->ngay_lam}",
                ];
            }
        }

        return [
            'deficient_shifts'   => $deficientShifts,
            'leave_replacements' => $leaveReplacements,
        ];
    }

    /**
     * MANAGER: Tạo ca trực mở
     */
    public function taoCaTrongQuanLy(array $data, int $managerId): array
    {
        DB::beginTransaction();
        try {
            // 1. Xác định ca_mau_id
            $caMauId = $data['ca_mau_id'] ?? null;
            if (!$caMauId && !empty($data['shiftCode'])) {
                $code = strtolower($data['shiftCode']);
                $cm = CaMau::where('trang_thai', 'ACTIVE')->get()->first(function ($c) use ($code) {
                    if (str_contains($code, 'morn') || str_contains($code, 'sáng')) return stripos($c->ten_ca, 'sáng') !== false;
                    if (str_contains($code, 'after') || str_contains($code, 'chiều')) return stripos($c->ten_ca, 'chiều') !== false;
                    if (str_contains($code, 'eve') || str_contains($code, 'tối')) return stripos($c->ten_ca, 'tối') !== false;
                    return (string)$c->ca_mau_id === (string)$code;
                });
                $caMauId = $cm ? $cm->ca_mau_id : 1;
            }
            if (!$caMauId) $caMauId = 1;

            // 2. Xác định role_tag_id
            $roleTagId = $data['role_tag_id'] ?? null;
            if (!$roleTagId && !empty($data['role'])) {
                $rt = RoleTag::where('ten_role', 'like', '%' . trim($data['role']) . '%')->first();
                $roleTagId = $rt ? $rt->role_tag_id : 4;
            }
            if (!$roleTagId) $roleTagId = 4;

            $origin = $data['origin'] ?? $data['source_type'] ?? 'MANUAL';
            $ngayLam = substr($data['date'], 0, 10);
            $needed = (int)($data['needed'] ?? 1);
            $targetWeek = $data['week'] ?? $data['weekMonday'] ?? null;

            // Kiểm tra ngày trực thuộc phạm vi tuần thao tác
            if ($targetWeek) {
                $weekMon = Carbon::parse($targetWeek)->startOfWeek(Carbon::MONDAY)->format('Y-m-d');
                $weekSun = Carbon::parse($targetWeek)->endOfWeek(Carbon::SUNDAY)->format('Y-m-d');
                if ($ngayLam < $weekMon || $ngayLam > $weekSun) {
                    DB::rollBack();
                    return [false, "Ngày trực ({$ngayLam}) phải nằm trong phạm vi tuần đang thao tác ({$weekMon} đến {$weekSun}).", null, 422];
                }
            }

            // Ràng buộc nguồn phát sinh
            if ($origin === 'DEFICIENT_SCHEDULE') {
                $required = (int)NhuCauCa::where('ngay_lam', $ngayLam)->where('ca_mau_id', $caMauId)->sum('so_luong_can');
                $assigned = (int)PhanCongCa::where('ngay_lam', $ngayLam)->where('ca_mau_id', $caMauId)->count();
                $missing = max(0, $required - $assigned);

                $alreadyOpened = (int)CaTrong::where('ca_mau_id', $caMauId)
                    ->where('ngay_lam', $ngayLam)
                    ->where('nguon_goc', 'DEFICIENT_SCHEDULE')
                    ->whereIn('trang_thai', ['OPEN', 'FILLED'])
                    ->sum('so_luong_can');

                $available = max(0, $missing - $alreadyOpened);

                if ($needed > $available) {
                    DB::rollBack();
                    return [false, "Số lượng ca mở ({$needed}) vượt quá số lượng nhân sự còn thiếu ({$available})!", null, 422];
                }
            } elseif ($origin === 'LEAVE_REPLACEMENT') {
                if (!empty($data['yeu_cau_nghi_id'])) {
                    $leave = YeuCauNghi::find($data['yeu_cau_nghi_id']);
                    if (!$leave || $leave->trang_thai !== 'APPROVED') {
                        DB::rollBack();
                        return [false, 'Chỉ được mở ca thay thế cho đơn xin nghỉ đã được duyệt (APPROVED)!', null, 422];
                    }
                }
                if (!empty($data['phan_cong_ca_id'])) {
                    $existing = CaTrong::where('phan_cong_ca_id', $data['phan_cong_ca_id'])
                        ->whereIn('trang_thai', ['OPEN', 'FILLED'])
                        ->first();
                    if ($existing) {
                        DB::rollBack();
                        return [false, 'Vị trí phân công này đã được mở ca thay thế trước đó!', null, 422];
                    }
                }
            }

            $lich = LichLamViec::where('tu_ngay', '<=', $ngayLam)
                ->where('den_ngay', '>=', $ngayLam)
                ->orderBy('phien_ban', 'desc')
                ->first();

            $caTrong = CaTrong::create([
                'lich_id'          => $lich?->lich_id,
                'ca_mau_id'        => $caMauId,
                'ngay_lam'         => $ngayLam,
                'role_tag_id'      => $roleTagId,
                'so_luong_can'     => $needed,
                'so_luong_da_nhan' => 0,
                'tien_thuong'      => $data['bonus'] ?? 0,
                'nguon_goc'        => $origin,
                'phan_cong_ca_id'  => $data['phan_cong_ca_id'] ?? null,
                'yeu_cau_nghi_id'  => $data['yeu_cau_nghi_id'] ?? null,
                'han_dang_ky'      => $data['deadline'] ?? $data['han_dang_ky'] ?? null,
                'mo_ta'            => $data['note'] ?? $data['mo_ta'] ?? null,
                'trang_thai'       => 'OPEN',
                'nguoi_mo_id'      => $managerId,
            ]);

            DB::commit();

            [$caMaus, $codeMap] = $this->getShiftCodeMap();
            $formatted = $this->formatCaTrong($caTrong, $caMaus, $codeMap);

            return [true, 'Tạo ca trực mở thành công.', $formatted, 201];
        } catch (\Throwable $e) {
            DB::rollBack();
            Log::error('Lỗi tạo ca trực mở: ' . $e->getMessage());
            return [false, 'Lỗi tạo ca trực mở: ' . $e->getMessage(), null, 500];
        }
    }

    /**
     * MANAGER: Chỉnh sửa ca trực mở
     */
    public function capNhatCaTrongQuanLy(int $caTrongId, array $data): array
    {
        try {
            $caTrong = CaTrong::find($caTrongId);
            if (!$caTrong) {
                return [false, 'Không tìm thấy ca trực mở.', null, 404];
            }

            if ($caTrong->trang_thai !== 'OPEN') {
                return [false, 'Chỉ có thể chỉnh sửa ca trực đang mở.', null, 422];
            }

            if (isset($data['needed'])) {
                $newNeeded = (int)$data['needed'];
                if ($newNeeded < $caTrong->so_luong_da_nhan) {
                    return [false, "Số lượng cần tối thiểu là {$caTrong->so_luong_da_nhan} do đã có người được xác nhận.", null, 422];
                }
                $caTrong->so_luong_can = $newNeeded;
            }

            if (!empty($data['date'])) {
                $newDate = substr($data['date'], 0, 10);
                $targetWeek = $data['week'] ?? $data['weekMonday'] ?? null;
                if ($targetWeek) {
                    $weekMon = Carbon::parse($targetWeek)->startOfWeek(Carbon::MONDAY)->format('Y-m-d');
                    $weekSun = Carbon::parse($targetWeek)->endOfWeek(Carbon::SUNDAY)->format('Y-m-d');
                    if ($newDate < $weekMon || $newDate > $weekSun) {
                        return [false, "Ngày trực ({$newDate}) phải nằm trong phạm vi tuần đang thao tác ({$weekMon} đến {$weekSun}).", null, 422];
                    }
                }
                $caTrong->ngay_lam = $newDate;

                // Đồng bộ lại lich_id nếu đổi ngày
                $lich = LichLamViec::where('tu_ngay', '<=', $newDate)
                    ->where('den_ngay', '>=', $newDate)
                    ->orderBy('phien_ban', 'desc')
                    ->first();
                if ($lich) {
                    $caTrong->lich_id = $lich->lich_id;
                }
            }

            if (isset($data['bonus'])) $caTrong->tien_thuong = (float)$data['bonus'];
            if (isset($data['note'])) $caTrong->mo_ta = $data['note'];

            $caTrong->save();

            [$caMaus, $codeMap] = $this->getShiftCodeMap();
            $formatted = $this->formatCaTrong($caTrong, $caMaus, $codeMap);

            return [true, 'Cập nhật ca trực mở thành công.', $formatted, 200];
        } catch (\Throwable $e) {
            Log::error('Lỗi cập nhật ca trực mở: ' . $e->getMessage());
            return [false, 'Lỗi cập nhật ca trực mở: ' . $e->getMessage(), null, 500];
        }
    }

    /**
     * MANAGER: Hủy ca trực mở
     */
    public function huyCaTrongQuanLy(int $caTrongId): array
    {
        DB::beginTransaction();
        try {
            $caTrong = CaTrong::find($caTrongId);
            if (!$caTrong) {
                DB::rollBack();
                return [false, 'Không tìm thấy ca trực mở.', null, 404];
            }

            $caTrong->trang_thai = 'CANCELLED';
            $caTrong->save();

            // Tự động từ chối các đăng ký đang pending
            DangKyCaTrong::where('ca_trong_id', $caTrongId)
                ->where('trang_thai', 'PENDING')
                ->update([
                    'trang_thai'    => 'REJECTED',
                    'ly_do_tu_choi' => 'Ca trực mở đã bị Quản lý hủy.',
                    'updated_at'    => now(),
                ]);

            DB::commit();

            return [true, 'Đã hủy ca trực mở thành công.', null, 200];
        } catch (\Throwable $e) {
            DB::rollBack();
            Log::error('Lỗi khi hủy ca trực mở: ' . $e->getMessage());
            return [false, 'Lỗi khi hủy ca trực mở: ' . $e->getMessage(), null, 500];
        }
    }

    /**
     * MANAGER: Xác nhận nhân viên nhận ca (Approve Claim)
     * TUYỆT ĐỐI BẢO TOÀN TRANSACTION, LOCK VÀ CẬP NHẬT PHÂN CÔNG THỰC TẾ
     */
    public function xacNhanNhanCaQuanLy(int $caTrongId, int $registrationId): array
    {
        DB::beginTransaction();
        try {
            // 1. Khóa bản ghi ca_trongs
            $caTrong = CaTrong::where('ca_trong_id', $caTrongId)->lockForUpdate()->first();
            if (!$caTrong) {
                DB::rollBack();
                return [false, 'Không tìm thấy ca trực mở.', null, 404];
            }

            if ($caTrong->trang_thai !== 'OPEN') {
                DB::rollBack();
                return [false, 'Ca này đã đủ người hoặc không còn ở trạng thái mở.', null, 422];
            }

            if ($caTrong->so_luong_da_nhan >= $caTrong->so_luong_can) {
                DB::rollBack();
                return [false, 'Ca trực này đã đủ số lượng nhân sự được duyệt.', null, 422];
            }

            // 2. Khóa bản ghi đăng ký
            $dangKy = DangKyCaTrong::where('dang_ky_ca_trong_id', $registrationId)
                ->where('ca_trong_id', $caTrongId)
                ->lockForUpdate()
                ->first();

            if (!$dangKy) {
                DB::rollBack();
                return [false, 'Không tìm thấy thông tin đăng ký nhận ca.', null, 404];
            }

            if ($dangKy->trang_thai === 'APPROVED') {
                DB::rollBack();
                return [false, 'Đăng ký này đã được xác nhận trước đó.', null, 422];
            }

            $nhanVien = NhanVien::with(['roleTag', 'taiKhoan'])->find($dangKy->nhan_vien_id);
            if (!$nhanVien) {
                DB::rollBack();
                return [false, 'Không tìm thấy thông tin nhân viên đăng ký.', null, 404];
            }

            // 3. Kiểm tra vai trò
            if ($caTrong->role_tag_id && (int)$nhanVien->role_tag_id !== (int)$caTrong->role_tag_id) {
                DB::rollBack();
                return [false, 'Không thể xác nhận: Vai trò của nhân viên không khớp với vị trí ca mở.', null, 422];
            }

            // 4. KIỂM TRA RÀNG BUỘC TRÙNG KHUNG GIỜ THỰC TẾ
            $shiftDate = $caTrong->ngay_lam
                ? (is_string($caTrong->ngay_lam) ? substr($caTrong->ngay_lam, 0, 10) : $caTrong->ngay_lam->format('Y-m-d'))
                : ($caTrong->phanCongCa?->ngay_lam ?? null);

            $targetCaMau = $caTrong->caMau ?: CaMau::find($caTrong->ca_mau_id);
            $targetStart = $targetCaMau ? substr($targetCaMau->gio_bat_dau, 0, 5) : '06:00';
            $targetEnd = $targetCaMau ? substr($targetCaMau->gio_ket_thuc, 0, 5) : '12:00';

            if ($shiftDate) {
                $existingShifts = PhanCongCa::with('caMau')
                    ->where('nhan_vien_id', $nhanVien->nhan_vien_id)
                    ->where('ngay_lam', $shiftDate)
                    ->where('trang_thai', '!=', 'CANCELLED')
                    ->when($caTrong->phan_cong_ca_id, fn($q) => $q->where('phan_cong_ca_id', '!=', $caTrong->phan_cong_ca_id))
                    ->lockForUpdate()
                    ->get();

                // Kiểm tra trùng khung giờ (Overlap)
                foreach ($existingShifts as $es) {
                    if ($es->caMau) {
                        $sStart = substr($es->caMau->gio_bat_dau, 0, 5);
                        $sEnd = substr($es->caMau->gio_ket_thuc, 0, 5);

                        if ($this->kiemTraTrungKhungGio($targetStart, $targetEnd, $sStart, $sEnd)) {
                            DB::rollBack();
                            return [false, "Không thể xác nhận: Nhân viên đã có ca làm việc trùng thời gian ({$es->caMau->ten_ca} {$sStart} - {$sEnd}) trong ngày {$shiftDate}.", null, 422];
                        }
                    }
                }
            }

            // 5. CẬP NHẬT PHÂN CÔNG VÀ LỊCH LÀM VIỆC THỰC TẾ
            $activeLich = null;
            if ($caTrong->lich_id) {
                $activeLich = LichLamViec::find($caTrong->lich_id);
            }
            if (!$activeLich && $shiftDate) {
                $activeLich = LichLamViec::where('tu_ngay', '<=', $shiftDate)
                    ->where('den_ngay', '>=', $shiftDate)
                    ->orderByDesc('phien_ban')
                    ->first();
            }
            if (!$activeLich) {
                $activeLich = LichLamViec::orderByDesc('phien_ban')->first();
            }
            $activeLichId = $activeLich ? $activeLich->lich_id : ($caTrong->lich_id ?: 5);
            $scheduleStatus = 'ASSIGNED';

            if ($caTrong->phan_cong_ca_id) {
                // Ca thay thế: Cập nhật nhân viên mới vào phân công
                PhanCongCa::where('phan_cong_ca_id', $caTrong->phan_cong_ca_id)
                    ->lockForUpdate()
                    ->update([
                        'nhan_vien_id' => $nhanVien->nhan_vien_id,
                        'lich_id'      => $activeLichId,
                        'trang_thai'   => $scheduleStatus,
                        'xac_nhan'     => 1,
                        'updated_at'   => now(),
                    ]);
            } else {
                // Ca mở mới: Thêm mới bản ghi phân công vào lịch
                $nhuCau = NhuCauCa::where('ngay_lam', $shiftDate)
                    ->where('ca_mau_id', $caTrong->ca_mau_id)
                    ->when($caTrong->role_tag_id, fn($q) => $q->where('role_tag_id', $caTrong->role_tag_id))
                    ->first();

                if (!$nhuCau) {
                    $nhuCau = NhuCauCa::where('ca_mau_id', $caTrong->ca_mau_id)->first();
                }
                $nhuCauId = $nhuCau ? $nhuCau->nhu_cau_ca_id : 1;

                PhanCongCa::create([
                    'lich_id'        => $activeLichId,
                    'nhu_cau_ca_id'  => $nhuCauId,
                    'ca_mau_id'      => $caTrong->ca_mau_id,
                    'ngay_lam'       => $shiftDate,
                    'nhan_vien_id'   => $nhanVien->nhan_vien_id,
                    'trang_thai'     => $scheduleStatus,
                    'xac_nhan'       => 1,
                ]);
            }

            // 6. ĐỒNG BỘ ĐƠN XIN NGHỈ (NẾU CA MỞ NÀY XUẤT PHÁT TỪ ĐƠN XIN NGHỈ)
            if ($caTrong->yeu_cau_nghi_id) {
                $donNghi = YeuCauNghi::find($caTrong->yeu_cau_nghi_id);
                if ($donNghi) {
                    $xinNghiService = app(\App\Services\XinNghiService::class);
                    $parsed = $xinNghiService->parseLyDo($donNghi->ly_do);
                    $parsed['replacement_id'] = $nhanVien->nhan_vien_id;
                    $parsed['replacement_name'] = $nhanVien->ho_ten;
                    $parsed['replacement_role'] = $nhanVien->roleTag?->ten_role ?? 'Nhân viên';
                    $parsed['replacement_status'] = 'confirmed';
                    $parsed['replacement_assigned_at'] = now()->format('Y-m-d H:i:s');
                    $parsed['open_shift_created'] = true;
                    $donNghi->ly_do = $xinNghiService->packLyDo($parsed['reason'], $parsed);
                    $donNghi->trang_thai = 'APPROVED';
                    $donNghi->save();
                }
            }

            // 7. Cập nhật trạng thái đăng ký sang APPROVED
            $dangKy->trang_thai = 'APPROVED';
            $dangKy->save();

            // 8. Tăng số lượng đã nhận của ca mở
            $caTrong->so_luong_da_nhan += 1;
            if ($caTrong->so_luong_da_nhan >= $caTrong->so_luong_can) {
                $caTrong->trang_thai = 'FILLED';

                // Tự động từ chối các đăng ký pending còn lại
                DangKyCaTrong::where('ca_trong_id', $caTrongId)
                    ->where('dang_ky_ca_trong_id', '!=', $registrationId)
                    ->where('trang_thai', 'PENDING')
                    ->update([
                        'trang_thai'    => 'REJECTED',
                        'ly_do_tu_choi' => 'Ca trực mở đã đủ số lượng người nhận.',
                        'updated_at'    => now(),
                    ]);
            }
            $caTrong->save();

            DB::commit();

            [$caMaus, $codeMap] = $this->getShiftCodeMap();
            $formatted = $this->formatCaTrong($caTrong, $caMaus, $codeMap);

            return [true, "Đã xác nhận nhân viên {$nhanVien->ho_ten} nhận ca thành công và cập nhật lịch làm việc.", $formatted, 200];
        } catch (\Throwable $e) {
            DB::rollBack();
            Log::error('Lỗi khi xác nhận nhân viên nhận ca: ' . $e->getMessage());
            return [false, 'Lỗi khi xác nhận nhân viên nhận ca: ' . $e->getMessage(), null, 500];
        }
    }

    /**
     * MANAGER: Từ chối đăng ký nhận ca (Reject Claim)
     */
    public function tuChoiNhanCaQuanLy(int $caTrongId, int $registrationId, string $reason = ''): array
    {
        try {
            $dangKy = DangKyCaTrong::where('dang_ky_ca_trong_id', $registrationId)
                ->where('ca_trong_id', $caTrongId)
                ->first();

            if (!$dangKy) {
                return [false, 'Không tìm thấy đăng ký nhận ca.', null, 404];
            }

            $dangKy->trang_thai = 'REJECTED';
            $dangKy->ly_do_tu_choi = $reason ?: 'Quản lý từ chối yêu cầu nhận ca.';
            $dangKy->save();

            $caTrong = CaTrong::with([
                'caMau',
                'roleTag',
                'phanCongCa.caMau',
                'dangKyCaTrongs.nhanVien.roleTag',
            ])->find($caTrongId);

            [$caMaus, $codeMap] = $this->getShiftCodeMap();
            $formatted = $this->formatCaTrong($caTrong, $caMaus, $codeMap);

            return [true, 'Đã từ chối đăng ký nhận ca.', $formatted, 200];
        } catch (\Throwable $e) {
            Log::error('Lỗi khi từ chối đăng ký nhận ca: ' . $e->getMessage());
            return [false, 'Lỗi khi từ chối đăng ký: ' . $e->getMessage(), null, 500];
        }
    }

    /**
     * STAFF: Lấy danh sách ca trực mở phù hợp cho nhân viên
     */
    public function layDanhSachCaTrongNhanVien(int $nhanVienId): array
    {
        $nhanVien = NhanVien::find($nhanVienId);
        if (!$nhanVien) return [];

        $staffRoleId = $nhanVien->role_tag_id;
        $empCode = 'NV' . str_pad($nhanVienId, 3, '0', STR_PAD_LEFT);

        [$caMaus, $codeMap] = $this->getShiftCodeMap();

        // 1. Lấy ca trực mở phù hợp vai trò:
        // - Nếu ca có role_tag_id: phải trùng với role_tag_id của nhân viên
        // - Nếu ca có role_tag_id IS NULL: mở chung cho các nhân viên
        $shifts = CaTrong::with(['caMau', 'roleTag', 'phanCongCa.caMau', 'dangKyCaTrongs.nhanVien'])
            ->where(function ($q) use ($staffRoleId) {
                $q->whereNull('role_tag_id')
                  ->orWhere('role_tag_id', $staffRoleId);
            })
            ->where('trang_thai', 'OPEN')
            ->where(function ($q) {
                $q->whereNull('han_dang_ky')->orWhere('han_dang_ky', '>=', now());
            })
            ->orderBy('ngay_lam', 'asc')
            ->get();

        // Lấy tất cả phân công thực tế của nhân viên trên các ngày có ca mở để kiểm tra trùng khung giờ
        $dates = $shifts->map(function ($ct) {
            return $ct->ngay_lam
                ? (is_string($ct->ngay_lam) ? substr($ct->ngay_lam, 0, 10) : $ct->ngay_lam->format('Y-m-d'))
                : ($ct->phanCongCa?->ngay_lam ? substr($ct->phanCongCa->ngay_lam, 0, 10) : null);
        })->filter()->unique()->toArray();

        $assignedShifts = empty($dates) ? collect() : PhanCongCa::with('caMau')
            ->where('nhan_vien_id', $nhanVienId)
            ->whereIn('ngay_lam', $dates)
            ->where('trang_thai', '!=', 'CANCELLED')
            ->get()
            ->groupBy(fn($p) => is_string($p->ngay_lam) ? substr($p->ngay_lam, 0, 10) : $p->ngay_lam->format('Y-m-d'));

        $result = [];
        foreach ($shifts as $ct) {
            $formatted = $this->formatCaTrong($ct, $caMaus, $codeMap, $empCode);
            $shiftDate = $formatted['date'];

            // Kiểm tra trùng khung giờ thực tế
            $dayAssignments = $assignedShifts->get($shiftDate, collect());
            $overlappingAssignment = null;

            foreach ($dayAssignments as $as) {
                if ($ct->phan_cong_ca_id && (int)$as->phan_cong_ca_id === (int)$ct->phan_cong_ca_id) {
                    continue;
                }

                $asStart = $as->caMau ? substr($as->caMau->gio_bat_dau, 0, 5) : '00:00';
                $asEnd = $as->caMau ? substr($as->caMau->gio_ket_thuc, 0, 5) : '00:00';

                if ($this->kiemTraTrungKhungGio(
                    $formatted['startTime'],
                    $formatted['endTime'],
                    $asStart,
                    $asEnd
                )) {
                    $overlappingAssignment = $as;
                    break;
                }
            }

            if ($overlappingAssignment) {
                $asName = $overlappingAssignment->caMau?->ten_ca ?? ('Ca #' . $overlappingAssignment->ca_mau_id);
                $asStart = $overlappingAssignment->caMau ? substr($overlappingAssignment->caMau->gio_bat_dau, 0, 5) : '';
                $asEnd = $overlappingAssignment->caMau ? substr($overlappingAssignment->caMau->gio_ket_thuc, 0, 5) : '';
                $formatted['eligible'] = false;
                $formatted['reason'] = "Bạn đã có ca làm việc trùng thời gian ({$asName} {$asStart}-{$asEnd}) trong ngày này.";
            } elseif ($ct->so_luong_da_nhan >= $ct->so_luong_can) {
                $formatted['eligible'] = false;
                $formatted['reason'] = 'Ca này đã đủ người nhận.';
            } elseif ($formatted['has_claimed']) {
                $formatted['eligible'] = false;
                $formatted['reason'] = 'Bạn đã đăng ký ca này rồi, đang chờ Quản lý duyệt.';
            } else {
                $formatted['eligible'] = true;
                $formatted['reason'] = null;
            }

            $result[] = $formatted;
        }

        return $result;
    }

    /**
     * STAFF: Lấy danh sách ca mở mà chính nhân viên này đã đăng ký nhận (My Claims)
     */
    public function layDanhSachCaDaDangKyNhanVien(int $nhanVienId): array
    {
        $nhanVien = NhanVien::find($nhanVienId);
        if (!$nhanVien) return [];

        $empCode = 'NV' . str_pad($nhanVienId, 3, '0', STR_PAD_LEFT);
        [$caMaus, $codeMap] = $this->getShiftCodeMap();

        // Lấy danh sách ca_trong_id mà nhân viên đã đăng ký
        $caTrongIds = DangKyCaTrong::where('nhan_vien_id', $nhanVienId)
            ->pluck('ca_trong_id')
            ->unique()
            ->toArray();

        if (empty($caTrongIds)) return [];

        $shifts = CaTrong::with([
            'caMau',
            'roleTag',
            'phanCongCa.caMau',
            'dangKyCaTrongs.nhanVien.roleTag',
        ])
            ->whereIn('ca_trong_id', $caTrongIds)
            ->orderBy('ngay_lam', 'desc')
            ->get();

        $result = [];
        foreach ($shifts as $ct) {
            $formatted = $this->formatCaTrong($ct, $caMaus, $codeMap, $empCode);
            // Tìm trạng thái đăng ký của chính nhân viên này
            $myReg = $ct->dangKyCaTrongs->firstWhere('nhan_vien_id', $nhanVienId);
            $formatted['my_claim_status'] = $myReg ? strtolower($myReg->trang_thai) : null;
            $formatted['my_claim_id'] = $myReg?->dang_ky_ca_trong_id;
            $formatted['my_claim_time'] = $myReg?->thoi_gian_dang_ky?->format('Y-m-d H:i:s');
            $formatted['my_reject_reason'] = $myReg?->ly_do_tu_choi;
            $result[] = $formatted;
        }

        return $result;
    }

    /**
     * STAFF: Đăng ký nhận ca (Claim Open Shift)
     * GHI NHẬN TRẠNG THÁI PENDING, TUYỆT ĐỐI CHƯA CẬP NHẬT PHÂN CÔNG
     */
    public function nhanVienDangKyNhanCa(int $nhanVienId, int $caTrongId, ?string $note = null): array
    {
        DB::beginTransaction();
        try {
            $caTrong = CaTrong::where('ca_trong_id', $caTrongId)->lockForUpdate()->first();

            if (!$caTrong) {
                DB::rollBack();
                return [false, 'Không tìm thấy ca trực mở.', null, 404];
            }

            if ($caTrong->trang_thai !== 'OPEN') {
                DB::rollBack();
                return [false, 'Ca này đã đóng hoặc đã bị hủy.', null, 422];
            }

            if ($caTrong->so_luong_da_nhan >= $caTrong->so_luong_can) {
                DB::rollBack();
                return [false, 'Ca này đã đủ người nhận.', null, 422];
            }

            // Hạn đăng ký
            if ($caTrong->han_dang_ky && Carbon::now()->greaterThan($caTrong->han_dang_ky)) {
                DB::rollBack();
                return [false, 'Ca trực mở này đã hết hạn đăng ký.', null, 422];
            }

            $nhanVien = NhanVien::find($nhanVienId);
            if (!$nhanVien) {
                DB::rollBack();
                return [false, 'Không tìm thấy thông tin nhân viên.', null, 403];
            }

            // ĐIỀU KIỆN 1: Vai trò (role_tag) phải trùng khớp
            if ($caTrong->role_tag_id && (int)$nhanVien->role_tag_id !== (int)$caTrong->role_tag_id) {
                DB::rollBack();
                $reqRole = $caTrong->roleTag?->ten_role ?? 'vị trí chỉ định';
                $curRole = $nhanVien->roleTag?->ten_role ?? 'vai trò hiện tại';
                return [false, "Bạn không thể nhận ca này: Ca này yêu cầu vị trí \"{$reqRole}\". Bạn đang đảm nhận: {$curRole}.", null, 422];
            }

            // ĐIỀU KIỆN 2: Chưa đăng ký ca này trước đó
            $alreadyClaimed = DangKyCaTrong::where('ca_trong_id', $caTrongId)
                ->where('nhan_vien_id', $nhanVienId)
                ->where('trang_thai', '!=', 'REJECTED')
                ->exists();
            if ($alreadyClaimed) {
                DB::rollBack();
                return [false, 'Bạn đã đăng ký nhận ca này rồi, vui lòng chờ Quản lý xét duyệt.', null, 422];
            }

            // ĐIỀU KIỆN 3: Không có phân công ca nào bị trùng khung giờ thực tế với ca trực mở
            $shiftDate = $caTrong->ngay_lam
                ? (is_string($caTrong->ngay_lam) ? substr($caTrong->ngay_lam, 0, 10) : $caTrong->ngay_lam->format('Y-m-d'))
                : ($caTrong->phanCongCa?->ngay_lam ?? null);

            if ($shiftDate) {
                $targetCaMau = $caTrong->caMau ?: CaMau::find($caTrong->ca_mau_id);
                $targetStart = $targetCaMau ? substr($targetCaMau->gio_bat_dau, 0, 5) : '06:00';
                $targetEnd = $targetCaMau ? substr($targetCaMau->gio_ket_thuc, 0, 5) : '12:00';

                $existingShifts = PhanCongCa::with('caMau')
                    ->where('nhan_vien_id', $nhanVienId)
                    ->where('ngay_lam', $shiftDate)
                    ->where('trang_thai', '!=', 'CANCELLED')
                    ->when($caTrong->phan_cong_ca_id, fn($q) => $q->where('phan_cong_ca_id', '!=', $caTrong->phan_cong_ca_id))
                    ->get();

                foreach ($existingShifts as $es) {
                    if ($es->caMau) {
                        $sStart = substr($es->caMau->gio_bat_dau, 0, 5);
                        $sEnd = substr($es->caMau->gio_ket_thuc, 0, 5);
                        if ($this->kiemTraTrungKhungGio($targetStart, $targetEnd, $sStart, $sEnd)) {
                            DB::rollBack();
                            return [false, "Bạn đã có ca làm việc trùng thời gian ({$es->caMau->ten_ca} {$sStart}-{$sEnd}) trong ngày {$shiftDate} nên không thể đăng ký nhận ca này.", null, 422];
                        }
                    }
                }
            }

            // Ghi nhận đăng ký: PENDING (Chưa tạo / chưa cập nhật phân công ca)
            $dangKy = DangKyCaTrong::create([
                'ca_trong_id'       => $caTrongId,
                'nhan_vien_id'      => $nhanVienId,
                'thoi_gian_dang_ky' => now(),
                'trang_thai'        => 'PENDING',
                'ghi_chu'           => $note,
            ]);

            DB::commit();

            [$caMaus, $codeMap] = $this->getShiftCodeMap();
            $formatted = $this->formatCaTrong($caTrong, $caMaus, $codeMap, 'NV' . str_pad($nhanVienId, 3, '0', STR_PAD_LEFT));

            return [true, 'Đăng ký nhận ca thành công. Vui lòng chờ Quản lý xác nhận.', [
                'dang_ky' => $dangKy,
                'shift'   => $formatted,
            ], 201];
        } catch (\Throwable $e) {
            DB::rollBack();
            Log::error('Lỗi khi đăng ký nhận ca: ' . $e->getMessage());
            return [false, 'Lỗi khi đăng ký nhận ca: ' . $e->getMessage(), null, 500];
        }
    }

    /**
     * STAFF: Hủy yêu cầu đăng ký nhận ca (khi còn đang PENDING)
     */
    public function nhanVienHuyDangKy(int $nhanVienId, int $caTrongId): array
    {
        DB::beginTransaction();
        try {
            $dangKy = DangKyCaTrong::where('ca_trong_id', $caTrongId)
                ->where('nhan_vien_id', $nhanVienId)
                ->where('trang_thai', 'PENDING')
                ->lockForUpdate()
                ->first();

            if (!$dangKy) {
                DB::rollBack();
                return [false, 'Không tìm thấy yêu cầu nhận ca đang chờ duyệt để hủy.', null, 404];
            }

            $dangKy->trang_thai = 'REJECTED';
            $dangKy->ly_do_tu_choi = 'Nhân viên tự hủy yêu cầu nhận ca.';
            $dangKy->save();

            DB::commit();

            return [true, 'Đã hủy yêu cầu nhận ca thành công.', null, 200];
        } catch (\Throwable $e) {
            DB::rollBack();
            Log::error('Lỗi khi nhân viên hủy yêu cầu nhận ca: ' . $e->getMessage());
            return [false, 'Lỗi khi hủy yêu cầu: ' . $e->getMessage(), null, 500];
        }
    }
}

