// ===== select.js 长按选段、悬浮菜单、插图模块 =====
const selMenu = $("#selMenu");
let pressTimer = null;
let pressTargetEl = null;
let selectedParagraph = null;
let selectedText = "";

// 隐藏选段菜单
function hideSelMenu(){
  selMenu.classList.remove("open");
  if(selectedParagraph){
    selectedParagraph.classList.remove("sel-block");
  }
  selectedParagraph = null;
  selectedText = "";
}

// 显示选段菜单
function showSelMenu(x,y){
  selMenu.style.left = (x)+"px";
  selMenu.style.top = (y)+"px";
  selMenu.classList.add("open");
}

// 长按监听
$("#content").addEventListener("touchstart",(e)=>{
  clearTimeout(pressTimer);
  const target = e.target;
  if(target.tagName !== "P") return;
  pressTargetEl = target;
  pressTimer = setTimeout(()=>{
    selectedParagraph = pressTargetEl;
    selectedParagraph.classList.add("sel-block");
    selectedText = selectedParagraph.textContent.trim();
    const rect = selectedParagraph.getBoundingClientRect();
    showSelMenu(rect.left+10, rect.bottom+10);
  },450);
},{passive:true})

$("#content").addEventListener("touchmove",()=>{
  clearTimeout(pressTimer);
},{passive:true})

$("#content").addEventListener("touchend",()=>{
  clearTimeout(pressTimer);
})

//菜单点击事件
$$("#selMenu .mi").forEach(item=>{
  item.onclick = ()=>{
    const act = item.dataset.act;
    if(act === "copy"){
      navigator.clipboard.writeText(selectedText||"").then(()=>toast("已复制"));
    }else if(act === "img"){
      $("#fileImg").click();
    }else if(act === "gen"){
      triggerQuickGen();
    }else if(act === "genset"){
      openSheet("#genSheet");
    }
    hideSelMenu();
  }
})

//插入图片文件
const fileImgInput = $("#fileImg");
fileImgInput.onchange = async (e)=>{
  const file = e.target.files[0];
  fileImgInput.value = "";
  if(!file || !selectedParagraph){
    toast("请先长按选中段落");
    return;
  }
  const dataUrl = await shrinkImage(file,800);
  if(!dataUrl) return;
  const img = document.createElement("img");
  img.src = dataUrl;
  selectedParagraph.after(img);
  //保存回书籍数据
  const bk = getCurrentBook();
  if(bk){
    bk.content = $("#content").innerHTML;
    saveBooks();
  }
}

//点击页面空白关闭选单
document.addEventListener("touchstart",(e)=>{
  if(!selMenu.contains(e.target)) hideSelMenu();
},{passive:true})
