@echo off
REM Laravel needs PHP ^8.2; XAMPP's default php is 8.0, so prefer C:\php83.
set "PATH=C:\php83;%PATH%"
cd /d "%~dp0"
php -v | findstr /b "PHP"
php artisan serve %*
