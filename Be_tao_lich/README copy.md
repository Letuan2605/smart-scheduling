# Smart Scheduling - Backend

Backend REST API cho hệ thống Smart Scheduling, xây dựng bằng Laravel 12, PHP 8.2+ và Laravel Sanctum. Backend quản lý đăng nhập, nhân viên, ca làm việc, đăng ký khả dụng và nhu cầu xếp lịch; việc giải lịch tự động được giao cho `scheduling-service`.

## Yêu cầu

- PHP 8.2 trở lên.
- Composer.
- MySQL hoặc SQLite.
- Python và các dependencies của `scheduling-service` nếu sử dụng chức năng xếp lịch tự động.

Trên Windows, kiểm tra PHP CLI mà Composer và terminal đang sử dụng:

```powershell
php -v
where.exe php
```

Nếu cần gọi trực tiếp một bản PHP cụ thể, ví dụ PHP 8.3 cài tại `C:\php83`:

//vd riêng set "PATH=C:\php83;%PATH%"

```powershell
& "C:\php83\php.exe" -v
```

## Cài đặt và chạy

Mở PowerShell tại thư mục `Be_tao_lich`:

```powershell
composer install
Copy-Item .env.example .env
```

Chỉnh `.env` để cấu hình database. Sau đó chạy:

```powershell
& "C:\php83\php.exe" artisan key:generate
& "C:\php83\php.exe" artisan migrate --seed
& "C:\php83\php.exe" artisan serve
```

Nếu PHP 8.2+ đã có trong `PATH`, có thể thay `& "C:\php83\php.exe" artisan` bằng `php artisan`.

Laravel mặc định chạy tại `http://127.0.0.1:8000`; các API nằm dưới prefix `/api`. Nếu database chưa được tạo, hãy tạo database trước khi migrate. Không chạy `migrate:fresh` trên database có dữ liệu cần giữ vì lệnh này xóa các bảng hiện có.

### Cấu hình database

`.env.example` hiện chọn SQLite. Để dùng MySQL, đặt các giá trị phù hợp với máy của bạn:

```dotenv
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=smart_scheduling
DB_USERNAME=root
DB_PASSWORD=
```

Sau khi đổi cấu hình, nếu ứng dụng vẫn giữ cấu hình cũ, chạy:

```powershell
& "C:\php83\php.exe" artisan config:clear
```

php artisan key:generate

php artisan serve

### Lưu ý về schema

Schema được tạo cho backend này nằm trong `database/migrations/`; các migration định nghĩa bảng như `tai_khoans`, `nhan_viens`, `ca_maus` và các bảng nghiệp vụ khác. File `../database/DB_SCHEMA.sql` ở root repository mô tả một schema khác (`users`, `employees`) và không thay thế cho các migration Laravel hiện tại. Hãy đảm bảo database bạn kết nối được tạo theo đúng schema mà phiên bản backend đang chạy mong đợi.

## Tài khoản mẫu

Khi `php artisan migrate --seed` chạy thành công trên database mới theo migrations Laravel, `TaiKhoanSeeder` tạo:

- Manager: `quanly@smartscheduling.vn`
- Mật khẩu mẫu:`Password@123`
- Staff: `nguyenvanan@gmail.com`, `tranthibich@gmail.com`, ...
- Mật khẩu mẫu cho tài khoản seed: Password@123

Đây là thông tin đăng nhập **dành cho dữ liệu được seeder tạo**, không phải mật khẩu có thể suy ra từ một bcrypt hash hay bảo đảm tồn tại trên database đã có dữ liệu. Không sử dụng mật khẩu mẫu trong môi trường production.

## API chính

API được khai báo trong `routes/api.php`.

### Xác thực

- `POST /api/auth/login` hoặc `POST /api/admin/login`: đăng nhập, trả về Sanctum token.
- `GET /api/auth/me` hoặc `GET /api/user`: thông tin tài khoản hiện tại.
- `POST /api/auth/logout` hoặc `POST /api/logout`: thu hồi token hiện tại.

Các API được bảo vệ dùng `Authorization: Bearer <token>`. Các route quản lý yêu cầu vai trò Manager.

### Nghiệp vụ

- `/api/admin/nhan-vien`, `/api/employees`: quản lý nhân viên và tài khoản liên kết.
- `/api/admin/ca-mau`, `/api/shifts`, `/api/ca-mau`: quản lý ca mẫu.
- `/api/availability`: nhân viên đăng ký khả dụng; Manager xem tổng hợp theo tuần.
- `/api/schedule` và `/api/xep-lich`: cấu hình nhu cầu, tạo lịch tự động, xem lịch tuần và xác nhận lịch.

Các route và HTTP method đầy đủ được định nghĩa trong `routes/api.php`.

## Tích hợp Scheduling Service

Mặc định Laravel gọi Python service tại:

```text
http://127.0.0.1:8001/api/v1/xep-lich
```

Có thể đổi endpoint bằng biến môi trường backend `PYTHON_SCHEDULING_URL`. Nếu không kết nối được HTTP service, `XepLichController` có hỗ trợ chạy CLI fallback (`main.py --solve`); đường dẫn Python có thể đặt qua `PYTHON_PATH` (mặc định là `python`).

Xem hướng dẫn cài đặt và chạy Python service tại [`../scheduling-service/README.md`](../scheduling-service/README.md).

## Kiểm thử

Chạy toàn bộ Laravel tests:

```powershell
& "C:\php83\php.exe" artisan test
```

Chạy riêng các test xác thực:

```powershell
& "C:\php83\php.exe" artisan test --filter=AuthTest
```

Các test dùng cấu hình trong `phpunit.xml` (SQLite in-memory). PHP cần có PDO SQLite được bật để chạy test; database ứng dụng trong `.env` không bị thay bởi database test.

## Cấu trúc chính

```text
Be_tao_lich/
├── app/
│   ├── Http/Controllers/  # API controllers
│   ├── Http/Middleware/   # Middleware xác thực và phân quyền
│   └── Models/            # Eloquent models
├── config/                # Cấu hình Laravel
├── database/
│   ├── migrations/        # Schema database của backend
│   ├── seeders/           # Dữ liệu mẫu
│   └── factories/         # Model factories
├── routes/
│   ├── api.php            # REST API
│   └── web.php            # Web routes
└── tests/
    ├── Feature/           # API/feature tests
    └── Unit/              # Unit tests
```
