import type { BilingualText } from './dayMasters';

export interface ZiWeiStarMeta {
  key: string;
  aliases: string[];
  enName: string;
  zhName: string;
  archetype: BilingualText;
  insight: BilingualText;
}

export const ZIWEI_MAJOR_STARS: ZiWeiStarMeta[] = [
  {
    key: 'ziwei',
    aliases: ['紫微', 'ziwei', 'emperor'],
    enName: 'Zi Wei (Emperor Star)',
    zhName: '紫微星',
    archetype: { en: 'Sovereign Authority & Stewardship', 'zh-TW': '帝王之星・尊貴統御' },
    insight: {
      en: 'Bestows natural gravitas, high standards, and executive presence. Thrives when surrounded by capable allies rather than working in isolation.',
      'zh-TW': '主尊貴與統御格局，自帶威嚴與高標準；喜遇左右輔弼等吉星相助，適合掌舵全局與建立權威。',
    },
  },
  {
    key: 'tianji',
    aliases: ['天机', '天機', 'tianji', 'advisor'],
    enName: 'Tian Ji (Advisor Star)',
    zhName: '天機星',
    archetype: { en: 'Agile Intellect & Strategy', 'zh-TW': '智慧謀略・靈動善變' },
    insight: {
      en: 'Quick-witted, analytical, and inventive. Excels at systems thinking, advisory roles, and spotting unconventional solutions.',
      'zh-TW': '思維敏捷、擅長企劃分析與跨界思考，為天生的智囊軍師，忌過度思慮而錯失當機立斷。',
    },
  },
  {
    key: 'taiyang',
    aliases: ['太阳', '太陽', 'taiyang', 'sun'],
    enName: 'Tai Yang (Sun Star)',
    zhName: '太陽星',
    archetype: { en: 'Public Radiance & Generosity', 'zh-TW': '博愛光明・公眾影響' },
    insight: {
      en: 'Outward-facing, warm, and driven by reputation and service. Shines brightest in public, global, or leadership arenas.',
      'zh-TW': '熱情大方、重名譽與公眾貢獻，適合對外拓展、跨國舞台、媒體傳播與帶領團隊。',
    },
  },
  {
    key: 'wuqu',
    aliases: ['武曲', 'wuqu', 'finance'],
    enName: 'Wu Qu (Wealth Star)',
    zhName: '武曲星',
    archetype: { en: 'Financial Grit & Execution', 'zh-TW': '剛毅正財・務實執行' },
    insight: {
      en: 'Pragmatic, disciplined, and commercially sharp. Builds tangible wealth through persistence, technical mastery, and decisive action.',
      'zh-TW': '為紫微財星，作風剛毅務實、重效率與結果，擅長金融、商業運營與高門檻實業累積財富。',
    },
  },
  {
    key: 'tiantong',
    aliases: ['天同', 'tiantong', 'fortune'],
    enName: 'Tian Tong (Blessing Star)',
    zhName: '天同星',
    archetype: { en: 'Harmony, Taste & Renewal', 'zh-TW': '福德溫潤・赤子之心' },
    insight: {
      en: 'Approachable, artistic, and emotionally attuned. Attracts ease and goodwill, often blossoming richly after overcoming early inertia.',
      'zh-TW': '性情溫和重生活品質，人緣極佳且富藝術品味；往往在經歷適度磨礪後激發驚人潛能，越晚越享福。',
    },
  },
  {
    key: 'lianzhen',
    aliases: ['廉贞', '廉貞', 'lianzhen', 'chastity'],
    enName: 'Lian Zhen (Charisma Star)',
    zhName: '廉貞星',
    archetype: { en: 'Magnetic Intensity & Precision', 'zh-TW': '次桃花星・公關與秩序' },
    insight: {
      en: 'Complex, magnetic, and fiercely capable in both politics and aesthetics. Balances precision rules with captivating personal charm.',
      'zh-TW': '兼具公關魅力與原則秩序感，思維敏銳且執行果斷，在創意、公關、科技或法政領域皆具爆發力。',
    },
  },
  {
    key: 'tianfu',
    aliases: ['天府', 'tianfu', 'treasury'],
    enName: 'Tian Fu (Treasury Star)',
    zhName: '天府星',
    archetype: { en: 'Reserve, Stability & Wealth Vault', 'zh-TW': '南斗令星・財庫穩健' },
    insight: {
      en: 'Measured, diplomatic, and naturally protective of resources. Excels at scaling, preserving assets, and orchestrating stable institutions.',
      'zh-TW': '沉穩大氣、善於守成與資源配置，天生具管理財庫與包容團隊的格局，抗風險能力極強。',
    },
  },
  {
    key: 'taiyin',
    aliases: ['太阴', '太陰', 'taiyin', 'moon'],
    enName: 'Tai Yin (Moon Star)',
    zhName: '太陰星',
    archetype: { en: 'Refined Intuition & Quiet Wealth', 'zh-TW': '富星月華・細膩積蓄' },
    insight: {
      en: 'Gentle, perceptive, and aesthetically gifted. Accumulates enduring wealth quietly through planning, real estate, design, or advisory craft.',
      'zh-TW': '溫潤細膩、審美與直覺俱佳，屬於細水長流的隱性財星，極適合長線理財、不動產與美學文化領域。',
    },
  },
  {
    key: 'tanlang',
    aliases: ['贪狼', '貪狼', 'tanlang', 'greedy'],
    enName: 'Tan Lang (Desire & Talent Star)',
    zhName: '貪狼星',
    archetype: { en: 'Multifaceted Talent & Social Magnetism', 'zh-TW': '第一桃花・多才多藝' },
    insight: {
      en: 'Versatile, ambitious, and irresistibly charismatic. Thrives in networking, branding, entertainment, and bold entrepreneurial ventures.',
      'zh-TW': '才華洋溢、善於交際與掌握人心，對新事物充滿渴望，適合商務拓展、創意娛樂、品牌與跨界創業。',
    },
  },
  {
    key: 'jumen',
    aliases: ['巨门', '巨門', 'jumen', 'giant'],
    enName: 'Ju Men (Orator & Analyst Star)',
    zhName: '巨門星',
    archetype: { en: 'Penetrating Voice & Investigation', 'zh-TW': '暗曜口才・深度剖析' },
    insight: {
      en: 'Skeptical, articulate, and relentlessly thorough. Turns spoken or written mastery into authority in law, research, teaching, or media.',
      'zh-TW': '口才出眾、觀察力入木三分，不輕信表面現象，極適合律師、研究員、講師、評論與深度內容領域。',
    },
  },
  {
    key: 'tianxiang',
    aliases: ['天相', 'tianxiang', 'minister'],
    enName: 'Tian Xiang (Prime Minister Star)',
    zhName: '天相星',
    archetype: { en: 'Diplomacy, Seal & Balance', 'zh-TW': '印星佐輔・公正優雅' },
    insight: {
      en: 'Tactful, principled, and aesthetically polished. Excels as a trusted partner, mediator, executive chief-of-staff, or brand steward.',
      'zh-TW': '重形象與公平正義，協調能力一流，天生具備高級幕僚、合夥人與關鍵資源對接者的氣質。',
    },
  },
  {
    key: 'tianliang',
    aliases: ['天梁', 'tianliang', 'blessing'],
    enName: 'Tian Liang (Guardian Star)',
    zhName: '天梁星',
    archetype: { en: 'Wisdom, Mentorship & Protection', 'zh-TW': '蔭星解厄・清高智者' },
    insight: {
      en: 'Protective, principled, and resilient in crises—often turning close calls into wisdom. Shines in mentorship, healthcare, and governance.',
      'zh-TW': '自帶逢凶化吉的蔭佑氣質，重原則與道義，適合醫療健康、教育顧問、監督稽核與長青專業領域。',
    },
  },
  {
    key: 'qisha',
    aliases: ['七杀', '七殺', 'qisha', 'seven'],
    enName: 'Qi Sha (General Star)',
    zhName: '七殺星',
    archetype: { en: 'Fearless Pioneer & Independent Force', 'zh-TW': '將星開創・獨立果敢' },
    insight: {
      en: 'Bold, self-reliant, and decisive. Built for frontier markets, high-stakes leadership, and forging a path nobody else dared attempt.',
      'zh-TW': '魄力十足、獨立自主，不甘於平庸框架，天生適合開疆闢土、高壓突破與從零到一的事業開創。',
    },
  },
  {
    key: 'pojun',
    aliases: ['破军', '破軍', 'pojun', 'army'],
    enName: 'Po Jun (Disruptor Star)',
    zhName: '破軍星',
    archetype: { en: 'Radical Innovation & Transformation', 'zh-TW': '耗星破局・顛覆創新' },
    insight: {
      en: 'Visionary transformer who dismantles outdated structures to build the next era. Thrives on bold reinvention and creative breakthroughs.',
      'zh-TW': '具備先破後立的強大革新能量，厭惡墨守成規，在顛覆式創新、產品重塑與時代轉折點往往大放異彩。',
    },
  },
];

export function matchMajorStarMeta(starName: string): ZiWeiStarMeta | undefined {
  const normalized = starName.trim().toLowerCase();
  return ZIWEI_MAJOR_STARS.find((meta) =>
    meta.aliases.some((alias) => normalized.includes(alias.toLowerCase()))
  );
}
