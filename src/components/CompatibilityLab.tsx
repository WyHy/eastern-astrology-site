import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Heart, Sparkles, Download, ArrowRight } from 'lucide-react';
import { calculateCompatibility } from '@/lib/compatibilityEngine';
import { ELEMENT_META } from '@/data/dayMasters';
import { getInitialLocale, pickText, toSimplified, type Locale } from '@/lib/i18n';
import { trackEvent } from '@/lib/analytics';

export const CompatibilityLab: React.FC = () => {
  const [locale, setLocale] = useState<Locale>('en');
  const [dateA, setDateA] = useState('1994-06-18');
  const [timeA, setTimeA] = useState('10:30');
  const [genderA, setGenderA] = useState<'male' | 'female'>('male');

  const [dateB, setDateB] = useState('1996-03-22');
  const [timeB, setTimeB] = useState('15:00');
  const [genderB, setGenderB] = useState<'male' | 'female'>('female');

  const [computed, setComputed] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const fmtZh = (s: string) => (locale === 'zh-CN' ? toSimplified(s) : s);

  useEffect(() => {
    setLocale(getInitialLocale());
    const handler = (e: Event) => {
      const d = (e as CustomEvent).detail;
      if (d === 'en' || d === 'zh-TW' || d === 'zh-CN') setLocale(d);
    };
    window.addEventListener('tianming:locale-change', handler);
    return () => window.removeEventListener('tianming:locale-change', handler);
  }, []);

  const result = useMemo(() => {
    if (!computed) return null;
    try {
      const [yA, mA, dA] = dateA.split('-').map(Number);
      const [hA = 12, minA = 0] = timeA.split(':').map(Number);
      const [yB, mB, dB] = dateB.split('-').map(Number);
      const [hB = 12, minB = 0] = timeB.split(':').map(Number);
      return calculateCompatibility(
        { calendar: 'solar', year: yA, month: mA, day: dA, hour: hA, minute: minA, gender: genderA },
        { calendar: 'solar', year: yB, month: mB, day: dB, hour: hB, minute: minB, gender: genderB }
      );
    } catch {
      return null;
    }
  }, [dateA, timeA, genderA, dateB, timeB, genderB, computed]);

  // Draw 9:16 Dual Compatibility Share Card
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !result) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 720;
    const H = 1080;
    canvas.width = W;
    canvas.height = H;

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0C101B');
    bg.addColorStop(1, '#080A0F');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(216,179,106,0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, W - 56, H - 56);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#D8B36A';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('BAZIMAP · DUAL COMPATIBILITY READING', W / 2, 92);

    // Two Day Master emblems
    const colA = ELEMENT_META[result.personA.dayMaster.element].color;
    const colB = ELEMENT_META[result.personB.dayMaster.element].color;

    [
      { x: 225, sym: result.personA.dayMaster.symbol, col: colA, label: pickText(result.personA.dayMaster.name, locale) },
      { x: 495, sym: result.personB.dayMaster.symbol, col: colB, label: pickText(result.personB.dayMaster.name, locale) },
    ].forEach((item) => {
      ctx.beginPath();
      ctx.arc(item.x, 260, 74, 0, Math.PI * 2);
      ctx.fillStyle = '#10141F';
      ctx.fill();
      ctx.strokeStyle = item.col;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = item.col;
      ctx.font = '700 72px "Noto Serif TC", Georgia, serif';
      ctx.fillText(item.sym, item.x, 286);

      ctx.fillStyle = '#9A958B';
      ctx.font = '500 16px "Plus Jakarta Sans", "Noto Sans TC", sans-serif';
      ctx.fillText(item.label, item.x, 368);
    });

    ctx.fillStyle = '#D8B36A';
    ctx.font = '600 40px Georgia, serif';
    ctx.fillText('×', W / 2, 275);

    // Score
    ctx.fillStyle = '#EED195';
    ctx.font = '700 108px "JetBrains Mono", monospace';
    ctx.fillText(`${result.overallScore}`, W / 2, 515);

    ctx.fillStyle = '#F3EDE2';
    ctx.font = '700 34px "Cormorant Garamond", "Noto Serif TC", Georgia, serif';
    ctx.fillText(pickText(result.bondTitle, locale), W / 2, 585);

    // Sub-scores
    const bars = [
      { label: locale === 'en' ? 'Romance' : fmtZh('情感默契'), val: result.romanceScore, col: '#D45542' },
      { label: locale === 'en' ? 'Co-Founder' : fmtZh('事業共贏'), val: result.businessScore, col: '#4AA37A' },
      { label: locale === 'en' ? 'Communication' : fmtZh('溝通同頻'), val: result.communicationScore, col: '#4E82C4' },
    ];
    bars.forEach((b, i) => {
      const y = 665 + i * 74;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#F3EDE2';
      ctx.font = '500 20px "Plus Jakarta Sans", "Noto Sans TC", sans-serif';
      ctx.fillText(b.label, 84, y);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#D8B36A';
      ctx.font = '600 20px "JetBrains Mono", monospace';
      ctx.fillText(`${b.val}/100`, W - 84, y);

      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(84, y + 14, W - 168, 14);
      ctx.fillStyle = b.col;
      ctx.fillRect(84, y + 14, ((W - 168) * b.val) / 100, 14);
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(154,149,139,0.75)';
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillText('bazimap.pages.dev/compatibility', W / 2, 1010);
  }, [result, locale]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setComputed(true);
    trackEvent('compatibility_calculated', { locale });
  }

  function handleDownloadCard() {
    if (!canvasRef.current) return;
    trackEvent('share_card_downloaded', { type: 'compatibility' });
    const a = document.createElement('a');
    a.href = canvasRef.current.toDataURL('image/png');
    a.download = 'bazimap-compatibility-card.png';
    a.click();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3.5 py-1 text-xs font-medium text-gold">
          <Heart className="h-3.5 w-3.5" />
          <span>{locale === 'en' ? 'BaZi Dual Synergy Engine' : fmtZh('雙人八字合盤・情侶與合夥人契合度')}</span>
        </div>
        <h1 className="mt-4 font-serif text-4xl font-semibold text-ivory sm:text-5xl">
          {locale === 'en' ? 'Eastern Compatibility Calculator' : fmtZh('雙人八字合盤測試')}
        </h1>
        <p className="mt-3 text-base text-ash">
          {locale === 'en'
            ? 'Compare two birth charts across Heavenly Stem combinations, Spouse Palace harmony, and Useful-God elemental synergy—100% locally in your browser.'
            : fmtZh('輸入兩人出生日期與時間，即時演算法測算天干五合、日支夫妻宮六合與五行喜用神互補度，一鍵匯出雙人分享圖卡。')}
        </p>
      </div>

      {/* Dual Input Form */}
      <form onSubmit={handleSubmit} className="celestial-card rounded-3xl p-6 sm:p-8">
        <div className="grid gap-6 md:grid-cols-2">
          {[
            {
              title: locale === 'en' ? 'Person A (You)' : fmtZh('命主 A（自己）'),
              date: dateA, setDate: setDateA, time: timeA, setTime: setTimeA, gender: genderA, setGender: setGenderA,
            },
            {
              title: locale === 'en' ? 'Person B (Partner / Co-Founder)' : fmtZh('命主 B（伴侶 / 合夥人）'),
              date: dateB, setDate: setDateB, time: timeB, setTime: setTimeB, gender: genderB, setGender: setGenderB,
            },
          ].map((person, idx) => (
            <div key={idx} className="rounded-2xl border border-gold/15 bg-obsidian/70 p-5 space-y-4">
              <h2 className="font-serif text-xl font-semibold text-gold-bright">{person.title}</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="date"
                  value={person.date}
                  onChange={(e) => person.setDate(e.target.value)}
                  required
                  className="rounded-xl border border-gold/25 bg-ink px-3 py-2 font-mono text-sm text-ivory"
                />
                <input
                  type="time"
                  value={person.time}
                  onChange={(e) => person.setTime(e.target.value)}
                  required
                  className="rounded-xl border border-gold/25 bg-ink px-3 py-2 font-mono text-sm text-ivory"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(['male', 'female'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => person.setGender(g)}
                    className={`btn-tactile rounded-xl border py-2 text-xs font-semibold cursor-pointer ${
                      person.gender === g
                        ? 'border-gold bg-gold/15 text-gold-bright'
                        : 'border-gold/15 bg-ink text-ash'
                    }`}
                  >
                    {g === 'male'
                      ? locale === 'en' ? 'Male' : '男'
                      : locale === 'en' ? 'Female' : '女'}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-center">
          <button
            type="submit"
            className="btn-tactile inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-bright to-gold px-8 py-3.5 text-sm font-bold text-obsidian shadow-lg hover:brightness-105 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            {locale === 'en' ? 'Calculate Dual Compatibility' : fmtZh('開始雙人合盤推演')}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>

      {/* Compatibility Result */}
      {result && (
        <div className="grid gap-6 lg:grid-cols-12 animate-fade-up">
          <div className="space-y-6 lg:col-span-8">
            <div className="celestial-card rounded-3xl p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gold/15 pb-5">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                    {locale === 'en' ? 'Synergy Verdict' : fmtZh('雙人綜合合盤評級')}
                  </div>
                  <h2 className="mt-1 font-serif text-3xl font-semibold text-ivory">
                    {pickText(result.bondTitle, locale)}
                  </h2>
                </div>
                <div className="rounded-2xl border border-gold/40 bg-obsidian px-5 py-3 text-center">
                  <div className="font-mono text-4xl font-bold text-gold-bright">
                    {result.overallScore}
                    <span className="text-sm text-ash">/100</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {result.chemistryBadges.map((b, i) => (
                  <span
                    key={i}
                    className="rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold-bright"
                  >
                    ✦ {pickText(b, locale)}
                  </span>
                ))}
              </div>

              <p className="mt-5 text-sm leading-relaxed text-ivory/90">
                {pickText(result.summary, locale)}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ash">
                {pickText(result.advice, locale)}
              </p>

              {/* 3 Dimension Bars */}
              <div className="mt-6 grid gap-4 border-t border-gold/15 pt-5 sm:grid-cols-3">
                {[
                  { label: locale === 'en' ? 'Romance & Bond' : fmtZh('情感默契'), score: result.romanceScore, color: '#D45542' },
                  { label: locale === 'en' ? 'Business / Co-Founder' : fmtZh('事業合夥'), score: result.businessScore, color: '#4AA37A' },
                  { label: locale === 'en' ? 'Communication' : fmtZh('溝通同頻'), score: result.communicationScore, color: '#4E82C4' },
                ].map((d) => (
                  <div key={d.label} className="rounded-xl border border-gold/15 bg-obsidian/80 p-4">
                    <div className="text-xs text-ash">{d.label}</div>
                    <div className="mt-1 font-mono text-2xl font-bold text-ivory">{d.score}</div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink">
                      <div className="h-full rounded-full" style={{ width: `${d.score}%`, backgroundColor: d.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Shareable Dual PNG Card */}
          <div className="lg:col-span-4">
            <div className="celestial-card flex flex-col items-center rounded-3xl p-6">
              <div className="w-full max-w-[250px] overflow-hidden rounded-xl border border-gold/25">
                <canvas ref={canvasRef} className="block h-auto w-full" />
              </div>
              <button
                type="button"
                onClick={handleDownloadCard}
                className="btn-tactile mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gold px-4 py-2.5 text-sm font-bold text-obsidian hover:bg-gold-bright cursor-pointer"
              >
                <Download className="h-4 w-4" />
                {locale === 'en' ? 'Download Dual Share Card' : fmtZh('下載雙人合盤分享卡')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
