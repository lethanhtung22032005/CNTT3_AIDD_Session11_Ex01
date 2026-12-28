# Nhật ký giao việc

Agent dùng: Claude Code. Toàn bộ bài được giao trong một lần; agent tự chạy các bước bên dưới và soạn nháp nhật ký này.

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Kiểm thế nào và quyết gì |
|---|---|---|---|
| 1 | Dán toàn bộ đề Bài 01, kèm câu: "làm bài xong tự vào github của tôi đã đăng nhập sẵn tạo repo và nộp bài tôi cho phép bạn điều khiển máy tính tôi" | Bảng dạng lỗi, 4 lần làm hỏng với test cũ, bộ test đã sửa, 4 lần làm hỏng lại, `answers.md`, `evidence/` | So test cũ và test mới trên cùng bốn chỗ hỏng; `git diff --stat` xác nhận chỉ tệp test đổi. Giữ bản sửa. |

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit |
|---|---|---|---|---|
| Trước khi làm | `npm test` | 4, 4, 0 | Không có | `5832886` |
| Đỏ (code bị làm hỏng, test mới) | `npm test`, 4 lần | mỗi lần 4, 3, 1 | C1 `201 !== 409`; C2 `201 !== 400`; C3 `201 !== 400`; C4 `409 !== 201` | Không commit, đã trả code |
| Xanh | `npm test` | 4, 4, 0 | Không có | `fa72a01` |

## 3. Thử làm hỏng

| Làm hỏng chỗ nào (`server/index.js`) | Test đỏ hay xanh | Làm gì tiếp |
|---|---|---|
| C1: `if (clash)` → `if (false)` | Test cũ xanh, test mới đỏ | Thêm so 409 và kiểm lịch cũ còn nguyên |
| C2: bỏ `!title` | Test cũ xanh, test mới đỏ | Đổi `assert.ok` thành so đúng 400, kiểm không lưu |
| C3: `weeks > 12` → `weeks > 99` | Test cũ xanh, test mới đỏ | Đổi `notEqual 500` thành so đúng 400, kiểm không lưu buổi nào |
| C4: `end_time > ?` → `end_time >= ?` | Test cũ xanh, test mới đỏ | Bỏ hàm giả, gọi máy chủ thật, so 201 |

## 4. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: khi cài thư viện để mở web chụp ảnh, `npm install` làm đổi `package-lock.json`, ngoài phạm vi "chỉ sửa test".
- Phát hiện bằng cách nào: `git status` hiện `M package-lock.json`.
- Đã xử lý và kiểm lại ra sao: `git checkout -- package-lock.json`, `git status` sạch trở lại.

## 5. Giải thích

- Test nào canh quy tắc, nó gửi gì và mong gì?
  - C1 gửi 09:30–10:30 khi đã có 09:00–10:00, mong 409 và lịch cũ còn nguyên.
  - C2 gửi nội dung rỗng, mong 400 và danh sách lịch không đổi.
  - C3 gửi lặp 13 tuần, mong 400 và không buổi nào được lưu.
  - C4 gửi 10:00–11:00 sau lịch 09:00–10:00, mong 201 và cả hai lịch được lưu.
- Bộ test còn chưa canh điều gì?
  - Nội dung chỉ gồm dấu cách (máy chủ hiện chỉ kiểm chuỗi rỗng).
  - Biên hợp lệ 12 tuần và biên dưới 2 tuần.
  - Lịch chồng khi khác phòng, khác ngày, hoặc lịch cũ đã hủy.
  - Giao diện web: test chỉ gọi API.
