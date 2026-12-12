import React, { useState } from 'react';
import { getSanFangSiZheng, type ZiWeiChartResult } from '@/lib/ziweiEngine';
import { pickText, toSimplified, UI_TEXT, type Locale } from '@/lib/i18n';
import { trackEvent } from '@/lib/analytics';

interface Props {
  chart: ZiWeiChartResult;
  locale: Locale;
}

const GRID_POSITIONS: Record<number, string> = {
  3: 'md:col-start-1 md:row-start-1',
  4: 'md:col-start-2 md:row-start-1',
  5: 'md:col-start-3 md:row-start-1',
  6: 'md:col-start-4 md:row-start-1',
  2: 'md:col-start-1 md:row-start-2',
  7: 'md:col-start-4 md:row-start-2',
  1: 'md:col-start-1 md:row-start-3',
  8: 'md:col-start-4 md:row-start-3',
  0: 'md:col-start-1 md:row-start-4',
  11: 'md:col-start-2 md:row-start-4',
  10: 'md:col-start-3 md:row-start-4',
  9: 'md:col-start-4 md:row-start-4',
};

const MUTAGEN_COLOR: Record<string, string> = {
  祿: 'bg-wood/20 text-wood border-wood/40',
  禄: 'bg-wood/20 text-wood border-wood/40',
  A: 'bg-wood/20 text-wood border-wood/40',
  權: 'bg-fire/20 text-fire border-fire/40',
  权: 'bg-fire/20 text-fire border-fire/40',
  B: 'bg-fire/20 text-fire border-fire/40',
  科: 'bg-water/20 text-water border-water/40',
  C: 'bg-water/20 text-water border-water/40',
  忌: 'bg-cinnabar/25 text-cinnabar border-cinnabar/50',
  D: 'bg-cinnabar/25 text-cinnabar border-cinnabar/50',
};

export const ZiWeiGrid: React.FC<Props> = ({ chart, locale }) => {
  const t = UI_TEXT[locale];
  const [mode, setMode] = useState<'natal' | '2026'>('natal');
  const [selectedIdx, setSelectedIdx] = useState<number>(chart.lifePalaceIndex);

  const fmtZh = (s: string) => (locale === 'zh-CN' ? toSimplified(s) : s);

  const highlighted = new Set(getSanFangSiZheng(selectedIdx));
  const selectedPalace = chart.palaces[selectedIdx] ?? chart.palaces[0];

  function toggleMode(next: 'natal' | '2026') {
    setMode(next);
    setSelectedIdx(next === '2026' ? chart.yearly2026LifeIndex : chart.lifePalaceIndex);
    trackEvent('ziwei_mode_toggled', { mode: next });
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h3 className="font-serif text-2xl font-semibold text-ivory sm:text-3xl">{t.ziweiTitle}</h3>
          <p className="mt-1 text-sm text-ash">{t.ziweiSubtitle}</p>
        </div>

        {/* Natal vs 2026 Annual Transit Switch */}
        <div className="inline-flex rounded-xl border border-gold/25 bg-obsidian/90 p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => toggleMode('natal')}
            className={`btn-tactile rounded-lg px-3.5 py-1.5 cursor-pointer ${
              mode === 'natal' ? 'bg-gold text-obsidian' : 'text-ash hover:text-ivory'
            }`}
          >
            {locale === 'en' ? 'Natal Chart' : locale === 'zh-CN' ? '本命盘' : '本命盤'}
          </button>
          <button
            type="button"
            onClick={() => toggleMode('2026')}
            className={`btn-tactile rounded-lg px-3.5 py-1.5 cursor-pointer ${
              mode === '2026' ? 'bg-gold text-obsidian' : 'text-ash hover:text-ivory'
            }`}
          >
            {locale === 'en' ? '2026 Bing-Wu Transit' : locale === 'zh-CN' ? '2026 丙午流年盘' : '2026 丙午流年盤'}
          </button>
        </div>
      </div>

      {/* 4x4 Classical Square Astrolabe */}
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4 md:grid-rows-4">
        {/* Center Observatory Panel */}
        <div className="col-span-2 flex flex-col justify-between rounded-2xl border border-gold/25 bg-obsidian/90 p-5 md:col-start-2 md:col-end-4 md:row-start-2 md:row-end-4">
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-gold">
              {mode === '2026'
                ? locale === 'en'
                  ? '2026 Bing-Wu Annual Overlay'
                  : fmtZh('2026 丙午年・流年飛星疊盤')
                : fmtZh('Zi Wei Dou Shu · 紫微斗數')}
            </div>
            <h4 className="mt-1 font-serif text-2xl font-semibold text-ivory">
              {locale === 'en' ? chart.fiveElementsClassEn : fmtZh(chart.fiveElementsClassZh)}
            </h4>

            {mode === '2026' && chart.yearly2026MutagenZh.length === 4 ? (
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                {(['祿', '權', '科', '忌'] as const).map((label, i) => (
                  <div key={label} className="rounded-lg border border-gold/15 bg-ink/80 px-3 py-1.5">
                    <span className="text-gold">{fmtZh(`流年化${label}`)}: </span>
                    <span className="font-medium text-ivory">
                      {locale === 'en'
                        ? chart.yearly2026MutagenEn[i]
                        : fmtZh(chart.yearly2026MutagenZh[i])}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg border border-gold/15 bg-ink/80 px-3 py-2">
                  <span className="text-ash">{t.ziweiSoul}: </span>
                  <span className="font-medium text-ivory">
                    {locale === 'en' ? `${chart.soulEn} (${chart.soulZh})` : fmtZh(chart.soulZh)}
                  </span>
                </div>
                <div className="rounded-lg border border-gold/15 bg-ink/80 px-3 py-2">
                  <span className="text-ash">{t.ziweiBody}: </span>
                  <span className="font-medium text-ivory">
                    {locale === 'en' ? `${chart.bodyEn} (${chart.bodyZh})` : fmtZh(chart.bodyZh)}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Selected Palace Insight */}
          <div className="mt-4 rounded-xl border border-gold/20 bg-ink-elevated/70 p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-wider text-gold">
                {t.ziweiSelectedPalace}
              </span>
              <span className="font-mono text-xs text-ash">
                {selectedPalace.heavenlyStem}
                {selectedPalace.earthlyBranch} · {selectedPalace.decadalRange[0]}–
                {selectedPalace.decadalRange[1]}
              </span>
            </div>
            <div className="mt-1 font-serif text-lg font-semibold text-ivory">
              {mode === '2026'
                ? locale === 'en'
                  ? `2026 ${selectedPalace.yearly2026NameEn} (Natal: ${selectedPalace.nameEn})`
                  : fmtZh(`流年${selectedPalace.yearly2026NameZh}（原局${selectedPalace.nameZh}）`)
                : locale === 'en'
                  ? `${selectedPalace.nameEn} (${selectedPalace.nameZh})`
                  : fmtZh(selectedPalace.nameZh)}
            </div>
            {selectedPalace.majorStars.length > 0 ? (
              <div className="mt-2 space-y-2">
                {selectedPalace.majorStars.map((star, idx) => (
                  <div key={idx} className="text-xs leading-relaxed text-ivory/85">
                    <span className="font-semibold text-gold-bright">
                      {locale === 'en'
                        ? star.meta?.enName ?? `${star.nameEn} (${star.nameZh})`
                        : fmtZh(star.nameZh)}
                    </span>
                    {star.meta && (
                      <span className="text-ash"> — {pickText(star.meta.insight, locale)}</span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-xs leading-relaxed text-ash">
                {locale === 'en'
                  ? 'Empty Palace — classically borrows the major stars from the opposite palace along the highlighted axis.'
                  : fmtZh('此宮無主星（空宮），依古典法則借對宮主星能量參看，代表高度彈性與環境可塑性。')}
              </p>
            )}
          </div>
        </div>

        {/* 12 Palaces */}
        {chart.palaces.map((palace) => {
          const isSelected = palace.index === selectedIdx;
          const isLinked = highlighted.has(palace.index) && !isSelected;

          return (
            <button
              key={palace.index}
              type="button"
              onClick={() => setSelectedIdx(palace.index)}
              className={`${GRID_POSITIONS[palace.index] ?? ''} btn-tactile group flex min-h-[144px] flex-col justify-between rounded-xl border p-3 text-left cursor-pointer ${
                isSelected
                  ? 'border-gold bg-gold/12 shadow-[0_0_24px_rgba(216,179,106,0.18)]'
                  : isLinked
                    ? 'border-gold/45 bg-ink-elevated/90'
                    : 'border-gold/15 bg-ink/85 hover:border-gold/35'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap gap-1">
                  {palace.majorStars.length > 0 ? (
                    palace.majorStars.map((s, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 rounded bg-obsidian/80 px-1.5 py-0.5 text-xs font-semibold text-gold-bright"
                      >
                        {locale === 'en' ? s.meta?.enName.split(' (')[0] ?? s.nameEn : fmtZh(s.nameZh)}
                        {(s.mutagenZh || s.mutagenEn) && (
                          <span
                            className={`rounded border px-1 text-[10px] ${
                              MUTAGEN_COLOR[s.mutagenZh || s.mutagenEn] ?? 'border-gold/40 text-gold'
                            }`}
                          >
                            {locale === 'en' ? s.mutagenEn || s.mutagenZh : fmtZh(s.mutagenZh)}
                          </span>
                        )}
                      </span>
                    ))
                  ) : (
                    <span className="text-[11px] italic text-ash/70">
                      {locale === 'en' ? 'Empty Palace' : fmtZh('空宮')}
                    </span>
                  )}
                </div>

                {palace.minorStars.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {palace.minorStars.slice(0, 4).map((m, idx) => (
                      <span key={idx} className="text-[10px] text-ash">
                        {locale === 'en' ? m.nameEn : fmtZh(m.nameZh)}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-3 flex items-end justify-between border-t border-gold/10 pt-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-xs font-semibold text-ivory">
                      {mode === '2026'
                        ? locale === 'en'
                          ? palace.yearly2026NameEn
                          : fmtZh(`流${palace.yearly2026NameZh}`)
                        : locale === 'en'
                          ? palace.nameEn
                          : fmtZh(palace.nameZh)}
                    </span>
                    {mode === 'natal' && palace.isLifePalace && (
                      <span className="rounded bg-cinnabar/25 px-1 py-0.5 text-[9px] font-semibold uppercase text-cinnabar">
                        {locale === 'en' ? 'Life' : '命'}
                      </span>
                    )}
                    {mode === '2026' && palace.isYearly2026Life && (
                      <span className="rounded bg-cinnabar/25 px-1 py-0.5 text-[9px] font-semibold uppercase text-cinnabar">
                        2026
                      </span>
                    )}
                    {palace.isBodyPalace && (
                      <span className="rounded bg-gold/25 px-1 py-0.5 text-[9px] font-semibold uppercase text-gold">
                        {locale === 'en' ? 'Body' : '身'}
                      </span>
                    )}
                  </div>
                  <div className="font-mono text-[10px] text-ash">
                    {palace.decadalRange[0]}–{palace.decadalRange[1]}
                  </div>
                </div>
                <span className="font-serif text-sm font-semibold text-gold/80">
                  {palace.heavenlyStem}
                  {palace.earthlyBranch}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
