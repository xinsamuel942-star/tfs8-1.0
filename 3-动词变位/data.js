/* ============================================================
 * 法语专八动词变位专项助教 —— 数据层
 * 内嵌 JS 数组 conjugationData，页面由数据驱动渲染
 * ============================================================ */

/* ---------- 1. 动词基础变位表 ----------
 * 每个动词提供 7 个简单时态的六人称形式 + 过去分词 + 助动词。
 * 复合时态由 buildCompound() 依据助动词现在时/未完成/将来/条件/虚拟形式自动生成，
 * 最近过去时/最近将来时由 venir de / aller + 不定式生成。
 * 六人称顺序：je/j' , tu , il/elle/on , nous , vous , ils/elles
 */
const P = ['je/j\'', 'tu', 'il/elle/on', 'nous', 'vous', 'ils/elles'];

const VERBS = {
  parler: {
    label: 'parler', group: 1, aux: 'avoir', pp: 'parlé', infinitif: 'parler', participePresent: 'parlant',
    present:      ['parle', 'parles', 'parle', 'parlons', 'parlez', 'parlent'],
    imparfait:    ['parlais', 'parlais', 'parlait', 'parlions', 'parliez', 'parlaient'],
    passeSimple:  ['parlai', 'parlas', 'parla', 'parlâmes', 'parlâtes', 'parlèrent'],
    futurSimple:  ['parlerai', 'parleras', 'parlera', 'parlerons', 'parlerez', 'parleront'],
    subjonctifPresent: ['parle', 'parles', 'parle', 'parlions', 'parliez', 'parlent'],
    conditionnelPresent: ['parlerais', 'parlerais', 'parlerait', 'parlerions', 'parleriez', 'parleraient'],
    imperatifPresent: ['—', 'parle', '—', 'parlons', 'parlez', '—']
  },
  finir: {
    label: 'finir', group: 2, aux: 'avoir', pp: 'fini', infinitif: 'finir', participePresent: 'finissant',
    present:      ['finis', 'finis', 'finit', 'finissons', 'finissez', 'finissent'],
    imparfait:    ['finissais', 'finissais', 'finissait', 'finissions', 'finissiez', 'finissaient'],
    passeSimple:  ['finis', 'finis', 'finit', 'finîmes', 'finîtes', 'finirent'],
    futurSimple:  ['finirai', 'finiras', 'finira', 'finirons', 'finirez', 'finiront'],
    subjonctifPresent: ['finisse', 'finisses', 'finisse', 'finissions', 'finissiez', 'finissent'],
    conditionnelPresent: ['finirais', 'finirais', 'finirait', 'finirions', 'finiriez', 'finiraient'],
    imperatifPresent: ['—', 'finis', '—', 'finissons', 'finissez', '—']
  },
  être: {
    label: 'être', group: 3, aux: 'avoir', pp: 'été', infinitif: 'être', participePresent: 'étant',
    present:      ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'],
    imparfait:    ['étais', 'étais', 'était', 'étions', 'étiez', 'étaient'],
    passeSimple:  ['fus', 'fus', 'fut', 'fûmes', 'fûtes', 'furent'],
    futurSimple:  ['serai', 'seras', 'sera', 'serons', 'serez', 'seront'],
    subjonctifPresent: ['sois', 'sois', 'soit', 'soyons', 'soyez', 'soient'],
    conditionnelPresent: ['serais', 'serais', 'serait', 'serions', 'seriez', 'seraient'],
    imperatifPresent: ['—', 'sois', '—', 'soyons', 'soyez', '—']
  },
  avoir: {
    label: 'avoir', group: 3, aux: 'avoir', pp: 'eu', infinitif: 'avoir', participePresent: 'ayant',
    present:      ['ai', 'as', 'a', 'avons', 'avez', 'ont'],
    imparfait:    ['avais', 'avais', 'avait', 'avions', 'aviez', 'avaient'],
    passeSimple:  ['eus', 'eus', 'eut', 'eûmes', 'eûtes', 'eurent'],
    futurSimple:  ['aurai', 'auras', 'aura', 'aurons', 'aurez', 'auront'],
    subjonctifPresent: ['aie', 'aies', 'ait', 'ayons', 'ayez', 'aient'],
    conditionnelPresent: ['aurais', 'aurais', 'aurait', 'aurions', 'auriez', 'auraient'],
    imperatifPresent: ['—', 'aie', '—', 'ayons', 'ayez', '—']
  },
  aller: {
    label: 'aller', group: 3, aux: 'être', pp: 'allé(e)', infinitif: 'aller', participePresent: 'allant',
    present:      ['vais', 'vas', 'va', 'allons', 'allez', 'vont'],
    imparfait:    ['allais', 'allais', 'allait', 'allions', 'alliez', 'allaient'],
    passeSimple:  ['allai', 'allas', 'alla', 'allâmes', 'allâtes', 'allèrent'],
    futurSimple:  ['irai', 'iras', 'ira', 'irons', 'irez', 'iront'],
    subjonctifPresent: ['aille', 'ailles', 'aille', 'allions', 'alliez', 'aillent'],
    conditionnelPresent: ['irais', 'irais', 'irait', 'irions', 'iriez', 'iraient'],
    imperatifPresent: ['—', 'va', '—', 'allons', 'allez', '—']
  },
  faire: {
    label: 'faire', group: 3, aux: 'avoir', pp: 'fait', infinitif: 'faire', participePresent: 'faisant',
    present:      ['fais', 'fais', 'fait', 'faisons', 'faites', 'font'],
    imparfait:    ['faisais', 'faisais', 'faisait', 'faisions', 'faisiez', 'faisaient'],
    passeSimple:  ['fis', 'fis', 'fit', 'fîmes', 'fîtes', 'firent'],
    futurSimple:  ['ferai', 'feras', 'fera', 'ferons', 'ferez', 'feront'],
    subjonctifPresent: ['fasse', 'fasses', 'fasse', 'fassions', 'fassiez', 'fassent'],
    conditionnelPresent: ['ferais', 'ferais', 'ferait', 'ferions', 'feriez', 'feraient'],
    imperatifPresent: ['—', 'fais', '—', 'faisons', 'faites', '—']
  },
  pouvoir: {
    label: 'pouvoir', group: 3, aux: 'avoir', pp: 'pu', infinitif: 'pouvoir', participePresent: 'pouvant',
    present:      ['peux', 'peux', 'peut', 'pouvons', 'pouvez', 'peuvent'],
    imparfait:    ['pouvais', 'pouvais', 'pouvait', 'pouvions', 'pouviez', 'pouvaient'],
    passeSimple:  ['pus', 'pus', 'put', 'pûmes', 'pûtes', 'purent'],
    futurSimple:  ['pourrai', 'pourras', 'pourra', 'pourrons', 'pourrez', 'pourront'],
    subjonctifPresent: ['puisse', 'puisses', 'puisse', 'puissions', 'puissiez', 'puissent'],
    conditionnelPresent: ['pourrais', 'pourrais', 'pourrait', 'pourrions', 'pourriez', 'pourraient'],
    imperatifPresent: ['—', '—', '—', '—', '—', '—']
  },
  savoir: {
    label: 'savoir', group: 3, aux: 'avoir', pp: 'su', infinitif: 'savoir', participePresent: 'sachant',
    present:      ['sais', 'sais', 'sait', 'savons', 'savez', 'savent'],
    imparfait:    ['savais', 'savais', 'savait', 'savions', 'saviez', 'savaient'],
    passeSimple:  ['sus', 'sus', 'sut', 'sûmes', 'sûtes', 'surent'],
    futurSimple:  ['saurai', 'sauras', 'saura', 'saurons', 'saurez', 'sauront'],
    subjonctifPresent: ['sache', 'saches', 'sache', 'sachions', 'sachiez', 'sachent'],
    conditionnelPresent: ['saurais', 'saurais', 'saurait', 'saurions', 'sauriez', 'sauraient'],
    imperatifPresent: ['—', 'sache', '—', 'sachons', 'sachez', '—']
  },
  venir: {
    label: 'venir', group: 3, aux: 'être', pp: 'venu(e)', infinitif: 'venir', participePresent: 'venant',
    present:      ['viens', 'viens', 'vient', 'venons', 'venez', 'viennent'],
    imparfait:    ['venais', 'venais', 'venait', 'venions', 'veniez', 'venaient'],
    passeSimple:  ['vins', 'vins', 'vint', 'vînmes', 'vîntes', 'vinrent'],
    futurSimple:  ['viendrai', 'viendras', 'viendra', 'viendrons', 'viendrez', 'viendront'],
    subjonctifPresent: ['vienne', 'viennes', 'vienne', 'venions', 'veniez', 'viennent'],
    conditionnelPresent: ['viendrais', 'viendrais', 'viendrait', 'viendrions', 'viendriez', 'viendraient'],
    imperatifPresent: ['—', 'viens', '—', 'venons', 'venez', '—']
  },
  prendre: {
    label: 'prendre', group: 3, aux: 'avoir', pp: 'pris', infinitif: 'prendre', participePresent: 'prenant',
    present:      ['prends', 'prends', 'prend', 'prenons', 'prenez', 'prennent'],
    imparfait:    ['prenais', 'prenais', 'prenait', 'prenions', 'preniez', 'prenaient'],
    passeSimple:  ['pris', 'pris', 'prit', 'prîmes', 'prîtes', 'prirent'],
    futurSimple:  ['prendrai', 'prendras', 'prendra', 'prendrons', 'prendrez', 'prendront'],
    subjonctifPresent: ['prenne', 'prennes', 'prenne', 'prenions', 'preniez', 'prennent'],
    conditionnelPresent: ['prendrais', 'prendrais', 'prendrait', 'prendrions', 'prendriez', 'prendraient'],
    imperatifPresent: ['—', 'prends', '—', 'prenons', 'prenez', '—']
  }
};

/* ---------- 2. 通用规则文本 ---------- */
const DR_MRS_VANDERTRAMP = ['Devenir','Revenir','Monter','Rester','Sortir','Venir','Aller','Naître','Descendre','Entrer','Retourner','Tomber','Rentrer','Arriver','Mourir','Partir'];

const AUX_RULE_FULL = [
  '一般及物动词用 avoir；多数动词（含 parler / finir / faire / prendre 等）用 avoir。',
  'DR & MRS VANDERTRAMP 16 个动词在表示移动 / 状态变化且为不及物用法时用 être：' + DR_MRS_VANDERTRAMP.join(' · ') + '。',
  '上述 16 个动词若作及物用法（如 sortir un livre、monter une valise），通常用 avoir，须在语境中判断。',
  '代词式动词（se laver 等）助动词通常用 être，需区分自反、相互、被动、绝对意义，再判断性数配合。',
  'être 作助动词时，过去分词与主语性数配合；avoir 作助动词时，仅当直接宾语提前时才与直接宾语配合。',
  '代词式动词需判断自反代词是否为直接宾语：是直接宾语则配合，是间接宾语（如 se laver les mains 中的 les mains）则不配合。',
  '间接宾语（à + 名词/代词）永远不引起配合。'
];

const GROUP_RULES = {
  1: '第一组动词（-er，除 aller）：词干 + 现在时词尾 -e/-es/-e/-ons/-ez/-ent；将来时与条件式词干为不定式全形；过去分词 -é。',
  2: '第二组动词（-ir，词尾 -iss-）：现在时词干 + -is/-is/-it/-issons/-issez/-issent；过去分词 -i；未完成时词干取 nous 现在时去掉 -ons。',
  3: '第三组动词为不规则动词：词干与词尾均需单独记忆，须逐个掌握 être / avoir / aller / faire / pouvoir / savoir / venir / prendre 等特殊形式。'
};

/* ---------- 3. 节点配置（顺序固定，不得调整） ---------- */
const NODE_CONFIG = [
  { id:'indicatif_present',        mood:'直陈式', tense:'现在时',       order:1,  isCompound:false, main:'parler', irregular:'être',     key:'present' },
  { id:'indicatif_passe_compose',  mood:'直陈式', tense:'复合过去时',   order:2,  isCompound:true,  main:'parler', irregular:'aller',    key:'passe_compose' },
  { id:'indicatif_imparfait',      mood:'直陈式', tense:'未完成过去时', order:3,  isCompound:false, main:'parler', irregular:'être',     key:'imparfait' },
  { id:'indicatif_passe_simple',   mood:'直陈式', tense:'简单过去时',   order:4,  isCompound:false, main:'parler', irregular:'faire',    key:'passe_simple' },
  { id:'indicatif_plus_que_parfait',mood:'直陈式', tense:'愈过去时',     order:5,  isCompound:true,  main:'parler', irregular:'venir',    key:'plus_que_parfait' },
  { id:'indicatif_futur_simple',   mood:'直陈式', tense:'简单将来时',   order:6,  isCompound:false, main:'parler', irregular:'être',     key:'futur_simple' },
  { id:'indicatif_futur_anterieur',mood:'直陈式', tense:'先将来时',      order:7,  isCompound:true,  main:'parler', irregular:'aller',    key:'futur_anterieur' },
  { id:'indicatif_passe_recent',   mood:'直陈式', tense:'最近过去时',   order:8,  isCompound:true,  main:'parler', irregular:'venir',    key:'passe_recent' },
  { id:'indicatif_futur_proche',   mood:'直陈式', tense:'最近将来时',   order:9,  isCompound:false, main:'parler', irregular:'aller',    key:'futur_proche' },
  { id:'conditionnel_present',     mood:'条件式', tense:'现在时',       order:10, isCompound:false, main:'parler', irregular:'être',     key:'conditionnel_present' },
  { id:'conditionnel_passe',       mood:'条件式', tense:'过去时',       order:11, isCompound:true,  main:'parler', irregular:'aller',    key:'conditionnel_passe' },
  { id:'subjonctif_present',       mood:'虚拟式', tense:'现在时',       order:12, isCompound:false, main:'parler', irregular:'être',     key:'subjonctif_present' },
  { id:'subjonctif_passe',         mood:'虚拟式', tense:'过去时',       order:13, isCompound:true,  main:'parler', irregular:'faire',    key:'subjonctif_passe' },
  { id:'imperatif_present',        mood:'命令式', tense:'现在时',       order:14, isCompound:false, main:'parler', irregular:'être',     key:'imperatif_present' },
  { id:'imperatif_passe',          mood:'命令式', tense:'过去时',       order:15, isCompound:true,  main:'parler', irregular:'aller',    key:'imperatif_passe' },
  { id:'impersonnel_infinitif',    mood:'非人称语式', tense:'不定式',    order:16, isCompound:false, main:'parler', irregular:'être',     key:'infinitif' },
  { id:'impersonnel_participe_present', mood:'非人称语式', tense:'现在分词', order:17, isCompound:false, main:'parler', irregular:'être', key:'participe_present' },
  { id:'impersonnel_participe_passe',   mood:'非人称语式', tense:'过去分词', order:18, isCompound:false, main:'parler', irregular:'aller',  key:'participe_passe' }
];

/* ---------- 4. 例句库（每条：法语句 / 中文解析 / 考察意图 / 来源类型） ---------- */
const EXAMPLES = {
  present: [
    { fr:'Chaque matin, il parle français avec ses camarades.', zh:'每天早晨他和同学说法语。', intent:'考察第一组动词现在时第三人称单数词尾 -e，以及第三人称单复数同音异形的辨析。', source:'同源模拟/高频易错改编' },
    { fr:'Nous finissons notre travail avant midi.', zh:'我们中午前完成工作。', intent:'考察第二组动词现在时 nous 词尾 -issons，区分第一组的 -ons。', source:'同源模拟/高频易错改编' }
  ],
  passe_compose: [
    { fr:'Elle est allée au musée hier après-midi.', zh:'她昨天下午去了博物馆。', intent:'考察 aller 复合过去时用 être 作助动词及过去分词与主语的性数配合（allée）。', source:'同源模拟/高频易错改编' },
    { fr:'J\'ai fini mon devoir avant le dîner.', zh:'我晚饭前完成了作业。', intent:'考察 avoir 作助动词时过去分词不配合，及第一组动词过去分词 -ié 的拼写。', source:'同源模拟/高频易错改编' }
  ],
  imparfait: [
    { fr:'Quand j\'étais petit, je jouais souvent dans le jardin.', zh:'小时候我常在花园里玩。', intent:'考察 être 未完成时词干 ét- 与第一组动词未完成词尾 -ais 的搭配。', source:'同源模拟/高频易错改编' },
    { fr:'Les étudiants parlaient encore quand le professeur est entré.', zh:'老师进来时学生们还在说话。', intent:'考察未完成过去时表背景动作，与复合过去时表瞬间动作的对比。', source:'同源模拟/高频易错改编' }
  ],
  passe_simple: [
    { fr:'Il fit son discours et quitta la salle.', zh:'他做了演讲然后离开了大厅。', intent:'考察 faire 简单过去时第三人称单数 fit 与 -a 型规则动词 quitta 的书面语形式。', source:'同源模拟/高频易错改编' },
    { fr:'Elle alla au marché et acheta des fruits.', zh:'她去了市场并买了水果。', intent:'考察 aller 简单过去时 alla，注意与复合过去时 est allée 的语体差异（书面 vs 口语）。', source:'同源模拟/高频易错改编' }
  ],
  plus_que_parfait: [
    { fr:'Quand il est arrivé, le film avait déjà commencé.', zh:'他到达时电影已经开始了。', intent:'考察愈过去时（avait commencé）表示先于另一过去动作发生的动作。', source:'同源模拟/高频易错改编' },
    { fr:'Elle était partie avant que nous venions.', zh:'在我们来之前她已经离开了。', intent:'考察 partir 用 être 作助动词的愈过去时 était partie 及性数配合。', source:'同源模拟/高频易错改编' }
  ],
  futur_simple: [
    { fr:'Demain, nous irons à la bibliothèque.', zh:'明天我们将去图书馆。', intent:'考察 aller 简单将来时不规则词干 ir- 与词尾 -ons。', source:'同源模拟/高频易错改编' },
    { fr:'Je serai à l\'heure au rendez-vous.', zh:'我会准时赴约。', intent:'考察 être 简单将来时 ser- 词干，注意与条件式现在时 serais 区分。', source:'同源模拟/高频易错改编' }
  ],
  futur_anterieur: [
    { fr:'Quand tu arriveras, j\'aurai déjà fini.', zh:'你到达时我将已经完成了。', intent:'考察先将来时（aurai fini）表示在将来某动作之前完成的动作。', source:'同源模拟/高频易错改编' },
    { fr:'Ils seront partis avant la nuit.', zh:'他们将在天黑前离开。', intent:'考察 être 作助动词的先将来时 seront partis 及性数配合。', source:'同源模拟/高频易错改编' }
  ],
  passe_recent: [
    { fr:'Je viens de recevoir votre lettre.', zh:'我刚收到您的信。', intent:'考察最近过去时 venir de + 不定式结构，venir 需按主语变位而 de 不变。', source:'同源模拟/高频易错改编' },
    { fr:'Ils viennent de partir pour Paris.', zh:'他们刚动身去巴黎。', intent:'考察 venir de 后接动词不定式（partir 不变位），区分复合过去时。', source:'同源模拟/高频易错改编' }
  ],
  futur_proche: [
    { fr:'Nous allons commencer le cours tout de suite.', zh:'我们马上开始上课。', intent:'考察最近将来时 aller + 不定式，aller 变位而实义动词保持原形。', source:'同源模拟/高频易错改编' },
    { fr:'Elle va finir son article ce soir.', zh:'她今晚要写完文章。', intent:'考察 va + infinitif 结构，与简单将来时 finira 的语体差异。', source:'同源模拟/高频易错改编' }
  ],
  conditionnel_present: [
    { fr:'Je voudrais un café, s\'il vous plaît.', zh:'我想要一杯咖啡，谢谢。', intent:'考察 vouloir 条件式现在时委婉语气，词干 voudr-。', source:'同源模拟/高频易错改编' },
    { fr:'Si j\'avais le temps, je serais heureux de vous aider.', zh:'如果我有时间，我会很乐意帮你。', intent:'考察条件式现在时与未完成时的搭配，être 条件式 serais。', source:'同源模拟/高频易错改编' }
  ],
  conditionnel_passe: [
    { fr:'J\'aurais aimé venir, mais j\'étais malade.', zh:'我本想来的，但我当时病了。', intent:'考察条件式过去时（aurais aimé）表示过去未实现的愿望。', source:'同源模拟/高频易错改编' },
    { fr:'Elle serait allée à la réunion si elle avait su.', zh:'如果她知道，她本会去开会的。', intent:'考察 être 作助动词的条件式过去时 serait allée 及性数配合。', source:'同源模拟/高频易错改编' }
  ],
  subjonctif_present: [
    { fr:'Il faut que tu sois à l\'heure.', zh:'你必须准时。', intent:'考察 il faut que 后接虚拟式，être 虚拟式现在时 tu sois。', source:'同源模拟/高频易错改编' },
    { fr:'Je veux qu\'ils finissent leur travail.', zh:'我希望他们完成工作。', intent:'考察 vouloir que 后接虚拟式，第二组动词 ils finissent 词尾。', source:'同源模拟/高频易错改编' }
  ],
  subjonctif_passe: [
    { fr:'Je suis content que tu aies réussi.', zh:'我很高兴你成功了。', intent:'考察虚拟式过去时（aies réussi）表示先于主句的动作。', source:'同源模拟/高频易错改编' },
    { fr:'Bien qu\'il soit parti, je l\'attends encore.', zh:'虽然他已经走了，我还在等他。', intent:'考察 bien que 后接虚拟式过去时 soit parti，及 être 助动词配合。', source:'同源模拟/高频易错改编' }
  ],
  imperatif_present: [
    { fr:'Parle plus fort, s\'il te plaît.', zh:'请大声一点说。', intent:'考察命令式第二人称单数直接取现在时 tu 形式 parle（无主语）。', source:'同源模拟/高频易错改编' },
    { fr:'Ne sois pas en retard !', zh:'别迟到！', intent:'考察否定命令式 ne ... pas + être 虚拟式形式 sois。', source:'同源模拟/高频易错改编' }
  ],
  imperatif_passe: [
    { fr:'Aie fini ton travail avant mon retour.', zh:'在我回来前把工作做完。', intent:'考察命令式过去时（罕见）用辅助动词命令式 aie + 过去分词。', source:'同源模拟/高频易错改编' },
    { fr:'Soyez arrivés avant huit heures.', zh:'八点前到达。', intent:'考察 être 作助动词的命令式过去时 soyez arrivés 及性数配合。', source:'同源模拟/高频易错改编' }
  ],
  infinitif: [
    { fr:'Vouloir, c\'est pouvoir.', zh:'意志即能力。', intent:'考察动词不定式作主语，保持原形不变。', source:'同源模拟/高频易错改编' },
    { fr:'Il apprend à parler français depuis un an.', zh:'他学法语口语一年了。', intent:'考察 apprendre à + 不定式结构，parler 保持原形。', source:'同源模拟/高频易错改编' }
  ],
  participe_present: [
    { fr:'Les étudiants parlant français sont ici.', zh:'说法语的学生在这里。', intent:'考察现在分词 parlant 作定语，词干取 nous 现在时 parl- + -ant。', source:'同源模拟/高频易错改编' },
    { fr:'En finissant son livre, il a pris des notes.', zh:'读完书时他做了笔记。', intent:'考察 en + 现在分词表示同时性，finissant 的不变性与搭配。', source:'同源模拟/高频易错改编' }
  ],
  participe_passe: [
    { fr:'Les lettres écrites par Marie sont arrivées.', zh:'玛丽写的信到了。', intent:'考察过去分词作定语时的性数配合（écrites）。', source:'同源模拟/高频易错改编' },
    { fr:'J\'ai mangé une pomme.', zh:'我吃了一个苹果。', intent:'考察 avoir 作助动词且宾语未提前时过去分词不配合（mangé）。', source:'同源模拟/高频易错改编' }
  ]
};

/* ---------- 5. 高亮 / 易错 / 备注 按节点 ---------- */
const HIGHFREQ = {
  passe_compose:'être 作助动词的复合过去时、过去分词性数配合为专八反复考察点。',
  passe_simple:'简单过去时（尤其不规则形式 fus / fit / vint / put）是专八阅读高频书面语考点。',
  plus_que_parfait:'愈过去时与复合过去时的先后关系判断为专八完形与阅读高频考点。',
  subjonctif_present:'虚拟式现在时（sois / aie / fasse / puisse）为专八语法选择必考。',
  conditionnel_passe:'条件式过去时（aurais + 过去分词）表遗憾/假设，专八写作高频。',
  imparfait:'未完成过去时与复合过去时的体貌对立为专八阅读与写作高频。'
};
const PITFALLS = {
  present:['第三人称单数 il parle 与复数 ils parlent 词尾同音（-e / -ent 均不发音），须靠主语判断。','il/elle/on 后动词第三人称单数，容易误加 -s。','aller 是第一组形式但属第三组不规则动词，不能套用 -er 规则。'],
  passe_compose:['être 作助动词的复合过去时，过去分词须与主语性数配合：elle est allée。','avoir 作助动词时过去分词通常不配合：j\'ai mangé（宾语未提前）。','直接宾语提前才配合：les livres que j\'ai lus。','代词式动词需判断自反代词是否为直接宾语：elle s\'est lavée（配合）vs elle s\'est lavé les mains（不配合）。'],
  passe_simple:['简单过去时主要用于书面语，口语中多用复合过去时，不要混用。','不规则词干易错：faire → fit / firent；être → fut / furent。','nous / vous 词尾带长音符 âmes / âtes（第一组），勿漏写。'],
  subjonctif_present:['il faut que / vouloir que / bien que 后必须用虚拟式。','être 虚拟式现在时 sois / sois / soit / soyons / soyez / soient 须整体记忆。','nous / vous 虚拟式词尾与未完成过去时相同（-ions / -iez），注意区分。'],
  conditionnel_present:['条件式现在时词干 = 简单将来时词干，词尾 = 未完成过去时词尾。','serais（条件式）≠ sera（简单将来时），勿混。','委婉语气（voudrais / pourrais）为专八写作高频。'],
  plus_que_parfait:['愈过去时表示"过去的过去"，需与复合过去时/简单过去时搭配。','être 作助动词时仍须性数配合：elle était partie。'],
  futur_simple:['être → ser-，avoir → aur-，aller → ir-，venir → viendr- 等不规则词干须记忆。','简单将来时词尾 -ai/-as/-a/-ons/-ez/-ont，勿与条件式词尾混淆。'],
  subjonctif_passe:['虚拟式过去时 = 助动词虚拟式现在时 + 过去分词。','aie / aies / ait / ayons / ayez / aient 为 avoir 虚拟式，勿写成 ai / as / a。']
};

/* ---------- 6. 辅助：构造复合时态 / 最近时态 / 非人称形式 ---------- */
function auxForms(auxVerb, tenseKey) {
  const v = VERBS[auxVerb];
  if (tenseKey === 'passe_compose') return v.present;
  if (tenseKey === 'plus_que_parfait') return v.imparfait;
  if (tenseKey === 'futur_anterieur') return v.futurSimple;
  if (tenseKey === 'conditionnel_passe') return v.conditionnelPresent;
  if (tenseKey === 'subjonctif_passe') return v.subjonctifPresent;
  if (tenseKey === 'imperatif_passe') return v.imperatifPresent;
  return v.present;
}

function buildForms(verbName, key) {
  const v = VERBS[verbName];
  const simpleMap = {
    present:'present', imparfait:'imparfait', passe_simple:'passeSimple', futur_simple:'futurSimple',
    subjonctif_present:'subjonctifPresent', conditionnel_present:'conditionnelPresent', imperatif_present:'imperatifPresent'
  };
  if (simpleMap[key]) return v[simpleMap[key]].slice();

  if (key === 'infinitif') return P.map(() => v.infinitif);
  if (key === 'participe_present') return P.map(() => v.participePresent);
  if (key === 'participe_passe') return P.map(() => v.pp);

  if (key === 'passe_recent') {
    const venir = VERBS.venir.present;
    return venir.map(f => f + ' de ' + v.infinitif);
  }
  if (key === 'futur_proche') {
    const aller = VERBS.aller.present;
    return aller.map(f => f + ' ' + v.infinitif);
  }

  const compoundAuxToTense = {
    passe_compose:'passe_compose', plus_que_parfait:'plus_que_parfait', futur_anterieur:'futur_anterieur',
    conditionnel_passe:'conditionnel_passe', subjonctif_passe:'subjonctif_passe', imperatif_passe:'imperatif_passe'
  };
  if (compoundAuxToTense[key]) {
    const aux = auxForms(v.aux, key);
    return aux.map((a, i) => a === '—' ? '—' : a + ' ' + v.pp);
  }
  return P.map(() => '—');
}

/* forms 六人称项：form / pronunciationText / note / isHighFrequency */
function makeFormItems(forms, key, verbName) {
  const v = VERBS[verbName];
  return P.map((pron, i) => {
    const form = forms[i];
    let note = '';
    if (i === 0 && /^ai\b|^ai$/.test(form.replace('j\'',''))) note = '省音：je → j\'ai（元音前省音）。';
    if (key === 'passe_compose' && v.aux === 'être') note = 'être 作助动词，过去分词与主语性数配合。';
    if (key === 'participe_passe') note = '过去分词作复合时态组成部分时须按助动词与配合规则处理。';
    if (key === 'infinitif' || key === 'participe_present' || key === 'participe_passe') note = '非人称语式无人称变化，形式固定。';
    const high = (key === 'passe_compose' || key === 'passe_simple' || key === 'subjonctif_present' || key === 'plus_que_parfait');
    return {
      pronoun: pron,
      form: form,
      pronunciationText: form === '—' ? '' : form,
      note: note,
      isHighFrequency: !!high && i < 3
    };
  });
}

/* 三组示范动词完整六人称：parler / finir / 不规则 */
function buildModelVerbs(key) {
  const names = ['parler', 'finir', 'être', 'aller', 'faire', 'pouvoir'];
  return names.map(name => ({
    name: name,
    group: VERBS[name].group,
    forms: makeFormItems(buildForms(name, key), key, name)
  }));
}

/* ---------- 7. 练习生成 ---------- */
let exerciseCounter = 0;
function genExercises(node) {
  const mainForms = buildForms(node.main, node.key);
  const irrForms = buildForms(node.irregular, node.key);
  const mainV = VERBS[node.main];
  const irrV = VERBS[node.irregular];
  const idBase = node.id;
  const ex = [];

  // 变位填空 2 题
  ex.push({
    id: idBase + '_fill_1', type:'变位填空', verb:node.main, group:mainV.group,
    tense:node.tense, mood:node.mood,
    stem:'Je ___ (' + node.main + ') tous les jours.',
    options:null, answer:mainForms[0],
    basis:'主语 je 对应第一人称单数，填入 ' + node.tense + ' 的相应形式 ' + mainForms[0] + '。',
    z8:'专八语法填空常直接给出主语与动词原形，要求写出' + node.tense + '正确变位。',
    distractor:'误填不定式 ' + node.main + ' 或其他人称形式，未随主语变位。',
    userAnswer:'', correct:false, timestamp:null
  });
  ex.push({
    id: idBase + '_fill_2', type:'变位填空', verb:node.irregular, group:irrV.group,
    tense:node.tense, mood:node.mood,
    stem:'Ils ___ (' + node.irregular + ') souvent.',
    options:null, answer:irrForms[5],
    basis:'主语 ils 对应第三人称复数，' + node.irregular + ' 在' + node.tense + '的形式为 ' + irrForms[5] + '。',
    z8:'专八高频考察不规则动词 ' + node.irregular + ' 的第三人称复数形式。',
    distractor:'误用第三人称单数形式，或套用规则动词词尾。',
    userAnswer:'', correct:false, timestamp:null
  });

  // 变位单选 2 题
  const wrong1 = mainForms[1], wrong2 = mainForms[2];
  ex.push({
    id: idBase + '_choice_1', type:'变位单选', verb:node.main, group:mainV.group,
    tense:node.tense, mood:node.mood,
    stem:'Nous ___ (' + node.main + ') ensemble.',
    options:[mainForms[3], wrong1, wrong2, mainForms[5]],
    answer:mainForms[3],
    basis:'主语 nous 对应 nous 人称，正确形式为 ' + mainForms[3] + '。',
    z8:'专八选择题常设置第三人称单复数同音异形干扰项。',
    distractor:'其他选项分别为 tu / il/elle/on / ils/elles 形式，与主语 nous 不符。',
    userAnswer:'', correct:false, timestamp:null
  });
  ex.push({
    id: idBase + '_choice_2', type:'变位单选', verb:node.irregular, group:irrV.group,
    tense:node.tense, mood:node.mood,
    stem:'Elle ___ (' + node.irregular + ') hier.',
    options:[irrForms[2], irrForms[1], irrForms[5], irrForms[0]],
    answer:irrForms[2],
    basis:'主语 elle 对应第三人称单数，' + node.irregular + ' 形式为 ' + irrForms[2] + '。',
    z8:'专八高频考察不规则动词第三人称单数的不规则词干。',
    distractor:'其他选项人称不符，或为易混的复数/第一人称形式。',
    userAnswer:'', correct:false, timestamp:null
  });

  // 变位改错 1 题
  ex.push({
    id: idBase + '_correct_1', type:'变位改错', verb:node.main, group:mainV.group,
    tense:node.tense, mood:node.mood,
    stem:'找出错误并改正：Il ' + mainForms[1] + ' (' + node.main + ').',
    options:null, answer:mainForms[2],
    basis:'主语 il 为第三人称单数，应改为 ' + mainForms[2] + '。',
    z8:'专八改错题常考第三人称单数词尾漏写或误加。',
    distractor:'原句误用第二人称单数 ' + mainForms[1] + '。',
    userAnswer:'', correct:false, timestamp:null
  });

  // 语境判断时态与语式 1 题
  ex.push({
    id: idBase + '_context_1', type:'语境判断时态与语式', verb:node.main, group:mainV.group,
    tense:node.tense, mood:node.mood,
    stem:'根据语境判断句中动词的时态与语式：' + EXAMPLES[node.key][0].fr,
    options:['直陈式 ' + node.tense, '条件式现在时', '虚拟式现在时', '命令式现在时'],
    answer:'直陈式 ' + node.tense,
    basis:'例句使用 ' + node.mood + node.tense + ' 的典型形式与时间标志。',
    z8:'专八阅读与语法题要求根据语境辨识时态与语式，是综合性考点。',
    distractor:'其他选项的语式/时态与句子结构（时间状语、从句引导词）不符。',
    userAnswer:'', correct:false, timestamp:null
  });

  return ex;
}

/* ---------- 8. 构建 conjugationData ---------- */
function buildConjugationData() {
  return NODE_CONFIG.map(cfg => {
    const forms = buildForms(cfg.main, cfg.key);
    const auxRule = cfg.isCompound
      ? '本时态为复合时态，需按助动词规则选择 avoir / être，并做性数配合。' + AUX_RULE_FULL.join(' ')
      : '本时态无需助动词/不适用。复合时态通用助动词规则参见辅助规则入口。' + AUX_RULE_FULL.join(' ');
    return {
      id: cfg.id,
      mood: cfg.mood,
      tense: cfg.tense,
      order: cfg.order,
      isCompound: cfg.isCompound,
      auxiliaryRule: auxRule,
      auxiliaryNeeded: cfg.isCompound,
      groupRules: GROUP_RULES[VERBS[cfg.main].group] + '｜不规则动词：' + GROUP_RULES[3],
      forms: makeFormItems(forms, cfg.key, cfg.main),
      mainVerb: cfg.main,
      irregularVerb: cfg.irregular,
      pronunciationNotes: '动词原形与变位形式统一用 speakFrench(text, rate) 调用 fr-FR 法语语音朗读；慢速跟读使用较低 rate。',
      elisionNotes: 'je 在元音或哑音 h 开头的变位形式前省音为 j\'（如 j\'ai、j\'irai、j\'étais）；命令式与否定句另有省音规则（ne ... pas）。',
      specialNotes: cfg.key === 'passe_simple' ? '简单过去时主要用于书面叙事，口语中多由复合过去时替代。' :
                    cfg.key === 'subjonctif_present' ? '虚拟式用于 wish / doubt / necessity / emotion 等语境，常由 que 引导。' :
                    cfg.key === 'conditionnel_present' ? '条件式现在时词干同简单将来时，词尾同未完成过去时。' :
                    cfg.key === 'imperatif_present' ? '命令式现在时仅有 tu / nous / vous 三个人称有形式。' :
                    cfg.key.indexOf('infinitif') >= 0 || cfg.key.indexOf('participe') >= 0 ? '非人称语式无人称变化，常与助动词或介词搭配使用。' :
                    '注意词尾拼写、省音及性数配合。',
      modelVerbs: buildModelVerbs(cfg.key),
      highFrequencyMarks: HIGHFREQ[cfg.key] || ('专八高频考点：注意' + cfg.mood + cfg.tense + '的词尾与不规则形式。'),
      pitfalls: PITFALLS[cfg.key] || ['注意第三人称单复数词尾差异。','避免词尾漏写。','复合时态注意助动词选择与性数配合。'],
      examples: EXAMPLES[cfg.key].map(e => ({ fr:e.fr, zh:e.zh, intent:e.intent, source:e.source })),
      comparisonLinks: (cfg.key === 'passe_compose' || cfg.key === 'imparfait') ? ['pc_vs_imparfait'] :
                       (cfg.key === 'passe_simple' || cfg.key === 'plus_que_parfait') ? ['ps_vs_pc'] : [],
      exercises: genExercises(cfg),
      learnCompleted: false,
      exercisesUnlocked: false,
      mistakeNodeRef: cfg.id
    };
  });
}

const conjugationData = buildConjugationData();

/* ---------- 9. 数据完整性校验 ---------- */
function validateConjugationData(data) {
  const errors = [];
  const ids = new Set();
  data.forEach(n => {
    if (ids.has(n.id)) errors.push('重复节点 id：' + n.id);
    ids.add(n.id);
    if (!n.forms || n.forms.length !== 6) errors.push(n.id + '：六人称变位表不完整');
    if (!n.modelVerbs || n.modelVerbs.length < 3) errors.push(n.id + '：示范动词不足三组');
    n.modelVerbs.forEach(mv => {
      if (!mv.forms || mv.forms.length !== 6) errors.push(n.id + '/' + mv.name + '：示范动词六人称缺失');
    });
    if (!n.examples || n.examples.length < 2) errors.push(n.id + '：例句不足 2 条');
    if (!n.exercises || n.exercises.length < 6) errors.push(n.id + '：练习不足 6 题');
    if (!n.auxiliaryRule) errors.push(n.id + '：助动词规则缺失');
  });
  NODE_CONFIG.forEach(cfg => {
    if (!ids.has(cfg.id)) errors.push('目录节点在数据中缺失：' + cfg.id);
  });
  return { ok: errors.length === 0, errors: errors };
}

if (typeof window !== 'undefined') {
  window.conjugationData = conjugationData;
  window.validateConjugationData = validateConjugationData;
  window.NODE_CONFIG = NODE_CONFIG;
  window.DR_MRS_VANDERTRAMP = DR_MRS_VANDERTRAMP;
  window.AUX_RULE_FULL = AUX_RULE_FULL;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { conjugationData, validateConjugationData, NODE_CONFIG, DR_MRS_VANDERTRAMP, AUX_RULE_FULL };
}
