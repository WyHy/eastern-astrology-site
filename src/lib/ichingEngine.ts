import { Solar } from 'lunar-javascript';
import type { BilingualText } from '@/data/dayMasters';

export interface DailyAlmanac {
  solarDate: string;
  lunarDate: string;
  ganZhi: string;
  naYin: string;
  yi: string[];
  ji: string[];
  wealthDir: string;
  joyDir: string;
}

export interface HexagramReading {
  number: number;
  symbol: string;
  name: BilingualText;
  judgment: BilingualText;
  action: BilingualText;
  lines: (0 | 1)[]; // bottom to top: 1 = Yang solid, 0 = Yin broken
}

const HEXAGRAMS: Omit<HexagramReading, 'lines'>[] = [
  {
    number: 1,
    symbol: '䷀',
    name: { en: 'Qian · The Creative Heaven', 'zh-TW': '乾為天（上上卦）' },
    judgment: { en: 'Pure initiative, clarity, and sovereign momentum.', 'zh-TW': '剛健中正、自強不息，適合主動開創與立下長遠志向。' },
    action: { en: 'Lead boldly on your highest-priority project today; avoid hesitation.', 'zh-TW': '今日宜果斷拍板核心計畫，展現主導力，切忌猶豫觀望。' },
  },
  {
    number: 2,
    symbol: '䷁',
    name: { en: 'Kun · The Receptive Earth', 'zh-TW': '坤為地（上上卦）' },
    judgment: { en: 'Quiet strength, listening, and fertile support win the day.', 'zh-TW': '厚德載物、以柔克剛，順勢借力勝過強行硬推。' },
    action: { en: 'Listen deeply to allies and nurture foundations before scaling.', 'zh-TW': '今日宜傾聽夥伴與客戶回饋，打穩基礎，切忌急躁搶功。' },
  },
  {
    number: 11,
    symbol: '䷊',
    name: { en: 'Tai · Peace & Harmony', 'zh-TW': '地天泰（上上卦）' },
    judgment: { en: 'Heaven and Earth align—smooth communication and breakthroughs.', 'zh-TW': '三陽開泰、上下通達，阻礙消融，諸事順遂。' },
    action: { en: 'Reach out to key contacts, pitch proposals, or reconcile differences.', 'zh-TW': '極佳的談判、提案與修復關係窗口，主動聯繫貴人必有回響。' },
  },
  {
    number: 14,
    symbol: '䷍',
    name: { en: 'Da You · Great Possession', 'zh-TW': '火天大有（上上卦）' },
    judgment: { en: 'Abundance illuminated by generosity and clear standards.', 'zh-TW': '日麗中天、財祿豐盈，大方分享反而匯聚更多資源。' },
    action: { en: 'Publish your best work publicly and claim fair value for your craft.', 'zh-TW': '大膽展示你的專業作品與定價，光明正大推進商業變現。' },
  },
  {
    number: 24,
    symbol: '䷗',
    name: { en: 'Fu · The Turning Point', 'zh-TW': '地雷復（中吉卦）' },
    judgment: { en: 'A fresh cycle begins quietly after a period of contraction.', 'zh-TW': '一陽來復、否極泰來，新的轉機正在萌芽。' },
    action: { en: 'Restart one meaningful habit or revisit a promising paused idea.', 'zh-TW': '適合重啟擱置已久的好點子，小步試水溫即能看見曙光。' },
  },
  {
    number: 42,
    symbol: '䷩',
    name: { en: 'Yi · Increase & Tailwinds', 'zh-TW': '風雷益（上上卦）' },
    judgment: { en: 'Compounding momentum favors bold learning and generosity.', 'zh-TW': '損上益下、順風增益，越是利他越能收穫加倍回報。' },
    action: { en: 'Ship an upgrade that directly delights your users or team.', 'zh-TW': '今日宜推出對他人有實質價值的改進，好運與口碑將同步放大。' },
  },
  {
    number: 48,
    symbol: '䷯',
    name: { en: 'Jing · The Deep Well', 'zh-TW': '水風井（中吉卦）' },
    judgment: { en: 'True mastery is an inexhaustible source that draws people to you.', 'zh-TW': '深耕不輟、源源不絕，打磨底層實力自然吸引資源上門。' },
    action: { en: 'Invest uninterrupted focus into your core craft rather than chasing noise.', 'zh-TW': '避開短期雜訊，沉心打磨最核心的產品或技能。' },
  },
  {
    number: 50,
    symbol: '䷱',
    name: { en: 'Ding · The Sacred Cauldron', 'zh-TW': '火風鼎（上上卦）' },
    judgment: { en: 'Refinement, transformation, and elevation into a higher tier.', 'zh-TW': '革故鼎新、穩重成器，事業與聲望迎來質變升級。' },
    action: { en: 'Upgrade your positioning, design quality, or strategic circle.', 'zh-TW': '適合品牌升級、淘汰低效舊習慣，向更高層級的舞台邁進。' },
  },
  {
    number: 55,
    symbol: '䷶',
    name: { en: 'Feng · Peak Abundance', 'zh-TW': '雷火豐（上吉卦）' },
    judgment: { en: 'High energy and visibility—act decisively while the sun is high.', 'zh-TW': '盛大豐明、聲勢正旺，宜把握當下窗口迅速落地成果。' },
    action: { en: 'Execute your boldest launch or outreach while momentum peaks.', 'zh-TW': '趁勢推動發佈與曝光，同時保持清醒，切忌驕傲鬆懈。' },
  },
  {
    number: 63,
    symbol: '䷾',
    name: { en: 'Ji Ji · Completion & Vigilance', 'zh-TW': '水火既濟（中吉卦）' },
    judgment: { en: 'Elements sit in balance; protect quality at the finish line.', 'zh-TW': '水火相交、功成有望，最後一哩路更需細心守成。' },
    action: { en: 'Double-check details, close open loops, and lock in your gains.', 'zh-TW': '今日宜收尾驗收、補齊細節漏洞，讓既有成果穩妥入袋。' },
  },
];

export function getDailyAlmanac(): DailyAlmanac {
  const now = new Date();
  const solar = Solar.fromDate(now);
  const lunar = solar.getLunar();

  return {
    solarDate: `${solar.getYear()}-${String(solar.getMonth()).padStart(2, '0')}-${String(
      solar.getDay()
    ).padStart(2, '0')}`,
    lunarDate: `${lunar.getYearInGanZhi()}年 ${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
    ganZhi: `${lunar.getYearInGanZhi()} · ${lunar.getMonthInGanZhi()} · ${lunar.getDayInGanZhi()}`,
    naYin: lunar.getDayNaYin(),
    yi: lunar.getDayYi().slice(0, 6),
    ji: lunar.getDayJi().slice(0, 5),
    wealthDir: lunar.getDayPositionCaiDesc(),
    joyDir: lunar.getDayPositionXiDesc(),
  };
}

export function castIChingHexagram(): HexagramReading {
  const lines: (0 | 1)[] = Array.from({ length: 6 }, () => (Math.random() > 0.5 ? 1 : 0));
  const seed = lines.reduce<number>((acc, bit, idx) => acc + (bit << idx), 0);
  const chosen = HEXAGRAMS[seed % HEXAGRAMS.length];
  return {
    ...chosen,
    lines,
  };
}
