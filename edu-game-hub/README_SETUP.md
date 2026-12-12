# EDU GAME HUB – Hướng dẫn thiết lập Firebase

## 1. Các cổng sử dụng
- Trang chủ: https://utlan1-hash.github.io/gametoan/
- Cổng giáo viên: https://utlan1-hash.github.io/gametoan/teacher.html
- Cổng học sinh: https://utlan1-hash.github.io/gametoan/student.html

## 2. Tạo Firebase project
1. Mở https://console.firebase.google.com/ và đăng nhập bằng tài khoản Google.
2. Chọn **Add project / Tạo dự án**. Đặt tên, ví dụ **EDU GAME HUB**.
3. Có thể tắt Google Analytics ở giai đoạn đầu để thiết lập đơn giản hơn.
4. Chọn **Create project / Tạo dự án**. Giữ gói **Spark (miễn phí)**; không cần thêm phương thức thanh toán để bắt đầu với các hạn mức miễn phí của Firebase.
5. Trong trang tổng quan dự án, chọn biểu tượng Web **</>** để đăng ký ứng dụng web. Đặt nickname **EDU GAME HUB Web**, rồi chọn **Register app**.
6. Ở phần Firebase SDK setup, chọn cấu hình ứng dụng (config object) và sao chép các trường `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`.

Lưu ý: Project ID không đổi được sau khi tạo. Khi tạo Firestore, chọn vị trí gần người dùng, ví dụ Singapore (`asia-southeast1`) nếu tùy chọn này có sẵn; vị trí cơ sở dữ liệu cũng không thể đổi sau khi tạo.

## 3. Kết nối cấu hình vào GitHub
1. Mở file [firebase-config.js](https://github.com/utlan1-hash/gametoan/blob/main/edu-game-hub/firebase-config.js).
2. Chọn biểu tượng cây bút **Edit**.
3. Thay sáu giá trị mẫu bằng đúng sáu giá trị vừa sao chép từ Firebase. Giữ nguyên tên trường và dấu ngoặc kép. Không tự đổi tên Project ID.
4. Chọn **Commit changes** để lưu. GitHub Actions sẽ tự chạy lại và cập nhật website.

Ví dụ cấu trúc (chỉ minh họa, không dùng các giá trị mẫu này):
```js
export const firebaseConfig = {
  apiKey: "giá-trị-apiKey-của-bạn",
  authDomain: "project-id.firebaseapp.com",
  projectId: "project-id",
  storageBucket: "giá-trị-storageBucket-Firebase-cung-cấp",
  messagingSenderId: "giá-trị-messagingSenderId",
  appId: "giá-trị-appId"
};
```

Firebase Web config là cấu hình dành cho trình duyệt, không phải khóa Admin bí mật. Bảo vệ dữ liệu bằng Firestore Security Rules. Tuyệt đối không tải lên GitHub hoặc gửi trong chat: Service Account JSON, private key, Admin SDK credentials, mật khẩu Google hay mã xác minh.

## 4. Bật đăng nhập
Trong Firebase Console:
1. Vào **Build → Authentication → Get started**.
2. Mở **Sign-in method** (hoặc **Sign-in providers**).
3. Bật **Email/Password** và lưu.
4. Bật **Anonymous** và lưu. Phương thức này cho phép học sinh vào phòng mà không cần tạo tài khoản.
5. Trong phần **Settings → Authorized domains**, kiểm tra có tên miền `utlan1-hash.github.io`. Nếu chưa có, thêm tên miền này (chỉ hostname, không thêm `https://` hay đường dẫn).

## 5. Tạo cơ sở dữ liệu Firestore
1. Vào **Build → Firestore Database → Create database**.
2. Chọn **Start in production mode**.
3. Chọn vị trí database. Ưu tiên vị trí gần người dùng và cân nhắc kỹ vì không thể đổi vị trí sau khi tạo.
4. Tạo database và chờ khởi tạo hoàn tất.
5. Mở tab **Rules**, thay nội dung bằng toàn bộ nội dung file [firestore.rules](https://github.com/utlan1-hash/gametoan/blob/main/edu-game-hub/firestore.rules), sau đó bấm **Publish**.

Không chọn test mode và không dùng quy tắc `allow read, write: if true`. Quy tắc trong repository được thiết kế để tách dữ liệu giáo viên, câu hỏi học sinh được phép xem, đáp án riêng và bài nộp.

## 6. Kiểm tra sau khi thiết lập
- Chờ GitHub Actions hoàn tất và mở [Trang chủ EDU GAME HUB](https://utlan1-hash.github.io/gametoan/).
- Mở [Cổng giáo viên](https://utlan1-hash.github.io/gametoan/teacher.html), đăng ký tài khoản bằng email và mật khẩu.
- Tạo môn học → tạo ngân hàng → thêm câu hỏi.
- Chọn **Tạo trò chơi**, chọn một trong bốn chế độ: Đấu trường tri thức (2D), Thẻ ghi nhớ (2D), Vòng quay câu hỏi (2D), Phiêu lưu vượt chướng ngại (3D), rồi xuất bản.
- Cửa sổ xuất bản hiển thị mã phòng và liên kết mở đúng trang game. Gửi liên kết hoặc mã phòng cho học sinh.
- Học sinh mở liên kết game, nhập mã phòng và tên để làm bài; bài nộp được lưu trên Firestore.
- Quay lại dashboard giáo viên → **Kết quả học sinh** để xem bài nộp; giáo viên có thể đóng phòng khi cần.

## 7. Cấu trúc dữ liệu
- `teachers/{uid}/subjects`: môn học riêng của giáo viên.
- `teachers/{uid}/banks/{bankId}/questions`: câu hỏi gốc và đáp án gốc chỉ giáo viên sở hữu đọc được.
- `assignments/{id}/items`: bản sao câu hỏi không chứa đáp án, học sinh đọc khi phòng đang hoạt động.
- `assignments/{id}/answerKeys`: đáp án tách riêng, chỉ giáo viên sở hữu bài giao đọc được.
- `rooms/{code}`: mã tham gia và trạng thái phòng.
- `submissions/{id}`: bài nộp; học sinh chỉ đọc bài của mình, giáo viên sở hữu bài giao được xem bài nộp.

## 8. Các chế độ game và giới hạn
- **Đấu trường tri thức (2D):** câu hỏi trắc nghiệm, đúng/sai, trả lời ngắn và tự luận.
- **Thẻ ghi nhớ (2D):** chọn thẻ để mở câu hỏi và lưu câu trả lời; đây là chế độ lật thẻ câu hỏi, chưa phải ghép cặp hai vế tùy biến.
- **Vòng quay câu hỏi (2D):** chọn ngẫu nhiên câu hỏi, không lặp trong một lượt chơi.
- **Phiêu lưu vượt chướng ngại (3D):** nhân vật tự chạy, đổi làn, nhảy và dừng ở các cổng tri thức. Game dùng Three.js từ CDN; nếu thư viện không tải, trang có chế độ dự phòng để vẫn làm câu hỏi.
- Học sinh dùng Firebase Anonymous Auth; tên hiển thị là tên các em nhập khi tham gia. Chưa có hồ sơ học sinh và sổ điểm lâu dài.
- Mỗi phiên học sinh chỉ nộp một lần cho mỗi bài giao.
- Chấm điểm đáng tin cậy phía máy chủ, chống gian lận, quản lý lớp, nhập Word/Excel, bảng xếp hạng thời gian thực và báo cáo nâng cao sẽ được phát triển ở giai đoạn tiếp theo.
- Câu hỏi học sinh được xem nằm trong `assignments/{id}/items`; đáp án nằm riêng trong `assignments/{id}/answerKeys`, chỉ tài khoản giáo viên sở hữu bài giao được đọc.

## 9. Triển khai Firestore Rules bằng Firebase CLI (tùy chọn)
Ở thư mục gốc repository, sau khi cài Firebase CLI và đăng nhập, liên kết project rồi chạy:
```bash
firebase use --add
firebase deploy --only firestore:rules
```
File `firebase.json` ở thư mục gốc đã trỏ đến bộ rules này.

GitHub Pages chỉ host giao diện tĩnh. Firebase cung cấp xác thực và cơ sở dữ liệu trực tuyến. Đăng ký, lưu dữ liệu và bảo mật chỉ hoạt động sau khi tạo Firebase project, thay cấu hình Web App, bật đúng phương thức đăng nhập và publish Firestore Rules.
