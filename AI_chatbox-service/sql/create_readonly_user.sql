-- =============================================================================
-- Tài khoản MySQL CHỈ ĐỌC cho AI chatbox (đọc trực tiếp database chính).
-- Chạy MỘT LẦN bằng tài khoản quản trị (root). Thay <MAT_KHAU_MANH> bằng mật khẩu
-- ngẫu nhiên dài rồi đặt cùng giá trị vào AI_DB_PASSWORD trong .env của AI chatbox.
-- Nếu chatbox chạy trong Docker, đổi 'localhost'/'127.0.0.1' thành host/subnet phù hợp.
-- =============================================================================

CREATE USER IF NOT EXISTS 'ai_readonly'@'localhost'  IDENTIFIED BY '<MAT_KHAU_MANH>';
CREATE USER IF NOT EXISTS 'ai_readonly'@'127.0.0.1'  IDENTIFIED BY '<MAT_KHAU_MANH>';

-- Quyền DUY NHẤT được cấp là SELECT. Không có INSERT/UPDATE/DELETE/DDL/FILE.
-- Cấp theo từng bảng nghiệp vụ; KHÔNG cấp: users, sessions, personal_access_tokens,
-- password_reset_tokens, jobs, cache, migrations, thong_baos.
GRANT SELECT ON smart_scheduling.bang_luongs            TO 'ai_readonly'@'localhost', 'ai_readonly'@'127.0.0.1';
GRANT SELECT ON smart_scheduling.ca_maus                TO 'ai_readonly'@'localhost', 'ai_readonly'@'127.0.0.1';
GRANT SELECT ON smart_scheduling.ca_trongs              TO 'ai_readonly'@'localhost', 'ai_readonly'@'127.0.0.1';
GRANT SELECT ON smart_scheduling.cham_congs             TO 'ai_readonly'@'localhost', 'ai_readonly'@'127.0.0.1';
GRANT SELECT ON smart_scheduling.dang_ky_ca_kha_dungs   TO 'ai_readonly'@'localhost', 'ai_readonly'@'127.0.0.1';
GRANT SELECT ON smart_scheduling.dang_ky_ca_trongs      TO 'ai_readonly'@'localhost', 'ai_readonly'@'127.0.0.1';
GRANT SELECT ON smart_scheduling.lich_lam_viecs         TO 'ai_readonly'@'localhost', 'ai_readonly'@'127.0.0.1';
GRANT SELECT ON smart_scheduling.nhu_cau_cas            TO 'ai_readonly'@'localhost', 'ai_readonly'@'127.0.0.1';
GRANT SELECT ON smart_scheduling.phan_cong_cas          TO 'ai_readonly'@'localhost', 'ai_readonly'@'127.0.0.1';
GRANT SELECT ON smart_scheduling.rang_buoc              TO 'ai_readonly'@'localhost', 'ai_readonly'@'127.0.0.1';
GRANT SELECT ON smart_scheduling.role_tags              TO 'ai_readonly'@'localhost', 'ai_readonly'@'127.0.0.1';
GRANT SELECT ON smart_scheduling.tuan_dang_kis          TO 'ai_readonly'@'localhost', 'ai_readonly'@'127.0.0.1';
GRANT SELECT ON smart_scheduling.yeu_cau_doi_cas        TO 'ai_readonly'@'localhost', 'ai_readonly'@'127.0.0.1';
GRANT SELECT ON smart_scheduling.yeu_cau_nghis          TO 'ai_readonly'@'localhost', 'ai_readonly'@'127.0.0.1';

-- Chỉ một số cột: ẩn số điện thoại, ngày sinh, ảnh của nhân viên.
GRANT SELECT (nhan_vien_id, role_tag_id, tai_khoan_id, ho_ten, loai_hop_dong, muc_luong_gio, trang_thai, created_at, updated_at)
    ON smart_scheduling.nhan_viens TO 'ai_readonly'@'localhost', 'ai_readonly'@'127.0.0.1';

-- Bảng tài khoản: KHÔNG có email, mat_khau.
GRANT SELECT (tai_khoan_id, vai_tro, trang_thai)
    ON smart_scheduling.tai_khoans TO 'ai_readonly'@'localhost', 'ai_readonly'@'127.0.0.1';

-- Giới hạn tài nguyên cho tài khoản AI.
ALTER USER 'ai_readonly'@'localhost'  WITH MAX_USER_CONNECTIONS 5 MAX_QUERIES_PER_HOUR 5000;
ALTER USER 'ai_readonly'@'127.0.0.1'  WITH MAX_USER_CONNECTIONS 5 MAX_QUERIES_PER_HOUR 5000;

FLUSH PRIVILEGES;

-- Kiểm tra: SHOW GRANTS FOR 'ai_readonly'@'localhost';
-- Thu hồi toàn bộ:  DROP USER 'ai_readonly'@'localhost', 'ai_readonly'@'127.0.0.1';
