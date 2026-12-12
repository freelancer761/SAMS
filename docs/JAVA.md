# Spring Boot và PostgreSQL

Đây là nhánh API độc lập F01–F03. Ứng dụng React của gói này dùng Node và không đọc kho dữ liệu PostgreSQL. Các migration Flyway không chạy script MySQL. Các lệnh bên dưới chạy từ thư mục SAMS.

Cần JDK 21, Maven 3.9+, PostgreSQL 16 hoặc Docker Desktop. Chạy Java trên cổng 8081 như dưới đây. Tại thư mục SAMS trong PowerShell, đặt mật khẩu local. Không đưa mật khẩu vào Git.

```powershell
$env:SPRING_DATASOURCE_PASSWORD = Read-Host 'Mat khau PostgreSQL local'
$env:SAMS_LOCAL_PASSWORD = Read-Host 'Mat khau tai khoan local-dev (toi thieu 12 ky tu)'
$env:SPRING_PROFILES_ACTIVE = 'local'
$env:SERVER_PORT = '8081'
docker compose up -d postgres
mvn -f backend/pom.xml clean test
mvn -f backend/pom.xml spring-boot:run
```

Nếu PostgreSQL đã cài trên máy, bỏ dòng Docker, tự tạo database `qldapm_sams` và user `sams_app` và đặt `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME` nếu khác mặc định. Nếu dùng Docker volume cũ thì mật khẩu phải khớp với lúc khởi tạo volume. Không xóa volume có dữ liệu cần giữ.

Sau khi Flyway đã chạy thành công, mở terminal khác tại gốc, nạp dữ liệu mẫu **chỉ cho database local mới** (tùy chọn)

```powershell
Get-Content -Raw backend/seed-local.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U sams_app -d qldapm_sams
```

Hoặc dùng psql/pgAdmin để chạy `backend/seed-local.sql`. Kiểm tra `http://127.0.0.1:8081/actuator/health`. Tài khoản local `local-dev` có các role kỹ thuật để kiểm thử API; curl sẽ hỏi mật khẩu

```powershell
curl.exe -u local-dev http://127.0.0.1:8081/api/v1/f01/airports
curl.exe -u local-dev http://127.0.0.1:8081/api/v1/f02/aircrafts
curl.exe -u local-dev http://127.0.0.1:8081/api/v1/f03/flights
```

Các endpoint chính của bản Java
- F02: GET `/api/v1/f02/aircrafts`, GET `/{id}`, GET `/{id}/seats`, PATCH `/{id}/status` (status, reason, version).
- F03: GET `/api/v1/f03/flights` (day tùy chọn), GET `/{id}`, POST (soHieuChuyenBay, maDuongBay, ngayBay, gioKhoiHanhDuKien, gioHaCanhDuKien; thời điểm ISO có offset/UTC), PATCH `/{id}/cancel` (reason, version).
- Các API F01 gốc được giữ và bổ sung kiểm tra version, thống kê theo DB, adapter audit và kiểm tra xung đột đơn giản. IoT thật chưa có: trả về trạng thái UNAVAILABLE thay vì tạo số đo giả.

Profile `local` chỉ phục vụ kiểm thử trên localhost. Ngoài profile này API mặc định từ chối truy cập; cần tích hợp IAM/Keycloak, RLS thật và thiết kế bảo mật riêng trước khi công khai. Redis/RabbitMQ được giữ cấu hình nhưng không bắt buộc cho API hiện có. Dừng bằng Ctrl+C. Nếu dùng Docker, `docker compose stop` giữ volume.

