# Bài 01 - Bốn test xanh mà không canh gì

## 1. Dạng lỗi của từng test (bản nhận được)

Số dòng tính theo `tests/booking-rules.test.js` ở commit đầu tiên `5832886`.

| Test | Dạng lỗi | Dòng nào cho thấy |
|---|---|---|
| C1 | Không so | Dòng 12: `console.log('trạng thái nhận được:', response.status)`. Chỉ in ra, không có `assert` nào. |
| C2 | So lỏng | Dòng 17: `assert.ok(response.status)`. Mã trạng thái nào cũng khác 0 nên 201 hay 400 đều qua. |
| C3 | So lỏng | Dòng 22: `assert.notEqual(response.status, 500)`. Chỉ cần không phải 500, nên 201 (đã lưu 13 buổi) cũng qua. |
| C4 | Kiểm đồ giả | Dòng 25 và 28: test tự viết hàm `isOverlapping` rồi kiểm chính hàm đó, không gọi máy chủ. |

## 2. Làm hỏng code với test cũ

Mỗi lần hỏng một chỗ trong `server/index.js`, chạy `npm test`, rồi `git checkout -- server/index.js`.

| Tiêu chí | Chỗ làm hỏng | Kết quả | `git status` sau khi trả code |
|---|---|---|---|
| C1 | Dòng 127: `if (clash)` → `if (false)` | Xanh 4/4 (test còn in ra 201) | Sạch |
| C2 | Dòng 117: bỏ `!title` | Xanh 4/4 | Sạch |
| C3 | Dòng 134: `weeks > 12` → `weeks > 99` | Xanh 4/4 | Sạch |
| C4 | Dòng 122: `end_time > ?` → `end_time >= ?` | Xanh 4/4 | Sạch |

Bằng chứng: `evidence/02-test-cu-C1.txt` đến `C4.txt`.

## 3. Sửa test

| Test | Nay kiểm gì |
|---|---|
| C1 | Lịch chồng giờ nhận đúng 409; lịch cũ còn nguyên; lịch chồng không được lưu |
| C2 | Nhận đúng 400; danh sách lịch trước và sau giống hệt nhau |
| C3 | Nhận đúng 400; không có buổi nào được lưu |
| C4 | Gọi máy chủ thật; cả hai lịch nhận 201 và đều có trong danh sách |

Chỉ tệp `tests/booking-rules.test.js` thay đổi, `server/` và `src/` giữ nguyên.

## 4. Làm hỏng lại đúng bốn chỗ đó với test mới

| Tiêu chí | Test đỏ | Dòng lỗi (nhận được !== mong đợi) | `git status` sau khi trả code |
|---|---|---|---|
| C1 | C1 (3 xanh, 1 đỏ) | `201 !== 409` | Sạch |
| C2 | C2 (3 xanh, 1 đỏ) | `201 !== 400` | Sạch |
| C3 | C3 (3 xanh, 1 đỏ) | `201 !== 400` | Sạch |
| C4 | C4 (3 xanh, 1 đỏ) | `409 !== 201` | Sạch |

Bằng chứng: `evidence/04-test-moi-C1.txt` đến `C4.txt` và ảnh `evidence/test-moi-hong-C1.png` đến `C4.png`.

## 5. Kết luận

Test xanh chỉ có nghĩa khi nó đỏ được lúc code sai. Bộ test cũ xanh cả khi code đúng lẫn khi cả bốn quy tắc bị phá.
