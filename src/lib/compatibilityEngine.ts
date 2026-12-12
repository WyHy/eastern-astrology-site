import {
  calculateBaZi,
  CONTROLS,
  GENERATES,
  SIX_CLASH,
  SIX_HARMONY,
  type BaZiChartResult,
  type BirthInput,
} from './baziEngine';
import { ELEMENT_META, type BilingualText } from '@/data/dayMasters';

const STEM_COMBINATIONS: Record<string, string> = {
  甲: '己', 己: '甲', 乙: '庚', 庚: '乙', 丙: '辛', 辛: '丙',
  丁: '壬', 壬: '丁', 戊: '癸', 癸: '戊',
};

export interface CompatibilityResult {
  personA: BaZiChartResult;
  personB: BaZiChartResult;
  overallScore: number;
  romanceScore: number;
  businessScore: number;
  communicationScore: number;
  bondTitle: BilingualText;
  chemistryBadges: BilingualText[];
  summary: BilingualText;
  advice: BilingualText;
}

export function calculateCompatibility(inputA: BirthInput, inputB: BirthInput): CompatibilityResult {
  const personA = calculateBaZi(inputA);
  const personB = calculateBaZi(inputB);

  const stemA = personA.pillars[2].stem;
  const stemB = personB.pillars[2].stem;
  const branchA = personA.pillars[2].branch;
  const branchB = personB.pillars[2].branch;
  const elA = personA.dayMaster.element;
  const elB = personB.dayMaster.element;

  let overall = 68;
  let romance = 66;
  let business = 68;
  let communication = 67;
  const badges: BilingualText[] = [];

  // 1. Heavenly Stem Five Combinations (天干五合)
  if (STEM_COMBINATIONS[stemA] === stemB) {
    overall += 14;
    romance += 16;
    communication += 12;
    badges.push({ en: 'Heavenly Stem Union (天干五合)', 'zh-TW': '日主天干五合・天生磁場相吸' });
  }

  // 2. Day Branch Six Harmony / Clash (日支夫妻宮六合 / 六沖)
  if (SIX_HARMONY[branchA] === branchB) {
    overall += 12;
    romance += 15;
    badges.push({ en: 'Spouse Palace Six Harmony (夫妻宮六合)', 'zh-TW': '日支夫妻宮六合・默契深厚' });
  } else if (SIX_CLASH[branchA] === branchB) {
    overall -= 6;
    romance -= 5;
    communication -= 7;
    badges.push({ en: 'Dynamic Spark / Clash (日支相沖)', 'zh-TW': '日支相沖・張力強烈需多溝通' });
  }

  // 3. Elemental Complementarity (喜用神互補)
  const bSupportsA = personA.favorableElements.some((el) => personB.elementsPercent[el] >= 22);
  const aSupportsB = personB.favorableElements.some((el) => personA.elementsPercent[el] >= 22);

  if (bSupportsA && aSupportsB) {
    overall += 12;
    business += 16;
    romance += 8;
    badges.push({ en: 'Mutual Useful-God Synergy (喜用神雙向互補)', 'zh-TW': '喜用神雙向互補・彼此旺運' });
  } else if (bSupportsA || aSupportsB) {
    overall += 6;
    business += 9;
    badges.push({ en: 'One-Way Elemental Boost (五行單向補益)', 'zh-TW': '五行互補・能量共振' });
  }

  // 4. Productive / Controlling Day Master relationship
  if (GENERATES[elA] === elB || GENERATES[elB] === elA) {
    communication += 10;
    romance += 6;
    badges.push({ en: 'Productive Elemental Flow (五行相生)', 'zh-TW': '日主相生・滋養互助' });
  } else if (CONTROLS[elA] === elB || CONTROLS[elB] === elA) {
    business += 8;
    badges.push({ en: 'Complementary Polarity (剛柔制衡)', 'zh-TW': '陰陽制衡・事業互補' });
  } else if (elA === elB) {
    communication += 9;
    badges.push({ en: 'Same-Element Kindred Spirits (同氣相求)', 'zh-TW': '同五行共振・價值觀相近' });
  }

  const clamp = (v: number) => Math.max(48, Math.min(98, Math.round(v)));
  const overallScore = clamp(overall);
  const romanceScore = clamp(romance);
  const businessScore = clamp(business);
  const communicationScore = clamp(communication);

  const bondTitle: BilingualText =
    overallScore >= 86
      ? { en: 'Magnetic Soul-Ally Pairing', 'zh-TW': '天作之合・能量雙向加成' }
      : overallScore >= 74
        ? { en: 'High-Synergy Growth Partners', 'zh-TW': '高契合度・共贏成長拍檔' }
        : { en: 'Dynamic Polarity & Catalytic Bond', 'zh-TW': '張力互補・磨合生輝組合' };

  const favA = ELEMENT_META[personA.favorableElements[0] ?? 'Water'];
  const favB = ELEMENT_META[personB.favorableElements[0] ?? 'Wood'];

  const summary: BilingualText = {
    en: `${personA.dayMaster.name.en} (${personA.dayMaster.archetype.en}) meets ${personB.dayMaster.name.en} (${personB.dayMaster.archetype.en}). Together, your charts create a ${overallScore}/100 elemental synergy—blending ${personA.dayMaster.element} drive with ${personB.dayMaster.element} perspective.`,
    'zh-TW': `${personA.dayMaster.name['zh-TW']}（${personA.dayMaster.archetype['zh-TW']}）遇上 ${personB.dayMaster.name['zh-TW']}（${personB.dayMaster.archetype['zh-TW']}），雙方綜合契合指數達 ${overallScore}/100，在情感互動與現實目標上形成鮮明能量交會。`,
  };

  const advice: BilingualText = {
    en: `To unlock the highest version of this partnership, lean into shared ${favA.en} and ${favB.en} routines—such as ${favA.industries.en.split(',')[0].toLowerCase()} goals or travel toward the ${favA.directions.en}.`,
    'zh-TW': `這段關係最佳的相處心法，是善用雙方喜用五行「${favA['zh-TW']}」與「${favB['zh-TW']}」建立共同目標，在分工上各自發揮強項、避免在情緒高點硬碰硬。`,
  };

  return {
    personA,
    personB,
    overallScore,
    romanceScore,
    businessScore,
    communicationScore,
    bondTitle,
    chemistryBadges: badges,
    summary,
    advice,
  };
}
