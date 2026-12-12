export type Locale = 'en' | 'zh-TW' | 'zh-CN';

export const DEFAULT_LOCALE: Locale = 'en';

const T2S_MAP: Record<string, string> = {
  '書':'书','盤':'盘','運':'运','勢':'势','氣':'气','場':'场','實':'实','時':'时','機':'机',
  '會':'会','發':'发','現':'现','業':'业','財':'财','開':'开','關':'关','係':'系','對':'对',
  '與':'与','為':'为','這':'这','個':'个','來':'来','進':'进','過':'过','還':'还','點':'点',
  '動':'动','強':'强','專':'专','屬':'属','壓':'压','應':'应','適':'适','選':'选','擇':'择',
  '總':'总','結':'结','構':'构','組':'组','織':'织','領':'领','導':'导','長':'长','遠':'远',
  '積':'积','穩':'稳','護':'护','衛':'卫','戰':'战','劃':'划','規':'规','則':'则','際':'际',
  '鍵':'键','節':'节','變':'变','轉':'转','賽':'赛','極':'极','細':'细','膩':'腻','銳':'锐',
  '覺':'觉','獨':'独','創':'创','價':'价','資':'资','產':'产','營':'营','顧':'顾','問':'问',
  '諮':'咨','詢':'询','醫':'医','療':'疗','藝':'艺','術':'术','設':'设','計':'计','審':'审',
  '體':'体','驗':'验','質':'质','標':'标','準':'准','紀':'纪','鍛':'锻','煉':'炼','鍊':'炼',
  '礪':'砺','鋒':'锋','鐵':'铁','鋼':'钢','頑':'顽','剛':'刚','斷':'断','執':'执','講':'讲',
  '義':'义','誠':'诚','蕩':'荡','陽':'阳','陰':'阴','熾':'炽','熱':'热','燈':'灯','爐':'炉',
  '閱':'阅','讀':'读','試':'试','鎖':'锁','匯':'汇','鑑':'鉴','檔':'档','編':'编','號':'号',
  '貴':'贵','緣':'缘','侶':'侣','溫':'温','愛':'爱','緒':'绪','內':'内','衝':'冲','沖':'冲',
  '順':'顺','風':'风','險':'险','儲':'储','備':'备','擴':'扩','張':'张','調':'调','養':'养',
  '頻':'频','視':'视','環':'环','顏':'颜','綠':'绿','藍':'蓝','紅':'红','黃':'黄','銀':'银',
  '東':'东','農':'农','曆':'历','國':'国','歲':'岁','宮':'宫','數':'数','祿':'禄','權':'权',
  '貪':'贪','門':'门','殺':'杀','軍':'军','貞':'贞','離':'离','從':'从','讓':'让','給':'给',
  '並':'并','僅':'仅','無':'无','當':'当','經':'经','歷':'历','複':'复','雜':'杂','難':'难',
  '題':'题','課':'课','單':'单','雙':'双','層':'层','綜':'综','評':'评','測':'测','證':'证',
  '據':'据','觀':'观','學':'学','習':'习','畫':'画','樂':'乐','歡':'欢','慶':'庆','豐':'丰',
  '獲':'获','滿':'满','載':'载','歸':'归','蔭':'荫','綱':'纲','顯':'显','躍':'跃','槓':'杠',
  '桿':'杆','優':'优','錯':'错','誤':'误','溝':'沟','緩':'缓','說':'说','話':'话','傷':'伤',
  '討':'讨','厭':'厌','堅':'坚','後':'后','語':'语','補':'补','諱':'讳','洩':'泄','幫':'帮',
  '庫':'库','納':'纳','龍':'龙','馬':'马','雞':'鸡','豬':'猪','預':'预','覽':'览','費':'费',
  '頁':'页','鏈':'链','網':'网','隱':'隐','條':'条','聲':'声','娛':'娱','參':'参','項':'项',
  '換':'换','碼':'码','輸':'输','啟':'启','頭':'头','裡':'里','裏':'里','麼':'么','於':'于',
  '將':'将','萬':'万','億':'亿','眾':'众','傳':'传','統':'统','謀':'谋','靈':'灵','華':'华',
  '潤':'润','靜':'静','殼':'壳','佈':'布','圍':'围','範':'范','疇':'畴','邁':'迈','飛':'飞',
  '騰':'腾','擁':'拥','團':'团','隊':'队','夥':'伙','協':'协','競':'竞','爭':'争','勝':'胜',
  '決':'决','貫':'贯','徹':'彻','韌':'韧','彈':'弹','潛':'潜','綻':'绽','璀':'璀','璨':'璨',
  '廣':'广','漢':'汉','烏':'乌','魯':'鲁','齊':'齐','灣':'湾','亞':'亚','韓':'韩',
  '紐':'纽','倫':'伦','舊':'旧','雪':'雪','爾':'尔','奧':'奥','蘭':'兰',
  '線':'线','蠟':'蜡','燭':'烛','漲':'涨','跌':'跌','驛':'驿','鸞':'鸾','蓋':'盖',
  '搖':'摇','簽':'签','濕':'湿','錄':'录','帳':'账','買':'买','賣':'卖','幣':'币',
  '擊':'击','簡':'简','圖':'图'
};

export function toSimplified(input: string): string {
  return input.replace(/[\u4e00-\u9fff]/g, (ch) => T2S_MAP[ch] ?? ch);
}

/** Pick localized string seamlessly across 'en' | 'zh-TW' | 'zh-CN' */
export function pickText(text: { en: string; 'zh-TW': string }, locale: Locale): string {
  if (locale === 'en') return text.en;
  if (locale === 'zh-CN') return toSimplified(text['zh-TW']);
  return text['zh-TW'];
}

export function pickList(list: { en: string[]; 'zh-TW': string[] }, locale: Locale): string[] {
  if (locale === 'en') return list.en;
  if (locale === 'zh-CN') return list['zh-TW'].map(toSimplified);
  return list['zh-TW'];
}

export function getInitialLocale(): Locale {
  if (typeof window === 'undefined') return DEFAULT_LOCALE;
  const params = new URLSearchParams(window.location.search);
  const langParam = params.get('lang');
  if (langParam === 'zh-CN') return 'zh-CN';
  if (langParam === 'zh-TW') return 'zh-TW';
  if (langParam === 'en') return 'en';
  const stored = window.localStorage.getItem('tianming_locale');
  if (stored === 'zh-CN' || stored === 'zh-TW' || stored === 'en') return stored;
  if (navigator.language) {
    const low = navigator.language.toLowerCase();
    if (low === 'zh-cn' || low === 'zh-sg' || low.includes('hans')) return 'zh-CN';
    if (low.startsWith('zh')) return 'zh-TW';
  }
  return 'en';
}

export function saveLocale(locale: Locale): void {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem('tianming_locale', locale);
  }
}

const BASE_UI_TEXT = {
  en: {
    brand: 'TianMing',
    brandSub: 'Eastern Destiny Observatory',
    navCalculator: 'Calculator',
    navWiki: 'Day Masters',
    navAbout: 'Methodology',
    heroBadge: '100% Browser-Side Deterministic Engine · Zero Data Uploaded',
    heroTitle1: 'Decode Your',
    heroTitle2: 'Eastern Blueprint',
    heroDesc:
      'Instant Four Pillars of Destiny (BaZi), Zi Wei Dou Shu 12-Palace star map, and your 80-year Life Fortune K-Line — computed locally in milliseconds with classical precision.',
    formTitle: 'Cast Your Birth Chart',
    formSubtitle: 'Private by design. Your birth date never leaves your device.',
    calendarSolar: 'Solar (Gregorian)',
    calendarLunar: 'Lunar (Chinese)',
    birthDate: 'Birth Date',
    birthTime: 'Birth Time',
    birthTimeHint: 'Used for Hour Pillar & Zi Wei Life Palace',
    gender: 'Gender (for Luck Cycle Direction)',
    male: 'Male',
    female: 'Female',
    leapMonth: 'Leap Month (Lunar only)',
    calculateBtn: 'Generate Destiny Chart',
    sampleLabel: 'Or inspect a sample chart:',
    sample1: 'Steve Jobs (1955)',
    sample2: 'Creative Visionary (1992)',
    sample3: 'Millennial Strategist (1998)',
    trust1Title: 'Dual Classical Engines',
    trust1Desc: 'Combines BaZi (Four Pillars) elemental balance with Zi Wei Dou Shu 12-Palace star architecture.',
    trust2Title: '100% Local & Private',
    trust2Desc: 'Powered by deterministic astronomical solar terms in your browser. Zero server storage, zero tracking.',
    trust3Title: 'Shareable Cosmic Card',
    trust3Desc: 'Export a crisp 9:16 Elemental Blueprint card or print your complete Life Destiny Dossier.',
    tabOverview: 'Overview & Card',
    tabBazi: 'BaZi Four Pillars',
    tabCurve: 'Life Fortune K-Line',
    tabZiwei: 'Zi Wei 12 Palaces',
    tabReport: 'Deep Report',
    dayMasterLabel: 'Your Day Master',
    fiveElementsTitle: 'Five Elements Balance',
    favorableLabel: 'Favorable Elements (Useful Gods)',
    unfavorableLabel: 'Excess / Caution Elements',
    strengthStrong: 'Strong Self-Element',
    strengthWeak: 'Delicate / Needs Support',
    strengthBalanced: 'Harmonious Balance',
    shareCardTitle: 'Your 9:16 Cosmic Blueprint Card',
    shareCardDesc: 'Download a crisp portrait card for Instagram, Pinterest, or Reddit discussions.',
    downloadCardBtn: 'Download PNG Card',
    copyLinkBtn: 'Copy Chart Link',
    copied: 'Copied!',
    editBirthBtn: 'New Chart',
    pillarYear: 'Year Pillar',
    pillarMonth: 'Month Pillar',
    pillarDay: 'Day Pillar (Self)',
    pillarHour: 'Hour Pillar',
    heavenlyStem: 'Heavenly Stem',
    earthlyBranch: 'Earthly Branch',
    hiddenStems: 'Hidden Stems',
    tenGod: 'Ten God',
    nayin: 'Na Yin',
    luckPillarsTitle: '10-Year Major Luck Pillars (Da Yun)',
    curveTitle: '80-Year Life Fortune K-Line',
    curveSubtitle:
      'Switch between 10-year macro cycles and year-by-year 80-year K-Line candlesticks. Click any point to inspect.',
    peakDecade: 'Peak Momentum Decade',
    currentCycle: 'Selected Cycle',
    scoreLabel: 'Harmony Index',
    ziweiTitle: 'Zi Wei Dou Shu — 12 Palaces',
    ziweiSubtitle: 'Click any palace to illuminate its classical San Fang Si Zheng network, or toggle 2026 Annual Transits.',
    ziweiSoul: 'Soul Star',
    ziweiBody: 'Body Star',
    ziweiFiveElem: 'Five Element Class',
    ziweiMajorStars: 'Major Stars',
    ziweiMinorStars: 'Auxiliary Stars',
    ziweiSelectedPalace: 'Selected Palace Insight',
    reportTitle: 'Complete Eastern Destiny Dossier',
    reportSubtitle: 'Structured multi-layer synthesis of your BaZi Day Master, Shen Sha stars, Seasonal Conditioning, and Zi Wei Life Palace.',
    unlockBadge: 'Premium Dossier · One-Time Unlock',
    unlockBtn: 'Unlock Full Dossier & PDF Export',
    printPdfBtn: 'Export / Print PDF Dossier',
    unlockedBadge: 'Full Dossier Unlocked',
    haveCodeBtn: 'Have an unlock code?',
    codePlaceholder: 'Enter code (e.g. TIANMING-VIP2026)',
    applyCodeBtn: 'Unlock',
    codeInvalid: 'Invalid unlock code. Please check your Gumroad purchase receipt.',
    earlyAccessNote:
      'One-time payment via secure Gumroad checkout (Card / Apple Pay / PayPal). Receive your VIP unlock code instantly to unlock all 5 chapters and PDF export.',
    lockedChapters: '4 Locked Deep-Dive Chapters Included:',
    faqTitle: 'Frequently Asked Questions',
    disclaimer:
      'For cultural exploration, entertainment, and self-reflection purposes only. Not a substitute for professional medical, legal, or financial advice.',
    footerPrivacy: 'Privacy Policy',
    footerTerms: 'Terms & Disclaimer',
    footerAbout: 'About & Methodology',
    wikiHeading: 'The 10 Day Masters Encyclopedia',
    wikiSubheading: 'In BaZi (Four Pillars of Destiny), your Day Stem reveals your core elemental archetype, relational style, and strategic path.',
    readGuide: 'Read Full Guide',
  },
  'zh-TW': {
    brand: '天命觀象',
    brandSub: 'TianMing 東方命理排盤',
    navCalculator: '免費排盤',
    navWiki: '十天干日主百科',
    navAbout: '排盤原理',
    heroBadge: '100% 瀏覽器本地精準運算 · 隱私不上傳伺服器',
    heroTitle1: '解碼你的',
    heroTitle2: '東方人生藍圖',
    heroDesc:
      '一次輸入，同步生成傳統四柱八字、神煞調候、紫微斗數十二宮與 80 年人生運勢 K 線——純前端確定性演算法，毫秒級精準出盤。',
    formTitle: '立即免費排盤',
    formSubtitle: '隱私零負擔：您的出生資料僅在本地瀏覽器運算，絕不儲存上傳。',
    calendarSolar: '國曆（公曆）',
    calendarLunar: '農曆（陰曆）',
    birthDate: '出生日期',
    birthTime: '出生時間',
    birthTimeHint: '用於推算時柱與紫微命宮',
    gender: '性別（決定大運順逆）',
    male: '男命（乾造）',
    female: '女命（坤造）',
    leapMonth: '是否為農曆閏月',
    calculateBtn: '開始排盤解讀',
    sampleLabel: '或直接體驗範例命盤：',
    sample1: '賈伯斯 (1955)',
    sample2: '創意開拓者 (1992)',
    sample3: '千禧策略家 (1998)',
    trust1Title: '八字 × 紫微雙引擎',
    trust1Desc: '結合四柱五行神煞與紫微斗數十二宮星曜，雙重視角交叉印證人生格局。',
    trust2Title: '100% 本地精準計算',
    trust2Desc: '依據嚴格節氣交節、真太陽時校準與傳統安星法則，零延遲、免註冊。',
    trust3Title: '一鍵生成命盤分享卡',
    trust3Desc: '支援匯出 9:16 精美五行原型圖卡，或列印完整典藏個人命書 PDF 留存。',
    tabOverview: '命盤總覽與分享卡',
    tabBazi: '四柱八字與神煞',
    tabCurve: '人生運勢 K 線',
    tabZiwei: '紫微十二宮盤',
    tabReport: '深度命書報告',
    dayMasterLabel: '您的日主（元神）',
    fiveElementsTitle: '原局五行能量分佈',
    favorableLabel: '喜用神方向（補益五行）',
    unfavorableLabel: '過旺／忌諱五行',
    strengthStrong: '身強格（宜洩耗制衡）',
    strengthWeak: '身弱格（宜生扶印比）',
    strengthBalanced: '中和平衡格',
    shareCardTitle: '專屬 9:16 命盤分享卡',
    shareCardDesc: '一鍵下載高質感豎版圖卡，適合分享至 Instagram、Threads 或社群討論。',
    downloadCardBtn: '下載 PNG 圖卡',
    copyLinkBtn: '複製命盤連結',
    copied: '已複製！',
    editBirthBtn: '重新排盤',
    pillarYear: '年柱（祖蔭）',
    pillarMonth: '月柱（提綱）',
    pillarDay: '日柱（元神）',
    pillarHour: '時柱（歸宿）',
    heavenlyStem: '天干',
    earthlyBranch: '地支',
    hiddenStems: '地支藏干',
    tenGod: '十神',
    nayin: '納音五行',
    luckPillarsTitle: '八步大運時間軸（每十年一運）',
    curveTitle: '80 年人生運勢 K 線（大運與逐年流年）',
    curveSubtitle: '自由切換「10 年大運宏觀曲線」與「80 年逐年紅綠 K 線蠟燭圖」，點擊任一階段查看詳解。',
    peakDecade: '黃金高峰大運',
    currentCycle: '已選大運階段',
    scoreLabel: '運勢能量指數',
    ziweiTitle: '紫微斗數十二宮命盤',
    ziweiSubtitle: '點擊任意宮位高亮古典「三方四正」，支援一鍵切換「本命盤 / 2026 流年盤」。',
    ziweiSoul: '命主',
    ziweiBody: '身主',
    ziweiFiveElem: '五行局',
    ziweiMajorStars: '主星',
    ziweiMinorStars: '輔星／雜曜',
    ziweiSelectedPalace: '選中宮位解析',
    reportTitle: '東方命理深度解讀報告',
    reportSubtitle: '綜合八字日主強弱、經典神煞、四季調候用神與紫微命宮主星的結構化個人命書。',
    unlockBadge: '深度命書 · 一次性解鎖',
    unlockBtn: '解鎖完整命書並支援 PDF 匯出',
    printPdfBtn: '匯出 / 列印 PDF 命書',
    unlockedBadge: '已解鎖完整深度命書',
    haveCodeBtn: '已有解鎖兌換碼？',
    codePlaceholder: '輸入兌換碼（如 TIANMING-VIP2026）',
    applyCodeBtn: '立即解鎖',
    codeInvalid: '兌換碼無效，請核對 Gumroad 購買收據中的解鎖碼。',
    earlyAccessNote:
      '透過 Gumroad 安全結帳（支援信用卡 / Apple Pay / PayPal），一次性解鎖全部 5 章深度命書與 PDF 匯出，付款後立即獲得 VIP 解鎖碼。',
    lockedChapters: '解鎖後立即閱讀以下 4 大深度章節：',
    faqTitle: '常見問題 FAQ',
    disclaimer: '本網站排盤與解讀結果僅供東方傳統文化探索、娛樂與自我反思參考，不構成任何醫療、法律或財務投資建議。',
    footerPrivacy: '隱私權政策',
    footerTerms: '服務條款與免責聲明',
    footerAbout: '關於與排盤原理',
    wikiHeading: '十天干日主百科全書',
    wikiSubheading: '在四柱八字中，出生日的「天干（日主）」代表你的核心靈魂原型、性格底色與人生策略。',
    readGuide: '閱讀完整指南',
  },
} as const;

type UiKey = keyof typeof BASE_UI_TEXT.en;

const ZH_CN_TEXT = Object.fromEntries(
  (Object.keys(BASE_UI_TEXT['zh-TW']) as UiKey[]).map((k) => [
    k,
    toSimplified(BASE_UI_TEXT['zh-TW'][k]),
  ])
) as Record<UiKey, string>;

export const UI_TEXT: Record<Locale, Record<UiKey, string>> = {
  en: BASE_UI_TEXT.en,
  'zh-TW': BASE_UI_TEXT['zh-TW'],
  'zh-CN': ZH_CN_TEXT,
};
