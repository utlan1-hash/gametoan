const games = [
  {
    id: "quiz", file: "quiz.html", audience: "room", title: "Đấu trường tri thức",
    description: "Bứt tốc qua những câu hỏi trắc nghiệm, chinh phục từng cấp độ kiến thức.",
    genre: "quiz", genreLabel: "TRẮC NGHIỆM", mode: "2D",
    emoji: "🏆", floatA: "✦", floatB: "⚡", colors: ["#315f99", "#68458f"],
    subjects: ["math","it","science","literature","english","history","arts"],
    minGrade: 1, maxGrade: 12, gradeLabel: "Lớp 1–12"
  },
  {
    id: "memory", file: "memory.html", audience: "room", title: "Thẻ ghi nhớ",
    description: "Lật mở từng thẻ, gọi lại kiến thức và hoàn thành bộ câu hỏi của lớp.",
    genre: "memory", genreLabel: "GHI NHỚ", mode: "2D",
    emoji: "🧩", floatA: "💡", floatB: "✨", colors: ["#985283", "#4a4d91"],
    subjects: ["math","science","literature","english","history"],
    minGrade: 1, maxGrade: 8, gradeLabel: "Lớp 1–8"
  },
  {
    id: "wheel", file: "wheel.html", audience: "room", title: "Vòng quay câu hỏi",
    description: "Quay chọn thử thách ngẫu nhiên từ ngân hàng câu hỏi và trả lời cùng lớp.",
    genre: "wheel", genreLabel: "VÒNG QUAY", mode: "2D",
    emoji: "🎡", floatA: "⭐", floatB: "🎯", colors: ["#237c83", "#4e5eaa"],
    subjects: ["math","it","science","literature","english","history","arts"],
    minGrade: 1, maxGrade: 12, gradeLabel: "Lớp 1–12"
  },
  {
    id: "runner", file: "runner.html", audience: "room", title: "Phiêu lưu vượt chướng ngại",
    description: "Bước vào thế giới 3D, chạy, nhảy qua chướng ngại và vượt các cổng tri thức.",
    genre: "runner", genreLabel: "PHIÊU LƯU 3D", mode: "3D",
    emoji: "🧑🏻‍🚀", floatA: "🪐", floatB: "💎", colors: ["#267d75", "#43579a"],
    subjects: ["math","it","science","history"],
    minGrade: 3, maxGrade: 9, gradeLabel: "Lớp 3–9"
  }

  { id:"teacher-wheel",file:"wheel",audience:"teacher",title:"Vòng quay may mắn",description:"Giáo viên quay chọn câu hỏi bất ngờ để khuấy động tiết học.",genre:"teacher",genreLabel:"TƯƠNG TÁC LỚP",mode:"2D",emoji:"🎡",floatA:"✨",floatB:"🎯",colors:["#237c83","#4e5eaa"],subjects:["math","it","science","literature","english","history","arts"],minGrade:1,maxGrade:12,gradeLabel:"Lớp 1–12"},
  { id:"teacher-picker",file:"picker",audience:"teacher",title:"Ai sẽ được gọi tên?",description:"Bốc thăm học sinh ngẫu nhiên, công bằng và đầy bất ngờ.",genre:"teacher",genreLabel:"BỐC THĂM",mode:"2D",emoji:"🎒",floatA:"🎲",floatB:"⭐",colors:["#985283","#4a4d91"],subjects:["math","it","science","literature","english","history","arts"],minGrade:1,maxGrade:12,gradeLabel:"Lớp 1–12"},
  { id:"teacher-team",file:"team",audience:"teacher",title:"Đấu trường đồng đội",description:"Chia đội, trình chiếu câu hỏi và cộng trừ điểm trực tiếp trên lớp.",genre:"teacher",genreLabel:"THI ĐUA ĐỘI",mode:"2D",emoji:"🏆",floatA:"⚡",floatB:"🥇",colors:["#315f99","#68458f"],subjects:["math","it","science","literature","english","history","arts"],minGrade:1,maxGrade:12,gradeLabel:"Lớp 1–12"},
  { id:"teacher-tf",file:"truefalse",audience:"teacher",title:"Nhanh mắt – Đúng hay Sai?",description:"Trình chiếu nhận định, cho cả lớp dự đoán rồi công bố đáp án.",genre:"teacher",genreLabel:"ĐÚNG / SAI",mode:"2D",emoji:"⚖️",floatA:"✓",floatB:"✕",colors:["#267d75","#43579a"],subjects:["math","it","science","literature","english","history"],minGrade:1,maxGrade:12,gradeLabel:"Lớp 1–12"},
  { id:"teacher-lightning",file:"lightning",audience:"teacher",title:"Thử thách chớp nhoáng",description:"Chuỗi câu hỏi tốc độ dành cho hoạt động khởi động và củng cố.",genre:"teacher",genreLabel:"TỐC ĐỘ",mode:"2D",emoji:"⚡",floatA:"🔥",floatB:"💡",colors:["#a05b36","#68458f"],subjects:["math","it","science","literature","english","history","arts"],minGrade:3,maxGrade:12,gradeLabel:"Lớp 3–12"},
];

const subjectNames = {
  math: "Toán học", it: "Tin học", science: "Khoa học tự nhiên",
  literature: "Ngữ văn", english: "Tiếng Anh",
  history: "Lịch sử & Địa lý", arts: "Nghệ thuật & Liên môn"
};

const $ = id => document.getElementById(id);
const grid = $("gameGrid");
const search = $("searchGame");
const subjectFilter = $("subjectFilter");
const gradeFilter = $("gradeFilter");
const genreFilter = $("genreFilter");
let modeFilter = "all";
let audienceFilter = "all";

function gradeRange(value) {
  if (value === "1") return [1,2];
  if (value === "3") return [3,5];
  if (value === "6") return [6,8];
  if (value === "9") return [9,10];
  if (value === "11") return [11,12];
  return null;
}

function cardTemplate(game) {
  return `
    <article class="game-card">
      <div class="game-art" style="--art-a:${game.colors[0]};--art-b:${game.colors[1]}">
        <span class="game-kind">${game.mode} MODE</span>
        <span class="art-orbit"></span>
        <span class="art-float one">${game.floatA}</span>
        <span class="art-float two">${game.floatB}</span>
        <span class="art-emoji">${game.emoji}</span>
      </div>
      <div class="game-content">
        <div class="game-tags">
          <span class="game-tag">${game.genreLabel}</span>
          <span class="game-tag neutral">${game.audience==="teacher"?"DÀNH CHO GV":"TẠO PHÒNG HS"}</span>
        </div>
        <h3>${game.title}</h3>
        <p>${game.description}</p>
        <div class="game-meta"><span>▣ ${game.gradeLabel}</span><span>◈ Đa môn học</span></div>
        <a class="game-action" href="${game.audience==="teacher"?"teacher-play.html?game="+game.file:"teacher.html"}">${game.audience==="teacher"?"Mở trò chơi cho lớp":"GV tạo phòng cho HS"} <span>↗</span></a>
      </div>
    </article>`;
}

function renderGames() {
  const keyword = search.value.trim().toLocaleLowerCase("vi");
  const subject = subjectFilter.value;
  const grade = gradeRange(gradeFilter.value);
  const genre = genreFilter.value;

  const filtered = games.filter(game => {
    const searchText = [game.title, game.description, game.genreLabel,
      game.gradeLabel, game.mode, ...game.subjects.map(x => subjectNames[x])].join(" ").toLocaleLowerCase("vi");
    const matchesSearch = !keyword || searchText.includes(keyword);
    const matchesSubject = subject === "all" || game.subjects.includes(subject);
    const matchesGrade = !grade || (game.maxGrade >= grade[0] && game.minGrade <= grade[1]);
    const matchesGenre = genre === "all" || game.genre === genre;
    const matchesMode = modeFilter === "all" || game.mode === modeFilter;
    const matchesAudience = audienceFilter === "all" || game.audience === audienceFilter;
    return matchesSearch && matchesSubject && matchesGrade && matchesGenre && matchesMode && matchesAudience;
  });

  grid.innerHTML = filtered.map(cardTemplate).join("");
  $("catalogCount").textContent = String(filtered.length).padStart(2,"0") + " trò chơi";
  $("emptyState").hidden = filtered.length > 0;
  grid.hidden = filtered.length === 0;
}

[search, subjectFilter, gradeFilter, genreFilter].forEach(el => el.addEventListener("input", renderGames));
document.querySelectorAll(".mode-tab").forEach(button => {
  button.addEventListener("click", () => {
    modeFilter = button.dataset.mode;
    document.querySelectorAll(".mode-tab").forEach(item => item.classList.toggle("selected", item === button));
    renderGames();
  });
});

function resetFilters() {
  search.value = "";
  subjectFilter.value = "all";
  gradeFilter.value = "all";
  genreFilter.value = "all";
  modeFilter = "all";
  audienceFilter = "all";
  document.querySelectorAll(".audience-tab").forEach(item => item.classList.toggle("selected", item.dataset.audience === "all"));
  document.querySelectorAll(".mode-tab").forEach(item => item.classList.toggle("selected", item.dataset.mode === "all"));
  renderGames();
}
document.querySelectorAll(".audience-tab").forEach(button => button.addEventListener("click",()=>{audienceFilter=button.dataset.audience;document.querySelectorAll(".audience-tab").forEach(item=>item.classList.toggle("selected",item===button));renderGames();}));
$("resetFilters").addEventListener("click", resetFilters);
$("resetEmpty").addEventListener("click", resetFilters);
renderGames();
