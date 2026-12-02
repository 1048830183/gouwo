// ===== backup.js 配置备份与恢复模块 =====

//收集配置，只收集设置，不收集书籍正文
function collectAppConfig(){
  const cfg = lsGet(CFG_KEY,{});
  return {
    app:"skan-reader",
    ver:1,
    gen: {
      api: cfg.api,
      posAppend: cfg.posAppend,
      negAppend: cfg.negAppend,
      steps: cfg.steps,
      cfgScale: cfg.cfgScale,
      sampleMethod: cfg.sampleMethod,
      schedule: cfg.schedule,
      width: cfg.width,
      height: cfg.height,
      face: cfg.face
    },
    llm:{
      llmEnabled: cfg.llmEnabled,
      llmUrl: cfg.llmUrl,
      llmKey: cfg.llmKey,
      llmModel: cfg.llmModel,
      llmSys: cfg.llmSys
    }
  }
}

//把备份码填入文本框
$("#btnGenBackup").onclick = ()=>{
  const data = collectAppConfig();
  const str = JSON.stringify(data);
  const b64 = b64Encode(str);
  $("#backupOut").value = b64;
  toast("备份码已生成");
}

//复制备份码
$("#btnCopyBackup").onclick = async ()=>{
  const code = $("#backupOut").value.trim();
  if(!code){
    toast("请先生成备份码");
    return;
  }
  try{
    await navigator.clipboard.writeText(code);
    toast("已复制备份码");
  }catch(e){
    toast("复制失败，请手动复制文本框内容");
  }
}

//恢复配置
$("#btnRestoreBackup").onclick = ()=>{
  const code = $("#backupIn").value.trim();
  if(!code){
    toast("请粘贴备份码");
    return;
  }
  let jsonStr;
  try{
    jsonStr = b64Decode(code);
    if(!jsonStr) jsonStr = code;
    const obj = JSON.parse(jsonStr);
    if(obj.app !== "skan-reader") throw new Error("不是本程序备份");

    const oldCfg = lsGet(CFG_KEY,{});
    const newCfg = Object.assign({},oldCfg, obj.gen, obj.llm);
    lsSet(CFG_KEY, newCfg);

    toast("✅配置恢复成功");
    $("#backupIn").value = "";
    closeAllSheets();
  }catch(err){
    toast("❌恢复失败，备份码损坏或不匹配");
  }
}

//打开备份弹窗
$("#btnBackup").onclick = ()=> openSheet("#backupSheet");
$("#btnBackupClose").onclick = closeAllSheets;
