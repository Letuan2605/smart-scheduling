# Smart Scheduling - Hệ Thống Xếp Lịch & Quản Lý Ca Làm Việc Thông Minh

Hệ thống quản lý ca kíp, chấm công, bảng lương và xếp lịch tự động cho chuỗi cửa hàng dịch vụ/bán lẻ, áp dụng tiêu chuẩn giao diện đồng bộ 100% giữa **Quản lý (Manager)** và **Nhân viên (Staff)**.

---

## 1. Cơ Chế Xác Thực & Phân Quyền (Đã Bỏ Chuyển Vai)

> **Lưu ý quan trọng**: Hệ thống **ĐÃ BỎ HOÀN TOÀN TÍNH NĂNG CHUYỂN VAI (ROLE SWITCHER)**. Người dùng bắt buộc phải đăng nhập bằng email và mật khẩu của chính mình. Vai trò (Manager/Staff) do tài khoản trong cơ sở dữ liệu quyết định, không có nút chọn vai tắt hay tự đăng nhập sẵn.

### 1.1. Danh Sách Tài Khoản Đăng Nhập Mẫu (Test Credentials)

Người dùng đăng nhập **CHỈ BẰNG EMAIL** do Manager cấp (Mã nhân viên `NV001` chỉ dùng để quản lý nội bộ, không dùng để đăng nhập):

| Vai trò | Tài khoản Đăng nhập (Email) | Mật khẩu | Khu vực làm việc sau đăng nhập |
| :--- | :--- | :--- | :--- |
| **Quản lý (Manager)** | `quanly@smartscheduling.vn` | `12345678` | `/manager/dashboard` |
| **Nhân viên (Staff)** | `nguyenvanan@gmail.com` | `12345678` | `/employees/schedule` |
| **Nhân viên khác** | `tranthibich@gmail.com`<br>`leminhcuong@gmail.com`<br>`hoangvannam@gmail.com` | `12345678` | `/employees/schedule` |
| **Tài khoản đã nghỉ việc** | `dokimngan@gmail.com` | `12345678` | Bị chặn: *"Tài khoản không còn hoạt động."* |

### 1.2. Quy Tắc Điều Hướng Tuyến Đường (Route & Navigation Rules)
- **Trang giới thiệu công khai (`/`)**: Khách vãng lai và người dùng chưa đăng nhập truy cập `/` sẽ xem trang **Landing Page** giới thiệu các tính năng nổi bật, quy trình vận hành và mockup lịch trực quan. Nút "Đăng nhập" trên Landing chuyển hướng sang `/login`.
- **Trang đăng nhập (`/login`)**: Màn hình đăng nhập tài khoản thực.
  - Tự động focus vào ô tài khoản ngay khi mở trang.
  - **Chỉ chấp nhận Email** do Manager cấp; không cho phép đăng nhập bằng mã nhân viên (`NV001`, `QL001`).
  - Kiểm tra phía client: để trống hoặc sai định dạng email báo lỗi ngay dưới ô nhập liệu; vô hiệu hóa gửi khi chưa hợp lệ.
  - Sai tài khoản hoặc mật khẩu: hiển thị thông báo chung an toàn *"Tài khoản hoặc mật khẩu không đúng."* (không tiết lộ sai trường nào).
  - Tài khoản nghỉ việc/bị khóa: thông báo riêng *"Tài khoản không còn hoạt động."*.
  - Có liên kết *"← Về trang giới thiệu"* ở góc trên card để người dùng quay lại `/`.
- **Quay lại route trước đó (Redirect Back with `state.from`)**:
  - Khi người dùng chưa đăng nhập truy cập một liên kết bảo vệ cụ thể (ví dụ `/employees/leave`), hệ thống lưu lại vị trí qua `location.state.from`.
  - Sau khi đăng nhập thành công với tài khoản có đủ thẩm quyền, hệ thống tự động đưa người dùng quay lại đúng trang đó thay vì chỉ về trang chủ mặc định.
- **Tự động chuyển tiếp khi đã đăng nhập**: Nếu người dùng đã đăng nhập mà truy cập lại `/` hoặc `/login`, hệ thống tự động chuyển tiếp về không gian làm việc chính theo vai trò:
  - Quản lý (Manager) $\rightarrow$ `/manager/dashboard`
  - Nhân viên (Staff) $\rightarrow$ `/employees/schedule`
- **Chưa đăng nhập truy cập route nội bộ**: Cố tình truy cập `/manager/*` hoặc `/employees/*` khi chưa đăng nhập đều tự động chuyển hướng về `/login`.
- **Phân định vai trò nghiêm ngặt**:
  - Nhân viên (Staff) truy cập `/manager/*` $\rightarrow$ bị chặn và chuyển về `/employees/schedule`.
  - Quản lý (Manager) truy cập `/employees/*` $\rightarrow$ bị chặn và chuyển về `/manager/dashboard`.
- **Đăng xuất**: Bấm "Đăng xuất" ở chân sidebar sẽ xóa sạch phiên đăng nhập (`user`, `token` trong `localStorage`) và quay trở lại màn hình `/login`.
- **Kiến trúc module hóa tại `src/pages/login/`**:
  - `LoginPage.jsx`: Giao diện đăng nhập chuẩn Smart Scheduling 1 card ở giữa màn hình trên nền `#F4F7F9`, form sạch sẽ, bảo mật.
  - `authService.js` / `AuthContext.jsx`: Tầng nghiệp vụ xác thực duy nhất cung cấp `login(identifier, password)`, `logout()`, `getSession()`, `hasRole(role)`. Sẵn sàng thay ruột bằng REST API PHP / Laravel (`POST /api/auth/login`).
  - `ProtectedRoute.jsx` / `routeGuards.js`: Route guards bảo vệ tuyến đường và xử lý điều hướng an toàn.

---

## 2. Bảng Màu Chuẩn Thiết Kế (Design Tokens 2026)

Hệ thống sử dụng các biến CSS tập trung tại `src/index.css`:

- `--navy: #0F172A`: Chữ chính, tiêu đề trang, nút hành động chính (`Button variant="primary"`), icon chính.
- `--active-bg: #CBE3F0`: Nền mục menu đang chọn (Sidebar), tab `SubNav`/`StatusTabs` đang chọn, ô chứa icon trang, avatar initials.
- `--highlight: #D9E8F5`: Nền thanh "Ca tiếp theo" (Staff), cột "Hôm nay" trong lịch tuần/tháng, badge vai trò Logo.
- `--page-bg: #F4F7F9`: Nền gốc toàn hệ thống (html, body, #root và khung panel).
- `--shell-bg: #F4F7F9`: Nền ngoài cùng khung vỏ ứng dụng (App Shell), đồng bộ 100% với nền gốc web.
- **Khung vỏ ứng dụng (`AppShell`)**: Cao đúng 100vh cố định (`h-screen w-screen overflow-hidden`), có padding quanh mép (`p-2.5 sm:p-3.5`). Menu là card trắng bo góc lớn nổi trên nền `#F4F7F9`; panel làm việc bên phải gồm Header cố định và Main cuộn độc lập (body không có thanh cuộn).
- **Tiêu đề trang (`PageHeader`)**: Nằm trong CARD RIÊNG (`rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs`), có breadcrumb nhỏ phía trên, icon trang trong ô `#CBE3F0` bên trái tiêu đề, tiêu đề ~22px, mô tả xám và nút hành động bên phải.
- **Khung thống kê (`StatStrip` / KPI Cards)**: Tách thành lưới các card nhỏ trắng riêng rẽ `rounded-2xl`, nhãn uppercase, số lớn tabular-nums, icon trong ô `#CBE3F0` ở góc phải.
- **Trang Đăng Nhập Smart Scheduling**: Nền `#F4F7F9` toàn màn hình, 1 card trắng bo góc lớn `rounded-3xl` căn giữa, form 2 ô nhập cao 44px viền `#CBE3F0` (Email, Mật khẩu), nút navy `#0F172A` cao 44px, hỗ trợ phân quyền tự động theo tài khoản.

---

## 3. Quy Tắc Font Chữ & Typography

- **Font chữ toàn hệ thống**: `Be Vietnam Pro` (kể cả sự kiện trong FullCalendar).
- **Thang cỡ chữ**:
  - Tiêu đề trang (`h1`): `text-[22px] font-bold text-[#0F172A]`
  - Mô tả trang: `text-[14px] text-slate-500`
  - Tiêu đề thẻ / Card Header: `text-[16px] font-semibold text-[#0F172A]`
  - Nội dung chính / Thân bảng: `text-[14px] - text-[15px]`
  - Nhãn nhỏ / Badge: `text-[12px] - text-[13px] font-medium`

---

## 4. Kiến Trúc Phân Tầng & Single Source of Truth (SSOT)

Mọi dữ liệu đi qua một nguồn duy nhất (SSOT):
- **Kho dữ liệu**: `src/mocks/db.js` và `src/mocks/initialData.js`
- **Tầng dịch vụ (Services)**: `src/services/*Service.js` (giao tiếp trực tiếp với mock db hoặc REST API backend)
- **Tầng giao diện (Presentation)**:
  - Manager: `src/pages/manager/*`
  - Staff: `src/pages/employees/*`
  - Không import trực tiếp từ `src/mocks/` trong các trang giao diện.

---

## 5. Hướng Dẫn Chạy & Kiểm Thử

### Cài đặt thư viện:
```bash
npm install
```

### Chạy môi trường phát triển:
```bash
npm run dev
```

### Chạy toàn bộ bộ kiểm thử tự động (Unit Tests):
```bash
npm test
```

### Chạy kiểm thử tự động E2E (Chrome Headless):
```bash
node tests/e2e/test_landing_navigation.js
node tests/e2e/test_auth_flow.js
node tests/e2e/test_seven_scenarios.js
```

### Kiểm tra cú pháp (Lint):
```bash
npm run lint
```

### Đóng gói ứng dụng (Production Build):
```bash
npm run build
```

---

## 6. Tài Liệu Kèm Theo

- [`docs/UI_RULES.md`](./docs/UI_RULES.md): Quy chuẩn giao diện duy nhất (Design Tokens, Component, Layout, Typography, Đăng nhập).
- [`docs/FEATURE_MAP.md`](./docs/FEATURE_MAP.md): Bản đồ đối chiếu User Story, phân quyền đăng nhập và file mã nguồn.
- [`docs/BUSINESS_RULES.md`](./docs/BUSINESS_RULES.md): Đặc tả quy tắc nghiệp vụ SSOT phục vụ tích hợp backend PHP.
