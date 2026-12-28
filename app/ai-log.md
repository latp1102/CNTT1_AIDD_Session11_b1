# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào và quyết gì |
|---|---|---|---|
| 1 | `làm vào bài 1 cho tôi ex01` (theo yêu cầu bài toán: chạy `npm test`, phân tích 4 test trong `tests/booking-rules.test.js`, thử làm hỏng từng quy tắc C1–C4 trên test cũ rồi trả code về, sau đó sửa test không sửa code và chứng minh làm hỏng lại cả 4 chỗ đều cho test đỏ, hoàn thiện `answers.md`, `ai-log.md`, `evidence/`). | Agent phân tích 3 dạng lỗi (`không so`, `so lỏng`, `kiểm đồ giả`), chứng minh test cũ xanh cả 4/4 khi làm hỏng từng tiêu chí, viết lại `tests/booking-rules.test.js` kiểm tra API thật và DB qua `listBookings()`, chứng minh test mới bắt đỏ cả 4 lỗi khi làm hỏng lại, và trả `server/index.js` về nguyên trạng. | Kiểm tra từng output chạy `npm test`, đối chiếu `docs/criteria.md` và nội dung `server/index.js` để chắc chắn code ứng dụng không bị sửa đổi và mọi assert khớp tiêu chí. |

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit |
|---|---|---|---|---|
| Trước khi làm (test cũ, code đúng) | `npm test` | `tests 4, pass 4, fail 0` | Không có (nhưng thực chất không canh quy tắc nào) | `36a0bbc` (baseline ban đầu) |
| Đỏ (test mới, khi làm hỏng từng chỗ C1–C4) | `npm test` | Mỗi lần hỏng 1 chỗ: `tests 4, pass 3, fail 1` | C1: `201 !== 409`; C2: `201 !== 400`; C3: `201 !== 400`; C4: `409 !== 201` | (thử nghiệm cục bộ rồi revert `server/index.js`) |
| Xanh (test mới, code đúng nguyên trạng) | `npm test` | `tests 4, pass 4, fail 0` | Không có | Chưa commit lên remote (người dùng tự tạo repo và push) |

## 3. Thử làm hỏng

| Làm hỏng chỗ nào | Test đỏ hay xanh | Mình làm gì tiếp |
|---|---|---|
| C1: Bỏ kiểm tra `if (clash) return send(response, 409, ...)` ở `server/index.js` | Test cũ: **Xanh** (`4/4`) / Test mới: **Đỏ** (`201 !== 409`) | Trả `server/index.js` về nguyên trạng, ghi nhận bằng chứng. |
| C2: Bỏ kiểm tra `!title` ở `server/index.js` | Test cũ: **Xanh** (`4/4`) / Test mới: **Đỏ** (`201 !== 400`) | Trả `server/index.js` về nguyên trạng, ghi nhận bằng chứng. |
| C3: Bỏ điều kiện `weeks > 12` ở `server/index.js` | Test cũ: **Xanh** (`4/4`) / Test mới: **Đỏ** (`201 !== 400`) | Trả `server/index.js` về nguyên trạng, ghi nhận bằng chứng. |
| C4: Đổi `<`, `>` thành `<=`, `>=` trong câu SQL `clashStmt` ở `server/index.js` | Test cũ: **Xanh** (`4/4`) / Test mới: **Đỏ** (`409 !== 201`) | Trả `server/index.js` về nguyên trạng, giữ bộ test mới và chạy lại `npm test` xanh `4/4`. |

## 4. Một chỗ agent làm lệch hoặc làm thiếu

- Đã kiểm: Đọc lại toàn bộ `server/index.js` (đặc biệt vùng dòng 115–140), `tests/booking-rules.test.js`, `docs/criteria.md`, và chạy `npm test` lần cuối sau khi trả `server/index.js` về nguyên trạng.
- Kết quả kiểm: Không phát hiện lệch logic so với `docs/criteria.md`; code ứng dụng giữ nguyên hoàn toàn, chỉ sửa `tests/booking-rules.test.js` và bổ sung tài liệu/bằng chứng theo yêu cầu. (Lưu ý kỹ thuật: trong quá trình chạy lệnh, thư mục `.git` tạm biến mất sau một bước kiểm tra nên ở cuối bước trả code đã đối chiếu trực tiếp nội dung `server/index.js` để đảm bảo nguyên vẹn).

## 5. Giải thích bằng lời của mình

- **Test nào canh quy tắc, nó gửi gì và mong gì?**
  - `C1`: Gửi `POST /api/bookings` tạo lịch `09:00–10:00` ngày `2099-03-02` (mong `201`), rồi gửi tiếp lịch trùng `09:30–10:30` cùng phòng/ngày; mong server trả `409` và `GET /api/bookings` vẫn chỉ có đúng 1 lịch gốc (`09:00–10:00`, trạng thái `booked`).
  - `C2`: Gửi `POST /api/bookings` với `title: ''` ngày `2099-03-03`; mong server trả `400` và `GET /api/bookings` không có bản ghi nào trong ngày đó.
  - `C3`: Đếm tổng số lịch trước khi gọi, gửi `POST /api/bookings` với `repeatWeekly: true, weeks: 13`; mong server trả `400` và tổng số lịch sau đó không đổi (không lưu buổi nào).
  - `C4`: Gửi liên tiếp 2 lịch liền kề cùng phòng ngày `2099-03-05`: `09:00–10:00` và `10:00–11:00`; mong cả hai đều trả `201` và `GET /api/bookings` lưu đủ cả 2 lịch.
- **Bộ test còn chưa canh điều gì?**
  - Chưa canh trường hợp `title` chỉ chứa khoảng trắng (`"   "`), `endTime <= startTime`, đặt lặp hợp lệ `2–12` tuần, xử lý trùng một phần tuần (`partialConflict` / `skipConflicts`), đặt lại khung giờ của lịch `cancelled`, và luồng hủy lịch (`PATCH /api/bookings/:id/cancel`) cũng như giao diện React trên trình duyệt.
