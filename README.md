# SAMS 2.0 · Smart Aviation Management System

**Nhóm 8 · PTIT · Quản lý dự án phần mềm**

Nhóm phân tích và thiết kế ba phân hệ **F01 – Quản lý sân bay**, **F02 – Quản lý máy bay** và **F03 – Quản lý lịch bay**. Trọng tâm lập trình là F03. Hệ thống dùng dữ liệu thực hành, chưa được thẩm định cho khai thác sân bay hoặc giao dịch thật.

## Khởi động trên máy cá nhân

1. Giải nén toàn bộ gói vào thư mục riêng có quyền ghi. Cài Node.js 24 nếu máy chưa có. Gói cũng đã chạy với Node.js 22.14.
2. Mở thư mục `SAMS` chứa `package.json`. Trên Windows, nhập `cmd` vào thanh địa chỉ của File Explorer rồi nhấn Enter. Chạy lệnh sau.

~~~sh
node scripts/start.mjs
~~~

3. Giữ cửa sổ lệnh mở. Truy cập [SAMS](http://127.0.0.1:8080) nếu trình duyệt chưa tự mở. Lần đầu, tạo mật khẩu ít nhất 10 ký tự cho `admin_sams`. Có thể mở thêm 8 tài khoản mẫu ở HAN với một mật khẩu thử khác. Sau này, quản trị viên có thể đặt lại mật khẩu và mở khóa từng tài khoản trong mục **Tài khoản**.
4. Chọn **HAN** và **20/11/2026** để xem lịch mẫu. Mở [bảng thông tin chuyến bay HAN](http://127.0.0.1:8080/?fids=HAN) ở cửa sổ khác. Nhấn Ctrl+C ở cửa sổ lệnh để dừng máy chủ.

Gói đã có giao diện React trong `frontend/dist`. Máy chủ Node.js tự khởi tạo SQLite từ hai tệp SQL của nhóm trong lần chạy đầu. Chế độ này chạy ngoại tuyến sau khi cài Node.js, không cần cài thêm thư viện hoặc nhập SQL thủ công. Có thể dùng `npm start` để chạy cùng lệnh khởi động. Xem [trạng thái máy chủ](http://127.0.0.1:8080/health) nếu cần kiểm tra kết nối.

## Phân công Nhóm 8

Bảng dưới và chú thích trong mã nguồn theo cột **Người thực hiện** và **Người Review** của [thẻ Phân Công Nhóm, dòng 19–41](https://docs.google.com/spreadsheets/d/1nVeThI4Y1PNlF4R-AvvhCSiTHSVrDILb/edit?gid=1737939496#gid=1737939496&range=B19:E41). Họ tên theo phần I của Báo cáo tổng thể. Vai trò lập trình frontend và backend trong bảng áp dụng cho F03.

| Công việc | Người thực hiện | Người rà soát |
|---|---|---|
| Phân tích F01 và F03 | Bùi Trần Thanh Tùng | Nguyễn Anh Trường |
| Phân tích F02 | Bùi Trần Thanh Tùng | Trần Ngọc Đại Phúc |
| Kiến trúc và công nghệ | Nguyễn Anh Trường | Cả nhóm |
| Biểu đồ lớp toàn hệ thống | Bùi Trần Thanh Tùng | Trần Ngọc Đại Phúc |
| Thiết kế CSDL | Bùi Trần Thanh Tùng | Nguyễn Anh Trường |
| Thiết kế F01 | Nguyễn Duy Hoàng | Trần Ngọc Đại Phúc |
| Thiết kế F02 | Nguyễn Duy Hoàng | Bùi Trần Thanh Tùng |
| Thiết kế F03 và đặc tả API | Nguyễn Anh Trường | Trần Ngọc Đại Phúc |
| Quy ước lập trình | Bùi Trần Thanh Tùng | Cả nhóm |
| Lập trình CSDL và backend F03 | Hoàng Phúc Vũ Trụ | Vũ Hải Dương |
| Lập trình frontend F03 | Nguyễn Duy Hoàng | Vũ Hải Dương |
| Xây dựng kịch bản và kiểm thử | Vũ Hải Dương | Trần Ngọc Đại Phúc |
| Triển khai hệ thống lên máy chủ | Nguyễn Duy Hoàng | Nguyễn Anh Trường |
| Tài liệu hướng dẫn và đào tạo | Hoàng Phúc Vũ Trụ | Nguyễn Duy Hoàng |
| Chuyển giao công nghệ và tài sản | Vũ Hải Dương | Nguyễn Duy Hoàng |

## Tra cứu mã nguồn

| Phần | Tệp chính |
|---|---|
| F01 · Sân bay | [AirportManager.tsx](frontend/src/components/AirportManager.tsx) và [Facilities](frontend/src/components/Modules.tsx) |
| F02 · Máy bay | [FleetManager.tsx](frontend/src/components/FleetManager.tsx) và [Facilities](frontend/src/components/Modules.tsx) |
| F03 · Lập lịch, phân bổ, cập nhật giờ thực tế, điều chỉnh và hủy chuyến (UC-010 đến UC-013) | [FlightOperations.tsx](frontend/src/components/FlightOperations.tsx), [operations.mjs](backend/demo/operations.mjs) và [domain.mjs](backend/demo/domain.mjs) |
| F03 · Bảng thông tin chuyến bay (UC-014) | [FidsBoard.tsx](frontend/src/components/FidsBoard.tsx), [server.mjs](backend/demo/server.mjs) và [model.mjs](backend/demo/model.mjs) |
| Kết nối giao diện với API | [AppContext.tsx](frontend/src/context/AppContext.tsx), [services.mjs](backend/demo/services.mjs) và [tài liệu API](docs/API.md) |
| Cấu trúc và dữ liệu khởi tạo | [db.mjs](backend/demo/db.mjs), [schema_sams.sql](backend/database/mysql/schema_sams.sql) và [seed_sams.sql](backend/database/mysql/seed_sams.sql) |
| Kiểm thử | [Nghiệp vụ và HTTP](backend/demo/test/), [giao diện](scripts/test_ui.py) và [Java](backend/src/test/java/com/acv/sams/AirportSearchTest.java) |

## Tài khoản và quyền

| Tên đăng nhập | Nhóm quyền chính |
|---|---|
| admin_sams | Quản trị, mọi sân bay, tạo và khóa tài khoản, xem nhật ký |
| binh.tv | Điều hành lịch, phân bổ, hạ tầng, lập ca, xem báo cáo |
| cuc.ht | Check-in, hành lý, quét QR, công việc mặt đất |
| manh.bv | Đội bay, ghế, bảo dưỡng, vật tư, dữ liệu trạm mẫu |
| hung.pilot | Xem và xác nhận lịch của tổ bay |
| duong.bv | Giao dịch, chi phí, đối soát, báo cáo |
| an.nv | Tổng quan, báo cáo, xem dữ liệu vận hành |
| tung.bui và lan.nguyen | Đặt vé và quản lý vé của chính tài khoản |
| Tạo thêm với vai trò Nhân sự | Quản lý phân ca, chứng chỉ và tổ bay |

Tài khoản mới chỉ có quyền tại sân bay được cấp, trừ quản trị viên. Các tab cùng hồ sơ trình duyệt dùng chung cookie. Dùng cửa sổ ẩn danh hoặc trình duyệt khác để đăng nhập bằng tài khoản thứ hai. Để bật MFA, chọn Tài khoản → Thiết lập MFA, quét mã bằng ứng dụng Authenticator rồi nhập mã 6 chữ số. Lưu cách khôi phục ứng dụng xác thực, đặc biệt cho admin_sams. Mã đã dùng không thể dùng lại, chờ chu kỳ mới khi cần đăng nhập lại. Khóa tài khoản kết thúc phiên đang mở.

## Lưu dữ liệu và sao lưu

- SQLite lưu tại `backend/demo/data/sams.sqlite`. Các thay đổi ghi trực tiếp vào bảng quan hệ. Bản cũ dùng `state.json`, gói này không tự nhập dữ liệu phát sinh từ tệp đó. Giữ riêng bản cũ nếu đã thao tác trước đây.
- Để sao lưu SQLite, chạy `npm run backup`. Lệnh lưu bản sao vào `backend/demo/data/backups` và kiểm tra tính toàn vẹn. Bảo vệ thư mục này vì có dữ liệu đăng nhập và thông tin MFA.
- Để mở lại bản sao, dừng máy chủ và chạy lệnh dưới. Thay đường dẫn bằng tệp sao lưu cụ thể. Lệnh tạo tệp phục hồi mới, in ra hai dòng PowerShell. Chạy hai dòng đó trong cùng cửa sổ để mở. Thư mục gốc vẫn được giữ nguyên.

~~~powershell
npm run restore -- "backend/demo/data/backups/ten-ban-sao.sqlite"
~~~

Để khởi tạo buổi demo khác, có thể chọn đường dẫn chưa tồn tại trong PowerShell. Không xóa cơ sở dữ liệu cũ.

~~~powershell
$env:SAMS_DATA_FILE = "$PWD\backend\demo\data\buoi-2.sqlite"
node scripts/start.mjs
~~~

Nếu cổng 8080 đã được sử dụng, đặt `$env:PORT="8090"` trong PowerShell rồi chạy lại `node scripts/start.mjs`. Mở http://127.0.0.1:8090. Đóng cửa sổ PowerShell để bỏ các biến tạm.

## Các cấu hình khác

- **Node.js và MySQL** dùng cùng giao diện React. Làm theo [hướng dẫn tạo CSDL và kết nối MySQL](backend/database/mysql/README.md). Dùng CSDL riêng cho lần khởi tạo đầu và giữ kín tệp `.env.mysql`.
- **Spring Boot và PostgreSQL** là [nhánh API Java](backend/src/main/java/com/acv/sams/) chạy riêng, hỗ trợ một phần F01–F03. Xem [hướng dẫn Java](docs/JAVA.md). Giao diện chạy bằng lệnh ở trên kết nối tới API Node.js. Giữ nguyên các tệp Flyway đã phát hành để bảo toàn mã kiểm tra của các bản đã triển khai.

Ba CSDL độc lập, mỗi CSDL có dữ liệu và tài khoản riêng.

## Phát triển và kiểm thử

Mở terminal tại thư mục `SAMS`. Để sửa giao diện hoặc dựng lại từ mã nguồn khi chưa có `frontend/dist`, chạy các lệnh sau. Lần cài thư viện đầu tiên cần mạng.

~~~sh
npm run install:frontend
npm run build
npm test
~~~

- `npm test` chạy các bài kiểm thử Node.js trên dữ liệu tạm. Có thể chạy độc lập với bước dựng giao diện.
- `npm run dev` khởi động Vite ở http://127.0.0.1:3000 và API ở cổng 8080. Dừng máy chủ đang dùng cổng này trước khi chạy. Sau khi sửa React, chạy lại `npm run build` để cập nhật giao diện cho `npm start`.
- [Ảnh giao diện](docs/screenshots/) minh họa bản 2.0. [Tài liệu theo vai trò và ảnh của phiên bản trước](docs/reference/) dùng để đối chiếu.

Khi đóng gói, loại trừ `node_modules`, tệp cấu hình chứa mật khẩu, dữ liệu cá nhân và bản sao lưu.
