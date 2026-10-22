# BÁO CÁO ĐÁNH GIÁ VỊ TRÍ VÀ PHÂN LOẠI FILE (FILE PLACEMENT REPORT)

> **Dự án**: `smart-scheduling` (React Frontend - Hỗ trợ Demo & Sẵn sàng tích hợp Laravel REST API)  
> **Phạm vi kiểm tra**: Toàn bộ file trong `src/mocks/`, `src/utils/`, `src/services/`  
> **Nguyên tắc**: Chỉ đọc, không tự ý di chuyển hay sửa đổi file trong `src/`.  

---

## 1. BẢNG TỔNG HỢP TOÀN BỘ FILE

### 1.1. Thư mục `src/mocks/` (14 file)

| File | Số dòng | Làm gì (1 dòng) | Có đọc/ghi db.js hoặc localStorage không | Là hàm thuần (chỉ nhận tham số, trả kết quả) hay không | Sau này backend có làm việc này không (có/không) | Đang đặt đúng thư mục chưa | Nếu sai thì nên ở đâu |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| `src/mocks/attendanceRecon.js` | 20 | Mock adapter chuyển tiếp các hàm chấm công đối soát (`buildAttendance`, `adjustRecord`, `recordHistory`) từ `db.js`. | **Có** (đọc và ghi trực tiếp vào `db.js`) | **Không** (`adjustRecord` sửa đổi sổ cái chấm công; `buildAttendance` phụ thuộc state của `db.js`) | **Có** (Backend Laravel sẽ xử lý đối soát chấm công và API điều chỉnh) | **Đúng phạm vi mock** (nhưng là wrapper trung gian thừa) | Nên để `services/attendanceService.js` gọi thẳng `db.js` trong mock mode, xóa file này. |
| `src/mocks/dashboardStats.js` | 7 | Wrapper mỏng chuyển tiếp hàm `buildDashboard` sang `db.js`. | **Có** (đọc dữ liệu thống kê từ `db.js`) | **Không** (đọc state tổng hợp từ `db.js`) | **Có** (Backend Laravel cung cấp API `/api/dashboard/stats`) | **Đúng phạm vi mock** (nhưng là wrapper trung gian thừa) | Nên để `services/dashboardService.js` gọi thẳng `db.buildDashboard`, xóa file này. |
| `src/mocks/dateUtils.js` | 91 | Quản lý mốc thời gian giả lập demo (`getNow`, `setDemoNow`, `clearDemoNow`) và các tiện ích toán ngày (`startOfDay`, `mondayOf`, `addDays`, `toISO`). | **Có** đọc/ghi `localStorage` (key `smart_scheduling_demo_now`); **Không** đọc/ghi `db.js` | **Không** (`getNow`, `setDemoNow`, `clearDemoNow` phụ thuộc state bộ nhớ/storage; các hàm toán ngày là hàm thuần) | **Không** (Backend dùng thời gian máy chủ/Carbon; Frontend dùng tiện ích ngày để render/format) | **Chưa chuẩn** (đang chứa cả tiện ích ngày dùng chung lẫn demo timer) | Nên đặt ở `src/utils/dateUtils.js` (tiện ích thời gian dùng chung toàn app). |
| `src/mocks/db.js` | 1798 | Đóng vai trò Backend In-Memory & Database giả lập (Single Source of Truth) lưu trong localStorage (`SMART_SCHEDULING_DB_V1`), quản lý nhân viên, lịch, chấm công, nghỉ phép, đổi ca, ca mở và Pub/Sub. | **Có** (đọc và ghi trực tiếp vào `localStorage`) | **Không** (chứa logic lưu trữ, state mutation và pub/sub side-effects) | **Có** (Toàn bộ logic này sẽ chuyển sang MySQL và Laravel REST API Controllers/Models/Policies) | **Đúng** (đây là mock database hạt nhân của hệ thống) | `src/mocks/db.js` |
| `src/mocks/index.js` | 14 | Cung cấp hàm `mockLogin(email)` trả về token JWT giả và thông tin người dùng theo email. | **Không** | **Có** (nhận email, trả về object token + user cố định) | **Có** (Backend Laravel Sanctum/JWT xử lý `/api/login`) | **Đúng** | `src/mocks/index.js` (hoặc đổi tên thành `src/mocks/authMock.js`) |
| `src/mocks/initialData.js` | 404 | Khai báo dữ liệu hạt giống ban đầu (seed data) cho `db.js`: nhân viên, ca mẫu, cấu hình ca, đơn đổi ca, nghỉ phép và ca trực mở. | **Không** đọc/ghi storage (chỉ khai báo dữ liệu mẫu và hàm sinh dữ liệu theo ngày) | **Có** (các hàm `buildInitialLeaveRequests`, `buildInitialExchangeRequests` nhận mốc ngày và trả về mảng dữ liệu mới) | **Có** (tương đương với các Database Seeders trong Laravel: `DatabaseSeeder.php`) | **Đúng** | `src/mocks/initialData.js` (hoặc `src/mocks/seedData.js`) |
| `src/mocks/leaveMockData.js` | 78 | Mock adapter chuyển tiếp dữ liệu đơn nghỉ phép vào `db.js` (`getLeaveRequests`, `saveLeaveRequests`) và gợi ý người thay thế. | **Có** (đọc/ghi thông qua `db.js`) | **Không** (đọc/ghi state của `db.js`) | **Có** (Backend Laravel quản lý `LeaveRequestController`) | **Đúng phạm vi mock** | Giữ trong `mocks/`, chuẩn hóa tên thành `src/mocks/leaveMock.js`. |
| `src/mocks/openShiftMock.js` | 14 | Mock adapter chuyển tiếp đọc/ghi ca trực mở (`getOpenShifts`, `saveOpenShifts`) vào `db.js`. | **Có** (đọc/ghi thông qua `db.js`) | **Không** (đọc/ghi state của `db.js`) | **Có** (Backend Laravel quản lý `OpenShiftController`) | **Đúng phạm vi mock** (nhưng rất ngắn, 14 dòng) | Giữ trong `mocks/` với tên `src/mocks/openShiftMock.js` hoặc gộp thẳng vào service. |
| `src/mocks/payroll.js` | 81 | Tính toán bảng lương nhân viên (`computePayroll`, `computeTotals`, `computeEmployeeDetail`) từ dữ liệu của `db.js`. | **Có** (đọc và cập nhật lương nhân viên trong `db.js`) | **Không** (đọc dữ liệu từ state mutable của `db.js`) | **Có** (Backend Laravel tính toán và lưu bảng lương) | **Đúng phạm vi mock** | Đổi tên thành `src/mocks/payrollMock.js` để đồng bộ. |
| `src/mocks/reports.js` | 311 | Tổng hợp dữ liệu từ `db.js`, `workHours`, `payroll` thành các cấu trúc bảng báo cáo Excel (phân công ca, chấm công, giờ làm, lương). | **Có** gián tiếp (thông qua các module mock đọc từ `db.js`) | **Không** (đọc dữ liệu từ các store có trạng thái thay đổi) | **Có** (Backend Laravel xuất file báo cáo hoặc cung cấp API tổng hợp báo cáo) | **Đúng phạm vi mock** | Đổi tên thành `src/mocks/reportMock.js`. |
| `src/mocks/scheduleMockData.js` | 464 | Quản lý lịch phân công tuần, kho ca mẫu (templates), nhân viên, ràng buộc xếp lịch và lưu/đọc vào `db.js`. | **Có** (đọc và ghi lịch phân công vào `db.js`) | **Không** (thay đổi state và nạp dữ liệu từ `db.js`) | **Có** (Backend Laravel + Python OR-Tools giải thuật xếp lịch và lưu DB) | **Đúng phạm vi mock** | Đổi tên thành `src/mocks/scheduleMock.js`. |
| `src/mocks/shiftConfigMock.js` | 10 | Mock wrapper 10 dòng chuyển tiếp đọc/ghi cấu hình ca (`getShiftConfig`, `saveShiftConfig`) vào `db.js`. | **Có** (đọc/ghi thông qua `db.js`) | **Không** (đọc/ghi state của `db.js`) | **Có** (Backend Laravel quản lý bảng `shift_configs`) | **Đúng phạm vi mock** | `src/mocks/shiftConfigMock.js` |
| `src/mocks/shiftExchangeMockData.js` | 385 | Quản lý dữ liệu đổi ca (US 2.13), tạo/hủy/phê duyệt đơn đổi ca, kiểm tra ràng buộc nghiệp vụ và đồng bộ lịch + chấm công sang `db.js`. | **Có** (đọc và ghi trực tiếp vào `db.js`) | **Không** (ghi state, đồng bộ lịch/chấm công, pub/sub) | **Có** (Backend Laravel xử lý nghiệp vụ đổi ca) | **Đúng phạm vi mock** | Đổi tên thành `src/mocks/shiftExchangeMock.js`. |
| `src/mocks/workHours.js` | 53 | Mock adapter tính toán giờ làm chi tiết và tổng hợp (thời lượng ca, giờ làm thực tế, đi muộn, về sớm) đọc từ `db.js`. | **Có** (gọi các hàm tính toán của `db.js`) | **Không** (phụ thuộc state chấm công trong `db.js`) | **Có** (Backend Laravel tính toán giờ công) | **Đúng phạm vi mock** | Đổi tên thành `src/mocks/workHoursMock.js`. |

---

### 1.2. Thư mục `src/utils/` (4 file)

| File | Số dòng | Làm gì (1 dòng) | Có đọc/ghi db.js hoặc localStorage không | Là hàm thuần (chỉ nhận tham số, trả kết quả) hay không | Sau này backend có làm việc này không (có/không) | Đang đặt đúng thư mục chưa | Nếu sai thì nên ở đâu |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| `src/utils/exportExcel.js` | 55 | Hàm tiện ích Client-side dùng thư viện `xlsx` để chuyển mảng dữ liệu thành file `.xlsx` và kích hoạt tải xuống trình duyệt. | **Không** | **Có** (nhận `{ columns, rows, filename, sheetName }`, xuất file, không chạm state) | **Không** (đây là tiện ích tải file client-side trên UI; UI vẫn cần tải dữ liệu bảng ra Excel) | **Đúng** | `src/utils/exportExcel.js` |
| `src/utils/format.js` | 32 | Tiện ích định dạng hiển thị tiền tệ (VND), số giờ, định dạng ngày tháng hiển thị trên giao diện người dùng. | **Không** | **Có** (nhận số/chuỗi, trả về chuỗi đã format) | **Không** (định dạng hiển thị trên UI là trách nhiệm của Frontend) | **Đúng** | `src/utils/format.js` |
| `src/utils/openShiftRules.js` | 133 | Tập hợp quy tắc nghiệp vụ và validate Ca trực mở (trạng thái động `open/filled/closed/cancelled`, quyền sửa/hủy, validate nhận ca, kiểm tra trùng ca/Role_Tag). | **Không** | **Có** (toàn bộ là pure functions nhận object và trả về boolean, string lỗi hoặc object rule) | **Có** (Backend Laravel sẽ có Request Validation/Policy tương đương; nhưng Frontend vẫn giữ file này để validate ngay tại UI) | **Đúng** | `src/utils/openShiftRules.js` |
| `src/utils/shiftExchangeMockData.js` | 3 | File shim 3 dòng re-export 100% từ `src/mocks/shiftExchangeMockData.js` để giữ tương thích ngược. | **Gián tiếp** qua module được re-export | **Không** (là module re-export dữ liệu mock) | **Không** | **Sai hoàn toàn** (dữ liệu mock đặt nhầm vào `utils/`) | File thừa tạm thời; sau khi chuẩn hóa import xong thì xóa hoặc chuyển vào `_to_delete/`. |

---

### 1.3. Thư mục `src/services/` (17 file)

| File | Số dòng | Làm gì (1 dòng) | Có đọc/ghi db.js hoặc localStorage không | Là hàm thuần (chỉ nhận tham số, trả kết quả) hay không | Sau này backend có làm việc này không (có/không) | Đang đặt đúng thư mục chưa | Nếu sai thì nên ở đâu |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| `src/services/assistantService.js` | 207 | Tích hợp Trợ lý AI và giải thuật OR-Tools (xếp lịch tự động, giải thích xung đột, gợi ý ca tối ưu), giao tiếp qua `httpClient` hoặc mock phản hồi. | **Không** trực tiếp (gọi API qua `httpClient` hoặc mock nội bộ) | **Không** (bất đồng bộ, phụ thuộc mạng/mock) | **Có** (Backend Laravel + Python OR-Tools + LLM API xử lý) | **Đúng** | `src/services/assistantService.js` |
| `src/services/attendanceService.js` | 45 | Cung cấp API lấy danh sách chấm công, điều chỉnh chấm công, xem lịch sử chấm công qua `attendanceRecon` (mock) hoặc `httpClient` (`/attendance`). | **Có** (trong mock mode gọi qua `attendanceRecon.js` để đọc/ghi `db.js`) | **Không** (bất đồng bộ, thay đổi dữ liệu chấm công) | **Có** (Backend Laravel cung cấp REST API chấm công) | **Đúng** | `src/services/attendanceService.js` |
| `src/services/authService.js` | 12 | Service xác thực người dùng, gọi `/auth/login` qua `httpClient` hoặc gọi mock `mockLogin`. | **Không** | **Không** (bất đồng bộ API call) | **Có** (Backend Laravel Sanctum/JWT) | **Đúng** | `src/services/authService.js` |
| `src/services/availabilityService.js` | 8 | Service gửi đăng ký lịch rảnh/bận của nhân viên (FR04) qua `httpClient.get("/availability")`. | **Không** | **Không** (bất đồng bộ API call) | **Có** (Backend Laravel quản lý `AvailabilityController`) | **Đúng** | `src/services/availabilityService.js` |
| `src/services/dashboardService.js` | 17 | Service lấy dữ liệu thống kê tổng quan Dashboard và đăng ký lắng nghe thay đổi qua `dbSubscribe`. | **Có** (trong mock mode gọi `dashboardStats` và `db.subscribe`) | **Không** (đọc dữ liệu từ state mutable của `db.js`) | **Có** (Backend API `/api/dashboard/stats`) | **Đúng** | `src/services/dashboardService.js` |
| `src/services/employeeService.js` | 65 | Service CRUD nhân viên (thêm, cập nhật, lấy danh sách, tìm theo ID) và đăng ký lắng nghe thay đổi. | **Có** (trong mock mode gọi `dbGetEmployees`, `dbAddEmployee`, `dbUpdateEmployee`, `dbSubscribe`) | **Không** (bất đồng bộ, ghi state) | **Có** (Backend Laravel Resource Controller `/api/employees`) | **Đúng** | `src/services/employeeService.js` |
| `src/services/httpClient.js` | 28 | Khởi tạo Axios instance đính kèm baseURL (`VITE_API_URL`), tự động gắn Bearer JWT Token từ `localStorage` và bắt lỗi 401. | **Có** đọc `localStorage` (lấy token người dùng); **Không** đọc/ghi `db.js` | **Không** (Axios client có state và interceptors) | **Không** (Frontend HTTP client dùng để kết nối Backend) | **Đúng** | `src/services/httpClient.js` (hoặc `src/services/api.js`) |
| `src/services/leaveService.js` | 340 | Service xử lý toàn bộ luồng nghỉ phép: tạo đơn, duyệt đơn, tìm người thay thế bằng AI, đồng bộ lịch, đồng bộ chấm công on-leave (không absent), tạo Ca trực mở. | **Có** (đọc/ghi thông qua `leaveMockData.js`, `openShiftMock.js` và trực tiếp `db.js`) | **Không** (chứa toàn bộ logic nghiệp vụ nghỉ phép) | **Có** (Backend Laravel quản lý `LeaveController`) | **Đúng** | `src/services/leaveService.js` |
| `src/services/notificationService.js` | 7 | Service lấy thông báo in-app cho người dùng qua `httpClient.get("/notifications")`. | **Không** | **Không** (bất đồng bộ API call) | **Có** (Backend Laravel Notification API / Pusher) | **Đúng** | `src/services/notificationService.js` |
| `src/services/openShiftService.js` | 131 | Service quản lý Ca trực mở: lấy danh sách, tạo ca, hủy ca, nhân viên nhận ca, kiểm tra trùng ca/Role_Tag, đồng bộ chấm công và ghi nhận tiền thưởng khuyến khích. | **Có** (đọc/ghi `openShiftMock.js`, gọi `syncAttendanceOpenShiftClaim`, `subscribe` trong `db.js`) | **Không** (thay đổi trạng thái ca và chấm công) | **Có** (Backend Laravel `OpenShiftController`) | **Đúng** | `src/services/openShiftService.js` |
| `src/services/payrollService.js` | 77 | Service tính toán bảng lương kỳ làm việc, danh sách ca làm, chu kỳ lương và chốt lương qua mock `payroll.js` và `workHours.js`. | **Có** (thông qua `mocks/payroll.js` và `mocks/workHours.js`) | **Không** (tính toán dựa trên dữ liệu động) | **Có** (Backend Laravel tính toán bảng lương) | **Đúng** | `src/services/payrollService.js` |
| `src/services/replacementService.js` | 47 | Service gợi ý nhân viên làm thay bằng thuật toán/AI (US18 / FR08), lọc ràng buộc và chấm điểm ứng viên. | **Không** trực tiếp (gọi `apiFetch` từ `assistantService`) | **Không** (bất đồng bộ) | **Có** (Backend Laravel + AI Service đề xuất người làm thay) | **Đúng** | `src/services/replacementService.js` |
| `src/services/reportService.js` | 25 | Service xuất báo cáo tổng quan và chi tiết theo mẫu, gọi qua `mocks/reports.js` hoặc API `/reports`. | **Không** trực tiếp (gọi qua `mocks/reports.js`) | **Không** (bất đồng bộ) | **Có** (Backend Laravel xuất dữ liệu báo cáo) | **Đúng** | `src/services/reportService.js` |
| `src/services/scheduleService.js` | 78 | Service quản lý lịch tuần (lưu lịch, lấy lịch đã áp dụng, cấu hình tuần, đăng ký lắng nghe thay đổi lịch) kết nối UI với `scheduleMockData.js` và `db.js`. | **Có** (thông qua `mocks/scheduleMockData.js` và `mocks/db.js`) | **Không** (lưu lịch, nạp lịch, pub/sub) | **Có** (Backend Laravel lưu trữ và quản lý phiên bản lịch) | **Đúng** | `src/services/scheduleService.js` |
| `src/services/shiftConfigService.js` | 16 | Service quản lý cấu hình các ca làm việc (ca Sáng, Chiều, Tối, giờ bắt đầu/kết thúc), kết nối qua `mocks/shiftConfigMock.js` hoặc API `/shift-config`. | **Không** trực tiếp (gọi qua `shiftConfigMock.js`) | **Không** (bất đồng bộ) | **Có** (Backend Laravel lưu bảng cấu hình ca trong DB) | **Đúng** | `src/services/shiftConfigService.js` |
| `src/services/shiftExchangeService.js` | 76 | Service xử lý yêu cầu đổi ca làm việc (lấy danh sách đơn, nhân viên tạo/hủy/phản hồi, quản lý duyệt/từ chối, đăng ký lắng nghe thay đổi). | **Có** (thông qua `mocks/shiftExchangeMockData.js` và `mocks/db.js`) | **Không** (thao tác đổi ca, pub/sub) | **Có** (Backend Laravel quản lý `ShiftExchangeController`) | **Đúng** | `src/services/shiftExchangeService.js` |
| `src/services/workHoursService.js` | 35 | Service lấy tổng hợp và chi tiết giờ làm việc của nhân viên, tra cứu nhân viên theo ID và đăng ký lắng nghe thay đổi. | **Có** (thông qua `mocks/workHours.js` và `mocks/db.js`) | **Không** (đọc dữ liệu tính toán từ `db.js`) | **Có** (Backend Laravel tính toán và tổng hợp giờ làm) | **Đúng** | `src/services/workHoursService.js` |

---

## 2. PHÂN TÍCH CÁC FILE ĐẶC BIỆT

### 2.1. File `src/mocks/dateUtils.js`
- **Chứa những gì**:
  - Hằng số `STORAGE_KEY_DEMO_NOW = "smart_scheduling_demo_now"`.
  - Biến bộ nhớ `inMemoryDemoNow`.
  - Hàm `getNow()`: Lấy mốc thời gian hiện tại của hệ thống. **CÓ `getNow()`**. Hàm ưu tiên: `inMemoryDemoNow` $\rightarrow$ `localStorage.getItem(STORAGE_KEY_DEMO_NOW)` $\rightarrow$ fallback `new Date()`.
  - Hàm `setDemoNow(isoOrDate)`: Cho phép cố định ngày giờ hệ thống phục vụ kịch bản demo và chạy kiểm thử tự động. Ghi vào biến bộ nhớ và `localStorage`.
  - Hàm `clearDemoNow()`: Xóa mốc thời gian giả lập, đưa hệ thống trở lại thời gian thực của máy tính.
  - Các hàm tính toán ngày chuẩn hóa: `startOfDay(d)`, `mondayOf(d)`, `addDays(d, n)`, `toISO(d)`.
- **Đánh giá vị trí**: Hiện tại đang đặt ở `src/mocks/dateUtils.js`. Tuy nhiên, các hàm toán ngày (`startOfDay`, `mondayOf`, `addDays`, `toISO`) là các hàm tiện ích thuần được dùng xuyên suốt cả ở mock data, rules lẫn giao diện. Việc đặt trong `mocks/` khiến các file utils/services phải import ngược vào `mocks/`. Vị trí chuẩn nhất nên là **`src/utils/dateUtils.js`**.

### 2.2. File `src/utils/openShiftRules.js`
- **Chứa những gì**:
  - Hằng số `ROLES`, `MAX_NEEDED`, `MAX_NOTE`.
  - Tiện ích xử lý chuỗi ngày giờ: `toISO`, `parseISO`, `todayISO`, `addDaysISO`, `fmtDate`, `weekdayOf`, `dayLabel`, `startOf`, `overlaps`.
  - Kiểm tra người nhận ca: `isClaimedBy`, `approvedOf`.
  - Xác định trạng thái động của ca trực mở: `statusOf(shift, now)` (suy ra `open`, `filled`, `closed`, `cancelled` từ số người nhận và mốc giờ).
  - Kiểm tra quyền sửa/hủy: `getEditRule`, `getCancelRule`.
  - Kiểm tra hợp lệ dữ liệu: `validateOpenShift(params, shifts, now)`.
  - Kiểm tra điều kiện nhân viên nhận ca: `validateClaim(shift, employee, shifts, official, now)` và `isEligible(...)`.
- **Đặc tính**: Hoàn toàn là **HÀM THUẦN** (Pure Functions). Không đọc/ghi `db.js`, không đọc/ghi `localStorage`. Mốc thời gian được truyền qua tham số mặc định `now = getNow()`.
- **Đánh giá vị trí**: Đang đặt ở `src/utils/openShiftRules.js` là **hoàn toàn chính xác**, đóng vai trò bộ quy tắc miền (Domain Rules / Business Logic) dùng chung cho cả Form giao diện lẫn Service.

### 2.3. File `src/utils/shiftExchangeMockData.js`
- **Chứa những gì**: Đúng 3 dòng mã:
  ```javascript
  // Re-export từ src/mocks/shiftExchangeMockData.js để tương thích ngược hoàn toàn
  export * from "../mocks/shiftExchangeMockData";
  ```
- **Đánh giá vị trí**: **SAI HOÀN TOÀN**. Thư mục `src/utils/` chỉ dành cho các hàm tiện ích thuần (helpers/formatters). File này chứa chữ `MockData` và re-export mock state. Nó chỉ tồn tại như một file "cầu nối" (shim) tạm thời khi chuyển đổi từ Giai đoạn 1 sang Giai đoạn 2 để tránh làm gãy các file cũ. Khi toàn bộ mã đã chuyển qua `src/services/shiftExchangeService.js`, file này là file thừa, cần được chuyển vào `_to_delete/` hoặc xóa bỏ.

### 2.4. File `src/mocks/attendanceRecon.js`
- **Chứa những gì**: 20 dòng mã re-export và wrap các hàm từ `db.js`:
  - `export { STATUSES };`
  - `export function buildAttendance(params) { return dbBuildAttendance(params); }`
  - `export function adjustRecord(id, payload) { return adjustAttendance(id, payload); }`
  - `export const recordHistory = (id) => getShiftHistory(id);`
- **Đánh giá vị trí**: Đặt trong `src/mocks/` là đúng phạm vi mock, nhưng đây là một file **wrapper thừa không cần thiết**. File `attendanceService.js` hoàn toàn có thể gọi trực tiếp `db.buildAttendance`, `db.adjustAttendance`, `db.getShiftHistory` mà không cần qua tầng trung gian này.

### 2.5. File `src/mocks/dashboardStats.js`
- **Chứa những gì**: Đúng 7 dòng mã:
  ```javascript
  // Dữ liệu cho US24 - Dashboard quản lý.
  // Mọi số liệu đều tính ĐỘNG từ sổ cái chung src/mocks/db.js.
  import { buildDashboard as dbBuildDashboard } from "./db";

  export function buildDashboard(params) {
    return dbBuildDashboard(params);
  }
  ```
- **Đánh giá vị trí**: Tương tự như `attendanceRecon.js`, đây là một file **wrapper thừa**. `dashboardService.js` có thể gọi trực tiếp `db.buildDashboard` trong chế độ mock.

---

## 3. ĐỀ XUẤT ĐẶT TÊN THỐNG NHẤT & CƠ CẤU THƯ MỤC `src/mocks/`

### 3.1. Hiện trạng bất cập trong việc đặt tên
Hiện tại các file trong `src/mocks/` đang bị đặt tên không nhất quán theo 3 trường phái:
1. **Dùng hậu tố `MockData`**: `leaveMockData.js`, `scheduleMockData.js`, `shiftExchangeMockData.js`.
2. **Dùng hậu tố `Mock`**: `openShiftMock.js`, `shiftConfigMock.js`.
3. **Không có hậu tố (đặt tên như service hoặc tên miền)**: `payroll.js`, `reports.js`, `workHours.js`, `attendanceRecon.js`, `dashboardStats.js`, `initialData.js`, `dateUtils.js`, `index.js`.

Sự không nhất quán này dẫn đến việc lập trình viên khó phân biệt được file nào là tiện ích, file nào là mock store, file nào là seed data.

### 3.2. Đề xuất quy ước đặt tên thống nhất
Chuẩn hóa toàn bộ file trong `src/mocks/` theo mô hình ánh xạ 1-1 với `src/services/` bằng hậu tố **`*Mock.js`**:

| Tên hiện tại | Tên đề xuất mới | Service tương ứng | Vai trò |
| :--- | :--- | :--- | :--- |
| `leaveMockData.js` | `leaveMock.js` | `leaveService.js` | Mock adapter cho đơn nghỉ phép |
| `scheduleMockData.js` | `scheduleMock.js` | `scheduleService.js` | Mock adapter cho xếp lịch tuần & ca mẫu |
| `shiftExchangeMockData.js` | `shiftExchangeMock.js` | `shiftExchangeService.js` | Mock adapter cho đổi ca làm việc |
| `openShiftMock.js` | `openShiftMock.js` (giữ nguyên) | `openShiftService.js` | Mock adapter cho ca trực mở |
| `shiftConfigMock.js` | `shiftConfigMock.js` (giữ nguyên) | `shiftConfigService.js` | Mock adapter cho cấu hình ca |
| `payroll.js` | `payrollMock.js` | `payrollService.js` | Mock tính toán lương |
| `reports.js` | `reportMock.js` | `reportService.js` | Mock xuất dữ liệu báo cáo |
| `workHours.js` | `workHoursMock.js` | `workHoursService.js` | Mock tính toán giờ làm chi tiết |
| `attendanceRecon.js` | `attendanceMock.js` | `attendanceService.js` | Mock đối soát chấm công |
| `dashboardStats.js` | `dashboardMock.js` | `dashboardService.js` | Mock số liệu dashboard |
| `index.js` | `authMock.js` | `authService.js` | Mock đăng nhập & token |
| `db.js` | `db.js` (hoặc `mockDb.js`) | Lõi lưu trữ In-Memory | Cơ sở dữ liệu giả lập hạt nhân |
| `initialData.js` | `initialData.js` (hoặc `seedData.js`) | Lõi dữ liệu ban đầu | Dữ liệu khởi tạo seed |
| `dateUtils.js` | Di chuyển sang `src/utils/dateUtils.js` | - | Tiện ích ngày dùng chung toàn hệ thống |

---

### 3.3. Có nên chia thư mục con trong `src/mocks/` không?

#### Đánh giá hai phương án:
1. **Phương án A: Chia thư mục con** (ví dụ: `mocks/core/`, `mocks/modules/`, `mocks/data/`):
   - *Ưu điểm*: Phân tách tầng dữ liệu hạt giống và tầng adapter.
   - *Nhược điểm*:
     - Số lượng file trong `mocks/` chỉ có 14 file, không quá lớn để cần phân tầng sâu.
     - Khi chia thư mục con, các đường dẫn import sẽ bị dài dòng và phức tạp (`../../mocks/core/db.js`, `../../mocks/modules/scheduleMock.js`).
     - Tăng nguy cơ gãy import vòng (circular dependency) giữa `db.js` và các modules.
     - Quan trọng nhất: Thư mục `mocks/` chỉ là **giải pháp tạm thời** phục vụ demo cho đồ án trước khi thay thế bằng Laravel REST API. Việc chia thư mục quá chi tiết sẽ làm tăng chi phí bảo trì và dọn dẹp khi gỡ bỏ mock.

2. **Phương án B: Giữ thư mục phẳng (Flat structure) nhưng quy hoạch tên rõ ràng (KHUYẾN NGHỊ)**:
   - Giữ nguyên cấu trúc thư mục phẳng `src/mocks/`.
   - Phân biệt vai trò bằng tên file:
     - **Lõi In-Memory & Seed**: `db.js`, `initialData.js` (hoặc `seedData.js`).
     - **Domain Mocks (tương ứng 1-1 với services)**: Đều có đuôi `*Mock.js`.
   - Di chuyển các file không phải mock ra đúng vị trí:
     - Chuyển `dateUtils.js` sang `src/utils/dateUtils.js`.
     - Xóa bỏ file thừa `src/utils/shiftExchangeMockData.js`.

> **KẾT LUẬN & KIẾN NGHỊ**:  
> **KHÔNG NÊN chia thư mục con trong `src/mocks/`**. Nên giữ thư mục phẳng, chỉ cần đổi tên thống nhất đuôi `*Mock.js` và chuyển `dateUtils.js` sang `src/utils/dateUtils.js`.

---

> [!NOTE]
> Báo cáo này hoàn toàn là phân tích và đề xuất kiến trúc (Chỉ đọc, chưa sửa/chuyển bất kỳ file nào theo đúng yêu cầu).
