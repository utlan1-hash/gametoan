import { mountGame, renderAnswerControl } from "./game-core.js";

mountGame({
  acceptedTypes: ["quiz", "truefalse"],
  onReady(session) {
    const $ = id => document.getElementById(id);
    let index = 0;
    const items = session.items;

    function render() {
      const question = items[index];
      $("questionNumber").textContent = "CÂU " + (index + 1) + " / " + items.length;
      $("questionPoints").textContent = (question.points || 1) + " ĐIỂM";
      $("questionType").textContent = ({
        mcq: "TRẮC NGHIỆM", tf: "ĐÚNG / SAI", short: "TRẢ LỜI NGẮN", essay: "TỰ LUẬN"
      })[question.type] || "CÂU HỎI";
      $("questionPrompt").textContent = question.prompt || "";
      $("progressFill").style.width = ((index + 1) / items.length * 100) + "%";
      $("prevQuestion").disabled = index === 0;
      $("nextQuestion").hidden = index === items.length - 1;
      $("submitGame").hidden = index !== items.length - 1;
      $("answerFeedback").textContent = session.hasAnswer(question.id) ? "✓ Đã lưu câu trả lời của em." : "Chọn hoặc nhập câu trả lời để tiếp tục.";
      renderAnswerControl($("answerArea"), question, session.responses[question.id], value => {
        session.saveAnswer(question.id, value);
        $("answerFeedback").textContent = "✓ Câu trả lời đã được lưu.";
      });
    }

    $("prevQuestion").addEventListener("click", () => { if (index > 0) { index -= 1; render(); } });
    $("nextQuestion").addEventListener("click", () => { if (index < items.length - 1) { index += 1; render(); } });
    render();
  }
});
