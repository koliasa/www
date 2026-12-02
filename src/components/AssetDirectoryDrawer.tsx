import React from 'react';
import { ASSETS_DATA, AssetId, DomainKey } from '../data/assetsData';
import { LangCode, UI_TEXT } from '../data/i18n';

interface AssetDirectoryDrawerProps {
  isOpen: boolean;
  activeDomain: DomainKey;
  selectedAssetId: AssetId | null;
  lang: LangCode;
  onSelectAsset: (id: AssetId) => void;
  onClose: () => void;
}

const DOMAIN_ORDER: { key: Exclude<DomainKey, 'all'>; titleUk: string; titleEn: string }[] = [
  { key: 'space', titleUk: 'КОСМІЧНІ СИЛИ (КС)', titleEn: 'SPACE DOMAIN (SAT)' },
  { key: 'air', titleUk: 'ПОВІТРЯ (БпАК)', titleEn: 'AIR DOMAIN (UAS)' },
  { key: 'ground', titleUk: 'СУХОДІЛ (НРК)', titleEn: 'GROUND DOMAIN (UGV)' },
  { key: 'ew', titleUk: 'РЕБ / РЕР', titleEn: 'EW / SIGINT' },
  { key: 'water', titleUk: 'ВОДА (БЕК)', titleEn: 'MARITIME (USV)' },
];

export const AssetDirectoryDrawer: React.FC<AssetDirectoryDrawerProps> = ({
  isOpen,
  activeDomain,
  selectedAssetId,
  lang,
  onSelectAsset,
  onClose,
}) => {
  if (!isOpen) return null;

  const t = UI_TEXT[lang];
  const allAssets = Object.values(ASSETS_DATA);
  const visibleGroups =
    activeDomain === 'all'
      ? DOMAIN_ORDER
      : DOMAIN_ORDER.filter((g) => g.key === activeDomain);

  return (
    <div
      className="fixed inset-0 z-[75] flex items-end sm:items-center justify-center sm:justify-end bg-black/70 pointer-events-auto"
      onClick={onClose}
    >
      <aside
        className="w-full sm:w-[375px] max-h-[75dvh] sm:max-h-[calc(100dvh-6rem)] sm:mr-4 flex flex-col rounded-t-lg sm:rounded border border-mm14-khaki/70 bg-[#0A0F09] shadow-[0_0_40px_rgba(0,0,0,0.95)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        aria-label={t.registryTitle}
      >
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-mm14-khaki/40 bg-[#121810]">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px] text-mm14-beacon">
              radar
            </span>
            <h2 className="font-chakra font-bold text-xs tracking-wider text-[#FAF6EC] uppercase">
              {t.registryTitle} ({allAssets.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-2 py-1 rounded bg-[#1A2216] hover:bg-mm14-olive text-mm14-sand hover:text-white border border-mm14-khaki/50 text-[10px] font-mono cursor-pointer whitespace-nowrap"
          >
            {t.closeBtn}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {visibleGroups.map((group) => {
            const items = allAssets.filter((a) => a.domainGroup === group.key);
            if (items.length === 0) return null;
            return (
              <div key={group.key} className="space-y-1.5">
                <div className="text-[9px] font-mono font-bold tracking-widest text-mm14-coyote px-1">
                  {lang === 'en' ? group.titleEn : group.titleUk}
                </div>
                <div className="space-y-1">
                  {items.map((asset) => {
                    const isSelected = selectedAssetId === asset.id;
                    const displayName = lang === 'en' ? asset.nameEn : asset.name;
                    const specs = lang === 'en' ? asset.specsEn : asset.specs;
                    return (
                      <button
                        key={asset.id}
                        type="button"
                        onClick={() => {
                          onSelectAsset(asset.id);
                          onClose();
                        }}
                        className={`w-full text-left px-2.5 py-2 rounded border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                          isSelected
                            ? 'bg-mm14-olive/45 border-mm14-beacon text-white'
                            : 'bg-[#121710] hover:bg-[#1A2216] border-mm14-khaki/30 text-mm14-lightsand'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-chakra font-bold text-[11px] truncate">
                            {displayName}
                          </div>
                          <div className="text-[9px] font-mono text-mm14-sand/80 truncate">
                            {specs.role}
                          </div>
                        </div>
                        <span className="text-[9px] font-mono font-bold text-mm14-beacon tabular-nums shrink-0">
                          {asset.bitrate}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </aside>
    </div>
  );
};
