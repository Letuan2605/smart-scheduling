# QUY CHUẨN CẤU TRÚC VÀ VỊ TRÍ FILE (FILE PLACEMENT RULES)

> **Dự án**: Smart Scheduling (Frontend-Only Architecture)  
> **Nguyên tắc cốt lõi**: FRONTEND CHỈ CÒN GIAO DIỆN + DỮ LIỆU MẪU ĐỘC LẬP.  
> Không còn engine `db.js`, không còn lưu trữ chéo `localStorage`, không còn thư mục vụn.

---

## 1. CÁC THƯ MỤC HỢP LỆ TRONG `src/` (CHỈ ĐƯỢC PHÉP 7 THƯ MỤC)

Hệ thống tuân thủ nghiêm ngặt chỉ bao gồm 7 thư mục chức năng dưới đây:

| Thư mục | Trách nhiệm chính | Quy tắc & Giới hạn |
| :--- | :--- | :--- |
| `src/components/` | Các bộ công cụ giao diện (UI Kits) dùng chung toàn dự án | **Tối đa ~8 file**: `PageKit.jsx`, `TableKit.jsx`, `FormKit.jsx`, `CalendarKit.jsx`, `NoticeKit.jsx`, `AppShell.jsx`, `calendarStyles.css`, `index.js`. |
| `src/lib/` | Thư viện nền tảng: formatters, dateUtils, tokens, constants, menuConfig, geoUtils | Các file tiện ích thuần túy (pure functions), gom theo chủ đề. Không chứa state nghiệp vụ. |
| `src/layouts/` | Khung điều hướng chính của hệ thống: `ManagerLayout.jsx`, `EmployeeLayout.jsx` | Sử dụng `AppShell` và cấu hình menu từ `lib/menuConfig.js`. |
| `src/context/` | Quản lý state ngữ cảnh toàn cục: `AuthContext.jsx` | Chỉ lưu trữ phiên đăng nhập và thông tin người dùng hiện tại. |
| `src/pages/` | Màn hình giao diện nghiệp vụ theo vai trò (`login`, `manager`, `employees`) | Mỗi màn hình tối đa 3-4 file (`[Tên]Page.jsx`, `[Tên]Modals.jsx`, `[tên]Helpers.jsx`, `export[Tên]Excel.js`). |
| `src/services/` | Tầng giao tiếp dữ liệu của từng tính năng | Gọi mock mẫu (hoặc REST API sau này). Mỗi hàm đều có ghi chú `// BACKEND: <nhiệm vụ backend>` và chỉ thực hiện local state mutation cho UI hoạt động được. |
| `src/mocks/` | Dữ liệu mẫu tĩnh (Flat Mocks) độc lập cho từng tính năng | File dạng `<tên>Mock.js`. Độc lập hoàn toàn, không phụ thuộc vào nhau, không có cơ chế `db.js` hay `localStorage`. Chỉ `src/services/` được import từ đây. |

---

## 2. CÁC THƯ MỤC ĐÃ BỊ LOẠI BỎ HOÀN TOÀN (CẤM TẠO LẠI)

- ❌ `src/shared/`: Đã được gộp vào `src/components/` (các file Kit) và `src/lib/`.
- ❌ `src/constants/`: Đã được gộp vào `src/lib/constants.js` và `src/lib/menuConfig.js`.
- ❌ `src/utils/`: Đã được gộp vào `src/lib/dateUtils.js`, `src/lib/formatters.js`, `src/lib/exportExcel.js`, `src/lib/geoUtils.js`.
- ❌ `src/domain/`: Đã được chuyển giao tài liệu sang `docs/backend_reference.js` và `src/lib/statusLabels.js`.
- ❌ `src/hooks/`: Hook dùng chung chuyển về `src/lib/hooks.js`, hook dùng 1 nơi được gộp trực tiếp vào trang tương ứng.
- ❌ `src/services/adapters/`: Đã bị xóa bỏ hoàn toàn. Lỗi `errors.js` đặt trực tiếp tại `src/services/errors.js`.

---

## 3. CÁC NGUYÊN TẮC IMPORT BẮT BUỘC

1. **Pages không bao giờ import từ `src/mocks/`**: Mọi truy xuất dữ liệu của Page và Component bắt buộc phải thông qua `src/services/`.
2. **Kits dùng chung**: Các trang import thành phần giao diện từ `src/components/` hoặc cụ thể `FormKit`, `TableKit`, `PageKit`, `CalendarKit`, `NoticeKit`.
3. **Không tạo cơ chế lưu trữ chéo (Cross-screen mutations)**: Các service không được tự ý sửa mảng dữ liệu của service khác trong bộ nhớ frontend. Toàn bộ logic liên kết giữa các màn hình phải do backend phụ trách.
