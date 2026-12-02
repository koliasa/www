import React from 'react';
import { DOMAIN_FILTERS, DomainKey } from '../data/assetsData';
import { LangCode, UI_TEXT } from '../data/i18n';

interface TopTelemetryBarProps {
  activeDomain: DomainKey;
  lang: LangCode;
}

export const TopTelemetryBar: React.FC<TopTelemetryBarProps> = ({
  activeDomain,
  lang,
}) => {
  const t = UI_TEXT[lang];
  const currentDomainMeta =
    DOMAIN_FILTERS.find((d) => d.key === activeDomain) ?? DOMAIN_FILTERS[0];
  const modeLabel =
    lang === 'en' ? currentDomainMeta.modeTextEn : currentDomainMeta.modeText;

  return (
    <header className="w-full z-30 px-3 sm:px-6 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 flex justify-between items-center gap-2 text-[10px] sm:text-xs tracking-wider border-b border-mm14-khaki/35 bg-[#0C100B]/95 shrink-0">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <div className="flex items-center space-x-1.5 px-2 sm:px-2.5 py-1 rounded bg-[#091512] border border-mm14-beacon/50 shadow-[0_0_10px_rgba(130,201,116,0.2)] whitespace-nowrap shrink-0">
          <span className="inline-block w-2 h-2 rounded-full bg-mm14-beacon animate-pulse" />
          <span className="font-chakra font-bold text-white tracking-widest text-[9.5px] sm:text-xs">
            DEF-NET
          </span>
        </div>

        <div className="hidden md:flex items-center space-x-1.5 px-2 py-0.5 rounded bg-[#0A141A] border border-[#4DD2FF]/40 text-[9px] font-mono text-[#FAF6EC] whitespace-nowrap shrink-0">
          <span className="text-[#9E9580] tracking-wider">{t.orbitalLink}</span>
          <strong className="text-[#4DD2FF] font-bold">SAT-L1-SYNCED</strong>
        </div>

        <div className="hidden lg:flex items-center space-x-2 px-2.5 py-0.5 bg-[#08120B] border border-mm14-beacon/40 rounded text-[8.5px] text-[#FAF6EC] max-w-[230px] overflow-hidden shrink-0">
          <span className="text-[#4DD2FF] font-bold shrink-0 tracking-wider">
            DATA PKT:
          </span>
          <div className="w-28 overflow-hidden relative">
            <div className="binary-marquee-track text-mm14-beacon font-mono text-[8px] font-semibold tabular-nums">
              <span className="tracking-wider">
                10110010 01101001 11010011 00101101 11100101 10110010 01101001
                11010011&nbsp;
              </span>
              <span className="tracking-wider" aria-hidden="true">
                10110010 01101001 11010011 00101101 11100101 10110010 01101001
                11010011&nbsp;
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 min-w-0 shrink">
        <div
          className="flex items-center gap-1.5 text-[9px] sm:text-[11px] text-mm14-sand whitespace-nowrap min-w-0"
          id="quick-domain-status"
        >
          <span className="text-mm14-beacon font-bold shrink-0">●</span>
          <span className="hidden sm:inline text-mm14-beacon font-bold shrink-0">
            {t.modePrefix}
          </span>
          <span
            className="text-white font-chakra font-semibold tracking-wider truncate max-w-[190px] sm:max-w-[280px] lg:max-w-none"
            id="domain-mode-text"
          >
            {modeLabel}
          </span>
        </div>

        <div className="hidden sm:flex items-center space-x-2 text-[10px] text-mm14-coyote border-l border-mm14-khaki/40 pl-3 whitespace-nowrap tabular-nums shrink-0">
          <span className="hidden md:inline">
            {t.cipher}{' '}
            <strong className="text-mm14-lightsand font-mono">
              KYIV-SEC-512
            </strong>
          </span>
          <span className="text-mm14-beacon font-bold">{t.linkOk}</span>
          <span className="text-[9px] text-mm14-radar font-mono font-semibold">
            [64.4 Mb/s]
          </span>
        </div>
      </div>
    </header>
  );
};
