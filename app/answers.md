# Báo cáo phân tích và kiểm chứng test (`ex01/app`)

## 1. Phân tích lỗi của bộ test ban đầu (`tests/booking-rules.test.js`)

| Test | Dạng lỗi (`không so` / `so lỏng` / `kiểm đồ giả`) | Dòng nào cho thấy |
|---|---|---|
| C1 | Không so | Dòng 12 (`console.log('trạng thái nhận được:', response.status);`): chỉ in `response.status` ra màn hình, không có câu lệnh `assert` nào để kiểm tra mã `409` hay kiểm tra lịch cũ còn nguyên. |
| C2 | So lỏng | Dòng 17 (`assert.ok(response.status);`): chỉ kiểm tra `response.status` là giá trị truthy (mọi mã HTTP như `201`, `400`, `500` đều vượt qua), không kiểm tra đúng mã `400` và không kiểm tra dữ liệu không bị lưu. |
| C3 | So lỏng | Dòng 22 (`assert.notEqual(response.status, 500);`): chỉ kiểm tra mã trả về khác `500` (kể cả server trả `201` và lưu 13 buổi vẫn xanh), không kiểm tra mã `400` và không kiểm tra không lưu buổi nào. |
| C4 | Kiểm đồ giả | Dòng 25 và 27–29 (`const isOverlapping = ...` và `assert.equal(isOverlapping(...), false);`): tự viết lại một hàm `isOverlapping` cục bộ trong file test rồi kiểm tra chính hàm giả đó, không gọi API thật (`POST /api/bookings`) để kiểm tra server trả `201`. |

## 2. Kết quả khi làm hỏng từng tiêu chí trên bộ test cũ

Sau mỗi lần thử làm hỏng một chỗ trong `server/index.js` và chạy `npm test`, mã nguồn được trả về nguyên trạng (`git status` sạch).

| Tiêu chí làm hỏng | Cách làm hỏng trong `server/index.js` | Kết quả test cũ | Chi tiết ghi nhận |
|---|---|---|---|
| C1 | Bỏ câu lệnh `if (clash) return send(response, 409, ...)` (dòng 127) để cho phép đặt trùng giờ | **Xanh** (`4/4 pass`) | In `trạng thái nhận được: 201` nhưng không báo lỗi vì không có `assert`. |
| C2 | Bỏ điều kiện `!title` trong kiểm tra đầu vào (dòng 117) để cho phép lưu tiêu đề rỗng | **Xanh** (`4/4 pass`) | Server trả `201`, `assert.ok(201)` vẫn đúng. |
| C3 | Bỏ điều kiện `weeks > 12` (dòng 134) để cho phép đặt lặp 13 tuần | **Xanh** (`4/4 pass`) | Server trả `201`, `assert.notEqual(201, 500)` vẫn đúng. |
| C4 | Đổi `start_time < ? AND end_time > ?` thành `start_time <= ? AND end_time >= ?` (dòng 122) khiến hai lịch liền kề bị coi là trùng | **Xanh** (`4/4 pass`) | API thật trả `409`, nhưng test C4 chỉ gọi hàm `isOverlapping` cục bộ nên vẫn pass. |

## 3. Kết quả sau khi sửa `tests/booking-rules.test.js` (không sửa code ứng dụng)

Bộ test mới gọi trực tiếp API `POST /api/bookings` và `GET /api/bookings` qua `startTestServer()`, kiểm tra đúng HTTP status code và trạng thái dữ liệu lưu trong CSDL tạm:
- Khi code đúng (chưa làm hỏng): **Xanh** (`tests 4, pass 4, fail 0`).
- Khi làm hỏng lại đúng 4 chỗ trên (mỗi lần một chỗ, rồi trả code về nguyên trạng):

| Tiêu chí làm hỏng | Kết quả test mới | Lỗi test bắt được |
|---|---|---|
| C1 | **Đỏ** (`pass 3, fail 1`) | `C1` thất bại tại `tests/booking-rules.test.js:24` (`AssertionError`: `actual: 201, expected: 409`). |
| C2 | **Đỏ** (`pass 3, fail 1`) | `C2` thất bại tại `tests/booking-rules.test.js:36` (`AssertionError`: `actual: 201, expected: 400`). |
| C3 | **Đỏ** (`pass 3, fail 1`) | `C3` thất bại tại `tests/booking-rules.test.js:50` (`AssertionError`: `actual: 201, expected: 400`). |
| C4 | **Đỏ** (`pass 3, fail 1`) | `C4` thất bại tại `tests/booking-rules.test.js:71` (`AssertionError`: `actual: 409, expected: 201`). |
