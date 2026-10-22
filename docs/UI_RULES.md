# Quy Tắc Giao Diện Hệ Thống (UI Rules)

Tài liệu này quy định các tiêu chuẩn giao diện người dùng thống nhất cho dự án Smart Scheduling, đảm bảo tính trực quan, dễ nhìn, dễ dùng, đồng nhất và không cầu kỳ giữa mọi trang trong ứng dụng.

---

## 1. Màu sắc chủ đạo (Brand & Status Colors)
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
- **Ngoại lệ biểu đồ**: Các biểu đồ có nhiều chuỗi dữ liệu (ví dụ: cột "Giờ theo lịch" và "Giờ thực tế", biểu đồ tròn cơ cấu chấm công) giữ màu sắc phân biệt trực quan nhưng luôn đảm bảo sắc độ dịu, hài hòa với bảng màu chung.

---

## 2. Tiêu đề Trang (PageHeader & PageCard)
- **KHÔNG có "Home /" và KHÔNG có breadcrumb**.
- Tiêu đề nằm **TRONG khung trắng** của mọi trang Manager, dùng chung component `PageHeader` / `PageCard` (`src/components/PageKit.jsx`).
- **Bố cục khung trắng chuẩn**:
  - **Hàng 1**:
    - **Bên trái**: **TÊN TRANG** bằng thẻ `<h1>` chữ đậm (`text-[18px] font-semibold text-slate-900 leading-tight`), ví dụ: `Tổng quan`, `Tính lương`, `Tạo lịch tự động`, `Lịch đã tạo`, `Chấm công`, `Giờ làm`, `Quản lý nhân viên`, `Đơn xin nghỉ`, `Đổi ca`, `Ca trực mở`, `Ca & ràng buộc`, `Báo cáo`, `Trợ lý AI`.
    - **Bên phải**: Nút hành động hoặc bộ chọn kỳ (`PeriodControl`, `Button`).
  - **Hàng 2**: Dòng mô tả nhỏ màu xám (`text-[14px] text-slate-500 leading-normal mt-1`).
  - **Hàng 3 (chỉ có ở các trang có tab gạch chân)**: Dải tab điều hướng (ví dụ: `Chấm công` | `Giờ làm`, hoặc `Tạo lịch tự động` | `Lịch đã tạo`).
  - **Hàng 4 (nếu có)**: Dải thẻ thống kê (`StatStrip`).
  - **Nội dung**: Các khối chức năng, bộ lọc, bảng dữ liệu bên dưới.
- **Không có thanh trắng nào nằm ngoài/phía trên khung trắng.**
- **Không có tiêu đề lặp.**
- **Thanh Header trên cùng của Layout** (`"Xin chào, Manager"`, ô tìm kiếm nhanh, chuông thông báo, nút `"Xếp lịch tự động"`) được giữ nguyên vẹn.
- **Trang Tính lương**: là trang riêng trong nhóm Tài chính, **KHÔNG có tab gạch chân**.

---

## 3. Cấu trúc Thanh bên (Sidebar) & Cây Menu Chuẩn
- **Quy tắc tiêu đề nhóm (Group Titles)**:
  - Tiêu đề nhóm thanh bên **KHÔNG trùng tên** với bất kỳ mục con nào bên trong nhóm.
  - Các mục xổ xuống (dropdown) có tên riêng rõ nghĩa.
  - Một nhóm có thể chứa kết hợp cả mục phẳng (flat item) và mục xổ xuống (dropdown item).
- **Cấu trúc cây Menu chuẩn (Single Source of Truth tại `menuConfig.js`)**:
  - **Chính**:
    - `Tổng quan` (`/manager/dashboard`)
  - **Lịch và ca**:
    - `Ca & ràng buộc` (`/manager/shift-config`)
    - `Lịch làm việc ▸` (xổ xuống: `Tạo lịch tự động` `/manager/schedule`, `Lịch đã tạo` `/manager/schedule/created`)
    - `Đổi ca` (`/manager/shift-exchange`)
    - `Ca trực mở` (`/manager/open-shifts`)
  - **Nhân sự**:
    - `Quản lý nhân viên` (`/manager/employees`)
    - `Đơn xin nghỉ` (`/manager/leave`)
    - `Chấm công & Giờ làm ▸` (xổ xuống: `Chấm công` `/manager/attendance`, `Giờ làm` `/manager/work-hours`)
  - **Tài chính**:
    - `Tính lương` (`/manager/payroll`) – trang phẳng riêng biệt, không chứa tab
    - `Báo cáo` (`/manager/reports`)
  - **Công cụ**:
    - `Trợ lý AI` (`/manager/assistant`)

---

## 4. Phân định rõ hai loại Tab (Tab Gạch Chân vs Tab Viên Thuốc)
- **Thanh Tab gạch chân (Underlined Route Tabs)**:
  - **Chỉ dùng cho 2 nhóm chức năng liên quan khớp mục con xổ xuống của thanh bên**:
    1. Nhóm **Lịch làm việc**: `Tạo lịch tự động` | `Lịch đã tạo`
    2. Nhóm **Chấm công & Giờ làm**: `Chấm công` | `Giờ làm`
  - Mỗi tab gạch chân là một route độc lập (`NavLink`), tải lại trang (F5) giữ nguyên tab đang xem.
- **Thanh Tab dạng Viên thuốc (Pill Tabs with Counts)**:
  - **Chỉ dùng để LỌC dữ liệu nội bộ trong chính trang đó** (ví dụ: lọc nhân viên `Đang làm việc`, `Nghỉ việc`, lọc đơn `Chờ duyệt`, `Đã duyệt`...).
  - Tuyệt đối không dùng tab dạng viên thuốc để chuyển trang (route navigation).

---

## 5. Quy chuẩn Bảng Dữ Liệu (DataTable) & Tiêu Đề Cột
Áp dụng cho mọi bảng trong hệ thống: Quản lý NV, Đơn nghỉ, Đổi ca, Ca trực mở, Chấm công, Giờ làm, Tính lương, Báo cáo:
- **Tiêu đề cột (`th`)**:
  - `bg-slate-50 border-b border-slate-200 text-[13px] font-semibold text-slate-600 px-4 py-3.5`
  - **KHÔNG in hoa** (bỏ toàn bộ `uppercase tracking-wider`).
- **Thân bảng (`td`)**:
  - `divide-y divide-slate-100 text-[14px] text-slate-800`
  - Ô: `px-4 py-3.5`
  - Hover: `hover:bg-slate-50/80 transition-colors`
  - Dòng phụ: `text-[12px] text-slate-500`
  - Cột số (giờ, tiền, tỷ lệ): căn phải `text-right tabular-nums font-medium`
- **Khung ngoài**: `overflow-x-auto rounded-xl border border-slate-200`.

---

## 6. Huy Hiệu Trạng Thái (StatusBadge / StatusPill)
- **Một cỡ duy nhất cho mọi trang**:
  - Hình dạng: `rounded-full px-2.5 py-0.5 text-[12px] font-medium inline-flex items-center gap-1.5`
  - Chấm tròn màu: `h-1.5 w-1.5 shrink-0 rounded-full`
- **Bộ màu trạng thái chuẩn**:
  - `Thành công (success)`: `bg-emerald-50 text-emerald-700`, chấm `bg-emerald-500`
  - `Cảnh báo (warning)`: `bg-amber-50 text-amber-700`, chấm `bg-amber-500`
  - `Lỗi / Vắng (error)`: `bg-rose-50 text-rose-700`, chấm `bg-rose-500`
  - `Trung tính / Chưa bắt đầu (neutral)`: `bg-slate-100 text-slate-700`, chấm `bg-slate-400`
  - Hoặc truyền `hex` tự động sinh nền trong suốt `${hex}1a` và chữ `#1e293b`.

---

## 7. Hàng Bộ Lọc (FilterRow)
- **Mọi ô tìm kiếm, select, nút bấm đều cùng chiều cao `h-9` (36px)**.
- Bo góc `rounded-lg`, viền `border-slate-200`, nền `bg-white`, chữ `text-[13.5px] text-slate-800`.
- Focus state: `focus:border-[#3F62C4] focus:outline-none focus:ring-2 focus:ring-[#3F62C4]/15`.
- Nút bấm thanh công cụ: dùng `Button size="md"` (`h-9 px-3.5`).

---

## 8. Dải Thẻ Thống Kê (StatStrip)
- Dùng chung component `StatStrip` (`src/components/PageKit.jsx`):
  - Khung: `grid grid-cols-2 md:grid-cols-4` (hoặc `grid-cols-5`)
  - Thẻ: `rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5`
  - Số liệu to: `text-[20px] font-semibold text-slate-900 tabular-nums`
  - Nhãn nhỏ: `text-[12.5px] text-slate-500 mt-0.5`
- Trang **Tính lương**: giữ nguyên 5 thẻ số liệu theo `94d1dfe`.
- Trang **Báo cáo**: giữ nguyên 5 ô thống kê lớn theo `ReportStatsOverview` (`94d1dfe`).

---

## 9. Lưới Lịch Tuần & Lưới Chấm Công (ScheduleCell)
Dùng chung bộ token và component `ScheduleCell` (`src/components/ScheduleCell.jsx`):
- **Header ngày**: `DayHeaderCell`:
  - `sticky top-0 z-20 border-b border-slate-200 px-1 py-2 text-center`
  - Thứ: `text-[12px] font-semibold` (ngày thường: `text-[#59667a]`, cuối tuần: `text-rose-500`)
  - Ngày (DD/MM): `text-[11px] font-normal text-slate-400`
  - Ngày hôm nay: nền highlight `bg-[#EEF2FB]`
- **Thẻ ca trong lịch tuần**: `ScheduleShiftCard`:
  - Kích thước: `rounded-lg border p-2 text-[12px]`
  - Ca sáng: `border-sky-200 bg-sky-50 text-sky-800 hover:border-sky-300`
  - Ca chiều: `border-amber-200 bg-amber-50 text-amber-800 hover:border-amber-300`
  - Ca tối: `border-purple-200 bg-purple-50 text-purple-800 hover:border-purple-300`
  - Ô thiếu người: `border-dashed border-rose-300 bg-rose-50/60 text-rose-700`
  - Ô trống: `border-dashed border-slate-200 bg-slate-50/40 text-slate-300`
- **Ô chấm công**: `AttendanceCellCard`:
  - Kích thước: `relative h-12 w-full rounded-lg border p-1 text-[10px]`
  - Tô màu viền/nền tương ứng trạng thái, hỗ trợ tooltip, lock, adjusted.
