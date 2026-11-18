<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AiReplacementService
{
    /**
     * Gửi danh sách ứng viên hợp lệ đã được Backend kiểm tra tới Google Gemini API
     * để xếp hạng và đưa ra phân tích, điểm phù hợp.
     *
     * NGUYÊN TẮC BẢO MẬT:
     * - Gemini KHÔNG kết nối trực tiếp MySQL, không nhận thông tin credential hay SQL.
     * - Backend chỉ gửi danh sách ứng viên whitelist đã được lọc thỏa mãn 100% ràng buộc cứng.
     * - Backend kiểm tra ID trả về từ Gemini: từ chối mọi ID ảo hoặc ngoài danh sách.
     * - Nếu Gemini timeout/lỗi/không có API key, tự động dùng thuật toán heuristic chấm điểm nội bộ.
     *
     * @param array $shiftInfo Thông tin ca cần thay thế (ngày, ca, giờ, vai trò)
     * @param array $candidates Danh sách ứng viên hợp lệ từ MySQL
     * @return array Danh sách đề xuất đã được xếp hạng
     */
    public function rankCandidatesWithAi(array $shiftInfo, array $candidates): array
    {
        if (empty($candidates)) {
            return [];
        }

        $apiKey = env('GEMINI_API_KEY');

        // Nếu có API Key, thử gọi Gemini API
        if (!empty($apiKey)) {
            try {
                $aiResult = $this->callGeminiApi($apiKey, $shiftInfo, $candidates);
                if (!empty($aiResult)) {
                    return $aiResult;
                }
            } catch (\Throwable $e) {
                Log::warning('Lỗi khi gọi Gemini API gợi ý thay thế ca: ' . $e->getMessage());
            }
        }

        // Fallback: Xếp hạng heuristic nội bộ (đảm bảo hệ thống luôn hoạt động mượt mà)
        return $this->rankCandidatesHeuristic($shiftInfo, $candidates, !empty($apiKey));
    }

    /**
     * Gọi Google Gemini API (model: gemini-1.5-flash hoặc gemini-2.0-flash)
     */
    protected function callGeminiApi(string $apiKey, array $shiftInfo, array $candidates): array
    {
        // Chuẩn bị payload whitelist ứng viên
        $candidateWhitelist = [];
        $allowedIds = [];

        foreach ($candidates as $c) {
            $allowedIds[] = $c['id'];
            $candidateWhitelist[] = [
                'id'            => $c['id'],
                'name'          => $c['name'],
                'role'          => $c['role'],
                'current_hours' => $c['current_hours'] ?? 0,
                'max_hours'     => 40,
                'has_available' => $c['has_available'] ?? true,
                'rest_hours'    => $c['rest_hours'] ?? 16,
            ];
        }

        $prompt = <<<EOT
Bạn là chuyên gia điều phối nhân sự thông minh của hệ thống Smart Scheduling.
Nhiệm vụ: Phân tích danh sách ứng viên và xếp hạng mức độ phù hợp để thay thế cho một ca làm việc bị nhân viên xin nghỉ.

Thông tin ca cần thay thế:
- Ngày: {$shiftInfo['date']}
- Ca: {$shiftInfo['shiftName']} ({$shiftInfo['time']})
- Vai trò yêu cầu: {$shiftInfo['role']}

Danh sách ứng viên hợp lệ đã được hệ thống kiểm tra khả dụng và không trùng lịch:
EOT;
        $prompt .= "\n" . json_encode($candidateWhitelist, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
        $prompt .= <<<EOT

Yêu cầu xếp hạng:
1. Chỉ được chọn và xếp hạng các ứng viên có trong danh sách trên (TUYỆT ĐỐI không tự tạo thêm nhân viên hay ID lạ).
2. Ưu tiên ứng viên có số giờ làm tuần thấp hơn để công bằng khối lượng công việc (càng xa 40h càng tốt).
3. Đánh giá điểm phù hợp (score từ 65 đến 98).
4. Cung cấp 3-4 lý do ngắn gọn bằng tiếng Việt (ví dụ: "Rảnh ca này", "Đúng Role_Tag {$shiftInfo['role']}", "Giờ tuần hiện tại X/40", "Đủ thời gian nghỉ").
5. Trả về đúng định dạng JSON:
[
  {
    "id": "Mã NV (ví dụ: NV003)",
    "score": 95,
    "reasons": ["Rảnh ca này", "Đúng Role_Tag", "Giờ tuần hiện tại 24/40", "Đủ thời gian nghỉ"]
  }
]
EOT;

        $endpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={$apiKey}";

        $response = Http::withTimeout(6)->post($endpoint, [
            'contents' => [
                [
                    'parts' => [
                        ['text' => $prompt]
                    ]
                ]
            ],
            'generationConfig' => [
                'temperature'        => 0.2,
                'responseMimeType'   => 'application/json',
            ],
        ]);

        if ($response->successful()) {
            $data = $response->json();
            $text = $data['candidates'][0]['content']['parts'][0]['text'] ?? '';
            $parsed = json_decode($text, true);

            if (is_array($parsed) && !empty($parsed)) {
                $ranked = [];
                $candMap = collect($candidates)->keyBy('id');

                foreach ($parsed as $item) {
                    $candId = $item['id'] ?? null;
                    // BẢO VỆ CHẶN HALLUCINATION: Chỉ nhận ID nằm trong danh sách ứng viên thực tế
                    if ($candId && $candMap->has($candId)) {
                        $base = $candMap->get($candId);
                        $ranked[] = [
                            'id'           => $base['id'],
                            'nhan_vien_id' => $base['nhan_vien_id'] ?? (int)preg_replace('/\D/', '', $base['id']),
                            'name'         => $base['name'],
                            'role'         => $base['role'],
                            'matchScore'   => min(98, max(50, (int)($item['score'] ?? 85))),
                            'reasons'      => is_array($item['reasons'] ?? null) && !empty($item['reasons'])
                                ? $item['reasons']
                                : $base['reasons'],
                            'source'       => 'gemini_ai',
                        ];
                    }
                }

                if (!empty($ranked)) {
                    return $ranked;
                }
            }
        }

        return [];
    }

    /**
     * Thuật toán heuristic chấm điểm nội bộ:
     * - Dựa trên độ lệch giờ tuần (ít giờ tuần hơn -> điểm cao hơn để cân bằng tải)
     * - Đảm bảo thời gian nghỉ và đăng ký rảnh
     */
    public function rankCandidatesHeuristic(array $shiftInfo, array $candidates, bool $hasKey = false): array
    {
        $scored = [];

        foreach ($candidates as $c) {
            $hours = (float)($c['current_hours'] ?? 0);
            $score = isset($c['matchScore']) ? (int)$c['matchScore'] : null;

            if ($score === null) {
                $shiftDuration = (float)($shiftInfo['duration'] ?? 5);
                $utilization = min(1.0, ($hours + $shiftDuration) / 40.0);
                $score = (int)round(95 - ($utilization * 25));
                $score = max(65, min(95, $score));
            }

            $reasons = (!empty($c['reasons']) && is_array($c['reasons']))
                ? $c['reasons']
                : [
                    'Rảnh ca này',
                    "Đúng Role_Tag {$shiftInfo['role']}",
                    "Giờ tuần hiện tại {$hours}/40",
                    'Đủ thời gian nghỉ (>= 12 giờ)',
                ];

            $scored[] = [
                'id'           => $c['id'],
                'nhan_vien_id' => $c['nhan_vien_id'] ?? (int)preg_replace('/\D/', '', $c['id']),
                'name'         => $c['name'],
                'role'         => $c['role'],
                'matchScore'   => $score,
                'reasons'      => $reasons,
                'source'       => $hasKey ? 'gemini_fallback' : 'rule_engine',
            ];
        }

        // Sắp xếp giảm dần theo điểm số
        usort($scored, fn($a, $b) => $b['matchScore'] <=> $a['matchScore']);

        return $scored;
    }
}

