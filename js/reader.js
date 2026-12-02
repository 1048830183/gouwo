// ===== reader.js 阅读交互模块 =====
let fontSize = 17;
let readMode = "scroll";
let chapters = [];

function renderBookContent(bk){
  const contentWrap = $("#content");
  contentWrap.innerHTML = bk.content || "";
  applyFontSize();
}

function applyFontSize(){
  const wrap = $("#content");
  wrap.style.fontSize = fontSize + "px";
  wrap.querySelectorAll("p").forEach(p=>{
    p.style.fontSize = fontSize + "px";
  })
}

//字号按钮
$("#btnFontDown").onclick = ()=>{
  fontSize = Math.max(13, fontSize -1);
  applyFontSize();
  updateCurrentBook({fontSize});
}
$("#btnFontUp").onclick = ()=>{
  fontSize = Math.min(26, fontSize +1);
  applyFontSize();
  updateCurrentBook({fontSize});
}

//返回书架
$("#btnBackShelf").onclick = backToShelf;

//工具栏开关
let barShow = false;
function toggleBar(){
  barShow = !barShow;
  const top = $("#topBar");
  const bot = $("#botBar");
  if(barShow){
    top.classList.add("show");
    bot.classList.add("show");
  }else{
    top.classList.remove("show");
    bot.classList.remove("show");
  }
}

//翻页
function pageUp(){
  const r = $("#reader");
  r.scrollBy({top:-r.clientHeight*0.9,behavior:"smooth"});
}
function pageDown(){
  const r = $("#reader");
  r.scrollBy({top:r.clientHeight*0.9,behavior:"smooth"});
}

//目录弹窗
$("#btnToc").onclick = ()=> openSheet("#tocSheet");
$("#btnTocClose").onclick = closeAllSheets;

//更多弹窗
$("#btnMore").onclick = ()=> openSheet("#moreSheet");
$("#btnMoreClose").onclick = closeAllSheets;

//排版弹窗
$("#btnLayout").onclick = ()=> openSheet("#layoutSheet");
$("#btnLayoutClose").onclick = closeAllSheets;

//生图面板
$("#btnGen").onclick = ()=> openSheet("#genSheet");
$("#btnGenClose").onclick = closeAllSheets;

//遮罩点击关闭全部弹窗
$("#mask").onclick = closeAllSheets;
