import React, { useEffect, useRef, useState } from 'react';
import {
  EnvironmentState,
  SEASON_PALETTES,
  SeasonType,
  TIME_PALETTES,
  TimeOfDay,
  WEATHER_META,
  WeatherCondition,
} from '../data/environmentConfig';
import { LangCode, UI_TEXT } from '../data/i18n';

interface EnvironmentControlsProps {
  environment: EnvironmentState;
  lang: LangCode;
  compact?: boolean;
  onChangeTime: (time: TimeOfDay) => void;
  onChangeWeather: (weather: WeatherCondition) => void;
  onChangeSeason: (season: SeasonType) => void;
  onToggleAuto: () => void;
}

const TIME_LIST: TimeOfDay[] = ['dawn', 'day', 'dusk', 'night'];
const WEATHER_LIST: WeatherCondition[] = [
  'clear',
  'cloudy',
  'rain',
  'fog',
  'storm',
  'snow',
];
const SEASON_LIST: SeasonType[] = ['spring', 'summer', 'autumn', 'winter'];

export const EnvironmentControls: React.FC<EnvironmentControlsProps> = ({
  environment,
  lang,
  compact = false,
  onChangeTime,
  onChangeWeather,
  onChangeSeason,
  onToggleAuto,
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const t = UI_TEXT[lang];

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('pointerdown', handleOutside);
    return () => window.removeEventListener('pointerdown', handleOutside);
  }, [open]);

  const tMeta = TIME_PALETTES[environment.timeOfDay];
  const wMeta = WEATHER_META[environment.weather];
  const sMeta = SEASON_PALETTES[environment.season];

  return (
    <div ref={rootRef} className="relative pointer-events-auto z-[70]">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        title={t.envTooltip}
        className={`flex items-center gap-1.5 rounded border transition-colors cursor-pointer whitespace-nowrap ${
          open
            ? 'bg-mm14-olive text-white border-mm14-beacon shadow-[0_0_12px_rgba(130,201,116,0.3)]'
            : 'bg-[#090D08]/95 hover:bg-[#141A11] text-mm14-lightsand border-mm14-khaki/50 shadow-lg'
        } ${compact ? 'px-2 h-7 sm:h-6 text-[9px]' : 'px-2.5 py-1.5 text-[9.5px] sm:text-[10px]'}`}
      >
        <span className="material-symbols-outlined text-[13px] text-mm14-amber">
          {tMeta.icon}
        </span>
        <span className="font-chakra font-bold">
          {lang === 'en' ? tMeta.shortLabelEn : tMeta.shortLabel}
        </span>
        <span className="text-mm14-khaki/70">•</span>
        <span className="material-symbols-outlined text-[13px] text-mm14-radar">
          {wMeta.icon}
        </span>
        <span className="hidden sm:inline font-mono text-[9px] text-mm14-sand">
          {lang === 'en' ? wMeta.shortLabelEn : wMeta.shortLabel} /{' '}
          {lang === 'en' ? sMeta.shortLabelEn : sMeta.shortLabel}
        </span>
        {environment.autoCycle && (
          <span className="px-1 py-0.2 rounded bg-mm14-beacon/20 border border-mm14-beacon/50 text-mm14-beacon font-mono text-[8px] font-bold">
            {t.autoShort}
          </span>
        )}
      </button>

      {open && (
        <div
          className="absolute right-0 mt-1.5 w-[278px] sm:w-[310px] p-3 rounded bg-[#0A0E09]/98 border border-mm14-khaki/75 shadow-[0_14px_40px_rgba(0,0,0,0.95)] z-[80] space-y-2.5 text-left"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-mm14-khaki/30">
            <span className="font-chakra font-bold text-[10px] tracking-wider text-[#FAF6EC] uppercase">
              {t.envPanelTitle}
            </span>
            <button
              type="button"
              onClick={onToggleAuto}
              className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                environment.autoCycle
                  ? 'bg-mm14-beacon/20 border-mm14-beacon text-mm14-beacon'
                  : 'bg-[#141A11] border-mm14-khaki/40 text-mm14-sand hover:text-white'
              }`}
            >
              {environment.autoCycle ? t.autoOn : t.autoOff}
            </button>
          </div>

          <div className="space-y-1">
            <div className="text-[8.5px] font-mono text-mm14-sand uppercase tracking-wider">
              {t.timeOfDayLabel}
            </div>
            <div className="grid grid-cols-4 gap-1">
              {TIME_LIST.map((timeKey) => {
                const item = TIME_PALETTES[timeKey];
                const active = environment.timeOfDay === timeKey;
                return (
                  <button
                    key={timeKey}
                    type="button"
                    onClick={() => onChangeTime(timeKey)}
                    className={`px-1.5 py-1 rounded border text-[9px] font-chakra font-bold flex flex-col items-center gap-0.5 transition-colors cursor-pointer ${
                      active
                        ? 'bg-mm14-olive border-mm14-beacon text-white'
                        : 'bg-[#121710] border-mm14-khaki/35 text-mm14-sand hover:text-white hover:border-mm14-khaki'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[13px]">
                      {item.icon}
                    </span>
                    <span>{lang === 'en' ? item.labelEn : item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-[8.5px] font-mono text-mm14-sand uppercase tracking-wider">
              {t.weatherLabel}
            </div>
            <div className="grid grid-cols-3 gap-1">
              {WEATHER_LIST.map((wKey) => {
                const item = WEATHER_META[wKey];
                const active = environment.weather === wKey;
                return (
                  <button
                    key={wKey}
                    type="button"
                    onClick={() => onChangeWeather(wKey)}
                    className={`px-1.5 py-1 rounded border text-[9px] font-chakra font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#163B4D] border-mm14-radar text-white'
                        : 'bg-[#121710] border-mm14-khaki/35 text-mm14-sand hover:text-white hover:border-mm14-khaki'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[12px]">
                      {item.icon}
                    </span>
                    <span>{lang === 'en' ? item.labelEn : item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-[8.5px] font-mono text-mm14-sand uppercase tracking-wider">
              {t.seasonLabel}
            </div>
            <div className="grid grid-cols-4 gap-1">
              {SEASON_LIST.map((sKey) => {
                const item = SEASON_PALETTES[sKey];
                const active = environment.season === sKey;
                return (
                  <button
                    key={sKey}
                    type="button"
                    onClick={() => onChangeSeason(sKey)}
                    className={`px-1.5 py-1 rounded border text-[9px] font-chakra font-bold flex flex-col items-center gap-0.5 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#4A3B21] border-mm14-amber text-white'
                        : 'bg-[#121710] border-mm14-khaki/35 text-mm14-sand hover:text-white hover:border-mm14-khaki'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[13px]">
                      {item.icon}
                    </span>
                    <span>{lang === 'en' ? item.labelEn : item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
