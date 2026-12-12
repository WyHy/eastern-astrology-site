import { Solar, Lunar } from 'lunar-javascript';
import {
  DAY_MASTER_BY_STEM,
  type DayMasterProfile,
  type FiveElement,
  type BilingualText,
} from '@/data/dayMasters';

export type FocusArea = 'career' | 'wealth' | 'love' | 'pivot';

export interface BirthInput {
  calendar: 'solar' | 'lunar';
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  gender: 'male' | 'female';
  isLeapMonth?: boolean;
  focus?: FocusArea;
}

export interface PillarInfo {
  id: 'year' | 'month' | 'day' | 'hour';
  ganZhi: string;
  stem: string;
  stemPinyin: string;
  stemElement: FiveElement;
  stemPolarity: 'Yang' | 'Yin';
  branch: string;
  branchPinyin: string;
  branchElement: FiveElement;
  tenGod: BilingualText;
  hiddenStems: { stem: string; element: FiveElement }[];
  naYin: string;
}

export interface LuckCyclePoint {
  index: number;
  startAge: number;
  endAge: number;
  startYear: number;
  endYear: number;
  ganZhi: string;
  stem: string;
  branch: string;
  stemElement: FiveElement;
  branchElement: FiveElement;
  score: number;
  trend: 'peak' | 'rising' | 'steady' | 'tempering';
  theme: BilingualText;
  advice: BilingualText;
}

export interface AnnualTransit {
  year: number;
  ganZhi: string;
  stem: string;
  branch: string;
  stemElement: FiveElement;
  branchElement: FiveElement;
  animal: BilingualText;
  score: number;
  signal: 'green' | 'amber' | 'caution';
  relationTag: BilingualText;
  headline: BilingualText;
  guidance: BilingualText;
}

export interface DestinyDimensions {
  career: number;
  wealth: number;
  love: number;
  mentors: number;
}

export interface BaZiChartResult {
  birthYear: number;
  currentAge: number;
  focus: FocusArea;
  solarDateStr: string;
  lunarDateStr: string;
  zodiac: BilingualText;
  pillars: PillarInfo[];
  dayMaster: DayMasterProfile;
  elementsScore: Record<FiveElement, number>;
  elementsPercent: Record<FiveElement, number>;
  strength: 'strong' | 'weak' | 'balanced';
  favorableElements: FiveElement[];
  unfavorableElements: FiveElement[];
  luckCycles: LuckCyclePoint[];
  peakCycle: LuckCyclePoint;
  annualTransits: AnnualTransit[];
  dimensions: DestinyDimensions;
}

const STEM_META: Record<string, { element: FiveElement; polarity: 'Yang' | 'Yin'; pinyin: string }> = {
  甲: { element: 'Wood', polarity: 'Yang', pinyin: 'Jiǎ' },
  乙: { element: 'Wood', polarity: 'Yin', pinyin: 'Yǐ' },
  丙: { element: 'Fire', polarity: 'Yang', pinyin: 'Bǐng' },
  丁: { element: 'Fire', polarity: 'Yin', pinyin: 'Dīng' },
  戊: { element: 'Earth', polarity: 'Yang', pinyin: 'Wù' },
  己: { element: 'Earth', polarity: 'Yin', pinyin: 'Jǐ' },
  庚: { element: 'Metal', polarity: 'Yang', pinyin: 'Gēng' },
  辛: { element: 'Metal', polarity: 'Yin', pinyin: 'Xīn' },
  壬: { element: 'Water', polarity: 'Yang', pinyin: 'Rén' },
  癸: { element: 'Water', polarity: 'Yin', pinyin: 'Guǐ' },
};

const BRANCH_META: Record<string, { element: FiveElement; pinyin: string; hidden: string[] }> = {
  子: { element: 'Water', pinyin: 'Zǐ', hidden: ['癸'] },
  丑: { element: 'Earth', pinyin: 'Chǒu', hidden: ['己', '癸', '辛'] },
  寅: { element: 'Wood', pinyin: 'Yín', hidden: ['甲', '丙', '戊'] },
  卯: { element: 'Wood', pinyin: 'Mǎo', hidden: ['乙'] },
  辰: { element: 'Earth', pinyin: 'Chén', hidden: ['戊', '乙', '癸'] },
  巳: { element: 'Fire', pinyin: 'Sì', hidden: ['丙', '庚', '戊'] },
  午: { element: 'Fire', pinyin: 'Wǔ', hidden: ['丁', '己'] },
  未: { element: 'Earth', pinyin: 'Wèi', hidden: ['己', '丁', '乙'] },
  申: { element: 'Metal', pinyin: 'Shēn', hidden: ['庚', '壬', '戊'] },
  酉: { element: 'Metal', pinyin: 'Yǒu', hidden: ['辛'] },
  戌: { element: 'Earth', pinyin: 'Xū', hidden: ['戊', '辛', '丁'] },
  亥: { element: 'Water', pinyin: 'Hài', hidden: ['壬', '甲'] },
};

/** Classical Six Clashes (六沖) & Six Harmonies (六合) */
const SIX_CLASH: Record<string, string> = {
  子: '午', 午: '子', 丑: '未', 未: '丑', 寅: '申', 申: '寅',
  卯: '酉', 酉: '卯', 辰: '戌', 戌: '辰', 巳: '亥', 亥: '巳',
};

const SIX_HARMONY: Record<string, string> = {
  子: '丑', 丑: '子', 寅: '亥', 亥: '寅', 卯: '戌', 戌: '卯',
  辰: '酉', 酉: '辰', 巳: '申', 申: '巳', 午: '未', 未: '午',
};

const TEN_GOD_MAP: Record<string, BilingualText> = {
  比肩: { en: 'Friend (Bi Jian)', 'zh-TW': '比肩' },
  劫财: { en: 'Rob Wealth (Jie Cai)', 'zh-TW': '劫財' },
  食神: { en: 'Eating God (Shi Shen)', 'zh-TW': '食神' },
  伤官: { en: 'Hurting Officer (Shang Guan)', 'zh-TW': '傷官' },
  偏财: { en: 'Indirect Wealth (Pian Cai)', 'zh-TW': '偏財' },
  正财: { en: 'Direct Wealth (Zheng Cai)', 'zh-TW': '正財' },
  七杀: { en: 'Seven Killings (Qi Sha)', 'zh-TW': '七殺' },
  正官: { en: 'Direct Officer (Zheng Guan)', 'zh-TW': '正官' },
  偏印: { en: 'Indirect Resource (Pian Yin)', 'zh-TW': '偏印' },
  正印: { en: 'Direct Resource (Zheng Yin)', 'zh-TW': '正印' },
  日主: { en: 'Day Master (Self)', 'zh-TW': '日主' },
};

const ZODIAC_MAP: Record<string, BilingualText> = {
  鼠: { en: 'Rat', 'zh-TW': '鼠' },
  牛: { en: 'Ox', 'zh-TW': '牛' },
  虎: { en: 'Tiger', 'zh-TW': '虎' },
  兔: { en: 'Rabbit', 'zh-TW': '兔' },
  龙: { en: 'Dragon', 'zh-TW': '龍' },
  蛇: { en: 'Snake', 'zh-TW': '蛇' },
  马: { en: 'Horse', 'zh-TW': '馬' },
  羊: { en: 'Goat', 'zh-TW': '羊' },
  猴: { en: 'Monkey', 'zh-TW': '猴' },
  鸡: { en: 'Rooster', 'zh-TW': '雞' },
  狗: { en: 'Dog', 'zh-TW': '狗' },
  猪: { en: 'Pig', 'zh-TW': '豬' },
};

const GENERATES: Record<FiveElement, FiveElement> = {
  Wood: 'Fire',
  Fire: 'Earth',
  Earth: 'Metal',
  Metal: 'Water',
  Water: 'Wood',
};

const GENERATED_BY: Record<FiveElement, FiveElement> = {
  Wood: 'Water',
  Fire: 'Wood',
  Earth: 'Fire',
  Metal: 'Earth',
  Water: 'Metal',
};

const CONTROLS: Record<FiveElement, FiveElement> = {
  Wood: 'Earth',
  Earth: 'Water',
  Water: 'Fire',
  Fire: 'Metal',
  Metal: 'Wood',
};

const CONTROLLED_BY: Record<FiveElement, FiveElement> = {
  Earth: 'Wood',
  Water: 'Earth',
  Fire: 'Water',
  Metal: 'Fire',
  Wood: 'Metal',
};

const UPCOMING_YEARS = [
  { year: 2026, stem: '丙', branch: '午', animal: { en: 'Fire Horse', 'zh-TW': '丙午火馬年' } },
  { year: 2027, stem: '丁', branch: '未', animal: { en: 'Fire Goat', 'zh-TW': '丁未火羊年' } },
  { year: 2028, stem: '戊', branch: '申', animal: { en: 'Earth Monkey', 'zh-TW': '戊申土猴年' } },
];

function describeDecade(
  stemEl: FiveElement,
  branchEl: FiveElement,
  score: number,
  dmEl: FiveElement
): { trend: LuckCyclePoint['trend']; theme: BilingualText; advice: BilingualText } {
  const isWealth = stemEl === CONTROLS[dmEl] || branchEl === CONTROLS[dmEl];
  const isAuthority = stemEl === CONTROLLED_BY[dmEl] || branchEl === CONTROLLED_BY[dmEl];
  const isOutput = stemEl === GENERATES[dmEl] || branchEl === GENERATES[dmEl];
  const isResource = stemEl === GENERATED_BY[dmEl] || branchEl === GENERATED_BY[dmEl];

  if (score >= 78) {
    return {
      trend: 'peak',
      theme: isWealth
        ? { en: 'Golden Harvest & Expansion', 'zh-TW': '黃金豐收・財祿大開' }
        : isAuthority
          ? { en: 'Peak Authority & Recognition', 'zh-TW': '權柄躍升・名望登峰' }
          : { en: 'Breakthrough & Alignment Decade', 'zh-TW': '乘風破浪・順勢突破' },
      advice: {
        en: 'Favorable elemental currents converge in this cycle. Act boldly on flagship ambitions, scale partnerships, and lock in long-term assets.',
        'zh-TW': '大運五行高度契合原局喜用神，是難得的發力黃金期。宜大膽推進核心目標、擴大事業槓桿並鎖定長期資產。',
      },
    };
  }
  if (score >= 62) {
    return {
      trend: 'rising',
      theme: isOutput
        ? { en: 'Creative Output & Influence', 'zh-TW': '才華綻放・作品破圈' }
        : isResource
          ? { en: 'Mentorship & Strategic Elevation', 'zh-TW': '貴人相助・格局升級' }
          : { en: 'Steady Momentum & Compounding', 'zh-TW': '穩步攀升・複利累積' },
      advice: {
        en: 'Supportive tailwinds reward consistent execution. Build high-leverage skills, publish your work, and cultivate key alliances.',
        'zh-TW': '整體順遂且阻力較小，適合持續深耕核心競爭力、累積作品口碑並結交關鍵貴人。',
      },
    };
  }
  if (score >= 48) {
    return {
      trend: 'steady',
      theme: { en: 'Calibration & Foundation Building', 'zh-TW': '穩中求進・蓄勢打底' },
      advice: {
        en: 'Mixed elemental forces call for disciplined focus. Consolidate core strengths, avoid scattered bets, and prepare for the next upswing.',
        'zh-TW': '吉凶參半、平穩過渡之運。重在固本培元、精簡戰線、控管風險，為下一個高峰大運做好儲備。',
      },
    };
  }
  return {
    trend: 'tempering',
    theme: { en: 'Crucible & Strategic Reinvention', 'zh-TW': '淬鍊轉型・以守待攻' },
    advice: {
      en: 'High-friction currents test structure and resilience. Favor cash-flow safety, deep learning, health, and inner mastery over speculative leaps.',
      'zh-TW': '外部環境考驗較多、壓力即淬鍊。宜採取防守反擊策略，注重現金流安全、健康調養與底層能力重塑，切忌盲目擴張。',
    },
  };
}

function buildAnnualTransits(
  dayBranch: string,
  yearBranch: string,
  favorable: FiveElement[],
  unfavorable: FiveElement[],
  focus: FocusArea
): AnnualTransit[] {
  const focusLabelEn: Record<FocusArea, string> = {
    career: 'career positioning and visibility',
    wealth: 'capital allocation and revenue streams',
    love: 'emotional clarity and relational commitments',
    pivot: 'reinvention, relocation, or major transitions',
  };
  const focusLabelZh: Record<FocusArea, string> = {
    career: '事業躍升與職涯能見度',
    wealth: '資產佈局與現金流開拓',
    love: '情感升溫與重要關係承諾',
    pivot: '跨界轉型與人生賽道切換',
  };

  return UPCOMING_YEARS.map((yr) => {
    const sEl = STEM_META[yr.stem].element;
    const bEl = BRANCH_META[yr.branch].element;
    let score = 60;

    if (favorable.includes(sEl)) score += 13;
    else if (unfavorable.includes(sEl)) score -= 9;

    if (favorable.includes(bEl)) score += 16;
    else if (unfavorable.includes(bEl)) score -= 11;

    const hasHarmony = SIX_HARMONY[yr.branch] === dayBranch || SIX_HARMONY[yr.branch] === yearBranch;
    const hasClash = SIX_CLASH[yr.branch] === dayBranch || SIX_CLASH[yr.branch] === yearBranch;

    if (hasHarmony) score += 8;
    if (hasClash) score -= 8;

    const clamped = Math.max(36, Math.min(94, score));
    const signal: AnnualTransit['signal'] = clamped >= 74 ? 'green' : clamped >= 54 ? 'amber' : 'caution';

    const relationTag: BilingualText = hasHarmony
      ? { en: 'Six Harmony · Noble Support', 'zh-TW': '流年六合・貴人合局' }
      : hasClash
        ? { en: 'Branch Clash · Dynamic Shift', 'zh-TW': '流年沖動・變局破殼' }
        : signal === 'green'
          ? { en: 'Useful God Alignment', 'zh-TW': '喜用神到位・順風發力' }
          : { en: 'Steady Calibration Year', 'zh-TW': '蓄勢校準・穩健耕耘' };

    const headline: BilingualText =
      signal === 'green'
        ? { en: 'High-Leverage Expansion Window', 'zh-TW': '高槓桿順風爆發年' }
        : signal === 'amber'
          ? { en: 'Selective Execution & Positioning', 'zh-TW': '精準卡位・穩中求勝年' }
          : { en: 'Defensive Resilience & Pruning', 'zh-TW': '防禦蓄力・汰弱留強年' };

    const guidance: BilingualText =
      signal === 'green'
        ? {
            en: `${yr.year} (${yr.stem}${yr.branch}) strongly activates your favorable elements. Press forward decisively on ${focusLabelEn[focus]}—especially in Q2 and Q3.`,
            'zh-TW': `${yr.year} ${yr.stem}${yr.branch}年五行高度助旺原局，非常適合在「${focusLabelZh[focus]}」主動出擊，上半年佈局、下半年放大成果。`,
          }
        : signal === 'amber'
          ? {
              en: `${yr.year} (${yr.stem}${yr.branch}) brings balanced currents. Focus on one flagship priority in ${focusLabelEn[focus]} rather than splitting attention.`,
              'zh-TW': `${yr.year} ${yr.stem}${yr.branch}年機會與考驗並存，在「${focusLabelZh[focus]}」上宜聚焦單一高勝率主線，避免多線作戰分散精力。`,
            }
          : {
              en: `${yr.year} (${yr.stem}${yr.branch}) tests structure and patience around ${focusLabelEn[focus]}. Protect reserves, refine skills, and avoid impulsive commitments.`,
              'zh-TW': `${yr.year} ${yr.stem}${yr.branch}年流年氣場偏動盪，在「${focusLabelZh[focus]}」上以穩健防守、留足現金與心理緩衝為上策，切忌衝動豪賭。`,
            };

    return {
      year: yr.year,
      ganZhi: `${yr.stem}${yr.branch}`,
      stem: yr.stem,
      branch: yr.branch,
      stemElement: sEl,
      branchElement: bEl,
      animal: yr.animal,
      score: clamped,
      signal,
      relationTag,
      headline,
      guidance,
    };
  });
}

export function calculateBaZi(input: BirthInput): BaZiChartResult {
  const focus: FocusArea = input.focus ?? 'career';
  const solar =
    input.calendar === 'solar'
      ? Solar.fromYmdHms(input.year, input.month, input.day, input.hour, input.minute, 0)
      : Lunar.fromYmdHms(
          input.year,
          input.isLeapMonth ? -Math.abs(input.month) : input.month,
          input.day,
          input.hour,
          input.minute,
          0
        ).getSolar();

  const lunar = solar.getLunar();
  const ec = lunar.getEightChar();

  const rawPillars = [
    {
      id: 'year' as const,
      gz: ec.getYear(),
      stem: ec.getYearGan(),
      branch: ec.getYearZhi(),
      tenGodRaw: ec.getYearShiShenGan(),
      naYin: ec.getYearNaYin(),
    },
    {
      id: 'month' as const,
      gz: ec.getMonth(),
      stem: ec.getMonthGan(),
      branch: ec.getMonthZhi(),
      tenGodRaw: ec.getMonthShiShenGan(),
      naYin: ec.getMonthNaYin(),
    },
    {
      id: 'day' as const,
      gz: ec.getDay(),
      stem: ec.getDayGan(),
      branch: ec.getDayZhi(),
      tenGodRaw: '日主',
      naYin: ec.getDayNaYin(),
    },
    {
      id: 'hour' as const,
      gz: ec.getTime(),
      stem: ec.getTimeGan(),
      branch: ec.getTimeZhi(),
      tenGodRaw: ec.getTimeShiShenGan(),
      naYin: ec.getTimeNaYin(),
    },
  ];

  const pillars: PillarInfo[] = rawPillars.map((p) => {
    const sMeta = STEM_META[p.stem] ?? { element: 'Wood', polarity: 'Yang', pinyin: p.stem };
    const bMeta = BRANCH_META[p.branch] ?? { element: 'Earth', pinyin: p.branch, hidden: [] };
    return {
      id: p.id,
      ganZhi: p.gz,
      stem: p.stem,
      stemPinyin: sMeta.pinyin,
      stemElement: sMeta.element,
      stemPolarity: sMeta.polarity,
      branch: p.branch,
      branchPinyin: bMeta.pinyin,
      branchElement: bMeta.element,
      tenGod: TEN_GOD_MAP[p.tenGodRaw] ?? { en: p.tenGodRaw, 'zh-TW': p.tenGodRaw },
      hiddenStems: bMeta.hidden.map((hs) => ({
        stem: hs,
        element: STEM_META[hs]?.element ?? 'Earth',
      })),
      naYin: p.naYin,
    };
  });

  const elementsScore: Record<FiveElement, number> = {
    Wood: 0,
    Fire: 0,
    Earth: 0,
    Metal: 0,
    Water: 0,
  };

  pillars.forEach((p) => {
    elementsScore[p.stemElement] += 10;
    const branchWeight = p.id === 'month' ? 26 : 12;
    const hiddenCount = p.hiddenStems.length || 1;
    p.hiddenStems.forEach((hs, idx) => {
      const share = idx === 0 ? 0.65 : hiddenCount === 2 ? 0.35 : idx === 1 ? 0.22 : 0.13;
      elementsScore[hs.element] += branchWeight * share;
    });
  });

  const totalScore = Object.values(elementsScore).reduce((a, b) => a + b, 0) || 1;
  const elementsPercent: Record<FiveElement, number> = {
    Wood: Math.round((elementsScore.Wood / totalScore) * 100),
    Fire: Math.round((elementsScore.Fire / totalScore) * 100),
    Earth: Math.round((elementsScore.Earth / totalScore) * 100),
    Metal: Math.round((elementsScore.Metal / totalScore) * 100),
    Water: Math.round((elementsScore.Water / totalScore) * 100),
  };

  const dayStem = pillars[2].stem;
  const dayMaster = DAY_MASTER_BY_STEM[dayStem] ?? DAY_MASTER_BY_STEM['甲'];
  const dmEl = dayMaster.element;
  const resourceEl = GENERATED_BY[dmEl];
  const outputEl = GENERATES[dmEl];
  const wealthEl = CONTROLS[dmEl];
  const officerEl = CONTROLLED_BY[dmEl];

  const selfSupportPct = elementsPercent[dmEl] + elementsPercent[resourceEl];
  let strength: 'strong' | 'weak' | 'balanced';
  let favorableElements: FiveElement[];
  let unfavorableElements: FiveElement[];

  if (selfSupportPct >= 52) {
    strength = 'strong';
    favorableElements = [outputEl, wealthEl, officerEl];
    unfavorableElements = [dmEl, resourceEl];
  } else if (selfSupportPct <= 36) {
    strength = 'weak';
    favorableElements = [resourceEl, dmEl];
    unfavorableElements = [officerEl, wealthEl, outputEl];
  } else {
    strength = 'balanced';
    const sorted = (Object.keys(elementsPercent) as FiveElement[]).sort(
      (a, b) => elementsPercent[a] - elementsPercent[b]
    );
    favorableElements = [sorted[0], sorted[1]];
    unfavorableElements = [sorted[4]];
  }

  const yun = ec.getYun(input.gender === 'male' ? 1 : 0);
  const rawDaYun = yun.getDaYun(9);
  const luckCycles: LuckCyclePoint[] = [];

  for (let i = 1; i <= 8; i++) {
    const dy = rawDaYun[i];
    if (!dy) continue;
    const gz = dy.getGanZhi();
    if (!gz || gz.length < 2) continue;
    const s = gz[0];
    const b = gz[1];
    const sEl = STEM_META[s]?.element ?? 'Earth';
    const bEl = BRANCH_META[b]?.element ?? 'Earth';

    let score = 56;
    if (favorableElements.includes(sEl)) score += favorableElements[0] === sEl ? 14 : 10;
    else if (unfavorableElements.includes(sEl)) score -= 11;

    if (favorableElements.includes(bEl)) score += favorableElements[0] === bEl ? 20 : 14;
    else if (unfavorableElements.includes(bEl)) score -= 14;

    if (GENERATES[sEl] === bEl) score += 4;
    if (CONTROLS[sEl] === bEl) score -= 3;

    const clampedScore = Math.max(30, Math.min(95, Math.round(score)));
    const startAge = dy.getStartAge();
    const startYear = dy.getStartYear();
    const narrative = describeDecade(sEl, bEl, clampedScore, dmEl);

    luckCycles.push({
      index: i,
      startAge,
      endAge: startAge + 9,
      startYear,
      endYear: startYear + 9,
      ganZhi: gz,
      stem: s,
      branch: b,
      stemElement: sEl,
      branchElement: bEl,
      score: clampedScore,
      trend: narrative.trend,
      theme: narrative.theme,
      advice: narrative.advice,
    });
  }

  const peakCycle =
    luckCycles.reduce((best, cur) => (cur.score > best.score ? cur : best), luckCycles[0]) ??
    luckCycles[0];

  const birthYear = solar.getYear();
  const currentYear = new Date().getFullYear();
  const currentAge = Math.max(1, Math.min(99, currentYear - birthYear));

  const annualTransits = buildAnnualTransits(
    pillars[2].branch,
    pillars[0].branch,
    favorableElements,
    unfavorableElements,
    focus
  );

  // Deterministic 4D Destiny Profile scores (64 - 95)
  const balanceSpread = Math.max(...Object.values(elementsPercent)) - Math.min(...Object.values(elementsPercent));
  const dimensions: DestinyDimensions = {
    career: Math.min(95, Math.max(66, Math.round(70 + elementsPercent[officerEl] * 0.55 + (peakCycle.score - 55) * 0.3))),
    wealth: Math.min(95, Math.max(64, Math.round(68 + elementsPercent[wealthEl] * 0.65 + elementsPercent[outputEl] * 0.35))),
    love: Math.min(94, Math.max(65, Math.round(86 - balanceSpread * 0.32 + (SIX_HARMONY[pillars[2].branch] === pillars[1].branch ? 7 : 0)))),
    mentors: Math.min(95, Math.max(66, Math.round(72 + elementsPercent[resourceEl] * 0.55 + (strength === 'balanced' ? 8 : 2)))),
  };

  const zodiacRaw = lunar.getYearShengXiao();

  return {
    birthYear,
    currentAge,
    focus,
    solarDateStr: `${birthYear}-${String(solar.getMonth()).padStart(2, '0')}-${String(
      solar.getDay()
    ).padStart(2, '0')} ${String(input.hour).padStart(2, '0')}:${String(input.minute).padStart(
      2,
      '0'
    )}`,
    lunarDateStr: `${lunar.getYearInGanZhi()}年 ${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
    zodiac: ZODIAC_MAP[zodiacRaw] ?? { en: zodiacRaw, 'zh-TW': zodiacRaw },
    pillars,
    dayMaster,
    elementsScore,
    elementsPercent,
    strength,
    favorableElements,
    unfavorableElements,
    luckCycles,
    peakCycle,
    annualTransits,
    dimensions,
  };
}
