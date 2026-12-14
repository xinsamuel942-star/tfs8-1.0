/* ============================================================
 * 法语专八工作台 — 单词备考素材库（已移除五个非单词模块的数据常量）
 * 保留：易混词辨析题库（练习/闯关干扰项）、导出字段说明
 * 串词成文主题框架位于 data.js 的 window.THEME_FRAMES，逻辑未改动。
 * ============================================================ */

window.CONFUSION_BANK = [
  { pair: ['abonder', 'affluer'], note: 'abonder=大量存在（常搭配 sur/en）；affluer=涌入（人/信息流向某地）。' },
  { pair: ['érudit', 'savant'], note: 'érudit=博学的人（人文）；savant=科学家/精通科学者。' },
  { pair: ['héritage', 'patrimoine'], note: 'héritage 可指遗产与传承；patrimoine 多指公共/国家遗产（patrimoine mondial）。' },
  { pair: ['préjugé', 'prévention'], note: 'préjugé=偏见；prévention=预防（也可指偏见但语义更广）。' },
  { pair: ['éveiller', 'susciter'], note: 'éveiller=唤起潜在意识；susciter=引发、招致（反应/兴趣）。' },
  { pair: ['précarité', 'pauvreté'], note: 'précarité=不稳定、缺乏保障；pauvreté=贫穷。' },
  { pair: ['érosion', 'destruction'], note: 'érosion=渐进侵蚀/削弱；destruction=彻底破坏。' },
  { pair: ['atténuer', 'alléger'], note: 'atténuer=减轻程度；alléger=减轻负担。' },
  { pair: ['compromettre', 'nuire'], note: 'compromettre 是及物动词；nuire 是不及物，需 à（nuire à qch）。' },
  { pair: ['vulnérable', 'fragile'], note: 'vulnérable=易受伤害/缺防御；fragile=易碎、不牢固。' }
];

window.EXPORT_FIELDS = ['法语拼写', '音标', '词性', '中文释义', '状态', '固定搭配', '复习次数', '下次复习时间'];
