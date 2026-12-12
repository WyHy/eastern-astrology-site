import React, { useEffect, useMemo, useState } from 'react';
import {
  Sparkles,
  ShieldCheck,
  Share2,
  Check,
  Lock,
  Unlock,
  Printer,
  Compass,
  TrendingUp,
  Grid2x2,
  FileText,
  RotateCcw,
  KeyRound,
  ArrowRight,
} from 'lucide-react';
import { calculateBaZi, type BirthInput } from '@/lib/baziEngine';
import { calculateZiWei } from '@/lib/ziweiEngine';
import { generateDeepReport } from '@/lib/reportGenerator';
import { ELEMENT_META, type FiveElement } from '@/data/dayMasters';
import { MONETIZATION_CONFIG } from '@/config/monetization';
import { getInitialLocale, saveLocale, UI_TEXT, type Locale } from '@/lib/i18n';
import { LifeCurveChart } from './LifeCurveChart';
import { ZiWeiGrid } from './ZiWeiGrid';
import { ShareCardCanvas } from './ShareCardCanvas';
import { AdSlot } from './AdSlot';

type TabKey = 'overview' | 'bazi' | 'curve' | 'ziwei' | 'report';

const SAMPLES: { key: 'sample1' | 'sample2' | 'sample3'; input: BirthInput }[] = [
  {
    key: 'sample1',
    input: { calendar: 'solar', year: 1955, month: 2, day: 24, hour: 19, minute: 15, gender: 'male' },
  },
  {
    key: 'sample2',
    input: { calendar: 'solar', year: 1992, month: 8, day: 15, hour: 14, minute: 30, gender: 'female' },
  },
  {
    key: 'sample3',
    input: { calendar: 'solar', year: 1998, month: 11, day: 6, hour: 9, minute: 20, gender: 'male' },
  },
];

function parseQueryInput(): BirthInput | null {
  if (typeof window === 'undefined') return null;
  const p = new URLSearchParams(window.location.search);
  const y = Number(p.get('y'));
  const m = Number(p.get('m'));
  const d = Number(p.get('d'));
  if (!y || !m || !d || y < 1900 || y > 2100) return null;
  return {
    calendar: p.get('cal') === 'lunar' ? 'lunar' : 'solar',
    year: y,
    month: Math.min(12, Math.max(1, m)),
    day: Math.min(31, Math.max(1, d)),
    hour: Math.min(23, Math.max(0, Number(p.get('h') ?? 12))),
    minute: Math.min(59, Math.max(0, Number(p.get('min') ?? 0))),
    gender: p.get('g') === 'female' ? 'female' : 'male',
    isLeapMonth: p.get('leap') === '1',
  };
}

export const DestinyWorkspace: React.FC = () => {
  const [locale, setLocale] = useState<Locale>('en');
  const [calendar, setCalendar] = useState<'solar' | 'lunar'>('solar');
  const [dateValue, setDateValue] = useState('1994-06-18');
  const [timeValue, setTimeValue] = useState('10:30');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [isLeapMonth, setIsLeapMonth] = useState(false);

  const [activeInput, setActiveInput] = useState<BirthInput | null>({
    calendar: 'solar',
    year: 1994,
    month: 6,
    day: 18,
    hour: 10,
    minute: 30,
    gender: 'male',
  });
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [copied, setCopied] = useState(false);

  // Unlock state
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [codeError, setCodeError] = useState(false);
  const [showCodeBox, setShowCodeBox] = useState(false);

  // Sync locale & URL query on mount
  useEffect(() => {
    setLocale(getInitialLocale());
    if (window.localStorage.getItem('tianming_report_unlocked') === '1') {
      setIsUnlocked(true);
    }

    const fromUrl = parseQueryInput();
    if (fromUrl) {
      applyInputAndCompute(fromUrl, false);
    }

    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail === 'en' || detail === 'zh-TW') {
        setLocale(detail);
        saveLocale(detail);
      }
    };
    window.addEventListener('tianming:locale-change', handler);
    return () => window.removeEventListener('tianming:locale-change', handler);
  }, []);

  const t = UI_TEXT[locale];

  const chartBundle = useMemo(() => {
    if (!activeInput) return null;
    try {
      const bazi = calculateBaZi(activeInput);
      const ziwei = calculateZiWei(activeInput);
      const chapters = generateDeepReport(bazi, ziwei);
      return { bazi, ziwei, chapters };
    } catch (err) {
      console.error(err);
      return null;
    }
  }, [activeInput]);

  function applyInputAndCompute(input: BirthInput, pushUrl = true) {
    setErrorMsg('');
    setCalendar(input.calendar);
    setDateValue(
      `${input.year}-${String(input.month).padStart(2, '0')}-${String(input.day).padStart(2, '0')}`
    );
    setTimeValue(
      `${String(input.hour).padStart(2, '0')}:${String(input.minute).padStart(2, '0')}`
    );
    setGender(input.gender);
    setIsLeapMonth(Boolean(input.isLeapMonth));
    setActiveInput(input);
    setActiveTab('overview');

    if (pushUrl && typeof window !== 'undefined') {
      const qs = new URLSearchParams({
        cal: input.calendar,
        y: String(input.year),
        m: String(input.month),
        d: String(input.day),
        h: String(input.hour),
        min: String(input.minute),
        g: input.gender,
        ...(input.isLeapMonth ? { leap: '1' } : {}),
      });
      window.history.replaceState({}, '', `${window.location.pathname}?${qs.toString()}#dashboard`);
      setTimeout(() => {
        document.getElementById('dashboard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parts = dateValue.split('-').map(Number);
    const timeParts = timeValue.split(':').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) {
      setErrorMsg(locale === 'en' ? 'Please select a valid birth date.' : '請選擇有效的出生日期。');
      return;
    }
    const [year, month, day] = parts;
    const [hour = 12, minute = 0] = timeParts;
    if (year < 1901 || year > 2099) {
      setErrorMsg(
        locale === 'en'
          ? 'Please enter a year between 1901 and 2099.'
          : '請輸入 1901 至 2099 年之間的出生年份。'
      );
      return;
    }
    applyInputAndCompute({ calendar, year, month, day, hour, minute, gender, isLeapMonth });
  }

  function handleCopyLink() {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleApplyCode(e: React.FormEvent) {
    e.preventDefault();
    const normalized = codeInput.trim().toUpperCase();
    if (MONETIZATION_CONFIG.validUnlockCodes.includes(normalized)) {
      setIsUnlocked(true);
      setCodeError(false);
      window.localStorage.setItem('tianming_report_unlocked', '1');
    } else {
      setCodeError(true);
    }
  }

  function handleUnlockCta() {
    if (MONETIZATION_CONFIG.mode === 'external_checkout' && MONETIZATION_CONFIG.checkoutUrl) {
      window.open(MONETIZATION_CONFIG.checkoutUrl, '_blank', 'noopener,noreferrer');
    }
    setShowCodeBox(true);
  }

  const strengthLabel =
    chartBundle?.bazi.strength === 'strong'
      ? t.strengthStrong
      : chartBundle?.bazi.strength === 'weak'
        ? t.strengthWeak
        : t.strengthBalanced;

  const pillarTitles = [t.pillarYear, t.pillarMonth, t.pillarDay, t.pillarHour];

  return (
    <div className="space-y-16">
      {/* Hero + Calculator Section */}
      <section id="calculator" className="relative pt-10 pb-4 sm:pt-16">
        {/* Decorative spinning astrolabe ring */}
        <div
          className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[560px] w-[560px] -translate-x-1/2 opacity-[0.07]"
          aria-hidden="true"
        >
          <svg viewBox="0 0 400 400" className="h-full w-full animate-spin-slow text-gold">
            <circle cx="200" cy="200" r="190" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 6" />
            <circle cx="200" cy="200" r="150" fill="none" stroke="currentColor" strokeWidth="0.8" />
            <circle cx="200" cy="200" r="110" fill="none" stroke="currentColor" strokeWidth="0.6" strokeDasharray="8 4" />
            <path d="M200 10v380M10 200h380M66 66l268 268M334 66L66 334" stroke="currentColor" strokeWidth="0.5" />
          </svg>
        </div>

        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left Editorial Copy */}
          <div className="animate-fade-up lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-gold">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{t.heroBadge}</span>
            </div>

            <h1 className="mt-6 font-serif text-5xl font-semibold leading-[1.06] tracking-tight text-ivory sm:text-6xl lg:text-7xl">
              {t.heroTitle1}{' '}
              <span className="bg-gradient-to-r from-gold-bright via-gold to-[#C79248] bg-clip-text text-transparent">
                {t.heroTitle2}
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-ash sm:text-lg">
              {t.heroDesc}
            </p>

            {/* Sample Quick-Start Buttons */}
            <div className="mt-8">
              <div className="text-xs font-medium uppercase tracking-[0.14em] text-ash">
                {t.sampleLabel}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {SAMPLES.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => applyInputAndCompute(s.input)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-gold/25 bg-ink-elevated/80 px-3.5 py-1.5 text-xs font-medium text-ivory/90 transition hover:border-gold hover:text-gold cursor-pointer"
                  >
                    <Sparkles className="h-3 w-3 text-gold" />
                    {t[s.key]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Calculator Form Card */}
          <div className="animate-fade-up lg:col-span-6" style={{ animationDelay: '0.1s' }}>
            <form
              onSubmit={handleSubmit}
              className="celestial-card rounded-3xl p-6 sm:p-8"
            >
              <div className="flex items-start justify-between gap-4 border-b border-gold/15 pb-5">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-ivory">{t.formTitle}</h2>
                  <p className="mt-1 text-xs text-ash">{t.formSubtitle}</p>
                </div>
                <span className="rounded-lg border border-gold/30 bg-obsidian px-2.5 py-1 font-mono text-[11px] text-gold">
                  BaZi + ZWDS
                </span>
              </div>

              <div className="mt-6 space-y-5">
                {/* Calendar Type */}
                <div className="grid grid-cols-2 gap-2 rounded-xl border border-gold/15 bg-obsidian/80 p-1">
                  {(['solar', 'lunar'] as const).map((cal) => (
                    <button
                      key={cal}
                      type="button"
                      onClick={() => setCalendar(cal)}
                      className={`rounded-lg py-2 text-xs font-semibold transition cursor-pointer ${
                        calendar === cal
                          ? 'bg-gold text-obsidian shadow'
                          : 'text-ash hover:text-ivory'
                      }`}
                    >
                      {cal === 'solar' ? t.calendarSolar : t.calendarLunar}
                    </button>
                  ))}
                </div>

                {/* Date & Time */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-ash">
                      {t.birthDate}
                    </label>
                    <input
                      type="date"
                      value={dateValue}
                      onChange={(e) => setDateValue(e.target.value)}
                      required
                      className="mt-2 w-full rounded-xl border border-gold/25 bg-obsidian px-3.5 py-2.5 font-mono text-sm text-ivory focus:border-gold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-ash">
                      {t.birthTime}
                    </label>
                    <input
                      type="time"
                      value={timeValue}
                      onChange={(e) => setTimeValue(e.target.value)}
                      required
                      className="mt-2 w-full rounded-xl border border-gold/25 bg-obsidian px-3.5 py-2.5 font-mono text-sm text-ivory focus:border-gold focus:outline-none"
                    />
                    <p className="mt-1 text-[11px] text-ash/80">{t.birthTimeHint}</p>
                  </div>
                </div>

                {/* Gender */}
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-ash">
                    {t.gender}
                  </label>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    {(['male', 'female'] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGender(g)}
                        className={`rounded-xl border py-2.5 text-sm font-medium transition cursor-pointer ${
                          gender === g
                            ? 'border-gold bg-gold/15 text-gold-bright'
                            : 'border-gold/15 bg-obsidian/70 text-ash hover:border-gold/35 hover:text-ivory'
                        }`}
                      >
                        {g === 'male' ? t.male : t.female}
                      </button>
                    ))}
                  </div>
                </div>

                {calendar === 'lunar' && (
                  <label className="flex items-center gap-2 text-xs text-ivory/85 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isLeapMonth}
                      onChange={(e) => setIsLeapMonth(e.target.checked)}
                      className="rounded border-gold/40 bg-obsidian accent-gold"
                    />
                    {t.leapMonth}
                  </label>
                )}

                {errorMsg && (
                  <div className="rounded-xl border border-cinnabar/40 bg-cinnabar/10 px-3.5 py-2.5 text-xs text-cinnabar">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-bright via-gold to-[#C89B4F] px-5 py-3.5 text-sm font-bold text-obsidian shadow-[0_10px_30px_rgba(216,179,106,0.28)] transition hover:brightness-105 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  {t.calculateBtn}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Interactive Destiny Dashboard (Visible once calculated) */}
      {chartBundle && (
        <section id="dashboard" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 animate-fade-up">
          {/* Top Summary Bar */}
          <div className="celestial-card rounded-3xl p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div className="flex items-center gap-4">
                <div
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 bg-obsidian font-serif text-4xl font-bold shadow-inner"
                  style={{
                    borderColor: ELEMENT_META[chartBundle.bazi.dayMaster.element].color,
                    color: ELEMENT_META[chartBundle.bazi.dayMaster.element].color,
                  }}
                >
                  {chartBundle.bazi.dayMaster.symbol}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ash">
                    <span className="font-mono">{chartBundle.bazi.solarDateStr}</span>
                    <span>·</span>
                    <span>{chartBundle.bazi.lunarDateStr}</span>
                    <span>·</span>
                    <span className="text-gold">{chartBundle.bazi.zodiac[locale]}</span>
                  </div>
                  <h2 className="mt-1 font-serif text-2xl font-semibold text-ivory sm:text-3xl">
                    {chartBundle.bazi.dayMaster.name[locale]} —{' '}
                    <span className="text-gold-bright">
                      {chartBundle.bazi.dayMaster.archetype[locale]}
                    </span>
                  </h2>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 no-print">
                {!isUnlocked && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('report')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-gold-bright to-gold px-3.5 py-2 text-xs font-bold text-obsidian shadow transition hover:brightness-105 cursor-pointer"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    {locale === 'en'
                      ? `Unlock Full Dossier (${MONETIZATION_CONFIG.priceDisplay.en})`
                      : `解鎖完整深度命書 (${MONETIZATION_CONFIG.priceDisplay['zh-TW']})`}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-gold/30 bg-obsidian/80 px-3.5 py-2 text-xs font-medium text-ivory transition hover:border-gold hover:text-gold cursor-pointer"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-wood" /> : <Share2 className="h-3.5 w-3.5" />}
                  {copied ? t.copied : t.copyLinkBtn}
                </button>
                <a
                  href="#calculator"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-gold/20 bg-obsidian/60 px-3.5 py-2 text-xs font-medium text-ash transition hover:border-gold/40 hover:text-ivory"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t.editBirthBtn}
                </a>
              </div>
            </div>

            {/* 5-Tab Bar */}
            <div className="mt-6 flex gap-2 overflow-x-auto border-t border-gold/15 pt-4 no-print">
              {(
                [
                  { key: 'overview', label: t.tabOverview, icon: Compass },
                  { key: 'bazi', label: t.tabBazi, icon: Sparkles },
                  { key: 'curve', label: t.tabCurve, icon: TrendingUp },
                  { key: 'ziwei', label: t.tabZiwei, icon: Grid2x2 },
                  { key: 'report', label: t.tabReport, icon: FileText },
                ] as const
              ).map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
                    activeTab === key
                      ? 'bg-gold text-obsidian shadow'
                      : 'border border-gold/15 bg-obsidian/70 text-ivory/80 hover:border-gold/40 hover:text-gold'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content Area */}
          <div className="mt-6">
            {/* TAB 1: OVERVIEW & SHARE CARD */}
            {activeTab === 'overview' && (
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-8">
                  {/* Day Master Narrative */}
                  <div className="celestial-card rounded-2xl p-6">
                    <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                      {t.dayMasterLabel}
                    </div>
                    <h3 className="mt-1 font-serif text-3xl font-semibold text-ivory">
                      {chartBundle.bazi.dayMaster.archetype[locale]}
                    </h3>
                    <p className="mt-2 text-sm italic text-gold/90">
                      “{chartBundle.bazi.dayMaster.tagline[locale]}”
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-ivory/85">
                      {chartBundle.bazi.dayMaster.summary[locale]}
                    </p>

                    <div className="mt-5 grid gap-3 sm:grid-cols-3">
                      {chartBundle.bazi.dayMaster.strengths[locale].map((s, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-gold/15 bg-obsidian/70 p-3 text-xs leading-relaxed text-ivory/90"
                        >
                          <span className="mr-1.5 text-gold">✦</span>
                          {s}
                        </div>
                      ))}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-gold/10 pt-4">
                      <a
                        href={`/day-master/${chartBundle.bazi.dayMaster.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold hover:underline"
                      >
                        {t.readGuide}: {chartBundle.bazi.dayMaster.name[locale]} →
                      </a>
                      <button
                        type="button"
                        onClick={() => setActiveTab('report')}
                        className="text-xs font-semibold text-gold-bright hover:underline cursor-pointer"
                      >
                        {t.tabReport} →
                      </button>
                    </div>
                  </div>

                  {/* Five Elements Distribution */}
                  <div className="celestial-card rounded-2xl p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-serif text-2xl font-semibold text-ivory">
                        {t.fiveElementsTitle}
                      </h3>
                      <span className="rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-medium text-gold">
                        {strengthLabel}
                      </span>
                    </div>

                    <div className="mt-5 space-y-3.5">
                      {(['Wood', 'Fire', 'Earth', 'Metal', 'Water'] as FiveElement[]).map((el) => {
                        const meta = ELEMENT_META[el];
                        const pct = chartBundle.bazi.elementsPercent[el];
                        return (
                          <div key={el} className="grid grid-cols-12 items-center gap-3">
                            <div className="col-span-3 flex items-center gap-2 text-sm font-medium text-ivory">
                              <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{ backgroundColor: meta.color }}
                              />
                              <span>{locale === 'en' ? meta.en : meta['zh-TW']}</span>
                            </div>
                            <div className="col-span-7 h-2.5 overflow-hidden rounded-full bg-obsidian">
                              <div
                                className="h-full rounded-full transition-all duration-700"
                                style={{
                                  width: `${Math.max(4, pct)}%`,
                                  backgroundColor: meta.color,
                                }}
                              />
                            </div>
                            <div className="col-span-2 text-right font-mono text-xs text-ash">
                              {pct}%
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-6 grid gap-3 border-t border-gold/15 pt-5 sm:grid-cols-2">
                      <div className="rounded-xl border border-wood/25 bg-wood/10 p-3.5">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-wood">
                          {t.favorableLabel}
                        </div>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {chartBundle.bazi.favorableElements.map((el) => (
                            <span
                              key={el}
                              className="rounded-lg border px-2.5 py-1 text-xs font-semibold"
                              style={{
                                color: ELEMENT_META[el].color,
                                borderColor: ELEMENT_META[el].border,
                                backgroundColor: ELEMENT_META[el].bg,
                              }}
                            >
                              {locale === 'en' ? ELEMENT_META[el].en : ELEMENT_META[el]['zh-TW']}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="rounded-xl border border-cinnabar/25 bg-cinnabar/10 p-3.5">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-cinnabar">
                          {t.unfavorableLabel}
                        </div>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {chartBundle.bazi.unfavorableElements.map((el) => (
                            <span
                              key={el}
                              className="rounded-lg border px-2.5 py-1 text-xs font-semibold"
                              style={{
                                color: ELEMENT_META[el].color,
                                borderColor: ELEMENT_META[el].border,
                                backgroundColor: ELEMENT_META[el].bg,
                              }}
                            >
                              {locale === 'en' ? ELEMENT_META[el].en : ELEMENT_META[el]['zh-TW']}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Shareable 9:16 Card */}
                <div className="lg:col-span-4">
                  <ShareCardCanvas
                    bazi={chartBundle.bazi}
                    ziwei={chartBundle.ziwei}
                    locale={locale}
                  />
                </div>
              </div>
            )}

            {/* TAB 2: BAZI FOUR PILLARS */}
            {activeTab === 'bazi' && (
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {chartBundle.bazi.pillars.map((pillar, idx) => {
                    const stemMeta = ELEMENT_META[pillar.stemElement];
                    const branchMeta = ELEMENT_META[pillar.branchElement];
                    const isDay = pillar.id === 'day';
                    return (
                      <div
                        key={pillar.id}
                        className={`celestial-card rounded-2xl p-5 ${
                          isDay ? 'ring-1 ring-gold/60' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between border-b border-gold/15 pb-3">
                          <span className="text-xs font-semibold uppercase tracking-wider text-gold">
                            {pillarTitles[idx]}
                          </span>
                          <span className="rounded bg-obsidian px-2 py-0.5 text-[11px] text-ash">
                            {pillar.tenGod[locale]}
                          </span>
                        </div>

                        {/* Stem & Branch Big Glyphs */}
                        <div className="my-5 flex flex-col items-center gap-2">
                          <div className="flex items-baseline gap-2">
                            <span
                              className="font-serif text-5xl font-bold"
                              style={{ color: stemMeta.color }}
                            >
                              {pillar.stem}
                            </span>
                            <span className="text-xs text-ash">
                              {pillar.stemPinyin} · {locale === 'en' ? stemMeta.en : stemMeta['zh-TW']}
                            </span>
                          </div>
                          <div className="flex items-baseline gap-2">
                            <span
                              className="font-serif text-5xl font-bold"
                              style={{ color: branchMeta.color }}
                            >
                              {pillar.branch}
                            </span>
                            <span className="text-xs text-ash">
                              {pillar.branchPinyin} ·{' '}
                              {locale === 'en' ? branchMeta.en : branchMeta['zh-TW']}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-2 border-t border-gold/10 pt-3 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="text-ash">{t.hiddenStems}</span>
                            <div className="flex gap-1.5">
                              {pillar.hiddenStems.map((hs, i) => (
                                <span
                                  key={i}
                                  className="rounded px-1.5 py-0.5 font-semibold"
                                  style={{
                                    color: ELEMENT_META[hs.element].color,
                                    backgroundColor: ELEMENT_META[hs.element].bg,
                                  }}
                                >
                                  {hs.stem}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-ash">{t.nayin}</span>
                            <span className="font-medium text-ivory/90">{pillar.naYin}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* 10-Year Luck Pillars Strip */}
                <div className="celestial-card rounded-2xl p-6">
                  <h3 className="font-serif text-2xl font-semibold text-ivory">
                    {t.luckPillarsTitle}
                  </h3>
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
                    {chartBundle.bazi.luckCycles.map((c) => (
                      <div
                        key={c.index}
                        className="rounded-xl border border-gold/15 bg-obsidian/80 p-3 text-center transition hover:border-gold/45"
                      >
                        <div className="font-mono text-[11px] text-ash">
                          {c.startAge}–{c.endAge}
                        </div>
                        <div className="mt-1 font-serif text-2xl font-bold">
                          <span style={{ color: ELEMENT_META[c.stemElement].color }}>{c.stem}</span>
                          <span style={{ color: ELEMENT_META[c.branchElement].color }}>{c.branch}</span>
                        </div>
                        <div className="mt-1 font-mono text-[10px] text-ash/80">
                          {c.startYear}
                        </div>
                        <div className="mt-1.5 inline-block rounded-full bg-gold/15 px-2 py-0.5 font-mono text-[10px] text-gold">
                          {c.score}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: LIFE FORTUNE CURVE */}
            {activeTab === 'curve' && (
              <LifeCurveChart
                cycles={chartBundle.bazi.luckCycles}
                peakCycle={chartBundle.bazi.peakCycle}
                locale={locale}
              />
            )}

            {/* TAB 4: ZI WEI DOU SHU 12 PALACES */}
            {activeTab === 'ziwei' && (
              <ZiWeiGrid chart={chartBundle.ziwei} locale={locale} />
            )}

            {/* TAB 5: DEEP REPORT & MONETIZATION */}
            {activeTab === 'report' && (
              <div className="space-y-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <h3 className="font-serif text-3xl font-semibold text-ivory">{t.reportTitle}</h3>
                    <p className="mt-1 text-sm text-ash">{t.reportSubtitle}</p>
                  </div>
                  {isUnlocked && (
                    <div className="flex items-center gap-3 no-print">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-wood/40 bg-wood/15 px-3 py-1 text-xs font-semibold text-wood">
                        <Unlock className="h-3.5 w-3.5" />
                        {t.unlockedBadge}
                      </span>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-2 rounded-xl bg-gold px-4 py-2 text-xs font-bold text-obsidian transition hover:bg-gold-bright cursor-pointer"
                      >
                        <Printer className="h-4 w-4" />
                        {t.printPdfBtn}
                      </button>
                    </div>
                  )}
                </div>

                {/* Prominent Unlock Conversion Box (Placed right at top of Deep Report so it's unmissable) */}
                {!isUnlocked && (
                  <div className="celestial-card rounded-3xl border-gold/50 bg-gradient-to-br from-ink-elevated via-ink to-obsidian p-6 sm:p-8 shadow-[0_0_35px_rgba(216,179,106,0.14)] no-print">
                    <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                      <div className="max-w-xl">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/15 px-3 py-1 text-xs font-semibold text-gold-bright">
                          <Sparkles className="h-3.5 w-3.5" />
                          {t.unlockBadge}
                        </span>
                        <h4 className="mt-3 font-serif text-3xl font-semibold text-ivory">
                          {t.unlockBtn}
                        </h4>
                        <p className="mt-2 text-sm text-ash">{t.earlyAccessNote}</p>
                      </div>

                      <div className="flex flex-col items-start gap-3 sm:items-end">
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono text-3xl font-bold text-gold-bright">
                            {MONETIZATION_CONFIG.priceDisplay[locale]}
                          </span>
                          <span className="font-mono text-sm text-ash line-through">
                            {MONETIZATION_CONFIG.originalPriceDisplay[locale]}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleUnlockCta}
                          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-bright to-gold px-6 py-3 text-sm font-bold text-obsidian shadow-lg transition hover:brightness-105 cursor-pointer"
                        >
                          <Unlock className="h-4 w-4" />
                          {t.unlockBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowCodeBox((v) => !v)}
                          className="inline-flex items-center gap-1 text-xs text-gold hover:underline cursor-pointer"
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                          {t.haveCodeBtn}
                        </button>
                      </div>
                    </div>

                    {showCodeBox && (
                      <form
                        onSubmit={handleApplyCode}
                        className="mt-6 flex flex-col gap-3 border-t border-gold/15 pt-5 sm:flex-row"
                      >
                        <input
                          type="text"
                          value={codeInput}
                          onChange={(e) => {
                            setCodeInput(e.target.value);
                            setCodeError(false);
                          }}
                          placeholder={t.codePlaceholder}
                          className="flex-1 rounded-xl border border-gold/30 bg-obsidian px-4 py-2.5 font-mono text-sm text-ivory focus:border-gold focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="rounded-xl border border-gold bg-gold/20 px-6 py-2.5 text-sm font-semibold text-gold-bright transition hover:bg-gold hover:text-obsidian cursor-pointer"
                        >
                          {t.applyCodeBtn}
                        </button>
                      </form>
                    )}
                    {codeError && (
                      <p className="mt-2 text-xs text-cinnabar">{t.codeInvalid}</p>
                    )}
                  </div>
                )}

                {/* Report Chapters */}
                <div className="space-y-5">
                  {chartBundle.chapters.map((chapter) => {
                    const lockedNow = chapter.locked && !isUnlocked;
                    return (
                      <article
                        key={chapter.id}
                        className="celestial-card relative overflow-hidden rounded-2xl p-6 sm:p-7"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
                            {chapter.badge[locale]}
                          </span>
                          {lockedNow && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-gold/30 bg-obsidian px-2.5 py-0.5 text-[11px] text-gold">
                              <Lock className="h-3 w-3" />
                              Premium
                            </span>
                          )}
                        </div>
                        <h4 className="mt-2 font-serif text-2xl font-semibold text-ivory print-text-dark">
                          {chapter.title[locale]}
                        </h4>

                        <div
                          className={`mt-4 space-y-3 text-sm leading-relaxed text-ivory/85 print-text-dark ${
                            lockedNow ? 'select-none blur-[6px] opacity-55' : ''
                          }`}
                        >
                          {chapter.paragraphs[locale].map((p, i) => (
                            <p key={i}>{p}</p>
                          ))}
                          <ul className="mt-4 grid gap-2 pt-2 sm:grid-cols-2">
                            {chapter.highlights[locale].map((h, i) => (
                              <li
                                key={i}
                                className="rounded-lg border border-gold/15 bg-obsidian/70 px-3 py-2 text-xs text-ivory/90"
                              >
                                <span className="mr-1.5 text-gold">✦</span>
                                {h}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <AdSlot slotId="dashboard-bottom" />
        </section>
      )}

      {/* Trust & Value Pillars */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 no-print">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { title: t.trust1Title, desc: t.trust1Desc, num: '01' },
            { title: t.trust2Title, desc: t.trust2Desc, num: '02' },
            { title: t.trust3Title, desc: t.trust3Desc, num: '03' },
          ].map((item) => (
            <div key={item.num} className="celestial-card celestial-card-hover rounded-2xl p-6">
              <div className="font-mono text-xs text-gold/75">{item.num}</div>
              <h3 className="mt-2 font-serif text-2xl font-semibold text-ivory">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ash">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
