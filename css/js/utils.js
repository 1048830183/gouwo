// ===== utils.js 基础工具模块 =====
const LS_KEY = "skan3_data_v1";
const CFG_KEY = "skan3_cfg_v1";

// 快捷获取DOM
function $(sel){
  return document.querySelector(sel);
}
function $$(sel){
  return document.querySelectorAll(sel);
}

// localStorage读写
function lsGet(key, def=null){
  try{
    const raw = localStorage.getItem(key);
    if(raw === null) return def;
    return JSON.parse(raw);
  }catch(e){
    return def;
  }
}
function lsSet(key, val){
  localStorage.setItem(key, JSON.stringify(val));
}

// 提示弹窗
function toast(msg, duration=1800){
  const t = $("#toast");
  t.textContent = msg;
  t.style.display = "block";
  clearTimeout(toast._timer);
  toast._timer = setTimeout(()=>{
    t.style.display = "none";
  }, duration);
}

// HTML转义
function esc(s){
  return String(s)
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}

// base64编解码（备份用）
function b64Encode(str){
  return btoa(unescape(encodeURIComponent(str)));
}
function b64Decode(b64){
  try{
    return decodeURIComponent(escape(atob(b64)));
  }catch(e){
    return null;
  }
}

// 图片压缩
async function shrinkImage(file, maxW=800){
  return new Promise((resolve)=>{
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.src = url;
    img.onload = ()=>{
      URL.revokeObjectURL(url);
      const w = img.width;
      const h = img.height;
      let tw = w, th = h;
      if(w>maxW){
        tw = maxW;
        th = h * (maxW/w);
      }
      const canvas = document.createElement("canvas");
      canvas.width = tw;
      canvas.height = th;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img,0,0,tw,th);
      resolve(canvas.toDataURL("image/jpeg",0.82));
    };
    img.onerror = ()=>resolve(null);
  });
}

// 关闭所有底部弹窗
function closeAllSheets(){
  $$(".sheet.open").forEach(s=>s.classList.remove("open"));
  $("#mask").style.display = "none";
}

// 打开指定弹窗
function openSheet(id){
  closeAllSheets();
  $(id).classList.add("open");
  $("#mask").style.display = "block";
}
