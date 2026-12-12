import { mountGame, renderAnswerControl } from "./game-core.js";
import { playSfx } from "./sound.js";

mountGame({
  acceptedTypes: ["memory"],
  onReady(session) {
    const $ = id => document.getElementById(id);
    let current = 0;
    const items = session.items;

    function renderDeck() {
      $("memoryDeck").innerHTML = items.map((question, index) => {
        const done = session.hasAnswer(question.id);
        const selected = index === current;
        return '<button type="button" class="memory-tile' + (done ? ' done' : '') + '" data-card="' + index + '" aria-pressed="' + selected + '">' +
          '<span>' + (done ? '✓' : selected ? '✦' : '❔') + '</span>' +
          'THẺ ' + String(index + 1).padStart(2, "0") +
          (done ? '<small>ĐÃ LƯU</small>' : '') + '</button>';
      }).join("");
      $("memoryDeck").querySelectorAll("[data-card]").forEach(button => {
        button.addEventListener("click", () => {
          playSfx("flip");
          current = Number(button.dataset.card);
          renderDeck();
          renderQuestion();
        });
      });
      const completed = session.answeredCount();
      $("memoryStatus").textContent = completed === items.length
        ? "Tuyệt vời! Em đã mở và trả lời tất cả thẻ."
        : "Đã hoàn thành " + completed + " / " + items.length + " thẻ. Chọn thẻ tiếp theo!";
      $("memoryProgress").textContent = completed + " / " + items.length + " thẻ đã hoàn thành";
      $("submitGame").hidden = completed !== items.length;
    }

    function renderQuestion() {
      const question = items[current];
      $("memoryDetail").innerHTML =
        '<div class="question-meta"><span>THẺ ' + (current + 1) + ' / ' + items.length + '</span><span>' +
        (question.points || 1) + ' ĐIỂM</span></div><h2>' + escapeText(question.prompt) + '</h2>' +
        '<div id="memoryAnswer"></div><div class="answer-hint">Câu trả lời sẽ được lưu khi em chọn hoặc nhập đáp án.</div>';
      renderAnswerControl($("memoryAnswer"), question, session.responses[question.id], value => {
        session.saveAnswer(question.id, value);
        renderDeck();
      });
    }

    function escapeText(value) {
      return String(value ?? "").replace(/[&<>"]/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[ch]));
    }

    renderDeck();
    renderQuestion();
  }
});
