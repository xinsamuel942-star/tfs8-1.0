/* ============================================================
 * 法语专八动词变位专项助教 —— 交互逻辑
 * ============================================================ */
(function(){
'use strict';

const DATA = window.conjugationData || [];
const VALID = window.validateConjugationData ? window.validateConjugationData(DATA) : {ok:false,errors:['数据未加载']};
const NODES = window.NODE_CONFIG || [];
const VANDER = window.DR_MRS_VANDERTRAMP || [];
const AUX_FULL = window.AUX_RULE_FULL || [];

/* ---------------- 工具 ---------------- */
function esc(s){
  return String(s == null ? '' : s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
function byId(id){ return DATA.find(n => n.id === id); }
function norm(s){ return String(s == null ? '' : s).trim().toLowerCase().replace(/\s+/g,' '); }

function toast(msg, type){
  let wrap = document.querySelector('.toast-wrap');
  if(!wrap){ wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
  const t = document.createElement('div');
  t.className = 'toast' + (type ? ' ' + type : '');
  t.textContent = msg;
  wrap.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(() => t.remove(), 300); }, 3200);
}

function openModal(title, bodyHtml, actions){
  const mask = document.createElement('div');
  mask.className = 'modal-mask';
  mask.innerHTML = '<div class="modal"><h3>' + esc(title) + '</h3><div class="modal-body">' + bodyHtml + '</div><div class="actions"></div></div>';
  const box = mask.querySelector('.actions');
  (actions || [{label:'关闭', primary:true}]).forEach(a => {
    const b = document.createElement('button');
    b.className = 'btn' + (a.primary ? ' primary' : '') + (a.danger ? ' danger' : '');
    b.textContent = a.label;
    b.onclick = () => { const keep = a.onClick ? a.onClick(mask) : true; if(!keep) mask.remove(); };
    box.appendChild(b);
  });
  mask.addEventListener('click', e => { if(e.target === mask) mask.remove(); });
  document.body.appendChild(mask);
  return mask;
}

function download(filename, text){
  const blob = new Blob([text], {type:'application/json;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.appendChild(a); a.click();
  document.body.removeChild(a); setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------------- 本地存储（带版本号） ---------------- */
const KEYS = {
  progress: 'fr_z8_conj_progress_v1',
  answers:  'fr_z8_conj_answers_v1',
  mistakes: 'fr_z8_conj_mistakes_v1',
  selfdict: 'fr_z8_conj_selfdict_v1',
  voicePref:'fr_z8_voice_pref_v1'
};
function load(key, def){
  try{
    const raw = localStorage.getItem(key);
    if(!raw) return def;
    const parsed = JSON.parse(raw);
    if(!parsed || parsed.__v !== 1) return def;
    return parsed.data;
  }catch(e){
    toast('读取本地数据失败，已回退默认值', 'error');
    return def;
  }
}
function save(key, data){
  try{ localStorage.setItem(key, JSON.stringify({__v:1, data:data})); }
  catch(e){ toast('保存失败：本地存储不可用', 'error'); }
}

const store = {
  progress: load(KEYS.progress, {completedNodes:[], unlockedNodes:[], lastNode:''}),
  answers:  load(KEYS.answers, {}),
  mistakes: load(KEYS.mistakes, []),
  selfdict: load(KEYS.selfdict, {}),
  voicePref:load(KEYS.voicePref, {status:'checking', lastCheck:null})
};
function syncNodeStates(){
  DATA.forEach(n => {
    n.learnCompleted = store.progress.completedNodes.indexOf(n.id) >= 0;
    n.exercisesUnlocked = store.progress.unlockedNodes.indexOf(n.id) >= 0 && VALID.ok;
  });
}
syncNodeStates();

/* ---------------- 语音层（法语强制校验） ---------------- */
const voice = { status:'checking', frVoices:[], preferred:null };
function badgeClass(s){ return s === 'voiceReady' ? 'voice-ready' : s === 'voiceMissing' ? 'voice-missing' : 'voice-checking'; }
function updateVoiceUI(){
  document.querySelectorAll('.voice-badge').forEach(el => {
    el.classList.remove('voice-ready','voice-missing','voice-checking');
    el.classList.add(badgeClass(voice.status));
    el.textContent = voice.status === 'voiceReady' ? '● 法语语音就绪' :
                     voice.status === 'voiceMissing' ? '● 无法语语音' : '● 语音检测中';
  });
  document.querySelectorAll('[data-speak]').forEach(btn => {
    const dis = voice.status !== 'voiceReady';
    btn.disabled = dis;
    btn.title = dis ? '未检测到本地法语语音包，朗读已禁用' : (btn.dataset.slow === '1' ? '慢速跟读（法语）' : '朗读（法语）');
  });
}
function setVoiceStatus(s){
  voice.status = s;
  store.voicePref.status = s;
  store.voicePref.lastCheck = Date.now();
  save(KEYS.voicePref, store.voicePref);
  updateVoiceUI();
  const panel = document.getElementById('voicePanelBody');
  if(panel && document.getElementById('main').dataset.page === 'voice') renderVoicePage(document.getElementById('main'));
}
function applyVoices(vs){
  const fr = (vs || []).filter(v => /^fr/i.test(v.lang || ''));
  if(fr.length === 0){ voice.frVoices = []; voice.preferred = null; setVoiceStatus('voiceMissing'); return; }
  voice.frVoices = fr;
  voice.preferred = fr.find(v => (v.lang||'').replace('_','-').toLowerCase() === 'fr-fr') ||
                    fr.find(v => !/remote|network|google|microsoft|amazon/i.test(v.name||'')) || fr[0];
  setVoiceStatus('voiceReady');
}
function detectVoices(){
  setVoiceStatus('checking');
  const synth = window.speechSynthesis;
  if(!synth){ setVoiceStatus('voiceMissing'); toast('当前浏览器不支持语音合成，朗读已禁用', 'error'); return; }
  let vs = synth.getVoices() || [];
  if(vs.length === 0){
    setTimeout(() => { vs = window.speechSynthesis.getVoices() || []; applyVoices(vs); }, 1500);
    return;
  }
  applyVoices(vs);
}
/* 统一朗读函数：仅法语语音，绝不降级为英语/中文 */
function speakFrench(text, rate){
  if(!text){ return; }
  if(voice.status !== 'voiceReady' || !voice.preferred){
    toast('无法语语音包，禁止发声（不会使用英语/中文替代）', 'error');
    return;
  }
  try{
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text));
    u.voice = voice.preferred;
    u.lang = voice.preferred.lang;
    u.rate = typeof rate === 'number' ? rate : 1;
    u.onstart = () => {};
    u.onerror = () => toast('朗读失败，请稍后重试', 'error');
    window.speechSynthesis.speak(u);
  }catch(e){ toast('朗读失败，请稍后重试', 'error'); }
}
window.speakFrench = speakFrench;

/* 朗读事件委托：全局统一走 speakFrench */
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-speak]');
  if(!btn || btn.disabled) return;
  const text = btn.getAttribute('data-speak');
  const rate = btn.dataset.slow === '1' ? 0.72 : 1;
  speakFrench(text, rate);
});

/* ---------------- 路由 ---------------- */
function parseHash(){
  const raw = (location.hash || '#/home').replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean);
  return { page: parts[0] || 'home', id: parts[1] || '' };
}
function go(hash){ location.hash = hash; }

/* ---------------- 侧边栏 ---------------- */
function renderSidebar(page, id){
  const groups = [];
  const seen = [];
  NODES.forEach(cfg => { if(seen.indexOf(cfg.mood) < 0) seen.push(cfg.mood); });
  seen.forEach(mood => {
    const items = NODES.filter(c => c.mood === mood).map(c => {
      const n = byId(c.id);
      let cls = 'locked', txt = '未学习';
      if(n.learnCompleted){ cls = 'unlocked'; txt = '练习已解锁'; }
      else if(n.exercisesUnlocked){ cls = 'unlocked'; txt = '已解锁'; }
      return '<a class="nav-item' + (page === 'learn' && id === c.id ? ' active' : '') + '" href="#/learn/' + c.id + '">' +
             '<span>' + esc(c.tense) + '</span><span class="tag ' + cls + '">' + txt + '</span></a>';
    }).join('');
    groups.push('<div class="nav-group"><h3>' + esc(mood) + '</h3>' + items + '</div>');
  });
  const quick = [
    {h:'#/home', t:'首页 / 进度', active:page === 'home'},
    {h:'#/mistakes', t:'错题本', active:page === 'mistakes'},
    {h:'#/compare', t:'易混对比', active:page === 'compare'},
    {h:'#/voice', t:'语音自检', active:page === 'voice'}
  ].map(q => '<a class="nav-item' + (q.active ? ' active' : '') + '" href="' + q.h + '">' + esc(q.t) + '</a>').join('');
  document.getElementById('sidebar').innerHTML =
    '<div class="brand"><div class="logo">V</div><div><h1>法语专八 · 变位助教</h1><small>动词变位专项工作台</small></div></div>' +
    '<div class="nav-groups">' + quick + groups.join('') + '</div>';
}

/* ---------------- 首页 ---------------- */
function renderHome(main){
  main.dataset.page = 'home';
  const total = DATA.length;
  const done = store.progress.completedNodes.length;
  const unlocked = store.progress.unlockedNodes.length;
  const pct = total ? Math.round(done / total * 100) : 0;
  const mistakeCount = store.mistakes.length;
  const entries = [
    {h:'#/mistakes', ico:'✕', t:'错题归档', s:'按动词组别 + 时态 + 语式分类'},
    {h:'#/voice', ico:'🔊', t:'语音状态', s:'法语语音检测与自检面板'},
    {h:'#/learn/' + (store.progress.lastNode || DATA[0].id), ico:'✎', t:'默写自测', s:'隐藏变位、提交批改、查看差异'},
    {h:'#/compare', ico:'⇄', t:'易混对比', s:'复合过去时 / 未完成过去时 / 简单过去时'},
    {h:'#/home', ico:'⤓', t:'数据管理', s:'导入 / 导出 / 清空学习数据'},
    {h:'#/learn/' + (store.progress.lastNode || DATA[0].id), ico:'▶', t:'继续学习', s:'回到最后访问的时态节点'}
  ].map(e => '<div class="entry" data-go="' + e.h + '"><div class="ico">' + e.ico + '</div><div><b>' + esc(e.t) + '</b><small>' + esc(e.s) + '</small></div></div>').join('');

  main.innerHTML =
    '<div class="hero"><h2>法语专八动词变位专项助教</h2><p>只做动词变位学习与变位专项练习 · 考点聚焦简单过去时 / 虚拟式 / 愈过去时 / 条件式 / 分词配合 / 助动词选择</p></div>' +
    (VALID.ok ? '' : '<div class="error-card"><b>数据完整性校验未通过，练习已全局锁定：</b><ul>' + VALID.errors.map(e => '<li>' + esc(e) + '</li>').join('') + '</ul></div>') +
    '<div class="grid grid-4" style="margin-bottom:18px">' +
      '<div class="stat"><div class="num">' + done + '/' + total + '</div><div class="label">已完成学习节点</div></div>' +
      '<div class="stat"><div class="num">' + unlocked + '</div><div class="label">已解锁练习节点</div></div>' +
      '<div class="stat"><div class="num">' + (total - done) + '</div><div class="label">未解锁 / 未学习</div></div>' +
      '<div class="stat"><div class="num">' + mistakeCount + '</div><div class="label">错题记录</div></div>' +
    '</div>' +
    '<div class="card"><h3>学习进度</h3><div class="muted tiny">已完成 ' + pct + '% —— 先学固定模块，再解锁练习</div><div class="progress-wrap"><div class="progress-bar" style="width:' + pct + '%"></div></div></div>' +
    '<div class="card"><h3>快捷入口</h3><div class="entry-grid">' + entries + '</div></div>' +
    '<div class="hint-box">学习方法提示：先学习固定模块 → 完成当前学习 → 解锁练习 → 错题归档 → 一键跳转复盘 → 默写自测 → 易混对比复习。</div>' +
    '<div class="card"><h3>数据管理</h3><div class="toolbar">' +
      '<button class="btn" id="btnExport">导出学习数据</button>' +
      '<button class="btn" id="btnImport">导入学习数据</button>' +
      '<button class="btn danger" id="btnClearAll">清空全部学习数据</button>' +
      '<button class="btn" id="btnSwitchWS">单词 / 语法工作台</button>' +
      '<input type="file" id="importFile" accept="application/json" style="display:none">' +
    '</div><div class="muted tiny">本地键名：fr_z8_conj_progress_v1 / answers_v1 / mistakes_v1 / selfdict_v1 / voice_pref_v1（均带版本号 v1）</div></div>';

  main.querySelectorAll('[data-go]').forEach(el => el.onclick = () => go(el.dataset.go));
  document.getElementById('btnExport').onclick = exportAll;
  document.getElementById('btnImport').onclick = () => document.getElementById('importFile').click();
  document.getElementById('importFile').onchange = e => { if(e.target.files[0]) importAll(e.target.files[0]); };
  document.getElementById('btnClearAll').onclick = clearAll;
  document.getElementById('btnSwitchWS').onclick = () => toast('本工作台只负责动词变位；请切换到「单词工作台」或「法语语法工作台」', 'error');
  updateVoiceUI();
}

/* ---------------- 数据导入 / 导出 / 清空 ---------------- */
function exportAll(){
  download('fr_z8_conj_backup.json', JSON.stringify({
    app:'法语专八动词变位专项助教', version:1, exportedAt:Date.now(),
    data:{progress:store.progress, answers:store.answers, mistakes:store.mistakes, selfdict:store.selfdict, voicePref:store.voicePref}
  }, null, 2));
  toast('学习数据已导出', 'success');
}
function importAll(file){
  const reader = new FileReader();
  reader.onload = () => {
    try{
      const o = JSON.parse(reader.result);
      if(!o || o.version !== 1 || !o.data) throw new Error('格式不符');
      store.progress = o.data.progress || store.progress;
      store.answers  = o.data.answers || store.answers;
      store.mistakes = o.data.mistakes || store.mistakes;
      store.selfdict = o.data.selfdict || store.selfdict;
      store.voicePref= o.data.voicePref || store.voicePref;
      ['progress','answers','mistakes','selfdict','voicePref'].forEach(k => save(KEYS[k], store[k]));
      syncNodeStates();
      toast('学习数据已导入', 'success');
      render();
    }catch(e){ toast('导入失败：文件格式不正确', 'error'); }
  };
  reader.readAsText(file);
}
function clearAll(){
  openModal('确认清空全部学习数据？',
    '<div class="pitfall">此操作将清除学习进度、练习答案、错题记录、默写记录与语音偏好，且不可恢复。建议先导出备份。</div>',
    [{label:'取消'}, {label:'确认清空', danger:true, onClick(mask){
      Object.keys(KEYS).forEach(k => { try{ localStorage.removeItem(KEYS[k]); }catch(e){} });
      store.progress = {completedNodes:[], unlockedNodes:[], lastNode:''};
      store.answers = {}; store.mistakes = []; store.selfdict = {}; store.voicePref = {status:'checking',lastCheck:null};
      syncNodeStates(); mask.remove(); toast('全部学习数据已清空', 'success'); render(); return false;
    }}]);
}

/* ---------------- 模块外壳 ---------------- */
function moduleShell(num, title, bodyHtml, modKey){
  return '<section class="module" data-mod="' + num + '">' +
    '<div class="module-head"><div class="title"><span class="num">' + num + '</span>' + esc(title) + '</div>' +
    '<div style="display:flex;align-items:center;gap:10px"><span class="status-mark">已渲染</span><span class="chevron">▼</span></div></div>' +
    '<div class="module-body" data-body="' + (modKey || num) + '">' + bodyHtml + '</div></section>';
}
function speakBtn(text, slow){
  return '<button class="btn sm ghost speak" data-speak="' + esc(text) + '"' + (slow ? ' data-slow="1"' : '') + '>' + (slow ? '慢速' : '🔊') + '</button>';
}

/* ---------------- 学习页 ---------------- */
const viewedExamples = new Set();
function renderLearn(main, id){
  main.dataset.page = 'learn';
  const node = byId(id);
  if(!node){ main.innerHTML = '<div class="empty-state">节点不存在，请从左侧目录选择。</div>'; return; }
  store.progress.lastNode = id; save(KEYS.progress, store.progress);

  const jump = sessionStorage.getItem('z8JumpHighlight') === id;
  if(jump) sessionStorage.removeItem('z8JumpHighlight');

  const importance = node.highFrequencyMarks && node.highFrequencyMarks.length > 12 ? '★★★ 专八高频' : '★★ 一般';
  const head =
    '<div class="learn-head"><div><h2>' + esc(node.mood + ' · ' + node.tense) + '</h2>' +
    '<div class="meta">' +
      '<span class="badge">所属语式：' + esc(node.mood) + '</span>' +
      '<span class="badge z8">专八重要度：' + importance + '</span>' +
      '<span class="badge ' + (node.learnCompleted ? 'completed' : '') + '">' + (node.learnCompleted ? '学习已完成' : '学习未完成') + '</span>' +
      '<span class="badge ' + (node.exercisesUnlocked ? 'unlocked' : 'locked') + '">' + (node.exercisesUnlocked ? '练习已解锁' : '练习锁定') + '</span>' +
      '<span class="voice-badge voice-checking">语音检测中</span>' +
    '</div></div>' +
    '<div class="toolbar">' +
      '<button class="btn" id="btnGoPractice"' + (node.exercisesUnlocked ? '' : ' disabled title="完成当前时态/语式学习后解锁"') + '>去练习 →</button>' +
      '<button class="btn ghost" id="btnResetNode">重置当前节点学习状态</button>' +
      '<button class="btn ghost" href="#/compare">易混对比</button>' +
    '</div></div>' +
    '<div class="hint-box">学习方法：依次浏览 7 个固定模块 → 滚动到例句解析 → 点击底部「完成当前学习」→ 解锁练习。默写自测为可选增强。</div>' +
    (jump ? '<div class="error-card" id="jumpTip">已从错题定位到本节点，变位表已高亮，请重点复习。</div>' : '') +
    (!VALID.ok ? '<div class="error-card">数据完整性校验未通过，本节点练习已锁定。</div>' : '');

  /* 模块1：六人称变位表 */
  const rows = node.forms.map((f, i) =>
    '<tr' + (jump ? ' style="background:var(--hl-bg)"' : '') + '>' +
    '<td class="pron">' + esc(f.pronoun) + '</td>' +
    '<td><span class="form' + (f.isHighFrequency ? ' hf' : '') + ' form-text">' + esc(f.form) + '</span>' +
      '<input class="form-input dict-input" style="display:none" data-idx="' + i + '" placeholder="默写 ' + esc(f.pronoun) + ' 形式">' +
      (f.note ? '<span class="note">' + esc(f.note) + '</span>' : '') + '</td>' +
    '<td>' + (f.form !== '—' ? speakBtn(f.form) + speakBtn(f.form, true) : '—') + '</td>' +
    '</tr>'
  ).join('');
  const m1 =
    '<div class="toolbar"><button class="btn primary sm" id="btnToggleDict">隐藏变位（默写模式）</button>' +
    '<button class="btn sm" id="btnCheckDict" style="display:none">提交默写批改</button>' +
    '<button class="btn sm ghost" id="btnDictClear" style="display:none">清空默写记录</button>' +
    '<label class="tiny muted" style="display:none" id="lblMistake"><input type="checkbox" id="chkIntoMistakes"> 默写错误计入错题</label></div>' +
    '<div id="dictDiff"></div>' +
    '<div class="table-scroll"><table class="conj-table"><thead><tr><th>人称</th><th>变位形式</th><th>朗读 / 慢速跟读</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<div class="muted tiny" style="margin-top:8px">省音规则：' + esc(node.elisionNotes) + '</div>' +
    '<div class="muted tiny">发音说明：' + esc(node.pronunciationNotes) + '</div>';

  /* 模块2：构成规则 */
  const m2 = '<ul class="rule-list"><li>' + esc(node.groupRules.split('｜')[0]) + '</li><li>' + esc(node.groupRules.split('｜')[1] || '') + '</li></ul>' +
    '<div class="verb-chips"><span class="verb-chip">第一组 parler</span><span class="verb-chip">第二组 finir</span><span class="verb-chip">第三组 ' + esc(node.irregularVerb) + '</span></div>' +
    '<div class="muted tiny">' + esc(node.specialNotes) + '</div>';

  /* 模块3：助动词规则 */
  const auxList = VANDER.map(v => '<span class="verb-chip">' + esc(v) + '</span>').join('');
  const m3 = '<div class="' + (node.auxiliaryNeeded ? 'z8-highlight' : 'pitfall') + '">' + esc(node.auxiliaryRule.split('。')[0] + '。') + '</div>' +
    '<button class="btn sm" id="btnAuxDetail">展开通用助动词规则入口（含完整清单与配合规则）</button>' +
    '<div id="auxDetail" style="display:none;margin-top:12px">' +
      '<h4>DR & MRS VANDERTRAMP 16 个动词</h4><div class="verb-chips">' + auxList + '</div>' +
      '<ul class="rule-list" style="margin-top:10px">' + AUX_FULL.map(r => '<li>' + esc(r) + '</li>').join('') + '</ul>' +
    '</div>' +
    '<div class="muted tiny" style="margin-top:8px">' + (node.auxiliaryNeeded ? '本时态为复合时态：须同步判断助动词与性数配合。' : '本时态无需助动词/不适用；复合时态规则参见上方入口。') + '</div>';

  /* 模块4：示范动词 */
  const demoNames = ['parler','finir',node.irregularVerb].filter((v,i,a) => a.indexOf(v) === i);
  const m4 = demoNames.map(name => {
    const mv = node.modelVerbs.find(x => x.name === name);
    if(!mv) return '';
    return '<div class="model-block"><h4>' + esc(name) + '（第 ' + mv.group + ' 组 / 或高频不规则）</h4>' +
      '<table class="mini-table"><thead><tr><th>人称</th><th>' + esc(node.tense) + '形式</th><th>朗读</th></tr></thead><tbody>' +
      mv.forms.map(f => '<tr><td>' + esc(f.pronoun) + '</td><td>' + esc(f.form) + '</td><td>' + (f.form !== '—' ? speakBtn(f.form) : '—') + '</td></tr>').join('') +
      '</tbody></table></div>';
  }).join('');

  /* 模块5：专八高频标记 */
  const m5 = '<div class="z8-highlight"><b>★ 专八高频考点：</b>' + esc(node.highFrequencyMarks) + '</div>' +
    '<div class="verb-chips" style="margin-top:10px">' + node.forms.filter(f => f.isHighFrequency).map(f => '<span class="verb-chip">' + esc(f.pronoun) + ' ' + esc(f.form) + '</span>').join('') + '</div>';

  /* 模块6：易错提醒 */
  const m6 = '<ul class="rule-list">' + node.pitfalls.map(p => '<li class="pitfall">' + esc(p) + '</li>').join('') + '</ul>';

  /* 模块7：例句 + 解析 */
  const m7 = node.examples.map((ex, i) =>
    '<div class="example-item"><div class="fr">' + esc(ex.fr) + ' ' + speakBtn(ex.fr) + speakBtn(ex.fr, true) + '</div>' +
    '<div class="zh">' + esc(ex.zh) + '</div>' +
    '<div class="intent"><b>考察意图：</b>' + esc(ex.intent) + '</div>' +
    '<div class="source">来源类型：' + esc(ex.source) + '</div></div>'
  ).join('') +
  (node.comparisonLinks.length ? '<div class="toolbar"><button class="btn sm" data-go="#/compare">查看易混对比：' + esc(node.comparisonLinks.join(' / ')) + '</button></div>' : '');

  main.innerHTML = head +
    moduleShell(1,'六人称完整变位表',m1) +
    moduleShell(2,'构成规则（第一 / 二 / 三组）',m2) +
    moduleShell(3,'助动词选择规则与性数配合',m3) +
    moduleShell(4,'示范动词案例（三组）',m4) +
    moduleShell(5,'专八高频标记',m5) +
    moduleShell(6,'易错提醒',m6) +
    moduleShell(7,'例句 + 解析',m7) +
    '<div class="learn-footer">' +
      '<button class="btn primary" id="btnComplete">' + (node.learnCompleted ? '重新确认学习完成' : '完成当前学习') + '</button>' +
      '<button class="btn" id="btnGoPractice2"' + (node.exercisesUnlocked ? '' : ' disabled title="完成当前时态/语式学习后解锁"') + '>去练习</button>' +
      '<span class="muted tiny" id="completeHint">' + (viewedExamples.has(id) ? '已浏览例句解析模块，可确认完成。' : '请滚动浏览至「例句 + 解析」模块后解锁完成按钮。') + '</span>' +
    '</div>';

  bindLearnEvents(main, node);
  setupExampleObserver(main, node);
  updateVoiceUI();
  if(jump){ setTimeout(() => { const el = document.getElementById('jumpTip'); if(el) el.scrollIntoView({behavior:'smooth'}); }, 100); }
}

function bindLearnEvents(main, node){
  main.querySelectorAll('.module-head').forEach(h => h.onclick = () => h.parentElement.classList.toggle('collapsed'));
  main.querySelectorAll('[data-go]').forEach(el => el.onclick = () => go(el.dataset.go));

  const auxBtn = document.getElementById('btnAuxDetail');
  if(auxBtn) auxBtn.onclick = () => { const d = document.getElementById('auxDetail'); d.style.display = d.style.display === 'none' ? 'block' : 'none'; };

  const toggle = document.getElementById('btnToggleDict');
  const check = document.getElementById('btnCheckDict');
  const clear = document.getElementById('btnDictClear');
  const lbl = document.getElementById('lblMistake');
  let hidden = false;
  toggle.onclick = () => {
    hidden = !hidden;
    main.querySelectorAll('.form-text').forEach(el => el.style.display = hidden ? 'none' : 'inline');
    main.querySelectorAll('.dict-input').forEach(el => el.style.display = hidden ? 'block' : 'none');
    check.style.display = hidden ? 'inline-flex' : 'none';
    clear.style.display = hidden ? 'inline-flex' : 'none';
    lbl.style.display = hidden ? 'inline-flex' : 'none';
    toggle.textContent = hidden ? '显示变位' : '隐藏变位（默写模式）';
    if(!hidden) document.getElementById('dictDiff').innerHTML = '';
  };
  check.onclick = () => {
    let right = 0;
    const diffs = [];
    main.querySelectorAll('.dict-input').forEach(inp => {
      const idx = +inp.dataset.idx;
      const ans = node.forms[idx].form;
      const ua = inp.value.trim();
      inp.classList.remove('right','wrong');
      if(norm(ua) === norm(ans)){
        inp.classList.add('right'); right++;
        diffs.push('<div class="diff good">第 ' + (idx+1) + ' 人称 ' + esc(node.forms[idx].pronoun) + '：正确</div>');
      }else{
        inp.classList.add('wrong');
        diffs.push('<div class="diff bad">第 ' + (idx+1) + ' 人称 ' + esc(node.forms[idx].pronoun) + '：你的答案「' + esc(ua || '（空）') + '」→ 正确答案「' + esc(ans) + '」</div>');
        if(document.getElementById('chkIntoMistakes').checked){
          addMistake(node, {id:'dict_' + node.id + '_' + idx, group:1, verb:node.main, type:'默写自测', answer:ans}, ua || '（空）', '默写变位错误');
        }
      }
    });
    const acc = Math.round(right / node.forms.length * 100);
    store.selfdict[node.id] = {results:diffs.join(''), accuracy:acc, timestamp:Date.now()};
    save(KEYS.selfdict, store.selfdict);
    document.getElementById('dictDiff').innerHTML =
      '<div class="' + (acc === 100 ? 'completed' : 'pitfall') + '" style="padding:10px;border-radius:8px;margin-bottom:10px">默写正确率：' + acc + '%（' + right + '/' + node.forms.length + '）</div>' + diffs.join('');
    toast('默写批改完成，正确率 ' + acc + '%', acc === 100 ? 'success' : 'error');
  };
  if(clear) clear.onclick = () => {
    delete store.selfdict[node.id]; save(KEYS.selfdict, store.selfdict);
    document.getElementById('dictDiff').innerHTML = '';
    main.querySelectorAll('.dict-input').forEach(i => { i.value = ''; i.classList.remove('right','wrong'); });
    toast('默写记录已清空');
  };

  const goP = () => { if(node.exercisesUnlocked) go('#/practice/' + node.id); else toast('完成当前时态/语式学习后解锁练习', 'error'); };
  document.getElementById('btnGoPractice').onclick = goP;
  document.getElementById('btnGoPractice2').onclick = goP;

  document.getElementById('btnResetNode').onclick = () => {
    openModal('确认重置当前节点学习状态？',
      '<div class="pitfall">重置后：学习完成状态清除、对应练习重新锁定。错题记录与已保存的练习答案不会被删除。</div>',
      [{label:'取消'}, {label:'确认重置', danger:true, onClick(mask){
        store.progress.completedNodes = store.progress.completedNodes.filter(x => x !== node.id);
        store.progress.unlockedNodes = store.progress.unlockedNodes.filter(x => x !== node.id);
        save(KEYS.progress, store.progress);
        node.learnCompleted = false; node.exercisesUnlocked = false;
        viewedExamples.delete(node.id);
        mask.remove(); toast('节点学习状态已重置，错题记录保留', 'success'); render(); return false;
      }}]);
  };

  document.getElementById('btnComplete').onclick = () => {
    const mods = main.querySelectorAll('.module');
    if(mods.length < 7){ toast('请先完成当前页面全部学习模块', 'error'); return; }
    if(!viewedExamples.has(node.id)){
      toast('请先滚动浏览至「例句 + 解析」模块后再完成学习', 'error');
      return;
    }
    const hasDict = !!store.selfdict[node.id];
    openModal('学习完成确认摘要',
      '<div class="rule-list" style="list-style:none;padding:0">' +
      '<li>✓ 7 个固定模块已全部渲染</li>' +
      '<li>✓ 已浏览「例句 + 解析」模块</li>' +
      '<li>' + (hasDict ? '✓ 默写自测已完成（可选，正确率 ' + store.selfdict[node.id].accuracy + '%）' : '○ 默写自测未做（可选，不阻止完成）') + '</li>' +
      '<li>完成后将写入学习进度并解锁本节点练习。</li></div>',
      [{label:'再看看'}, {label:'确认完成学习', primary:true, onClick(mask){
        if(store.progress.completedNodes.indexOf(node.id) < 0) store.progress.completedNodes.push(node.id);
        if(store.progress.unlockedNodes.indexOf(node.id) < 0) store.progress.unlockedNodes.push(node.id);
        save(KEYS.progress, store.progress);
        node.learnCompleted = true; node.exercisesUnlocked = true;
        mask.remove(); toast('学习完成！对应练习已解锁', 'success'); render(); return false;
      }}]);
  };
}

function setupExampleObserver(main, node){
  const target = main.querySelector('.module[data-mod="7"]');
  if(!target) return;
  const mark = () => {
    if(viewedExamples.has(node.id)) return;
    const r = target.getBoundingClientRect();
    if(r.top < window.innerHeight * 0.9){
      viewedExamples.add(node.id);
      const hint = document.getElementById('completeHint');
      if(hint) hint.textContent = '已浏览例句解析模块，可确认完成。';
    }
  };
  if(window.IntersectionObserver){
    const io = new IntersectionObserver(entries => { if(entries.some(e => e.isIntersecting)) mark(); }, {threshold:0.05});
    io.observe(target);
  }else{
    window.addEventListener('scroll', mark, {once:false});
    mark();
  }
}

/* ---------------- 错题归集 ---------------- */
function addMistake(node, ex, userAnswer, reasonTag){
  const m = {
    group: ex.group || 1, groupLabel: (ex.group || 1) + '组',
    tense: node ? node.tense : ex.tense, mood: node ? node.mood : ex.mood,
    questionId: ex.id, verb: ex.verb, type: ex.type,
    userAnswer: userAnswer, correctAnswer: ex.answer,
    reasonTag: reasonTag || '变位错误',
    reviewNodeId: node ? node.id : (ex.reviewNodeId || ''),
    timestamp: Date.now()
  };
  const idx = store.mistakes.findIndex(x => x.questionId === m.questionId);
  if(idx >= 0) store.mistakes[idx] = m; else store.mistakes.push(m);
  save(KEYS.mistakes, store.mistakes);
}
function removeMistake(qid){
  const before = store.mistakes.length;
  store.mistakes = store.mistakes.filter(m => m.questionId !== qid);
  if(store.mistakes.length !== before) save(KEYS.mistakes, store.mistakes);
}

/* ---------------- 练习页 ---------------- */
function renderPractice(main, id){
  main.dataset.page = 'practice';
  const node = byId(id);
  if(!node){ main.innerHTML = '<div class="empty-state">节点不存在。</div>'; return; }
  if(!VALID.ok){ main.innerHTML = '<div class="error-card">数据完整性校验未通过，练习已锁定。</div>'; return; }
  if(!node.learnCompleted){
    main.innerHTML = '<div class="card lock-box"><div class="lock-ico">🔒</div><h3>练习区域已锁定</h3>' +
      '<p class="muted">完成「' + esc(node.mood + node.tense) + '」的当前时态/语式学习后解锁。</p>' +
      '<a class="btn primary" href="#/learn/' + node.id + '">去完成前置学习</a></div>';
    updateVoiceUI(); return;
  }
  if(!store.answers[id]) store.answers[id] = {};
  const saved = store.answers[id];
  const qHtml = node.exercises.map((ex, i) => {
    const rec = saved[ex.id];
    const ua = rec ? rec.userAnswer : '';
    let inputHtml = '';
    if(ex.type === '变位填空' || ex.type === '变位改错'){
      inputHtml = '<input class="q-input" data-q="' + esc(ex.id) + '" placeholder="输入正确变位" value="' + esc(ua) + '"' + (rec ? ' disabled' : '') + '>';
    }else{
      inputHtml = '<div class="q-options">' + ex.options.map((op, oi) => {
        let cls = 'q-option';
        if(rec){ if(op === ex.answer) cls += ' correct'; else if(op === rec.userAnswer) cls += ' wrong'; }
        else if(op === ua) cls += ' selected';
        return '<div class="' + cls + '" data-opt="' + esc(op) + '" data-qid="' + esc(ex.id) + '">' +
          '<span>' + String.fromCharCode(65 + oi) + '.</span><span>' + esc(op) + '</span></div>';
      }).join('') + '</div>';
    }
    let analysisHtml = '';
    if(rec){
      analysisHtml = '<div class="analysis">' +
        '<div class="row"><span class="label">正确变位答案</span><b>' + esc(ex.answer) + '</b></div>' +
        '<div class="row"><span class="label">判断依据</span>' + esc(ex.basis) + '</div>' +
        '<div class="row z8line"><span class="label">专八考法说明</span>' + esc(ex.z8) + '</div>' +
        '<div class="row disline"><span class="label">干扰选项错误原因</span>' + esc(ex.distractor) + '</div>' +
        '<div class="row">' + (rec.correct ? '<span class="mastered">✓ 已掌握</span>' : '<span class="mistake">✕ 已记入错题</span>') + '</div>' +
        '</div>';
    }
    return '<div class="question"><div class="q-head"><span class="q-type">' + esc(ex.type) + '</span>' +
      '<span class="badge">' + esc(ex.verb) + '（' + ex.group + '组）</span>' +
      '<span class="tiny muted">题 ' + (i+1) + '/' + node.exercises.length + '</span></div>' +
      '<div class="q-stem">' + esc(ex.stem) + '</div>' + inputHtml + analysisHtml + '</div>';
  }).join('');

  main.innerHTML =
    '<div class="topbar"><div><h2>变位练习 · ' + esc(node.mood + node.tense) + '</h2><div class="sub">已解锁 · 提交后立即显示解析 · 答错自动归档</div></div>' +
    '<div><a class="btn" href="#/learn/' + node.id + '">返回学习</a> <button class="btn ghost" id="btnResetAnswers">重置本节点答案</button></div></div>' +
    '<div class="card">' + qHtml +
      '<div class="toolbar" style="margin-top:18px"><button class="btn primary" id="btnSubmitEx">提交全部答案</button>' +
      '<a class="btn" href="#/mistakes">查看错题本</a><span class="muted tiny" id="submitHint"></span></div>' +
    '</div>';

  main.querySelectorAll('.q-options .q-option').forEach(op => op.onclick = () => {
    if(store.answers[id] && store.answers[id][op.dataset.qid]) return;
    main.querySelectorAll('.q-option[data-qid="' + op.dataset.qid + '"]').forEach(x => x.classList.remove('selected'));
    op.classList.add('selected');
    document.getElementById('btnSubmitEx').disabled = false;
  });

  document.getElementById('btnSubmitEx').onclick = () => {
    const btn = document.getElementById('btnSubmitEx');
    btn.disabled = true;
    let answered = 0;
    node.exercises.forEach(ex => {
      const rec = saved[ex.id];
      if(rec) return;
      let ua = '';
      if(ex.type === '变位填空' || ex.type === '变位改错'){
        const inp = main.querySelector('[data-q="' + ex.id + '"]');
        ua = inp ? inp.value.trim() : '';
      }else{
        const sel = main.querySelector('.q-option.selected[data-qid="' + ex.id + '"]');
        ua = sel ? sel.dataset.opt : '';
      }
      if(!ua){ return; }
      answered++;
      const correct = norm(ua) === norm(ex.answer);
      saved[ex.id] = {userAnswer:ua, correct:correct, timestamp:Date.now()};
      if(correct) removeMistake(ex.id); else addMistake(node, ex, ua, '变位 '+ex.type+' 错误');
    });
    save(KEYS.answers, store.answers);
    if(answered === 0){ btn.disabled = false; document.getElementById('submitHint').textContent = '请先作答（至少填写/选择一题）。'; toast('未作答，请先填写或选择', 'error'); return; }
    toast('已提交 ' + answered + ' 题，解析见下方', 'success');
    render();
  };

  document.getElementById('btnResetAnswers').onclick = () => {
    openModal('确认重置本节点练习答案？', '<div class="pitfall">将清除本节点已保存的答案与提交记录（错题记录不受影响）。</div>',
    [{label:'取消'}, {label:'确认重置', danger:true, onClick(mask){
      delete store.answers[id]; save(KEYS.answers, store.answers); mask.remove(); toast('本节点答案已重置', 'success'); render(); return false;
    }}]);
  };
  updateVoiceUI();
}

/* ---------------- 错题页 ---------------- */
function renderMistakes(main){
  main.dataset.page = 'mistakes';
  const groups = [1,2,3];
  const tenses = DATA.map(n => n.tense).filter((v,i,a) => a.indexOf(v) === i);
  const moods = NODES.map(n => n.mood).filter((v,i,a) => a.indexOf(v) === i);
  const sel = (id, label, vals) => '<select id="' + id + '"><option value="">' + label + '</option>' +
    vals.map(v => '<option value="' + esc(v) + '">' + esc(v) + '</option>').join('') + '</select>';

  main.innerHTML =
    '<div class="topbar"><div><h2>错题归档</h2><div class="sub">按【动词组别 + 时态 + 语式】分类归档 · 一键跳转学习页复盘</div></div>' +
    '<div class="toolbar"><button class="btn" id="btnExportM">导出 JSON</button><button class="btn danger" id="btnClearM">清空错题</button></div></div>' +
    (store.mistakes.length === 0 ? '<div class="empty-state">暂无错题记录。完成练习后答错的题目会自动归档到这里。</div>' :
     '<div class="card"><div class="filter-bar">' + sel('fGroup','全部动词组别',groups) + sel('fTense','全部时态',tenses) + sel('fMood','全部语式',moods) + '</div>' +
     '<div id="mistakeList"></div></div>');

  function drawList(){
    const fg = document.getElementById('fGroup').value;
    const ft = document.getElementById('fTense').value;
    const fm = document.getElementById('fMood').value;
    const list = store.mistakes.filter(m =>
      (!fg || String(m.group) === fg) && (!ft || m.tense === ft) && (!fm || m.mood === fm));
    const box = document.getElementById('mistakeList');
    if(!list.length){ box.innerHTML = '<div class="empty-state">当前筛选条件下无错题。</div>'; return; }
    const keys = [];
    list.forEach(m => { const k = m.groupLabel + ' · ' + m.mood + ' · ' + m.tense; if(keys.indexOf(k) < 0) keys.push(k); });
    box.innerHTML = keys.map(k => {
      const items = list.filter(m => (m.groupLabel + ' · ' + m.mood + ' · ' + m.tense) === k);
      return '<div class="mistake-group"><h4>' + esc(k) + '（' + items.length + ' 题）</h4>' +
        items.map(m => '<div class="mistake-card" data-id="' + esc(m.questionId) + '">' +
          '<div class="q">' + esc(m.type) + ' · ' + esc(m.verb) + ' · ' + esc(m.questionId) + '</div>' +
          '<div class="ans"><span class="u">你的答案：' + esc(m.userAnswer) + '</span> ｜ <span class="c">正确答案：' + esc(m.correctAnswer) + '</span></div>' +
          '<div class="tiny muted">错误原因标签：' + esc(m.reasonTag) + ' · ' + new Date(m.timestamp).toLocaleString() + '</div>' +
          '<div class="mistake-actions">' +
            '<button class="btn sm" data-act="learn">去学习该时态</button>' +
            '<button class="btn sm" data-act="redo">重做错题</button>' +
            '<button class="btn sm danger" data-act="del">删除</button>' +
          '</div></div>').join('') + '</div>';
    }).join('');
    box.querySelectorAll('.mistake-card').forEach(card => {
      const qid = card.dataset.id;
      const m = store.mistakes.find(x => x.questionId === qid);
      card.querySelectorAll('button[data-act]').forEach(b => b.onclick = () => {
        if(b.dataset.act === 'learn'){
          sessionStorage.setItem('z8JumpHighlight', m.reviewNodeId);
          go('#/learn/' + m.reviewNodeId);
        }else if(b.dataset.act === 'redo'){
          go('#/practice/' + m.reviewNodeId);
        }else if(b.dataset.act === 'del'){
          removeMistake(qid); drawList(); toast('错题已删除');
        }
      });
    });
  }
  if(store.mistakes.length){
    ['fGroup','fTense','fMood'].forEach(id => document.getElementById(id).onchange = drawList);
    drawList();
  }
  document.getElementById('btnExportM').onclick = () => {
    download('fr_z8_conj_mistakes.json', JSON.stringify(store.mistakes, null, 2));
    toast('错题已导出', 'success');
  };
  document.getElementById('btnClearM').onclick = () => {
    if(!store.mistakes.length){ toast('错题本已是空的'); return; }
    openModal('确认清空全部错题？', '<div class="pitfall">此操作仅清空错题记录，不影响学习进度与已保存答案。</div>',
    [{label:'取消'}, {label:'确认清空错题', danger:true, onClick(mask){
      store.mistakes = []; save(KEYS.mistakes, store.mistakes); mask.remove(); toast('错题已清空', 'success'); render(); return false;
    }}]);
  };
  updateVoiceUI();
}

/* ---------------- 易混对比页 ---------------- */
function renderCompare(main){
  main.dataset.page = 'compare';
  main.innerHTML =
    '<div class="topbar"><div><h2>易混变位对比</h2><div class="sub">区分书面语 / 口语变位差异，适配专八阅读与写作考点</div></div></div>' +
    '<div class="card"><h3>① 复合过去时（passé composé） vs 未完成过去时（imparfait）</h3><div class="compare-grid">' +
      '<div class="compare-col spoken"><h4>复合过去时 · 口语叙事主干</h4><ul class="rule-list">' +
      '<li>构成：助动词（avoir / être）+ 过去分词。</li>' +
      '<li>表示已完成的、一次性动作，推进故事情节。</li>' +
      '<li>例：Hier, j\'ai fini mon travail.（昨天我完成了工作。）</li>' +
      '<li>专八考点：être 作助动词的性数配合、复合过去时与未完成过去时的体貌对立。</li></ul></div>' +
      '<div class="compare-col written"><h4>未完成过去时 · 背景描写</h4><ul class="rule-list">' +
      '<li>构成：现在时 nous 词干 + -ais/-ais/-ait/-ions/-iez/-aient。</li>' +
      '<li>表示过去持续、习惯性或背景性动作/状态。</li>' +
      '<li>例：Quand j\'étais petit, je jouais souvent.（小时候我常玩。）</li>' +
      '<li>专八考点：与复合过去时搭配，区分"背景"与"事件"。</li></ul></div>' +
    '</div></div>' +
    '<div class="card"><h3>② 简单过去时（passé simple） vs 复合过去时（passé composé）</h3><div class="compare-grid">' +
      '<div class="compare-col written"><h4>简单过去时 · 书面语</h4><ul class="rule-list">' +
      '<li>单一词形，无需助动词；词尾 -ai/-as/-a/-âmes/-âtes/-èrent。</li>' +
      '<li>主要用于文学、书面叙事，口语中极少使用。</li>' +
      '<li>例：Il fit son discours et quitta la salle.（他演讲后离开了大厅。）</li>' +
      '<li>专八考点：阅读中出现的不规则简单过去时（fit / fut / vint / put）辨识。</li></ul></div>' +
      '<div class="compare-col spoken"><h4>复合过去时 · 口语</h4><ul class="rule-list">' +
      '<li>助动词 + 过去分词，口语与一般写作通用。</li>' +
      '<li>同样表示过去完成动作，但语体更中性。</li>' +
      '<li>例：Il a fait son discours et a quitté la salle.</li>' +
      '<li>专八考点：写作中语体一致性，避免在口语语境滥用简单过去时。</li></ul></div>' +
    '</div></div>' +
    '<div class="hint-box">复习提示：_COMPARE_PLACEHOLDER_</div>' +
    '<div class="card"><h3>跳转对应学习节点</h3><div class="toolbar">' +
      ['indicatif_passe_compose','indicatif_imparfait','indicatif_passe_simple','indicatif_plus_que_parfait'].map(id => {
        const n = byId(id);
        return '<a class="btn" href="#/learn/' + id + '">' + esc(n.mood + '·' + n.tense) + '</a>';
      }).join('') + '</div></div>';
  main.innerHTML = main.innerHTML.replace('_COMPARE_PLACEHOLDER_',
    '先学固定模块 → 完成当前学习 → 解锁练习 → 错题归档 → 一键跳转复盘 → 默写自测 → 易混对比复习。');
  updateVoiceUI();
}

/* ---------------- 语音自检面板 ---------------- */
function renderVoicePage(main){
  main.dataset.page = 'voice';
  const frItems = voice.frVoices.length ? voice.frVoices.map(v =>
    '<div class="voice-item"><span>' + esc(v.name) + '（' + esc(v.lang) + '）</span>' +
    '<span class="' + (v === voice.preferred ? 'pref' : 'muted') + '">' + (v === voice.preferred ? '当前首选' : (v.localService ? '本地' : '在线')) + '</span></div>'
  ).join('') : '<div class="empty-state">未检测到 fr 系列法语语音。</div>';
  main.innerHTML =
    '<div class="topbar"><div><h2>语音自检面板</h2><div class="sub">仅使用本地 fr 系列法语语音，优先 fr-FR 离线语音；绝不用英语 / 中文替代</div></div></div>' +
    '<div class="card voice-panel"><h3>语音状态 <span class="voice-badge ' + badgeClass(voice.status) + '">语音状态</span></h3>' +
      '<div id="voicePanelBody">' +
      '<div class="' + (voice.status === 'voiceReady' ? 'completed' : 'pitfall') + '" style="padding:10px;border-radius:8px">' +
        (voice.status === 'voiceReady' ? '法语语音就绪，所有朗读按钮已启用。' :
         voice.status === 'voiceMissing' ? '未检测到法语语音包：朗读按钮已置灰，禁止发声。' : '正在检测法语语音，请稍候…') + '</div>' +
      (voice.status === 'voiceMissing' ? '<div class="pitfall" style="margin-top:10px"><b>语音安装指引：</b>' +
        'Windows：设置 → 时间和语言 → 语言 → 添加语言「French (France)」→ 语音包；macOS：系统设置 → 辅助功能 → 朗读内容 → 系统声音 → 管理声音 → 添加法语（法国）声音。安装后点击下方「重新检测」。</div>' : '') +
      '<h4 style="margin-top:14px">可用 fr 系列语音（优先 fr-FR）</h4><div class="voice-list">' + frItems + '</div>' +
      '<div class="toolbar">' +
        '<button class="btn primary" id="btnTestConj"' + (voice.status === 'voiceReady' ? '' : ' disabled title="无法语语音"') + '>测试变位朗读</button>' +
        '<button class="btn" id="btnTestEx"' + (voice.status === 'voiceReady' ? '' : ' disabled title="无法语语音"') + '>测试例句朗读</button>' +
        '<button class="btn" id="btnRetest">重新检测</button>' +
        '<button class="btn ghost" id="btnSlow"' + (voice.status === 'voiceReady' ? '' : ' disabled title="无法语语音"') + '>慢速跟读测试</button>' +
      '</div></div></div>' +
      '<div class="card"><h3>发音自检说明</h3><ul class="rule-list">' +
      '<li>所有动词原形、变位形式、例句朗读统一调用 <code>speakFrench(text, rate)</code>。</li>' +
      '<li>慢速跟读使用较低 rate（0.72），仍然保持法语语音。</li>' +
      '<li>首次语音列表为空时 1.5 秒后自动重试；监听 onvoiceschanged。</li>' +
      '<li>朗读失败仅显示非阻塞提示，不改变学习完成状态。</li></ul></div>';
  document.getElementById('btnTestConj').onclick = () => speakFrench('Je parle français.', 1);
  document.getElementById('btnTestEx').onclick = () => speakFrench('Elle est allée au musée hier après-midi.', 1);
  document.getElementById('btnSlow').onclick = () => speakFrench('Je parle français.', 0.72);
  document.getElementById('btnRetest').onclick = () => { toast('正在重新检测法语语音…'); detectVoices(); };
  updateVoiceUI();
}

/* ---------------- 总渲染 ---------------- */
function render(){
  const r = parseHash();
  renderSidebar(r.page, r.id);
  const main = document.getElementById('main');
  switch(r.page){
    case 'home': renderHome(main); break;
    case 'learn': renderLearn(main, r.id); break;
    case 'practice': renderPractice(main, r.id); break;
    case 'mistakes': renderMistakes(main); break;
    case 'compare': renderCompare(main); break;
    case 'voice': renderVoicePage(main); break;
    default: renderHome(main);
  }
  window.scrollTo(0,0);
}

/* ---------------- 初始化 ---------------- */
if(!location.hash) location.hash = '#/home';
window.addEventListener('hashchange', render);
if(window.speechSynthesis){
  try{ window.speechSynthesis.onvoiceschanged = () => { if(voice.status !== 'voiceReady') detectVoices(); }; }catch(e){}
}
detectVoices();
render();

})();
