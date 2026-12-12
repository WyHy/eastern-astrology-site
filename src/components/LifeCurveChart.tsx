import React, { useState } from 'react';
import type { LuckCyclePoint } from '@/lib/baziEngine';
import { ELEMENT_META } from '@/data/dayMasters';
import { UI_TEXT, type Locale } from '@/lib/i18n';

interface Props {
  cycles: LuckCyclePoint[];
  peakCycle: LuckCyclePoint;
  locale: Locale;
}

export const LifeCurveChart: React.FC<Props> = ({ cycles, peakCycle, locale }) => {
  const t = UI_TEXT[locale];
  const [selectedIdx, setSelectedIdx] = useState<number>(
    Math.max(
      0,
      cycles.findIndex((c) => c.index === peakCycle?.index)
    )
  );

  if (!cycles.length) return null;

  const width = 760;
  const height = 270;
  const padX = 48;
  const padTop = 34;
  const padBottom = 46;
  const innerW = width - padX * 2;
  const innerH = height - padTop - padBottom;

  const points = cycles.map((c, idx) => {
    const x = padX + (cycles.length === 1 ? innerW / 2 : (idx / (cycles.length - 1)) * innerW);
    const y = padTop + ((100 - c.score) / 80) * innerH;
    return { x, y, cycle: c };
  });

  // Smooth cubic bezier path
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
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h3 className="font-serif text-2xl font-semibold text-ivory sm:text-3xl">{t.curveTitle}</h3>
          <p className="mt-1 text-sm text-ash">{t.curveSubtitle}</p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-gold">
          <span>★ {t.peakDecade}:</span>
          <span className="font-mono font-semibold text-ivory">
            {peakCycle.startAge}–{peakCycle.endAge} ({peakCycle.ganZhi})
          </span>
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
              <stop offset="0%" stopColor="#D8B36A" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#D8B36A" stopOpacity="0.01" />
            </linearGradient>
            <linearGradient id="curveStrokeGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#9A7E48" />
              <stop offset="50%" stopColor="#EED195" />
              <stop offset="100%" stopColor="#D8B36A" />
            </linearGradient>
          </defs>

          {/* Horizontal reference gridlines */}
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

          {/* Area fill & spline */}
          <path d={areaPath} fill="url(#curveAreaGrad)" />
          <path d={linePath} fill="none" stroke="url(#curveStrokeGrad)" strokeWidth="2.75" />

          {/* Interactive nodes */}
          {points.map((pt, i) => {
            const isSelected = i === selectedIdx;
            const isPeak = pt.cycle.index === peakCycle.index;
            return (
              <g
                key={pt.cycle.index}
                onClick={() => setSelectedIdx(i)}
                className="cursor-pointer"
              >
                {/* Vertical candlestick guide */}
                <line
                  x1={pt.x}
                  x2={pt.x}
                  y1={pt.y}
                  y2={height - padBottom}
                  stroke={isSelected ? 'rgba(216,179,106,0.45)' : 'rgba(255,255,255,0.06)'}
                  strokeWidth={isSelected ? '1.5' : '1'}
                />
                {isSelected && (
                  <circle cx={pt.x} cy={pt.y} r="13" fill="rgba(216,179,106,0.16)" />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSelected ? 6.5 : isPeak ? 5.5 : 4.5}
                  fill={isSelected ? '#EED195' : isPeak ? '#D45542' : '#080A0F'}
                  stroke="#D8B36A"
                  strokeWidth="2"
                />
                {/* Score badge above point */}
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
                {/* GanZhi + Age below */}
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
