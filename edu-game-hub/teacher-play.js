const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const mode=params.get("game")||"wheel";
const configs={
 wheel:["Vòng quay may mắn","Giáo viên quay để chọn câu hỏi bất ngờ cho cả lớp.","🎡"],
 picker:["Ai sẽ được gọi tên?","Bốc thăm học sinh ngẫu nhiên để trả lời hoặc thực hiện nhiệm vụ.","🎒"],
 team:["Đấu trường đồng đội","Hai hoặc nhiều đội thi đua trả lời câu hỏi và tích lũy điểm.","🏆"],
 truefalse:["Nhanh mắt – Đúng hay Sai?","Giáo viên trình chiếu nhận định, cả lớp suy nghĩ rồi cùng chốt đáp án.","⚖️"],
 lightning:["Thử thách chớp nhoáng","Đưa ra câu hỏi liên tiếp, tính điểm nhanh cho các đội.","⚡"]
};
const cfg=configs[mode]||configs.wheel;
$("gameTitle").textContent=cfg[0];$("gameDescription").textContent=cfg[1];
const demos=["Số nguyên tố nhỏ nhất là số nào?","Tổng ba góc trong một tam giác bằng bao nhiêu độ?","12 × 8 bằng bao nhiêu?","Thủ đô của Việt Nam là thành phố nào?","Thiết bị nào dùng để nhập dữ liệu vào máy tính?"];
const demoAnswers=["2","180°","96","Hà Nội","Bàn phím"];
let questions=[],answers=[],index=0,teams=[],scores={},students=[],drawn=[];
function parseSetup(){questions=$("questionInput").value.split(/\n+/).map(x=>x.trim()).filter(Boolean);answers=$("answerInput").value.split(/\n+/).map(x=>x.trim());students=$("studentNames").value.split(/\n+/).map(x=>x.trim()).filter(Boolean);teams=$("teamNames").value.split(",").map(x=>x.trim()).filter(Boolean);if(!teams.length)teams=["Đội 1","Đội 2"];scores=Object.fromEntries(teams.map(t=>[t,0]));index=0;drawn=[];render();}
function loadDemo(){ $("questionInput").value=demos.join("\n");$("answerInput").value=demoAnswers.join("\n");if(!$("teamNames").value.trim())$("teamNames").value="Đội Mặt Trời, Đội Mặt Trăng";parseSetup();}
function scoreboard(){if(!teams.length){$("scoreboard").innerHTML="";return}$("scoreboard").innerHTML=teams.map(t=>'<div class="tp-score">'+t+'<strong>'+scores[t]+' điểm</strong><div><button data-team="'+t+'" data-add="1">+1</button> <button data-team="'+t+'" data-add="-1">−1</button></div></div>').join("");$("scoreboard").querySelectorAll("button").forEach(b=>b.onclick=()=>{scores[b.dataset.team]=Math.max(0,(scores[b.dataset.team]||0)+Number(b.dataset.add));scoreboard();});}
function controls(buttons){$("stageControls").innerHTML=buttons.map(b=>'<button class="'+(b.primary?'primary':'')+'" id="'+b.id+'">'+b.label+'</button>').join("");buttons.forEach(b=>$(b.id).onclick=b.action);}
function questionCard(q,a,show=false){$("playArea").innerHTML='<div class="tp-big-emoji">'+cfg[2]+'</div><div class="tp-sub">CÂU HỎI '+(index+1)+' / '+Math.max(questions.length,1)+'</div><div class="tp-question">'+q+'</div>'+(show?'<div class="tp-answer">ĐÁP ÁN: '+(a||"Giáo viên nhận xét")+'</div>':'<div class="tp-sub">Hãy suy nghĩ và đưa ra câu trả lời!</div>');}
function render(){ $("roundLabel").textContent=questions.length?('NGÂN HÀNG: '+questions.length+' CÂU'):'CHƯA CÓ CÂU HỎI';scoreboard();
 if(mode==="picker"){picker();return}
 if(!questions.length){$("playArea").innerHTML='<div class="tp-big-emoji">'+cfg[2]+'</div><div class="tp-question">Sẵn sàng khuấy động lớp học?</div><p class="tp-sub">Nhập câu hỏi hoặc danh sách học sinh ở bảng thiết lập, sau đó bấm Cập nhật trò chơi.</p>';controls([{id:"startDemo",label:"Chơi thử với câu hỏi mẫu",primary:true,action:loadDemo}]);return}
 if(mode==="team"||mode==="lightning"){questionCard(questions[index%questions.length],answers[index%answers.length]);controls([{id:"reveal",label:"Hiện đáp án",action:()=>questionCard(questions[index%questions.length],answers[index%answers.length],true)},{id:"next",label:"Câu tiếp theo →",primary:true,action:()=>{index=(index+1)%questions.length;render();}}]);}
 else if(mode==="truefalse"){questionCard(questions[index%questions.length],answers[index%answers.length]);controls([{id:"true",label:"✓ ĐÚNG",action:()=>questionCard(questions[index%questions.length],"ĐÚNG",true)},{id:"false",label:"✕ SAI",action:()=>questionCard(questions[index%questions.length],"SAI",true)},{id:"next",label:"Nhận định tiếp theo →",primary:true,action:()=>{index=(index+1)%questions.length;render();}}]);}
 else {questionCard(questions[index%questions.length],answers[index%answers.length]);controls([{id:"spin",label:"QUAY CÂU HỎI 🎡",primary:true,action:()=>{index=Math.floor(Math.random()*questions.length);questionCard(questions[index],answers[index],false);$("roundLabel").textContent="ĐÃ CHỌN CÂU "+(index+1);}},{id:"reveal",label:"Hiện đáp án",action:()=>questionCard(questions[index],answers[index],true)}]);}
}
function picker(){if(!students.length){$("playArea").innerHTML='<div class="tp-big-emoji">🎒</div><div class="tp-question">Ai sẽ được gọi tên?</div><p class="tp-sub">Nhập danh sách học sinh ở bảng bên trái.</p>';controls([]);return}$("playArea").innerHTML='<div class="tp-big-emoji">🎲</div><div class="tp-sub">BỐC THĂM NGẪU NHIÊN</div><div class="tp-student">'+(drawn.at(-1)||"Sẵn sàng?")+'</div><p class="tp-sub">Đã gọi '+drawn.length+' / '+students.length+' học sinh</p>';controls([{id:"draw",label:"BỐC THĂM NGAY!",primary:true,action:()=>{let pool=students.filter(s=>!drawn.includes(s));if(!pool.length){drawn=[];pool=students;}$("roundLabel").textContent="ĐÃ BỐC THĂM";drawn.push(pool[Math.floor(Math.random()*pool.length)]);picker();}},{id:"resetDraw",label:"Đặt lại danh sách",action:()=>{drawn=[];picker();}}]);}
$("loadDemo").onclick=loadDemo;$("applySetup").onclick=parseSetup;
if(mode==="picker"){$("questionInput").closest("label").hidden=true;$("answerInput").closest("label").hidden=true;}else{$("studentNames").closest("label").hidden=mode!=="picker";}
loadDemo();if(mode==="picker")picker();
