import React from 'react';
import {
  DomainKey,
  SYSTEM_DEFAULT_TELEMETRY,
  SYSTEM_DEFAULT_TELEMETRY_EN,
  TacticalAssetInfo,
} from '../data/assetsData';
import { LangCode, UI_TEXT } from '../data/i18n';

interface CenterHudCardProps {
  selectedAsset: TacticalAssetInfo | null;
  isolatedAsset: TacticalAssetInfo | null;
  activeDomain: DomainKey;
  lang: LangCode;
  liveBin: string;
  flashInspector: boolean;
  isMinimized: boolean;
  collapsePulse: boolean;
  onToggleMinimize: () => void;
  onClearSelection: () => void;
  onReturnToAllNodes: () => void;
}

export const CenterHudCard: React.FC<CenterHudCardProps> = ({
  selectedAsset,
  isolatedAsset,
  activeDomain,
  lang,
  liveBin,
  flashInspector,
  isMinimized,
  collapsePulse,
  onToggleMinimize,
  onClearSelection,
  onReturnToAllNodes,
}) => {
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
    : null;
  const selectedDesc = selectedAsset
    ? lang === 'en'
      ? selectedAsset.descEn
      : selectedAsset.desc
    : null;

  const detailDescription = selectedDesc
    ? selectedDesc
    : activeDomain === 'all'
      ? sysDefault.allDomainDetailText
      : sysDefault.detailText;

  if (isolatedAsset) {
    const isoName = lang === 'en' ? isolatedAsset.nameEn : isolatedAsset.name;
    const isoDesc = lang === 'en' ? isolatedAsset.descEn : isolatedAsset.desc;
    const isoDomain =
      lang === 'en' ? isolatedAsset.domainEn : isolatedAsset.domain;
    const isoSpecs =
      lang === 'en' ? isolatedAsset.specsEn : isolatedAsset.specs;

    return (
      <>
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
          <button
            type="button"
            onClick={onReturnToAllNodes}
            className="flex items-center gap-2.5 px-3.5 py-1.5 rounded bg-[#090D08]/95 border border-mm14-beacon/70 hover:bg-mm14-olive text-mm14-lightsand hover:text-white shadow-[0_0_24px_rgba(0,0,0,0.9)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="px-1.5 py-0.5 rounded bg-mm14-beacon/20 border border-mm14-beacon/60 text-mm14-beacon text-[9px] font-mono font-bold">
              {t.isolatedBadge}
            </span>
            <span className="font-chakra font-bold tracking-wider text-xs text-[#FAF6EC] uppercase">
              {isoName}
            </span>
            <span className="text-mm14-khaki">|</span>
            <span className="text-[10px] font-chakra font-bold text-mm14-radar">
              {t.backToAllNodes}
            </span>
          </button>
        </div>

        <aside className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[92%] max-w-2xl z-20 pointer-events-auto">
          <div className="px-4 py-3 rounded bg-[#090D08]/96 border border-mm14-khaki/70 shadow-[0_0_36px_rgba(0,0,0,0.95)] space-y-2 text-left">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-mm14-khaki/30 pb-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`px-1.5 py-0.5 rounded text-[8.5px] text-white font-chakra font-bold whitespace-nowrap ${isolatedAsset.badgeClass}`}
                >
                  {isoDomain}
                </span>
                <h2 className="font-chakra font-bold text-xs sm:text-sm text-[#FAF6EC] truncate">
                  {isoName}
                </h2>
              </div>
              <button
                type="button"
                onClick={onReturnToAllNodes}
                className="px-2.5 py-1 rounded bg-[#1A2216] hover:bg-mm14-olive text-mm14-beacon hover:text-white border border-mm14-beacon/50 text-[9.5px] font-chakra font-bold cursor-pointer whitespace-nowrap transition-colors"
              >
                {t.backToAllNodes}
              </button>
            </div>

            <p className="text-[11px] font-grotesk text-mm14-lightsand/95 leading-snug">
              {isoDesc}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1 text-[9.5px] font-mono">
              <div className="p-1.5 rounded bg-[#111610] border border-mm14-khaki/25">
                <div className="text-[8px] text-mm14-sand uppercase">
                  {t.specLabels.role}
                </div>
                <div className="text-white font-semibold truncate" title={isoSpecs.role}>
                  {isoSpecs.role}
                </div>
              </div>
              <div className="p-1.5 rounded bg-[#111610] border border-mm14-khaki/25">
                <div className="text-[8px] text-mm14-sand uppercase">
                  {t.specLabels.speed}
                </div>
                <div className="text-mm14-amber font-semibold truncate" title={isoSpecs.speed}>
                  {isoSpecs.speed}
                </div>
              </div>
              <div className="p-1.5 rounded bg-[#111610] border border-mm14-khaki/25">
                <div className="text-[8px] text-mm14-sand uppercase">
                  {t.specLabels.range}
                </div>
                <div className="text-mm14-radar font-semibold truncate" title={isoSpecs.range}>
                  {isoSpecs.range}
                </div>
              </div>
              <div className="p-1.5 rounded bg-[#111610] border border-mm14-khaki/25">
                <div className="text-[8px] text-mm14-sand uppercase">
                  {t.specLabels.link}
                </div>
                <div className="text-mm14-beacon font-semibold truncate" title={isoSpecs.link}>
                  {isoSpecs.link}
                </div>
              </div>
            </div>
          </div>
        </aside>
      </>
    );
  }

  if (isMinimized) {
    return (
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
        <button
          type="button"
          onClick={onToggleMinimize}
          className={`flex items-center gap-2.5 px-4 py-1.5 rounded bg-[#090D08]/95 border text-mm14-lightsand shadow-[0_0_24px_rgba(0,0,0,0.85)] transition-colors cursor-pointer whitespace-nowrap ${
            collapsePulse
              ? 'border-mm14-beacon bg-mm14-olive/80 text-white'
              : 'border-mm14-khaki/70 hover:border-mm14-beacon'
          }`}
          title={t.expandPanel}
        >
          <span className="font-chakra font-bold tracking-wider text-xs text-[#FAF6EC] uppercase">
            {t.brandTitle}
          </span>
          <span className="text-mm14-khaki">|</span>
          <span className="text-[10px] font-mono text-mm14-beacon tabular-nums">
            {selectedName || bitrateLabel}
          </span>
          <span className="material-symbols-outlined text-[15px] text-mm14-sand">
            expand_more
          </span>
        </button>
      </div>
    );
  }

  return (
    <main className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center text-center px-4 max-w-3xl xl:max-w-4xl mx-auto w-full pointer-events-none z-20">
      <div className="relative w-full max-w-xl xl:max-w-2xl px-5 py-3.5 xl:px-7 xl:py-4.5 rounded bg-[#090D08]/95 border border-mm14-khaki/65 shadow-[0_0_50px_rgba(0,0,0,0.92)] pointer-events-auto">
        <div className="absolute -top-3 left-4 flex space-x-1.5 pointer-events-none">
          <span className="px-2 py-0.5 text-[9px] uppercase tracking-widest font-mono bg-mm14-olive text-mm14-lightsand border border-mm14-khaki shadow-sm font-bold whitespace-nowrap">
            UKR DEFENSE TECH
          </span>
          <span className="px-1.5 py-0.5 text-[9px] font-mono bg-[#2B271D] text-mm14-sand border border-[#524C3B] whitespace-nowrap">
            MIL-SPEC // SAT-INTEGRATED
          </span>
        </div>

        <div className="absolute -top-3 right-4 flex items-center gap-2 pointer-events-auto">
          <span className="font-mono text-[9px] text-mm14-sand pointer-events-none bg-[#090D08] px-1.5 py-0.5 rounded border border-mm14-khaki/30">
            {t.gpsLabel}
          </span>
          <button
            type="button"
            onClick={onToggleMinimize}
            className={`px-1.5 py-0.5 rounded bg-[#141A11] hover:bg-mm14-olive border border-mm14-khaki/60 text-mm14-sand hover:text-white transition-colors flex items-center justify-center cursor-pointer ${
              collapsePulse ? 'collapse-btn-cue' : ''
            }`}
            title={t.collapsePanel}
            aria-label={t.collapsePanel}
          >
            <span className="material-symbols-outlined text-[13px] leading-none">
              expand_less
            </span>
          </button>
        </div>

        <div className="tactical-corner top-0 left-0 border-t-2 border-l-2" />
        <div className="tactical-corner top-0 right-0 border-t-2 border-r-2" />
        <div className="tactical-corner bottom-0 left-0 border-b-2 border-l-2" />
        <div className="tactical-corner bottom-0 right-0 border-b-2 border-r-2" />

        <div className="relative inline-block mt-0.5 mb-0.5">
          <h1
            className="font-chakra font-black tracking-normal text-[#FAF6EC] uppercase leading-[0.92] drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]"
            style={{ fontSize: 'clamp(1.75rem, 3.3vw, 3.15rem)' }}
          >
            {t.brandTitle}
          </h1>
          <div className="w-full h-[2px] mt-1 bg-gradient-to-r from-transparent via-mm14-sand to-transparent opacity-90" />
          <div className="w-2/3 mx-auto h-[1px] mt-0.5 bg-gradient-to-r from-transparent via-mm14-beacon to-transparent opacity-70" />
        </div>

        <p
          className="font-grotesk font-bold tracking-widest text-mm14-lightsand uppercase mt-1 drop-shadow-md text-center"
          style={{ fontSize: 'clamp(0.8rem, 1.3vw, 1.05rem)' }}
        >
          <span className="text-white">{t.slogan1}</span>
          <span className="text-mm14-beacon mx-2.5">●</span>
          <span className="text-white">{t.slogan2}</span>
          <span className="text-mm14-beacon mx-2.5">●</span>
          <span className="text-white">{t.slogan3}</span>
        </p>

        <div className="mt-2 pt-1.5 border-t border-mm14-khaki/35 flex flex-wrap justify-center items-center gap-x-3.5 gap-y-1 text-[9px] xl:text-[9.5px] font-mono text-mm14-sand">
          <div className="flex items-center space-x-1">
            <span className="w-1.5 h-1.5 rounded-sm bg-mm14-beacon" />
            <span>{t.tagSatLink}</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="w-1.5 h-1.5 rounded-sm bg-mm14-radar" />
            <span>{t.tagAiSwarm}</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="w-1.5 h-1.5 rounded-sm bg-mm14-coyote" />
            <span>{t.tagUgv}</span>
          </div>
          <div className="flex items-center space-x-1 text-mm14-beacon font-bold tabular-nums">
            <span>{t.bitrateLabel}</span>
            <span className="text-white" id="live-bitrate-val">
              {bitrateLabel}
            </span>
          </div>
        </div>

        <div
          className={`mt-2 px-3 py-1.5 bg-[#121810] border text-mm14-lightsand text-[10.5px] xl:text-[11px] font-mono rounded flex items-center justify-between transition-colors duration-300 ${
            flashInspector
              ? 'border-mm14-beacon shadow-[0_0_12px_rgba(130,201,116,0.3)]'
              : 'border-mm14-khaki'
          }`}
          id="unit-detail-box"
        >
          <div className="flex items-center space-x-2 text-left min-w-0 mr-2">
            <span
              className={`px-1.5 py-0.5 rounded text-[8px] text-white font-chakra font-bold shrink-0 whitespace-nowrap ${badgeClass}`}
              id="unit-badge"
            >
              {badgeLabel}
            </span>
            <span
              className="text-mm14-lightsand font-medium truncate"
              id="unit-detail-text"
            >
              {selectedName ? (
                <>
                  <strong className="text-white">{selectedName}:</strong>{' '}
                  {selectedDesc}
                </>
              ) : (
                detailDescription
              )}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {selectedAsset && (
              <button
                type="button"
                onClick={onClearSelection}
                className="px-1.5 py-0.5 rounded bg-[#1A2216] hover:bg-mm14-olive text-mm14-sand hover:text-white border border-mm14-khaki/50 text-[9px] font-mono transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.resetSelection}
              </button>
            )}
            <span className="material-symbols-outlined text-[14px] text-mm14-beacon shrink-0">
              sensors
            </span>
          </div>
        </div>

        <div className="mt-1.5 p-2 bg-[#0B0F0A] border border-mm14-khaki/50 rounded font-mono text-left flex flex-col justify-between">
          <div className="flex flex-wrap justify-between items-center gap-1 text-[8.5px] border-b border-mm14-khaki/25 pb-1 text-mm14-sand">
            <div className="flex items-center space-x-1.5">
              <span className="text-mm14-beacon font-bold">
                ● {t.telemetryTitle}
              </span>
              <span className="text-white" id="packet-proto-label">
                {protoLabel}
              </span>
            </div>
            <div className="flex items-center space-x-2 text-[8px] tabular-nums">
              <span className="text-mm14-radar">
                CRC32:{' '}
                <strong className="text-white" id="packet-crc">
                  {crcLabel}
                </strong>
              </span>
              <span className="text-mm14-amber">
                ENC: <strong className="text-white">AES-256-GCM</strong>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5 pt-1 text-[8.5px] tabular-nums">
            <div className="truncate text-mm14-lightsand/90">
              <span className="text-mm14-sand font-bold">HEX: </span>
              <span className="text-mm14-radar font-mono" id="packet-hex">
                {hexLabel}
              </span>
            </div>
            <div className="truncate text-mm14-lightsand/90 text-right">
              <span className="text-mm14-sand font-bold">BIN: </span>
              <span
                className="text-mm14-beacon font-mono tracking-tighter"
                id="packet-bin"
              >
                {binLabel}
              </span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
