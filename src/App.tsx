import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AssetDirectoryDrawer } from './components/AssetDirectoryDrawer';
import { BottomDomainBar } from './components/BottomDomainBar';
import { CenterHudCard } from './components/CenterHudCard';
import { EnvironmentControls } from './components/EnvironmentControls';
import { MapControls } from './components/MapControls';
import {
  FocusRequest,
  TacticalBattlespaceSvg,
} from './components/TacticalBattlespaceSvg';
import { TopTelemetryBar } from './components/TopTelemetryBar';
import {
  ASSETS_DATA,
  AssetId,
  DOMAIN_FILTERS,
  DomainKey,
  isAssetVisibleInFilter,
  SYSTEM_DEFAULT_TELEMETRY,
  SYSTEM_DEFAULT_TELEMETRY_EN,
} from './data/assetsData';
import {
  EnvironmentState,
  SEASON_ORDER,
  SeasonType,
  TIME_ORDER,
  TimeOfDay,
  WEATHER_BY_SEASON,
  WeatherCondition,
} from './data/environmentConfig';
import {
  defaultLangForCountry,
  detectBrowserGeo,
  fetchVisitorGeo,
  LangCode,
  UI_TEXT,
  VisitorGeo,
} from './data/i18n';

const PULSE_BEAM_IDS = [
  'beam-isl-laser',
  'beam-sat2-drone-strike',
  'beam-sat2-ugv-combat',
  'beam-sat2-ugv-dog',
  'beam-sat2-ugv-sapper',
  'beam-drone-strike',
  'beam-drone-fpv',
  'beam-fpv-sat2',
  'beam-drone-vampire',
  'beam-drone-leleka',
  'beam-drone-kamikaze',
  'beam-swarm-left',
  'beam-swarm-right',
  'beam-swarm-center-1',
  'beam-swarm-center-2',
  'beam-ugv-combat',
  'beam-ugv-logist',
  'beam-ugv-dog',
  'beam-ugv-sapper',
  'beam-rer-station',
  'beam-usv-naval',
  'beam-usv-sat1',
];

interface ViewportMetrics {
  isDesktopFloating: boolean;
  isPhone: boolean;
  isShortHeight: boolean;
}

function getViewportMetrics(): ViewportMetrics {
  if (typeof window === 'undefined') {
    return { isDesktopFloating: true, isPhone: false, isShortHeight: false };
  }
  const w = window.innerWidth;
  const h = window.innerHeight;
  return {
    isDesktopFloating: w >= 1024 && h >= 620,
    isPhone: w < 768,
    isShortHeight: h < 520,
  };
}

function useViewportMetrics(): ViewportMetrics {
  const [metrics, setMetrics] = useState<ViewportMetrics>(getViewportMetrics);

  useEffect(() => {
    let rafId = 0;
    const onResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        setMetrics(getViewportMetrics());
      });
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return metrics;
}

export default function App() {
  const { isDesktopFloating, isPhone, isShortHeight } = useViewportMetrics();

  const initialGeo = useMemo(() => detectBrowserGeo(), []);
  const [visitorGeo, setVisitorGeo] = useState<VisitorGeo>(initialGeo);
  const [lang, setLang] = useState<LangCode>(() =>
    defaultLangForCountry(initialGeo.countryCode)
  );
  const langManualRef = useRef<boolean>(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchVisitorGeo(controller.signal).then((geo) => {
      if (!geo) return;
      setVisitorGeo(geo);
      if (!langManualRef.current) {
        setLang(defaultLangForCountry(geo.countryCode));
      }
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = lang === 'en' ? 'KOLIASA INDUSTRIES' : 'КОЛЯСА ІНДАСТРІС';
  }, [lang]);

  const handleToggleLang = useCallback(() => {
    langManualRef.current = true;
    setLang((prev) => (prev === 'uk' ? 'en' : 'uk'));
  }, []);

  const [activeDomain, setActiveDomain] = useState<DomainKey>('all');
  const [selectedAssetId, setSelectedAssetId] = useState<AssetId | null>(null);
  const [isolatedAssetId, setIsolatedAssetId] = useState<AssetId | null>(null);
  const [liveBin, setLiveBin] = useState<string>(SYSTEM_DEFAULT_TELEMETRY.bin);
  const [pulsingBeamId, setPulsingBeamId] = useState<string | null>(null);
  const [flashInspector, setFlashInspector] = useState<boolean>(false);
  const [hudMinimized, setHudMinimized] = useState<boolean>(false);
  const [collapsePulse, setCollapsePulse] = useState<boolean>(false);
  const [directoryOpen, setDirectoryOpen] = useState<boolean>(false);
  const [mobileTab, setMobileTab] = useState<'map' | 'systems'>('map');

  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [desktopFillMode, setDesktopFillMode] = useState<boolean>(false);
  const [environment, setEnvironment] = useState<EnvironmentState>({
    timeOfDay: 'day',
    weather: 'clear',
    season: 'spring',
    autoCycle: true,
  });

  const cycleStepRef = useRef<number>(0);
  const focusSeqRef = useRef<number>(0);
  const collapseTimersRef = useRef<number[]>([]);
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null);

  const clearCollapseTimers = useCallback(() => {
    collapseTimersRef.current.forEach((id) => window.clearTimeout(id));
    collapseTimersRef.current = [];
  }, []);

  useEffect(() => () => clearCollapseTimers(), [clearCollapseTimers]);

  const triggerAutoCollapseWithCue = useCallback(() => {
    clearCollapseTimers();
    setHudMinimized((currentlyMinimized) => {
      if (currentlyMinimized) return true;
      setCollapsePulse(true);
      const t1 = window.setTimeout(() => {
        setHudMinimized(true);
      }, 280);
      const t2 = window.setTimeout(() => {
        setCollapsePulse(false);
      }, 460);
      collapseTimersRef.current.push(t1, t2);
      return false;
    });
  }, [clearCollapseTimers]);

  const triggerFocus = useCallback((x: number, y: number) => {
    focusSeqRef.current += 1;
    setFocusRequest({ x, y, seq: focusSeqRef.current });
  }, []);

  const selectedAsset = selectedAssetId ? ASSETS_DATA[selectedAssetId] : null;
  const isolatedAsset = isolatedAssetId ? ASSETS_DATA[isolatedAssetId] : null;

  const preserveAspectRatio =
    isDesktopFloating && desktopFillMode ? 'xMidYMid slice' : 'xMidYMid meet';

  const handleSelectAsset = useCallback(
    (assetId: AssetId) => {
      setSelectedAssetId(assetId);
      setFlashInspector(true);
      const info = ASSETS_DATA[assetId];
      if (info && !isolatedAssetId) {
        triggerFocus(info.focusX, info.focusY);
      }
    },
    [isolatedAssetId, triggerFocus]
  );

  const handleIsolateAsset = useCallback(
    (assetId: AssetId) => {
      setIsolatedAssetId(assetId);
      setSelectedAssetId(assetId);
      setFlashInspector(true);
      setZoom(1);
      setPan({ x: 0, y: 0 });
      setDirectoryOpen(false);
      setMobileTab('map');
      triggerAutoCollapseWithCue();
    },
    [triggerAutoCollapseWithCue]
  );

  const handleReturnToAllNodes = useCallback(() => {
    clearCollapseTimers();
    setCollapsePulse(false);
    setIsolatedAssetId(null);
    setSelectedAssetId(null);
    setActiveDomain('all');
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setHudMinimized(false);
    triggerFocus(720, 450);
  }, [clearCollapseTimers, triggerFocus]);

  useEffect(() => {
    if (!flashInspector) return;
    const timer = window.setTimeout(() => setFlashInspector(false), 900);
    return () => window.clearTimeout(timer);
  }, [flashInspector]);

  const handleSelectDomain = useCallback(
    (domainKey: DomainKey) => {
      setIsolatedAssetId(null);
      setActiveDomain(domainKey);
      const meta = DOMAIN_FILTERS.find((d) => d.key === domainKey);

      if (domainKey === 'all' || !meta?.defaultAsset) {
        clearCollapseTimers();
        setCollapsePulse(false);
        setSelectedAssetId(null);
        setHudMinimized(false);
      } else {
        setSelectedAssetId(meta.defaultAsset);
        setFlashInspector(true);
        triggerAutoCollapseWithCue();
      }

      if (meta) {
        triggerFocus(meta.focusX, meta.focusY);
      }
    },
    [clearCollapseTimers, triggerAutoCollapseWithCue, triggerFocus]
  );

  const handleClearSelection = useCallback(() => {
    setSelectedAssetId(null);
  }, []);

  const handleZoomIn = useCallback(() => {
    setZoom((prev) => Math.min(2.8, Number((prev + 0.35).toFixed(2))));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom((prev) => {
      const next = Math.max(1, Number((prev - 0.35).toFixed(2)));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  }, []);

  const handleResetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    if (isolatedAssetId) {
      triggerFocus(720, 405);
    } else if (selectedAssetId) {
      const info = ASSETS_DATA[selectedAssetId];
      triggerFocus(info.focusX, info.focusY);
    } else {
      triggerFocus(720, 450);
    }
  }, [isolatedAssetId, selectedAssetId, triggerFocus]);

  useEffect(() => {
    if (selectedAssetId || isolatedAssetId) return;
    const interval = window.setInterval(() => {
      if (document.hidden) return;
      if (Math.random() > 0.45) {
        const rBin = Math.floor(Math.random() * 256)
          .toString(2)
          .padStart(8, '0');
        setLiveBin(`10110010 01101001 ${rBin} 00110101`);
      }
    }, 1500);
    return () => window.clearInterval(interval);
  }, [isolatedAssetId, selectedAssetId]);

  useEffect(() => {
    if (selectedAssetId || isolatedAssetId) {
      setPulsingBeamId(null);
      return;
    }
    let clearPulseTimer: number | undefined;
    const interval = window.setInterval(() => {
      if (document.hidden) return;
      const randBeam =
        PULSE_BEAM_IDS[Math.floor(Math.random() * PULSE_BEAM_IDS.length)];
      setPulsingBeamId(randBeam);
      clearPulseTimer = window.setTimeout(
        () => setPulsingBeamId(null),
        420 + Math.random() * 520
      );
    }, 1100);

    return () => {
      window.clearInterval(interval);
      if (clearPulseTimer) window.clearTimeout(clearPulseTimer);
    };
  }, [isolatedAssetId, selectedAssetId]);

  useEffect(() => {
    if (!environment.autoCycle) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      cycleStepRef.current += 1;
      const step = cycleStepRef.current;

      setEnvironment((prev) => {
        if (!prev.autoCycle) return prev;
        const nextTimeIdx =
          (TIME_ORDER.indexOf(prev.timeOfDay) + 1) % TIME_ORDER.length;
        const nextTime = TIME_ORDER[nextTimeIdx];
        const wrappedToDay = nextTimeIdx === 0;

        const nextSeason = wrappedToDay
          ? SEASON_ORDER[
              (SEASON_ORDER.indexOf(prev.season) + 1) % SEASON_ORDER.length
            ]
          : prev.season;

        const allowedWeather = WEATHER_BY_SEASON[nextSeason];
        let nextWeather = prev.weather;
        if (!allowedWeather.includes(prev.weather) || step % 2 === 1) {
          const curWeatherIdx = allowedWeather.indexOf(prev.weather);
          const nextWeatherIdx =
            curWeatherIdx === -1 ? 0 : (curWeatherIdx + 1) % allowedWeather.length;
          nextWeather = allowedWeather[nextWeatherIdx];
        }

        return {
          ...prev,
          timeOfDay: nextTime,
          season: nextSeason,
          weather: nextWeather,
        };
      });
    }, 16000);

    return () => window.clearInterval(timer);
  }, [environment.autoCycle]);

  const handleChangeTime = useCallback((timeOfDay: TimeOfDay) => {
    setEnvironment((prev) => ({ ...prev, timeOfDay, autoCycle: false }));
  }, []);

  const handleChangeWeather = useCallback((weather: WeatherCondition) => {
    setEnvironment((prev) => ({ ...prev, weather, autoCycle: false }));
  }, []);

  const handleChangeSeason = useCallback((season: SeasonType) => {
    setEnvironment((prev) => ({ ...prev, season, autoCycle: false }));
  }, []);

  const handleToggleAutoCycle = useCallback(() => {
    setEnvironment((prev) => ({ ...prev, autoCycle: !prev.autoCycle }));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (directoryOpen) {
          setDirectoryOpen(false);
        } else if (isolatedAssetId) {
          handleReturnToAllNodes();
        } else {
          setSelectedAssetId(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [directoryOpen, handleReturnToAllNodes, isolatedAssetId]);

  return (
    <div className="tactical-canvas-bg text-mm14-lightsand relative flex flex-col justify-between items-center h-full w-full overflow-hidden select-none font-mono">
      <div className="absolute inset-0 pixel-matrix-pattern pointer-events-none z-0" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(6,9,6,0.85)_100%)] pointer-events-none z-0" />

      <TopTelemetryBar activeDomain={activeDomain} lang={lang} />

      {isDesktopFloating ? (
        <div className="relative flex-1 min-h-0 w-full flex flex-col z-10">
          <TacticalBattlespaceSvg
            activeDomain={activeDomain}
            selectedAsset={selectedAsset}
            isolatedAssetId={isolatedAssetId}
            lang={lang}
            pulsingBeamId={pulsingBeamId}
            environment={environment}
            zoom={zoom}
            pan={pan}
            preserveAspectRatio={preserveAspectRatio}
            focusRequest={focusRequest}
            onZoomChange={setZoom}
            onPanChange={setPan}
            onSelectAsset={handleSelectAsset}
            onDeselect={handleClearSelection}
          />

          <div className="absolute top-3 right-4 z-50 flex items-center gap-2 pointer-events-none">
            <EnvironmentControls
              environment={environment}
              lang={lang}
              onChangeTime={handleChangeTime}
              onChangeWeather={handleChangeWeather}
              onChangeSeason={handleChangeSeason}
              onToggleAuto={handleToggleAutoCycle}
            />
            <MapControls
              zoom={zoom}
              isFillMode={desktopFillMode}
              lang={lang}
              showFillToggle={true}
              onZoomIn={handleZoomIn}
              onZoomOut={handleZoomOut}
              onResetView={handleResetView}
              onToggleFillMode={() => setDesktopFillMode((prev) => !prev)}
              onOpenDirectory={() => setDirectoryOpen(true)}
            />
          </div>

          <CenterHudCard
            selectedAsset={selectedAsset}
            isolatedAsset={isolatedAsset}
            activeDomain={activeDomain}
            lang={lang}
            liveBin={liveBin}
            flashInspector={flashInspector}
            isMinimized={hudMinimized}
            collapsePulse={collapsePulse}
            onToggleMinimize={() => {
              clearCollapseTimers();
              setCollapsePulse(false);
              setHudMinimized((prev) => !prev);
            }}
            onClearSelection={handleClearSelection}
            onReturnToAllNodes={handleReturnToAllNodes}
          />
        </div>
      ) : (
        <div className="flex-1 min-h-0 w-full flex flex-col relative z-10">
          <MobileTabletLayout
            isPhone={isPhone}
            isShortHeight={isShortHeight}
            mobileTab={mobileTab}
            onChangeMobileTab={setMobileTab}
            activeDomain={activeDomain}
            selectedAsset={selectedAsset}
            isolatedAsset={isolatedAsset}
            lang={lang}
            pulsingBeamId={pulsingBeamId}
            environment={environment}
            liveBin={liveBin}
            flashInspector={flashInspector}
            zoom={zoom}
            pan={pan}
            focusRequest={focusRequest}
            onZoomChange={setZoom}
            onPanChange={setPan}
            onZoomIn={handleZoomIn}
            onZoomOut={handleZoomOut}
            onResetView={handleResetView}
            onOpenDirectory={() => setDirectoryOpen(true)}
            onSelectAsset={handleSelectAsset}
            onFocusAssetOnMap={handleIsolateAsset}
            onClearSelection={handleClearSelection}
            onReturnToAllNodes={handleReturnToAllNodes}
            onChangeTime={handleChangeTime}
            onChangeWeather={handleChangeWeather}
            onChangeSeason={handleChangeSeason}
            onToggleAutoCycle={handleToggleAutoCycle}
          />
        </div>
      )}

      <BottomDomainBar
        activeDomain={activeDomain}
        lang={lang}
        visitorGeo={visitorGeo}
        onSelectDomain={handleSelectDomain}
        onToggleLang={handleToggleLang}
      />

      <AssetDirectoryDrawer
        isOpen={directoryOpen}
        activeDomain={activeDomain}
        selectedAssetId={isolatedAssetId ?? selectedAssetId}
        lang={lang}
        onSelectAsset={handleIsolateAsset}
        onClose={() => setDirectoryOpen(false)}
      />
    </div>
  );
}

interface MobileTabletLayoutProps {
  isPhone: boolean;
  isShortHeight: boolean;
  mobileTab: 'map' | 'systems';
  onChangeMobileTab: (tab: 'map' | 'systems') => void;
  activeDomain: DomainKey;
  selectedAsset: (typeof ASSETS_DATA)[AssetId] | null;
  isolatedAsset: (typeof ASSETS_DATA)[AssetId] | null;
  lang: LangCode;
  pulsingBeamId: string | null;
  environment: EnvironmentState;
  liveBin: string;
  flashInspector: boolean;
  zoom: number;
  pan: { x: number; y: number };
  focusRequest: FocusRequest | null;
  onZoomChange: (next: number) => void;
  onPanChange: (next: { x: number; y: number }) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onOpenDirectory: () => void;
  onSelectAsset: (id: AssetId) => void;
  onFocusAssetOnMap: (id: AssetId) => void;
  onClearSelection: () => void;
  onReturnToAllNodes: () => void;
  onChangeTime: (time: TimeOfDay) => void;
  onChangeWeather: (weather: WeatherCondition) => void;
  onChangeSeason: (season: SeasonType) => void;
  onToggleAutoCycle: () => void;
}

function MobileTabletLayout({
  isPhone,
  isShortHeight,
  mobileTab,
  onChangeMobileTab,
  activeDomain,
  selectedAsset,
  isolatedAsset,
  lang,
  pulsingBeamId,
  environment,
  liveBin,
  flashInspector,
  zoom,
  pan,
  focusRequest,
  onZoomChange,
  onPanChange,
  onZoomIn,
  onZoomOut,
  onResetView,
  onOpenDirectory,
  onSelectAsset,
  onFocusAssetOnMap,
  onClearSelection,
  onReturnToAllNodes,
  onChangeTime,
  onChangeWeather,
  onChangeSeason,
  onToggleAutoCycle,
}: MobileTabletLayoutProps) {
  const [packetExpanded, setPacketExpanded] = useState(false);
  const t = UI_TEXT[lang];
  const sysDefault =
    lang === 'en' ? SYSTEM_DEFAULT_TELEMETRY_EN : SYSTEM_DEFAULT_TELEMETRY;

  const badgeLabel = selectedAsset
    ? lang === 'en'
      ? selectedAsset.domainEn
      : selectedAsset.domain
    : sysDefault.badge;
  const badgeClass = selectedAsset
    ? selectedAsset.badgeClass
    : sysDefault.badgeClass;
  const protoLabel = selectedAsset ? selectedAsset.proto : sysDefault.proto;
  const crcLabel = selectedAsset ? selectedAsset.crc : sysDefault.crc;
  const hexLabel = selectedAsset ? selectedAsset.hex : sysDefault.hex;
  const binLabel = selectedAsset ? selectedAsset.bin : liveBin;
  const bitrateLabel = selectedAsset
    ? selectedAsset.bitrate
    : sysDefault.bitrate;

  const selectedName = selectedAsset
    ? lang === 'en'
      ? selectedAsset.nameEn
      : selectedAsset.name
    : '';
  const selectedDesc = selectedAsset
    ? lang === 'en'
      ? selectedAsset.descEn
      : selectedAsset.desc
    : '';
  const detailDescription = selectedAsset
    ? selectedDesc
    : activeDomain === 'all'
      ? sysDefault.allDomainDetailText
      : sysDefault.detailText;

  const isolatedSpecs = isolatedAsset
    ? lang === 'en'
      ? isolatedAsset.specsEn
      : isolatedAsset.specs
    : null;

  const filteredSystems = Object.values(ASSETS_DATA).filter((asset) =>
    isAssetVisibleInFilter(asset.id, activeDomain, null)
  );

  return (
    <>
      <section className="w-full z-50 px-2.5 sm:px-4 py-1.5 bg-[#090D08]/95 border-b border-mm14-khaki/30 shrink-0 space-y-1.5">
        {!isShortHeight && (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h1 className="font-chakra font-black tracking-tight text-[#FAF6EC] uppercase leading-none text-sm sm:text-base truncate">
                {t.brandTitle}
              </h1>
              <p className="font-grotesk font-semibold text-[9px] sm:text-[10px] tracking-wider text-mm14-lightsand/90 uppercase mt-0.5 truncate">
                {t.slogan1} <span className="text-mm14-beacon">●</span> {t.slogan2}{' '}
                <span className="text-mm14-beacon">●</span> {t.slogan3}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0 text-[9.5px] sm:text-[10px] font-mono tabular-nums">
              <span className="hidden sm:inline text-mm14-sand">
                {t.bitrateLabel}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-[#121810] border border-mm14-beacon/40 text-mm14-beacon font-bold">
                {bitrateLabel}
              </span>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
          {isPhone ? (
            <div className="flex items-center gap-1 bg-[#11160F] p-0.5 rounded border border-mm14-khaki/40">
              <button
                type="button"
                onClick={() => onChangeMobileTab('map')}
                className={`px-2.5 py-1 rounded-sm text-[10px] font-chakra font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  mobileTab === 'map'
                    ? 'bg-mm14-olive text-white shadow-sm'
                    : 'text-mm14-sand hover:text-white'
                }`}
              >
                {t.tabMap}
              </button>
              <button
                type="button"
                onClick={() => onChangeMobileTab('systems')}
                className={`px-2.5 py-1 rounded-sm text-[10px] font-chakra font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  mobileTab === 'systems'
                    ? 'bg-mm14-olive text-white shadow-sm'
                    : 'text-mm14-sand hover:text-white'
                }`}
              >
                {t.tabSystems} ({filteredSystems.length})
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-[10px] font-mono text-mm14-sand">
              {isShortHeight && (
                <span className="font-chakra font-bold text-[#FAF6EC] tracking-wide mr-1">
                  {t.brandTitle}
                </span>
              )}
              <span className="text-mm14-beacon">●</span>
              <span className="truncate">{t.mobileSubtitle}</span>
            </div>
          )}

          {(!isPhone || mobileTab === 'map') && (
            <div className="flex items-center gap-1.5 shrink-0">
              <EnvironmentControls
                environment={environment}
                lang={lang}
                compact={true}
                onChangeTime={onChangeTime}
                onChangeWeather={onChangeWeather}
                onChangeSeason={onChangeSeason}
                onToggleAuto={onToggleAutoCycle}
              />
              <MapControls
                zoom={zoom}
                isFillMode={false}
                lang={lang}
                showFillToggle={false}
                showDirectoryButton={!isPhone}
                compact={true}
                onZoomIn={onZoomIn}
                onZoomOut={onZoomOut}
                onResetView={onResetView}
                onOpenDirectory={onOpenDirectory}
              />
            </div>
          )}
        </div>
      </section>

      {isPhone && mobileTab === 'systems' ? (
        <div className="flex-1 min-h-0 w-full overflow-y-auto px-2.5 py-2.5 space-y-2">
          {filteredSystems.map((asset) => {
            const isSelected = (isolatedAsset?.id ?? selectedAsset?.id) === asset.id;
            const assetName = lang === 'en' ? asset.nameEn : asset.name;
            const assetDomain = lang === 'en' ? asset.domainEn : asset.domain;
            const assetDesc = lang === 'en' ? asset.descEn : asset.desc;
            return (
              <article
                key={asset.id}
                onClick={() => onFocusAssetOnMap(asset.id)}
                className={`p-3 rounded border transition-colors cursor-pointer space-y-2 ${
                  isSelected
                    ? 'bg-[#162014] border-mm14-beacon shadow-[0_0_12px_rgba(130,201,116,0.2)]'
                    : 'bg-[#0E130D] border-mm14-khaki/40 hover:border-mm14-khaki'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <span
                      className={`inline-block px-1.5 py-0.5 rounded text-[8px] text-white font-chakra font-bold whitespace-nowrap ${asset.badgeClass}`}
                    >
                      {assetDomain}
                    </span>
                    <h2 className="font-chakra font-bold text-xs text-[#FAF6EC] leading-snug">
                      {assetName}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onFocusAssetOnMap(asset.id);
                    }}
                    className="px-2 py-1 rounded bg-[#1A2216] hover:bg-mm14-olive text-mm14-beacon border border-mm14-khaki/50 text-[9px] font-chakra font-bold flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[12px]">
                      my_location
                    </span>
                    <span>{t.onMapBtn}</span>
                  </button>
                </div>

                <p className="text-[10.5px] font-grotesk text-mm14-lightsand/90 leading-relaxed">
                  {assetDesc}
                </p>

                <div className="pt-1.5 border-t border-mm14-khaki/25 flex flex-wrap items-center justify-between gap-2 text-[9px] font-mono tabular-nums text-mm14-sand">
                  <span>{asset.proto}</span>
                  <span className="text-mm14-beacon font-bold">
                    {asset.bitrate}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="relative flex-1 min-h-0 w-full flex flex-col">
          <TacticalBattlespaceSvg
            activeDomain={activeDomain}
            selectedAsset={selectedAsset}
            isolatedAssetId={isolatedAsset?.id ?? null}
            lang={lang}
            pulsingBeamId={pulsingBeamId}
            environment={environment}
            zoom={zoom}
            pan={pan}
            preserveAspectRatio="xMidYMid meet"
            focusRequest={focusRequest}
            onZoomChange={onZoomChange}
            onPanChange={onPanChange}
            onSelectAsset={onSelectAsset}
            onDeselect={onClearSelection}
          />
        </div>
      )}

      {(!isPhone || mobileTab === 'map') && (
        <section className="w-full z-20 px-2.5 sm:px-4 py-1.5 bg-[#090D08]/95 border-t border-mm14-khaki/40 shrink-0 space-y-1.5">
          {isolatedAsset && isolatedSpecs ? (
            <div className="p-2 bg-[#0E150C] border border-mm14-beacon/70 rounded space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className={`px-1.5 py-0.5 rounded text-[8px] text-white font-chakra font-bold shrink-0 whitespace-nowrap ${isolatedAsset.badgeClass}`}
                  >
                    {lang === 'en'
                      ? isolatedAsset.domainEn
                      : isolatedAsset.domain}
                  </span>
                  <span className="font-chakra font-bold text-xs text-[#FAF6EC] truncate">
                    {lang === 'en' ? isolatedAsset.nameEn : isolatedAsset.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onReturnToAllNodes}
                  className="px-2 py-0.5 rounded bg-mm14-olive/80 hover:bg-mm14-olive border border-mm14-beacon/60 text-white text-[9px] font-chakra font-bold cursor-pointer whitespace-nowrap shrink-0"
                >
                  {t.backToAllNodes}
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 text-[8.5px] font-mono">
                <div className="px-1.5 py-0.5 rounded bg-[#141C11] border border-mm14-khaki/30 truncate">
                  <span className="text-mm14-sand">{t.specLabels.role}: </span>
                  <strong className="text-[#FAF6EC]">{isolatedSpecs.role}</strong>
                </div>
                <div className="px-1.5 py-0.5 rounded bg-[#141C11] border border-mm14-khaki/30 truncate">
                  <span className="text-mm14-sand">{t.specLabels.speed}: </span>
                  <strong className="text-mm14-beacon">{isolatedSpecs.speed}</strong>
                </div>
                <div className="px-1.5 py-0.5 rounded bg-[#141C11] border border-mm14-khaki/30 truncate">
                  <span className="text-mm14-sand">{t.specLabels.range}: </span>
                  <strong className="text-mm14-radar">{isolatedSpecs.range}</strong>
                </div>
                <div className="px-1.5 py-0.5 rounded bg-[#141C11] border border-mm14-khaki/30 truncate">
                  <span className="text-mm14-sand">{t.specLabels.link}: </span>
                  <strong className="text-mm14-amber">{isolatedSpecs.link}</strong>
                </div>
              </div>
            </div>
          ) : (
            <div
              className={`px-2.5 py-1 bg-[#121810] border rounded flex items-center justify-between gap-2 transition-colors ${
                flashInspector ? 'border-mm14-beacon' : 'border-mm14-khaki/70'
              }`}
            >
              <div
                className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer"
                onClick={() => setPacketExpanded((prev) => !prev)}
              >
                <span
                  className={`px-1.5 py-0.5 rounded text-[8px] text-white font-chakra font-bold shrink-0 whitespace-nowrap ${badgeClass}`}
                >
                  {badgeLabel}
                </span>
                <div className="min-w-0 text-[10px] sm:text-[11px] font-mono">
                  {selectedAsset ? (
                    <p className="truncate text-mm14-lightsand">
                      <strong className="text-white">{selectedName}:</strong>{' '}
                      {selectedDesc}
                    </p>
                  ) : (
                    <p className="truncate text-mm14-lightsand">
                      {detailDescription}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {selectedAsset && (
                  <button
                    type="button"
                    onClick={onClearSelection}
                    className="px-1.5 py-1 rounded bg-[#1A2216] hover:bg-mm14-olive text-mm14-sand hover:text-white border border-mm14-khaki/50 text-[9px] font-mono cursor-pointer whitespace-nowrap"
                  >
                    {t.resetSelection}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPacketExpanded((prev) => !prev)}
                  className="px-1.5 py-1 rounded bg-[#141A11] hover:bg-mm14-olive text-mm14-beacon border border-mm14-khaki/40 flex items-center gap-0.5 text-[9px] font-mono cursor-pointer whitespace-nowrap"
                  aria-expanded={packetExpanded}
                  title={t.dumpDetails}
                >
                  <span>{t.dumpButton}</span>
                  <span className="material-symbols-outlined text-[13px] leading-none">
                    {packetExpanded ? 'expand_more' : 'expand_less'}
                  </span>
                </button>
              </div>
            </div>
          )}

          {packetExpanded && !isolatedAsset && (
            <div className="p-2 bg-[#0B0F0A] border border-mm14-khaki/40 rounded font-mono text-[9px] space-y-1 tabular-nums">
              {selectedAsset && (
                <p className="text-mm14-lightsand/95 leading-snug pb-1 border-b border-mm14-khaki/25">
                  {selectedDesc}
                </p>
              )}
              <div className="flex flex-wrap justify-between gap-x-3 gap-y-0.5 text-mm14-sand">
                <span>
                  {t.protoShort} <strong className="text-white">{protoLabel}</strong>
                </span>
                <span className="text-mm14-radar">
                  CRC32: <strong className="text-white">{crcLabel}</strong>
                </span>
                <span className="text-mm14-amber">
                  ENC: <strong className="text-white">AES-256-GCM</strong>
                </span>
              </div>
              <div className="truncate text-mm14-radar">
                <span className="text-mm14-sand font-bold">HEX: </span>
                {hexLabel}
              </div>
              <div className="truncate text-mm14-beacon">
                <span className="text-mm14-sand font-bold">BIN: </span>
                {binLabel}
              </div>
            </div>
          )}
        </section>
      )}
    </>
  );
}
