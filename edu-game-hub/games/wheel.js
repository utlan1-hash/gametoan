import { mountGame, renderAnswerControl } from "./game-core.js";
import { playSfx } from "./sound.js";

mountGame({
  acceptedTypes: ["wheel", "speed"],
  onReady(session) {
    const $ = id => document.getElementById(id);
    const items = session.items;
    const order = items.map((_, index) => index).sort(() => Math.random() - 0.5);
    let position = 0;
    let current = null;
    let angle = 0;

    $("wheelStatus").textContent = "Có " + items.length + " câu hỏi đang chờ em.";
    $("wheelProgress").textContent = "0 / " + items.length + " câu đã trả lời";

    function showProgress() {
      const count = session.answeredCount();
      $("wheelProgress").textContent = count + " / " + items.length + " câu đã trả lời";
      $("progressFill").style.width = (count / items.length * 100) + "%";
      $("submitGame").hidden = count !== items.length;
    }

    $("spinButton").addEventListener("click", () => {
      if (current && !session.hasAnswer(current.id)) {
        $("wheelStatus").textContent = "Hãy trả lời câu hỏi đang mở trước khi quay tiếp.";
        return;
      }
      if (position >= order.length) return;
      const button = $("spinButton");
      button.disabled = true;
      playSfx("spin");
      angle += 1080 + Math.random() * 1080;
      $("wheelDisc").style.transform = "rotate(" + angle + "deg)";
      $("wheelStatus").textContent = "Đang chọn thử thách...";
      window.setTimeout(() => {
        playSfx("wheelStop");
        current = items[order[position]];
        position += 1;
        $("wheelQuestion").hidden = false;
        $("wheelQuestionNumber").textContent = "CÂU " + position + " / " + items.length;
        $("wheelPoints").textContent = (current.points || 1) + " ĐIỂM";
        $("wheelPrompt").textContent = current.prompt || "";
        $("wheelFeedback").textContent = "Chọn hoặc nhập câu trả lời để ghi nhận thử thách.";
        renderAnswerControl($("wheelAnswer"), current, session.responses[current.id], value => {
          session.saveAnswer(current.id, value);
          $("wheelFeedback").textContent = "✓ Đã ghi nhận câu trả lời. Em có thể quay tiếp.";
          $("wheelStatus").textContent = "Đã chọn xong câu " + position + ".";
          $("spinButton").textContent = position < items.length ? "QUAY CÂU TIẾP THEO ↻" : "ĐÃ HẾT CÂU HỎI";
          button.disabled = false;
          showProgress();
        });
        $("spinButton").textContent = position < items.length ? "QUAY CÂU TIẾP THEO ↻" : "ĐÃ HẾT CÂU HỎI";
        $("wheelStatus").textContent = "Thử thách số " + position + " đã xuất hiện!";
        button.disabled = false;
        if (position >= items.length) button.disabled = true;
        showProgress();
      }, 1600);
    });

    $("spinButton").textContent = "QUAY NGAY! ↻";
    $("submitGame").hidden = true;
  }
});
