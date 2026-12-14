/* ============================================================
 * 单词备考专项：串词成文（原逻辑不动） + 近义词专项练习 + 单词闯关
 * 学习报告（单词维度） + 设置与发音自检（含 JSON 导入导出）
 * 依赖 app.js 暴露的 window.APP
 * ============================================================ */
(function(){
'use strict';
const P=window.APP;
const esc=P.esc, $=P.$, $$=P.$$, toast=P.toast, openModal=P.openModal, closeModal=P.closeModal,
      confirmModal=P.confirmModal, downloadFile=P.downloadFile, save=P.save, speak=P.speakFrench,
      allWords=P.allWords, getWord=P.getWord, groupWords=P.groupWords, groupStats=P.groupStats,
      currentGroup=P.currentGroup, dueWords=P.dueWords, getDaily=P.getDaily, logDaily=P.logDaily,
      shuffle=P.shuffle, uid=P.uid, todayStr=P.todayStr, MARKED=P.MARKED, voice=P.voice;
const S=P.S;
const MARKER=/\[\[([^\]:]+)::([^\]|]+)(?:\|([^\]]+))?\]\]/g;
let speakMap={};
let essayData=null;
let game={active:false,questions:[],idx:0,answers:[],finished:false};
let syn={active:false,questions:[],idx:0,answers:[],finished:false,mistakeOnly:false};

/* ---------- 通用：标记文本 / 纯文本 ---------- */
function plain(t){ return String(t||'').replace(MARKER,(m,c,id,d)=>d||c); }
function markup(t){ return String(t||'').replace(MARKER,(m,c,id,d)=>'<span class="tw" data-wid="'+esc(id)+'">'+esc(d||c)+'</span>'); }
/* 短文中任意法语单词均可点击：目标词绑定卡片，其余词触发查词弹窗 */
function markupAll(t){
  const marks=[];
  let s=String(t||'').replace(MARKER,(m,c,id,d)=>{
    const idx=marks.push({id:id,disp:d||c})-1; return '\u0001'+idx+'\u0002';
  });
  s=s.replace(/([A-Za-zÀ-ÿœŒ'’\-]+)/g,m=>'<span class="tw" data-lookup="'+esc(m)+'">'+esc(m)+'</span>');
  s=s.replace(/\u0001(\d+)\u0002/g,(m,i)=>{
    const x=marks[+i]; return '<span class="tw" data-wid="'+esc(x.id)+'">'+esc(x.disp)+'</span>';
  });
  return s;
}
function lookupPopup(raw){
  const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’]/g,'');
  const key=norm(raw).replace(/(s|es)$/,'');
  const found=allWords().find(w=>norm(w.word)===norm(raw)||norm(w.word)===key);
  if(found){ wordPopup(found.id); return; }
  openModal('<div class="modal-head"><div><div class="word-popup-word">'+esc(raw)+'</div>'+
    '<div class="muted" style="font-family:Georgia,serif">语境查词 · 非当前专八词库词条</div></div>'+
    '<button class="modal-close" data-close>×</button></div>'+
    '<div style="margin-top:10px"><b style="color:var(--burgundy)">中文释义：</b>待补充（该词不在当前词库）</div>'+
    '<div style="margin-top:8px"><b style="color:var(--burgundy)">固定搭配：</b>待补充</div>'+
    '<div style="margin-top:8px"><b style="color:var(--burgundy)">介词搭配：</b>待补充</div>'+
    '<div style="margin-top:8px"><b style="color:var(--burgundy)">发音：</b>'+(voice.ok?'可使用下方按钮试听':'未检测到合法法语语音，朗读已锁定')+'</div>'+
    '<div class="modal-foot"><button class="btn" data-close>关闭</button><button class="btn speak-btn" id="lkSpeak">🔊 朗读该词</button></div>');
  const b=$('#lkSpeak'); if(b){ b.disabled=!voice.ok; b.onclick=function(){ speak(raw,1.0); }; }
}
function wc(t){ return plain(t).trim().split(/\s+/).filter(Boolean).length; }
function todayLearned(){ return allWords().filter(w=>MARKED.includes((S.marks[w.id]||{}).status)); }
function bindGlobalClicks(){
  document.addEventListener('click',function(e){
    const sp=e.target.closest('[data-speak]');
    if(sp && speakMap[sp.dataset.speak]){ e.preventDefault(); speak(speakMap[sp.dataset.speak],1.0); }
    const tw=e.target.closest('.tw');
    if(tw){ e.preventDefault(); if(tw.dataset.wid) wordPopup(tw.dataset.wid); else if(tw.dataset.lookup) lookupPopup(tw.dataset.lookup); }
  });
}
function wordPopup(id){
  const w=getWord(id); if(!w)return;
  openModal('<div class="modal-head"><div><div class="word-popup-word">'+esc(w.word)+'</div>'+
    '<div class="muted" style="font-family:Georgia,serif">'+esc(w.ipa)+'　'+esc(w.pos)+'</div></div>'+
    '<button class="modal-close" data-close>×</button></div>'+
    '<div style="margin-top:10px"><b style="color:var(--burgundy)">中文释义：</b>'+esc(w.meaning)+'</div>'+
    '<div style="margin-top:8px"><b style="color:var(--burgundy)">固定搭配：</b>'+esc(w.fixedColl||'无常见固定搭配/不适用')+'</div>'+
    '<div style="margin-top:8px"><b style="color:var(--burgundy)">介词搭配：</b>'+esc(w.prepColl||'无常见介词搭配')+'</div>'+
    '<div style="margin-top:8px"><b style="color:var(--burgundy)">近义词：</b>'+synText(w.synonyms,true)+'</div>'+
    '<div style="margin-top:8px"><b style="color:var(--burgundy)">反义词：</b>'+synText(w.antonyms,false)+'</div>'+
    '<div style="margin-top:8px"><b style="color:var(--burgundy)">语境例句：</b><div class="fr" style="font-family:Georgia,serif;color:var(--navy)">'+esc(w.example)+'</div></div>'+
    '<div class="modal-foot"><button class="btn" data-close>关闭</button>'+
    '<button class="btn speak-btn" id="wpSpeak">🔊 朗读单词</button>'+
    '<button class="btn btn-primary" id="wpCard">打开完整卡片</button></div>');
  const sb=$('#wpSpeak'); if(sb){ sb.disabled=!voice.ok; sb.onclick=function(){ speak(w.word+'。 '+w.example,1.0); }; }
  $('#wpCard').onclick=function(){ closeModal(); P.jumpToWord(w.id); };
}
function synText(list,isSyn){
  if(!Array.isArray(list)||!list.length) return isSyn?'无常用近义词（不适用）':'无常用反义词（不适用）';
  return list.map(x=>(x&&x.word?x.word+(x.pos?'（'+x.pos+'）':''):'')).filter(Boolean).join('、')||(isSyn?'无常用近义词（不适用）':'无常用反义词（不适用）');
}

/* ==================== 1. 串词成文（强制保留：原逻辑不动） ==================== */
function essaygen(){
  const learned=todayLearned();
  const group=currentGroup();
  let pool=learned.length>=8?learned:groupWords(group.id);
  pool=pool.slice(0,12);
  if(pool.length<4){ $('#essayGenHost').innerHTML='<div class="empty">当前学习词不足，请先在「单词学习」标记若干个单词。</div>'; return; }
  const frame=window.THEME_FRAMES[group.theme]||window.THEME_FRAMES['文化'];
  const conn=['','De plus, ','Par ailleurs, ','Ainsi, ','En outre, ','Toutefois, ','Par conséquent, '];
  let sentences=pool.map(w=>w.storySentence||('Il convient d’étudier le mot '+w.word+'.'));
  // 控制在 120—220 词
  while(sentences.length>6 && wc(frame.intro+' '+frame.preface+' '+sentences.map((s,i)=>conn[i%7]+plain(s)).join(' ')+' '+frame.conclusion)>220){
    sentences=sentences.slice(0,-1);
  }
  const body=sentences.map((s,i)=>conn[i%7]+plain(s)).join(' ');
  const full=frame.intro+' '+frame.preface+' '+body+' '+frame.conclusion;
  const htmlText=markupAll(frame.intro)+' '+markupAll(frame.preface)+' '+sentences.map((s,i)=>conn[i%7]+markupAll(s)).join(' ')+' '+markupAll(frame.conclusion);
  essayData={words:pool.slice(0,sentences.length),sentences:sentences,text:full,theme:group.theme};
  speakMap.essayText=full;
  $('#essayGenHost').innerHTML='<div class="card">'+
    '<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:12px;color:var(--muted)">'+
      '<span>主题：'+esc(group.theme)+'　|　目标词：'+sentences.length+' 个　|　篇幅：'+wc(full)+' 词</span>'+
      '<span>点击文中任意法语单词可唤起释义 / 搭配 / 发音弹窗（目标词绑定完整卡片）</span></div>'+
    '<div class="article" style="margin-top:12px">'+htmlText+'</div>'+
    '<h3 style="color:var(--navy);font-size:15px;margin-top:20px">文末目标词简表</h3>'+
    '<div>'+essayData.words.map(w=>'<span class="target-chip" data-wid="'+esc(w.id)+'">'+esc(w.word)+' · '+esc(short(w))+'</span>').join('')+'</div>'+
    '<h3 style="color:var(--navy);font-size:15px;margin-top:20px">逐句跟读</h3>'+
    '<div>'+sentences.map((s,i)=>'<div class="item-line" style="display:flex;justify-content:space-between;gap:8px;align-items:center">'+
      '<span class="fr" style="flex:1">'+esc(plain(s))+'</span>'+
      '<button class="chip-btn speak-btn" data-sidx="'+i+'">🔊 朗读</button>'+
      '<button class="chip-btn speak-btn" data-srep="'+i+'">🔁 单句重复</button></div>').join('')+'</div>'+
    '</div>';
  $$('#essayGenHost .target-chip').forEach(c=>c.onclick=function(){ wordPopup(this.dataset.wid); });
  $$('#essayGenHost [data-sidx]').forEach(b=>b.onclick=function(){ speak(plain(sentences[+this.dataset.sidx]),1.0); });
  $$('#essayGenHost [data-srep]').forEach(b=>b.onclick=function(){
    let n=3; const txt=plain(sentences[+this.dataset.srep]);
    speak(txt,1.0);
    if(voice.utter) voice.utter.onend=function(){ if(--n>0) setTimeout(()=>speak(txt,0.8),250); };
  });
  toast('已生成 '+wc(full)+' 词专八风格短文','ok');
}
function short(w){ return String(w.meaning||'').split('｜')[0].replace(/^核心义：/,'').slice(0,20); }
function shortMeaning(w){ return String(w&&w.meaning||'').split('｜')[0].replace(/^核心义：/,'').slice(0,46); }

/* ==================== 2. 近义词专项练习 ==================== */
function synPool(){
  const gid=currentGroup().id;
  let learned=allWords().filter(w=>w.groupId===gid&&MARKED.includes((S.marks[w.id]||{}).status)&&Array.isArray(w.synonyms)&&w.synonyms.length);
  if(learned.length<3) learned=allWords().filter(w=>MARKED.includes((S.marks[w.id]||{}).status)&&Array.isArray(w.synonyms)&&w.synonyms.length);
  return learned;
}
function synDistractors(w,pool,exclude,need){
  const used=[w.word].concat(exclude);
  const cand=[];
  pool.forEach(x=>{
    if(x.id===w.id) return;
    (x.synonyms||[]).slice(0,2).forEach(s=>{ if(s&&s.word&&used.indexOf(s.word)<0&&cand.indexOf(s.word)<0) cand.push(s.word); });
    if(used.indexOf(x.word)<0&&cand.indexOf(x.word)<0) cand.push(x.word);
  });
  return shuffle(cand).slice(0,need);
}
function makeSynQuestion(w,type,pool){
  const syns=w.synonyms||[];
  const right=syns[Math.floor(Math.random()*syns.length)];
  let stem='',opts=[],answer='',label='';
  if(type==='choose'){
    label='目标词 → 近义词';
    stem='目标词「<span class="qfr">'+esc(w.word)+'</span>」的近义词是？';
    answer=right.word;
    opts=shuffle([answer].concat(synDistractors(w,pool,[answer],3)));
  } else if(type==='replace'){
    label='句中近义替换';
    const sent=(w.example||w.storySentence||'').replace(/\[\[[^\]]+\]\]/g,'');
    stem='句中「<span class="qfr">'+esc(w.word)+'</span>」可替换为哪个近义词？<br><span class="fr" style="font-size:15px">'+esc(sent)+'</span>';
    answer=right.word;
    opts=shuffle([answer].concat(synDistractors(w,pool,[answer],3)));
  } else {
    label='近义词辨析单选';
    const sent=(w.example||'').replace(/\[\[[^\]]+\]\]/g,'');
    const blanked=new RegExp('\\b'+w.word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','i').test(sent)?sent.replace(new RegExp(w.word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i'),'____'):'选出与「'+esc(shortMeaning(w))+'」语义与语域相符的词';
    stem='辨析填空（依据语义 / 搭配 / 语域差异）：<br><span class="fr" style="font-size:15px">'+esc(blanked)+'</span>';
    answer=w.word;
    const near=syns.map(s=>s.word).filter(Boolean);
    opts=[answer].concat(shuffle(near).slice(0,3));
    if(opts.length<4) opts=opts.concat(synDistractors(w,pool,opts,4-opts.length));
    opts=shuffle(opts.slice(0,4));
  }
  const wrong=opts.filter(o=>o!==answer).map(o=>{
    const hit=allWords().find(x=>x.word===o);
    if(hit) return {word:o,sem:shortMeaning(hit),prep:hit.prepColl||'无常见介词搭配',reg:(hit.confusion||{}).register||'不适用'};
    let note='不适用';
    pool.forEach(x=>(x.synonyms||[]).forEach(s=>{ if(s&&s.word===o&&s.note) note=s.note; }));
    return {word:o,sem:note,prep:'不适用',reg:note};
  });
  const explain='<h4>解析（正确释义 → 近义关系与搭配/语域说明 → 其余选项错误原因）</h4>'+
    '<div class="ex-row"><b>正确释义：</b>'+esc(w.word)+' — '+esc(w.meaning)+'</div>'+
    '<div class="ex-row"><b>近义关系与搭配/语域说明：</b>'+esc(right.word)+'（'+esc(right.pos||'')+'）：'+esc(right.note||'语义/语域差异待补充')+'；目标词固定搭配：'+esc(w.fixedColl||'无常见固定搭配/不适用')+'；介词搭配：'+esc(w.prepColl||'无常见介词搭配')+'</div>'+
    '<div class="ex-row"><b>其余选项错误原因：</b>'+wrong.map(x=>esc(x.word)+'（语义：'+esc(x.sem)+'；介词搭配：'+esc(x.prep)+'；语域差异：'+esc(x.reg)+'）').join('；')+'</div>';
  return {qid:uid('sy'),type:type,label:label,stem:stem,opts:opts,ans:opts.indexOf(answer),wordId:w.id,explain:explain};
}
function buildSynQuestions(onlyMistakes){
  const pool=synPool();
  if(!pool.length) return [];
  let source=pool;
  if(onlyMistakes){
    const ids=S.mistakes.filter(m=>m.module==='syn').map(m=>m.wordId);
    source=pool.filter(w=>ids.includes(w.id));
    if(!source.length) return [];
  }
  const types=['choose','replace','distinguish'];
  return shuffle(source).slice(0,10).map((w,i)=>makeSynQuestion(w,types[i%3],pool));
}
function synonymy(){
  const host=$('#synHost'); if(!host) return;
  const st=groupStats(currentGroup().id);
  if(st.locked){ host.innerHTML='<div class="locked"><div class="lk-icon">🔒</div><div class="lk-text">请先完成本组单词学习</div>'+
    '<div class="muted" style="margin-top:8px;font-size:12px">当前已判定 '+st.done+'/'+st.total+'；完成本组全部单词判定后自动解锁近义词专项练习。</div></div>';
    $('#synHint').textContent='近义词专项练习未解锁：请先完成本组单词学习。'; return; }
  const pool=synPool();
  if(!pool.length){ host.innerHTML='<div class="empty">本组已学习单词中没有可用的近义词字段，无法生成近义词专项题目（不为无近义词的词凑题）。</div>';
    $('#synHint').textContent='素材不足：已学习单词均无近义词字段。'; return; }
  $('#synHint').textContent='素材取自本组已学习单词及其 synonyms 字段；共 '+pool.length+' 个可用目标词。';
  if(!syn.active||!syn.questions.length) syn={active:true,questions:buildSynQuestions(false),idx:0,answers:[],finished:false,mistakeOnly:false};
  renderSynQuestion();
}
function renderSynQuestion(){
  const host=$('#synHost'); if(!host||!syn.active) return;
  if(syn.finished){ renderSynResult(); return; }
  const q=syn.questions[syn.idx], ans=syn.answers[syn.idx];
  host.innerHTML='<div class="quiz-card">'+
    '<div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted)"><span>第 '+(syn.idx+1)+' / '+syn.questions.length+' 题</span><span class="tag">'+esc(q.label)+'</span></div>'+
    '<div class="quiz-q" style="margin-top:12px">'+q.stem+'</div>'+
    '<div class="quiz-opts">'+q.opts.map((o,i)=>{
      let cls='quiz-opt'; if(ans){ if(i===q.ans)cls+=' correct'; else if(i===ans.pick)cls+=' wrong'; }
      return '<button class="'+cls+'" data-p="'+i+'">'+String.fromCharCode(65+i)+'. '+esc(o)+'</button>';
    }).join('')+'</div>'+
    (ans?'<div class="explain '+(ans.correct?'ok':'no')+'">'+q.explain+
      '<div style="margin-top:8px"><button class="btn btn-sm btn-primary" id="synNext">'+(syn.idx===syn.questions.length-1?'查看结果':'下一题')+'</button></div></div>':'')+
    '</div>';
  $$('#synHost [data-p]').forEach(b=>b.onclick=function(){
    if(syn.answers[syn.idx])return;
    const pick=+this.dataset.p,correct=pick===q.ans;
    syn.answers[syn.idx]={pick:pick,correct:correct};
    if(!correct&&!S.mistakes.some(m=>m.qid===q.qid)) S.mistakes.push({qid:q.qid,wordId:q.wordId,type:'近义词专项 · '+q.label,module:'syn',at:Date.now(),group:currentGroup().id});
    save(); renderSynQuestion();
  });
  const nx=$('#synNext');
  if(nx) nx.onclick=function(){
    if(syn.idx===syn.questions.length-1) syn.finished=true; else syn.idx++;
    renderSynQuestion();
  };
}
function renderSynResult(){
  const total=syn.answers.length, correct=syn.answers.filter(a=>a&&a.correct).length;
  const rate=total?Math.round(correct/total*100):0;
  const weak=Array.from(new Set(syn.questions.filter((q,i)=>syn.answers[i]&&!syn.answers[i].correct).map(q=>q.wordId))).map(getWord).filter(Boolean);
  const d=getDaily(); d.synRate=rate; save();
  $('#synHost').innerHTML='<div class="card">'+
    '<div class="stat-grid"><div class="stat"><div class="sv">'+rate+'%</div><div class="sl">正确率</div></div>'+
    '<div class="stat ok"><div class="sv">'+correct+'</div><div class="sl">答对</div></div>'+
    '<div class="stat bad"><div class="sv">'+(total-correct)+'</div><div class="sl">错题数</div></div>'+
    '<div class="stat warn"><div class="sv">'+weak.length+'</div><div class="sl">薄弱单词</div></div></div>'+
    '<h3 style="color:var(--navy);font-size:15px">错题清单</h3>'+
    (weak.length?'<div class="list">'+weak.map((w,i)=>'<div class="data-row"><span class="dr-label">'+(i+1)+'. '+esc(w.word)+'</span>'+
      '<span style="font-size:12px">近义词：'+esc(synText(w.synonyms,true))+'</span><button class="chip-btn" data-wid="'+esc(w.id)+'">回卡片复盘</button></div>').join('')+'</div>':'<div class="empty" style="padding:18px">全部答对！</div>')+
    '<div class="suggest" style="margin-top:14px">建议复习顺序：先回卡片复盘错题单词（错题已自动归入错题本并提高复习队列优先级，但不会自动改为 unsure，除非你手动标记），再按「复习队列」完成到期词，最后重练本组近义词专项。</div>'+
    '<div class="row-actions" style="margin-top:14px"><button class="btn btn-primary btn-sm" id="synAgain">重新练本组</button>'+
    '<button class="btn btn-sm" id="synWrong" '+(weak.length?'':'disabled')+'>只练近义词错题</button>'+
    '<button class="btn btn-sm" id="synBackResult">返回单词练习</button></div></div>';
  $$('#synHost [data-wid]').forEach(b=>b.onclick=function(){ P.jumpToWord(this.dataset.wid); });
  $('#synAgain').onclick=function(){ syn={active:true,questions:buildSynQuestions(false),idx:0,answers:[],finished:false,mistakeOnly:false}; renderSynQuestion(); };
  $('#synWrong').onclick=function(){ const qs=buildSynQuestions(true); if(!qs.length){toast('暂无近义词错题','warn');return;} syn={active:true,questions:qs,idx:0,answers:[],finished:false,mistakeOnly:true}; renderSynQuestion(); };
  $('#synBackResult').onclick=function(){ P.switchView('practice'); };
}

/* ==================== 3. 单词闯关游戏（原逻辑不动） ==================== */
function makeQ(w,type,pool){
  const others=shuffle(pool.filter(x=>x.id!==w.id)).slice(0,3);
  if(type==='meaning'){
    const opts=shuffle([shortMeaning(w)].concat(others.map(shortMeaning)));
    return {type:type,label:'看法语选中文释义',stem:'<span class="qfr">'+esc(w.word)+'</span> 的中文释义是？',opts:opts,ans:opts.indexOf(shortMeaning(w)),wordId:w.id};
  }
  if(type==='listen'){
    const opts=shuffle([w.word].concat(others.map(x=>x.word)));
    return {type:type,label:'听音辨词',stem:'🔊 点击播放后，选出你听到的法语单词',opts:opts,ans:opts.indexOf(w.word),wordId:w.id,audio:w.word};
  }
  return {type:type,label:'法语拼写挑战',stem:'根据中文释义写出法语单词（首字母：'+esc(w.word[0])+'）　'+esc(shortMeaning(w)),opts:null,ans:w.word,wordId:w.id};
}
function gameIntro(){
  if(!game.active){ $('#gameHost').innerHTML='<div class="empty">点击「开始闯关」生成 10 道题（题目取自当日学习词）；结束自动生成学习报告。</div>'; }
}
function startGame(){
  const learned=todayLearned();
  const pool=(learned.length>=5?learned:groupWords(currentGroup().id)).slice(0,20);
  if(pool.length<3){ toast('可用单词不足，请先学习若干单词','warn'); return; }
  const types=['meaning','listen','spell'];
  game={active:true,finished:false,idx:0,answers:[],
    questions:shuffle(pool).slice(0,10).map((w,i)=>{
      let t=types[i%3]; if(t==='listen'&&!voice.ok)t='meaning';
      return makeQ(w,t,pool);
    })};
  renderGameQuestion();
}
function renderGameQuestion(){
  if(!game.active||game.finished){ if(game.finished) gameResult(); return; }
  const q=game.questions[game.idx], ans=game.answers[game.idx];
  let body='';
  if(q.opts){
    body='<div class="quiz-opts">'+q.opts.map((o,i)=>{
      let cls='quiz-opt'; if(ans){ if(i===q.ans)cls+=' correct'; else if(i===ans.pick)cls+=' wrong'; }
      return '<button class="'+cls+'" data-p="'+i+'">'+String.fromCharCode(65+i)+'. '+esc(o)+'</button>';
    }).join('')+'</div>';
  } else {
    body='<input class="input" id="spellInput" placeholder="输入法语拼写（可带重音符号）" '+(ans?'disabled':'')+' value="'+esc(ans?ans.pick:'')+'">'+
      (ans?'':'<div class="row-actions" style="margin-top:10px"><button class="btn btn-sm btn-primary" id="spellOk">提交拼写</button></div>');
  }
  $('#gameHost').innerHTML='<div class="quiz-card">'+
    '<div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted)"><span>第 '+(game.idx+1)+' / '+game.questions.length+' 关</span><span class="tag">'+esc(q.label)+'</span></div>'+
    '<div class="quiz-q" style="margin-top:12px">'+q.stem+'</div>'+
    (q.type==='listen'?'<div class="row-actions"><button class="btn btn-sm btn-primary speak-btn" id="gListen">🔊 播放单词</button></div>':'')+
    '<div style="margin-top:12px">'+body+'</div>'+
    (ans?'<div class="explain '+(ans.correct?'ok':'no')+'" style="margin-top:12px">'+
      (ans.correct?'✅ 回答正确':'❌ 正确答案：'+esc(q.type==='spell'?q.ans:q.opts[q.ans]))+
      '<div style="margin-top:8px"><button class="btn btn-sm btn-primary" id="gNext">'+(game.idx===game.questions.length-1?'查看报告':'下一关')+'</button></div></div>':'')+
    '</div>';
  const gl=$('#gListen'); if(gl) gl.onclick=function(){ speak(q.audio,1.0); };
  $$('#gameHost [data-p]').forEach(b=>b.onclick=function(){
    if(game.answers[game.idx])return;
    const pick=+this.dataset.p; game.answers[game.idx]={pick:pick,correct:pick===q.ans}; renderGameQuestion();
  });
  const so=$('#spellOk');
  if(so) so.onclick=function(){
    const v=$('#spellInput').value.trim();
    if(!v){toast('请输入拼写','warn');return;}
    game.answers[game.idx]={pick:v,correct:v.toLowerCase().replace(/[\u0300-\u036f]/g,'')===String(q.ans).toLowerCase().replace(/[\u0300-\u036f]/g,'')};
    renderGameQuestion();
  };
  const gn=$('#gNext');
  if(gn) gn.onclick=function(){
    if(game.idx===game.questions.length-1){ game.finished=true; gameResult(); }
    else { game.idx++; renderGameQuestion(); }
  };
}
function gameResult(){
  const total=game.answers.length, correct=game.answers.filter(a=>a&&a.correct).length;
  const rate=total?Math.round(correct/total*100):0;
  const weak=Array.from(new Set(game.questions.filter((q,i)=>game.answers[i]&&!game.answers[i].correct).map(q=>q.wordId))).map(getWord).filter(Boolean);
  const d=getDaily(); d.gameRate=rate; logDaily('game',1); save();
  $('#gameHost').innerHTML='<div class="card">'+
    '<div class="stat-grid"><div class="stat"><div class="sv">'+rate+'%</div><div class="sl">正确率</div></div>'+
    '<div class="stat ok"><div class="sv">'+correct+'</div><div class="sl">答对</div></div>'+
    '<div class="stat bad"><div class="sv">'+(total-correct)+'</div><div class="sl">答错</div></div></div>'+
    '<h3 style="color:var(--navy);font-size:15px">薄弱单词清单</h3>'+
    (weak.length?'<div class="list">'+weak.map((w,i)=>'<div class="data-row"><span class="dr-label">'+(i+1)+'. '+esc(w.word)+'</span>'+
      '<span style="font-size:12px">'+esc(shortMeaning(w))+'</span><button class="chip-btn" data-wid="'+esc(w.id)+'">回卡片复盘</button></div>').join('')+'</div>':'<div class="empty" style="padding:18px">全部答对！</div>')+
    '<div class="suggest" style="margin-top:14px">复习建议：优先复盘薄弱单词（可再闯一关），随后完成「复习队列」中的到期词；如需提高拼写能力，重点练习法语拼写挑战中的失分词。</div>'+
    '<div class="row-actions" style="margin-top:14px"><button class="btn btn-primary btn-sm" id="gAgain">再闯一关</button><button class="btn btn-sm" id="gBack">返回单词学习</button></div></div>';
  $$('#gameHost [data-wid]').forEach(b=>b.onclick=function(){ P.jumpToWord(this.dataset.wid); });
  $('#gAgain').onclick=startGame;
  $('#gBack').onclick=function(){ P.switchView('learn'); };
}

/* ==================== 4. 学习报告（精简为单词维度） ==================== */
function report(){
  const g=currentGroup(), st=groupStats(g.id);
  const stats=[
    ['已掌握',st.mastered,'ok'],['不会 / 不熟',st.unsure,'bad'],['待复习',st.review,'warn'],
    ['已浏览未判定',st.viewed,''],['到期复习数',dueWords().length,'warn'],
    ['收藏数',S.fav.length,''],['本组解锁状态',st.locked?'锁定':'已解锁',st.locked?'bad':'ok']
  ];
  const advice=[];
  if(st.locked) advice.push('本组尚有 '+(st.total-st.done)+' 个单词未判定，请先完成本组学习以解锁练习与近义词专项。');
  if(st.unsure>0) advice.push('有 '+st.unsure+' 个「不会/不熟」词已进入生词本并提高复习频次，建议优先复习。');
  if(dueWords().length>0) advice.push('当前有 '+dueWords().length+' 个到期复习词，建议打开「复习队列」完成今日复习。');
  if(!advice.length) advice.push('各项进度良好，可继续学习下一分组，或使用「串词成文」在语境中巩固当日单词。');
  $('#reportHost').innerHTML='<div class="card">'+
    '<div style="font-size:12px;color:var(--muted)">报告日期：'+todayStr()+'　|　当前分组：'+esc(g.name)+'　|　仅统计单词备考维度</div>'+
    '<div class="stat-grid" style="margin-top:14px">'+stats.map(s=>'<div class="stat '+s[2]+'"><div class="sv">'+esc(String(s[1]))+'</div><div class="sl">'+esc(s[0])+'</div></div>').join('')+'</div>'+
    '<div class="suggest" style="margin-top:6px"><b>建议下一步：</b><br>'+advice.map((a,i)=>(i+1)+'. '+esc(a)).join('<br>')+'</div></div>';
}

/* ==================== 5. 设置与发音自检（含数据导入导出） ==================== */
const KEYS=['wordMarks','wordFav','wordbook','wordIndex','customGroups','selfTestMode',
            'frTem8_settings','frTem8_dailyLog','frTem8_mistakes','frTem8_checkins'];
function settingsPanel(){
  const ok=voice.ok, list=voice.voices;
  const rows=KEYS.map(k=>{
    let raw='',size=0,valid=true;
    try{ raw=localStorage.getItem(k)||''; size=new Blob([raw]).size; JSON.parse(raw||'null'); }catch(e){ valid=false; }
    return '<div class="data-row"><span class="dr-label">'+esc(k)+'</span><span style="font-size:12px">'+size+' 字节 · '+(valid?'结构正常':'结构异常')+'</span></div>';
  }).join('');
  $('#voicePanel').innerHTML='<div class="card">'+
    '<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">'+
      '<span class="vp-ok">'+(ok?'✅ 已检测到合法法语离线语音':'❌ 未检测到合法法语离线语音包')+'</span>'+
      '<span class="muted" style="font-size:12px">允许语言标识：fr-FR / fr-CA / fr-BE / fr-CH（优先级 fr-FR ＞ fr-CA ＞ fr-BE ＞ fr-CH）</span></div>'+
    (list.length?'<div>'+list.map(v=>'<div class="voice-panel-row"><div><span class="vp-name">'+esc(v.name)+'</span>'+
      '<span class="vp-lang">'+esc(v.lang)+'</span>'+(v.default?' <span class="tag" style="margin-left:6px">系统默认</span>':'')+'</div>'+
      '<span class="vp-ok">'+(v===voice.chosen?'当前使用':'可用')+'</span></div>').join('')+'</div>':
      '<div class="note-box" style="border-left-color:var(--bad)">当前浏览器语音列表中无合法法语语音。朗读按钮已置灰，不会使用中文、英语或其他语种顶替。请按弹窗中的系统指引安装法语语音包后点击「重新检测法语语音」。</div>')+
    '<h3 style="color:var(--navy);font-size:15px;margin-top:18px">标准法语测试句试听</h3>'+
    '<div class="item-line fr">Bonjour, ceci est un test de prononciation en français.</div>'+
    '<div class="row-actions"><button class="btn btn-sm btn-primary speak-btn" id="vpTest">🔊 正常语速试听</button>'+
    '<button class="btn btn-sm speak-btn" id="vpSlow">🐢 慢速试听（0.8）</button></div>'+
    '<div class="note-box" style="margin-top:12px">全局唯一朗读入口：<code>speakFrench(text, rate)</code>，rate 仅支持 1.0 / 0.8。监听 onvoiceschanged；首次为空时 1.5 秒后二次检测。顶部「自测模式」开关隐藏释义、解析、搭配、近义词、反义词与辨析。</div>'+
    '</div>'+
    '<div class="card"><h3 style="color:var(--navy);font-size:16px;margin-bottom:10px">数据管理与本地存储键</h3>'+
    '<div style="font-size:12px;color:var(--muted);margin-bottom:10px">所有标记、收藏、生词、分组、自测开关与打卡记录均保存在浏览器 localStorage，刷新页面不会丢失。</div>'+
    rows+
    '<div class="row-actions" style="margin-top:16px">'+
      '<button class="btn btn-primary btn-sm" id="dExport">⬇ 导出全部学习数据（JSON）</button>'+
      '<button class="btn btn-sm" id="dImport">⬆ 导入 JSON</button>'+
      '<button class="btn btn-sm" id="dFix">🛠 修复并保留可读数据</button>'+
      '<button class="btn btn-sm btn-danger" id="dReset">确认重置</button>'+
      '<input type="file" id="dFile" accept=".json,application/json" style="display:none">'+
    '</div><div id="dResult"></div></div>';
  $('#vpTest').onclick=function(){ speak('Bonjour, ceci est un test de prononciation en français.',1.0); };
  $('#vpSlow').onclick=function(){ speak('Bonjour, ceci est un test de prononciation en français.',0.8); };
  $$('#voicePanel .speak-btn').forEach(b=>{ if(!ok)b.disabled=true; });
  bindDataButtons();
}
function bindDataButtons(){
  $('#dExport').onclick=function(){
    const out={version:'2.0',exportedAt:new Date().toISOString()};
    KEYS.forEach(k=>{ try{ out[k]=JSON.parse(localStorage.getItem(k)||'null'); }catch(e){ out[k]=null; } });
    if(downloadFile('法语专八工作台_全部数据_'+todayStr()+'.json',JSON.stringify(out,null,2))) toast('已导出全部学习数据','ok');
  };
  $('#dImport').onclick=function(){ $('#dFile').click(); };
  $('#dFile').onchange=function(){
    const f=this.files&&this.files[0]; if(!f)return;
    const reader=new FileReader();
    reader.onload=function(){
      let obj; try{ obj=JSON.parse(reader.result); }catch(e){ toast('导入失败：JSON 格式错误','bad'); return; }
      const known=KEYS.filter(k=>Object.prototype.hasOwnProperty.call(obj,k));
      if(!known.length){ toast('导入失败：未发现可识别的工作台数据键','bad'); return; }
      openModal('<div class="modal-head"><h3>导入学习数据</h3><button class="modal-close" data-close>×</button></div>'+
        '<div style="font-size:13px;line-height:1.8;color:#555">已识别 '+known.length+' 个数据键：'+esc(known.join(', '))+'。请选择导入方式：<br>'+
        '<b>合并</b>：保留当前数据，仅补充/更新导入内容；<b>覆盖</b>：用导入数据完整替换当前数据（不可撤销）。</div>'+
        '<div class="modal-foot"><button class="btn" data-close>取消</button><button class="btn" id="imMerge">合并</button><button class="btn btn-danger" id="imOverwrite">覆盖</button></div>');
      $('#imMerge').onclick=function(){ closeModal(); applyImport(obj,false,known); };
      $('#imOverwrite').onclick=function(){ closeModal(); confirmModal('二次确认：覆盖导入','覆盖将<b>替换全部当前学习数据</b>且不可撤销。建议先导出备份。确认覆盖？',function(){ applyImport(obj,true,known); },'确认覆盖'); };
    };
    reader.readAsText(f,'utf-8'); this.value='';
  };
  $('#dFix').onclick=function(){
    confirmModal('修复并保留可读数据','将把所有结构异常的存储键重置为空结构，<b>结构正常的数据全部保留</b>。确认继续？',function(){
      let fixed=0;
      KEYS.forEach(k=>{
        try{ const raw=localStorage.getItem(k); if(raw===null)return; JSON.parse(raw); }
        catch(e){
          localStorage.setItem(k,(k==='wordFav'||k==='customGroups'||k==='frTem8_mistakes')?'[]':
            k==='selfTestMode'?'false':k==='wordbook'?'{"system":[],"manual":[]}':
            k==='wordIndex'?'{"groupId":"g1","currentIndex":0}':'{}');
          fixed++;
        }
      });
      toast('修复完成，处理 '+fixed+' 个异常键；正常数据已保留','ok');
      P.switchView('voice');
    },'开始修复');
  };
  $('#dReset').onclick=function(){
    confirmModal('二次确认：重置全部数据','将清空全部标记、收藏、生词本、自定义分组、自测开关、打卡与复习记录，<b>不可恢复</b>。请先导出备份。确认继续？',function(){
      KEYS.forEach(k=>{try{localStorage.removeItem(k);}catch(e){}});
      toast('数据已重置，即将刷新页面'); setTimeout(function(){location.reload();},700);
    },'确认重置');
  };
}
function applyImport(obj,overwrite,known){
  try{
    if(overwrite) known.forEach(k=>localStorage.setItem(k,JSON.stringify(obj[k])));
    else known.forEach(k=>{
      const incoming=obj[k], cur=JSON.parse(localStorage.getItem(k)||'null');
      let merged;
      if(Array.isArray(incoming)){
        merged=Array.isArray(cur)?cur.slice():[];
        incoming.forEach(x=>{ const key=x&&x.id?x.id:JSON.stringify(x); if(!merged.some(y=>(y&&y.id?y.id:JSON.stringify(y))===key)) merged.push(x); });
      } else if(incoming&&typeof incoming==='object') merged=Object.assign({},cur||{},incoming);
      else merged=incoming;
      localStorage.setItem(k,JSON.stringify(merged));
    });
    P.switchView('voice');
    toast(overwrite?'已覆盖导入学习数据':'已合并导入学习数据','ok');
  }catch(e){ toast('导入写入失败：'+e.message,'bad'); }
}

/* ==================== 6. 导出接口 ==================== */
window.FEATURES={
  essaygen:essaygen, synonymy:synonymy, game:gameIntro, startGame:startGame,
  renderGameQuestion:renderGameQuestion, voice:settingsPanel, report:report,
  wordPopup:wordPopup
};
window.FEATURES_READY=true;

$('#btnGenEssay').onclick=essaygen;
$('#btnGameStart').onclick=startGame;
$('#btnSynMistakes').onclick=function(){
  const qs=buildSynQuestions(true); if(!qs.length){toast('暂无近义词错题','warn');return;}
  syn={active:true,questions:qs,idx:0,answers:[],finished:false,mistakeOnly:true}; renderSynQuestion();
};
$('#btnSynRestart').onclick=function(){
  const qs=buildSynQuestions(false); if(!qs.length){toast('暂无可用的近义词题目','warn');return;}
  syn={active:true,questions:qs,idx:0,answers:[],finished:false,mistakeOnly:false}; renderSynQuestion();
};
$('#btnSynBack').onclick=function(){ P.switchView('practice'); };
bindGlobalClicks();
})();
