// ===== import.js TXT导入、编码、目录解析模块 =====
const fileTxtInput = $("#fileTxt");

// 编码解码
function decodeBuffer(u8Array, enc) {
  let buf = u8Array;
  // 去掉UTF‑8 BOM
  if(buf.length >=3 && buf[0]===0xEF && buf[1]===0xBB && buf[2]===0xBF){
    buf = buf.slice(3);
  }
  if(enc === "utf-8"){
    return new TextDecoder("utf-8").decode(buf);
  }
  if(enc === "gb18030"){
    return new TextDecoder("gb18030").decode(buf);
  }
  // auto模式，先utf‑8，出现乱码就切gb18030
  let txt = new TextDecoder("utf-8", {fatal:false}).decode(buf);
  if(/\uFFFD/.test(txt)){
    txt = new TextDecoder("gb18030").decode(buf);
  }
  return txt;
}

// 判断是否章节行
const CHAPTER_RE = /^(第[0-9零一二三四五六七八九十百千万两]+[章节回卷部篇集折]|[【\[]?\s*(序章|序言|楔子|引子|前言|尾声|终章|后记|番外)|Chapter\s*[0-9IVXLivxl]+)/i;
function isChapterLine(s){
  s = s.trim();
  if(!s || s.length>45) return false;
  return CHAPTER_RE.test(s);
}

//解析文本，拆成p段落，顺便生成目录
function parseTextToHtml(rawText){
  const lines = rawText.replace(/\r\n?/g,"\n").split("\n");
  chapters = [];
  let html = "";
  for(let i=0;i<lines.length;i++){
    let line = lines[i].replace(/\u3000/g," ").trim();
    if(!line) continue;
    if(isChapterLine(line)){
      chapters.push(line);
    }
    html += `<p>${esc(line)}</p>`;
  }
  return html;
}

//处理选择的txt文件
fileTxtInput.onchange = async function(e){
  const files = Array.from(e.target.files);
  fileTxtInput.value = "";
  if(!files.length) return;

  const encSel = $("#encoding").value;
  for(const f of files){
    const buf = await f.arrayBuffer();
    const u8 = new Uint8Array(buf);
    const text = decodeBuffer(u8, encSel);
    const html = parseTextToHtml(text);
    const title = f.name.replace(/\.[^.]+$/,"");
    const bid = newBook(title, html);
    toast(`导入成功：${title}`);
    openBook(bid);
  }
}

// 导入按钮点击触发文件选择
$("#btnImport").onclick = ()=>{
  fileTxtInput.click();
}

//书架导入按钮
$("#btnShelfAdd").onclick = ()=>{
  fileTxtInput.click();
}

//清空本书
$("#btnClear").onclick = function(){
  if(!confirm("清空本书正文与插图？")) return;
  updateCurrentBook({content:"",images:[]});
  renderBookContent(getCurrentBook());
  toast("已清空");
}
