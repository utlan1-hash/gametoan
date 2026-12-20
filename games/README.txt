THƯ MỤC TRÒ CHƠI games/
========================
Mỗi trò chơi là MỘT file .html riêng trong thư mục này.
Trang chủ tự đọc danh sách file .html trong thư mục games/ trên GitHub
nên chỉ cần úp file game mới lên đây là trang chủ tự hiện thêm game,
không cần sửa trang chủ.

Đặt tên file không dấu, nối bằng dấu gạch ngang, ví dụ:
  do-min.html            -> hiện thành "Do Min"
  leo-nui.html           -> hiện thành "Leo Nui"
  dua-xe-toan-hoc.html   -> hiện thành "Dua Xe Toan Hoc"

DÙNG CHUNG NGÂN HÀNG CÂU HỎI
----------------------------
File _shared.js là thư viện dùng chung, đừng xóa.
Trong game mới, chèn 3 dòng này vào đầu file:
  <script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js"></script>
  <script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js"></script>
  <script src="_shared.js"></script>

Rồi trong code:
  const game = await GameBank.load();      // tự lấy mã game, tải bộ câu hỏi giáo viên đang áp
  game.set.questions                        // danh sách câu hỏi trong ngân hàng
  game.data.classes                         // lớp học và danh sách học sinh
  game.settings                             // điểm cộng/trừ, nhạc, lớp được chơi
  const qs = GameBank.questions(game);      // câu hỏi đã xáo trộn câu và đáp án
  await GameBank.saveResult({name, className, score, correct, total, seconds});

Cách nhanh nhất: chép file do-min.html, đổi tên thành game mới rồi sửa phần chơi.
