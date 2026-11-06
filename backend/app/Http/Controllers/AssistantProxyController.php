<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Http\Client\ConnectionException;

class AssistantProxyController extends Controller
{
    public function chat(Request $request)
    {
        $validated = $request->validate([
            'question' => ['required', 'string', 'max:500'],
            'history' => ['sometimes', 'array', 'max:6'],
            'history.*.role' => ['required', 'in:user,assistant'],
            'history.*.text' => ['required', 'string', 'max:4000'],
        ]);

        $url = rtrim((string) config('services.ai_chatbox.url'), '/');
        $token = (string) config('services.ai_chatbox.token');
        if ($url === '' || $token === '') {
            Log::error('AI chat service URL or service token is not configured.');

            return response()->json([
                'status' => false,
                'code' => 'unavailable',
                'message' => 'Dịch vụ AI chưa được cấu hình.',
            ], 503);
        }

        try {
            $response = Http::acceptJson()
                ->withToken($token)
                ->connectTimeout(3)
                ->timeout((int) config('services.ai_chatbox.timeout', 65))
                ->post($url . '/v1/chat', $validated);
        } catch (ConnectionException $exception) {
            Log::warning('AI chat service is unreachable.', [
                'exception' => $exception->getMessage(),
            ]);

            return response()->json([
                'status' => false,
                'code' => 'unavailable',
                'message' => 'Không thể kết nối dịch vụ AI.',
            ], 503);
        }

        if (!$response->successful()) {
            Log::warning('AI chat service returned an error.', [
                'status' => $response->status(),
            ]);
            $status = $response->status() === 429 ? 429 : 503;

            return response()->json([
                'status' => false,
                'code' => $status === 429 ? 'rate_limit' : 'unavailable',
                'message' => 'Dịch vụ AI hiện không thể xử lý yêu cầu.',
            ], $status);
        }

        $answer = $response->json('answer');
        if (!is_array($answer) || !is_array($answer['blocks'] ?? null)) {
            Log::error('AI chat service returned an invalid response shape.');

            return response()->json([
                'status' => false,
                'code' => 'unavailable',
                'message' => 'Dịch vụ AI trả về dữ liệu không hợp lệ.',
            ], 502);
        }

        return response()->json([
            'status' => true,
            'data' => $answer,
        ]);
    }
}
