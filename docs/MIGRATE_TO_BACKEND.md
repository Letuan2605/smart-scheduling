# KẾ HOẠCH GỠ BỎ MOCK VÀ TÍCH HỢP BACKEND PHP (SMART SCHEDULING 2026)

> [!NOTE]
> Tài liệu này hướng dẫn chi tiết quy trình chuyển đổi toàn bộ ứng dụng từ chế độ Mock dữ liệu nội bộ (`mockAdapter`) sang backend thực tế bằng PHP/MySQL (`httpAdapter`), bảo đảm 0 lỗi phát sinh và không ảnh hưởng đến giao diện hiện có.

---

## 1. BA DANH SÁCH CHUYỂN ĐỔI: XÓA - GIỮ - ĐỔI

### 1.1 DANH SÁCH 1: XÓA (DELETE)
*Xóa sạch các file và cấu hình chỉ phục vụ cho việc giả lập dữ liệu:*

- [ ] **Thư mục Mock**: Xóa toàn bộ thư mục [src/mocks/](file:///D:/Application/xampp/htdocs/SMART-%20SCHEDULING2/smart-scheduling/src/mocks) (gồm 21 file mock dữ liệu, seed, local storage adapter, migration, v.v.).
- [ ] **Thư mục Kiểm thử Mock-Only**: Xóa toàn bộ thư mục [tests/mock-only/](file:///D:/Application/xampp/htdocs/SMART-%20SCHEDULING2/smart-scheduling/tests/mock-only) (chứa các bài test phụ thuộc vào mock localStorage, seed version, data migration).
- [ ] **Biến môi trường Mock**: Xóa biến `VITE_USE_MOCK` trong `.env` và `.env.example`.
- [ ] **Nhánh Mock trong Adapter Index**: Trong [src/services/adapters/index.js](file:///D:/Application/xampp/htdocs/SMART-%20SCHEDULING2/smart-scheduling/src/services/adapters/index.js), xóa bỏ toàn bộ khối `if (USE_MOCK)` và import động tới `src/mocks/mockAdapter.js`.

---

### 1.2 DANH SÁCH 2: GIỮ NGUYÊN (KEEP)
*Tuyệt đối không thay đổi các thành phần nghiệp vụ và giao diện người dùng:*

- [x] **Toàn bộ Tầng Dịch vụ (Services)**: [src/services/](file:///D:/Application/xampp/htdocs/SMART-%20SCHEDULING2/smart-scheduling/src/services) (`authService.js`, `employeeService.js`, `scheduleService.js`, `attendanceService.js`, `payrollService.js`, `leaveService.js`, v.v.).
- [x] **Tầng Kết nối HTTP (HTTP Client & Adapter)**:
  - [src/services/httpClient.js](file:///D:/Application/xampp/htdocs/SMART-%20SCHEDULING2/smart-scheduling/src/services/httpClient.js) (Axios instance với interceptor Bearer Token và quản lý timeout).
  - [src/services/adapters/httpAdapter.js](file:///D:/Application/xampp/htdocs/SMART-%20SCHEDULING2/smart-scheduling/src/services/adapters/httpAdapter.js) (kết nối trực tiếp vào RESTful API của PHP).
  - [src/services/adapters/errors.js](file:///D:/Application/xampp/htdocs/SMART-%20SCHEDULING2/smart-scheduling/src/services/adapters/errors.js) (bảng mã lỗi `ERROR_CODES`).
- [x] **Toàn bộ Giao diện (UI)**:
  - 7 trang nhân viên Staff ([src/pages/employees/](file:///D:/Application/xampp/htdocs/SMART-%20SCHEDULING2/smart-scheduling/src/pages/employees)).
  - Các trang Quản lý Manager ([src/pages/manager/](file:///D:/Application/xampp/htdocs/SMART-%20SCHEDULING2/smart-scheduling/src/pages/manager)).
  - Layouts ([src/layouts/](file:///D:/Application/xampp/htdocs/SMART-%20SCHEDULING2/smart-scheduling/src/layouts)), Components dùng chung ([src/components/](file:///D:/Application/xampp/htdocs/SMART-%20SCHEDULING2/smart-scheduling/src/components)), Hooks, Contexts.
  - Trang Landing và trang Đăng nhập [src/pages/login/](file:///D:/Application/xampp/htdocs/SMART-%20SCHEDULING2/smart-scheduling/src/pages/login).
- [x] **Bộ Kiểm thử Hợp đồng (Contract Tests)**: [tests/contract/](file:///D:/Application/xampp/htdocs/SMART-%20SCHEDULING2/smart-scheduling/tests/contract) (chạy trực tiếp với `httpAdapter` để kiểm thử sự tương thích của Backend).
- [x] **Bộ Kiểm thử E2E**: [tests/e2e/](file:///D:/Application/xampp/htdocs/SMART-%20SCHEDULING2/smart-scheduling/tests/e2e) (chạy trình duyệt thật qua giao diện).

---

### 1.3 DANH SÁCH 3: THAY ĐỔI (MODIFY)
*Cấu hình lại môi trường và thiết lập kết nối:*

- [ ] **Cấu hình Môi trường `.env`**:
  - Đặt `VITE_API_BASE_URL=http://localhost:8000/api` (hoặc URL backend PHP của dự án).
  - Đặt `VITE_USE_MOCK=false`.
- [ ] **Thiết lập CORS và Reverse Proxy (nếu dùng)**:
  - Trong `vite.config.js`, mở proxy `/api` sang backend PHP nếu cùng chạy local để tránh lỗi CORS.
- [ ] **Nguồn Dữ liệu Khởi tạo (Database Seeder)**:
  - Sử dụng file [docs/DB_SCHEMA.sql](file:///D:/Application/xampp/htdocs/SMART-%20SCHEDULING2/smart-scheduling/docs/DB_SCHEMA.sql) để tạo bảng.
  - Chuyển dữ liệu ban đầu sang file SQL seed (`seeder.sql` hoặc Seeder PHP) chứa 1 tài khoản Manager (`quanly@smartscheduling.vn` / `12345678`) và danh sách nhân sự mẫu.
- [ ] **Package.json Scripts**:
  - Cập nhật lệnh test chính: `"test": "npm run test:contract"`.

---

## 2. QUY TRÌNH KIỂM THỬ XÁC NHẬN SAU KHI GỠ MOCK (CHECKLIST)

Sau khi xóa bỏ mock và kết nối với Backend PHP, bắt buộc thực hiện kiểm tra theo thứ tự:

1. **Kiểm tra cú pháp & Kiến trúc**:
   ```bash
   npm run lint
   ```
   *Yêu cầu*: 0 errors. Không còn bất kỳ file nào import từ mock.
2. **Kiểm tra đóng gói (Production Build)**:
   ```bash
   npm run build
   ```
   *Yêu cầu*: Hoàn thành không lỗi, kích thước bundle tối ưu vì không còn mock data.
3. **Chạy Bộ Kiểm thử Hợp đồng API (API Contract Tests)**:
   ```bash
   npm run test:contract
   ```
   *Yêu cầu*: 100% PASS các kịch bản gọi API qua `httpAdapter`.
4. **Kiểm thử Luồng Giao diện E2E**:
   ```bash
   node tests/e2e/test_auth_flow.js
   node tests/e2e/test_landing_navigation.js
   ```
   *Yêu cầu*: Đăng nhập Manager, Staff, điều hướng, bảo vệ route thành công.
