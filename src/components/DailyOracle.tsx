import React, { useEffect, useState } from 'react';
import { Compass, Sparkles, RefreshCw } from 'lucide-react';
import {
  castIChingHexagram,
  getDailyAlmanac,
  type DailyAlmanac,
  type HexagramReading,
} from '@/lib/ichingEngine';
import { getInitialLocale, pickText, toSimplified, type Locale } from '@/lib/i18n';
import { trackEvent } from '@/lib/analytics';

export const DailyOracle: React.FC = () => {
  const [locale, setLocale] = useState<Locale>('en');
  const [almanac, setAlmanac] = useState<DailyAlmanac | null>(null);
  const [hexagram, setHexagram] = useState<HexagramReading | null>(null);
  const [casting, setCasting] = useState(false);

  const fmtZh = (s: string) => (locale === 'zh-CN' ? toSimplified(s) : s);

  useEffect(() => {
    setLocale(getInitialLocale());
    setAlmanac(getDailyAlmanac());
    const handler = (e: Event) => {
      const d = (e as CustomEvent).detail;
      if (d === 'en' || d === 'zh-TW' || d === 'zh-CN') setLocale(d);
    };
    window.addEventListener('tianming:locale-change', handler);
    return () => window.removeEventListener('tianming:locale-change', handler);
  }, []);

  function handleCast() {
    setCasting(true);
    trackEvent('daily_iching_cast', { locale });
    setTimeout(() => {
      setHexagram(castIChingHexagram());
      setCasting(false);
    }, 850);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3.5 py-1 text-xs font-medium text-gold">
          <Compass className="h-3.5 w-3.5" />
          <span>{locale === 'en' ? 'Daily Eastern Almanac & I-Ching' : fmtZh('今日黃曆宜忌 × 易經每日一卦')}</span>
        </div>
        <h1 className="mt-4 font-serif text-4xl font-semibold text-ivory sm:text-5xl">
          {locale === 'en' ? 'Daily Cosmic Energy & I-Ching Oracle' : fmtZh('每日東方能量與易經起卦')}
        </h1>
        <p className="mt-3 text-base text-ash">
          {locale === 'en'
            ? 'Check today’s classical lunar Stem-Branch almanac and cast a focused 6-line I-Ching hexagram for clarity on your immediate decision.'
            : fmtZh('查看今日精準農曆干支宜忌、財神與喜神方位，並靜心默念當下問題搖出一卦，獲得易經策略指引。')}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Today's Classical Almanac */}
        {almanac && (
          <div className="celestial-card rounded-3xl p-6 sm:p-8 lg:col-span-5 space-y-5">
            <div className="border-b border-gold/15 pb-4">
              <div className="font-mono text-xs text-gold">{almanac.solarDate}</div>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-ivory">
                {fmtZh(almanac.lunarDate)}
              </h2>
              <div className="mt-1 text-xs text-ash">
                {almanac.ganZhi} · {fmtZh(almanac.naYin)}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-gold/20 bg-obsidian/80 p-3.5">
                <div className="text-ash">{locale === 'en' ? 'Wealth Direction' : fmtZh('今日財神方位')}</div>
                <div className="mt-1 font-serif text-lg font-semibold text-gold-bright">
                  {fmtZh(almanac.wealthDir)}
                </div>
              </div>
              <div className="rounded-xl border border-gold/20 bg-obsidian/80 p-3.5">
                <div className="text-ash">{locale === 'en' ? 'Joy Direction' : fmtZh('今日喜神方位')}</div>
                <div className="mt-1 font-serif text-lg font-semibold text-ivory">
                  {fmtZh(almanac.joyDir)}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="rounded-xl border border-wood/25 bg-wood/10 p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-wood">
                  {locale === 'en' ? 'Auspicious Today (宜)' : '今日宜'}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {almanac.yi.map((item) => (
                    <span key={item} className="rounded-lg bg-obsidian/70 px-2.5 py-1 text-xs text-ivory">
                      {fmtZh(item)}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-cinnabar/25 bg-cinnabar/10 p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-cinnabar">
                  {locale === 'en' ? 'Avoid Today (忌)' : '今日忌'}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {almanac.ji.map((item) => (
                    <span key={item} className="rounded-lg bg-obsidian/70 px-2.5 py-1 text-xs text-ivory/85">
                      {fmtZh(item)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Right: Daily I-Ching Hexagram Casting */}
        <div className="celestial-card flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-7">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
              {locale === 'en' ? 'I-Ching 6-Line Oracle' : fmtZh('周易六爻・靜心起卦')}
            </div>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-ivory">
              {locale === 'en' ? 'Cast Your Daily Hexagram' : fmtZh('默念心中所問，搖出今日一卦')}
            </h2>

            {hexagram ? (
              <div className="mt-6 rounded-2xl border border-gold/30 bg-obsidian/85 p-6 animate-fade-up">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                  {/* Visual 6 Lines */}
                  <div className="flex flex-col gap-2 w-28 shrink-0">
                    {[...hexagram.lines].reverse().map((bit, i) => (
                      <div key={i} className="flex items-center justify-between gap-2">
                        {bit === 1 ? (
                          <div className="h-2.5 w-full rounded-sm bg-gold-bright" />
                        ) : (
                          <>
                            <div className="h-2.5 w-[44%] rounded-sm bg-gold/75" />
                            <div className="h-2.5 w-[44%] rounded-sm bg-gold/75" />
                          </>
                        )}
                      </div>
                    ))}
                  </div>

                  <div>
                    <div className="flex items-center gap-2 font-mono text-xs text-gold">
                      <span>HEXAGRAM #{hexagram.number}</span>
                      <span className="text-2xl leading-none">{hexagram.symbol}</span>
                    </div>
                    <h3 className="mt-1 font-serif text-2xl font-semibold text-ivory">
                      {pickText(hexagram.name, locale)}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ivory/90">
                      {pickText(hexagram.judgment, locale)}
                    </p>
                  </div>
                </div>

                <div className="mt-5 rounded-xl border border-gold/20 bg-gold/10 p-4 text-xs leading-relaxed text-ivory">
                  <span className="font-semibold text-gold-bright">
                    {locale === 'en' ? 'Today’s Action: ' : fmtZh('今日行動建議：')}
                  </span>
                  {pickText(hexagram.action, locale)}
                </div>
              </div>
            ) : (
              <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-gold/25 bg-obsidian/50 py-14 text-center">
                <div className={`font-serif text-5xl text-gold ${casting ? 'animate-spin-ritual' : ''}`}>
                  ☯
                </div>
                <p className="mt-4 max-w-sm text-sm text-ash">
                  {casting
                    ? locale === 'en'
                      ? 'Tossing three bronze coins six times…'
                      : fmtZh('正在擲出六次古銅錢推演卦象…')
                    : locale === 'en'
                      ? 'Hold one clear question in mind—career, timing, or relationship—then cast.'
                      : fmtZh('心無雜念地聚焦一個具體問題（事業、決策或感情），點擊下方按鈕起卦。')}
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleCast}
              disabled={casting}
              className="btn-tactile inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-bright to-gold px-6 py-3 text-sm font-bold text-obsidian shadow-lg hover:brightness-105 cursor-pointer disabled:opacity-60"
            >
              {hexagram ? <RefreshCw className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
              {hexagram
                ? locale === 'en' ? 'Cast Another Hexagram' : fmtZh('重新靜心起卦')
                : locale === 'en' ? 'Cast Daily Hexagram' : fmtZh('立即搖卦')}
            </button>

            <a href="/#calculator" className="text-xs font-semibold text-gold hover:underline">
              {locale === 'en' ? 'Cast Full BaZi Birth Chart →' : fmtZh('排定完整個人八字紫微命盤 →')}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
