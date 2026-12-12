import React from 'react';
import { ELEMENT_META, type FiveElement } from '@/data/dayMasters';
import type { Locale } from '@/lib/i18n';

interface Props {
  percents: Record<FiveElement, number>;
  locale: Locale;
}

const ORDER: FiveElement[] = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];

export const ElementRadar: React.FC<Props> = ({ percents, locale }) => {
  const cx = 130;
  const cy = 128;
  const maxR = 82;

  const getPoint = (idx: number, ratio: number) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / 5;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
    };
  };

  // Normalize so the highest element reaches near outer ring for clear shape readability
  const maxVal = Math.max(38, ...Object.values(percents));
  const dataPoints = ORDER.map((el, i) => {
    const ratio = Math.max(0.18, Math.min(1, percents[el] / maxVal));
    return { el, pct: percents[el], ...getPoint(i, ratio) };
  });

  const polygonStr = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <div className="flex items-center justify-center">
      <svg viewBox="0 0 260 256" className="h-auto w-full max-w-[250px]" role="img" aria-label="Five Elements Radar">
        <defs>
          <radialGradient id="radarFill" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#EED195" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#D8B36A" stopOpacity="0.12" />
          </radialGradient>
        </defs>

        {/* Concentric pentagons */}
        {[0.33, 0.66, 1].map((ring) => {
          const pts = ORDER.map((_, i) => {
            const p = getPoint(i, ring);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          }).join(' ');
          return (
            <polygon
              key={ring}
              points={pts}
              fill="none"
              stroke="rgba(216, 179, 106, 0.18)"
              strokeWidth={ring === 1 ? '1.1' : '0.75'}
              strokeDasharray={ring === 1 ? undefined : '3 3'}
            />
          );
        })}

        {/* Axis spokes */}
        {ORDER.map((_, i) => {
          const p = getPoint(i, 1);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={p.x}
              y2={p.y}
              stroke="rgba(216, 179, 106, 0.14)"
              strokeWidth="0.8"
            />
          );
        })}

        {/* Elemental data polygon */}
        <polygon
          points={polygonStr}
          fill="url(#radarFill)"
          stroke="#EED195"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Vertices & labels */}
        {dataPoints.map((pt, i) => {
          const meta = ELEMENT_META[pt.el];
          const labelPt = getPoint(i, 1.24);
          return (
            <g key={pt.el}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r="4.5"
                fill={meta.color}
                stroke="#080A0F"
                strokeWidth="1.6"
              />
              <text
                x={labelPt.x}
                y={labelPt.y - 3}
                textAnchor="middle"
                fill={meta.color}
                fontSize="11.5"
                fontWeight="600"
              >
                {locale === 'en' ? meta.en : meta['zh-TW']}
              </text>
              <text
                x={labelPt.x}
                y={labelPt.y + 11}
                textAnchor="middle"
                fill="#9A958B"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                {pt.pct}%
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
