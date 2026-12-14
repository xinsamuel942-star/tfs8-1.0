/* ============================================================
 * 法语专八单词专项工作台 v2.0 — 词库数据
 * 字段固定：拼写 / 音标 / 词性 / 中文释义 / 专八真题例句 / 例句解析 /
 *          固定搭配 / 介词搭配 / 短语用法 / 易混辨析 / 专八考察形式
 * 说明：例句均标注为「专八风格例句（非真题原句）」，不冒充真题。
 * storySentence 中的 [[显示形式::wordId]] 用于串词成文时高亮绑定卡片。
 * ============================================================ */

window.FR_GROUPS = [
  {
    id: 'g1',
    name: '分组一 · 文化教育高频词',
    desc: '专八阅读/写作/翻译高频，文化、教育、文学主题',
    theme: '文化',
    words: [
      {
        id: 'g1w01', word: 'abonder', ipa: '/a.bɔ̃.de/', pos: 'v. intr. 不及物动词',
        meaning: '核心义：大量存在，充裕，丰富｜专八常考义：（抽象事物）大量涌现、充斥',
        example: 'Les critiques abondent sur ce sujet depuis la réforme universitaire.',
        exAnalysis: {
          translation: '自大学改革以来，关于这一议题的批评大量涌现。',
          keywords: 'abonder sur（在……方面大量出现）；la réforme universitaire（大学改革）',
          syntax: '主语 Les critiques + 不及物动词 abonder + 介词短语 sur ce sujet + 时间状语 depuis…',
          examPoint: '阅读词汇 / 词义辨析：区分 abonder（数量多）与 affluer（涌入某处）',
          pitfall: 'abonder 为不及物动词，必须借助介词 sur / dans / en，不可直接接宾语'
        },
        fixedColl: 'abonder en qch（富含某物）；les critiques / les exemples abondent（批评/例子大量出现）',
        prepColl: 'abonder sur（在……上大量出现）；abonder dans（在……中充斥）；abonder en（充满、富含）',
        phraseUsage: 'abonder dans le sens de qn（附和某人观点，赞同某人的看法）',
        confusion: {
          semantic: 'abonder 强调"数量充足、大量存在"；affluer 强调"人或信息向某处涌入"',
          collocation: 'abonder en + 名词（富含）；regorger de + 名词（挤满），后者主语多为人/地点',
          register: '书面语，口语常用 être plein de / il y a beaucoup de',
          pos: '不及物动词；形容词为 abondant(e)；名词为 abondance',
          spelling: '注意与 abonnement（订阅）、aborder（着手处理）区分'
        },
        examForms: ['词义辨析', '阅读词汇', '写作替换', '介词搭配'],
        synonyms: [{"word":"affluer","pos":"v. intr.","note":"语义差异：强调人或信息向某处涌入，而非数量充足"},{"word":"regorger","pos":"v. intr.","note":"搭配差异：常用 regorger de，主语多为人或地点"}],
        antonyms: [{"word":"manquer","pos":"v. intr.","note":"核心义：缺乏、不足"},{"word":"tarir","pos":"v. intr.","note":"核心义：枯竭、干涸"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'Dans le débat culturel, les opinions [[abondent::g1w01]] sur la place des humanités.'
      },
      {
        id: 'g1w02', word: 'approfondir', ipa: '/a.pʁɔ.fɔ̃.diʁ/', pos: 'v. tr. 及物动词',
        meaning: '核心义：加深，使深入｜专八常考义：深入研究、探讨（问题/知识）',
        example: 'Il faut approfondir la réflexion sur le rôle de l’éducation dans la société.',
        exAnalysis: {
          translation: '必须深入思考教育在社会中的作用。',
          keywords: 'approfondir la réflexion（深入思考）；le rôle de…（……的作用）',
          syntax: '无人称句式 Il faut + 动词原形 approfondir + 宾语 + sur 介词短语',
          examPoint: '写作替换：用 approfondir 替换 discuter / étudier 以提升语域',
          pitfall: 'approfondir 是及物动词，直接接宾语，不加介词 de（approfondir un sujet）'
        },
        fixedColl: 'approfondir un sujet / une question（深入研究某问题）；approfondir ses connaissances（加深知识）',
        prepColl: '无常见介词搭配（直接接宾语）',
        phraseUsage: 'approfondir le débat（深化辩论）；approfondir la recherche（深化研究）',
        confusion: {
          semantic: 'approfondir 强调"由表及里"；agger（aggerger 无此词）不适用；approcher 是"接近"',
          collocation: 'approfondir un sujet；se spécialiser dans（专攻某领域）为不及物+介词',
          register: '书面语，优于 parler de / regarder',
          pos: '及物动词，代词式 se approfondir 少见；名词 approfondissement',
          spelling: '词根 profond（深的），注意前缀 ap- 双写 p 前的拼写'
        },
        examForms: ['词义辨析', '写作替换', '固定搭配'],
        synonyms: [{"word":"explorer","pos":"v. tr.","note":"语义差异：侧重探索未知领域，不强调由表及里"},{"word":"creuser","pos":"v. tr.","note":"语域差异：更口语化，可指深入钻研"}],
        antonyms: [{"word":"effleurer","pos":"v. tr.","note":"核心义：触及表面、浅尝"},{"word":"survoler","pos":"v. tr.","note":"核心义：粗略浏览、概览"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'Les chercheurs doivent [[approfondir::g1w02]] leur analyse des textes classiques.'
      },
      {
        id: 'g1w03', word: 'assimiler', ipa: '/a.si.mi.le/', pos: 'v. tr. 及物动词',
        meaning: '核心义：吸收，消化｜专八常考义：理解掌握（知识）、同化（文化/移民）',
        example: 'L’étudiant a assimilé les notions essentielles de la littérature française.',
        exAnalysis: {
          translation: '这位学生掌握了法国文学的核心概念。',
          keywords: 'assimiler des notions（掌握概念）；les notions essentielles（核心概念）',
          syntax: '主语 + avoir + 过去分词 assimilé + 直接宾语 + de 限定介词短语',
          examPoint: '阅读词汇 / 翻译选词：assimiler 表"吸收理解"，非"模仿"',
          pitfall: '表"把 A 比作 B"需用 assimiler A à B；表"吸收知识"直接接宾语'
        },
        fixedColl: 'assimiler des connaissances（吸收知识）；assimiler un concept（理解概念）',
        prepColl: 'assimiler A à B（把 A 比作/等同于 B）；s’assimiler à（被同化于）',
        phraseUsage: 'assimiler des idées（消化吸收观点）；être assimilé(e) à（被视作……）',
        confusion: {
          semantic: 'assimiler 强调"吸收并内化"；absorber 多指物理吸收或全神贯注',
          collocation: 'assimiler des connaissances；ingérer（摄入）多用于食物/信息',
          register: '中性偏书面，教育语境高频',
          pos: '及物动词；名词 assimilation；形容词 assimilable',
          spelling: '注意与 assistant（助理）、assister（参加）区分'
        },
        examForms: ['词义辨析', '翻译选词', '阅读词汇'],
        synonyms: [{"word":"absorber","pos":"v. tr.","note":"语义差异：多指物理吸收或全神贯注，语域偏中性"},{"word":"intégrer","pos":"v. tr.","note":"搭配差异：强调纳入整体，常用 intégrer à"}],
        antonyms: [{"word":"rejeter","pos":"v. tr.","note":"核心义：拒绝、排斥"},{"word":"ignorer","pos":"v. tr.","note":"核心义：忽视、不理会"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'Une bonne méthode permet d’[[assimiler::g1w03]] durablement les savoirs acquis.'
      },
      {
        id: 'g1w04', word: 'curieux', ipa: '/ky.ʁjø/', pos: 'adj. 形容词',
        meaning: '核心义：好奇的，求知欲强的｜专八常考义：奇怪的、奇特的（事物）',
        example: 'Un esprit curieux explorait les marchés d’art de la capitale.',
        exAnalysis: {
          translation: '一颗好奇的心探索着首都的艺术市场。',
          keywords: 'un esprit curieux（好奇的头脑）；marché de l’art（艺术市场）',
          syntax: '主语名词短语 + 过去未完成时 explorait + 宾语；形容词 curieux 后置修饰 esprit',
          examPoint: '词义辨析：curieux（好奇/奇特）与 curieuse 阴性的配合',
          pitfall: '形容人用"好奇"，形容事物常译"奇特的"；阴性强变化 curieuse'
        },
        fixedColl: 'un esprit curieux（求知欲强的人）；être curieux de（渴望知道）',
        prepColl: 'curieux de qch（对某事好奇）；curieux de savoir（想知道）',
        phraseUsage: 'curieux hasard（奇妙的巧合）；à titre curieux（出于好奇）',
        confusion: {
          semantic: 'curieux 表"好奇"或"奇特"；étrange 侧重"奇怪反常"',
          collocation: 'curieux de + 名词/动词；intéressé par（对……感兴趣）为不同搭配',
          register: '中性词，可形容人或事物',
          pos: '形容词；副词 curieusement；名词 curiosité',
          spelling: '注意与 curieux / curieuse 性数配合；勿写作 curieus'
        },
        examForms: ['词义辨析', '完形填空', '阅读词汇'],
        synonyms: [{"word":"étrange","pos":"adj.","note":"语义差异：侧重反常怪异，不含求知欲之义"},{"word":"intéressé","pos":"adj.","note":"搭配差异：常用 intéressé par，表示对某事感兴趣"}],
        antonyms: [{"word":"indifférent","pos":"adj.","note":"核心义：漠不关心的"},{"word":"banal","pos":"adj.","note":"核心义：平凡无奇的"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'Son regard [[curieux::g1w04]] découvrait les richesses du patrimoine.'
      },
      {
        id: 'g1w05', word: 'dispenser', ipa: '/dis.pɑ̃.se/', pos: 'v. tr. 及物动词',
        meaning: '核心义：分发，分配｜专八常考义：免除（义务）、给予（建议/教育）',
        example: 'L’université dispense des cours de littérature comparée aux étudiants.',
        exAnalysis: {
          translation: '大学为学生开设比较文学课程。',
          keywords: 'dispenser des cours（授课）；littérature comparée（比较文学）',
          syntax: '主语 + dispense + 直接宾语 des cours + à 间接宾语 aux étudiants',
          examPoint: '介词搭配 / 翻译选词：dispenser des conseils（给出建议）',
          pitfall: '表"免除某人某事"用 dispenser qn de qch；勿与 dépenser（花费）混淆'
        },
        fixedColl: 'dispenser des cours（授课）；dispenser des conseils（给予建议）；dispenser qn de（免除某人）',
        prepColl: 'dispenser qn de qch（免除某人某义务）；se dispenser de（省去、避免）',
        phraseUsage: 'dispenser l’enseignement（提供教学）；être dispensé(e) de（被免除）',
        confusion: {
          semantic: 'dispenser 表"分发/给予/免除"；distribuer 侧重"分发实物"',
          collocation: 'dispenser des cours；dispenser qn de qch；former（培养）为不同语义',
          register: '正式书面语，教育/行政语境常用',
          pos: '及物动词；名词 dispense / dispensation',
          spelling: '注意与 dépenser（花钱）、disperse（分散）区分'
        },
        examForms: ['介词搭配', '词义辨析', '翻译选词'],
        synonyms: [{"word":"distribuer","pos":"v. tr.","note":"语义差异：侧重实物分发，不含免除义务之义"},{"word":"fournir","pos":"v. tr.","note":"搭配差异：常用 fournir qch à qn，强调供给"}],
        antonyms: [{"word":"recevoir","pos":"v. tr.","note":"核心义：收到、接受"},{"word":"retenir","pos":"v. tr.","note":"核心义：扣留、留住"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'Le professeur [[dispense::g1w05]] un enseignement rigoureux et ouvert.'
      },
      {
        id: 'g1w06', word: 'érudit', ipa: '/e.ʁy.di/', pos: 'adj. / n. 形容词或名词',
        meaning: '核心义：博学的（人）｜专八常考义：学者，精通某领域者；学术的',
        example: 'Cet érudit a consacré sa vie à l’étude des manuscrits anciens.',
        exAnalysis: {
          translation: '这位学者毕生致力于古代手稿的研究。',
          keywords: 'consacrer sa vie à（把一生奉献给）；manuscrits anciens（古代手稿）',
          syntax: '主语 + avoir + 过去分词 consacré + 宾语 + à 介词短语',
          examPoint: '阅读词汇：érudit 在人文主题阅读中高频',
          pitfall: '作形容词时阴性为 érudite；作名词指"学者"'
        },
        fixedColl: 'un érudit（一位学者）；une discussion érudite（学术性讨论）',
        prepColl: 'érudit en / dans qch（精通某领域）',
        phraseUsage: 'érudit de formation（科班出身的学者）；un savant érudit（博学的科学家）',
        confusion: {
          semantic: 'érudit 强调"博学、学识深厚"；savant 侧重"精通科学/学术"',
          collocation: 'érudit en droit（精通法律）；spécialiste de（专家）搭配不同',
          register: '褒义书面语，文学评论常用',
          pos: '可作形容词或名词；名词 éruption（爆发）形近但无关',
          spelling: '注意重音符号 é-；阴性 érudite'
        },
        examForms: ['阅读词汇', '词义辨析', '写作替换'],
        synonyms: [{"word":"savant","pos":"adj. / n.","note":"语义差异：更偏向自然科学领域的精通者"},{"word":"lettré","pos":"adj. / n.","note":"语域差异：偏文学书面语，指有学养者"}],
        antonyms: [{"word":"ignorant","pos":"adj. / n.","note":"核心义：无知的（人）"},{"word":"illettré","pos":"adj. / n.","note":"核心义：不识字的（人）"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'L’[[érudit::g1w06]] commentait les œuvres avec une précision remarquable.'
      },
      {
        id: 'g1w07', word: 'éveiller', ipa: '/e.vɛ.je/', pos: 'v. tr. 及物动词',
        meaning: '核心义：唤醒（睡者）｜专八常考义：激发、唤起（兴趣、意识、情感）',
        example: 'Le musée cherche à éveiller la curiosité des jeunes visiteurs.',
        exAnalysis: {
          translation: '博物馆试图激发年轻参观者的好奇心。',
          keywords: 'chercher à（试图）；éveiller la curiosité（激发好奇心）',
          syntax: '主语 + cherche à + 动词原形 éveiller + 直接宾语 + de 限定',
          examPoint: '固定搭配 / 写作替换：éveiller l’intérêt 替换 susciter l’intérêt',
          pitfall: '代词式 s’éveiller 表"醒来/觉醒"；勿混淆及物与代词式'
        },
        fixedColl: 'éveiller la curiosité / l’intérêt / la conscience（激发好奇/兴趣/意识）',
        prepColl: 'éveiller qn à qch（唤起某人对某事的意识）',
        phraseUsage: 'éveiller des soupçons（引起怀疑）；s’éveiller au monde（开始认识世界）',
        confusion: {
          semantic: 'éveiller 侧重"唤醒潜在情感/意识"；susciter 侧重"引发、招致"',
          collocation: 'éveiller l’intérêt；provoquer（引发，多指反应/后果）',
          register: '书面语，教育/文化语境常见',
          pos: '及物动词；代词式 s’éveiller；名词 éveil',
          spelling: '注意与前綴 é- 及词根 veiller（守夜）的拼写'
        },
        examForms: ['固定搭配', '写作替换', '词义辨析'],
        synonyms: [{"word":"susciter","pos":"v. tr.","note":"语义差异：侧重引发、招致反应，常接 intérêt / controverse"},{"word":"réveiller","pos":"v. tr.","note":"语域差异：更口语常用，兼顾「唤醒」本义"}],
        antonyms: [{"word":"endormir","pos":"v. tr.","note":"核心义：使入睡、使麻木"},{"word":"éteindre","pos":"v. tr.","note":"核心义：熄灭、扑灭"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'L’exposition visait à [[éveiller::g1w07]] l’intérêt du public pour l’histoire.'
      },
      {
        id: 'g1w08', word: 'héritage', ipa: '/e.ʁi.taʒ/', pos: 'n. m. 阳性名词',
        meaning: '核心义：遗产（财物）｜专八常考义：文化遗产、传统、传承（抽象）',
        example: 'Ce site figure au patrimoine mondial de l’humanité.',
        exAnalysis: {
          translation: '这一遗址被列入世界人类遗产名录。',
          keywords: 'figure au（被列入）；patrimoine mondial（世界遗产）',
          syntax: '主语 + figure（第三人称单数）+ au（à + le）+ 名词短语',
          examPoint: '阅读词汇：héritage / patrimoine 文化主题高频词',
          pitfall: 'héritage 与 patrimoine 近义但搭配不同；注意介词 au'
        },
        fixedColl: 'un héritage culturel（文化遗产）；laisser un héritage（留下遗产）',
        prepColl: 'héritage de（来自……的遗产）；héritage en faveur de（留给……的遗产）',
        phraseUsage: 'recueillir l’héritage（继承遗产）；héritage historique（历史遗产）',
        confusion: {
          semantic: 'héritage 可指具体财物或抽象文化传承；patrimoine 更强调"公共/国家遗产"',
          collocation: 'héritage culturel；patrimoine mondial（固定搭配，不用 héritage）',
          register: '中性偏书面',
          pos: '阳性名词；阴性 héritière（女继承人）',
          spelling: '注意 -age 结尾与 héritier（继承人）区分'
        },
        examForms: ['阅读词汇', '词义辨析', '翻译选词'],
        synonyms: [{"word":"patrimoine","pos":"n. m.","note":"搭配差异：公共/国家遗产常用 patrimoine mondial"},{"word":"tradition","pos":"n. f.","note":"语义差异：侧重代代相传的习俗，不指财物遗产"}],
        antonyms: [{"word":"rupture","pos":"n. f.","note":"核心义：断裂、中断"},{"word":"nouveauté","pos":"n. f.","note":"核心义：新事物、新奇"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'La ville protège son [[héritage::g1w08]] architectural avec vigilance.'
      },
      {
        id: 'g1w09', word: 'inexorable', ipa: '/i.nɛ.ɡzɔ.ʁabl/', pos: 'adj. 形容词',
        meaning: '核心义：不可阻挡的，不可避免的｜专八常考义：无情的、不可改变的（进程/命运）',
        example: 'Le déclin de cette langue suit une progression inexorable.',
        exAnalysis: {
          translation: '这门语言的衰落正以一种不可阻挡的态势推进。',
          keywords: 'suivre une progression（呈……发展）；inexorable（不可阻挡的）',
          syntax: '主语 + suit + 宾语 + 形容词后置修饰 progression',
          examPoint: '词义辨析：inexorable（不可阻挡）与 inéluctable（不可避免）近义',
          pitfall: '阴性形式 inexorable（阴阳同形，因以 -able 结尾）；副词 inexorablement'
        },
        fixedColl: 'une progression inexorable（不可阻挡的推进）；une loi inexorable（无情的法则）',
        prepColl: '无常见介词搭配',
        phraseUsage: 'avec une inexorable logique（以不可阻挡的逻辑）；être inexorable（冷酷无情）',
        confusion: {
          semantic: 'inexorable 强调"无法阻止、冷酷"；inéluctable 强调"注定发生、不可避免"',
          collocation: 'une lutte inexorable；inévitable（不可避免的）更口语化',
          register: '书面语，论证/评论色彩强',
          pos: '形容词，阴阳同形；副词 inexorablement',
          spelling: '注意 in- 否定前缀与 -able 后缀；勿写作 inexorible'
        },
        examForms: ['词义辨析', '阅读词汇', '写作替换'],
        synonyms: [{"word":"inéluctable","pos":"adj.","note":"语义差异：强调注定发生、不可避免"},{"word":"inévitable","pos":"adj.","note":"语域差异：更常用，语气略弱于 inexorable"}],
        antonyms: [{"word":"évitable","pos":"adj.","note":"核心义：可以避免的"},{"word":"incertain","pos":"adj.","note":"核心义：不确定的"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'Le temps exerce une [[inexorable::g1w09]] influence sur la mémoire collective.'
      },
      {
        id: 'g1w10', word: 'préjugé', ipa: '/pʁe.ʒy.ʒe/', pos: 'n. m. 阳性名词',
        meaning: '核心义：偏见，成见｜专八常考义：（未经检验的）先入之见，预判',
        example: 'L’éducation doit combattre les préjugés liés au genre.',
        exAnalysis: {
          translation: '教育应当消除与性别相关的偏见。',
          keywords: 'combattre les préjugés（消除偏见）；liés au genre（与性别相关的）',
          syntax: '主语 + doit + 动词原形 combattre + 宾语 + 过去分词短语作后置定语',
          examPoint: '阅读词汇 / 写作：社会议题高频词',
          pitfall: '注意介词 lié à（与……相关）的配合；复数 préjugés'
        },
        fixedColl: 'un préjugé défavorable（不利的成见）；combattre / nourrir des préjugés（消除/滋长偏见）',
        prepColl: 'préjugé à l’égard de（对……的偏见）；préjugé contre（针对……的偏见）',
        phraseUsage: 'sans préjugé（不带成见）；à préjugé（有偏见地）',
        confusion: {
          semantic: 'préjugé 指"先入为主的成见"；prévention 指"预防"或"偏见"但语义更广',
          collocation: 'préjugé contre / en faveur de；偏见对象用 à l’égard de',
          register: '书面语，社会学/评论语境常用',
          pos: '阳性名词；动词 préjuger（预判）',
          spelling: '注意重音 é- 与 -jugé 拼写'
        },
        examForms: ['阅读词汇', '词义辨析', '写作替换'],
        synonyms: [{"word":"prévention","pos":"n. f.","note":"语义差异：多指预防，作「偏见」时语义更宽泛"},{"word":"partialité","pos":"n. f.","note":"语域差异：偏正式，强调片面偏袒"}],
        antonyms: [{"word":"objectivité","pos":"n. f.","note":"核心义：客观性"},{"word":"impartialité","pos":"n. f.","note":"核心义：公正、不偏不倚"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'La société doit déconstruire ses [[préjugé::g1w10|préjugés]] culturels.'
      },
      {
        id: 'g1w11', word: 'subsister', ipa: '/syp.sis.te/', pos: 'v. intr. 不及物动词',
        meaning: '核心义：继续存在，存续｜专八常考义：（勉强）维持生存，仍然存在',
        example: 'Une partie de cette tradition subsiste encore dans les campagnes.',
        exAnalysis: {
          translation: '这一传统的一部分仍在乡村地区存续。',
          keywords: 'subsister（继续存在）；dans les campagnes（在乡村）',
          syntax: '主语 + subsiste + 状语 encore + 介词短语 dans les campagnes',
          examPoint: '词义辨析：subsister（存续）与 résister（抵抗/耐久）区分',
          pitfall: 'subsister 不及物，不接直接宾语；表"维持生计"常用 subsister de qch'
        },
        fixedColl: 'subsister encore（依然存在）；ne pouvoir subsister（无法维持）',
        prepColl: 'subsister de（靠……维持生计）；subsister à（经受住，较少用）',
        phraseUsage: 'subsister dans la mémoire（留在记忆中）；faire subsister（使存续）',
        confusion: {
          semantic: 'subsister 强调"仍然存在/勉强维持"；survivre 强调"幸存于某事件之后"',
          collocation: 'subsister de qch；persister dans（坚持于）搭配不同',
          register: '书面语',
          pos: '不及物动词；名词 subsistance（生计）',
          spelling: '注意 double s 及 -ister 结尾'
        },
        examForms: ['词义辨析', '阅读词汇', '完形填空'],
        synonyms: [{"word":"persister","pos":"v. intr.","note":"语义差异：强调坚持持续存在，常接 dans"},{"word":"survivre","pos":"v. intr.","note":"搭配差异：常用 survivre à，指幸存于某事件之后"}],
        antonyms: [{"word":"disparaître","pos":"v. intr.","note":"核心义：消失、不复存在"},{"word":"périr","pos":"v. intr.","note":"核心义：灭亡、死亡"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'Cette coutume ancienne [[subsiste::g1w11]] dans la vie quotidienne.'
      },
      {
        id: 'g1w12', word: 'transmettre', ipa: '/tʁɑ̃s.mɛtʁ/', pos: 'v. tr. 及物动词',
        meaning: '核心义：传递，传送｜专八常考义：传承（知识/传统）、传播（信息）',
        example: 'Les parents transmettent à leurs enfants le goût de la lecture.',
        exAnalysis: {
          translation: '父母把阅读的乐趣传递给孩子。',
          keywords: 'transmettre à（传递给）；le goût de la lecture（阅读的乐趣）',
          syntax: '主语 + transmettent + à 间接宾语 + 直接宾语；注意双宾语结构',
          examPoint: '介词搭配 / 翻译：transmettre un savoir（传授知识）',
          pitfall: 'transmettre qch à qn；被动式 être transmis(e) à'
        },
        fixedColl: 'transmettre un savoir（传授知识）；transmettre des valeurs（传递价值观）',
        prepColl: 'transmettre qch à qn（把某物传给某人）；se transmettre de（在……间传递）',
        phraseUsage: 'transmettre le flambeau（传递火炬/接力）；transmettre une information（传递信息）',
        confusion: {
          semantic: 'transmettre 强调"代际/人际传递"；diffuser 强调"广泛传播"',
          collocation: 'transmettre qch à qn；communiquer qch à qn（告知）',
          register: '中性词，教育/文化高频',
          pos: '及物动词；名词 transmission；形容词 transmissible',
          spelling: '注意 trans- 前缀与 -mettre（如 mettre）的拼写'
        },
        examForms: ['介词搭配', '翻译选词', '阅读词汇'],
        synonyms: [{"word":"diffuser","pos":"v. tr.","note":"语义差异：强调广泛传播，不强调代际传递"},{"word":"communiquer","pos":"v. tr.","note":"搭配差异：常用 communiquer qch à qn，侧重告知"}],
        antonyms: [{"word":"recevoir","pos":"v. tr.","note":"核心义：接收、收到"},{"word":"retenir","pos":"v. tr.","note":"核心义：保留、扣留"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'Les anciens [[transmettent::g1w12]] aux jeunes le goût des lettres.'
      },
      {
        id: 'g1w13', word: 'vouer', ipa: '/vwe/', pos: 'v. tr. 及物动词',
        meaning: '核心义：奉献，献身｜专八常考义：致力于（事业）、pour 表达强烈情感',
        example: 'Elle s’est vouée à la défense des langues minoritaires.',
        exAnalysis: {
          translation: '她致力于保护少数民族语言。',
          keywords: 'se vouer à（献身于）；les langues minoritaires（少数民族语言）',
          syntax: '主语 + s’est（代词式过去时）+ vouée + à 介词短语；过去分词配合',
          examPoint: '代词式动词配合 / 固定搭配：se vouer à',
          pitfall: 'se vouer à 中过去分词与主语配合（vouée）；动词原形 vouer 较书面'
        },
        fixedColl: 'se vouer à（献身于）；vouer une attention à（给予关注）',
        prepColl: 'se vouer à qch（致力于某事）；vouer qn à（使某人注定……）',
        phraseUsage: 'vouer un culte à（崇拜）；être voué(e) à（被注定/奉献于）',
        confusion: {
          semantic: 'vouer 强调"郑重奉献/注定"；consacrer 强调"投入时间精力"',
          collocation: 'se vouer à；se consacrer à（更常用，语义相近）',
          register: '庄重书面语',
          pos: '及物动词，常用于代词式 se vouer；名词 vocation（天职）',
          spelling: '拼写简单，注意与 vouer / voter（投票）区分'
        },
        examForms: ['固定搭配', '写作替换', '词义辨析'],
        synonyms: [{"word":"consacrer","pos":"v. tr.","note":"语义差异：强调投入时间精力，常用 se consacrer à"},{"word":"dédier","pos":"v. tr.","note":"语域差异：更庄重，常用于献身事业或题献"}],
        antonyms: [{"word":"détourner","pos":"v. tr.","note":"核心义：转移、使偏离"},{"word":"abandonner","pos":"v. tr.","note":"核心义：放弃、抛弃"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'De nombreux enseignants se [[vouent::g1w13]] à la transmission du savoir.'
      },
      {
        id: 'g1w14', word: 'éloquent', ipa: '/e.lɔ.kɑ̃/', pos: 'adj. 形容词',
        meaning: '核心义：雄辩的，有说服力的｜专八常考义： eloquent 表达（语言/目光/沉默）富有表现力',
        example: 'Son discours éloquent a convaincu l’assemblée.',
        exAnalysis: {
          translation: '他雄辩的演说说服了全体听众。',
          keywords: 'discours éloquent（雄辩的演说）；convaincre（说服）',
          syntax: '主语 + avoir + 过去分词 convaincu + 宾语；形容词 éloquent 前置修饰 discours',
          examPoint: '词义辨析：éloquent（雄辩的）与 élocution（措辞）区分',
          pitfall: '阴性 éloquente；副词 éloquemment'
        },
        fixedColl: 'un discours éloquent（雄辩的讲话）；une preuve éloquente（有力的证据）',
        prepColl: '无常见介词搭配',
        phraseUsage: 'éloquent silence（意味深长的沉默）；parler éloquent（说得有理有据）',
        confusion: {
          semantic: 'éloquent 强调"口才好、有说服力"；persuasif 强调"能说服人"',
          collocation: 'un plaidoyer éloquent；éloquent sur（在……上健谈）',
          register: '褒义书面语',
          pos: '形容词；名词 éloquence；副词 éloquemment',
          spelling: '注意 -quent 结尾与 éloquent / éloigné（遥远的）区分'
        },
        examForms: ['写作替换', '词义辨析', '阅读词汇'],
        synonyms: [{"word":"persuasif","pos":"adj.","note":"语义差异：侧重能说服人，不强调口才华美"},{"word":"volubile","pos":"adj.","note":"语域差异：偏口语，可略带贬义，指健谈"}],
        antonyms: [{"word":"muet","pos":"adj.","note":"核心义：沉默的、哑的"},{"word":"maladroit","pos":"adj.","note":"核心义：笨拙的、不得体的"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'Son plaidoyer [[éloquent::g1w14]] a marqué les esprits.'
      },
      {
        id: 'g1w15', word: 'concevoir', ipa: '/kɔ̃.sə.vwaʁ/', pos: 'v. tr. 及物动词',
        meaning: '核心义：构想，设计｜专八常考义：理解、想象、怀有（想法/感情）',
        example: 'Il est difficile de concevoir une éducation sans culture.',
        exAnalysis: {
          translation: '很难想象一种没有文化的教育。',
          keywords: 'Il est difficile de（很难……）；concevoir（想象/设想）',
          syntax: '无人称句式 Il est + 形容词 + de + 动词原形 + 宾语',
          examPoint: '写作替换 / 句型：Il est difficile de concevoir…',
          pitfall: 'concevoir 直接接宾语；concevoir que + 从句；勿与 concevoir 的被动 confus 混淆'
        },
        fixedColl: 'concevoir un projet（构想计划）；concevoir une idée（形成想法）',
        prepColl: 'concevoir de（构想出，较少用）；concevoir que（认为/想象……）',
        phraseUsage: 'concevoir l’avenir（设想未来）；mal concevoir（误解）',
        confusion: {
          semantic: 'concevoir 强调"在脑中形成/设计"；imaginer 更侧重"想象画面"',
          collocation: 'concevoir un projet；élaborer（精心制定）语义更具体',
          register: '书面语',
          pos: '及物动词；名词 conception / concept',
          spelling: '注意 con- 前缀与 -cevoir（如 recevoir）拼写'
        },
        examForms: ['写作替换', '词义辨析', '翻译选词'],
        synonyms: [{"word":"imaginer","pos":"v. tr.","note":"语义差异：更侧重在脑中形成画面"},{"word":"élaborer","pos":"v. tr.","note":"语域差异：强调精心制定，常接 projet / plan"}],
        antonyms: [{"word":"ignorer","pos":"v. tr.","note":"核心义：无视、不知道"},{"word":"négliger","pos":"v. tr.","note":"核心义：忽视、疏于"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'On ne peut [[concevoir::g1w15]] l’enseignement sans esprit critique.'
      },
      {
        id: 'g1w16', word: 'perspicace', ipa: '/pɛʁ.spi.kas/', pos: 'adj. 形容词',
        meaning: '核心义：敏锐的，洞察力强的｜专八常考义：（观察/分析）深刻独到的',
        example: 'Son analyse perspicace a révélé les enjeux cachés du texte.',
        exAnalysis: {
          translation: '他敏锐的分析揭示了文本中隐藏的利害关系。',
          keywords: 'analyse perspicace（敏锐的分析）；les enjeux cachés（隐藏的利害关系）',
          syntax: '主语 + avoir + 过去分词 révélé + 宾语；形容词后置修饰 analyse',
          examPoint: '阅读词汇：文学评论高频形容词',
          pitfall: '阴阳同形（以 -able/-ace 结尾的形容词多同形）；副词 perspicacement'
        },
        fixedColl: 'un esprit perspicace（敏锐的头脑）；une remarque perspicace（独到的见解）',
        prepColl: '无常见介词搭配',
        phraseUsage: ' perspicace en affaires（商业眼光敏锐）；regard perspicace（锐利的目光）',
        confusion: {
          semantic: 'perspicace 强调"洞察本质"；clairvoyant 强调"有预见性"',
          collocation: 'une observation perspicace；acéré(e)（尖锐的）搭配不同',
          register: '褒义书面语',
          pos: '形容词；名词 perspicacité',
          spelling: '注意 per- 前缀与 -spicace；勿写作 perspicase'
        },
        examForms: ['阅读词汇', '词义辨析', '写作替换'],
        synonyms: [{"word":"clairvoyant","pos":"adj.","note":"语义差异：更强调预见性与洞察先机"},{"word":"acéré","pos":"adj.","note":"搭配差异：多搭配 regard / esprit，指锐利"}],
        antonyms: [{"word":"naïf","pos":"adj.","note":"核心义：天真的、轻信的"},{"word":"aveugle","pos":"adj.","note":"核心义：盲目的、看不见的"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'Sa lecture [[perspicace::g1w16]] éclaire les intentions de l’auteur.'
      },
      {
        id: 'g1w17', word: 'didactique', ipa: '/di.dak.tik/', pos: 'adj. 形容词',
        meaning: '核心义：教学的，教导的｜专八常考义：说教的（略带贬义）、有教育意义的',
        example: 'Le roman adopte un ton didactique pour transmettre des valeurs.',
        exAnalysis: {
          translation: '这部小说采用说教的语调来传递价值观。',
          keywords: 'adopter un ton（采用语调）；transmettre des valeurs（传递价值观）',
          syntax: '主语 + adopte + 宾语 + pour + 动词原形（目的状语）',
          examPoint: '词义辨析：didactique（教学/说教）与 pédagogique（教育学的）区分',
          pitfall: 'didactique 可褒可贬，需依语境判断；名词 didactique（教学法）'
        },
        fixedColl: 'un ton didactique（说教的口吻）；une œuvre didactique（有教育意义的作品）',
        prepColl: '无常见介词搭配',
        phraseUsage: 'visée didactique（教学意图）；à visée didactique（以教学为目的）',
        confusion: {
          semantic: 'didactique 侧重"传授知识/说教"；pédagogique 侧重"教学方法"',
          collocation: 'un texte didactique；instructif（有教益的）语义偏褒义',
          register: '书面语，文学/教育评论常用',
          pos: '形容词；名词 didactique / didacticien',
          spelling: '注意 -tique 结尾；与 didacte（无此常用词）区分'
        },
        examForms: ['词义辨析', '阅读词汇', '完形填空'],
        synonyms: [{"word":"pédagogique","pos":"adj.","note":"语义差异：侧重教学方法与教育理念"},{"word":"instructif","pos":"adj.","note":"语域差异：偏褒义，强调有教益"}],
        antonyms: [{"word":"récréatif","pos":"adj.","note":"核心义：娱乐性的、消遣的"},{"word":"superficiel","pos":"adj.","note":"核心义：肤浅的、表面的"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'Le récit mêle plaisir de lire et visée [[didactique::g1w17]].'
      },
      {
        id: 'g1w18', word: 'épanouir', ipa: '/e.pa.nwiʁ/', pos: 'v. tr. / pron. 及物或代词式动词',
        meaning: '核心义：使绽放，使繁荣｜专八常考义：s’épanouir（充分发展、茁壮成长、绽放）',
        example: 'L’enfant s’épanouit dans un environnement bienveillant.',
        exAnalysis: {
          translation: '孩子在充满善意的环境中茁壮成长。',
          keywords: 's’épanouir（茁壮成长/绽放）；un environnement bienveillant（友善的环境）',
          syntax: '主语 + 代词式动词 s’épanouit + 介词短语 dans…',
          examPoint: '代词式动词 / 写作替换：s’épanouir 替换 se développer',
          pitfall: '常用代词式 s’épanouir；及物 épanouir qch 较少见'
        },
        fixedColl: 's’épanouir（充分发展/绽放）；épanouir son talent（施展才华）',
        prepColl: 's’épanouir dans（在……中成长）；s’épanouir en（在……方面发展）',
        phraseUsage: 'pleinement s’épanouir（充分发展）；une personnalité épanouie（成熟自信的人）',
        confusion: {
          semantic: 's’épanouir 强调"充分、健康地发展"；se développer 更中性',
          collocation: 's’épanouir dans un milieu；fleuri（开花的）为形容词',
          register: '褒义书面语',
          pos: '及物动词/代词式；名词 épanouissement；形容词 épanoui(e)',
          spelling: '注意 -ouir 结尾（与 épanouissement 拼写一致）'
        },
        examForms: ['固定搭配', '写作替换', '词义辨析'],
        synonyms: [{"word":"fleurir","pos":"v. intr.","note":"语义差异：本义为开花，引申为繁荣兴盛"},{"word":"se développer","pos":"v. pron.","note":"语域差异：中性常用，不强调充分绽放"}],
        antonyms: [{"word":"se faner","pos":"v. pron.","note":"核心义：凋谢、枯萎"},{"word":"dépérir","pos":"v. intr.","note":"核心义：衰弱、日渐枯萎"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'Chaque élève peut s’[[épanouir::g1w18]] dans la diversité des savoirs.'
      }
    ]
  },
  {
    id: 'g2',
    name: '分组二 · 社会环境高频词',
    desc: '专八阅读/翻译高频，社会、环境、科技主题',
    theme: '环境',
    words: [
      {
        id: 'g2w01', word: 'précarité', ipa: '/pʁe.ka.ʁi.te/', pos: 'n. f. 阴性名词',
        meaning: '核心义：不稳定，脆弱｜专八常考义：（社会）贫困化、就业不稳定状态',
        example: 'La précarité de l’emploi inquiète les jeunes diplômés.',
        exAnalysis: {
          translation: '就业的不稳定让刚毕业的年轻人忧心。',
          keywords: 'la précarité de l’emploi（就业不稳定）；inquiéter（使担忧）',
          syntax: '主语 + inquiète + 宾语；名词短语作主语',
          examPoint: '阅读词汇：社会议题高频词',
          pitfall: '阴性名词；形容词为 précaire'
        },
        fixedColl: 'la précarité de l’emploi（就业不稳定）；vivre dans la précarité（生活不稳定）',
        prepColl: 'précarité de（……的不稳定）；précarité dans（在……方面的脆弱）',
        phraseUsage: 'sortir de la précarité（摆脱不稳定）；contrat précaire（短期合同）',
        confusion: {
          semantic: 'précarité 强调"不稳定/缺乏保障"；pauvreté 强调"贫穷"',
          collocation: 'précarité de l’emploi；précarité sociale（社会脆弱性）',
          register: '社会学书面语',
          pos: '阴性名词；形容词 précaire；副词 précairement',
          spelling: '注意重音 é- 与 -ité 后缀'
        },
        examForms: ['阅读词汇', '词义辨析', '翻译选词'],
        synonyms: [{"word":"instabilité","pos":"n. f.","note":"语义差异：侧重不稳定状态，语域中性"},{"word":"fragilité","pos":"n. f.","note":"语域差异：偏书面，强调脆弱易损"}],
        antonyms: [{"word":"stabilité","pos":"n. f.","note":"核心义：稳定"},{"word":"sécurité","pos":"n. f.","note":"核心义：安全、保障"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'La [[précarité::g2w01]] de l’emploi pèse sur les jeunes générations.'
      },
      {
        id: 'g2w02', word: 'érosion', ipa: '/e.ʁɔ.zjɔ̃/', pos: 'n. f. 阴性名词',
        meaning: '核心义：侵蚀，腐蚀｜专八常考义：（环境）水土流失、（抽象）逐渐削弱',
        example: 'L’érosion des sols menace la biodiversité de la région.',
        exAnalysis: {
          translation: '土壤侵蚀威胁着该地区的生物多样性。',
          keywords: 'l’érosion des sols（土壤侵蚀）；menacer（威胁）',
          syntax: '主语 + menace + 宾语；des = de + les',
          examPoint: '阅读词汇 / 翻译：环境主题高频词',
          pitfall: '阴性名词；动词为 éroder；注意 l’ 省音'
        },
        fixedColl: 'l’érosion des sols（土壤侵蚀）；l’érosion côtière（海岸侵蚀）',
        prepColl: 'érosion de（……的侵蚀/削弱）；érosion par（被……侵蚀）',
        phraseUsage: 'érosion de la biodiversité（生物多样性丧失）；érosion du pouvoir d’achat（购买力下降）',
        confusion: {
          semantic: 'érosion 强调"逐渐侵蚀/削弱"；destruction 强调"彻底破坏"',
          collocation: 'érosion des sols；érosion de la confiance（信任流失）',
          register: '书面语，环境/经济评论常用',
          pos: '阴性名词；动词 éroder；形容词 érosif/érosive',
          spelling: '注意重音 é- 与 -sion 结尾'
        },
        examForms: ['阅读词汇', '翻译选词', '词义辨析'],
        synonyms: [{"word":"corrosion","pos":"n. f.","note":"语义差异：多指化学腐蚀，环境语境可通用"},{"word":"usure","pos":"n. f.","note":"语域差异：强调长期磨损消耗"}],
        antonyms: [{"word":"préservation","pos":"n. f.","note":"核心义：保护、保存"},{"word":"accumulation","pos":"n. f.","note":"核心义：积累、堆积"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'L’[[érosion::g2w02]] des sols inquiète les scientifiques.'
      },
      {
        id: 'g2w03', word: 'pérenne', ipa: '/pe.ʁɛn/', pos: 'adj. 形容词',
        meaning: '核心义：多年生的（植物）｜专八常考义：持久的、可持续的（政策/发展）',
        example: 'Le développement pérenne exige une volonté politique durable.',
        exAnalysis: {
          translation: '可持续的发展需要持久的政治意愿。',
          keywords: 'développement pérenne（可持续发展）；une volonté durable（持久的意愿）',
          syntax: '主语 + exige + 宾语；形容词 pérenne 后置修饰 développement',
          examPoint: '写作替换：pérenne 替换 durable / soutenable',
          pitfall: '阴阳同形（以 -enne 结尾但为形容词）；近义 durable 更常用'
        },
        fixedColl: 'un développement pérenne（可持续发展）；une solution pérenne（长久之计）',
        prepColl: '无常见介词搭配',
        phraseUsage: 'à long terme（长期，近义短语）；pérenne dans le temps（经得起时间考验）',
        confusion: {
          semantic: 'pérenne 强调"长期持续/经得起时间"；durable 强调"耐久/可持续"',
          collocation: 'développement pérenne / durable；soutenable（可支撑的）',
          register: '书面语，政策/环境语境',
          pos: '形容词，阴阳同形；名词 pérennité',
          spelling: '注意重音 é- 与双 n；与 pérenne（多年生植物）同源'
        },
        examForms: ['写作替换', '词义辨析', '阅读词汇'],
        synonyms: [{"word":"durable","pos":"adj.","note":"语义差异：强调耐久与可持续，使用频率更高"},{"word":"soutenable","pos":"adj.","note":"语域差异：政策语境常用，强调可支撑"}],
        antonyms: [{"word":"temporaire","pos":"adj.","note":"核心义：临时的"},{"word":"éphémère","pos":"adj.","note":"核心义：短暂的、转瞬即逝的"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'Seule une approche [[pérenne::g2w03]] protégera les ressources.'
      },
      {
        id: 'g2w04', word: 'engendrer', ipa: '/ɑ̃.ʒɑ̃.dʁe/', pos: 'v. tr. 及物动词',
        meaning: '核心义：产生，引起（后果）｜专八常考义：招致、导致（多为负面结果）',
        example: 'La déforestation engendre de graves conséquences écologiques.',
        exAnalysis: {
          translation: '森林砍伐造成严重的生态后果。',
          keywords: 'engendrer des conséquences（造成后果）；grave（严重的）',
          syntax: '主语 + engendre + 直接宾语 + 形容词后置修饰',
          examPoint: '写作替换 / 翻译：engendrer 替换 causer / produire',
          pitfall: '及物动词直接接宾语；多用于负面后果，positive 语境慎用'
        },
        fixedColl: 'engendrer des conséquences（造成后果）；engendrer des problèmes（引发问题）',
        prepColl: '无常见介词搭配（直接接宾语）',
        phraseUsage: 'engendrer des effets en chaîne（引发连锁反应）；s’engendrer（自我产生，少见）',
        confusion: {
          semantic: 'engendrer 强调"由某因产生某果"（常负面）；provoquer 强调"引发反应"',
          collocation: 'engendrer des conséquences；entraîner（导致）更中性常用',
          register: '书面语',
          pos: '及物动词；名词 engendrement',
          spelling: '注意 en- 前缀与 -gendrer；勿写作 engendrer 漏 g'
        },
        examForms: ['写作替换', '翻译选词', '词义辨析'],
        synonyms: [{"word":"entraîner","pos":"v. tr.","note":"语义差异：中性常用，导致后果"},{"word":"provoquer","pos":"v. tr.","note":"语域差异：强调引发反应，常接负面结果"}],
        antonyms: [{"word":"empêcher","pos":"v. tr.","note":"核心义：阻止、妨碍"},{"word":"prévenir","pos":"v. tr.","note":"核心义：预防、防止"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'Le gaspillage [[engendre::g2w04]] des effets en chaîne.'
      },
      {
        id: 'g2w05', word: 'atténuer', ipa: '/a.te.nɥe/', pos: 'v. tr. 及物动词',
        meaning: '核心义：减轻，缓和｜专八常考义：减弱（影响/痛苦/光泽）',
        example: 'Des mesures ont été prises pour atténuer les effets de la sécheresse.',
        exAnalysis: {
          translation: '已采取措施减轻干旱的影响。',
          keywords: 'prendre des mesures（采取措施）；atténuer les effets（减轻影响）',
          syntax: '被动语态 avez été prises + pour + 动词原形（目的状语）',
          examPoint: '翻译选词 / 写作：atténuer 替换 réduire / adoucir',
          pitfall: '及物动词；代词式 s’atténuer 表"减弱、变淡"'
        },
        fixedColl: 'atténuer les effets（减轻影响）；atténuer la douleur（缓解疼痛）',
        prepColl: '无常见介词搭配（直接接宾语）',
        phraseUsage: 'atténuer les écarts（缩小差距）；s’atténuer avec le temps（随时间减弱）',
        confusion: {
          semantic: 'atténuer 强调"使程度降低"；alléger 强调"减轻负担"',
          collocation: 'atténuer les effets；mitiger（缓和，较正式）',
          register: '书面语',
          pos: '及物动词；名词 atténuation',
          spelling: '注意 -nuer 拼写（ue 后接 e）与重音'
        },
        examForms: ['翻译选词', '写作替换', '词义辨析'],
        synonyms: [{"word":"mitiger","pos":"v. tr.","note":"语域差异：正式书面语，与 atténuer 近义"},{"word":"adoucir","pos":"v. tr.","note":"语义差异：侧重使柔和、缓和，也可指味道"}],
        antonyms: [{"word":"aggraver","pos":"v. tr.","note":"核心义：使恶化、加重"},{"word":"renforcer","pos":"v. tr.","note":"核心义：加强、增强"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'Les politiques publiques visent à [[atténuer::g2w05]] les inégalités.'
      },
      {
        id: 'g2w06', word: 'préserver', ipa: '/pʁe.zɛʁ.ve/', pos: 'v. tr. 及物动词',
        meaning: '核心义：保护，保存｜专八常考义：维护（资源/环境/权利）使其不受损害',
        example: 'Il faut préserver les ressources naturelles pour les générations futures.',
        exAnalysis: {
          translation: '必须为子孙后代保护自然资源。',
          keywords: 'préserver les ressources（保护资源）；les générations futures（后代）',
          syntax: '无人称句式 Il faut + 动词原形 + 宾语 + pour + 间接对象',
          examPoint: '写作替换 / 翻译：préserver 替换 protéger / sauvegarder',
          pitfall: '及物动词；代词式 se préserver（保护自己/保持）'
        },
        fixedColl: 'préserver l’environnement（保护环境）；préserver la biodiversité（保护生物多样性）',
        prepColl: 'préserver qch de（保护某物免受……）；se préserver de（避免/保护自己不受）',
        phraseUsage: 'préserver les acquis（保住成果）；préserver l’équilibre（维持平衡）',
        confusion: {
          semantic: 'préserver 强调"保全使之不受损"；protéger 强调"防御保护"',
          collocation: 'préserver de；conserver（保存）侧重"保持状态"',
          register: '书面语，环境/政策高频',
          pos: '及物动词；名词 préservation',
          spelling: '注意重音 é- 与 -server 拼写'
        },
        examForms: ['写作替换', '翻译选词', '介词搭配'],
        synonyms: [{"word":"protéger","pos":"v. tr.","note":"语义差异：侧重防御性保护，使用更广"},{"word":"sauvegarder","pos":"v. tr.","note":"语域差异：强调保全，常用于权利与遗产"}],
        antonyms: [{"word":"détruire","pos":"v. tr.","note":"核心义：破坏、摧毁"},{"word":"compromettre","pos":"v. tr.","note":"核心义：损害、危及"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'Nous devons [[préserver::g2w06]] la biodiversité pour demain.'
      },
      {
        id: 'g2w07', word: 'dégradation', ipa: '/de.ɡʁa.da.sjɔ̃/', pos: 'n. f. 阴性名词',
        meaning: '核心义：降级，退化｜专八常考义：（环境）恶化、（形象/关系）受损',
        example: 'La dégradation de la qualité de l’air préoccupe les habitants.',
        exAnalysis: {
          translation: '空气质量的恶化令居民担忧。',
          keywords: 'la dégradation de（……的恶化）；préoccuper（使担忧）',
          syntax: '主语 + préoccupe + 宾语；de 表所属',
          examPoint: '阅读词汇：环境主题高频词',
          pitfall: '阴性名词；动词 dégrader；代词式 se dégrader'
        },
        fixedColl: 'la dégradation de l’environnement（环境恶化）；la dégradation des services（服务退化）',
        prepColl: 'dégradation de（……的恶化）；dégradation dans（在……方面的退化）',
        phraseUsage: 'en dégradation（处于恶化中）；dégradation accélérée（加速恶化）',
        confusion: {
          semantic: 'dégradation 强调"由好变坏的渐进过程"；détérioration 近义，更强调"损坏"',
          collocation: 'dégradation de la qualité；altération（改变/变质）',
          register: '书面语',
          pos: '阴性名词；动词 dégrader；形容词 dégradé(e)',
          spelling: '注意重音 é- 与 -tion 结尾'
        },
        examForms: ['阅读词汇', '翻译选词', '词义辨析'],
        synonyms: [{"word":"détérioration","pos":"n. f.","note":"语义差异：更强调实物损坏或状况变坏"},{"word":"altération","pos":"n. f.","note":"语域差异：偏正式，指性质改变或变质"}],
        antonyms: [{"word":"amélioration","pos":"n. f.","note":"核心义：改善、好转"},{"word":"restauration","pos":"n. f.","note":"核心义：修复、恢复"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'La [[dégradation::g2w07]] du climat exige une action urgente.'
      },
      {
        id: 'g2w08', word: 'innover', ipa: '/i.nɔ.ve/', pos: 'v. intr. 不及物动词',
        meaning: '核心义：创新，革新｜专八常考义：引入新理念/新方法',
        example: 'Les entreprises doivent innover pour rester compétitives.',
        exAnalysis: {
          translation: '企业必须创新才能保持竞争力。',
          keywords: 'innover（创新）；rester compétitif（保持竞争力）',
          syntax: '主语 + doivent + 动词原形 innover + pour + 动词原形（目的状语）',
          examPoint: '写作替换：innover 替换 introduire des nouveautés',
          pitfall: '不及物动词；表"在某领域创新"用 innover dans / en'
        },
        fixedColl: 'innover dans un domaine（在某领域创新）；innover en technologie（技术创新）',
        prepColl: 'innover dans（在……方面创新）；innover en（在……领域创新）',
        phraseUsage: 'innover sans cesse（不断创新）；esprit d’innovation（创新精神）',
        confusion: {
          semantic: 'innover 强调"引入新事物"；créer 强调"创造新事物"',
          collocation: 'innover dans；innover en matière de（在……方面创新）',
          register: '中性偏书面',
          pos: '不及物动词；名词 innovation；形容词 innovant(e)',
          spelling: '注意双 n 与 -over 结尾'
        },
        examForms: ['写作替换', '介词搭配', '词义辨析'],
        synonyms: [{"word":"créer","pos":"v. tr.","note":"语义差异：强调从无到有创造新事物"},{"word":"introduire","pos":"v. tr.","note":"搭配差异：常用 introduire qch dans，指引入新做法"}],
        antonyms: [{"word":"imiter","pos":"v. tr.","note":"核心义：模仿、仿效"},{"word":"répéter","pos":"v. tr.","note":"核心义：重复、照搬"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'La recherche doit [[innover::g2w08]] pour répondre aux défis.'
      },
      {
        id: 'g2w09', word: 'réglementer', ipa: '/ʁe.ɡlə.mɑ̃.te/', pos: 'v. tr. 及物动词',
        meaning: '核心义：管理，规范｜专八常考义：制定规章以控制（活动/行业）',
        example: 'Le gouvernement réglemente strictement l’usage des plastiques.',
        exAnalysis: {
          translation: '政府严格规范塑料的使用。',
          keywords: 'réglementer l’usage（规范使用）；strictement（严格地）',
          syntax: '主语 + réglemente + 宾语 + 副词状语',
          examPoint: '翻译选词：réglementer 替换 régler / contrôler',
          pitfall: '及物动词；名词 réglementation；注意与 régler（调整/解决）区分'
        },
        fixedColl: 'réglementer une activité（规范某活动）；réglementer l’accès（规范准入）',
        prepColl: '无常见介词搭配（直接接宾语）',
        phraseUsage: 'être réglementé(e) par（受……管制）；activité réglementée（受监管行业）',
        confusion: {
          semantic: 'réglementer 强调"通过规章制度管理"；régler 强调"调整/解决"',
          collocation: 'réglementer par décret（通过法令规范）；encadrer（监管）',
          register: '行政/法律书面语',
          pos: '及物动词；名词 réglementation / règlement',
          spelling: '注意 -menter 与 règlement（规则）拼写差异'
        },
        examForms: ['翻译选词', '词义辨析', '阅读词汇'],
        synonyms: [{"word":"régler","pos":"v. tr.","note":"语义差异：侧重调整或解决具体问题"},{"word":"encadrer","pos":"v. tr.","note":"语域差异：强调监管与框架约束"}],
        antonyms: [{"word":"dérégler","pos":"v. tr.","note":"核心义：使失调、失控"},{"word":"libéraliser","pos":"v. tr.","note":"核心义：自由化、放开管制"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'L’État doit [[réglementer::g2w09]] l’exploitation des ressources.'
      },
      {
        id: 'g2w10', word: 'sensibiliser', ipa: '/sɑ̃.si.bi.lize/', pos: 'v. tr. 及物动词',
        meaning: '核心义：使敏感｜专八常考义：提高……的意识、使关注（公众/问题）',
        example: 'Une campagne a sensibilisé le public au recyclage.',
        exAnalysis: {
          translation: '一场宣传活动提高了公众的回收意识。',
          keywords: 'sensibiliser qn à qch（使某人对某事有意识）；le recyclage（回收）',
          syntax: '主语 + avoir + 过去分词 sensibilisé + 宾语 + à 介词短语',
          examPoint: '介词搭配 / 写作：sensibiliser le public à',
          pitfall: '必须接介词 à：sensibiliser qn à qch；被动 être sensibilisé(e) à'
        },
        fixedColl: 'sensibiliser le public à（使公众关注）；sensibiliser les élèves à（使学生意识到）',
        prepColl: 'sensibiliser qn à qch（使某人意识到某事）；se sensibiliser à（开始关注）',
        phraseUsage: 'sensibiliser aux enjeux environnementaux（提高环境议题意识）；campagne de sensibilisation（宣传活动）',
        confusion: {
          semantic: 'sensibiliser 强调"提高意识"；informer 强调"告知信息"',
          collocation: 'sensibiliser à；éveiller l’intérêt pour（激发兴趣）',
          register: '书面语，宣传/教育语境',
          pos: '及物动词；名词 sensibilisation；形容词 sensible',
          spelling: '注意 -biliser 与 sensible 词根'
        },
        examForms: ['介词搭配', '写作替换', '翻译选词'],
        synonyms: [{"word":"éveiller","pos":"v. tr.","note":"语义差异：侧重唤起潜在意识或兴趣"},{"word":"informer","pos":"v. tr.","note":"搭配差异：常用 informer qn de qch，仅指告知信息"}],
        antonyms: [{"word":"désensibiliser","pos":"v. tr.","note":"核心义：使麻木、降低敏感度"},{"word":"ignorer","pos":"v. tr.","note":"核心义：忽视、不理会"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'Les ONG [[sensibilisent::g2w10]] le public aux enjeux climatiques.'
      },
      {
        id: 'g2w11', word: 'compromettre', ipa: '/kɔ̃.pʁɔ.mɛtʁ/', pos: 'v. tr. 及物动词',
        meaning: '核心义：损害，危及｜专八常考义：使处于危险、破坏（声誉/计划/健康）',
        example: 'La pollution compromet la santé des habitants.',
        exAnalysis: {
          translation: '污染损害居民的健康。',
          keywords: 'compromettre la santé（损害健康）；la pollution（污染）',
          syntax: '主语 + compromet + 直接宾语',
          examPoint: '翻译选词 / 写作：compromettre 替换 nuire à / mettre en danger',
          pitfall: '及物动词；代词式 se compromettre（使自己陷入危险/名誉受损）'
        },
        fixedColl: 'compromettre la santé（损害健康）；compromettre un projet（使计划受阻）',
        prepColl: 'compromettre qch（直接接宾语）；se compromettre dans（卷入）',
        phraseUsage: 'compromettre sa réputation（损害名誉）；être compromis(e) dans（卷入……）',
        confusion: {
          semantic: 'compromettre 强调"危及、损害"；nuire à 强调"造成伤害"（不及物+介词）',
          collocation: 'compromettre un projet；compromettre sa carrière（断送前程）',
          register: '书面语',
          pos: '及物动词；名词 compromis（妥协；也指"折中"）',
          spelling: '注意 com- 前缀与 -mettre（如 mettre）拼写'
        },
        examForms: ['翻译选词', '写作替换', '词义辨析'],
        synonyms: [{"word":"nuire","pos":"v. intr.","note":"搭配差异：不及物，必须接介词 à（nuire à qch）"},{"word":"menacer","pos":"v. tr.","note":"语义差异：强调构成威胁，未必已造成损害"}],
        antonyms: [{"word":"préserver","pos":"v. tr.","note":"核心义：保护、保全"},{"word":"favoriser","pos":"v. tr.","note":"核心义：促进、有利于"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'La pollution [[compromet::g2w11]] la santé publique.'
      },
      {
        id: 'g2w12', word: 'vulnérable', ipa: '/vyl.ne.ʁabl/', pos: 'adj. 形容词',
        meaning: '核心义：脆弱的，易受伤的｜专八常考义：（群体/生态）易受损害的、防御薄弱的',
        example: 'Les populations vulnérables souffrent davantage des catastrophes.',
        exAnalysis: {
          translation: '脆弱人群在灾害中受到的伤害更严重。',
          keywords: 'les populations vulnérables（脆弱人群）；souffrir davantage（承受更多）',
          syntax: '主语 + souffrent + 副词 davantage + de 介词短语',
          examPoint: '阅读词汇：社会/环境主题高频形容词',
          pitfall: '以 -able 结尾，阴阳同形；名词 vulnérabilité；介词 vulnérable à'
        },
        fixedColl: 'une population vulnérable（弱势群体）；un écosystème vulnérable（脆弱的生态系统）',
        prepColl: 'vulnérable à（易受……伤害）；vulnérable face à（面对……脆弱）',
        phraseUsage: 'être vulnérable aux attaques（易受攻击）；groupe vulnérable（弱势群体）',
        confusion: {
          semantic: 'vulnérable 强调"易受伤害/缺乏防御"；fragile 强调"易碎/不牢固"',
          collocation: 'vulnérable à；sensible à（对……敏感）',
          register: '书面语，社会/环境评论高频',
          pos: '形容词，阴阳同形；名词 vulnérabilité',
          spelling: '注意 œ 与 u 的拼写；vulnérable 源自拉丁 vulnus（伤口）'
        },
        examForms: ['阅读词汇', '词义辨析', '写作替换'],
        synonyms: [{"word":"fragile","pos":"adj.","note":"语义差异：强调易碎不牢固，可用于实物"},{"word":"sensible","pos":"adj.","note":"搭配差异：常用 sensible à，指对某因素敏感"}],
        antonyms: [{"word":"résilient","pos":"adj.","note":"核心义：有韧性的、能恢复的"},{"word":"solide","pos":"adj.","note":"核心义：坚固的、牢固的"}],
        source: '专八风格例句（非真题原句）',
        storySentence: 'Les espèces les plus [[vulnérable::g2w12|vulnérables]] méritent notre protection.'
      }
    ]
  }
];

/* 主题引导与结语，用于串词成文 */
window.THEME_FRAMES = {
  '文化': {
    intro: 'La culture constitue le socle sur lequel une société construit son identité et transmet ses valeurs. À l’heure de la mondialisation, préserver cette richesse tout en embrassant le changement demeure un défi majeur.',
    preface: 'Plusieurs réflexions méritent d’être menées à ce propos :',
    conclusion: 'En somme, la vitalité d’une culture se mesure à sa capacité de se renouveler sans renier son héritage. Chacun, par son engagement, contribue à faire vivre cette mémoire commune.'
  },
  '教育': {
    intro: 'L’éducation façonne l’esprit critique et prépare les générations à affronter un monde en mutation. Elle ne se limite pas à transmettre des connaissances : elle éveille aussi la curiosité et le sens de la responsabilité.',
    preface: 'Quelques points méritent d’être soulignés :',
    conclusion: 'En définitive, une éducation exigeante et bienveillante reste le levier le plus sûr pour former des individus libres, compétents et ouverts au monde.'
  },
  '社会': {
    intro: 'Les transformations sociales de notre époque soulèvent des questions essentielles sur la justice, la solidarité et la place de chacun. Comprendre ces enjeux permet d’y répondre avec lucidité.',
    preface: 'Plusieurs constats s’imposent :',
    conclusion: 'Ainsi, progresser vers une société plus juste exige à la fois une volonté politique et un engagement citoyen durable.'
  },
  '文学': {
    intro: 'La littérature offre un miroir des préoccupations humaines et un espace de réflexion sur la condition humaine. Lire, c’est apprendre à regarder le monde avec un regard neuf.',
    preface: 'Quelques réflexions s’imposent :',
    conclusion: 'En fin de compte, les lettres ne cessent de nous rappeler que la profondeur d’une œuvre tient à sa capacité d’éclairer notre humanité.'
  },
  '环境': {
    intro: 'La préservation de l’environnement est devenue une urgence planétaire. Les défis climatiques et la perte de biodiversité exigent des réponses à la fois scientifiques, politiques et collectives.',
    preface: 'Plusieurs constats méritent d’être soulignés :',
    conclusion: 'En définitive, protéger la planète, c’est investir dans l’avenir des générations à venir et réaffirmer notre responsabilité commune.'
  }
};
