export type LangCode = 'uk' | 'en';

export interface VisitorGeo {
  countryCode: string;
  countryNameUk: string;
  countryNameEn: string;
  source: 'geoip' | 'browser';
}

const COUNTRY_NAMES_UK: Record<string, string> = {
  UA: 'Україна',
  US: 'США',
  GB: 'Велика Британія',
  CA: 'Канада',
  PL: 'Польща',
  DE: 'Німеччина',
  FR: 'Франція',
  IT: 'Італія',
  ES: 'Іспанія',
  NL: 'Нідерланди',
  SE: 'Швеція',
  NO: 'Норвегія',
  FI: 'Фінляндія',
  LT: 'Литва',
  LV: 'Латвія',
  EE: 'Естонія',
  CZ: 'Чехія',
  SK: 'Словаччина',
  RO: 'Румунія',
  MD: 'Молдова',
  JP: 'Японія',
  AU: 'Австралія',
};

const COUNTRY_NAMES_EN: Record<string, string> = {
  UA: 'Ukraine',
  US: 'United States',
  GB: 'United Kingdom',
  CA: 'Canada',
  PL: 'Poland',
  DE: 'Germany',
  FR: 'France',
  IT: 'Italy',
  ES: 'Spain',
  NL: 'Netherlands',
  SE: 'Sweden',
  NO: 'Norway',
  FI: 'Finland',
  LT: 'Lithuania',
  LV: 'Latvia',
  EE: 'Estonia',
  CZ: 'Czechia',
  SK: 'Slovakia',
  RO: 'Romania',
  MD: 'Moldova',
  JP: 'Japan',
  AU: 'Australia',
};

export function resolveCountryNames(
  code: string,
  fallbackEn?: string
): { uk: string; en: string } {
  const upper = code.toUpperCase();
  return {
    uk: COUNTRY_NAMES_UK[upper] || fallbackEn || upper,
    en: COUNTRY_NAMES_EN[upper] || fallbackEn || upper,
  };
}

export function detectBrowserGeo(): VisitorGeo {
  if (typeof window === 'undefined') {
    return {
      countryCode: 'UA',
      countryNameUk: 'Україна',
      countryNameEn: 'Ukraine',
      source: 'browser',
    };
  }

  let tz = '';
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    tz = '';
  }

  const lang = (navigator.language || 'en-US').toLowerCase();
  let code = 'US';

  if (
    tz.includes('Kiev') ||
    tz.includes('Kyiv') ||
    tz.includes('Uzhgorod') ||
    tz.includes('Zaporozhye') ||
    lang.startsWith('uk')
  ) {
    code = 'UA';
  } else if (tz.includes('Warsaw') || lang.startsWith('pl')) {
    code = 'PL';
  } else if (tz.includes('London') || lang === 'en-gb') {
    code = 'GB';
  } else if (tz.includes('Berlin') || lang.startsWith('de')) {
    code = 'DE';
  } else if (tz.includes('Toronto') || tz.includes('Vancouver')) {
    code = 'CA';
  } else if (tz.includes('Paris') || lang.startsWith('fr')) {
    code = 'FR';
  } else if (tz.includes('Tokyo') || lang.startsWith('ja')) {
    code = 'JP';
  } else if (lang.includes('-')) {
    const region = lang.split('-')[1]?.toUpperCase();
    if (region && region.length === 2) {
      code = region;
    }
  }

  const names = resolveCountryNames(code);
  return {
    countryCode: code,
    countryNameUk: names.uk,
    countryNameEn: names.en,
    source: 'browser',
  };
}

export function defaultLangForCountry(countryCode: string): LangCode {
  return countryCode.toUpperCase() === 'UA' ? 'uk' : 'en';
}

export async function fetchVisitorGeo(signal: AbortSignal): Promise<VisitorGeo | null> {
  try {
    const res = await fetch('https://ipapi.co/json/', {
      signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      country_code?: string;
      country_name?: string;
    };
    if (!data?.country_code) return null;
    const names = resolveCountryNames(data.country_code, data.country_name);
    return {
      countryCode: data.country_code.toUpperCase(),
      countryNameUk: names.uk,
      countryNameEn: names.en,
      source: 'geoip',
    };
  } catch {
    return null;
  }
}

export const UI_TEXT = {
  uk: {
    brandTitle: 'КОЛЯСА ІНДАСТРІС',
    slogan1: 'Автономність',
    slogan2: 'Точність',
    slogan3: 'Технології',
    orbitalLink: 'ОРБІТАЛЬНИЙ КАНАЛ:',
    modePrefix: 'РЕЖИМ:',
    cipher: 'ШИФР:',
    linkOk: '100% ЗВʼЯЗОК',
    tagSatLink: 'РЕБ-СТІЙКИЙ SAT-LINK',
    tagAiSwarm: 'ШІ-РОЙОВІ АЛГОРИТМИ',
    tagUgv: 'НР UGV',
    bitrateLabel: 'БІТРЕЙТ:',
    gpsLabel: "GPS [48°27'N 31°11'E]",
    expandPanel: 'Розгорнути панель «Коляса Індастріс»',
    collapsePanel: 'Згорнути панель для огляду мапи',
    resetSelection: 'СКИД',
    backToAllNodes: '← ПОВЕРНУТИСЯ ДО ВСІХ ВУЗЛІВ',
    isolatedBadge: 'ФОКУС ОБʼЄКТА',
    telemetryTitle: 'ТЕЛЕМЕТРІЯ ДАМПУ:',
    protoShort: 'ПРОТ:',
    dumpButton: 'ДАМП',
    dumpDetails: 'Деталі телеметрії',
    objectsBtn: "ОБ'ЄКТИ",
    objectsTooltip: 'Реєстр усіх тактичних систем',
    zoomIn: 'Збільшити масштаб',
    zoomOut: 'Зменшити масштаб',
    resetView: 'Скинути масштаб та позицію',
    fullScene: 'ВСЯ СЦЕНА',
    zoomCrop: 'НАБЛИЗИТИ',
    registryTitle: 'РЕЄСТР СИСТЕМ',
    closeBtn: 'ЗАКРИТИ',
    tabMap: 'МАПА',
    tabSystems: 'СИСТЕМИ',
    onMapBtn: 'НА МАПІ',
    mobileSubtitle: 'ТАКТИЧНА МАПА БОЙОВОГО ПРОСТОРУ',
    envPanelTitle: 'АТМОСФЕРА ТА СЕЗОН',
    envTooltip: 'Пора дня, погода та сезон',
    autoOn: '● АВТО-ЗМІНА: УВІМК',
    autoOff: '○ АВТО-ЗМІНА: ВИМК',
    autoShort: 'АВТО',
    timeOfDayLabel: 'Пора дня',
    weatherLabel: 'Погодні умови',
    seasonLabel: 'Пора року',
    visitorRegionLabel: 'Локація:',
    langToggleTitle: 'Перемкнути мову (Українська / English US)',
    rightsReserved: 'Всі права захищено.',
    licenseTitle: 'ЛІЦЕНЗІЙНА УГОДА ТА АВТОРСЬКЕ ПРАВО',
    licenseHolder: 'КОЛЯСА ІНДАСТРІС (koliasa.com) — Усі права захищено.',
    licenseBody:
      'Усі матеріали цього вебсайту, включаючи програмний код, графічні елементи, тактичні схеми, інтерфейсні рішення, текстові описи, дизайн та архітектуру систем, є обʼєктом інтелектуальної власності автора («Коляса Індастріс») та охороняються законодавством України та міжнародними договорами про авторське право.',
    licenseWarning:
      'Будь-яке копіювання, відтворення, розповсюдження, модифікація, парсинг, публікація або використання матеріалів сайту (повністю чи частково) у комерційних або некомерційних цілях суворо забороняється без попередньої письмової згоди автора.',
    licenseUrlLabel: 'Офіційний ресурс правовласника:',
    specLabels: {
      role: 'ПРИЗНАЧЕННЯ',
      speed: 'ШВИДКІСТЬ',
      range: 'РАДІУС ДІЇ',
      link: 'КАНАЛ',
    },
  },
  en: {
    brandTitle: 'KOLIASA INDUSTRIES',
    slogan1: 'Autonomy',
    slogan2: 'Precision',
    slogan3: 'Technology',
    orbitalLink: 'ORBITAL LINK:',
    modePrefix: 'MODE:',
    cipher: 'CIPHER:',
    linkOk: '100% LINK',
    tagSatLink: 'EW-HARDENED SAT-LINK',
    tagAiSwarm: 'AI SWARM ALGORITHMS',
    tagUgv: 'UGV SYSTEMS',
    bitrateLabel: 'BITRATE:',
    gpsLabel: "GPS [48°27'N 31°11'E]",
    expandPanel: 'Expand Koliasa Industries panel',
    collapsePanel: 'Collapse panel to inspect map',
    resetSelection: 'CLEAR',
    backToAllNodes: '← RETURN TO ALL NODES',
    isolatedBadge: 'UNIT FOCUS',
    telemetryTitle: 'PACKET TELEMETRY:',
    protoShort: 'PROTO:',
    dumpButton: 'DUMP',
    dumpDetails: 'Telemetry packet details',
    objectsBtn: 'UNITS',
    objectsTooltip: 'Directory of all tactical systems',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    resetView: 'Reset zoom and position',
    fullScene: 'FULL SCENE',
    zoomCrop: 'FILL VIEW',
    registryTitle: 'SYSTEMS REGISTRY',
    closeBtn: 'CLOSE',
    tabMap: 'MAP',
    tabSystems: 'SYSTEMS',
    onMapBtn: 'ISOLATE',
    mobileSubtitle: 'TACTICAL MULTI-DOMAIN BATTLESPACE',
    envPanelTitle: 'ENVIRONMENT & SEASON',
    envTooltip: 'Time of day, weather & season',
    autoOn: '● AUTO-CYCLE: ON',
    autoOff: '○ AUTO-CYCLE: OFF',
    autoShort: 'AUTO',
    timeOfDayLabel: 'Time of Day',
    weatherLabel: 'Weather',
    seasonLabel: 'Season',
    visitorRegionLabel: 'Region:',
    langToggleTitle: 'Switch language (Ukrainian / English US)',
    rightsReserved: 'All rights reserved.',
    licenseTitle: 'LICENSE AGREEMENT & COPYRIGHT',
    licenseHolder: 'KOLIASA INDUSTRIES (koliasa.com) — All rights reserved.',
    licenseBody:
      'All materials on this website, including source code, vector graphics, tactical schematics, interface solutions, technical descriptions, design, and system architecture, are the intellectual property of the author ("Koliasa Industries") and are protected by copyright law and international treaties.',
    licenseWarning:
      'Any copying, reproduction, distribution, modification, scraping, publication, or use of website materials (in whole or in part) for commercial or non-commercial purposes is strictly prohibited without prior written consent of the author.',
    licenseUrlLabel: 'Official rights holder:',
    specLabels: {
      role: 'ROLE',
      speed: 'SPEED',
      range: 'RANGE',
      link: 'DATALINK',
    },
  },
} as const;
