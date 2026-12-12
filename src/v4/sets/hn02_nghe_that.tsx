// Pure 2D Showa cassette-shop flat-lay for `hn02-nghe-that`: gouache table, ink-drawn SVG cassettes, VU needle and a pen-drawn waveform; Pô is the only character.
// Each level plays a tape to guess by ear, then the J-card flips and the textbook line is swallowed into the street version; the last frames rewind onto the cover so the video loops.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile } from 'remotion';
import { PoSprite, SetProps, beatAt, cue, shake, textOf } from '../kit';
import { FONT, HAND, JP_SANS, pop } from '../ui';

const TEAL = '#2A6F68';
const MUSTARD = '#D99B26';
const CORAL = '#C94A38';
const NAVY = '#1E3554';
const CREAM = '#FAF4E6';
const SUMI = '#211B17';
const TAPE = '#4B3024';
const TAPE_HI = '#8A6248';
const WINDOW = '#2C1E17';
const NOTE = '#F3D474';
const WOOD = '#A8733F';
const SHADE = 'rgba(33, 27, 23, 0.26)';
const HARD = `7px 8px 0 ${SHADE}`;
const BG = 'episodes/hn02-nghe-that/art/bg_cassette_table.png';
const INK_FX = 'url(#hn02-ink)';
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const EASE_OUT = { ...CLAMP, easing: Easing.out(Easing.cubic) };
const FILL = { width: '100%', height: '100%', left: 0, top: 0 } as const;
const LOOP = 14;

type TL = SetProps['tl'];
type SceneT = SetProps['scene'];
type BeatT = SceneT['beats'][number];
type PhaseProps = SetProps & { beat: BeatT; hide: number };
type CoverLine = { t: string; accent?: boolean };
type RealChar = { c: string; from?: number; fresh?: boolean };
type Level = {
  key: 'lv1' | 'lv2' | 'lv3';
  n: number;
  color: string;
  dark: boolean;
  grade: string;
  hint: string;
  book: string[];
  kanji?: string;
  drop: number[];
  hot: number[];
  real: RealChar[];
  romaji: string;
  meaning: string[];
  cutCue: string;
  poSide: 'L' | 'R';
  moras: number;
};
type Counter = { cur: string; prev: string; at: number };

const COVER: CoverLine[] = [{ t: 'TIẾNG NHẬT NGOÀI ĐỜI:' }, { t: 'CẬU NGHE ĐƯỢC CẤP MẤY?', accent: true }];
const LEVELS: Level[] = [
  {
    key: 'lv1',
    n: 1,
    color: MUSTARD,
    dark: false,
    grade: 'dễ',
    hint: 'CẤP 1',
    book: Array.from('ありがとうございます'),
    drop: [1, 2, 3, 4, 5, 7, 8],
    hot: [],
    real: [{ c: 'あ', from: 0 }, { c: 'ざ', from: 6 }, { c: 'っ', fresh: true }, { c: 'す', from: 9 }],
    romaji: 'azassu',
    meaning: ['CẢM ƠN', 'NHIỀU'],
    cutCue: 'lv1_swallow',
    poSide: 'L',
    moras: 4,
  },
  {
    key: 'lv2',
    n: 2,
    color: CORAL,
    dark: true,
    grade: 'vừa',
    hint: 'CẤP 2',
    book: Array.from('おつかれさまです'),
    kanji: 'お疲れ様です',
    drop: [4, 5, 6],
    hot: [],
    real: [{ c: 'お', from: 0 }, { c: 'つ', from: 1 }, { c: 'か', from: 2 }, { c: 'れ', from: 3 }, { c: 'っ', fresh: true }, { c: 'す', from: 7 }],
    romaji: 'otsukaressu',
    meaning: ['HÔM NAY', 'VẤT VẢ RỒI'],
    cutCue: 'lv2_cut',
    poSide: 'R',
    moras: 6,
  },
  {
    key: 'lv3',
    n: 3,
    color: NAVY,
    dark: true,
    grade: 'khó',
    hint: 'CẤP 3 (KHÓ)',
    book: Array.from('わかりません'),
    drop: [3, 4, 5],
    hot: [2],
    real: [{ c: 'わ', from: 0 }, { c: 'か', from: 1 }, { c: 'ん', from: 2, fresh: true }, { c: 'な', fresh: true }, { c: 'い', fresh: true }],
    romaji: 'wakannai',
    meaning: ['KHÔNG', 'BIẾT'],
    cutCue: 'lv3_swap',
    poSide: 'L',
    moras: 5,
  },
];
const STREET = LEVELS.map((l) => l.real.map((r) => r.c).join(''));
const BOOK = LEVELS.map((l) => l.kanji ?? l.book.join(''));
const STRIPE: Record<string, string> = { hook: MUSTARD, lv1: MUSTARD, lv2: CORAL, lv3: NAVY, note: TEAL, outro: NAVY };
const SHAKES: Record<string, string[]> = {
  hook: ['vu_red', 'tapes_pop'],
  lv1: ['lv1_insert', 'lv1_reveal', 'lv1_swallow'],
  lv2: ['lv2_insert', 'lv2_reveal', 'lv2_cut'],
  lv3: ['lv3_insert', 'lv3_tangle', 'lv3_reveal', 'lv3_swap', 'lv3_done'],
  note: ['note_stick', 'note_boss'],
  outro: ['langoo_ping'],
};
const BG_CAM: Record<string, [number, number, number]> = {
  lv1: [1.05, -10, 6],
  lv2: [1.05, 12, -8],
  lv3: [1.07, -6, 10],
  note: [1.06, 8, 4],
  outro: [1.05, 0, -6],
};
const TEETH = [0, 1, 2, 3, 4, 5];
const SCREWS: [number, number][] = [
  [32, 32],
  [688, 32],
  [32, 424],
  [688, 424],
];
const VU_TICKS = [-48, -34, -20, -6, 8, 20, 34, 48];
const DIAL_TICKS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const SHOCK_RAYS = [-2.4, -2.05, -1.72, -1.4, -1.08, -0.74];
const STICKER_ROT = [-2, 1.6, -1.2];
const HEAD_KEYS = [28, 30, 32, 34, 36, 38, 43, 46, 49, 52];
const HEAD_DY = [0, 0, -43, -61, -73, -81, -81, -76, -68, -13];
const SOUND_MARKS = [-2.75, -2.2, -1.9, -2.5, -2.05, -2.85, -2.35, -1.75];

const lerp = (p: number, a: number, b: number) => a + (b - a) * p;
const n1 = (v: number) => v.toFixed(1);
const sp = (f: number, at: number | undefined, fps: number, stiffness = 240, damping = 15) =>
  at === undefined || f < at ? 0 : spring({ frame: f - at, fps, config: { stiffness, damping } });
const bump = (f: number, at: number | undefined, len = 10) => (at === undefined || f < at || f > at + len ? 0 : Math.sin(((f - at) / len) * Math.PI));
const decay = (f: number, at: number | undefined, tau = 6) => (at === undefined || f < at ? 0 : Math.exp(-(f - at) / tau));
const span = (f: number, a: number, b: number) => Math.max(0, Math.min(f, b) - a);
const absFrame = (b: BeatT, v: number | undefined) => (v === undefined ? undefined : v < b.from ? b.from + v : v);
const emOf = (s: string) =>
  Array.from(s).reduce((n, c) => n + (c === ' ' ? 0.25 : /[.,:;!'|]/.test(c) ? 0.3 : /[MW]/.test(c) ? 0.86 : c === 'I' ? 0.32 : /[0-9?]/.test(c) ? 0.56 : 0.66), 0);

const jaWindow = (b: BeatT): [number, number] | undefined => {
  const a = absFrame(b, b.ja?.from);
  const z = absFrame(b, b.ja?.to);
  return a === undefined || z === undefined ? undefined : [a, Math.max(a + 2, z)];
};
const sayEnv = (b: BeatT, f: number) => {
  const local = f - b.from;
  let e = 0;
  for (const [mf] of b.say.marks) {
    const d = local - mf;
    if (d >= 0 && d < 16) e = Math.max(e, Math.exp(-d / 5));
  }
  return e;
};
const jaEnv = (b: BeatT, f: number, moras: number) => {
  const w = jaWindow(b);
  if (!w || f < w[0] || f > w[1] + 5) return 0;
  const p = (f - w[0]) / (w[1] - w[0]);
  const edge = Math.min(1, (f - w[0] + 1) / 2) * interpolate(f, [w[1], w[1] + 5], [1, 0], CLAMP);
  return (0.7 + 0.3 * Math.abs(Math.sin(p * Math.PI * moras))) * edge;
};
const levelOf = (scene: SceneT, f: number, moras: number) => {
  const b = beatAt(scene, f);
  const music = 0.1 + 0.05 * Math.sin(f * 0.42) + 0.03 * Math.sin(f * 1.13 + 1);
  return Math.min(1, Math.max(music + sayEnv(b, f) * 0.46, jaEnv(b, f, moras)));
};
const poIndex = (tl: TL, mood: string, k: number) => {
  const m = tl.moods[mood];
  const len = Math.max(1, m.b - m.a);
  const n = Math.floor((Math.max(0, k) / tl.fps) * 24) % (2 * len);
  return m.a + (n <= len ? n : 2 * len - n);
};

const InkDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: 'absolute' }}>
    <defs>
      <filter id="hn02-ink" x="-4%" y="-6%" width="108%" height="112%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={11} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={5} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  </svg>
);

const Backdrop: React.FC<{ scale: number; x: number; y: number; f: number }> = ({ scale, x, y, f }) => (
  <AbsoluteFill>
    <Img
      src={staticFile(BG)}
      style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${n1(x)}px, ${n1(y)}px) scale(${scale.toFixed(4)})`, transformOrigin: '50% 45%' }}
    />
    <div
      style={{
        position: 'absolute',
        left: -400,
        top: 0,
        width: 1880,
        height: 1920,
        background: 'linear-gradient(112deg, rgba(255, 222, 160, 0) 34%, rgba(255, 222, 160, 0.2) 46%, rgba(255, 222, 160, 0) 60%)',
        transform: `translateX(${n1(Math.sin(f * 0.012) * 160)}px)`,
        mixBlendMode: 'soft-light',
      }}
    />
  </AbsoluteFill>
);

const FitLine: React.FC<{ parts: { t: string; fill: string }[]; w: number; h: number; size: number; center?: boolean }> = ({ parts, w, h, size, center = false }) => {
  const est = emOf(parts.map((p) => p.t).join('')) * size;
  const fit = est > w * 0.94;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block', flex: 'none', overflow: 'visible' }}>
      <text
        x={center ? w / 2 : 0}
        y={h / 2}
        textAnchor={center ? 'middle' : 'start'}
        dominantBaseline="central"
        textLength={fit ? Math.min(w, est) : undefined}
        lengthAdjust={fit ? 'spacingAndGlyphs' : undefined}
        style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, whiteSpace: 'pre' }}
      >
        {parts.map((p, i) => (
          <tspan key={i} fill={p.fill}>
            {p.t}
          </tspan>
        ))}
      </text>
    </svg>
  );
};

const Washi: React.FC<{ w: number; h?: number; color?: string; style?: React.CSSProperties }> = ({ w, h = 40, color = MUSTARD, style }) => (
  <div
    style={{
      position: 'absolute',
      width: w,
      height: h,
      backgroundColor: color,
      backgroundImage: 'repeating-linear-gradient(90deg, rgba(250, 244, 230, 0.4) 0 6px, rgba(250, 244, 230, 0) 6px 16px)',
      clipPath: 'polygon(0 0, 3% 25%, 0 50%, 3% 75%, 0 100%, 100% 100%, 97% 75%, 100% 50%, 97% 25%, 100% 0)',
      opacity: 0.92,
      ...style,
    }}
  />
);

const InkCheck: React.FC<{ p: number; size: number; color?: string; style?: React.CSSProperties }> = ({ p, size, color = TEAL, style }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" style={{ flex: 'none', overflow: 'visible', ...style }}>
    <path d="M8 34 L25 50 L57 11" fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
  </svg>
);

const Cassette: React.FC<{ w: number; color: string; dark?: boolean; title: string; titleSize?: number; angle: number; pack: number; pencil?: number }> = ({
  w,
  color,
  dark = false,
  title,
  titleSize = 40,
  angle,
  pack,
  pencil = 0,
}) => {
  const cy = 204;
  const q = Math.max(0, Math.min(1, pack));
  const reel = (cx: number, r: number) => (
    <g key={cx}>
      <circle cx={cx} cy={cy} r={n1(r)} fill={TAPE} stroke={SUMI} strokeWidth={3} />
      <g transform={`rotate(${angle.toFixed(2)} ${cx} ${cy})`}>
        <path d={`M${n1(cx - r + 7)} ${cy} A${n1(r - 7)} ${n1(r - 7)} 0 0 1 ${cx} ${n1(cy - r + 7)}`} fill="none" stroke={TAPE_HI} strokeWidth={3} strokeLinecap="round" />
        <path d={`M${n1(cx + r - 7)} ${cy} A${n1(r - 7)} ${n1(r - 7)} 0 0 1 ${cx} ${n1(cy + r - 7)}`} fill="none" stroke={TAPE_HI} strokeWidth={3} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={25} fill={CREAM} stroke={SUMI} strokeWidth={4} />
        <circle cx={cx} cy={cy} r={13} fill={WINDOW} stroke={SUMI} strokeWidth={3} />
        {TEETH.map((i) => (
          <rect key={i} x={cx - 3.5} y={cy - 15} width={7} height={8} fill={CREAM} transform={`rotate(${i * 60} ${cx} ${cy})`} />
        ))}
      </g>
    </g>
  );
  return (
    <svg width={w} height={(w * 456) / 720} viewBox="0 0 720 456" style={{ display: 'block', overflow: 'visible' }}>
      <rect x={16} y={20} width={708} height={444} rx={28} fill={SHADE} />
      <g filter={INK_FX}>
        <rect x={6} y={6} width={708} height={444} rx={28} fill={color} stroke={SUMI} strokeWidth={8} />
        <path d="M150 450 L178 338 H542 L570 450" fill="rgba(33, 27, 23, 0.18)" stroke={SUMI} strokeWidth={6} strokeLinejoin="round" />
        <rect x={58} y={50} width={604} height={258} rx={14} fill={CREAM} stroke={SUMI} strokeWidth={5} />
      </g>
      <rect x={76} y={64} width={50} height={50} rx={7} fill={color} stroke={SUMI} strokeWidth={4} />
      <text x={101} y={90} textAnchor="middle" dominantBaseline="central" fill={dark ? CREAM : SUMI} style={{ fontFamily: FONT, fontWeight: 900, fontSize: 38 }}>
        A
      </text>
      <text x={142} y={104} fill={SUMI} style={{ fontFamily: HAND, fontWeight: 700, fontSize: titleSize }}>
        {title}
      </text>
      <line x1={142} y1={118} x2={644} y2={118} stroke={SUMI} strokeOpacity={0.4} strokeWidth={2.5} />
      <text x={114} y={198} textAnchor="middle" fill={SUMI} style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 20 }}>
        ノーマル
      </text>
      <text x={114} y={226} textAnchor="middle" fill={SUMI} style={{ fontFamily: FONT, fontWeight: 800, fontSize: 19 }}>
        TYPE I
      </text>
      <text x={606} y={204} textAnchor="middle" fill={SUMI} style={{ fontFamily: FONT, fontWeight: 900, fontSize: 34 }}>
        C-60
      </text>
      <text x={606} y={232} textAnchor="middle" fill={SUMI} style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 20 }}>
        60分
      </text>
      <rect x={170} y={140} width={380} height={128} rx={20} fill={WINDOW} stroke={SUMI} strokeWidth={6} />
      <line x1={204} y1={258} x2={516} y2={258} stroke={TAPE_HI} strokeWidth={3} strokeLinecap="round" />
      {reel(250, 30 + 26 * q)}
      {reel(470, 30 + 26 * (1 - q))}
      <rect x={336} y={186} width={48} height={36} rx={6} fill="rgba(250, 244, 230, 0.12)" stroke="rgba(250, 244, 230, 0.4)" strokeWidth={2} />
      <rect x={60.5} y={280} width={599} height={9} fill={color} />
      <rect x={60.5} y={293} width={599} height={6} fill={dark ? MUSTARD : NAVY} />
      <circle cx={236} cy={408} r={12} fill={SUMI} />
      <circle cx={484} cy={408} r={12} fill={SUMI} />
      <rect x={300} y={394} width={22} height={22} rx={4} fill={SUMI} fillOpacity={0.82} />
      <rect x={398} y={394} width={22} height={22} rx={4} fill={SUMI} fillOpacity={0.82} />
      <circle cx={360} cy={422} r={7} fill={SUMI} />
      {SCREWS.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r={9} fill={CREAM} stroke={SUMI} strokeWidth={3} />
          <line x1={x - 5} y1={y - 3} x2={x + 5} y2={y + 3} stroke={SUMI} strokeWidth={2.5} strokeLinecap="round" />
        </g>
      ))}
      {pencil > 0 && (
        <g transform={`rotate(${angle.toFixed(2)} 250 ${cy})`} opacity={pencil}>
          <rect x={241} y={cy - 196} width={18} height={164} fill={MUSTARD} stroke={SUMI} strokeWidth={4} />
          <rect x={241} y={cy - 216} width={18} height={22} rx={5} fill={CORAL} stroke={SUMI} strokeWidth={4} />
          <path d={`M241 ${cy - 32} L259 ${cy - 32} L250 ${cy - 4} Z`} fill={CREAM} stroke={SUMI} strokeWidth={3.5} strokeLinejoin="round" />
          <path d={`M246.5 ${cy - 14} L253.5 ${cy - 14} L250 ${cy - 4} Z`} fill={SUMI} />
        </g>
      )}
    </svg>
  );
};

const VuMeter: React.FC<{ w: number; h: number; level: number; f: number }> = ({ w, h, level, f }) => {
  const px = w / 2;
  const py = h * 1.14;
  const R = h * 0.94;
  const pt = (deg: number, r: number): [number, number] => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [px + Math.cos(a) * r, py + Math.sin(a) * r];
  };
  const arc = (a0: number, a1: number, r: number) => {
    const [x0, y0] = pt(a0, r);
    const [x1, y1] = pt(a1, r);
    return `M${n1(x0)} ${n1(y0)} A${n1(r)} ${n1(r)} 0 0 1 ${n1(x1)} ${n1(y1)}`;
  };
  const hot = level > 0.66;
  const deg = -48 + 96 * Math.max(0, Math.min(1.05, level)) + (hot ? Math.sin(f * 2.3) * 2.4 : Math.sin(f * 0.9) * 0.8);
  const [nx, ny] = pt(deg, R * 0.99);
  const sw = Math.max(2.5, h * 0.028);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${n1(w)} ${n1(h)}`} style={{ display: 'block', flex: 'none' }}>
      <rect x={0} y={0} width={w} height={h} rx={10} fill={CREAM} />
      <path d={arc(-48, 14, R)} fill="none" stroke={SUMI} strokeWidth={sw} />
      <path d={arc(14, 48, R - h * 0.035)} fill="none" stroke={CORAL} strokeWidth={h * 0.09} />
      {VU_TICKS.map((d) => {
        const [x0, y0] = pt(d, R);
        const [x1, y1] = pt(d, R - h * 0.11);
        return <line key={d} x1={n1(x0)} y1={n1(y0)} x2={n1(x1)} y2={n1(y1)} stroke={SUMI} strokeWidth={sw} strokeLinecap="round" />;
      })}
      <text x={w * 0.07} y={h * 0.9} fill={SUMI} style={{ fontFamily: FONT, fontWeight: 900, fontSize: h * 0.2 }}>
        VU
      </text>
      <circle cx={w * 0.9} cy={h * 0.82} r={h * 0.065} fill={hot ? CORAL : 'rgba(33, 27, 23, 0.16)'} stroke={SUMI} strokeWidth={2.5} />
      <line x1={px} y1={py} x2={n1(nx)} y2={n1(ny)} stroke={SUMI} strokeWidth={sw * 1.3} strokeLinecap="round" />
      <circle cx={px} cy={h * 1.02} r={h * 0.13} fill={SUMI} />
      <rect x={2.5} y={2.5} width={w - 5} height={h - 5} rx={10} fill="none" stroke={SUMI} strokeWidth={5} />
    </svg>
  );
};

const InkWave: React.FC<{ w: number; h: number; f: number; wave: (ff: number) => number; gain?: number; style?: React.CSSProperties }> = ({ w, h, f, wave, gain = 1, style }) => {
  const step = 7;
  const n = Math.max(2, Math.floor((w - 34) / step));
  let d = '';
  let lastY = h / 2;
  for (let i = 0; i <= n; i++) {
    const ff = f - (n - i) * 0.85;
    const k = ff / 0.85;
    const amp = Math.min(1, wave(ff) * gain) * h * 0.4;
    lastY = h / 2 + amp * (Math.sin(k * 0.8) * 0.62 + Math.sin(k * 1.9 + 1.3) * 0.3 + Math.sin(k * 0.31) * 0.08);
    d += `${i ? 'L' : 'M'}${n1(10 + i * step)} ${n1(lastY)}`;
  }
  const px = 10 + n * step;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${n1(w)} ${n1(h)}`} style={{ display: 'block', flex: 'none', ...style }}>
      <rect x={2.5} y={2.5} width={w - 5} height={h - 5} rx={10} fill={CREAM} stroke={SUMI} strokeWidth={5} />
      <line x1={10} y1={h / 2} x2={w - 10} y2={h / 2} stroke={SUMI} strokeOpacity={0.22} strokeWidth={2} strokeDasharray="6 8" />
      <path d={d} fill="none" stroke={SUMI} strokeWidth={h > 120 ? 5.5 : 4} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${n1(px + 3)} ${n1(lastY)} l12 -7 v14 z`} fill={CORAL} stroke={SUMI} strokeWidth={2.5} strokeLinejoin="round" />
    </svg>
  );
};

const DeckKey: React.FC<{ kind: 'play' | 'rew'; w: number; h: number; press: number }> = ({ kind, w, h, press }) => {
  const depth = h > 120 ? 9 : 6;
  const g = Math.min(w, h) * 0.36;
  return (
    <div style={{ position: 'relative', flex: 'none', width: w, height: h }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: depth, bottom: 0, backgroundColor: SUMI, borderRadius: 10 }} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: press * (depth - 1),
          height: h - depth,
          boxSizing: 'border-box',
          backgroundColor: kind === 'play' ? MUSTARD : CREAM,
          border: `4px solid ${SUMI}`,
          borderRadius: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
        }}
      >
        <svg width={g * 1.5} height={g} viewBox="0 0 30 20">
          <path d={kind === 'play' ? 'M9 2 L25 10 L9 18 Z' : 'M15 2 L3 10 L15 18 Z M28 2 L16 10 L28 18 Z'} fill={SUMI} />
        </svg>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: h > 120 ? 22 : 15, lineHeight: 1, color: SUMI, letterSpacing: 1 }}>{kind === 'play' ? 'PLAY' : 'REW'}</div>
      </div>
    </div>
  );
};

const Drum: React.FC<{ cur: string; prev: string; p: number; h: number }> = ({ cur, prev, p, h }) => {
  const face: React.CSSProperties = {
    position: 'absolute',
    left: 0,
    top: 0,
    width: '100%',
    height: '100%',
    textAlign: 'center',
    fontFamily: FONT,
    fontWeight: 900,
    fontSize: h * 0.78,
    lineHeight: `${n1(h * 1.02)}px`,
    color: SUMI,
  };
  return (
    <div style={{ position: 'relative', flex: 'none', width: 46, height: h, boxSizing: 'border-box', backgroundColor: CREAM, border: `4px solid ${SUMI}`, borderRadius: 8, overflow: 'hidden' }}>
      <div style={{ ...face, transform: `translateY(${n1(-p * 100)}%)` }}>{prev}</div>
      <div style={{ ...face, transform: `translateY(${n1((1 - p) * 100)}%)` }}>{cur}</div>
      <div style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', background: 'linear-gradient(180deg, rgba(33, 27, 23, 0.2) 0%, rgba(33, 27, 23, 0) 26%, rgba(33, 27, 23, 0) 74%, rgba(33, 27, 23, 0.2) 100%)' }} />
    </div>
  );
};

const DeckPanel: React.FC<{
  top: number;
  h: number;
  f: number;
  fps: number;
  level: number;
  wave: (ff: number) => number;
  gain?: number;
  play: number;
  rew: number;
  counter?: Counter;
  hide?: number;
  drop?: number;
}> = ({ top, h, f, fps, level, wave, gain = 1, play, rew, counter, hide = 0, drop = 1 }) => {
  const q = Math.max(0, Math.min(1.2, (h - 118) / 58));
  const pad = lerp(q, 8, 12);
  const gap = lerp(q, 10, 12);
  const ih = h - 12 - pad * 2;
  const iw = 888 - 12 - pad * 2;
  const cw = counter ? 208 : 0;
  const vw = lerp(q, 190, 270);
  const kw = lerp(q, 138, 160);
  const ww = iw - vw - kw - cw - gap * (counter ? 3 : 2);
  const dh = Math.min(74, ih - 16);
  return (
    <div
      style={{
        position: 'absolute',
        left: 52,
        top,
        width: 888,
        height: h,
        boxSizing: 'border-box',
        backgroundColor: NAVY,
        border: `6px solid ${SUMI}`,
        borderRadius: 20,
        boxShadow: HARD,
        padding: pad,
        display: 'flex',
        alignItems: 'center',
        gap,
        transform: `translateY(${n1(-hide * 190 - (1 - drop) * 300)}px)`,
        opacity: 1 - hide,
        zIndex: 20,
      }}
    >
      {counter && (
        <div style={{ flex: 'none', width: cw, height: ih, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 34, lineHeight: 1, color: CREAM, paddingTop: 6 }}>CẤP</div>
          <Drum cur={counter.cur} prev={counter.prev} p={Math.min(1, sp(f, counter.at, fps, 170, 18))} h={dh} />
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, lineHeight: 1, color: MUSTARD, paddingTop: 6 }}>/</div>
          <Drum cur="3" prev="3" p={1} h={dh} />
        </div>
      )}
      <VuMeter w={vw} h={ih} level={level} f={f} />
      <InkWave w={ww} h={ih} f={f} wave={wave} gain={gain} />
      <div style={{ flex: 'none', width: kw, height: ih, display: 'flex', gap: 8 }}>
        <DeckKey kind="rew" w={(kw - 8) / 2} h={ih} press={rew} />
        <DeckKey kind="play" w={(kw - 8) / 2} h={ih} press={play} />
      </div>
    </div>
  );
};

const Ribbon: React.FC<{ d: string; f: number; draw?: number; z?: number }> = ({ d, f, draw = 1, z = 30 }) =>
  draw <= 0.01 ? null : (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, zIndex: z, pointerEvents: 'none' }}>
      <path d={d} fill="none" stroke={SUMI} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      <path d={d} fill="none" stroke={TAPE} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      {draw > 0.98 && <path d={d} fill="none" stroke={TAPE_HI} strokeWidth={3} strokeLinecap="round" pathLength={1} strokeDasharray="0.05 0.08" strokeDashoffset={-f * 0.011} />}
    </svg>
  );

const PoBox: React.FC<{ left: number; top: number; size: number; dx?: number; dy?: number; rot?: number; children: React.ReactNode }> = ({ left, top, size, dx = 0, dy = 0, rot = 0, children }) => (
  <div
    style={{
      position: 'absolute',
      left,
      top,
      width: size,
      height: size,
      transform: `translate(${n1(dx)}px, ${n1(dy)}px) rotate(${rot.toFixed(2)}deg)`,
      transformOrigin: '50% 90%',
      filter: 'drop-shadow(6px 7px 0 rgba(33, 27, 23, 0.24))',
      zIndex: 32,
    }}
  >
    {children}
  </div>
);

const Headphones: React.FC<{ dy: number; buzz: number }> = ({ dy, buzz }) => (
  <svg viewBox="0 0 520 520" style={{ position: 'absolute', ...FILL, overflow: 'visible' }}>
    <g transform={`translate(0 ${n1(dy)})`}>
      <path d="M126 204 C110 28 418 28 402 204" fill="none" stroke={SUMI} strokeWidth={22} strokeLinecap="round" />
      <path d="M126 204 C110 28 418 28 402 204" fill="none" stroke={NAVY} strokeWidth={11} strokeLinecap="round" />
      {[126, 402].map((cx, i) => (
        <g key={cx} transform={`translate(${cx} 238) scale(${(1 + buzz * 0.07).toFixed(3)})`}>
          <rect x={-27} y={-46} width={54} height={92} rx={24} fill={MUSTARD} stroke={SUMI} strokeWidth={7} />
          <rect x={i === 0 ? 7 : -21} y={-30} width={14} height={60} rx={7} fill={CREAM} stroke={SUMI} strokeWidth={4} />
          <circle cx={i === 0 ? -8 : 8} cy={0} r={7} fill={SUMI} />
          <path d={i === 0 ? 'M-42 -22 Q-56 0 -42 22' : 'M42 -22 Q56 0 42 22'} fill="none" stroke={SUMI} strokeWidth={6} strokeLinecap="round" opacity={0.25 + buzz * 0.75} />
          <path d={i === 0 ? 'M-58 -34 Q-80 0 -58 34' : 'M58 -34 Q80 0 58 34'} fill="none" stroke={SUMI} strokeWidth={6} strokeLinecap="round" opacity={buzz} />
        </g>
      ))}
    </g>
  </svg>
);

const LevelSticker: React.FC<{ lv: Level; w: number; h: number; check?: number; dim?: boolean; style?: React.CSSProperties; children?: React.ReactNode }> = ({
  lv,
  w,
  h,
  check = 0,
  dim = false,
  style,
  children,
}) => (
  <div style={{ position: 'absolute', width: w, height: h, boxSizing: 'border-box', backgroundColor: CREAM, border: `5px solid ${SUMI}`, borderRadius: 12, boxShadow: HARD, display: 'flex', alignItems: 'center', ...style }}>
    <div
      style={{
        flex: 'none',
        width: h * 1.05,
        height: '100%',
        backgroundColor: lv.color,
        borderRight: `5px solid ${SUMI}`,
        borderRadius: '7px 0 0 7px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: dim ? 0.55 : 1,
      }}
    >
      <svg width={h * 0.8} height={h * 0.52} viewBox="0 0 86 56">
        <rect x={3} y={3} width={80} height={50} rx={8} fill={CREAM} stroke={SUMI} strokeWidth={5} />
        <circle cx={28} cy={28} r={9} fill={WINDOW} />
        <circle cx={58} cy={28} r={9} fill={WINDOW} />
        <circle cx={28} cy={28} r={3} fill={CREAM} />
        <circle cx={58} cy={28} r={3} fill={CREAM} />
      </svg>
    </div>
    <div style={{ marginLeft: 18, fontFamily: FONT, fontWeight: 900, fontSize: h * 0.52, lineHeight: 1, color: SUMI, whiteSpace: 'nowrap', paddingTop: h * 0.08, opacity: dim ? 0.5 : 1 }}>CẤP {lv.n}</div>
    {check <= 0 && (
      <div style={{ marginLeft: 14, fontFamily: HAND, fontWeight: 700, fontSize: h * 0.34, lineHeight: 1, color: lv.n === 3 ? CORAL : TEAL, whiteSpace: 'nowrap', transform: 'rotate(-4deg)', opacity: dim ? 0.5 : 1 }}>
        {lv.grade}
      </div>
    )}
    {check > 0 && <InkCheck p={check} size={h * 0.66} style={{ position: 'absolute', right: 16, top: h * 0.1 }} />}
    {children}
  </div>
);

const TapeCaption: React.FC<{ beat: BeatT; f: number; fps: number; hideAtZero: boolean; stripe: string }> = ({ beat, f, fps, hideAtZero, stripe }) => {
  const local = f - beat.from;
  if (hideAtZero && local < 4) return null;

  const full = textOf(beat);
  const chunks = beat.say.chunks ?? [[0, full.length, 0] as [number, number, number]];
  const [k0, k1] = chunks.filter((c) => c[2] <= local).at(-1) ?? chunks[0];
  const now = beat.say.marks.filter(([mf]) => mf <= local).at(-1)?.[1] ?? 1;
  const ends = [...full.matchAll(k1 - k0 > 30 ? /[.?!…,]\s/g : /[.?!…]\s/g)].map((m) => (m.index ?? 0) + 2);
  const c0 = Math.max(k0, ...ends.filter((e) => e < now), 0);
  const c1 = Math.min(k1, ...ends.filter((e) => e >= now && e > c0));
  const words = [...full.matchAll(/\S+/g)].filter((m) => {
    const at0 = m.index ?? 0;
    return at0 >= c0 && at0 < c1;
  });
  if (!words.length) return null;

  const phraseLen = full.slice(c0, c1).trim().length;
  const fontSize = phraseLen <= 18 ? 64 : phraseLen <= 28 ? 58 : phraseLen <= 40 ? 52 : 48;
  const segAt = (pos: number) => {
    let cur = 0;
    for (const s of beat.say.segs) if (pos < (cur += s.t.length)) return s;
    return undefined;
  };

  return (
    <div style={{ position: 'absolute', left: 52, right: 140, bottom: 385, zIndex: 45, pointerEvents: 'none' }}>
      <div
        style={{
          backgroundColor: CREAM,
          border: `5px solid ${SUMI}`,
          borderLeft: `16px solid ${stripe}`,
          borderRadius: 10,
          padding: '12px 20px 8px',
          boxShadow: HARD,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '2px 14px',
        }}
      >
        {words.map((m, i) => {
          const at0 = m.index ?? 0;
          const mark = beat.say.marks.find(([, ce]) => ce > at0);
          const at = beat.from + (mark ? mark[0] : 0);
          const spoken = f >= at;
          const p = spoken ? pop(f, at, fps, 380, 15) : 0;
          const seg = segAt(at0);
          return (
            <span
              key={i}
              style={{
                fontFamily: seg?.jp ? JP_SANS : FONT,
                fontWeight: 900,
                fontSize,
                lineHeight: 1.16,
                color: seg?.hl ? CORAL : SUMI,
                borderBottom: seg?.jp ? `6px solid ${CORAL}` : undefined,
                opacity: spoken ? 1 : 0.35,
                display: 'inline-block',
                transform: `scale(${spoken ? interpolate(p, [0, 1], [1.14, 1]) : 1})`,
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

const CoverLabel: React.FC<{ lines: CoverLine[]; kick: number }> = ({ lines, kick }) => {
  const head = lines[0]?.t ?? '';
  const words = (lines[1]?.t ?? '').split(' ');
  const tail = words.slice(-2).join(' ');
  const lead = words.slice(0, -2).join(' ');
  return (
    <div
      style={{
        position: 'absolute',
        left: 52,
        top: 120,
        width: 888,
        height: 228,
        boxSizing: 'border-box',
        backgroundColor: CREAM,
        border: `6px solid ${SUMI}`,
        borderRadius: 14,
        boxShadow: HARD,
        overflow: 'hidden',
        transform: `rotate(-0.6deg) scale(${(1 + kick * 0.03).toFixed(4)})`,
        zIndex: 38,
      }}
    >
      <div style={{ height: 72, boxSizing: 'border-box', backgroundColor: NAVY, borderBottom: `5px solid ${SUMI}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px 0 20px' }}>
        <FitLine parts={[{ t: head, fill: CREAM }]} w={624} h={66} size={52} />
        <div style={{ boxSizing: 'border-box', backgroundColor: MUSTARD, border: `4px solid ${SUMI}`, borderRadius: 8, padding: '6px 14px 2px', fontFamily: FONT, fontWeight: 900, fontSize: 28, lineHeight: 1.1, color: SUMI, whiteSpace: 'nowrap' }}>SIDE A</div>
      </div>
      <div
        style={{
          height: 130,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundImage: 'repeating-linear-gradient(0deg, rgba(33, 27, 23, 0) 0 41px, rgba(33, 27, 23, 0.1) 41px 43px)',
        }}
      >
        <FitLine
          parts={[
            { t: lead ? `${lead} ` : '', fill: SUMI },
            { t: tail, fill: CORAL },
          ]}
          w={844}
          h={118}
          size={68}
          center
        />
      </div>
      <div style={{ height: 14, display: 'flex' }}>
        <div style={{ flex: 1, backgroundColor: MUSTARD }} />
        <div style={{ flex: 1, backgroundColor: CORAL }} />
        <div style={{ flex: 1, backgroundColor: TEAL }} />
      </div>
    </div>
  );
};

const HookTableau: React.FC<{ tl: TL; scene: SceneT; t: number; fps: number; mood: string; poK: number }> = ({ tl, scene, t, fps, mood, poK }) => {
  const f = scene.from + t;
  const rel = (name: string, fallback: number) => (cue(scene, name) ?? scene.from + fallback) - scene.from;
  const playAt = rel('play_press', 1);
  const vuAt = rel('vu_red', 22);
  const popAt = rel('tapes_pop', 78);
  const lines: CoverLine[] = scene.props?.lines ?? COVER;

  const push = interpolate(t, [0, 60], [0, 1], EASE_OUT);
  const hit = decay(t, vuAt, 7);
  const live = interpolate(t, [0, 6], [0, 1], CLAMP);
  const nod = interpolate(t, [12, 18], [0, 1], CLAMP);
  const sway = Math.sin(t * 0.36) * 8 * Math.min(1, push * 6) * interpolate(t, [60, 90], [1, 0.4], CLAMP);
  const sun = t > 0 ? (t % 84) / 84 : 0;
  const wave = (ff: number) => {
    const tt = ff - scene.from;
    const hold = tt < vuAt ? 0 : interpolate(tt, [vuAt, vuAt + 3, vuAt + 44, vuAt + 72], [0.4, 1, 1, 0.3], CLAMP);
    const pump = tt > 0 ? Math.min(1, tt / 3) * Math.min(0.62, 0.3 + 0.3 * Math.abs(Math.sin(ff * 0.42)) + 0.06 * Math.sin(ff * 1.9)) : 0;
    return Math.max(levelOf(scene, ff, 4) + 0.12, pump, hold * (0.88 + 0.14 * Math.sin(ff * 1.7)));
  };
  const level = wave(f);
  const angle = t * 23 + Math.max(0, t - playAt) * 5;
  const amp = 8 + live * 16 + hit * 26;
  const a1 = Math.sin(t * 0.21) * amp + live * Math.sin(t * 0.42) * 10;
  const a2 = Math.sin(t * 0.17 + 2) * amp * 0.6;
  const a3 = Math.cos(t * 0.19) * amp * 0.5;
  const a4 = Math.sin(t * 0.25 + 1) * amp + live * Math.sin(t * 0.42 + 1.6) * 8;
  const back = `M470 1006 C380 ${n1(1050 + a3)} ${n1(150 + a1)} 960 ${n1(96 + a2)} 1090 C${n1(78 + a2 * 0.4)} 1210 110 ${n1(1336 + a3 * 0.6)} 290 1332 C420 1328 ${n1(548 + a4 * 0.5)} 1296 540 1190`;
  const front = `M540 1190 C548 ${n1(1118 + a4 * 0.4)} 498 1104 452 1150 C408 1196 ${n1(332 + a1 * 0.3)} 1262 240 1250 c-30 -6 -40 22 -18 30`;
  const tracked = mood === 'shock' && tl.moods[mood].emotion === '03_wake_up_hook';
  const headDy = tracked ? interpolate(poIndex(tl, mood, poK), HEAD_KEYS, HEAD_DY, CLAMP) : 0;

  return (
    <>
      <Backdrop scale={1 + 0.15 * push} x={sway} y={-36 * push} f={f} />
      {t > 0 && (
        <div
          style={{
            position: 'absolute',
            left: -1040,
            top: 0,
            width: 700,
            height: 1920,
            background: 'linear-gradient(90deg, rgba(255, 214, 150, 0) 0%, rgba(255, 214, 150, 0.13) 50%, rgba(255, 214, 150, 0) 100%)',
            transform: `translateX(${n1(sun * 2400)}px) skewX(-14deg)`,
          }}
        />
      )}
      <AbsoluteFill style={{ transform: `scale(${(0.97 + 0.03 * push).toFixed(4)})`, transformOrigin: '496px 820px' }}>
        <CoverLabel lines={lines} kick={hit} />
        <DeckPanel top={366} h={184} f={f} fps={fps} level={level} wave={wave} gain={1.1} play={t >= playAt ? 1 : 0} rew={0} />

        <div
          style={{
            position: 'absolute',
            left: 180,
            top: 572 + Math.sin(t * 0.16 + 1) * 5,
            width: 700,
            transform: `translateY(${n1(live * Math.sin(t * 0.42) * 9)}px) rotate(${(-3 + Math.sin(t * 0.11) * 1.3 + live * Math.sin(t * 0.42 + 0.8) * 1.8).toFixed(2)}deg) scale(${(1 + hit * 0.05).toFixed(4)})`,
            transformOrigin: '50% 50%',
            zIndex: 24,
          }}
        >
          <Cassette w={700} color={CREAM} title="BĂNG NGHE THẬT · 3 CẤP" titleSize={35} angle={angle} pack={0.72 - Math.max(0, t) * 0.0025} />
        </div>

        <Ribbon d={back} f={f} z={28} />
        {hit > 0.04 && (
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, zIndex: 31, pointerEvents: 'none' }}>
            {SHOCK_RAYS.map((a, i) => {
              const r0 = 206 + (1 - hit) * 36;
              const r1 = r0 + 24 + hit * 40;
              return (
                <line
                  key={i}
                  x1={n1(292 + Math.cos(a) * r0)}
                  y1={n1(1070 + Math.sin(a) * r0 * 0.9)}
                  x2={n1(292 + Math.cos(a) * r1)}
                  y2={n1(1070 + Math.sin(a) * r1 * 0.9)}
                  stroke={SUMI}
                  strokeWidth={8}
                  strokeLinecap="round"
                  opacity={Math.min(1, hit * 2)}
                />
              );
            })}
          </svg>
        )}
        <PoBox left={52} top={880} size={480}>
          <PoSprite tl={tl} mood={mood} k={poK} style={FILL} />
          {tracked && <Headphones dy={headDy} buzz={Math.min(1, level)} />}
        </PoBox>
        {t > 0 && (
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, zIndex: 33, pointerEvents: 'none' }}>
            {SOUND_MARKS.map((a, i) => {
              const at = 1 + i * 3.5;
              if (t < at) return null;
              const p = ((t - at) % 28) / 28;
              const right = i % 2 === 1;
              const dx = Math.cos(a) * (right ? -1 : 1);
              const dy = Math.sin(a);
              const r = 44 + p * 150;
              const x = (right ? 423 : 168) + dx * r;
              const y = 1100 + headDy * 0.92 + dy * r * 0.9;
              const o = Math.min(1, p * 6) * Math.min(1, (1 - p) * 2.5);
              const s = (0.8 + p * 0.5).toFixed(3);
              return (i >> 1) % 2 === 0 ? (
                <path
                  key={i}
                  d="M0 -18 Q16 0 0 18"
                  fill="none"
                  stroke={SUMI}
                  strokeWidth={6}
                  strokeLinecap="round"
                  opacity={o}
                  transform={`translate(${n1(x)} ${n1(y)}) rotate(${((Math.atan2(dy, dx) * 180) / Math.PI).toFixed(1)}) scale(${s})`}
                />
              ) : (
                <g key={i} opacity={o} transform={`translate(${n1(x)} ${n1(y)}) rotate(${(Math.sin(t * 0.3 + i) * 12).toFixed(1)}) scale(${s})`}>
                  <ellipse cx={0} cy={0} rx={9} ry={7} fill={SUMI} transform="rotate(-20)" />
                  <path d="M8 -2 V-34 q14 4 12 18" fill="none" stroke={SUMI} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
                </g>
              );
            })}
          </svg>
        )}
        <Ribbon d={front} f={f} z={34} />

        {LEVELS.map((lv, i) => {
          const b = bump(t, popAt + i * 3, 12);
          const rattle = i === 2 && t >= popAt ? Math.sin((t - popAt) * 2.7) * 9 * Math.exp(-(t - popAt) / 18) : 0;
          return (
            <LevelSticker
              key={lv.key}
              lv={lv}
              w={392}
              h={92}
              style={{
                left: 548,
                top: 1040 + i * 104,
                transform: `translateY(${n1(-nod * Math.abs(Math.sin((t - 12) * 0.21 - i * 0.9)) * 12)}px) rotate(${(STICKER_ROT[i] + Math.sin(t * 0.09 + i) * 0.6 + nod * Math.sin(t * 0.42 - i * 1.2) * 1.5 + rattle * 0.25).toFixed(2)}deg) scale(${(1 + b * 0.13).toFixed(4)})`,
                zIndex: 36,
              }}
            >
              {i === 2 && <Washi w={122} h={38} style={{ right: 14, top: 22, transform: `rotate(${(-17 + rattle).toFixed(2)}deg) translateX(${n1(rattle * 0.8)}px)` }} />}
            </LevelSticker>
          );
        })}
      </AbsoluteFill>
    </>
  );
};

const TimerDial: React.FC<{ size: number; p: number; secs: number; color: string; tick: number }> = ({ size, p, secs, color, tick }) => (
  <svg width={size} height={size} viewBox="0 0 260 260" style={{ display: 'block', overflow: 'visible', transform: `rotate(${(tick * 5).toFixed(2)}deg)` }}>
    <circle cx={138} cy={144} r={108} fill={SHADE} />
    <rect x={116} y={6} width={28} height={28} rx={6} fill={SUMI} />
    <circle cx={130} cy={136} r={108} fill={CREAM} stroke={SUMI} strokeWidth={8} />
    {DIAL_TICKS.map((i) => (
      <line key={i} x1={130} y1={40} x2={130} y2={i % 3 ? 50 : 56} stroke={SUMI} strokeWidth={i % 3 ? 4 : 6} strokeLinecap="round" transform={`rotate(${i * 30} 130 136)`} />
    ))}
    <circle cx={130} cy={136} r={70} fill="none" stroke="rgba(33, 27, 23, 0.12)" strokeWidth={14} />
    <circle
      cx={130}
      cy={136}
      r={70}
      fill="none"
      stroke={color}
      strokeWidth={14}
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - Math.max(0, Math.min(1, p))}
      transform="rotate(-90 130 136)"
    />
    <text x={130} y={140} textAnchor="middle" dominantBaseline="central" fill={SUMI} style={{ fontFamily: FONT, fontWeight: 900, fontSize: 96 }}>
      {secs}
    </text>
  </svg>
);

const JCard: React.FC<{ lv: Level; f: number; fps: number; top: number; flip: number; rewindAt: number; cutAt: number; ja?: [number, number] }> = ({
  lv,
  f,
  fps,
  top,
  flip,
  rewindAt,
  cutAt,
  ja,
}) => {
  const W = 876;
  const n = lv.book.length;
  const fA = Math.min(84, Math.floor(820 / n) - 8);
  const cellA = fA + 8;
  const ax0 = (W - n * cellA) / 2;
  const fB = 100;
  const cellB = 112;
  const bx0 = (W - lv.real.length * cellB) / 2;
  const rew = interpolate(f, [rewindAt, rewindAt + 14], [0, 1], EASE_OUT);
  const cut = f >= cutAt;
  const tag: React.CSSProperties = {
    position: 'absolute',
    left: 20,
    boxSizing: 'border-box',
    height: 44,
    border: `4px solid ${SUMI}`,
    borderRadius: 8,
    padding: '0 14px',
    fontFamily: FONT,
    fontWeight: 900,
    fontSize: 28,
    lineHeight: '42px',
    color: CREAM,
    whiteSpace: 'nowrap',
  };
  return (
    <div
      style={{
        position: 'absolute',
        left: 52,
        top,
        width: 888,
        height: 410,
        boxSizing: 'border-box',
        backgroundColor: CREAM,
        backgroundImage: 'repeating-linear-gradient(0deg, rgba(33, 27, 23, 0) 0 48px, rgba(33, 27, 23, 0.07) 48px 50px)',
        border: `6px solid ${SUMI}`,
        borderRadius: 14,
        boxShadow: HARD,
        overflow: 'hidden',
        transform: `scaleY(${Math.max(0.02, flip).toFixed(4)})`,
        transformOrigin: '50% 0%',
        opacity: flip > 0 ? 1 : 0,
        zIndex: 25,
      }}
    >
      <div style={{ ...tag, top: 10, backgroundColor: NAVY }}>TRONG SÁCH</div>
      {lv.kanji && <div style={{ position: 'absolute', left: 232, top: 8, fontFamily: JP_SANS, fontWeight: 900, fontSize: 38, lineHeight: '48px', color: SUMI, whiteSpace: 'nowrap' }}>{lv.kanji}</div>}
      {f >= rewindAt && (
        <div style={{ position: 'absolute', right: 20, top: 12, display: 'flex', alignItems: 'center', gap: 8, opacity: f < rewindAt + 30 ? 0.55 + 0.45 * Math.abs(Math.sin(f * 0.6)) : 1 }}>
          <svg width={42} height={28} viewBox="0 0 30 20">
            <path d="M15 2 L3 10 L15 18 Z M28 2 L16 10 L28 18 Z" fill={TEAL} />
          </svg>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 26, lineHeight: '40px', color: TEAL, whiteSpace: 'nowrap' }}>TUA LẠI ĐỦ CÂU</div>
        </div>
      )}
      {lv.book.map((c, i) => {
        const ord = lv.drop.indexOf(i);
        const hot = lv.hot.includes(i);
        const sing = ja ? bump(f, ja[0] + (i / n) * (ja[1] - ja[0]), 9) : 0;
        const back = bump(f, rewindAt + (n - 1 - i) * 1.2, 9);
        const sq = ord < 0 ? 0 : interpolate(f, [cutAt + ord * 1.5, cutAt + ord * 1.5 + 6], [0, 1], CLAMP);
        const ring = hot ? sp(f, cutAt, fps, 300, 11) : 0;
        const lift = sing * 14 + back * 9 + (ord < 0 && !hot ? bump(f, cutAt, 10) * 8 : 0);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: ax0 + i * cellA,
              top: 58,
              width: cellA,
              height: 108,
              textAlign: 'center',
              fontFamily: JP_SANS,
              fontWeight: 900,
              fontSize: fA,
              lineHeight: '108px',
              color: hot && cut ? CORAL : SUMI,
              opacity: 1 - sq * 0.52,
              transform: `translateY(${n1(-lift)}px) scale(${(1 + sing * 0.14 - sq * 0.22 + ring * 0.12).toFixed(3)}, ${(1 + sing * 0.14 - sq * 0.08 + ring * 0.12).toFixed(3)})`,
            }}
          >
            {c}
            {ord >= 0 && <div style={{ position: 'absolute', left: -6, right: -6, top: 50, height: 9, backgroundColor: CORAL, transform: `rotate(-3deg) scaleX(${sq.toFixed(3)})`, transformOrigin: '0% 50%' }} />}
            {hot && ring > 0 && (
              <div style={{ position: 'absolute', left: (cellA - 104) / 2, top: 2, width: 104, height: 104, boxSizing: 'border-box', border: `6px solid ${CORAL}`, borderRadius: '50%', transform: `scale(${ring.toFixed(3)}) rotate(-8deg)` }} />
            )}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: ax0, top: 164, width: n * cellA, height: 7, borderRadius: 4, backgroundColor: TAPE, transform: `scaleX(${rew.toFixed(3)})`, transformOrigin: '100% 50%' }} />
      <div style={{ position: 'absolute', left: 0, top: 176, width: '100%', height: 14, boxSizing: 'border-box', backgroundColor: lv.color, borderTop: `3px solid ${SUMI}`, borderBottom: `3px solid ${SUMI}` }} />

      <div style={{ ...tag, top: 200, backgroundColor: CORAL }}>NGOÀI ĐỜI</div>
      {f >= cutAt + 10 && (
        <div style={{ position: 'absolute', right: 20, top: 200, display: 'flex', alignItems: 'baseline', gap: 12, transform: `scale(${sp(f, cutAt + 10, fps, 280, 15).toFixed(3)})`, transformOrigin: '100% 50%' }}>
          <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 32, lineHeight: '44px', color: TEAL, whiteSpace: 'nowrap' }}>{lv.romaji}</span>
          <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 28, lineHeight: '44px', color: SUMI, whiteSpace: 'nowrap' }}>· {lv.meaning.join(' ')}</span>
        </div>
      )}
      {lv.real.map((r, j) => {
        const at = cutAt + 3 + j * 2;
        const p = sp(f, at, fps, 190, 16);
        const src = r.from;
        const dx = src === undefined ? 0 : (ax0 + (src + 0.5) * cellA - (bx0 + (j + 0.5) * cellB)) * (1 - p);
        const dy = src === undefined ? 0 : -204 * (1 - p);
        const sc = src === undefined ? interpolate(p, [0, 1], [0.2, 1]) : lerp(p, fA / fB, 1);
        return (
          <React.Fragment key={j}>
            <div
              style={{
                position: 'absolute',
                left: bx0 + j * cellB + 6,
                top: 254,
                width: cellB - 12,
                height: 124,
                boxSizing: 'border-box',
                border: `4px dashed rgba(33, 27, 23, ${cut ? 0.14 : 0.42})`,
                borderRadius: 12,
                textAlign: 'center',
                fontFamily: HAND,
                fontWeight: 700,
                fontSize: 64,
                lineHeight: '116px',
                color: 'rgba(33, 27, 23, 0.26)',
              }}
            >
              {f < at ? '?' : ''}
            </div>
            {f >= at && (
              <div
                style={{
                  position: 'absolute',
                  left: bx0 + j * cellB,
                  top: 250,
                  width: cellB,
                  height: 132,
                  textAlign: 'center',
                  fontFamily: JP_SANS,
                  fontWeight: 900,
                  fontSize: fB,
                  lineHeight: '132px',
                  color: r.fresh ? CORAL : SUMI,
                  transform: `translate(${n1(dx)}px, ${n1(dy)}px) scale(${sc.toFixed(3)})`,
                }}
              >
                {r.c}
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

const Rack: React.FC<{ left: number; f: number; fps: number; at: number; current: number; checkAt?: number }> = ({ left, f, fps, at, current, checkAt }) => (
  <>
    {LEVELS.map((lv, i) => {
      const p = sp(f, at + i * 3, fps, 240, 16);
      const now = lv.n === current;
      const check = lv.n < current ? 1 : now && checkAt !== undefined ? interpolate(f, [checkAt, checkAt + 8], [0, 1], CLAMP) : 0;
      return (
        <LevelSticker
          key={lv.key}
          lv={lv}
          w={432}
          h={92}
          check={check}
          dim={lv.n > current}
          style={{
            left,
            top: 1012 + i * 106,
            opacity: p > 0 ? 1 : 0,
            transform: `rotate(${STICKER_ROT[i].toFixed(1)}deg) scale(${(p * (1 + (now ? bump(f, checkAt, 10) * 0.1 : 0))).toFixed(4)})`,
            zIndex: 26,
          }}
        />
      );
    })}
  </>
);

const LevelPhase: React.FC<PhaseProps & { lv: Level }> = ({ tl, scene, f, fps, beat, hide, lv }) => {
  const k = lv.key;
  const play = scene.beats[0];
  const ans = scene.beats[1] ?? play;
  const insertAt = cue(scene, `${k}_insert`) ?? scene.from;
  const tangleAt = cue(scene, `${k}_tangle`);
  const spinAt = cue(scene, `${k}_spin`) ?? tangleAt ?? scene.from + 40;
  const revealAt = cue(scene, `${k}_reveal`) ?? ans.from;
  const jaP = jaWindow(play);
  const jaA = ans === play ? undefined : jaWindow(ans);
  const rewindAt = cue(scene, `${k}_rewind`) ?? (jaA ? jaA[0] - 22 : revealAt + 30);
  const cutAt = cue(scene, lv.cutCue) ?? revealAt + 100;
  const doneAt = cue(scene, `${k}_done`);

  const inP = sp(f, insertAt, fps, 190, 17);
  const rv = sp(f, revealAt, fps, 210, 20);
  const grow = k === 'lv1' ? 1 : sp(f, scene.from, fps, 200, 20);
  const outA = interpolate(f, [revealAt, revealAt + 5], [1, 0], CLAMP);
  const jaOn = !!jaP && f >= jaP[0] && f <= jaP[1];
  const wave = (ff: number) => Math.min(1, levelOf(scene, ff, lv.moras) * (k === 'lv3' ? 1.15 : 1));
  const angle =
    f * 4 +
    span(f, spinAt, revealAt) * 9 +
    (jaP ? span(f, jaP[0], jaP[1]) * 6 : 0) -
    span(f, rewindAt, rewindAt + 30) * 26 +
    (jaA ? span(f, jaA[0], jaA[1]) * 9 : 0) -
    (tangleAt !== undefined ? span(f, revealAt, revealAt + 32) * 18 : 0);
  const pack = f < rewindAt ? interpolate(f, [scene.from, Math.max(scene.from + 1, revealAt)], [0.15, 0.55], CLAMP) : interpolate(f, [rewindAt, rewindAt + 30], [0.55, 0.15], CLAMP);
  const playKey = (f >= spinAt && f < revealAt) || (!!jaA && f >= jaA[0] && f <= jaA[1]) ? 1 : 0;
  const rewKey = (f >= rewindAt && f < rewindAt + 30) || (tangleAt !== undefined && f >= revealAt && f < revealAt + 32) ? 1 : 0;
  const tangle = tangleAt === undefined ? 0 : Math.min(1, sp(f, tangleAt, fps, 130, 13)) * (1 - interpolate(f, [revealAt, revealAt + 9], [0, 1], CLAMP));
  const wa = Math.sin(f * 0.5) * 5;
  const wb = Math.cos(f * 0.37) * 4;

  const left = lv.poSide === 'L';
  const size = lerp(rv, 440, 410);
  const colL = left ? 508 : 52;
  const enter = sp(f, scene.from, fps, 180, 16);
  const tagIn = sp(f, insertAt + 7, fps, 260, 15);
  const secs = Math.max(0, Math.ceil((revealAt - f) / fps));
  const status = jaOn ? `ĐANG PHÁT${'.'.repeat(1 + (Math.floor(f / 5) % 3))}` : jaP && f > jaP[1] ? 'CẬU ĐOÁN LÀ GÌ?' : f >= spinAt ? 'NGHE THẬT KỸ NHA!' : 'CHUẨN BỊ NGHE...';
  const ms = Math.min(72, Math.floor(440 / (Math.max(...lv.meaning.map((m) => m.length)) * 0.66)));
  const mean = sp(f, revealAt + 2, fps, 260, 14);
  const stamp = sp(f, doneAt, fps, 300, 14);
  const label = f < cutAt + 14 ? '? ? ?' : lv.real.map((r) => r.c).join('');

  return (
    <>
      <DeckPanel
        top={122}
        h={118 + 58 * grow * (1 - Math.min(1, rv))}
        f={f}
        fps={fps}
        level={wave(f)}
        wave={wave}
        play={playKey}
        rew={rewKey}
        counter={{ cur: String(lv.n), prev: lv.n === 1 ? '?' : String(lv.n - 1), at: scene.from + 4 }}
        hide={hide}
        drop={k === 'lv1' ? sp(f, scene.from, fps, 200, 19) : 1}
      />

      {outA > 0 && (
        <div style={{ position: 'absolute', left: 150, top: 304, width: 692, height: 446, boxSizing: 'border-box', backgroundColor: 'rgba(33, 27, 23, 0.3)', border: '5px dashed rgba(250, 244, 230, 0.5)', borderRadius: 36, opacity: outA }} />
      )}

      <div
        style={{
          position: 'absolute',
          left: lerp(rv, 166, 56) + (1 - inP) * 1000,
          top: lerp(rv, 318, 274),
          transform: `rotate(${(lerp(rv, -2, -4) + (1 - inP) * 10 + Math.sin(f * 0.09) * 0.7 + tangle * Math.sin(f * 1.3) * 1.2).toFixed(2)}deg)`,
          transformOrigin: '50% 50%',
          zIndex: 24,
        }}
      >
        <Cassette
          w={lerp(rv, 660, 372)}
          color={lv.color}
          dark={lv.dark}
          title={`CẤP ${lv.n} · ${label}`}
          angle={angle}
          pack={pack}
          pencil={tangleAt === undefined ? 0 : interpolate(f, [revealAt, revealAt + 4, revealAt + 30, revealAt + 36], [0, 1, 1, 0], CLAMP)}
        />
      </div>

      {tangle > 0 && (
        <>
          <Ribbon d={`M440 730 C350 ${n1(770 + wa)} 220 766 138 722 C${n1(74 + wb)} 686 78 598 140 580 C198 564 210 636 158 656`} f={f} draw={tangle} z={25} />
          <Ribbon d={`M556 730 C646 ${n1(768 - wa)} 776 766 856 722 C${n1(918 - wb)} 686 914 598 854 580 C796 564 784 636 838 656`} f={f} draw={tangle} z={25} />
        </>
      )}

      {outA > 0 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: 52,
              top: 756,
              width: 888,
              height: 108,
              boxSizing: 'border-box',
              backgroundColor: CREAM,
              border: `6px solid ${SUMI}`,
              borderRadius: 14,
              boxShadow: HARD,
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              padding: '0 20px',
              transform: `rotate(0.8deg) scale(${tagIn.toFixed(4)}, ${(tagIn * outA).toFixed(4)})`,
              zIndex: 27,
            }}
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  flex: 'none',
                  width: 70,
                  height: 78,
                  boxSizing: 'border-box',
                  backgroundColor: lv.color,
                  border: `5px solid ${SUMI}`,
                  borderRadius: 10,
                  textAlign: 'center',
                  fontFamily: FONT,
                  fontWeight: 900,
                  fontSize: 60,
                  lineHeight: '74px',
                  color: lv.dark ? CREAM : SUMI,
                  transform: `translateY(${n1(jaOn ? -Math.abs(Math.sin(f * 0.55 + i * 0.9)) * 14 : Math.sin(f * 0.12 + i) * 3)}px) rotate(${(Math.sin(f * 0.2 + i * 2) * (jaOn ? 6 : 2)).toFixed(2)}deg)`,
                }}
              >
                ?
              </div>
            ))}
            <div style={{ flex: 'none', width: 8, height: 56, borderRadius: 4, backgroundColor: SUMI }} />
            <div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, lineHeight: 1.05, color: SUMI, whiteSpace: 'nowrap' }}>{lv.hint}</div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 32, lineHeight: 1.1, color: jaOn ? CORAL : TEAL, whiteSpace: 'nowrap' }}>{status}</div>
            </div>
          </div>

          <div style={{ position: 'absolute', left: colL, top: 925, width: 432, opacity: outA, transform: `scale(${(Math.min(1, enter) * (0.9 + 0.1 * outA)).toFixed(4)})`, transformOrigin: '50% 30%', zIndex: 26 }}>
            <InkWave w={432} h={150} f={f} wave={wave} gain={k === 'lv3' ? 1.5 : 1.25} style={{ filter: `drop-shadow(${HARD})` }} />
            <div style={{ position: 'absolute', left: 0, top: 166 }}>
              <TimerDial size={236} p={interpolate(f, [play.from, Math.max(play.from + 1, revealAt)], [0, 1], CLAMP)} secs={secs} color={lv.color} tick={decay(f, revealAt - secs * fps, 3) * Math.sin(f * 2)} />
            </div>
            <div
              style={{
                position: 'absolute',
                left: 252,
                top: 204,
                width: 180,
                boxSizing: 'border-box',
                backgroundColor: CREAM,
                border: `5px solid ${SUMI}`,
                borderRadius: 12,
                boxShadow: HARD,
                padding: '12px 0 8px',
                textAlign: 'center',
                transform: `rotate(${(3 + Math.sin(f * 0.14) * 1.5).toFixed(2)}deg)`,
              }}
            >
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, lineHeight: 1, color: CORAL }}>ĐOÁN</div>
              <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 28, lineHeight: 1.25, color: SUMI }}>trước khi</div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, lineHeight: 1, color: SUMI }}>LẬT!</div>
            </div>
          </div>
        </>
      )}

      {f >= revealAt && (
        <>
          <div
            style={{
              position: 'absolute',
              left: 452,
              top: 276,
              width: 488,
              height: 228,
              boxSizing: 'border-box',
              backgroundColor: CREAM,
              border: `6px solid ${SUMI}`,
              borderRadius: 14,
              boxShadow: HARD,
              overflow: 'hidden',
              opacity: mean > 0 ? 1 : 0,
              transform: `rotate(${lerp(Math.min(1, mean), 9, 1.2).toFixed(2)}deg) scale(${mean.toFixed(4)})`,
              zIndex: 25,
            }}
          >
            <div style={{ height: 57, boxSizing: 'border-box', backgroundColor: lv.color, borderBottom: `5px solid ${SUMI}`, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 32, lineHeight: '56px', letterSpacing: 1, color: lv.dark ? CREAM : SUMI }}>
              ĐÁP ÁN · CẤP {lv.n}
            </div>
            <div style={{ position: 'relative', height: 159, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              {lv.meaning.map((m) => (
                <div key={m} style={{ fontFamily: FONT, fontWeight: 900, fontSize: ms, lineHeight: 1.06, color: SUMI, whiteSpace: 'nowrap' }}>
                  {m}
                </div>
              ))}
              <svg width={400} height={16} viewBox="0 0 400 16" style={{ position: 'absolute', left: 38, bottom: 3 }}>
                <path d="M6 10 C90 2 180 14 260 7 S360 4 394 9" fill="none" stroke={CORAL} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - interpolate(f, [revealAt + 8, revealAt + 18], [0, 1], CLAMP)} />
              </svg>
            </div>
          </div>

          <JCard lv={lv} f={f} fps={fps} top={526} flip={sp(f, revealAt + 4, fps, 230, 16)} rewindAt={rewindAt} cutAt={cutAt} ja={jaA} />
          <Rack left={colL} f={f} fps={fps} at={revealAt + 8} current={lv.n} checkAt={cutAt + 12} />

          {stamp > 0 && (
            <div
              style={{
                position: 'absolute',
                left: colL + 8,
                top: 1100,
                width: 416,
                height: 120,
                boxSizing: 'border-box',
                backgroundColor: CREAM,
                border: `8px solid ${CORAL}`,
                borderRadius: 18,
                boxShadow: HARD,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 14,
                transform: `rotate(-8deg) scale(${lerp(Math.min(1.1, stamp), 2.3, 1).toFixed(4)})`,
                zIndex: 34,
              }}
            >
              <InkCheck p={interpolate(f, [(doneAt ?? 0) + 3, (doneAt ?? 0) + 11], [0, 1], CLAMP)} size={64} color={CORAL} />
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, lineHeight: 1, color: CORAL, whiteSpace: 'nowrap', paddingTop: 8 }}>ĐỦ 3 CẤP!</div>
            </div>
          )}
        </>
      )}

      <PoBox
        left={left ? 52 : 940 - size}
        top={lerp(rv, 905, 940)}
        size={size}
        dx={(1 - enter) * (left ? -520 : 520)}
        dy={-bump(f, revealAt, 12) * 34 - bump(f, cutAt, 10) * 18}
        rot={tangle * Math.sin(f * 0.9) * 2}
      >
        <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
      </PoBox>
    </>
  );
};

const Chip: React.FC<{ t: string; tint: string; scale: number; opacity?: number }> = ({ t, tint, scale, opacity = 1 }) => (
  <div
    style={{
      boxSizing: 'border-box',
      backgroundColor: tint,
      border: `4px solid ${SUMI}`,
      borderRadius: 10,
      padding: '4px 14px 6px',
      fontFamily: JP_SANS,
      fontWeight: 900,
      fontSize: 40,
      lineHeight: 1.3,
      color: SUMI,
      whiteSpace: 'nowrap',
      transform: `scale(${scale.toFixed(4)})`,
      opacity,
    }}
  >
    {t}
  </div>
);

const NotePhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, hide }) => {
  const stickAt = cue(scene, 'note_stick') ?? scene.from;
  const friendAt = cue(scene, 'note_friend') ?? scene.from + 82;
  const bossAt = cue(scene, 'note_boss') ?? friendAt + 15;
  const land = sp(f, stickAt, fps, 210, 15);
  const fr = sp(f, friendAt, fps, 300, 13);
  const bo = sp(f, bossAt, fps, 300, 13);
  const wave = (ff: number) => levelOf(scene, ff, 4);
  const arrow = interpolate(f, [stickAt + 20, stickAt + 32], [0, 1], CLAMP);
  const head: React.CSSProperties = { fontFamily: FONT, fontWeight: 900, fontSize: 46, lineHeight: 1, whiteSpace: 'nowrap', paddingTop: 8 };
  const ghost: React.CSSProperties = { fontFamily: HAND, fontWeight: 700, fontSize: 36, lineHeight: 1, color: 'rgba(33, 27, 23, 0.45)', whiteSpace: 'nowrap' };

  return (
    <>
      <DeckPanel top={122} h={118} f={f} fps={fps} level={wave(f)} wave={wave} play={0} rew={0} counter={{ cur: '3', prev: '3', at: scene.from - 90 }} hide={hide} />

      <div
        style={{
          position: 'absolute',
          left: 64,
          top: 262,
          width: 864,
          height: 640,
          boxSizing: 'border-box',
          backgroundColor: NOTE,
          backgroundImage: 'repeating-linear-gradient(0deg, rgba(33, 27, 23, 0) 0 44px, rgba(33, 27, 23, 0.1) 44px 46px)',
          border: `6px solid ${SUMI}`,
          borderRadius: 6,
          boxShadow: HARD,
          padding: '20px 22px',
          opacity: land > 0 ? 1 : 0,
          transform: `rotate(${lerp(Math.min(1, land), 7, -1.2).toFixed(2)}deg) scale(${lerp(land, 1.3, 1).toFixed(4)})`,
          zIndex: 24,
        }}
      >
        <Washi w={200} h={46} color={CORAL} style={{ left: 326, top: -26, transform: 'rotate(-3deg)' }} />
        <Washi w={130} h={40} color={TEAL} style={{ right: -12, bottom: 14, transform: 'rotate(-42deg)' }} />

        <div style={{ height: 74, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 50, lineHeight: 1, color: SUMI, whiteSpace: 'nowrap' }}>GHI CHÚ CỦA PÔ</div>
          <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 30, lineHeight: 1, color: CORAL, whiteSpace: 'nowrap', transform: 'rotate(-3deg)' }}>dùng đúng chỗ nha!</div>
        </div>

        <div
          style={{
            position: 'relative',
            height: 196,
            boxSizing: 'border-box',
            backgroundColor: CREAM,
            border: fr > 0 ? `7px solid ${TEAL}` : '7px dashed rgba(33, 27, 23, 0.4)',
            borderRadius: 16,
            padding: '12px 16px',
            transform: `scale(${(1 + bump(f, friendAt, 10) * 0.035).toFixed(4)})`,
          }}
        >
          <div style={{ height: 62, display: 'flex', alignItems: 'center', gap: 14 }}>
            {fr > 0 ? (
              <>
                <InkCheck p={interpolate(f, [friendAt + 2, friendAt + 10], [0, 1], CLAMP)} size={54} />
                <div style={{ ...head, color: TEAL, transform: `scale(${fr.toFixed(4)})`, transformOrigin: '0% 50%' }}>BẠN THÂN · NGHE HIỂU</div>
              </>
            ) : (
              <div style={ghost}>ba câu rút gọn này...</div>
            )}
          </div>
          <div style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            {STREET.map((t, i) => (
              <Chip key={t} t={t} tint="rgba(42, 111, 104, 0.16)" scale={sp(f, stickAt + 14 + i * 9, fps, 300, 14)} />
            ))}
          </div>
        </div>

        <div
          style={{
            position: 'relative',
            marginTop: 18,
            height: 274,
            boxSizing: 'border-box',
            backgroundColor: CREAM,
            border: bo > 0 ? `7px solid ${CORAL}` : '7px dashed rgba(33, 27, 23, 0.4)',
            borderRadius: 16,
            padding: '12px 16px',
            transform: `scale(${(1 + bump(f, bossAt, 10) * 0.035).toFixed(4)})`,
          }}
        >
          <div style={{ height: 62, display: 'flex', alignItems: 'center' }}>
            {bo > 0 ? <div style={{ ...head, color: CORAL, transform: `scale(${bo.toFixed(4)})`, transformOrigin: '0% 50%' }}>GẶP SẾP · NÓI ĐỦ CÂU!</div> : <div style={ghost}>còn với sếp thì...</div>}
          </div>
          <div style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            {BOOK.map((t, i) => (
              <Chip key={t} t={t} tint="rgba(201, 74, 56, 0.14)" scale={bo > 0 ? 1 + bump(f, bossAt + 2 + i * 3, 9) * 0.1 : 1} opacity={bo > 0 ? 1 : 0.28} />
            ))}
          </div>
          {bo > 0 && (
            <div
              style={{
                position: 'absolute',
                right: 12,
                bottom: 4,
                width: 104,
                height: 104,
                boxSizing: 'border-box',
                border: `7px solid ${CORAL}`,
                borderRadius: '50%',
                textAlign: 'center',
                fontFamily: JP_SANS,
                fontWeight: 900,
                fontSize: 36,
                lineHeight: '88px',
                color: CORAL,
                transform: `rotate(13deg) scale(${lerp(Math.min(1.08, sp(f, bossAt + 4, fps, 300, 14)), 2.4, 1).toFixed(4)})`,
              }}
            >
              敬語
            </div>
          )}
        </div>
      </div>

      {arrow > 0 && (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, zIndex: 33, pointerEvents: 'none', transform: `translateY(${n1(-Math.abs(Math.sin(f * 0.3)) * 6)}px)` }}>
          <path d="M440 1052 C486 1040 474 978 462 932" fill="none" stroke={CREAM} strokeWidth={18} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arrow} />
          <path d="M440 1052 C486 1040 474 978 462 932" fill="none" stroke={SUMI} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arrow} />
          {arrow >= 1 && <path d="M436 958 L462 926 L490 956" fill="none" stroke={SUMI} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />}
        </svg>
      )}

      <Rack left={508} f={f} fps={fps} at={scene.from - 60} current={4} />
      <PoBox left={52} top={915} size={440} dx={(1 - sp(f, scene.from, fps, 180, 16)) * -520} dy={-bump(f, friendAt, 10) * 20 - bump(f, bossAt, 10) * 26}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
      </PoBox>
    </>
  );
};

const OutroPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, hide }) => {
  const cta2 = scene.beats[1]?.from ?? scene.from + 81;
  const scoreAt = cue(scene, 'score_pop') ?? scene.from + 37;
  const pingAt = cue(scene, 'langoo_ping') ?? cta2 + 58;
  const loopAt = cue(scene, 'loop_play') ?? scene.to - 11;
  const wave = (ff: number) => levelOf(scene, ff, 4);
  const label = sp(f, scene.from + 12, fps, 200, 18);
  const ping = bump(f, pingAt, 12);
  const score = sp(f, scoreAt, fps, 300, 13);
  const pick = Math.floor(Math.max(0, f - scoreAt) / 9) % 3;
  const teaser: string | undefined = scene.props?.teaser;

  return (
    <>
      <DeckPanel
        top={122}
        h={118}
        f={f}
        fps={fps}
        level={wave(f)}
        wave={wave}
        play={f >= loopAt ? 1 : 0}
        rew={f >= scene.to - LOOP && f < loopAt ? 1 : 0}
        counter={{ cur: '3', prev: '3', at: scene.from - 90 }}
        hide={hide}
      />

      {LEVELS.map((lv, i) => {
        const p = sp(f, scene.from + 3 + i * 5, fps, 200, 18);
        return (
          <div
            key={lv.key}
            style={{
              position: 'absolute',
              left: 52,
              top: 262 + i * 132,
              width: 888,
              height: 120,
              boxSizing: 'border-box',
              backgroundColor: CREAM,
              border: `5px solid ${SUMI}`,
              borderRadius: 12,
              boxShadow: HARD,
              display: 'flex',
              alignItems: 'center',
              opacity: p > 0 ? 1 : 0,
              transform: `translateX(${n1((1 - p) * 1000)}px) rotate(${(STICKER_ROT[i] * 0.3).toFixed(2)}deg)`,
              zIndex: 24,
            }}
          >
            <div
              style={{
                flex: 'none',
                width: 120,
                height: '100%',
                backgroundColor: lv.color,
                borderRight: `5px solid ${SUMI}`,
                borderRadius: '7px 0 0 7px',
                textAlign: 'center',
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 80,
                lineHeight: '118px',
                color: lv.dark ? CREAM : SUMI,
              }}
            >
              {lv.n}.
            </div>
            <div style={{ flex: 'none', marginLeft: 22, fontFamily: JP_SANS, fontWeight: 900, fontSize: 62, lineHeight: 1, color: SUMI, whiteSpace: 'nowrap' }}>{STREET[i]}</div>
            <div style={{ flex: 1, paddingRight: 20, textAlign: 'right' }}>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 32, lineHeight: 1.15, color: TEAL, whiteSpace: 'nowrap' }}>{lv.romaji}</div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 26, lineHeight: 1.15, color: SUMI, whiteSpace: 'nowrap' }}>{lv.meaning.join(' ')}</div>
            </div>
          </div>
        );
      })}

      {teaser && (
        <div
          style={{
            position: 'absolute',
            left: 52,
            top: 664,
            width: 888,
            height: 72,
            boxSizing: 'border-box',
            backgroundColor: SUMI,
            borderRadius: 10,
            boxShadow: `6px 7px 0 ${CORAL}`,
            padding: '0 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${sp(f, scene.from + 18, fps, 260, 16).toFixed(4)})`,
            zIndex: 24,
          }}
        >
          <FitLine parts={[{ t: teaser, fill: CREAM }]} w={848} h={64} size={44} center />
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          left: 52,
          top: 758,
          width: 888,
          height: 172,
          boxSizing: 'border-box',
          backgroundColor: CREAM,
          border: `6px solid ${SUMI}`,
          borderRadius: 14,
          boxShadow: HARD,
          overflow: 'hidden',
          opacity: label > 0 ? 1 : 0,
          transform: `translateX(${n1((1 - label) * -1000)}px) scale(${(1 + ping * 0.06).toFixed(4)})`,
          zIndex: 25,
        }}
      >
        <div style={{ height: 12, backgroundColor: NAVY }} />
        <div style={{ height: 136, display: 'flex', alignItems: 'center', padding: '0 22px', gap: 20 }}>
          <div style={{ flex: 'none', width: 76, height: 76, boxSizing: 'border-box', backgroundColor: NAVY, border: `4px solid ${SUMI}`, borderRadius: 10, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 56, lineHeight: '76px', color: CREAM }}>A</div>
          <div style={{ position: 'relative', flex: 'none' }}>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 88, lineHeight: 1.1, color: NAVY, whiteSpace: 'nowrap', paddingTop: 8 }}>{tl.url || 'langoo.org'}</div>
            <svg width="100%" height={16} viewBox="0 0 400 16" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, bottom: 2 }}>
              <path d="M6 9 C100 2 200 14 300 7 S380 5 394 9" fill="none" stroke={CORAL} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - interpolate(f, [pingAt, pingAt + 9], [0, 1], CLAMP)} />
            </svg>
          </div>
          <div style={{ flex: 1, textAlign: 'right' }}>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, lineHeight: 1.15, color: SUMI, whiteSpace: 'nowrap' }}>NGHE ĐỜI THẬT</div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, lineHeight: 1.15, color: CORAL, whiteSpace: 'nowrap' }}>MIỄN PHÍ</div>
          </div>
        </div>
        <div style={{ height: 12, backgroundColor: NAVY }} />
      </div>

      {score > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 500,
            top: 1000,
            width: 440,
            height: 290,
            boxSizing: 'border-box',
            backgroundColor: CREAM,
            border: `6px solid ${SUMI}`,
            borderRadius: 14,
            boxShadow: HARD,
            overflow: 'hidden',
            transform: `rotate(2.2deg) scale(${score.toFixed(4)})`,
            zIndex: 26,
          }}
        >
          <div style={{ height: 58, boxSizing: 'border-box', backgroundColor: CORAL, borderBottom: `5px solid ${SUMI}`, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 32, lineHeight: '56px', color: CREAM, whiteSpace: 'nowrap' }}>
            ĐIỂM NGHE CỦA CẬU
          </div>
          <div style={{ height: 146, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
            {[1, 2, 3].map((n, i) => (
              <div
                key={n}
                style={{
                  width: 116,
                  height: 96,
                  boxSizing: 'border-box',
                  backgroundColor: i === pick ? MUSTARD : CREAM,
                  border: `5px solid ${SUMI}`,
                  borderRadius: 12,
                  textAlign: 'center',
                  fontFamily: FONT,
                  fontWeight: 900,
                  fontSize: 52,
                  lineHeight: '94px',
                  color: SUMI,
                  transform: `scale(${(i === pick ? 1.08 : 1).toFixed(2)}) rotate(${(i === pick ? Math.sin(f * 0.5) * 3 : 0).toFixed(2)}deg)`,
                }}
              >
                {n}/3
              </div>
            ))}
          </div>
          <div style={{ height: 74, boxSizing: 'border-box', borderTop: `4px dashed rgba(33, 27, 23, 0.4)`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
            <svg width={44} height={44} viewBox="0 0 100 100" style={{ flex: 'none' }}>
              <path d="M12 14 H88 V68 H50 L28 90 V68 H12 Z" fill={CORAL} stroke={SUMI} strokeWidth={8} strokeLinejoin="round" />
              {[32, 50, 68].map((x, i) => (
                <circle key={x} cx={x} cy={41 - Math.abs(Math.sin(f * 0.4 + i)) * 6} r={6.5} fill={CREAM} />
              ))}
            </svg>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 27, lineHeight: 1, color: SUMI, whiteSpace: 'nowrap', paddingTop: 5 }}>KHOE DƯỚI BÌNH LUẬN!</div>
          </div>
        </div>
      )}

      <PoBox left={52} top={955} size={400} dx={(1 - sp(f, scene.from, fps, 180, 16)) * -520} dy={-bump(f, scoreAt, 10) * 22 - bump(f, pingAt, 10) * 18}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
      </PoBox>
    </>
  );
};

const Hn02Cassette: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const hits = (SHAKES[phase] ?? []).map((n) => cue(scene, n));
  const nudge = scene.beats.map((b) => b.ytSubNudge).find((n) => n !== undefined);
  const hide = nudge === undefined ? 0 : interpolate(f, [nudge - 4, nudge, nudge + 78, nudge + 84], [0, 1, 1, 0], CLAMP);
  const lv = LEVELS.find((l) => l.key === phase);
  const cam = BG_CAM[phase] ?? BG_CAM.outro;
  const p: PhaseProps = { tl, scene, f, fps, beat, hide };

  const wp = phase === 'outro' ? interpolate(f, [scene.to - LOOP, scene.to - 2], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.quad) }) : 0;
  const wx = lerp(wp, -70, 1150);
  const first = tl.scenes[0] ?? scene;
  const loopMood = first.beats[0]?.po ?? 'shock';
  const loopSpan = Math.max(1, tl.moods[loopMood].b - tl.moods[loopMood].a);
  const t = f - scene.to;

  return (
    <AbsoluteFill style={{ backgroundColor: WOOD, overflow: 'hidden' }}>
      <InkDefs />
      <AbsoluteFill style={{ clipPath: wp > 0 ? `polygon(${n1(wx)}px 0px, 1080px 0px, 1080px 1920px, ${n1(wx)}px 1920px)` : undefined }}>
        {phase !== 'hook' && <Backdrop scale={cam[0]} x={cam[1] + Math.sin(f * 0.02) * 6} y={cam[2] + Math.cos(f * 0.017) * 5} f={f} />}
        <AbsoluteFill style={{ transform: `translate(${n1(shake(f, hits, 6))}px, ${n1(shake(f + 1, hits, 4))}px)` }}>
          {phase === 'hook' && <HookTableau tl={tl} scene={scene} t={f - scene.from} fps={fps} mood={beat.po} poK={f} />}
          {lv && <LevelPhase {...p} lv={lv} />}
          {phase === 'note' && <NotePhase {...p} />}
          {phase === 'outro' && <OutroPhase {...p} />}
        </AbsoluteFill>
        <TapeCaption beat={beat} f={f} fps={fps} hideAtZero={phase === 'hook'} stripe={STRIPE[phase] ?? MUSTARD} />
      </AbsoluteFill>
      {wp > 0 && (
        <>
          <AbsoluteFill style={{ clipPath: `polygon(0px 0px, ${n1(wx)}px 0px, ${n1(wx)}px 1920px, 0px 1920px)`, zIndex: 60 }}>
            <HookTableau tl={tl} scene={first} t={t} fps={fps} mood={loopMood} poK={Math.round((8 * loopSpan * fps) / 24) + t} />
          </AbsoluteFill>
          <div style={{ position: 'absolute', left: wx - 30, top: 0, width: 60, height: 1920, boxSizing: 'border-box', backgroundColor: TAPE, borderLeft: `7px solid ${SUMI}`, borderRight: `7px solid ${SUMI}`, zIndex: 70 }}>
            <div style={{ position: 'absolute', left: 12, top: 0, width: 5, height: '100%', backgroundColor: TAPE_HI }} />
            <div style={{ position: 'absolute', left: 30, top: 0, width: 3, height: '100%', backgroundImage: `repeating-linear-gradient(180deg, ${TAPE_HI} 0 46px, rgba(138, 98, 72, 0) 46px 92px)`, backgroundPositionY: f * 38 }} />
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = { hn02_cassette: Hn02Cassette };
