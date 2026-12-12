export interface CitySolarInfo {
  id: string;
  en: string;
  zh: string;
  region: string;
  longitude: number; // East positive, West negative
  stdMeridian: number; // Standard time meridian (UTC offset * 15)
}

/**
 * Curated global & Chinese-diaspora city database for 100% offline True Solar Time calibration.
 * Formula: offsetMinutes = Math.round((longitude - stdMeridian) * 4)
 */
export const SOLAR_CITIES: CitySolarInfo[] = [
  { id: 'none', en: 'Standard Local Clock (No Offset)', zh: '按標準當地時間（不校準）', region: 'Default', longitude: 120, stdMeridian: 120 },
  // Greater China & East Asia
  { id: 'beijing', en: 'Beijing, China', zh: '北京 (中國)', region: 'Asia', longitude: 116.41, stdMeridian: 120 },
  { id: 'shanghai', en: 'Shanghai, China', zh: '上海 (中國)', region: 'Asia', longitude: 121.47, stdMeridian: 120 },
  { id: 'guangzhou', en: 'Guangzhou, China', zh: '廣州 (中國)', region: 'Asia', longitude: 113.26, stdMeridian: 120 },
  { id: 'shenzhen', en: 'Shenzhen, China', zh: '深圳 (中國)', region: 'Asia', longitude: 114.06, stdMeridian: 120 },
  { id: 'chengdu', en: 'Chengdu, China', zh: '成都 (中國)', region: 'Asia', longitude: 104.07, stdMeridian: 120 },
  { id: 'hangzhou', en: 'Hangzhou, China', zh: '杭州 (中國)', region: 'Asia', longitude: 120.15, stdMeridian: 120 },
  { id: 'wuhan', en: 'Wuhan, China', zh: '武漢 (中國)', region: 'Asia', longitude: 114.30, stdMeridian: 120 },
  { id: 'xian', en: 'Xi’an, China', zh: '西安 (中國)', region: 'Asia', longitude: 108.94, stdMeridian: 120 },
  { id: 'urumqi', en: 'Urumqi, China', zh: '烏魯木齊 (中國)', region: 'Asia', longitude: 87.62, stdMeridian: 120 },
  { id: 'taipei', en: 'Taipei, Taiwan', zh: '台北 (台灣)', region: 'Asia', longitude: 121.56, stdMeridian: 120 },
  { id: 'kaohsiung', en: 'Kaohsiung, Taiwan', zh: '高雄 (台灣)', region: 'Asia', longitude: 120.30, stdMeridian: 120 },
  { id: 'hongkong', en: 'Hong Kong', zh: '香港', region: 'Asia', longitude: 114.17, stdMeridian: 120 },
  { id: 'singapore', en: 'Singapore', zh: '新加坡', region: 'Asia', longitude: 103.82, stdMeridian: 120 },
  { id: 'kualalumpur', en: 'Kuala Lumpur, Malaysia', zh: '吉隆坡 (馬來西亞)', region: 'Asia', longitude: 101.69, stdMeridian: 120 },
  { id: 'tokyo', en: 'Tokyo, Japan', zh: '東京 (日本)', region: 'Asia', longitude: 139.69, stdMeridian: 135 },
  { id: 'seoul', en: 'Seoul, South Korea', zh: '首爾 (韓國)', region: 'Asia', longitude: 126.98, stdMeridian: 135 },
  { id: 'bangkok', en: 'Bangkok, Thailand', zh: '曼谷 (泰國)', region: 'Asia', longitude: 100.50, stdMeridian: 105 },
  // North America
  { id: 'newyork', en: 'New York, USA (EST)', zh: '紐約 (美國)', region: 'Americas', longitude: -74.01, stdMeridian: -75 },
  { id: 'losangeles', en: 'Los Angeles, USA (PST)', zh: '洛杉磯 (美國)', region: 'Americas', longitude: -118.24, stdMeridian: -120 },
  { id: 'sanfrancisco', en: 'San Francisco, USA (PST)', zh: '舊金山 (美國)', region: 'Americas', longitude: -122.42, stdMeridian: -120 },
  { id: 'seattle', en: 'Seattle, USA (PST)', zh: '西雅圖 (美國)', region: 'Americas', longitude: -122.33, stdMeridian: -120 },
  { id: 'chicago', en: 'Chicago, USA (CST)', zh: '芝加哥 (美國)', region: 'Americas', longitude: -87.63, stdMeridian: -90 },
  { id: 'houston', en: 'Houston, USA (CST)', zh: '休斯頓 (美國)', region: 'Americas', longitude: -95.37, stdMeridian: -90 },
  { id: 'toronto', en: 'Toronto, Canada (EST)', zh: '多倫多 (加拿大)', region: 'Americas', longitude: -79.38, stdMeridian: -75 },
  { id: 'vancouver', en: 'Vancouver, Canada (PST)', zh: '溫哥華 (加拿大)', region: 'Americas', longitude: -123.12, stdMeridian: -120 },
  // Europe & Oceania
  { id: 'london', en: 'London, UK (GMT)', zh: '倫敦 (英國)', region: 'Europe', longitude: -0.13, stdMeridian: 0 },
  { id: 'paris', en: 'Paris, France (CET)', zh: '巴黎 (法國)', region: 'Europe', longitude: 2.35, stdMeridian: 15 },
  { id: 'berlin', en: 'Berlin, Germany (CET)', zh: '柏林 (德國)', region: 'Europe', longitude: 13.40, stdMeridian: 15 },
  { id: 'sydney', en: 'Sydney, Australia (AEST)', zh: '雪梨 (澳洲)', region: 'Oceania', longitude: 151.21, stdMeridian: 150 },
  { id: 'melbourne', en: 'Melbourne, Australia (AEST)', zh: '墨爾本 (澳洲)', region: 'Oceania', longitude: 144.96, stdMeridian: 150 },
  { id: 'auckland', en: 'Auckland, New Zealand', zh: '奧克蘭 (紐西蘭)', region: 'Oceania', longitude: 174.76, stdMeridian: 180 },
];

export const CITY_BY_ID: Record<string, CitySolarInfo> = Object.fromEntries(
  SOLAR_CITIES.map((c) => [c.id, c])
);

/** Returns True Solar Time offset in minutes relative to standard civil clock */
export function getSolarOffsetMinutes(cityId?: string): number {
  if (!cityId || cityId === 'none') return 0;
  const city = CITY_BY_ID[cityId];
  if (!city) return 0;
  return Math.round((city.longitude - city.stdMeridian) * 4);
}
