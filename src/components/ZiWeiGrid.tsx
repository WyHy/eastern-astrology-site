import React, { useState } from 'react';
import { getSanFangSiZheng, type ZiWeiChartResult } from '@/lib/ziweiEngine';
import { UI_TEXT, type Locale } from '@/lib/i18n';

interface Props {
  chart: ZiWeiChartResult;
  locale: Locale;
}

/**
 * Classical Zi Wei 4x4 outer ring mapping by Earthly Branch order (iztro index 0 = Yin 寅 -> 11 = Chou 丑):
 * Row 0: Si(3), Wu(4), Wei(5), Shen(6)
 * Row 1: Chen(2), [CENTER], [CENTER], You(7)
 * Row 2: Mao(1), [CENTER], [CENTER], Xu(8)
 * Row 3: Yin(0), Chou(11), Zi(10), Hai(9)
 */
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
  const [selectedIdx, setSelectedIdx] = useState<number>(chart.lifePalaceIndex);

  const highlighted = new Set(getSanFangSiZheng(selectedIdx));
  const selectedPalace = chart.palaces[selectedIdx] ?? chart.palaces[0];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-serif text-2xl font-semibold text-ivory sm:text-3xl">{t.ziweiTitle}</h3>
        <p className="mt-1 text-sm text-ash">{t.ziweiSubtitle}</p>
      </div>

      {/* 4x4 Classical Square Astrolabe on Desktop, 2-col on Mobile */}
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4 md:grid-rows-4">
        {/* Center Observatory Panel (Desktop) */}
        <div className="col-span-2 flex flex-col justify-between rounded-2xl border border-gold/25 bg-obsidian/90 p-5 md:col-start-2 md:col-end-4 md:row-start-2 md:row-end-4">
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-gold">
              Zi Wei Dou Shu · 紫微斗數
            </div>
            <h4 className="mt-1 font-serif text-2xl font-semibold text-ivory">
              {locale === 'en' ? chart.fiveElementsClassEn : chart.fiveElementsClassZh}
            </h4>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg border border-gold/15 bg-ink/80 px-3 py-2">
                <span className="text-ash">{t.ziweiSoul}: </span>
                <span className="font-medium text-ivory">
                  {locale === 'en' ? `${chart.soulEn} (${chart.soulZh})` : chart.soulZh}
                </span>
              </div>
              <div className="rounded-lg border border-gold/15 bg-ink/80 px-3 py-2">
                <span className="text-ash">{t.ziweiBody}: </span>
                <span className="font-medium text-ivory">
                  {locale === 'en' ? `${chart.bodyEn} (${chart.bodyZh})` : chart.bodyZh}
                </span>
              </div>
            </div>
          </div>

          {/* Selected Palace Insight inside Center Panel */}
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
              {locale === 'en'
                ? `${selectedPalace.nameEn} (${selectedPalace.nameZh})`
                : selectedPalace.nameZh}
            </div>
            {selectedPalace.majorStars.length > 0 ? (
              <div className="mt-2 space-y-2">
                {selectedPalace.majorStars.map((star, idx) => (
                  <div key={idx} className="text-xs leading-relaxed text-ivory/85">
                    <span className="font-semibold text-gold-bright">
                      {locale === 'en'
                        ? star.meta?.enName ?? `${star.nameEn} (${star.nameZh})`
                        : star.nameZh}
                    </span>
                    {star.meta && (
                      <span className="text-ash"> — {star.meta.insight[locale]}</span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-xs leading-relaxed text-ash">
                {locale === 'en'
                  ? 'Empty Palace — classically borrows the major stars from the opposite palace along the highlighted axis.'
                  : '此宮無主星（空宮），依古典法則借對宮主星能量參看，代表高度彈性與環境可塑性。'}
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
              className={`${GRID_POSITIONS[palace.index] ?? ''} group flex min-h-[142px] flex-col justify-between rounded-xl border p-3 text-left transition cursor-pointer ${
                isSelected
                  ? 'border-gold bg-gold/12 shadow-[0_0_24px_rgba(216,179,106,0.18)]'
                  : isLinked
                    ? 'border-gold/45 bg-ink-elevated/90'
                    : 'border-gold/15 bg-ink/85 hover:border-gold/35'
              }`}
            >
              {/* Stars */}
              <div className="space-y-1.5">
                <div className="flex flex-wrap gap-1">
                  {palace.majorStars.length > 0 ? (
                    palace.majorStars.map((s, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 rounded bg-obsidian/80 px-1.5 py-0.5 text-xs font-semibold text-gold-bright"
                      >
                        {locale === 'en' ? s.meta?.enName.split(' (')[0] ?? s.nameEn : s.nameZh}
                        {(s.mutagenZh || s.mutagenEn) && (
                          <span
                            className={`rounded border px-1 text-[10px] ${
                              MUTAGEN_COLOR[s.mutagenZh || s.mutagenEn] ?? 'border-gold/40 text-gold'
                            }`}
                          >
                            {locale === 'en' ? s.mutagenEn || s.mutagenZh : s.mutagenZh}
                          </span>
                        )}
                      </span>
                    ))
                  ) : (
                    <span className="text-[11px] italic text-ash/70">
                      {locale === 'en' ? 'Empty Palace' : '空宮'}
                    </span>
                  )}
                </div>

                {palace.minorStars.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {palace.minorStars.slice(0, 4).map((m, idx) => (
                      <span key={idx} className="text-[10px] text-ash">
                        {locale === 'en' ? m.nameEn : m.nameZh}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Palace Footer */}
              <div className="mt-3 flex items-end justify-between border-t border-gold/10 pt-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-ivory">
                      {locale === 'en' ? palace.nameEn : palace.nameZh}
                    </span>
                    {palace.isLifePalace && (
                      <span className="rounded bg-cinnabar/25 px-1 py-0.5 text-[9px] font-semibold uppercase text-cinnabar">
                        {locale === 'en' ? 'Life' : '命'}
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
