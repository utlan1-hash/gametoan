import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { getFirestore, doc, getDoc, collection, getDocs, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
import { firebaseConfig } from "../firebase-config.js";
import { initSoundControls, playSfx } from "./sound.js";

// A named app keeps a student's anonymous game session separate from a teacher's email session.
const appName = "edu-game-player";
const playerApp = getApps().find(app => app.name === appName) || initializeApp(firebaseConfig, appName);
const auth = getAuth(playerApp);
const db = getFirestore(playerApp);
const $ = id => document.getElementById(id);

export function escapeGameText(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[ch]));
}

export function renderAnswerControl(container, question, currentValue, onChange) {
  const value = String(currentValue ?? "");
  const type = question.type || "mcq";
  if (type === "mcq") {
    container.innerHTML = '<div class="answer-grid">' + (question.options || []).map((option, index) => {
      const letter = String.fromCharCode(65 + index);
      const selected = value === letter ? " selected" : "";
      return '<button type="button" class="answer-choice' + selected + '" data-answer="' + letter + '">' +
        '<span class="answer-letter">' + letter + '</span>' + escapeGameText(option) + '</button>';
    }).join("") + '</div>';
    container.querySelectorAll("[data-answer]").forEach(button => {
      button.addEventListener("click", () => {
        container.querySelectorAll("[data-answer]").forEach(item => item.classList.toggle("selected", item === button));
        playSfx("select");
        onChange(button.dataset.answer);
      });
    });
    return;
  }

  if (type === "tf") {
    container.innerHTML = '<div class="answer-grid">' +
      '<button type="button" class="answer-choice' + (value === "true" ? " selected" : "") + '" data-answer="true"><span class="answer-letter">✓</span>Đúng</button>' +
      '<button type="button" class="answer-choice' + (value === "false" ? " selected" : "") + '" data-answer="false"><span class="answer-letter">✕</span>Sai</button>' +
      '</div>';
    container.querySelectorAll("[data-answer]").forEach(button => {
      button.addEventListener("click", () => {
        container.querySelectorAll("[data-answer]").forEach(item => item.classList.toggle("selected", item === button));
        playSfx("select");
        onChange(button.dataset.answer);
      });
    });
    return;
  }

  const placeholder = type === "essay" ? "Trình bày câu trả lời của em..." : "Nhập đáp án của em...";
  container.innerHTML = '<textarea class="answer-text" maxlength="5000" placeholder="' + placeholder + '">' +
    escapeGameText(value) + '</textarea><div class="answer-hint">' +
    (type === "essay" ? "Em hãy trình bày rõ ý và viết đầy đủ." : "Nhập đáp án rồi tiếp tục.") + '</div>';
  const textarea = container.querySelector("textarea");
  textarea.addEventListener("input", () => onChange(textarea.value.trim()));
}

export function mountGame({ acceptedTypes, onReady }) {
  initSoundControls();
  const joinForm = $("joinForm");
  const joinMessage = $("joinMessage");
  const roomInput = $("roomCode");
  const nameInput = $("studentName");
  const joinPanel = $("joinPanel");
  const gameStage = $("gameStage");
  const donePanel = $("donePanel");
  const submitButton = $("submitGame");
  const params = new URLSearchParams(location.search);

  if (params.get("room")) roomInput.value = params.get("room").toUpperCase();
  if (params.get("name")) nameInput.value = params.get("name");

  if (!firebaseConfig.apiKey || firebaseConfig.apiKey.startsWith("PASTE_")) {
    joinMessage.textContent = "Trang game chưa được cấu hình Firebase.";
    return;
  }

  joinForm.addEventListener("submit", async event => {
    event.preventDefault();
    const roomCode = roomInput.value.trim().toUpperCase();
    const studentName = nameInput.value.trim();
    if (!roomCode || !studentName) return;

    const joinButton = joinForm.querySelector("button[type=submit]");
    joinButton.disabled = true;
    joinMessage.textContent = "Đang kết nối phòng chơi...";
    try {
      if (!auth.currentUser) await signInAnonymously(auth);

      const roomSnapshot = await getDoc(doc(db, "rooms", roomCode));
      if (!roomSnapshot.exists()) throw new Error("Không tìm thấy mã phòng. Em hãy kiểm tra lại mã nhé.");
      const room = roomSnapshot.data();
      if (room.status !== "active") throw new Error("Phòng chơi này đã được giáo viên đóng.");

      const assignmentSnapshot = await getDoc(doc(db, "assignments", room.assignmentId));
      if (!assignmentSnapshot.exists()) throw new Error("Bài chơi không còn khả dụng.");
      const assignment = { id: assignmentSnapshot.id, ...assignmentSnapshot.data() };
      if (assignment.status !== "published" || assignment.roomCode !== roomCode) {
        throw new Error("Mã phòng không khớp với bài chơi.");
      }
      if (room.teacherId !== assignment.teacherId) {
        throw new Error("Thông tin phòng chơi không hợp lệ.");
      }
      const accepted = new Set(acceptedTypes || []);
      if (accepted.size && !accepted.has(assignment.gameType)) {
        throw new Error("Mã phòng này thuộc chế độ trò chơi khác. Hãy mở đúng trang game mà giáo viên đã chọn.");
      }

      const itemSnapshot = await getDocs(collection(db, "assignments", assignment.id, "items"));
      const items = itemSnapshot.docs
        .map(item => ({ id: item.id, ...item.data() }))
        .sort((a, b) => Number(a.order || 0) - Number(b.order || 0));
      if (!items.length) throw new Error("Ngân hàng câu hỏi của phòng này đang trống.");

      joinPanel.hidden = true;
      gameStage.hidden = false;
      $("gameTitle").textContent = assignment.title || "Thử thách tri thức";
      $("gameSubject").textContent = [assignment.subjectName, assignment.grade ? "Khối " + assignment.grade : ""].filter(Boolean).join(" · ");
      $("playerBadge").textContent = "🎒 " + studentName;
      $("gameMessage").textContent = "";

      const responses = {};
      let submitted = false;
      let timerHandle = null;
      const session = {
        assignment, items, studentName, roomCode, responses,
        saveAnswer(questionId, answer) {
          responses[questionId] = String(answer ?? "");
        },
        hasAnswer(questionId) {
          return String(responses[questionId] ?? "").trim().length > 0;
        },
        answeredCount() {
          return Object.values(responses).filter(value => String(value).trim() !== "").length;
        },
        async finish() {
          if (submitted) return;
          submitted = true;
          submitButton.disabled = true;
          submitButton.textContent = "Đang gửi bài...";
          try {
            const submissionId = assignment.id + "_" + auth.currentUser.uid;
            await setDoc(doc(db, "submissions", submissionId), {
              assignmentId: assignment.id,
              roomCode,
              teacherId: assignment.teacherId,
              studentUid: auth.currentUser.uid,
              studentName,
              responses,
              status: "submitted",
              submittedAt: serverTimestamp()
            });
            if (timerHandle) clearInterval(timerHandle);
            playSfx("finish");
            window.dispatchEvent(new Event("edugh:game-submitted"));
            gameStage.hidden = true;
            donePanel.hidden = false;
            $("doneName").textContent = studentName;
          } catch (error) {
            submitted = false;
            submitButton.disabled = false;
            submitButton.textContent = "Nộp bài";
            $("gameMessage").textContent = error.code === "permission-denied"
              ? "Không thể nộp bài. Có thể em đã nộp bài bằng phiên này hoặc phòng vừa được đóng."
              : (error.message || "Chưa gửi được bài. Em thử lại nhé.");
          }
        }
      };

      submitButton.addEventListener("click", () => session.finish());
      submitButton.hidden = false;
      if (Number(assignment.duration) > 0) {
        let remaining = Math.round(Number(assignment.duration) * 60);
        const timer = $("timerDisplay");
        timer.hidden = false;
        const paint = () => {
          timer.textContent = "⏱ " + Math.floor(remaining / 60) + ":" + String(remaining % 60).padStart(2, "0");
        };
        paint();
        timerHandle = setInterval(() => {
          remaining -= 1;
          paint();
          if (remaining <= 0) {
            clearInterval(timerHandle);
            timerHandle = null;
            session.finish();
          }
        }, 1000);
      } else {
        $("timerDisplay").hidden = true;
      }

      await onReady(session);
    } catch (error) {
      joinMessage.textContent = error.message || "Không thể tham gia phòng chơi.";
    } finally {
      joinButton.disabled = false;
    }
  });
}
