const JSZIP_URL = "https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm";

let zipPromise;
async function getZip() {
  if (!zipPromise) zipPromise = import(JSZIP_URL).then(m => m.default || m);
  return zipPromise;
}
const clean = value => String(value ?? "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
function xmlText(node) {
  if (!node) return "";
  const name = node.localName;
  if (name === "t") return node.textContent || "";
  if (name === "tab") return " ";
  if (name === "br" || name === "cr") return "\n";
  if (name === "f") {
    const num = node.getElementsByTagNameNS("*", "num")[0];
    const den = node.getElementsByTagNameNS("*", "den")[0];
    return "(" + xmlText(num) + ")/(" + xmlText(den) + ")";
  }
  if (name === "sSup") {
    const e = node.getElementsByTagNameNS("*", "e")[0];
    const sup = node.getElementsByTagNameNS("*", "sup")[0];
    return xmlText(e) + "^(" + xmlText(sup) + ")";
  }
  if (name === "sSub") {
    const e = node.getElementsByTagNameNS("*", "e")[0];
    const sub = node.getElementsByTagNameNS("*", "sub")[0];
    return xmlText(e) + "_(" + xmlText(sub) + ")";
  }
  if (name === "rad") {
    const e = node.getElementsByTagNameNS("*", "e")[0];
    return "√(" + xmlText(e) + ")";
  }
  if (name === "nary") {
    const sub = node.getElementsByTagNameNS("*", "sub")[0];
    const sup = node.getElementsByTagNameNS("*", "sup")[0];
    const e = node.getElementsByTagNameNS("*", "e")[0];
    return "∑" + (xmlText(sub) ? "_(" + xmlText(sub) + ")" : "") + (xmlText(sup) ? "^(" + xmlText(sup) + ")" : "") + xmlText(e);
  }
  return Array.from(node.childNodes || []).map(xmlText).join("");
}
function paragraphText(p) {
  return clean(xmlText(p)).replace(/\s*\n\s*/g, " ");
}
function cellText(cell) {
  return Array.from(cell.getElementsByTagNameNS("*", "p")).map(paragraphText).filter(Boolean).join("\n").trim();
}
function normHeader(value) {
  return clean(value).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]/g, "");
}
function questionType(value) {
  const v = normHeader(value);
  if (["mcq","tracnghiem","motdapan","chonmotdapan","multiplechoice"].includes(v)) return "mcq";
  if (["tf","dungsai","dungsai","truefalse"].includes(v)) return "tf";
  if (["short","traloingan","shortanswer"].includes(v)) return "short";
  if (["essay","tuluan"].includes(v)) return "essay";
  return "";
}
function parseQuestionRow(headers, values, rowNo) {
  const get = (...keys) => {
    const index = headers.findIndex(h => keys.includes(normHeader(h)));
    return index < 0 ? "" : clean(values[index]);
  };
  const prompt = get("noidung","cauhoi","noidungcauhoi","question");
  const type = questionType(get("loai","dangcauhoi","type")) || "mcq";
  const pointsRaw = get("diem","points");
  const points = pointsRaw ? Number(pointsRaw.replace(",", ".")) : 1;
  const options = ["a","b","c","d"].map(k => get(k, "phuongan"+k, "dap an"+k)).filter(Boolean);
  let answer = get("dapan","dung","answer","dapandung");
  if (type === "tf") {
    const a = normHeader(answer);
    if (["dung","true","1"].includes(a)) answer = "true";
    else if (["sai","false","0"].includes(a)) answer = "false";
  }
  const errors = [];
  if (!prompt) errors.push("Thiếu nội dung câu hỏi");
  if (!["mcq","tf","short","essay"].includes(type)) errors.push("Dạng câu hỏi không hợp lệ");
  if (!Number.isFinite(points) || points <= 0) errors.push("Điểm phải lớn hơn 0");
  if (type === "mcq" && options.length < 2) errors.push("Trắc nghiệm cần ít nhất 2 phương án A, B");
  if (type !== "essay" && !answer) errors.push("Thiếu đáp án");
  if (type === "mcq" && !["A","B","C","D"].includes(answer.toUpperCase())) errors.push("Đáp án trắc nghiệm phải là A, B, C hoặc D");
  return { prompt, type, options, answer: type === "tf" ? answer : answer.toUpperCase() === answer ? answer : answer, points, errors, rowNo };
}
export async function readQuestionDocx(file) {
  if (!file || !/\.docx$/i.test(file.name)) throw new Error("Vui lòng chọn tệp Word định dạng .docx.");
  const JSZip = await getZip();
  const zip = await JSZip.loadAsync(file);
  const entry = zip.file("word/document.xml");
  if (!entry) throw new Error("Không tìm thấy nội dung Word. Hãy dùng tệp .docx chuẩn, không phải .doc cũ.");
  const xml = new DOMParser().parseFromString(await entry.async("text"), "application/xml");
  if (xml.querySelector("parsererror")) throw new Error("Không đọc được cấu trúc tệp Word.");
  const tables = Array.from(xml.getElementsByTagNameNS("*", "tbl"));
  let parsed = [];
  for (const table of tables) {
    const rows = Array.from(table.getElementsByTagNameNS("*", "tr")).filter(r => r.parentNode === table);
    if (rows.length < 2) continue;
    const grid = rows.map(row => Array.from(row.children).filter(c => c.localName === "tc").map(cellText));
    const headers = grid[0].map(normHeader);
    if (!headers.some(h => ["noidung","cauhoi","noidungcauhoi"].includes(h))) continue;
    parsed = grid.slice(1).filter(row => row.some(value => clean(value))).map((row, i) => parseQuestionRow(headers, row, i + 1));
    if (parsed.length) break;
  }
  if (!parsed.length) throw new Error("Không tìm thấy bảng câu hỏi. Hãy dùng mẫu Word của EDU GAME HUB và điền dữ liệu vào bảng.");
  return parsed;
}
const escXml = s => String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const escHtml = s => String(s ?? "").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function wordRun(text, bold=false) {
  return "<w:r>" + (bold ? "<w:rPr><w:b/></w:rPr>" : "") + "<w:t xml:space=\"preserve\">" + escXml(text) + "</w:t></w:r>";
}
function wordParagraph(text="", bold=false) {
  return "<w:p>" + (text ? wordRun(text,bold) : "") + "</w:p>";
}
function wordCell(text, bold=false, width=1200) {
  return "<w:tc><w:tcPr><w:tcW w:w=\"" + width + "\" w:type=\"dxa\"/></w:tcPr>" + wordParagraph(text,bold) + "</w:tc>";
}
function wordRow(values, header=false) {
  return "<w:tr>" + values.map((v,i)=>wordCell(v,header,[500,900,3900,900,900,900,900,900,600][i]||1000)).join("") + "</w:tr>";
}
export async function downloadQuestionTemplate() {
  const JSZip = await getZip();
  const zip = new JSZip();
  const headers = ["Câu","Loại","Nội dung câu hỏi","A","B","C","D","Đáp án","Điểm"];
  const samples = [
    ["1","mcq","Tính: 2 + 3 bằng bao nhiêu?","4","5","6","7","B","1"],
    ["2","tf","Số 12 chia hết cho 3.","","","","","true","1"],
    ["3","short","Tính: 5 × 6.","","","","","30","1"],
    ["4","essay","Trình bày cách giải bài toán sau...","","","","","","2"]
  ];
  const table = "<w:tbl><w:tblPr><w:tblBorders><w:top w:val=\"single\" w:sz=\"6\"/><w:left w:val=\"single\" w:sz=\"6\"/><w:bottom w:val=\"single\" w:sz=\"6\"/><w:right w:val=\"single\" w:sz=\"6\"/><w:insideH w:val=\"single\" w:sz=\"4\"/><w:insideV w:val=\"single\" w:sz=\"4\"/></w:tblBorders></w:tblPr>" + wordRow(headers,true) + samples.map(r=>wordRow(r)).join("") + "</w:tbl>";
  const body = wordParagraph("MẪU NGÂN HÀNG CÂU HỎI – EDU GAME HUB",true) + wordParagraph("Hướng dẫn: Mỗi dòng là một câu hỏi. Không xóa hàng tiêu đề. Loại: mcq, tf, short, essay. Trắc nghiệm ghi phương án ở cột A–D và đáp án là A/B/C/D. Đúng/Sai dùng true hoặc false. Trả lời ngắn ghi đáp án chuẩn. Tự luận có thể để trống đáp án.") + wordParagraph("Công thức: nhập công thức bằng Equation (Alt + =) của Word hoặc ký hiệu văn bản thông thường. Sau khi nhập, tải tệp lên và kiểm tra bản xem trước.") + table + wordParagraph("Lưu ý: Giữ nguyên 9 cột của bảng; có thể thêm hoặc xóa dòng câu hỏi. Mỗi câu phải có nội dung, điểm và đáp án (trừ tự luận).");
  const documentXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + body + '<w:sectPr><w:pgSz w:w="15840" w:h="12240" w:orient="landscape"/><w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720"/></w:sectPr></w:body></w:document>';
  zip.file("[Content_Types].xml",'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  zip.folder("_rels").file(".rels",'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  zip.folder("word").file("document.xml",documentXml);
  const blob = await zip.generateAsync({type:"blob",mimeType:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href=url; a.download="Mau_ngan_hang_cau_hoi_EDU_GAME_HUB.docx"; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
}
export function renderImportPreview(questions) {
  const safe = escHtml;
  return '<div class="word-preview"><div class="bankitem"><b>Đã đọc '+questions.length+' câu hỏi</b><p>Kiểm tra nội dung và lỗi trước khi lưu vào ngân hàng.</p></div><div class="word-table-wrap"><table class="word-table"><thead><tr><th>#</th><th>Dạng</th><th>Nội dung</th><th>Phương án / đáp án</th><th>Điểm</th><th>Kiểm tra</th></tr></thead><tbody>' + questions.map((q,i)=>'<tr><td>'+(i+1)+'</td><td>'+safe(q.type)+'</td><td>'+safe(q.prompt)+'</td><td>'+safe(q.type==="mcq"?q.options.join(" | ")+" → "+q.answer:q.answer||"—")+'</td><td>'+safe(q.points)+'</td><td>'+(q.errors.length?'<span class="import-error">'+safe(q.errors.join("; "))+'</span>':'<span class="import-ok">Hợp lệ</span>')+'</td></tr>').join("") + '</tbody></table></div></div>';
}
