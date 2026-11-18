# AI Chatbox service

Standalone Gemini service for the manager assistant. The React app calls Laravel;
Laravel enforces the existing Sanctum and manager-role checks and proxies to this
service.

**AI đọc trực tiếp database chính, chỉ với quyền SELECT.** Không còn bản sao
(`ai_db`), không còn worker đồng bộ và không còn dịch vụ `database-asset`.

The chat interaction follows the conversation/tool pattern used by
[LobeChat](https://github.com/lobehub/lobe-chat); the project keeps its own UI
and does not copy LobeChat source code.

## Luồng dữ liệu

`frontend_web -> authenticated Laravel manager endpoint -> AI Chatbox -> MySQL (database chính, tài khoản chỉ đọc)`

Gemini chỉ được gọi hai tool: `get_db_schema` (liệt kê bảng/cột được phép) và
`query_db` (một câu SELECT, có thể JOIN nhiều bảng). Gemini nhận schema được phép
và các dòng kết quả cần để trả lời, không nhận toàn bộ database.

## Bảo vệ nhiều lớp để AI không ghi được dữ liệu

1. **Quyền MySQL (lớp chính):** tài khoản `ai_readonly` chỉ có `SELECT`, cấp theo
   từng bảng nghiệp vụ. Không có INSERT/UPDATE/DELETE/DDL/FILE. Bảng đăng nhập,
   token, session, job, thông báo không được cấp; ở bảng `nhan_viens` và
   `tai_khoans` chỉ cấp một số cột (ẩn email, mật khẩu, số điện thoại, ngày sinh).
2. **Phiên chỉ đọc:** mỗi truy vấn chạy trong `START TRANSACTION READ ONLY` và
   luôn rollback.
3. **Kiểm tra SQL:** chỉ nhận đúng một câu `SELECT`/`WITH`; chặn nhiều câu lệnh,
   chú thích, `INTO OUTFILE`, `FOR UPDATE`, `SLEEP`, schema hệ thống...
4. **Giới hạn:** tối đa 100 dòng, timeout truy vấn (`max_execution_time`), tối đa 5
   truy vấn mỗi câu hỏi.
5. **Từ chối tài khoản quản trị:** nếu `AI_DB_USER` là `root`/`admin` dịch vụ không
   khởi động.

Mọi yêu cầu thay đổi dữ liệu trong chat đều không được thực thi.

## Cấu hình

1. Tạo tài khoản chỉ đọc: chạy `sql/create_readonly_user.sql` bằng root, sau khi
   thay `<MAT_KHAU_MANH>` bằng mật khẩu ngẫu nhiên dài.
2. Copy `.env.example` thành `.env`, rồi điền:
   - `GEMINI_API_KEY` (key mới tạo) và `AI_SERVICE_TOKEN` (chuỗi ngẫu nhiên dài).
   - `AI_DB_NAME`, `AI_DB_USER=ai_readonly`, `AI_DB_PASSWORD` (đúng mật khẩu ở bước 1).
3. Dùng cùng `AI_SERVICE_TOKEN` làm `AI_CHATBOX_TOKEN` trong `Be_tao_lich/.env`, và thêm:

   ```dotenv
   AI_CHATBOX_URL=http://127.0.0.1:8100
   AI_CHATBOX_TOKEN=<same value as AI_SERVICE_TOKEN>
   AI_CHATBOX_TIMEOUT=65
   ```

4. Chạy thử: `python -m venv .venv`, cài `pip install -r requirements.txt`, rồi
   `python -m uvicorn main:app --port 8100`. Hoặc dùng Docker (`Dockerfile`).
5. Chạy test: `python -m unittest discover -s tests`.

Gemini 429 responses are retried up to two times, honoring `Retry-After` when
provided. The UI keeps conversation history locally and sends the latest six
messages as context with each request.

## Lưu ý

Dữ liệu được đọc theo thời gian thực nên câu trả lời luôn mới nhất. Hãy xem lại
chính sách xử lý dữ liệu của tổ chức trước khi gửi dữ liệu cá nhân hoặc lương cho
Gemini API; tài khoản chỉ đọc đã ẩn các cột nhạy cảm nhất nhưng vẫn cho đọc bảng
lương và thông tin ca làm.
