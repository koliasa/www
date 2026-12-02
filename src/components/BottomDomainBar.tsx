import React, { useEffect, useState } from 'react';
import { DOMAIN_FILTERS, DomainKey } from '../data/assetsData';
import { LangCode, UI_TEXT, VisitorGeo } from '../data/i18n';

interface BottomDomainBarProps {
  activeDomain: DomainKey;
  lang: LangCode;
  visitorGeo: VisitorGeo;
  onSelectDomain: (domain: DomainKey) => void;
  onToggleLang: () => void;
}

export const BottomDomainBar: React.FC<BottomDomainBarProps> = ({
  activeDomain,
  lang,
  visitorGeo,
  onSelectDomain,
  onToggleLang,
}) => {
  const [licenseOpen, setLicenseOpen] = useState(false);
  const t = UI_TEXT[lang];
  const countryName =
    lang === 'en' ? visitorGeo.countryNameEn : visitorGeo.countryNameUk;

  useEffect(() => {
    if (!licenseOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLicenseOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [licenseOpen]);

  return (
    <>
      <footer className="w-full z-30 px-2.5 sm:px-6 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex flex-col lg:flex-row justify-between items-center gap-1.5 sm:gap-2 text-[9px] sm:text-[10.5px] font-mono border-t border-mm14-khaki/35 bg-[#090C08]/95 shrink-0">
        <div className="order-2 lg:order-1 flex flex-wrap items-center justify-center lg:justify-start gap-x-2 gap-y-1 text-[#9E9580] text-center lg:text-left leading-tight">
          <div className="inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded bg-[#121810] border border-mm14-khaki/45 text-[9px] font-mono pointer-events-auto">
            <span
              className="text-mm14-radar font-bold tracking-wider"
              title={`${t.visitorRegionLabel} ${countryName} (${visitorGeo.countryCode})`}
            >
              {visitorGeo.countryCode} · {countryName}
            </span>
            <span className="text-mm14-khaki/60">|</span>
            <button
              type="button"
              onClick={onToggleLang}
              title={t.langToggleTitle}
              className="inline-flex items-center gap-1 font-chakra font-bold cursor-pointer transition-colors"
            >
              <span
                className={
                  lang === 'uk'
                    ? 'text-mm14-beacon underline decoration-mm14-beacon/70 underline-offset-2'
                    : 'text-mm14-sand/70 hover:text-white'
                }
              >
                УКР
              </span>
              <span className="text-mm14-khaki/60">/</span>
              <span
                className={
                  lang === 'en'
                    ? 'text-mm14-beacon underline decoration-mm14-beacon/70 underline-offset-2'
                    : 'text-mm14-sand/70 hover:text-white'
                }
              >
                EN
              </span>
            </button>
          </div>

          <span>
            © 2026{' '}
            <button
              type="button"
              onClick={() => setLicenseOpen(true)}
              className="text-mm14-lightsand hover:text-mm14-beacon font-chakra font-bold underline decoration-mm14-khaki/60 underline-offset-2 cursor-pointer transition-colors"
              title={t.licenseTitle}
            >
              {t.brandTitle}
            </button>
            . {t.rightsReserved}
          </span>
        </div>

        <div className="order-1 lg:order-2 w-full lg:w-auto flex items-center justify-start sm:justify-center gap-1.5 overflow-x-auto no-scrollbar pointer-events-auto py-0.5">
          {DOMAIN_FILTERS.map((filter) => {
            const isActive = activeDomain === filter.key;
            const btnLabel = lang === 'en' ? filter.labelEn : filter.label;
            return (
              <button
                key={filter.key}
                type="button"
                id={`btn-${filter.key}`}
                onClick={() => onSelectDomain(filter.key)}
                aria-pressed={isActive}
                className={`domain-btn min-h-[34px] sm:min-h-0 px-2.5 sm:px-2.5 py-1.5 sm:py-1 rounded-sm text-[10px] sm:text-[10px] font-chakra transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-mm14-beacon ${
                  isActive
                    ? 'bg-mm14-olive text-white border border-mm14-khaki font-bold shadow-sm'
                    : 'bg-[#1A2216] hover:bg-mm14-olive/60 text-mm14-sand border border-[#424D33]'
                }`}
              >
                {btnLabel}
              </button>
            );
          })}
        </div>
      </footer>

      {licenseOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 pointer-events-auto"
          onClick={() => setLicenseOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="license-modal-title"
        >
          <div
            className="relative w-full max-w-lg rounded border border-mm14-khaki/70 bg-[#0A0F09] shadow-[0_0_45px_rgba(0,0,0,0.95)] p-5 space-y-3.5 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-mm14-khaki/40">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px] text-mm14-amber">
                  gavel
                </span>
                <h2
                  id="license-modal-title"
                  className="font-chakra font-bold text-xs sm:text-sm tracking-wider text-[#FAF6EC] uppercase"
                >
                  {t.licenseTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setLicenseOpen(false)}
                className="px-2 py-1 rounded bg-[#1A2216] hover:bg-mm14-olive text-mm14-sand hover:text-white border border-mm14-khaki/50 text-[10px] font-mono cursor-pointer whitespace-nowrap"
              >
                {t.closeBtn}
              </button>
            </div>

            <div className="space-y-2.5 text-[11px] sm:text-xs font-grotesk text-mm14-lightsand/95 leading-relaxed select-text">
              <p className="font-mono text-[10.5px] text-mm14-beacon font-bold">
                © 2026{' '}
                <a
                  href="https://koliasa.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-mm14-beacon/60 underline-offset-2 hover:text-white"
                >
                  {t.licenseHolder}
                </a>
              </p>

              <p>{t.licenseBody}</p>

              <p className="p-2.5 rounded bg-[#121810] border border-mm14-amber/40 text-mm14-amber font-medium">
                {t.licenseWarning}
              </p>

              <p className="text-[10px] font-mono text-mm14-sand/85">
                {t.licenseUrlLabel}{' '}
                <a
                  href="https://koliasa.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-mm14-radar hover:underline"
                >
                  https://koliasa.com/
                </a>
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
