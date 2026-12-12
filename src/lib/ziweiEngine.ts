import { astro } from 'iztro';
import type { BirthInput } from './baziEngine';
import { getSolarOffsetMinutes } from '@/data/cities';
import { matchMajorStarMeta, type ZiWeiStarMeta } from '@/data/ziweiStars';

export interface ZiWeiStarItem {
  nameEn: string;
  nameZh: string;
  brightnessEn: string;
  brightnessZh: string;
  mutagenEn: string;
  mutagenZh: string;
  meta?: ZiWeiStarMeta;
}

export interface ZiWeiPalaceView {
  index: number;
  nameEn: string;
  nameZh: string;
  yearly2026NameEn: string;
  yearly2026NameZh: string;
  isYearly2026Life: boolean;
  isBodyPalace: boolean;
  isLifePalace: boolean;
  heavenlyStem: string;
  earthlyBranch: string;
  majorStars: ZiWeiStarItem[];
  minorStars: { nameEn: string; nameZh: string; mutagenZh: string }[];
  decadalRange: [number, number];
}

export interface ZiWeiChartResult {
  fiveElementsClassEn: string;
  fiveElementsClassZh: string;
  soulEn: string;
  soulZh: string;
  bodyEn: string;
  bodyZh: string;
  lifePalaceIndex: number;
  yearly2026LifeIndex: number;
  yearly2026MutagenZh: string[]; // [Lu, Quan, Ke, Ji]
  yearly2026MutagenEn: string[];
  palaces: ZiWeiPalaceView[];
}

export function hourToIztroTimeIndex(hour: number): number {
  if (hour === 0) return 0;
  if (hour === 23) return 12;
  return Math.floor((hour + 1) / 2);
}

export function getSanFangSiZheng(index: number): number[] {
  return [index, (index + 4) % 12, (index + 8) % 12, (index + 6) % 12];
}

export function calculateZiWei(input: BirthInput): ZiWeiChartResult {
  const offset = getSolarOffsetMinutes(input.cityId);
  let y = input.year;
  let m = input.month;
  let d = input.day;
  let h = input.hour;

  if (input.calendar === 'solar' && offset !== 0) {
    const dt = new Date(input.year, input.month - 1, input.day, input.hour, input.minute + offset);
    y = dt.getFullYear();
    m = dt.getMonth() + 1;
    d = dt.getDate();
    h = dt.getHours();
  }

  const dateStr = `${y}-${m}-${d}`;
  const timeIdx = hourToIztroTimeIndex(h);
  const genderStr = input.gender;

  const chartEn =
    input.calendar === 'solar'
      ? astro.bySolar(dateStr, timeIdx, genderStr, true, 'en-US')
      : astro.byLunar(dateStr, timeIdx, genderStr, Boolean(input.isLeapMonth), true, 'en-US');

  const chartZh =
    input.calendar === 'solar'
      ? astro.bySolar(dateStr, timeIdx, genderStr, true, 'zh-TW')
      : astro.byLunar(dateStr, timeIdx, genderStr, Boolean(input.isLeapMonth), true, 'zh-TW');

  const horoEn = chartEn.horoscope('2026-6-15');
  const horoZh = chartZh.horoscope('2026-6-15');
  const yearly2026LifeIndex = horoZh.yearly?.index ?? 0;
  const yearlyNamesZh: string[] = horoZh.yearly?.palaceNames ?? [];
  const yearlyNamesEn: string[] = horoEn.yearly?.palaceNames ?? [];

  let lifePalaceIndex = 0;

  const palaces: ZiWeiPalaceView[] = chartZh.palaces.map((pZh, idx) => {
    const pEn = chartEn.palaces[idx];
    const isLifePalace =
      pZh.name === '命宮' || pZh.name === '命宫' || pEn.name.toLowerCase() === 'soul';
    if (isLifePalace) {
      lifePalaceIndex = idx;
    }

    const majorStars: ZiWeiStarItem[] = pZh.majorStars.map((sZh, sIdx) => {
      const sEn = pEn.majorStars[sIdx];
      return {
        nameEn: sEn?.name ?? sZh.name,
        nameZh: sZh.name,
        brightnessEn: sEn?.brightness ?? '',
        brightnessZh: sZh.brightness ?? '',
        mutagenEn: sEn?.mutagen ?? '',
        mutagenZh: sZh.mutagen ?? '',
        meta: matchMajorStarMeta(sZh.name),
      };
    });

    const minorStars = pZh.minorStars.map((sZh, sIdx) => {
      const sEn = pEn.minorStars[sIdx];
      return {
        nameEn: sEn?.name ?? sZh.name,
        nameZh: sZh.name,
        mutagenZh: sZh.mutagen ?? '',
      };
    });

    return {
      index: idx,
      nameEn: pEn.name,
      nameZh: pZh.name,
      yearly2026NameEn: yearlyNamesEn[idx] ?? pEn.name,
      yearly2026NameZh: yearlyNamesZh[idx] ?? pZh.name,
      isYearly2026Life: idx === yearly2026LifeIndex,
      isBodyPalace: pZh.isBodyPalace,
      isLifePalace,
      heavenlyStem: pZh.heavenlyStem,
      earthlyBranch: pZh.earthlyBranch,
      majorStars,
      minorStars,
      decadalRange: pZh.decadal?.range ?? [0, 0],
    };
  });

  return {
    fiveElementsClassEn: chartEn.fiveElementsClass,
    fiveElementsClassZh: chartZh.fiveElementsClass,
    soulEn: chartEn.soul,
    soulZh: chartZh.soul,
    bodyEn: chartEn.body,
    bodyZh: chartZh.body,
    lifePalaceIndex,
    yearly2026LifeIndex,
    yearly2026MutagenZh: horoZh.yearly?.mutagen ?? [],
    yearly2026MutagenEn: horoEn.yearly?.mutagen ?? [],
    palaces,
  };
}
