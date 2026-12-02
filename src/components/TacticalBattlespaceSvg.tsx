import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AssetId,
  DomainKey,
  isAssetVisibleInFilter,
  TacticalAssetInfo,
} from '../data/assetsData';
import {
  EnvironmentState,
  getCelestialState,
  SEASON_PALETTES,
  TIME_PALETTES,
  WEATHER_META,
} from '../data/environmentConfig';
import { LangCode } from '../data/i18n';
import {
  ASSET_ANCHORS,
  computeStaticMotions,
  computeUnitMotions,
  DYNAMIC_LINKS,
  EW_DOME,
  isInsideEwDome,
} from '../utils/tacticalMotion';

export interface FocusRequest {
  x: number;
  y: number;
  seq: number;
}

interface TacticalBattlespaceSvgProps {
  activeDomain: DomainKey;
  selectedAsset: TacticalAssetInfo | null;
  isolatedAssetId: AssetId | null;
  lang: LangCode;
  pulsingBeamId: string | null;
  environment: EnvironmentState;
  zoom: number;
  pan: { x: number; y: number };
  preserveAspectRatio: 'xMidYMid meet' | 'xMidYMid slice';
  focusRequest?: FocusRequest | null;
  onZoomChange: (next: number) => void;
  onPanChange: (next: { x: number; y: number }) => void;
  onSelectAsset: (assetId: AssetId) => void;
  onDeselect: () => void;
}

interface BeamDef {
  id: string;
  from: AssetId;
  to: AssetId;
  className: string;
  stroke: string;
  defaultOpacity: number;
  defaultWidth: number;
  strokeDasharray?: string;
  packetColor: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const UPLINK_BEAMS: BeamDef[] = [
  { id: 'beam-isl-laser', from: 'sat-main', to: 'sat-sec', className: 'signal-beam-fast', stroke: 'url(#isl-laser-beam)', defaultOpacity: 0.95, defaultWidth: 2.4, strokeDasharray: '5 4', packetColor: '#4DD2FF', x1: 480, y1: 116, x2: 1055, y2: 78 },
  { id: 'beam-sat2-drone-strike', from: 'drone-strike', to: 'sat-sec', className: 'signal-beam-fast', stroke: 'url(#beam-cyan)', defaultOpacity: 0.72, defaultWidth: 1.6, packetColor: '#4DD2FF', x1: 240, y1: 258, x2: 1055, y2: 78 },
  { id: 'beam-sat2-ugv-combat', from: 'sat-sec', to: 'ugv-combat', className: 'signal-beam', stroke: 'url(#beam-amber)', defaultOpacity: 0.75, defaultWidth: 1.8, packetColor: '#E8C872', x1: 1055, y1: 78, x2: 216, y2: 680 },
  { id: 'beam-sat2-ugv-dog', from: 'sat-sec', to: 'ugv-dog', className: 'signal-beam', stroke: '#82C974', defaultOpacity: 0.75, defaultWidth: 1.5, packetColor: '#82C974', x1: 1055, y1: 78, x2: 432, y2: 747 },
  { id: 'beam-sat2-ugv-sapper', from: 'sat-sec', to: 'ugv-sapper', className: 'signal-beam', stroke: 'url(#beam-cyan)', defaultOpacity: 0.75, defaultWidth: 1.6, packetColor: '#4DD2FF', x1: 1055, y1: 78, x2: 680, y2: 740 },
  { id: 'beam-drone-strike', from: 'drone-strike', to: 'sat-main', className: 'signal-beam', stroke: 'url(#beam-cyan)', defaultOpacity: 0.88, defaultWidth: 2, packetColor: '#4DD2FF', x1: 240, y1: 258, x2: 480, y2: 116 },
  { id: 'beam-drone-fpv', from: 'drone-fpv', to: 'sat-main', className: 'signal-beam', stroke: 'url(#beam-cyan)', defaultOpacity: 0.8, defaultWidth: 1.7, packetColor: '#4DD2FF', x1: 1200, y1: 392, x2: 480, y2: 116 },
  { id: 'beam-fpv-sat2', from: 'drone-fpv', to: 'sat-sec', className: 'signal-beam-fast', stroke: 'url(#beam-amber)', defaultOpacity: 0.85, defaultWidth: 1.7, packetColor: '#E8C872', x1: 1200, y1: 392, x2: 1055, y2: 78 },
  { id: 'beam-drone-vampire', from: 'drone-vampire', to: 'sat-main', className: 'signal-beam-fast', stroke: 'url(#beam-amber)', defaultOpacity: 0.85, defaultWidth: 1.8, packetColor: '#E8C872', x1: 330, y1: 398, x2: 480, y2: 116 },
  { id: 'beam-drone-leleka', from: 'drone-leleka', to: 'sat-sec', className: 'signal-beam', stroke: 'url(#beam-cyan)', defaultOpacity: 0.85, defaultWidth: 1.7, packetColor: '#4DD2FF', x1: 1210, y1: 198, x2: 1055, y2: 78 },
  { id: 'beam-drone-kamikaze', from: 'drone-kamikaze', to: 'sat-main', className: 'signal-beam-fast', stroke: 'url(#beam-amber)', defaultOpacity: 0.8, defaultWidth: 1.6, packetColor: '#E8C872', x1: 130, y1: 495, x2: 480, y2: 116 },
  { id: 'beam-swarm-left', from: 'swarm-left', to: 'sat-main', className: 'signal-beam', stroke: '#82C974', defaultOpacity: 0.8, defaultWidth: 1.7, packetColor: '#82C974', x1: 285, y1: 532, x2: 480, y2: 116 },
  { id: 'beam-swarm-right', from: 'swarm-right', to: 'sat-sec', className: 'signal-beam', stroke: 'url(#beam-cyan)', defaultOpacity: 0.8, defaultWidth: 1.7, packetColor: '#4DD2FF', x1: 1250, y1: 545, x2: 1055, y2: 78 },
  { id: 'beam-swarm-center-1', from: 'swarm-center', to: 'sat-main', className: 'signal-beam-fast', stroke: '#E8C872', defaultOpacity: 0.82, defaultWidth: 1.5, packetColor: '#E8C872', x1: 740, y1: 216, x2: 480, y2: 116 },
  { id: 'beam-swarm-center-2', from: 'swarm-center', to: 'sat-sec', className: 'signal-beam-fast', stroke: '#E8C872', defaultOpacity: 0.82, defaultWidth: 1.5, packetColor: '#E8C872', x1: 740, y1: 216, x2: 1055, y2: 78 },
  { id: 'beam-ugv-combat', from: 'ugv-combat', to: 'sat-main', className: 'signal-beam-fast', stroke: 'url(#beam-amber)', defaultOpacity: 0.9, defaultWidth: 2.1, packetColor: '#E8C872', x1: 216, y1: 680, x2: 480, y2: 116 },
  { id: 'beam-ugv-logist', from: 'ugv-logist', to: 'sat-main', className: 'signal-beam', stroke: 'url(#beam-cyan)', defaultOpacity: 0.85, defaultWidth: 1.8, packetColor: '#4DD2FF', x1: 75, y1: 715, x2: 480, y2: 116 },
  { id: 'beam-ugv-dog', from: 'ugv-dog', to: 'sat-main', className: 'signal-beam', stroke: '#82C974', defaultOpacity: 0.85, defaultWidth: 1.5, packetColor: '#82C974', x1: 432, y1: 747, x2: 480, y2: 116 },
  { id: 'beam-ugv-sapper', from: 'ugv-sapper', to: 'sat-main', className: 'signal-beam', stroke: 'url(#beam-amber)', defaultOpacity: 0.85, defaultWidth: 1.7, packetColor: '#E8C872', x1: 680, y1: 740, x2: 480, y2: 116 },
  { id: 'beam-rer-station', from: 'rer-station', to: 'sat-sec', className: 'signal-beam', stroke: 'url(#beam-cyan)', defaultOpacity: 0.95, defaultWidth: 2.2, packetColor: '#4DD2FF', x1: 950, y1: 640, x2: 1055, y2: 78 },
  { id: 'beam-usv-naval', from: 'usv-naval', to: 'sat-sec', className: 'signal-beam-fast', stroke: 'url(#beam-cyan)', defaultOpacity: 0.92, defaultWidth: 2.2, packetColor: '#4DD2FF', x1: 1240, y1: 760, x2: 1055, y2: 78 },
  { id: 'beam-usv-sat1', from: 'usv-naval', to: 'sat-main', className: 'signal-beam', stroke: 'url(#beam-amber)', defaultOpacity: 0.78, defaultWidth: 1.7, packetColor: '#E8C872', x1: 1240, y1: 760, x2: 480, y2: 116 },
];

const RER_ECHO_TARGETS: AssetId[] = [
  'drone-leleka',
  'drone-fpv',
  'swarm-right',
  'swarm-center',
  'drone-strike',
  'usv-naval',
  'ugv-sapper',
  'ugv-dog',
];

const PACKET_DOT_COUNT = 10;

export const TacticalBattlespaceSvg: React.FC<TacticalBattlespaceSvgProps> = ({
  activeDomain,
  selectedAsset,
  isolatedAssetId,
  lang,
  pulsingBeamId,
  environment,
  zoom,
  pan,
  preserveAspectRatio,
  focusRequest,
  onZoomChange,
  onPanChange,
  onSelectAsset,
  onDeselect,
}) => {
  const isEn = lang === 'en';
  const tPal = TIME_PALETTES[environment.timeOfDay];
  const sPal = SEASON_PALETTES[environment.season];
  const wMeta = WEATHER_META[environment.weather];
  const celestial = getCelestialState(
    environment.timeOfDay,
    environment.season,
    wMeta.overcastVeilOpacity
  );
  const lightsOpacity = tPal.lightsActive || wMeta.fogOpacity >= 0.4 ? 1 : 0;
  const showRain = wMeta.rainOpacity > 0;
  const showSnow = wMeta.snowOpacity > 0;
  const showFog = wMeta.fogOpacity > 0;
  const showNightSkyStars =
    environment.timeOfDay === 'night' && wMeta.overcastVeilOpacity < 0.35;

  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const assetRefs = useRef<Partial<Record<AssetId, SVGGElement | null>>>({});
  const hullRefs = useRef<Partial<Record<AssetId, SVGGElement | null>>>({});
  const animStartRef = useRef<number | null>(null);
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const initialCenteredRef = useRef(false);

  const assetRefCallbacks = useMemo(() => {
    const map = {} as Record<AssetId, (el: SVGGElement | null) => void>;
    (Object.keys(ASSET_ANCHORS) as AssetId[]).forEach((id) => {
      map[id] = (el) => {
        assetRefs.current[id] = el;
      };
    });
    return map;
  }, []);

  const hullRefCallbacks = useMemo(() => {
    const map = {} as Record<AssetId, (el: SVGGElement | null) => void>;
    (Object.keys(ASSET_ANCHORS) as AssetId[]).forEach((id) => {
      map[id] = (el) => {
        hullRefs.current[id] = el;
      };
    });
    return map;
  }, []);

  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
    origScrollLeft: number;
    origScrollTop: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    origPanX: 0,
    origPanY: 0,
    origScrollLeft: 0,
    origScrollTop: 0,
    moved: false,
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      setStageSize({
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      });
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isPanoramic =
    stageSize.width > 0 &&
    stageSize.height > 0 &&
    stageSize.width / stageSize.height < 1.32 &&
    !isolatedAssetId;

  const baseHeight = isPanoramic ? Math.max(stageSize.height, 440) : stageSize.height;
  const baseWidth = isPanoramic
    ? Math.max(stageSize.width, Math.round(baseHeight * (1440 / 900)))
    : stageSize.width;

  const panoramicWidth = Math.round(baseWidth * zoom);
  const panoramicHeight = Math.round(baseHeight * zoom);
  const isWideDesktop =
    !isPanoramic &&
    preserveAspectRatio === 'xMidYMid meet' &&
    stageSize.height > 0 &&
    stageSize.width / stageSize.height >= 1.66;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const beamEls = new Map<string, SVGLineElement>();
    DYNAMIC_LINKS.forEach((link) => {
      if (link.beamId) {
        const el = svg.querySelector<SVGLineElement>(`#${link.beamId}`);
        if (el) beamEls.set(link.beamId, el);
      }
    });

    const packetDots: SVGCircleElement[] = [];
    for (let i = 0; i < PACKET_DOT_COUNT; i += 1) {
      const dot = svg.querySelector<SVGCircleElement>(`#pkt-dot-${i}`);
      if (dot) packetDots.push(dot);
    }

    const rerEchoLines: SVGLineElement[] = [];
    const rerEchoPings: SVGCircleElement[] = [];
    RER_ECHO_TARGETS.forEach((_, idx) => {
      const l = svg.querySelector<SVGLineElement>(`#rer-echo-line-${idx}`);
      const c = svg.querySelector<SVGCircleElement>(`#rer-echo-ping-${idx}`);
      if (l) rerEchoLines.push(l);
      if (c) rerEchoPings.push(c);
    });

    const ewBadgeRefs: Partial<Record<AssetId, SVGGElement | null>> = {};
    (['ugv-logist', 'ugv-combat', 'ugv-dog', 'ugv-sapper'] as AssetId[]).forEach(
      (id) => {
        ewBadgeRefs[id] = svg.querySelector<SVGGElement>(`#ew-jammed-tag-${id}`);
      }
    );

    const k1BeamEl = svg.querySelector<SVGLineElement>('#beam-k1-burst');
    const k1TagEl = svg.querySelector<SVGTextElement>('#k1-burst-tag');

    const smoothFalloff = (edge0: number, edge1: number, val: number) => {
      const t = Math.max(0, Math.min(1, (val - edge0) / (edge1 - edge0)));
      return t * t * (3 - 2 * t);
    };

    const applyMotions = (
      motions: ReturnType<typeof computeUnitMotions>,
      elapsedSec: number
    ) => {
      const jamMap = {} as Record<AssetId, boolean>;
      const visMap = {} as Record<AssetId, boolean>;

      (Object.keys(ASSET_ANCHORS) as AssetId[]).forEach((id) => {
        const visible = isAssetVisibleInFilter(id, activeDomain, isolatedAssetId);
        visMap[id] = visible;
        const outer = assetRefs.current[id];
        if (!visible) {
          if (outer && outer.style.display !== 'none') {
            outer.style.display = 'none';
          }
          jamMap[id] = true;
          return;
        }
        if (outer && outer.style.display === 'none') {
          outer.style.display = '';
        }

        const s = motions[id];
        const a = ASSET_ANCHORS[id];
        const hull = hullRefs.current[id];

        const isIsolatedTarget = isolatedAssetId === id;
        const renderX = isIsolatedTarget ? 720 : s.x;
        const renderY = isIsolatedTarget
          ? id === 'reb-station' || id === 'rer-station'
            ? 435
            : 385
          : s.y;
        const renderScale = isIsolatedTarget
          ? id === 'reb-station' || id === 'rer-station'
            ? 1.08
            : id === 'space-k1'
              ? 2.1
              : 1.72
          : s.scale;
        const renderFacing = isIsolatedTarget ? 1 : s.facing;
        const renderPitch = isIsolatedTarget ? 0 : s.pitchDeg;
        const renderVis = isIsolatedTarget ? 1 : s.visibility;

        const jammedByEw =
          !isolatedAssetId &&
          id !== 'sat-main' &&
          id !== 'sat-sec' &&
          id !== 'space-k1' &&
          id !== 'rer-station' &&
          isInsideEwDome(renderX, renderY);
        jamMap[id] = jammedByEw;

        if (outer) {
          outer.setAttribute(
            'transform',
            `translate(${renderX.toFixed(2)}, ${renderY.toFixed(2)}) scale(${renderScale.toFixed(3)}) translate(${-a.ax}, ${-a.ay})`
          );
          outer.setAttribute('data-moving', s.moving ? '1' : '0');
          if (id === 'sat-main' || id === 'sat-sec' || renderVis < 0.999) {
            outer.setAttribute('opacity', renderVis.toFixed(3));
          } else if (outer.hasAttribute('opacity')) {
            outer.removeAttribute('opacity');
          }
          outer.style.pointerEvents = renderVis < 0.08 ? 'none' : '';
        }

        if (hull) {
          if (renderFacing !== 1 || Math.abs(renderPitch) > 0.01) {
            hull.setAttribute(
              'transform',
              `translate(${a.ax}, ${a.ay}) scale(${renderFacing}, 1) rotate(${renderPitch.toFixed(2)}) translate(${-a.ax}, ${-a.ay})`
            );
          } else if (hull.hasAttribute('transform')) {
            hull.removeAttribute('transform');
          }
        }

        const ewTag = ewBadgeRefs[id];
        if (ewTag) {
          ewTag.setAttribute('opacity', jammedByEw ? '1' : '0');
        }
      });

      let dotCursor = 0;

      DYNAMIC_LINKS.forEach((link, idx) => {
        const beam = link.beamId ? beamEls.get(link.beamId) : undefined;
        if (!beam) return;

        const bothVisible = !isolatedAssetId && visMap[link.from] && visMap[link.to];
        const anyJammed = jamMap[link.from] || jamMap[link.to];

        if (!bothVisible || anyJammed) {
          beam.setAttribute('opacity', '0');
          return;
        }

        const fromS = motions[link.from];
        const toS = motions[link.to];
        const fromA = ASSET_ANCHORS[link.from];
        const toA = ASSET_ANCHORS[link.to];

        const x1 = fromS.x + fromA.attachDx * fromS.facing * fromS.scale;
        const y1 = fromS.y + fromA.attachDy * fromS.scale;
        const x2 = toS.x + toA.attachDx * toS.facing * toS.scale;
        const y2 = toS.y + toA.attachDy * toS.scale;
        const vis = Math.min(fromS.visibility, toS.visibility);

        beam.setAttribute('x1', x1.toFixed(1));
        beam.setAttribute('y1', y1.toFixed(1));
        beam.setAttribute('x2', x2.toFixed(1));
        beam.setAttribute('y2', y2.toFixed(1));
        beam.setAttribute('opacity', vis.toFixed(3));

        if (vis > 0.35 && dotCursor < packetDots.length && idx % 2 === 0) {
          const dot = packetDots[dotCursor];
          const progress = ((elapsedSec * 0.48 + idx * 0.19) % 1);
          dot.setAttribute('cx', (x1 + (x2 - x1) * progress).toFixed(1));
          dot.setAttribute('cy', (y1 + (y2 - y1) * progress).toFixed(1));
          dot.setAttribute('opacity', (vis * 0.92).toFixed(2));
          dotCursor += 1;
        }
      });

      for (let d = dotCursor; d < packetDots.length; d += 1) {
        packetDots[d].setAttribute('opacity', '0');
      }

      const rerHeadX = 950;
      const rerHeadY = 640;
      const rerActive =
        !isolatedAssetId && visMap['rer-station'];
      const wavePhase = (elapsedSec * 0.278) % 1;

      RER_ECHO_TARGETS.forEach((targetId, idx) => {
        const echoLine = rerEchoLines[idx];
        const echoPing = rerEchoPings[idx];
        if (!echoLine || !echoPing) return;

        if (!rerActive || !visMap[targetId] || jamMap[targetId]) {
          echoLine.setAttribute('opacity', '0');
          echoPing.setAttribute('opacity', '0');
          return;
        }

        const ts = motions[targetId];
        if (ts.visibility < 0.25) {
          echoLine.setAttribute('opacity', '0');
          echoPing.setAttribute('opacity', '0');
          return;
        }

        const dist = Math.hypot(ts.x - rerHeadX, ts.y - rerHeadY);
        const maxRange = 760;
        if (dist > maxRange) {
          echoLine.setAttribute('opacity', '0');
          echoPing.setAttribute('opacity', '0');
          return;
        }

        const targetPhase = dist / maxRange;
        let phaseDiff = wavePhase - targetPhase;
        if (phaseDiff < 0) phaseDiff += 1;

        if (phaseDiff < 0.38) {
          const returnT = phaseDiff / 0.38;
          const intensity = (1 - returnT) * 0.85 * ts.visibility;
          const px = ts.x + (rerHeadX - ts.x) * returnT;
          const py = ts.y + (rerHeadY - ts.y) * returnT;

          echoLine.setAttribute('x1', ts.x.toFixed(1));
          echoLine.setAttribute('y1', ts.y.toFixed(1));
          echoLine.setAttribute('x2', rerHeadX.toString());
          echoLine.setAttribute('y2', rerHeadY.toString());
          echoLine.setAttribute('opacity', (intensity * 0.55).toFixed(2));

          echoPing.setAttribute('cx', px.toFixed(1));
          echoPing.setAttribute('cy', py.toFixed(1));
          echoPing.setAttribute('opacity', intensity.toFixed(2));
        } else {
          echoLine.setAttribute('opacity', '0');
          echoPing.setAttribute('opacity', '0');
        }
      });

      if (k1BeamEl) {
        if (isolatedAssetId || !visMap['space-k1']) {
          k1BeamEl.setAttribute('opacity', '0');
          if (k1TagEl) k1TagEl.setAttribute('opacity', '0');
        } else {
          const k1 = motions['space-k1'];
          const s1 = motions['sat-main'];
          const s2 = motions['sat-sec'];
          const k1A = ASSET_ANCHORS['space-k1'];
          const kx = k1.x + k1A.attachDx * k1.facing * k1.scale;
          const ky = k1.y + k1A.attachDy * k1.scale;

          let bestSatId: 'sat-main' | 'sat-sec' | null = null;
          let bestDist = Infinity;
          let bestSx = 0;
          let bestSy = 0;
          let bestVis = 0;

          (['sat-main', 'sat-sec'] as const).forEach((satId) => {
            if (!visMap[satId]) return;
            const sat = satId === 'sat-main' ? s1 : s2;
            if (sat.visibility < 0.12) return;
            const satA = ASSET_ANCHORS[satId];
            const sx = sat.x + satA.attachDx * sat.facing * sat.scale;
            const sy = sat.y + satA.attachDy * sat.scale;
            const dist = Math.hypot(kx - sx, ky - sy);
            if (dist < bestDist) {
              bestDist = dist;
              bestSatId = satId;
              bestSx = sx;
              bestSy = sy;
              bestVis = sat.visibility;
            }
          });

          if (k1.visibility > 0.2 && bestSatId && bestDist < 620) {
            const haltBoost = k1.moving ? 0.45 : 1.0;
            const alpha =
              smoothFalloff(620, 140, bestDist) *
              Math.min(1, k1.visibility * 1.4) *
              bestVis *
              haltBoost;
            k1BeamEl.setAttribute('x1', kx.toFixed(1));
            k1BeamEl.setAttribute('y1', ky.toFixed(1));
            k1BeamEl.setAttribute('x2', bestSx.toFixed(1));
            k1BeamEl.setAttribute('y2', bestSy.toFixed(1));
            k1BeamEl.setAttribute('opacity', alpha.toFixed(3));
            if (k1TagEl) {
              k1TagEl.setAttribute('x', ((kx + bestSx) * 0.5).toFixed(1));
              k1TagEl.setAttribute('y', ((ky + bestSy) * 0.5 - 6).toFixed(1));
              k1TagEl.setAttribute('opacity', (alpha * 0.95).toFixed(3));
            }
          } else {
            k1BeamEl.setAttribute('opacity', '0');
            if (k1TagEl) k1TagEl.setAttribute('opacity', '0');
          }
        }
      }
    };

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      applyMotions(computeStaticMotions(), 0);
      return;
    }

    const isLowPower =
      typeof window !== 'undefined' &&
      ((window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
        window.innerWidth < 1024);
    const minFrameMs = isLowPower ? 33 : 20;
    let lastDrawTime = 0;
    let rafId = 0;

    const step = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      if (now - lastDrawTime >= minFrameMs) {
        lastDrawTime = now;
        if (animStartRef.current === null) {
          animStartRef.current = now;
        }
        const elapsedSec = (now - animStartRef.current) / 1000;
        applyMotions(computeUnitMotions(elapsedSec, isWideDesktop), elapsedSec);
      }
      rafId = requestAnimationFrame(step);
    };

    const onVisChange = () => {
      if (!document.hidden && rafId === 0) {
        rafId = requestAnimationFrame(step);
      }
    };

    document.addEventListener('visibilitychange', onVisChange);
    rafId = requestAnimationFrame(step);
    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isWideDesktop, activeDomain, isolatedAssetId]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !isPanoramic) {
      initialCenteredRef.current = false;
      return;
    }
    if (!initialCenteredRef.current && panoramicWidth > stageSize.width) {
      if (!focusRequest) {
        el.scrollLeft = Math.max(0, Math.round((panoramicWidth - stageSize.width) / 2));
      }
      initialCenteredRef.current = true;
    }
  }, [isPanoramic, panoramicWidth, stageSize.width, focusRequest]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !isPanoramic || !focusRequest) return;
    const maxScrollX = Math.max(0, panoramicWidth - stageSize.width);
    const maxScrollY = Math.max(0, panoramicHeight - stageSize.height);
    const targetLeft = Math.max(
      0,
      Math.min(maxScrollX, (focusRequest.x / 1440) * panoramicWidth - stageSize.width / 2)
    );
    const targetTop = Math.max(
      0,
      Math.min(maxScrollY, (focusRequest.y / 900) * panoramicHeight - stageSize.height / 2)
    );
    el.scrollTo({ left: targetLeft, top: targetTop, behavior: 'smooth' });
  }, [focusRequest, isPanoramic, panoramicWidth, panoramicHeight, stageSize.width, stageSize.height]);

  const getDomainOpacity = (domain: 'space' | 'air' | 'ground' | 'water') => {
    if (isolatedAssetId) return 1;
    if (activeDomain === 'all') return 1;
    if (activeDomain === 'space') return domain === 'space' ? 1 : 0.45;
    if (activeDomain === 'air') return domain === 'air' || domain === 'space' ? 1 : 0.5;
    if (activeDomain === 'ground') return domain === 'ground' || domain === 'space' ? 1 : 0.5;
    if (activeDomain === 'water') return domain === 'water' || domain === 'space' ? 1 : 0.5;
    if (activeDomain === 'ew') return domain === 'ground' || domain === 'space' ? 1 : 0.5;
    return 1;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (isPanoramic && e.pointerType !== 'mouse') {
      dragStateRef.current.moved = false;
      return;
    }
    const el = containerRef.current;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
      origScrollLeft: el ? el.scrollLeft : 0,
      origScrollTop: el ? el.scrollTop : 0,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state.active) return;
    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
      state.moved = true;
    }
    if (!state.moved) return;

    if (isPanoramic) {
      const el = containerRef.current;
      if (el) {
        el.scrollLeft = state.origScrollLeft - dx;
        el.scrollTop = state.origScrollTop - dy;
      }
      return;
    }

    if (zoom > 1) {
      const limitX = 480 * (zoom - 1);
      const limitY = 300 * (zoom - 1);
      const nextX = Math.max(-limitX, Math.min(limitX, state.origPanX + dx));
      const nextY = Math.max(-limitY, Math.min(limitY, state.origPanY + dy));
      onPanChange({ x: nextX, y: nextY });
    }
  };

  const handlePointerUp = () => {
    dragStateRef.current.active = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (isPanoramic) return;
    const delta = e.deltaY < 0 ? 0.2 : -0.2;
    const nextZoom = Math.min(2.8, Math.max(1, Number((zoom + delta).toFixed(2))));
    if (nextZoom !== zoom) {
      onZoomChange(nextZoom);
      if (nextZoom === 1) {
        onPanChange({ x: 0, y: 0 });
      }
    }
  };

  const assetProps = (id: AssetId, baseClasses: string) => {
    const isSelected = selectedAsset?.id === id || isolatedAssetId === id;
    const visible = isAssetVisibleInFilter(id, activeDomain, isolatedAssetId);
    return {
      id: `asset-${id}`,
      ref: assetRefCallbacks[id],
      className: `tactical-asset ${baseClasses} ${isSelected ? 'tactical-asset-selected' : ''}`,
      style: visible ? undefined : ({ display: 'none' } as React.CSSProperties),
      role: 'button' as const,
      tabIndex: visible ? 0 : -1,
      'aria-label': id,
      onClick: (e: React.MouseEvent) => {
        if (dragStateRef.current.moved) return;
        e.stopPropagation();
        onSelectAsset(id);
      },
      onKeyDown: (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          onSelectAsset(id);
        }
      },
    };
  };

  return (
    <div
      ref={containerRef}
      className={`relative flex-1 min-h-0 w-full h-full z-10 pointer-events-auto ${
        isPanoramic
          ? 'overflow-auto no-scrollbar cursor-grab active:cursor-grabbing'
          : `overflow-hidden ${zoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'}`
      }`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      onClick={() => {
        if (!dragStateRef.current.moved) {
          onDeselect();
        }
      }}
      style={{
        touchAction: isPanoramic ? 'pan-x pan-y pinch-zoom' : zoom > 1 ? 'none' : 'manipulation',
      }}
    >
      <svg
        ref={svgRef}
        className={
          isPanoramic
            ? 'block'
            : 'w-full h-full overflow-visible transition-transform duration-150 ease-out'
        }
        id="scene-svg"
        preserveAspectRatio={isPanoramic ? 'xMidYMid meet' : preserveAspectRatio}
        viewBox="0 0 1440 900"
        xmlns="http://www.w3.org/2000/svg"
        style={
          isPanoramic
            ? {
                width: `${panoramicWidth}px`,
                height: `${panoramicHeight}px`,
              }
            : {
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                transformOrigin: 'center center',
              }
        }
      >
        <defs>
          <clipPath id="atmosphere-below-space-clip">
            <path d="M -1600 210 Q 720 96 3040 210 L 3040 1200 L -1600 1200 Z" />
          </clipPath>
          <clipPath id="space-above-karman-clip">
            <path d="M -1600 -800 L 3040 -800 L 3040 210 Q 720 96 -1600 210 Z" />
          </clipPath>

          <linearGradient id="meteor-trail-right" x1="0%" x2="100%" y1="0%" y2="100%">
            <stop offset="0%" stopColor="#9ED2FF" stopOpacity="0" />
            <stop offset="55%" stopColor="#C8E6FF" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.98" />
          </linearGradient>
          <linearGradient id="meteor-trail-left" x1="100%" x2="0%" y1="0%" y2="100%">
            <stop offset="0%" stopColor="#9ED2FF" stopOpacity="0" />
            <stop offset="55%" stopColor="#C8E6FF" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.98" />
          </linearGradient>
          <linearGradient id="k1-burst-grad" x1="0%" x2="100%" y1="0%" y2="100%">
            <stop offset="0%" stopColor="#4DD2FF" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#82C974" stopOpacity="1" />
            <stop offset="100%" stopColor="#4DD2FF" stopOpacity="0.95" />
          </linearGradient>

          <g id="cloud-tile-slow">
            <path d="M 120 278 C 195 250, 295 254, 360 276 C 440 256, 520 268, 570 290 C 420 298, 250 296, 120 278 Z" opacity="0.58" />
            <path d="M 860 315 C 920 290, 1005 296, 1055 314 C 1115 296, 1180 308, 1225 326 C 1100 334, 965 332, 860 315 Z" opacity="0.72" />
            <path d="M 1520 262 C 1590 236, 1690 242, 1755 260 C 1830 242, 1905 254, 1955 274 C 1805 282, 1645 280, 1520 262 Z" opacity="0.6" />
          </g>
          <g id="cloud-tile-mid">
            <path d="M 310 352 C 365 326, 435 332, 475 348 C 530 330, 590 338, 620 358 C 510 366, 400 364, 310 352 Z" opacity="0.65" />
            <path d="M 1090 422 C 1165 396, 1255 402, 1315 420 C 1385 402, 1455 412, 1500 432 C 1350 440, 1205 438, 1090 422 Z" opacity="0.68" />
            <path d="M 1780 375 C 1845 350, 1925 356, 1975 372 C 2040 356, 2105 366, 2145 384 C 2015 392, 1885 390, 1780 375 Z" opacity="0.62" />
          </g>
          <g id="cloud-tile-fast">
            <path d="M 60 448 C 120 422, 200 426, 250 444 C 305 426, 375 436, 410 456 C 290 464, 160 462, 60 448 Z" opacity="0.72" />
            <path d="M 680 548 C 755 526, 835 530, 885 544 C 940 530, 1000 538, 1035 554 C 915 560, 785 558, 680 548 Z" opacity="0.62" />
            <path d="M 1340 492 C 1415 468, 1510 474, 1570 492 C 1640 476, 1715 486, 1765 504 C 1610 512, 1460 510, 1340 492 Z" opacity="0.68" />
          </g>

          <linearGradient id="terrain-distant-ridge" x1="0%" x2="0%" y1="0%" y2="100%">
            <stop offset="0%" stopColor={sPal.distantRidgeStops[0]} />
            <stop offset="50%" stopColor={sPal.distantRidgeStops[1]} />
            <stop offset="100%" stopColor={sPal.distantRidgeStops[2]} />
          </linearGradient>
          <linearGradient id="terrain-mid-hills" x1="0%" x2="0%" y1="0%" y2="100%">
            <stop offset="0%" stopColor={sPal.midHillStops[0]} />
            <stop offset="40%" stopColor={sPal.midHillStops[1]} />
            <stop offset="100%" stopColor={sPal.midHillStops[2]} />
          </linearGradient>
          <linearGradient id="terrain-foreground-earth" x1="0%" x2="0%" y1="0%" y2="100%">
            <stop offset="0%" stopColor={sPal.foregroundStops[0]} />
            <stop offset="12%" stopColor={sPal.foregroundStops[1]} />
            <stop offset="38%" stopColor={sPal.foregroundStops[2]} />
            <stop offset="72%" stopColor={sPal.foregroundStops[3]} />
            <stop offset="100%" stopColor={sPal.foregroundStops[4]} />
          </linearGradient>
          <linearGradient id="terrain-strata-warm" x1="0%" x2="100%" y1="0%" y2="100%">
            <stop offset="0%" stopColor={sPal.strataStops[0]} stopOpacity="0.34" />
            <stop offset="55%" stopColor={sPal.strataStops[1]} stopOpacity="0.22" />
            <stop offset="100%" stopColor={sPal.strataStops[2]} stopOpacity="0.06" />
          </linearGradient>
          <linearGradient id="treeline-grad" x1="0%" x2="0%" y1="0%" y2="100%">
            <stop offset="0%" stopColor={sPal.treelineStops[0]} />
            <stop offset="100%" stopColor={sPal.treelineStops[1]} />
          </linearGradient>
          <linearGradient id="shore-sand-grad" x1="0%" x2="100%" y1="0%" y2="0%">
            <stop offset="0%" stopColor={sPal.shoreStops[0]} />
            <stop offset="45%" stopColor={sPal.shoreStops[1]} />
            <stop offset="85%" stopColor={sPal.shoreStops[2]} />
            <stop offset="100%" stopColor={sPal.shoreStops[3]} />
          </linearGradient>

          <linearGradient id="sea-depth-grad" x1="0%" x2="0%" y1="0%" y2="100%">
            <stop offset="0%" stopColor={sPal.seaStops[0]} />
            <stop offset="14%" stopColor={sPal.seaStops[1]} />
            <stop offset="42%" stopColor={sPal.seaStops[2]} />
            <stop offset="78%" stopColor={sPal.seaStops[3]} />
            <stop offset="100%" stopColor={sPal.seaStops[4]} />
          </linearGradient>
          <linearGradient id="sea-coastal-shallows" x1="0%" x2="100%" y1="0%" y2="0%">
            <stop offset="0%" stopColor={sPal.seaShallowsColor} stopOpacity="0.56" />
            <stop offset="38%" stopColor={sPal.seaStops[1]} stopOpacity="0.32" />
            <stop offset="100%" stopColor={sPal.seaStops[2]} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="sea-horizon-haze" x1="0%" x2="0%" y1="0%" y2="100%">
            <stop offset="0%" stopColor={tPal.waterGlowColor} stopOpacity="0.24" />
            <stop offset="38%" stopColor="#82C974" stopOpacity="0.06" />
            <stop offset="100%" stopColor={sPal.seaStops[2]} stopOpacity="0" />
          </linearGradient>
          <radialGradient id="sea-moon-sheen" cx="1680" cy="750" gradientUnits="userSpaceOnUse" r="520">
            <stop offset="0%" stopColor={tPal.waterGlowColor} stopOpacity={tPal.waterGlowOpacity} />
            <stop offset="42%" stopColor="#4DD2FF" stopOpacity="0.07" />
            <stop offset="100%" stopColor={sPal.seaStops[2]} stopOpacity="0" />
          </radialGradient>

          <radialGradient id="celestial-halo-grad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={celestial.coreColor} stopOpacity="0.95" />
            <stop offset="30%" stopColor={celestial.haloColor} stopOpacity="0.52" />
            <stop offset="68%" stopColor={celestial.haloColor} stopOpacity="0.14" />
            <stop offset="100%" stopColor={celestial.haloColor} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="overcast-sky-veil" x1="0%" x2="0%" y1="0%" y2="100%">
            <stop offset="0%" stopColor="#2A3948" stopOpacity="0.88" />
            <stop offset="55%" stopColor="#4A5C6D" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#728291" stopOpacity="0.4" />
          </linearGradient>
          <linearGradient id="fog-bank-grad" x1="0%" x2="0%" y1="0%" y2="100%">
            <stop offset="0%" stopColor="#DCE8F2" stopOpacity="0.02" />
            <stop offset="45%" stopColor="#D6E3ED" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#BCCCD9" stopOpacity="0.6" />
          </linearGradient>
          <linearGradient id="headlight-cone-grad" x1="0%" x2="100%" y1="50%" y2="50%">
            <stop offset="0%" stopColor="#FFF7D6" stopOpacity="0.65" />
            <stop offset="45%" stopColor="#DFECFF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#DFECFF" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="beam-cyan" x1="0%" x2="0%" y1="100%" y2="0%">
            <stop offset="0%" stopColor="#4DD2FF" stopOpacity="0.9" />
            <stop offset="60%" stopColor="#82C974" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#C2B280" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="beam-amber" x1="0%" x2="0%" y1="100%" y2="0%">
            <stop offset="0%" stopColor="#E8C872" stopOpacity="0.95" />
            <stop offset="70%" stopColor="#82C974" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#C2B280" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="space-cosmos-grad" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-40" y2="195">
            <stop offset="0%" stopColor={tPal.spaceStops[0]} />
            <stop offset="48%" stopColor={tPal.spaceStops[1]} />
            <stop offset="82%" stopColor={tPal.spaceStops[2]} />
            <stop offset="100%" stopColor={tPal.spaceStops[3]} />
          </linearGradient>
          <radialGradient id="space-nebula-glow" cx="720" cy="55" gradientUnits="userSpaceOnUse" r="680">
            <stop offset="0%" stopColor="#2B5B9E" stopOpacity="0.22" />
            <stop offset="50%" stopColor="#1B3C73" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#050C1B" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="karman-limb-grad" gradientUnits="userSpaceOnUse" x1="0" x2="1440" y1="0" y2="0">
            <stop offset="0%" stopColor={tPal.karmanColor} stopOpacity="0.4" />
            <stop offset="50%" stopColor={tPal.karmanColor} stopOpacity="0.88" />
            <stop offset="100%" stopColor={tPal.karmanColor} stopOpacity="0.4" />
          </linearGradient>
          <linearGradient id="natural-sky-grad" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="145" y2="755">
            <stop offset="0%" stopColor={tPal.skyStops[0]} />
            <stop offset="18%" stopColor={tPal.skyStops[1]} />
            <stop offset="45%" stopColor={tPal.skyStops[2]} />
            <stop offset="76%" stopColor={tPal.skyStops[3]} />
            <stop offset="100%" stopColor={tPal.skyStops[4]} />
          </linearGradient>

          <linearGradient id="armor-gradient" x1="0%" x2="100%" y1="0%" y2="100%">
            <stop offset="0%" stopColor="#3A442D" />
            <stop offset="50%" stopColor="#2D3523" />
            <stop offset="100%" stopColor="#1F2618" />
          </linearGradient>

          <radialGradient cx="950" cy="640" gradientUnits="userSpaceOnUse" id="radar-cone" r="520">
            <stop offset="0%" stopColor="#4DD2FF" stopOpacity="0.52" />
            <stop offset="38%" stopColor="#4DD2FF" stopOpacity="0.18" />
            <stop offset="72%" stopColor="#82C974" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#4DD2FF" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="reb-dome-gradient" cx={EW_DOME.cx} cy={EW_DOME.cy} r={EW_DOME.rx} gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#82C974" stopOpacity="0.34" />
            <stop offset="45%" stopColor="#4DD2FF" stopOpacity="0.16" />
            <stop offset="82%" stopColor="#E8C872" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#82C974" stopOpacity="0.62" />
          </radialGradient>

          <pattern id="reb-hex-mesh" width="28" height="28" patternUnits="userSpaceOnUse">
            <path
              d="M 14 0 L 28 8 L 28 20 L 14 28 L 0 20 L 0 8 Z"
              fill="none"
              stroke="#82C974"
              strokeWidth="0.6"
              strokeOpacity="0.28"
            />
            <circle cx="14" cy="14" r="1" fill="#82C974" fillOpacity="0.4" />
          </pattern>

          <linearGradient id="isl-laser-beam" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#82C974" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#4DD2FF" stopOpacity="1" />
            <stop offset="100%" stopColor="#E8C872" stopOpacity="0.95" />
          </linearGradient>

          <linearGradient id="sar-gold-shield" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E8C872" />
            <stop offset="40%" stopColor="#B58A32" />
            <stop offset="75%" stopColor="#DFD5BE" />
            <stop offset="100%" stopColor="#8A661C" />
          </linearGradient>
        </defs>

        <g className="pointer-events-none" id="scene-atmosphere-backdrop">
          <path
            d="M -1600 -800 L 3040 -800 L 3040 210 Q 720 96 -1600 210 Z"
            fill="url(#space-cosmos-grad)"
          />
          <ellipse cx="720" cy="55" fill="url(#space-nebula-glow)" rx="840" ry="70" />

          <g clipPath="url(#space-above-karman-clip)" opacity={tPal.starOpacity}>
            <g fill="#F4F8FF">
              <circle className="star-twinkle-1" cx="-420" cy="48" r="1.2" />
              <circle className="star-twinkle-3" cx="-210" cy="96" r="1.1" />
              <circle className="star-twinkle-2" cx="-60" cy="36" r="1.5" />
              <circle className="star-twinkle-4" cx="85" cy="64" r="1.3" />
              <circle className="star-twinkle-1" cx="165" cy="118" r="1" />
              <circle className="star-twinkle-3" cx="245" cy="28" r="1.6" />
              <circle className="star-twinkle-2" cx="335" cy="88" r="1" />
              <circle className="star-twinkle-4" cx="410" cy="42" r="1.3" />
              <circle className="star-twinkle-1" cx="565" cy="30" r="1.2" />
              <circle className="star-twinkle-2" cx="640" cy="108" r="1" />
              <circle className="star-twinkle-4" cx="710" cy="24" r="1.6" />
              <circle className="star-twinkle-3" cx="790" cy="66" r="1.2" />
              <circle className="star-twinkle-1" cx="885" cy="35" r="1.4" />
              <circle className="star-twinkle-2" cx="945" cy="112" r="1" />
              <circle className="star-twinkle-4" cx="1150" cy="52" r="1.4" />
              <circle className="star-twinkle-1" cx="1235" cy="96" r="1" />
              <circle className="star-twinkle-3" cx="1310" cy="34" r="1.7" />
              <circle className="star-twinkle-2" cx="1385" cy="84" r="1.2" />
              <circle className="star-twinkle-4" cx="1510" cy="46" r="1.3" />
              <circle className="star-twinkle-1" cx="1680" cy="74" r="1.1" />
              <circle className="star-twinkle-3" cx="1860" cy="40" r="1.4" />
              <circle className="star-twinkle-2" cx="25" cy="112" r="0.9" />
              <circle className="star-twinkle-4" cx="505" cy="72" r="1" />
              <circle className="star-twinkle-1" cx="1015" cy="45" r="1.1" />
              <circle className="star-twinkle-3" cx="1430" cy="26" r="1.2" />
              <circle className="star-twinkle-2" cx="620" cy="52" fill="#9ED2FF" r="1.5" />
              <circle className="star-twinkle-4" cx="1275" cy="62" fill="#FFE6BA" r="1.4" />
              <circle className="star-twinkle-1" cx="190" cy="54" fill="#9ED2FF" r="1.3" />
            </g>

            <g className="shooting-star-1">
              <line stroke="url(#meteor-trail-right)" strokeLinecap="round" strokeWidth="1.4" x1="110" x2="178" y1="14" y2="30" />
              <circle cx="178" cy="30" fill="#FFFFFF" r="1.5" />
            </g>
            <g className="shooting-star-2">
              <line stroke="url(#meteor-trail-left)" strokeLinecap="round" strokeWidth="1.3" x1="1245" x2="1182" y1="18" y2="31" />
              <circle cx="1182" cy="31" fill="#FFFFFF" r="1.4" />
            </g>
            <g className="shooting-star-3">
              <line stroke="url(#meteor-trail-right)" strokeLinecap="round" strokeWidth="1.2" x1="595" x2="652" y1="8" y2="21" />
              <circle cx="652" cy="21" fill="#E6F5FF" r="1.3" />
            </g>
            <g className="shooting-star-4">
              <line stroke="url(#meteor-trail-left)" strokeLinecap="round" strokeWidth="1.2" x1="920" x2="862" y1="22" y2="34" />
              <circle cx="862" cy="34" fill="#FFE8C2" r="1.3" />
            </g>
          </g>

          <path
            d="M -1600 210 Q 720 96 3040 210 L 3040 820 L -1600 820 Z"
            fill="url(#natural-sky-grad)"
          />

          <g clipPath="url(#atmosphere-below-space-clip)">
            {showNightSkyStars && (
              <g fill="#DFEEFF" opacity="0.55">
                <circle cx="110" cy="245" opacity="0.7" r="1.1" />
                <circle cx="290" cy="210" opacity="0.5" r="0.9" />
                <circle cx="460" cy="260" opacity="0.6" r="1" />
                <circle cx="640" cy="205" opacity="0.75" r="1.2" />
                <circle cx="835" cy="235" opacity="0.65" r="1.1" />
                <circle cx="980" cy="285" opacity="0.5" r="0.9" />
                <circle cx="1220" cy="220" opacity="0.7" r="1.2" />
                <circle cx="1370" cy="295" opacity="0.55" r="1" />
              </g>
            )}

            <g opacity={celestial.opacity}>
              <circle
                cx={celestial.x}
                cy={celestial.y}
                fill="url(#celestial-halo-grad)"
                r={celestial.haloRadius}
              />
              <circle
                cx={celestial.x}
                cy={celestial.y}
                fill={celestial.coreColor}
                r={celestial.radius}
              />
              {celestial.kind === 'moon' && (
                <g>
                  <g fill="#B4CBE0" opacity="0.42">
                    <circle cx={celestial.x - 6} cy={celestial.y - 4} r="5" />
                    <circle cx={celestial.x + 7} cy={celestial.y + 5} r="3.5" />
                    <circle cx={celestial.x + 3} cy={celestial.y - 8} r="2.2" />
                    <circle cx={celestial.x - 2} cy={celestial.y + 8} r="2.8" />
                  </g>
                  {celestial.moonCrescentOffset !== 0 && (
                    <circle
                      cx={celestial.x + celestial.moonCrescentOffset}
                      cy={celestial.y - 2}
                      fill={tPal.skyStops[1]}
                      opacity="0.72"
                      r={celestial.radius - 2}
                    />
                  )}
                </g>
              )}
            </g>

            {wMeta.overcastVeilOpacity > 0 && (
              <path
                d="M -1600 210 Q 720 96 3040 210 L 3040 820 L -1600 820 Z"
                fill="url(#overcast-sky-veil)"
                opacity={wMeta.overcastVeilOpacity}
              />
            )}

            {wMeta.stormFlash && (
              <rect
                className="weather-storm-flash"
                fill="#CFE8FF"
                height="920"
                width="4640"
                x="-1600"
                y="100"
              />
            )}

            <g
              fill={
                environment.timeOfDay === 'dusk'
                  ? '#E8B7A6'
                  : environment.timeOfDay === 'dawn'
                    ? '#F6DFC9'
                    : environment.timeOfDay === 'night'
                      ? '#7892B2'
                      : wMeta.overcastVeilOpacity > 0.3
                        ? '#A8B8C8'
                        : '#F3FAFF'
              }
              opacity={wMeta.cloudOpacity}
            >
              <g className="sky-cloud-drift-slow">
                <use href="#cloud-tile-slow" x="-4400" />
                <use href="#cloud-tile-slow" x="-2200" />
                <use href="#cloud-tile-slow" x="0" />
                <use href="#cloud-tile-slow" x="2200" />
              </g>
              <g className="sky-cloud-drift-mid">
                <use href="#cloud-tile-mid" x="-4400" />
                <use href="#cloud-tile-mid" x="-2200" />
                <use href="#cloud-tile-mid" x="0" />
                <use href="#cloud-tile-mid" x="2200" />
              </g>
              <g className="sky-cloud-drift-fast">
                <use href="#cloud-tile-fast" x="-4400" />
                <use href="#cloud-tile-fast" x="-2200" />
                <use href="#cloud-tile-fast" x="0" />
                <use href="#cloud-tile-fast" x="2200" />
              </g>
            </g>
          </g>

          <path
            d="M -1600 210 Q 720 96 3040 210"
            fill="none"
            stroke="url(#karman-limb-grad)"
            strokeOpacity={tPal.karmanOpacity}
            strokeWidth="12"
          />
          <path
            d="M -1600 210 Q 720 96 3040 210"
            fill="none"
            stroke={tPal.karmanColor}
            strokeOpacity={tPal.karmanOpacity}
            strokeWidth="1.2"
          />
        </g>

        <g id="domain-space" style={{ opacity: getDomainOpacity('space') }}>
          <line stroke="#7DB8FF" strokeDasharray="8 10" strokeOpacity="0.16" x1="-900" x2="2340" y1="80" y2="80" />
          <path
            d="M -900 138 Q 720 40 2340 138"
            fill="none"
            stroke="#9BD0FF"
            strokeDasharray="10 14"
            strokeOpacity="0.28"
            strokeWidth="1.2"
          />

          <g {...assetProps('sat-main', '')}>
            <g ref={hullRefCallbacks['sat-main']}>
              <circle cx="480" cy="82" fill="none" r="28" stroke="#82C974" strokeDasharray="3 3" strokeOpacity="0.28" />
              <rect fill="#1C3848" height="18" rx="1" stroke="#4DD2FF" strokeWidth="1" width="48" x="400" y="74" />
              <line stroke="#4DD2FF" strokeWidth="0.8" x1="416" x2="416" y1="74" y2="92" />
              <line stroke="#4DD2FF" strokeWidth="0.8" x1="432" x2="432" y1="74" y2="92" />
              <line stroke="#4DD2FF" strokeWidth="0.8" x1="400" x2="448" y1="83" y2="83" />
              <rect fill="#1C3848" height="18" rx="1" stroke="#4DD2FF" strokeWidth="1" width="48" x="512" y="74" />
              <line stroke="#4DD2FF" strokeWidth="0.8" x1="528" x2="528" y1="74" y2="92" />
              <line stroke="#4DD2FF" strokeWidth="0.8" x1="544" x2="544" y1="74" y2="92" />
              <line stroke="#4DD2FF" strokeWidth="0.8" x1="512" x2="560" y1="83" y2="83" />
              <rect fill="#2E3722" height="32" rx="2" stroke="#C2B280" strokeWidth="1.5" width="48" x="456" y="67" />
              <rect fill="#111510" height="20" stroke="#5B6743" strokeWidth="1" width="36" x="462" y="73" />
              <path d="M 466 99 Q 480 113 494 99 Z" fill="#948356" stroke="#DFD5BE" strokeWidth="1.2" />
              <line stroke="#DFD5BE" strokeWidth="1.5" x1="480" x2="480" y1="99" y2="115" />
              <circle cx="480" cy="116" fill="#82C974" r="2.5" />
              <circle cx="470" cy="83" fill="#4DD2FF" r="3" />
              <circle className="animate-pulse" cx="490" cy="83" fill="#82C974" r="2" />
            </g>
            <text fill="#FAF6EC" fontFamily="'Chakra Petch', sans-serif" fontSize="10" fontWeight="700" letterSpacing="1" textAnchor="middle" x="480" y="53">
              {isEn ? 'SATELLITE K-SAT-01 [PRIMARY HUB]' : 'СУПУТНИК К-САТ-01 [ГОЛОВНИЙ ШЛЮЗ]'}
            </text>
            <text fill="#82C974" fontFamily="'JetBrains Mono', monospace" fontSize="7.5" textAnchor="middle" x="480" y="63">
              {isEn ? 'LEO ORBIT // 540 KM // 98.4 Gb/s' : 'LEO ORBIT // 540 КМ // ROUTING: 98.4 Gb/s'}
            </text>
            <rect fill="#0B1009" fillOpacity="0.95" height="12" rx="2" stroke="#82C974" strokeOpacity="0.7" strokeWidth="0.9" width="96" x="432" y="119" />
            <text fill="#82C974" fontFamily="'JetBrains Mono', monospace" fontSize="6.5" fontWeight="700" textAnchor="middle" x="480" y="128">
              [PKT_IN: 11010011]
            </text>
          </g>

          <g {...assetProps('sat-sec', '')}>
            <g ref={hullRefCallbacks['sat-sec']}>
              <circle cx="1055" cy="78" fill="none" r="34" stroke="#4DD2FF" strokeDasharray="3 3" strokeOpacity="0.35" />
              <g transform="rotate(-18 1055 78)">
                <ellipse cx="980" cy="58" rx="34" ry="12" fill="#162633" stroke="#4DD2FF" strokeWidth="1.2" />
                <line x1="952" y1="58" x2="1008" y2="58" stroke="#4DD2FF" strokeWidth="0.8" />
                <line x1="980" y1="46" x2="980" y2="70" stroke="#4DD2FF" strokeWidth="0.8" />
                <line x1="1014" y1="58" x2="1035" y2="73" stroke="#DFD5BE" strokeWidth="1.8" />
                <ellipse cx="1130" cy="98" rx="34" ry="12" fill="#162633" stroke="#4DD2FF" strokeWidth="1.2" />
                <line x1="1102" y1="98" x2="1158" y2="98" stroke="#4DD2FF" strokeWidth="0.8" />
                <line x1="1130" y1="86" x2="1130" y2="110" stroke="#4DD2FF" strokeWidth="0.8" />
                <line x1="1075" y1="83" x2="1096" y2="98" stroke="#DFD5BE" strokeWidth="1.8" />
              </g>
              <g id="sar-phased-dish">
                <ellipse cx="1055" cy="101" rx="26" ry="9" fill="#0D161F" stroke="#E8C872" strokeWidth="1.5" />
                <ellipse cx="1055" cy="101" rx="19" ry="6" fill="none" stroke="#4DD2FF" strokeDasharray="2 2" strokeWidth="0.9" />
                <ellipse cx="1055" cy="101" rx="10" ry="3" fill="none" stroke="#82C974" strokeWidth="0.8" />
                <line x1="1055" x2="1055" y1="88" y2="101" stroke="#E8C872" strokeWidth="1.5" />
                <circle cx="1055" cy="101" fill="#4DD2FF" r="2.5" />
              </g>
              <polygon points="1035,63 1055,51 1075,63 1075,88 1055,100 1035,88" fill="url(#sar-gold-shield)" stroke="#FAF6EC" strokeWidth="1.4" />
              <polygon points="1040,66 1055,57 1070,66 1070,85 1055,94 1040,85" fill="#1C261A" stroke="#4DD2FF" strokeWidth="0.8" />
              <line x1="1042" y1="75" x2="1068" y2="75" stroke="#E8C872" strokeWidth="0.9" />
              <circle cx="1055" cy="75" fill="#E8C872" r="4.5" stroke="#FAF6EC" strokeWidth="1" />
              <circle cx="1055" cy="75" fill="#4DD2FF" r="2.2" />
              <circle cx="1055" cy="75" className="animate-ping" fill="none" r="10" stroke="#4DD2FF" strokeWidth="0.9" />
              <line x1="1055" y1="51" x2="1055" y2="39" stroke="#DFD5BE" strokeWidth="1.4" />
              <circle cx="1055" cy="39" fill="#E8C872" r="2" />
            </g>
            <text x="1055" y="25" fill="#FAF6EC" fontFamily="'Chakra Petch', sans-serif" fontSize="9.5" fontWeight="700" letterSpacing="0.8" textAnchor="middle">
              {isEn ? 'SATELLITE K-SAT-02 [SAR-RECON // MESH]' : 'СУПУТНИК К-САТ-02 [SAR-РЕКОН // MESH-NODE]'}
            </text>
            <text x="1055" y="35" fill="#4DD2FF" fontFamily="'JetBrains Mono', monospace" fontSize="7.2" fontWeight="600" textAnchor="middle">
              LEO ORBIT // POLAR // Ka/Ku // 112.4 Gb/s
            </text>
            <rect x="1002" y="113" width="106" height="13" rx="2" fill="#091219" fillOpacity="0.95" stroke="#4DD2FF" strokeOpacity="0.85" strokeWidth="0.9" />
            <text x="1055" y="123" fill="#4DD2FF" fontFamily="'JetBrains Mono', monospace" fontSize="6.8" fontWeight="700" textAnchor="middle">
              [ISL_LASER: LINK 100%]
            </text>
          </g>

          <line
            className="signal-beam-fast pointer-events-none"
            id="beam-k1-burst"
            opacity="0"
            stroke="url(#k1-burst-grad)"
            strokeDasharray="4 3"
            strokeWidth="2.1"
            x1="0"
            x2="0"
            y1="0"
            y2="0"
          />
          <text
            className="pointer-events-none"
            fill="#82FFE0"
            fontFamily="'JetBrains Mono', monospace"
            fontSize="7"
            fontWeight="700"
            id="k1-burst-tag"
            opacity="0"
            textAnchor="middle"
            x="0"
            y="0"
          >
            [K1→SAT: BURST SYNC 240 Gb/s]
          </text>

          <g {...assetProps('space-k1', '')}>
            <g ref={hullRefCallbacks['space-k1']}>
              <ellipse className="k1-engine-pulse" cx="690" cy="56" fill="#4DD2FF" fillOpacity="0.22" rx="18" ry="4" />
              <line stroke="#5CE1FF" strokeLinecap="round" strokeOpacity="0.85" strokeWidth="2.2" x1="664" x2="700" y1="56" y2="56" />
              <line stroke="#FFFFFF" strokeLinecap="round" strokeOpacity="0.95" strokeWidth="1" x1="678" x2="700" y1="56" y2="56" />
              <polygon
                fill="#182B3D"
                points="698,56 710,47 744,56 710,65"
                stroke="#6FDFFF"
                strokeWidth="1.25"
              />
              <polygon fill="#25435E" points="706,56 715,50.5 740,56 715,61.5" />
              <line stroke="#E8C872" strokeWidth="1" x1="709" x2="740" y1="56" y2="56" />
              <circle cx="728" cy="56" fill="#82C974" r="1.8" />
              <circle cx="702" cy="56" fill="#4DD2FF" r="2" />
            </g>
            <rect fill="#08121B" fillOpacity="0.95" height="12" rx="2" stroke="#4DD2FF" strokeWidth="0.9" width="66" x="687" y="32" />
            <text fill="#8CE8FF" fontFamily="'JetBrains Mono', monospace" fontSize="7" fontWeight="700" textAnchor="middle" x="720" y="40.5">
              К1 [STEALTH]
            </text>
          </g>
        </g>

        <g id="domain-air" style={{ opacity: getDomainOpacity('air') }}>
          <g {...assetProps('drone-strike', '')}>
            <g ref={hullRefCallbacks['drone-strike']}>
              <line stroke="#82C974" strokeDasharray="3 4" strokeOpacity="0.6" strokeWidth="1.2" x1="170" x2="210" y1="253" y2="256" />
              <line stroke="#82C974" strokeDasharray="3 4" strokeOpacity="0.6" strokeWidth="1.2" x1="170" x2="210" y1="263" y2="260" />
              <path d="M 285 258 Q 255 251 220 254 L 210 252 L 210 264 L 220 262 Q 255 265 285 258 Z" fill="#383F28" stroke="#C2B280" strokeWidth="1.5" />
              <path d="M 245 256 L 225 188 L 236 188 L 255 256 Z" fill="#4A5335" stroke="#DFD5BE" strokeWidth="1.2" />
              <path d="M 245 260 L 225 328 L 236 328 L 255 260 Z" fill="#4A5335" stroke="#DFD5BE" strokeWidth="1.2" />
              <line stroke="#5B6743" strokeWidth="2" x1="220" x2="195" y1="252" y2="243" />
              <line stroke="#5B6743" strokeWidth="2" x1="220" x2="195" y1="264" y2="273" />
              <path d="M 195 240 L 195 276" stroke="#948356" strokeWidth="2.5" />
              <circle className="rotor-blade" cx="205" cy="258" fill="none" r="7" stroke="#4DD2FF" strokeDasharray="2 2" strokeWidth="1" />
              <circle cx="284" cy="258" fill="#111510" r="5.5" stroke="#4DD2FF" strokeWidth="1.5" />
              <circle cx="285" cy="258" fill="#4DD2FF" r="2.5" />
            </g>
            <rect fill="#070E09" fillOpacity="0.95" height="32" rx="2" stroke="#82C974" strokeWidth="1.1" width="146" x="170" y="334" />
            <text fill="#FAF6EC" fontFamily="'Chakra Petch', sans-serif" fontSize="9" fontWeight="700" textAnchor="middle" x="243" y="347">
              {isEn ? 'RECON-STRIKE «SHARK-RAY»' : 'БПЛА РОЗВІДНИК-УДАРНИК'}
            </text>
            <text fill="#82C974" fontFamily="'JetBrains Mono', monospace" fontSize="7" textAnchor="middle" x="243" y="355">
              {isEn ? 'AUTONOMOUS OPTIC PATROL' : 'SHARK-RAY // АВТОНОМНИЙ РЕЙД'}
            </text>
            <text fill="#4DD2FF" fontFamily="'JetBrains Mono', monospace" fontSize="6.5" fontWeight="700" textAnchor="middle" x="243" y="362">
              TLM: 10101100 [BIT: 18.2M]
            </text>
          </g>

          <g {...assetProps('drone-vampire', '')}>
            <g ref={hullRefCallbacks['drone-vampire']}>
              <line stroke="#948356" strokeWidth="2.2" x1="330" x2="305" y1="398" y2="381" />
              <line stroke="#948356" strokeWidth="2.2" x1="330" x2="355" y1="398" y2="381" />
              <line stroke="#948356" strokeWidth="2.2" x1="330" x2="300" y1="398" y2="398" />
              <line stroke="#948356" strokeWidth="2.2" x1="330" x2="360" y1="398" y2="398" />
              <line stroke="#948356" strokeWidth="2.2" x1="330" x2="305" y1="398" y2="415" />
              <line stroke="#948356" strokeWidth="2.2" x1="330" x2="355" y1="398" y2="415" />
              <circle className="rotor-blade" cx="305" cy="381" fill="none" r="8" stroke="#E8C872" strokeWidth="1.2" />
              <circle className="rotor-blade" cx="355" cy="381" fill="none" r="8" stroke="#E8C872" strokeWidth="1.2" />
              <circle className="rotor-blade" cx="300" cy="398" fill="none" r="8" stroke="#E8C872" strokeWidth="1.2" />
              <circle className="rotor-blade" cx="360" cy="398" fill="none" r="8" stroke="#E8C872" strokeWidth="1.2" />
              <circle className="rotor-blade" cx="305" cy="415" fill="none" r="8" stroke="#E8C872" strokeWidth="1.2" />
              <circle className="rotor-blade" cx="355" cy="415" fill="none" r="8" stroke="#E8C872" strokeWidth="1.2" />
              <polygon fill="#2E3722" points="320,391 340,391 344,398 340,405 320,405 316,398" stroke="#DFD5BE" strokeWidth="1.3" />
              <rect fill="#948356" height="6" rx="1" stroke="#E8C872" strokeWidth="0.8" width="12" x="324" y="405" />
              <circle cx="330" cy="398" fill="#4DD2FF" r="2.5" />
            </g>
            <rect fill="#090E09" fillOpacity="0.95" height="28" rx="2" stroke="#5B6743" strokeWidth="0.9" width="142" x="259" y="345" />
            <text fill="#FAF6EC" fontFamily="'Chakra Petch', sans-serif" fontSize="8.5" fontWeight="700" textAnchor="middle" x="330" y="356">
              {isEn ? 'HEXACOPTER «VAMPIRE»' : 'ГЕКСАКОПТЕР «VAMPIRE»'}
            </text>
            <text fill="#E8C872" fontFamily="'JetBrains Mono', monospace" fontSize="6.8" textAnchor="middle" x="330" y="364">
              {isEn ? 'ALT: 420M // SPD: 45 KM/H' : 'ALT: 420M // SPD: 45 КМ/Г'}
            </text>
            <text fill="#82C974" fontFamily="'JetBrains Mono', monospace" fontSize="6.5" fontWeight="700" textAnchor="middle" x="330" y="371">
              [LINK: SAT-L1 // 110101]
            </text>
          </g>

          <g {...assetProps('drone-leleka', '')}>
            <g ref={hullRefCallbacks['drone-leleka']}>
              <path d="M 1170 198 L 1250 198 L 1258 195 L 1258 201 L 1250 198 Z" fill="#383F28" stroke="#DFD5BE" strokeWidth="1.2" />
              <path d="M 1205 198 L 1185 163 L 1196 163 L 1218 198 Z" fill="#4A5335" stroke="#C2B280" strokeWidth="1.1" />
              <path d="M 1205 198 L 1185 233 L 1196 233 L 1218 198 Z" fill="#4A5335" stroke="#C2B280" strokeWidth="1.1" />
              <line stroke="#DFD5BE" strokeWidth="1.5" x1="1170" x2="1162" y1="198" y2="190" />
              <circle className="rotor-blade" cx="1167" cy="198" fill="none" r="6" stroke="#4DD2FF" strokeWidth="1" />
              <circle cx="1244" cy="199" fill="#4DD2FF" r="2.2" />
            </g>
            <rect fill="#090E09" fillOpacity="0.95" height="28" rx="2" stroke="#5B6743" strokeWidth="0.9" width="136" x="1142" y="238" />
            <text fill="#FAF6EC" fontFamily="'Chakra Petch', sans-serif" fontSize="8.5" fontWeight="700" textAnchor="middle" x="1210" y="249">
              {isEn ? 'RECON UAV «LELEKA-100»' : 'БПЛА «LELEKA-100»'}
            </text>
            <text fill="#4DD2FF" fontFamily="'JetBrains Mono', monospace" fontSize="6.8" textAnchor="middle" x="1210" y="257">
              {isEn ? 'ALT: 1200M // SPD: 85 KM/H' : 'ALT: 1200M // SPD: 85 КМ/Г'}
            </text>
            <text fill="#82C974" fontFamily="'JetBrains Mono', monospace" fontSize="6.5" fontWeight="700" textAnchor="middle" x="1210" y="264">
              [OPTIC_SYNC // 011011]
            </text>
          </g>

          <g {...assetProps('drone-kamikaze', '')}>
            <g ref={hullRefCallbacks['drone-kamikaze']}>
              <path d="M 95 495 L 165 495 L 175 495 L 165 492 L 95 492 Z" fill="#383F28" stroke="#E8C872" strokeWidth="1.3" />
              <path d="M 142 493 L 126 468 L 134 468 L 150 493 Z" fill="#5B6743" stroke="#DFD5BE" strokeWidth="1" />
              <path d="M 142 495 L 126 520 L 134 520 L 150 495 Z" fill="#5B6743" stroke="#DFD5BE" strokeWidth="1" />
              <path d="M 110 493 L 98 475 L 104 475 L 116 493 Z" fill="#4A5335" stroke="#C2B280" strokeWidth="1" />
              <path d="M 110 495 L 98 513 L 104 513 L 116 495 Z" fill="#4A5335" stroke="#C2B280" strokeWidth="1" />
              <polygon fill="#E8C872" points="165,491 178,493.5 165,496" />
              <circle cx="162" cy="493.5" fill="#4DD2FF" r="2" />
              <circle className="rotor-blade" cx="93" cy="493.5" fill="none" r="5" stroke="#82C974" strokeWidth="1" />
            </g>
            <rect fill="#090E09" fillOpacity="0.95" height="28" rx="2" stroke="#5B6743" strokeWidth="0.9" width="134" x="63" y="526" />
            <text fill="#FAF6EC" fontFamily="'Chakra Petch', sans-serif" fontSize="8.5" fontWeight="700" textAnchor="middle" x="130" y="537">
              {isEn ? 'LOITERING «RAM-2X»' : 'БАРАЖУЮЧИЙ «RAM-2X»'}
            </text>
            <text fill="#E8C872" fontFamily="'JetBrains Mono', monospace" fontSize="6.8" textAnchor="middle" x="130" y="545">
              {isEn ? 'ALT: 310M // SPD: 140 KM/H' : 'ALT: 310M // SPD: 140 КМ/Г'}
            </text>
            <text fill="#82C974" fontFamily="'JetBrains Mono', monospace" fontSize="6.5" fontWeight="700" textAnchor="middle" x="130" y="552">
              [ARMED // TRG_LOCK]
            </text>
          </g>

          <g {...assetProps('drone-fpv', '')}>
            <g ref={hullRefCallbacks['drone-fpv']}>
              <rect fill="#2E3722" height="20" rx="3" stroke="#DFD5BE" strokeWidth="1.5" width="20" x="1190" y="382" />
              <circle cx="1200" cy="392" fill="#111510" r="4" stroke="#E8C872" strokeWidth="1" />
              <line stroke="#948356" strokeWidth="2.5" x1="1192" x2="1175" y1="384" y2="367" />
              <line stroke="#948356" strokeWidth="2.5" x1="1208" x2="1225" y1="384" y2="367" />
              <line stroke="#948356" strokeWidth="2.5" x1="1192" x2="1175" y1="400" y2="417" />
              <line stroke="#948356" strokeWidth="2.5" x1="1208" x2="1225" y1="400" y2="417" />
              <circle className="rotor-blade" cx="1175" cy="367" fill="none" r="9" stroke="#82C974" strokeWidth="1.2" />
              <circle className="rotor-blade" cx="1225" cy="367" fill="none" r="9" stroke="#82C974" strokeWidth="1.2" />
              <circle className="rotor-blade" cx="1175" cy="417" fill="none" r="9" stroke="#82C974" strokeWidth="1.2" />
              <circle className="rotor-blade" cx="1225" cy="417" fill="none" r="9" stroke="#82C974" strokeWidth="1.2" />
              <polygon fill="#4DD2FF" points="1210,389 1218,386 1218,398 1210,395" />
              <rect fill="#383F28" height="12" stroke="#C2B280" strokeWidth="1" width="12" x="1255" y="347" />
              <circle className="rotor-blade" cx="1250" cy="342" fill="none" r="5" stroke="#4DD2FF" strokeWidth="0.8" />
              <circle className="rotor-blade" cx="1272" cy="342" fill="none" r="5" stroke="#4DD2FF" strokeWidth="0.8" />
              <rect fill="#383F28" height="12" stroke="#C2B280" strokeWidth="1" width="12" x="1140" y="437" />
              <circle className="rotor-blade" cx="1135" cy="432" fill="none" r="5" stroke="#4DD2FF" strokeWidth="0.8" />
              <circle className="rotor-blade" cx="1157" cy="432" fill="none" r="5" stroke="#4DD2FF" strokeWidth="0.8" />
            </g>
            <rect fill="#090E09" fillOpacity="0.95" height="30" rx="2" stroke="#5B6743" strokeWidth="0.9" width="140" x="1130" y="456" />
            <text fill="#FAF6EC" fontFamily="'Chakra Petch', sans-serif" fontSize="9" fontWeight="700" textAnchor="middle" x="1200" y="467">
              {isEn ? 'FPV SWARM CLUSTER' : 'РОЙОВИЙ КЛАСТЕР FPV'}
            </text>
            <text fill="#E8C872" fontFamily="'JetBrains Mono', monospace" fontSize="7" textAnchor="middle" x="1200" y="475">
              {isEn ? 'SWARM MESH // AI TARGETING' : 'СІТКА РОЮ // НАВЕДЕННЯ ШІ'}
            </text>
            <text fill="#82C974" fontFamily="'JetBrains Mono', monospace" fontSize="6.5" fontWeight="700" textAnchor="middle" x="1200" y="483">
              01101001 [SWARM_LAT: 4ms]
            </text>
          </g>

          <g {...assetProps('swarm-left', '')}>
            <g ref={hullRefCallbacks['swarm-left']}>
              <line stroke="#82C974" strokeDasharray="3 3" strokeOpacity="0.65" strokeWidth="1" x1="255" x2="285" y1="522" y2="507" />
              <line stroke="#82C974" strokeDasharray="3 3" strokeOpacity="0.65" strokeWidth="1" x1="285" x2="315" y1="507" y2="522" />
              <line stroke="#82C974" strokeDasharray="3 3" strokeOpacity="0.65" strokeWidth="1" x1="255" x2="270" y1="522" y2="552" />
              <line stroke="#82C974" strokeDasharray="3 3" strokeOpacity="0.65" strokeWidth="1" x1="315" x2="300" y1="522" y2="552" />
              <line stroke="#82C974" strokeDasharray="3 3" strokeOpacity="0.65" strokeWidth="1" x1="270" x2="300" y1="552" y2="552" />
              <line stroke="#4DD2FF" strokeDasharray="2 3" strokeOpacity="0.5" strokeWidth="0.9" x1="285" x2="285" y1="507" y2="542" />
              {[
                { x: 280, y: 502, c: '#82C974' },
                { x: 250, y: 517, c: '#4DD2FF' },
                { x: 310, y: 517, c: '#4DD2FF' },
                { x: 265, y: 547, c: '#E8C872' },
                { x: 295, y: 547, c: '#E8C872' },
              ].map((d, idx) => (
                <g key={idx}>
                  <rect fill="#2E3722" height="10" rx="2" stroke="#DFD5BE" strokeWidth="1" width="10" x={d.x} y={d.y} />
                  <circle className="rotor-blade" cx={d.x - 3} cy={d.y - 3} fill="none" r="4" stroke={d.c} strokeWidth="0.9" />
                  <circle className="rotor-blade" cx={d.x + 13} cy={d.y - 3} fill="none" r="4" stroke={d.c} strokeWidth="0.9" />
                  <circle className="rotor-blade" cx={d.x - 3} cy={d.y + 13} fill="none" r="4" stroke={d.c} strokeWidth="0.9" />
                  <circle className="rotor-blade" cx={d.x + 13} cy={d.y + 13} fill="none" r="4" stroke={d.c} strokeWidth="0.9" />
                </g>
              ))}
            </g>
            <rect fill="#090E09" fillOpacity="0.95" height="28" rx="2" stroke="#5B6743" strokeWidth="0.9" width="132" x="219" y="569" />
            <text fill="#FAF6EC" fontFamily="'Chakra Petch', sans-serif" fontSize="8.5" fontWeight="700" textAnchor="middle" x="285" y="580">
              {isEn ? 'ASSAULT SWARM [5x]' : 'РІЙ FPV-ШТУРМ [5x]'}
            </text>
            <text fill="#82C974" fontFamily="'JetBrains Mono', monospace" fontSize="6.8" textAnchor="middle" x="285" y="588">
              {isEn ? 'SYNC STRIKE // 10110' : 'СИНХРОННИЙ УДАР // 10110'}
            </text>
            <text fill="#4DD2FF" fontFamily="'JetBrains Mono', monospace" fontSize="6.5" fontWeight="700" textAnchor="middle" x="285" y="595">
              [MESH_SYNC: 2ms]
            </text>
          </g>

          <g {...assetProps('swarm-right', '')}>
            <g ref={hullRefCallbacks['swarm-right']}>
              <line stroke="#4DD2FF" strokeDasharray="3 3" strokeOpacity="0.65" strokeWidth="1" x1="1215" x2="1250" y1="540" y2="525" />
              <line stroke="#4DD2FF" strokeDasharray="3 3" strokeOpacity="0.65" strokeWidth="1" x1="1250" x2="1285" y1="525" y2="540" />
              <line stroke="#4DD2FF" strokeDasharray="3 3" strokeOpacity="0.65" strokeWidth="1" x1="1215" x2="1230" y1="540" y2="570" />
              <line stroke="#4DD2FF" strokeDasharray="3 3" strokeOpacity="0.65" strokeWidth="1" x1="1285" x2="1270" y1="540" y2="570" />
              <line stroke="#4DD2FF" strokeDasharray="3 3" strokeOpacity="0.65" strokeWidth="1" x1="1230" x2="1270" y1="570" y2="570" />
              {[
                { x: 1245, y: 520, c: '#82C974' },
                { x: 1210, y: 535, c: '#4DD2FF' },
                { x: 1280, y: 535, c: '#4DD2FF' },
                { x: 1225, y: 565, c: '#82C974' },
                { x: 1265, y: 565, c: '#82C974' },
              ].map((d, idx) => (
                <g key={idx}>
                  <rect fill="#2E3722" height="10" rx="2" stroke="#4DD2FF" strokeWidth="1" width="10" x={d.x} y={d.y} />
                  <circle className="rotor-blade" cx={d.x - 3} cy={d.y - 3} fill="none" r="4" stroke={d.c} strokeWidth="0.9" />
                  <circle className="rotor-blade" cx={d.x + 13} cy={d.y - 3} fill="none" r="4" stroke={d.c} strokeWidth="0.9" />
                  <circle className="rotor-blade" cx={d.x - 3} cy={d.y + 13} fill="none" r="4" stroke={d.c} strokeWidth="0.9" />
                  <circle className="rotor-blade" cx={d.x + 13} cy={d.y + 13} fill="none" r="4" stroke={d.c} strokeWidth="0.9" />
                </g>
              ))}
            </g>
            <rect fill="#090E09" fillOpacity="0.95" height="28" rx="2" stroke="#5B6743" strokeWidth="0.9" width="136" x="1182" y="591" />
            <text fill="#FAF6EC" fontFamily="'Chakra Petch', sans-serif" fontSize="8.5" fontWeight="700" textAnchor="middle" x="1250" y="602">
              {isEn ? 'RECON SWARM [5x]' : 'РІЙ РОЗВІДНИКІВ [5x]'}
            </text>
            <text fill="#4DD2FF" fontFamily="'JetBrains Mono', monospace" fontSize="6.8" textAnchor="middle" x="1250" y="610">
              {isEn ? 'LITTORAL PATROL // LIDAR' : 'МОРСЬКИЙ ДОЗОР // LIDAR'}
            </text>
            <text fill="#82C974" fontFamily="'JetBrains Mono', monospace" fontSize="6.5" fontWeight="700" textAnchor="middle" x="1250" y="617">
              [OPTIC_GRID: 010110]
            </text>
          </g>

          <g {...assetProps('swarm-center', '')}>
            <g ref={hullRefCallbacks['swarm-center']}>
              <line stroke="#E8C872" strokeDasharray="3 3" strokeOpacity="0.65" strokeWidth="1" x1="705" x2="740" y1="216" y2="204" />
              <line stroke="#E8C872" strokeDasharray="3 3" strokeOpacity="0.65" strokeWidth="1" x1="740" x2="775" y1="204" y2="216" />
              <line stroke="#E8C872" strokeDasharray="3 3" strokeOpacity="0.65" strokeWidth="1" x1="705" x2="740" y1="216" y2="231" />
              <line stroke="#E8C872" strokeDasharray="3 3" strokeOpacity="0.65" strokeWidth="1" x1="775" x2="740" y1="216" y2="231" />
              {[
                { x: 735.5, y: 199.5, c: '#82C974' },
                { x: 700.5, y: 211.5, c: '#4DD2FF' },
                { x: 770.5, y: 211.5, c: '#4DD2FF' },
                { x: 735.5, y: 226.5, c: '#E8C872' },
              ].map((d, idx) => (
                <g key={idx}>
                  <rect fill="#2E3722" height="9" rx="2" stroke="#E8C872" strokeWidth="1" width="9" x={d.x} y={d.y} />
                  <circle className="rotor-blade" cx={d.x - 2.5} cy={d.y - 2.5} fill="none" r="3.5" stroke={d.c} strokeWidth="0.9" />
                  <circle className="rotor-blade" cx={d.x + 11.5} cy={d.y - 2.5} fill="none" r="3.5" stroke={d.c} strokeWidth="0.9" />
                  <circle className="rotor-blade" cx={d.x - 2.5} cy={d.y + 11.5} fill="none" r="3.5" stroke={d.c} strokeWidth="0.9" />
                  <circle className="rotor-blade" cx={d.x + 11.5} cy={d.y + 11.5} fill="none" r="3.5" stroke={d.c} strokeWidth="0.9" />
                </g>
              ))}
            </g>
            <rect fill="#090E09" fillOpacity="0.95" height="24" rx="2" stroke="#5B6743" strokeWidth="0.9" width="136" x="672" y="244" />
            <text fill="#FAF6EC" fontFamily="'Chakra Petch', sans-serif" fontSize="8" fontWeight="700" textAnchor="middle" x="740" y="254">
              {isEn ? 'TACTICAL RELAY SWARM [4x]' : 'ТАКТИЧНИЙ РІЙ-РЕЛЕ [4x]'}
            </text>
            <text fill="#E8C872" fontFamily="'JetBrains Mono', monospace" fontSize="6.5" textAnchor="middle" x="740" y="263">
              [MESH_RELAY // 110010]
            </text>
          </g>
        </g>

        <g id="domain-ground" style={{ opacity: getDomainOpacity('ground') }}>
          <path
            d="M -900 662 C -540 644, -220 658, 0 652 C 130 648, 220 628, 330 638 C 430 647, 500 622, 610 626 C 720 630, 810 644, 920 622 C 1020 605, 1110 646, 1210 688 C 1270 714, 1340 738, 1460 746 L 1460 1200 L -900 1200 Z"
            fill="url(#terrain-distant-ridge)"
          />
          <path
            d="M -900 662 C -540 644, -220 658, 0 652 C 130 648, 220 628, 330 638 C 430 647, 500 622, 610 626 C 720 630, 810 644, 920 622 C 1020 605, 1110 646, 1210 688"
            fill="none"
            stroke={sPal.distantRidgeStroke}
            strokeOpacity="0.34"
            strokeWidth="1.2"
          />

          <g fill="#EAF3FA" opacity={sPal.snowCapsOpacity}>
            <path d="M 192 640 C 218 630, 248 630, 276 635 L 258 643 L 236 639 L 214 645 Z" />
            <path d="M 526 632 C 556 623, 594 623, 626 627 L 605 636 L 578 631 L 550 637 Z" />
            <path d="M 942 618 C 974 606, 1004 607, 1034 619 L 1012 628 L 986 621 L 962 627 Z" />
          </g>

          <path
            d="M -900 694 C -520 676, -180 686, 40 682 C 180 679, 280 664, 410 674 C 530 684, 650 660, 790 666 C 920 671, 1025 688, 1145 734 L 1160 1200 L -900 1200 Z"
            fill="url(#terrain-mid-hills)"
          />
          <path
            d="M 105 679 C 114 666, 128 666, 136 675 C 145 662, 162 661, 172 673 C 182 660, 198 662, 206 673 C 216 664, 232 665, 240 676 C 250 666, 266 668, 274 677 L 105 681 Z"
            fill="url(#treeline-grad)"
            opacity="0.88"
          />
          <path
            d="M 650 668 C 660 654, 675 654, 684 664 C 694 651, 712 650, 722 662 C 734 650, 750 652, 760 663 C 772 652, 788 654, 797 665 C 808 656, 822 658, 832 668 L 650 671 Z"
            fill="url(#treeline-grad)"
            opacity="0.84"
          />

          <path
            d="M -900 714 C -560 704, -220 716, 0 712 C 120 710, 210 698, 325 708 C 430 717, 520 693, 645 698 C 765 703, 865 684, 985 698 C 1045 705, 1092 726, 1125 742 C 1098 752, 1082 764, 1068 788 C 1046 828, 1036 900, 1024 1020 L 1015 1200 L -900 1200 Z"
            fill="url(#terrain-foreground-earth)"
          />
          <path
            d="M -900 742 C -480 726, -120 748, 240 732 C 520 720, 760 714, 1042 738 C 1072 742, 1084 756, 1068 784 C 1046 824, 1036 898, 1024 1020 L 1015 1200 L -900 1200 Z"
            fill="url(#terrain-strata-warm)"
          />
          <path
            d="M -900 818 C -420 792, 60 822, 460 798 C 720 782, 900 792, 1052 812 L 1015 1200 L -900 1200 Z"
            fill="#0C1009"
            fillOpacity={environment.season === 'winter' ? 0.24 : 0.46}
          />

          <path
            d="M -900 714 C -560 704, -220 716, 0 712 C 120 710, 210 698, 325 708 C 430 717, 520 693, 645 698 C 765 703, 865 684, 985 698 C 1032 703, 1072 718, 1106 734"
            fill="none"
            stroke={sPal.grassLipColor}
            strokeLinecap="round"
            strokeOpacity={environment.season === 'winter' ? 0.85 : 0.6}
            strokeWidth={environment.season === 'winter' ? 2.4 : 1.6}
          />

          <path
            d="M 1022 703 C 1062 712, 1098 728, 1125 742 C 1098 752, 1082 764, 1068 788 C 1046 828, 1036 900, 1024 1020 L 1015 1200 L 992 1200 C 1004 1020, 1016 832, 1042 784 C 1056 756, 1066 742, 1052 728 C 1038 714, 1026 708, 1022 703 Z"
            fill="url(#shore-sand-grad)"
            opacity="0.86"
          />

          <g className="pointer-events-none" id="war-scarred-terrain">
            <path
              d="M -120 755 C 120 742, 340 760, 560 744 C 740 731, 870 735, 995 752"
              fill="none"
              stroke="#14180F"
              strokeDasharray="12 4"
              strokeOpacity="0.45"
              strokeWidth="2.4"
            />
            <path
              d="M -120 762 C 120 749, 340 767, 560 751 C 740 738, 870 742, 995 759"
              fill="none"
              stroke="#14180F"
              strokeDasharray="12 4"
              strokeOpacity="0.4"
              strokeWidth="2.2"
            />

            {[
              { cx: 132, cy: 734, rx: 22, ry: 7.5 },
              { cx: 318, cy: 750, rx: 29, ry: 9.5 },
              { cx: 545, cy: 722, rx: 19, ry: 6.5 },
              { cx: 778, cy: 738, rx: 32, ry: 10 },
              { cx: 882, cy: 710, rx: 21, ry: 7 },
            ].map((c, idx) => (
              <g key={idx}>
                <ellipse cx={c.cx} cy={c.cy} fill="#0D0F0A" fillOpacity="0.52" rx={c.rx * 1.45} ry={c.ry * 1.35} />
                <ellipse
                  cx={c.cx}
                  cy={c.cy}
                  fill="#171611"
                  rx={c.rx}
                  ry={c.ry}
                  stroke={sPal.strataStops[0]}
                  strokeOpacity="0.65"
                  strokeWidth="1.2"
                />
                <ellipse cx={c.cx} cy={c.cy + 1.2} fill="#080906" rx={c.rx * 0.64} ry={c.ry * 0.58} />
                <path
                  d={`M ${c.cx - c.rx * 0.85} ${c.cy + 1.5} Q ${c.cx} ${c.cy - c.ry * 0.65} ${c.cx + c.rx * 0.85} ${c.cy + 1.5}`}
                  fill="none"
                  stroke="#0A0B08"
                  strokeOpacity="0.7"
                  strokeWidth="1.1"
                />
              </g>
            ))}

            <g stroke="#29241B" strokeLinecap="round" strokeWidth="1.8">
              <path d="M 195 679 L 195 662 L 191 656 M 195 664 L 201 658" fill="none" />
              <path d="M 692 666 L 693 649 L 689 643 M 693 653 L 698 647" fill="none" />
              <path d="M 848 666 L 847 652 L 852 646" fill="none" />
            </g>
          </g>

          <ellipse cx="1054" cy="754" fill="#3B3A2C" rx="8" ry="3.5" stroke="#85774F" strokeOpacity="0.45" strokeWidth="0.8" />
          <path d="M 308 708 Q 312 699 316 708 M 912 693 Q 916 684 920 693" fill="none" stroke={sPal.floraStroke} strokeLinecap="round" strokeOpacity="0.62" strokeWidth="1.1" />

          <path d="M -900 744 C -480 732, -80 738, 280 726 C 560 716, 790 722, 1058 742" fill="none" stroke="#C2B280" strokeDasharray="10 8" strokeOpacity="0.2" strokeWidth="1" />
          <path d="M -900 788 C -440 772, 20 792, 420 778 C 700 768, 890 776, 1044 794" fill="none" stroke="#82C974" strokeDasharray="14 10" strokeOpacity="0.16" strokeWidth="1" />

          <g {...assetProps('ugv-logist', '')}>
            <g ref={hullRefCallbacks['ugv-logist']}>
              <rect fill="#282F1F" height="24" rx="2" stroke="#5B6743" strokeWidth="1.2" width="105" x="25" y="726" />
              <line stroke="#DFD5BE" strokeLinecap="round" strokeWidth="2" x1="28" x2="115" y1="722" y2="722" />
              <rect fill="#4A5335" height="10" stroke="#C2B280" strokeWidth="0.8" width="18" x="38" y="716" />
              <rect fill="#383F28" height="12" stroke="#C2B280" strokeWidth="0.8" width="22" x="60" y="714" />
              <path d="M 105 726 L 126 732 L 126 746 L 105 750 Z" fill="#3D472D" stroke="#C2B280" strokeWidth="1" />
              <circle cx="120" cy="733" fill="#4DD2FF" r="2.2" />
              <polygon
                className="pointer-events-none"
                fill="url(#headlight-cone-grad)"
                opacity={lightsOpacity}
                points="126,734 224,714 224,758 126,742"
              />
              <line stroke="#DFD5BE" strokeLinecap="round" strokeWidth="1.5" x1="30" x2="30" y1="722" y2="702" />
              <circle className="animate-pulse" cx="30" cy="700" fill="#82C974" r="1.5" />
              {[36, 75, 114].map((wx) => (
                <g key={wx} className="wheel-spin">
                  <circle cx={wx} cy="754" fill="#151A13" r="11" stroke="#383F28" strokeWidth="1.5" />
                  <circle cx={wx} cy="754" fill="#2E3722" r="5" stroke="#C2B280" strokeWidth="1" />
                  <line stroke="#5B6743" strokeWidth="1" x1={wx} x2={wx} y1="745" y2="763" />
                  <line stroke="#5B6743" strokeWidth="1" x1={wx - 9} x2={wx + 9} y1="754" y2="754" />
                </g>
              ))}
            </g>
            <g id="ew-jammed-tag-ugv-logist" opacity="0">
              <rect fill="#2A0F0F" height="11" rx="2" stroke="#FF6B6B" strokeWidth="0.8" width="76" x="37" y="694" />
              <text fill="#FF8E8E" fontFamily="'JetBrains Mono', monospace" fontSize="6.5" fontWeight="700" textAnchor="middle" x="75" y="702">
                [EW NO-SIGNAL]
              </text>
            </g>
            <rect fill="#090E09" fillOpacity="0.95" height="28" rx="2" stroke="#5B6743" strokeWidth="0.9" width="134" x="8" y="772" />
            <text fill="#FAF6EC" fontFamily="'Chakra Petch', sans-serif" fontSize="8.5" fontWeight="700" textAnchor="middle" x="75" y="783">
              {isEn ? 'LOGISTICS UGV «KABAN»' : 'НРК ЛОГІСТ «КАБАН»'}
            </text>
            <text fill="#82C974" fontFamily="'JetBrains Mono', monospace" fontSize="7" textAnchor="middle" x="75" y="792">
              {isEn ? '6x6 AUTONOMOUS TRANSPORT' : '6х6 АВТОНОМНИЙ ТРАНСПОРТ'}
            </text>
            <text fill="#4DD2FF" fontFamily="'JetBrains Mono', monospace" fontSize="6.5" textAnchor="middle" x="75" y="799">
              [100101] PWR: 94%
            </text>
          </g>

          <g {...assetProps('ugv-combat', '')}>
            <g ref={hullRefCallbacks['ugv-combat']}>
              <polygon fill="url(#armor-gradient)" points="160,724 185,696 280,696 295,716 295,732 155,732" stroke="#C2B280" strokeWidth="1.2" />
              <line stroke="#948356" strokeWidth="0.8" x1="190" x2="190" y1="700" y2="728" />
              <line stroke="#948356" strokeWidth="0.8" x1="250" x2="250" y1="700" y2="728" />
              <polygon fill="#E8EDDC" points="166,694 188,690 190,693 168,697" stroke="#4DD2FF" strokeWidth="0.8" />
              <line stroke="#C2B280" strokeWidth="1.5" x1="178" x2="178" y1="693" y2="702" />
              <line stroke="#DFD5BE" strokeWidth="1.6" x1="198" x2="198" y1="696" y2="674" />
              <circle className="animate-ping" cx="198" cy="674" fill="#82C974" r="2.2" />
              <polygon
                className="pointer-events-none"
                fill="url(#headlight-cone-grad)"
                opacity={lightsOpacity}
                points="294,717 396,698 396,742 294,725"
              />
              <path d="M 160 747 L 285 747 A 9 9 0 0 0 294 738 L 288 732 L 155 732 L 150 738 A 9 9 0 0 0 160 747 Z" fill="#131711" stroke="#5B6743" strokeWidth="1.4" />
              {[164, 184, 204, 224, 244, 264, 284].map((cx) => (
                <React.Fragment key={cx}>
                  <circle cx={cx} cy="739" fill="#2E3722" r="6.5" stroke="#C2B280" strokeWidth="1" />
                  <circle cx={cx} cy="739" fill="#111510" r="2.5" />
                </React.Fragment>
              ))}
              <g className="shablya-turret-aim" id="turret-shablya">
                <rect fill="#1E2417" height="4" rx="1" stroke="#DFD5BE" strokeWidth="1" width="36" x="220" y="694" />
                <polygon fill="#3B462C" points="222,694 228,678 252,678 256,694" stroke="#DFD5BE" strokeWidth="1.2" />
                <line stroke="#DFD5BE" strokeLinecap="round" strokeWidth="4" x1="246" x2="292" y1="684" y2="684" />
                <line stroke="#82C974" strokeWidth="5" x1="292" x2="298" y1="684" y2="684" />
                <rect fill="#111510" height="9" rx="1.5" stroke="#4DD2FF" strokeWidth="1.2" width="16" x="236" y="670" />
                <circle cx="241" cy="674.5" fill="#4DD2FF" r="2.2" />
                <circle cx="248" cy="674.5" fill="#E8C872" r="1.5" />
              </g>
            </g>
            <g id="ew-jammed-tag-ugv-combat" opacity="0">
              <rect fill="#2A0F0F" height="11" rx="2" stroke="#FF6B6B" strokeWidth="0.8" width="76" x="190" y="655" />
              <text fill="#FF8E8E" fontFamily="'JetBrains Mono', monospace" fontSize="6.5" fontWeight="700" textAnchor="middle" x="228" y="663">
                [EW NO-SIGNAL]
              </text>
            </g>
            <rect fill="#090E09" fillOpacity="0.95" height="30" rx="2" stroke="#5B6743" strokeWidth="0.9" width="144" x="156" y="754" />
            <text fill="#FAF6EC" fontFamily="'Chakra Petch', sans-serif" fontSize="8.5" fontWeight="700" textAnchor="middle" x="228" y="765">
              {isEn ? 'COMBAT UGV «SHABLYA-M»' : 'НРК ВОГНЕВИЙ «ШАБЛЯ-М»'}
            </text>
            <text fill="#82C974" fontFamily="'JetBrains Mono', monospace" fontSize="7" textAnchor="middle" x="228" y="774">
              {isEn ? '12.7MM REMOTE TURRET' : 'ДИСТАНЦІЙНА ТУРЕЛЬ 12.7ММ'}
            </text>
            <text fill="#E8C872" fontFamily="'JetBrains Mono', monospace" fontSize="6.5" fontWeight="700" textAnchor="middle" x="228" y="781">
              11011001 [LINK: STARLINK]
            </text>
          </g>

          <g {...assetProps('ugv-dog', '')}>
            <g ref={hullRefCallbacks['ugv-dog']}>
              <ellipse cx="432" cy="785" fill="#070A06" fillOpacity="0.65" rx="34" ry="4.5" />
              <polygon
                fill="#1D261B"
                points="398,771 416,754 452,754 470,766 462,774 402,774"
                stroke="#C2B280"
                strokeWidth="1.35"
              />
              <polygon
                fill="#2E3B28"
                points="414,757 448,757 464,766 410,768"
                stroke="#82C974"
                strokeOpacity="0.6"
                strokeWidth="0.7"
              />
              <polygon fill="#09151E" points="452,760 468,765 462,769 450,765" stroke="#4DD2FF" strokeWidth="1" />
              <line stroke="#4DD2FF" strokeLinecap="round" strokeWidth="1.5" x1="454" x2="465" y1="764" y2="766" />
              <polygon
                className="pointer-events-none"
                fill="url(#headlight-cone-grad)"
                opacity={lightsOpacity}
                points="468,763 546,748 546,782 468,770"
              />
              <rect fill="#0E151B" height="6" rx="2" stroke="#4DD2FF" strokeWidth="1.1" width="22" x="421" y="747" />
              <line stroke="#4DD2FF" strokeWidth="1.5" x1="424" x2="440" y1="750" y2="750" />
              <line stroke="#82C974" strokeLinecap="round" strokeWidth="1.2" x1="418" x2="413" y1="754" y2="740" />
              <circle cx="413" cy="740" fill="#82C974" r="1.2" />

              {[408, 432, 456].map((ox) => (
                <g key={ox} className="omni-drive-spin">
                  <circle cx={ox} cy="777" fill="#101410" r="7.5" stroke="#C2B280" strokeWidth="1.2" />
                  <circle cx={ox} cy="777" fill="none" r="4.2" stroke="#4DD2FF" strokeDasharray="2.5 2" strokeWidth="0.9" />
                  <circle cx={ox} cy="777" fill="#82C974" r="1.6" />
                </g>
              ))}
            </g>
            <g id="ew-jammed-tag-ugv-dog" opacity="0">
              <rect fill="#2A0F0F" height="11" rx="2" stroke="#FF6B6B" strokeWidth="0.8" width="76" x="394" y="728" />
              <text fill="#FF8E8E" fontFamily="'JetBrains Mono', monospace" fontSize="6.5" fontWeight="700" textAnchor="middle" x="432" y="736">
                [EW NO-SIGNAL]
              </text>
            </g>
            <rect fill="#090E09" fillOpacity="0.95" height="28" rx="2" stroke="#4DD2FF" strokeOpacity="0.7" strokeWidth="0.9" width="136" x="364" y="794" />
            <text fill="#FAF6EC" fontFamily="'Chakra Petch', sans-serif" fontSize="8.5" fontWeight="700" textAnchor="middle" x="432" y="805">
              {isEn ? 'STEALTH UGV «SPECTRE-X»' : 'СТЕЛС-ПЛАТФОРМА «СПЕКТР-Х»'}
            </text>
            <text fill="#4DD2FF" fontFamily="'JetBrains Mono', monospace" fontSize="7" textAnchor="middle" x="432" y="813">
              {isEn ? 'OMNI-DRIVE // 360° LIDAR' : 'ОМНІ-ПРИВІД // 360° LIDAR'}
            </text>
            <text fill="#82C974" fontFamily="'JetBrains Mono', monospace" fontSize="6.5" fontWeight="700" textAnchor="middle" x="432" y="820">
              011001 [SLAM: REALTIME]
            </text>
          </g>

          <g {...assetProps('ugv-sapper', '')}>
            <g ref={hullRefCallbacks['ugv-sapper']}>
              <rect fill="#2D3523" height="18" rx="2" stroke="#C2B280" strokeWidth="1.2" width="60" x="640" y="750" />
              <path d="M 638 767 L 698 767 A 6 6 0 0 0 704 761 L 698 757 L 638 757 A 6 6 0 0 0 638 767 Z" fill="#151A13" stroke="#5B6743" strokeWidth="1" />
              {[646, 660, 674, 688].map((cx) => (
                <circle key={cx} cx={cx} cy="762" fill="#383F28" r="4" stroke="#DFD5BE" strokeWidth="0.8" />
              ))}
              <g className="ugv-sapper-work" id="sapper-mechanical-arm">
                <circle cx="672" cy="750" fill="#DFD5BE" r="3.5" stroke="#111510" strokeWidth="1" />
                <line stroke="#C2B280" strokeLinecap="round" strokeWidth="3" x1="672" x2="685" y1="750" y2="732" />
                <circle cx="685" cy="732" fill="#4DD2FF" r="2.5" />
                <line stroke="#DFD5BE" strokeLinecap="round" strokeWidth="2.5" x1="685" x2="704" y1="732" y2="728" />
                <line stroke="#E8C872" strokeLinecap="round" strokeWidth="2" x1="704" x2="712" y1="728" y2="722" />
                <line stroke="#E8C872" strokeLinecap="round" strokeWidth="2" x1="704" x2="714" y1="728" y2="733" />
                <circle cx="704" cy="728" fill="#82C974" r="1.5" />
              </g>
              <line stroke="#5B6743" strokeWidth="1.2" x1="646" x2="646" y1="750" y2="738" />
              <circle cx="646" cy="737" fill="#82C974" r="1.5" />
            </g>
            <g id="ew-jammed-tag-ugv-sapper" opacity="0">
              <rect fill="#2A0F0F" height="11" rx="2" stroke="#FF6B6B" strokeWidth="0.8" width="76" x="634" y="716" />
              <text fill="#FF8E8E" fontFamily="'JetBrains Mono', monospace" fontSize="6.5" fontWeight="700" textAnchor="middle" x="672" y="724">
                [EW NO-SIGNAL]
              </text>
            </g>
            <rect fill="#090E09" fillOpacity="0.95" height="28" rx="2" stroke="#5B6743" strokeWidth="0.9" width="132" x="619" y="776" />
            <text fill="#FAF6EC" fontFamily="'Chakra Petch', sans-serif" fontSize="8.5" fontWeight="700" textAnchor="middle" x="685" y="787">
              {isEn ? 'EOD UGV «ENGINEER»' : 'НРК САПЕР «ІНЖЕНЕР»'}
            </text>
            <text fill="#E8C872" fontFamily="'JetBrains Mono', monospace" fontSize="7" textAnchor="middle" x="685" y="795">
              {isEn ? '3-AXIS ARM // DEMINING' : 'МАНІПУЛЯТОР // РОЗМІНУВАННЯ'}
            </text>
            <text fill="#82C974" fontFamily="'JetBrains Mono', monospace" fontSize="6.5" fontWeight="700" textAnchor="middle" x="685" y="802">
              [SENS: 0.02G] 110101
            </text>
          </g>

          <g {...assetProps('reb-station', '')}>
            <g id="reb-dome-field" className="pointer-events-none">
              <ellipse cx="460" cy="735" fill="#0B190B" fillOpacity="0.32" rx="230" ry="26" stroke="#82C974" strokeDasharray="6 4" strokeOpacity="0.65" strokeWidth="1.2" />
              <path d="M 230 735 A 230 220 0 0 1 690 735 A 230 26 0 0 1 230 735 Z" fill="url(#reb-dome-gradient)" />
              <path d="M 230 735 A 230 220 0 0 1 690 735 Z" fill="url(#reb-hex-mesh)" />
              <path d="M 230 735 A 230 220 0 0 1 690 735" fill="none" stroke="#82C974" strokeWidth="2.4" strokeDasharray="10 5" />
              <path d="M 325 735 A 135 220 0 0 1 595 735" fill="none" stroke="#4DD2FF" strokeWidth="1" strokeDasharray="4 6" strokeOpacity="0.55" />
              <path d="M 460 515 L 460 735" fill="none" stroke="#82C974" strokeWidth="0.9" strokeDasharray="3 5" strokeOpacity="0.4" />
              <ellipse cx="460" cy="645" fill="none" rx="208" ry="22" stroke="#82C974" strokeDasharray="5 5" strokeOpacity="0.45" strokeWidth="1" />
              <ellipse cx="460" cy="575" fill="none" rx="152" ry="15" stroke="#4DD2FF" strokeDasharray="4 6" strokeOpacity="0.4" strokeWidth="0.9" />

              <circle className="reb-pulse-1" cx="460" cy="680" fill="none" r="145" stroke="#82C974" strokeWidth="1.5" />
              <circle className="reb-pulse-2" cx="460" cy="680" fill="none" r="145" stroke="#4DD2FF" strokeWidth="1.2" />
              <circle className="reb-pulse-3" cx="460" cy="680" fill="none" r="145" stroke="#E8C872" strokeWidth="1" />

              <g opacity="0.95">
                <line x1="175" y1="535" x2="245" y2="590" stroke="#E8C872" strokeWidth="2" strokeDasharray="4 4" />
                <circle cx="245" cy="590" r="7" fill="none" stroke="#FF6B6B" strokeWidth="1.5" className="animate-ping" />
                <rect x="148" y="596" width="128" height="13" rx="2" fill="#180B0B" fillOpacity="0.95" stroke="#FF6B6B" strokeWidth="0.8" />
                <text x="212" y="605" fill="#FF9494" fontFamily="'JetBrains Mono', monospace" fontSize="6.5" fontWeight="700" textAnchor="middle">
                  [RF BLACKOUT // DENIED]
                </text>

                <line x1="728" y1="540" x2="672" y2="592" stroke="#E8C872" strokeWidth="2" strokeDasharray="4 4" />
                <circle cx="672" cy="592" r="7" fill="none" stroke="#FF6B6B" strokeWidth="1.5" className="animate-ping" />
                <rect x="612" y="596" width="126" height="13" rx="2" fill="#180B0B" fillOpacity="0.95" stroke="#FF6B6B" strokeWidth="0.8" />
                <text x="675" y="605" fill="#FF9494" fontFamily="'JetBrains Mono', monospace" fontSize="6.5" fontWeight="700" textAnchor="middle">
                  [NO SIGNAL INSIDE DOME]
                </text>
              </g>

              <rect x="290" y="486" width="340" height="17" rx="3" fill="#090E09" fillOpacity="0.95" stroke="#82C974" strokeWidth="1" />
              <text x="460" y="497.5" fill="#82C974" fontFamily="'JetBrains Mono', monospace" fontSize="7.6" fontWeight="700" letterSpacing="0.4" textAnchor="middle">
                {isEn
                  ? '[ 3D EW DOME «ZAKHYST-K» // 100% RF BLACKOUT ZONE ]'
                  : '[ 3D КУПОЛ РЕБ «ЗАХИСТ-К» // ПОВНЕ ГЛУШІННЯ ВСІХ СИГНАЛІВ ]'}
              </text>
            </g>

            <g id="reb-physical-mast">
              <path d="M 445 725 L 455 690 L 465 690 L 475 725 Z" fill="#2E3722" stroke="#5B6743" strokeWidth="1.2" />
              <path d="M 448 690 A 12 12 0 0 1 472 690 Z" fill="#948356" stroke="#DFD5BE" strokeWidth="1.5" />
              <circle cx="460" cy="687" fill="#82C974" r="3.5" />
              <line stroke="#DFD5BE" strokeWidth="2.2" x1="460" x2="460" y1="679" y2="660" />
              <line stroke="#DFD5BE" strokeWidth="1.8" x1="448" x2="472" y1="668" y2="668" />
              <line stroke="#82C974" strokeWidth="1.8" x1="452" x2="468" y1="663" y2="663" />
              <circle cx="460" cy="659" fill="#4DD2FF" r="2" />
              <circle className="animate-pulse" cx="460" cy="659" fill="none" r="8" stroke="#82C974" strokeWidth="1" />
              <rect fill="#090E09" fillOpacity="0.95" height="30" rx="2" stroke="#82C974" strokeWidth="1" width="144" x="388" y="730" />
              <text fill="#FAF6EC" fontFamily="'Chakra Petch', sans-serif" fontSize="9" fontWeight="700" textAnchor="middle" x="460" y="742">
                {isEn ? 'EW DOME «ZAKHYST-K»' : 'КУПОЛ РЕБ «ЗАХИСТ-К»'}
              </text>
              <text fill="#82C974" fontFamily="'JetBrains Mono', monospace" fontSize="7" fontWeight="700" textAnchor="middle" x="460" y="751">
                {isEn ? '360° FULL RF SUPPRESSION' : '360° ПОВНЕ ПРИДУШЕННЯ'}
              </text>
              <text fill="#FF9494" fontFamily="'JetBrains Mono', monospace" fontSize="6.5" fontWeight="700" textAnchor="middle" x="460" y="758">
                [RF SHIELD: 0 SIGNALS]
              </text>
            </g>
          </g>

          <g {...assetProps('rer-station', '')}>
            <g className="rer-bearing-scan pointer-events-none" opacity="0.65">
              <path d="M 950 640 L 1145 175 A 505 505 0 0 0 775 170 Z" fill="url(#radar-cone)" opacity="0.5" />
              <line stroke="#4DD2FF" strokeOpacity="0.7" strokeWidth="1.2" x1="950" x2="1070" y1="640" y2="145" />
              <line stroke="#82C974" strokeDasharray="4 6" strokeOpacity="0.4" strokeWidth="0.9" x1="950" x2="830" y1="640" y2="145" />
            </g>

            <g className="pointer-events-none">
              <circle className="rer-wave-1" cx="950" cy="640" fill="none" r="460" stroke="#4DD2FF" strokeOpacity="0.55" strokeWidth="1.5" />
              <circle className="rer-wave-2" cx="950" cy="640" fill="none" r="460" stroke="#82C974" strokeOpacity="0.45" strokeWidth="1.3" />
              <circle className="rer-wave-3" cx="950" cy="640" fill="none" r="460" stroke="#4DD2FF" strokeOpacity="0.4" strokeWidth="1.1" />

              <circle cx="950" cy="640" fill="none" r="140" stroke="#4DD2FF" strokeDasharray="3 4" strokeOpacity="0.42" strokeWidth="0.9" />
              <circle cx="950" cy="640" fill="none" r="300" stroke="#82C974" strokeDasharray="5 7" strokeOpacity="0.32" strokeWidth="0.9" />
              <circle cx="950" cy="640" fill="none" r="480" stroke="#4DD2FF" strokeDasharray="7 9" strokeOpacity="0.24" strokeWidth="0.9" />
              <text fill="#E8C872" fontFamily="'JetBrains Mono', monospace" fontSize="8" fontWeight="700" opacity="0.9" textAnchor="middle" x="950" y="148">
                {isEn
                  ? '[ SIGINT / RADAR 120+ KM // ECHO CAPTURE ACTIVE ]'
                  : '[ ЗОНА РЕР 120+ КМ // ВІДПОВІДЬ ВІД ОБʼЄКТІВ У ПОЛІ ДІЇ ]'}
              </text>
            </g>

            <line stroke="#5B6743" strokeWidth="2.2" x1="942" x2="950" y1="705" y2="640" />
            <line stroke="#5B6743" strokeWidth="2.2" x1="958" x2="950" y1="705" y2="640" />
            <line stroke="#5B6743" strokeWidth="1.4" x1="944" x2="956" y1="685" y2="685" />
            <line stroke="#5B6743" strokeWidth="1.4" x1="947" x2="953" y1="665" y2="665" />
            <circle cx="950" cy="640" fill="#2E3722" r="12" stroke="#DFD5BE" strokeWidth="1.8" />
            <circle cx="950" cy="640" fill="#4DD2FF" r="4" />
            <circle className="rer-head-pulse pointer-events-none" cx="950" cy="640" fill="none" r="32" stroke="#4DD2FF" strokeWidth="1.2" />
            <line stroke="#4DD2FF" strokeWidth="1.8" x1="938" x2="930" y1="640" y2="640" />
            <line stroke="#4DD2FF" strokeWidth="1.8" x1="962" x2="970" y1="640" y2="640" />
            <line stroke="#4DD2FF" strokeWidth="1.8" x1="950" x2="950" y1="628" y2="620" />
            <rect fill="#090E09" fillOpacity="0.95" height="32" rx="2" stroke="#4DD2FF" strokeWidth="1" width="150" x="875" y="712" />
            <text fill="#FAF6EC" fontFamily="'Chakra Petch', sans-serif" fontSize="9" fontWeight="700" textAnchor="middle" x="950" y="724">
              {isEn ? 'SIGINT RADAR «PELENG»' : 'КОМПЛЕКС РЕР «ПЕЛЕНГ»'}
            </text>
            <text fill="#4DD2FF" fontFamily="'JetBrains Mono', monospace" fontSize="7" fontWeight="700" textAnchor="middle" x="950" y="733">
              {isEn ? 'CLEAR OF EW // 120+ KM' : 'ПОЗА РЕБ // РАДІУС 120+ КМ'}
            </text>
            <text fill="#82C974" fontFamily="'JetBrains Mono', monospace" fontSize="6.5" fontWeight="700" textAnchor="middle" x="950" y="740">
              [ECHO RX: LIVE TARGETS]
            </text>
          </g>
        </g>

        <g id="domain-water" style={{ opacity: getDomainOpacity('water') }}>
          <path
            d="M 1125 742 C 1420 748, 1860 753, 2340 756 L 2340 1200 L 1015 1200 L 1024 1020 C 1036 900, 1046 828, 1068 788 C 1082 764, 1098 752, 1125 742 Z"
            fill="url(#sea-depth-grad)"
          />
          <path
            d="M 1125 742 C 1220 745, 1280 758, 1260 800 C 1230 865, 1185 980, 1170 1200 L 1015 1200 L 1024 1020 C 1036 900, 1046 828, 1068 788 C 1082 764, 1098 752, 1125 742 Z"
            fill="url(#sea-coastal-shallows)"
          />
          <path
            d="M 1125 742 C 1420 748, 1860 753, 2340 756 L 2340 805 L 1080 805 C 1092 772, 1104 754, 1125 742 Z"
            fill="url(#sea-horizon-haze)"
          />
          <ellipse cx="1680" cy="770" fill="url(#sea-moon-sheen)" rx="480" ry="38" />
          <path d="M 1125 742 C 1420 748, 1860 753, 2340 756" fill="none" stroke="#6BE0FF" strokeOpacity="0.34" strokeWidth="1.2" />
          <path d="M 1122 745 C 1098 754, 1084 766, 1070 790 C 1048 830, 1039 902, 1026 1022 L 1017 1200" fill="none" stroke="#C7F1FC" strokeLinecap="round" strokeOpacity="0.48" strokeWidth="2.2" />

          <g className="water-line pointer-events-none">
            <path d="M 1105 760 Q 1165 756 1225 760 T 1345 760 T 1465 760 T 1585 760 T 1705 760 T 1825 760 T 1945 760 T 2065 760 T 2185 760 T 2340 760" fill="none" stroke="#76E3FF" strokeLinecap="round" strokeOpacity="0.3" strokeWidth="1.3" />
            <path d="M 1082 784 Q 1152 778 1222 784 T 1362 784 T 1502 784 T 1642 784 T 1782 784 T 1922 784 T 2062 784 T 2202 784 T 2340 784" fill="none" stroke="#4DD2FF" strokeLinecap="round" strokeOpacity="0.22" strokeWidth="1.2" />
            <path d="M 1064 814 Q 1150 807 1236 814 T 1408 814 T 1580 814 T 1752 814 T 1924 814 T 2096 814 T 2268 814 L 2340 814" fill="none" stroke="#82C974" strokeLinecap="round" strokeOpacity="0.2" strokeWidth="1.1" />
          </g>
          <g className="water-swell-slow pointer-events-none">
            <path d="M 1118 771 Q 1198 767 1278 771 T 1438 771 T 1598 771 T 1758 771 T 1918 771 T 2078 771 T 2238 771 L 2340 771" fill="none" stroke="#B2F0FF" strokeLinecap="round" strokeOpacity="0.18" strokeWidth="1" />
            <path d="M 1054 838 Q 1154 831 1254 838 T 1454 838 T 1654 838 T 1854 838 T 2054 838 T 2254 838 L 2340 838" fill="none" stroke="#76E3FF" strokeLinecap="round" strokeOpacity="0.14" strokeWidth="1.1" />
          </g>

          <g {...assetProps('usv-naval', '')}>
            <g ref={hullRefCallbacks['usv-naval']}>
              <path d="M 1170 763 Q 1195 761 1210 762 L 1210 766 Q 1195 767 1170 765 Z" fill="#4DD2FF" fillOpacity="0.4" />
              <line stroke="#DFD5BE" strokeDasharray="4 6" strokeWidth="2" x1="1160" x2="1205" y1="764" y2="764" />
              <path d="M 1205 764 L 1220 754 L 1265 754 L 1285 762 L 1280 768 L 1215 768 Z" fill="#2E3722" stroke="#DFD5BE" strokeWidth="1.5" />
              <path d="M 1238 754 A 8 8 0 0 1 1254 754 Z" fill="#C2B280" stroke="#DFD5BE" strokeWidth="1.2" />
              <rect fill="#111510" height="7" rx="1" stroke="#4DD2FF" strokeWidth="1" width="10" x="1260" y="749" />
              <circle cx="1265" cy="752.5" fill="#4DD2FF" r="1.8" />
              <line stroke="#E8C872" strokeWidth="2" x1="1265" x2="1278" y1="760" y2="760" />
              <polygon
                className="pointer-events-none"
                fill="url(#headlight-cone-grad)"
                opacity={lightsOpacity}
                points="1283,760 1388,742 1388,780 1283,765"
              />
            </g>
            <rect fill="#090E09" fillOpacity="0.95" height="28" rx="2" stroke="#5B6743" strokeWidth="0.9" width="132" x="1186" y="782" />
            <text fill="#FAF6EC" fontFamily="'Chakra Petch', sans-serif" fontSize="9" fontWeight="700" textAnchor="middle" x="1252" y="793">
              {isEn ? 'NAVAL USV «KHVYLIA»' : 'МОРСЬКИЙ ДРОН «ХВИЛЯ»'}
            </text>
            <text fill="#4DD2FF" fontFamily="'JetBrains Mono', monospace" fontSize="7" textAnchor="middle" x="1252" y="801">
              {isEn ? 'USV STRIKE // SECTOR 44-A' : 'USV СТРІМ // КОРДОН КВ. 44-А'}
            </text>
            <text fill="#82C974" fontFamily="'JetBrains Mono', monospace" fontSize="6.5" fontWeight="700" textAnchor="middle" x="1252" y="808">
              10110001 [LINK: SAT-L2]
            </text>
          </g>
        </g>

        <g className="pointer-events-none" clipPath="url(#atmosphere-below-space-clip)" id="weather-fx-layer">
          {tPal.warmTintOpacity > 0 && (
            <rect fill="#F48A42" height="1000" opacity={tPal.warmTintOpacity} width="4640" x="-1600" y="240" />
          )}
          {tPal.ambientDarkness > 0 && (
            <rect fill="#060D1C" height="1000" opacity={tPal.ambientDarkness} width="4640" x="-1600" y="240" />
          )}

          {showFog && (
            <g opacity={wMeta.fogOpacity}>
              <g className="weather-fog-1">
                <ellipse cx="140" cy="698" fill="url(#fog-bank-grad)" rx="460" ry="62" />
                <ellipse cx="880" cy="726" fill="url(#fog-bank-grad)" rx="520" ry="70" />
                <ellipse cx="1520" cy="765" fill="url(#fog-bank-grad)" rx="440" ry="56" />
              </g>
              <g className="weather-fog-2">
                <ellipse cx="460" cy="765" fill="url(#fog-bank-grad)" rx="640" ry="85" />
                <ellipse cx="1220" cy="800" fill="url(#fog-bank-grad)" rx="560" ry="74" />
              </g>
            </g>
          )}

          {showRain && (
            <g
              opacity={wMeta.rainOpacity}
              stroke={environment.timeOfDay === 'night' ? '#8AC8F5' : '#D5ECFA'}
              strokeLinecap="round"
            >
              <g className="weather-rain-1" strokeOpacity="0.6" strokeWidth="1.2">
                {[-220, -60, 100, 260, 420, 580, 740, 900, 1060, 1220, 1380, 1540, 1700].map(
                  (rx, idx) => {
                    const ry = 180 + (idx % 4) * 145;
                    return (
                      <React.Fragment key={rx}>
                        <line x1={rx} x2={rx - 14} y1={ry} y2={ry + 44} />
                        <line x1={rx + 56} x2={rx + 42} y1={ry + 180} y2={ry + 224} />
                      </React.Fragment>
                    );
                  }
                )}
              </g>
              <g className="weather-rain-2" strokeOpacity="0.38" strokeWidth="0.9">
                {[-140, 20, 180, 340, 500, 660, 820, 980, 1140, 1300, 1460, 1620].map(
                  (rx, idx) => {
                    const ry = 210 + (idx % 3) * 165;
                    return (
                      <React.Fragment key={rx}>
                        <line x1={rx} x2={rx - 10} y1={ry} y2={ry + 34} />
                        <line x1={rx + 64} x2={rx + 54} y1={ry + 210} y2={ry + 244} />
                      </React.Fragment>
                    );
                  }
                )}
              </g>
            </g>
          )}

          {showSnow && (
            <g fill="#F4FAFF" opacity={wMeta.snowOpacity}>
              <g className="weather-snow-1">
                {[-180, -20, 140, 300, 460, 620, 780, 940, 1100, 1260, 1420, 1580].map(
                  (sx, idx) => {
                    const sy = 190 + (idx % 5) * 115;
                    return (
                      <React.Fragment key={sx}>
                        <circle cx={sx} cy={sy} opacity="0.82" r={idx % 2 === 0 ? 2.4 : 1.7} />
                        <circle cx={sx + 58} cy={sy + 185} opacity="0.72" r={idx % 3 === 0 ? 2.5 : 1.8} />
                      </React.Fragment>
                    );
                  }
                )}
              </g>
              <g className="weather-snow-2">
                {[-100, 60, 220, 380, 540, 700, 860, 1020, 1180, 1340, 1500].map(
                  (sx, idx) => {
                    const sy = 235 + (idx % 4) * 130;
                    return (
                      <React.Fragment key={sx}>
                        <circle cx={sx} cy={sy} opacity="0.58" r={1.6} />
                        <circle cx={sx + 72} cy={sy + 215} opacity="0.52" r={2.1} />
                      </React.Fragment>
                    );
                  }
                )}
              </g>
            </g>
          )}
        </g>

        <g
          className="pointer-events-none"
          id="network-uplink-layer"
          style={{ display: isolatedAssetId ? 'none' : undefined }}
        >
          <g id="rer-echoes-layer">
            {RER_ECHO_TARGETS.map((_, idx) => (
              <React.Fragment key={idx}>
                <line
                  id={`rer-echo-line-${idx}`}
                  opacity="0"
                  stroke="#4DD2FF"
                  strokeDasharray="3 5"
                  strokeWidth="1.2"
                  x1="0"
                  x2="0"
                  y1="0"
                  y2="0"
                />
                <circle
                  cx="0"
                  cy="0"
                  fill="#82FFE0"
                  id={`rer-echo-ping-${idx}`}
                  opacity="0"
                  r="3.2"
                  stroke="#4DD2FF"
                  strokeWidth="1"
                />
              </React.Fragment>
            ))}
          </g>

          {UPLINK_BEAMS.map((beam) => {
            const isHighlighted = selectedAsset
              ? selectedAsset.beams.includes(beam.id)
              : false;
            const isPulsing = !selectedAsset && pulsingBeamId === beam.id;
            const strokeOpacity = selectedAsset
              ? isHighlighted
                ? 1
                : 0.22
              : isPulsing
                ? 1
                : beam.defaultOpacity;
            const strokeWidth = selectedAsset
              ? isHighlighted
                ? 3.2
                : 1
              : beam.defaultWidth;

            return (
              <line
                key={beam.id}
                id={beam.id}
                className={beam.className}
                stroke={beam.stroke}
                strokeDasharray={beam.strokeDasharray}
                x1={beam.x1}
                y1={beam.y1}
                x2={beam.x2}
                y2={beam.y2}
                style={{
                  strokeOpacity,
                  strokeWidth,
                }}
              />
            );
          })}

          <line id="mesh-logist-combat" stroke="#82C974" strokeDasharray="3 3" strokeOpacity="0.8" strokeWidth="1.5" x1="110" x2="160" y1="730" y2="710" />
          <line id="mesh-combat-dog" stroke="#82C974" strokeDasharray="3 3" strokeOpacity="0.8" strokeWidth="1.5" x1="280" x2="400" y1="710" y2="760" />
          <line id="mesh-dog-sapper" stroke="#4DD2FF" strokeDasharray="3 3" strokeOpacity="0.75" strokeWidth="1.5" x1="440" x2="650" y1="760" y2="760" />
          <line id="mesh-rer-usv" stroke="#4DD2FF" strokeDasharray="4 4" strokeOpacity="0.7" strokeWidth="1.5" x1="950" x2="1240" y1="640" y2="760" />

          {Array.from({ length: PACKET_DOT_COUNT }).map((_, i) => (
            <circle
              key={i}
              cx="0"
              cy="0"
              fill={i % 2 === 0 ? '#4DD2FF' : '#82C974'}
              id={`pkt-dot-${i}`}
              opacity="0"
              r="2.4"
            />
          ))}
        </g>
      </svg>
    </div>
  );
};
