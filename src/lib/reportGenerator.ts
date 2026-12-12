import type { BaZiChartResult } from './baziEngine';
import type { ZiWeiChartResult } from './ziweiEngine';
import { ELEMENT_META, type BilingualText } from '@/data/dayMasters';

export interface ReportChapter {
  id: string;
  locked: boolean;
  badge: BilingualText;
  title: BilingualText;
  paragraphs: { en: string[]; 'zh-TW': string[] };
  highlights: { en: string[]; 'zh-TW': string[] };
}

export function generateDeepReport(
  bazi: BaZiChartResult,
  ziwei: ZiWeiChartResult
): ReportChapter[] {
  const dm = bazi.dayMaster;
  const primaryFav = bazi.favorableElements[0] ?? 'Water';
  const secondaryFav = bazi.favorableElements[1] ?? primaryFav;
  const favMeta1 = ELEMENT_META[primaryFav];
  const favMeta2 = ELEMENT_META[secondaryFav];

  const lifePalace = ziwei.palaces[ziwei.lifePalaceIndex];
  const lifeStarsEn =
    lifePalace?.majorStars.map((s) => s.meta?.enName ?? s.nameEn).join(' + ') ||
    'Empty Palace (Borrows Opposite Palace Energy)';
  const lifeStarsZh =
    lifePalace?.majorStars.map((s) => s.nameZh).join(' ＋ ') || '空宮（借對宮遷移宮星曜能量）';

  const primaryStarInsightEn =
    lifePalace?.majorStars[0]?.meta?.insight.en ??
    'An open Life Palace grants extraordinary adaptability—your expression dynamically mirrors the environments and mentors you choose.';
  const primaryStarInsightZh =
    lifePalace?.majorStars[0]?.meta?.insight['zh-TW'] ??
    '命宮無主星（空宮）代表極高的可塑性與環境適應力，善於吸收外在環境與貴人的格局，選對圈子即能成就非凡。';

  const peak = bazi.peakCycle;
  const strengthTextEn =
    bazi.strength === 'strong'
      ? 'Strong Self-Element — you possess abundant internal drive and thrive when channeling energy outward into creation, wealth, and structured challenges.'
      : bazi.strength === 'weak'
        ? 'Delicate Self-Element — your sensitivity and discernment flourish best when supported by strong ecosystems, mentors, and restorative habits.'
        : 'Harmonious Balance — your natal elements sit in rare equilibrium, giving you versatility across shifting life seasons.';

  const strengthTextZh =
    bazi.strength === 'strong'
      ? '身強格局——你內在主體能量充沛，抗壓性強，最適合將能量向外釋放於才華輸出、商業開拓與高難度目標。'
      : bazi.strength === 'weak'
        ? '身弱格局——你思維細膩敏銳，最適合借力大平台、良師益友與穩定團隊（印星與比劫之助），以巧破力。'
        : '中和平衡格局——原局五行氣勢流轉有情，進退有度，面對不同流年變化具備極佳的彈性。';

  return [
    {
      id: 'core-archetype',
      locked: false,
      badge: { en: 'Chapter I · Free Preview', 'zh-TW': '第一章・免費試閱' },
      title: {
        en: `Core Identity: ${dm.name.en} × ${lifeStarsEn}`,
        'zh-TW': `核心命格：${dm.name['zh-TW']} × 紫微命宮【${lifeStarsZh}】`,
      },
      paragraphs: {
        en: [
          `${dm.summary.en} In your Four Pillars structure, your natal balance reads as ${strengthTextEn}`,
          `Cross-referencing with your Zi Wei Dou Shu chart (${ziwei.fiveElementsClassEn}), your Life Palace holds ${lifeStarsEn}. ${primaryStarInsightEn}`,
        ],
        'zh-TW': [
          `${dm.summary['zh-TW']} 綜合四柱月令與五行權重，您的原局呈現為${strengthTextZh}`,
          `交叉對照您的紫微斗數命盤（${ziwei.fiveElementsClassZh}），命宮主星為【${lifeStarsZh}】。${primaryStarInsightZh}`,
        ],
      },
      highlights: {
        en: dm.strengths.en,
        'zh-TW': dm.strengths['zh-TW'],
      },
    },
    {
      id: 'career-wealth',
      locked: true,
      badge: { en: 'Chapter II · Deep Dossier', 'zh-TW': '第二章・深度命書' },
      title: {
        en: 'Career Architecture & Wealth Windows',
        'zh-TW': '事業格局與財富爆發窗口',
      },
      paragraphs: {
        en: [
          `Your strongest wealth and leverage arenas align with ${favMeta1.en} and ${favMeta2.en} industries: ${favMeta1.industries.en}. Rather than competing through brute force in misaligned environments, structure your career around domains that naturally replenish your Useful Gods.`,
          `Your highest-affinity 10-year cycle arrives between ages ${peak.startAge} and ${peak.endAge} (${peak.startYear}–${peak.endYear}, Pillar ${peak.ganZhi}, Harmony Index ${peak.score}/100). Treat the years immediately preceding ${peak.startYear} as your launchpad for building intellectual property, network capital, and scalable ownership.`,
        ],
        'zh-TW': [
          `您的原局核心喜用神為「${favMeta1['zh-TW']}」與「${favMeta2['zh-TW']}」，最具財富槓桿與事半功倍效應的產業方向包括：${favMeta1.industries['zh-TW']}。與其在消耗能量的賽道硬撐，不如主動向喜用五行靠攏。`,
          `縱觀 80 年大運曲線，您最具突破爆發力的黃金十年落在 ${peak.startAge}–${peak.endAge} 歲（${peak.startYear}–${peak.endYear} 年，${peak.ganZhi}大運，運勢指數 ${peak.score}/100）。建議在 ${peak.startYear} 年前完成核心技能、作品與人脈的底層積累，屆時順勢放大收割。`,
        ],
      },
      highlights: {
        en: [
          ...dm.careerPaths.en,
          `Peak Expansion Window: ${peak.startYear}–${peak.endYear} (Ages ${peak.startAge}–${peak.endAge})`,
        ],
        'zh-TW': [
          ...dm.careerPaths['zh-TW'],
          `黃金發力十年：${peak.startYear}–${peak.endYear} 年（${peak.startAge}–${peak.endAge} 歲）`,
        ],
      },
    },
    {
      id: 'relationships',
      locked: true,
      badge: { en: 'Chapter III · Deep Dossier', 'zh-TW': '第三章・深度命書' },
      title: {
        en: 'Love, Partnership & Relational Polarity',
        'zh-TW': '感情模式、配偶宮與合拍對象',
      },
      paragraphs: {
        en: [
          dm.relationshipStyle.en,
          `In relational energy dynamics, partners whose charts carry strong ${favMeta1.en} or ${favMeta2.en} qualities naturally calm your blind spots (${dm.blindSpots.en[0].toLowerCase()}) and amplify your emotional stability.`,
        ],
        'zh-TW': [
          dm.relationshipStyle['zh-TW'],
          `在雙人能量互補上，命盤中帶有較強「${favMeta1['zh-TW']}」或「${favMeta2['zh-TW']}」特質的伴侶，最能自然化解你的內在盲點（例如：${dm.blindSpots['zh-TW'][0]}），讓雙方在長期關係中共同成長。`,
        ],
      },
      highlights: {
        en: [
          `Watch-out Pattern: ${dm.blindSpots.en[0]}`,
          `Most Harmonious Partner Element: ${favMeta1.en} & ${favMeta2.en}`,
        ],
        'zh-TW': [
          `關係盲點提醒：${dm.blindSpots['zh-TW'][0]}`,
          `最互補伴侶五行氣場：${favMeta1['zh-TW']}行、${favMeta2['zh-TW']}行`,
        ],
      },
    },
    {
      id: 'decade-roadmap',
      locked: true,
      badge: { en: 'Chapter IV · Deep Dossier', 'zh-TW': '第四章・深度命書' },
      title: {
        en: '80-Year Cycle-by-Cycle Strategic Roadmap',
        'zh-TW': '八步大運逐期戰略拆解',
      },
      paragraphs: {
        en: bazi.luckCycles.map(
          (c) =>
            `Ages ${c.startAge}–${c.endAge} (${c.startYear}–${c.endYear}) · ${c.ganZhi} [${c.score}/100] — ${c.theme.en}: ${c.advice.en}`
        ),
        'zh-TW': bazi.luckCycles.map(
          (c) =>
            `${c.startAge}–${c.endAge} 歲（${c.startYear}–${c.endYear}）｜${c.ganZhi}大運 [${c.score}分] — ${c.theme['zh-TW']}：${c.advice['zh-TW']}`
        ),
      },
      highlights: {
        en: [
          `Total Cycles Mapped: ${bazi.luckCycles.length} Decades`,
          `Primary Growth Principle: ${dm.growthAdvice.en}`,
        ],
        'zh-TW': [
          `完整涵蓋：${bazi.luckCycles.length} 步大運（80 年走勢）`,
          `核心進階心法：${dm.growthAdvice['zh-TW']}`,
        ],
      },
    },
    {
      id: 'elemental-remedies',
      locked: true,
      badge: { en: 'Chapter V · Deep Dossier', 'zh-TW': '第五章・深度命書' },
      title: {
        en: 'Useful God Alignment & Everyday Feng Shui',
        'zh-TW': '喜用神開運指南與日常調頻',
      },
      paragraphs: {
        en: [
          `Your chart benefits most from activating ${favMeta1.en} (${favMeta1.colorsLucky.en}) and ${favMeta2.en} (${favMeta2.colorsLucky.en}). Incorporate these tones into your workspace, wardrobe accents, and visual environment during demanding years.`,
          `Geographically and directionally, opportunities tend to flow more smoothly toward the ${favMeta1.directions.en} relative to your birthplace. ${dm.growthAdvice.en}`,
        ],
        'zh-TW': [
          `日常調頻建議多引入「${favMeta1['zh-TW']}」（代表色：${favMeta1.colorsLucky['zh-TW']}）與「${favMeta2['zh-TW']}」（代表色：${favMeta2.colorsLucky['zh-TW']}）的視覺與環境元素，在壓力較大的流年能有效穩定心神與磁場。`,
          `方位發展上，相對於出生地的「${favMeta1.directions['zh-TW']}」更容易遇到契合自身節奏的機會與貴人。${dm.growthAdvice['zh-TW']}`,
        ],
      },
      highlights: {
        en: [
          `Lucky Palette: ${favMeta1.colorsLucky.en}`,
          `Favorable Directions: ${favMeta1.directions.en}`,
          `Priority Industries: ${favMeta1.industries.en}`,
        ],
        'zh-TW': [
          `開運色系：${favMeta1.colorsLucky['zh-TW']}`,
          `有利方位：${favMeta1.directions['zh-TW']}`,
          `順勢產業：${favMeta1.industries['zh-TW']}`,
        ],
      },
    },
  ];
}
