import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
  Briefcase,
  Coins,
  Heart,
  Navigation,
  MapPin,
} from 'lucide-react';
import { calculateBaZi, type BirthInput, type FocusArea } from '@/lib/baziEngine';
import { calculateZiWei } from '@/lib/ziweiEngine';
import { generateDeepReport } from '@/lib/reportGenerator';
import { ELEMENT_META, type FiveElement } from '@/data/dayMasters';
import { SOLAR_CITIES, getSolarOffsetMinutes } from '@/data/cities';
import { MONETIZATION_CONFIG } from '@/config/monetization';
import {
  getInitialLocale,
  pickList,
  pickText,
  saveLocale,
  toSimplified,
  UI_TEXT,
  type Locale,
} from '@/lib/i18n';
import { trackEvent } from '@/lib/analytics';
import { LifeCurveChart } from './LifeCurveChart';
import { ZiWeiGrid } from './ZiWeiGrid';
import { ShareCardCanvas } from './ShareCardCanvas';
import { ElementRadar } from './ElementRadar';
import { StarfieldBg } from './StarfieldBg';
import { CastingRitualOverlay } from './CastingRitualOverlay';
import { AdSlot } from './AdSlot';

type TabKey = 'overview' | 'bazi' | 'curve' | 'ziwei' | 'report';

const SAMPLES: { key: 'sample1' | 'sample2' | 'sample3'; input: BirthInput }[] = [
  {
    key: 'sample1',
    input: { calendar: 'solar', year: 1955, month: 2, day: 24, hour: 19, minute: 15, gender: 'male', focus: 'career', cityId: 'sanfrancisco' },
  },
  {
    key: 'sample2',
    input: { calendar: 'solar', year: 1992, month: 8, day: 15, hour: 14, minute: 30, gender: 'female', focus: 'wealth', cityId: 'taipei' },
  },
  {
    key: 'sample3',
    input: { calendar: 'solar', year: 1998, month: 11, day: 6, hour: 9, minute: 20, gender: 'male', focus: 'pivot', cityId: 'newyork' },
  },
];

const FOCUS_OPTIONS: { key: FocusArea; icon: typeof Briefcase; en: string; zh: string }[] = [
  { key: 'career', icon: Briefcase, en: 'Career', zh: '事業破局' },
  { key: 'wealth', icon: Coins, en: 'Wealth', zh: '財富時機' },
  { key: 'love', icon: Heart, en: 'Love', zh: '感情姻緣' },
  { key: 'pivot', icon: Navigation, en: 'Life Pivot', zh: '人生轉折' },
];

function parseQueryInput(): BirthInput | null {
  if (typeof window === 'undefined') return null;
  const p = new URLSearchParams(window.location.search);
  const y = Number(p.get('y'));
  const m = Number(p.get('m'));
  const d = Number(p.get('d'));
  if (!y || !m || !d || y < 1900 || y > 2100) return null;
  const f = p.get('f');
  const focus: FocusArea = f === 'wealth' || f === 'love' || f === 'pivot' ? f : 'career';
  return {
    calendar: p.get('cal') === 'lunar' ? 'lunar' : 'solar',
    year: y,
    month: Math.min(12, Math.max(1, m)),
    day: Math.min(31, Math.max(1, d)),
    hour: Math.min(23, Math.max(0, Number(p.get('h') ?? 12))),
    minute: Math.min(59, Math.max(0, Number(p.get('min') ?? 0))),
    gender: p.get('g') === 'female' ? 'female' : 'male',
    isLeapMonth: p.get('leap') === '1',
    focus,
    cityId: p.get('city') ?? 'none',
  };
}

export const DestinyWorkspace: React.FC = () => {
  const [locale, setLocale] = useState<Locale>('en');
  const [calendar, setCalendar] = useState<'solar' | 'lunar'>('solar');
  const [dateValue, setDateValue] = useState('1994-06-18');
  const [timeValue, setTimeValue] = useState('10:30');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [focus, setFocus] = useState<FocusArea>('career');
  const [cityId, setCityId] = useState<string>('none');
  const [isLeapMonth, setIsLeapMonth] = useState(false);

  const [activeInput, setActiveInput] = useState<BirthInput | null>({
    calendar: 'solar',
    year: 1994,
    month: 6,
    day: 18,
    hour: 10,
    minute: 30,
    gender: 'male',
    focus: 'career',
    cityId: 'none',
  });
  const [pendingInput, setPendingInput] = useState<BirthInput | null>(null);
  const [isCasting, setIsCasting] = useState(false);

  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [copied, setCopied] = useState(false);

  // Unlock state
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [codeError, setCodeError] = useState(false);
  const [showCodeBox, setShowCodeBox] = useState(false);

  const fmtZh = (s: string) => (locale === 'zh-CN' ? toSimplified(s) : s);

  useEffect(() => {
    setLocale(getInitialLocale());
    if (window.localStorage.getItem('tianming_report_unlocked') === '1') {
      setIsUnlocked(true);
    }

    const fromUrl = parseQueryInput();
    if (fromUrl) {
      commitChart(fromUrl, false);
    }

    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail === 'en' || detail === 'zh-TW' || detail === 'zh-CN') {
        setLocale(detail);
        saveLocale(detail);
        trackEvent('locale_switched', { locale: detail });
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

  function commitChart(input: BirthInput, pushUrl = true) {
    setErrorMsg('');
    setCalendar(input.calendar);
    setDateValue(
      `${input.year}-${String(input.month).padStart(2, '0')}-${String(input.day).padStart(2, '0')}`
    );
    setTimeValue(
      `${String(input.hour).padStart(2, '0')}:${String(input.minute).padStart(2, '0')}`
    );
    setGender(input.gender);
    setFocus(input.focus ?? 'career');
    setCityId(input.cityId ?? 'none');
    setIsLeapMonth(Boolean(input.isLeapMonth));
    setActiveInput(input);
    setActiveTab('overview');

    if (pushUrl && typeof window !== 'undefined') {
      trackEvent('chart_generated', {
        calendar: input.calendar,
        focus: input.focus ?? 'career',
        hasCitySolarTime: Boolean(input.cityId && input.cityId !== 'none'),
      });
      const qs = new URLSearchParams({
        cal: input.calendar,
        y: String(input.year),
        m: String(input.month),
        d: String(input.day),
        h: String(input.hour),
        min: String(input.minute),
        g: input.gender,
        f: input.focus ?? 'career',
        ...(input.cityId && input.cityId !== 'none' ? { city: input.cityId } : {}),
        ...(input.isLeapMonth ? { leap: '1' } : {}),
      });
      window.history.replaceState({}, '', `${window.location.pathname}?${qs.toString()}#dashboard`);
      setTimeout(() => {
        document.getElementById('dashboard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 90);
    }
  }

  function triggerRitualAndCompute(input: BirthInput) {
    setPendingInput(input);
    setIsCasting(true);
  }

  const handleRitualComplete = useCallback(() => {
    setIsCasting(false);
    if (pendingInput) {
      commitChart(pendingInput, true);
      setPendingInput(null);
    }
  }, [pendingInput]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parts = dateValue.split('-').map(Number);
    const timeParts = timeValue.split(':').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) {
      setErrorMsg(locale === 'en' ? 'Please select a valid birth date.' : fmtZh('請選擇有效的出生日期。'));
      return;
    }
    const [year, month, day] = parts;
    const [hour = 12, minute = 0] = timeParts;
    if (year < 1901 || year > 2099) {
      setErrorMsg(
        locale === 'en'
          ? 'Please enter a year between 1901 and 2099.'
          : fmtZh('請輸入 1901 至 2099 年之間的出生年份。')
      );
      return;
    }
    triggerRitualAndCompute({
      calendar,
      year,
      month,
      day,
      hour,
      minute,
      gender,
      isLeapMonth,
      focus,
      cityId,
    });
  }

  function switchTab(next: TabKey) {
    setActiveTab(next);
    trackEvent('tab_viewed', { tab: next });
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
      trackEvent('dossier_unlocked', { method: 'code' });
    } else {
      setCodeError(true);
    }
  }

  function handleUnlockCta() {
    trackEvent('checkout_clicked', { price: 9.9 });
    if (MONETIZATION_CONFIG.mode === 'external_checkout' && MONETIZATION_CONFIG.checkoutUrl) {
      window.open(MONETIZATION_CONFIG.checkoutUrl, '_blank', 'noopener,noreferrer');
    }
    setShowCodeBox(true);
  }

  function handlePrintPdf() {
    trackEvent('pdf_exported', { locale });
    window.print();
  }

  const strengthLabel =
    chartBundle?.bazi.strength === 'strong'
      ? t.strengthStrong
      : chartBundle?.bazi.strength === 'weak'
        ? t.strengthWeak
        : t.strengthBalanced;

  const pillarTitles = [t.pillarYear, t.pillarMonth, t.pillarDay, t.pillarHour];
  const solarOffsetPreview = getSolarOffsetMinutes(cityId);

  const dossierSerial = chartBundle
    ? `TM-${chartBundle.bazi.pillars[2].ganZhi}-${chartBundle.bazi.birthYear}`
    : 'TM-2026';

  return (
    <div className="relative space-y-16">
      <StarfieldBg />
      <CastingRitualOverlay visible={isCasting} locale={locale} onComplete={handleRitualComplete} />

      {/* Hero + Calculator Section */}
      <section id="calculator" className="relative pt-10 pb-4 sm:pt-16 no-print">
        <div
          className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[560px] w-[560px] -translate-x-1/2 opacity-[0.08]"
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
          <div className="animate-fade-up stagger-1 lg:col-span-6">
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
                    onClick={() => triggerRitualAndCompute(s.input)}
                    className="btn-tactile inline-flex items-center gap-1.5 rounded-full border border-gold/25 bg-ink-elevated/80 px-3.5 py-1.5 text-xs font-medium text-ivory/90 hover:border-gold hover:text-gold cursor-pointer"
                  >
                    <Sparkles className="h-3 w-3 text-gold" />
                    {t[s.key]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Calculator Form Card */}
          <div className="animate-fade-up stagger-2 lg:col-span-6">
            <form onSubmit={handleSubmit} className="celestial-card rounded-3xl p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4 border-b border-gold/15 pb-5">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-ivory">{t.formTitle}</h2>
                  <p className="mt-1 text-xs text-ash">{t.formSubtitle}</p>
                </div>
                <span className="rounded-lg border border-gold/30 bg-obsidian px-2.5 py-1 font-mono text-[11px] text-gold">
                  BaZi + ZWDS
                </span>
              </div>

              <div className="mt-5 space-y-4">
                {/* Calendar Type */}
                <div className="grid grid-cols-2 gap-2 rounded-xl border border-gold/15 bg-obsidian/80 p-1">
                  {(['solar', 'lunar'] as const).map((cal) => (
                    <button
                      key={cal}
                      type="button"
                      onClick={() => setCalendar(cal)}
                      className={`btn-tactile rounded-lg py-2 text-xs font-semibold cursor-pointer ${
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
                      className="mt-1.5 w-full rounded-xl border border-gold/25 bg-obsidian px-3.5 py-2.5 font-mono text-sm text-ivory focus:border-gold focus:outline-none"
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
                      className="mt-1.5 w-full rounded-xl border border-gold/25 bg-obsidian px-3.5 py-2.5 font-mono text-sm text-ivory focus:border-gold focus:outline-none"
                    />
                  </div>
                </div>

                {/* Birth City (True Solar Time Calibration) */}
                <div>
                  <div className="flex items-center justify-between">
                    <label className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-ash">
                      <MapPin className="h-3.5 w-3.5 text-gold" />
                      {locale === 'en' ? 'Birth City (True Solar Time)' : fmtZh('出生城市（真太陽時校準）')}
                    </label>
                    {solarOffsetPreview !== 0 && (
                      <span className="font-mono text-[11px] text-gold">
                        {solarOffsetPreview > 0 ? `+${solarOffsetPreview}` : solarOffsetPreview} min
                      </span>
                    )}
                  </div>
                  <select
                    value={cityId}
                    onChange={(e) => setCityId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-gold/25 bg-obsidian px-3.5 py-2.5 text-xs text-ivory focus:border-gold focus:outline-none"
                  >
                    {SOLAR_CITIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {locale === 'en' ? c.en : fmtZh(c.zh)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Gender */}
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-ash">
                    {t.gender}
                  </label>
                  <div className="mt-1.5 grid grid-cols-2 gap-3">
                    {(['male', 'female'] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGender(g)}
                        className={`btn-tactile rounded-xl border py-2 text-sm font-medium cursor-pointer ${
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

                {/* Focus Area */}
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-ash">
                    {locale === 'en'
                      ? 'Primary Reading Focus (2026–2028)'
                      : fmtZh('本次推演核心焦點（2026–2028 流年）')}
                  </label>
                  <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {FOCUS_OPTIONS.map(({ key, icon: Icon, en, zh }) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setFocus(key)}
                        className={`btn-tactile flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-medium cursor-pointer ${
                          focus === key
                            ? 'border-gold bg-gold/15 text-gold-bright'
                            : 'border-gold/15 bg-obsidian/70 text-ash hover:border-gold/35 hover:text-ivory'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{locale === 'en' ? en : fmtZh(zh)}</span>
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
                  className="btn-tactile inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-bright via-gold to-[#C89B4F] px-5 py-3.5 text-sm font-bold text-obsidian shadow-[0_10px_30px_rgba(216,179,106,0.28)] hover:brightness-105 cursor-pointer"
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

      {/* Interactive Destiny Dashboard */}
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
                    {chartBundle.bazi.solarOffsetMinutes !== 0 && (
                      <span className="rounded bg-gold/15 px-1.5 py-0.5 font-mono text-[10px] text-gold">
                        TST {chartBundle.bazi.solarOffsetMinutes > 0 ? '+' : ''}
                        {chartBundle.bazi.solarOffsetMinutes}m
                      </span>
                    )}
                    <span>·</span>
                    <span>{fmtZh(chartBundle.bazi.lunarDateStr)}</span>
                    <span>·</span>
                    <span className="text-gold">{pickText(chartBundle.bazi.zodiac, locale)}</span>
                  </div>
                  <h2 className="mt-1 font-serif text-2xl font-semibold text-ivory sm:text-3xl print-text-dark">
                    {pickText(chartBundle.bazi.dayMaster.name, locale)} —{' '}
                    <span className="text-gold-bright">
                      {pickText(chartBundle.bazi.dayMaster.archetype, locale)}
                    </span>
                  </h2>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 no-print">
                {!isUnlocked && (
                  <button
                    type="button"
                    onClick={() => switchTab('report')}
                    className="btn-tactile inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-gold-bright to-gold px-3.5 py-2 text-xs font-bold text-obsidian shadow hover:brightness-105 cursor-pointer"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    {locale === 'en'
                      ? `Unlock Full Dossier (${MONETIZATION_CONFIG.priceDisplay.en})`
                      : fmtZh(`解鎖完整深度命書 (${MONETIZATION_CONFIG.priceDisplay['zh-TW']})`)}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border border-gold/30 bg-obsidian/80 px-3.5 py-2 text-xs font-medium text-ivory hover:border-gold hover:text-gold cursor-pointer"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-wood" /> : <Share2 className="h-3.5 w-3.5" />}
                  {copied ? t.copied : t.copyLinkBtn}
                </button>
                <a
                  href="#calculator"
                  className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border border-gold/20 bg-obsidian/60 px-3.5 py-2 text-xs font-medium text-ash hover:border-gold/40 hover:text-ivory"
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
                  onClick={() => switchTab(key)}
                  className={`btn-tactile inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold cursor-pointer ${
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
                  {/* 4D Destiny Profile Gauges */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 animate-fade-up stagger-1">
                    {(
                      [
                        { key: 'career', en: 'Career Drive', zh: '事業爆發力', val: chartBundle.bazi.dimensions.career, color: '#D8B36A' },
                        { key: 'wealth', en: 'Wealth Flow', zh: '財富聚攏力', val: chartBundle.bazi.dimensions.wealth, color: '#4AA37A' },
                        { key: 'love', en: 'Love Harmony', zh: '情感契合度', val: chartBundle.bazi.dimensions.love, color: '#D45542' },
                        { key: 'mentors', en: 'Noble Support', zh: '貴人助力值', val: chartBundle.bazi.dimensions.mentors, color: '#4E82C4' },
                      ] as const
                    ).map((m) => (
                      <div key={m.key} className="celestial-card rounded-2xl p-4">
                        <div className="text-[11px] font-medium text-ash">
                          {locale === 'en' ? m.en : fmtZh(m.zh)}
                        </div>
                        <div className="mt-1 flex items-baseline justify-between">
                          <span className="font-mono text-2xl font-bold text-ivory">{m.val}</span>
                          <span className="font-mono text-[10px] text-ash">/100</span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-obsidian">
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{ width: `${m.val}%`, backgroundColor: m.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Day Master Narrative */}
                  <div className="celestial-card rounded-2xl p-6 animate-fade-up stagger-2">
                    <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                      {t.dayMasterLabel}
                    </div>
                    <h3 className="mt-1 font-serif text-3xl font-semibold text-ivory">
                      {pickText(chartBundle.bazi.dayMaster.archetype, locale)}
                    </h3>
                    <p className="mt-2 text-sm italic text-gold/90">
                      “{pickText(chartBundle.bazi.dayMaster.tagline, locale)}”
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-ivory/85">
                      {pickText(chartBundle.bazi.dayMaster.summary, locale)}
                    </p>

                    <div className="mt-5 grid gap-3 sm:grid-cols-3">
                      {pickList(chartBundle.bazi.dayMaster.strengths, locale).map((s, idx) => (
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
                        {t.readGuide}: {pickText(chartBundle.bazi.dayMaster.name, locale)} →
                      </a>
                      <button
                        type="button"
                        onClick={() => switchTab('report')}
                        className="text-xs font-semibold text-gold-bright hover:underline cursor-pointer"
                      >
                        {t.tabReport} →
                      </button>
                    </div>
                  </div>

                  {/* Five Elements Pentagon Radar + Distribution */}
                  <div className="celestial-card rounded-2xl p-6 animate-fade-up stagger-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-serif text-2xl font-semibold text-ivory">
                        {t.fiveElementsTitle}
                      </h3>
                      <span className="rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-medium text-gold">
                        {strengthLabel}
                      </span>
                    </div>

                    <div className="mt-5 grid items-center gap-6 md:grid-cols-12">
                      <div className="md:col-span-5">
                        <ElementRadar percents={chartBundle.bazi.elementsPercent} locale={locale} />
                      </div>
                      <div className="space-y-3.5 md:col-span-7">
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

                  {/* 2026–2028 Annual Transit Forecast */}
                  <div className="celestial-card rounded-2xl p-6 animate-fade-up stagger-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
                          {locale === 'en' ? 'Dynamic Annual Transits' : fmtZh('近三年實時流年紅綠燈')}
                        </div>
                        <h3 className="mt-1 font-serif text-2xl font-semibold text-ivory">
                          {locale === 'en' ? '2026–2028 Momentum Window' : fmtZh('2026–2028 關鍵流年運勢預覽')}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => switchTab('report')}
                        className="text-xs font-semibold text-gold hover:underline cursor-pointer"
                      >
                        {locale === 'en' ? 'Full Action Plan →' : fmtZh('查看完整流年對策 →')}
                      </button>
                    </div>

                    <div className="mt-5 grid gap-4 sm:grid-cols-3">
                      {chartBundle.bazi.annualTransits.map((tr) => {
                        const signalColor =
                          tr.signal === 'green'
                            ? 'border-wood/40 bg-wood/10 text-wood'
                            : tr.signal === 'amber'
                              ? 'border-gold/40 bg-gold/10 text-gold'
                              : 'border-cinnabar/40 bg-cinnabar/10 text-cinnabar';
                        return (
                          <div
                            key={tr.year}
                            className="rounded-2xl border border-gold/15 bg-obsidian/80 p-4 flex flex-col justify-between"
                          >
                            <div>
                              <div className="flex items-center justify-between">
                                <span className="font-mono text-lg font-bold text-ivory">
                                  {tr.year} <span className="text-gold">{tr.ganZhi}</span>
                                </span>
                                <span className={`rounded-full border px-2 py-0.5 font-mono text-[11px] font-semibold ${signalColor}`}>
                                  {tr.score}
                                </span>
                              </div>
                              <div className="mt-1 text-[11px] text-gold/85">
                                {pickText(tr.relationTag, locale)}
                              </div>
                              <div className="mt-2 font-serif text-base font-semibold text-ivory">
                                {pickText(tr.headline, locale)}
                              </div>
                              <p className="mt-2 text-xs leading-relaxed text-ash">
                                {pickText(tr.guidance, locale)}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Right Column: Shareable 9:16 Card + Quick Cross-Links */}
                <div className="space-y-6 lg:col-span-4 animate-fade-up stagger-2">
                  <ShareCardCanvas
                    bazi={chartBundle.bazi}
                    ziwei={chartBundle.ziwei}
                    locale={locale}
                  />
                  <div className="celestial-card rounded-2xl p-5 space-y-3">
                    <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                      {locale === 'en' ? 'Explore More Tools' : fmtZh('更多免費東方命理工具')}
                    </div>
                    <a
                      href="/compatibility"
                      className="btn-tactile flex items-center justify-between rounded-xl border border-gold/20 bg-obsidian/80 px-4 py-3 text-xs font-semibold text-ivory hover:border-gold hover:text-gold"
                    >
                      <span>{locale === 'en' ? 'Dual BaZi Compatibility' : fmtZh('雙人八字合盤（情侶 / 合夥人）')}</span>
                      <span>→</span>
                    </a>
                    <a
                      href="/daily"
                      className="btn-tactile flex items-center justify-between rounded-xl border border-gold/20 bg-obsidian/80 px-4 py-3 text-xs font-semibold text-ivory hover:border-gold hover:text-gold"
                    >
                      <span>{locale === 'en' ? 'Daily Almanac & I-Ching Oracle' : fmtZh('今日黃曆宜忌 × 易經每日一卦')}</span>
                      <span>→</span>
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: BAZI FOUR PILLARS + SHEN SHA + TIAO HOU */}
            {activeTab === 'bazi' && (
              <div className="space-y-6 animate-fade-up">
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
                            {pickText(pillar.tenGod, locale)}
                          </span>
                        </div>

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
                            <span className="font-medium text-ivory/90">{fmtZh(pillar.naYin)}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Classical Shen Sha & Seasonal Tiao Hou */}
                <div className="grid gap-6 lg:grid-cols-12">
                  <div className="celestial-card rounded-2xl p-6 lg:col-span-7">
                    <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                      {locale === 'en' ? 'Classical Shen Sha Stars' : fmtZh('原局經典神煞吉星')}
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {chartBundle.bazi.shenSha.map((s) => (
                        <div key={s.key} className="rounded-xl border border-gold/20 bg-obsidian/80 p-3.5">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-sm text-gold-bright">
                              ✦ {pickText(s.name, locale)}
                            </span>
                            <span className="rounded bg-gold/15 px-1.5 py-0.5 font-serif text-xs text-gold">
                              {s.pillarMatched}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-ash">
                            {pickText(s.desc, locale)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="celestial-card rounded-2xl p-6 lg:col-span-5">
                    <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                      {locale === 'en' ? 'Seasonal Tiao Hou Conditioning' : fmtZh('四季調候用神心法')}
                    </div>
                    <h4 className="mt-2 font-serif text-2xl font-semibold text-ivory">
                      {pickText(chartBundle.bazi.tiaoHou.season, locale)}
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-ash">
                      {pickText(chartBundle.bazi.tiaoHou.climate, locale)}
                    </p>
                    <div className="mt-4 rounded-xl border border-gold/25 bg-gold/10 p-3.5 text-xs leading-relaxed text-ivory/90">
                      {pickText(chartBundle.bazi.tiaoHou.remedy, locale)}
                    </div>
                  </div>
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
                        <div className="mt-1 font-mono text-[10px] text-ash/80">{c.startYear}</div>
                        <div className="mt-1.5 inline-block rounded-full bg-gold/15 px-2 py-0.5 font-mono text-[10px] text-gold">
                          {c.score}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: LIFE FORTUNE K-LINE */}
            {activeTab === 'curve' && (
              <LifeCurveChart
                cycles={chartBundle.bazi.luckCycles}
                yearlyKLine={chartBundle.bazi.yearlyKLine}
                peakCycle={chartBundle.bazi.peakCycle}
                currentAge={chartBundle.bazi.currentAge}
                locale={locale}
              />
            )}

            {/* TAB 4: ZI WEI DOU SHU 12 PALACES */}
            {activeTab === 'ziwei' && (
              <ZiWeiGrid chart={chartBundle.ziwei} locale={locale} />
            )}

            {/* TAB 5: DEEP REPORT & HARDCOVER DOSSIER */}
            {activeTab === 'report' && (
              <div className="space-y-6 animate-fade-up">
                {/* Hardcover Collector Dossier Masthead with Cinnabar Seal */}
                <div className="celestial-card rounded-3xl p-6 sm:p-8">
                  <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex items-center gap-2.5 text-xs font-mono text-gold">
                        <span>ARCHIVE {dossierSerial}</span>
                        <span>·</span>
                        <span>{chartBundle.bazi.solarDateStr}</span>
                      </div>
                      <h3 className="mt-2 font-serif text-3xl font-semibold text-ivory sm:text-4xl print-text-dark">
                        {t.reportTitle}
                      </h3>
                      <p className="mt-1.5 text-sm text-ash">{t.reportSubtitle}</p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div
                        className="cinnabar-seal flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-md text-xs font-bold leading-tight tracking-widest"
                        aria-label="TianMing Archival Seal"
                      >
                        <span>天命</span>
                        <span>{locale === 'zh-CN' ? '鉴藏' : '鑑藏'}</span>
                      </div>

                      {isUnlocked && (
                        <div className="flex flex-col gap-2 no-print">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-wood/40 bg-wood/15 px-3 py-1 text-xs font-semibold text-wood">
                            <Unlock className="h-3.5 w-3.5" />
                            {t.unlockedBadge}
                          </span>
                          <button
                            type="button"
                            onClick={handlePrintPdf}
                            className="btn-tactile inline-flex items-center justify-center gap-2 rounded-xl bg-gold px-4 py-2 text-xs font-bold text-obsidian hover:bg-gold-bright cursor-pointer"
                          >
                            <Printer className="h-4 w-4" />
                            {t.printPdfBtn}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Prominent Unlock Conversion Box */}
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
                        <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-ivory/85">
                          {(locale === 'en'
                            ? ['2026–2028 Annual Transits', 'Shen Sha & Tiao Hou Guide', '80-Year Decade Roadmap', 'Printable Hardcover PDF']
                            : ['2026–2028 連續三年流年詳批', '神煞與四季調候心法', '80 年八步大運逐期拆解', '典藏篆印白底 PDF 匯出'].map(fmtZh)
                          ).map((pill) => (
                            <span key={pill} className="rounded-full border border-gold/25 bg-obsidian/80 px-3 py-1">
                              ✦ {pill}
                            </span>
                          ))}
                        </div>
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
                          className="btn-tactile inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-bright to-gold px-6 py-3 text-sm font-bold text-obsidian shadow-lg hover:brightness-105 cursor-pointer"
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
                          className="btn-tactile rounded-xl border border-gold bg-gold/20 px-6 py-2.5 text-sm font-semibold text-gold-bright hover:bg-gold hover:text-obsidian cursor-pointer"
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
                            {pickText(chapter.badge, locale)}
                          </span>
                          {lockedNow && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-gold/30 bg-obsidian px-2.5 py-0.5 text-[11px] text-gold">
                              <Lock className="h-3 w-3" />
                              Premium
                            </span>
                          )}
                        </div>
                        <h4 className="mt-2 font-serif text-2xl font-semibold text-ivory print-text-dark">
                          {pickText(chapter.title, locale)}
                        </h4>

                        <div
                          className={`mt-4 space-y-3 text-sm leading-relaxed text-ivory/85 print-text-dark ${
                            lockedNow ? 'select-none blur-[6px] opacity-55' : ''
                          }`}
                        >
                          {pickList(chapter.paragraphs, locale).map((p, i) => (
                            <p key={i}>{p}</p>
                          ))}
                          <ul className="mt-4 grid gap-2 pt-2 sm:grid-cols-2">
                            {pickList(chapter.highlights, locale).map((h, i) => (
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
