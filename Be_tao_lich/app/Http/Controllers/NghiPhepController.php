<?php

namespace App\Http\Controllers;

use App\Models\CaMau;
use App\Models\CaTrong;
use App\Models\LichLamViec;
use App\Models\NhanVien;
use App\Models\PhanCongCa;
use App\Models\YeuCauNghi;
use App\Services\DoiCaService;
use App\Services\ThongBaoService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Đơn xin nghỉ (US20-US23): nhân viên gửi / hủy, quản lý duyệt / từ chối,
 * tìm người thay ca, mở ca trực. Mỗi sự kiện tạo thông báo + gửi email.
 *
 * Trạng thái lưu trong DB (theo quy ước sẵn có): CHO_DUYET, DA_DUYET, TU_CHOI, DA_HUY.
 * Tiến trình thay ca nằm ở cột trang_thai_thay: NONE | PENDING | CONFIRMED.
 */
class NghiPhepController extends Controller
{
    private const DAYS = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
    private const TYPES = [
        'annual' => 'Nghỉ phép năm (Có lương)',
        'sick' => 'Nghỉ ốm đau / Bệnh',
        'personal' => 'Nghỉ việc riêng',
        'emergency' => 'Nghỉ đột xuất',
        'planned' => 'Nghỉ có kế hoạch',
        'study' => 'Việc học tập / Thi cử',
    ];

    public function __construct(private DoiCaService $doiCa) {}

    // ------------------------------------------------------------------ helpers
    private function nhanVienHienTai(Request $request): ?NhanVien
    {
        return NhanVien::with('roleTag')->where('tai_khoan_id', $request->user()->tai_khoan_id)->first();
    }

    private function isManager(Request $request): bool
    {
        return strtoupper((string) $request->user()->vai_tro) === 'MANAGER';
    }

    private function code(?int $id): ?string
    {
        return $id ? 'NV' . str_pad((string) $id, 3, '0', STR_PAD_LEFT) : null;
    }

    private function rawId($v): int
    {
        return (int) preg_replace('/\D/', '', (string) $v);
    }

    private function norm(string $st): string
    {
        return match (strtoupper($st)) {
            'DA_DUYET', 'APPROVED' => 'DA_DUYET',
            'TU_CHOI', 'REJECTED' => 'TU_CHOI',
            'DA_HUY', 'CANCELLED' => 'DA_HUY',
            default => 'CHO_DUYET',
        };
    }

    private function uiStatus(YeuCauNghi $r): string
    {
        return match ($this->norm($r->trang_thai)) {
            'DA_DUYET' => match ($r->trang_thai_thay) {
                'PENDING' => 'replacement_pending',
                'CONFIRMED' => 'replacement_confirmed',
                default => 'approved',
            },
            'TU_CHOI' => 'rejected',
            'DA_HUY' => 'cancelled',
            default => 'pending',
        };
    }

    private function khoang(YeuCauNghi $r): string
    {
        $a = Carbon::parse($r->tu_ngay)->format('d/m/Y');
        $b = Carbon::parse($r->den_ngay)->format('d/m/Y');
        return $a === $b ? $a : "{$a} - {$b}";
    }

    private function format(YeuCauNghi $r): array
    {
        $r->loadMissing(['nhanVien.roleTag', 'nguoiThay.roleTag', 'phanCongCa.caMau']);
        $iso = Carbon::parse($r->tu_ngay)->format('Y-m-d');
        $d = Carbon::parse($iso);
        $ca = $r->phanCongCa?->caMau ?? ($r->ca_mau_id ? CaMau::find($r->ca_mau_id) : null);
        $time = $ca ? substr($ca->gio_bat_dau, 0, 5) . ' - ' . substr($ca->gio_ket_thuc, 0, 5) : '';
        $role = $r->nhanVien?->roleTag?->ten_role ?? '';
        $type = strtolower((string) $r->loai_nghi);
        $declined = json_decode((string) $r->ds_tu_choi, true) ?: [];

        return [
            'id' => 'LV-' . str_pad((string) $r->yeu_cau_nghi_id, 4, '0', STR_PAD_LEFT),
            'leaveId' => $r->yeu_cau_nghi_id,
            'employeeId' => $this->code($r->nhan_vien_id),
            'employeeName' => $r->nhanVien?->ho_ten,
            'employeeRole' => $role,
            'roleTag' => $role,
            'shiftDate' => self::DAYS[$d->dayOfWeek] . ', ' . $d->format('d/m/Y'),
            'isoDate' => $iso,
            'date' => $iso,
            'toDate' => Carbon::parse($r->den_ngay)->format('Y-m-d'),
            'shiftId' => $r->phan_cong_ca_id,
            'shiftName' => $ca?->ten_ca ?? 'Cả ngày',
            'shiftTime' => $time,
            'startTime' => $ca ? substr($ca->gio_bat_dau, 0, 5) : null,
            'endTime' => $ca ? substr($ca->gio_ket_thuc, 0, 5) : null,
            'leaveType' => $type ?: 'personal',
            'leaveTypeName' => self::TYPES[$type] ?? 'Nghỉ phép',
            'reason' => $r->ly_do,
            'status' => $this->uiStatus($r),
            'createdAt' => $r->created_at?->format('d/m/Y H:i'),
            'managerNote' => $r->ghi_chu_quan_ly ?? '',
            'openShiftCreated' => (bool) $r->da_mo_ca_truc,
            'replacementId' => $this->code($r->nguoi_thay_id),
            'replacementName' => $r->nguoiThay?->ho_ten,
            'replacementRole' => $r->nguoiThay?->roleTag?->ten_role,
            'replacementRequestedAt' => $r->thoi_gian_de_nghi_thay ? Carbon::parse($r->thoi_gian_de_nghi_thay)->format('d/m/Y H:i') : null,
            'replacementAssignedAt' => $r->thoi_gian_nhan_thay ? Carbon::parse($r->thoi_gian_nhan_thay)->format('d/m/Y H:i') : null,
            'declinedIds' => array_map(fn($i) => $this->code((int) $i), $declined),
        ];
    }

    private function find($id): ?YeuCauNghi
    {
        return YeuCauNghi::with(['nhanVien.roleTag', 'nguoiThay.roleTag', 'phanCongCa.caMau'])->find($this->rawId($id));
    }

    private function fail(string $msg, int $code = 422)
    {
        return response()->json(['status' => false, 'message' => $msg], $code);
    }

    private function ok(YeuCauNghi $r, string $msg, int $code = 200)
    {
        $r->refresh();
        return response()->json(['status' => true, 'message' => $msg, 'data' => $this->format($r)], $code);
    }

    // ------------------------------------------------------------------ list
    /** GET /api/leave-requests */
    public function index(Request $request)
    {
        $q = YeuCauNghi::with(['nhanVien.roleTag', 'nguoiThay.roleTag', 'phanCongCa.caMau'])->orderByDesc('yeu_cau_nghi_id');
        if (!$this->isManager($request)) {
            $nvId = $this->nhanVienHienTai($request)?->nhan_vien_id ?? 0;
            // Nhân viên thấy đơn của mình và các đơn đang nhờ mình thay ca
            $q->where(fn($w) => $w->where('nhan_vien_id', $nvId)->orWhere('nguoi_thay_id', $nvId));
        }
        $list = $q->get()->map(fn($r) => $this->format($r));
        if ($request->filled('status') && $request->status !== 'all') {
            $list = $list->where('status', $request->status);
        }
        return response()->json(['status' => true, 'data' => $list->values()]);
    }

    // ------------------------------------------------------------------ staff
    /** POST /api/leave-requests  (shift_id | isoDate, leaveType, reason, [employeeId: quản lý tạo hộ]) */
    public function store(Request $request)
    {
        if ($this->isManager($request) && $request->filled('employeeId')) {
            $nv = NhanVien::with('roleTag')->find($this->rawId($request->employeeId));
        } else {
            $nv = $this->nhanVienHienTai($request);
        }
        if (!$nv) {
            return $this->fail('Không tìm thấy hồ sơ nhân viên.', 404);
        }

        $reason = trim((string) $request->input('reason', $request->input('ly_do', '')));
        if ($reason === '') {
            return $this->fail('Vui lòng nhập lý do xin nghỉ.');
        }

        $pc = null;
        $shiftId = $this->rawId($request->input('shift_id', $request->input('shiftId')));
        if ($shiftId) {
            $pc = PhanCongCa::with('caMau')->find($shiftId);
            if (!$pc || $pc->nhan_vien_id != $nv->nhan_vien_id) {
                return $this->fail('Ca làm việc không thuộc phân công của nhân viên.');
            }
            $from = $to = Carbon::parse($pc->ngay_lam)->format('Y-m-d');
        } else {
            $from = $request->input('tu_ngay', $request->input('isoDate', $request->input('date')));
            $to = $request->input('den_ngay', $from);
            if (!$from || !strtotime($from) || !strtotime($to) || $to < $from) {
                return $this->fail('Ngày xin nghỉ không hợp lệ.');
            }
        }
        if ($from < Carbon::today()->format('Y-m-d')) {
            return $this->fail('Không thể xin nghỉ cho ngày đã qua.');
        }

        $dup = YeuCauNghi::where('nhan_vien_id', $nv->nhan_vien_id)
            ->whereNotIn('trang_thai', ['TU_CHOI', 'DA_HUY', 'REJECTED', 'CANCELLED'])
            ->where('tu_ngay', '<=', $to)->where('den_ngay', '>=', $from)
            ->when($pc, fn($q) => $q->where(fn($w) => $w->where('phan_cong_ca_id', $pc->phan_cong_ca_id)->orWhereNull('phan_cong_ca_id')))
            ->exists();
        if ($dup) {
            return $this->fail('Bạn đã có đơn xin nghỉ trùng thời gian này.');
        }

        $r = YeuCauNghi::create([
            'nhan_vien_id' => $nv->nhan_vien_id,
            'tu_ngay' => $from,
            'den_ngay' => $to,
            'ca_mau_id' => $pc?->ca_mau_id,
            'phan_cong_ca_id' => $pc?->phan_cong_ca_id,
            'loai_nghi' => $request->input('leaveType', $request->input('loai_nghi', 'personal')),
            'ly_do' => $reason,
            'trang_thai' => 'CHO_DUYET',
            'trang_thai_thay' => 'NONE',
        ]);

        $ca = $pc?->caMau ? ' ca ' . $pc->caMau->ten_ca : '';
        ThongBaoService::guiChoQuanLy(
            'Đơn xin nghỉ phép mới',
            "{$nv->ho_ten} xin nghỉ{$ca} {$this->khoang($r)}. Lý do: {$reason}",
            'leave',
            '/manager/leave'
        );
        return $this->ok($r, 'Đã gửi đơn xin nghỉ.', 201);
    }

    /** POST /api/leave-requests/{id}/cancel */
    public function cancel(Request $request, $id)
    {
        $nv = $this->nhanVienHienTai($request);
        $r = $this->find($id);
        if (!$r || !$nv || $r->nhan_vien_id != $nv->nhan_vien_id) {
            return $this->fail('Không tìm thấy đơn xin nghỉ.', 404);
        }
        $st = $this->norm($r->trang_thai);
        if (!in_array($st, ['CHO_DUYET', 'DA_DUYET'], true)) {
            return $this->fail('Đơn này không thể hủy.');
        }
        if ($r->trang_thai_thay === 'CONFIRMED') {
            return $this->fail('Không thể hủy vì đã có người thay thế');
        }

        $os = CaTrong::where('yeu_cau_nghi_id', $r->yeu_cau_nghi_id)->whereIn('trang_thai', ['OPEN', 'FILLED'])->first();
        if ($os) {
            if ($os->trang_thai === 'FILLED' || $os->so_luong_da_nhan > 0) {
                return $this->fail('Không thể hủy vì đã có người nhận ca');
            }
            $os->update(['trang_thai' => 'CANCELLED']);
        }

        $pendingReplacement = $r->trang_thai_thay === 'PENDING' ? $r->nguoi_thay_id : null;
        $r->update(['trang_thai' => 'DA_HUY', 'trang_thai_thay' => 'NONE', 'nguoi_thay_id' => null]);

        ThongBaoService::guiChoQuanLy(
            'Đơn nghỉ phép đã hủy',
            "{$nv->ho_ten} đã hủy đơn xin nghỉ {$this->khoang($r)}. Ca trực gốc được giữ nguyên.",
            'leave',
            '/manager/leave'
        );
        if ($pendingReplacement) {
            ThongBaoService::guiChoNhanVien([$pendingReplacement], 'Đề nghị thay ca đã bị hủy', "{$nv->ho_ten} đã hủy đơn nghỉ nên đề nghị thay ca ngày {$this->khoang($r)} không còn hiệu lực.", 'leave', '/employees/leave');
        }
        return $this->ok($r, 'Đã hủy đơn xin nghỉ.');
    }

    /** POST /api/leave-requests/{id}/replacement/respond  { accept: bool, note } (người được nhờ thay) */
    public function respondReplacement(Request $request, $id)
    {
        $r = $this->find($id);
        // Người được nhờ tự phản hồi; quản lý được phản hồi thay (ghi nhận qua điện thoại/tại quầy)
        $nv = $this->isManager($request) ? $r?->nguoiThay : $this->nhanVienHienTai($request);
        if (!$r || !$nv || $r->nguoi_thay_id != $nv->nhan_vien_id) {
            return $this->fail('Bạn không phải người được đề nghị thay ca.', 403);
        }
        if ($r->trang_thai_thay !== 'PENDING' || $this->norm($r->trang_thai) !== 'DA_DUYET') {
            return $this->fail('Trạng thái đơn đã thay đổi, vui lòng tải lại danh sách.');
        }
        $accept = filter_var($request->input('accept', true), FILTER_VALIDATE_BOOLEAN);
        $note = trim((string) $request->input('note', ''));
        $leaver = $r->nhanVien;

        if ($accept) {
            DB::beginTransaction();
            try {
                if ($r->phan_cong_ca_id) {
                    $pc = PhanCongCa::lockForUpdate()->find($r->phan_cong_ca_id);
                    if ($pc) {
                        [$valid, $err] = $this->doiCa->kiemTraDieuKienDoiCa($pc, $nv);
                        if (!$valid) {
                            DB::rollBack();
                            return $this->fail($err);
                        }
                        $pc->update(['nhan_vien_id' => $nv->nhan_vien_id, 'trang_thai' => 'ASSIGNED']);
                    }
                }
                $r->update([
                    'trang_thai_thay' => 'CONFIRMED',
                    'thoi_gian_nhan_thay' => now(),
                    'ghi_chu_quan_ly' => $note ? "Người thay nhận ca: {$note}" : 'Người thay đã nhận ca.',
                ]);
                DB::commit();
            } catch (\Throwable $e) {
                DB::rollBack();
                return $this->fail('Lỗi nhận ca thay: ' . $e->getMessage(), 500);
            }
            ThongBaoService::guiChoNhanVien([$r->nhan_vien_id], 'Đã có người thay ca của bạn', "{$nv->ho_ten} đã nhận thay ca ngày {$this->khoang($r)}.", 'leave', '/employees/leave');
            ThongBaoService::guiChoQuanLy('Người thay đã nhận ca', "{$nv->ho_ten} đã nhận thay ca của " . ($leaver->ho_ten ?? 'nhân viên') . " ngày {$this->khoang($r)}.", 'leave', '/manager/leave');
            return $this->ok($r, 'Đã nhận ca thay.');
        }

        $declined = json_decode((string) $r->ds_tu_choi, true) ?: [];
        $declined[] = $nv->nhan_vien_id;
        $r->update([
            'trang_thai_thay' => 'NONE',
            'nguoi_thay_id' => null,
            'thoi_gian_de_nghi_thay' => null,
            'ds_tu_choi' => json_encode(array_values(array_unique($declined))),
            'ghi_chu_quan_ly' => $note ? "Người thay từ chối: {$note}" : 'Người thay đã từ chối.',
        ]);
        ThongBaoService::guiChoQuanLy('Người thay từ chối nhận ca', "{$nv->ho_ten} từ chối thay ca của " . ($leaver->ho_ten ?? 'nhân viên') . " ngày {$this->khoang($r)}. Hãy chọn người khác.", 'leave', '/manager/leave');
        return $this->ok($r, 'Đã từ chối thay ca.');
    }

    // ------------------------------------------------------------------ manager
    /** POST /api/leave-requests/{id}/approve */
    public function approve(Request $request, $id)
    {
        $r = $this->find($id);
        if (!$r) {
            return $this->fail('Không tìm thấy đơn xin nghỉ.', 404);
        }
        if ($this->norm($r->trang_thai) !== 'CHO_DUYET') {
            return $this->fail($this->norm($r->trang_thai) === 'TU_CHOI'
                ? 'Đơn này đã bị từ chối nên không thể xử lý tiếp.'
                : 'Trạng thái đơn đã thay đổi, vui lòng tải lại danh sách.');
        }
        $r->update([
            'trang_thai' => 'DA_DUYET',
            'nguoi_duyet_id' => $request->user()->tai_khoan_id,
            'thoi_gian_duyet' => now(),
            'ghi_chu_quan_ly' => trim((string) $request->input('note', '')) ?: 'Đã duyệt đơn nghỉ.',
        ]);
        ThongBaoService::guiChoNhanVien([$r->nhan_vien_id], 'Đơn xin nghỉ phép đã được duyệt', "Quản lý đã phê duyệt đơn xin nghỉ {$this->khoang($r)} của bạn.", 'leave', '/employees/leave');
        return $this->ok($r, 'Đã duyệt đơn xin nghỉ.');
    }

    /** POST /api/leave-requests/{id}/reject  { reason } */
    public function reject(Request $request, $id)
    {
        $reason = trim((string) $request->input('reason', $request->input('note', '')));
        if ($reason === '') {
            return $this->fail('Vui lòng nhập lý do từ chối.');
        }
        $r = $this->find($id);
        if (!$r) {
            return $this->fail('Không tìm thấy đơn xin nghỉ.', 404);
        }
        if ($this->norm($r->trang_thai) !== 'CHO_DUYET') {
            return $this->fail('Trạng thái đơn đã thay đổi, vui lòng tải lại danh sách.');
        }
        $r->update([
            'trang_thai' => 'TU_CHOI',
            'nguoi_duyet_id' => $request->user()->tai_khoan_id,
            'thoi_gian_duyet' => now(),
            'ghi_chu_quan_ly' => $reason,
        ]);
        ThongBaoService::guiChoNhanVien([$r->nhan_vien_id], 'Đơn xin nghỉ phép bị từ chối', "Đơn xin nghỉ {$this->khoang($r)} của bạn bị từ chối. Lý do: {$reason}", 'leave', '/employees/leave');
        return $this->ok($r, 'Đã từ chối đơn xin nghỉ.');
    }

    /** GET /api/leave-requests/{id}/candidates : gợi ý người thay ca */
    public function candidates(Request $request, $id)
    {
        $r = $this->find($id);
        if (!$r) {
            return $this->fail('Không tìm thấy đơn xin nghỉ.', 404);
        }
        $declined = array_map('intval', json_decode((string) $r->ds_tu_choi, true) ?: []);
        $targetRole = $r->nhanVien?->roleTag?->ten_role;
        $list = [];

        if ($r->phanCongCa) {
            foreach ($this->doiCa->getEligibleCandidates($r->phanCongCa, (int) $r->nhan_vien_id) as $c) {
                if (in_array($c['nhan_vien_id'], $declined, true)) {
                    continue;
                }
                $same = $c['roleTag'] === $targetRole;
                $list[] = [
                    'id' => $c['id'],
                    'name' => $c['name'],
                    'role' => $c['roleTag'],
                    'roles' => $c['roles'],
                    'roleTag' => $c['roleTag'],
                    'matchScore' => $same ? 93 : 78,
                    'reasons' => [
                        $same ? "Cùng vị trí chuyên môn: {$c['roleTag']}" : "Có thể hỗ trợ vị trí {$targetRole}",
                        'Đang rảnh khung giờ này',
                        'Đạt tiêu chuẩn thời gian nghỉ giữa 2 ca',
                    ],
                ];
            }
        }
        usort($list, fn($a, $b) => $b['matchScore'] <=> $a['matchScore']);
        return response()->json(['status' => true, 'data' => $list]);
    }

    /** POST /api/leave-requests/{id}/replacement  { replacementId } */
    public function requestReplacement(Request $request, $id)
    {
        $r = $this->find($id);
        if (!$r) {
            return $this->fail('Không tìm thấy đơn xin nghỉ.', 404);
        }
        if ($this->norm($r->trang_thai) !== 'DA_DUYET' || $r->trang_thai_thay !== 'NONE') {
            return $this->fail('Trạng thái đơn đã thay đổi, vui lòng tải lại danh sách.');
        }
        $cand = NhanVien::find($this->rawId($request->input('replacementId', $request->input('nhan_vien_id'))));
        if (!$cand) {
            return $this->fail('Chưa chọn nhân viên thay thế.');
        }
        $r->update([
            'trang_thai_thay' => 'PENDING',
            'nguoi_thay_id' => $cand->nhan_vien_id,
            'thoi_gian_de_nghi_thay' => now(),
            'thoi_gian_nhan_thay' => null,
        ]);
        ThongBaoService::guiChoNhanVien([$cand->nhan_vien_id], 'Đề nghị thay ca', ($r->nhanVien->ho_ten ?? 'Đồng nghiệp') . " nghỉ ngày {$this->khoang($r)}. Quản lý nhờ bạn nhận thay ca này, vui lòng phản hồi.", 'leave', '/employees/leave');
        return $this->ok($r, "Đã gửi đề nghị nhận ca cho {$cand->ho_ten}.");
    }

    /** POST /api/leave-requests/{id}/replacement/cancel */
    public function cancelReplacement(Request $request, $id)
    {
        $r = $this->find($id);
        if (!$r) {
            return $this->fail('Không tìm thấy đơn xin nghỉ.', 404);
        }
        if ($r->trang_thai_thay !== 'PENDING') {
            return $this->fail('Trạng thái đơn đã thay đổi, vui lòng tải lại danh sách.');
        }
        $old = $r->nguoi_thay_id;
        $r->update(['trang_thai_thay' => 'NONE', 'nguoi_thay_id' => null, 'thoi_gian_de_nghi_thay' => null]);
        ThongBaoService::guiChoNhanVien([$old], 'Đề nghị thay ca đã được rút', "Quản lý đã rút đề nghị nhờ bạn thay ca ngày {$this->khoang($r)}.", 'leave', '/employees/leave');
        return $this->ok($r, 'Đã rút đề nghị.');
    }

    /** POST /api/leave-requests/{id}/open-shift : mở ca trực cho toàn đội */
    public function openShift(Request $request, $id)
    {
        $r = $this->find($id);
        if (!$r) {
            return $this->fail('Không tìm thấy đơn xin nghỉ.', 404);
        }
        if ($this->norm($r->trang_thai) !== 'DA_DUYET' || $r->trang_thai_thay === 'CONFIRMED' || $r->da_mo_ca_truc) {
            return $this->fail('Trạng thái đơn đã thay đổi, vui lòng tải lại danh sách.');
        }
        $pc = $r->phanCongCa;
        if (!$pc) {
            return $this->fail('Đơn nghỉ này không gắn với một ca cụ thể nên không thể mở ca trực.');
        }
        $ngay = Carbon::parse($pc->ngay_lam)->format('Y-m-d');
        $lich = LichLamViec::where('tu_ngay', '<=', $ngay)->where('den_ngay', '>=', $ngay)->orderByDesc('phien_ban')->first();

        CaTrong::create([
            'lich_id' => $lich?->lich_id,
            'ca_mau_id' => $pc->ca_mau_id,
            'ngay_lam' => $ngay,
            'role_tag_id' => $r->nhanVien?->role_tag_id,
            'so_luong_can' => 1,
            'so_luong_da_nhan' => 0,
            'tien_thuong' => 0,
            'nguon_goc' => 'LEAVE_REPLACEMENT',
            'phan_cong_ca_id' => $pc->phan_cong_ca_id,
            'yeu_cau_nghi_id' => $r->yeu_cau_nghi_id,
            'mo_ta' => 'Ca thay thế do nhân viên nghỉ phép',
            'trang_thai' => 'OPEN',
            'nguoi_mo_id' => $request->user()->tai_khoan_id,
        ]);
        $r->update(['da_mo_ca_truc' => true, 'trang_thai_thay' => 'NONE', 'nguoi_thay_id' => null]);

        ThongBaoService::guiChoNhanVienTheoVaiTro(
            $r->nhanVien?->role_tag_id,
            'Có ca trực mở mới',
            'Ca ngày ' . Carbon::parse($ngay)->format('d/m/Y') . ' đang cần người thay. Hãy đăng ký nhận ca.',
            'open_shift',
            '/employees/open-shifts',
            [$r->nhan_vien_id]
        );
        return $this->ok($r, 'Đã tạo ca trực mở cho toàn đội.');
    }
}
