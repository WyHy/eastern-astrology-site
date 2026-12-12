import React, { useState } from 'react';
import type { LuckCyclePoint, YearlyCandle } from '@/lib/baziEngine';
import { ELEMENT_META } from '@/data/dayMasters';
import { pickText, UI_TEXT, type Locale } from '@/lib/i18n';
import { trackEvent } from '@/lib/analytics';

interface Props {
  cycles: LuckCyclePoint[];
  yearlyKLine: YearlyCandle[];
  peakCycle: LuckCyclePoint;
  currentAge: number;
  locale: Locale;
}

export const LifeCurveChart: React.FC<Props> = ({
  cycles,
  yearlyKLine,
  peakCycle,
  currentAge,
  locale,
}) => {
  const t = UI_TEXT[locale];
  const [mode, setMode] = useState<'decade' | 'yearly'>('decade');
  const currentDecadeIdx = cycles.findIndex(
    (c) => currentAge >= c.startAge && currentAge <= c.endAge
  );

  const [selectedIdx, setSelectedIdx] = useState<number>(
    currentDecadeIdx >= 0
      ? currentDecadeIdx
      : Math.max(
          0,
          cycles.findIndex((c) => c.index === peakCycle?.index)
        )
  );

  const [selectedAge, setSelectedAge] = useState<number>(
    Math.min(80, Math.max(1, currentAge))
  );

  if (!cycles.length) return null;

  const width = 760;
  const height = 285;
  const padX = 48;
  const padTop = 44;
  const padBottom = 48;
  const innerW = width - padX * 2;
  const innerH = height - padTop - padBottom;

  const points = cycles.map((c, idx) => {
    const x = padX + (cycles.length === 1 ? innerW / 2 : (idx / (cycles.length - 1)) * innerW);
    const y = padTop + ((100 - c.score) / 80) * innerH;
    return { x, y, cycle: c };
  });

  const linePath = points
    .map((pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = points[i - 1];
      const cx = (prev.x + pt.x) / 2;
      return `C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
    })
    .join(' ');

  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padBottom} L ${points[0].x} ${height - padBottom} Z`;

  const active = cycles[selectedIdx] ?? cycles[0];
  const activeCandle = yearlyKLine.find((c) => c.age === selectedAge) ?? yearlyKLine[0];
  const stemColor = ELEMENT_META[active.stemElement].color;
  const branchColor = ELEMENT_META[active.branchElement].color;

  function switchMode(next: 'decade' | 'yearly') {
    setMode(next);
    trackEvent('kline_mode_toggled', { mode: next });
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h3 className="font-serif text-2xl font-semibold text-ivory sm:text-3xl">{t.curveTitle}</h3>
          <p className="mt-1 text-sm text-ash">{t.curveSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View Toggle: 10-Year Curve vs 80-Year Yearly K-Line */}
          <div className="inline-flex rounded-xl border border-gold/25 bg-obsidian/90 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => switchMode('decade')}
              className={`btn-tactile rounded-lg px-3 py-1.5 cursor-pointer ${
                mode === 'decade' ? 'bg-gold text-obsidian' : 'text-ash hover:text-ivory'
              }`}
            >
              {locale === 'en' ? '10-Yr Curve' : locale === 'zh-CN' ? '十年大运折线' : '十年大運折線'}
            </button>
            <button
              type="button"
              onClick={() => switchMode('yearly')}
              className={`btn-tactile rounded-lg px-3 py-1.5 cursor-pointer ${
                mode === 'yearly' ? 'bg-gold text-obsidian' : 'text-ash hover:text-ivory'
              }`}
            >
              {locale === 'en' ? '80-Yr K-Line Candles' : locale === 'zh-CN' ? '80年逐年K线蜡烛' : '80年逐年K線蠟燭'}
            </button>
          </div>
        </div>
      </div>

      {/* MODE A: 10-YEAR MACRO CURVE */}
      {mode === 'decade' ? (
        <>
          <div className="celestial-card overflow-x-auto rounded-2xl p-4 sm:p-6">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="h-auto w-full min-w-[560px]"
              role="img"
              aria-label={t.curveTitle}
            >
              <defs>
                <linearGradient id="curveAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D8B36A" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#D8B36A" stopOpacity="0.01" />
                </linearGradient>
                <linearGradient id="curveStrokeGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#9A7E48" />
                  <stop offset="50%" stopColor="#EED195" />
                  <stop offset="100%" stopColor="#D8B36A" />
                </linearGradient>
              </defs>

              {[80, 60, 40].map((val) => {
                const y = padTop + ((100 - val) / 80) * innerH;
                return (
                  <g key={val}>
                    <line
                      x1={padX}
                      x2={width - padX}
                      y1={y}
                      y2={y}
                      stroke="rgba(216,179,106,0.12)"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={12}
                      y={y + 4}
                      fill="rgba(154,149,139,0.7)"
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              <path d={areaPath} fill="url(#curveAreaGrad)" />
              <path d={linePath} fill="none" stroke="url(#curveStrokeGrad)" strokeWidth="2.75" />

              {points.map((pt, i) => {
                const isSelected = i === selectedIdx;
                const isPeak = pt.cycle.index === peakCycle.index;
                const isCurrent = i === currentDecadeIdx;
                return (
                  <g
                    key={pt.cycle.index}
                    onClick={() => setSelectedIdx(i)}
                    className="cursor-pointer"
                  >
                    <line
                      x1={pt.x}
                      x2={pt.x}
                      y1={pt.y}
                      y2={height - padBottom}
                      stroke={
                        isCurrent
                          ? 'rgba(201,74,56,0.55)'
                          : isSelected
                            ? 'rgba(216,179,106,0.45)'
                            : 'rgba(255,255,255,0.06)'
                      }
                      strokeWidth={isSelected || isCurrent ? '1.6' : '1'}
                    />
                    {isCurrent && (
                      <>
                        <circle cx={pt.x} cy={pt.y} r="12" fill="rgba(201,74,56,0.3)" className="animate-beacon" />
                        <text
                          x={pt.x}
                          y={pt.y - 26}
                          textAnchor="middle"
                          fill="#E57363"
                          fontSize="9.5"
                          fontWeight="700"
                        >
                          {locale === 'en' ? 'YOU ARE HERE' : locale === 'zh-CN' ? '当前大运' : '當前大運'}
                        </text>
                      </>
                    )}
                    {isSelected && !isCurrent && (
                      <circle cx={pt.x} cy={pt.y} r="13" fill="rgba(216,179,106,0.16)" />
                    )}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? 6.5 : isCurrent || isPeak ? 5.8 : 4.5}
                      fill={isCurrent ? '#C94A38' : isSelected ? '#EED195' : isPeak ? '#D8B36A' : '#080A0F'}
                      stroke={isCurrent ? '#F3EDE2' : '#D8B36A'}
                      strokeWidth="2"
                    />
                    <text
                      x={pt.x}
                      y={pt.y - 12}
                      textAnchor="middle"
                      fill={isSelected ? '#EED195' : '#9A958B'}
                      fontSize="11"
                      fontWeight={isSelected ? '600' : '400'}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {pt.cycle.score}
                    </text>
                    <text
                      x={pt.x}
                      y={height - 22}
                      textAnchor="middle"
                      fill={isSelected ? '#F3EDE2' : '#9A958B'}
                      fontSize="13"
                      fontWeight={isSelected ? '700' : '500'}
                    >
                      {pt.cycle.ganZhi}
                    </text>
                    <text
                      x={pt.x}
                      y={height - 6}
                      textAnchor="middle"
                      fill="rgba(154,149,139,0.75)"
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {pt.cycle.startAge}–{pt.cycle.endAge}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="celestial-card rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gold/15 pb-4">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 flex-col items-center justify-center rounded-xl border border-gold/30 bg-obsidian font-serif text-xl font-bold">
                  <span style={{ color: stemColor }}>{active.stem}</span>
                  <span style={{ color: branchColor }} className="-mt-1">
                    {active.branch}
                  </span>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-[0.14em] text-gold">
                    {t.currentCycle} · {active.startYear}–{active.endYear} (Age {active.startAge}–{active.endAge})
                  </div>
                  <h4 className="mt-1 font-serif text-2xl font-semibold text-ivory">
                    {pickText(active.theme, locale)}
                  </h4>
                </div>
              </div>

              <div className="rounded-xl border border-gold/25 bg-obsidian/80 px-4 py-2 text-right">
                <div className="text-[11px] uppercase tracking-wider text-ash">{t.scoreLabel}</div>
                <div className="font-mono text-2xl font-semibold text-gold-bright">
                  {active.score}
                  <span className="text-xs text-ash">/100</span>
                </div>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ivory/85">{pickText(active.advice, locale)}</p>
          </div>
        </>
      ) : (
        /* MODE B: 80-YEAR YEAR-BY-YEAR K-LINE CANDLESTICK CHART */
        <>
          <div className="celestial-card overflow-x-auto rounded-2xl p-4 sm:p-6">
            <div className="mb-3 flex items-center justify-between text-xs text-ash">
              <span>
                {locale === 'en'
                  ? 'Click any yearly candle (Ages 1–80) to inspect its exact Stem-Branch energy'
                  : locale === 'zh-CN'
                    ? '点击任意流年 K 线蜡烛（1–80 岁）查看当年干支与涨跌趋势'
                    : '點擊任意流年 K 線蠟燭（1–80 歲）查看當年干支與漲跌趨勢'}
              </span>
              <div className="flex items-center gap-3 font-mono text-[11px]">
                <span className="text-wood">■ {locale === 'en' ? 'Rising' : '走揚'}</span>
                <span className="text-cinnabar">■ {locale === 'en' ? 'Consolidating' : '回檔'}</span>
              </div>
            </div>

            <svg viewBox="0 0 840 265" className="h-auto w-full min-w-[680px]">
              {[80, 60, 40].map((val) => {
                const y = 26 + ((100 - val) / 85) * 195;
                return (
                  <g key={val}>
                    <line x1={32} x2={828} y1={y} y2={y} stroke="rgba(216,179,106,0.12)" strokeDasharray="3 4" />
                    <text x={6} y={y + 3} fill="rgba(154,149,139,0.7)" fontSize="9" fontFamily="JetBrains Mono, monospace">
                      {val}
                    </text>
                  </g>
                );
              })}

              {yearlyKLine.map((c, idx) => {
                const x = 38 + idx * 9.85;
                const yOf = (v: number) => 26 + ((100 - v) / 85) * 195;
                const yHigh = yOf(c.high);
                const yLow = yOf(c.low);
                const yTop = yOf(Math.max(c.open, c.close));
                const yBot = yOf(Math.min(c.open, c.close));
                const bodyH = Math.max(3, yBot - yTop);
                const color = c.isUp ? '#4AA37A' : '#D45542';
                const isSelected = c.age === selectedAge;
                const isNow = c.age === currentAge;

                return (
                  <g
                    key={c.age}
                    onClick={() => setSelectedAge(c.age)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <rect x={x - 3.5} y={20} width={7} height={208} fill="rgba(216,179,106,0.14)" rx={2} />
                    )}
                    <line x1={x} x2={x} y1={yHigh} y2={yLow} stroke={color} strokeWidth={isSelected ? 1.8 : 1.1} />
                    <rect
                      x={x - 2.8}
                      y={yTop}
                      width={5.6}
                      height={bodyH}
                      fill={color}
                      stroke={isSelected || isNow ? '#EED195' : 'none'}
                      strokeWidth={1.2}
                      rx={1}
                    />
                    {isNow && (
                      <circle cx={x} cy={yHigh - 7} r={3} fill="#EED195" />
                    )}
                    {c.age % 10 === 0 && (
                      <text
                        x={x}
                        y={246}
                        textAnchor="middle"
                        fill="rgba(154,149,139,0.8)"
                        fontSize="9.5"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {c.age}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {activeCandle && (
            <div className="celestial-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
              <div>
                <div className="text-xs font-mono text-gold">
                  {activeCandle.year} ({activeCandle.ganZhi}) · Age {activeCandle.age}
                </div>
                <div className="mt-1 font-serif text-xl font-semibold text-ivory">
                  {pickText(activeCandle.note, locale)}
                </div>
              </div>
              <div className="flex items-center gap-4 font-mono text-xs">
                <div>
                  <span className="text-ash">O:</span> <span className="text-ivory">{activeCandle.open}</span>
                </div>
                <div>
                  <span className="text-ash">H:</span> <span className="text-wood">{activeCandle.high}</span>
                </div>
                <div>
                  <span className="text-ash">L:</span> <span className="text-cinnabar">{activeCandle.low}</span>
                </div>
                <div className="rounded-lg border border-gold/30 bg-obsidian px-3 py-1.5 text-sm font-bold text-gold-bright">
                  {activeCandle.close}/100
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
