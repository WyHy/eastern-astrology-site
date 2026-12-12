import React, { useState } from 'react';
import type { LuckCyclePoint } from '@/lib/baziEngine';
import { ELEMENT_META } from '@/data/dayMasters';
import { UI_TEXT, type Locale } from '@/lib/i18n';

interface Props {
  cycles: LuckCyclePoint[];
  peakCycle: LuckCyclePoint;
  currentAge: number;
  locale: Locale;
}

export const LifeCurveChart: React.FC<Props> = ({ cycles, peakCycle, currentAge, locale }) => {
  const t = UI_TEXT[locale];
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
  const stemColor = ELEMENT_META[active.stemElement].color;
  const branchColor = ELEMENT_META[active.branchElement].color;

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h3 className="font-serif text-2xl font-semibold text-ivory sm:text-3xl">{t.curveTitle}</h3>
          <p className="mt-1 text-sm text-ash">{t.curveSubtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {currentDecadeIdx >= 0 && (
            <div className="inline-flex items-center gap-2 rounded-full border border-cinnabar/40 bg-cinnabar/15 px-3 py-1.5 text-xs font-medium text-cinnabar">
              <span className="h-2 w-2 rounded-full bg-cinnabar" />
              <span>
                {locale === 'en' ? `Now: Age ${currentAge}` : `目前座標：${currentAge} 歲`}
              </span>
            </div>
          )}
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-gold">
            <span>★ {t.peakDecade}:</span>
            <span className="font-mono font-semibold text-ivory">
              {peakCycle.startAge}–{peakCycle.endAge} ({peakCycle.ganZhi})
            </span>
          </div>
        </div>
      </div>

      {/* Interactive SVG Curve */}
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
                      {locale === 'en' ? 'YOU ARE HERE' : '當前大運'}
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

      {/* Selected Decade Detail Card */}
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
                {active.theme[locale]}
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
        <p className="mt-4 text-sm leading-relaxed text-ivory/85">{active.advice[locale]}</p>
      </div>
    </div>
  );
};
