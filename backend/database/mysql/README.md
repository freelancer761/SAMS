# SAMS và MySQL

## Kết nối trực tiếp với ứng dụng

Bản Node dùng các định nghĩa CREATE TABLE, VIEW và các lệnh INSERT trong schema_sams.sql và seed_sams.sql. Tên cơ sở dữ liệu được quyết định bằng cấu hình. Không chạy lệnh tạo hoặc xóa database từ các file đó. Giữ hai tệp nguyên vị trí ở cả chế độ MySQL lẫn SQLite.

1. Bật MySQL Server trên máy cá nhân, kết nối bằng MySQL Workbench. Chọn tên **chưa tồn tại** bắt đầu bằng sams_btl_. Tạo một cơ sở dữ liệu rỗng và một tài khoản riêng. Ví dụ dưới dùng tên sams_btl_v2. Thay chuỗi mật khẩu minh họa bằng giá trị do bạn tự tạo. Nếu tên đã có, chọn tên mới, không xóa hoặc ghi đè dữ liệu.
2. Chạy các câu SQL sau bằng tài khoản có quyền tạo database và user.

~~~sql
CREATE DATABASE sams_btl_v2 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'sams_local'@'127.0.0.1' IDENTIFIED BY 'THAY_BANG_MAT_KHAU_RIENG';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES, CREATE VIEW, SHOW VIEW
ON sams_btl_v2.* TO 'sams_local'@'127.0.0.1';
~~~

3. Trong thư mục SAMS, sao chép .env.example thành .env.mysql. Điền đúng MYSQL_USER, MYSQL_PASSWORD và MYSQL_DATABASE. Giữ dấu nháy quanh mật khẩu. Không lưu tệp này vào Git. Tắt bản SQLite trước khi dùng cổng 8080.
4. Mở PowerShell trong thư mục `SAMS`. Lần đầu, cài thư viện từ `package-lock.json` bằng lệnh đầu tiên. Mỗi lần khởi động, chạy hai lệnh còn lại trong cùng cửa sổ.

~~~powershell
npm ci --include=optional
$env:SAMS_DB="mysql"
node --env-file=.env.mysql scripts/start.mjs
~~~

5. Mở [SAMS](http://127.0.0.1:8080) và khởi tạo tài khoản quản trị. Kiểm tra thanh trên cùng hiển thị MySQL. Tạo một chuyến và chạy truy vấn dưới trong Workbench.

~~~sql
USE sams_btl_v2;
SELECT COUNT(*) FROM information_schema.tables
WHERE table_schema=DATABASE() AND table_type='BASE TABLE';
SELECT * FROM vw_bang_thong_tin_chuyen_bay_fids ORDER BY ngay_bay, gio_khoi_hanh_du_kien;
SELECT ma_may_bay, COUNT(*) AS so_ghe FROM ghe_ngoi GROUP BY ma_may_bay;
SELECT ma_nguoi_dung, hanh_dong, thoi_gian FROM nhat_ky_he_thong ORDER BY ma_nhat_ky DESC LIMIT 10;
~~~

Khi muốn chuyển về SQLite, nhấn Ctrl+C, mở cửa sổ lệnh mới tại thư mục `SAMS` rồi chạy `node scripts/start.mjs`.

Có 43 bảng của nhóm, 1 bảng sams_meta lưu số phiên bản và trạng thái khởi tạo, 2 view. Bản chạy bổ sung một số cột và chỉ mục, khóa các tài khoản seed, chuẩn hóa trạng thái, tạo đủ ghế minh họa. Dữ liệu không tự đồng bộ với SQLite. Sao lưu bằng Workbench Data Export, gồm cả bảng và view. Nếu khởi tạo bị ngắt giữa chừng, DDL MySQL có thể đã ghi một phần. Dùng một database rỗng khác để chạy lại, tránh xóa database đang dùng.

## Dùng để xem thiết kế 43 bảng độc lập

Cặp demo-safe/schema_sams_demo.sql và demo-safe/seed_sams_demo.sql phục vụ xem ERD trong schema riêng qldapm_sams_mysql_demo. Chỉ chạy theo thứ tự trên một schema mới khi cần đối chiếu. Không import thủ công vào sams_btl_v2 trước khi mở ứng dụng. Bản schema_sams.sql đã bỏ lệnh DROP DATABASE của bản gửi lên. Không trộn các tệp MySQL với migration PostgreSQL.
