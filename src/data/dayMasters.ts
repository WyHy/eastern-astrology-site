import type { Locale } from '@/lib/i18n';

export type FiveElement = 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';

export interface BilingualText {
  en: string;
  'zh-TW': string;
}

export interface BilingualList {
  en: string[];
  'zh-TW': string[];
}

export interface DayMasterProfile {
  stem: string;
  slug: string;
  pinyin: string;
  element: FiveElement;
  polarity: 'Yang' | 'Yin';
  name: BilingualText;
  archetype: BilingualText;
  symbol: string;
  tagline: BilingualText;
  summary: BilingualText;
  strengths: BilingualList;
  blindSpots: BilingualList;
  careerPaths: BilingualList;
  relationshipStyle: BilingualText;
  growthAdvice: BilingualText;
}

export const ELEMENT_META: Record<
  FiveElement,
  {
    en: string;
    'zh-TW': string;
    color: string;
    bg: string;
    border: string;
    colorsLucky: BilingualText;
    directions: BilingualText;
    industries: BilingualText;
  }
> = {
  Wood: {
    en: 'Wood',
    'zh-TW': '木',
    color: '#4AA37A',
    bg: 'rgba(74, 163, 122, 0.14)',
    border: 'rgba(74, 163, 122, 0.42)',
    colorsLucky: { en: 'Emerald, Forest Green, Teal', 'zh-TW': '翠綠、墨綠、青色' },
    directions: { en: 'East & Southeast', 'zh-TW': '東方、東南方' },
    industries: {
      en: 'Education, Publishing, Healthcare, Sustainability, Design, Coaching',
      'zh-TW': '教育培訓、出版內容、醫療生技、永續設計、顧問諮詢',
    },
  },
  Fire: {
    en: 'Fire',
    'zh-TW': '火',
    color: '#D45542',
    bg: 'rgba(212, 85, 66, 0.14)',
    border: 'rgba(212, 85, 66, 0.42)',
    colorsLucky: { en: 'Cinnabar Red, Coral, Warm Amber, Violet', 'zh-TW': '朱砂紅、珊瑚橘、紫紅、暖琥珀色' },
    directions: { en: 'South', 'zh-TW': '南方' },
    industries: {
      en: 'Media, AI & Tech, Entertainment, Branding, Energy, Public Speaking',
      'zh-TW': '數位媒體、AI 科技、影視娛樂、品牌行銷、能源與演說',
    },
  },
  Earth: {
    en: 'Earth',
    'zh-TW': '土',
    color: '#C89B4F',
    bg: 'rgba(200, 155, 79, 0.14)',
    border: 'rgba(200, 155, 79, 0.42)',
    colorsLucky: { en: 'Ochre Gold, Sand, Terracotta, Warm Beige', 'zh-TW': '大地黃、赭石金、駝色、米色' },
    directions: { en: 'Center, Southwest & Northeast', 'zh-TW': '本地發展、西南方、東北方' },
    industries: {
      en: 'Real Estate, Operations, Architecture, Venture Building, Trust & Advisory',
      'zh-TW': '不動產建築、營運管理、平台建構、資產配置與顧問',
    },
  },
  Metal: {
    en: 'Metal',
    'zh-TW': '金',
    color: '#BAC5D6',
    bg: 'rgba(186, 197, 214, 0.14)',
    border: 'rgba(186, 197, 214, 0.42)',
    colorsLucky: { en: 'Silver, Pearl White, Platinum, Metallic Gold', 'zh-TW': '銀白、珍珠白、鉑金、香檳金' },
    directions: { en: 'West & Northwest', 'zh-TW': '西方、西北方' },
    industries: {
      en: 'Finance, Law, Precision Engineering, Hardware, Auditing, Luxury Goods',
      'zh-TW': '金融投資、法律合規、精密工程、硬體科技、精品珠寶',
    },
  },
  Water: {
    en: 'Water',
    'zh-TW': '水',
    color: '#4E82C4',
    bg: 'rgba(78, 130, 196, 0.14)',
    border: 'rgba(78, 130, 196, 0.42)',
    colorsLucky: { en: 'Deep Indigo, Midnight Blue, Obsidian Black', 'zh-TW': '深靛藍、午夜藍、玄黑、海藍' },
    directions: { en: 'North', 'zh-TW': '北方' },
    industries: {
      en: 'Global Trade, Logistics, Software Platforms, Research, Strategy, Travel',
      'zh-TW': '跨境貿易、物流網路、軟體平台、策略研究、旅遊與流動資本',
    },
  },
};

export const DAY_MASTERS: DayMasterProfile[] = [
  {
    stem: '甲',
    slug: 'jia-wood',
    pinyin: 'Jiǎ',
    element: 'Wood',
    polarity: 'Yang',
    name: { en: 'Jia Wood (Yang Wood)', 'zh-TW': '甲木（陽木）' },
    archetype: { en: 'The Towering Pine', 'zh-TW': '參天巨木' },
    symbol: '甲',
    tagline: {
      en: 'Upright pioneer driven by growth, principle, and enduring shelter.',
      'zh-TW': '正直挺拔的開拓者，以成長、原則與庇蔭他人為天命。',
    },
    summary: {
      en: 'Jia Wood represents a tall, deeply rooted tree reaching directly toward the sun. You naturally take responsibility, prefer clear integrity over politics, and build long-term foundations rather than chasing short-lived trends.',
      'zh-TW': '甲木象徵根深葉茂的參天大樹，天生具備向上生長的企圖心與責任感。你重視原則與信用，不屑投機取巧，擅長長期累積並成為團隊的定海神針。',
    },
    strengths: {
      en: ['Natural leadership and moral backbone', 'Resilient long-term vision', 'Generous mentor who uplifts others'],
      'zh-TW': ['天生具備領導氣場與原則底線', '抗壓性強，擅長長期主義佈局', '樂於提攜後輩，有強烈的保護欲'],
    },
    blindSpots: {
      en: ['Stubbornness when pressured to pivot quickly', 'Taking on too much responsibility alone', 'Difficulty bending in ambiguous office politics'],
      'zh-TW': ['面對急轉彎時容易固執、不夠圓融', '習慣一肩扛起所有責任導致過勞', '不擅長處理模糊的人情博弈'],
    },
    careerPaths: {
      en: ['Founder / Executive Leadership', 'Architecture & Product Strategy', 'Education, Venture & Institutional Building'],
      'zh-TW': ['創辦人／高階管理者', '產品架構與長期戰略規劃', '教育出版、組織建設與獨立品牌'],
    },
    relationshipStyle: {
      en: 'Loyal, protective, and direct. You express love through reliability and concrete support rather than theatrical romance, and thrive with a partner who respects your autonomy.',
      'zh-TW': '忠誠、務實且具保護欲。你習慣用實際行動與承擔來表達愛意，最適合能欣賞你正直性格、同時能以柔克剛的伴侶。',
    },
    growthAdvice: {
      en: 'In classical BaZi, mighty Jia Wood becomes priceless timber only when shaped by Metal (discipline/feedback) and warmed by Fire (expression). Welcome constructive pruning instead of resisting it.',
      'zh-TW': '古籍云「甲木參天，脫胎要火，春不容金，秋不容土」。適度接受外界的修剪（紀律與反饋）與主動表達（火的展現），才能從原木雕琢成棟樑之材。',
    },
  },
  {
    stem: '乙',
    slug: 'yi-wood',
    pinyin: 'Yǐ',
    element: 'Wood',
    polarity: 'Yin',
    name: { en: 'Yi Wood (Yin Wood)', 'zh-TW': '乙木（陰木）' },
    archetype: { en: 'The Resilient Vine', 'zh-TW': '藤蘿花草' },
    symbol: '乙',
    tagline: {
      en: 'Adaptive strategist who wins through grace, networks, and quiet persistence.',
      'zh-TW': '以柔克剛的靈活策略家，善於借力使力、在縫隙中綻放生機。',
    },
    summary: {
      en: 'Yi Wood is the climbing vine, orchid, or meadow grass—bending gracefully in storms that snap rigid trees. You possess refined aesthetic instincts, diplomatic intelligence, and remarkable survival adaptability.',
      'zh-TW': '乙木宛如盤繞而上的藤蔓與蘭草，狂風吹不斷、環境越複雜越能找到出路。你擁有敏銳的審美直覺、高情商的社交手腕與極強的環境適應力。',
    },
    strengths: {
      en: ['High emotional intelligence and diplomacy', 'Refined artistic and design sensibility', 'Thrives by leveraging alliances and ecosystems'],
      'zh-TW': ['極佳的察言觀色與外交協調能力', '天生具備審美、文字或設計天賦', '擅長借力大平台與強者資源向上攀升'],
    },
    blindSpots: {
      en: ['Over-accommodating to keep harmony', 'Indecisiveness when multiple options appear', 'Internalizing stress instead of stating boundaries'],
      'zh-TW': ['為了維持和諧容易過度妥協', '選擇過多時容易猶豫不決', '習慣把委屈往心裡吞，界線感較弱'],
    },
    careerPaths: {
      en: ['Design, Branding & Creative Direction', 'Partnerships, PR & Advisory', 'Wellness, Psychology & Editorial'],
      'zh-TW': ['視覺設計、品牌美學與創意總監', '商務合作、公關顧問與資源整合', '心理諮商、療癒美學與內容創作'],
    },
    relationshipStyle: {
      en: 'Attentive, romantic, and deeply attuned to mood and nuance. You blossom with a steady, grounded partner who provides clarity without stifling your creative spirit.',
      'zh-TW': '細膩浪漫、善解人意，對情感氛圍極度敏感。與沉穩有擔當（如甲木、戊土特質）的伴侶最能互補共榮。',
    },
    growthAdvice: {
      en: 'Your superpower is "Teng Luo Xi Jia" (the vine climbing the tall pine): choose strong platforms, mentors, and ecosystems deliberately, and practice saying a clean "no" early.',
      'zh-TW': '乙木最妙在於「藤蘿繫甲」——選對賽道、平台與合作夥伴，能讓你事半功倍；同時練習提早立下界線，避免能量被無效人際消耗。',
    },
  },
  {
    stem: '丙',
    slug: 'bing-fire',
    pinyin: 'Bǐng',
    element: 'Fire',
    polarity: 'Yang',
    name: { en: 'Bing Fire (Yang Fire)', 'zh-TW': '丙火（陽火）' },
    archetype: { en: 'The Radiant Sun', 'zh-TW': '熾熱太陽' },
    symbol: '丙',
    tagline: {
      en: 'Magnetic catalyst who illuminates rooms, rallies people, and thinks big.',
      'zh-TW': '自帶光芒的太陽原型，熱情坦蕩、擅長點燃團隊與引領願景。',
    },
    summary: {
      en: 'Bing Fire is the midday sun—generous, visible, warm, and impossible to ignore. You naturally energize stagnant spaces, inspire others with bold optimism, and prefer transparency over hidden agendas.',
      'zh-TW': '丙火如日中天，熱情大方、光明磊落，走到哪裡都能迅速帶動氣氛。你天生具備感染力與大局視野，討厭陰暗算計，喜歡把事情攤在陽光下痛快解決。',
    },
    strengths: {
      en: ['Charismatic presence and infectious optimism', 'Fast momentum and courageous initiative', 'Generous spirit that attracts loyal followers'],
      'zh-TW': ['極強的舞台魅力與正向感染力', '行動力爆發快，敢於開創全新局面', '待人真誠慷慨，容易累積貴人與追隨者'],
    },
    blindSpots: {
      en: ['Burnout from shining too brightly for everyone', 'Impatience with slow administrative details', 'Emotional flashes that pass quickly but surprise others'],
      'zh-TW': ['過度照顧所有人而透支自身精力', '對繁瑣細節容易失去耐心、三分鐘熱度', '情緒來得快去得快，有時無意間灼傷旁人'],
    },
    careerPaths: {
      en: ['Media, Creator Economy & Public Speaking', 'Growth Marketing & Community Leadership', 'Tech Innovation, Hospitality & Entertainment'],
      'zh-TW': ['自媒體、演說家與個人品牌', '成長行銷、社群領袖與公關發言', '科技創新、影視娛樂與體驗型商業'],
    },
    relationshipStyle: {
      en: 'Passionate, expressive, and warm-hearted. You need appreciation, playful energy, and open communication—cold silence drains you faster than honest disagreement.',
      'zh-TW': '熱烈直率、大方寵愛伴侶。你非常需要對方的正向回饋與真誠溝通，比起冷戰，你更喜歡把話說開的坦蕩相處。',
    },
    growthAdvice: {
      en: 'The sun shines brightest when reflected by vast Water (Ren Water—strategy and reflection). Pair your charisma with structured systems so your bursts of inspiration compound into lasting assets.',
      'zh-TW': '丙火最喜「江暉相映」（壬水智慧的沉澱與調候）。在高速衝刺之餘，為自己建立系統與節奏，能讓你的影響力轉化為長期複利。',
    },
  },
  {
    stem: '丁',
    slug: 'ding-fire',
    pinyin: 'Dīng',
    element: 'Fire',
    polarity: 'Yin',
    name: { en: 'Ding Fire (Yin Fire)', 'zh-TW': '丁火（陰火）' },
    archetype: { en: 'The Starlight Lantern', 'zh-TW': '星火明燈' },
    symbol: '丁',
    tagline: {
      en: 'Focused visionary with piercing intuition, refined craft, and quiet intensity.',
      'zh-TW': '洞察人心的星火明燈，專注深邃、在暗處依然看清本質。',
    },
    summary: {
      en: 'Ding Fire is candlelight, starlight, and the blacksmith’s forge. Unlike the broad sun, your energy is laser-focused—you notice subtle human motives, excel at deep specialized craft, and guide others through uncertainty.',
      'zh-TW': '丁火是夜空星辰與鍛造爐火，不像太陽那般張揚，卻擁有極致的穿透力與專注度。你擅長洞察幽微的人性與趨勢，在專業深耕與思想啟發上極具天賦。',
    },
    strengths: {
      en: ['Sharp intuition and strategic perception', 'Deep focus capable of mastering complex skills', 'Warm, thoughtful mentor in one-on-one settings'],
      'zh-TW': ['敏銳的第六感與心理洞察力', '能沉下心打磨高門檻專業與技藝', '在一對一深度交流中極具治癒與啟發力'],
    },
    blindSpots: {
      en: ['Overthinking and late-night mental loops', 'Quietly holding high expectations of others', 'Sensitivity to chaotic or draining environments'],
      'zh-TW': ['容易想太多、深夜思緒停不下來', '內心標準極高，容易對敷衍的人事失望', '對環境磁場敏感，需要定期獨處充電'],
    },
    careerPaths: {
      en: ['AI / Software Craft, Research & Analytics', 'Coaching, Metaphysics & Cultural Storytelling', 'Artisan Brands, Film & Investment Research'],
      'zh-TW': ['科技研發、數據分析與深度研究', '顧問諮詢、文化策展與身心靈領域', '精品工藝、影視編劇與投資研究'],
    },
    relationshipStyle: {
      en: 'Devoted, soulful, and deeply selective. You crave intellectual and emotional resonance over superficial charm, and once committed, your loyalty runs quietly deep.',
      'zh-TW': '重靈魂共鳴勝過表面熱鬧。你在感情中慢熱且挑剔，但一旦認定對方，會展現極為細膩、長情且專一的陪伴。',
    },
    growthAdvice: {
      en: 'A lantern never flickers out when steadily fed by dry Wood (continuous learning and mentors). Guard your sleep, focus on one flagship craft at a time, and let your work speak.',
      'zh-TW': '丁火不離甲木引燃——持續的深度閱讀、良師益友與穩定的作息是你的燃料。把有限的專注力集中在最核心的一件事上，就能鍛造出驚人成果。',
    },
  },
  {
    stem: '戊',
    slug: 'wu-earth',
    pinyin: 'Wù',
    element: 'Earth',
    polarity: 'Yang',
    name: { en: 'Wu Earth (Yang Earth)', 'zh-TW': '戊土（陽土）' },
    archetype: { en: 'The Sovereign Mountain', 'zh-TW': '巍峨高山' },
    symbol: '戊',
    tagline: {
      en: 'Unshakable anchor of trust, stability, and large-scale stewardship.',
      'zh-TW': '沉穩厚重的高山格局，言出必行、天生能承載大局與重任。',
    },
    summary: {
      en: 'Wu Earth is the mountain range and fortress wall—steady, trustworthy, and unbothered by passing storms. People instinctively confide in you and lean on your judgment when high-stakes decisions must be made.',
      'zh-TW': '戊土象徵巍峨群山與城牆，厚德載物、不隨波逐流。你自帶令人安心的氣場，重承諾、講義氣，往往在關鍵時刻成為眾人最信賴的靠山。',
    },
    strengths: {
      en: ['Rock-solid reliability and crisis composure', 'Broad-minded tolerance and long-term patience', 'Natural custodian of assets, teams, and reputation'],
      'zh-TW': ['臨危不亂的定力與極高的信用感', '格局寬厚，能包容不同性格的人才', '擅長累積資產、資源與長期口碑'],
    },
    blindSpots: {
      en: ['Slow to initiate change even when stagnation sets in', 'Keeping personal feelings locked behind stoicism', 'Resistance to unconventional or fast-moving experiments'],
      'zh-TW': ['習慣穩定，有時在需要快速轉型時步伐偏慢', '習慣報喜不報憂，內心壓力很少向外傾訴', '對跳躍式的新玩法初期容易偏保守'],
    },
    careerPaths: {
      en: ['Real Estate, Infrastructure & Asset Management', 'Operations, Platform Leadership & Venture', 'Advisory, Governance & Family Business'],
      'zh-TW': ['不動產開發、資產管理與實體產業', '企業營運長、平台管理與組織治理', '信託顧問、供應鏈與大型專案統籌'],
    },
    relationshipStyle: {
      en: 'Steadfast, protective, and deeply committed. While you may not be the most verbally expressive partner, your devotion shows up in unwavering presence and tangible security.',
      'zh-TW': '穩重專一、重視家庭安全感。也許不擅長甜言蜜語，但你會用最踏實的承諾與長久守護來證明心意。',
    },
    growthAdvice: {
      en: 'A mountain comes alive when adorned with Wood (new ideas) and carved into scenic paths by Water (circulation). Keep learning from faster peers so your stability becomes a launchpad, not a plateau.',
      'zh-TW': '高山有木則秀、有水則靈。主動擁抱新觀念（木）與保持資源流動（水），能讓你的厚重底盤轉化為極具價值的護城河。',
    },
  },
  {
    stem: '己',
    slug: 'ji-earth',
    pinyin: 'Jǐ',
    element: 'Earth',
    polarity: 'Yin',
    name: { en: 'Ji Earth (Yin Earth)', 'zh-TW': '己土（陰土）' },
    archetype: { en: 'The Fertile Garden', 'zh-TW': '沃土田園' },
    symbol: '己',
    tagline: {
      en: 'Nurturing architect who turns raw potential into thriving ecosystems.',
      'zh-TW': '包容滋養的田園沃土，細膩務實、擅長把潛力培育成豐碩成果。',
    },
    summary: {
      en: 'Ji Earth is rich, cultivated soil—humble on the surface yet extraordinarily resourceful underneath. You excel at connecting details, nurturing people and projects to maturity, and mastering multifaceted skills.',
      'zh-TW': '己土是能孕育萬物的肥沃田園，外表溫和謙遜，內在卻藏著極強的韌性與資源整合力。你思慮周密、多才多藝，擅長在幕後把複雜系統打理得井井有條。',
    },
    strengths: {
      en: ['Versatile, detail-oriented problem solver', 'Deeply empathetic and skilled at talent cultivation', 'Quiet resilience that outlasts flashier competitors'],
      'zh-TW': ['細膩周全，極擅長拆解並落地複雜細節', '共情力強，天生懂得培養人才與經營人脈', '耐力驚人，善於在低調中穩步累積實力'],
    },
    blindSpots: {
      en: ['Self-doubt and over-modesty about your own achievements', 'Worry loops and difficulty delegating', 'Absorbing other people’s emotional clutter'],
      'zh-TW': ['容易過度謙虛或自我懷疑，低估自身價值', '操心過多，有時難以徹底放手授權', '容易吸收周遭人的負面情緒而內耗'],
    },
    careerPaths: {
      en: ['Product Management, Operations & HR Leadership', 'Education, Nutrition, Hospitality & Lifestyle', 'Consulting, Content Curation & Community Building'],
      'zh-TW': ['產品經理、精細化營運與人才發展', '教育、健康生活、餐飲與美學品牌', '商業顧問、策展與高黏著度社群經營'],
    },
    relationshipStyle: {
      en: 'Warm, attentive, and deeply caring. You remember the small details that make people feel truly seen, and thrive with someone who actively cherishes and voices gratitude for your care.',
      'zh-TW': '體貼入微、擅長照顧伴侶的生活與情緒。你需要一位懂得珍惜你的付出、並願意給你清晰肯定與安全感的對象。',
    },
    growthAdvice: {
      en: 'Fertile soil needs sunlight (Bing Fire—visibility and optimism) so it does not turn damp with worry. Share your work publicly and claim credit for the value you quietly build.',
      'zh-TW': '卑濕之土最喜太陽（丙火）照耀。練習大方向外展示你的成果、多接觸陽光開朗的圈子，別讓過度操心掩蓋了你的才華。',
    },
  },
  {
    stem: '庚',
    slug: 'geng-metal',
    pinyin: 'Gēng',
    element: 'Metal',
    polarity: 'Yang',
    name: { en: 'Geng Metal (Yang Metal)', 'zh-TW': '庚金（陽金）' },
    archetype: { en: 'The Forged Blade', 'zh-TW': '百鍊精鋼' },
    symbol: '庚',
    tagline: {
      en: 'Decisive reformer forged through challenge, justice, and sharp execution.',
      'zh-TW': '剛毅果斷的改革者，越經磨礪越顯鋒芒、重義氣與高效執行。',
    },
    summary: {
      en: 'Geng Metal is raw iron ore tempered into a precision blade. You value fairness, directness, and decisive action—cutting through excuses and thriving in high-pressure arenas where others hesitate.',
      'zh-TW': '庚金如斧鉞頑鐵，天生帶有改革基因與強大執行力。你愛恨分明、重視效率與公平，面對高壓挑戰反而越戰越勇，能在混亂中迅速快刀斬亂麻。',
    },
    strengths: {
      en: ['Courageous decision-making under pressure', 'Fierce loyalty and strong sense of justice', 'High execution speed and competitive drive'],
      'zh-TW': ['關鍵時刻果斷拍板，極具破局能力', '重情重義，對自己人極為講義氣', '執行力凌厲，不拖泥帶水'],
    },
    blindSpots: {
      en: ['Blunt communication that feels sharper than intended', 'Restlessness during calm or routine phases', 'Viewing compromise as weakness'],
      'zh-TW': ['說話太直白，有時無心卻傷到敏感的人', '平淡期容易覺得無聊、想找挑戰', '偶爾過於剛硬，忽略柔性的溝通緩衝'],
    },
    careerPaths: {
      en: ['Finance, Trading, Law & Turnaround Leadership', 'Engineering, Cybersecurity & Hardware', 'Sports, Military Strategy & Competitive Sales'],
      'zh-TW': ['金融投資、法律仲裁與企業轉型改革', '系統工程、資安與硬核科技領域', '競技、商業談判與高業績業務團隊'],
    },
    relationshipStyle: {
      en: 'Straightforward, fiercely protective, and action-oriented. You dislike mind games—give you honesty and mutual respect, and you will stand by your partner through anything.',
      'zh-TW': '直爽乾脆、護短且講義氣。你最討厭猜忌與拐彎抹角，只要彼此坦誠尊重，你會是伴侶最堅強的後盾。',
    },
    growthAdvice: {
      en: 'Classical BaZi teaches that Geng Metal becomes a legendary sword only when tempered by Ding Fire (craft and refinement). Channel your intensity into mastery rather than unnecessary friction.',
      'zh-TW': '古語云「庚金頑鐵，得丁火鍛造方成大器」。把剛猛的能量投入高難度專業與紀律修煉中，並學會收放鋒芒，事業格局將無可限量。',
    },
  },
  {
    stem: '辛',
    slug: 'xin-metal',
    pinyin: 'Xīn',
    element: 'Metal',
    polarity: 'Yin',
    name: { en: 'Xin Metal (Yin Metal)', 'zh-TW': '辛金（陰金）' },
    archetype: { en: 'The Cut Diamond', 'zh-TW': '璀璨珠玉' },
    symbol: '辛',
    tagline: {
      en: 'Discerning perfectionist with magnetic taste, elegance, and precision.',
      'zh-TW': '追求極致品味的珠玉之金，自帶貴氣、審美挑剔且思維精密。',
    },
    summary: {
      en: 'Xin Metal is polished jewelry and rare gemstones. You possess extraordinary taste, keen attention to quality, and quiet pride—elevating everything you touch from ordinary to refined.',
      'zh-TW': '辛金是精雕細琢的珠寶玉石，天生對質感、細節與美感有著近乎苛刻的標準。你外表優雅克制，內心卻有很強的自尊與骨氣，擅長把平凡事物點石成金。',
    },
    strengths: {
      en: ['Exceptional aesthetic taste and quality discernment', 'Articulate, persuasive, and socially poised', 'Precision thinking that spots flaws instantly'],
      'zh-TW': ['一流的審美品味與品質鑑別力', '言談得體、具備說服力與獨特魅力', '思維精密，一眼就能看出漏洞與關鍵'],
    },
    blindSpots: {
      en: ['High self-criticism and sensitivity to public embarrassment', 'Perfectionism that delays shipping work', 'Appearing aloof when actually guarding vulnerability'],
      'zh-TW': ['好面子、對批評較敏感，容易自我內耗', '完美主義有時會拖慢行動與發布節奏', '內心柔軟卻習慣維持高冷保護色'],
    },
    careerPaths: {
      en: ['Luxury, Fashion, Jewelry & Design Systems', 'Wealth Advisory, Legal Counsel & Auditing', 'Boutique Consulting, Aesthetics & Curated Media'],
      'zh-TW': ['精品時尚、珠寶美學與高階設計', '財富管理、法律顧問與精算審計', '精品顧問、質感自媒體與高客單品牌'],
    },
    relationshipStyle: {
      en: 'Romantic, refined, and deeply appreciative of thoughtfulness. You value elegance, mutual admiration, and emotional safety where you can set down your polished armor.',
      'zh-TW': '注重儀式感與靈魂契合，欣賞有才華、懂品味的伴侶。在能讓你卸下防備的關係中，你會展現出極為溫柔深情的一面。',
    },
    growthAdvice: {
      en: 'A diamond shines brightest when rinsed by clear Water (Ren Water—expression and flow), never buried in heavy mud. Keep your environment clean, curate your circle, and ship before 100% perfection.',
      'zh-TW': '辛金最喜「淘洗」（壬水流動與才華展現），最忌土重埋金。保持生活與社交圈的清爽純粹，並允許自己先完成再完美，就能綻放最耀眼的光芒。',
    },
  },
  {
    stem: '壬',
    slug: 'ren-water',
    pinyin: 'Rén',
    element: 'Water',
    polarity: 'Yang',
    name: { en: 'Ren Water (Yang Water)', 'zh-TW': '壬水（陽水）' },
    archetype: { en: 'The Flowing Ocean', 'zh-TW': '江河大海' },
    symbol: '壬',
    tagline: {
      en: 'Expansive strategist of momentum, global vision, and unstoppable flow.',
      'zh-TW': '格局宏大的江河大海，聰慧通達、擅長駕馭趨勢與跨界整合。',
    },
    summary: {
      en: 'Ren Water is the rushing river and vast ocean—intelligent, adventurous, and constantly seeking bigger horizons. You think in systems and currents, adapt effortlessly across cultures, and build momentum at scale.',
      'zh-TW': '壬水宛如奔騰江海，思維開闊、聰明機智且不喜被狹小框架束縛。你天生具備宏觀視野與趨勢嗅覺，適合跨界、出海與需要快速應變的大舞台。',
    },
    strengths: {
      en: ['Fast strategic intellect and big-picture pattern recognition', 'Fearless adaptability across industries and borders', 'Natural connector of ideas, capital, and people'],
      'zh-TW': ['極快的學習力與宏觀趨勢洞察', '跨界與跨文化適應力極強，不畏變化', '擅長連結人脈、資訊與商業資源'],
    },
    blindSpots: {
      en: ['Scattered focus when chasing too many currents at once', 'Restlessness with rigid micromanagement', 'Over-relying on improvisation instead of anchors'],
      'zh-TW': ['興趣太廣、容易同時開太多戰線而分散火力', '難以忍受僵化的微管理與無趣重複', '有時過於依賴臨場發揮，缺少紀律護欄'],
    },
    careerPaths: {
      en: ['Global Commerce, SaaS & Internet Platforms', 'Venture Strategy, Trading & Macro Research', 'Travel, Media Networks & Cross-Border Ventures'],
      'zh-TW': ['跨境出海、網際網路與平台型產品', '策略投資、宏觀研究與商業拓展', '全球貿易、媒體網路與自由創業'],
    },
    relationshipStyle: {
      en: 'Exciting, open-minded, and intellectually stimulating. You need breathing room and shared curiosity—a partner who enjoys exploring the world with you rather than trying to cage the tide.',
      'zh-TW': '風趣灑脫、重視思想交流與共同成長。你需要能給你足夠空間、同時一起探索世界的靈魂伴侶，而非過度控制型的關係。',
    },
    growthAdvice: {
      en: 'A mighty river creates hydroelectric power only when channeled by sturdy mountain banks (Wu Earth—discipline and focus). Set clear boundaries and long-term anchors to turn your brilliance into lasting wealth.',
      'zh-TW': '江河奔流最喜戊土築堤——為你的聰明才智加上明確的長期目標與紀律護欄，就能將龐大水勢轉化為源源不絕的財富與影響力。',
    },
  },
  {
    stem: '癸',
    slug: 'gui-water',
    pinyin: 'Guǐ',
    element: 'Water',
    polarity: 'Yin',
    name: { en: 'Gui Water (Yin Water)', 'zh-TW': '癸水（陰水）' },
    archetype: { en: 'The Morning Mist', 'zh-TW': '雨露清泉' },
    symbol: '癸',
    tagline: {
      en: 'Perceptive mystic with quiet depth, imagination, and subtle influence.',
      'zh-TW': '潤物無聲的雨露清泉，直覺超群、溫柔而具深層滲透力。',
    },
    summary: {
      en: 'Gui Water is morning dew, mountain spring, and gentle rain—nourishing everything quietly while slipping effortlessly around every obstacle. You hold rich inner worlds, uncanny empathy, and deep creative intuition.',
      'zh-TW': '癸水象徵天降甘霖與晨霧清泉，外表柔和低調，內在卻極富想像力與穿透力。你直覺敏銳、觀察入微，往往能憑藉細膩的洞察在不爭不搶中贏得人心。',
    },
    strengths: {
      en: ['Profound intuition, empathy, and imaginative depth', 'Quietly persuasive without forcing confrontation', 'Absorbs subtle knowledge and patterns effortlessly'],
      'zh-TW': ['極強的直覺天賦、共情力與藝術想像', '善於以柔克剛，無聲勝有聲地影響局勢', '學習吸收力細膩，擅長幕後策劃與深度思考'],
    },
    blindSpots: {
      en: ['Mood tides influenced by surrounding energy', 'Retreating into fantasy or hesitation under harsh conflict', 'Keeping true needs unspoken until overwhelmed'],
      'zh-TW': ['情緒容易受環境氛圍波動而產生內耗', '面對尖銳衝突時傾向逃避或猶豫觀望', '習慣把真實需求藏在心裡，期待對方自己懂'],
    },
    careerPaths: {
      en: ['Psychology, Healing Arts & Astrology / Philosophy', 'Writing, Film, UX Research & Creative Strategy', 'Data Pattern Analysis, Education & Advisory'],
      'zh-TW': ['心理諮商、身心療癒與人文哲學', '寫作、影視創意、使用者研究與策略', '深度分析、教育啟發與幕後智囊'],
    },
    relationshipStyle: {
      en: 'Tender, poetic, and deeply empathetic. You bond through emotional intimacy and unspoken understanding, flourishing with a warm, reassuring partner who grounds your sensitivity.',
      'zh-TW': '溫柔深情、極度重視心靈默契。你需要一位情緒穩定、溫暖真誠的伴侶，讓你的敏感天賦被珍視而不是被誤解。',
    },
    growthAdvice: {
      en: 'Morning mist turns into a rainbow when touched by warm sunlight (Bing Fire) and channeled into thriving Wood (creative output). Translate your rich inner insights into tangible creations and regular sunlight.',
      'zh-TW': '雨露清泉見太陽（丙火）則化彩虹，潤草木（木）則成生機。把你豐富的內在靈感轉化為具體的作品與輸出，並多親近陽光正向的夥伴，好運自然相隨。',
    },
  },
];

export const DAY_MASTER_BY_STEM: Record<string, DayMasterProfile> = Object.fromEntries(
  DAY_MASTERS.map((dm) => [dm.stem, dm])
);

export const DAY_MASTER_BY_SLUG: Record<string, DayMasterProfile> = Object.fromEntries(
  DAY_MASTERS.map((dm) => [dm.slug, dm])
);

export function tText(text: BilingualText, locale: Locale): string {
  return locale === 'en' ? text.en : text['zh-TW'];
}
