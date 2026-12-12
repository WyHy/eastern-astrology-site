import React, { useEffect, useState } from 'react';
import type { Locale } from '@/lib/i18n';

interface Props {
  visible: boolean;
  locale: Locale;
  onComplete: () => void;
}

const STEPS = {
  en: [
    'Aligning astronomical Solar Terms & natal coordinates…',
    'Casting Four Pillars (BaZi) & Earthly Hidden Stems…',
    'Positioning 14 Zi Wei Major Stars across 12 Palaces…',
    'Synthesizing 2026–2028 transits & 80-Year Life Curve…',
  ],
  'zh-TW': [
    '正在校準天文節氣交節與出生真太陽座標…',
    '排定四柱八字干支、十神與地支藏干權重…',
    '紫微斗數十四主星與四化飛星安星入十二宮…',
    '推演 2026–2028 流年沖合與 80 年大運曲線…',
  ],
};

export const CastingRitualOverlay: React.FC<Props> = ({ visible, locale, onComplete }) => {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (!visible) {
      setStepIndex(0);
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const t = setTimeout(onComplete, 350);
      return () => clearTimeout(t);
    }

    const timers = [
      setTimeout(() => setStepIndex(1), 520),
      setTimeout(() => setStepIndex(2), 1080),
      setTimeout(() => setStepIndex(3), 1620),
      setTimeout(() => onComplete(), 2250),
    ];

    return () => timers.forEach(clearTimeout);
  }, [visible, onComplete]);

  if (!visible) return null;

  const lines = locale === 'en' ? STEPS.en : locale === 'zh-CN' ? STEPS['zh-TW'].map((s) => s.replace('準','准').replace('節','节').replace('氣','气').replace('與','与').replace('陽','阳').replace('標','标').replace('臟','脏').replace('權','权').replace('數','数').replace('飛','飞').replace('宮','宫').replace('運','运').replace('線','线').replace('沖','冲')) : STEPS['zh-TW'];
  const progressPct = Math.min(100, ((stepIndex + 1) / lines.length) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/92 px-4 backdrop-blur-md no-print"
      role="status"
      aria-live="polite"
    >
      <div className="celestial-card relative w-full max-w-md rounded-3xl border-gold/40 p-8 text-center animate-fade-up">
        <button
          type="button"
          onClick={onComplete}
          className="btn-tactile absolute right-4 top-4 rounded-full border border-gold/25 px-3 py-1 text-[11px] text-ash hover:border-gold hover:text-gold cursor-pointer"
        >
          {locale === 'en' ? 'Skip' : locale === 'zh-CN' ? '跳过' : '略過'}
        </button>

        {/* Dual Counter-Rotating Astrolabe */}
        <div className="relative mx-auto flex h-32 w-32 items-center justify-center">
          <svg viewBox="0 0 140 140" className="absolute inset-0 h-full w-full animate-spin-ritual text-gold">
            <circle cx="70" cy="70" r="64" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 5" opacity="0.65" />
            <circle cx="70" cy="70" r="52" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.4" />
            <path d="M70 6v12M70 122v12M6 70h12M122 70h12" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <svg viewBox="0 0 140 140" className="absolute inset-0 h-full w-full animate-spin-ritual-rev text-gold-bright">
            <polygon
              points="70,26 108,92 32,92"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.9"
              opacity="0.55"
            />
            <polygon
              points="70,114 32,48 108,48"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.9"
              opacity="0.35"
            />
          </svg>
          <span className="font-serif text-3xl font-bold text-gold-bright">天命</span>
        </div>

        <h3 className="mt-5 font-serif text-2xl font-semibold text-ivory">
          {locale === 'en' ? 'Casting Your Celestial Blueprint' : locale === 'zh-CN' ? '正在为您推演专属命盘' : '正在為您推演專屬命盤'}
        </h3>

        {/* Progress Bar */}
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-obsidian">
          <div
            className="h-full rounded-full bg-gradient-to-r from-gold-dim via-gold to-gold-bright transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Live Calibration Log */}
        <ul className="mt-5 space-y-2 text-left text-xs">
          {lines.map((line, i) => {
            const done = i < stepIndex;
            const active = i === stepIndex;
            return (
              <li
                key={i}
                className={`flex items-center gap-2 transition-opacity duration-300 ${
                  done ? 'text-wood opacity-95' : active ? 'text-gold-bright opacity-100 font-medium' : 'text-ash/40 opacity-50'
                }`}
              >
                <span className="font-mono">{done ? '✓' : active ? '✦' : '·'}</span>
                <span>{line}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
