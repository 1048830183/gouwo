// ===== app.js 程序入口初始化 =====
window.addEventListener("DOMContentLoaded",async ()=>{
  //加载书架数据
  loadBooks();

  //每3秒自动保存当前书本
  setInterval(()=>{
    const bk = getCurrentBook();
    if(bk){
      bk.content = $("#content").innerHTML;
      saveBooks();
    }
  },3000);

  //页面离开时立刻保存
  window.addEventListener("pagehide",()=>{
    const bk = getCurrentBook();
    if(bk){
      bk.content = $("#content").innerHTML;
      saveBooks();
    }
  })
})
