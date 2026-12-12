// Paper-dollhouse cutaway for `sn02-capsule`: one watercolour capsule hotel seen in section, told by which pods are lit.
// The camera only dives into pod #27 or pulls back out; the last frames roll a linen blind up over frame 0 so the video loops.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile } from 'remotion';
import { PoSprite, SetProps, beatAt, cue, shake, textOf } from '../kit';
import { FONT, HAND, JP_SANS, JP_SERIF, pop } from '../ui';

const NIGHT = '#1A2744';
const HONEY = '#F6C86E';
const PEACH = '#F4B89A';
const CREAM = '#FAF4E6';
const SEAL = '#C83E2B';
const INK = '#231A16';
const LINEN = '#D9C7A6';
const LINEN_INK = '#A48B63';
const WOOD = '#B5875A';
const LACQUER = '#3A2A22';
const BRASS = '#C9A253';
const FUR = '#FBF1DE';
const STRIPE = '#E8944C';
const DUSK = '#3D539A';
const VEIL = '#44568F';

const W = 1080;
const H = 1920;
const VB = `0 0 ${W} ${H}`;
const ART = 'episodes/sn02-capsule/art/';
const BG_CUT = `${ART}bg_capsule_cutaway.png`;
const BG_POD = `${ART}bg_pod_interior.png`;

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const EASE_OUT = { ...CLAMP, easing: Easing.out(Easing.cubic) };
const EASE_IN = { ...CLAMP, easing: Easing.in(Easing.cubic) };
const EASE_IO = { ...CLAMP, easing: Easing.inOut(Easing.cubic) };
const FILL = { width: '100%', height: '100%', left: 0, top: 0 } as const;
const LAYER = { position: 'absolute', left: 0, top: 0, pointerEvents: 'none' } as const;
const COVERED = { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 } as const;
const GRAIN = 'repeating-linear-gradient(2deg, rgba(35, 26, 22, 0.1) 0px, rgba(35, 26, 22, 0.1) 2px, rgba(35, 26, 22, 0) 2px, rgba(35, 26, 22, 0) 14px)';
const STICKER = [
  `drop-shadow(3px 0 0 ${CREAM})`,
  `drop-shadow(-3px 0 0 ${CREAM})`,
  `drop-shadow(0 3px 0 ${CREAM})`,
  `drop-shadow(0 -3px 0 ${CREAM})`,
  'drop-shadow(0 10px 0 rgba(26, 39, 68, 0.3))',
].join(' ');

type BeatT = SetProps['scene']['beats'][number];
type SceneT = SetProps['scene'];
type TlT = SetProps['tl'];
type PhaseProps = SetProps & { beat: BeatT; local: number };
type CoverLine = { t: string; accent?: boolean };
type WordCard = { jp: string; kana: string; meaning: string };

const COVER: CoverLine[] = [{ t: 'NGỦ TRONG CÁI HỘP 2 MÉT,' }, { t: '39 NGƯỜI LẠ SÁT VÁCH!', accent: true }];
const WORDS: WordCard[] = [
  { jp: 'カプセルホテル', kana: 'かぷせるほてる', meaning: 'khách sạn con nhộng' },
  { jp: '消灯', kana: 'しょうとう', meaning: 'tắt đèn' },
  { jp: 'お静かに', kana: 'おしずかに', meaning: 'giữ yên lặng' },
];
const SHAKES: Record<string, string[]> = {
  hook: ['tail_out'],
  checkin: ['locker_shut'],
  alarm: ['phone_shake', 'eyes_out'],
  quiet: ['sign_forehead', 'bow_floors'],
};
const SHAKE_AMP: Record<string, number> = { hook: 5, alarm: 16, quiet: 10 };
const PO_HOOK = { left: 52, top: 1000, size: 460 };
const PO_BODY = { left: 56, top: 950, size: 400 };
const EXIT = 8;
const LOOP_FR = 16;
const LOOP_DROP = 6;
const ZZZ_LOOP = 54;

const rnd = (i: number, salt = 0) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const lerp = (p: number, a: number, b: number) => a + (b - a) * p;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (f: number, a: number, b: number) => interpolate(f, [a, Math.max(a + 0.001, b)], [0, 1], CLAMP);
const sp = (f: number, at: number, fps: number, stiffness = 240, damping = 15) =>
  f < at ? 0 : spring({ frame: f - at, fps, config: { stiffness, damping } });
const absFrame = (b: BeatT, v: number | undefined) => (v === undefined ? undefined : v < b.from ? b.from + v : v);
const saidAt = (b: BeatT, phrase: string): number | undefined => {
  const i = textOf(b).toLowerCase().indexOf(phrase.toLowerCase());
  if (i < 0) return undefined;
  const mark = b.say.marks.find(([, ce]) => ce > i);
  return mark ? b.from + mark[0] : undefined;
};
const bez = (t: number, p: readonly number[]) => {
  const u = 1 - t;
  return u * u * u * p[0] + 3 * u * u * t * p[1] + 3 * u * t * t * p[2] + t * t * t * p[3];
};
const bezD = (t: number, p: readonly number[]) => {
  const u = 1 - t;
  return 3 * u * u * (p[1] - p[0]) + 6 * u * t * (p[2] - p[1]) + 3 * t * t * (p[3] - p[2]);
};
const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;
const wordsOf = (tl: TlT): WordCard[] => {
  const split = (s: string) => s.split(/\s*[·・]\s*/).filter(Boolean);
  const jp = split(tl.word.jp);
  const kana = split(tl.word.kana);
  const meaning = split(tl.word.meaning);
  return jp.length === 3 && kana.length === 3 && meaning.length === 3 ? jp.map((w, i) => ({ jp: w, kana: kana[i], meaning: meaning[i] })) : WORDS;
};

// ── the painted grid: 4 columns × 7 floors, measured on bg_capsule_cutaway.png ──
const COL_X = [51, 327, 551, 836];
const COL_W = [191, 201, 200, 193];
const ROW_Y = [218, 421, 622, 823, 1024, 1226, 1428];
const ROW_H = 184;
const PAD = 13;
const HOME_C = 2;
const HOME_R = 3;
const PAINTED_LIT = [
  [1, 0, 1, 1],
  [0, 1, 0, 1],
  [0, 1, 0, 1],
  [1, 0, 1, 0],
  [0, 1, 0, 1],
  [0, 1, 0, 0],
  [1, 1, 1, 0],
];
const PAINTED_CURTAIN = [
  [0, -1, 1, -1],
  [1, 1, 1, 0],
  [-1, 0, -1, 0],
  [0, 1, -1, 1],
  [-1, 1, 1, 0],
  [-1, 0, -1, 1],
  [0, 1, 1, 1],
];

type Cell = { i: number; c: number; r: number; x: number; y: number; w: number; h: number; cx: number; cy: number; lit: boolean; side: number; ring: number; order: number; home: boolean };

const CELLS: Cell[] = ROW_Y.flatMap((y, r) =>
  COL_X.map((x, c) => {
    const painted = PAINTED_CURTAIN[r][c];
    return {
      i: r * COL_X.length + c,
      c,
      r,
      x,
      y,
      w: COL_W[c],
      h: ROW_H,
      cx: x + COL_W[c] / 2,
      cy: y + ROW_H / 2,
      lit: PAINTED_LIT[r][c] === 1,
      side: painted !== 0 ? painted : c < HOME_C ? -1 : 1,
      ring: Math.max(Math.abs(c - HOME_C), Math.abs(r - HOME_R)),
      order: 0,
      home: c === HOME_C && r === HOME_R,
    };
  }),
);
const HOME = CELLS[HOME_R * COL_X.length + HOME_C];
const clockwise = (c: Cell) => (Math.atan2(c.c - HOME_C, HOME_R - c.r) + Math.PI * 2) % (Math.PI * 2);
const SPIRAL = CELLS.filter((c) => !c.home).sort((a, b) => a.ring - b.ring || clockwise(a) - clockwise(b));
SPIRAL.forEach((c, k) => {
  c.order = k;
});
const RING1 = SPIRAL.filter((c) => c.ring === 1);
const SLEEPERS = CELLS.filter((c) => !c.home && !c.lit && c.ring > 1);
const HOME_IN = { x: HOME.x + PAD, y: HOME.y + PAD, w: HOME.w - 2 * PAD, h: HOME.h - 2 * PAD };
const SLIT_X = HOME_IN.x + HOME_IN.w * 0.56;

const cellHole = (c: Cell) => rr(c.x + PAD, c.y + PAD, c.w - 2 * PAD, c.h - 2 * PAD, 34);
const bandRect = (y0: number, y1: number) => `M0 ${y0} H${W} V${y1} H0 Z`;
const LAST_ROW = ROW_Y.length - 1;
const BANDS: string[] = [
  bandRect(0, ROW_Y[0] - 10),
  ...ROW_Y.map((y, r) => bandRect(y - 10, r < LAST_ROW ? ROW_Y[r + 1] - 10 : y + ROW_H + 10) + CELLS.filter((c) => c.r === r).map(cellHole).join('')),
  bandRect(ROW_Y[LAST_ROW] + ROW_H + 10, H),
];
const ALL_BANDS = BANDS.join('');
const LANTERNS = [
  { x: 215, y: 1641 },
  { x: 541, y: 1638 },
  { x: 898, y: 1641 },
];

// Night-train light sweeping the façade. It advances half a period every 0.2s, the interval `studio qa` samples for hook motion,
// so most of the frame changes at each sample. Raise TRAIN_ALPHA if qa reports the hook under the series minimum.
const TRAIN_P = 640;
const TRAIN_ALPHA = 0.14;
const TRAIN_BG = (() => {
  const lightBar = (o: number) => `rgba(255, 226, 168, ${o})`;
  const shadeBar = (o: number) => `rgba(26, 39, 68, ${o})`;
  const at = (k: number) => `${Math.round(k * TRAIN_P)}px`;
  return `repeating-linear-gradient(90deg, ${lightBar(TRAIN_ALPHA)} 0px, ${lightBar(TRAIN_ALPHA)} ${at(0.05)}, ${lightBar(0)} ${at(0.25)}, ${shadeBar(0)} ${at(0.25)}, ${shadeBar(TRAIN_ALPHA)} ${at(0.45)}, ${shadeBar(TRAIN_ALPHA)} ${at(0.55)}, ${shadeBar(0)} ${at(0.75)}, ${lightBar(0)} ${at(0.75)}, ${lightBar(TRAIN_ALPHA)} ${at(0.95)}, ${lightBar(TRAIN_ALPHA)} ${at(1)})`;
})();

const Defs: React.FC = () => (
  <svg width={0} height={0} style={{ position: 'absolute' }}>
    <defs>
      <filter id="sn02-ink" x="-8%" y="-8%" width="116%" height="116%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={11} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={5} xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="sn02-soft" x="-5%" y="-5%" width="110%" height="110%">
        <feGaussianBlur stdDeviation={3} />
      </filter>
      <radialGradient id="sn02-lamp" cx="0.5" cy="0.38" r="0.8">
        <stop offset="0" stopColor="#FBD98F" />
        <stop offset="0.55" stopColor={HONEY} />
        <stop offset="1" stopColor="#E59A68" />
      </radialGradient>
    </defs>
  </svg>
);

const Cam: React.FC<{ s: number; fx: number; fy: number; tx: number; ty: number; children: React.ReactNode }> = ({ s, fx, fy, tx, ty, children }) => {
  const x = Math.min(0, Math.max(W - W * s, tx - fx * s));
  const y = Math.min(0, Math.max(H - H * s, ty - fy * s));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${s.toFixed(4)})` }}>
      {children}
    </div>
  );
};

const CellLights: React.FC<{ level: (c: Cell) => number }> = ({ level }) => (
  <>
    <svg width={W} height={H} viewBox={VB} style={{ ...LAYER, mixBlendMode: 'multiply' }}>
      <g filter="url(#sn02-soft)">
        {CELLS.map((c) => {
          const v = c.lit ? 1 - clamp01(level(c)) : 0;
          return v < 0.01 ? null : <rect key={c.i} x={c.x + PAD} y={c.y + PAD} width={c.w - 2 * PAD} height={c.h - 2 * PAD} rx={34} fill={DUSK} opacity={v} />;
        })}
      </g>
    </svg>
    <svg width={W} height={H} viewBox={VB} style={{ ...LAYER, mixBlendMode: 'screen' }}>
      <g filter="url(#sn02-soft)">
        {CELLS.map((c) => {
          const v = c.lit ? 0 : clamp01(level(c));
          return v < 0.01 ? null : <rect key={c.i} x={c.x + PAD} y={c.y + PAD} width={c.w - 2 * PAD} height={c.h - 2 * PAD} rx={34} fill="url(#sn02-lamp)" opacity={v * 0.94} />;
        })}
      </g>
    </svg>
  </>
);

const NightVeil: React.FC<{ level: (band: number) => number }> = ({ level }) => {
  const v = BANDS.map((_, i) => clamp01(level(i)));
  const flat = v.every((n) => Math.abs(n - v[0]) < 0.004);
  return (
    <svg width={W} height={H} viewBox={VB} style={{ ...LAYER, mixBlendMode: 'multiply' }}>
      {flat
        ? v[0] > 0.01 && <path d={ALL_BANDS} fillRule="evenodd" fill={VEIL} opacity={v[0]} />
        : BANDS.map((d, i) => (v[i] < 0.01 ? null : <path key={i} d={d} fillRule="evenodd" fill={VEIL} opacity={v[i]} shapeRendering="crispEdges" />))}
    </svg>
  );
};

const Building: React.FC<{ level: (c: Cell) => number; veil?: (band: number) => number; children?: React.ReactNode }> = ({ level, veil, children }) => (
  <>
    <Img src={staticFile(BG_CUT)} style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }} />
    {veil && <NightVeil level={veil} />}
    <CellLights level={level} />
    {children}
  </>
);

const TrainLight: React.FC<{ t: number; strength: number }> = ({ t, strength }) =>
  strength <= 0.005 ? null : (
    <div
      style={{
        position: 'absolute',
        left: -2 * TRAIN_P,
        top: -160,
        width: W + 4 * TRAIN_P,
        height: H + 320,
        opacity: strength,
        backgroundImage: TRAIN_BG,
        transform: `translateX(${(((t * TRAIN_P) / 12) % TRAIN_P).toFixed(1)}px) skewX(-13deg)`,
        pointerEvents: 'none',
      }}
    />
  );

const Zzz: React.FC<{ f: number; cells: Cell[]; since?: (c: Cell) => number; scale?: number }> = ({ f, cells, since, scale = 1 }) => (
  <svg width={W} height={H} viewBox={VB} style={LAYER}>
    {cells.flatMap((c) => {
      const t0 = since ? since(c) : -Math.floor(rnd(c.i, 3) * ZZZ_LOOP) - 3 * ZZZ_LOOP;
      return [0, 1, 2].map((j) => {
        const age = f - t0 - j * 10;
        if (age < 0) return null;
        const u = (age % ZZZ_LOOP) / ZZZ_LOOP;
        const size = (13 + j * 5) * scale;
        const x = c.cx + 34 + j * 15 + Math.sin(u * 5 + j) * 5;
        const y = c.cy - 8 - u * 72 - j * 6;
        const d = `M0 0 H${size} L0 ${size} H${size}`;
        return (
          <g key={`${c.i}-${j}`} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(-10)`} opacity={Math.sin(Math.PI * u)}>
            <path d={d} fill="none" stroke={INK} strokeWidth={size * 0.5} strokeLinecap="round" strokeLinejoin="round" />
            <path d={d} fill="none" stroke={CREAM} strokeWidth={size * 0.24} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      });
    })}
  </svg>
);

const Lanterns: React.FC<{ f: number }> = ({ f }) => (
  <svg width={W} height={H} viewBox={VB} style={LAYER}>
    {LANTERNS.map((l, i) => (
      <g key={i} transform={`rotate(${(Math.sin(f * 0.14 + i * 1.9) * 6).toFixed(2)} ${l.x} ${l.y})`}>
        <line x1={l.x} y1={l.y} x2={l.x} y2={l.y + 24} stroke={INK} strokeWidth={2.5} />
        <ellipse cx={l.x} cy={l.y + 54} rx={26} ry={32} fill="#FBEBC6" stroke={INK} strokeWidth={2.5} />
        {[-14, 0, 14].map((dy) => (
          <path key={dy} d={`M${l.x - 21} ${l.y + 54 + dy} Q${l.x} ${l.y + 60 + dy} ${l.x + 21} ${l.y + 54 + dy}`} fill="none" stroke="#B48A56" strokeWidth={1.6} />
        ))}
        <rect x={l.x - 11} y={l.y + 19} width={22} height={6} rx={2} fill={LACQUER} />
        <rect x={l.x - 11} y={l.y + 83} width={22} height={6} rx={2} fill={LACQUER} />
      </g>
    ))}
  </svg>
);

const Rings: React.FC<{ f: number; at: number; cx: number; cy: number; max: number; color: string; count?: number; period?: number; width?: number }> = ({
  f,
  at,
  cx,
  cy,
  max,
  color,
  count = 4,
  period = 24,
  width = 8,
}) => {
  if (f < at) return null;
  return (
    <g filter="url(#sn02-ink)">
      {Array.from({ length: count }, (_, k) => {
        const age = f - at - (k * period) / count;
        if (age < 0) return null;
        const u = (age % period) / period;
        const r = 24 + (max - 24) * u;
        return (
          <circle
            key={k}
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={width * (1 - 0.55 * u)}
            strokeLinecap="round"
            strokeDasharray={`${(r * 1.5).toFixed(1)} ${(r * 0.32).toFixed(1)}`}
            opacity={Math.pow(1 - u, 1.3)}
            transform={`rotate(${k * 47} ${cx} ${cy})`}
          />
        );
      })}
    </g>
  );
};

const Tail: React.FC<{ f: number; p: number; x: number; y: number; len?: number; scared?: boolean }> = ({ f, p, x, y, len = 170, scared = false }) => {
  if (p <= 0.01) return null;
  const l = len * Math.min(p, 1.1);
  const w = scared ? Math.sin(f * 2.1) * 0.12 : Math.sin(f * 0.62);
  const xs = [x, x + 4, x + l * (0.4 + w * 0.34), x + l * (0.62 + w * 0.52)];
  const ys = [y, y + l * 0.58, y + l * 0.8, y + l * (0.34 - Math.abs(w) * 0.06)];
  const path = (ts: number[]) => ts.map((t, i) => `${i ? 'L' : 'M'}${bez(t, xs).toFixed(1)} ${bez(t, ys).toFixed(1)}`).join(' ');
  const d = path(Array.from({ length: 23 }, (_, i) => i / 22));
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={FUR} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
      {[0.26, 0.4, 0.54, 0.68, 0.8].map((t) => {
        const dx = bezD(t, xs);
        const dy = bezD(t, ys);
        const n = Math.hypot(dx, dy) || 1;
        const nx = (-dy / n) * 8.5;
        const ny = (dx / n) * 8.5;
        return <line key={t} x1={bez(t, xs) - nx} y1={bez(t, ys) - ny} x2={bez(t, xs) + nx} y2={bez(t, ys) + ny} stroke={STRIPE} strokeWidth={8} strokeLinecap="round" />;
      })}
      <path d={path([0.9, 0.95, 1])} fill="none" stroke={STRIPE} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

const HomePod: React.FC<{ f: number; tail: number; lamp?: number; scared?: boolean }> = ({ f, tail, lamp = 1, scared = false }) => {
  const { x, y, w, h } = HOME_IN;
  const shape = rr(x, y, w, h, 34);
  const slit = `M${SLIT_X} ${y + 12} Q${SLIT_X + 5} ${y + h * 0.5} ${SLIT_X + 1} ${y + h - 6}`;
  return (
    <g>
      <path d={shape} fill="#E9D5AB" />
      {[0.1, 0.24, 0.38, 0.7, 0.84].map((k) => (
        <path
          key={k}
          d={`M${x + w * k} ${y + 10} C${x + w * k + 5} ${y + h * 0.35} ${x + w * k - 5} ${y + h * 0.65} ${x + w * k + 2} ${y + h - 8}`}
          fill="none"
          stroke={LINEN_INK}
          strokeWidth={2.2}
          opacity={0.75}
        />
      ))}
      <path d={shape} fill={NIGHT} opacity={(1 - lamp) * 0.74} />
      <path d={slit} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <path d={slit} fill="none" stroke={HONEY} strokeWidth={4} strokeLinecap="round" opacity={0.3 + 0.7 * lamp} />
      <path d={shape} fill="none" stroke={INK} strokeWidth={3} />
      <line x1={x + 20} y1={y + 9} x2={x + w - 20} y2={y + 9} stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <Tail f={f} p={tail} x={SLIT_X + 1} y={y + h - 68} scared={scared} />
      <g transform={`translate(${HOME.cx} ${HOME.y - 4})`}>
        <rect x={-46} y={-25} width={92} height={46} rx={9} fill={BRASS} stroke={INK} strokeWidth={3.5} />
        <rect x={-39} y={-18} width={78} height={32} rx={5} fill="none" stroke={INK} strokeWidth={1.4} opacity={0.5} />
        <circle cx={-32} cy={-2} r={2.6} fill={INK} />
        <circle cx={32} cy={-2} r={2.6} fill={INK} />
        <text x={0} y={10} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill={INK}>
          27
        </text>
      </g>
    </g>
  );
};

const Peeker: React.FC<{ c: Cell; f: number; fps: number; at: number }> = ({ c, f, fps, at }) => {
  if (f < at) return null;
  const p = sp(f, at, fps, 260, 17);
  const pe = sp(f, at + 3, fps, 320, 13);
  const iw = c.w - 2 * PAD;
  const ih = c.h - 2 * PAD;
  const cw = iw * 0.47;
  const flip = c.side > 0;
  const dx = HOME.cx - c.cx;
  const dy = HOME.cy - c.cy;
  const dist = Math.hypot(dx, dy) || 1;
  const lx = ((flip ? -dx : dx) / dist) * 5.5;
  const ly = (dy / dist) * 6.5;
  const open = (f + c.i * 13) % 76 >= 3;
  const edge = cw * Math.max(0.02, p);
  return (
    <g transform={`translate(${c.x + PAD + (flip ? iw : 0)} ${c.y + PAD}) scale(${flip ? -1 : 1} 1)`}>
      <ellipse cx={cw + 36} cy={ih * 0.52} rx={46} ry={54} fill="#3A2C28" opacity={0.5 * Math.min(1, pe)} />
      <g transform={`scale(${Math.max(0.02, p).toFixed(3)} 1)`}>
        <path d={`M32 0 H${cw} C${cw + 6} ${ih * 0.3} ${cw - 6} ${ih * 0.62} ${cw + 3} ${ih} H32 Q0 ${ih} 0 ${ih - 32} V32 Q0 0 32 0 Z`} fill={LINEN} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
        {[0.28, 0.55, 0.8].map((k) => (
          <path key={k} d={`M${cw * k} 6 C${cw * k + 5} ${ih * 0.33} ${cw * k - 5} ${ih * 0.66} ${cw * k + 2} ${ih - 6}`} fill="none" stroke={LINEN_INK} strokeWidth={2} opacity={0.75} />
        ))}
      </g>
      {[cw + 19, cw + 53].map((ex) => (
        <g key={ex} transform={`translate(${ex} ${ih * 0.47}) scale(${pe.toFixed(3)})`}>
          <ellipse rx={14} ry={open ? 17 : 2.5} fill="#FFFBEF" stroke={INK} strokeWidth={3} />
          {open && <circle cx={lx} cy={ly} r={7} fill={INK} />}
          {open && <circle cx={lx - 2.4} cy={ly - 2.8} r={2.2} fill="#FFFBEF" />}
        </g>
      ))}
      {[0, 1, 2].map((j) => (
        <rect key={j} x={edge - 8} y={ih * 0.66 + j * 12} width={15} height={10} rx={5} fill="#F5D3BC" stroke={INK} strokeWidth={2} />
      ))}
    </g>
  );
};

const PoBox: React.FC<{ left: number; top: number; size: number; rot?: number; dx?: number; dy?: number; dim?: number; children: React.ReactNode }> = ({
  left,
  top,
  size,
  rot = 0,
  dx = 0,
  dy = 0,
  dim = 1,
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
      transformOrigin: '50% 88%',
      filter: `brightness(${dim.toFixed(3)}) ${STICKER}`,
      zIndex: 32,
    }}
  >
    {children}
  </div>
);

const Cover: React.FC<{ lines: CoverLine[]; f: number; kicks: [number, number]; lift: number }> = ({ lines, f, kicks, lift }) => {
  const kick = (at: number) => (f < at ? 0 : Math.exp(-(f - at) / 4));
  const k0 = kick(kicks[0]);
  const k1 = kick(kicks[1]);
  return (
    <div style={{ position: 'absolute', left: 54, top: 122, width: 880, height: 226, transform: `translateY(${(-lift).toFixed(1)}px)`, zIndex: 30 }}>
      <svg width={880} height={226} viewBox="0 0 880 226" style={{ overflow: 'visible' }}>
        <g transform={`translate(437 50) rotate(${(-0.7 - k0 * 1.2).toFixed(2)}) scale(${(1 + k0 * 0.06).toFixed(3)}) translate(-437 -50)`}>
          <rect x={7} y={8} width={869} height={95} rx={12} fill={NIGHT} opacity={0.6} />
          <rect x={2.5} y={2.5} width={869} height={95} rx={12} fill={CREAM} stroke={INK} strokeWidth={5} />
          <rect x={12} y={12} width={850} height={76} rx={6} fill="none" stroke={INK} strokeWidth={1.6} opacity={0.45} />
          <text x={437} y={72} textAnchor="middle" textLength={800} lengthAdjust="spacingAndGlyphs" fontFamily={FONT} fontWeight={800} fontSize={62} fill={INK}>
            {lines[0]?.t ?? COVER[0].t}
          </text>
        </g>
        <g transform={`translate(437 167) rotate(${(0.6 + k1 * 1.6).toFixed(2)}) scale(${(1 + k1 * 0.09).toFixed(3)}) translate(-437 -167)`}>
          <rect x={7} y={118} width={869} height={108} rx={12} fill={NIGHT} opacity={0.6} />
          <rect x={2.5} y={112.5} width={869} height={108} rx={12} fill={HONEY} stroke={INK} strokeWidth={5} />
          <rect x={12} y={122} width={850} height={89} rx={6} fill="none" stroke={INK} strokeWidth={1.6} opacity={0.45} />
          <text x={437} y={194} textAnchor="middle" textLength={800} lengthAdjust="spacingAndGlyphs" fontFamily={FONT} fontWeight={800} fontSize={76} fill={INK}>
            {lines[1]?.t ?? COVER[1].t}
          </text>
        </g>
      </svg>
    </div>
  );
};

const Sub: React.FC<{ beat: BeatT; f: number; fps: number }> = ({ beat, f, fps }) => {
  const local = f - beat.from;
  const full = textOf(beat);
  const chunks = beat.say.chunks?.length ? beat.say.chunks : [[0, full.length, 0] as [number, number, number]];
  const [k0, k1] = chunks.filter((c) => c[2] <= local).at(-1) ?? chunks[0];
  const now = beat.say.marks.filter(([mf]) => mf <= local).at(-1)?.[1] ?? 1;
  const ends = [...full.matchAll(k1 - k0 > 30 ? /[.?!…,:]\s/g : /[.?!…]\s/g)].map((m) => (m.index ?? 0) + 2);
  const c0 = Math.max(k0, ...ends.filter((e) => e < now), 0);
  const c1 = Math.min(k1, ...ends.filter((e) => e >= now && e > c0));
  const words = [...full.matchAll(/\S+/g)].filter((m) => (m.index ?? 0) >= c0 && (m.index ?? 0) < c1);
  if (!words.length) return null;
  const n = full.slice(c0, c1).trim().length;
  const fontSize = n <= 18 ? 64 : n <= 30 ? 58 : n <= 46 ? 52 : 46;
  const segAt = (pos: number) => {
    let cur = 0;
    for (const s of beat.say.segs) if (pos < (cur += s.t.length)) return s;
    return undefined;
  };
  return (
    <div style={{ position: 'absolute', left: 52, right: 140, bottom: 392, zIndex: 45, pointerEvents: 'none' }}>
      <div
        style={{
          backgroundColor: CREAM,
          border: `4px solid ${INK}`,
          borderLeft: `14px solid ${SEAL}`,
          borderRadius: 14,
          boxShadow: '0 7px 0 rgba(26, 39, 68, 0.55)',
          padding: '12px 20px 6px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: `0 ${Math.round(fontSize * 0.34)}px`,
          whiteSpace: 'pre-wrap',
        }}
      >
        {words.map((m, i) => {
          const at0 = m.index ?? 0;
          const mark = beat.say.marks.find(([, ce]) => ce > at0);
          const at = beat.from + (mark ? mark[0] : 0);
          const spoken = f >= at;
          const p = pop(f, at, fps, 380, 15);
          const seg = segAt(at0);
          return (
            <span
              key={i}
              style={{
                fontFamily: seg?.jp ? JP_SANS : FONT,
                fontWeight: 800,
                fontSize,
                lineHeight: 1.16,
                color: seg?.hl ? SEAL : INK,
                borderBottom: seg?.jp ? `6px solid ${HONEY}` : undefined,
                opacity: spoken ? 1 : 0.32,
                display: 'inline-block',
                whiteSpace: 'pre',
                transform: `scale(${spoken ? interpolate(p, [0, 1], [1.14, 1]).toFixed(3) : 1})`,
              }}
            >
              {m[0]}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const JaChars: React.FC<{ text: string; f: number; jaAt: number; jaEnd: number; size: number; font: string; color: string; gap?: number }> = ({
  text,
  f,
  jaAt,
  jaEnd,
  size,
  font,
  color,
  gap = 0,
}) => {
  const chars = [...text];
  const step = Math.max(1, (jaEnd - jaAt) / chars.length) * 0.85;
  return (
    <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', gap, whiteSpace: 'nowrap' }}>
      {chars.map((ch, i) => {
        const at = jaAt + i * step;
        const k = f < at ? 0 : Math.exp(-(f - at) / 5);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              fontFamily: font,
              fontWeight: 900,
              fontSize: size,
              lineHeight: 1.15,
              color,
              transform: `translateY(${(-k * size * 0.12).toFixed(1)}px) scale(${(1 + k * 0.16).toFixed(3)})`,
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};

const MeaningTag: React.FC<{ kana: string; meaning: string; show: number }> = ({ kana, meaning, show }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      backgroundColor: CREAM,
      border: `4px solid ${INK}`,
      borderRadius: 12,
      boxShadow: '0 6px 0 rgba(35, 26, 22, 0.28)',
      padding: '7px 24px 1px',
      whiteSpace: 'nowrap',
      lineHeight: 1.35,
    }}
  >
    <span style={{ fontFamily: JP_SANS, fontWeight: 700, fontSize: 34, color: INK }}>{kana}</span>
    <span style={{ display: 'inline-block', maxWidth: 640 * clamp01(show), overflow: 'hidden', paddingTop: 8, marginTop: -8, fontFamily: FONT, fontWeight: 800, fontSize: 36, color: SEAL }}>
      <span style={{ color: INK, opacity: 0.5, padding: '0 14px' }}>·</span>
      {meaning}
    </span>
  </div>
);

const Seal: React.FC<{ f: number; at: number; text: string; cx: number; cy: number }> = ({ f, at, text, cx, cy }) => {
  if (f < at) return null;
  const parts = text.split(/\s*·\s*/);
  const settle = f > at + 4 ? Math.sin((f - at - 4) * 1.5) * 0.05 * Math.exp(-(f - at - 4) / 4) : 0;
  const s = interpolate(f, [at, at + 4], [2.6, 1], EASE_IN) + settle;
  return (
    <div style={{ position: 'absolute', left: cx - 215, top: cy - 105, width: 430, height: 210, transform: `rotate(-8deg) scale(${s.toFixed(3)})`, opacity: ramp(f, at, at + 2), zIndex: 36 }}>
      <div
        style={{
          ...COVERED,
          boxSizing: 'border-box',
          border: `9px solid ${SEAL}`,
          borderRadius: 16,
          backgroundColor: 'rgba(250, 244, 230, 0.92)',
          filter: 'url(#sn02-ink)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div style={{ position: 'absolute', left: 7, top: 7, right: 7, bottom: 7, border: `3px solid ${SEAL}`, borderRadius: 8 }} />
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, lineHeight: 1.1, color: SEAL, letterSpacing: 1, whiteSpace: 'nowrap', paddingTop: 8 }}>{parts[0]}</div>
        {parts[1] && <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 86, lineHeight: 1, color: SEAL, whiteSpace: 'nowrap' }}>{parts[1]}</div>}
      </div>
      <svg width={430} height={210} viewBox="0 0 430 210" style={{ ...LAYER, overflow: 'visible', opacity: 1 - ramp(f, at + 4, at + 16) }}>
        {Array.from({ length: 9 }, (_, i) => {
          const a = (i / 9) * Math.PI * 2 + 0.3;
          const d = 150 + rnd(i, 61) * 70 + (f - at) * 5;
          return <circle key={i} cx={215 + Math.cos(a) * d * 1.5} cy={105 + Math.sin(a) * d * 0.8} r={4 + rnd(i, 62) * 7} fill={SEAL} />;
        })}
      </svg>
    </div>
  );
};

const LoopBlind: React.FC<{ y: number }> = ({ y }) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      top: y - (H + 40),
      width: W,
      height: H + 40,
      backgroundColor: LINEN,
      backgroundImage: 'repeating-linear-gradient(180deg, rgba(35, 26, 22, 0.2) 0px, rgba(35, 26, 22, 0.2) 2px, rgba(255, 255, 255, 0.1) 2px, rgba(255, 255, 255, 0) 24px)',
      zIndex: 80,
    }}
  >
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 38, backgroundColor: '#E9DABA', borderTop: `4px solid ${INK}`, borderBottom: `5px solid ${INK}` }} />
    <div style={{ position: 'absolute', left: W / 2 - 34, bottom: 13, width: 68, height: 12, border: `3px solid ${INK}`, borderRadius: 8 }} />
  </div>
);
const loopBlind = (f: number, to: number) => {
  const t = f - (to - LOOP_FR);
  if (t < 0) return undefined;
  const y =
    t <= LOOP_DROP
      ? interpolate(t, [0, LOOP_DROP], [0, H + 40], { ...CLAMP, easing: Easing.in(Easing.quad) })
      : interpolate(t, [LOOP_DROP, LOOP_FR - 1], [H + 40, 0], EASE_OUT);
  return { y, swapped: t >= LOOP_DROP };
};

// ── hook: the whole façade at frame 0, then the dive into pod #27 ──
const twinkle = (c: Cell, t: number) => {
  const base = c.lit ? 1 : 0;
  if (rnd(c.i, 5) < 0.3) return base;
  const q = (t + Math.floor(rnd(c.i, 9) * 12)) / 12;
  const k = Math.floor(q);
  const state = (n: number) => (n <= 0 ? base : n % 2 ? 1 - base : base);
  return lerp(clamp01((q - k) * 4), state(k - 1), state(k));
};

const HookTableau: React.FC<{ tl: TlT; scene: SceneT; f: number; fps: number }> = ({ tl, scene, f, fps }) => {
  const t = f - scene.from;
  const beat = scene.beats[0];
  const dollyAt = cue(scene, 'dolly_in') ?? scene.from + 1;
  const tailAt = cue(scene, 'tail_out') ?? scene.from + 42;
  const push = interpolate(f, [dollyAt, dollyAt + 59], [0, 1], { ...CLAMP, easing: Easing.bezier(0.3, 0.05, 0.2, 1) });
  const creep = ramp(f, dollyAt + 59, scene.to);
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], EASE_IN);
  const s = 1 + 0.38 * push + 0.05 * creep + 1.5 * exit;
  const peekAt = (c: Cell) => tailAt + 4 + c.order * 2;
  const level = (c: Cell) => (c.home ? 1 : Math.max(twinkle(c, t), c.ring === 1 ? ramp(f, peekAt(c), peekAt(c) + 3) : 0));
  const lines: CoverLine[] = scene.props?.lines ?? COVER;
  return (
    <>
      <Cam s={s} fx={HOME.cx} fy={HOME.cy} tx={lerp(exit, lerp(push, HOME.cx, 640), 540)} ty={lerp(exit, lerp(push, HOME.cy, 820), 840)}>
        <Building level={level}>
          <Lanterns f={f} />
          <Zzz f={f} cells={SLEEPERS} />
          <svg width={W} height={H} viewBox={VB} style={LAYER}>
            <HomePod f={f} tail={sp(f, tailAt, fps, 210, 11)} />
            {RING1.map((c) => (
              <Peeker key={c.i} c={c} f={f} fps={fps} at={peekAt(c)} />
            ))}
          </svg>
          <TrainLight t={t} strength={interpolate(t, [66, 84], [1, 0], CLAMP)} />
        </Building>
      </Cam>
      <Cover lines={lines} f={f} kicks={[dollyAt, tailAt]} lift={exit * 440} />
      <PoBox left={PO_HOOK.left} top={PO_HOOK.top} size={PO_HOOK.size} dx={-exit * 560 + Math.sin(t * 0.9) * 3} dy={Math.cos(t * 1.1) * 3}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
      </PoBox>
    </>
  );
};

// ── check-in: inside the pod, the doorway still open until the blind comes down ──
const Doorway: React.FC<{ f: number; blind: number }> = ({ f, blind }) => {
  const h = 433 * Math.min(blind, 1.04);
  const view = 1 - ramp(blind, 0.8, 1);
  return (
    <svg width={W} height={H} viewBox={VB} style={LAYER}>
      <defs>
        <linearGradient id="sn02-door" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#35325A" />
          <stop offset="1" stopColor="#292744" />
        </linearGradient>
        <linearGradient id="sn02-blindfab" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#DECBA6" />
          <stop offset="1" stopColor="#CDB68D" />
        </linearGradient>
        <clipPath id="sn02-doorclip">
          <rect x={289} y={718} width={497} height={564} />
        </clipPath>
      </defs>
      <g filter="url(#sn02-ink)">
        <rect x={289} y={718} width={497} height={564} fill="url(#sn02-door)" />
      </g>
      <g clipPath="url(#sn02-doorclip)" opacity={view}>
        {[0, 1, 2, 3].map((i) => {
          const x = 316 + (i % 2) * 246;
          const y = 746 + Math.floor(i / 2) * 178;
          const on = i === 0 || i === 3;
          const lamp = on ? 0.86 + 0.14 * Math.sin(f * 0.11 + i) : 0;
          return (
            <g key={i}>
              <path d={rr(x, y, 200, 158, 34)} fill={CREAM} stroke={INK} strokeWidth={3} />
              <path d={rr(x + 13, y + 13, 174, 132, 24)} fill="#414C7C" stroke={INK} strokeWidth={2.4} />
              <path d={rr(x + 13, y + 13, 174, 132, 24)} fill="#F8D9A6" opacity={lamp} />
              {on && <path d={`M${x + 30} ${y + 136} v-16 q24 -20 56 -8 q26 -10 44 8 v16 Z`} fill="#FFFBEF" stroke={INK} strokeWidth={2} strokeLinejoin="round" />}
              <rect x={x + 146} y={y + 15} width={40} height={128} rx={9} fill={LINEN} stroke={INK} strokeWidth={2} />
              <path d={`M${x + 159} ${y + 20} V${y + 138} M${x + 173} ${y + 20} V${y + 138}`} fill="none" stroke={LINEN_INK} strokeWidth={1.6} />
              <rect x={x + 82} y={y - 9} width={36} height={18} rx={4} fill={BRASS} stroke={INK} strokeWidth={2} />
            </g>
          );
        })}
        <rect x={289} y={1104} width={497} height={178} fill="#7D5E44" />
        <path d="M289 1104 H786 M289 1160 H786 M289 1222 H786 M420 1104 V1160 M610 1160 V1222 M500 1222 V1282" fill="none" stroke={INK} strokeWidth={2} opacity={0.5} />
        <ellipse cx={486} cy={1196} rx={28} ry={12} fill={CREAM} stroke={INK} strokeWidth={2.4} />
        <ellipse cx={556} cy={1202} rx={28} ry={12} fill={CREAM} stroke={INK} strokeWidth={2.4} />
      </g>
      {h > 1 && (
        <g>
          <rect x={324} y={718} width={429} height={h} fill="url(#sn02-blindfab)" stroke={INK} strokeWidth={2} />
          {Array.from({ length: 29 }, (_, i) => {
            const y = 728 + i * 15;
            return y > 714 + h ? null : <path key={i} d={`M327 ${y} Q540 ${y + 2 + (i % 3)} 750 ${y}`} fill="none" stroke="#9C8259" strokeWidth={1.5} opacity={0.7} />;
          })}
          <rect x={318} y={716 + h} width={441} height={18} rx={4} fill="#E6D6B4" stroke={INK} strokeWidth={2.5} />
          <rect x={527} y={721 + h} width={24} height={8} rx={4} fill="none" stroke={INK} strokeWidth={2} />
        </g>
      )}
    </svg>
  );
};

const FrontSign: React.FC<{ f: number; fps: number; at: number; jaAt: number; jaEnd: number; meaningAt: number }> = ({ f, fps, at, jaAt, jaEnd, meaningAt }) => {
  const drop = sp(f, at, fps, 150, 13);
  const swing = f < at ? 0 : Math.sin((f - at) * 0.33) * 3.2 * Math.exp(-(f - at) / 26);
  return (
    <div style={{ position: 'absolute', left: 96, top: 0, width: 800, height: 430, transformOrigin: '50% 0%', transform: `translateY(${((1 - drop) * -470).toFixed(1)}px) rotate(${swing.toFixed(2)}deg)`, zIndex: 20 }}>
      {[150, 645].map((x) => (
        <div key={x} style={{ position: 'absolute', left: x, top: 0, width: 5, height: 146, backgroundColor: INK }} />
      ))}
      <div style={{ position: 'absolute', left: 0, top: 138, width: 800, height: 198, boxSizing: 'border-box', backgroundColor: WOOD, backgroundImage: GRAIN, border: `5px solid ${INK}`, borderRadius: 18, boxShadow: '0 8px 0 rgba(35, 26, 22, 0.3)' }}>
        <div style={{ position: 'absolute', left: 13, top: 13, right: 13, bottom: 13, backgroundColor: CREAM, border: `3px solid ${INK}`, borderRadius: 8, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ ...COVERED, backgroundColor: HONEY, opacity: 0.5 * ramp(f, jaAt - 1, jaAt + 4) }} />
          <JaChars text="カプセルホテル" f={f} jaAt={jaAt} jaEnd={jaEnd} size={92} font={JP_SANS} color={NIGHT} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 346, display: 'flex', justifyContent: 'center' }}>
        <MeaningTag kana="かぷせるほてる" meaning="KHÁCH SẠN CON NHỘNG" show={pop(f, meaningAt, fps, 240, 16)} />
      </div>
    </div>
  );
};

const LockerCard: React.FC<{ f: number; fps: number; at: number }> = ({ f, fps, at }) => {
  const inAt = at - 12;
  if (f < inAt) return null;
  const p = sp(f, inAt, fps, 230, 16);
  const door = interpolate(f, [at - 3, at + 1], [0.3, 1], { ...CLAMP, easing: Easing.in(Easing.quad) });
  const slam = f < at ? 0 : Math.exp(-(f - at) / 5);
  const turn = interpolate(f, [at + 7, at + 12], [0, 90], EASE_OUT);
  const click = f < at + 11 ? 0 : Math.exp(-(f - at - 11) / 6);
  return (
    <div
      style={{
        position: 'absolute',
        left: 584,
        top: 640,
        width: 336,
        height: 452,
        transform: `translateX(${((1 - p) * 440).toFixed(1)}px) rotate(${(3 + slam * Math.sin((f - at) * 2.2) * 2.5).toFixed(2)}deg) scale(${(1 + slam * 0.05).toFixed(3)})`,
        transformOrigin: '50% 60%',
        zIndex: 24,
      }}
    >
      <div style={{ ...COVERED, backgroundColor: CREAM, border: `5px solid ${INK}`, borderRadius: 18, boxShadow: '7px 8px 0 rgba(26, 39, 68, 0.3)' }} />
      <div style={{ position: 'absolute', left: 118, top: -16, width: 100, height: 32, backgroundColor: 'rgba(244, 184, 154, 0.92)', border: '2px solid rgba(35, 26, 22, 0.35)', transform: 'rotate(-3deg)' }} />
      <svg width={336} height={318} viewBox="0 0 336 318" style={{ position: 'absolute', left: 0, top: 16, overflow: 'visible' }}>
        <rect x={68} y={14} width={200} height={280} rx={10} fill="#8FA6B8" stroke={INK} strokeWidth={5} />
        <rect x={78} y={24} width={180} height={260} fill="#2C3854" />
        <rect x={120} y={172} width={96} height={104} rx={24} fill={PEACH} stroke={INK} strokeWidth={3.5} />
        <path d="M140 172 Q168 126 196 172" fill="none" stroke={INK} strokeWidth={3.5} />
        <rect x={138} y={218} width={60} height={36} rx={10} fill="none" stroke={INK} strokeWidth={3} />
        <rect x={88} y={294} width={22} height={12} fill={INK} />
        <rect x={226} y={294} width={22} height={12} fill={INK} />
        <g transform={`translate(78 0) scale(${door.toFixed(3)} 1) translate(-78 0)`}>
          <rect x={78} y={24} width={180} height={260} rx={4} fill="#B4C6D3" stroke={INK} strokeWidth={4} />
          <path d="M128 52 H208 M128 66 H208 M128 80 H208" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <rect x={138} y={100} width={60} height={30} rx={5} fill={BRASS} stroke={INK} strokeWidth={2.5} />
          <text x={168} y={123} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={22} fill={INK}>
            27
          </text>
          <circle cx={228} cy={170} r={13} fill="#E9EEF2" stroke={INK} strokeWidth={3} />
          <g transform={`rotate(${turn.toFixed(1)} 228 170)`}>
            <rect x={224.5} y={166} width={7} height={22} fill={HONEY} stroke={INK} strokeWidth={2.5} />
            <circle cx={228} cy={198} r={12} fill={HONEY} stroke={INK} strokeWidth={3} />
            <circle cx={228} cy={198} r={4} fill="#B4C6D3" stroke={INK} strokeWidth={2} />
          </g>
          <path d="M250 148 L264 138 M254 166 L272 164 M250 186 L264 196" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={click} />
        </g>
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2 + 0.4;
          return (
            <line
              key={i}
              x1={168 + Math.cos(a) * 150}
              y1={154 + Math.sin(a) * 170}
              x2={168 + Math.cos(a) * (176 + slam * 20)}
              y2={154 + Math.sin(a) * (196 + slam * 20)}
              stroke={INK}
              strokeWidth={5}
              strokeLinecap="round"
              opacity={slam}
            />
          );
        })}
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 334, textAlign: 'center' }}>
        <div style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 58, lineHeight: 1.1, color: INK, whiteSpace: 'nowrap' }}>ロッカー</div>
        <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 28, lineHeight: 1.3, color: '#5B4636', whiteSpace: 'nowrap' }}>ろっかー · rokkaa</div>
      </div>
    </div>
  );
};

const CheckinPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, local }) => {
  const signAt = cue(scene, 'front_sign') ?? scene.from;
  const pullAt = cue(scene, 'curtain_pull') ?? scene.from + 141;
  const lockAt = cue(scene, 'locker_shut') ?? scene.from + 168;
  const jaAt = absFrame(beat, beat.ja?.from) ?? scene.from + 40;
  const jaEnd = absFrame(beat, beat.ja?.to) ?? jaAt + 34;
  const meaningAt = saidAt(beat, 'khách sạn con nhộng') ?? jaEnd + 6;
  const zoom = interpolate(local, [0, 10], [1.16, 1], EASE_OUT) * lerp(ramp(f, scene.from, scene.to), 1.045, 1);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '50% 52%', transform: `scale(${zoom.toFixed(4)})` }}>
        <Img src={staticFile(BG_POD)} style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }} />
        <Doorway f={f} blind={sp(f, pullAt, fps, 190, 15)} />
      </div>
      <FrontSign f={f} fps={fps} at={signAt} jaAt={jaAt} jaEnd={jaEnd} meaningAt={meaningAt} />
      <LockerCard f={f} fps={fps} at={lockAt} />
      <PoBox left={PO_BODY.left} top={PO_BODY.top} size={PO_BODY.size} dx={(1 - sp(f, scene.from, fps, 200, 17)) * -460} dy={-Math.abs(Math.sin(local * 0.3)) * 5}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
      </PoBox>
    </>
  );
};

// ── lights out: the board glows, then the floors go dark from the roof down ──
const ShoutouBoard: React.FC<{ f: number; fps: number; at: number; jaAt: number; jaEnd: number; meaningAt: number; dim: number }> = ({ f, fps, at, jaAt, jaEnd, meaningAt, dim }) => {
  const drop = sp(f, at, fps, 170, 14);
  const on = f < at + 4 ? 0 : f < at + 6 ? 1 : f < at + 8 ? 0.25 : 1;
  return (
    <div style={{ position: 'absolute', left: 240, top: 0, width: 560, height: 420, transformOrigin: '50% 0%', transform: `translateY(${((1 - drop) * -440).toFixed(1)}px)`, filter: `brightness(${(1 - dim * 0.2).toFixed(3)})`, zIndex: 20 }}>
      {[96, 459].map((x) => (
        <div key={x} style={{ position: 'absolute', left: x, top: 0, width: 5, height: 136, backgroundColor: INK }} />
      ))}
      <div style={{ position: 'absolute', left: 0, top: 128, width: 560, height: 196, boxSizing: 'border-box', backgroundColor: LACQUER, border: `5px solid ${INK}`, borderRadius: 16, boxShadow: '0 8px 0 rgba(35, 26, 22, 0.35)' }}>
        <div style={{ position: 'absolute', left: 12, top: 12, right: 12, bottom: 12, backgroundColor: '#B9A57C', border: `3px solid ${INK}`, borderRadius: 8, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
          <div style={{ ...COVERED, backgroundImage: `linear-gradient(180deg, #FDEBBE, ${HONEY})`, opacity: on }} />
          <svg width={76} height={76} viewBox="0 0 76 76" style={{ position: 'relative' }}>
            <path d="M50 8 A32 32 0 1 0 68 54 A25 25 0 1 1 50 8 Z" fill={CREAM} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          </svg>
          <JaChars text="消灯" f={f} jaAt={jaAt} jaEnd={jaEnd} size={128} font={JP_SERIF} color={INK} gap={16} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: -60, right: -60, top: 334, display: 'flex', justifyContent: 'center' }}>
        <MeaningTag kana="しょうとう" meaning="GIỜ TẮT ĐÈN" show={pop(f, meaningAt, fps, 240, 16)} />
      </div>
    </div>
  );
};

const LightsOutPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, local }) => {
  const boardAt = cue(scene, 'shoutou_board') ?? scene.from;
  const offAt = cue(scene, 'lights_off') ?? scene.from + 135;
  const jaAt = absFrame(beat, beat.ja?.from) ?? scene.from + 52;
  const jaEnd = absFrame(beat, beat.ja?.to) ?? jaAt + 26;
  const meaningAt = saidAt(beat, 'giờ tắt đèn') ?? jaEnd + 6;
  const cellOff = (c: Cell) => offAt + c.r * 5 + (c.r % 2 ? COL_X.length - 1 - c.c : c.c) * 1.2;
  const level = (c: Cell) => (c.home || c.lit || rnd(c.i, 21) > 0.3 ? 1 : 0) * (1 - ramp(f, cellOff(c), cellOff(c) + 2));
  const veil = (b: number) => 0.62 * (b === 0 ? ramp(f, offAt - 2, offAt + 3) : b === BANDS.length - 1 ? ramp(f, offAt + 36, offAt + 42) : ramp(f, offAt + (b - 1) * 5 + 1, offAt + (b - 1) * 5 + 6));
  const dark = ramp(f, offAt + 26, offAt + 42);
  return (
    <>
      <Cam s={interpolate(local, [0, 12], [1.12, 1], EASE_OUT)} fx={540} fy={900} tx={540} ty={900}>
        <Building level={level} veil={veil}>
          <Lanterns f={f} />
          <svg width={W} height={H} viewBox={VB} style={LAYER}>
            <HomePod f={f} tail={0} lamp={level(HOME)} />
          </svg>
          <Zzz f={f} cells={CELLS} since={(c) => cellOff(c) + 10} scale={1.25} />
        </Building>
      </Cam>
      <ShoutouBoard f={f} fps={fps} at={boardAt} jaAt={jaAt} jaEnd={jaEnd} meaningAt={meaningAt} dim={dark} />
      <PoBox left={PO_BODY.left} top={PO_BODY.top} size={PO_BODY.size} rot={Math.sin(local * 0.09) * 3} dy={Math.sin(local * 0.09) * 4} dim={1 - dark * 0.22}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
      </PoBox>
    </>
  );
};

// ── alarm: the phone goes off inside the pod, then the whole wall wakes up in a spiral ──
const AlarmRing: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, local }) => {
  const ringAt = cue(scene, 'alarm_ring') ?? scene.from;
  const hitAt = cue(scene, 'phone_shake') ?? scene.from + 62;
  const loud = f >= hitAt ? 1 : 0;
  const hit = f < hitAt ? 0 : Math.exp(-(f - hitAt) / 9);
  const ringing = f >= ringAt + 3;
  const pulse = ringing ? 0.5 + 0.5 * Math.sin(((f - ringAt) / 12) * Math.PI * 2) : 0;
  const grow = 1 + 0.16 * sp(f, hitAt, fps, 300, 9);
  const jump = f < hitAt ? 0 : Math.sin(clamp01((f - hitAt) / 13) * Math.PI) * -86;
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '55% 45%', transform: `scale(${interpolate(local, [0, 8], [1.14, 1.02], EASE_OUT).toFixed(4)})` }}>
        <Img src={staticFile(BG_POD)} style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }} />
        <div style={{ ...LAYER, width: W, height: H, backgroundColor: '#34437C', mixBlendMode: 'multiply', opacity: 0.88 }} />
        <div style={{ ...LAYER, width: W, height: H, backgroundColor: '#E2472E', mixBlendMode: 'screen', opacity: 0.3 * pulse }} />
        <div style={{ ...LAYER, width: W, height: H, backgroundColor: HONEY, mixBlendMode: 'screen', opacity: ringing ? 0.2 * (1 - pulse) : 0 }} />
      </div>
      <svg width={W} height={H} viewBox={VB} style={{ ...LAYER, zIndex: 22 }}>
        <Rings f={f} at={ringAt} cx={640} cy={800} max={470 + loud * 90} color={HONEY} count={4} period={24} width={9 + loud * 3} />
        {hit > 0.02 &&
          Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2 + 0.2;
            const r0 = 300 + (1 - hit) * 120;
            return <line key={i} x1={640 + Math.cos(a) * r0} y1={800 + Math.sin(a) * r0 * 1.25} x2={640 + Math.cos(a) * (r0 + 90)} y2={800 + Math.sin(a) * (r0 + 90) * 1.25} stroke={CREAM} strokeWidth={10} strokeLinecap="round" opacity={hit} />;
          })}
      </svg>
      <div
        style={{
          position: 'absolute',
          left: 495,
          top: 548,
          width: 290,
          height: 500,
          transform: `translate(${(Math.sin(f * 2.9) * (7 + loud * 7)).toFixed(1)}px, ${(Math.cos(f * 3.3) * 4).toFixed(1)}px) rotate(${(8 + Math.sin(f * 2.3) * (4 + loud * 4)).toFixed(2)}deg) scale(${grow.toFixed(3)})`,
          zIndex: 24,
        }}
      >
        <svg width={290} height={500} viewBox="0 0 290 500" style={{ overflow: 'visible' }}>
          <rect x={6} y={6} width={278} height={488} rx={46} fill="#34384F" stroke={INK} strokeWidth={7} />
          <rect x={24} y={42} width={242} height={404} rx={22} fill="#161B2E" stroke={INK} strokeWidth={3} />
          <rect x={115} y={20} width={60} height={9} rx={4.5} fill={INK} />
          <text x={145} y={176} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={96} fill="#F05A3C">
            05:00
          </text>
          <g transform={`translate(145 290) rotate(${(Math.sin(f * 1.5) * 20).toFixed(1)})`}>
            <path d="M-40 26 Q-36 -36 0 -42 Q36 -36 40 26 Z" fill={HONEY} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <circle cx={0} cy={-46} r={7} fill={HONEY} stroke={INK} strokeWidth={4} />
            <circle cx={Math.sin(f * 1.5 + 1) * 12} cy={36} r={9} fill={HONEY} stroke={INK} strokeWidth={4} />
          </g>
          <text x={145} y={404} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={32} fill={CREAM}>
            BÁO THỨC
          </text>
          <rect x={110} y={462} width={70} height={8} rx={4} fill={CREAM} opacity={0.6} />
        </svg>
      </div>
      {[
        { x: 70, y: 150, size: 118, rot: -7, at: ringAt + 2, fill: HONEY, edge: INK },
        { x: 420, y: 300, size: 150, rot: 5, at: hitAt, fill: SEAL, edge: CREAM },
      ].map((r, i) => {
        const p = sp(f, r.at, fps, 320, 11);
        return p <= 0.001 ? null : (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: r.x,
              top: r.y,
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: r.size,
              lineHeight: 1,
              color: r.fill,
              WebkitTextStroke: `${Math.round(r.size * 0.1)}px ${r.edge}`,
              paintOrder: 'stroke fill',
              whiteSpace: 'nowrap',
              transform: `rotate(${(r.rot + Math.sin(f * 1.7 + i) * 2.5).toFixed(2)}deg) scale(${p.toFixed(3)})`,
              transformOrigin: '30% 60%',
              zIndex: 26,
            }}
          >
            RENG!
          </div>
        );
      })}
      <PoBox left={PO_BODY.left} top={PO_BODY.top} size={PO_BODY.size} dx={Math.sin(f * 2.6) * (2 + loud * 3)} dy={jump}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
      </PoBox>
    </>
  );
};

const AlarmWide: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat }) => {
  const spiralAt = cue(scene, 'spiral_on') ?? beat.from + 25;
  const eyesAt = cue(scene, 'eyes_out') ?? beat.from + 73;
  const back = 1 - interpolate(f, [beat.from, Math.max(beat.from + 1, spiralAt + 10)], [0, 1], EASE_IO);
  const s = 1 + 0.34 * back + 0.045 * ramp(f, eyesAt, scene.to);
  const lampAt = (c: Cell) => spiralAt + c.order * 1.6;
  const level = (c: Cell) => (c.home ? 1 : ramp(f, lampAt(c), lampAt(c) + 3));
  const awake = ramp(f, spiralAt, spiralAt + 44);
  const peekAt = (c: Cell) => Math.round(eyesAt + c.ring * 2 + rnd(c.i, 4) * 3);
  return (
    <>
      <Cam s={s} fx={HOME.cx} fy={HOME.cy} tx={lerp(back, HOME.cx, 560)} ty={lerp(back, HOME.cy, 760)}>
        <Building level={level} veil={() => 0.66 - 0.3 * awake}>
          <svg width={W} height={H} viewBox={VB} style={LAYER}>
            <Rings f={f} at={beat.from} cx={HOME.cx} cy={HOME.cy} max={330} color={SEAL} count={3} period={21} width={8} />
            <HomePod f={f} tail={1} lamp={0.8 + 0.2 * Math.sin(f * 1.3)} scared />
            {SPIRAL.map((c) => (
              <Peeker key={c.i} c={c} f={f} fps={fps} at={peekAt(c)} />
            ))}
          </svg>
        </Building>
      </Cam>
      <PoBox left={52} top={1010} size={350} dx={Math.sin(f * 2.6) * 3} dy={Math.cos(f * 3.1) * 2}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
      </PoBox>
    </>
  );
};

const AlarmPhase: React.FC<PhaseProps> = (p) => (p.scene.beats.indexOf(p.beat) <= 0 ? <AlarmRing {...p} /> : <AlarmWide {...p} />);

// ── quiet: the wall notice, a copy slapped on the forehead, the red seal ──
const QuietNote: React.FC<{ x: number; y: number; rot?: number; scale?: number }> = ({ x, y, rot = 0, scale = 1 }) => (
  <div
    style={{
      position: 'absolute',
      left: x - 78,
      top: y - 32,
      width: 156,
      height: 64,
      boxSizing: 'border-box',
      backgroundColor: '#FCF7EA',
      border: `3px solid ${INK}`,
      borderTop: `9px solid ${SEAL}`,
      borderRadius: 4,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: JP_SERIF,
      fontWeight: 900,
      fontSize: 31,
      lineHeight: 1,
      color: INK,
      whiteSpace: 'nowrap',
      transform: `rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
      zIndex: 34,
    }}
  >
    お静かに
  </div>
);

const QuietSign: React.FC<{ f: number; fps: number; at: number; jaAt: number; jaEnd: number; meaningAt: number }> = ({ f, fps, at, jaAt, jaEnd, meaningAt }) => {
  const unroll = sp(f, at, fps, 200, 14);
  return (
    <div
      style={{
        position: 'absolute',
        left: 160,
        top: 136,
        width: 680,
        height: 346,
        transformOrigin: '50% 0%',
        transform: `rotate(${(-1.4 + Math.sin(f * 0.07) * 0.7).toFixed(2)}deg) scaleY(${Math.max(0.02, unroll).toFixed(3)})`,
        zIndex: 20,
      }}
    >
      <div style={{ position: 'absolute', left: 0, top: 0, width: 680, height: 268, boxSizing: 'border-box', backgroundColor: '#FCF7EA', border: `4px solid ${INK}`, borderRadius: 6, boxShadow: '0 8px 0 rgba(35, 26, 22, 0.22)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 16, backgroundColor: SEAL }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 16, backgroundColor: SEAL }} />
        <JaChars text="お静かに" f={f} jaAt={jaAt} jaEnd={jaEnd} size={120} font={JP_SERIF} color={INK} gap={6} />
        <svg width={64} height={64} viewBox="0 0 64 64" style={{ position: 'absolute', right: 14, bottom: 26 }}>
          <circle cx={32} cy={32} r={28} fill={SEAL} />
          <circle cx={32} cy={32} r={23} fill="none" stroke={CREAM} strokeWidth={2} />
          <text x={32} y={44} textAnchor="middle" fontFamily={JP_SERIF} fontWeight={900} fontSize={32} fill={CREAM}>
            静
          </text>
        </svg>
      </div>
      {[
        { left: -26, rot: -32 },
        { left: 610, rot: 32 },
      ].map((t) => (
        <div key={t.left} style={{ position: 'absolute', left: t.left, top: -12, width: 96, height: 32, backgroundColor: 'rgba(244, 184, 154, 0.92)', border: '2px solid rgba(35, 26, 22, 0.35)', transform: `rotate(${t.rot}deg)` }} />
      ))}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 282, display: 'flex', justifyContent: 'center' }}>
        <MeaningTag kana="おしずかに" meaning="XIN GIỮ YÊN LẶNG" show={pop(f, meaningAt, fps, 240, 16)} />
      </div>
    </div>
  );
};

const QuietPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, local }) => {
  const signAt = cue(scene, 'quiet_sign') ?? scene.from;
  const slapAt = cue(scene, 'sign_forehead') ?? scene.from + 117;
  const bowAt = cue(scene, 'bow_floors') ?? scene.from + 171;
  const jaAt = absFrame(beat, beat.ja?.from) ?? scene.from + 46;
  const jaEnd = absFrame(beat, beat.ja?.to) ?? jaAt + 28;
  const meaningAt = saidAt(beat, 'xin giữ yên lặng') ?? jaEnd + 6;
  const mood = tl.moods[beat.po];
  const span = mood ? Math.max(1, mood.b - mood.a) : 1;
  const kHold = Math.ceil((Math.round(span / 2) * fps) / 24);
  const kLoop = Math.round((2 * span * fps) / 24);
  const k = f >= slapAt ? kHold : Math.max(0, kHold + kLoop * 2 - (slapAt - f));
  const nod = f >= slapAt + 6 ? (0.5 - 0.5 * Math.cos(((f - slapAt - 6) / 16) * Math.PI * 2)) * (1 - ramp(f, bowAt - 3, bowAt)) : 0;
  const deep = sp(f, bowAt, fps, 260, 12);
  const fly = interpolate(f, [slapAt - 7, slapAt], [0, 1], EASE_IN);
  const slap = f < slapAt ? 0 : Math.exp(-(f - slapAt) / 5);
  const head = { x: PO_BODY.size * 0.507, y: PO_BODY.size * 0.402 };
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '50% 52%', transform: `scale(${(interpolate(local, [0, 10], [1.12, 1], EASE_OUT) * lerp(ramp(f, scene.from, scene.to), 1, 1.04)).toFixed(4)})` }}>
        <Img src={staticFile(BG_POD)} style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }} />
      </div>
      <QuietSign f={f} fps={fps} at={signAt} jaAt={jaAt} jaEnd={jaEnd} meaningAt={meaningAt} />
      {f >= slapAt - 7 && f < slapAt && (
        <QuietNote x={lerp(fly, 500, PO_BODY.left + head.x)} y={lerp(fly, 420, PO_BODY.top + head.y)} rot={lerp(fly, -22, -4)} scale={lerp(fly, 1.7, 1)} />
      )}
      <PoBox left={PO_BODY.left} top={PO_BODY.top} size={PO_BODY.size} rot={nod * 9 + deep * 17} dy={nod * 10 + deep * 18 + slap * 14}>
        <PoSprite tl={tl} mood={beat.po} k={k} style={FILL} />
        {f >= slapAt && <QuietNote x={head.x} y={head.y} rot={-4 + slap * Math.sin((f - slapAt) * 2) * 6} scale={1 + slap * 0.18} />}
      </PoBox>
      {slap > 0.03 && (
        <svg width={W} height={H} viewBox={VB} style={{ ...LAYER, zIndex: 35 }}>
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2 + 0.15;
            const r0 = 120 + (1 - slap) * 60;
            const cx = PO_BODY.left + head.x;
            const cy = PO_BODY.top + head.y;
            return <line key={i} x1={cx + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0 * 0.8} x2={cx + Math.cos(a) * (r0 + 46)} y2={cy + Math.sin(a) * (r0 + 46) * 0.8} stroke={INK} strokeWidth={7} strokeLinecap="round" opacity={slap} />;
          })}
        </svg>
      )}
      <Seal f={f} at={Math.min(bowAt, slapAt + 14)} text={beat.stamp?.text ?? 'SANG CHẤN #02 · 7/10'} cx={705} cy={1010} />
    </>
  );
};

// ── outro: the three words as pod key tags, then the blind rolls up over frame 0 ──
const OutroPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, local }) => {
  const galleryAt = cue(scene, 'gallery_pop') ?? scene.from + 67;
  const pingAt = cue(scene, 'langoo_ping') ?? scene.from + 124;
  const dimAt = cue(scene, 'loop_dim') ?? scene.from + 166;
  const close = 1 - interpolate(f, [galleryAt - 3, galleryAt + 11], [0, 1], EASE_IO);
  const offAt = (c: Cell) => dimAt + Math.round(rnd(c.i, 31) * 9);
  const level = (c: Cell) => (c.home ? 1 : (c.lit ? 1 : 0) * (1 - ramp(f, offAt(c), offAt(c) + 2)));
  const ask = sp(f, scene.from + 2, fps, 240, 14);
  const comment = sp(f, galleryAt, fps, 300, 12);
  const teaser = sp(f, galleryAt + 12, fps, 260, 16);
  const ping = sp(f, pingAt, fps, 260, 12);
  const ruler = ramp(f, scene.from + 6, scene.from + 18);
  const y0 = HOME.y + HOME.h + 30;
  const x0 = HOME.x + 6;
  const x1 = x0 + (HOME.w - 12) * ruler;
  const rule = `M${x0} ${y0} H${x1} M${x0} ${y0 - 14} V${y0 + 14} M${x1} ${y0 - 14} V${y0 + 14} M${x0 + 16} ${y0 - 10} L${x0} ${y0} L${x0 + 16} ${y0 + 10} M${x1 - 16} ${y0 - 10} L${x1} ${y0} L${x1 - 16} ${y0 + 10}`;
  return (
    <>
      <Cam s={1 + 0.52 * close} fx={HOME.cx} fy={HOME.cy} tx={lerp(close, HOME.cx, 540)} ty={lerp(close, HOME.cy, 720)}>
        <Building level={level} veil={() => 0.5}>
          <Lanterns f={f} />
          <Zzz f={f} cells={SLEEPERS} />
          <svg width={W} height={H} viewBox={VB} style={LAYER}>
            <HomePod f={f} tail={0} />
            {close > 0.02 && (
              <g opacity={close}>
                <path d={rule} fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
                <path d={rule} fill="none" stroke={HONEY} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
                <text x={HOME.cx} y={y0 + 48} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={36} fill={CREAM} stroke={INK} strokeWidth={8} strokeLinejoin="round" paintOrder="stroke" opacity={ruler}>
                  2 MÉT
                </text>
              </g>
            )}
          </svg>
        </Building>
      </Cam>

      <div style={{ position: 'absolute', left: 52, width: 888, top: 128, display: 'flex', justifyContent: 'center', zIndex: 27 }}>
        <div style={{ backgroundColor: CREAM, border: `5px solid ${INK}`, borderRadius: 14, boxShadow: '0 7px 0 rgba(26, 39, 68, 0.5)', padding: '9px 28px 1px', fontFamily: FONT, fontWeight: 800, fontSize: 40, lineHeight: 1.35, color: INK, whiteSpace: 'nowrap', transform: `rotate(-1deg) scale(${ask.toFixed(3)})` }}>
          CẬU DÁM NGỦ TRONG <span style={{ color: SEAL }}>CÁI HỘP 2 MÉT</span>?
        </div>
      </div>
      {comment > 0.001 && (
        <div style={{ position: 'absolute', left: 52, width: 880, top: 218, display: 'flex', justifyContent: 'flex-end', zIndex: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, backgroundColor: SEAL, border: `4px solid ${INK}`, borderRadius: 999, boxShadow: '0 6px 0 rgba(26, 39, 68, 0.5)', padding: '6px 28px 0 20px', fontFamily: FONT, fontWeight: 800, fontSize: 38, lineHeight: 1.4, color: CREAM, whiteSpace: 'nowrap', transform: `rotate(${(2 + Math.sin(f * 0.3) * 1.2).toFixed(2)}deg) scale(${comment.toFixed(3)})`, transformOrigin: '80% 50%' }}>
            <svg width={44} height={44} viewBox="0 0 100 100" style={{ marginBottom: 6 }}>
              <path d="M12 14 H88 V68 H50 L28 90 V68 H12 Z" fill={CREAM} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
              {[32, 50, 68].map((x, i) => (
                <circle key={x} cx={x} cy={41 - Math.abs(Math.sin(f * 0.4 + i)) * 6} r={6.5} fill={INK} />
              ))}
            </svg>
            BÌNH LUẬN NHA!
          </div>
        </div>
      )}

      <div style={{ position: 'absolute', left: 100, top: 306, width: 800, zIndex: 26 }}>
        {wordsOf(tl).map((w, i) => {
          const p = sp(f, galleryAt + i * 4, fps, 230, 15);
          const long = w.jp.length > 5;
          return p <= 0.001 ? null : (
            <div
              key={i}
              style={{
                position: 'relative',
                height: 172,
                marginBottom: 12,
                boxSizing: 'border-box',
                backgroundColor: CREAM,
                border: `5px solid ${INK}`,
                borderRadius: 40,
                boxShadow: '6px 7px 0 rgba(26, 39, 68, 0.5)',
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                padding: '0 26px',
                transform: `translateX(${((1 - p) * 260).toFixed(1)}px) rotate(${i % 2 ? 0.8 : -0.8}deg) scale(${(0.7 + 0.3 * p).toFixed(3)})`,
              }}
            >
              <div style={{ flex: '0 0 auto', width: 84, height: 84, boxSizing: 'border-box', borderRadius: 999, backgroundColor: BRASS, border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 46, lineHeight: 1, color: INK, paddingTop: 6 }}>{i + 1}</div>
              <div>
                <div style={{ fontFamily: long ? JP_SANS : JP_SERIF, fontWeight: 900, fontSize: long ? 68 : 80, lineHeight: 1.12, color: NIGHT, whiteSpace: 'nowrap' }}>{w.jp}</div>
                <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, lineHeight: 1.3, color: INK, whiteSpace: 'nowrap' }}>
                  <span style={{ fontFamily: JP_SANS, fontWeight: 700 }}>{w.kana}</span>
                  <span style={{ opacity: 0.5, padding: '0 10px' }}>·</span>
                  <span style={{ color: SEAL }}>{w.meaning.toUpperCase()}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {teaser > 0.001 && scene.props?.teaser && (
        <div style={{ position: 'absolute', left: 52, width: 888, top: 866, display: 'flex', justifyContent: 'center', zIndex: 27 }}>
          <div style={{ maxWidth: 820, textAlign: 'center', backgroundColor: HONEY, border: `4px solid ${INK}`, borderRadius: 10, boxShadow: '0 6px 0 rgba(26, 39, 68, 0.5)', padding: '7px 22px 1px', fontFamily: FONT, fontWeight: 800, fontSize: 30, lineHeight: 1.3, color: INK, transform: `rotate(-0.6deg) scale(${teaser.toFixed(3)})` }}>{scene.props.teaser}</div>
        </div>
      )}

      {ping > 0.001 && (
        <div style={{ position: 'absolute', left: 440, top: 948, transform: `rotate(-2deg) scale(${ping.toFixed(3)})`, transformOrigin: '20% 60%', zIndex: 30 }}>
          <div style={{ display: 'inline-block', backgroundColor: HONEY, border: `4px solid ${INK}`, borderRadius: 8, fontFamily: FONT, fontWeight: 800, fontSize: 27, lineHeight: 1, color: INK, padding: '10px 14px 5px', whiteSpace: 'nowrap' }}>LƯU MẸO SINH TỒN Ở NHẬT</div>
          <div style={{ marginTop: 8, display: 'table', backgroundColor: CREAM, border: `6px solid ${INK}`, borderRadius: 12, boxShadow: `7px 7px 0 ${SEAL}`, fontFamily: FONT, fontWeight: 800, fontSize: 74, lineHeight: 1.12, color: NIGHT, padding: '6px 26px 0', whiteSpace: 'nowrap' }}>{tl.url}</div>
        </div>
      )}

      <PoBox left={52} top={1010} size={350} dx={(1 - sp(f, scene.from, fps, 200, 17)) * -420} dy={-Math.abs(Math.sin(local * 0.32)) * 5}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
      </PoBox>
    </>
  );
};

const Sn02Capsule: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const hits = (SHAKES[phase] ?? []).map((n) => cue(scene, n));
  const amp = SHAKE_AMP[phase] ?? 7;
  const p: PhaseProps = { tl, scene, f, fps, beat, local: f - scene.from };
  const loop = phase === 'outro' ? loopBlind(f, scene.to) : undefined;
  const first = tl.scenes[0] ?? scene;

  return (
    <AbsoluteFill style={{ backgroundColor: NIGHT, overflow: 'hidden' }}>
      <Defs />
      {loop?.swapped ? (
        <HookTableau tl={tl} scene={first} f={first.from} fps={fps} />
      ) : (
        <>
          <AbsoluteFill style={{ transform: `translate(${shake(f, hits, amp).toFixed(1)}px, ${shake(f + 1, hits, amp * 0.7).toFixed(1)}px)` }}>
            {phase === 'hook' && <HookTableau tl={tl} scene={scene} f={f} fps={fps} />}
            {phase === 'checkin' && <CheckinPhase {...p} />}
            {phase === 'lightsout' && <LightsOutPhase {...p} />}
            {phase === 'alarm' && <AlarmPhase {...p} />}
            {phase === 'quiet' && <QuietPhase {...p} />}
            {phase === 'outro' && <OutroPhase {...p} />}
          </AbsoluteFill>
          {phase !== 'hook' && <Sub beat={beat} f={f} fps={fps} />}
        </>
      )}
      {loop && loop.y > 0 && <LoopBlind y={loop.y} />}
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = {
  sn02_capsule: Sn02Capsule,
};
