# API chạy tại localhost

Mọi đường dẫn dưới đây bắt đầu bằng /api/v1. Phản hồi JSON gồm code, message, data và timestamp, trừ DELETE thành công và luồng SSE. Múi giờ nghiệp vụ là UTC+7. Các chuỗi thời gian của lịch bay dùng YYYY-MM-DDTHH:mm:ss. Đây là bộ API thực hành, có những khác biệt với tài liệu đặc tả như ID chuỗi, phiên bằng cookie và trường revision.

## Phiên

GET /session kiểm tra trạng thái khởi tạo. POST /auth/setup chỉ chạy một lần khi CSDL mới, dùng password và trường demo tùy chọn. POST /auth/login nhận username, password và code nếu bật MFA. Cookie HttpOnly SameSite=Strict có thời hạn 8 giờ. POST /auth/logout nhận đối tượng rỗng. POST /auth/password, /auth/enroll và /auth/verify dùng để tự đổi mật khẩu hoặc đăng ký TOTP.

## Đồng bộ

GET /state?airport=HAN trả snapshot theo quyền. Sân bay chọn bằng query airport hoặc X-Airport-Id. POST /actions nhận JSON. Máy chủ lấy quyền từ phiên và kiểm tra revision trong giao dịch. Gặp 409 phải đọc lại dữ liệu và xác nhận ý định trước khi gửi thao tác mới. SSE /events chỉ phát tín hiệu cập nhật. Khi mất luồng, giao diện tải lại mỗi 5 giây và thử nối lại.

~~~json
{
  "airport": "HAN",
  "revision": 0,
  "action": "createFlight",
  "args": [{
    "soHieuChuyenBay": "VN220",
    "maDuongBay": "RT_HAN_SGN",
    "ngayBay": "2026-11-20",
    "gioKhoiHanhDuKien": "2026-11-20T16:00:00",
    "gioHaCanhDuKien": "2026-11-20T18:10:00"
  }]
}
~~~

## Lịch bay F03

| Phương thức | Đường dẫn | Tham số |
|---|---|---|
| GET | /routes/active | Đường bay mở tại cảng đi |
| POST | /flights | Dữ liệu như args[0] bên trên, thêm chuKyLapTuan và denNgay nếu lặp |
| DELETE | /flights/{id} | Chỉ xóa dự thảo chưa gán tài nguyên, gửi JSON có revision |
| GET | /flights/{id}/available-resources | Trả về danh sách tàu bay, cổng và các cặp khả dụng |
| POST | /flights/{id}/assign | maMayBay, maCong |
| PATCH | /flights/{id}/actual-times | gioCatCanhThucTe, gioHaCanhThucTe |
| PUT | /flights/{id}/adjust | lyDoDieuChinh, gioKhoiHanhMoi, maCongMoi, maMayBayMoi hoặc loaiDieuChinh bằng HUY_CHUYEN |
| GET | /public/fids | Công khai trường lịch, lọc airport, date, direction bằng DEPARTURE hoặc ARRIVAL |

Yêu cầu ghi dùng Content-Type application/json và revision ở thân JSON hoặc số nguyên trong If-Match. GET /f01/airports, /f02/aircrafts và /f03/flights đều yêu cầu đăng nhập. Mẫu kiểm thử có thể chạy ở backend/demo/test/http.test.mjs. Tránh đưa cookie hoặc mật khẩu vào tệp công khai.
