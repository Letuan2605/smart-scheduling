# 🌟 Smart Scheduling — Hệ Thống Xếp Lịch & Quản Lý Ca Làm Việc Thông Minh

<p align="center">
  <img src="https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/calendar-days.svg" width="90" height="90" alt="Smart Scheduling Logo" />
</p>

<p align="center">
  <b>Giải pháp toàn diện tối ưu hóa điều phối nhân sự, tự động lập lịch bằng Google OR-Tools và gợi ý thông minh với Google Gemini AI</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8.3-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/TailwindCSS-4.3-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Laravel-12.0-FF2D20?style=for-the-badge&logo=laravel&logoColor=white" alt="Laravel 12" />
  <img src="https://img.shields.io/badge/PHP-8.2+-777BB4?style=for-the-badge&logo=php&logoColor=white" alt="PHP 8.2+" />
  <img src="https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python 3.10+" />
  <img src="https://img.shields.io/badge/Google_OR--Tools-9.9-4285F4?style=for-the-badge&logo=google&logoColor=white" alt="Google OR-Tools" />
  <img src="https://img.shields.io/badge/Google_Gemini-AI-orange?style=for-the-badge&logo=google&logoColor=white" alt="Google Gemini AI" />
  <img src="https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL 8.0" />
</p>

---

## 📑 Mục Lục

1. [Giới Thiệu Dự Án](#-giới-thiệu-dự-án)
2. [Tính Năng Nổi Bật](#-tính-năng-nổi-bật)
   - [Dành cho Quản lý (Manager)](#1-cổng-quản-lý-manager)
   - [Dành cho Nhân viên (Staff)](#2-cổng-nhân-viên-staff)
3. [Kiến Trúc Hệ Thống & Sơ Đồ Luồng](#-kiến-trúc-hệ-thống--sơ-đồ-luồng)
4. [Công Nghệ Sử Dụng](#-công-nghệ-sử-dụng)
5. [Cấu Trúc Thư Mục Dự Án](#-cấu-trúc-thư-mục-dự-án)
6. [Yêu Cầu Môi Trường](#-yêu-cầu-môi-trường)
7. [Hướng Dẫn Cài Đặt Chi Tiết](#-hướng-dẫn-cài-đặt-chi-tiết)
   - [Bước 1: Cấu hình Cơ sở dữ liệu MySQL](#bước-1-cấu-hình-cơ-sở-dữ-liệu-mysql)
   - [Bước 2: Cài đặt Backend Laravel](#bước-2-cài-đặt-backend-laravel)
   - [Bước 3: Cài đặt Python Scheduling Service (OR-Tools)](#bước-3-cài-đặt-python-scheduling-service-or-tools)
   - [Bước 4: Cài đặt Frontend React (Vite)](#bước-4-cài-đặt-frontend-react-vite)
8. [Hướng Dẫn Khởi Động Toàn Bộ Hệ Thống (Windows)](#-hướng-dẫn-khởi-động-toàn-bộ-hệ-thống-windows)
9. [Tài Khoản Đăng Nhập Mẫu](#-tài-khoản-đăng-nhập-mẫu)
10. [Các Lỗi Thường Gặp & Cách Khắc Phục](#-các-lỗi-thường-gặp--cách-khắc-phục)
11. [Thông Tin Nhóm Phát Triển](#-thông-tin-nhóm-phát-triển)

---

## 📖 Giới Thiệu Dự Án

**Smart Scheduling** là hệ thống quản lý ca trực và tự động lập lịch làm việc thông minh dành cho các doanh nghiệp dịch vụ, chuỗi F&B, bán lẻ và nhà hàng có nhu cầu phân ca phức tạp. 

Mục tiêu cốt lõi của dự án:
- **Tự động hóa hoàn toàn bài toán phân ca tuần**: Ứng dụng mô hình toán học giải quyết bài toán thoả mãn ràng buộc (Constraint Programming - CP-SAT) thông qua **Google OR-Tools**, tối ưu hóa việc phân chia ca công bằng, không quá giờ quy định, và đúng vai trò chuyên môn.
- **Trợ lý nhân sự thông minh**: Tích hợp **Google Gemini AI** nhằm phân tích ngữ cảnh, đối soát rảnh/bận và đề xuất nhân viên thay thế tức thời khi phát sinh đơn xin nghỉ đột xuất.
- **Minh bạch và liền mạch**: Cung cấp cổng riêng biệt cho Quản lý (Manager) và Nhân viên (Staff), đồng bộ hóa lịch theo thời gian thực và hỗ trợ quy trình đổi ca, ca mở và chấm công GPS chính xác.

---

## ✨ Tính Năng Nổi Bật

### 1. Cổng Quản Lý (Manager)
- 📊 **Dashboard Điều Hành (`/manager/dashboard`)**: Tổng quan KPI vận hành, tỷ lệ phủ ca (Fill Rate), chi phí lương dự kiến, biểu đồ chi phí và danh sách công việc cần xử lý.
- ⚙️ **Ca & Ràng Buộc (`/manager/shift-config`)**: Thiết lập khung giờ ca mẫu, hệ số lương, cấu hình ràng buộc cứng (nghỉ $\ge 12$ tiếng giữa 2 ca, tối đa 40 giờ/tuần, không trùng ca) và ràng buộc mềm (công bằng giờ làm).
- 📅 **Khảo Sát Khả Năng Làm Việc (`/manager/availability`)**: Ma trận theo dõi thời gian rảnh/bận 7 ngày trong tuần của toàn bộ nhân viên.
- 🤖 **Tự Động Lập Lịch Bằng AI/OR-Tools (`/manager/schedule`)**: Lập lịch tuần tự động đạt trạng thái tối ưu (Optimal/Feasible) trong vài giây.
- 📆 **Điều Phối Lịch Tuần (`/manager/schedule/created`)**: Giao diện trực quan xem dạng lưới hoặc danh sách, chỉnh sửa ca thủ công, phê duyệt và ban hành lịch làm việc.
- 🔄 **Quản Lý Đổi Ca (`/manager/shift-exchange`)**: Giám sát và phê duyệt các yêu cầu hoán đổi ca hoặc nhờ làm thay giữa các nhân viên.
- ➕ **Mở Ca Trực Bổ Sung (`/manager/open-shifts`)**: Tạo ca trực mở giới hạn trong tuần đang quản lý khi phát sinh thiếu hụt nhân sự, duyệt nhân viên nhận ca tăng cường.
- 👥 **Quản Lý Nhân Sự (`/manager/employees`)**: Quản lý hồ sơ nhân viên, mã nhân viên tự tăng chuẩn (`NV001`, `NV002`), cấp tài khoản và đặt lại mật khẩu.
- 📝 **Duyệt Đơn Nghỉ Phép & AI Đề Xuất Thay Thế (`/manager/leave`)**: Xem xét đơn nghỉ, duyệt/từ chối, kích hoạt luồng **Google Gemini AI** gợi ý người thay ca phù hợp nhất và tự động cập nhật phân công ca vào lịch.
- ⏰ **Chấm Công & Giờ Làm (`/manager/attendance`, `/manager/work-hours`)**: Đối soát giờ check-in/out thực tế, cảnh báo đi muộn/về sớm, tổng hợp bảng giờ làm.
- 💰 **Tính Lương (`/manager/payroll`)**: Bảng lương tự động theo giờ, thưởng ca mở, phụ cấp, hỗ trợ chốt kỳ lương và xuất phiếu lương.
- 📈 **Báo Cáo Điều Hành (`/manager/reports`)**: Thống kê tỷ lệ đi làm, ca trống, chi phí nhân sự và xuất báo cáo Excel.
- 💬 **Trợ Lý AI (`/manager/assistant`)**: Trợ lý trò chuyện thông minh hỗ trợ phân tích ca và giải đáp thắc mắc quản trị.

### 2. Cổng Nhân Viên (Staff)
- 🏠 **Tổng Quan Cá Nhân (`/employees/Tong-quan`)**: Hiển thị thẻ ca làm việc tiếp theo, tổng ca và tổng giờ trong tuần hiện tại.
- 🗓️ **Lịch Của Tôi (`/employees/schedule`)**: Xem lịch làm việc cá nhân được quản lý ban hành theo dạng tuần hoặc danh sách ca.
- ✍️ **Đăng Ký Lịch Rảnh (`/employees/availability`)**: Đăng ký ca rảnh/bận cho tuần tới để thuật toán xếp lịch tự động phân ca.
- 🔁 **Đổi Ca (`/employees/shift-exchange`)**: Tạo yêu cầu hoán đổi ca hoặc nhờ đồng nghiệp cùng vai trò trực thay kèm lời nhắn, theo dõi phản hồi.
- 🚀 **Ca Trực Mở (`/employees/open-shifts`)**: Nhận ca tăng cường có thưởng khuyến khích do Quản lý mở.
- 🏖️ **Xin Nghỉ Phép (`/employees/leave`)**: Nộp đơn xin nghỉ phép kèm lý do và ghi chú, tự động gắn cờ đơn khẩn cấp (< 12 giờ trước ca), hủy đơn chờ duyệt.
- 📍 **Chấm Công GPS (`/employees/attendance`)**: Điểm danh ca trực bằng định vị vị trí thực tế tại cửa hàng.
- 👤 **Hồ Sơ & Bảo Mật (`/employees/profile`)**: Xem thông tin cá nhân và đổi mật khẩu tài khoản.

---

## 🏗️ Kiến Trúc Hệ Thống & Sơ Đồ Luồng

Hệ thống được thiết kế theo kiến trúc phân tách trách nhiệm (Decoupled Microservice-Ready Architecture):

```mermaid
flowchart TD
    subgraph Frontend["Frontend Client (Port 5173)"]
        UI["React 19 + Vite + Tailwind CSS"]
        Axios["HTTP Client (Bearer Token Interceptor)"]
        UI --> Axios
    end

    subgraph Backend["Core API Server (Laravel 12 - Port 8000)"]
        Routes["API Routes (Sanctum Middleware)"]
        AuthController["AuthController"]
        ManagerCtrl["QuanLy Controllers\n(XinNghi, DoiCa, XepLich, CaMau)"]
        StaffCtrl["NhanVien Controllers\n(XinNghi, DoiCa, LichNhanVien)"]
        XinNghiSvc["XinNghiService / DoiCaService"]
        AiSvc["AiReplacementService"]
        
        Routes --> AuthController
        Routes --> ManagerCtrl
        Routes --> StaffCtrl
        ManagerCtrl --> XinNghiSvc
        StaffCtrl --> XinNghiSvc
        XinNghiSvc --> AiSvc
    end

    subgraph Database["Database Storage (Port 3306)"]
        MySQL[("MySQL 8.0\nsmart_scheduling")]
    end

    subgraph PythonService["Python Scheduling Service (Port 8001)"]
        FastAPI["FastAPI App (main.py)"]
        Solver["Google OR-Tools CP-SAT\n(BoMayXepLich)"]
        CLI["CLI Fallback Mode\n(python main.py --solve)"]
        FastAPI --> Solver
    end

    subgraph ExternalAI["External AI Services"]
        Gemini["Google Gemini 1.5 Flash\n(REST API)"]
    end

    %% Flow connections
    Axios -- "HTTP / REST API (JSON)" --> Routes
    Backend <--> MySQL
    ManagerCtrl -- "POST /api/v1/xep-lich\n(hoặc CLI Process)" --> PythonService
    AiSvc -- "HTTPS POST (Whitelist JSON Prompt)" --> Gemini
    AiSvc -. "Heuristic Fallback nếu mất mạng/không có key" .-> XinNghiSvc
```

---

## 🛠️ Công Nghệ Sử Dụng

| Tầng (Layer) | Công nghệ chính | Phiên bản | Mô tả nhiệm vụ |
| :--- | :--- | :--- | :--- |
| **Frontend** | React | `^19.2.8` | Xây dựng giao diện người dùng SPA |
| | Vite | `^8.3.0` | Build tool và development server tốc độ cao |
| | Tailwind CSS | `^4.3.3` | Hệ thống CSS utility classes hiện đại |
| | React Router DOM | `^7.18.4` | Định tuyến trang (Manager & Staff portal) |
| | Axios | `^1.20.0` | Xử lý HTTP Request & Token Interceptor |
| | Recharts & FullCalendar | `^3.10.1` / `^6.1.22` | Biểu đồ trực quan và hiển thị lịch tuần |
| | Lucide React | `^1.47.0` | Bộ icon vector giao diện |
| **Backend** | PHP | `^8.2` | Ngôn ngữ backend chính |
| | Laravel Framework | `^12.0` | RESTful API framework |
| | Laravel Sanctum | `^4.0` | Xác thực người dùng bằng API Token |
| | Database Transactions | Native | Đảm bảo an toàn phân công ca, đổi ca |
| **Optimization** | Python | `3.10+` | Nền tảng chạy bộ máy tối ưu |
| | Google OR-Tools | `^9.9.0` | Bộ giải thuật toán lập lịch CP-SAT |
| | FastAPI & Uvicorn | `^0.110.0` / `^0.28.0` | Microservice phục vụ API xếp lịch |
| | Pydantic | `^2.6.0` | Xác thực dữ liệu đầu vào / đầu ra xếp lịch |
| **AI Intelligence**| Google Gemini API | `1.5-flash` | Xếp hạng và phân tích ứng viên thay thế |
| **Database** | MySQL | `8.0+` | Hệ quản trị cơ sở dữ liệu quan hệ |

---

## 📁 Cấu Trúc Thư Mục Dự Án

```text
SMART- SCHEDULING2/
├── Be_tao_lich/                     # Backend Laravel 12 API
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/
│   │   │   │   ├── AuthController.php
│   │   │   │   ├── AvailabilityController.php
│   │   │   │   ├── CaMauController.php
│   │   │   │   ├── CaTrongController.php
│   │   │   │   ├── NhanVienController.php
│   │   │   │   ├── ScheduleController.php
│   │   │   │   ├── XepLichController.php
│   │   │   │   ├── LichNhanVienController.php
│   │   │   │   ├── NhanVien/        # Controller phân hệ Nhân viên (Staff)
│   │   │   │   │   ├── DoiCaController.php
│   │   │   │   │   └── XinNghiController.php
│   │   │   │   └── QuanLy/          # Controller phân hệ Quản lý (Manager)
│   │   │   │       ├── DoiCaController.php
│   │   │   │       └── XinNghiController.php
│   │   │   └── Middleware/
│   │   ├── Models/                  # Eloquent Models (YeuCauNghi, PhanCongCa, NhanVien,...)
│   │   └── Services/                # Lớp nghiệp vụ (XinNghiService, DoiCaService, AiReplacementService)
│   ├── database/
│   │   ├── migrations/              # Lịch sử khởi tạo bảng cơ sở dữ liệu
│   │   └── seeders/                 # Dữ liệu mẫu (DatabaseSeeder, TaiKhoanSeeder,...)
│   ├── routes/
│   │   └── api.php                  # Định tuyến toàn bộ RESTful API
│   ├── composer.json                # Khai báo thư viện PHP / Laravel
│   └── .env                         # Cấu hình môi trường Backend
│
├── scheduling-service/              # Dịch vụ xếp lịch thông minh Python OR-Tools
│   ├── bo_may_xep_lich/             # Lõi thuật toán xếp lịch CP-SAT (Ràng buộc cứng & mềm)
│   ├── tests/                       # Unit test cho bộ giải toán
│   ├── main.py                      # FastAPI server & CLI Runner (--solve)
│   └── requirements.txt             # Khai báo thư viện Python
│
├── smart-scheduling/                # Frontend React 19 SPA
│   ├── src/
│   │   ├── components/              # UI Kit tái sử dụng (PageKit, FormKit, TableKit)
│   │   ├── pages/
│   │   │   ├── auth/                # Màn hình đăng nhập & đổi mật khẩu
│   │   │   ├── manager/             # Các màn hình phân hệ Quản lý
│   │   │   │   ├── dashboard/
│   │   │   │   ├── schedule/
│   │   │   │   ├── shiftconfig/
│   │   │   │   ├── availability/
│   │   │   │   ├── employees/
│   │   │   │   ├── leave/
│   │   │   │   ├── shiftExchange/
│   │   │   │   ├── openshifts/
│   │   │   │   ├── attendance/
│   │   │   │   ├── workHours/
│   │   │   │   ├── payroll/
│   │   │   │   ├── reports/
│   │   │   │   └── assistant/
│   │   │   └── employees/           # Các màn hình phân hệ Nhân viên
│   │   │       ├── dashboard/
│   │   │       ├── mySchedule/
│   │   │       ├── availability/
│   │   │       ├── exchange/
│   │   │       ├── openShifts/
│   │   │       ├── leave/
│   │   │       └── attendance/
│   │   ├── services/                # Tầng gọi API qua httpClient (Axios)
│   │   └── lib/                     # Định dạng tiền tệ, ngày tháng, tìm kiếm
│   ├── package.json                 # Khai báo dependencies Node.js
│   └── vite.config.js               # Cấu hình Vite & Tailwind CSS
│
├── docs/                            # Tài liệu phân tích luồng code chi tiết
├── PROMPTS_GOOGLE_STITCH_MASTER.md  # Đặc tả thiết kế hệ thống giao diện
└── README.md                        # Tài liệu hướng dẫn dự án (File này)
```

---

## 💻 Yêu Cầu Môi Trường

Trước khi cài đặt, đảm bảo máy tính đã cài đặt các công cụ sau:
- **Hệ điều hành**: Windows 10/11 (hoặc macOS/Linux).
- **Web Server & Database**: XAMPP (hoặc WampServer / Docker) với:
  - **PHP**: Phiên bản `>= 8.2` (kiểm tra bằng `php -v`).
  - **MySQL**: Phiên bản `>= 8.0` hoặc MariaDB `>= 10.4`.
  - **Composer**: Phiên bản `>= 2.2` (kiểm tra bằng `composer -v`).
- **Python**: Phiên bản `>= 3.10` (khuyến nghị 3.10 – 3.12, kiểm tra bằng `python --version`).
- **Node.js**: Phiên bản `>= 18.0` (khuyến nghị 20.x hoặc 22.x LTS, kiểm tra bằng `node -v` và `npm -v`).

---

## 🚀 Hướng Dẫn Cài Đặt Chi Tiết

### Bước 1: Cấu hình Cơ sở dữ liệu MySQL

1. Mở **XAMPP Control Panel** và nhấn **Start** tại mục **Apache** và **MySQL**.
2. Mở trình duyệt truy cập `http://localhost/phpmyadmin` (hoặc dùng MySQL Workbench / Navicat / DBeaver).
3. Tạo một Database mới có tên:
   ```sql
   CREATE DATABASE smart_scheduling CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

---

### Bước 2: Cài đặt Backend Laravel

Mở Terminal thứ nhất và di chuyển vào thư mục `Be_tao_lich`:

```powershell
cd Be_tao_lich
```

1. Cài đặt các package PHP qua Composer:
   ```powershell
   composer install
   ```

2. Tạo file cấu hình môi trường `.env`:
   *(Nếu chưa có file `.env`, sao chép từ `.env.example`)*:
   ```powershell
   copy .env.example .env
   ```

3. Cấu hình thông số Database trong file `Be_tao_lich/.env`:
   ```env
   APP_NAME=SmartScheduling
   APP_ENV=local
   APP_KEY=
   APP_DEBUG=true
   APP_URL=http://localhost:8000

   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=smart_scheduling
   DB_USERNAME=root
   DB_PASSWORD=

   # Kết nối Python Scheduling Service
   PYTHON_SCHEDULING_URL=http://127.0.0.1:8001/api/v1/xep-lich
   PYTHON_SCHEDULING_TIMEOUT=30
   PYTHON_PATH=python

   # Tùy chọn: Google Gemini AI Key (để xếp hạng gợi ý người thay ca)
   # Nếu không có key, hệ thống tự động chạy thuật toán Heuristic dự phòng nội bộ
   GEMINI_API_KEY=
   ```

4. Tạo Application Key:
   ```powershell
   php artisan key:generate
   ```

5. Chạy Migration và nạp dữ liệu mẫu (Seeder):
   ```powershell
   php artisan migrate:fresh --seed
   ```

---

### Bước 3: Cài đặt Python Scheduling Service (OR-Tools)

Mở Terminal thứ hai và di chuyển vào thư mục `scheduling-service`:

```powershell
cd scheduling-service
```

1. Tạo môi trường ảo Python (Khuyến nghị):
   ```powershell
   python -m venv venv
   ```

2. Kích hoạt môi trường ảo:
   - Trên **Windows (PowerShell)**:
     ```powershell
     .\venv\Scripts\Activate.ps1
     ```
     *(Nếu gặp lỗi Execution Policy, chạy lệnh: `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`)*
   - Trên **Windows (CMD)**:
     ```cmd
     venv\Scripts\activate.bat
     ```

3. Cài đặt các thư viện cần thiết:
   ```powershell
   pip install -r requirements.txt
   ```

---

### Bước 4: Cài đặt Frontend React (Vite)

Mở Terminal thứ ba và di chuyển vào thư mục `smart-scheduling`:

```powershell
cd smart-scheduling
```

1. Cài đặt các dependencies Node.js:
   ```powershell
   npm install
   ```

2. *(Tùy chọn)* Kiểm tra kết nối API trong `smart-scheduling/src/services/httpClient.js`:
   Mặc định hệ thống kết nối tới `http://localhost:8000/api`. Nếu muốn đổi cổng, tạo file `.env` trong thư mục `smart-scheduling`:
   ```env
   VITE_API_URL=http://localhost:8000/api
   ```

---

## 🖥️ Hướng Dẫn Khởi Động Toàn Bộ Hệ Thống (Windows)

Để hệ thống hoạt động đầy đủ mọi tính năng, cần mở **3 cửa sổ Terminal độc lập** tương ứng với 3 dịch vụ:

### 🟢 Terminal 1: Backend Laravel API (Port 8000)
```powershell
cd "c:\xampp\htdocs\SMART- SCHEDULING2\SMART- SCHEDULING2\Be_tao_lich"
php artisan serve --port=8000
```
> 📍 **Địa chỉ**: `http://localhost:8000` | **API Base**: `http://localhost:8000/api`

---

### 🔵 Terminal 2: Python Scheduling Service (Port 8001)
```powershell
cd "c:\xampp\htdocs\SMART- SCHEDULING2\SMART- SCHEDULING2\scheduling-service"
.\venv\Scripts\activate
python main.py
```
> 📍 **Địa chỉ**: `http://127.0.0.1:8001` | **Swagger Docs**: `http://127.0.0.1:8001/docs`

---

### 🟡 Terminal 3: Frontend React SPA (Port 5173)
```powershell
cd "c:\xampp\htdocs\SMART- SCHEDULING2\SMART- SCHEDULING2\smart-scheduling"
npm run dev
```
> 📍 **Truy cập ứng dụng trên trình duyệt**: `http://localhost:5173`

---

## 🔑 Tài Khoản Đăng Nhập Mẫu

Sau khi chạy lệnh `php artisan migrate:fresh --seed`, hệ thống đã khởi tạo sẵn các tài khoản sau:

| Phân hệ / Vai trò | Tên tài khoản (Email) | Mật khẩu mặc định | Ghi chú quyền hạn |
| :--- | :--- | :--- | :--- |
| **Quản lý (Manager)** | `manager@example.com` | `Password@123` | Toàn quyền quản trị, lập lịch, duyệt đơn |
| **Nhân viên (Staff)** | `nhanvien1@example.com` | `Password@123` | Nhân viên Pha chế (Mã: `NV001`) |
| **Nhân viên (Staff)** | `nhanvien2@example.com` | `Password@123` | Nhân viên Thu ngân (Mã: `NV002`) |
| **Nhân viên (Staff)** | `nhanvien3@example.com` | `Password@123` | Nhân viên Phục vụ (Mã: `NV003`) |
| **Nhân viên (Staff)** | `nhanvien4@example.com` $\rightarrow$ `nhanvien14@example.com` | `Password@123` | Danh sách nhân viên mẫu từ `NV004` đến `NV014` |

> 💡 **Lưu ý**: Tài khoản mới đăng nhập lần đầu nếu hệ thống kích hoạt cờ yêu cầu đổi mật khẩu, người dùng chỉ cần nhập mật khẩu mới để tiếp tục truy cập.

---

## 🛠️ Các Lỗi Thường Gặp & Cách Khắc Phục

### 1. Lỗi `SQLSTATE[HY000] [2002] Connection refused` hoặc `Access denied for user 'root'@'localhost'`
- **Nguyên nhân**: Dịch vụ MySQL trong XAMPP chưa được bật hoặc thông tin mật khẩu DB trong file `Be_tao_lich/.env` chưa khớp.
- **Khắc phục**:
  1. Mở XAMPP Control Panel, đảm bảo MySQL hiển thị trạng thái màu xanh lá (Port 3306).
  2. Mở file `Be_tao_lich/.env` kiểm tra lại `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`, `DB_PASSWORD=`.

### 2. Lỗi CORS khi Frontend gọi Backend (`Access to XMLHttpRequest has been blocked by CORS policy`)
- **Nguyên nhân**: Trình duyệt chặn request cross-origin giữa `localhost:5173` và `localhost:8000`.
- **Khắc phục**:
  1. Laravel 12 đã tích hợp sẵn xử lý CORS. Hãy kiểm tra file `Be_tao_lich/config/cors.php` đảm bảo `'supports_credentials' => true` và `'allowed_origins' => ['*']` hoặc `['http://localhost:5173']`.
  2. Xóa cache cấu hình: `php artisan config:clear`.

### 3. Lỗi Python Winsock `[WinError 10106]` khi xếp lịch trên Windows
- **Nguyên nhân**: Xung đột socket TCP/IP giữa thư viện async mạng của Python (`anyio`/`asyncio`) và hệ điều hành Windows khi PHP gọi sub-process.
- **Khắc phục**:
  - Hệ thống đã tích hợp sẵn cơ chế **CLI Fallback Mode** (`python main.py --solve`) độc lập không import thư viện mạng, tự động kích hoạt mượt mà nếu FastAPI không phản hồi.
  - Hãy đảm bảo môi trường ảo Python đã cài đặt đầy đủ gói `ortools` (`pip install ortools>=9.9.0`).

### 4. Lỗi `Vite build` hoặc thiếu node_modules
- **Nguyên nhân**: Xảy ra khi cài đặt dở dang gói npm hoặc xung đột cache Vite.
- **Khắc phục**:
  ```powershell
  cd smart-scheduling
  Remove-Item -Recurse -Force node_modules, package-lock.json
  npm install
  npm run build
  ```

---

## 👥 Thông Tin Nhóm Phát Triển

- **Dự án**: Smart Scheduling System (Hệ thống Xếp lịch và Quản lý Ca làm việc Thông minh).
- **Trạng thái**: *Dự án nghiên cứu & ứng dụng thực tiễn.*
- **Thông tin tác giả / Thành viên**: *(Chưa được định danh cụ thể trong mã nguồn dự án - Để cập nhật thêm thông tin tác giả, vui lòng bổ sung vào mục này).*

---

<p align="center">
  <b>Smart Scheduling © 2026. All rights reserved.</b><br/>
  <i>Built with ❤️ using React 19, Laravel 12, Google OR-Tools and Google Gemini AI.</i>
</p>

