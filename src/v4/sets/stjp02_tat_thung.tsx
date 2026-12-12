// Ukiyo-e woodblock × Edo sugoroku board for `stjp02-tat-thung` (Sinh Tồn 30 Giây Ở Nhật, màn 2). 100% flat 2D print: washi, indigo, beni red, moss, sumi ink, hard misregistered shadows.
// One set, five phases (scene.props.phase): hook → optA → optB → optC → outro. Hearts, seals, sock, dice, fan and host shadows are inline SVG; the last frames rebuild frame 0 so the video loops.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile } from 'remotion';
import { PoSprite, SetProps, beatAt, cue, shake, textOf } from '../kit';
import { FONT, JP_SANS, JP_SERIF, pop } from '../ui';

const WASHI = '#F5ECD7';
const INDIGO = '#1E3A5F';
const BENI = '#B83B2A';
const MOSS = '#4B6B4C';
const SUMI = '#1C1814';
const KIN = '#E0A234';
const WOOD = '#D2A05A';
const WOOD_PALE = '#E8C88E';
const WOOD_DARK = '#8E5B30';
const STONE = '#8797A3';
const FUR = '#F4E4C6';
const BEAN = '#EFA3A0';
const BOARD_PAPER = '#F1DDA6';
const ICHO = '#E7BE62';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const EASE_OUT = { ...CLAMP, easing: Easing.out(Easing.cubic) };
const ART = 'episodes/stjp02-tat-thung/art/';
const FULL: React.CSSProperties = { position: 'absolute', left: 0, top: 0, width: 1080, height: 1920 };
const FILL = { width: '100%', height: '100%', left: 0, top: 0 } as const;
const ROUGH = 'url(#stjp02-rough)';

type BeatT = SetProps['scene']['beats'][number];
type PhaseProps = SetProps & { beat: BeatT; local: number; hide: number };
type CoverLine = { t: string; accent?: boolean };
type Pt = readonly [number, number];
type Mark = 'none' | 'lose' | 'minus' | 'clear';
type HeartState = { breakAt?: number; restoreAt?: number; dead?: boolean };
type HostKind = 'man' | 'woman' | 'child';
type EyeMode = 'stare' | 'angry' | 'smile';
type HostDef = { kind: HostKind; x: number; y: number; s: number; rot: number };

const COVER: CoverLine[] = [{ t: 'TẤT THỦNG NHÀ BẠN NHẬT,' }, { t: 'A, B HAY C?!', accent: true }];
const OPTS = [
  { letter: 'A', text: 'ĐI CẢ GIÀY', color: BENI, kanji: '負', ok: false },
  { letter: 'B', text: 'QUAY LƯNG XẾP', color: INDIGO, kanji: '減', ok: false },
  { letter: 'C', text: 'HƯỚNG VÀO NHÀ', color: MOSS, kanji: '上がり', ok: true },
] as const;
const SHAKES: Record<string, string[]> = {
  hook: ['hook_dice', 'hook_abc'],
  optA: ['a_fail', 'a_heart'],
  optB: ['b_fail', 'b_heart'],
  optC: ['c_clear'],
  outro: ['langoo_ping'],
};

// Board art is shifted down so the HUD band never covers the start cell; all board points below are screen coordinates.
const BOARD_DY = 132;
const CELLS: Record<'S' | 'A' | 'B' | 'C' | 'G', Pt> = { S: [192, 310], A: [603, 542], B: [481, 768], C: [603, 1240], G: [895, 1236] };
const ROUTE_A: Pt[] = [CELLS.S, [750, 309], [892, 432], CELLS.A];
const ROUTE_B: Pt[] = [CELLS.S, [880, 432], [205, 662], CELLS.B];
const ROUTE_C: Pt[] = [CELLS.S, [750, 309], [895, 430], [729, 542], [335, 542], [200, 655], [363, 768], [729, 768], [905, 880], [729, 1003], [353, 1003], [175, 1120], [353, 1240], CELLS.C, CELLS.G];
const PANEL = { x: 96, y: 240, w: 808, h: 680 };
const PANEL_C: Pt = [PANEL.x + PANEL.w / 2, PANEL.y + PANEL.h / 2];
const A_SHOE_Y = [392, 296, 204, 118];
const A_PO_Y = [292, 232, 172, 112];
const HOOK_HOSTS: HostDef[] = [
  { kind: 'woman', x: 215, y: 1150, s: 0.98, rot: 8 },
  { kind: 'child', x: 385, y: 1150, s: 0.62, rot: 3 },
  { kind: 'man', x: 765, y: 1150, s: 1.08, rot: -6 },
];
const B_HOSTS: HostDef[] = [
  { kind: 'woman', x: 262, y: 394, s: 0.4, rot: 3 },
  { kind: 'man', x: 410, y: 394, s: 0.43, rot: 0 },
  { kind: 'child', x: 560, y: 394, s: 0.29, rot: -4 },
];
const C_HOSTS: HostDef[] = [
  { kind: 'woman', x: 700, y: 1004, s: 0.44, rot: 2 },
  { kind: 'man', x: 812, y: 1004, s: 0.48, rot: 0 },
  { kind: 'child', x: 912, y: 1004, s: 0.3, rot: -3 },
];

const rnd = (i: number, salt = 0) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const smooth = (t: number) => {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
};
const lerp = (p: number, a: number, b: number) => a + (b - a) * p;
const sp = (f: number, at: number, fps: number, stiffness = 240, damping = 15) =>
  f < at ? 0 : spring({ frame: f - at, fps, config: { stiffness, damping } });
const slamScale = (d: number) => 1 + 1.7 * Math.exp(-0.85 * d) * Math.cos(0.9 * d);
const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const absF = (b: BeatT, v: number | undefined) => (v === undefined ? undefined : v < b.from ? b.from + v : v);
/** absolute frame at which Pô starts saying `phrase` */
const saidAt = (b: BeatT, phrase: string) => {
  const i = textOf(b).indexOf(phrase);
  if (i < 0) return undefined;
  const mark = b.say.marks.find(([, ce]) => ce > i);
  return mark ? b.from + mark[0] : undefined;
};
const hopAt = (wps: Pt[], u: number, lift: number) => {
  const n = wps.length - 1;
  const k = Math.min(n - 1, Math.floor(u * n));
  const v = Math.max(0, Math.min(1, u * n - k));
  const e = smooth(v);
  return { x: lerp(e, wps[k][0], wps[k + 1][0]), y: lerp(e, wps[k][1], wps[k + 1][1]) - lift * 4 * v * (1 - v) };
};
const walk = (f: number, s0: number, n: number, every: number, dur: number) => {
  let done = 0;
  let v = 0;
  for (let i = 0; i < n; i++) {
    const st = s0 + i * every;
    if (f >= st + dur) done = i + 1;
    else if (f >= st) v = (f - st) / dur;
  }
  return { done, v };
};
const stepY = (ys: number[], w: { done: number; v: number }) => lerp(smooth(w.v), ys[w.done], ys[Math.min(ys.length - 1, w.done + 1)]);

const DIE_FACES = [3, 5, 1, 6, 2, 4, 1, 5];
const DIE_SIZE = 178;
const DIE_REST: Pt = [712, 1212];
// [frames, x from, x to, hop height]: the die bounces across the whole entrance, knocks on the right edge of the print and comes back to rest
const DIE_LEGS: [number, number, number, number][] = [
  [14, -60, 540, 400],
  [11, 540, 850, 200],
  [7, 850, 1000, 84],
  [11, 1000, 790, 130],
  [8, 790, DIE_REST[0], 36],
];
const DIE_LANDS = DIE_LEGS.map(([, , x1], i): [number, number] => [DIE_LEGS.slice(0, i + 1).reduce((n, l) => n + l[0], 0), x1]);
const diePose = (t: number, d0: number) => {
  let d = Math.max(0, t - d0);
  let x = DIE_REST[0];
  let lift = 0;
  for (const [n, x0, x1, h] of DIE_LEGS) {
    if (d < n) {
      const v = d / n;
      x = lerp(v, x0, x1);
      lift = h * 4 * v * (1 - v);
      break;
    }
    d -= n;
  }
  const rot = (x - DIE_REST[0]) * 0.6;
  return { x, y: DIE_REST[1] - lift, lift, rot, face: DIE_FACES[((Math.round(-rot / 90) % 8) + 8) % 8] };
};

const CAM_O: Pt = [670, 883];
const CAM_T0: Pt = [(CAM_O[0] - 540) * 0.04, (CAM_O[1] - 1152) * 0.04];
/** Hook camera: lunges at the holed sock while the room sways and tilts; t = 0 is exactly the cover framing. */
const hookCam = (t: number) => {
  const k = Math.min(1, t / 60);
  const settle = t <= 60 ? 1 : Math.max(0.4, 1 - (t - 60) / 50);
  const on = Math.min(1, t / 5) * settle;
  return {
    scale: 1.04 + 0.24 * k + Math.max(0, t - 60) * 0.0006,
    tx: CAM_T0[0] + on * (Math.sin(t * 0.42) * 10 + Math.sin(t * 0.97 + 1.3) * 3),
    ty: CAM_T0[1] - 55 * k + on * Math.sin(t * 0.6) * 4,
    rot: Math.min(1, t / 16) * settle * 1.7 * Math.sin(t * 0.31 + 0.6),
    origin: `${CAM_O[0]}px ${CAM_O[1]}px`,
  };
};

const LOOP_WIPE = 14;
const BLIND_N = 8;
const BLIND_BAR = 34;
const blindEdge = (d: number, k: number) => 1080 * (1 - smooth(((d + 1) / LOOP_WIPE) * 1.45 - k * 0.0643));
/** staircase clip of the paper-blind wipe: the part already swept, or (rest) the part still waiting */
const blindClip = (d: number, rest = false) => {
  const h = 1920 / BLIND_N;
  const pts = Array.from({ length: BLIND_N }, (_, k) => {
    const x = (blindEdge(d, k) - (rest ? BLIND_BAR : 0)).toFixed(1);
    return `${x}px ${k * h}px, ${x}px ${(k + 1) * h}px`;
  }).join(', ');
  return rest ? `polygon(0px 0px, ${pts}, 0px 1920px)` : `polygon(1080px 0px, ${pts}, 1080px 1920px)`;
};

const InkDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: 'absolute' }}>
    <defs>
      <filter id="stjp02-rough" x="-6%" y="-6%" width="112%" height="112%">
        <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves={2} seed={11} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={6} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  </svg>
);

const KASUMI_BARS: [number, number, number][] = [
  [90, 0, 470],
  [0, 36, 640],
  [210, 72, 500],
  [120, 108, 330],
];
const Kasumi: React.FC<{ x: number; y: number; s?: number; fill?: string; opacity?: number; z?: number }> = ({ x, y, s = 1, fill = WASHI, opacity = 1, z }) => (
  <svg width={730 * s} height={166 * s} viewBox="-10 -10 730 166" style={{ position: 'absolute', left: x, top: y, opacity, zIndex: z, pointerEvents: 'none' }}>
    {KASUMI_BARS.map(([bx, by, bw], i) => (
      <rect key={`o${i}`} x={bx} y={by} width={bw} height={38} rx={19} fill={SUMI} stroke={SUMI} strokeWidth={9} />
    ))}
    {KASUMI_BARS.map(([bx, by, bw], i) => (
      <rect key={`f${i}`} x={bx} y={by} width={bw} height={38} rx={19} fill={fill} />
    ))}
    {KASUMI_BARS.map(([bx, by, bw], i) => (
      <line key={`l${i}`} x1={bx + 40} y1={by + 19} x2={bx + bw - 70} y2={by + 19} stroke={INDIGO} strokeWidth={3} strokeLinecap="round" opacity={0.35} />
    ))}
  </svg>
);

const KasumiWipe: React.FC<{ d: number }> = ({ d }) =>
  d < 0 || d > 14 ? null : (
    <>
      <Kasumi x={-1000 + d * 160} y={500} s={1.5} z={45} />
      <Kasumi x={1150 - d * 160} y={1010} s={1.3} z={45} />
    </>
  );

/** Endless kasumi train: two copies half a period apart, so at t = 0 only the cover copy is in frame. */
const KasumiDrift: React.FC<{ x0: number; y: number; s: number; v: number; t: number; bob: number; opacity?: number }> = ({ x0, y, s, v, t, bob, opacity }) => {
  const w = 730 * s;
  const half = Math.max(1080 - x0, x0 + w) + 20;
  return (
    <>
      {[0, 1].map((k) => {
        const x = ((((x0 + k * half + v * t + w) % (2 * half)) + 2 * half) % (2 * half)) - w;
        return x >= 1080 ? null : <Kasumi key={k} x={x} y={y + Math.sin(t * (0.27 + s * 0.05)) * bob} s={s} opacity={opacity} />;
      })}
    </>
  );
};

const BlindSlats: React.FC<{ d: number }> = ({ d }) => {
  const h = 1920 / BLIND_N;
  return (
    <>
      {Array.from({ length: BLIND_N }, (_, k) => {
        const x = blindEdge(d, k);
        return x <= 0 || x >= 1080 ? null : (
          <div key={k} style={{ position: 'absolute', left: x - BLIND_BAR, top: k * h - 3, width: BLIND_BAR, height: h + 6, boxSizing: 'border-box', backgroundColor: WASHI, border: `5px solid ${SUMI}`, zIndex: 51 }}>
            <div style={{ position: 'absolute', left: 6, top: 0, width: 5, height: '100%', backgroundColor: BENI }} />
          </div>
        );
      })}
    </>
  );
};

// per row: sideways speed factor (rows slide against each other like kabuki wave boards) and swell rate
const WAVE_ROWS: [number, number][] = [
  [0.62, 0.3],
  [-0.8, 0.38],
  [1, 0.34],
];
/** seigaiha ink waves sliding sideways along the bottom edge */
const WaveBand: React.FC<{ y: number; shift: number; t: number }> = ({ y, shift, t }) => {
  const R = 84;
  return (
    <svg width={1080} height={260} viewBox="0 0 1080 260" style={{ position: 'absolute', left: 0, top: y, pointerEvents: 'none' }}>
      {WAVE_ROWS.map(([k, swell], j) =>
        Array.from({ length: 10 }, (_, i) => {
          const off = (((shift * k) % (2 * R)) + 2 * R) % (2 * R);
          const cx = (i - 2) * 2 * R + (j % 2 ? R : 0) + off;
          const cy = R + j * R * 0.5 + 4 + (1 - Math.cos(t * swell)) * 5;
          return (
            <g key={`${j}-${i}`}>
              <circle cx={cx} cy={cy} r={R} fill={INDIGO} stroke={WASHI} strokeWidth={5} />
              <circle cx={cx} cy={cy} r={R * 0.7} fill="none" stroke={WASHI} strokeWidth={4} />
              <circle cx={cx} cy={cy} r={R * 0.4} fill="none" stroke={WASHI} strokeWidth={4} />
            </g>
          );
        }),
      )}
    </svg>
  );
};

const GloomLines: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ ...FULL, opacity: 0.2 }}>
    {Array.from({ length: 24 }, (_, i) => {
      const x = 40 + i * 43 + rnd(i, 21) * 22;
      const y0 = 440 + rnd(i, 22) * 60;
      const len = 150 + rnd(i, 23) * 300 + Math.sin(t * 0.22 + i) * 40 + Math.min(t, 60) * 3;
      return <line key={i} x1={x} y1={y0} x2={x} y2={y0 + len} stroke={SUMI} strokeWidth={3 + rnd(i, 24) * 3} strokeLinecap="round" />;
    })}
  </svg>
);

const StartleRays: React.FC<{ cx: number; cy: number; t: number; r0: number; scale?: number; rot?: number }> = ({ cx, cy, t, r0, scale = 1, rot = 0 }) => {
  const step = Math.floor(t / 3);
  const pulse = 1 + (t % 3) * 0.04;
  const pt = (a: number, r: number) => `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r * 0.92).toFixed(1)}`;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={FULL}>
      <g transform={`rotate(${rot.toFixed(2)} ${cx} ${cy}) translate(${cx} ${cy}) scale(${scale.toFixed(3)}) translate(${-cx} ${-cy})`}>
        {Array.from({ length: 18 }, (_, i) => {
          const a = (i / 18) * Math.PI * 2 + step * 0.13 + rnd(i, 4) * 0.12;
          const ra = r0 * pulse * (1 + rnd(i + step, 5) * 0.14);
          const rb = ra + 70 + rnd(i, 6) * 120;
          const w = 0.035 + rnd(i, 7) * 0.03;
          return <polygon key={i} points={`${pt(a, ra)} ${pt(a - w, rb)} ${pt(a + w, rb)}`} fill={i % 3 === 0 ? SUMI : BENI} />;
        })}
      </g>
    </svg>
  );
};

const HOST_BODY = 'M-150 0 L-122 -330 Q-104 -424 -40 -442 L40 -442 Q104 -424 122 -330 L150 0 Z';
const HostFig: React.FC<HostDef & { eyes: EyeMode }> = ({ kind, x, y, s, rot, eyes }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot.toFixed(2)}) scale(${s})`}>
    <g transform="translate(13 9)" fill={INDIGO} opacity={0.45}>
      <path d={HOST_BODY} />
      <ellipse cx={0} cy={-520} rx={80} ry={94} />
    </g>
    <g fill={SUMI}>
      <path d={HOST_BODY} />
      <ellipse cx={0} cy={-520} rx={80} ry={94} />
      {kind === 'man' && (
        <>
          <path d="M-76 -556 Q-82 -612 -30 -614 L40 -614 Q86 -608 78 -552 Z" />
          <ellipse cx={6} cy={-626} rx={42} ry={15} transform="rotate(-14 6 -626)" />
        </>
      )}
      {kind === 'woman' && (
        <>
          <ellipse cx={0} cy={-628} rx={64} ry={44} />
          <ellipse cx={-76} cy={-556} rx={34} ry={54} />
          <ellipse cx={76} cy={-556} rx={34} ry={54} />
        </>
      )}
      {kind === 'child' && <path d="M-90 -516 Q-94 -628 0 -630 Q94 -628 90 -516 Z" />}
    </g>
    {kind === 'woman' && <line x1={-98} y1={-650} x2={98} y2={-612} stroke={BENI} strokeWidth={9} strokeLinecap="round" />}
    <path d="M-46 -440 L0 -356 L46 -440" fill="none" stroke={WASHI} strokeWidth={7} opacity={0.5} strokeLinejoin="round" />
    {eyes === 'stare' && (
      <>
        <ellipse cx={-32} cy={-522} rx={17} ry={6} fill={WASHI} />
        <ellipse cx={32} cy={-522} rx={17} ry={6} fill={WASHI} />
      </>
    )}
    {eyes === 'angry' && <path d="M-54 -538 L-16 -518 M54 -538 L16 -518" fill="none" stroke={BENI} strokeWidth={10} strokeLinecap="round" />}
    {eyes === 'smile' && <path d="M-50 -516 Q-33 -534 -16 -516 M16 -516 Q33 -534 50 -516" fill="none" stroke={WASHI} strokeWidth={7} strokeLinecap="round" />}
  </g>
);

const SOCK_D =
  'M112 34 L300 26 C306 120 300 196 320 258 C352 298 424 318 470 350 C522 384 524 470 462 498 C400 524 250 532 170 522 C96 512 68 440 92 372 C108 300 114 160 112 34 Z';
const HEEL_D = 'M92 372 C68 440 96 512 170 522 C150 474 152 424 180 384 C150 368 118 364 92 372 Z';
const HOLE = { x: 430, y: 418 };
const HOLE_PTS = Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2;
  const r = i % 2 ? 46 + rnd(i, 9) * 5 : 57 + rnd(i, 8) * 4;
  return `${(HOLE.x + Math.cos(a) * r).toFixed(1)},${(HOLE.y + Math.sin(a) * r).toFixed(1)}`;
}).join(' ');
// the fabric lip that still covers the base of the toe: lower-left half of the hole with a frayed edge
const LIP_PTS = (() => {
  const pts: string[] = [];
  for (let i = 0; i <= 8; i++) {
    const a = ((215 - i * 22.5) * Math.PI) / 180;
    pts.push(`${(HOLE.x + 62 * Math.cos(a)).toFixed(1)},${(HOLE.y + 62 * Math.sin(a)).toFixed(1)}`);
  }
  for (let i = 1; i < 8; i++) {
    const off = i % 2 ? 10 : -5;
    pts.push(`${(lerp(i / 8, 474.2, 385.8) + 0.574 * off).toFixed(1)},${(lerp(i / 8, 449, 387) - 0.819 * off).toFixed(1)}`);
  }
  return pts.join(' ');
})();

/** Wool sock in side view; Pô's toe pokes through the hole and wiggles. */
const SockArt: React.FC<{ w: number; t: number; wiggle?: number }> = ({ w, t, wiggle = 1 }) => {
  const a = (Math.sin(t * 0.85) * 17 + Math.sin(t * 2.3) * 5) * wiggle;
  const push = (8 + Math.sin(t * 0.85 + 1) * 10) * wiggle;
  return (
    <svg width={w} height={(w * 560) / 520} viewBox="0 0 520 560" style={{ display: 'block', overflow: 'visible' }}>
      <path d={SOCK_D} fill={BENI} transform="translate(12 10)" opacity={0.75} />
      <path d={SOCK_D} fill={INDIGO} stroke={SUMI} strokeWidth={9} strokeLinejoin="round" />
      {Array.from({ length: 14 }, (_, i) => (
        <path key={`a${i}`} d={`M${(130 + rnd(i, 1) * 120).toFixed(1)} ${125 + i * 14} q 13 -5 26 0`} fill="none" stroke={WASHI} strokeWidth={4} strokeLinecap="round" opacity={0.35} />
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <path key={`b${i}`} d={`M${(190 + rnd(i, 2) * 150).toFixed(1)} ${(400 + rnd(i, 3) * 90).toFixed(1)} q 13 -5 26 0`} fill="none" stroke={WASHI} strokeWidth={4} strokeLinecap="round" opacity={0.35} />
      ))}
      <path d="M112 34 L300 26 L303 96 L113 104 Z" fill={WASHI} stroke={SUMI} strokeWidth={7} strokeLinejoin="round" />
      <path d="M113 57 L301 49 M113 81 L302 73" fill="none" stroke={BENI} strokeWidth={8} />
      <path d={HEEL_D} fill={BENI} stroke={SUMI} strokeWidth={6} strokeLinejoin="round" />
      <g transform="rotate(-8 214 280)">
        <rect x={176} y={250} width={76} height={60} rx={6} fill={MOSS} stroke={SUMI} strokeWidth={5} />
        <path d="M176 262 h-10 M176 280 h-10 M176 298 h-10 M252 262 h10 M252 280 h10 M252 298 h10" stroke={WASHI} strokeWidth={4} strokeLinecap="round" />
      </g>
      <polygon points={HOLE_PTS} fill={SUMI} />
      <g transform={`rotate(${a.toFixed(2)} ${HOLE.x} ${HOLE.y})`}>
        <ellipse cx={428} cy={374} rx={24} ry={36} fill={FUR} stroke={SUMI} strokeWidth={6} transform="rotate(18 428 374)" />
        <g transform={`translate(${(push * 0.574).toFixed(1)} ${(-push * 0.819).toFixed(1)})`}>
          <ellipse cx={470} cy={378} rx={44} ry={62} fill={FUR} stroke={SUMI} strokeWidth={8} transform="rotate(35 470 378)" />
          <ellipse cx={482.6} cy={360} rx={17} ry={22} fill={BEAN} stroke={SUMI} strokeWidth={4} transform="rotate(35 482.6 360)" />
        </g>
      </g>
      <polygon points={LIP_PTS} fill={INDIGO} stroke={SUMI} strokeWidth={4} strokeLinejoin="round" />
      {[0, 1, 2, 3, 4].map((i) => {
        const b = ((-85 + i * 24 + Math.sin(t * 0.6 + i) * 6 * wiggle) * Math.PI) / 180;
        return (
          <line key={`t${i}`} x1={HOLE.x + Math.cos(b) * 52} y1={HOLE.y + Math.sin(b) * 52} x2={HOLE.x + Math.cos(b) * 76} y2={HOLE.y + Math.sin(b) * 76} stroke={WASHI} strokeWidth={4} strokeLinecap="round" />
        );
      })}
      {wiggle > 0 && Math.floor(t / 3) % 2 === 0 && <path d="M528 300 l26 -22 M544 338 l32 -8 M500 278 l10 -30" fill="none" stroke={SUMI} strokeWidth={7} strokeLinecap="round" />}
    </svg>
  );
};

const PIPS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [
    [30, 30],
    [70, 70],
  ],
  3: [
    [28, 28],
    [50, 50],
    [72, 72],
  ],
  4: [
    [30, 30],
    [70, 30],
    [30, 70],
    [70, 70],
  ],
  5: [
    [28, 28],
    [72, 28],
    [50, 50],
    [28, 72],
    [72, 72],
  ],
  6: [
    [32, 26],
    [32, 50],
    [32, 74],
    [68, 26],
    [68, 50],
    [68, 74],
  ],
};
/** Edo wooden die: flat woodblock cube face, big red single pip */
const Dice: React.FC<{ x: number; y: number; size: number; rot: number; face: number; scale: number }> = ({ x, y, size, rot, face, scale }) => (
  <svg width={size} height={size} viewBox="-6 -6 120 120" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, overflow: 'visible', transform: `rotate(${rot.toFixed(1)}deg) scale(${scale})` }}>
    <rect x={9} y={9} width={100} height={100} rx={16} fill={WOOD_DARK} stroke={SUMI} strokeWidth={5} />
    <rect x={0} y={0} width={100} height={100} rx={16} fill={WOOD_PALE} stroke={SUMI} strokeWidth={6} />
    <path d="M10 22 Q50 12 90 24 M8 78 Q46 70 92 82 M14 50 Q30 44 44 50" fill="none" stroke={WOOD_DARK} strokeWidth={2.5} opacity={0.55} />
    {(PIPS[face] ?? PIPS[1]).map(([px, py], i) => (
      <circle key={i} cx={px} cy={py} r={face === 1 ? 19 : 9.5} fill={face === 1 ? BENI : SUMI} />
    ))}
  </svg>
);

/** sumi speed strokes trailing a fast prop */
const InkTrail: React.FC<{ x: number; y: number; vx: number; vy: number; size: number }> = ({ x, y, vx, vy, size }) => {
  const speed = Math.hypot(vx, vy);
  if (speed < 9) return null;
  const nx = vx / speed;
  const ny = vy / speed;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ ...FULL, pointerEvents: 'none' }}>
      {[-1.5, -0.5, 0.5, 1.5].map((o, i) => {
        const bx = x - nx * size * 0.5 - ny * o * size * 0.24;
        const by = y - ny * size * 0.5 + nx * o * size * 0.24;
        const len = Math.min(280, speed * (4 + rnd(i, 61) * 3.5));
        const hw = 6 + rnd(i, 62) * 4;
        return (
          <polygon
            key={i}
            points={`${(bx - ny * hw).toFixed(1)},${(by + nx * hw).toFixed(1)} ${(bx + ny * hw).toFixed(1)},${(by - nx * hw).toFixed(1)} ${(bx - nx * len).toFixed(1)},${(by - ny * len).toFixed(1)}`}
            fill={i === 2 ? BENI : SUMI}
            opacity={0.85}
          />
        );
      })}
    </svg>
  );
};

type LeafKind = 'maple' | 'ginkgo';
type LeafDef = { kind: LeafKind; size: number; x: number; y: number; vx: number; vy: number; delay: number };
// Autumn gust through the open door: every leaf starts outside the print (frame 0 stays the cover) and its lane skirts Pô's face, the holed toe and the A/B/C plaques.
const LEAVES: LeafDef[] = [
  { kind: 'maple', size: 300, x: -175, y: 1450, vx: 36, vy: 4, delay: 1 },
  { kind: 'ginkgo', size: 180, x: -105, y: 690, vx: 25, vy: 9, delay: 0 },
  { kind: 'ginkgo', size: 115, x: 560, y: -67, vx: 14, vy: 20, delay: 0 },
  { kind: 'maple', size: 120, x: -70, y: 460, vx: 19, vy: 4, delay: 2 },
  { kind: 'maple', size: 170, x: -99, y: 250, vx: 24, vy: 11, delay: 4 },
  { kind: 'ginkgo', size: 240, x: -140, y: 540, vx: 33, vy: -2, delay: 5 },
  { kind: 'maple', size: 190, x: -110, y: 1545, vx: 30, vy: 2, delay: 6 },
  { kind: 'ginkgo', size: 170, x: -99, y: 1335, vx: 27, vy: 6, delay: 14 },
  { kind: 'ginkgo', size: 160, x: 200, y: -93, vx: 22, vy: 24, delay: 14 },
  { kind: 'maple', size: 270, x: 430, y: -157, vx: 20, vy: 30, delay: 26 },
  { kind: 'maple', size: 150, x: -87, y: 620, vx: 23, vy: -3, delay: 30 },
  { kind: 'ginkgo', size: 150, x: -87, y: 1470, vx: 26, vy: 3, delay: 34 },
];
const polar = (deg: number, r: number) => `${(Math.cos((deg * Math.PI) / 180) * r).toFixed(1)} ${(Math.sin((deg * Math.PI) / 180) * r).toFixed(1)}`;
const MAPLE_LOBES = [-3, -2, -1, 0, 1, 2, 3].map((k) => ({ a: -90 + k * 38, r: [52, 48, 42, 34][Math.abs(k)] }));
const MAPLE_D = `M0 14 L${MAPLE_LOBES.map((l, i) => `${i ? `${polar(l.a - 19, 22)} L` : ''}${polar(l.a - 15, l.r * 0.66)} L${polar(l.a, l.r)} L${polar(l.a + 15, l.r * 0.66)}`).join(' L')} Z`;
const MAPLE_VEINS = MAPLE_LOBES.map((l) => `M0 8 L${polar(l.a, l.r * 0.8)}`).join(' ');
const GINKGO_D = 'M0 22 C-14 12 -38 6 -50 -12 C-44 -32 -24 -44 -7 -42 L0 -24 L7 -42 C24 -44 44 -32 50 -12 C38 6 14 12 0 22 Z';
const GINKGO_VEINS = 'M0 18 L-36 -14 M0 18 L-22 -30 M0 18 L-9 -34 M0 18 L9 -34 M0 18 L22 -30 M0 18 L36 -14';

/** Woodblock leaf: flat colour, sumi key line and veins, misregistered indigo under-print. */
const LeafArt: React.FC<{ kind: LeafKind }> = ({ kind }) => {
  const d = kind === 'maple' ? MAPLE_D : GINKGO_D;
  return (
    <>
      <path d={d} fill={INDIGO} opacity={0.4} transform="translate(4 5)" />
      <path d={kind === 'maple' ? 'M0 14 L2 50' : 'M0 22 Q3 36 -2 50'} fill="none" stroke={SUMI} strokeWidth={5} strokeLinecap="round" />
      <path d={d} fill={kind === 'maple' ? BENI : ICHO} stroke={SUMI} strokeWidth={4} strokeLinejoin="round" />
      <path d={kind === 'maple' ? MAPLE_VEINS : GINKGO_VEINS} fill="none" stroke={SUMI} strokeWidth={2} strokeLinecap="round" opacity={0.7} />
    </>
  );
};

const LeafGust: React.FC<{ t: number }> = ({ t }) => (
  <>
    {LEAVES.map((l, i) => {
      const u = t - l.delay;
      if (u <= 0) return null;
      const x = l.x + l.vx * u + Math.sin(u * 0.21 + i * 1.7) * 12;
      const y = l.y + l.vy * u + Math.cos(u * 0.17 + i * 2.3) * 9;
      if (x > 1080 + l.size || y > 1920 + l.size) return null;
      const rot = u * (5 + rnd(i, 71) * 5) * (i % 2 ? 1 : -1) + rnd(i, 72) * 360;
      const flip = 0.72 + 0.28 * Math.cos(u * (0.24 + rnd(i, 73) * 0.2) + i);
      return (
        <svg
          key={i}
          width={l.size}
          height={l.size}
          viewBox="-56 -56 112 112"
          style={{ position: 'absolute', left: x - l.size / 2, top: y - l.size / 2, overflow: 'visible', pointerEvents: 'none', transform: `rotate(${rot.toFixed(1)}deg) scaleX(${flip.toFixed(3)})` }}
        >
          <LeafArt kind={l.kind} />
        </svg>
      );
    })}
  </>
);

const LetterSeal: React.FC<{ letter: string; size: number; color: string }> = ({ letter, size, color }) => (
  <div
    style={{
      width: size,
      height: size,
      flex: 'none',
      boxSizing: 'border-box',
      borderRadius: '50%',
      backgroundColor: color,
      border: `${Math.max(3, Math.round(size * 0.07))}px solid ${SUMI}`,
      boxShadow: `inset 0 0 0 ${Math.max(2, Math.round(size * 0.045))}px ${WASHI}`,
      color: WASHI,
      fontFamily: FONT,
      fontWeight: 800,
      fontSize: size * 0.6,
      lineHeight: 1,
      paddingTop: size * 0.08,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    {letter}
  </div>
);

const WoodPlaque: React.FC<{ w: number; h: number; letter: string; text: string; color: string; fontSize: number }> = ({ w, h, letter, text, color, fontSize }) => (
  <div style={{ position: 'relative', width: w, height: h }}>
    <div style={{ position: 'absolute', left: 7, top: 7, width: w, height: h, backgroundColor: SUMI, borderRadius: 10, opacity: 0.55 }} />
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: w,
        height: h,
        boxSizing: 'border-box',
        backgroundColor: WOOD_PALE,
        border: `5px solid ${SUMI}`,
        borderRadius: 10,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '0 12px',
        overflow: 'hidden',
      }}
    >
      <svg width={w} height={h} viewBox="0 0 400 100" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d="M0 18 Q100 8 200 20 T400 16 M0 52 Q120 42 240 54 T400 50 M0 84 Q90 76 210 86 T400 82" fill="none" stroke={WOOD_DARK} strokeWidth={2.5} opacity={0.4} />
      </svg>
      <div style={{ position: 'relative' }}>
        <LetterSeal letter={letter} size={h - 24} color={color} />
      </div>
      <div style={{ position: 'relative', fontFamily: FONT, fontWeight: 800, fontSize, lineHeight: 1, color: SUMI, whiteSpace: 'nowrap', paddingTop: 6 }}>{text}</div>
    </div>
  </div>
);

const HEART_D = 'M50 86 C20 62 4 44 4 26 C4 10 16 2 28 2 C38 2 46 8 50 16 C54 8 62 2 72 2 C84 2 96 10 96 26 C96 44 80 62 50 86 Z';
const HEART_HALVES = [
  'polygon(-20% -20%, 50% -20%, 50% 17.4%, 42% 32.6%, 56% 45.7%, 44% 60.9%, 54% 73.9%, 50% 93.5%, 50% 120%, -20% 120%)',
  'polygon(120% -20%, 50% -20%, 50% 17.4%, 42% 32.6%, 56% 45.7%, 44% 60.9%, 54% 73.9%, 50% 93.5%, 50% 120%, 120% 120%)',
];
const HeartArt: React.FC<{ size: number; ghost?: boolean }> = ({ size, ghost = false }) => (
  <svg width={size} height={size * 0.92} viewBox="0 0 100 92" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
    {ghost ? (
      <path d={HEART_D} fill="rgba(245, 236, 215, 0.6)" stroke={SUMI} strokeWidth={5} strokeDasharray="9 7" strokeLinejoin="round" />
    ) : (
      <>
        <path d={HEART_D} fill="none" stroke={WASHI} strokeWidth={14} strokeLinejoin="round" />
        <path d={HEART_D} fill={INDIGO} transform="translate(6 6)" opacity={0.85} />
        <path d={HEART_D} fill={BENI} stroke={SUMI} strokeWidth={6} strokeLinejoin="round" />
        <path d="M22 16 C15 20 13 28 15 35" fill="none" stroke={WASHI} strokeWidth={6} strokeLinecap="round" opacity={0.85} />
      </>
    )}
  </svg>
);
const heartAlive = (h: HeartState, f: number) => !h.dead && (h.breakAt === undefined || f < h.breakAt || (h.restoreAt !== undefined && f >= h.restoreAt));

/** HP heart seal: cracks along an ink zigzag, the halves fall apart, and it can be stamped back in. */
const Heart: React.FC<{ h: HeartState; f: number; fps: number; size: number }> = ({ h, f, fps, size }) => {
  const box: React.CSSProperties = { position: 'relative', width: size, height: size * 0.92, flex: 'none' };
  if (h.dead) {
    return (
      <div style={box}>
        <HeartArt size={size} ghost />
      </div>
    );
  }
  if (heartAlive(h, f)) {
    const back = h.restoreAt !== undefined && f >= h.restoreAt ? lerp(sp(f, h.restoreAt, fps, 320, 11), 0.2, 1) : 1;
    return (
      <div style={{ ...box, transform: `scale(${back * (1 + Math.sin(f * 0.35) * 0.035)})` }}>
        <HeartArt size={size} />
      </div>
    );
  }
  const d = f - (h.breakAt ?? 0);
  const p = interpolate(d, [2, 18], [0, 1], CLAMP);
  return (
    <div style={{ ...box, transform: `translateX(${d < 5 ? Math.sin(d * 3.1) * 6 : 0}px)` }}>
      <HeartArt size={size} ghost />
      {p < 1 &&
        HEART_HALVES.map((clip, i) => {
          const dir = i ? 1 : -1;
          return (
            <div key={i} style={{ position: 'absolute', ...FILL, clipPath: clip, opacity: 1 - p * p, transform: `translate(${dir * p * 16}px, ${p * p * 46}px) rotate(${dir * p * 24}deg)` }}>
              <HeartArt size={size} />
            </div>
          );
        })}
      {d < 5 && (
        <svg width={size} height={size * 0.92} viewBox="0 0 100 92" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <path d="M50 16 L42 30 L56 42 L44 56 L54 68 L50 86" fill="none" stroke={SUMI} strokeWidth={6} strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
};

const Hud: React.FC<{
  top: number;
  day: number;
  label?: { letter?: string; text: string; color: string };
  hearts: HeartState[];
  f: number;
  fps: number;
  hide?: number;
}> = ({ top, day, label, hearts, f, fps, hide = 0 }) => {
  const alive = hearts.filter((h) => heartAlive(h, f)).length;
  return (
    <div
      style={{
        position: 'absolute',
        left: 52,
        right: 140,
        top,
        height: 72,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        opacity: 1 - hide,
        transform: `translateY(${-hide * 120}px)`,
        pointerEvents: 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div
          style={{
            backgroundColor: BENI,
            color: WASHI,
            border: `4px solid ${SUMI}`,
            borderRadius: 8,
            boxShadow: `5px 5px 0 ${SUMI}`,
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 36,
            lineHeight: 1,
            padding: '12px 16px 6px',
            whiteSpace: 'nowrap',
          }}
        >
          MÀN {day}
        </div>
        {label && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              backgroundColor: WASHI,
              border: `4px solid ${SUMI}`,
              borderRadius: 8,
              boxShadow: `5px 5px 0 ${label.color}`,
              padding: label.letter ? '5px 16px 5px 8px' : '9px 16px 5px',
            }}
          >
            {label.letter && <LetterSeal letter={label.letter} size={46} color={label.color} />}
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 32, lineHeight: 1, color: SUMI, whiteSpace: 'nowrap', paddingTop: 5 }}>{label.text}</div>
          </div>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {hearts.map((h, i) => (
          <Heart key={i} h={h} f={f} fps={fps} size={56} />
        ))}
        <div
          style={{
            marginLeft: 4,
            backgroundColor: SUMI,
            color: WASHI,
            border: `3px solid ${WASHI}`,
            borderRadius: 8,
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 28,
            lineHeight: 1,
            padding: '9px 10px 4px',
            whiteSpace: 'nowrap',
          }}
        >
          {alive}/{hearts.length}
        </div>
      </div>
    </div>
  );
};

/** Carved seal: big kanji over a caption band, rough edges and an offset second colour. */
const Seal: React.FC<{ kanji: string; label: string; w: number; fill: string; ink: string; band: string; shadow: string; kanjiSize: number; labelSize: number }> = ({
  kanji,
  label,
  w,
  fill,
  ink,
  band,
  shadow,
  kanjiSize,
  labelSize,
}) => (
  <div style={{ position: 'relative', width: w, filter: ROUGH }}>
    <div style={{ position: 'absolute', left: 11, top: 11, width: '100%', height: '100%', backgroundColor: shadow, borderRadius: 16, opacity: 0.9 }} />
    <div style={{ position: 'relative', boxSizing: 'border-box', backgroundColor: fill, border: `7px solid ${SUMI}`, borderRadius: 16, padding: 9 }}>
      <div style={{ border: `4px solid ${ink}`, borderRadius: 8, overflow: 'hidden' }}>
        <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: kanjiSize, lineHeight: 1.12, color: ink, textAlign: 'center', whiteSpace: 'nowrap' }}>{kanji}</div>
        <div style={{ backgroundColor: band, color: WASHI, fontFamily: FONT, fontWeight: 800, fontSize: labelSize, lineHeight: 1.2, textAlign: 'center', whiteSpace: 'nowrap', padding: '8px 0 0' }}>{label}</div>
      </div>
    </div>
  </div>
);

const Slam: React.FC<{ f: number; at: number; x: number; y: number; w: number; rot: number; children: React.ReactNode }> = ({ f, at, x, y, w, rot, children }) => {
  if (f < at) return null;
  const d = f - at;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - w / 2,
        top: y,
        width: w,
        zIndex: 40,
        opacity: Math.min(1, 0.4 + d * 0.3),
        transform: `translateY(-50%) rotate(${(rot + Math.exp(-d / 3) * 9).toFixed(2)}deg) scale(${slamScale(d).toFixed(3)})`,
      }}
    >
      {children}
    </div>
  );
};

const Splat: React.FC<{ f: number; at: number; x: number; y: number; color: string; seed: number; r?: number }> = ({ f, at, x, y, color, seed, r = 200 }) => {
  const d = f - at;
  if (d < 0 || d > 26) return null;
  const out = 1 - Math.exp(-d / 3.5);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ ...FULL, zIndex: 39, pointerEvents: 'none', opacity: interpolate(d, [14, 26], [1, 0], CLAMP) }}>
      {d < 10 && <circle cx={x} cy={y} r={r * (0.5 + out * 0.9)} fill="none" stroke={color} strokeWidth={16 * (1 - d / 10)} />}
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2 + rnd(i, seed) * 0.5;
        const dist = r * (0.75 + out * (0.55 + rnd(i, seed + 1) * 0.7));
        return <circle key={i} cx={x + Math.cos(a) * dist} cy={y + Math.sin(a) * dist * 0.9} r={5 + rnd(i, seed + 2) * 13} fill={i % 3 ? color : SUMI} />;
      })}
    </svg>
  );
};

/** Calligraphy card: the phrase lights up character by character while the native voice reads it; the meaning lands when Pô says it. */
const KotobaCard: React.FC<{
  jp: string;
  kana: string;
  meaning: string;
  w: number;
  size: number;
  meaningSize: number;
  accent: string;
  f: number;
  fps: number;
  jaFrom: number;
  jaTo: number;
  meanAt: number;
}> = ({ jp, kana, meaning, w, size, meaningSize, accent, f, fps, jaFrom, jaTo, meanAt }) => {
  const chars = Array.from(jp);
  const per = Math.max(1, (jaTo - jaFrom) / chars.length);
  const mean = sp(f, meanAt, fps, 340, 13);
  return (
    <div style={{ position: 'relative', width: w }}>
      <div style={{ position: 'absolute', left: 11, top: 11, width: '100%', height: '100%', backgroundColor: INDIGO, borderRadius: 6 }} />
      <div
        style={{
          position: 'relative',
          boxSizing: 'border-box',
          backgroundColor: WASHI,
          border: `6px solid ${SUMI}`,
          borderRadius: 6,
          boxShadow: `inset 0 0 0 5px ${WASHI}, inset 0 0 0 8px ${accent}`,
          padding: '20px 20px 16px',
          textAlign: 'center',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6 }}>
          {chars.map((c, i) => {
            const at = jaFrom + i * per;
            const on = f >= at && f < jaTo + 4;
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  fontFamily: JP_SERIF,
                  fontWeight: 900,
                  fontSize: size,
                  lineHeight: 1.12,
                  color: on ? accent : SUMI,
                  textShadow: '5px 4px 0 rgba(184, 59, 42, 0.28)',
                  transform: `scale(${on ? lerp(pop(f, at, fps, 380, 12), 1.24, 1.06) : 1})`,
                }}
              >
                {c}
              </span>
            );
          })}
        </div>
        <div style={{ fontFamily: JP_SANS, fontWeight: 700, fontSize: 42, lineHeight: 1.3, letterSpacing: 6, color: INDIGO }}>{kana}</div>
        <svg width="100%" height={16} viewBox="0 0 700 16" preserveAspectRatio="none" style={{ display: 'block', margin: '2px 0 4px' }}>
          <path d="M6 9 C120 2 260 14 400 7 S640 4 694 9" fill="none" stroke={SUMI} strokeWidth={5} strokeLinecap="round" opacity={0.8} />
        </svg>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: meaningSize,
            lineHeight: 1.2,
            color: accent,
            whiteSpace: 'nowrap',
            opacity: mean > 0 ? 1 : 0,
            transform: `scale(${lerp(mean, 1.5, 1)})`,
          }}
        >
          {meaning}
        </div>
      </div>
    </div>
  );
};

const InkCheck: React.FC<{ p: number; size: number; color: string }> = ({ p, size, color }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: 'visible', display: 'block' }}>
    {p > 0.02 && <path d="M14 54 L40 80 L88 18" fill="none" stroke={color} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, p)} />}
  </svg>
);
const InkCross: React.FC<{ p: number; size: number; color: string }> = ({ p, size, color }) => {
  const a = Math.min(1, p * 2);
  const b = Math.max(0, Math.min(1, p * 2 - 1));
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: 'visible', display: 'block' }}>
      {a > 0.02 && <path d="M16 14 Q52 46 86 88" fill="none" stroke={color} strokeWidth={15} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - a} />}
      {b > 0.02 && <path d="M86 14 Q48 50 14 88" fill="none" stroke={color} strokeWidth={15} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - b} />}
    </svg>
  );
};

/** Folding paper fan (sensu) that springs open behind the phrase card. */
const Fan: React.FC<{ cx: number; cy: number; r: number; open: number; sway: number }> = ({ cx, cy, r, open, sway }) => {
  if (open <= 0.01) return null;
  const n = 14;
  const half = lerp(Math.min(open, 1.06), 0.1, 1.46);
  const r0 = r * 0.33;
  const pt = (rad: number, a: number) => `${(cx + rad * Math.sin(a)).toFixed(1)} ${(cy - rad * Math.cos(a)).toFixed(1)}`;
  const sector = (ra: number, rb: number, a0: number, a1: number) => `M${pt(ra, a0)} L${pt(rb, a0)} A${rb} ${rb} 0 0 1 ${pt(rb, a1)} L${pt(ra, a1)} A${ra} ${ra} 0 0 0 ${pt(ra, a0)} Z`;
  const arc = (rad: number) => `M${pt(rad, -half)} A${rad} ${rad} 0 0 1 ${pt(rad, half)}`;
  const at = (i: number) => -half + (2 * half * i) / n;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={FULL}>
      <g transform={`rotate(${sway.toFixed(2)} ${cx} ${cy})`}>
        <path d={sector(r0, r, -half, half)} fill={INDIGO} opacity={0.5} transform="translate(12 12)" />
        {Array.from({ length: n }, (_, i) => (
          <path key={i} d={sector(r0, r, at(i), at(i + 1))} fill={i % 2 ? KIN : BENI} stroke={SUMI} strokeWidth={3.5} strokeLinejoin="round" />
        ))}
        <path d={arc(r * 0.9)} fill="none" stroke={WASHI} strokeWidth={r * 0.045} opacity={0.9} />
        <path d={arc(r * 0.56)} fill="none" stroke={SUMI} strokeWidth={3} opacity={0.5} />
        {Array.from({ length: n + 1 }, (_, i) => (
          <line key={`r${i}`} x1={cx} y1={cy} x2={cx + r0 * 1.04 * Math.sin(at(i))} y2={cy - r0 * 1.04 * Math.cos(at(i))} stroke={WOOD_DARK} strokeWidth={8} strokeLinecap="round" />
        ))}
        <path d={sector(r0, r, -half, half)} fill="none" stroke={SUMI} strokeWidth={7} strokeLinejoin="round" />
        <circle cx={cx} cy={cy} r={17} fill={SUMI} />
        <circle cx={cx} cy={cy} r={6} fill={KIN} />
      </g>
    </svg>
  );
};

const KamiFubuki: React.FC<{ d: number }> = ({ d }) =>
  d < 0 || d > 70 ? null : (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ ...FULL, opacity: interpolate(d, [50, 70], [1, 0], CLAMP), pointerEvents: 'none' }}>
      {Array.from({ length: 30 }, (_, i) => {
        const x = 70 + rnd(i, 51) * 860 + Math.sin(d * 0.16 + i) * 22;
        const y = 250 + rnd(i, 52) * 260 + d * (5 + rnd(i, 53) * 7) - Math.exp(-d / 5) * 160;
        return (
          <rect
            key={i}
            x={x - 9}
            y={y - 6}
            width={18}
            height={12}
            fill={[BENI, KIN, WASHI, MOSS][i % 4]}
            stroke={SUMI}
            strokeWidth={2}
            transform={`rotate(${(d * (7 + rnd(i, 54) * 9) + i * 40).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})`}
          />
        );
      })}
    </svg>
  );

const PoBox: React.FC<{ left: number; top: number; size: number; dx?: number; dy?: number; rot?: number; children: React.ReactNode }> = ({
  left,
  top,
  size,
  dx = 0,
  dy = 0,
  rot = 0,
  children,
}) => (
  <div
    style={{
      position: 'absolute',
      left,
      top,
      width: size,
      height: size,
      transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`,
      transformOrigin: '50% 90%',
      filter: 'drop-shadow(7px 8px 0 rgba(28, 24, 20, 0.25))',
    }}
  >
    {children}
  </div>
);

/** wooden game-piece stand under Pô */
const Koma: React.FC<{ cx: number; cy: number; rx: number }> = ({ cx, cy, rx }) => {
  const ry = rx * 0.24;
  return (
    <svg width={rx * 2 + 20} height={ry * 2 + 34} viewBox={`0 0 ${rx * 2 + 20} ${ry * 2 + 34}`} style={{ position: 'absolute', left: cx - rx - 10, top: cy - ry - 8 }}>
      <ellipse cx={rx + 10} cy={ry + 22} rx={rx} ry={ry} fill={WOOD_DARK} stroke={SUMI} strokeWidth={5} />
      <ellipse cx={rx + 10} cy={ry + 8} rx={rx} ry={ry} fill={WOOD_PALE} stroke={SUMI} strokeWidth={5} />
    </svg>
  );
};

const Token: React.FC<{ tl: SetProps['tl']; mood: string; k: number; x: number; y: number; size: number; opacity: number }> = ({ tl, mood, k, x, y, size, opacity }) =>
  opacity <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity }}>
      <Koma cx={x} cy={y + 6} rx={size * 0.36} />
      <PoSprite tl={tl} mood={mood} k={k} style={{ left: x - size / 2, top: y - size * 0.86, width: size, height: size }} />
    </div>
  );

const GenkanBg: React.FC<{ scale: number; tx?: number; ty?: number; rot?: number; origin?: string; warm?: number }> = ({ scale, tx = 0, ty = 0, rot = 0, origin = '50% 60%', warm = 0 }) => (
  <>
    <Img
      src={staticFile(`${ART}bg_genkan_ukiyoe.png`)}
      style={{ ...FULL, transformOrigin: origin, transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) rotate(${rot.toFixed(3)}deg) scale(${scale.toFixed(4)})` }}
    />
    {warm > 0 && (
      <div
        style={{
          ...FULL,
          background: `radial-gradient(ellipse at 50% 36%, rgba(224, 162, 52, ${(0.34 * warm).toFixed(3)}) 0%, rgba(184, 59, 42, ${(0.12 * warm).toFixed(3)}) 55%, rgba(28, 24, 20, ${(0.2 * warm).toFixed(3)}) 100%)`,
        }}
      />
    )}
  </>
);

/** indigo header band of the board sheet: hides the seam above the shifted board art and carries the HUD */
const BoardBand: React.FC = () => (
  <svg width={1080} height={236} viewBox="0 0 1080 236" style={{ position: 'absolute', left: 0, top: 0 }}>
    {Array.from({ length: 21 }, (_, i) => (
      <circle key={i} cx={i * 54} cy={204} r={27} fill={INDIGO} stroke={SUMI} strokeWidth={4} />
    ))}
    <rect width={1080} height={204} fill={INDIGO} />
    {Array.from({ length: 21 }, (_, i) => (
      <path key={`a${i}`} d={`M${i * 54 - 14} 208 a14 14 0 0 0 28 0`} fill="none" stroke={WASHI} strokeWidth={3} opacity={0.6} />
    ))}
    <rect y={98} width={1080} height={4} fill={WASHI} opacity={0.25} />
  </svg>
);

const cellLabel = (c: Pt, color: string, size: number): React.CSSProperties => ({
  position: 'absolute',
  left: c[0] - 120,
  top: c[1] - 40,
  width: 240,
  textAlign: 'center',
  fontFamily: JP_SERIF,
  fontWeight: 900,
  fontSize: size,
  lineHeight: '80px',
  color,
  whiteSpace: 'nowrap',
});

/** The printed board with its labels; the camera zooms about one cell so that cell lands where the event panel opens. */
const BoardLayer: React.FC<{ focus: Pt; to: Pt; p: number; zoom: number; breathe: number; marks: Record<'A' | 'B' | 'C', Mark>; children?: React.ReactNode }> = ({
  focus,
  to,
  p,
  zoom,
  breathe,
  marks,
  children,
}) => (
  <div
    style={{
      ...FULL,
      transformOrigin: `${focus[0]}px ${focus[1]}px`,
      transform: `translate(${((to[0] - focus[0]) * p).toFixed(1)}px, ${((to[1] - focus[1]) * p).toFixed(1)}px) scale(${((1 + (zoom - 1) * p) * (1 + breathe)).toFixed(4)})`,
    }}
  >
    <Img src={staticFile(`${ART}bg_sugoroku_board.png`)} style={{ position: 'absolute', left: 0, top: BOARD_DY, width: 1080, height: 1920 }} />
    <div style={cellLabel(CELLS.S, INDIGO, 54)}>玄関</div>
    <div style={cellLabel(CELLS.G, BENI, 46)}>上がり</div>
    {OPTS.map((o) => {
      const c = CELLS[o.letter];
      const m = marks[o.letter];
      return (
        <React.Fragment key={o.letter}>
          <div style={{ position: 'absolute', left: c[0] - 42, top: c[1] - 42 }}>
            <LetterSeal letter={o.letter} size={84} color={o.color} />
          </div>
          {(m === 'lose' || m === 'minus') && (
            <div
              style={{
                position: 'absolute',
                left: c[0] - 70,
                top: c[1] - 66,
                width: 140,
                textAlign: 'center',
                fontFamily: JP_SERIF,
                fontWeight: 900,
                fontSize: 96,
                lineHeight: '132px',
                color: BENI,
                WebkitTextStroke: `7px ${WASHI}`,
                paintOrder: 'stroke fill',
                transform: 'rotate(-12deg)',
              }}
            >
              {o.kanji}
            </div>
          )}
          {m === 'clear' && (
            <svg width={150} height={150} viewBox="0 0 150 150" style={{ position: 'absolute', left: c[0] - 75, top: c[1] - 75, overflow: 'visible' }}>
              <path d="M75 12 C118 10 142 44 138 80 C134 118 100 142 66 136 C30 130 8 98 14 64 C20 34 46 14 82 16" fill="none" stroke={BENI} strokeWidth={10} strokeLinecap="round" />
            </svg>
          )}
        </React.Fragment>
      );
    })}
    {children}
  </div>
);

const RouteDots: React.FC<{ wps: Pt[]; u: number; color: string }> = ({ wps, u, color }) => {
  const per = 7;
  const n = (wps.length - 1) * per;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ ...FULL, overflow: 'visible' }}>
      {Array.from({ length: n + 1 }, (_, i) => {
        if (i / n > u) return null;
        const k = Math.min(wps.length - 2, Math.floor(i / per));
        const v = i / per - k;
        return <circle key={i} cx={lerp(v, wps[k][0], wps[k + 1][0])} cy={lerp(v, wps[k][1], wps[k + 1][1])} r={7} fill={color} stroke={WASHI} strokeWidth={2.5} />;
      })}
    </svg>
  );
};

/** One sugoroku cell blown up into an illustrated panel: it unfolds from the cell the piece has just landed on. */
const CellPanel: React.FC<{ p: number; from: Pt; color: string; letter: string; children: React.ReactNode }> = ({ p, from, color, letter, children }) => {
  if (p <= 0.001) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: PANEL.x,
        top: PANEL.y,
        width: PANEL.w,
        height: PANEL.h,
        transform: `translate(${((from[0] - PANEL_C[0]) * (1 - p)).toFixed(1)}px, ${((from[1] - PANEL_C[1]) * (1 - p)).toFixed(1)}px) scale(${lerp(p, 0.14, 1).toFixed(4)}) rotate(${(-1.2 * p).toFixed(2)}deg)`,
      }}
    >
      <div style={{ position: 'absolute', left: 14, top: 14, width: '100%', height: '100%', backgroundColor: SUMI, opacity: 0.35 }} />
      <div
        style={{
          position: 'absolute',
          ...FILL,
          boxSizing: 'border-box',
          backgroundColor: WASHI,
          border: `12px solid ${color}`,
          outline: `5px solid ${SUMI}`,
          overflow: 'hidden',
        }}
      >
        {children}
        <div style={{ position: 'absolute', ...FILL, boxShadow: `inset 0 0 0 4px ${SUMI}`, pointerEvents: 'none' }} />
      </div>
      <div style={{ position: 'absolute', left: -28, top: -28 }}>
        <LetterSeal letter={letter} size={96} color={color} />
      </div>
    </div>
  );
};

/** Inside of an event cell: house floor above, the step, stone genkan floor below. */
const GenkanCellArt: React.FC<{ wallH: number }> = ({ wallH }) => (
  <svg width={784} height={656} viewBox="0 0 784 656" style={{ position: 'absolute', left: 0, top: 0 }}>
    <rect width={784} height={wallH} fill="#EBDDBD" />
    {Array.from({ length: 9 }, (_, i) => (
      <line key={`w${i}`} x1={i * 98} y1={0} x2={i * 98} y2={wallH} stroke={INDIGO} strokeWidth={3} opacity={0.3} />
    ))}
    <line x1={0} y1={wallH * 0.5} x2={784} y2={wallH * 0.5} stroke={INDIGO} strokeWidth={3} opacity={0.3} />
    <rect y={wallH} width={784} height={400 - wallH} fill={WOOD} />
    {Array.from({ length: 9 }, (_, i) => (
      <line key={`p${i}`} x1={392 + (i - 4) * 84} y1={wallH} x2={392 + (i - 4) * 108} y2={400} stroke={SUMI} strokeWidth={3} opacity={0.45} />
    ))}
    {Array.from({ length: 12 }, (_, i) => (
      <path
        key={`g${i}`}
        d={`M${(40 + rnd(i, 31) * 680).toFixed(1)} ${(wallH + 24 + rnd(i, 32) * (340 - wallH)).toFixed(1)} q 22 -6 46 0`}
        fill="none"
        stroke={WOOD_DARK}
        strokeWidth={3}
        opacity={0.5}
      />
    ))}
    <rect y={wallH - 3} width={784} height={6} fill={SUMI} opacity={0.85} />
    <rect y={400} width={784} height={54} fill={WOOD_DARK} />
    <rect y={398} width={784} height={6} fill={SUMI} />
    <rect y={412} width={784} height={4} fill={WASHI} opacity={0.35} />
    <rect y={450} width={784} height={6} fill={SUMI} />
    <rect y={456} width={784} height={200} fill={STONE} />
    <path
      d="M0 520 L150 506 L260 540 L420 512 L560 548 L784 520 M150 506 L170 456 M420 512 L400 456 M560 548 L590 656 M260 540 L230 656 M640 456 L650 532"
      fill="none"
      stroke={SUMI}
      strokeWidth={4}
      opacity={0.55}
      strokeLinejoin="round"
    />
  </svg>
);

const SlideIn: React.FC<{ p: number; bg: string; under: React.ReactNode; children: React.ReactNode }> = ({ p, bg, under, children }) => (
  <>
    {p < 1 && under}
    <div style={{ ...FULL, overflow: 'hidden', backgroundColor: bg, transform: `translateX(${((1 - p) * 1080).toFixed(1)}px)`, boxShadow: p < 1 ? `-16px 0 0 ${SUMI}` : undefined }}>{children}</div>
  </>
);

const Tag: React.FC<{ bg: string; color: string; size: number; shadow: string; children: React.ReactNode }> = ({ bg, color, size, shadow, children }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      backgroundColor: bg,
      color,
      border: `5px solid ${SUMI}`,
      borderRadius: 8,
      boxShadow: `6px 6px 0 ${shadow}`,
      fontFamily: FONT,
      fontWeight: 800,
      fontSize: size,
      lineHeight: 1,
      padding: `${Math.round(size * 0.3)}px ${Math.round(size * 0.5)}px ${Math.round(size * 0.14)}px`,
      whiteSpace: 'nowrap',
    }}
  >
    {children}
  </div>
);

/** The cover line is the sentence Pô is saying: complete at frame 0, each word kicks when spoken. */
const CoverTitle: React.FC<{ lines: CoverLine[]; beat?: BeatT; f: number; fps: number }> = ({ lines, beat, f, fps }) => {
  const toks = beat ? Array.from(textOf(beat).matchAll(/\S+/g)) : [];
  let next = 0;
  const kick = (w: string) => {
    if (!beat) return 1;
    const i = toks.findIndex((t, k) => k >= next && norm(t[0]) === norm(w));
    if (i < 0) return 1;
    next = i + 1;
    const mark = beat.say.marks.find(([, ce]) => ce > (toks[i].index ?? 0));
    const at = mark ? beat.from + mark[0] : undefined;
    return at === undefined || f < at ? 1 : pop(f, at, fps, 330, 11);
  };
  const word = (w: string, j: number): React.CSSProperties => {
    const p = kick(w);
    return { display: 'inline-block', transform: `scale(${interpolate(p, [0, 1], [1.2, 1]).toFixed(3)}) rotate(${interpolate(p, [0, 1], [j % 2 ? 4 : -4, 0]).toFixed(2)}deg)` };
  };
  return (
    <div style={{ position: 'absolute', left: 52, top: 122, width: 888, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: 'rotate(-1.6deg)' }}>
      {lines.map((l, i) =>
        l.accent ? (
          <div
            key={i}
            style={{
              display: 'flex',
              gap: 30,
              marginTop: 4,
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 132,
              lineHeight: 1.06,
              color: KIN,
              WebkitTextStroke: `16px ${SUMI}`,
              paintOrder: 'stroke fill',
              textShadow: `8px 8px 0 ${BENI}`,
              whiteSpace: 'nowrap',
            }}
          >
            {l.t.split(' ').map((w, j) => (
              <span key={j} style={word(w, j)}>
                {w}
              </span>
            ))}
          </div>
        ) : (
          <div key={i} style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', left: 7, top: 7, width: '100%', height: '100%', backgroundColor: BENI, borderRadius: 8 }} />
            <div
              style={{
                position: 'relative',
                display: 'flex',
                gap: 14,
                backgroundColor: INDIGO,
                border: `5px solid ${SUMI}`,
                borderRadius: 8,
                boxShadow: 'inset 0 0 0 3px rgba(245, 236, 215, 0.5)',
                padding: '16px 22px 6px',
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: 58,
                lineHeight: 1,
                color: WASHI,
                whiteSpace: 'nowrap',
              }}
            >
              {l.t.split(' ').map((w, j) => (
                <span key={j} style={word(w, j)}>
                  {w}
                </span>
              ))}
            </div>
          </div>
        ),
      )}
    </div>
  );
};

/** Frame-0 picture and the whole hook: floor-level genkan, looming host shadows, the holed sock, a rolling die and the three choices. */
const HookTableau: React.FC<{
  tl: SetProps['tl'];
  t: number;
  f: number;
  fps: number;
  lines: CoverLine[];
  mood: string;
  diceAt: number;
  abcAt: number;
  beat?: BeatT;
  loop?: boolean;
}> = ({ tl, t, f, fps, lines, mood, diceAt, abcAt, beat, loop = false }) => {
  const cam = hookCam(t);
  const loom = interpolate(t, [0, 56], [0, 1], EASE_OUT);
  // one panic heartbeat drives the rays and the sock; it is 0 on the cover frame
  const pulse = Math.sin(t * 0.42 - 0.276) + 0.2725;
  const die = diePose(t, diceAt);
  const dieWas = diePose(t - 1, diceAt);
  const burst = t - abcAt;
  return (
    <>
      <GenkanBg {...cam} />
      <KasumiDrift x0={540} y={392} s={1.1} v={-11} t={t} bob={5} opacity={0.92} />
      <GloomLines t={t} />
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{
          ...FULL,
          opacity: 0.84,
          transformOrigin: '50% 60%',
          transform: `translate(${(cam.tx - CAM_T0[0]).toFixed(1)}px, ${((1 - loom) * -26).toFixed(1)}px) rotate(${(cam.rot * 0.8).toFixed(3)}deg) scale(${lerp(loom, 0.93, 1.07).toFixed(4)})`,
        }}
      >
        {HOOK_HOSTS.map((h, i) => (
          <HostFig key={i} {...h} rot={h.rot * (0.6 + loom * 0.5) + Math.sin(t * 0.3 + i * 2) * (1.6 + Math.min(1, t / 10) * 1.2)} eyes="stare" />
        ))}
      </svg>
      <KasumiDrift x0={-320} y={985} s={1.5} v={15} t={t} bob={6} />
      <StartleRays cx={776} cy={894} t={t} r0={150} scale={1 + pulse * 0.11} rot={Math.sin(t * 0.33) * 7} />
      <div
        style={{
          position: 'absolute',
          left: 330,
          top: 460,
          transformOrigin: '45% 60%',
          transform: `translateY(${(Math.sin(t * 0.9) * 11).toFixed(1)}px) rotate(${(Math.sin(t * 0.5) * 4 - 4).toFixed(2)}deg) scale(${(1 + pulse * 0.04).toFixed(4)})`,
        }}
      >
        <SockArt w={540} t={t} wiggle={1 + 0.4 * Math.min(1, t / 6)} />
      </div>
      {!loop && t >= diceAt && burst < 8 && (
        <>
          <InkTrail x={die.x} y={die.y} vx={die.x - dieWas.x} vy={die.y - dieWas.y} size={DIE_SIZE} />
          <svg width={220} height={50} viewBox="0 0 220 50" style={{ position: 'absolute', left: die.x - 110, top: DIE_REST[1] + 72, opacity: 0.28 }}>
            <ellipse cx={110} cy={25} rx={Math.max(20, 100 - die.lift * 0.16)} ry={Math.max(5, 20 - die.lift * 0.04)} fill={SUMI} />
          </svg>
          <Dice x={die.x} y={die.y} size={DIE_SIZE} rot={die.rot} face={die.face} scale={burst < 0 ? 1 : interpolate(burst, [0, 3, 7], [1, 1.35, 0], CLAMP)} />
        </>
      )}
      <PoBox left={70} top={905} size={440} dx={Math.sin(t * 1.9) * 9} dy={-Math.abs(Math.sin(t * 0.95)) * 14} rot={Math.sin(t * 1.3) * 2.5}>
        <PoSprite tl={tl} mood={mood} k={t} style={FILL} />
      </PoBox>
      {!loop &&
        DIE_LANDS.slice(0, 4).map(([n, x], i) => (
          <Splat key={`land${i}`} f={t} at={diceAt + n} x={i === 2 ? 1052 : x} y={DIE_REST[1] + (i === 2 ? 0 : 86)} color={i === 2 ? SUMI : WASHI} seed={50 + i} r={i === 2 ? 70 : 50} />
        ))}
      {!loop && <Splat f={t} at={abcAt} x={DIE_REST[0]} y={DIE_REST[1]} color={KIN} seed={3} r={120} />}
      {!loop &&
        OPTS.map((o, i) => {
          const p = sp(t, abcAt + 1 + i * 4, fps, 250, 14);
          if (p <= 0) return null;
          return (
            <div
              key={o.letter}
              style={{
                position: 'absolute',
                left: lerp(p, DIE_REST[0] - 208, 524),
                top: lerp(p, DIE_REST[1] - 42, 1056 + i * 96) + Math.sin(t * 0.3 + i) * 3,
                transform: `rotate(${((1 - p) * (i - 1) * 26 - (i - 1) * 1.2).toFixed(2)}deg) scale(${lerp(Math.min(p, 1.1), 0.2, 1).toFixed(3)})`,
              }}
            >
              <WoodPlaque w={416} h={84} letter={o.letter} text={o.text} color={o.color} fontSize={36} />
            </div>
          );
        })}
      <WaveBand y={1700} shift={t * 16} t={t} />
      <KasumiDrift x0={720} y={1575} s={1.2} v={-19} t={t} bob={5} opacity={0.96} />
      {!loop && <LeafGust t={t} />}
      <Hud top={372} day={tl.day} hearts={[{}, {}, {}]} f={t} fps={fps} />
      <CoverTitle lines={lines} beat={beat} f={f} fps={fps} />
    </>
  );
};

const HookPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, local }) => (
  <HookTableau
    tl={tl}
    t={local}
    f={f}
    fps={fps}
    lines={scene.props?.lines ?? COVER}
    mood={beat.po}
    diceAt={(cue(scene, 'hook_dice') ?? scene.from + 1) - scene.from}
    abcAt={(cue(scene, 'hook_abc') ?? scene.from + 60) - scene.from}
    beat={beat}
  />
);

const OptAPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, hide }) => {
  const pickAt = cue(scene, 'a_pick') ?? scene.from;
  const failAt = cue(scene, 'a_fail') ?? scene.from + 53;
  const heartAt = cue(scene, 'a_heart') ?? failAt + 19;
  const jaFrom = absF(beat, beat.ja?.from) ?? failAt + 66;
  const jaTo = absF(beat, beat.ja?.to) ?? jaFrom + 30;
  const openAt = pickAt + 15;
  const restoreAt = scene.to - 26;
  const enter = interpolate(f, [scene.from, scene.from + 8], [0, 1], EASE_OUT);
  const hopU = interpolate(f, [pickAt + 1, pickAt + 16], [0, 1], CLAMP);
  const cam = smooth((f - pickAt - 13) / 13);
  const open = sp(f, openAt, fps, 210, 17);
  const tok = hopAt(ROUTE_A, hopU, 86);
  const w = walk(f, openAt + 8, 3, 8, 5);
  const lift = Math.sin(Math.PI * w.v) * 30;
  const failed = f >= failAt;
  const fd = f - failAt;
  const quake = failed ? Math.sin(fd * 2.6) * 10 * Math.exp(-fd / 6) : 0;
  const hearts: HeartState[] = [0, 1, 2].map((i) => ({ breakAt: heartAt + i * 3, restoreAt: restoreAt + i * 4 }));
  const o = OPTS[0];
  return (
    <SlideIn p={enter} bg={BOARD_PAPER} under={<GenkanBg {...hookCam(scene.from - (tl.scenes[0]?.from ?? 0))} />}>
      <BoardLayer focus={CELLS.A} to={PANEL_C} p={cam} zoom={1.5} breathe={0.012 + Math.sin(f * 0.05) * 0.012} marks={{ A: 'none', B: 'none', C: 'none' }}>
        <RouteDots wps={ROUTE_A} u={hopU} color={BENI} />
        <Token tl={tl} mood={beat.po} k={f} x={tok.x} y={tok.y} size={150} opacity={1 - smooth(open * 2.2)} />
      </BoardLayer>
      <BoardBand />
      <CellPanel p={open} from={CELLS.A} color={o.color} letter={o.letter}>
        <GenkanCellArt wallH={64} />
        {[1, 2].map((i) =>
          w.done > i || (w.done === i && w.v > 0.5) ? (
            <Img key={i} src={staticFile(`${ART}prop_sneakers.png`)} style={{ position: 'absolute', left: 500, top: A_SHOE_Y[i], width: 190, height: 252, filter: 'brightness(0)', opacity: 0.2 }} />
          ) : null,
        )}
        <Img
          src={staticFile(`${ART}prop_sneakers.png`)}
          style={{
            position: 'absolute',
            left: 500 + quake,
            top: stepY(A_SHOE_Y, w) - lift,
            width: 190,
            height: 252,
            transform: `rotate(${(Math.sin(Math.PI * w.v) * (w.done % 2 ? 6 : -6)).toFixed(2)}deg)`,
            filter: 'drop-shadow(6px 7px 0 rgba(28, 24, 20, 0.3))',
          }}
        />
        <Koma cx={205} cy={stepY(A_PO_Y, w) + 300} rx={108} />
        <PoBox left={40} top={stepY(A_PO_Y, w)} size={330} dx={failed ? Math.sin(f * 2.1) * 3 : 0} dy={-lift * 1.3 - (failed ? 26 * Math.exp(-fd / 4) : 0)} rot={failed ? -4 : 0}>
          <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
        </PoBox>
        {failed && <div style={{ position: 'absolute', ...FILL, backgroundColor: BENI, opacity: 0.16 }} />}
      </CellPanel>
      <Slam f={f} at={failAt} x={612} y={575} w={470} rot={-8}>
        <Seal kanji="負" label="THUA NGAY" w={470} fill={SUMI} ink={WASHI} band={BENI} shadow={BENI} kanjiSize={270} labelSize={66} />
      </Slam>
      <Splat f={f} at={failAt} x={612} y={575} color={BENI} seed={11} r={230} />
      <Splat f={f} at={failAt + 5} x={496} y={1138} color={INDIGO} seed={17} r={210} />
      {f >= failAt + 5 && (
        <div style={{ position: 'absolute', left: 106, top: 962, width: 780, transform: `scale(${lerp(sp(f, failAt + 5, fps, 300, 13), 0.3, 1).toFixed(3)}) rotate(1.2deg)` }}>
          <KotobaCard
            jp={beat.say.segs.find((s) => s.jp)?.t ?? '土足厳禁'}
            kana="どそくげんきん"
            meaning="CẤM MANG GIÀY VÀO NHÀ"
            w={780}
            size={148}
            meaningSize={50}
            accent={BENI}
            f={f}
            fps={fps}
            jaFrom={jaFrom}
            jaTo={jaTo}
            meanAt={jaTo + 2}
          />
        </div>
      )}
      <Hud top={122} day={tl.day} label={{ letter: o.letter, text: o.text, color: o.color }} hearts={hearts} f={f} fps={fps} hide={hide} />
      <KasumiWipe d={f - scene.from} />
    </SlideIn>
  );
};

const OptBPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, hide }) => {
  const pickAt = cue(scene, 'b_pick') ?? scene.from;
  const failAt = cue(scene, 'b_fail') ?? scene.from + 65;
  const heartAt = cue(scene, 'b_heart') ?? failAt + 89;
  const openAt = pickAt + 15;
  const backAt = Math.max(openAt + 8, saidAt(beat, 'quay lưng') ?? openAt + 8);
  const lessonAt = saidAt(beat, 'Chĩa lưng') ?? failAt + 28;
  const rudeAt = saidAt(beat, 'cực kỳ') ?? heartAt - 12;
  const hopU = interpolate(f, [pickAt + 1, pickAt + 16], [0, 1], CLAMP);
  const cam = smooth((f - pickAt - 13) / 13);
  const open = sp(f, openAt, fps, 210, 17);
  const tok = hopAt(ROUTE_B, hopU, 86);
  const tidy1 = sp(f, openAt + 10, fps, 200, 14);
  const tidy2 = sp(f, openAt + 24, fps, 200, 14);
  const arrow = interpolate(f, [backAt, backAt + 9], [0, 1], CLAMP);
  const failed = f >= failAt;
  const fd = f - failAt;
  const o = OPTS[1];
  return (
    <>
      <div style={{ ...FULL, backgroundColor: BOARD_PAPER }} />
      <BoardLayer
        focus={CELLS.B}
        to={[PANEL_C[0] + 124, PANEL_C[1]]}
        p={cam}
        zoom={1.5}
        breathe={0.012 + Math.sin(f * 0.05) * 0.012 + interpolate(f, [scene.from, scene.from + 8], [0.08, 0], EASE_OUT)}
        marks={{ A: 'lose', B: 'none', C: 'none' }}
      >
        <RouteDots wps={ROUTE_B} u={hopU} color={INDIGO} />
        <Token tl={tl} mood={beat.po} k={f} x={tok.x} y={tok.y} size={150} opacity={1 - smooth(open * 2.2)} />
      </BoardLayer>
      <BoardBand />
      <CellPanel p={open} from={CELLS.B} color={o.color} letter={o.letter}>
        <GenkanCellArt wallH={112} />
        <svg width={784} height={656} viewBox="0 0 784 656" style={{ position: 'absolute', left: 0, top: 0, opacity: 0.9 }}>
          {B_HOSTS.map((h, i) => (
            <HostFig key={i} {...h} rot={h.rot + (failed ? Math.sin(f * 0.3 + i) * 1.5 + (400 - h.x) * 0.02 : Math.sin(f * 0.1 + i) * 0.8)} eyes={failed ? 'angry' : 'stare'} />
          ))}
        </svg>
        <Img
          src={staticFile(`${ART}prop_sneakers.png`)}
          style={{
            position: 'absolute',
            left: 500 + 20 * tidy2 + (failed ? Math.sin(fd * 2.6) * 8 * Math.exp(-fd / 6) : 0),
            top: lerp(tidy1, 330, 396) + 8 * tidy2,
            width: 176,
            height: 233,
            transform: `rotate(${(180 + lerp(tidy1, 34, -10) + 10 * tidy2).toFixed(2)}deg)`,
            filter: 'drop-shadow(-6px -7px 0 rgba(28, 24, 20, 0.3))',
          }}
        />
        <PoBox left={150} top={240} size={330} dx={failed ? Math.sin(f * 2.1) * 3 : 0} dy={failed ? -22 * Math.exp(-fd / 4) : 0}>
          <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
        </PoBox>
        {arrow > 0 && (
          <>
            <svg width={784} height={656} viewBox="0 0 784 656" style={{ position: 'absolute', left: 0, top: 0 }}>
              <path d="M92 246 C84 300 120 338 196 322" fill="none" stroke={SUMI} strokeWidth={18} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arrow} />
              <path d="M92 246 C84 300 120 338 196 322" fill="none" stroke={BENI} strokeWidth={10 + (failed ? Math.abs(Math.sin(f * 0.4)) * 4 : 0)} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arrow} />
              {arrow > 0.9 && <polygon points="222,316.5 197,346 187,298" fill={BENI} stroke={SUMI} strokeWidth={5} strokeLinejoin="round" />}
            </svg>
            <div style={{ position: 'absolute', left: 20, top: 132, transformOrigin: '50% 100%', transform: `rotate(-5deg) scale(${lerp(sp(f, backAt, fps, 320, 12), 0.3, 1).toFixed(3)})` }}>
              <Tag bg={WASHI} color={BENI} size={38} shadow={BENI}>
                <div style={{ lineHeight: 1.08, textAlign: 'center' }}>
                  QUAY
                  <br />
                  LƯNG
                </div>
              </Tag>
            </div>
          </>
        )}
        {failed && <div style={{ position: 'absolute', ...FILL, backgroundColor: BENI, opacity: 0.14 }} />}
      </CellPanel>
      <Slam f={f} at={failAt} x={684} y={560} w={420} rot={7}>
        <Seal kanji={o.kanji} label="MẤT TIM · THẤT LỄ" w={420} fill={BENI} ink={WASHI} band={SUMI} shadow={INDIGO} kanjiSize={230} labelSize={40} />
      </Slam>
      <Splat f={f} at={failAt} x={684} y={560} color={BENI} seed={23} r={220} />
      {f >= lessonAt && (
        <div style={{ position: 'absolute', left: 52, top: 962, width: 888, display: 'flex', justifyContent: 'center', transform: `rotate(-1.2deg) scale(${lerp(sp(f, lessonAt, fps, 300, 13), 0.3, 1).toFixed(3)})` }}>
          <Tag bg={WASHI} color={SUMI} size={46} shadow={INDIGO}>
            CHĨA LƯNG VỀ PHÍA CHỦ NHÀ
          </Tag>
        </div>
      )}
      {f >= rudeAt && (
        <div style={{ position: 'absolute', left: 52, top: 1062, width: 888, display: 'flex', justifyContent: 'center', transform: `rotate(1.5deg) scale(${lerp(sp(f, rudeAt, fps, 340, 11), 0.3, 1).toFixed(3)})` }}>
          <Tag bg={BENI} color={WASHI} size={66} shadow={SUMI}>
            CỰC KỲ THẤT LỄ!
          </Tag>
        </div>
      )}
      <Hud top={122} day={tl.day} label={{ letter: o.letter, text: o.text, color: o.color }} hearts={[{}, {}, { breakAt: heartAt }]} f={f} fps={fps} hide={hide} />
      <KasumiWipe d={f - scene.from} />
    </>
  );
};

const OptCPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, local, hide }) => {
  const pickAt = cue(scene, 'c_pick') ?? scene.from;
  const clearAt = cue(scene, 'c_clear') ?? scene.from + 114;
  const slipAt = cue(scene, 'c_slipper') ?? scene.from + 181;
  const jaFrom = absF(beat, beat.ja?.from) ?? scene.from + 70;
  const jaTo = absF(beat, beat.ja?.to) ?? jaFrom + 25;
  const faceAt = saidAt(beat, 'mặt hướng') ?? pickAt + 24;
  // the shoes turn while Pô says it, so the slippers can land exactly on the c_slipper cue
  const turnAt = Math.min(slipAt - 12, saidAt(beat, 'xoay') ?? slipAt - 34);
  const enter = interpolate(f, [scene.from, scene.from + 8], [0, 1], EASE_OUT);
  const hop = sp(f, pickAt + 2, fps, 200, 15);
  const fan = sp(f, clearAt, fps, 150, 11);
  const turn = sp(f, turnAt, fps, 90, 14);
  const slip = sp(f, slipAt, fps, 120, 17);
  const cd = f - clearAt;
  const bow = cd < 0 ? 0 : smooth(cd / 10);
  const o = OPTS[2];
  return (
    <SlideIn p={enter} bg={WASHI} under={<div style={{ ...FULL, backgroundColor: BOARD_PAPER }} />}>
      <GenkanBg scale={1.1 + local * 0.00035} ty={-40} warm={interpolate(f, [clearAt - 6, clearAt + 10], [0.35, 1], CLAMP)} />
      <Kasumi x={-260 + local * 1.6} y={236} s={1.2} opacity={0.9} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ ...FULL, opacity: 0.8 }}>
        {C_HOSTS.map((h, i) => (
          <HostFig key={i} {...h} rot={h.rot - bow * 9 + Math.sin(f * 0.09 + i) * 0.8} eyes="smile" />
        ))}
      </svg>
      <Fan cx={496} cy={646} r={404} open={fan} sway={Math.sin(f * 0.08) * 1.4} />
      <KamiFubuki d={cd} />
      {f >= jaFrom - 2 && (
        <div style={{ position: 'absolute', left: 116, top: 300, width: 760, transform: `scale(${lerp(sp(f, jaFrom - 2, fps, 280, 14), 0.3, 1).toFixed(3)}) rotate(-1deg)` }}>
          <KotobaCard
            jp={beat.say.segs.find((s) => s.jp)?.t ?? tl.word.jp}
            kana={tl.word.kana}
            meaning={tl.word.meaning.toUpperCase()}
            w={760}
            size={108}
            meaningSize={56}
            accent={BENI}
            f={f}
            fps={fps}
            jaFrom={jaFrom}
            jaTo={jaTo}
            meanAt={clearAt}
          />
        </div>
      )}
      {f >= faceAt && (
        <div style={{ position: 'absolute', left: 52, top: 668, width: 888, display: 'flex', justifyContent: 'center', transform: `scale(${lerp(sp(f, faceAt, fps, 300, 13), 0.3, 1).toFixed(3)})` }}>
          <Tag bg={WASHI} color={SUMI} size={40} shadow={MOSS}>
            <svg width={40} height={44} viewBox="0 0 44 48" style={{ marginTop: -8, transform: `translateY(${(-Math.abs(Math.sin(f * 0.25)) * 5).toFixed(1)}px)` }}>
              <path d="M22 44 L22 8 M7 22 L22 6 L37 22" fill="none" stroke={MOSS} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            MẶT HƯỚNG VÀO NHÀ
          </Tag>
        </div>
      )}
      <Slam f={f} at={clearAt + 3} x={214} y={858} w={280} rot={-9}>
        <Seal kanji={o.kanji} label="SỐNG SÓT!" w={280} fill={KIN} ink={BENI} band={BENI} shadow={SUMI} kanjiSize={74} labelSize={42} />
      </Slam>
      <Splat f={f} at={clearAt + 3} x={214} y={858} color={KIN} seed={31} r={170} />
      <Img
        src={staticFile(`${ART}prop_sneakers.png`)}
        style={{
          position: 'absolute',
          left: 84,
          top: 1064,
          width: 210,
          height: 278,
          transform: `rotate(${(180 * turn).toFixed(2)}deg) scale(${(1 + Math.sin(Math.PI * Math.min(1, turn)) * 0.08).toFixed(3)})`,
          filter: 'drop-shadow(6px 7px 0 rgba(28, 24, 20, 0.3))',
        }}
      />
      {f >= turnAt + 6 && (
        <div style={{ position: 'absolute', left: 56, top: 988, transformOrigin: '20% 100%', transform: `rotate(-2deg) scale(${lerp(sp(f, turnAt + 6, fps, 300, 13), 0.3, 1).toFixed(3)})` }}>
          <Tag bg={INDIGO} color={WASHI} size={28} shadow={SUMI}>
            MŨI GIÀY RA CỬA
          </Tag>
        </div>
      )}
      <PoBox left={296} top={790} size={400} dy={(1 - hop) * 320 - (cd >= 0 ? Math.abs(Math.sin(cd * 0.4)) * 18 * Math.exp(-cd / 14) : 0)}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
      </PoBox>
      <div style={{ position: 'absolute', left: 692, top: 1076, opacity: 1 - smooth((slip - 0.8) / 0.15), transform: `rotate(${(Math.sin(f * 0.3) * 2).toFixed(2)}deg)` }}>
        <SockArt w={224} t={f} wiggle={0.7} />
      </div>
      <Img
        src={staticFile(`${ART}prop_slippers.png`)}
        style={{
          position: 'absolute',
          left: lerp(slip, 1110, 690),
          top: 1030,
          width: 250,
          height: 311,
          transform: `rotate(${((1 - slip) * 14).toFixed(2)}deg)`,
          filter: 'drop-shadow(6px 7px 0 rgba(28, 24, 20, 0.3))',
        }}
      />
      {f >= slipAt + 8 && (
        <>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ ...FULL, opacity: interpolate(f, [slipAt + 8, slipAt + 12, slipAt + 34, slipAt + 44], [0, 1, 1, 0], CLAMP) }}>
            {Array.from({ length: 9 }, (_, i) => {
              const a = Math.PI + (i / 8) * Math.PI;
              const r1 = 170 + (i % 2) * 14 + Math.sin(f * 0.5 + i) * 6;
              return <line key={i} x1={815 + Math.cos(a) * r1} y1={1150 + Math.sin(a) * r1 * 0.8} x2={815 + Math.cos(a) * (r1 + 36)} y2={1150 + Math.sin(a) * (r1 + 36) * 0.8} stroke={i % 2 ? KIN : BENI} strokeWidth={8} strokeLinecap="round" />;
            })}
          </svg>
          <div style={{ position: 'absolute', left: 742, top: 968, transformOrigin: '50% 100%', transform: `rotate(3deg) scale(${lerp(sp(f, slipAt + 8, fps, 320, 12), 0.3, 1).toFixed(3)})` }}>
            <Tag bg={MOSS} color={WASHI} size={34} shadow={SUMI}>
              XỎ DÉP!
            </Tag>
          </div>
        </>
      )}
      <Hud top={122} day={tl.day} label={{ letter: o.letter, text: o.text, color: o.color }} hearts={[{}, {}, { dead: true }]} f={f} fps={fps} hide={hide} />
      <KasumiWipe d={f - scene.from} />
    </SlideIn>
  );
};

const ResultTile: React.FC<{ o: (typeof OPTS)[number]; jp?: string; p: number; draw: number; pulse: number }> = ({ o, jp, p, draw, pulse }) => (
  <div style={{ position: 'relative', width: 270, height: 316, flex: 'none', opacity: p > 0 ? 1 : 0, transform: `translateY(${((1 - p) * -120).toFixed(1)}px) rotate(${((1 - p) * 8).toFixed(2)}deg) scale(${(1 + pulse * 0.12).toFixed(3)})` }}>
    <div style={{ position: 'absolute', left: 10, top: 10, width: 270, height: 316, backgroundColor: SUMI, opacity: 0.4 }} />
    <div style={{ position: 'absolute', left: 0, top: 0, width: 270, height: 316, boxSizing: 'border-box', backgroundColor: WASHI, border: `10px solid ${o.color}`, outline: `4px solid ${SUMI}`, boxShadow: `inset 0 0 0 3px ${SUMI}` }}>
      <div style={{ position: 'absolute', left: 8, top: 8 }}>
        <LetterSeal letter={o.letter} size={74} color={o.color} />
      </div>
      <div
        style={{
          position: 'absolute',
          right: 8,
          top: 12,
          height: 58,
          backgroundColor: o.ok ? KIN : BENI,
          color: o.ok ? BENI : WASHI,
          border: `3px solid ${SUMI}`,
          borderRadius: 6,
          fontFamily: JP_SERIF,
          fontWeight: 900,
          fontSize: o.ok ? 30 : 44,
          lineHeight: '58px',
          padding: '0 9px',
          whiteSpace: 'nowrap',
          transform: 'rotate(7deg)',
        }}
      >
        {o.kanji}
      </div>
      <div style={{ position: 'absolute', left: 60, top: 94 }}>{o.ok ? <InkCheck p={draw} size={130} color={MOSS} /> : <InkCross p={draw} size={130} color={BENI} />}</div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 8,
          textAlign: 'center',
          fontFamily: jp ? JP_SERIF : FONT,
          fontWeight: jp ? 900 : 800,
          fontSize: jp ? 36 : 29,
          lineHeight: '46px',
          color: o.ok ? MOSS : SUMI,
          whiteSpace: 'nowrap',
        }}
      >
        {jp ?? o.text}
      </div>
    </div>
  </div>
);

const OutroPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, hide }) => {
  const b1 = scene.beats[0];
  const b2 = scene.beats.length > 1 ? scene.beats[1] : undefined;
  const cta2 = b2?.from ?? scene.from + 83;
  const voteAt = cue(scene, 'score_pop') ?? scene.from + 41;
  const pingAt = cue(scene, 'langoo_ping') ?? cta2 + 23;
  const teaserAt = (b2 ? saidAt(b2, 'màn sau') : undefined) ?? cta2 + 58;
  const said = [saidAt(b1, 'A,'), saidAt(b1, 'B hay'), saidAt(b1, 'C,')];
  const enter = interpolate(f, [scene.from, scene.from + 8], [0, 1], EASE_OUT);
  const wipe = f - (scene.to - LOOP_WIPE);
  const voteOut = 1 - interpolate(f, [cta2 - 2, cta2 + 4], [0, 1], CLAMP);
  const pd = f - pingAt;
  const teaser = String(scene.props?.teaser ?? '');
  const cut = teaser.indexOf('▸');
  const head = cut < 0 ? '' : teaser.slice(0, cut).trim();
  const tail = cut < 0 ? teaser : teaser.slice(cut + 1).trim();
  const tp = sp(f, teaserAt, fps, 200, 16);
  return (
    <>
      <SlideIn p={enter} bg={BOARD_PAPER} under={<GenkanBg scale={1.18} ty={-40} warm={1} />}>
        <BoardLayer focus={[540, 800]} to={[540, 800]} p={0} zoom={1} breathe={0.01 + Math.sin(f * 0.05) * 0.01} marks={{ A: 'lose', B: 'minus', C: 'clear' }}>
          <RouteDots wps={ROUTE_C} u={interpolate(f, [scene.from + 4, scene.from + 40], [0, 1], CLAMP)} color={MOSS} />
        </BoardLayer>
        <BoardBand />
        <div style={{ position: 'absolute', left: 76, top: 244, width: 858, display: 'flex', justifyContent: 'space-between' }}>
          {OPTS.map((o, i) => {
            const at = scene.from + 3 + i * 5;
            const s = said[i];
            return (
              <ResultTile
                key={o.letter}
                o={o}
                jp={o.ok ? tl.word.jp : undefined}
                p={sp(f, at, fps, 230, 15)}
                draw={interpolate(f, [at + 9, at + 19], [0, 1], CLAMP)}
                pulse={s === undefined || f < s ? 0 : Math.exp(-(f - s) / 4)}
              />
            );
          })}
        </div>
        {f >= voteAt && voteOut > 0 && (
          <div style={{ position: 'absolute', left: 52, top: 596, width: 888, display: 'flex', justifyContent: 'center', opacity: voteOut, transform: `rotate(-1.5deg) scale(${lerp(sp(f, voteAt, fps, 300, 12), 0.3, 1).toFixed(3)})` }}>
            <Tag bg={WASHI} color={SUMI} size={44} shadow={BENI}>
              <svg width={58} height={52} viewBox="0 0 58 52" style={{ marginTop: -10 }}>
                <path d="M5 6 H53 V36 H27 L14 48 V36 H5 Z" fill={WASHI} stroke={SUMI} strokeWidth={5} strokeLinejoin="round" />
                <circle cx={17} cy={21} r={5} fill={BENI} />
                <circle cx={29} cy={21} r={5} fill={INDIGO} />
                <circle cx={41} cy={21} r={5} fill={MOSS} />
              </svg>
              THÚ NHẬN DƯỚI BÌNH LUẬN!
            </Tag>
          </div>
        )}
        <Slam f={f} at={pingAt} x={500} y={716} w={808} rot={-1.5}>
          <div style={{ position: 'relative', width: 808, height: 150, transform: `scale(${(1 + (pd > 8 ? Math.sin(pd * 0.2) * 0.012 : 0)).toFixed(4)})` }}>
            <div style={{ position: 'absolute', left: 10, top: 10, width: 808, height: 150, backgroundColor: SUMI, borderRadius: 10, opacity: 0.5 }} />
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: 808,
                height: 150,
                boxSizing: 'border-box',
                backgroundColor: INDIGO,
                border: `7px solid ${SUMI}`,
                borderRadius: 10,
                boxShadow: 'inset 0 0 0 4px rgba(245, 236, 215, 0.55)',
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: 112,
                lineHeight: '148px',
                textAlign: 'center',
                color: WASHI,
                textShadow: `6px 6px 0 ${BENI}`,
                whiteSpace: 'nowrap',
              }}
            >
              {tl.url}
            </div>
            {[
              [14, 14],
              [770, 14],
              [14, 112],
              [770, 112],
            ].map(([x, y], i) => (
              <div key={i} style={{ position: 'absolute', left: x, top: y, width: 24, height: 24, boxSizing: 'border-box', backgroundColor: KIN, border: `4px solid ${SUMI}`, borderRadius: 4 }} />
            ))}
          </div>
        </Slam>
        <Splat f={f} at={pingAt} x={500} y={716} color={KIN} seed={41} r={330} />
        {f >= cta2 && (
          <div style={{ position: 'absolute', left: 104, top: 590, zIndex: 41, transformOrigin: '0% 100%', transform: `rotate(-3deg) translateX(${((1 - sp(f, cta2, fps, 240, 15)) * -420).toFixed(1)}px)` }}>
            <Tag bg={BENI} color={WASHI} size={36} shadow={SUMI}>
              ÔN MIỄN PHÍ
            </Tag>
          </div>
        )}
        <PoBox left={56} top={806} size={400} dy={(1 - sp(f, scene.from + 2, fps, 200, 15)) * 240 - Math.abs(Math.sin(f * 0.22)) * 8}>
          <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
        </PoBox>
        {f >= teaserAt && tail.length > 0 && (
          <div style={{ position: 'absolute', left: 474, top: 850, width: 460, transform: `translateX(${((1 - tp) * 560).toFixed(1)}px) rotate(${(2 - tp * 0.5).toFixed(2)}deg)` }}>
            <div style={{ position: 'absolute', left: 9, top: 9, width: '100%', height: '100%', backgroundColor: INDIGO, borderRadius: 8 }} />
            <div style={{ position: 'relative', boxSizing: 'border-box', backgroundColor: WASHI, border: `5px solid ${SUMI}`, borderRadius: 8, padding: '14px 18px 10px' }}>
              {head.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <div style={{ backgroundColor: BENI, color: WASHI, border: `4px solid ${SUMI}`, borderRadius: 6, fontFamily: FONT, fontWeight: 800, fontSize: 34, lineHeight: 1, padding: '10px 14px 4px', whiteSpace: 'nowrap' }}>{head}</div>
                  <svg width={30} height={34} viewBox="0 0 30 34">
                    <path d="M5 4 L26 17 L5 30 Z" fill={BENI} stroke={SUMI} strokeWidth={4} strokeLinejoin="round" />
                  </svg>
                </div>
              )}
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 42, lineHeight: 1.14, color: SUMI }}>{tail}</div>
            </div>
          </div>
        )}
        <Hud top={122} day={tl.day} label={{ text: 'KẾT QUẢ', color: MOSS }} hearts={[{}, {}, { dead: true }]} f={f} fps={fps} hide={hide} />
      </SlideIn>
      {wipe >= 0 && (
        <>
          <div style={{ ...FULL, overflow: 'hidden', zIndex: 50, clipPath: blindClip(wipe) }}>
            <HookTableau tl={tl} t={Math.max(0, scene.to - 1 - f)} f={f} fps={fps} lines={tl.scenes[0]?.props?.lines ?? COVER} mood="panic" diceAt={1} abcAt={60} loop />
          </div>
          <BlindSlats d={wipe} />
        </>
      )}
    </>
  );
};

const SUB_SIZES = [58, 52, 47, 43];
/** TV-size subtitle strip: one phrase at a time, every word lands when Pô says it. */
const Subtitle: React.FC<{ beat: BeatT; f: number; fps: number; hideUntil: number; opacity: number }> = ({ beat, f, fps, hideUntil, opacity }) => {
  const local = f - beat.from;
  if (local < hideUntil || opacity <= 0) return null;

  const full = textOf(beat);
  const chunks = beat.say.chunks ?? [[0, full.length, 0] as [number, number, number]];
  const [k0, k1] = chunks.filter((c) => c[2] <= local).at(-1) ?? chunks[0];
  const now = beat.say.marks.filter(([mf]) => mf <= local).at(-1)?.[1] ?? 1;
  const ends = Array.from(full.matchAll(k1 - k0 > 30 ? /[.?!…,]\s/g : /[.?!…]\s/g)).map((m) => (m.index ?? 0) + 2);
  const c0 = Math.max(k0, ...ends.filter((e) => e < now), 0);
  const c1 = Math.min(k1, ...ends.filter((e) => e >= now && e > c0));
  const segAt = (pos: number) => {
    let cur = 0;
    for (const s of beat.say.segs) if (pos < (cur += s.t.length)) return s;
    return undefined;
  };
  const words = Array.from(full.matchAll(/\S+/g)).filter((m) => {
    const at0 = m.index ?? 0;
    return at0 >= c0 && at0 < c1;
  });
  if (!words.length) return null;

  const units = words.reduce((n, m) => n + m[0].length * (segAt(m.index ?? 0)?.jp ? 2 : 1) + 1, 0);
  const fontSize = SUB_SIZES.find((s) => units <= 2 * Math.floor(820 / (s * 0.52)) - 6) ?? 40;

  return (
    <div style={{ position: 'absolute', left: 52, right: 140, bottom: 392, zIndex: 60, opacity, pointerEvents: 'none', display: 'flex', justifyContent: 'center' }}>
      <div style={{ position: 'relative', maxWidth: '100%' }}>
        <div style={{ position: 'absolute', left: 7, top: 7, width: '100%', height: '100%', backgroundColor: INDIGO, borderRadius: 8 }} />
        <div
          style={{
            position: 'relative',
            boxSizing: 'border-box',
            backgroundColor: WASHI,
            border: `5px solid ${SUMI}`,
            borderLeft: `16px solid ${BENI}`,
            borderRadius: 8,
            padding: '10px 20px 6px',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '0 14px',
          }}
        >
          {words.map((m, i) => {
            const at0 = m.index ?? 0;
            const mark = beat.say.marks.find(([, ce]) => ce > at0);
            const at = beat.from + (mark ? mark[0] : 0);
            const spoken = f >= at;
            const seg = segAt(at0);
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  fontFamily: seg?.jp ? JP_SERIF : FONT,
                  fontWeight: seg?.jp ? 900 : 800,
                  fontSize,
                  lineHeight: 1.16,
                  color: seg?.jp ? INDIGO : seg?.hl ? BENI : SUMI,
                  borderBottom: seg?.jp ? `6px solid ${BENI}` : undefined,
                  opacity: spoken ? 1 : 0.32,
                  transform: `scale(${spoken ? interpolate(pop(f, at, fps, 380, 15), [0, 1], [1.14, 1]).toFixed(3) : 1})`,
                }}
              >
                {m[0]}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const Stjp02Sugoroku: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const hits = (SHAKES[phase] ?? []).map((n) => cue(scene, n));
  const nudge = beat.ytSubNudge;
  const hide = nudge === undefined ? 0 : interpolate(f, [nudge - 4, nudge, nudge + 78, nudge + 84], [0, 1, 1, 0], CLAMP);
  const p: PhaseProps = { tl, scene, f, fps, beat, local: f - scene.from, hide };
  const wipe = phase === 'outro' ? f - (scene.to - LOOP_WIPE) : -1;

  return (
    <AbsoluteFill style={{ backgroundColor: BOARD_PAPER, overflow: 'hidden' }}>
      <InkDefs />
      <AbsoluteFill style={{ transform: `translate(${shake(f, hits, 9).toFixed(1)}px, ${shake(f + 1, hits, 6).toFixed(1)}px)` }}>
        {phase === 'hook' && <HookPhase {...p} />}
        {phase === 'optA' && <OptAPhase {...p} />}
        {phase === 'optB' && <OptBPhase {...p} />}
        {phase === 'optC' && <OptCPhase {...p} />}
        {phase === 'outro' && <OutroPhase {...p} />}
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: wipe >= 0 ? blindClip(wipe, true) : undefined }}>
        <Subtitle beat={beat} f={f} fps={fps} hideUntil={phase === 'hook' ? 3 : 0} opacity={1} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = {
  stjp02_sugoroku: Stjp02Sugoroku,
};
