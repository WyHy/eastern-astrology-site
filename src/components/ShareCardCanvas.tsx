import React, { useEffect, useRef } from 'react';
import type { BaZiChartResult } from '@/lib/baziEngine';
import type { ZiWeiChartResult } from '@/lib/ziweiEngine';
import { ELEMENT_META, type FiveElement } from '@/data/dayMasters';
import { pickText, toSimplified, UI_TEXT, type Locale } from '@/lib/i18n';
import { trackEvent } from '@/lib/analytics';
import { Download } from 'lucide-react';

interface Props {
  bazi: BaZiChartResult;
  ziwei: ZiWeiChartResult;
  locale: Locale;
}

export const ShareCardCanvas: React.FC<Props> = ({ bazi, ziwei, locale }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const t = UI_TEXT[locale];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 720;
    const H = 1280;
    canvas.width = W;
    canvas.height = H;

    // Background obsidian gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#0C101B');
    bgGrad.addColorStop(0.5, '#080A0F');
    bgGrad.addColorStop(1, '#101524');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Ambient golden halo
    const dmColor = ELEMENT_META[bazi.dayMaster.element].color;
    const halo = ctx.createRadialGradient(W / 2, 310, 20, W / 2, 310, 300);
    halo.addColorStop(0, `${dmColor}33`);
    halo.addColorStop(1, 'transparent');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);

    // Outer double gilded frame
    ctx.strokeStyle = 'rgba(216, 179, 106, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, W - 56, H - 56);
    ctx.strokeStyle = 'rgba(216, 179, 106, 0.22)';
    ctx.lineWidth = 1;
    ctx.strokeRect(40, 40, W - 80, H - 80);

    // Brand header
    ctx.fillStyle = '#D8B36A';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TIANMING · EASTERN DESTINY BLUEPRINT', W / 2, 92);

    // Emblem ring
    ctx.beginPath();
    ctx.arc(W / 2, 260, 102, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(216, 179, 106, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(W / 2, 260, 88, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(16, 20, 31, 0.9)';
    ctx.fill();
    ctx.strokeStyle = dmColor;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Day Master Chinese Character
    ctx.fillStyle = '#F3EDE2';
    ctx.font = '700 92px "Noto Serif TC", Georgia, serif';
    ctx.fillText(bazi.dayMaster.symbol, W / 2, 294);

    // Archetype title
    ctx.fillStyle = '#D8B36A';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      locale === 'en'
        ? bazi.dayMaster.name.en.toUpperCase()
        : pickText(bazi.dayMaster.name, locale),
      W / 2,
      415
    );

    ctx.fillStyle = '#F3EDE2';
    ctx.font = '700 46px "Cormorant Garamond", "Noto Serif TC", Georgia, serif';
    ctx.fillText(pickText(bazi.dayMaster.archetype, locale), W / 2, 475);

    // Tagline (wrapped)
    ctx.fillStyle = '#9A958B';
    ctx.font = '400 21px "Plus Jakarta Sans", "Noto Sans TC", sans-serif';
    const tagline = pickText(bazi.dayMaster.tagline, locale);
    const words = locale === 'en' ? tagline.split(' ') : tagline.split('');
    let line = '';
    let y = 528;
    const maxW = W - 140;
    for (const w of words) {
      const test = line + (locale === 'en' && line ? ' ' : '') + w;
      if (ctx.measureText(test).width > maxW) {
        ctx.fillText(line, W / 2, y);
        line = w;
        y += 30;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, W / 2, y);

    // Four Pillars Strip
    const stripY = 635;
    ctx.fillStyle = 'rgba(23, 28, 43, 0.9)';
    ctx.fillRect(68, stripY, W - 136, 175);
    ctx.strokeStyle = 'rgba(216, 179, 106, 0.3)';
    ctx.strokeRect(68, stripY, W - 136, 175);

    const colW = (W - 136) / 4;
    const labels = locale === 'en' ? ['YEAR', 'MONTH', 'DAY', 'HOUR'] : locale === 'zh-CN' ? ['年柱', '月柱', '日柱', '时柱'] : ['年柱', '月柱', '日柱', '時柱'];
    bazi.pillars.forEach((p, idx) => {
      const cx = 68 + colW * idx + colW / 2;
      ctx.fillStyle = '#9A958B';
      ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(labels[idx], cx, stripY + 34);

      ctx.fillStyle = ELEMENT_META[p.stemElement].color;
      ctx.font = '700 44px "Noto Serif TC", serif';
      ctx.fillText(p.stem, cx, stripY + 94);

      ctx.fillStyle = ELEMENT_META[p.branchElement].color;
      ctx.fillText(p.branch, cx, stripY + 148);
    });

    // Five Elements horizontal bars
    const elStartY = 865;
    ctx.fillStyle = '#D8B36A';
    ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      locale === 'en' ? 'FIVE ELEMENTS SIGNATURE' : '原局五行能量',
      68,
      elStartY - 18
    );

    const elements: FiveElement[] = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
    elements.forEach((el, idx) => {
      const rowY = elStartY + idx * 42;
      const pct = bazi.elementsPercent[el];
      const meta = ELEMENT_META[el];

      ctx.fillStyle = '#F3EDE2';
      ctx.font = '500 18px "Plus Jakarta Sans", "Noto Sans TC", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(locale === 'en' ? meta.en : meta['zh-TW'], 68, rowY + 18);

      const barX = 165;
      const barW = 415;
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(barX, rowY + 4, barW, 16);

      ctx.fillStyle = meta.color;
      ctx.fillRect(barX, rowY + 4, Math.max(8, (barW * pct) / 100), 16);

      ctx.fillStyle = '#9A958B';
      ctx.font = '500 17px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${pct}%`, W - 68, rowY + 18);
    });

    // Peak Decade & Zi Wei Life Palace Badge
    const lifePalace = ziwei.palaces[ziwei.lifePalaceIndex];
    const lifeStarLabel =
      lifePalace?.majorStars
        .map((s) => (locale === 'en' ? s.meta?.enName.split(' (')[0] ?? s.nameEn : s.nameZh))
        .join(' · ') || (locale === 'en' ? 'Open Palace' : '空宮');

    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(216, 179, 106, 0.14)';
    ctx.fillRect(68, 1095, W - 136, 86);
    ctx.strokeStyle = 'rgba(216, 179, 106, 0.35)';
    ctx.strokeRect(68, 1095, W - 136, 86);

    ctx.fillStyle = '#D8B36A';
    ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      locale === 'en'
        ? `ZI WEI LIFE PALACE: ${lifeStarLabel.toUpperCase()}`
        : toSimplified(`紫微命宮主星：${lifeStarLabel}`).replace('宫', locale === 'zh-TW' ? '宮' : '宫'),
      W / 2,
      1130
    );
    ctx.fillStyle = '#F3EDE2';
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.fillText(
      locale === 'en'
        ? `PEAK DECADE: AGES ${bazi.peakCycle.startAge}–${bazi.peakCycle.endAge} (${bazi.peakCycle.startYear}–${bazi.peakCycle.endYear})`
        : `黃金高峰大運：${bazi.peakCycle.startAge}–${bazi.peakCycle.endAge} 歲（${bazi.peakCycle.startYear}–${bazi.peakCycle.endYear}）`,
      W / 2,
      1162
    );

    // Watermark
    ctx.fillStyle = 'rgba(154, 149, 139, 0.75)';
    ctx.font = '500 15px "JetBrains Mono", monospace';
    ctx.fillText('bazimap.pages.dev', W / 2, 1222);
  }, [bazi, ziwei, locale]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    trackEvent('share_card_downloaded', { type: 'single' });
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `bazimap-${bazi.dayMaster.slug}-blueprint.png`;
    a.click();
  };

  return (
    <div className="celestial-card flex flex-col items-center rounded-2xl p-6">
      <div className="w-full text-left">
        <h4 className="font-serif text-xl font-semibold text-ivory">{t.shareCardTitle}</h4>
        <p className="mt-1 text-xs text-ash">{t.shareCardDesc}</p>
      </div>

      <div className="mt-4 w-full max-w-[260px] overflow-hidden rounded-xl border border-gold/25 shadow-2xl">
        <canvas ref={canvasRef} className="h-auto w-full block" />
      </div>

      <button
        type="button"
        onClick={handleDownload}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-obsidian transition hover:bg-gold-bright cursor-pointer"
      >
        <Download className="h-4 w-4" />
        {t.downloadCardBtn}
      </button>
    </div>
  );
};
