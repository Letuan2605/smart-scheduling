# Quy Chuẩn Giao Diện Hệ Thống (UI Rules) - Chuẩn Duy Nhất

Tài liệu này xác lập quy chuẩn giao diện người dùng duy nhất, nhất quán cho toàn bộ các màn hình Manager của hệ thống Smart Scheduling.

---

## 1. Khung Trang (Page Container & Card)
- **Bố cục tổng thể**: Nền ứng dụng màu xám nhạt (`bg-slate-50` hoặc `bg-[#f8fafc]`). Toàn bộ nội dung trang nằm gọn trong **duy nhất 1 khung trắng bo góc**.
- **Thông số Tailwind chuẩn**:
  - Khung bao: `rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden`
  - Đệm nội dung bên dưới đầu khung: `px-6 pb-4` (hoặc `p-6`)
- **Component dùng chung**:
  - `PageCard` (`src/components/PageKit.jsx`)

---

## 2. Đầu Khung Trang (Page Header)
- **Quy tắc tuyệt đối**: **KHÔNG có breadcrumb**, **KHÔNG có "Home"**, **KHÔNG có "Cha › Con"** hay dải breadcrumb riêng.
- **Bố cục đầu khung**:
  - **Hàng 1**:
    - Bên trái: Tiêu đề trang duy nhất, kích thước `text-[18px] font-semibold leading-tight text-slate-900`.
    - Bên phải: Nút hành động chính (`Button`) hoặc bộ chọn kỳ (`PeriodControl`).
  - **Hàng 2**: Dòng mô tả ngắn màu xám ngay dưới tiêu đề: `mt-1 text-[14px] leading-normal text-slate-500`.
  - **Hàng 3 (nếu có)**: Dải tab gạch chân điều hướng (`SubNav`): `mt-3 flex items-center gap-8 text-[15px] font-medium`, tab đang chọn có `border-b-2 border-[#3F62C4] text-[#3F62C4] font-semibold pb-3`.
  - **Đường kẻ ngăn**: Đường viền ngang phân cách nội dung: `border-b border-slate-200 px-6 pt-5 pb-5` (nếu có tab: `pb-0`).
- **Component dùng chung**:
  - `PageHeader`, `PeriodControl`, `DateRangeInputs` (`src/components/PageKit.jsx`)

---

## 3. Thanh Công Cụ (Toolbar & Filters)
- **Quy tắc thẳng hàng & đồng nhất**: Toàn bộ các điều khiển lọc nằm trên **cùng 1 hàng** (cho phép tự xuống dòng gọn gàng trên màn hình nhỏ), **cùng chiều cao chuẩn `h-9` (36px)**, **cùng bán kính bo góc `rounded-lg`**.
- **Cấu trúc hàng**:
  - **Bên trái**: Ô tìm kiếm `SearchInput` (hoặc cụm tab đếm trạng thái `StatusTabs`).
  - **Bên phải**: Các dropdown lọc danh mục (`select` với `inputClass`), nút "Xóa bộ lọc" (`Button variant="ghost" size="md"`), nút "Xuất Excel" (`ExportButton size="md"`).
- **Thông số Tailwind chuẩn**:
  - Hàng chứa: `flex flex-wrap items-center justify-between gap-3 py-4`
  - Ô tìm kiếm (`SearchInput`): `h-9 w-full sm:w-80 rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-[13.5px] text-slate-900 focus:border-[#3F62C4] focus:ring-2 focus:ring-[#3F62C4]/15`
  - Ô chọn (`inputClass`): `h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13.5px] text-slate-800 focus:border-[#3F62C4] focus:ring-2 focus:ring-[#3F62C4]/15`
  - Tab đếm trạng thái (`StatusTabs`): Container `inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[14px]`, nút tab active `bg-white text-slate-900 shadow-sm rounded-md px-3 py-1.5`, badge số lượng `rounded-full px-1.5 text-[11px] font-semibold`.
  - Nút Xóa bộ lọc: `Button variant="ghost" size="md"` (cao `h-9`, `px-3.5 text-[13.5px] text-[#3B4C70] hover:bg-[#F2F6FC]`).
  - Nút Xuất Excel: `ExportButton` (dùng `Button variant="outline" size="md"`, cao `h-9`, viền `#BFD0F5`, chữ `#3452A8`).
- **Component dùng chung**:
  - `Toolbar`, `SearchInput`, `ExportButton`, `inputClass` (`src/components/PageKit.jsx`)
  - `StatusTabs` (`src/components/StatusTabs.jsx`)
  - `Button` (`src/components/Button.jsx`)

---

## 4. Dải Thống Kê (Stat Strip)
- **Quy tắc tuyệt đối**: **KHÔNG dùng các thẻ card đổ màu nền riêng rẽ**. Toàn bộ số liệu tóm tắt được đặt trong **1 dải trắng duy nhất chia ô bằng đường kẻ mảnh**.
- **Bố cục dải**:
  - Dải nằm sát viền dưới đầu khung, có đường kẻ dưới: `grid border-b border-slate-200 sm:grid-cols-2 xl:divide-x xl:divide-slate-200`.
  - Mỗi ô thống kê: `flex items-center gap-3 px-5 py-5` (hoặc `px-4 py-2.5` nếu compact).
  - Cấu trúc bên trong ô:
    1. Icon trong ô vuông bo góc: `h-10 w-10 shrink-0 grid place-items-center rounded-lg border border-slate-200 bg-white shadow-sm`.
    2. Nhãn thống kê: `text-[14px] font-medium text-slate-600` (có thể kèm chấm màu `dot`).
    3. Giá trị số: `text-[24px] font-semibold leading-tight tabular-nums text-slate-900` (kèm ghi chú phụ `text-[12px] text-slate-500` nếu có).
- **Component dùng chung**:
  - `StatStrip` (`src/components/PageKit.jsx`)

---

## 5. Bảng Dữ Liệu & Phân Trang (Table & Pagination)
- **Bố cục bảng**:
  - Khung bao: `overflow-x-auto rounded-xl border border-slate-200`.
  - Hàng tiêu đề cột (`thead`): Nền xám nhạt `bg-slate-50 border-b border-slate-200`, chữ nhỏ xám `text-[13px] font-semibold text-slate-600 px-4 py-3.5`.
  - Thân bảng (`tbody`): Cao thoáng, viền kẻ ngang `divide-y divide-slate-100 text-[14px] text-slate-800`. Mỗi ô `px-4 py-3.5`.
  - Hàng có thể click: `cursor-pointer hover:bg-slate-50/80 transition-colors`.
  - Hàng tổng cộng (`tfoot`): `border-t-2 border-slate-200 bg-slate-50 font-semibold text-slate-900 px-4 py-3.5 tabular-nums`.
  - Cột thao tác cuối hàng: Nút menu ba chấm "⋮" (`RowActions`).
- **Phân trang cuối bảng**:
  - Vị trí: Đặt ngay dưới chân bảng, phân cách bằng đường kẻ ngang `mt-2 border-t border-slate-200 pt-4 flex flex-wrap items-center justify-between gap-3 text-[14px] text-slate-600`.
  - Bên trái: Số trang và tổng số bản ghi (`Trang 1 / 5 • 32 bản ghi`).
  - Ở giữa: Nút chuyển trang vuông bo góc (`h-9 min-w-9 rounded-lg border border-slate-200 bg-white text-[14px]`).
  - Bên phải: Dropdown chọn số dòng mỗi trang (`7 / trang`, `10 / trang`, `20 / trang`).
- **Component dùng chung**:
  - `Table` với `variant="clean"` (`src/components/Table.jsx`)
  - `RowActions`, `Avatar`, `Person` (`src/components/TableKit.jsx`)
  - `Pagination` (`src/components/PageKit.jsx`)

---

## 6. Nhãn Trạng Thái Dùng Chung (Status Badge / Pill)
- **Component dùng chung**: `StatusBadge` (hoặc `StatusPill` từ `src/components/TableKit.jsx`).
- **Hình thức chuẩn**: MỘT kích thước đồng nhất `inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-medium`, có chấm tròn `h-1.5 w-1.5 shrink-0 rounded-full`.
- **Quy ước màu chuẩn theo nghiệp vụ**:
  | Màu | Tone | CSS Tailwind (Nền, Chữ & Chấm) | Ý nghĩa nghiệp vụ áp dụng |
  | :--- | :--- | :--- | :--- |
  | **Xanh lá** | `success` | `bg-emerald-50 text-emerald-700` (chấm: `bg-emerald-500`) | Tốt, Đang làm việc, Rảnh, Đúng giờ, Đã cấp, Đã duyệt |
  | **Vàng** | `warning` | `bg-amber-50 text-amber-700` (chấm: `bg-amber-500`) | Chờ duyệt, Cảnh báo, Nghỉ phép, Đi trễ / Về sớm, Thiếu giờ |
  | **Đỏ** | `error` / `danger` | `bg-rose-50 text-rose-700` (chấm: `bg-rose-500`) | Bận, Vắng mặt, Từ chối, Đã khóa, Lỗi cấu hình |
  | **Xám** | `neutral` / `gray` | `bg-slate-100 text-slate-700` (chấm: `bg-slate-400`) | Chưa có, Chưa đăng ký, Chưa diễn ra (Upcoming), Bản nháp |
  | **Xanh dương** | `info` / `blue` | `bg-blue-50 text-blue-700` (chấm: `bg-blue-500`) hoặc `#3F62C4` | Đang diễn ra (In-Progress), Thông tin, Hệ thống |

---

## 7. Quy Chuẩn Thông Số Kỹ Thuật (Tailwind Tokens)
- **Màu chủ đạo (Primary)**: `#3F62C4`, hover `#3452A8`, active `#2B448C`.
- **Viền focus bàn phím**: `focus-visible:ring-2 focus-visible:ring-[#4A6FD0] outline-none` (không để hiện viền đen trình duyệt khi click chuột).
- **Bo góc (Border Radius)**:
  - Khung trang chính (`PageCard`): `rounded-2xl` (16px)
  - Khung bảng, khung lọc (`Table`, `Alert`): `rounded-xl` (12px)
  - Nút bấm, ô nhập, dropdown, nút phân trang: `rounded-lg` (8px)
  - Nhóm tab công cụ (`StatusTabs`): vỏ ngoài `rounded-lg`, nút con bên trong `rounded-md` (6px)
  - Nhãn trạng thái (`StatusBadge`): `rounded-full` (9999px)
- **Cỡ chữ (Typography)**:
  - Tiêu đề trang: `text-[18px] font-semibold leading-tight text-slate-900`
  - Dòng mô tả trang: `text-[14px] text-slate-500`
  - Số thống kê dải tóm tắt: `text-[24px] font-semibold tabular-nums text-slate-900`
  - Nội dung bảng, ô nhập, nút bấm: `text-[13.5px]` hoặc `text-[14px]`
  - Tiêu đề cột bảng: `text-[13px] font-semibold text-slate-600`
  - Nhãn trạng thái, nhãn phụ: `text-[12px] font-medium`
- **Nút bấm (`Button`)**:
  - `size="md"`: `h-9 px-3.5 text-[13.5px]` (chuẩn cho thanh công cụ)
  - `size="lg"`: `h-10 px-4 text-[14px]` (nút tiêu đề / modal)
  - `size="sm"`: `h-8 px-3 text-[13px]` (nút nhỏ trong bảng)

---

## 8. Bảng Tổng Hợp Component Dùng Chung

| Thành phần UI | Tên Component | File nguồn | Mô tả sử dụng |
| :--- | :--- | :--- | :--- |
| **Khung trang** | `PageCard` | `src/components/PageKit.jsx` | Khung trắng bao quanh toàn bộ nội dung trang |
| **Đầu trang** | `PageHeader` | `src/components/PageKit.jsx` | Tiêu đề trang, mô tả, nút hành động, tab gạch chân |
| **Bộ chọn kỳ** | `PeriodControl` | `src/components/PageKit.jsx` | Bộ chọn hôm nay, tuần này, tháng này, tùy chọn ngày |
| **Dải thống kê** | `StatStrip` | `src/components/PageKit.jsx` | Dải ô thống kê phân cách bằng đường kẻ dọc |
| **Thanh công cụ** | `Toolbar` | `src/components/PageKit.jsx` | Hàng ngang chứa tìm kiếm, lọc, nút xóa, nút xuất |
| **Ô tìm kiếm** | `SearchInput` | `src/components/PageKit.jsx` | Ô tìm kiếm cao `h-9` có sẵn icon kính lúp |
| **Nút Xuất Excel** | `ExportButton` | `src/components/PageKit.jsx` | Nút xuất Excel viền xanh outline cao `h-9` |
| **Bộ chọn Dropdown** | `inputClass` | `src/components/PageKit.jsx` | Class chuẩn cho thẻ `<select>` và `<input>` cao `h-9` |
| **Tab đếm trạng thái** | `StatusTabs` | `src/components/StatusTabs.jsx` | Cụm tab lọc trạng thái có số đếm badge |
| **Bảng dữ liệu** | `Table` (`clean`) | `src/components/Table.jsx` | Bảng dữ liệu chuẩn header xám, thân thoáng |
| **Thao tác hàng** | `RowActions` | `src/components/TableKit.jsx` | Nút menu ba chấm "⋮" mở danh sách thao tác |
| **Nhãn trạng thái** | `StatusBadge` / `StatusPill` | `src/components/TableKit.jsx` | Nhãn trạng thái bo tròn kèm chấm màu theo chuẩn 5 tone |
| **Nút bấm** | `Button` | `src/components/Button.jsx` | Hệ thống nút chuẩn primary, secondary, outline, ghost |
| **Hộp thông báo** | `Alert` | `src/components/PageKit.jsx` | Banner thông báo thành công, lỗi, cảnh báo |
| **Phân trang** | `Pagination` | `src/components/PageKit.jsx` | Phân trang chuẩn với số bản ghi và chọn page size |
