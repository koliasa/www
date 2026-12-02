import React from 'react';
import { LangCode, UI_TEXT } from '../data/i18n';

interface MapControlsProps {
  zoom: number;
  isFillMode: boolean;
  lang: LangCode;
  showFillToggle?: boolean;
  showDirectoryButton?: boolean;
  compact?: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onToggleFillMode?: () => void;
  onOpenDirectory?: () => void;
}

export const MapControls: React.FC<MapControlsProps> = ({
  zoom,
  isFillMode,
  lang,
  showFillToggle = false,
  showDirectoryButton = true,
  compact = false,
  onZoomIn,
  onZoomOut,
  onResetView,
  onToggleFillMode,
  onOpenDirectory,
}) => {
  const t = UI_TEXT[lang];

  return (
    <div
      className={`flex items-center gap-1 pointer-events-auto ${
        compact
          ? ''
          : 'bg-[#090D08]/95 border border-mm14-khaki/50 rounded p-1 shadow-lg'
      }`}
    >
      {showDirectoryButton && onOpenDirectory && (
        <>
          <button
            type="button"
            onClick={onOpenDirectory}
            className="px-2 py-1 rounded-sm bg-[#1A2216] hover:bg-mm14-olive text-mm14-lightsand hover:text-white border border-mm14-khaki/40 text-[9px] sm:text-[10px] font-chakra font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
            title={t.objectsTooltip}
          >
            <span className="material-symbols-outlined text-[13px] text-mm14-beacon">
              list_alt
            </span>
            <span>{t.objectsBtn}</span>
          </button>

          <div className="h-4 w-px bg-mm14-khaki/30 mx-0.5" />
        </>
      )}

      <button
        type="button"
        onClick={onZoomOut}
        disabled={zoom <= 1}
        className="w-7 h-7 sm:w-6 sm:h-6 rounded-sm bg-[#141A11] hover:bg-mm14-olive disabled:opacity-40 text-mm14-sand hover:text-white border border-mm14-khaki/40 flex items-center justify-center text-xs font-mono cursor-pointer disabled:cursor-default"
        title={t.zoomOut}
        aria-label={t.zoomOut}
      >
        −
      </button>

      <button
        type="button"
        onClick={onResetView}
        className="px-1.5 h-7 sm:h-6 rounded-sm bg-[#141A11] hover:bg-mm14-olive text-mm14-beacon border border-mm14-khaki/40 text-[9px] font-mono tabular-nums cursor-pointer whitespace-nowrap"
        title={t.resetView}
      >
        {Math.round(zoom * 100)}%
      </button>

      <button
        type="button"
        onClick={onZoomIn}
        disabled={zoom >= 2.8}
        className="w-7 h-7 sm:w-6 sm:h-6 rounded-sm bg-[#141A11] hover:bg-mm14-olive disabled:opacity-40 text-mm14-sand hover:text-white border border-mm14-khaki/40 flex items-center justify-center text-xs font-mono cursor-pointer disabled:cursor-default"
        title={t.zoomIn}
        aria-label={t.zoomIn}
      >
        +
      </button>

      {showFillToggle && onToggleFillMode && (
        <button
          type="button"
          onClick={onToggleFillMode}
          className="hidden lg:flex px-2 h-6 rounded-sm bg-[#141A11] hover:bg-mm14-olive text-mm14-sand hover:text-white border border-mm14-khaki/40 text-[9px] font-mono items-center cursor-pointer whitespace-nowrap"
          title={isFillMode ? t.fullScene : t.zoomCrop}
        >
          {isFillMode ? t.fullScene : t.zoomCrop}
        </button>
      )}
    </div>
  );
};
