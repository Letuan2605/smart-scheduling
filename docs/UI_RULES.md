# Quy Chuẩn Giao Diện Hệ Thống (UI Rules) - Chuẩn Duy Nhất

Tài liệu này xác lập quy chuẩn giao diện người dùng duy nhất, nhất quán cho toàn bộ các màn hình Manager của hệ thống Smart Scheduling.

---

## 0. Thứ Tự Khối Chuẩn Của Trang (Block Order)
Áp dụng cho mọi trang thuộc nhóm "Lịch và ca" và "Nhân sự" (Mẫu chuẩn đối chiếu: trang *Ca trực mở* và *Giờ làm*):
1. **Đầu khung (PageHeader)**: Tên trang (18px, đậm, slate-900) + 1 dòng mô tả ngắn (14px, slate-500) bên trái; nút hành động chính hoặc bộ chọn tuần/kỳ bên phải; đường kẻ ngang phân cách.
2. **Dải thống kê (StatStrip)**: Nằm **NGAY DƯỚI đầu khung** (qua prop `stats` của `PageCard`, nếu trang có thống kê).
3. **Hàng công cụ (Toolbar)**: Tab trạng thái có số đếm (`StatusTabs`) bên trái; ô tìm kiếm (`SearchInput`), các dropdown lọc danh mục (`inputClass`), nút "Xóa bộ lọc" bên phải.
4. **Bảng dữ liệu / Lưới ma trận**: Đặt trong khung viền bo (`rounded-xl border border-slate-200`). Nếu là bảng dạng lịch thì có hàng chú thích trạng thái đặt ngay trên đầu lưới.
5. **Phân trang (Pagination)**: Đặt ngay dưới chân bảng ("Hiển thị 1–5 trong 5 …", chọn kích thước "7 / trang").

---

## 1. Khung Trang (Page Container & Card)
- **Bố cục tổng thể**: Nền ứng dụng màu xám nhạt (`bg-slate-50`). Toàn bộ nội dung trang nằm gọn trong **duy nhất 1 khung trắng bo góc**.
- **Thông số Tailwind chuẩn**:
  - Khung bao: `rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden`
  - Đệm nội dung bên dưới đầu khung: `px-6 pb-4` (hoặc `p-6`)
- **Component dùng chung**: `PageCard` (`src/components/PageKit.jsx`)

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
- **Component dùng chung**: `PageHeader`, `PeriodControl`, `DateRangeInputs` (`src/components/PageKit.jsx`)

---

## 3. Thanh Công Cụ (Toolbar & Filters) - Bố Cục Chuẩn Duy Nhất
- **Quy tắc duy nhất & đồng nhất**: Toàn bộ các điều khiển lọc nằm trên **cùng 1 hàng**, **cùng chiều cao chuẩn `h-9` (36px)**, **cùng bán kính bo góc `rounded-lg`**. Chỉ xuống dòng khi màn hình hẹp.
- **Bố cục chuẩn duy nhất qua component `Toolbar`**:
  - **Trang CÓ tab trạng thái (`StatusTabs`)**:
    - **Bên trái**: Cụm tab đếm trạng thái `StatusTabs` (`tabs`).
    - **Bên phải**: Ô tìm kiếm `SearchInput` (rộng cố định `w-72` / `sm:w-72`) + các ô lọc dropdown (cùng chiều cao `h-9`, rộng chuẩn `w-44`, áp dụng class `${inputClass} w-44` trực tiếp, tuyệt đối không bọc thẻ `div` thừa) + nút "Xóa bộ lọc" (`Button variant="ghost" size="md"`) + nút hành động bổ trợ (nếu có).
  - **Trang KHÔNG có tab**:
    - **Bên trái**: Ô tìm kiếm `SearchInput` (`sm:w-72`) + các ô lọc dropdown (`h-9 w-44`) + nút "Xóa bộ lọc".
    - **Bên phải**: Nút thao tác/xuất dữ liệu (`ExportButton`, nút chuyển đổi chế độ xem, nút tính toán).
- **Chú giải (Legend) nếu có**: Nằm ở **một dòng riêng biệt ngay dưới hàng công cụ** (thông qua prop `legend` của `Toolbar` hoặc component `Legend`), trước khi đến bảng/lưới dữ liệu.
- **Bảng/Lưới**: Theo sau hàng công cụ/chú giải với khoảng cách trên đều nhau (`mt-2` hoặc phân cách sạch).
- **Thông số Tailwind chuẩn**:
  - Hàng chứa (`Toolbar`): `flex flex-wrap items-center justify-between gap-3 py-4`
  - Ô tìm kiếm (`SearchInput`): `h-9 w-full sm:w-72 rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-[13.5px] text-slate-900 focus:border-[#3F62C4] focus:ring-2 focus:ring-[#3F62C4]/15`
  - Ô chọn lọc (`inputClass` / `selectClass` / `FilterSelect`): `h-9 w-44 rounded-lg border border-slate-200 bg-white px-3 text-[13.5px] text-slate-800 focus:border-[#3F62C4] focus:ring-2 focus:ring-[#3F62C4]/15`
  - Tab đếm trạng thái (`StatusTabs`): Container `inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[14px]`, nút tab active `bg-white text-slate-900 shadow-sm rounded-md px-3 py-1.5`, badge số lượng `rounded-full px-1.5 text-[11px] font-semibold`.
  - Nút Xóa bộ lọc: `Button variant="ghost" size="md"` (cao `h-9`, `px-3.5 text-[13.5px] text-[#3B4C70] hover:bg-[#F2F6FC]`).
- **Component dùng chung**:
  - `Toolbar`, `SearchInput`, `Legend`, `ExportButton`, `inputClass`, `selectClass` (`src/components/PageKit.jsx`)
  - `FilterSelect` (`src/components/FilterSelect.jsx`), `StatusTabs` (`src/components/StatusTabs.jsx`), `Button` (`src/components/Button.jsx`)

---

## 4. Dải Thống Kê (Stat Strip)
- **Quy tắc tuyệt đối**: **KHÔNG dùng các thẻ card đổ màu nền riêng rẽ**. Toàn bộ số liệu tóm tắt được đặt trong **1 dải trắng duy nhất chia ô bằng đường kẻ mảnh** (`xl:divide-x xl:divide-slate-200`), đặt ngay dưới đầu khung.
- **Bố cục dải**:
  - Dải nằm sát viền dưới đầu khung: `grid border-b border-slate-200 sm:grid-cols-2 xl:divide-x xl:divide-slate-200`.
  - Mỗi ô thống kê: `flex items-center gap-3 px-5 py-5` (hoặc `px-4 py-2.5` nếu compact).
  - Cấu trúc bên trong ô:
    1. Icon trong ô vuông bo góc: `h-10 w-10 shrink-0 grid place-items-center rounded-lg border border-slate-200 bg-white shadow-sm`.
    2. Nhãn thống kê: `text-[14px] font-medium text-slate-600` (có thể kèm chấm màu `dot`).
    3. Giá trị số: `text-[24px] font-semibold leading-tight tabular-nums text-slate-900` (kèm ghi chú phụ `text-[12px] text-slate-500` nếu có).
- **Component dùng chung**: `StatStrip` (`src/components/PageKit.jsx`)

---

## 5. Bảng Dữ Liệu Tiêu Chuẩn (Standard Table & Pagination)
- **Bố cục bảng**: Khung bao `overflow-x-auto rounded-xl border border-slate-200`.
- **Hàng tiêu đề cột (`thead`)**: Nền xám nhạt `bg-slate-50 border-b border-slate-200`, chữ nhỏ xám `text-[13px] font-semibold text-slate-600 px-4 py-3.5`.
- **Thân bảng (`tbody`)**: Cao thoáng, viền kẻ ngang `divide-y divide-slate-100 text-[14px] text-slate-800`. Mỗi ô `px-4 py-3.5`.
- **Cột thao tác cuối hàng**: Nút menu ba chấm "⋮" (`RowActions`).
- **Phân trang cuối bảng**: Đặt ngay dưới chân bảng, phân cách bằng đường kẻ ngang `mt-2 border-t border-slate-200 pt-4 flex flex-wrap items-center justify-between gap-3 text-[14px] text-slate-600`. Cú pháp nhãn hiển thị: `"Hiển thị x–y trong z [đơn vị]"` (ví dụ: `"Hiển thị 1–7 trong 22 ca trực"`). Hỗ trợ chọn số dòng `[7, 10, 20] / trang`.
- **Component dùng chung**: `Table` với `variant="clean"`, `Pagination` (`src/components/PageKit.jsx`), `RowActions` (`src/components/TableKit.jsx`). Tệp `TablePagination.jsx` đóng vai trò cầu nối tái sử dụng `Pagination`.

---

## 6. Bảng Dạng Lịch (Ma trận theo ngày - WeekGrid)
Mọi bảng dạng lịch (ma trận theo ngày) trên toàn hệ thống phải dùng chung 1 mẫu chuẩn trích xuất từ tab "Bảng chấm công" (`src/components/WeekGrid.jsx`):
- **Khung lưới**: Viền bo tròn `rounded-xl border border-slate-200 bg-white`, cuộn ngang mượt mà trong khung bảng khi màn hình hẹp (`overflow-auto`).
- **Hàng chú thích trên bảng**: Đặt ngay mép trên bảng, gồm các chấm màu vuông bo nhỏ `h-2.5 w-2.5 rounded-sm` + tên trạng thái (`text-xs text-slate-600 border-b border-slate-100 px-4 py-2.5`).
- **Cột cố định (Sticky Left)**: Cột "Nhân viên" rộng cố định (`width: 200px`), ghim cố định ở bên trái (`sticky left-0 z-30`) khi cuộn ngang bảng.
- **Ô thông tin nhân viên**: Gồm tên đậm `text-[13px] font-medium text-[#141f33]` + dòng nhỏ `text-[11px] text-slate-400` hiển thị "Mã NV • Vai trò" (ví dụ: `NV001 • Cashier`). **Tuyệt đối KHÔNG dùng ảnh chân dung**.
- **Tiêu đề cột ngày 2 dòng**:
  - Dòng 1: Thứ trong tuần (`T2`, `T3`... `T7`, `CN`), cuối tuần (`T7`, `CN`) chữ màu đỏ `text-rose-500`.
  - Dòng 2: Ngày/tháng nhỏ màu xám nhạt (`19/10`).
  - Cột ngày "Hôm nay": Nền nhạt nổi bật `bg-[#EEF2FB]`.
- **Ô dữ liệu ca**: Ô bo góc `rounded-lg border`, nền nhạt theo trạng thái, viền mảnh dịu mắt, chữ nhỏ `text-[11.5px] font-semibold`.
- **Các cột tổng hợp bên phải**: Đặt ở cuối bảng (ví dụ: "Số ca", "Giờ làm" hoặc "Ca rảnh", "Ca bận"), phân cách bằng đường viền dọc `border-l border-slate-200`.
- **Component dùng chung**: `WeekGrid` (`src/components/WeekGrid.jsx`).

---

## 7. Quy Định Về Ảnh Đại Diện (Avatar)
- **Quy tắc tuyệt đối**: **CHỈ dùng vòng tròn chứa chữ cái đầu của tên** (như `NA`, `TB` ở trang Quản lý nhân viên bằng component `Avatar` từ `TableKit.jsx`).
- **KHÔNG dùng ảnh chân dung thật** ở bất kỳ bảng biểu, modal hay danh sách nào trên hệ thống.

---

## 8. Nhãn Trạng Thái Dùng Chung (Status Badge / Pill)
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

## 9. Bảng Tổng Hợp Component Dùng Chung

| Thành phần UI | Tên Component | File nguồn | Mô tả sử dụng |
| :--- | :--- | :--- | :--- |
| **Khung trang** | `PageCard` | `src/components/PageKit.jsx` | Khung trắng bao quanh toàn bộ nội dung trang |
| **Đầu trang** | `PageHeader` | `src/components/PageKit.jsx` | Tiêu đề trang, mô tả, nút hành động, tab gạch chân |
| **Bộ chọn kỳ** | `PeriodControl` | `src/components/PageKit.jsx` | Bộ chọn hôm nay, tuần này, tháng này, tùy chọn ngày |
| **Dải thống kê** | `StatStrip` | `src/components/PageKit.jsx` | Dải ô thống kê phân cách bằng đường kẻ dọc |
| **Thanh công cụ** | `Toolbar` | `src/components/PageKit.jsx` | Hàng ngang chứa tìm kiếm, lọc, nút xóa, nút xuất |
| **Ô tìm kiếm** | `SearchInput` | `src/components/PageKit.jsx` | Ô tìm kiếm cao `h-9` có sẵn icon kính lúp |
| **Bộ chọn Dropdown** | `inputClass` | `src/components/PageKit.jsx` | Class chuẩn cho thẻ `<select>` và `<input>` cao `h-9` |
| **Tab đếm trạng thái** | `StatusTabs` | `src/components/StatusTabs.jsx` | Cụm tab lọc trạng thái có số đếm badge |
| **Bảng dữ liệu** | `Table` (`clean`) | `src/components/Table.jsx` | Bảng dữ liệu chuẩn header xám, thân thoáng |
| **Bảng dạng lịch** | `WeekGrid` | `src/components/WeekGrid.jsx` | Bảng ma trận theo ngày trích xuất từ Chấm công |
| **Thao tác hàng** | `RowActions` | `src/components/TableKit.jsx` | Nút menu ba chấm "⋮" mở danh sách thao tác |
| **Ảnh đại diện chữ** | `Avatar` | `src/components/TableKit.jsx` | Vòng tròn chữ cái đầu (NA, TB), không dùng ảnh thật |
| **Nhãn trạng thái** | `StatusBadge` / `StatusPill` | `src/components/TableKit.jsx` | Nhãn trạng thái bo tròn kèm chấm màu theo chuẩn 5 tone |
| **Nút bấm** | `Button`, `ExportButton` | `src/components/Button.jsx`, `PageKit.jsx` | Hệ thống nút chuẩn primary, secondary, outline, ghost |
| **Phân trang** | `Pagination` | `src/components/PageKit.jsx` | Phân trang chuẩn với số bản ghi và chọn page size |


---

## 10. Quy Tắc Kiến Trúc Code & Tinh Gọn File (Code Organization Rules)

Nhằm giữ codebase sạch sẽ, dễ bảo trì và tra cứu nhanh, mọi màn hình chức năng của Manager phải tuân theo các quy tắc cấu trúc sau:

### 10.1. Số lượng file tối đa cho mỗi chức năng (~4 file)
Mỗi module chức năng chỉ bao gồm tối đa ~4 file chính:
1. **`[Tên]Page.jsx`**: Màn hình giao diện chính (giới hạn tối đa **$\le 300$ dòng**). Quản lý state, effect, gọi thẳng service.
2. **`[tên]Service.js`**: Tầng xử lý nghiệp vụ, giao tiếp trực tiếp với kho dữ liệu SSOT (`src/mocks/db.js`).
3. **`[Tên]Modals.jsx`** *(nếu có)*: Gộp toàn bộ hộp thoại chi tiết, thêm mới, điều chỉnh, lịch sử vào 1 file duy nhất.
4. **`[tên]Helpers.jsx` hoặc `.js`** *(nếu có)*: Gộp định nghĩa cột bảng, bộ chuyển đổi định dạng và hằng số danh mục.
5. **`export[Tên]Excel.js`** *(nếu có)*: Giữ riêng tiện ích xuất Excel nếu module có tính năng này.

> **Tuyệt đối KHÔNG tách vụn file**: Không tạo riêng từng file hook (`use...Data`), cột (`...Columns`), hằng số (`...Data`), component nhỏ (`...Item`, `...Badge`) nếu chúng chỉ được sử dụng tại đúng 1 màn hình.

### 10.2. Viết kiểu React đơn giản, trực diện
- Quản lý trạng thái (`useState`), tác vụ tải dữ liệu (`useEffect`) trực tiếp ngay tại file `Page`.
- Gọi hàm từ tầng service trực tiếp (ví dụ: `getAttendanceRecords`, `adjustAttendance`), không bọc qua các tầng hook trung gian không cần thiết.
- Tái sử dụng `usePagination` có sẵn từ `src/hooks/usePagination.js` để phân trang.

### 10.3. Xóa bỏ chuỗi re-export lòng vòng
- Hàm hoặc biến nào thuộc về Service thì được định nghĩa chuẩn tại Service đó.
- Nơi nào cần dùng (Page, Solver, Test) thì `import` trực tiếp từ Service gốc, **không re-export qua file shared trung gian**.
- Ví dụ: `isEmployeeAvailable` định nghĩa chuẩn tại `src/services/availabilityService.js`, các nơi khác import trực tiếp từ file này.

### 10.4. Tiêu chuẩn Comment & Ghi chú điều hướng
1. **Đầu mỗi file**: Phải có 1 block comment tiếng Việt ngắn gọn:
   - File này làm gì.
   - Thuộc tầng nào (Trang / Service / Helper / Modals).
   - Liên quan mã User Story nào (ví dụ: US09, US25, US26).
2. **Trong code Page**: Phân khu giao diện rõ ràng bằng các comment khối:
   - `{/* ===== CỤM BỘ LỌC VÀ TÌM KIẾM ===== */}`
   - `{/* ===== BẢNG DỮ LIỆU ===== */}`
   - `{/* ===== PHÂN TRANG ===== */}`
   - `{/* ===== HỘP THOẠI CHI TIẾT & ĐIỀU CHỈNH ===== */}`
3. **Hàm xử lý nghiệp vụ**: Có JSDoc 1-2 dòng giải thích ngắn gọn đầu vào, đầu ra và điều kiện nghiệp vụ.
