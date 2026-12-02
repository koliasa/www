export type TimeOfDay = 'dawn' | 'day' | 'dusk' | 'night';
export type WeatherCondition = 'clear' | 'cloudy' | 'rain' | 'fog' | 'storm' | 'snow';
export type SeasonType = 'spring' | 'summer' | 'autumn' | 'winter';

export interface EnvironmentState {
  timeOfDay: TimeOfDay;
  weather: WeatherCondition;
  season: SeasonType;
  autoCycle: boolean;
}

export interface TimePalette {
  id: TimeOfDay;
  label: string;
  labelEn: string;
  shortLabel: string;
  shortLabelEn: string;
  icon: string;
  spaceStops: [string, string, string, string];
  starOpacity: number;
  karmanColor: string;
  karmanOpacity: number;
  skyStops: [string, string, string, string, string];
  celestialType: 'sun-low' | 'sun-high' | 'sunset' | 'moon';
  celestialX: number;
  celestialY: number;
  celestialCore: string;
  celestialGlow: string;
  ambientDarkness: number;
  warmTintOpacity: number;
  waterGlowColor: string;
  waterGlowOpacity: number;
  lightsActive: boolean;
}

export interface SeasonPalette {
  id: SeasonType;
  label: string;
  labelEn: string;
  shortLabel: string;
  shortLabelEn: string;
  icon: string;
  distantRidgeStops: [string, string, string];
  distantRidgeStroke: string;
  midHillStops: [string, string, string];
  treelineStops: [string, string];
  foregroundStops: [string, string, string, string, string];
  strataStops: [string, string, string];
  grassLipColor: string;
  shoreStops: [string, string, string, string];
  floraStroke: string;
  snowCapsOpacity: number;
  seaStops: [string, string, string, string, string];
  seaShallowsColor: string;
}

export interface WeatherMeta {
  id: WeatherCondition;
  label: string;
  labelEn: string;
  shortLabel: string;
  shortLabelEn: string;
  icon: string;
  cloudOpacity: number;
  overcastVeilOpacity: number;
  fogOpacity: number;
  rainOpacity: number;
  snowOpacity: number;
  stormFlash: boolean;
  waveBoost: number;
}

export interface CelestialBodyState {
  kind: 'sun' | 'moon';
  x: number;
  y: number;
  radius: number;
  haloRadius: number;
  coreColor: string;
  haloColor: string;
  opacity: number;
  moonCrescentOffset: number;
}

export function getCelestialState(
  timeOfDay: TimeOfDay,
  season: SeasonType,
  overcastVeilOpacity: number
): CelestialBodyState {
  const seasonArcOffset: Record<SeasonType, { dx: number; dy: number; moonDx: number }> = {
    spring: { dx: 0, dy: 0, moonDx: 0 },
    summer: { dx: -55, dy: -26, moonDx: 35 },
    autumn: { dx: 35, dy: 14, moonDx: -25 },
    winter: { dx: 85, dy: 44, moonDx: -45 },
  };
  const arc = seasonArcOffset[season];
  const cloudAttenuation = Math.max(0.08, 1 - overcastVeilOpacity * 1.75);

  if (timeOfDay === 'night') {
    return {
      kind: 'moon',
      x: 1090 + arc.moonDx,
      y: Math.max(198, Math.min(285, 240 + arc.dy * 0.45)),
      radius: 22,
      haloRadius: 112,
      coreColor: '#EDF5FF',
      haloColor: '#7CC4FF',
      opacity: cloudAttenuation,
      moonCrescentOffset: season === 'winter' ? 0 : season === 'summer' ? -7 : 6,
    };
  }

  if (timeOfDay === 'dawn') {
    return {
      kind: 'sun',
      x: 1295 + arc.dx * 0.35,
      y: Math.max(545, Math.min(640, 588 + arc.dy * 0.6)),
      radius: 31,
      haloRadius: 148,
      coreColor: '#FFE8BA',
      haloColor: '#FF9E66',
      opacity: cloudAttenuation,
      moonCrescentOffset: 0,
    };
  }

  if (timeOfDay === 'dusk') {
    return {
      kind: 'sun',
      x: 270 - arc.dx * 0.4,
      y: Math.max(540, Math.min(635, 585 + arc.dy * 0.6)),
      radius: 32,
      haloRadius: 152,
      coreColor: '#FFD691',
      haloColor: '#FF703E',
      opacity: cloudAttenuation,
      moonCrescentOffset: 0,
    };
  }

  return {
    kind: 'sun',
    x: 1150 + arc.dx,
    y: Math.max(218, Math.min(330, 258 + arc.dy)),
    radius: 26,
    haloRadius: 142,
    coreColor: '#FFFCEB',
    haloColor: '#FFE79E',
    opacity: cloudAttenuation,
    moonCrescentOffset: 0,
  };
}

export const TIME_PALETTES: Record<TimeOfDay, TimePalette> = {
  dawn: {
    id: 'dawn',
    label: 'Світанок',
    labelEn: 'Dawn',
    shortLabel: 'СВІТАНОК',
    shortLabelEn: 'DAWN',
    icon: 'wb_twilight',
    spaceStops: ['#030611', '#081229', '#112244', '#1E3966'],
    starOpacity: 0.52,
    karmanColor: '#98B4FF',
    karmanOpacity: 0.36,
    skyStops: ['#1A3564', '#395589', '#777199', '#CD8B76', '#F9C48D'],
    celestialType: 'sun-low',
    celestialX: 1320,
    celestialY: 590,
    celestialCore: '#FFE7B5',
    celestialGlow: '#FF9E66',
    ambientDarkness: 0.12,
    warmTintOpacity: 0.14,
    waterGlowColor: '#FFBA87',
    waterGlowOpacity: 0.28,
    lightsActive: true,
  },
  day: {
    id: 'day',
    label: 'День',
    labelEn: 'Day',
    shortLabel: 'ДЕНЬ',
    shortLabelEn: 'DAY',
    icon: 'light_mode',
    spaceStops: ['#02040A', '#050C1B', '#091730', '#0F2A52'],
    starOpacity: 0.85,
    karmanColor: '#87D5FF',
    karmanOpacity: 0.45,
    skyStops: ['#103864', '#1D5890', '#3479B8', '#5B9FD1', '#8BC2E3'],
    celestialType: 'sun-high',
    celestialX: 1150,
    celestialY: 258,
    celestialCore: '#FFFCEB',
    celestialGlow: '#FFE699',
    ambientDarkness: 0,
    warmTintOpacity: 0,
    waterGlowColor: '#94EAFF',
    waterGlowOpacity: 0.2,
    lightsActive: false,
  },
  dusk: {
    id: 'dusk',
    label: 'Вечір',
    labelEn: 'Dusk',
    shortLabel: 'ВЕЧІР',
    shortLabelEn: 'DUSK',
    icon: 'bedtime',
    spaceStops: ['#03040E', '#090D24', '#151B3E', '#272959'],
    starOpacity: 0.65,
    karmanColor: '#A08EFF',
    karmanOpacity: 0.32,
    skyStops: ['#182352', '#493368', '#8F4863', '#CC6E4B', '#F0A45C'],
    celestialType: 'sunset',
    celestialX: 270,
    celestialY: 585,
    celestialCore: '#FFD48F',
    celestialGlow: '#FF6F3D',
    ambientDarkness: 0.2,
    warmTintOpacity: 0.16,
    waterGlowColor: '#F29A63',
    waterGlowOpacity: 0.26,
    lightsActive: true,
  },
  night: {
    id: 'night',
    label: 'Ніч',
    labelEn: 'Night',
    shortLabel: 'НІЧ',
    shortLabelEn: 'NIGHT',
    icon: 'dark_mode',
    spaceStops: ['#010308', '#030814', '#061024', '#091936'],
    starOpacity: 1,
    karmanColor: '#569EFF',
    karmanOpacity: 0.38,
    skyStops: ['#071226', '#0B1B36', '#10274A', '#16355E', '#1F4775'],
    celestialType: 'moon',
    celestialX: 1090,
    celestialY: 240,
    celestialCore: '#EDF5FF',
    celestialGlow: '#7DC3FF',
    ambientDarkness: 0.32,
    warmTintOpacity: 0,
    waterGlowColor: '#88CFFF',
    waterGlowOpacity: 0.22,
    lightsActive: true,
  },
};

export const SEASON_PALETTES: Record<SeasonType, SeasonPalette> = {
  spring: {
    id: 'spring',
    label: 'Весна',
    labelEn: 'Spring',
    shortLabel: 'ВЕСНА',
    shortLabelEn: 'SPRING',
    icon: 'eco',
    distantRidgeStops: ['#2E4A3E', '#1E3127', '#111B15'],
    distantRidgeStroke: '#7EA17B',
    midHillStops: ['#38522E', '#25381F', '#142012'],
    treelineStops: ['#335229', '#192914'],
    foregroundStops: ['#4C6535', '#364A25', '#253319', '#172011', '#0D120A'],
    strataStops: ['#5A5536', '#363622', '#1B2114'],
    grassLipColor: '#84A85B',
    shoreStops: ['#40472C', '#8C7E55', '#B9A87B', '#586952'],
    floraStroke: '#83B35C',
    snowCapsOpacity: 0.14,
    seaStops: ['#1F5062', '#153A4A', '#0E2734', '#081822', '#050E15'],
    seaShallowsColor: '#3A8294',
  },
  summer: {
    id: 'summer',
    label: 'Літо',
    labelEn: 'Summer',
    shortLabel: 'ЛІТО',
    shortLabelEn: 'SUMMER',
    icon: 'wb_sunny',
    distantRidgeStops: ['#2D423A', '#1B2820', '#0E150F'],
    distantRidgeStroke: '#6C7F57',
    midHillStops: ['#313E26', '#212B19', '#13190F'],
    treelineStops: ['#293822', '#151D12'],
    foregroundStops: ['#435131', '#313B23', '#232B19', '#171D11', '#0D110A'],
    strataStops: ['#564B32', '#332E1F', '#1A1F14'],
    grassLipColor: '#738554',
    shoreStops: ['#383B26', '#85774F', '#B4A374', '#56624C'],
    floraStroke: '#6E824F',
    snowCapsOpacity: 0,
    seaStops: ['#1E4758', '#153544', '#0E2430', '#08161F', '#050D13'],
    seaShallowsColor: '#337282',
  },
  autumn: {
    id: 'autumn',
    label: 'Осінь',
    labelEn: 'Autumn',
    shortLabel: 'ОСІНЬ',
    shortLabelEn: 'AUTUMN',
    icon: 'park',
    distantRidgeStops: ['#3D3E36', '#262721', '#141512'],
    distantRidgeStroke: '#9A8862',
    midHillStops: ['#4D4228', '#332B1A', '#1B1710'],
    treelineStops: ['#7B4B24', '#3D2513'],
    foregroundStops: ['#66532D', '#4A3B21', '#302717', '#1D1810', '#100E0A'],
    strataStops: ['#73532F', '#47331E', '#241B12'],
    grassLipColor: '#A88246',
    shoreStops: ['#4A3F2B', '#87704B', '#AE9368', '#525C52'],
    floraStroke: '#B88440',
    snowCapsOpacity: 0,
    seaStops: ['#193C4C', '#122D3A', '#0C1F2A', '#07141C', '#040B10'],
    seaShallowsColor: '#2B6273',
  },
  winter: {
    id: 'winter',
    label: 'Зима',
    labelEn: 'Winter',
    shortLabel: 'ЗИМА',
    shortLabelEn: 'WINTER',
    icon: 'ac_unit',
    distantRidgeStops: ['#5F7586', '#3A4A57', '#1F2830'],
    distantRidgeStroke: '#C2D6E6',
    midHillStops: ['#7E93A3', '#506270', '#2D3942'],
    treelineStops: ['#3D4E5C', '#212C35'],
    foregroundStops: ['#C7D4DF', '#A4B4C2', '#758796', '#3D4B58', '#1C242C'],
    strataStops: ['#899AA8', '#5E6E7C', '#34414D'],
    grassLipColor: '#E8F0F7',
    shoreStops: ['#6A7782', '#9EADB8', '#C0CED9', '#5E7584'],
    floraStroke: '#B6C9D7',
    snowCapsOpacity: 0.9,
    seaStops: ['#1A3E52', '#122E3E', '#0B202C', '#07141D', '#040B11'],
    seaShallowsColor: '#366D84',
  },
};

export const WEATHER_META: Record<WeatherCondition, WeatherMeta> = {
  clear: {
    id: 'clear',
    label: 'Ясно',
    labelEn: 'Clear',
    shortLabel: 'ЯСНО',
    shortLabelEn: 'CLEAR',
    icon: 'wb_sunny',
    cloudOpacity: 0.14,
    overcastVeilOpacity: 0,
    fogOpacity: 0,
    rainOpacity: 0,
    snowOpacity: 0,
    stormFlash: false,
    waveBoost: 1,
  },
  cloudy: {
    id: 'cloudy',
    label: 'Хмарно',
    labelEn: 'Cloudy',
    shortLabel: 'ХМАРНО',
    shortLabelEn: 'CLOUDY',
    icon: 'cloud',
    cloudOpacity: 0.54,
    overcastVeilOpacity: 0.2,
    fogOpacity: 0.12,
    rainOpacity: 0,
    snowOpacity: 0,
    stormFlash: false,
    waveBoost: 1.15,
  },
  rain: {
    id: 'rain',
    label: 'Дощ',
    labelEn: 'Rain',
    shortLabel: 'ДОЩ',
    shortLabelEn: 'RAIN',
    icon: 'rainy',
    cloudOpacity: 0.68,
    overcastVeilOpacity: 0.3,
    fogOpacity: 0.18,
    rainOpacity: 0.72,
    snowOpacity: 0,
    stormFlash: false,
    waveBoost: 1.4,
  },
  fog: {
    id: 'fog',
    label: 'Туман',
    labelEn: 'Fog',
    shortLabel: 'ТУМАН',
    shortLabelEn: 'FOG',
    icon: 'foggy',
    cloudOpacity: 0.38,
    overcastVeilOpacity: 0.16,
    fogOpacity: 0.62,
    rainOpacity: 0,
    snowOpacity: 0,
    stormFlash: false,
    waveBoost: 0.85,
  },
  storm: {
    id: 'storm',
    label: 'Гроза',
    labelEn: 'Storm',
    shortLabel: 'ГРОЗА',
    shortLabelEn: 'STORM',
    icon: 'thunderstorm',
    cloudOpacity: 0.82,
    overcastVeilOpacity: 0.42,
    fogOpacity: 0.2,
    rainOpacity: 0.9,
    snowOpacity: 0,
    stormFlash: true,
    waveBoost: 1.75,
  },
  snow: {
    id: 'snow',
    label: 'Сніг',
    labelEn: 'Snow',
    shortLabel: 'СНІГ',
    shortLabelEn: 'SNOW',
    icon: 'weather_snowy',
    cloudOpacity: 0.54,
    overcastVeilOpacity: 0.2,
    fogOpacity: 0.22,
    rainOpacity: 0,
    snowOpacity: 0.86,
    stormFlash: false,
    waveBoost: 1.05,
  },
};

export const TIME_ORDER: TimeOfDay[] = ['day', 'dusk', 'night', 'dawn'];
export const SEASON_ORDER: SeasonType[] = ['spring', 'summer', 'autumn', 'winter'];
export const WEATHER_BY_SEASON: Record<SeasonType, WeatherCondition[]> = {
  spring: ['clear', 'cloudy', 'rain', 'fog', 'storm'],
  summer: ['clear', 'cloudy', 'storm', 'rain'],
  autumn: ['cloudy', 'fog', 'rain', 'clear', 'storm'],
  winter: ['snow', 'cloudy', 'fog', 'clear'],
};
