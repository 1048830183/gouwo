// ===== generate.js AI生图模块 AnimaBridge =====
let genBusy = false;

// 获取生图配置
function getGenConfig(){
  const cfg = lsGet(CFG_KEY,{});
  return {
    api: cfg.api || "http://127.0.0.1:7860",
    posAppend: cfg.posAppend || "masterpiece, best quality, ultra‑detailed",
    negAppend: cfg.negAppend || "extra fingers, missing fingers, watermark, text",
    steps: cfg.steps ?? 28,
    cfgScale: cfg.cfgScale ?? 4.5,
    sampleMethod: cfg.sampleMethod || "dpmpp_2m",
    schedule: cfg.schedule || "karras",
    width: cfg.width ?? 576,
    height: cfg.height ?? 1024,
    face: cfg.face ?? true
  }
}

//保存生图配置
function saveGenConfigFromUi(){
  const cfg = lsGet(CFG_KEY,{});
  cfg.api = $("#genApi").value.trim();
  cfg.posAppend = $("#genPromptAppend").value;
  cfg.negAppend = $("#genNegAppend").value;
  cfg.steps = Number($("#genSteps").value)||28;
  cfg.cfgScale = Number($("#genCfg").value)||4.5;
  cfg.sampleMethod = $("#genSampler").value;
  cfg.schedule = $("#genSchedule").value;
  cfg.width = Number($("#genWidth").value)||576;
  cfg.height = Number($("#genHeight").value)||1024;
  cfg.face = $("#genFace").checked;
  lsSet(CFG_KEY,cfg);
}

// 测试AnimaBridge连接
$("#btnTest").onclick = async ()=>{
  const cfg = getGenConfig();
  try{
    const res = await fetch(`${cfg.api}/api/v1/health`,{signal:AbortSignal.timeout(3000)});
    if(res.ok){
      toast("✅连接成功");
    }else{
      toast("❌服务异常");
    }
  }catch(err){
    toast("❌无法连接，请确认AnimaBridge已启动");
  }
}

//快速生图（长按菜单一键调用）
async function triggerQuickGen(){
  if(genBusy){ toast("正在生成，请等待"); return; }
  if(!selectedText || !selectedParagraph){
    toast("请先长按选中一段文字");
    return;
  }
  saveGenConfigFromUi();
  const cfg = getGenConfig();
  let promptText = selectedText;

  const holderDiv = document.createElement("div");
  holderDiv.textContent = "🎨正在生成插图…";
  holderDiv.style.textAlign="center";
  holderDiv.style.color="var(--muted)";
  selectedParagraph.after(holderDiv);

  genBusy = true;
  try{
    const fullPrompt = promptText + ", " + cfg.posAppend + (cfg.face ? ", visible face, clear facial features" : "");
    const payload = {
      prompt: fullPrompt,
      negative_prompt: cfg.negAppend,
      steps: cfg.steps,
      cfg_scale: cfg.cfgScale,
      sampleMethod: cfg.sampleMethod,
      schedule: cfg.schedule,
      width: cfg.width,
      height: cfg.height,
      batch_size:1
    };
    const resp = await fetch(`${cfg.api}/api/v1/txt2img`,{
      method:"POST",
      headers:{"Content‑Type":"application/json"},
      body:JSON.stringify(payload),
      signal:AbortSignal.timeout(600000)
    })
    if(!resp.ok) throw new Error("接口返回错误");
    const data = await resp.json();
    const b64img = data.images?.[0];
    if(!b64img) throw new Error("没有返回图片");

    const imgEl = document.createElement("img");
    imgEl.src = "data:image/png;base64," + b64img;
    holderDiv.replaceWith(imgEl);

    //更新书本内容保存
    const bk = getCurrentBook();
    if(bk){
      bk.content = $("#content").innerHTML;
      saveBooks();
    }
    toast("✅插图生成完成");
  }catch(e){
    holderDiv.remove();
    toast("生图失败："+e.message);
  }finally{
    genBusy = false;
  }
}

//生图面板的生成按钮
$("#btnGenGo").onclick = async ()=>{
  saveGenConfigFromUi();
  await triggerQuickGen();
  closeAllSheets();
}

//预览转换按钮（占位，llm模块实现）
$("#btnPreviewLlm").onclick = ()=>{
  toast("LLM模块尚未加载");
}

//页面打开生图面板时回填配置
$("#genSheet").addEventListener("open",()=>{
  const cfg = getGenConfig();
  $("#genApi").value = cfg.api;
  $("#genPromptAppend").value = cfg.posAppend;
  $("#genNegAppend").value = cfg.negAppend;
  $("#genSteps").value = cfg.steps;
  $("#genCfg").value = cfg.cfgScale;
  $("#genSampler").value = cfg.sampleMethod;
  $("#genSchedule").value = cfg.schedule;
  $("#genWidth").value = cfg.width;
  $("#genHeight").value = cfg.height;
  $("#genFace").checked = cfg.face;
})
