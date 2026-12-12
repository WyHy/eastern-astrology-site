import { astro } from 'iztro';
import type { BirthInput } from './baziEngine';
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
  palaces: ZiWeiPalaceView[];
}

/** Convert 24h hour to iztro timeIndex (0: 00:00-00:59 Early Zi, 1: 01-02 Chou ... 12: 23:00-23:59 Late Zi) */
export function hourToIztroTimeIndex(hour: number): number {
  if (hour === 0) return 0;
  if (hour === 23) return 12;
  return Math.floor((hour + 1) / 2);
}

/** Classical San Fang Si Zheng (Triangle + Opposite Palace) indices in a 12-palace ring */
export function getSanFangSiZheng(index: number): number[] {
  return [index, (index + 4) % 12, (index + 8) % 12, (index + 6) % 12];
}

export function calculateZiWei(input: BirthInput): ZiWeiChartResult {
  const dateStr = `${input.year}-${input.month}-${input.day}`;
  const timeIdx = hourToIztroTimeIndex(input.hour);
  const genderStr = input.gender;

  const chartEn =
    input.calendar === 'solar'
      ? astro.bySolar(dateStr, timeIdx, genderStr, true, 'en-US')
      : astro.byLunar(dateStr, timeIdx, genderStr, Boolean(input.isLeapMonth), true, 'en-US');

  const chartZh =
    input.calendar === 'solar'
      ? astro.bySolar(dateStr, timeIdx, genderStr, true, 'zh-TW')
      : astro.byLunar(dateStr, timeIdx, genderStr, Boolean(input.isLeapMonth), true, 'zh-TW');

  let lifePalaceIndex = 0;

  const palaces: ZiWeiPalaceView[] = chartZh.palaces.map((pZh, idx) => {
    const pEn = chartEn.palaces[idx];
    const isLifePalace = pZh.name === '命宮' || pZh.name === '命宫' || pEn.name.toLowerCase() === 'soul';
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
    palaces,
  };
}
