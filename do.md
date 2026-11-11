# do.md

## Thông báo toàn hệ thống (kèm email)

Mỗi sự kiện tạo một thông báo trong hệ thống (chuông + trang Thông báo) và đồng thời gửi email tới tài khoản liên quan. Lỗi gửi mail không làm hỏng nghiệp vụ chính.

| Sự kiện                                                           | Người nhận                              |
| ------------------------------------------------------------------- | ------------------------------------------ |
| Tạo lịch tự động thành công                                  | Quản lý                                  |
| Xác nhận lịch                                                    | Nhân viên có ca trong lịch + quản lý |
| Nhân viên xin nghỉ / hủy đơn nghỉ                            | Quản lý                                  |
| Quản lý duyệt / từ chối đơn nghỉ                            | Nhân viên xin nghỉ                      |
| Nhờ thay ca / người thay nhận hoặc từ chối / rút đề nghị | Người liên quan + quản lý             |
| Gửi yêu cầu đổi ca                                             | Đồng nghiệp nhận ca                    |
| Đồng nghiệp đồng ý / từ chối / hủy đổi ca                | Người gửi, quản lý                    |
| Quản lý duyệt / từ chối đổi ca                               | Cả hai nhân viên                        |
| Mở ca trực mới                                                   | Nhân viên đúng vai trò                |
| Nhân viên đăng ký nhận ca trực mở                           | Quản lý                                  |
| Quản lý duyệt / từ chối nhận ca trực mở                     | Nhân viên đó                           |
| Chốt lương                                                       | Từng nhân viên + quản lý              |

### Backend – phần lõi

| File                                                                                 | Việc đã làm                                                                                                 |
| ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| 🆕 `Be_tao_lich/database/migrations/2026_11_10_000001_create_thong_baos_table.php` | Tạo bảng `thong_baos`                                                                                       |
| 🆕 `Be_tao_lich/app/Models/ThongBao.php`                                           | Model thông báo                                                                                               |
| 🆕 `Be_tao_lich/app/Services/ThongBaoService.php`                                  | Tạo thông báo + gửi mail: gửi cho tài khoản, quản lý, nhân viên, theo vai trò, tất cả nhân viên |
| 🆕 `Be_tao_lich/app/Mail/ThongBaoMail.php`                                         | Mailable gửi email thông báo                                                                                 |
| 🆕 `Be_tao_lich/resources/views/emails/thong-bao.blade.php`                        | Giao diện email (tiêu đề, nội dung, nút "Xem chi tiết")                                                  |
| 🆕 `Be_tao_lich/app/Http/Controllers/ThongBaoController.php`                       | API `GET /api/notifications`, `POST /api/notifications/{id}/read`, `POST /api/notifications/read-all`     |
| ✏️ `Be_tao_lich/routes/api.php`                                                  | Đăng ký các route thông báo                                                                               |
| ✏️ `Be_tao_lich/.env`                                                            | Cấu hình `MAIL_*` (SMTP Gmail) và `FRONTEND_URL`                                                         |

### Backend – gắn thông báo vào các sự kiện có sẵn

| File                                                                   | Sự kiện đã gắn                                                                                 |
| ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| ✏️ `Be_tao_lich/app/Http/Controllers/XepLichController.php`        | Tạo lịch tự động, xác nhận lịch                                                             |
| ✏️ `Be_tao_lich/app/Http/Controllers/CaTrongController.php`        | Mở ca, đăng ký nhận ca, duyệt, từ chối; cho phép đơn nghỉ `DA_DUYET` mở ca thay thế |
| ✏️ `Be_tao_lich/app/Http/Controllers/NhanVien/DoiCaController.php` | Gửi / đồng ý / từ chối / hủy yêu cầu đổi ca                                              |
| ✏️ `Be_tao_lich/app/Http/Controllers/QuanLy/DoiCaController.php`   | Quản lý duyệt / từ chối đổi ca                                                               |
| 🆕 `Be_tao_lich/app/Http/Controllers/NghiPhepController.php`         | Các sự kiện đơn nghỉ (xem mục 3)                                                             |
| 🆕 `Be_tao_lich/app/Http/Controllers/LuongController.php`            | Chốt lương (xem mục 1)                                                                          |

### Frontend

| File                                                          | Việc đã làm                                                                                                                              |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| ✏️ `smart-scheduling/src/services/notificationService.js` | Gọi API thật (lấy danh sách, đánh dấu đã đọc, đọc tất cả); `createNotification` thành no-op vì thông báo do server tạo |

Chuông thông báo (`smart-scheduling/src/components/NoticeKit.jsx`) và trang `smart-scheduling/src/pages/notifications/NotificationsPage.jsx` giữ nguyên, tự dùng dữ liệu mới.

---

## Trang Giờ làm (Manager) chạy bằng backend

Trang `Chấm công & Giờ làm → Giờ làm` trước đó dùng dữ liệu mẫu. Giờ lấy từ API thật:

- **Giờ theo lịch** = tổng thời lượng các ca đã phân công (ASSIGNED/CONFIRMED) trong kỳ.
- **Giờ thực tế** = tổng (giờ ra − giờ vào) từ bảng chấm công `cham_congs` (chỉ tính lượt có đủ giờ vào + giờ ra).
- **Ca đêm** = giờ thực tế của ca có hệ số lương > 1; **Ngày lễ** hiện chưa có dữ liệu (0h).
- **Trạng thái từng ca**: Đúng giờ / Đi trễ (vào muộn quá 5 phút) / Về sớm / Vắng mặt (ca đã kết thúc nhưng không chấm công) / Thiếu giờ ra / Chưa tới giờ.
- Kỳ xem hỗ trợ: Hôm nay, Tuần này, Tháng này, Tùy chọn (trước đây service bỏ qua lựa chọn kỳ).
- Bộ lọc nhân viên / vai trò lấy từ danh sách nhân viên thật.

| File                                                                           | Việc đã làm                                                                                                                                    |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 🆕 `Be_tao_lich/app/Http/Controllers/GioLamController.php`                   | 3 API: `GET /api/work-hours/options` (bộ lọc), `GET /api/work-hours` (bảng tổng hợp), `GET /api/work-hours/{maNV}` (chi tiết từng ca) |
| ✏️ `Be_tao_lich/routes/api.php`                                            | Đăng ký 3 route giờ làm, chỉ Manager (`role:MANAGER`)                                                                                      |
| ✏️ `smart-scheduling/src/services/workHoursService.js`                     | Viết lại gọi API thật; thêm `resolveRange` đổi kỳ → khoảng ngày + nhãn                                                               |
| ✏️ `smart-scheduling/src/pages/manager/workHours/WorkHoursDetailModal.jsx` | Thêm trạng thái "Chưa tới giờ" cho ca chưa diễn ra                                                                                         |

Trang `WorkHoursPage.jsx`, hook `useWorkHoursData.js` và cột bảng giữ nguyên. Lưu ý: `getEmployeeOptions` cũng được trang Chấm công, Dashboard, Báo cáo dùng nên các trang đó giờ cũng nhận danh sách nhân viên thật.

---

## Cách chạy

1. Backend: chạy `Be_tao_lich/start-backend.bat` (cần PHP 8.3).
2. Frontend: `cd smart-scheduling` → `npm run dev` (cổng 5173).
3. Test trình duyệt: bật cả hai server, chạy `npx playwright test --headed` trong `smart-scheduling`.
4. Migration: `php artisan migrate` (đã chạy trên DB hiện tại).

## Lưu ý

- Email trong db phải thật mới gửi được
