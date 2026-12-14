/* ============================================================
 * 法语专八单词专项工作台 v2.0 — 主程序
 * 仅服务法语专八单词学习与练习；所有朗读统一经 speakFrench。
 * ============================================================ */
(function () {
'use strict';

/* ==================== 0. 常量与状态 ==================== */
const K = {
  marks:'wordMarks', fav:'wordFav', wordbook:'wordbook', index:'wordIndex',
  groups:'customGroups', selfTest:'selfTestMode'
};
const A = {
  settings:'frTem8_settings', dailyLog:'frTem8_dailyLog',
  mistakes:'frTem8_mistakes', checkins:'frTem8_checkins'
};
const ALL_KEYS = Object.values(K).concat(Object.values(A));
const FR_LANGS = ['fr-FR','fr-CA','fr-BE','fr-CH'];
const STATUS_LABEL = {
  unseen:'未学习', viewed:'已浏览未判定', mastered:'已掌握',
  unsure:'不会 / 不熟', review:'待复习'
};
const MARKED = ['mastered','unsure','review'];

let S = {
  marks:{}, fav:[], wordbook:{system:[],manual:[]},
  index:{groupId:'g1',currentIndex:0}, customGroups:[], selfTestMode:false,
  settings:{}, dailyLog:{}, mistakes:[], checkins:{}, corrupt:[]
};

let voice = { voices:[], chosen:null, ok:false, alerted:false, utter:null };
let revealAnswers = false;
let currentView = 'learn';
let speakTarget = {};           // data-speak → 文本
let practiceState = null;
let gameState = null;
let rotate = { patterns:0, speaking:0, essay:0, translation:0, listening:0 };
let wbState = { filter:'all', query:'' };
let reviewMode = 'today';
let lastCompletedGroup = null;

/* ==================== 1. 工具函数 ==================== */
function esc(s){
  return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function $(sel,root){ return (root||document).querySelector(sel); }
function $$(sel,root){ return Array.prototype.slice.call((root||document).querySelectorAll(sel)); }
function todayStr(d){ const x=d||new Date(); return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); }
function fmtDate(ts){
  if(!ts) return '—';
  const d=new Date(ts); if(isNaN(d.getTime())) return '—';
  return todayStr(d)+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
}
function shuffle(a){ const r=a.slice(); for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); [r[i],r[j]]=[r[j],r[i]];} return r; }
function pickN(arr,n,exclude){ const pool=arr.filter(x=>!exclude||!exclude.includes(x)); return shuffle(pool).slice(0,n); }
function shortMeaning(w){ return String(w.meaning||'').split('｜')[0].replace(/^核心义：/,'').slice(0,46); }
function escapeRegex(s){ return String(s).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'); }
function uid(p){ return (p||'id')+'_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6); }
function normFr(s){
  return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’]/g,'').trim();
}
function toast(msg,type){
  const el=document.createElement('div'); el.className='toast '+(type||''); el.textContent=msg;
  $('#toastRoot').appendChild(el);
  setTimeout(()=>{el.style.opacity='0';el.style.transition='opacity .3s';setTimeout(()=>el.remove(),320);},2400);
}
function openModal(html,wide){
  $('#modalRoot').innerHTML='<div class="modal'+(wide?' wide':'')+'">'+html+'</div>';
  $('#modalRoot').classList.remove('hidden');
}
function closeModal(){ $('#modalRoot').classList.add('hidden'); $('#modalRoot').innerHTML=''; }
function confirmModal(title,body,onYes,yesLabel){
  openModal('<div class="modal-head"><h3>'+esc(title)+'</h3><button class="modal-close" data-close>×</button></div>'+
    '<div style="font-size:13px;color:#555;line-height:1.8">'+body+'</div>'+
    '<div class="modal-foot"><button class="btn" data-close>取消</button><button class="btn btn-danger" id="cfmYes">'+esc(yesLabel||'确认')+'</button></div>');
  $('#cfmYes').onclick=function(){ closeModal(); onYes(); };
}
function downloadFile(name,content,type){
  try{
    const blob=new Blob([content],{type:type||'application/json;charset=utf-8'});
    const url=URL.createObjectURL(blob); const a=document.createElement('a');
    a.href=url; a.download=name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1200); return true;
  }catch(e){ toast('导出失败：'+e.message,'bad'); return false; }
}

/* ==================== 2. 本地存储 ==================== */
function loadState(){
  const corrupt=[];
  function get(key,fallback,check){
    try{
      const raw=localStorage.getItem(key);
      if(raw===null||raw==='') return fallback;
      const v=JSON.parse(raw);
      if(check && !check(v)){ corrupt.push(key); return fallback; }
      return v;
    }catch(e){ corrupt.push(key); return fallback; }
  }
  S.marks      = get(K.marks,{},v=>v&&typeof v==='object'&&!Array.isArray(v));
  S.fav        = get(K.fav,[],v=>Array.isArray(v));
  S.wordbook   = get(K.wordbook,{system:[],manual:[]},v=>v&&typeof v==='object'&&Array.isArray(v.manual||[]));
  S.index      = get(K.index,{groupId:'g1',currentIndex:0},v=>v&&typeof v==='object');
  S.customGroups=get(K.groups,[],v=>Array.isArray(v));
  S.selfTestMode=get(K.selfTest,false,v=>typeof v==='boolean');
  S.settings   = get(A.settings,{},v=>v&&typeof v==='object');
  S.dailyLog   = get(A.dailyLog,{},v=>v&&typeof v==='object');
  S.mistakes   = get(A.mistakes,[],v=>Array.isArray(v));
  S.checkins   = get(A.checkins,{},v=>v&&typeof v==='object');
  if(!S.wordbook.system) S.wordbook.system=[];
  if(!S.wordbook.manual) S.wordbook.manual=[];
  if(!S.index || !S.index.groupId) S.index={groupId:'g1',currentIndex:0};
  if(typeof S.index.currentIndex!=='number') S.index.currentIndex=0;
  S.corrupt=corrupt;
}
function saveState(){
  const payload={};
  payload[K.marks]=S.marks; payload[K.fav]=S.fav; payload[K.wordbook]=S.wordbook;
  payload[K.index]=S.index; payload[K.groups]=S.customGroups; payload[K.selfTest]=S.selfTestMode;
  payload[A.settings]=S.settings; payload[A.dailyLog]=S.dailyLog;
  payload[A.mistakes]=S.mistakes; payload[A.checkins]=S.checkins;
  try{
    Object.keys(payload).forEach(k=>localStorage.setItem(k,JSON.stringify(payload[k])));
    return true;
  }catch(e){
    toast('本地存储写入失败（空间不足？）：'+e.message+'。请到「数据管理」导出备份并清理缓存。','bad');
    return false;
  }
}
function initStorage(){
  ALL_KEYS.forEach(k=>{ try{ if(localStorage.getItem(k)===null) localStorage.setItem(k, JSON.stringify(
    k===K.fav||k===K.groups||k===A.mistakes ? [] :
    k===K.selfTest ? false :
    (k===K.wordbook?{system:[],manual:[]}:k===K.index?{groupId:'g1',currentIndex:0}:{})
  )); }catch(e){} });
  loadState();
  if(S.corrupt.length){
    setTimeout(()=>{
      openModal('<div class="modal-head"><h3 style="color:var(--bad)">检测到本地数据异常</h3><button class="modal-close" data-close>×</button></div>'+
        '<div style="font-size:13px;line-height:1.8;color:#555">以下存储键无法解析，已使用空结构临时接管，<b>原始内容尚未删除</b>：<br><code>'+esc(S.corrupt.join(', '))+'</code></div>'+
        '<div class="modal-foot"><button class="btn" id="fixKeep">修复并保留可读数据</button><button class="btn btn-danger" id="doReset">确认重置</button></div>');
      $('#fixKeep').onclick=function(){
        S.corrupt.forEach(k=>{ try{ localStorage.setItem(k, k===K.fav||k===K.groups||k===A.mistakes?'[]':k===K.selfTest?'false':(k===K.wordbook?'{"system":[],"manual":[]}':k===K.index?'{"groupId":"g1","currentIndex":0}':'{}')); }catch(e){} });
        loadState(); closeModal(); saveState(); toast('已修复损坏数据，其余数据保留','ok'); renderAll();
      };
      $('#doReset').onclick=function(){
        closeModal();
        confirmModal('二次确认：重置全部学习数据','此操作将<b>清空全部标记、收藏、生词、分组、打卡与复习记录</b>，且不可恢复。建议先导出备份。确认继续吗？',function(){
          ALL_KEYS.forEach(k=>{ try{localStorage.removeItem(k);}catch(e){} });
          location.reload();
        },'确认重置');
      };
    },260);
  }
}

/* ==================== 3. 词库访问 ==================== */
function builtinGroup(id){ return FR_GROUPS.find(g=>g.id===id); }
function customGroup(id){ return S.customGroups.find(g=>g.id===id); }
function anyGroup(id){ return builtinGroup(id)||customGroup(id); }
function groupWords(gid){ const g=anyGroup(gid); return g&&Array.isArray(g.words)?g.words:[]; }
function currentGroup(){ return anyGroup(S.index.groupId)||FR_GROUPS[0]; }
function allWords(){
  const out=[];
  FR_GROUPS.forEach(g=>g.words.forEach(w=>out.push(Object.assign({groupId:g.id},w))));
  S.customGroups.forEach(g=>(g.words||[]).forEach(w=>out.push(Object.assign({groupId:g.id,custom:true},w))));
  S.wordbook.manual.forEach(w=>out.push(Object.assign({groupId:'manual',manual:true},w)));
  return out;
}
function getWord(id){ return allWords().find(w=>w.id===id); }
function wordPosition(id){
  for(const g of [builtinGroup('g1'),builtinGroup('g2')].concat(S.customGroups)){
    const i=(g.words||[]).findIndex(w=>w.id===id);
    if(i>=0) return {groupId:g.id,index:i};
  }
  return null;
}
function groupComplete(gid){ const ws=groupWords(gid); return ws.length>0 && ws.every(w=>MARKED.includes((S.marks[w.id]||{}).status)); }
function groupStats(gid){
  const ws=groupWords(gid); const st={total:ws.length,mastered:0,unsure:0,review:0,viewed:0,unseen:0};
  ws.forEach(w=>{ const s=(S.marks[w.id]||{}).status||'unseen'; if(st[s]!==undefined) st[s]++; });
  st.done=st.mastered+st.unsure+st.review;
  st.locked=!groupComplete(gid);
  return st;
}
function addToWordbook(id){
  if(!S.wordbook.system.includes(id)) S.wordbook.system.push(id);
}

/* ==================== 4. 发音系统（唯一入口） ==================== */
function normalizeLang(l){ return String(l||'').replace('_','-').toLowerCase(); }
function detectVoices(){
  let list=[];
  try{ list=(window.speechSynthesis&&window.speechSynthesis.getVoices())||[]; }catch(e){ list=[]; }
  const found=[];
  FR_LANGS.forEach(lang=>{
    list.forEach(v=>{
      if(normalizeLang(v.lang)===lang.toLowerCase()) found.push(v);
    });
  });
  const seen={}; voice.voices=found.filter(v=>{const k=v.name+'|'+v.lang; if(seen[k])return false; seen[k]=1; return true;});
  voice.chosen=voice.voices[0]||null;
  voice.ok=!!voice.chosen;
  updateVoiceUI();
  return voice.ok;
}
function speakFrench(text,rate){
  if(!voice.ok||!voice.chosen){ showVoiceAlert(); return false; }
  if(!window.speechSynthesis){ showVoiceAlert(); return false; }
  const r=(rate===0.8)?0.8:1.0;
  try{
    window.speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(String(text||''));
    u.voice=voice.chosen; u.lang=voice.chosen.lang; u.rate=r; u.pitch=1;
    u.onerror=function(){ /* 不回退其他语种 */ };
    voice.utter=u;
    window.speechSynthesis.speak(u);
    return true;
  }catch(e){ showVoiceAlert(); return false; }
}
window.speakFrench=speakFrench;
function stopSpeech(){ try{ if(window.speechSynthesis) window.speechSynthesis.cancel(); }catch(e){} voice.utter=null; }
function updateVoiceUI(){
  const badge=$('#voiceBadge'), txt=$('#voiceBadgeText');
  if(!badge) return;
  badge.className='voice-badge '+(voice.ok?'voice-ok':'voice-bad');
  txt.textContent=voice.ok?('法语语音：'+voice.chosen.name+' ('+voice.chosen.lang+')'):'未检测到法语语音';
  $$('.speak-btn, #btnSpeakWord, #btnSpeakSlow').forEach(b=>{ b.disabled=!voice.ok; });
  if(window.FEATURES_READY){
    if(currentView==='voice'&&window.FEATURES.voice) window.FEATURES.voice();
    if(currentView==='listening'&&window.FEATURES.listening) window.FEATURES.listening();
    if(currentView==='game'&&window.FEATURES.renderGameQuestion) window.FEATURES.renderGameQuestion();
  }
}
function showVoiceAlert(){
  if(voice.alerted) return; voice.alerted=true;
  openModal('<div class="voice-alert"><div class="modal-head"><h3 class="va-title">未检测到本地法语离线语音包</h3><button class="modal-close" data-close>×</button></div>'+
    '<div style="font-size:13px;line-height:1.8;color:#555">当前浏览器未提供合法法语语音（fr-FR / fr-CA / fr-BE / fr-CH），全部朗读按钮已置灰锁定。本工作台<b>严禁使用中文、英语或其他语种语音冒充法语发音</b>。单词浏览、标记、练习文本与本地存储不受影响。</div>'+
    '<div class="os-guide"><b>Windows</b><ul><li>设置 → 时间和语言 → 语言和区域 → 添加语言 → 法语（法国）</li><li>进入该语言选项，勾选并下载「语音包 / 文本转语音」</li></ul></div>'+
    '<div class="os-guide"><b>macOS</b><ul><li>系统设置 → 辅助功能 → 朗读内容 → 系统声音 → 管理声音</li><li>下载法语（法国）声音，安装后重启浏览器</li></ul></div>'+
    '<div class="os-guide"><b>Android</b><ul><li>设置 → 系统 → 语言和输入法 → 文字转语音输出 → 安装语音数据（法语）</li></ul></div>'+
    '<div class="os-guide"><b>iOS</b><ul><li>设置 → 辅助功能 → 朗读内容 → 声音 → 法语 → 下载增强/高质量声音</li></ul></div>'+
    '<div class="modal-foot"><button class="btn" data-close>我知道了</button><button class="btn btn-primary" id="vaRecheck">重新检测法语语音</button></div></div>');
  $('#vaRecheck').onclick=function(){ voice.alerted=false; closeModal(); doVoiceCheck(true); };
}
function doVoiceCheck(showResult){
  const first=detectVoices();
  if(!first){
    setTimeout(function(){
      const second=detectVoices();
      if(second){ toast('已检测到法语语音：'+voice.chosen.name,'ok'); voice.alerted=false; }
      else { if(showResult!==false) showVoiceAlert(); }
    },1500);
  } else if(showResult){ toast('已检测到法语语音：'+voice.chosen.name,'ok'); }
}
function initVoice(){
  if(!('speechSynthesis' in window)){ voice.ok=false; updateVoiceUI(); showVoiceAlert(); return; }
  try{ window.speechSynthesis.onvoiceschanged=function(){ detectVoices(); }; }catch(e){}
  detectVoices();
  if(!voice.ok){
    setTimeout(function(){ if(!detectVoices()) showVoiceAlert(); },1500);
  }
}

/* ==================== 5. 单词卡片渲染 ==================== */
function fieldHTML(num,label,content,cls,hide){
  return '<div class="field'+(hide?' self-hidden':'')+'">'+
    '<div class="field-label"><span class="fl-num">'+num+'</span>'+esc(label)+'</div>'+
    '<div class="field-content '+(cls||'')+'">'+content+'</div></div>';
}
/* 近义词 / 反义词字段渲染：无内容时显示不适用说明，不隐藏字段 */
function synListHTML(list,isSyn){
  if(!Array.isArray(list)||!list.length) return '<span class="muted">'+(isSyn?'无常用近义词（不适用）':'无常用反义词（不适用）')+'</span>';
  return '<div class="syn-grid">'+list.map(function(x){
    if(!x) return '';
    const word=esc(x.word||''), pos=esc(x.pos||'');
    const note=isSyn?'<div class="syn-note">'+esc(x.note||'语义/语域差异待补充')+'</div>':'';
    return '<div class="syn-item"><b>'+word+'</b>'+(pos?' <span class="muted">'+pos+'</span>':'')+note+'</div>';
  }).join('')+'</div>';
}
function renderWordCard(){
  const host=$('#wordCardHost'); if(!host) return;
  const g=currentGroup(); const ws=g.words||[];
  if(!ws.length){ host.innerHTML='<div class="empty">当前分组没有单词，请在「分组管理」新增。</div>'; return; }
  if(S.index.groupId!==g.id){ S.index.groupId=g.id; S.index.currentIndex=0; }
  let i=S.index.currentIndex;
  if(i<0)i=0; if(i>=ws.length)i=ws.length-1;
  S.index.currentIndex=i;
  const w=ws[i], m=S.marks[w.id]||{}, st=m.status||'unseen';
  const hide=S.selfTestMode&&!revealAnswers;
  const an=w.exAnalysis||{}; const cf=w.confusion||{};
  const fav=S.fav.includes(w.id);

  const html=
  '<div class="word-card">'+
    '<div class="wc-top"><div>'+
      '<div><span class="wc-word">'+esc(w.word)+'</span><span class="wc-ipa">'+esc(w.ipa)+'</span></div>'+
      '<span class="wc-pos">'+esc(w.pos)+'</span>'+
    '</div><div style="display:flex;align-items:center;gap:10px">'+
      '<span class="wc-status '+st+'">'+STATUS_LABEL[st]+(m.reviewCount?' · 复习 '+(m.reviewCount<10?m.reviewCount:'10+')+' 次':'')+'</span>'+
      '<button class="wc-fav'+(fav?' on':'')+'" id="btnFav" title="收藏">'+ (fav?'★':'☆') +'</button>'+
    '</div></div>'+
    /* 字段区从中文释义开始；拼写/音标/词性已在卡头展示一次，此处不重复 */
    '<div class="wc-body">'+
      fieldHTML(1,'中文释义','<span class="meaning-core">'+esc(w.meaning)+'</span>','',hide)+
      fieldHTML(2,'专八真题例句','<div class="fr">'+esc(w.example)+'</div><div style="font-size:11px;color:var(--muted);margin-top:5px">来源标注：'+esc(w.source||'专八风格例句（非真题原句）')+'</div>')+
      fieldHTML(3,'例句解析','<div class="analysis-grid">'+
        '<div class="analysis-item"><b>句意翻译</b>'+esc(an.translation||'待补充')+'</div>'+
        '<div class="analysis-item"><b>关键词 / 搭配</b>'+esc(an.keywords||'待补充')+'</div>'+
        '<div class="analysis-item"><b>句法作用</b>'+esc(an.syntax||'待补充')+'</div>'+
        '<div class="analysis-item"><b>专八考点</b>'+esc(an.examPoint||'待补充')+'</div>'+
        '<div class="analysis-item"><b>易错点</b>'+esc(an.pitfall||'待补充')+'</div>'+
      '</div>','',hide)+
      fieldHTML(4,'固定搭配',esc(w.fixedColl||'无常见固定搭配/不适用'),'',hide)+
      fieldHTML(5,'介词搭配',esc(w.prepColl||'无常见介词搭配'),'',hide)+
      fieldHTML(6,'短语用法',esc(w.phraseUsage||'无常见短语用法/不适用'),'',hide)+
      fieldHTML(7,'近义词',synListHTML(w.synonyms,true),'',hide)+
      fieldHTML(8,'反义词',synListHTML(w.antonyms,false),'',hide)+
      fieldHTML(9,'易混辨析','<div class="confusion-grid">'+
        '<div class="conf-item"><b>语义差异：</b>'+esc(cf.semantic||'不适用')+'</div>'+
        '<div class="conf-item"><b>搭配差异：</b>'+esc(cf.collocation||'不适用')+'</div>'+
        '<div class="conf-item"><b>语域差异：</b>'+esc(cf.register||'不适用')+'</div>'+
        '<div class="conf-item"><b>词性差异：</b>'+esc(cf.pos||'不适用')+'</div>'+
        '<div class="conf-item"><b>拼写/发音差异：</b>'+esc(cf.spelling||'不适用')+'</div>'+
      '</div>','',hide)+
      fieldHTML(10,'专八考察形式','<div class="tag-row">'+(w.examForms||[]).map(t=>'<span class="tag">'+esc(t)+'</span>').join('')+'</div>')+
      (hide?'<button class="reveal-btn" id="btnReveal">👁 显示答案（释义 / 解析 / 搭配 / 近义词 / 反义词 / 辨析）</button>':'')+
    '</div></div>';
  host.innerHTML=html;

  $('#btnFav').onclick=function(){ toggleFav(w.id); renderWordCard(); };
  const rv=$('#btnReveal'); if(rv) rv.onclick=function(){ revealAnswers=true; renderWordCard(); };

  const stt=groupStats(g.id);
  $('#progGroup').textContent=g.name;
  $('#progCount').textContent=(i+1)+' / '+ws.length+' · 已判定 '+stt.done+'/'+stt.total;
  $('#progFill').style.width=(stt.total?Math.round(stt.done/stt.total*100):0)+'%';
  $('#progDots').innerHTML=ws.map((x,k)=>{
    const s=(S.marks[x.id]||{}).status||'unseen';
    return '<span class="prog-dot '+s+(k===i?' current':'')+'" data-k="'+k+'" title="'+esc(x.word)+' · '+STATUS_LABEL[s]+'"></span>';
  }).join('');
  $$('#progDots .prog-dot').forEach(d=>d.onclick=function(){ S.index.currentIndex=+this.dataset.k; saveState(); renderWordCard(); });
  $('#learnMeta').textContent='当前分组：'+g.name+'　|　词库排序：专八真题高频词 ＞ 专八大纲必考词 ＞ 真题必要补充专四词';
  speakTarget.word=w.word+'。 '+w.example;
}
function toggleFav(id){
  const i=S.fav.indexOf(id);
  if(i>=0){ S.fav.splice(i,1); toast('已取消收藏'); }
  else { S.fav.push(id); toast('已加入收藏','ok'); }
  saveState();
}

/* ==================== 5b. 标记状态机 ==================== */
function computeNextAt(status,prev){
  const lvl=(prev&&prev.level)||0;
  let days;
  if(status==='unsure'){ const seq=[10/1440,1,3,7]; days=seq[Math.min(lvl,seq.length-1)]; }
  else if(status==='review'){ const seq=[1,3,7,14,30]; days=seq[Math.min(lvl,seq.length-1)]; }
  else { const seq=[30,60,120]; days=seq[Math.min(lvl,seq.length-1)]; }
  return { at:Date.now()+days*86400000, days:days, level:Math.min(lvl+1,9) };
}
function markWord(status,btnEl){
  const g=currentGroup(); const w=(g.words||[])[S.index.currentIndex]; if(!w) return;
  const prev=S.marks[w.id]||{}; const now=Date.now();
  const next=computeNextAt(status,prev);
  S.marks[w.id]={
    status:status, updatedAt:now,
    reviewCount:(prev.reviewCount||0)+1,
    lastResult:status, nextReviewAt:next.at, level:next.level,
    history:(prev.history||[]).concat([{status:status,at:now}]),
    changes:(prev.changes||[]).concat(prev.status?[{from:prev.status,to:status,at:now}]:[])
  };
  if(status==='unsure') addToWordbook(w.id);
  logDaily('marks',(getDaily()[(g.id+':' + w.id)]?0:1));
  getDaily()[g.id+':'+w.id]=status;
  saveState();
  if(btnEl){ btnEl.classList.add('flash'); setTimeout(()=>btnEl.classList.remove('flash'),320); }
  toast(w.word+' → '+STATUS_LABEL[status],status==='mastered'?'ok':status==='unsure'?'bad':'warn');
  const isLast=S.index.currentIndex===(g.words.length-1);
  setTimeout(function(){
    if(!isLast){ S.index.currentIndex++; }
    else { lastCompletedGroup=g.id; }
    saveState(); renderWordCard();
    if(isLast){
      if(groupComplete(g.id)) toast('本组学习完成，配套练习已解锁 🎉','ok');
      else toast('已到本组最后一个词；仍有未判定词，练习暂未解锁','warn');
    }
  },240);
}
function prevWord(){
  if(S.index.currentIndex>0){ S.index.currentIndex--; saveState(); renderWordCard(); toast('已回退，原标记状态保留'); }
  else toast('已经是第一个词');
}
function nextWord(){
  const g=currentGroup(); const w=(g.words||[])[S.index.currentIndex]; if(!w) return;
  if(!S.marks[w.id]){
    S.marks[w.id]={status:'viewed',updatedAt:Date.now(),reviewCount:0,lastResult:'viewed',nextReviewAt:0,level:0,history:[{status:'viewed',at:Date.now()}],changes:[]};
    getDaily()[g.id+':'+w.id]='viewed';
    saveState(); toast(w.word+' 已记录为「已浏览未判定」','warn');
  }
  if(S.index.currentIndex<g.words.length-1) S.index.currentIndex++;
  else { lastCompletedGroup=g.id; toast('已到本组最后一个词'); }
  saveState(); renderWordCard();
}
function getDaily(){ const d=todayStr(); if(!S.dailyLog[d]) S.dailyLog[d]={}; return S.dailyLog[d]; }
function logDaily(field,delta){ const d=getDaily(); d[field]=(d[field]||0)+(delta||1); }

/* ==================== 6. 分组管理 ==================== */
function renderGroups(){
  const host=$('#groupList');
  const groups=[FR_GROUPS[0],FR_GROUPS[1]].concat(S.customGroups);
  host.innerHTML=groups.map(g=>{
    const st=groupStats(g.id);
    return '<div class="card">'+
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">'+
        '<div><h3 style="color:var(--navy);font-size:16px">'+esc(g.name)+'</h3>'+
        '<p class="muted" style="font-size:12px;margin:4px 0">'+esc(g.desc||'自定义分组')+'</p></div>'+
        (customGroup(g.id)?'<button class="chip-btn" data-act="delgroup" data-id="'+g.id+'">删除</button>':'')+
      '</div>'+
      '<div style="font-size:12px;color:var(--muted);margin:10px 0 6px">已判定 '+st.done+' / '+st.total+'　已掌握 '+st.mastered+'　不会 '+st.unsure+'　待复习 '+st.review+'</div>'+
      '<div class="prog-bar"><div class="prog-fill" style="width:'+(st.total?Math.round(st.done/st.total*100):0)+'%"></div></div>'+
      '<div style="margin-top:10px;font-size:12px;font-weight:600;color:'+(st.locked?'var(--bad)':'var(--ok)')+'">'+
        (st.locked?'🔒 练习锁定：请先完成本组单词学习':'🔓 练习已解锁')+'</div>'+
      '<div class="row-actions">'+
        '<button class="btn btn-primary btn-sm" data-act="study" data-id="'+g.id+'">学习本组</button>'+
        '<button class="btn btn-sm" data-act="practice" data-id="'+g.id+'" '+(st.locked?'disabled':'')+'>配套练习</button>'+
        (customGroup(g.id)?'<button class="chip-btn" data-act="rename" data-id="'+g.id+'">重命名</button><button class="chip-btn" data-act="reorder" data-id="'+g.id+'">调整顺序</button><button class="chip-btn" data-act="addwords" data-id="'+g.id+'">增删单词</button>':'')+
      '</div></div>';
  }).join('');
  $$('#groupList [data-act]').forEach(b=>b.onclick=function(){
    const id=this.dataset.id, act=this.dataset.act;
    if(act==='study'){ S.index={groupId:id,currentIndex:0}; saveState(); switchView('learn'); }
    if(act==='practice'){ S.index={groupId:id,currentIndex:0}; saveState(); practiceState=null; switchView('practice'); }
    if(act==='rename') renameGroup(id);
    if(act==='reorder') reorderGroup(id);
    if(act==='addwords') editGroupWords(id);
    if(act==='delgroup') confirmModal('删除自定义分组','仅删除分组容器，词库单词与标记不会删除。确认删除？',function(){
      S.customGroups=S.customGroups.filter(g=>g.id!==id);
      if(S.index.groupId===id) S.index={groupId:'g1',currentIndex:0};
      saveState(); renderGroups(); toast('分组已删除');
    },'删除');
  });
}
function renameGroup(id){
  const g=customGroup(id); if(!g)return;
  openModal('<div class="modal-head"><h3>重命名分组</h3><button class="modal-close" data-close>×</button></div>'+
    '<label class="form-label">分组名称</label><input class="input" id="gnName" value="'+esc(g.name)+'">'+
    '<label class="form-label">说明</label><input class="input" id="gnDesc" value="'+esc(g.desc||'')+'">'+
    '<div class="modal-foot"><button class="btn" data-close>取消</button><button class="btn btn-primary" id="gnSave">保存</button></div>');
  $('#gnSave').onclick=function(){ g.name=$('#gnName').value.trim()||g.name; g.desc=$('#gnDesc').value.trim(); saveState(); closeModal(); renderGroups(); toast('已保存','ok'); };
}
function reorderGroup(id){
  const g=anyGroup(id); if(!g)return;
  if(builtinGroup(id)){ toast('内置分组顺序按专八真题高频排序，不可直接调整；可新建自定义分组','warn'); return; }
  openModal('<div class="modal-head"><h3>调整分组内单词顺序</h3><button class="modal-close" data-close>×</button></div>'+
    '<div id="roList">'+g.words.map((w,i)=>'<div class="data-row"><span class="dr-label">'+esc(w.word)+'</span>'+
      '<button class="chip-btn" data-i="'+i+'" data-d="-1">↑ 上移</button><button class="chip-btn" data-i="'+i+'" data-d="1">↓ 下移</button></div>').join('')+'</div>'+
    '<div class="modal-foot"><button class="btn btn-primary" id="roDone">完成</button></div>',true);
  function refresh(){ $('#roList').innerHTML=g.words.map((w,i)=>'<div class="data-row"><span class="dr-label">'+esc(w.word)+'</span>'+
      '<button class="chip-btn" data-i="'+i+'" data-d="-1">↑ 上移</button><button class="chip-btn" data-i="'+i+'" data-d="1">↓ 下移</button></div>').join('');
    bind(); }
  function bind(){ $$('#roList [data-i]').forEach(b=>b.onclick=function(){
    const i=+this.dataset.i,d=+this.dataset.d,j=i+d;
    if(j<0||j>=g.words.length)return; const t=g.words[i];g.words[i]=g.words[j];g.words[j]=t;saveState();refresh();
  }); }
  bind(); $('#roDone').onclick=function(){ closeModal(); renderGroups(); };
}
function editGroupWords(id){
  const g=customGroup(id); if(!g)return;
  const pool=allWords().filter(w=>!g.words.some(x=>x.id===w.id));
  openModal('<div class="modal-head"><h3>增删自定义分组单词</h3><button class="modal-close" data-close>×</button></div>'+
    '<label class="form-label">从词库添加（可多选）</label>'+
    '<div style="max-height:220px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:8px">'+
      (pool.length?pool.map(w=>'<label style="display:block;padding:3px 0"><input type="checkbox" value="'+esc(w.id)+'"> '+esc(w.word)+' <span class="muted">'+esc(shortMeaning(w))+'</span></label>').join(''):'<span class="muted">词库单词已全部加入</span>')+
    '</div>'+
    '<div class="modal-foot"><button class="btn" data-close>取消</button><button class="btn btn-primary" id="egSave">保存</button></div>',true);
  $('#egSave').onclick=function(){
    $$('#modalRoot input[type=checkbox]:checked').forEach(c=>{ const w=getWord(c.value); if(w) g.words.push(Object.assign({},w)); });
    saveState(); closeModal(); renderGroups(); toast('已更新分组单词','ok');
  };
}
function addGroup(){
  const pool=allWords();
  openModal('<div class="modal-head"><h3>新建自定义单词分组</h3><button class="modal-close" data-close>×</button></div>'+
    '<label class="form-label">分组名称</label><input class="input" id="ngName" placeholder="例如：专八文学主题词">'+
    '<label class="form-label">说明（可选）</label><input class="input" id="ngDesc">'+
    '<label class="form-label">选择单词（至少 1 个，可多选）</label>'+
    '<div style="max-height:240px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:8px">'+
      pool.map(w=>'<label style="display:block;padding:3px 0"><input type="checkbox" value="'+esc(w.id)+'"> '+esc(w.word)+' <span class="muted">'+esc(shortMeaning(w))+'</span></label>').join('')+
    '</div>'+
    '<div class="modal-foot"><button class="btn" data-close>取消</button><button class="btn btn-primary" id="ngSave">创建分组</button></div>',true);
  $('#ngSave').onclick=function(){
    const name=$('#ngName').value.trim();
    const ids=$$('#modalRoot input[type=checkbox]:checked').map(c=>c.value);
    if(!name){ toast('请填写分组名称','warn'); return; }
    if(!ids.length){ toast('请至少选择一个单词','warn'); return; }
    const words=ids.map(id=>{const w=getWord(id);return w?Object.assign({},w):null;}).filter(Boolean);
    S.customGroups.push({id:uid('cg'),name:name,desc:$('#ngDesc').value.trim(),theme:'自定义',words:words});
    saveState(); closeModal(); renderGroups(); toast('分组已创建','ok');
  };
}

/* ==================== 7. 复习队列 ==================== */
function dueWords(){
  const now=Date.now();
  return allWords().filter(w=>{
    const m=S.marks[w.id]; return m&&MARKED.includes(m.status)&&m.nextReviewAt&&m.nextReviewAt<=now;
  });
}
function rankWord(w){
  const m=S.marks[w.id]||{}; const now=Date.now();
  if(m.nextReviewAt&&m.nextReviewAt<=now) return 0;
  if(m.status==='unsure') return 1;
  if(m.status==='review') return 2;
  if(m.status==='mastered') return 3;
  if(m.status==='viewed') return 4;
  return 5;
}
function freqRank(w){
  if(w.groupId==='g1') return 0;
  if(w.groupId==='g2') return 1;
  return 2;
}
function queueList(mode){
  const now=Date.now();
  let list=allWords().filter(w=>{
    const m=S.marks[w.id]; if(!m) return false;
    if(mode==='all') return MARKED.includes(m.status)&&m.nextReviewAt&&m.nextReviewAt<=now;
    return (m.nextReviewAt&&m.nextReviewAt<=now)||m.status==='unsure';
  });
  list.sort((a,b)=>{ const d=rankWord(a)-rankWord(b); return d?d:(freqRank(a)-freqRank(b)); });
  return list.slice(0,60);
}
function renderReview(){
  const list=queueList(reviewMode);
  const due=dueWords().length;
  $('#reviewList').innerHTML=
    '<div class="card" style="padding:12px 16px;font-size:12px;color:var(--muted)">当前到期复习词：<b style="color:var(--burgundy)">'+due+'</b>　|　队列优先级：到期复习词 ＞ unsure 生词 ＞ review 周期词 ＞ mastered 低曝光词 ＞ 新词（同优先级按专八高频优先）</div>'+
    (list.length?list.map(w=>{
      const m=S.marks[w.id];
      return '<div class="card" style="padding:14px 16px">'+
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">'+
          '<div><b style="font-family:Georgia,serif;font-size:18px;color:var(--navy)">'+esc(w.word)+'</b> <span class="muted">'+esc(w.ipa)+'</span>'+
          '<div class="muted" style="font-size:12px;margin-top:4px">'+esc(shortMeaning(w))+'</div></div>'+
          '<span class="tag">'+STATUS_LABEL[m.status]+'</span>'+
        '</div>'+
        '<div class="muted" style="font-size:11px;margin:8px 0">复习次数 '+(m.reviewCount||0)+' · 上次结果 '+STATUS_LABEL[m.lastResult||'unseen']+' · 下次 '+fmtDate(m.nextReviewAt)+'</div>'+
        '<div class="row-actions">'+
          '<button class="btn btn-sm btn-primary" data-act="go" data-id="'+esc(w.id)+'">去卡片复习</button>'+
          '<button class="btn btn-sm speak-btn" data-act="speak" data-id="'+esc(w.id)+'">🔊 朗读</button>'+
          '<button class="btn btn-sm" data-act="done" data-id="'+esc(w.id)+'">✓ 完成本轮复习</button>'+
        '</div></div>';
    }).join(''):'<div class="empty">'+(reviewMode==='all'?'当前无到期复习词':'当前无到期复习词；「不会/不熟」词会自动加入复习队列。')+'</div>');
  $$('#reviewList [data-act]').forEach(b=>b.onclick=function(){
    const id=this.dataset.id,w=getWord(id),m=S.marks[id];
    if(this.dataset.act==='go'){
      const pos=wordPosition(id);
      if(pos){ S.index=pos; saveState(); switchView('learn'); toast('已跳转到 '+w.word+' 的单词卡片'); }
      else toast('该词不在可学习分组中','warn');
    }
    if(this.dataset.act==='speak') speakFrench(w.word+'。 '+w.example,1.0);
    if(this.dataset.act==='done'){
      if(!m)return; const next=computeNextAt(m.status,m);
      m.reviewCount=(m.reviewCount||0)+1; m.lastResult=m.status; m.nextReviewAt=next.at; m.level=next.level;
      m.history=(m.history||[]).concat([{status:'review-done',at:Date.now()}]);
      saveState(); renderReview(); toast('已记录本轮复习，下次：'+fmtDate(next.at),'ok');
    }
  });
}

/* ==================== 8. 生词本 / 单词本 ==================== */
function wbFiltered(){
  let list=allWords();
  const q=wbState.query.trim().toLowerCase();
  if(q) list=list.filter(w=>w.word.toLowerCase().includes(q)||String(w.meaning).toLowerCase().includes(q));
  if(wbState.filter==='fav') list=list.filter(w=>S.fav.includes(w.id));
  if(wbState.filter==='unsure') list=list.filter(w=>(S.marks[w.id]||{}).status==='unsure'||w.manual);
  if(wbState.filter==='mastered') list=list.filter(w=>(S.marks[w.id]||{}).status==='mastered');
  return list;
}
function renderWordbook(){
  const list=wbFiltered();
  $('#wordbookList').innerHTML=list.length?list.map(w=>{
    const m=S.marks[w.id]||{}, fav=S.fav.includes(w.id);
    return '<div class="card" style="padding:13px 16px">'+
      '<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center">'+
        '<div><b style="font-family:Georgia,serif;font-size:17px;color:var(--navy)">'+esc(w.word)+'</b> <span class="muted">'+esc(w.ipa)+'</span>'+
        '<div style="font-size:12px;color:#444;margin-top:3px">'+esc(shortMeaning(w))+'</div></div>'+
        '<div style="display:flex;gap:6px;align-items:center"><span class="tag">'+STATUS_LABEL[m.status||'unseen']+'</span>'+ (w.manual?'<span class="tag">手动新增</span>':'') +'</div>'+
      '</div>'+
      '<div class="muted" style="font-size:11px;margin:8px 0">固定搭配：'+esc(w.fixedColl||'待补充')+'</div>'+
      '<div class="row-actions">'+
        '<button class="chip-btn'+(fav?' on':'')+'" data-act="fav" data-id="'+esc(w.id)+'">'+(fav?'★ 已收藏':'☆ 收藏')+'</button>'+
        '<button class="chip-btn speak-btn" data-act="speak" data-id="'+esc(w.id)+'">🔊 朗读</button>'+
        '<button class="chip-btn" data-act="go" data-id="'+esc(w.id)+'">查看卡片</button>'+
        '<button class="chip-btn" data-act="unsure" data-id="'+esc(w.id)+'">标记不会</button>'+
        (w.manual?'<button class="chip-btn" data-act="del" data-id="'+esc(w.id)+'">删除</button>':'')+
      '</div></div>';
  }).join(''):'<div class="empty">没有符合条件的单词。可调整筛选条件或手动新增生词。</div>';
  $$('#wordbookList [data-act]').forEach(b=>b.onclick=function(){
    const id=this.dataset.id,w=getWord(id);
    if(this.dataset.act==='fav'){ toggleFav(id); renderWordbook(); }
    if(this.dataset.act==='speak') speakFrench(w.word+'。 '+w.example,1.0);
    if(this.dataset.act==='go'){
      const pos=wordPosition(id);
      if(pos){S.index=pos;saveState();switchView('learn');}else toast('手动新增词请在单词本查看完整字段','warn');
    }
    if(this.dataset.act==='unsure'){
      const prev=S.marks[id]||{}; const next=computeNextAt('unsure',prev);
      S.marks[id]={status:'unsure',updatedAt:Date.now(),reviewCount:(prev.reviewCount||0)+1,lastResult:'unsure',nextReviewAt:next.at,level:next.level,history:(prev.history||[]).concat([{status:'unsure',at:Date.now()}]),changes:(prev.changes||[]).concat([{from:prev.status||'unseen',to:'unsure',at:Date.now()}])};
      addToWordbook(id); saveState(); renderWordbook(); toast(w.word+' 已加入生词本并提高复习频次','bad');
    }
    if(this.dataset.act==='del') confirmModal('删除手动新增词','将从生词本删除该手动词，词库内置词不受影响。确认？',function(){
      S.wordbook.manual=S.wordbook.manual.filter(x=>x.id!==id); delete S.marks[id];
      S.fav=S.fav.filter(x=>x!==id); saveState(); renderWordbook(); toast('已删除');
    },'删除');
  });
}
function addManualWord(){
  const F=[['word','法语拼写 *'],['ipa','标准法语音标'],['pos','词性'],['meaning','中文释义'],['example','专八风格例句'],['fixedColl','固定搭配'],['prepColl','介词搭配'],['phraseUsage','短语用法'],['synonyms','近义词（法语，逗号分隔，可留空）'],['antonyms','反义词（法语，逗号分隔，可留空）'],['confusion','易混辨析'],['examForms','专八考察形式（逗号分隔）']];
  openModal('<div class="modal-head"><h3>手动新增生词（自动补齐全部固定字段）</h3><button class="modal-close" data-close>×</button></div>'+
    '<div style="font-size:12px;color:var(--muted)">未知字段统一标注「待补充」，不省略字段；录入后自动加入复习队列。</div>'+
    F.map(f=>'<label class="form-label">'+f[1]+'</label><input class="input" data-f="'+f[0]+'" placeholder="'+f[1]+'">').join('')+
    '<div class="modal-foot"><button class="btn" data-close>取消</button><button class="btn btn-primary" id="mwSave">保存并加入复习队列</button></div>',true);
  $('#mwSave').onclick=function(){
    const g={}; $$('#modalRoot [data-f]').forEach(i=>g[i.dataset.f]=i.value.trim()||'待补充');
    if(g.word==='待补充'){ toast('请填写法语拼写','warn'); return; }
    const id=uid('man');
    const w={id:id,word:g.word,ipa:g.ipa,pos:g.pos,meaning:g.meaning,example:g.example,
      exAnalysis:{translation:'待补充',keywords:'待补充',syntax:'待补充',examPoint:'待补充',pitfall:'待补充'},
      fixedColl:g.fixedColl,prepColl:g.prepColl,phraseUsage:g.phraseUsage,
      synonyms:g.synonyms==='待补充'?[]:g.synonyms.split(/[,，]/).map(s=>s.trim()).filter(Boolean).map(x=>({word:x,pos:'待补充',note:'用户手动录入，语义/语域差异待补充'})),
      antonyms:g.antonyms==='待补充'?[]:g.antonyms.split(/[,，]/).map(s=>s.trim()).filter(Boolean).map(x=>({word:x,pos:'待补充'})),
      confusion:{semantic:g.confusion,collocation:'不适用',register:'不适用',pos:'不适用',spelling:'不适用'},
      examForms:g.examForms==='待补充'?['写作替换']:g.examForms.split(/[,，]/).map(s=>s.trim()).filter(Boolean),
      source:'用户手动录入（非真题原句）',storySentence:g.example};
    S.wordbook.manual.push(w); addToWordbook(id);
    const next=computeNextAt('unsure',{});
    S.marks[id]={status:'unsure',updatedAt:Date.now(),reviewCount:0,lastResult:'unsure',nextReviewAt:next.at,level:next.level,history:[{status:'unsure',at:Date.now()}],changes:[]};
    saveState(); closeModal(); renderWordbook(); toast(g.word+' 已加入生词本与复习队列','ok');
  };
}
function exportVocab(fmt){
  const list=wbFiltered();
  if(!list.length){ toast('当前没有可导出的单词','warn'); return; }
  const rows=list.map(w=>{
    const m=S.marks[w.id]||{};
    return [w.word,w.ipa,w.pos,String(w.meaning).replace(/"/g,'""'),STATUS_LABEL[m.status||'unseen'],
      String(w.fixedColl||'待补充').replace(/"/g,'""'),m.reviewCount||0,fmtDate(m.nextReviewAt)];
  });
  if(fmt==='csv'){
    const csv='\ufeff'+[window.EXPORT_FIELDS.join(',')].concat(rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(','))).join('\r\n');
    downloadFile('法语专八生词汇表.csv',csv,'text/csv;charset=utf-8');
  } else {
    downloadFile('法语专八生词汇表.json',JSON.stringify({exportedAt:new Date().toISOString(),fields:window.EXPORT_FIELDS,data:rows},null,2),'application/json;charset=utf-8');
  }
  toast('已导出 '+list.length+' 条词汇记录','ok');
}

/* ==================== 9. 练习与错题本 ==================== */
function meaningOptions(w,pool){
  const others=pickN(pool,3,[w]).map(x=>shortMeaning(x)||'待补充');
  const right=shortMeaning(w);
  const opts=shuffle([right].concat(others));
  return {opts,ans:opts.indexOf(right)};
}
function prepFor(w){
  const p=w.prepColl||'';
  const found=['sur','dans','en','pour','par','avec','de','à'].find(x=>new RegExp('\\b'+escapeRegex(x)+'\\b').test(p));
  return found||'de';
}
function makeQuestion(w,type,pool){
  const others=pickN(pool,3,[w]);
  const partner=(window.CONFUSION_BANK.find(p=>p.pair.includes(w.word))||{}).pair;
  const otherWords=partner?[pool.find(x=>x.word===partner && x.id!==w.id)||others[0]].concat(pickN(pool,2,[w])).filter(Boolean).slice(0,3):others;
  let opts=[],ans=0,stem='',typeLabel='',extras='';
  if(type==='meaning'){
    const m=meaningOptions(w,pool); opts=m.opts; ans=m.ans;
    stem='「<span class="qfr">'+esc(w.word)+'</span>」的中文释义是？'; typeLabel='词义匹配';
  } else if(type==='fill'){
    const exact=new RegExp('\\b'+escapeRegex(w.word)+'\\b','i').test(w.example||'');
    stem=exact?'选词填空：'+esc(w.example.replace(new RegExp(escapeRegex(w.word),'i'),'____')):'选出与释义「'+esc(shortMeaning(w))+'」对应的单词';
    opts=shuffle([w.word].concat(others.map(x=>x.word))); ans=opts.indexOf(w.word); typeLabel='法语选词填空';
  } else if(type==='prep'){
    const prep=prepFor(w);
    const distract=pickN(['sur','dans','en','pour','par','avec','de','à'].filter(x=>x!==prep),3);
    opts=shuffle([prep].concat(distract)); ans=opts.indexOf(prep);
    stem='介词搭配单选：<span class="qfr">'+esc(w.word)+' ____</span>（依据卡片介词搭配）'; typeLabel='介词搭配单选';
    extras='正确介词：'+esc(w.prepColl||'无常见介词搭配');
  } else {
    const wrong=otherWords.filter(x=>x.id!==w.id);
    const exact=new RegExp('\\b'+escapeRegex(w.word)+'\\b','i').test(w.example||'');
    stem=exact?'易混词辨析（选词填空）：'+esc(w.example.replace(new RegExp(escapeRegex(w.word),'i'),'____')):'选出与释义「'+esc(shortMeaning(w))+'」对应的单词';
    opts=shuffle([w.word].concat(wrong.map(x=>x.word))); ans=opts.indexOf(w.word); typeLabel='易混词辨析';
  }
  const wrongWords=opts.map((o,i)=>i===ans?null:(pool.find(x=>x.word===o)||others.find(x=>x.word===o))).filter(Boolean);
  const explain='<h4>解析（正确释义 → 搭配理由 → 其余选项错误原因）</h4>'+
    '<div class="ex-row"><b>正确释义：</b>'+esc(w.word)+' — '+esc(w.meaning)+'</div>'+
    '<div class="ex-row"><b>搭配理由：</b>'+esc(w.fixedColl||'无常见固定搭配/不适用')+'；'+(extras||esc(w.prepColl||'无常见介词搭配'))+'</div>'+
    '<div class="ex-row"><b>其余选项错误原因：</b>'+(wrongWords.length?wrongWords.map(x=>
      esc(x.word)+'（语义：'+esc(shortMeaning(x))+'；介词搭配：'+esc(x.prepColl||'无常见介词搭配')+'；语域：'+esc((x.confusion||{}).register||'不适用')+'）'
    ).join('；'):'其他选项在语义、介词搭配或语域上均不符合本句语境')+'</div>';
  return {qid:uid('q'),type:type,typeLabel:typeLabel,stem:stem,opts:opts,ans:ans,wordId:w.id,explain:explain};
}
function buildQuestions(gid,onlyMistakes){
  const pool=groupWords(gid); if(!pool.length) return [];
  let source=pool;
  if(onlyMistakes){
    const ids=S.mistakes.map(m=>m.wordId);
    source=pool.filter(w=>ids.includes(w.id));
    if(!source.length) return [];
  }
  const types=['meaning','fill','prep','confuse'];
  return source.slice(0,12).map((w,i)=>makeQuestion(w,types[i%4],pool));
}
function renderPractice(){
  const host=$('#practiceHost'); if(!host)return;
  const gid=S.index.groupId,st=groupStats(gid);
  if(st.locked){
    host.innerHTML='<div class="locked"><div class="lk-icon">🔒</div><div class="lk-text">请先完成本组单词学习</div><div class="muted" style="margin-top:8px;font-size:12px">当前已判定 '+st.done+'/'+st.total+'；仅「已浏览未判定」不计入完成。本组全部单词至少判定一次后自动解锁。</div></div>';
    $('#practiceHint').textContent='练习未解锁：请先完成本组单词学习。'; return;
  }
  $('#practiceHint').textContent='本组练习已解锁；四类题型均覆盖，可重复练习，错题自动归集。';
  if(!practiceState||practiceState.gid!==gid) practiceState={gid:gid,questions:buildQuestions(gid,false),idx:0,answers:[],finished:false};
  renderQuestion();
}
function renderQuestion(){
  const host=$('#practiceHost'), ps=practiceState;
  if(!ps.questions.length){ host.innerHTML='<div class="empty">暂无题目。</div>'; return; }
  if(ps.finished){ renderPracticeResult(); return; }
  const q=ps.questions[ps.idx], answered=ps.answers[ps.idx];
  host.innerHTML='<div class="quiz-card">'+
    '<div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted)"><span>第 '+(ps.idx+1)+' / '+ps.questions.length+' 题</span><span class="tag">'+esc(q.typeLabel)+'</span></div>'+
    '<div class="quiz-q" style="margin-top:12px">'+q.stem+'</div>'+
    '<div class="quiz-opts">'+q.opts.map((o,i)=>{
      let cls='quiz-opt';
      if(answered){ if(i===q.ans)cls+=' correct'; else if(i===answered.pick)cls+=' wrong'; }
      return '<button class="'+cls+'" data-i="'+i+'">'+String.fromCharCode(65+i)+'. '+esc(o)+'</button>';
    }).join('')+'</div>'+
    (answered?'<div class="explain '+(answered.pick===q.ans?'ok':'no')+'">'+q.explain+
      '<div style="margin-top:8px"><button class="btn btn-sm btn-primary" id="qNext">'+(ps.idx===ps.questions.length-1?'查看结果':'下一题')+'</button></div></div>':'')+
    '</div>';
  $$('#practiceHost .quiz-opt').forEach(b=>b.onclick=function(){
    if(ps.answers[ps.idx])return;
    const pick=+this.dataset.i, correct=pick===q.ans;
    ps.answers[ps.idx]={pick:pick,correct:correct};
    if(!correct){
      const w=getWord(q.wordId);
      if(!S.mistakes.some(m=>m.qid===q.qid)) S.mistakes.push({qid:q.qid,wordId:q.wordId,type:q.typeLabel,at:Date.now(),group:ps.gid});
    }
    saveState(); renderQuestion();
  });
  const nx=$('#qNext'); if(nx) nx.onclick=function(){
    if(ps.idx===ps.questions.length-1){ ps.finished=true; }
    else ps.idx++;
    renderQuestion();
  };
}
function renderPracticeResult(){
  const ps=practiceState, total=ps.answers.length;
  const correct=ps.answers.filter(a=>a&&a.correct).length;
  const rate=total?Math.round(correct/total*100):0;
  const wrongIds=ps.questions.filter((q,i)=>ps.answers[i]&&!ps.answers[i].correct).map(q=>q.wordId);
  const weak=Array.from(new Set(wrongIds)).map(getWord).filter(Boolean);
  const d=getDaily(); d.practiceRate=rate; d.practiceDone=(d.practiceDone||0)+1; saveState();
  $('#practiceHost').innerHTML='<div class="card">'+
    '<div class="stat-grid"><div class="stat"><div class="sv">'+rate+'%</div><div class="sl">正确率</div></div>'+
    '<div class="stat ok"><div class="sv">'+correct+'</div><div class="sl">答对</div></div>'+
    '<div class="stat bad"><div class="sv">'+(total-correct)+'</div><div class="sl">答错</div></div>'+
    '<div class="stat warn"><div class="sv">'+weak.length+'</div><div class="sl">薄弱单词</div></div></div>'+
    '<h3 style="color:var(--navy);font-size:15px">错题清单与建议复习顺序</h3>'+
    (weak.length?'<div class="list">'+weak.map((w,i)=>'<div class="data-row"><span class="dr-label">'+(i+1)+'. '+esc(w.word)+'</span>'+
      '<span style="font-size:12px;color:#555">'+esc(shortMeaning(w))+'</span><button class="chip-btn" data-wid="'+esc(w.id)+'">回卡片复盘</button></div>').join('')+'</div>':'<div class="empty" style="padding:20px">全部答对，表现很好！</div>')+
    '<div class="suggest" style="margin-top:14px">建议复习顺序：先复盘错题单词（已自动提高复习队列优先级，但不会自动改为 unsure，除非你手动标记），再按「今日复习」队列完成到期词。</div>'+
    '<div class="row-actions" style="margin-top:14px"><button class="btn btn-primary btn-sm" id="prAgain">重新练本组</button><button class="btn btn-sm" id="prWrong" '+(weak.length?'':'disabled')+'>只练错题</button><button class="btn btn-sm" id="prBack">返回单词学习</button></div></div>';
  $$('#practiceHost [data-wid]').forEach(b=>b.onclick=function(){ jumpToWord(this.dataset.wid); });
  $('#prAgain').onclick=function(){ practiceState={gid:ps.gid,questions:buildQuestions(ps.gid,false),idx:0,answers:[],finished:false}; renderQuestion(); };
  $('#prWrong').onclick=function(){ const qs=buildQuestions(ps.gid,true); if(!qs.length){toast('暂无错题','warn');return;} practiceState={gid:ps.gid,questions:qs,idx:0,answers:[],finished:false}; renderQuestion(); };
  $('#prBack').onclick=function(){ switchView('learn'); };
}
function jumpToWord(id){
  const pos=wordPosition(id);
  if(pos){ S.index=pos; saveState(); switchView('learn'); toast('已跳转到 '+getWord(id).word+' 的卡片'); }
  else toast('该词不在可学习分组','warn');
}
function renderMistakes(){
  const host=$('#mistakeList');
  if(!S.mistakes.length){ host.innerHTML='<div class="empty">暂无错题。完成本组练习后，答错的题目会自动归集到这里。</div>'; return; }
  host.innerHTML=S.mistakes.slice().reverse().map(m=>{
    const w=getWord(m.wordId); if(!w)return '';
    return '<div class="card" style="padding:13px 16px"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">'+
      '<div><b style="font-family:Georgia,serif;font-size:17px;color:var(--navy)">'+esc(w.word)+'</b> <span class="tag">'+esc(m.type)+'</span>'+
      '<div class="muted" style="font-size:12px;margin-top:3px">'+esc(shortMeaning(w))+' · 错于 '+fmtDate(m.at)+'</div></div>'+
      '<button class="btn btn-sm btn-primary" data-wid="'+esc(w.id)+'">一键跳转回卡片复盘</button></div></div>';
  }).join('');
  $$('#mistakeList [data-wid]').forEach(b=>b.onclick=function(){ jumpToWord(this.dataset.wid); });
}

/* ==================== 10. 导航与渲染总控 ==================== */
function switchView(v){
  currentView=v;
  $$('.nav-item').forEach(n=>n.classList.toggle('active',n.dataset.view===v));
  $$('.view').forEach(s=>s.classList.toggle('active',s.id==='view-'+v));
  $('#main').scrollTop=0;
  renderView(v);
  updateVoiceUI();
}
function renderView(v){
  if(window.FEATURES_READY && window.FEATURES[v]){ window.FEATURES[v](); return; }
  switch(v){
    case 'learn': renderWordCard(); break;
    case 'groups': renderGroups(); break;
    case 'review': renderReview(); break;
    case 'wordbook': renderWordbook(); break;
    case 'practice': renderPractice(); break;
    case 'mistakes': renderMistakes(); break;
    default: break;
  }
}
function renderAll(){
  renderWordCard();
  if(currentView!=='learn') renderView(currentView);
  updateVoiceUI();
}

/* ==================== 11. 事件绑定 ==================== */
function bindEvents(){
  $$('.nav-item').forEach(n=>n.onclick=function(){ stopSpeech(); switchView(this.dataset.view); });
  $$('.mark-btn').forEach(b=>b.onclick=function(){ markWord(this.dataset.mark,this); });
  $('#btnPrevWord').onclick=prevWord;
  $('#btnNextWord').onclick=nextWord;
  $('#btnSpeakWord').onclick=function(){ speakFrench(speakTarget.word||'',1.0); };
  $('#btnSpeakSlow').onclick=function(){ speakFrench(speakTarget.word||'',0.8); };
  $('#selfTestToggle').checked=S.selfTestMode;
  $('#selfTestToggle').onchange=function(){ S.selfTestMode=this.checked; revealAnswers=false; saveState(); renderWordCard(); toast(this.checked?'自测模式已开启（隐藏释义、解析、搭配、近义词、反义词与辨析）':'自测模式已关闭'); };
  $('#btnReportTop').onclick=function(){ switchView('report'); };
  $('#btnDataTop').onclick=function(){ switchView('voice'); };
  $('#btnSynEntry').onclick=function(){ switchView('synonymy'); };
  $('#btnAddGroup').onclick=addGroup;
  $$('#reviewSeg .seg-btn').forEach(b=>b.onclick=function(){ reviewMode=this.dataset.mode; $$('#reviewSeg .seg-btn').forEach(x=>x.classList.toggle('active',x===this)); renderReview(); });
  $('#btnAddManual').onclick=addManualWord;
  $('#btnExportVocab').onclick=function(){
    openModal('<div class="modal-head"><h3>导出词汇表</h3><button class="modal-close" data-close>×</button></div>'+
      '<div style="font-size:13px;color:#555">导出字段至少包含：'+esc(window.EXPORT_FIELDS.join('、'))+'</div>'+
      '<div class="modal-foot"><button class="btn" data-close>取消</button><button class="btn" id="exCsv">导出 CSV</button><button class="btn btn-primary" id="exJson">导出 JSON</button></div>');
    $('#exCsv').onclick=function(){closeModal();exportVocab('csv');};
    $('#exJson').onclick=function(){closeModal();exportVocab('json');};
  };
  $('#wbSearch').oninput=function(){ wbState.query=this.value; renderWordbook(); };
  $$('#wbFilter .seg-btn').forEach(b=>b.onclick=function(){ wbState.filter=this.dataset.filter; $$('#wbFilter .seg-btn').forEach(x=>x.classList.toggle('active',x===this)); renderWordbook(); });
  $('#btnPracticeMistakes').onclick=function(){ const qs=buildQuestions(S.index.groupId,true); if(!qs.length){toast('本组暂无错题','warn');return;} practiceState={gid:S.index.groupId,questions:qs,idx:0,answers:[],finished:false}; renderQuestion(); };
  $('#btnPracticeRestart').onclick=function(){ practiceState={gid:S.index.groupId,questions:buildQuestions(S.index.groupId,false),idx:0,answers:[],finished:false}; renderQuestion(); };
  $('#btnClearMarks').onclick=function(){
    confirmModal('批量清除标记','将清除本组所有单词的掌握标记与复习队列记录，<b>不删除词库单词</b>；收藏与打卡记录保留。清除后本组练习回到锁定状态。确认继续？',function(){
      const ws=groupWords(S.index.groupId);
      ws.forEach(function(w){ delete S.marks[w.id]; });
      S.index.currentIndex=0; saveState(); renderWordCard(); renderWordbook();
      toast('已清除本组 '+ws.length+' 个单词的标记','ok');
    },'确认清除');
  };
  $('#btnRecheckVoice').onclick=function(){ voice.alerted=false; doVoiceCheck(true); };
  $('#btnReportRefresh').onclick=function(){ if(window.FEATURES_READY&&window.FEATURES.report) window.FEATURES.report(); };
  $('#btnOnboardClose').onclick=function(){ S.settings.onboarded=true; saveState(); $('#onboarding').classList.add('hidden'); };
  $('#modalRoot').onclick=function(e){
    if(e.target.hasAttribute('data-close')) closeModal();
    if(e.target.id==='modalRoot') closeModal();
  };
  document.addEventListener('keydown',function(e){
    const tag=(e.target.tagName||'').toLowerCase();
    if(tag==='input'||tag==='textarea'||tag==='select'||e.target.isContentEditable) return;
    if(!$('#modalRoot').classList.contains('hidden')||!$('#onboarding').classList.contains('hidden')) return;
    if(currentView!=='learn') return;
    if(e.key==='1'){ e.preventDefault(); markWord('mastered',$$('.mark-btn')[0]); }
    if(e.key==='2'){ e.preventDefault(); markWord('unsure',$$('.mark-btn')[1]); }
    if(e.key==='3'){ e.preventDefault(); markWord('review',$$('.mark-btn')[2]); }
    if(e.key==='ArrowLeft'){ e.preventDefault(); prevWord(); }
    if(e.key==='ArrowRight'){ e.preventDefault(); nextWord(); }
    if(e.code==='Space'){ e.preventDefault(); speakFrench(speakTarget.word||'',1.0); }
  });
}

/* ==================== 12. 启动 ==================== */
function init(){
  initStorage();
  bindEvents();
  initVoice();
  renderAll();
  if(!S.settings.onboarded) $('#onboarding').classList.remove('hidden');
}
init();

/* 暴露给 features.js 的接口 */
window.APP={
  S:S, esc:esc, $:$, $$:$$, toast:toast, openModal:openModal, closeModal:closeModal,
  confirmModal:confirmModal, downloadFile:downloadFile, todayStr:todayStr, fmtDate:fmtDate,
  speakFrench:speakFrench, stopSpeech:stopSpeech, voice:voice, shuffle:shuffle,
  getDaily:getDaily, logDaily:logDaily, save:saveState, allWords:allWords, getWord:getWord,
  groupWords:groupWords, groupStats:groupStats, currentGroup:currentGroup, dueWords:dueWords,
  jumpToWord:jumpToWord, switchView:switchView, uid:uid, MARKED:MARKED, STATUS_LABEL:STATUS_LABEL,
  toggleFav:toggleFav, renderWordbook:renderWordbook, renderReview:renderReview
};
window.FEATURES_READY=false;
})();
