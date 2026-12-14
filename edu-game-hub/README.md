# EDU GAME HUB

Thư viện trò chơi giáo dục đa môn, đa cấp học, kết hợp trải nghiệm 2D và 3D. Website được triển khai tĩnh trên GitHub Pages; Firebase Authentication và Cloud Firestore cung cấp tài khoản, ngân hàng câu hỏi, phòng chơi và bài nộp.

- Trang chủ: https://utlan1-hash.github.io/gametoan/
- Cổng giáo viên: https://utlan1-hash.github.io/gametoan/teacher.html
- Cổng học sinh: https://utlan1-hash.github.io/gametoan/student.html

## Thư viện game

| Trang game | Chế độ | Nội dung |
|---|---|---|
| `games/quiz.html` | Đấu trường tri thức · 2D | Trả lời tuần tự câu hỏi trắc nghiệm, đúng/sai, trả lời ngắn hoặc tự luận. |
| `games/memory.html` | Thẻ ghi nhớ · 2D | Chọn thẻ, mở câu hỏi và lưu câu trả lời theo từng thẻ. |
| `games/wheel.html` | Vòng quay câu hỏi · 2D | Quay chọn ngẫu nhiên câu hỏi, không lặp trong một lượt. |
| `games/runner.html` | Phiêu lưu vượt chướng ngại · 3D | Nhân vật tự chạy, đổi làn, nhảy và dừng ở các cổng tri thức. |

Trang chủ có bộ lọc theo môn học, khối lớp, thể loại và trải nghiệm 2D/3D. Mỗi thẻ game mở một trang chơi độc lập. Các game có hiệu ứng âm thanh tổng hợp bằng Web Audio API, nút bật/tắt và thanh điều chỉnh âm lượng; lựa chọn âm thanh được lưu trên thiết bị. Âm thanh chỉ phát sau tương tác của người chơi theo chính sách trình duyệt.

## Luồng sử dụng ngân hàng câu hỏi

1. Giáo viên đăng nhập tại cổng giáo viên.
2. Tạo môn học và ngân hàng câu hỏi; thêm câu hỏi theo các dạng được hỗ trợ.
3. Có thể chọn **Nhập từ Word** để tải mẫu `.docx`, nhập câu hỏi theo bảng, xem trước và lưu vào ngân hàng; hoặc thêm câu thủ công. Chọn **Tạo trò chơi**, chọn chế độ 2D hoặc 3D và thời lượng.
4. Hệ thống tạo bài giao, phòng và mã tham gia; cửa sổ xuất bản hiển thị đường dẫn đến đúng trang game.
5. Học sinh mở liên kết hoặc trang game tương ứng, nhập mã phòng và tên, sau đó chơi và nộp bài.
6. Giáo viên xem bài nộp tại mục Kết quả học sinh.

Game đọc câu hỏi đã xuất bản từ `assignments/{id}/items`. Đáp án được lưu tách tại `assignments/{id}/answerKeys` và không được trang chơi tải xuống. Bài nộp được ghi vào `submissions/{id}`, kèm mã bài, mã phòng, UID học sinh và teacherId để giới hạn truy cập theo quy tắc Firestore.

## Triển khai

Repository có GitHub Actions workflow triển khai thư mục `edu-game-hub` lên GitHub Pages sau mỗi thay đổi. Workflow kiểm tra cú pháp các JavaScript module trước khi triển khai.

Cấu hình Firebase nằm trong `firebase-config.js`. Đây là Web App config dành cho trình duyệt; bảo vệ dữ liệu bằng Authentication và Firestore Security Rules. Không đặt Service Account JSON, private key hoặc Admin SDK credentials trong website.

## Phân loại trò chơi theo cách tổ chức

Thư viện trang chủ phân thành hai nhóm rõ ràng:

- **Game dành cho giáo viên:** mở trực tiếp trang `teacher-play.html?game=...` để trình chiếu và điều khiển cả lớp; không tạo phòng, học sinh không cần nhập mã. Có các hoạt động: Vòng quay may mắn, Ai sẽ được gọi tên?, Đấu trường đồng đội, Nhanh mắt – Đúng hay Sai?, Thử thách chớp nhoáng.
- **Game tạo phòng cho học sinh:** giáo viên vào cổng quản trị để tạo bài/phòng và chọn game; học sinh truy cập trang tham gia, nhập mã phòng và tên.

Ở thư viện, dùng hai bộ lọc **Game dành cho GV** và **Game tạo phòng cho HS** để không nhầm lẫn giữa hai cách tổ chức. Các trò chơi giáo viên hiện nhập câu hỏi/danh sách trực tiếp trên màn hình trò chơi; bước tích hợp chọn ngân hàng Firebase vào chế độ giáo viên sẽ được triển khai tiếp.

## Nhập ngân hàng câu hỏi từ Word\n\nTrong cổng giáo viên, chọn **Nhập từ Word**. Nút **Tải mẫu Word (.docx)** tạo mẫu có bảng 9 cột: Câu, Loại, Nội dung câu hỏi, A, B, C, D, Đáp án, Điểm. Điền một câu trên mỗi dòng và giữ nguyên hàng tiêu đề. Các loại hỗ trợ: `mcq`, `tf`, `short`, `essay`. Với trắc nghiệm, đáp án ghi A/B/C/D; đúng/sai ghi `true` hoặc `false`; trả lời ngắn ghi đáp án chuẩn; tự luận có thể để trống đáp án. Hệ thống đọc tệp ngay trong trình duyệt, hiển thị bản xem trước và kiểm tra lỗi trước khi lưu.\n\nCông thức Word dạng Equation (OMML) được chuyển về ký hiệu tuyến tính ở các cấu trúc phổ biến như phân số, số mũ, chỉ số dưới và căn thức; giáo viên cần rà soát bản xem trước, nhất là công thức phức tạp, hình vẽ hoặc nội dung nằm trong ảnh. Tệp `.doc` cũ không được hỗ trợ; hãy lưu lại thành `.docx`.\n\n## Giới hạn và giai đoạn tiếp theo

- Học sinh dùng Firebase Anonymous Auth; tên học sinh được nhập khi vào phòng. Chưa có hồ sơ học sinh dài hạn.
- Mỗi phiên học sinh chỉ nộp một lần cho mỗi bài giao.
- Trang Thẻ ghi nhớ hiện là chế độ lật thẻ câu hỏi; chưa phải dạng ghép cặp hai vế do giáo viên tự định nghĩa.
- Điểm số hiện do giáo viên xem và đánh giá từ bài nộp. Chấm điểm đáng tin cậy phía máy chủ, chống gian lận, bảng xếp hạng thời gian thực, nhập ngân hàng từ Word/Excel và quản lý lớp học sẽ được phát triển ở giai đoạn kế tiếp.
- Game 3D dùng Three.js tải từ CDN; nếu thư viện không tải được, chế độ dự phòng vẫn cho phép học sinh trả lời các cổng câu hỏi.

## Cấu trúc dữ liệu

- `teachers/{uid}/subjects`: môn học của giáo viên.
- `teachers/{uid}/banks/{bankId}/questions`: câu hỏi gốc và đáp án gốc.
- `assignments/{id}`: bản giao bài và thông tin loại game/phòng.
- `assignments/{id}/items`: câu hỏi công khai dành cho học sinh, không chứa đáp án.
- `assignments/{id}/answerKeys`: đáp án riêng chỉ giáo viên sở hữu bài giao được đọc.
- `rooms/{code}`: mã tham gia, trạng thái phòng và giáo viên sở hữu.
- `submissions/{id}`: bài nộp của học sinh.
