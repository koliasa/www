export type DomainKey = 'all' | 'space' | 'air' | 'ground' | 'water' | 'ew';

export type AssetId =
  | 'sat-main'
  | 'sat-sec'
  | 'space-k1'
  | 'drone-strike'
  | 'drone-vampire'
  | 'drone-leleka'
  | 'drone-kamikaze'
  | 'drone-fpv'
  | 'swarm-left'
  | 'swarm-right'
  | 'swarm-center'
  | 'ugv-combat'
  | 'ugv-logist'
  | 'ugv-dog'
  | 'ugv-sapper'
  | 'reb-station'
  | 'rer-station'
  | 'usv-naval';

export interface AssetSpecs {
  role: string;
  speed: string;
  range: string;
  link: string;
}

export interface TacticalAssetInfo {
  id: AssetId;
  name: string;
  nameEn: string;
  domain: string;
  domainEn: string;
  domainGroup: Exclude<DomainKey, 'all'>;
  badgeClass: string;
  desc: string;
  descEn: string;
  specs: AssetSpecs;
  specsEn: AssetSpecs;
  beams: string[];
  proto: string;
  hex: string;
  bin: string;
  crc: string;
  bitrate: string;
  focusX: number;
  focusY: number;
}

export const SYSTEM_DEFAULT_TELEMETRY = {
  badge: 'СИСТЕМА',
  badgeClass: 'bg-mm14-olive',
  detailText:
    'Натисніть будь-який український НРК або дрон для перегляду бінарного дампа',
  allDomainDetailText:
    'Мережевий синтез активовано: українські бойові, логістичні та розвідувальні НРК діють синхронно з космосом.',
  proto: 'MIL-STD-188-220D / MESH-SEC',
  hex: '4B 4F 4C 59 41 53 41 2D 49 4E 44 55 53 54 52 49 45 53',
  bin: '10110010 01101001 01001000 00110101',
  crc: 'VALID [0x9E21A4B0]',
  bitrate: '48.6 Мб/с',
};

export const SYSTEM_DEFAULT_TELEMETRY_EN = {
  badge: 'SYSTEM',
  badgeClass: 'bg-mm14-olive',
  detailText: 'Click any unmanned platform or drone to inspect live telemetry dump',
  allDomainDetailText:
    'Multi-domain mesh active: ground robotics, UAV swarms, naval USVs, EW/SIGINT & space relays operate in sync.',
  proto: 'MIL-STD-188-220D / MESH-SEC',
  hex: '4B 4F 4C 59 41 53 41 2D 49 4E 44 55 53 54 52 49 45 53',
  bin: '10110010 01101001 01001000 00110101',
  crc: 'VALID [0x9E21A4B0]',
  bitrate: '48.6 Mb/s',
};

export const DOMAIN_FILTERS: {
  key: DomainKey;
  label: string;
  labelEn: string;
  modeText: string;
  modeTextEn: string;
  defaultAsset?: AssetId;
  focusX: number;
  focusY: number;
}[] = [
  {
    key: 'all',
    label: 'ВСІ ВУЗЛИ',
    labelEn: 'ALL NODES',
    modeText: 'ВСІ ВУЗЛИ АКТИВНІ',
    modeTextEn: 'ALL NODES ACTIVE',
    focusX: 720,
    focusY: 450,
  },
  {
    key: 'space',
    label: 'КС',
    labelEn: 'SPACE',
    modeText: 'КОСМІЧНІ СИЛИ (КС)',
    modeTextEn: 'SPACE DOMAIN (SAT)',
    defaultAsset: 'sat-main',
    focusX: 720,
    focusY: 85,
  },
  {
    key: 'air',
    label: 'БпАК',
    labelEn: 'UAS',
    modeText: 'ПОВІТРЯ (БпАК)',
    modeTextEn: 'AIR DOMAIN (UAS)',
    defaultAsset: 'drone-strike',
    focusX: 300,
    focusY: 310,
  },
  {
    key: 'ground',
    label: 'НРК',
    labelEn: 'UGV',
    modeText: 'СУХОДІЛ (НРК)',
    modeTextEn: 'GROUND DOMAIN (UGV)',
    defaultAsset: 'ugv-combat',
    focusX: 380,
    focusY: 730,
  },
  {
    key: 'water',
    label: 'БЕК',
    labelEn: 'USV',
    modeText: 'ВОДА (БЕК)',
    modeTextEn: 'MARITIME DOMAIN (USV)',
    defaultAsset: 'usv-naval',
    focusX: 1252,
    focusY: 765,
  },
  {
    key: 'ew',
    label: 'РЕБ / РЕР',
    labelEn: 'EW / SIGINT',
    modeText: 'РЕБ / РЕР',
    modeTextEn: 'EW / SIGINT',
    defaultAsset: 'reb-station',
    focusX: 700,
    focusY: 665,
  },
];

export function isAssetVisibleInFilter(
  id: AssetId,
  activeDomain: DomainKey,
  isolatedAssetId: AssetId | null
): boolean {
  if (isolatedAssetId) {
    return id === isolatedAssetId;
  }
  if (activeDomain === 'all') return true;
  if (activeDomain === 'space') {
    return id === 'sat-main' || id === 'sat-sec' || id === 'space-k1';
  }
  if (activeDomain === 'air') {
    return (
      id === 'sat-main' ||
      id === 'sat-sec' ||
      id.startsWith('drone-') ||
      id.startsWith('swarm-')
    );
  }
  if (activeDomain === 'ground') {
    return (
      id === 'sat-main' ||
      id === 'sat-sec' ||
      id === 'swarm-center' ||
      id.startsWith('ugv-')
    );
  }
  if (activeDomain === 'water') {
    return id === 'sat-main' || id === 'sat-sec' || id === 'usv-naval';
  }
  if (activeDomain === 'ew') {
    return (
      id === 'sat-main' ||
      id === 'sat-sec' ||
      id === 'reb-station' ||
      id === 'rer-station'
    );
  }
  return true;
}

export const ASSETS_DATA: Record<AssetId, TacticalAssetInfo> = {
  'sat-main': {
    id: 'sat-main',
    name: 'ГОЛОВНИЙ СУПУТНИК К-САТ-01',
    nameEn: 'PRIMARY SATELLITE K-SAT-01',
    domain: 'КС',
    domainEn: 'SPACE',
    domainGroup: 'space',
    badgeClass: 'bg-mm14-olive',
    desc: 'Орбітальний центр зв\'язку: шифрований ретранслятор потоків даних між НРК, дронами, саперами та морським флотом.',
    descEn:
      'Orbital communications hub: encrypted wideband relay bridging UGVs, UAV swarms, EOD robotics, and maritime USVs.',
    specs: {
      role: 'Головний орбітальний шлюз',
      speed: '7.6 км/с (LEO 540 км)',
      range: 'Глобальне покриття',
      link: 'Ka/Ku + ISL Лазер',
    },
    specsEn: {
      role: 'Primary Orbital Gateway',
      speed: '7.6 km/s (LEO 540 km)',
      range: 'Theater-wide Coverage',
      link: 'Ka/Ku + Optical ISL',
    },
    beams: [
      'beam-isl-laser',
      'beam-drone-strike',
      'beam-drone-fpv',
      'beam-drone-vampire',
      'beam-drone-kamikaze',
      'beam-swarm-left',
      'beam-swarm-center-1',
      'beam-ugv-combat',
      'beam-ugv-logist',
      'beam-ugv-dog',
      'beam-ugv-sapper',
      'beam-usv-sat1',
    ],
    proto: 'SAT-L1 / CCSDS-ENC-88',
    hex: '53 41 54 2D 30 31 20 47 57 20 52 4F 55 54 45 52 20 4F 4B',
    bin: '11010011 00101101 11100101 10110010',
    crc: 'VALID [0x4A8F21B9]',
    bitrate: '98.4 Мб/с',
    focusX: 480,
    focusY: 82,
  },
  'sat-sec': {
    id: 'sat-sec',
    name: 'ОРБІТАЛЬНЕ РЕЛЕ К-САТ-02',
    nameEn: 'ORBITAL RELAY K-SAT-02',
    domain: 'КС',
    domainEn: 'SPACE',
    domainGroup: 'space',
    badgeClass: 'bg-mm14-olive',
    desc: 'Резервний захищений канал високої пропускної здатності для координації ройових систем, РЕР та морського дрона.',
    descEn:
      'High-capacity SAR & mesh orbital relay coordinating autonomous swarms, SIGINT direction finding, and USV links.',
    specs: {
      role: 'SAR-рекон та резервне реле',
      speed: '7.5 км/с (LEO Polar)',
      range: 'Синхронна орбіта ТВД',
      link: 'MIMO Ka-Band / ISL',
    },
    specsEn: {
      role: 'SAR Recon & Mesh Relay',
      speed: '7.5 km/s (Polar LEO)',
      range: 'Theater Orbital Arc',
      link: 'MIMO Ka-Band / ISL',
    },
    beams: [
      'beam-isl-laser',
      'beam-sat2-drone-strike',
      'beam-sat2-ugv-combat',
      'beam-sat2-ugv-dog',
      'beam-sat2-ugv-sapper',
      'beam-fpv-sat2',
      'beam-drone-leleka',
      'beam-swarm-right',
      'beam-swarm-center-2',
      'beam-rer-station',
      'beam-usv-naval',
    ],
    proto: 'SAT-L2 / RELAY-MIMO',
    hex: '53 41 54 2D 30 32 20 52 45 4C 41 59 20 53 59 4E 43 45 44',
    bin: '10101101 01101110 11010001 00110101',
    crc: 'VALID [0x78B1E402]',
    bitrate: '54.2 Мб/с',
    focusX: 1055,
    focusY: 78,
  },
  'space-k1': {
    id: 'space-k1',
    name: 'КОСМІЧНИЙ СТЕЛС-АПАРАТ К1',
    nameEn: 'K1 HYPERSONIC SPACE CRAFT',
    domain: 'КС / СТЕЛС',
    domainEn: 'SPACE / STEALTH',
    domainGroup: 'space',
    badgeClass: 'bg-[#17283A]',
    desc: 'Надшвидкий безпілотний космічний ударно-розвідувальний апарат: стрімко гальмує у видимій орбіті, скидає стислий пакет телеметрії на найближчий супутник і миттєво прискорюється геть.',
    descEn:
      'Hypersonic unmanned orbital strike craft: rapidly decelerates into line-of-sight, executes a high-speed laser burst dump to the nearest active satellite, and boosts out of orbit.',
    specs: {
      role: 'Орбітальний перехоплювач-розвідник',
      speed: '14.2 Маха / миттєвий імпульс',
      range: 'Низька навколоземна орбіта',
      link: 'Імпульсний лазер 240 Гб/с',
    },
    specsEn: {
      role: 'Orbital Stealth Interceptor',
      speed: 'Mach 14.2 / Rapid Boost',
      range: 'Low Earth Orbit',
      link: 'Optical Burst 240 Gb/s',
    },
    beams: ['beam-k1-burst'],
    proto: 'ORBIT-STEALTH / LASER-BURST',
    hex: '4B 31 20 48 59 50 45 52 56 45 4C 20 53 54 45 41 4C 54 48',
    bin: '11101010 00010101 10011100 01100011',
    crc: 'BURST [0xK194F802]',
    bitrate: '240.0 Гб/с',
    focusX: 720,
    focusY: 56,
  },
  'drone-strike': {
    id: 'drone-strike',
    name: 'УДАРНО-РОЗВІДУВАЛЬНИЙ БПЛА',
    nameEn: 'RECON-STRIKE UAV «SHARK-RAY»',
    domain: 'БпАК',
    domainEn: 'UAS',
    domainGroup: 'air',
    badgeClass: 'bg-mm14-khaki',
    desc: 'Глибока оптико-електронна розвідка, лазерне підсвічування цілей та автономне патрулювання зон бойових дій.',
    descEn:
      'Deep electro-optical reconnaissance, laser target designation, and autonomous operational strike patrol.',
    specs: {
      role: 'Розвідник-коригувальник',
      speed: '115 км/год',
      range: '120 км',
      link: 'AES-256 + SAT-L1/L2',
    },
    specsEn: {
      role: 'Long-Range Recon & Designator',
      speed: '115 km/h',
      range: '120 km',
      link: 'AES-256 + SAT-L1/L2',
    },
    beams: ['beam-drone-strike', 'beam-sat2-drone-strike'],
    proto: 'STANAG 4586 / OPTIC-STREAM',
    hex: '53 48 41 52 4B 20 54 41 52 47 45 54 20 41 43 51 55 49 52',
    bin: '10110010 01001011 11010001 00101101',
    crc: 'VALID [0x9E21A4B0]',
    bitrate: '24.8 Мб/с',
    focusX: 243,
    focusY: 258,
  },
  'drone-vampire': {
    id: 'drone-vampire',
    name: 'ГЕКСАКОПТЕР-БОМБЕР «VAMPIRE»',
    nameEn: 'HEAVY HEXACOPTER «VAMPIRE»',
    domain: 'БпАК',
    domainEn: 'UAS',
    domainGroup: 'air',
    badgeClass: 'bg-[#948356]',
    desc: 'Важкий ударний гексакоптер-бомбер нічної дії з тепловізійною оптикою та системою скиду високоточних боєприпасів.',
    descEn:
      'Heavy night-ops strike hexacopter equipped with thermal optics and multi-munitions precision release rack.',
    specs: {
      role: 'Важкий ударний бомбер',
      speed: '45–80 км/год',
      range: '18 км',
      link: 'Тепловізор + SAT-L1',
    },
    specsEn: {
      role: 'Heavy Tactical Bomber',
      speed: '45–80 km/h',
      range: '18 km',
      link: 'Thermal IR + SAT-L1',
    },
    beams: ['beam-drone-vampire'],
    proto: 'HEX-BOMBER / IR-OPTIC-SAT',
    hex: '56 41 4D 50 49 52 45 20 48 45 58 20 44 52 4F 50 20 4F 4B',
    bin: '11010110 01101001 10110011 01010101',
    crc: 'VALID [0x3C71B8D4]',
    bitrate: '19.4 Мб/с',
    focusX: 330,
    focusY: 398,
  },
  'drone-leleka': {
    id: 'drone-leleka',
    name: 'ТАКТИЧНИЙ РОЗВІДНИК «LELEKA-100»',
    nameEn: 'TACTICAL RECON UAV «LELEKA-100»',
    domain: 'БпАК',
    domainEn: 'UAS',
    domainGroup: 'air',
    badgeClass: 'bg-[#1C4D63]',
    desc: 'Високотехнологічний безпілотний авіаційний комплекс для глибинної розвідки, коригування вогню та ретрансляції.',
    descEn:
      'High-altitude silent fixed-wing UAS for deep reconnaissance, artillery fire adjustment, and telemetry relay.',
    specs: {
      role: 'Висотна розвідка',
      speed: '85–120 км/год',
      range: '55 км (до 2.5 год)',
      link: 'Шифрований FHD + SAT-L2',
    },
    specsEn: {
      role: 'High-Altitude Recon',
      speed: '85–120 km/h',
      range: '55 km (2.5 hr)',
      link: 'Encrypted FHD + SAT-L2',
    },
    beams: ['beam-drone-leleka'],
    proto: 'RECON-HD / AES-TELEMETRY',
    hex: '4C 45 4C 45 4B 41 2D 31 30 30 20 52 45 43 4F 4E 20 48 44',
    bin: '01101101 10100110 00111010 11001011',
    crc: 'VALID [0x6A19F03E]',
    bitrate: '28.0 Мб/с',
    focusX: 1210,
    focusY: 198,
  },
  'drone-kamikaze': {
    id: 'drone-kamikaze',
    name: 'БАРАЖУЮЧИЙ БОЄПРИПАС «RAM-2X»',
    nameEn: 'LOITERING MUNITION «RAM-2X»',
    domain: 'БпАК',
    domainEn: 'UAS',
    domainGroup: 'air',
    badgeClass: 'bg-[#8A7129]',
    desc: 'Високошвидкісний дрон-камікадзе з Х-подібним крилом та системою машинного зору для ураження бронетехніки та ППО.',
    descEn:
      'High-speed X-wing loitering munition with onboard optical AI terminal guidance against armor and air defenses.',
    specs: {
      role: 'Високоточний удар по тилах',
      speed: '140 км/год',
      range: '100+ км',
      link: 'AI Terminal Lock',
    },
    specsEn: {
      role: 'Deep Precision Strike',
      speed: '140 km/h',
      range: '100+ km',
      link: 'AI Terminal Lock',
    },
    beams: ['beam-drone-kamikaze'],
    proto: 'LOITER-AI / TERMINAL-LOCK',
    hex: '52 41 4D 2D 32 58 20 41 52 4D 45 44 20 54 52 47 5F 4F 4B',
    bin: '10111001 00110101 11100010 01011010',
    crc: 'VALID [0x8D44E219]',
    bitrate: '16.5 Мб/с',
    focusX: 130,
    focusY: 500,
  },
  'drone-fpv': {
    id: 'drone-fpv',
    name: 'РОЙОВИЙ КЛАСТЕР FPV-ДРОНІВ',
    nameEn: 'FPV AUTONOMOUS SWARM CLUSTER',
    domain: 'БпАК',
    domainEn: 'UAS',
    domainGroup: 'air',
    badgeClass: 'bg-[#948356]',
    desc: 'Автономна ройова координація з машинним зором для термінального ураження броньованої техніки супротивника.',
    descEn:
      'Distributed swarm cluster with computer-vision target tracking and multi-vector terminal engagement.',
    specs: {
      role: 'Ройове ураження техніки',
      speed: '125 км/год',
      range: '22 км',
      link: 'MESH-AI 4 мс',
    },
    specsEn: {
      role: 'Autonomous Swarm Strike',
      speed: '125 km/h',
      range: '22 km',
      link: 'MESH-AI 4 ms',
    },
    beams: ['beam-drone-fpv', 'beam-fpv-sat2'],
    proto: 'SWARM-MESH / DISTRIBUTED-AI',
    hex: '53 57 41 52 4D 20 4E 4F 44 45 20 54 52 47 5F 4C 4F 43 4B',
    bin: '11100101 00110101 10101101 01101110',
    crc: 'VALID [0x11E892FA]',
    bitrate: '36.5 Мб/с',
    focusX: 1200,
    focusY: 392,
  },
  'swarm-left': {
    id: 'swarm-left',
    name: 'РІЙ FPV-ШТУРМ [5x КВАДРОКОПТЕРІВ]',
    nameEn: 'ASSAULT FPV SWARM [5x DRONES]',
    domain: 'БпАК / РІЙ',
    domainEn: 'UAS / SWARM',
    domainGroup: 'air',
    badgeClass: 'bg-[#3C6E33]',
    desc: 'Група з 5 синхронізованих ударних FPV-дронів із децентралізованим ШІ-управлінням та P2P-зв\'язком між бортами.',
    descEn:
      'Synchronized 5-drone assault formation running decentralized AI routing and P2P inter-drone telemetry.',
    specs: {
      role: 'Синхронний ройовий штурм',
      speed: '110 км/год',
      range: '18 км',
      link: 'P2P Swarm Sync (2 мс)',
    },
    specsEn: {
      role: 'Synchronized Swarm Assault',
      speed: '110 km/h',
      range: '18 km',
      link: 'P2P Swarm Sync (2 ms)',
    },
    beams: ['beam-swarm-left'],
    proto: 'SWARM-P2P / 5X-STRIKE-SYNC',
    hex: '53 57 41 52 4D 5F 4C 35 20 53 54 52 49 4B 45 20 53 59 4E',
    bin: '10110010 01011011 11001101 00110110',
    crc: 'VALID [0x51A0C9E2]',
    bitrate: '42.1 Мб/с',
    focusX: 285,
    focusY: 532,
  },
  'swarm-right': {
    id: 'swarm-right',
    name: 'РІЙ РОЗВІДНИКІВ [5x КВАДРОКОПТЕРІВ]',
    nameEn: 'COASTAL RECON SWARM [5x DRONES]',
    domain: 'БпАК / РІЙ',
    domainEn: 'UAS / SWARM',
    domainGroup: 'air',
    badgeClass: 'bg-[#1C4D63]',
    desc: 'П\'ять синхронізованих дронів-розвідників над прибережною зоною для картографування, LiDAR-сканування та цілевказання БЕК.',
    descEn:
      'Five coastal reconnaissance multirotors providing real-time LiDAR littoral mapping and USV target cueing.',
    specs: {
      role: 'Прибережний LiDAR-дозор',
      speed: '78 км/год',
      range: '25 км',
      link: 'Optic Grid + SAT-L2',
    },
    specsEn: {
      role: 'Littoral LiDAR Patrol',
      speed: '78 km/h',
      range: '25 km',
      link: 'Optic Grid + SAT-L2',
    },
    beams: ['beam-swarm-right'],
    proto: 'SWARM-RECON / COASTAL-GRID',
    hex: '53 57 41 52 4D 5F 52 35 20 4C 49 44 41 52 20 47 52 49 44',
    bin: '01011011 11001010 01101101 10100101',
    crc: 'VALID [0x7F32A811]',
    bitrate: '39.8 Мб/с',
    focusX: 1250,
    focusY: 545,
  },
  'swarm-center': {
    id: 'swarm-center',
    name: 'ТАКТИЧНИЙ РІЙ-РЕЛЕ [4x КВАДРОКОПТЕРИ]',
    nameEn: 'TACTICAL MESH RELAY SWARM [4x]',
    domain: 'БпАК / РІЙ',
    domainEn: 'UAS / RELAY',
    domainGroup: 'air',
    badgeClass: 'bg-[#8A7129]',
    desc: 'Висотний тактичний рій із 4 дронів-ретрансляторів для підсилення захищеного MESH-зв\'язку між наземними НРК та супутниками.',
    descEn:
      'High-altitude 4-drone airborne relay bridging ground UGVs beyond line-of-sight to orbital gateways.',
    specs: {
      role: 'Повітряний MESH-ретранслятор',
      speed: '60 км/год (баражування)',
      range: 'Покриття 45 км',
      link: 'Dual-SAT Backbone',
    },
    specsEn: {
      role: 'Airborne MESH Backbone',
      speed: '60 km/h (Loiter)',
      range: '45 km Coverage',
      link: 'Dual-SAT Backbone',
    },
    beams: ['beam-swarm-center-1', 'beam-swarm-center-2'],
    proto: 'MESH-RELAY / 4X-BACKBONE',
    hex: '52 45 4C 41 59 5F 34 58 20 4D 45 53 48 20 41 43 54 49 56',
    bin: '11001010 01101101 10101100 01010011',
    crc: 'VALID [0xA490E71B]',
    bitrate: '51.0 Мб/с',
    focusX: 740,
    focusY: 216,
  },
  'ugv-combat': {
    id: 'ugv-combat',
    name: 'НРК ВОГНЕВИЙ «ШАБЛЯ-М» / «ЛЮТЬ»',
    nameEn: 'COMBAT UGV «SHABLYA-M»',
    domain: 'НРК / СУХОДІЛ',
    domainEn: 'UGV / COMBAT',
    domainGroup: 'ground',
    badgeClass: 'bg-mm14-olive',
    desc: 'Гусенична бронеплатформа з дистанційним бойовим модулем «Шабля» (12.7 мм), оптико-електронним прицілом та резервним супутниковим терміналом.',
    descEn:
      'Armored tracked combat UGV carrying a 12.7mm stabilized remote weapon station, thermal optics, and dual satellite link.',
    specs: {
      role: 'Вогнева підтримка та оборона',
      speed: '24 км/год',
      range: '40 км запас ходу',
      link: 'MIL-CAN / Starlink (поза куполом РЕБ)',
    },
    specsEn: {
      role: 'Direct Fire & Overwatch',
      speed: '24 km/h',
      range: '40 km endurance',
      link: 'MIL-CAN / SAT (outside EW dome)',
    },
    beams: ['beam-ugv-combat', 'beam-sat2-ugv-combat'],
    proto: 'MIL-CAN / STARLINK-TELEMETRY',
    hex: '53 48 41 42 4C 59 41 20 54 55 52 52 45 54 20 53 54 41 54',
    bin: '10110111 01100101 00101101 11011001',
    crc: 'VALID [0x5DF41209]',
    bitrate: '18.4 Мб/с',
    focusX: 228,
    focusY: 725,
  },
  'ugv-logist': {
    id: 'ugv-logist',
    name: 'НРК ЛОГІСТ-ЕВАКУАТОР «КАБАН»',
    nameEn: 'LOGISTICS & CASEVAC UGV «KABAN»',
    domain: 'НРК / ЛОГІСТИКА',
    domainEn: 'UGV / LOGISTICS',
    domainGroup: 'ground',
    badgeClass: 'bg-[#5B6743]',
    desc: 'Повнопривідна колісна платформа 6х6 з високим кліренсом для підвезення БК, евакуації поранених та автономного патрулювання передової.',
    descEn:
      '6x6 all-wheel-drive heavy utility rover built for frontline resupply, casualty evacuation, and waypoint convoy ops.',
    specs: {
      role: 'Доставка БК та медевакуація',
      speed: '32 км/год',
      range: '65 км',
      link: 'RTK-Nav + Mesh/SAT',
    },
    specsEn: {
      role: 'Ammo Resupply & CASEVAC',
      speed: '32 km/h',
      range: '65 km',
      link: 'RTK-Nav + Mesh/SAT',
    },
    beams: ['beam-ugv-logist'],
    proto: 'NAV-RTK / WAYPOINT-AUTO',
    hex: '4B 41 42 41 4E 20 4C 4F 47 49 53 54 20 50 4F 53 5F 4F 4B',
    bin: '01101001 11001010 10010110 00110100',
    crc: 'VALID [0x62CA91EE]',
    bitrate: '12.1 Мб/с',
    focusX: 75,
    focusY: 750,
  },
  'ugv-dog': {
    id: 'ugv-dog',
    name: 'СТЕЛС-ПЛАТФОРМА «СПЕКТР-Х»',
    nameEn: 'OMNI-DRIVE RECON UGV «SPECTRE-X»',
    domain: 'НРК / СТЕЛС-РОЗВІДКА',
    domainEn: 'UGV / STEALTH RECON',
    domainGroup: 'ground',
    badgeClass: 'bg-[#1C4D63]',
    desc: 'Футуристична низькопрофільна безпілотна платформа з дельта-гранованим бронекорпусом, всенаправленими омні-приводами та 360° твердотілим LiDAR-кільцем.',
    descEn:
      'Futuristic low-profile stealth combat-recon platform featuring faceted armor geometry, motorized omni-actuators, and a 360° solid-state LiDAR sensor ring.',
    specs: {
      role: 'Стелс-розвідка й SLAM-картографія',
      speed: '38 км/год (омні-хід)',
      range: '30 км безшумно',
      link: 'SLAM-3D / SAT-Relay',
    },
    specsEn: {
      role: 'Stealth Recon & 3D SLAM',
      speed: '38 km/h (Omni-Drive)',
      range: '30 km Silent Range',
      link: 'SLAM-3D / SAT-Relay',
    },
    beams: ['beam-ugv-dog', 'beam-sat2-ugv-dog'],
    proto: 'SLAM-3D / OMNI-COG-NAV',
    hex: '53 50 45 4B 54 52 58 20 4F 4D 4E 49 20 4C 49 44 41 52 33',
    bin: '10011010 01010111 01100100 11010010',
    crc: 'VALID [0x8FA4309C]',
    bitrate: '22.0 Мб/с',
    focusX: 435,
    focusY: 768,
  },
  'ugv-sapper': {
    id: 'ugv-sapper',
    name: 'НРК САПЕР «ІНЖЕНЕР»',
    nameEn: 'EOD DEMINING UGV «ENGINEER»',
    domain: 'НРК / САПЕР',
    domainEn: 'UGV / EOD',
    domainGroup: 'ground',
    badgeClass: 'bg-[#8A7129]',
    desc: 'Дистанційно керований робот із 3-осьовим маніпулятором-захватом для розмінування, знешкодження СВП та інженерної розвідки.',
    descEn:
      'Tracked engineering UGV fitted with a 3-axis precision manipulator arm for route clearance and IED neutralization.',
    specs: {
      role: 'Розмінування та інженерні роботи',
      speed: '14 км/год',
      range: '25 км',
      link: 'EOD-Teleop + SAT',
    },
    specsEn: {
      role: 'Route Clearance & EOD',
      speed: '14 km/h',
      range: '25 km',
      link: 'EOD-Teleop + SAT',
    },
    beams: ['beam-ugv-sapper', 'beam-sat2-ugv-sapper'],
    proto: 'EOD-CTRL / TELE-OPERATION',
    hex: '49 4E 5A 48 45 4E 45 52 20 41 52 4D 20 53 45 4E 53 4F 52',
    bin: '00110101 11011001 01100101 10100110',
    crc: 'VALID [0x3B99FF41]',
    bitrate: '14.6 Мб/с',
    focusX: 685,
    focusY: 758,
  },
  'reb-station': {
    id: 'reb-station',
    name: 'СТАНЦІЯ РЕБ «ЗАХИСТ-К»',
    nameEn: 'EW JAMMING DOME «ZAKHYST-K»',
    domain: 'РЕБ / ЕФІР',
    domainEn: 'EW / BLACKOUT',
    domainGroup: 'ew',
    badgeClass: 'bg-[#3C6E33]',
    desc: 'Тривимірний купол повного радіоелектронного придушення (400–6000 МГц): всередині зони дії блокуються всі радіосигнали та обмін пакетами.',
    descEn:
      '3D full-spectrum electronic warfare dome (400–6000 MHz): completely denies all RF transmissions and datalink traffic inside its radius.',
    specs: {
      role: '3D Купольне придушення (RF Blackout)',
      speed: 'Стаціонарний комплекс',
      range: 'Купол R = 12 км (100% глушіння)',
      link: 'Локальне глушіння ефіру',
    },
    specsEn: {
      role: '3D Full RF Suppression Dome',
      speed: 'Fixed Tactical Mast',
      range: '12 km Hard-Kill RF Dome',
      link: 'Broadband Jamming Shield',
    },
    beams: [],
    proto: 'EW-BLACKOUT / 360-3D-SHIELD',
    hex: '5A 41 4B 48 59 53 54 20 4A 41 4D 20 33 44 20 42 4C 4B 4F',
    bin: '11110000 00001111 10101010 01010101',
    crc: 'JAMMING [0xEE4410BA]',
    bitrate: '0.0 Мб/с [SHIELD]',
    focusX: 460,
    focusY: 695,
  },
  'rer-station': {
    id: 'rer-station',
    name: 'КОМПЛЕКС РЕР «ПЕЛЕНГ»',
    nameEn: 'SIGINT RADAR STATION «PELENG»',
    domain: 'РЕР / ЕФІР',
    domainEn: 'SIGINT / RADAR',
    domainGroup: 'ew',
    badgeClass: 'bg-[#1C4D63]',
    desc: 'Винесений за межі зони РЕБ комплекс радіотехнічної розвідки: випромінює хвилі сканування та фіксує відбитий ехо-відгук від усіх видимих вузлів поза куполом РЕБ.',
    descEn:
      'Positioned clear of the EW blackout dome: emits directional radar/SIGINT waves and captures live return echoes from every unjammed unit in line-of-sight.',
    specs: {
      role: 'Активно-пасивне пеленгування та ехо',
      speed: 'Поза зоною завад РЕБ',
      range: '120+ км (20–6000 МГц)',
      link: 'Чистий аплінк SAT-L2',
    },
    specsEn: {
      role: 'Clean SIGINT & Echo Capture',
      speed: 'Clear of EW Interference',
      range: '120+ km (20–6000 MHz)',
      link: 'Clean SAT-L2 Uplink',
    },
    beams: ['beam-rer-station', 'mesh-rer-usv'],
    proto: 'SIGINT-DF / ECHO-CAPTURE',
    hex: '50 45 4C 45 4E 47 20 53 49 47 49 4E 54 20 45 43 48 4F 2B',
    bin: '01101100 10010011 01001011 11100011',
    crc: 'VALID [0x992B1C77]',
    bitrate: '44.5 Мб/с',
    focusX: 950,
    focusY: 655,
  },
  'usv-naval': {
    id: 'usv-naval',
    name: 'МОРСЬКИЙ ДРОН «ХВИЛЯ» (USV)',
    nameEn: 'NAVAL STRIKE USV «KHVYLIA»',
    domain: 'БЕК / ВОДА',
    domainEn: 'USV / MARITIME',
    domainGroup: 'water',
    badgeClass: 'bg-[#1C3848]',
    desc: 'Швидкісний надводний безекіпажний ударний катер із супутниковим терміналом для патрулювання та ураження морських цілей.',
    descEn:
      'High-speed uncrewed surface vessel armed for maritime patrol, coastal defense, and long-range strike via dual SATCOM.',
    specs: {
      role: 'Морське патрулювання та удар',
      speed: '38 вузлів (~70 км/год)',
      range: '600+ км',
      link: 'Dual-SATCOM + Coastal Mesh',
    },
    specsEn: {
      role: 'Naval Strike & Littoral Patrol',
      speed: '38 knots (~70 km/h)',
      range: '600+ km',
      link: 'Dual-SATCOM + Coastal Mesh',
    },
    beams: ['beam-usv-naval', 'beam-usv-sat1'],
    proto: 'MARITIME-SAT / AUTO-HELM',
    hex: '4B 48 56 59 4C 49 41 20 55 53 56 20 4E 41 56 41 4C 20 4F',
    bin: '10110001 01110101 11001100 00111001',
    crc: 'VALID [0x228FA513]',
    bitrate: '31.2 Мб/с',
    focusX: 1252,
    focusY: 765,
  },
};
