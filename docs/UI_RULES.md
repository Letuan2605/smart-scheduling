# Quy Tắc Giao Diện Hệ Thống (UI Rules)

Tài liệu này quy định các tiêu chuẩn giao diện người dùng thống nhất cho dự án Smart Scheduling, đảm bảo tính trực quan, dễ nhìn, dễ dùng, đồng nhất và không cầu kỳ giữa mọi trang trong ứng dụng.

---

## 0. Quy Tắc Phạm Vi & Giới Hạn Sửa Đổi
- **Không đổi giao diện trang ngoài phạm vi yêu cầu**: Tuyệt đối không tự ý thay đổi bố cục, gộp thẻ, đổi dạng hiển thị của các trang ngoài những nội dung được người dùng yêu cầu rõ ràng.
- **Phạm vi hiển thị dải số liệu tóm tắt (StatStrip)**:
  - **Dải số liệu chỉ có ở**: `Chấm công`, `Giờ làm` và `Tổng quan (Dashboard)`. (Trang Báo cáo giữ nguyên `ReportStatsOverview` theo thiết kế ban đầu; Tính lương giữ nguyên 5 thẻ số liệu ban đầu).
  - Các trang khác như `Tạo lịch tự động`, `Lịch đã tạo`, `Quản lý nhân viên`, `Đơn xin nghỉ`, `Đổi ca`, `Ca trực mở`, `Ca & ràng buộc`, `Trợ lý AI` **KHÔNG** có dải số liệu tóm tắt trên đầu trang.

---

## 1. Màu Sắc Chủ Đạo (Brand & Status Colors)
- **Màu chủ đạo (Primary)**: Một tông xanh dương duy nhất xuyên suốt hệ thống:
  - `primary`: `#3F62C4` (dùng cho nút chính, điểm nhấn, đường viền tab gạch chân đang chọn, link hover)
  - `primary-hover`: `#3452A8` (trạng thái hover của nút chính)
  - `primary-ring`: `#4A6FD0` (viền focus-visible phục vụ accessibility)
  - `primary-light`: `#EEF2FB` (nền badge nhẹ, nền mục đang chọn)
  - `primary-light-text`: `#314FA4` (màu chữ trên nền primary-light)
- **Màu trạng thái (Status Colors)**: Tông màu dịu mắt, tránh chói lọi:
  - **Thành công (Success)**: Xanh lá (`#10b981`, badge `bg-emerald-50 text-emerald-700`, dot `bg-emerald-500`)
  - **Cảnh báo (Warning)**: Vàng / Cam (`#f59e0b`, badge `bg-amber-50 text-amber-700`, dot `bg-amber-500`)
  - **Lỗi / Vắng / Nguy hiểm (Danger / Error)**: Đỏ (`#f43f5e`, badge `bg-rose-50 text-rose-700`, dot `bg-rose-500`)
  - **Trung tính / Chưa diễn ra (Neutral / Upcoming)**: Xám (`#94a3b8`, badge `bg-slate-100 text-slate-700`, dot `bg-slate-400`)
  - **Nghỉ phép (On-Leave)**: Tím dịu (`#a855f7`, badge `bg-purple-50 text-purple-700`)
  - **Đang diễn ra (In-Progress)**: Xanh dương primary (`#3F62C4`, badge `bg-[#EEF2FB] text-[#314FA4]`)

---

## 2. Tiêu Đề Kiểu Windows Settings (Cha › Con, Không có Home)
- **Tiêu đề nằm TRONG khung trắng** ở vị trí trên cùng của khung nội dung, chữ to đậm (cỡ ~24px, `font-bold text-slate-900`), là tiêu đề duy nhất của trang.
- **BỎ chữ "Home" khỏi mọi tiêu đề**. Dấu phân cách là ký tự "›" màu xám, không dùng "/".
- **Quy tắc hiển thị**:
  - **Trang cấp 1 (không thuộc mục xổ xuống)**: Chỉ hiển thị tên trang bằng chữ to đậm (24px, `font-bold text-slate-900`). Ví dụ:
    - `Tổng quan`
    - `Quản lý nhân viên`
    - `Đơn xin nghỉ`
    - `Đổi ca`
    - `Ca trực mở`
    - `Ca & ràng buộc`
    - `Tính lương`
    - `Báo cáo`
    - `Trợ lý AI`
  - **Trang thuộc mục xổ xuống ở thanh bên**: Hiển thị dạng "Cha › Con", cha màu xám và bấm được để đi về trang cha, con chữ đậm đen 24px. Ví dụ:
    - `Lịch làm việc › Tạo lịch tự động`
    - `Lịch làm việc › Lịch đã tạo`
    - `Chấm công & Giờ làm › Chấm công`
    - `Chấm công & Giờ làm › Giờ làm`
  - **Trang con thật sự (chi tiết riêng)**: `Trang › Tên chi tiết`. Cửa sổ nhỏ (modal) giữ tiêu đề modal riêng, không đổi.
  - **Tên nhóm thanh bên** (Lịch và ca, Nhân sự, Tài chính...): Tuyệt đối KHÔNG xuất hiện trong tiêu đề.
- **Bố cục khung trắng chuẩn**:
  - **Hàng 1**: Bên trái là tiêu đề ("Cha › Con" hoặc tên trang đơn); Bên phải là bộ chọn kỳ (`PeriodControl`) hoặc nút hành động có sẵn.
  - **Hàng 2**: Dòng mô tả nhỏ màu xám (`text-[13.5px] text-slate-500 mt-1`).
  - **Hàng 3 (chỉ có ở các nhóm có tab gạch chân)**: Dải tab điều hướng (ví dụ: `Tạo lịch tự động` | `Lịch đã tạo`, hoặc `Chấm công` | `Giờ làm`).
  - **Hàng 4 (nếu có)**: Dải thẻ thống kê (`StatStrip`).
- Mọi trang dùng chung MỘT component tiêu đề (`PageHeader` / `PageCard`).

---

## 3. Khung Chung Chấm Công & Giờ Làm (Mục B)
- **Cấu trúc chung**:
  - Tiêu đề breadcrumb (Mục A)
  - Thanh tab gạch chân: `Chấm công` | `Giờ làm`
  - Dải 4 ô thống kê:
    - **Chấm công**: `Tổng ca` · `Đúng giờ %` · `Đi trễ %` · `Vắng %`
    - **Giờ làm**: `Giờ theo lịch` · `Giờ thực tế` · `Chênh lệch` · `Ca đêm và ngày lễ`
  - Hàng lọc chuẩn: Ô tìm kiếm bên trái; dropdown lọc, nút "Xóa bộ lọc", nút "Xuất Excel" bên phải.
  - Banner cảnh báo (chỉ có ở Chấm công khi có ca thiếu giờ ra).
  - Dòng chú thích cùng định dạng dưới bộ lọc.
  - Bảng dữ liệu: chiều cao hàng và padding ô chuẩn (`px-4 py-3.5`).
- **Dropdown Trạng thái của Chấm công**:
  - Gộp thành đúng 6 lựa chọn kèm số đếm, ẩn mục có số đếm bằng 0:
    1. `Tất cả`
    2. `Đúng giờ`
    3. `Đi trễ / Về sớm`
    4. `Vắng / Thiếu giờ ra (cần xử lý)`
    5. `Nghỉ phép`
    6. `Chưa hoàn tất (Chưa diễn ra + Đang diễn ra)`
  - Bảng dữ liệu vẫn giữ hiển thị chi tiết 7 trạng thái nghiệp vụ.

---

## 4. Cây Menu Thanh Bên (Sidebar)
- **Quy tắc tiêu đề nhóm (Group Titles)**:
  - Tiêu đề nhóm thanh bên KHÔNG trùng tên với bất kỳ mục con nào.
  - Các mục xổ xuống (dropdown) có tên riêng rõ nghĩa.
- **Cây Menu chuẩn**:
  - **Chính**:
    - `Tổng quan` (`/manager/dashboard`)
  - **Lịch và ca**:
    - `Ca & ràng buộc` (`/manager/shift-config`)
    - `Lịch làm việc` *(xổ xuống)*:
      - `Tạo lịch tự động` (`/manager/schedule`)
      - `Lịch đã tạo` (`/manager/schedule/created`)
    - `Đổi ca` (`/manager/shift-exchange`)
    - `Ca trực mở` (`/manager/open-shifts`)
  - **Nhân sự**:
    - `Quản lý nhân viên` (`/manager/employees`)
    - `Đơn xin nghỉ` (`/manager/leave`)
    - `Chấm công & Giờ làm` *(xổ xuống)*:
      - `Chấm công` (`/manager/attendance`)
      - `Giờ làm` (`/manager/work-hours`)
  - **Tài chính**:
    - `Tính lương` (`/manager/payroll`)
    - `Báo cáo` (`/manager/reports`)
  - **Công cụ**:
    - `Trợ lý AI` (`/manager/assistant`)
