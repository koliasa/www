import { AssetId } from '../data/assetsData';

export interface MotionState {
  x: number;
  y: number;
  scale: number;
  facing: 1 | -1;
  pitchDeg: number;
  visibility: number;
  moving: boolean;
}

export interface AssetAnchorDef {
  ax: number;
  ay: number;
  attachDx: number;
  attachDy: number;
}

export const EW_DOME = {
  cx: 460,
  cy: 725,
  rx: 230,
  ry: 210,
} as const;

export function isInsideEwDome(x: number, y: number): boolean {
  if (y > 790) return false;
  const dx = (x - EW_DOME.cx) / EW_DOME.rx;
  const effY = Math.min(y, EW_DOME.cy);
  const dy = (effY - EW_DOME.cy) / EW_DOME.ry;
  return dx * dx + dy * dy <= 1.0;
}

export const ASSET_ANCHORS: Record<AssetId, AssetAnchorDef> = {
  'sat-main': { ax: 480, ay: 82, attachDx: 0, attachDy: 34 },
  'sat-sec': { ax: 1055, ay: 78, attachDx: 0, attachDy: 0 },
  'space-k1': { ax: 720, ay: 56, attachDx: 0, attachDy: 3 },
  'drone-strike': { ax: 240, ay: 258, attachDx: 0, attachDy: 0 },
  'drone-vampire': { ax: 330, ay: 398, attachDx: 0, attachDy: 0 },
  'drone-leleka': { ax: 1210, ay: 198, attachDx: 0, attachDy: 0 },
  'drone-kamikaze': { ax: 130, ay: 494, attachDx: 0, attachDy: 1 },
  'drone-fpv': { ax: 1200, ay: 392, attachDx: 0, attachDy: 0 },
  'swarm-left': { ax: 285, ay: 532, attachDx: 0, attachDy: 0 },
  'swarm-right': { ax: 1250, ay: 545, attachDx: 0, attachDy: 0 },
  'swarm-center': { ax: 740, ay: 216, attachDx: 0, attachDy: 0 },
  'ugv-logist': { ax: 75, ay: 745, attachDx: 0, attachDy: -30 },
  'ugv-combat': { ax: 228, ay: 725, attachDx: -12, attachDy: -45 },
  'ugv-dog': { ax: 432, ay: 765, attachDx: 0, attachDy: -18 },
  'ugv-sapper': { ax: 672, ay: 758, attachDx: 8, attachDy: -18 },
  'reb-station': { ax: 460, ay: 695, attachDx: 0, attachDy: 0 },
  'rer-station': { ax: 950, ay: 655, attachDx: 0, attachDy: -15 },
  'usv-naval': { ax: 1245, ay: 762, attachDx: -5, attachDy: -2 },
};

export interface LinkDef {
  beamId?: string;
  from: AssetId;
  to: AssetId;
}

export const DYNAMIC_LINKS: LinkDef[] = [
  { beamId: 'beam-isl-laser', from: 'sat-main', to: 'sat-sec' },
  { beamId: 'beam-sat2-drone-strike', from: 'drone-strike', to: 'sat-sec' },
  { beamId: 'beam-sat2-ugv-combat', from: 'sat-sec', to: 'ugv-combat' },
  { beamId: 'beam-sat2-ugv-dog', from: 'sat-sec', to: 'ugv-dog' },
  { beamId: 'beam-sat2-ugv-sapper', from: 'sat-sec', to: 'ugv-sapper' },
  { beamId: 'beam-drone-strike', from: 'drone-strike', to: 'sat-main' },
  { beamId: 'beam-drone-fpv', from: 'drone-fpv', to: 'sat-main' },
  { beamId: 'beam-fpv-sat2', from: 'drone-fpv', to: 'sat-sec' },
  { beamId: 'beam-drone-vampire', from: 'drone-vampire', to: 'sat-main' },
  { beamId: 'beam-drone-leleka', from: 'drone-leleka', to: 'sat-sec' },
  { beamId: 'beam-drone-kamikaze', from: 'drone-kamikaze', to: 'sat-main' },
  { beamId: 'beam-swarm-left', from: 'swarm-left', to: 'sat-main' },
  { beamId: 'beam-swarm-right', from: 'swarm-right', to: 'sat-sec' },
  { beamId: 'beam-swarm-center-1', from: 'swarm-center', to: 'sat-main' },
  { beamId: 'beam-swarm-center-2', from: 'swarm-center', to: 'sat-sec' },
  { beamId: 'beam-ugv-combat', from: 'ugv-combat', to: 'sat-main' },
  { beamId: 'beam-ugv-logist', from: 'ugv-logist', to: 'sat-main' },
  { beamId: 'beam-ugv-dog', from: 'ugv-dog', to: 'sat-main' },
  { beamId: 'beam-ugv-sapper', from: 'ugv-sapper', to: 'sat-main' },
  { beamId: 'beam-rer-station', from: 'rer-station', to: 'sat-sec' },
  { beamId: 'beam-usv-naval', from: 'usv-naval', to: 'sat-sec' },
  { beamId: 'beam-usv-sat1', from: 'usv-naval', to: 'sat-main' },
  { beamId: 'mesh-logist-combat', from: 'ugv-logist', to: 'ugv-combat' },
  { beamId: 'mesh-combat-dog', from: 'ugv-combat', to: 'ugv-dog' },
  { beamId: 'mesh-dog-sapper', from: 'ugv-dog', to: 'ugv-sapper' },
  { beamId: 'mesh-rer-usv', from: 'rer-station', to: 'usv-naval' },
];

function easeInOutSine(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 0.5 - 0.5 * Math.cos(Math.PI * c);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function easeInOutQuadCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function patrolCycle(
  timeSec: number,
  durationSec: number,
  phaseOffset: number,
  minX: number,
  maxX: number,
  pauseRatio = 0.06
): { x: number; facing: 1 | -1; moving: boolean } {
  const u = (((timeSec / durationSec) + phaseOffset) % 1 + 1) % 1;
  const moveHalf = 0.5 - pauseRatio;

  if (u < moveHalf) {
    const p = easeInOutSine(u / moveHalf);
    return { x: minX + (maxX - minX) * p, facing: 1, moving: true };
  }
  if (u < 0.5) {
    const halfPause = pauseRatio * 0.5;
    return {
      x: maxX,
      facing: u < moveHalf + halfPause ? 1 : -1,
      moving: false,
    };
  }
  if (u < 0.5 + moveHalf) {
    const p = easeInOutSine((u - 0.5) / moveHalf);
    return { x: maxX - (maxX - minX) * p, facing: -1, moving: true };
  }
  const halfPause = pauseRatio * 0.5;
  return {
    x: minX,
    facing: u < 0.5 + moveHalf + halfPause ? -1 : 1,
    moving: false,
  };
}

interface MissionSegment {
  durationWeight: number;
  fromX: number;
  toX: number;
  facing: 1 | -1;
  moving: boolean;
}

function runGroundMission(
  timeSec: number,
  cycleSec: number,
  phaseOffset: number,
  segments: MissionSegment[]
): { x: number; facing: 1 | -1; moving: boolean; accelPitch: number } {
  let totalWeight = 0;
  for (let i = 0; i < segments.length; i += 1) {
    totalWeight += segments[i].durationWeight;
  }
  const u = (((timeSec / cycleSec) + phaseOffset) % 1 + 1) % 1;
  let target = u * totalWeight;

  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i];
    if (target <= seg.durationWeight || i === segments.length - 1) {
      const localT = Math.max(0, Math.min(1, target / seg.durationWeight));
      if (!seg.moving) {
        return {
          x: seg.fromX,
          facing: seg.facing,
          moving: false,
          accelPitch: 0,
        };
      }
      const p = easeInOutQuadCubic(localT);
      const x = seg.fromX + (seg.toX - seg.fromX) * p;
      const accelPitch =
        localT < 0.14
          ? -0.65 * Math.sin((localT / 0.14) * Math.PI)
          : localT > 0.84
            ? 0.85 * Math.sin(((localT - 0.84) / 0.16) * Math.PI)
            : 0;
      return {
        x,
        facing: seg.facing,
        moving: true,
        accelPitch,
      };
    }
    target -= seg.durationWeight;
  }

  const last = segments[segments.length - 1];
  return { x: last.toX, facing: last.facing, moving: false, accelPitch: 0 };
}

function perspectiveFlight(
  timeSec: number,
  durationSec: number,
  phaseOffset: number,
  minX: number,
  maxX: number,
  baseY: number,
  depthY: number,
  baseScale: number,
  scaleRange: number
): MotionState {
  const theta = (((timeSec / durationSec) + phaseOffset) % 1) * Math.PI * 2;
  const centerX = (minX + maxX) * 0.5;
  const radiusX = (maxX - minX) * 0.5;

  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);

  const x = centerX - radiusX * cosT;
  const dxSign = sinT >= 0 ? 1 : -1;
  const depth = sinT;

  const y = baseY + depthY * depth;
  const scale = baseScale + scaleRange * depth;
  const pitchDeg = Math.max(-5, Math.min(5, -cosT * 3.5 * dxSign));
  const visibility = 0.78 + 0.22 * smoothstep(-1, 0.3, depth);

  return {
    x,
    y,
    scale,
    facing: dxSign,
    pitchDeg,
    visibility,
    moving: true,
  };
}

function orbitSatellite(
  timeSec: number,
  cycleSec: number,
  phaseOffset: number,
  minX: number,
  maxX: number
): MotionState {
  const u = (((timeSec / cycleSec) + phaseOffset) % 1 + 1) % 1;
  const visibleArcRatio = 0.72;

  if (u > visibleArcRatio) {
    return {
      x: minX,
      y: 120,
      scale: 0.7,
      facing: 1,
      pitchDeg: 0,
      visibility: 0,
      moving: false,
    };
  }

  const p = u / visibleArcRatio;
  const x = minX + (maxX - minX) * p;
  const y = 76 + 0.000032 * (x - 720) * (x - 720);

  const fadeIn = smoothstep(0.0, 0.1, p);
  const fadeOut = 1 - smoothstep(0.9, 1.0, p);
  const visibility = Math.max(0, Math.min(1, fadeIn * fadeOut));
  const scale = 0.8 + 0.2 * visibility;

  return {
    x,
    y,
    scale,
    facing: 1,
    pitchDeg: (x - 720) * 0.005,
    visibility,
    moving: true,
  };
}

function orbitStealthK1(timeSec: number, isWideDesktop: boolean): MotionState {
  const cycleSec = 32;
  const phase = timeSec / cycleSec + 0.72;
  const cycleIndex = Math.floor(phase);
  const u = phase - cycleIndex;

  const activeStart = 0.855;
  const activeEnd = 1.0;
  if (u < activeStart) {
    return {
      x: -420,
      y: 50,
      scale: 0.9,
      facing: 1,
      pitchDeg: 0,
      visibility: 0,
      moving: false,
    };
  }

  const p = (u - activeStart) / (activeEnd - activeStart);
  const minX = isWideDesktop ? -340 : -220;
  const maxX = isWideDesktop ? 1780 : 1660;
  const facing: 1 | -1 = cycleIndex % 2 === 0 ? 1 : -1;
  const entryX = facing === 1 ? minX : maxX;
  const exitX = facing === 1 ? maxX : minX;
  const haltX = facing === 1 ? 660 : 780;

  let x = haltX;
  let moving = false;
  let pitchDeg = 0;

  if (p < 0.24) {
    const t = p / 0.24;
    const easeOut = 1 - Math.pow(1 - t, 3);
    x = entryX + (haltX - entryX) * easeOut;
    moving = true;
    pitchDeg = (1 - t) * 4.5 * facing;
  } else if (p <= 0.72) {
    x = haltX;
    moving = false;
    pitchDeg = Math.sin((p - 0.24) * 14) * 0.4;
  } else {
    const t = (p - 0.72) / 0.28;
    const easeIn = Math.pow(t, 3);
    x = haltX + (exitX - haltX) * easeIn;
    moving = true;
    pitchDeg = -t * 5.2 * facing;
  }

  const baseY = cycleIndex % 2 === 0 ? 48 : 56;
  const y = baseY + 0.000016 * (x - 720) * (x - 720);

  const fadeIn = smoothstep(0.0, 0.06, p);
  const fadeOut = 1 - smoothstep(0.94, 1.0, p);
  const visibility = Math.max(0, Math.min(0.96, 0.96 * fadeIn * fadeOut));

  return {
    x,
    y,
    scale: 1.05,
    facing,
    pitchDeg,
    visibility,
    moving,
  };
}

function steppeElevationOffset(x: number): number {
  return (
    Math.sin((x - 80) * 0.0105) * 4.2 +
    Math.cos((x - 240) * 0.0052) * 3.4 +
    Math.sin(x * 0.022) * 0.9
  );
}

function steppeSlopeDeg(x: number): number {
  const dx = 4;
  const dy = steppeElevationOffset(x + dx) - steppeElevationOffset(x - dx);
  return (Math.atan2(dy, dx * 2) * 180) / Math.PI;
}

export function computeStaticMotions(): Record<AssetId, MotionState> {
  const out = {} as Record<AssetId, MotionState>;
  (Object.keys(ASSET_ANCHORS) as AssetId[]).forEach((id) => {
    const a = ASSET_ANCHORS[id];
    out[id] = {
      x: a.ax,
      y: a.ay,
      scale: 1,
      facing: 1,
      pitchDeg: 0,
      visibility: 1,
      moving: false,
    };
  });
  return out;
}

export function computeUnitMotions(
  timeSec: number,
  isWideDesktop: boolean
): Record<AssetId, MotionState> {
  const satMinX = isWideDesktop ? -210 : -90;
  const satMaxX = isWideDesktop ? 1650 : 1530;
  const satMain = orbitSatellite(timeSec, 92, 0.08, satMinX, satMaxX);
  const satSec = orbitSatellite(timeSec, 92, 0.58, satMinX, satMaxX);
  const spaceK1 = orbitStealthK1(timeSec, isWideDesktop);

  const leleka = perspectiveFlight(
    timeSec,
    28,
    0.65,
    isWideDesktop ? 80 : 120,
    isWideDesktop ? 1560 : 1370,
    198,
    16,
    0.84,
    0.24
  );

  const shark = perspectiveFlight(
    timeSec,
    25,
    0.18,
    isWideDesktop ? -150 : 60,
    isWideDesktop ? 1590 : 1380,
    258,
    24,
    0.84,
    0.26
  );

  const fpvCluster = perspectiveFlight(
    timeSec,
    38,
    0.82,
    isWideDesktop ? 920 : 930,
    isWideDesktop ? 1540 : 1360,
    392,
    22,
    0.92,
    0.16
  );

  const vampire = perspectiveFlight(
    timeSec,
    46,
    0.05,
    isWideDesktop ? -50 : 90,
    isWideDesktop ? 590 : 540,
    398,
    20,
    0.9,
    0.18
  );

  const ram = perspectiveFlight(
    timeSec,
    24,
    0.42,
    isWideDesktop ? -90 : 75,
    isWideDesktop ? 760 : 640,
    494,
    22,
    0.88,
    0.2
  );

  const swarmLeftPatrol = patrolCycle(
    timeSec,
    42,
    0.2,
    isWideDesktop ? 105 : 140,
    430,
    0.06
  );
  const swarmLeft: MotionState = {
    x: swarmLeftPatrol.x,
    y: 532 + Math.sin(timeSec * 0.45) * 9,
    scale: 1,
    facing: 1,
    pitchDeg: Math.sin(timeSec * 0.6) * 1.6,
    visibility: 1,
    moving: true,
  };

  const swarmRightPatrol = patrolCycle(
    timeSec,
    44,
    0.6,
    1020,
    isWideDesktop ? 1500 : 1340,
    0.06
  );
  const swarmRight: MotionState = {
    x: swarmRightPatrol.x,
    y: 545 + Math.cos(timeSec * 0.42) * 10,
    scale: 1,
    facing: 1,
    pitchDeg: Math.cos(timeSec * 0.55) * 1.6,
    visibility: 1,
    moving: true,
  };

  const swarmCenterPatrol = patrolCycle(timeSec, 48, 0.35, 570, 890, 0.06);
  const swarmCenter: MotionState = {
    x: swarmCenterPatrol.x,
    y: 216 + Math.sin(timeSec * 0.38) * 6,
    scale: 1,
    facing: 1,
    pitchDeg: 0,
    visibility: 1,
    moving: true,
  };

  const kabanStartX = isWideDesktop ? -60 : 50;
  const kabanMidX = 165;
  const kabanEndX = 335;
  const kabanMission = runGroundMission(timeSec, 155, 0.04, [
    { durationWeight: 22, fromX: kabanStartX, toX: kabanMidX, facing: 1, moving: true },
    { durationWeight: 6, fromX: kabanMidX, toX: kabanMidX, facing: 1, moving: false },
    { durationWeight: 22, fromX: kabanMidX, toX: kabanEndX, facing: 1, moving: true },
    { durationWeight: 8, fromX: kabanEndX, toX: kabanEndX, facing: 1, moving: false },
    { durationWeight: 24, fromX: kabanEndX, toX: kabanMidX, facing: -1, moving: true },
    { durationWeight: 5, fromX: kabanMidX, toX: kabanMidX, facing: -1, moving: false },
    { durationWeight: 20, fromX: kabanMidX, toX: kabanStartX, facing: -1, moving: true },
    { durationWeight: 8, fromX: kabanStartX, toX: kabanStartX, facing: -1, moving: false },
  ]);
  const kabanBounce = kabanMission.moving ? Math.sin(timeSec * 5.2) * 0.55 : 0;
  const logist: MotionState = {
    x: kabanMission.x,
    y: 745 + steppeElevationOffset(kabanMission.x) * 0.72 + kabanBounce,
    scale: 1,
    facing: kabanMission.facing,
    pitchDeg:
      steppeSlopeDeg(kabanMission.x) * kabanMission.facing +
      kabanMission.accelPitch +
      (kabanMission.moving ? Math.sin(timeSec * 4.6) * 0.35 : 0),
    visibility: 1,
    moving: kabanMission.moving,
  };

  const shablyaStartX = isWideDesktop ? 40 : 100;
  const shablyaOverwatchX = 195;
  const shablyaEndX = 360;
  const shablyaMission = runGroundMission(timeSec, 150, 0.22, [
    { durationWeight: 20, fromX: shablyaStartX, toX: shablyaOverwatchX, facing: 1, moving: true },
    { durationWeight: 9, fromX: shablyaOverwatchX, toX: shablyaOverwatchX, facing: 1, moving: false },
    { durationWeight: 22, fromX: shablyaOverwatchX, toX: shablyaEndX, facing: 1, moving: true },
    { durationWeight: 10, fromX: shablyaEndX, toX: shablyaEndX, facing: 1, moving: false },
    { durationWeight: 22, fromX: shablyaEndX, toX: shablyaOverwatchX, facing: -1, moving: true },
    { durationWeight: 8, fromX: shablyaOverwatchX, toX: shablyaOverwatchX, facing: -1, moving: false },
    { durationWeight: 20, fromX: shablyaOverwatchX, toX: shablyaStartX, facing: -1, moving: true },
    { durationWeight: 8, fromX: shablyaStartX, toX: shablyaStartX, facing: -1, moving: false },
  ]);
  const shablyaJolt = shablyaMission.moving ? Math.sin(timeSec * 6.4) * 0.38 : 0;
  const combat: MotionState = {
    x: shablyaMission.x,
    y: 722 + steppeElevationOffset(shablyaMission.x) * 0.78 + shablyaJolt,
    scale: 1,
    facing: shablyaMission.facing,
    pitchDeg:
      steppeSlopeDeg(shablyaMission.x) * shablyaMission.facing +
      shablyaMission.accelPitch,
    visibility: 1,
    moving: shablyaMission.moving,
  };

  const dogMission = runGroundMission(timeSec, 132, 0.36, [
    { durationWeight: 24, fromX: 390, toX: 745, facing: 1, moving: true },
    { durationWeight: 7, fromX: 745, toX: 745, facing: 1, moving: false },
    { durationWeight: 20, fromX: 745, toX: 880, facing: 1, moving: true },
    { durationWeight: 8, fromX: 880, toX: 880, facing: 1, moving: false },
    { durationWeight: 26, fromX: 880, toX: 520, facing: -1, moving: true },
    { durationWeight: 6, fromX: 520, toX: 520, facing: -1, moving: false },
    { durationWeight: 20, fromX: 520, toX: 390, facing: -1, moving: true },
    { durationWeight: 6, fromX: 390, toX: 390, facing: -1, moving: false },
  ]);
  const dogHover = dogMission.moving ? Math.sin(timeSec * 6.8) * 0.45 : 0;
  const dog: MotionState = {
    x: dogMission.x,
    y: 766 + steppeElevationOffset(dogMission.x) * 0.62 + dogHover,
    scale: 1,
    facing: dogMission.facing,
    pitchDeg: steppeSlopeDeg(dogMission.x) * dogMission.facing + dogMission.accelPitch,
    visibility: 1,
    moving: dogMission.moving,
  };

  const sapperMission = runGroundMission(timeSec, 175, 0.1, [
    { durationWeight: 18, fromX: 605, toX: 745, facing: 1, moving: true },
    { durationWeight: 12, fromX: 745, toX: 745, facing: 1, moving: false },
    { durationWeight: 18, fromX: 745, toX: 895, facing: 1, moving: true },
    { durationWeight: 12, fromX: 895, toX: 895, facing: 1, moving: false },
    { durationWeight: 22, fromX: 895, toX: 725, facing: -1, moving: true },
    { durationWeight: 10, fromX: 725, toX: 725, facing: -1, moving: false },
    { durationWeight: 18, fromX: 725, toX: 605, facing: -1, moving: true },
    { durationWeight: 10, fromX: 605, toX: 605, facing: -1, moving: false },
  ]);
  const sapper: MotionState = {
    x: sapperMission.x,
    y: 758 + steppeElevationOffset(sapperMission.x) * 0.58,
    scale: 1,
    facing: sapperMission.facing,
    pitchDeg:
      steppeSlopeDeg(sapperMission.x) * sapperMission.facing +
      sapperMission.accelPitch,
    visibility: 1,
    moving: sapperMission.moving,
  };

  const reb: MotionState = {
    x: 460,
    y: 695,
    scale: 1,
    facing: 1,
    pitchDeg: 0,
    visibility: 1,
    moving: false,
  };
  const rer: MotionState = {
    x: 950,
    y: 655,
    scale: 1,
    facing: 1,
    pitchDeg: 0,
    visibility: 1,
    moving: false,
  };

  const usvPatrol = patrolCycle(
    timeSec,
    135,
    0.3,
    1135,
    isWideDesktop ? 1560 : 1365,
    0.05
  );
  const waveSwell = Math.sin(timeSec * 0.75);
  const usv: MotionState = {
    x: usvPatrol.x,
    y: 762 + waveSwell * 2.2,
    scale: 1,
    facing: usvPatrol.facing,
    pitchDeg: Math.cos(timeSec * 0.75) * 0.9,
    visibility: 1,
    moving: usvPatrol.moving,
  };

  return {
    'sat-main': satMain,
    'sat-sec': satSec,
    'space-k1': spaceK1,
    'drone-strike': shark,
    'drone-vampire': vampire,
    'drone-leleka': leleka,
    'drone-kamikaze': ram,
    'drone-fpv': fpvCluster,
    'swarm-left': swarmLeft,
    'swarm-right': swarmRight,
    'swarm-center': swarmCenter,
    'ugv-logist': logist,
    'ugv-combat': combat,
    'ugv-dog': dog,
    'ugv-sapper': sapper,
    'reb-station': reb,
    'rer-station': rer,
    'usv-naval': usv,
  };
}
