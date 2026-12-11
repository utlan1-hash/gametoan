# EDU GAME HUB – Hướng dẫn kết nối Firebase

## Các cổng sử dụng
- Trang chủ: https://utlan1-hash.github.io/gametoan/
- Cổng giáo viên: https://utlan1-hash.github.io/gametoan/teacher.html
- Cổng học sinh: https://utlan1-hash.github.io/gametoan/student.html

## Thành phần
- `teacher.html` / `teacher.js`: cổng giáo viên, đăng ký/đăng nhập email-mật khẩu, quản lý môn học, ngân hàng câu hỏi, xuất bản phòng chơi và xem bài nộp.
- `student.html` / `student.js`: cổng học sinh độc lập; chỉ nhập mã phòng, làm bài và nộp bài.
- `firebase-config.js`: cấu hình Firebase Web App (placeholder).
- `firestore.rules`: quy tắc tách dữ liệu giáo viên, câu hỏi công khai của bài giao, đáp án riêng và bài nộp.

## A. Tạo Firebase project
1. Mở https://console.firebase.google.com/ và tạo project mới (ví dụ EDU GAME HUB).
2. Thêm ứng dụng Web (biểu tượng </>) và sao chép cấu hình SDK.
3. Mở file `edu-game-hub/firebase-config.js` trong GitHub, thay các giá trị placeholder bằng cấu hình Web App của project.
   - Firebase Web config/API key không phải khóa Admin bí mật; vẫn phải bảo vệ dữ liệu bằng Security Rules.
   - Tuyệt đối không đưa Service Account JSON, private key hoặc Admin SDK credentials vào website.
4. Trong Firebase Authentication → Sign-in method, bật **Email/Password** và **Anonymous**.
5. Trong Firestore Database, tạo database ở chế độ production.
6. Vào Firestore → Rules, dán nội dung `edu-game-hub/firestore.rules` rồi Publish.

## B. Kiểm tra website
Sau khi cập nhật `firebase-config.js`, GitHub Actions tự triển khai lại. Thử tạo tài khoản giáo viên, tạo môn học, tạo ngân hàng và thêm câu hỏi; sau đó xuất bản phòng, mở cổng học sinh bằng mã phòng.

## C. Mô hình dữ liệu và bảo mật
- `teachers/{uid}/subjects`: môn học riêng của giáo viên.
- `teachers/{uid}/banks/{bankId}/questions`: câu hỏi gốc và đáp án gốc chỉ giáo viên sở hữu đọc được.
- `assignments/{id}/items`: bản sao câu hỏi không chứa đáp án, học sinh đọc khi phòng đang hoạt động.
- `assignments/{id}/answerKeys`: đáp án tách riêng, chỉ giáo viên sở hữu bài giao đọc được.
- `rooms/{code}`: mã tham gia và trạng thái phòng.
- `submissions/{id}`: bài nộp; học sinh chỉ đọc bài của mình, giáo viên sở hữu bài giao được xem bài nộp.

## D. Giới hạn của bản đầu
- Học sinh dùng Firebase Anonymous Auth, không cần tài khoản/mật khẩu; tên hiển thị là tên các em tự nhập.
- Cổng học sinh chưa có tài khoản cá nhân và sổ điểm lâu dài theo học sinh.
- Phần trắc nghiệm/đúng-sai/trả lời ngắn có thể được đối chiếu đáp án khi giáo viên xem bài; tự động chấm an toàn phía máy chủ, chấm tự luận, báo cáo nâng cao và quản lý lớp sẽ là giai đoạn kế tiếp.
- Các lựa chọn game hiện có gồm trắc nghiệm, đúng/sai, tính giờ và phiêu lưu dạng thử thách câu hỏi. Cơ chế chuyên biệt cho ghép đôi, vòng quay và platformer 3D tích hợp ngân hàng câu hỏi sẽ được phát triển tiếp.
- Mỗi học sinh chỉ nộp một lần cho mỗi bài giao trong bản hiện tại. Giáo viên có thể đóng phòng bằng cách đổi trạng thái `rooms/{code}.status` thành `closed` trong Firebase Console; bổ sung nút đóng phòng trên dashboard ở bản tiếp theo.

## E. Triển khai Firestore Rules bằng Firebase CLI (tùy chọn)
Ở thư mục gốc repository, sau khi cài Firebase CLI và đăng nhập, liên kết project rồi chạy:
```bash
firebase use --add
firebase deploy --only firestore:rules
```
File `firebase.json` ở thư mục gốc đã trỏ đến bộ rules này.

GitHub Pages chỉ host giao diện tĩnh. Firebase cung cấp xác thực và cơ sở dữ liệu trực tuyến. Các thao tác đăng ký, lưu dữ liệu và bảo mật phụ thuộc vào việc thầy cô tạo Firebase project, bật đúng phương thức đăng nhập và publish Firestore Rules.
