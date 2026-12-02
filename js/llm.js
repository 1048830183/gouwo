// ===== llm.js LLM提示词优化模块 =====
function getLlmConfig(){
  const cfg = lsGet(CFG_KEY, {});
  return {
    enabled: cfg.llmEnabled ?? false,
    url: cfg.llmUrl ?? "",
    key: cfg.llmKey ?? "",
    model: cfg.llmModel ?? "gpt-4o-mini",
    sysPrompt: cfg.llmSys || "你是绘画提示词助手。把用户给的小说片段改写成用于AI绘图（动漫插画）的英文正向提示词。只输出英文提示词，不要解释、不要引号、不要换行；提炼人物外貌、服装、动作、场景、光影、情绪、氛围；去掉叙事、对话、心理独白；逗号分隔短语，60词以内。"
  }
}

function saveLlmUi(){
  const cfg = lsGet(CFG_KEY,{});
  cfg.llmEnabled = $("#llmEnable").checked;
  cfg.llmUrl = $("#llmUrl").value.trim();
  cfg.llmKey = $("#llmKey").value.trim();
  cfg.llmModel = $("#llmModel").value.trim();
  cfg.llmSys = $("#llmSys").value.trim();
  lsSet(CFG_KEY, cfg);
  toast("LLM配置已保存");
}

//标准化接口地址
function normLlmUrl(u){
  u = (u||"").trim().replace(/\s+/g,"");
  if(!u) return "";
  if(!/^https?:\/\//i.test(u)) u = "https://"+u;
  u = u.replace(/\/+$/,"");
  if(/\/chat\/completions$/.test(u)) return u;
  if(/\/v1$/.test(u)) return u + "/chat/completions";
  return u + "/v1/chat/completions";
}

//请求LLM
async function askLlm(text){
  const llmCfg = getLlmConfig();
  if(!llmCfg.url) return {ok:false, error:"未填写LLM接口地址"};
  const controller = new AbortController();
  const timer = setTimeout(()=>controller.abort(),20000);
  try{
    const res = await fetch(normLlmUrl(llmCfg.url),{
      method:"POST",
      signal:controller.signal,
      headers:{
        "Content-Type":"application/json",
        "Authorization": llmCfg.key ? `Bearer ${llmCfg.key}` : ""
      },
      body:JSON.stringify({
        model: llmCfg.model,
        messages:[
          {role:"system", content:llmCfg.sysPrompt},
          {role:"user", content:"小说片段："+text.slice(0,600)}
        ],
        temperature:0.6,
        max_tokens:400
      })
    })
    clearTimeout(timer);
    const raw = await res.text();
    let json;
    try{ json = JSON.parse(raw); }catch{ return {ok:false,error:"返回非JSON"}; }
    if(!res.ok){
      const msg = json?.error?.message || `HTTP ${res.status}`;
      return {ok:false, error:msg};
    }
    const content = json?.choices?.[0]?.message?.content || "";
    if(!content) return {ok:false, error:"返回内容为空"};
    const clean = content.replace(/[`"'\n]/g,",").replace(/,+/g,",").trim();
    return {ok:true, text:clean};
  }catch(err){
    clearTimeout(timer);
    if(err.name==="AbortError") return {ok:false,error:"请求超时"};
    return {ok:false,error:"网络异常："+err.message};
  }
}

//打开LLM设置弹窗
$("#btnPreviewLlm").onclick = async ()=>{
  const llmCfg = getLlmConfig();
  if(!llmCfg.enabled){
    toast("请先开启LLM功能");
    return;
  }
  if(!selectedText){
    toast("请先长按选中一段小说文字");
    return;
  }
  toast("正在转换…");
  const ret = await askLlm(selectedText);
  if(ret.ok){
    $("#genPrompt").value = ret.text;
    toast("✅转换完成，已填入提示词框");
  }else{
    toast("❌"+ret.error);
  }
}

$("#btnLlmSave").onclick = saveLlmUi;

$("#btnLlmTest").onclick = async ()=>{
  saveLlmUi();
  toast("正在测试LLM接口…");
  const res = await askLlm("少女站在洒满月光的庭院");
  if(res.ok){
    toast("✅测试成功："+res.text.slice(0,50));
  }else{
    toast("❌"+res.error);
  }
}

//排版面板里唤起LLM设置按钮
const llmBtn = document.createElement("button");
llmBtn.className = "ibtn";
llmBtn.style.width="100%";
llmBtn.style.marginTop="10px";
llmBtn.textContent = "提示词优化(LLM)设置";
llmBtn.onclick = ()=> openSheet("#llmSheet");
$("#layoutSheet").appendChild(llmBtn);

$("#btnLlmClose").onclick = closeAllSheets;
