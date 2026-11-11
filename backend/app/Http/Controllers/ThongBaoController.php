<?php

namespace App\Http\Controllers;

use App\Models\ThongBao;
use Illuminate\Http\Request;

class ThongBaoController extends Controller
{
    private function format(ThongBao $t): array
    {
        return [
            'id' => $t->thong_bao_id,
            'title' => $t->tieu_de,
            'content' => $t->noi_dung,
            'type' => $t->loai,
            'link' => $t->duong_dan,
            'created_at' => $t->created_at?->toIso8601String(),
            'is_read' => (bool) $t->da_doc,
            'read_at' => $t->doc_luc?->toIso8601String(),
        ];
    }

    public function index(Request $request)
    {
        $tkId = $request->user()->tai_khoan_id;
        $q = ThongBao::where('tai_khoan_id', $tkId)->orderByDesc('thong_bao_id');
        if ($request->boolean('unread')) {
            $q->where('da_doc', false);
        }
        return response()->json([
            'status' => true,
            'unread_count' => ThongBao::where('tai_khoan_id', $tkId)->where('da_doc', false)->count(),
            'data' => $q->limit(200)->get()->map(fn($t) => $this->format($t))->values(),
        ]);
    }

    public function markRead(Request $request, $id)
    {
        $t = ThongBao::where('tai_khoan_id', $request->user()->tai_khoan_id)->find($id);
        if (!$t) {
            return response()->json(['status' => false, 'message' => 'Không tìm thấy thông báo.'], 404);
        }
        $t->update(['da_doc' => true, 'doc_luc' => now()]);
        return response()->json(['status' => true, 'data' => $this->format($t)]);
    }

    public function markAllRead(Request $request)
    {
        ThongBao::where('tai_khoan_id', $request->user()->tai_khoan_id)
            ->where('da_doc', false)
            ->update(['da_doc' => true, 'doc_luc' => now()]);
        return response()->json(['status' => true]);
    }
}
