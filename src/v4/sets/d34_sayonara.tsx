// Pure 2D manga page for `d34-sayonara`: sumi ink, cream paper, screentone and one vermilion accent; Pô stays in full colour.
// The farewell bouquet opens the story, gets struck out with さようなら, and the last frames rebuild the cover so the video loops.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile } from 'remotion';
import { PoSprite, SetProps, beatAt, cue, shake, textOf } from '../kit';
import { FONT, HAND, JP_SANS, JP_SERIF, pop } from '../ui';

const SUMI = '#171412';
const PAPER = '#FAF6EE';
const TONE = '#57534E';
const VERMILION = '#C83E2B';
const ICE = '#1E3A5F';
const HARD = `6px 6px 0 ${SUMI}`;
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const EASE_OUT = { ...CLAMP, easing: Easing.out(Easing.cubic) };
const ART = 'episodes/d34-sayonara/art/';
const FILL = { width: '100%', height: '100%', left: 0, top: 0 } as const;
const INK_FX = 'url(#d34-ink)';
const EDGE_MASK = 'radial-gradient(ellipse at 50% 46%, transparent 50%, #000 100%)';

type BeatT = SetProps['scene']['beats'][number];
type PhaseProps = SetProps & { beat: BeatT; local: number };
type CoverLine = { t: string; accent?: boolean };

const COVER: CoverLine[] = [{ t: 'ĐỪNG NÓI SAYONARA VỚI SẾP,' }, { t: 'TƯỞNG TỚ NGHỈ VIỆC!', accent: true }];
const RIM = '#FFFFFF';
const CORNER_MASK = 'linear-gradient(225deg, #000 0%, transparent 36%)';
const PO_HOME = { left: 87, top: 807, size: 522 };
const BQ_HOME = { left: 472, top: 980, width: 455 };
const WIPE_FRAMES = 18;
const SWEAT = [
  { x: 190, y: 892, dx: -0.74, dy: -0.67, s: 1, ph: 0.3 },
  { x: 182, y: 962, dx: -0.97, dy: -0.24, s: 0.72, ph: 0.55 },
  { x: 472, y: 890, dx: 0.74, dy: -0.67, s: 1, ph: 0.42 },
  { x: 500, y: 950, dx: 0.97, dy: -0.24, s: 0.72, ph: 0.14 },
];
const HAND_BONES: [number, number, number, number][] = [
  [254, 96, 248, 58],
  [264, 90, 263, 46],
  [275, 90, 279, 50],
  [285, 97, 294, 66],
  [250, 114, 236, 100],
];
const WAVE_ARCS = [
  { d: 'M222 2 Q206 18 208 40', side: 1 },
  { d: 'M202 -8 Q192 4 192 20', side: 1 },
  { d: 'M362 50 Q376 70 371 94', side: -1 },
  { d: 'M378 68 Q384 80 382 92', side: -1 },
];
const STEP: Record<string, number> = { hook: 0, flashback: 1, why: 1, osakini: 2, reply: 3, outro: 4 };
const STEP_NAMES = ['CÂU DỄ SAI', 'CÂU CHUẨN CÔNG SỞ', 'LỜI ĐÁP LẠI'];
const SHAKES: Record<string, string[]> = {
  hook: ['boom', 'rip', 'freeze'],
  flashback: ['room_freeze'],
  why: ['strike_sayonara', 'stamp_no'],
  osakini: ['meaning_pop'],
  reply: ['otsukare_pop', 'matane_swipe'],
  outro: ['langoo_ping'],
};

const rnd = (i: number, salt = 0) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const lerp = (p: number, a: number, b: number) => a + (b - a) * p;
const pageWipe = (f: number, to: number) => {
  const p = interpolate(f, [to - WIPE_FRAMES, to - 3], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.quad) });
  const x = lerp(p, -236, 1340);
  const xt = x + 230;
  const xb = x - 230;
  return {
    p,
    xt,
    xb,
    next: p > 0 ? `polygon(-40px -40px, ${xt.toFixed(1)}px -40px, ${xb.toFixed(1)}px 1960px, -40px 1960px)` : undefined,
    old: p > 0 ? `polygon(${xt.toFixed(1)}px -40px, 1120px -40px, 1120px 1960px, ${xb.toFixed(1)}px 1960px)` : undefined,
  };
};
const sp = (f: number, at: number, fps: number, stiffness = 240, damping = 15) =>
  f < at ? 0 : spring({ frame: f - at, fps, config: { stiffness, damping } });
const absFrame = (b: BeatT, v: number | undefined) => (v === undefined ? undefined : v < b.from ? b.from + v : v);

const TEAR = Array.from({ length: 15 }, (_, i) => [-40 + i * 83, 770 - i * 12 + (i % 2 ? -1 : 1) * (9 + rnd(i, 3) * 15)] as const);
const TEAR_LINE = TEAR.map(([x, y]) => `${x},${y.toFixed(1)}`).join(' ');
const TEAR_TOP = `polygon(-40px -40px, 1122px -40px, ${[...TEAR].reverse().map(([x, y]) => `${x}px ${y.toFixed(1)}px`).join(', ')})`;
const TEAR_BOTTOM = `polygon(${TEAR.map(([x, y]) => `${x}px ${y.toFixed(1)}px`).join(', ')}, 1122px 1960px, -40px 1960px)`;

const crackPath = (x: number, y: number, a: number, n: number, steps: number) => {
  let d = `M${x} ${y}`;
  let px = x;
  let py = y;
  for (let j = 0; j < steps; j++) {
    const aa = a + (rnd(j, n) - 0.5) * 1.3;
    const len = 44 + rnd(j, n + 20) * 64;
    px += Math.cos(aa) * len;
    py += Math.sin(aa) * len;
    d += ` L${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  return d;
};
const CRACK_SEEDS: [number, number, number][] = [
  [52, 700, 0.2],
  [52, 1180, -0.3],
  [940, 640, 2.9],
  [940, 1100, 3.4],
  [300, 550, 1.3],
  [700, 550, 1.8],
  [480, 1350, -1.5],
];
const CRACKS = CRACK_SEEDS.flatMap(([x, y, a], i) => [
  { d: crackPath(x, y, a, i + 1, 5), w: 6 },
  { d: crackPath(x, y, a + 0.8, i + 41, 3), w: 3.5 },
]);

const BUBBLE_SPIKES = Array.from({ length: 36 }, (_, i) => {
  const a = (i / 36) * Math.PI * 2;
  const r = i === 4 ? 1.75 : i % 2 ? 0.74 + rnd(i, 5) * 0.05 : 1 - rnd(i, 6) * 0.08;
  return `${(330 + Math.cos(a) * 320 * r).toFixed(1)},${(170 + Math.sin(a) * 160 * r).toFixed(1)}`;
}).join(' ');

const InkDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: 'absolute' }}>
    <defs>
      <filter id="d34-ink" x="-6%" y="-10%" width="112%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves={2} seed={7} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={7} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  </svg>
);

const Tone: React.FC<{ id: string; color?: string; gap?: number; r?: number; angle?: number; style?: React.CSSProperties }> = ({
  id,
  color = TONE,
  gap = 14,
  r = 2.6,
  angle = 45,
  style,
}) => (
  <svg width="100%" height="100%" style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', ...style }}>
    <defs>
      <pattern id={id} width={gap} height={gap} patternUnits="userSpaceOnUse" patternTransform={`rotate(${angle})`}>
        <circle cx={gap / 2} cy={gap / 2} r={r} fill={color} />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill={`url(#${id})`} />
  </svg>
);

const FocusLines: React.FC<{ cx: number; cy: number; inner: number; seed: number; count?: number; spin?: number; color?: string; opacity?: number }> = ({
  cx,
  cy,
  inner,
  seed,
  count = 48,
  spin = 0,
  color = SUMI,
  opacity = 1,
}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, opacity, pointerEvents: 'none' }}>
    {Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 + rnd(i, seed) * 0.1 + spin;
      const r0 = inner * (0.9 + rnd(i, seed + 1) * 0.55);
      const w = 0.005 + rnd(i, seed + 2) * 0.017;
      const pt = (ang: number, r: number) => `${(cx + Math.cos(ang) * r).toFixed(1)},${(cy + Math.sin(ang) * r * 1.28).toFixed(1)}`;
      return <polygon key={i} points={`${pt(a, r0)} ${pt(a - w, 1700)} ${pt(a + w, 1700)}`} fill={color} />;
    })}
  </svg>
);

const Whoosh: React.FC<{ p: number; seed: number }> = ({ p, seed }) =>
  p <= 0 || p >= 1 ? null : (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, zIndex: 31, opacity: 1 - p, pointerEvents: 'none' }}>
      {Array.from({ length: 16 }, (_, i) => (
        <rect
          key={i}
          x={-400 + p * 1700 * (0.6 + rnd(i, seed + 1) * 0.8)}
          y={220 + rnd(i, seed) * 1150}
          width={300 + rnd(i, seed + 2) * 420}
          height={5 + rnd(i, seed + 3) * 9}
          fill={SUMI}
        />
      ))}
    </svg>
  );

const PoBox: React.FC<{
  left: number;
  top: number;
  size: number;
  rot?: number;
  flip?: boolean;
  dx?: number;
  dy?: number;
  children: React.ReactNode;
}> = ({ left, top, size, rot = 0, flip = false, dx = 0, dy = 0, children }) => (
  <div
    style={{
      position: 'absolute',
      left,
      top,
      width: size,
      height: size,
      transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scaleX(${flip ? -1 : 1})`,
      transformOrigin: '50% 90%',
      filter: 'drop-shadow(6px 7px 0 rgba(23, 20, 18, 0.22))',
      zIndex: 32,
    }}
  >
    {children}
  </div>
);

const Bouquet: React.FC<{ left: number; top: number; width: number; rot?: number }> = ({ left, top, width, rot = 0 }) => (
  <Img
    src={staticFile(`${ART}prop_bouquet_box.png`)}
    style={{
      position: 'absolute',
      left,
      top,
      width,
      height: (width * 726) / 826,
      transform: `rotate(${rot}deg)`,
      transformOrigin: '40% 80%',
      filter: 'drop-shadow(6px 7px 0 rgba(23, 20, 18, 0.22))',
      zIndex: 33,
    }}
  />
);

const Sfx: React.FC<{
  text: string;
  left: number;
  top: number;
  size: number;
  rot?: number;
  scale?: number;
  fill?: string;
  shadow?: string;
  vertical?: boolean;
  z?: number;
}> = ({ text, left, top, size, rot = 0, scale = 1, fill = PAPER, shadow = SUMI, vertical = false, z = 34 }) => (
  <div
    style={{
      position: 'absolute',
      left,
      top,
      fontFamily: JP_SANS,
      fontWeight: 900,
      fontSize: size,
      lineHeight: 1,
      color: fill,
      WebkitTextStroke: `${Math.round(size * 0.09)}px ${SUMI}`,
      paintOrder: 'stroke fill',
      textShadow: `${Math.round(size * 0.055)}px ${Math.round(size * 0.055)}px 0 ${shadow}`,
      whiteSpace: 'nowrap',
      writingMode: vertical ? 'vertical-rl' : undefined,
      transform: `rotate(${rot}deg) scale(${scale})`,
      transformOrigin: '30% 60%',
      zIndex: z,
    }}
  >
    {text}
  </div>
);

const InkCheck: React.FC<{ p: number; size: number; color?: string }> = ({ p, size, color = VERMILION }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: 'visible', display: 'block' }}>
    {p > 0.02 && (
      <path
        d="M14 54 L40 80 L88 18"
        fill="none"
        stroke={color}
        strokeWidth={15}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - p}
      />
    )}
  </svg>
);

const InkCross: React.FC<{ p: number; size: number; color?: string; style?: React.CSSProperties }> = ({ p, size, color = VERMILION, style }) => {
  const a = Math.min(1, p * 2);
  const b = Math.max(0, p * 2 - 1);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: 'visible', display: 'block', ...style }}>
      {a > 0.02 && (
        <path d="M16 14 Q52 46 86 88" fill="none" stroke={color} strokeWidth={15} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - a} />
      )}
      {b > 0.02 && (
        <path d="M86 12 Q50 50 14 86" fill="none" stroke={color} strokeWidth={15} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - b} />
      )}
    </svg>
  );
};

const Sparkle: React.FC<{ left: number; top: number; size: number; p: number; rot?: number; fill?: string }> = ({ left, top, size, p, rot = 0, fill = PAPER }) =>
  p <= 0 ? null : (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={{ position: 'absolute', left, top, overflow: 'visible', transform: `rotate(${rot}deg) scale(${p})`, zIndex: 36 }}
    >
      <path d="M50 2 Q57 43 98 50 Q57 57 50 98 Q43 57 2 50 Q43 43 50 2 Z" fill={fill} stroke={SUMI} strokeWidth={7} strokeLinejoin="round" />
    </svg>
  );

const Hanko: React.FC<{ f: number; fps: number; at: number; left: number; top: number; width: number; lines: string[]; size: number; rot?: number }> = ({
  f,
  fps,
  at,
  left,
  top,
  width,
  lines,
  size,
  rot = 0,
}) =>
  f < at ? null : (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width,
        boxSizing: 'border-box',
        padding: '12px 8px 6px',
        border: `8px solid ${VERMILION}`,
        borderRadius: 10,
        backgroundColor: 'rgba(250, 246, 238, 0.9)',
        boxShadow: `inset 0 0 0 4px ${PAPER}, inset 0 0 0 7px ${VERMILION}`,
        color: VERMILION,
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.08,
        letterSpacing: 1,
        textAlign: 'center',
        whiteSpace: 'nowrap',
        transform: `rotate(${rot}deg) scale(${interpolate(sp(f, at, fps, 420, 16), [0, 1], [2.5, 1])})`,
        filter: INK_FX,
        zIndex: 38,
      }}
    >
      {lines.map((l, i) => (
        <div key={i}>{l}</div>
      ))}
    </div>
  );

const Tab: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ children, size = 30, style }) => (
  <div
    style={{
      position: 'absolute',
      backgroundColor: SUMI,
      color: PAPER,
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: size,
      lineHeight: 1,
      letterSpacing: 1,
      padding: '10px 18px 6px',
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);

const ChapterBar: React.FC<{ chapter: number; step: number; detail: number; hide: number }> = ({ chapter, step, detail, hide }) => (
  <div
    style={{
      position: 'absolute',
      top: 118,
      left: 52,
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      zIndex: 40,
      opacity: 1 - hide,
      transform: `translateY(${-hide * 120}px)`,
      pointerEvents: 'none',
    }}
  >
    <div
      style={{
        backgroundColor: SUMI,
        color: PAPER,
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 28,
        lineHeight: 1,
        letterSpacing: 1.5,
        padding: '10px 16px 6px',
        boxShadow: `4px 4px 0 ${VERMILION}`,
        whiteSpace: 'nowrap',
      }}
    >
      CHƯƠNG {chapter}
    </div>
    {step > 0 && detail > 0 && (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: detail }}>
        {[1, 2, 3].map((n) => {
          const cur = n === step;
          const done = n < step;
          return (
            <div
              key={n}
              style={{
                width: 44,
                height: 44,
                boxSizing: 'border-box',
                border: `4px solid ${SUMI}`,
                backgroundColor: cur ? VERMILION : done ? SUMI : PAPER,
                color: cur || done ? PAPER : TONE,
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 26,
                lineHeight: 1,
                paddingTop: 3,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: cur ? 'scale(1.14) rotate(-3deg)' : undefined,
              }}
            >
              {n}
            </div>
          );
        })}
        <div
          style={{
            marginLeft: 6,
            backgroundColor: PAPER,
            color: SUMI,
            border: `4px solid ${SUMI}`,
            boxShadow: `4px 4px 0 ${SUMI}`,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 26,
            lineHeight: 1,
            padding: '9px 14px 5px',
            whiteSpace: 'nowrap',
          }}
        >
          {step > 3 ? 'TỔNG KẾT 3 CÂU' : `${step}/3 · ${STEP_NAMES[step - 1]}`}
        </div>
      </div>
    )}
  </div>
);

const MangaCaption: React.FC<{ beat: BeatT; f: number; fps: number; hideAtZero: boolean; opacity: number }> = ({ beat, f, fps, hideAtZero, opacity }) => {
  const local = f - beat.from;
  if ((hideAtZero && local < 4) || opacity <= 0) return null;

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
  const fontSize = phraseLen <= 18 ? 62 : phraseLen <= 30 ? 56 : 50;
  const segAt = (pos: number) => {
    let cur = 0;
    for (const s of beat.say.segs) if (pos < (cur += s.t.length)) return s;
    return undefined;
  };

  return (
    <div style={{ position: 'absolute', left: 52, right: 140, bottom: 375, zIndex: 45, opacity, pointerEvents: 'none' }}>
      <div
        style={{
          backgroundColor: PAPER,
          border: `5px solid ${SUMI}`,
          borderLeft: `14px solid ${VERMILION}`,
          borderRadius: 8,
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
                color: seg?.hl ? VERMILION : SUMI,
                borderBottom: seg?.jp ? `6px solid ${VERMILION}` : undefined,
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

const HookTableau: React.FC<{ t: number; fps: number; lines: CoverLine[]; ripAt?: number; freezeAt?: number }> = ({
  t,
  fps,
  lines,
  ripAt,
  freezeAt,
}) => {
  const frozen = freezeAt !== undefined && t >= freezeAt;
  const tt = freezeAt !== undefined && frozen ? freezeAt : t;
  const ripped = ripAt !== undefined && t >= ripAt;
  const sinceRip = ripAt !== undefined && ripped ? tt - ripAt : 0;
  const gap = ripped ? 13 * (0.35 + 0.65 * Math.exp(-sinceRip / 6)) : 0;
  const kick = ripped ? Math.sin(sinceRip * 0.9) * 9 * Math.exp(-sinceRip / 8) : 0;
  const punch = t >= 0 ? 1 + 0.05 * Math.exp(-t / 5) : 1 + 0.05 * interpolate(t, [-10, 0], [0, 1], CLAMP);
  const slam = freezeAt !== undefined && frozen ? 0.1 * Math.exp(-(t - freezeAt) / 4) : 0;

  const bg = (
    <Img
      src={staticFile(`${ART}bg_office_manga.png`)}
      style={{
        position: 'absolute',
        left: -40,
        top: -40,
        width: 1160,
        height: 2000,
        objectFit: 'cover',
        transform: `scale(${1.09 + tt * 0.0007}) translate(${Math.sin(tt * 0.11) * 8}px, ${-tt * 0.1}px)`,
        filter: frozen ? 'contrast(1.6)' : undefined,
      }}
    />
  );

  return (
    <AbsoluteFill style={{ transform: `scale(${punch})`, transformOrigin: '38% 56%', zIndex: 28 }}>
      <AbsoluteFill style={{ backgroundColor: SUMI }} />
      {gap > 0 ? (
        <>
          <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, clipPath: TEAR_TOP, transform: `translate(${-gap * 0.4}px, ${-gap}px)` }}>{bg}</div>
          <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, clipPath: TEAR_BOTTOM, transform: `translate(${gap * 0.4}px, ${gap}px)` }}>{bg}</div>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
            <polyline points={TEAR_LINE} fill="none" stroke={PAPER} strokeWidth={5} strokeLinejoin="miter" transform={`translate(${gap * 0.4} ${gap})`} />
          </svg>
        </>
      ) : (
        bg
      )}

      <Tone id="d34-hook-tone" style={{ opacity: 0.34, maskImage: EDGE_MASK, WebkitMaskImage: EDGE_MASK }} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs>
          <radialGradient id="d34-hook-glow">
            <stop offset="0%" stopColor={PAPER} stopOpacity={0.82} />
            <stop offset="30%" stopColor={PAPER} stopOpacity={0.78} />
            <stop offset="62%" stopColor={PAPER} stopOpacity={0.45} />
            <stop offset="100%" stopColor={PAPER} stopOpacity={0} />
          </radialGradient>
        </defs>
        <ellipse cx={430} cy={1090} rx={540} ry={590} fill="url(#d34-hook-glow)" />
      </svg>
      <FocusLines
        cx={400}
        cy={1080}
        inner={frozen ? 330 : 350 * (1 + 0.05 * Math.sin(tt * 0.9))}
        seed={Math.floor(tt / 2)}
        count={frozen ? 64 : 48}
        spin={Math.sin(tt * 0.3) * 0.03}
      />

      <div style={{ position: 'absolute', left: 780, top: 400, width: 124, transformOrigin: '50% 0%', transform: `rotate(${Math.sin(tt * 0.17) * 5 + kick}deg)`, zIndex: 30 }}>
        <svg width={124} height={34} viewBox="0 0 124 34" style={{ display: 'block' }}>
          <path d="M8 34 L62 6 L116 34" fill="none" stroke={SUMI} strokeWidth={5} strokeLinejoin="round" />
          <circle cx={62} cy={8} r={7} fill={VERMILION} stroke={SUMI} strokeWidth={4} />
        </svg>
        <div
          style={{
            boxSizing: 'border-box',
            width: 124,
            padding: '18px 0 14px',
            backgroundColor: PAPER,
            border: `6px solid ${SUMI}`,
            boxShadow: HARD,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div style={{ writingMode: 'vertical-rl', fontFamily: JP_SANS, fontWeight: 900, fontSize: 80, lineHeight: 1, letterSpacing: 8, color: VERMILION }}>送別会</div>
        </div>
        <div style={{ width: 124, height: 12, backgroundColor: SUMI }} />
      </div>

      {SWEAT.map((d, i) => {
        const ph = (((tt * 0.05 + d.ph) % 1) + 1) % 1;
        const fly = ph * 44 * d.s;
        return (
          <svg
            key={i}
            width={40 * d.s}
            height={64 * d.s}
            viewBox="0 0 40 64"
            style={{
              position: 'absolute',
              left: d.x + d.dx * fly - 20 * d.s,
              top: d.y + d.dy * fly - 32 * d.s,
              overflow: 'visible',
              opacity: Math.min(1, ph * 8, (1 - ph) * 4),
              transform: `rotate(${(Math.atan2(-d.dx, d.dy) * 180) / Math.PI}deg) scale(${0.7 + 0.3 * Math.min(1, ph * 5)})`,
              zIndex: 34,
            }}
          >
            <path d="M20 2 Q40 30 34 46 A16 16 0 1 1 6 46 Q0 30 20 2 Z" fill={RIM} stroke={SUMI} strokeWidth={5} strokeLinejoin="round" />
            <path d="M12 42 Q11 52 19 56" fill="none" stroke={SUMI} strokeWidth={3} strokeLinecap="round" />
          </svg>
        );
      })}

      {ripAt !== undefined && ripped && (
        <Sfx
          text="ガーン!!"
          left={64}
          top={440}
          size={150}
          rot={-9 + Math.sin(tt * 1.7) * 1.2}
          scale={interpolate(sp(t, ripAt, fps, 420, 12), [0, 1], [2.3, 1])}
          shadow={VERMILION}
        />
      )}

      <div style={{ position: 'absolute', top: 184, left: 52, width: 888, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, zIndex: 36 }}>
        {lines.map((l, i) => (
          <div
            key={i}
            style={{
              backgroundColor: l.accent ? VERMILION : PAPER,
              color: l.accent ? PAPER : SUMI,
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: l.accent ? 70 : 52,
              lineHeight: 1.08,
              padding: '8px 22px 4px',
              border: `6px solid ${SUMI}`,
              borderRadius: 6,
              boxShadow: `7px 7px 0 ${SUMI}`,
              whiteSpace: 'nowrap',
              transform: l.accent ? `rotate(1deg) scale(${1 + 0.024 * Math.sin(tt * 0.35) + slam})` : 'rotate(-1.2deg)',
            }}
          >
            {l.t}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const HookPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, local }) => {
  const ripAt = (cue(scene, 'rip') ?? scene.from + 43) - scene.from;
  const freezeAt = (cue(scene, 'freeze') ?? scene.from + 115) - scene.from;
  const frozen = local >= freezeAt;
  const tt = frozen ? freezeAt : local;
  const since = local - freezeAt;
  const hop = local >= ripAt ? Math.sin(Math.min(1, (local - ripAt) / 9) * Math.PI) * 40 : 0;
  return (
    <>
      <HookTableau t={local} fps={fps} lines={scene.props?.lines ?? COVER} ripAt={ripAt} freezeAt={freezeAt} />
      <PoBox left={PO_HOME.left} top={PO_HOME.top} size={PO_HOME.size} dx={Math.sin(tt * 2.3) * 3.5} dy={Math.cos(tt * 2.9) * 3 - hop}>
        <PoSprite tl={tl} mood={beat.po} k={frozen ? scene.from + freezeAt : f} style={FILL} />
      </PoBox>
      <Bouquet
        left={BQ_HOME.left + Math.sin(tt * 2.6 + 1) * 4}
        top={BQ_HOME.top + Math.cos(tt * 2.2) * 4 - hop * 0.6}
        width={BQ_HOME.width}
        rot={-4 + Math.sin(tt * 2.1) * 2.2}
      />
      {frozen && <Sfx text="!?" left={600} top={770} size={170} rot={12} scale={sp(f, scene.from + freezeAt + 4, fps, 420, 12)} fill={VERMILION} z={35} />}
      {frozen && since < 2 && <AbsoluteFill style={{ backgroundColor: '#FFFFFF', opacity: 0.92, zIndex: 50 }} />}
      {frozen && since >= 2 && since < 5 && <AbsoluteFill style={{ backgroundColor: '#FFFFFF', mixBlendMode: 'difference', zIndex: 50 }} />}
    </>
  );
};

const FlashbackPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, local }) => {
  const clockAt = cue(scene, 'clock_six') ?? scene.from;
  const freezeAt = cue(scene, 'room_freeze') ?? scene.to - 15;
  const jaAt = absFrame(beat, beat.ja?.from) ?? scene.from + 62;
  const jaEnd = absFrame(beat, beat.ja?.to) ?? jaAt + 30;
  const enter = sp(f, scene.from, fps, 220, 17);
  const tick = sp(f, clockAt + 2, fps, 110, 9);
  const landed = f >= clockAt + 12;
  const frozen = f >= freezeAt;
  const ice = interpolate(f, [freezeAt, freezeAt + 4], [0, 1], CLAMP);
  const crack = interpolate(f, [freezeAt, freezeAt + 8], [0, 1], EASE_OUT);
  const wipe = interpolate(local, [0, 7], [-700, 1500], CLAMP);

  return (
    <>
      <Tone id="d34-fb-page" style={{ opacity: 0.26, maskImage: EDGE_MASK, WebkitMaskImage: EDGE_MASK }} />

      <div
        style={{
          position: 'absolute',
          left: 52,
          top: 196,
          width: 888,
          height: 330,
          boxSizing: 'border-box',
          backgroundColor: PAPER,
          border: `6px solid ${SUMI}`,
          boxShadow: `8px 8px 0 ${SUMI}`,
          overflow: 'hidden',
          transform: `translateY(${(1 - enter) * -120}px) rotate(-0.5deg)`,
        }}
      >
        <Tone id="d34-fb-clock" style={{ opacity: 0.2 }} />
        <svg width={270} height={270} viewBox="-140 -140 280 280" style={{ position: 'absolute', left: 36, top: 24, overflow: 'visible' }}>
          <circle r={126} fill={PAPER} stroke={SUMI} strokeWidth={11} />
          <circle r={108} fill="none" stroke={SUMI} strokeWidth={3} />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1={0} y1={-104} x2={0} y2={i % 3 ? -92 : -82} stroke={SUMI} strokeWidth={i % 3 ? 5 : 9} transform={`rotate(${i * 30})`} />
          ))}
          <line x1={0} y1={14} x2={0} y2={-58} stroke={SUMI} strokeWidth={13} strokeLinecap="round" transform={`rotate(${180 - (1 - tick) * 100})`} />
          <line x1={0} y1={18} x2={0} y2={-92} stroke={VERMILION} strokeWidth={8} strokeLinecap="round" transform={`rotate(${(1 - tick) * -1080})`} />
          <circle r={10} fill={SUMI} />
          {landed &&
            Array.from({ length: 10 }, (_, i) => (
              <line key={`k${i}`} x1={0} y1={-136} x2={0} y2={-150 - (i % 2) * 10} stroke={VERMILION} strokeWidth={6} strokeLinecap="round" transform={`rotate(${i * 36 + 18})`} />
            ))}
        </svg>
        <div style={{ position: 'absolute', left: 340, top: 30, fontFamily: FONT, fontWeight: 900, fontSize: 124, lineHeight: 1, color: SUMI, transform: `scale(${1 + (landed ? 0.12 * Math.exp(-(f - clockAt - 12) / 4) : 0)})`, transformOrigin: '0% 80%' }}>
          18:00
        </div>
        <Tab size={28} style={{ left: 346, top: 178 }}>
          GIỜ TAN LÀM
        </Tab>
        {landed && (
          <Sfx text="カチン" left={566} top={176} size={100} rot={-7} scale={interpolate(sp(f, clockAt + 12, fps, 420, 12), [0, 1], [2, 1])} shadow={SUMI} />
        )}
      </div>

      <div
        style={{
          position: 'absolute',
          left: 52,
          top: 550,
          width: 888,
          height: 800,
          boxSizing: 'border-box',
          backgroundColor: PAPER,
          border: `6px solid ${SUMI}`,
          boxShadow: `8px 8px 0 ${SUMI}`,
          overflow: 'hidden',
          transform: `translateY(${(1 - enter) * 140}px)`,
        }}
      >
        <Img
          src={staticFile(`${ART}bg_office_manga.png`)}
          style={{ position: 'absolute', left: -150, top: -470, width: 1180, height: 2098, transform: `translateX(${-local * 0.3}px) scale(${1 + local * 0.0004})` }}
        />
        <Tone id="d34-fb-room" style={{ opacity: 0.14 }} />
      </div>

      <div
        style={{
          position: 'absolute',
          left: 70,
          top: 580,
          width: 660,
          height: 340,
          transform: `scale(${sp(f, jaAt, fps, 320, 13)}) rotate(${frozen ? 0 : Math.sin(f * 0.5) * 0.8}deg)`,
          transformOrigin: '82% 92%',
          zIndex: 18,
        }}
      >
        <svg width={660} height={340} viewBox="0 0 660 340" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <polygon points={BUBBLE_SPIKES} fill={SUMI} transform="translate(8 8)" />
          <polygon points={BUBBLE_SPIKES} fill={PAPER} stroke={SUMI} strokeWidth={7} strokeLinejoin="miter" />
        </svg>
        <div style={{ position: 'absolute', left: 0, top: 96, width: 660, textAlign: 'center' }}>
          <div style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 86, lineHeight: 1, color: SUMI, whiteSpace: 'nowrap' }}>さようなら</div>
          <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 38, lineHeight: 1.3, color: TONE, letterSpacing: 3 }}>sayōnara</div>
        </div>
      </div>

      {local >= 8 && f < jaEnd && <Sfx text="ニコッ" left={270} top={1000} size={70} rot={-8} scale={sp(f, scene.from + 8, fps, 360, 12)} z={30} />}

      <PoBox left={480} top={900} size={440} flip dx={(1 - enter) * 420 + (frozen ? Math.sin(f * 2.2) * 3 : 0)} dy={frozen ? 0 : -Math.abs(Math.sin(f * 0.42)) * 6}>
        <PoSprite tl={tl} mood={f < jaEnd ? 'wave' : beat.po} k={frozen ? freezeAt : f} style={FILL} />
      </PoBox>

      {frozen && (
        <>
          <div style={{ position: 'absolute', left: -30, top: -30, right: -30, bottom: -30, backgroundColor: ICE, opacity: 0.8 * ice, mixBlendMode: 'multiply', zIndex: 20 }} />
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, zIndex: 21 }}>
            {Array.from({ length: 42 }, (_, i) => {
              const x = 64 + i * 20.6 + rnd(i, 9) * 8;
              return <line key={i} x1={x} y1={556} x2={x} y2={556 + (140 + rnd(i, 10) * 520) * ice} stroke={SUMI} strokeWidth={3 + (i % 3)} opacity={0.75} />;
            })}
            {crack > 0.02 &&
              CRACKS.map((c, i) => (
                <path key={`c${i}`} d={c.d} fill="none" stroke={PAPER} strokeWidth={c.w} strokeLinejoin="miter" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - crack} />
              ))}
          </svg>
          <Sfx text="シーン…" vertical left={812} top={584} size={82} scale={interpolate(sp(f, freezeAt + 2, fps, 300, 14), [0, 1], [1.5, 1])} shadow={ICE} z={22} />
        </>
      )}

      {local < 8 && <div style={{ position: 'absolute', left: wipe, top: -200, width: 520, height: 2400, backgroundColor: SUMI, transform: 'skewX(-14deg)', zIndex: 60 }} />}
    </>
  );
};

const WhyPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, local }) => {
  const strikeAt = cue(scene, 'strike_sayonara') ?? scene.from + 70;
  const stampAt = cue(scene, 'stamp_no') ?? scene.from + 157;
  const enter = sp(f, scene.from, fps, 230, 16);
  const s1 = interpolate(f, [strikeAt, strikeAt + 5], [0, 1], EASE_OUT);
  const s2 = interpolate(f, [strikeAt + 4, strikeAt + 9], [0, 1], EASE_OUT);
  const struck = f >= strikeAt + 5;
  const band = sp(f, strikeAt + 6, fps, 300, 14);
  const droop = sp(f, strikeAt + 8, fps, 200, 12);

  return (
    <>
      <Tone id="d34-why-page" style={{ opacity: 0.3, maskImage: EDGE_MASK, WebkitMaskImage: EDGE_MASK }} />

      <div
        style={{
          position: 'absolute',
          left: 52,
          top: 200,
          width: 888,
          height: 600,
          boxSizing: 'border-box',
          backgroundColor: PAPER,
          border: `6px solid ${SUMI}`,
          boxShadow: `8px 8px 0 ${SUMI}`,
          transform: `translateY(${(1 - enter) * -90}px)`,
        }}
      >
        <Tone id="d34-why-card" style={{ opacity: 0.1 }} />
        <Tab style={{ left: 0, top: 0 }}>GIẢI NGHĨA</Tab>

        <div style={{ position: 'absolute', left: 0, right: 0, top: 86, textAlign: 'center', whiteSpace: 'nowrap', filter: INK_FX }}>
          {Array.from('さようなら').map((c, i) => {
            const p = sp(f, scene.from + 2 + i * 2, fps, 380, 13);
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  fontFamily: JP_SERIF,
                  fontWeight: 900,
                  fontSize: 156,
                  lineHeight: 1,
                  color: struck ? TONE : SUMI,
                  opacity: p > 0 ? 1 : 0,
                  transform: `scale(${interpolate(p, [0, 1], [1.6, 1])})`,
                }}
              >
                {c}
              </span>
            );
          })}
        </div>

        <svg width={876} height={210} viewBox="0 0 876 210" style={{ position: 'absolute', left: 0, top: 66, overflow: 'visible', filter: INK_FX }}>
          {s1 > 0.02 && (
            <>
              <path d="M36 190 Q430 120 842 20" fill="none" stroke={VERMILION} strokeWidth={34} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - s1} />
              <path d="M60 180 Q430 116 820 30" fill="none" stroke={PAPER} strokeWidth={3} opacity={0.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - s1} />
            </>
          )}
          {s2 > 0.02 && (
            <>
              <path d="M40 26 Q440 92 836 186" fill="none" stroke={VERMILION} strokeWidth={34} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - s2} />
              <path d="M64 36 Q440 98 814 176" fill="none" stroke={PAPER} strokeWidth={3} opacity={0.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - s2} />
            </>
          )}
          {struck &&
            [
              [856, 6, 9],
              [868, 34, 5],
              [18, 204, 7],
              [852, 204, 8],
              [16, 14, 6],
            ].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={VERMILION} />)}
        </svg>

        <div style={{ position: 'absolute', left: 0, right: 0, top: 262, textAlign: 'center', fontFamily: HAND, fontWeight: 700, fontSize: 44, lineHeight: 1.2, letterSpacing: 4, color: TONE }}>
          sayōnara
        </div>

        {band > 0 ? (
          <div
            style={{
              position: 'absolute',
              left: 30,
              right: 30,
              top: 342,
              height: 88,
              backgroundColor: SUMI,
              color: PAPER,
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 42,
              paddingTop: 4,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              whiteSpace: 'nowrap',
              boxShadow: `6px 6px 0 ${VERMILION}`,
              transform: `scale(${interpolate(band, [0, 1], [0.7, 1])}) rotate(-0.8deg)`,
            }}
          >
            CHIA TAY RẤT LÂU MỚI GẶP LẠI
          </div>
        ) : (
          <div
            style={{
              position: 'absolute',
              left: 30,
              right: 30,
              top: 342,
              height: 88,
              boxSizing: 'border-box',
              border: `4px dashed ${TONE}`,
              color: TONE,
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 34,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            MANG CẢM GIÁC…
          </div>
        )}

        <div style={{ position: 'absolute', left: 32, top: 446, fontFamily: HAND, fontWeight: 700, fontSize: 26, color: TONE }}>người đi làm · mỗi ngày</div>
        <div style={{ position: 'absolute', left: 30, top: 484, display: 'flex', gap: 10 }}>
          {['T2', 'T3', 'T4', 'T5', 'T6'].map((d, i) => (
            <div
              key={d}
              style={{
                position: 'relative',
                width: 78,
                height: 78,
                boxSizing: 'border-box',
                border: `5px solid ${SUMI}`,
                backgroundColor: PAPER,
                color: SUMI,
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 30,
                paddingTop: 4,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {d}
              <InkCross p={interpolate(f, [stampAt + i * 2, stampAt + i * 2 + 5], [0, 1], CLAMP)} size={56} style={{ position: 'absolute', left: 6, top: 6 }} />
            </div>
          ))}
        </div>
      </div>

      <Hanko f={f} fps={fps} at={stampAt} left={528} top={640} width={352} lines={['KHÔNG DÙNG', 'MỖI NGÀY']} size={46} rot={-7} />

      <div
        style={{
          position: 'absolute',
          left: 52,
          top: 838,
          width: 888,
          height: 524,
          boxSizing: 'border-box',
          backgroundColor: PAPER,
          border: `6px solid ${SUMI}`,
          boxShadow: `8px 8px 0 ${SUMI}`,
          overflow: 'hidden',
          transform: `translateY(${(1 - enter) * 120}px)`,
        }}
      >
        <Img
          src={staticFile(`${ART}bg_office_manga.png`)}
          style={{ position: 'absolute', left: -150, top: -600, width: 1180, height: 2098, opacity: 0.11, transform: `translateX(${-local * 0.25}px)` }}
        />
        <Tone id="d34-why-corner" gap={12} r={3} style={{ opacity: 0.5, maskImage: CORNER_MASK, WebkitMaskImage: CORNER_MASK }} />
        <Tone id="d34-why-floor" style={{ top: 368, height: 144, opacity: 0.24 }} />
        <svg width={876} height={512} viewBox="0 0 876 512" style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M-6 368 Q210 363 440 369 T882 366" fill="none" stroke={SUMI} strokeWidth={6} />
          <path d="M36 468 H250 M300 484 H520 M600 464 H842 M120 498 H360 M640 496 H800" fill="none" stroke={TONE} strokeWidth={3} strokeLinecap="round" />
          <ellipse cx={222 - (1 - enter) * 420} cy={432} rx={140 * (1 - Math.abs(Math.sin(f * 0.42)) * 0.06)} ry={18} fill={SUMI} />
          <ellipse cx={676 + (1 - enter) * 460} cy={438} rx={150} ry={16} fill={SUMI} />
        </svg>
      </div>

      <PoBox left={60} top={880} size={440} dx={(1 - enter) * -420} dy={-Math.abs(Math.sin(f * 0.42)) * 6}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
      </PoBox>

      <Bouquet left={560 + (1 - enter) * 460} top={1000} width={340} rot={6 + droop * 11 + Math.sin(f * 0.08) * 1.5} />
      <div style={{ position: 'absolute', left: 620, top: 1040, zIndex: 34, filter: INK_FX }}>
        <InkCross p={interpolate(f, [strikeAt + 8, strikeAt + 15], [0, 1], CLAMP)} size={210} />
      </div>
    </>
  );
};

const DoorBg: React.FC<{ local: number; toneId: string; shift?: number; zoom?: number }> = ({ local, toneId, shift = 0, zoom = 1.05 }) => (
  <>
    <Img
      src={staticFile(`${ART}bg_doorway_manga.png`)}
      style={{
        position: 'absolute',
        left: -40,
        top: -40,
        width: 1160,
        height: 2000,
        objectFit: 'cover',
        transform: `scale(${zoom + local * 0.0005}) translateX(${shift}px)`,
        transformOrigin: '66% 44%',
      }}
    />
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, mixBlendMode: 'multiply', pointerEvents: 'none' }}>
      <defs>
        <pattern id={toneId} width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <circle cx={8} cy={8} r={4.2} fill={VERMILION} />
        </pattern>
      </defs>
      {[0, 1, 2, 3].map((i) => {
        const x = 470 + i * 130;
        const w = 70 + (i % 2) * 26;
        const sway = Math.sin(local * 0.05 + i) * 14;
        return (
          <polygon
            key={i}
            points={`${x},500 ${x + w},500 ${x + w - 760 + sway},1960 ${x - 900 + sway},1960`}
            fill={`url(#${toneId})`}
            opacity={0.42 + 0.12 * Math.sin(local * 0.09 + i * 1.7)}
          />
        );
      })}
      <circle cx={880} cy={770} r={130 + Math.sin(local * 0.1) * 8} fill={`url(#${toneId})`} opacity={0.5} />
    </svg>
  </>
);

const OsakiniPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, local }) => {
  const revealAt = cue(scene, 'osakini_reveal') ?? scene.from + 46;
  const meaningAt = cue(scene, 'meaning_pop') ?? scene.from + 119;
  const enter = sp(f, scene.from, fps, 230, 16);
  const open = interpolate(f, [revealAt, revealAt + 9], [0, 1], EASE_OUT);
  const ask = 1 - interpolate(f, [revealAt - 3, revealAt + 2], [0, 1], CLAMP);
  const ribbon = pop(f, meaningAt, fps, 320, 11);
  const bowDip = f >= revealAt ? Math.sin(Math.min(1, (f - revealAt) / 14) * Math.PI) * 14 : 0;
  const W = 860;

  return (
    <>
      <DoorBg local={local} toneId="d34-osk-rays" />
      {local < 4 && <AbsoluteFill style={{ backgroundColor: PAPER, opacity: 1 - local / 4 }} />}

      {ask > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 52,
            top: 330,
            width: 888,
            boxSizing: 'border-box',
            backgroundColor: PAPER,
            border: `6px solid ${SUMI}`,
            boxShadow: HARD,
            padding: '20px 16px 14px',
            textAlign: 'center',
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 46,
            lineHeight: 1.1,
            color: SUMI,
            whiteSpace: 'nowrap',
            opacity: ask,
            transform: `scale(${interpolate(enter, [0, 1], [0.8, 1]) * (0.9 + 0.1 * ask)}) rotate(-1deg)`,
          }}
        >
          MUỐN VỀ TRƯỚC Ở CÔNG TY NHẬT?
        </div>
      )}

      {open > 0 && (
        <>
          <div style={{ position: 'absolute', left: 66 + (W / 2) * (1 - open), top: 330, width: W * open, height: 360, overflow: 'hidden', boxShadow: `8px 8px 0 ${SUMI}` }}>
            <div
              style={{
                position: 'absolute',
                left: -(W / 2) * (1 - open),
                top: 0,
                width: W,
                height: 360,
                boxSizing: 'border-box',
                backgroundColor: PAPER,
                borderTop: `6px solid ${SUMI}`,
                borderBottom: `6px solid ${SUMI}`,
              }}
            >
              <Tone id="d34-osk-card" style={{ opacity: 0.1 }} />
              <div style={{ position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', fontFamily: JP_SANS, fontWeight: 700, fontSize: 32, lineHeight: 1, letterSpacing: 10, color: TONE, whiteSpace: 'nowrap' }}>
                おさきにしつれいします
              </div>
              <div style={{ position: 'absolute', left: 0, right: 0, top: 78, textAlign: 'center', whiteSpace: 'nowrap' }}>
                {['お先に', '失礼', 'します'].map((g, i) => {
                  const p = sp(f, revealAt + 5 + i * 5, fps, 360, 12);
                  return (
                    <span
                      key={g}
                      style={{
                        display: 'inline-block',
                        fontFamily: JP_SERIF,
                        fontWeight: 900,
                        fontSize: 94,
                        lineHeight: 1.1,
                        color: SUMI,
                        opacity: p > 0 ? 1 : 0,
                        transform: `scale(${interpolate(p, [0, 1], [1.5, 1])})`,
                      }}
                    >
                      {g}
                    </span>
                  );
                })}
              </div>
              <div style={{ position: 'absolute', left: 70, right: 70, top: 200, height: 5, backgroundColor: VERMILION }} />
              <div style={{ position: 'absolute', left: 0, right: 0, top: 216, textAlign: 'center', fontFamily: HAND, fontWeight: 700, fontSize: 42, lineHeight: 1.3, color: SUMI, whiteSpace: 'nowrap' }}>
                osaki ni shitsurei shimasu
              </div>
              <div style={{ position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 28, lineHeight: 1.2, letterSpacing: 2, color: TONE }}>
                CÂU CHÀO KHI VỀ TRƯỚC
              </div>
            </div>
          </div>
          {[-1, 1].map((s) => (
            <div
              key={s}
              style={{
                position: 'absolute',
                left: 66 + W / 2 + s * (W / 2) * open - 12,
                top: 318,
                width: 24,
                height: 384,
                backgroundColor: SUMI,
                borderRadius: 6,
                boxShadow: `0 0 0 4px ${PAPER}`,
              }}
            />
          ))}
        </>
      )}

      <Hanko f={f} fps={fps} at={revealAt + 18} left={716} top={296} width={204} lines={['CHUẨN', 'CÔNG SỞ']} size={34} rot={8} />

      {ribbon > 0 && (
        <div style={{ position: 'absolute', left: 106, top: 716, width: 780, height: 110, transform: `rotate(-2deg) scale(${ribbon})`, zIndex: 30 }}>
          <svg width={780} height={110} viewBox="0 0 780 110" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
            <polygon points="0,0 780,0 744,55 780,110 0,110 36,55" fill={SUMI} transform="translate(8 8)" />
            <polygon points="0,0 780,0 744,55 780,110 0,110 36,55" fill={VERMILION} stroke={SUMI} strokeWidth={6} strokeLinejoin="miter" />
          </svg>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 780,
              height: 110,
              paddingTop: 6,
              boxSizing: 'border-box',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 56,
              letterSpacing: 1,
              color: PAPER,
              whiteSpace: 'nowrap',
            }}
          >
            EM XIN PHÉP VỀ TRƯỚC
          </div>
        </div>
      )}
      <Sparkle left={60} top={690} size={74} p={sp(f, meaningAt + 3, fps, 320, 11)} rot={f * 2} />
      <Sparkle left={858} top={790} size={58} p={sp(f, meaningAt + 6, fps, 320, 11)} rot={-f * 2} fill={VERMILION} />

      <PoBox left={250} top={890} size={460} dx={(1 - enter) * 520} dy={bowDip - Math.abs(Math.sin(f * 0.42)) * 5}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
      </PoBox>
    </>
  );
};

const Colleague: React.FC<{ f: number; left: number; top: number }> = ({ f, left, top }) => {
  const swing = Math.sin(f * 0.5);
  const vel = Math.cos(f * 0.5);
  return (
    <svg width={300} height={590} viewBox="0 0 300 590" style={{ position: 'absolute', left, top, overflow: 'visible', zIndex: 26 }}>
      <path d="M-4 590 L8 330 Q12 262 78 240 L104 228 L160 228 L186 240 Q252 262 256 330 L268 590 Z" fill={SUMI} stroke={RIM} strokeWidth={6} strokeLinejoin="round" />
      <path d="M36 590 L48 384 M132 404 V590 M40 344 H84" fill="none" stroke={RIM} strokeWidth={3} strokeLinecap="round" opacity={0.6} />
      <circle cx={132} cy={436} r={5} fill={RIM} />
      <rect x={112} y={186} width={40} height={50} fill={SUMI} stroke={RIM} strokeWidth={5} />
      <polygon points="94,232 170,232 132,400" fill={RIM} />
      <path d="M94 232 L66 286 L88 296 L132 400 L176 296 L198 286 L170 232" fill="none" stroke={RIM} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M104 228 L132 258 L110 274 L94 240 Z M160 228 L132 258 L154 274 L170 240 Z" fill={RIM} stroke={SUMI} strokeWidth={4} strokeLinejoin="round" />
      <path d="M123 256 H141 L138 274 H126 Z M126 274 H138 L144 338 L132 356 L120 338 Z" fill={VERMILION} stroke={SUMI} strokeWidth={3} strokeLinejoin="round" />
      <path
        d="M132 202 Q176 200 194 160 Q212 158 210 136 Q208 122 198 124 Q204 96 196 78 L214 64 L188 58 Q182 40 166 36 L172 16 L148 28 Q132 22 114 28 L98 12 L94 36 Q74 44 68 66 L46 62 L62 84 Q58 104 66 124 Q56 122 54 136 Q52 158 70 160 Q88 200 132 202 Z"
        fill={SUMI}
        stroke={RIM}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <path d="M186 96 Q196 128 184 164" fill="none" stroke={RIM} strokeWidth={4} strokeLinecap="round" opacity={0.9} />
      <path d="M152 46 Q172 50 184 70 M118 44 Q100 50 90 70" fill="none" stroke={RIM} strokeWidth={3.5} strokeLinecap="round" opacity={0.75} />
      <g transform={`rotate(${5 + swing * 8} 236 276)`}>
        <path d="M210 288 L244 150 L282 158 L262 322 Z" fill={SUMI} />
        <path d="M210 288 L244 150 L282 158 L262 322" fill="none" stroke={RIM} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
        <polygon points="242,156 284,164 288,140 246,132" fill={RIM} stroke={SUMI} strokeWidth={4} strokeLinejoin="round" />
        <ellipse cx={268} cy={108} rx={27} ry={29} fill={RIM} />
        {HAND_BONES.map(([x1, y1, x2, y2], i) => (
          <line key={`r${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={RIM} strokeWidth={23} strokeLinecap="round" />
        ))}
        <ellipse cx={268} cy={108} rx={22} ry={24} fill={SUMI} />
        {HAND_BONES.map(([x1, y1, x2, y2], i) => (
          <line key={`k${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={SUMI} strokeWidth={13} strokeLinecap="round" />
        ))}
      </g>
      {WAVE_ARCS.map((a, i) =>
        vel * a.side > 0 ? (
          <g key={i} fill="none" strokeLinecap="round">
            <path d={a.d} stroke={RIM} strokeWidth={11} />
            <path d={a.d} stroke={SUMI} strokeWidth={5} />
          </g>
        ) : null,
      )}
    </svg>
  );
};

const OTSUKARE_BUBBLE = 'M60 0 H740 Q800 0 800 60 V240 Q800 300 740 300 H700 L668 410 L596 300 H60 Q0 300 0 240 V60 Q0 0 60 0 Z';

const ReplyPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, local }) => {
  const b2 = scene.beats[1];
  const popAt = cue(scene, 'otsukare_pop') ?? scene.from + 19;
  const okAt = cue(scene, 'otsukare_ok') ?? scene.from + 92;
  const swipeAt = cue(scene, 'matane_swipe') ?? (b2?.from ?? scene.from + 126) + 12;
  const doneAt = cue(scene, 'matane_done') ?? swipeAt + 82;
  const enter = sp(f, scene.from, fps, 230, 16);
  const sw = interpolate(f, [swipeAt, swipeAt + 8], [0, 1], EASE_OUT);
  const move = sp(f, swipeAt, fps, 170, 17);
  const bubble = sp(f, popAt, fps, 300, 13);
  const ok = pop(f, okAt, fps, 320, 12);
  const bounce = f >= doneAt ? 0.09 * Math.exp(-(f - doneAt) / 5) : 0;

  return (
    <>
      <DoorBg local={local} toneId="d34-rep-rays" shift={-46} zoom={1.12} />

      {sw < 1 && (
        <>
          <div style={{ position: 'absolute', left: 52, top: 200, width: 888, height: 470, transform: `translate(${sw * 1150}px, ${(1 - enter) * -90}px)`, zIndex: 22 }}>
            <div style={{ position: 'absolute', left: 0, top: 0, width: 888, height: 470, boxSizing: 'border-box', backgroundColor: 'rgba(250, 246, 238, 0.93)', border: `6px solid ${SUMI}`, boxShadow: `8px 8px 0 ${SUMI}`, overflow: 'hidden' }}>
              <Tone id="d34-rep-panel" style={{ opacity: 0.14 }} />
            </div>
            <Tab style={{ left: 0, top: 0 }}>ĐỒNG NGHIỆP Ở LẠI SẼ ĐÁP</Tab>
            {f < popAt &&
              [0, 1, 2].map((i) => (
                <div key={i} style={{ position: 'absolute', left: 380 + i * 54, top: 230 - Math.abs(Math.sin(f * 0.5 + i * 0.9)) * 22, width: 26, height: 26, borderRadius: 13, backgroundColor: SUMI }} />
              ))}
            <div style={{ position: 'absolute', left: 44, top: 78, width: 800, height: 300, transform: `scale(${bubble})`, transformOrigin: '82% 100%' }}>
              <svg width={800} height={420} viewBox="0 0 800 420" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
                <path d={OTSUKARE_BUBBLE} fill={SUMI} transform="translate(8 8)" />
                <path d={OTSUKARE_BUBBLE} fill={PAPER} stroke={SUMI} strokeWidth={7} strokeLinejoin="round" />
              </svg>
              <div style={{ position: 'absolute', left: 0, top: 0, width: 800, height: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ fontFamily: JP_SANS, fontWeight: 700, fontSize: 30, lineHeight: 1.2, letterSpacing: 8, color: TONE, whiteSpace: 'nowrap' }}>おつかれさまでした</div>
                <div style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 94, lineHeight: 1.16, color: SUMI, whiteSpace: 'nowrap' }}>お疲れ様でした</div>
                <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 38, lineHeight: 1.2, color: SUMI, whiteSpace: 'nowrap' }}>otsukaresama deshita</div>
              </div>
            </div>
          </div>

          {ok > 0 && (
            <div
              style={{
                position: 'absolute',
                left: 52,
                top: 706,
                display: 'flex',
                alignItems: 'center',
                backgroundColor: PAPER,
                border: `6px solid ${SUMI}`,
                boxShadow: HARD,
                transform: `translateX(${sw * -1100}px) rotate(-1.5deg) scale(${ok})`,
                transformOrigin: '10% 50%',
                zIndex: 27,
              }}
            >
              <div style={{ width: 96, height: 96, backgroundColor: VERMILION, borderRight: `6px solid ${SUMI}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <InkCheck p={interpolate(f, [okAt + 2, okAt + 9], [0, 1], CLAMP)} size={64} color={PAPER} />
              </div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 54, lineHeight: 1, color: SUMI, padding: '8px 26px 0', whiteSpace: 'nowrap' }}>HÔM NAY VẤT VẢ RỒI</div>
            </div>
          )}

          <div style={{ position: 'absolute', left: 0, top: 0, transform: `translate(${(1 - enter) * 460 + sw * 520}px, ${-Math.abs(Math.sin(f * 0.3)) * 5}px)`, zIndex: 26 }}>
            <Colleague f={f} left={548} top={812} />
          </div>
        </>
      )}

      {f >= swipeAt && (
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `translateX(${(1 - sw) * -1120}px)`, zIndex: 24 }}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, clipPath: 'polygon(0px 190px, 1080px 190px, 1080px 730px, 0px 850px)', backgroundColor: PAPER }}>
            <Tone id="d34-mata-tone" color={VERMILION} gap={18} r={4} angle={30} style={{ opacity: 0.36 }} />
            <FocusLines cx={150} cy={480} inner={420} seed={3} count={34} color={VERMILION} opacity={0.22} spin={f * 0.004} />
          </div>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
            <line x1={0} y1={864} x2={1080} y2={744} stroke={VERMILION} strokeWidth={8} />
            <line x1={0} y1={850} x2={1080} y2={730} stroke={SUMI} strokeWidth={9} />
            <line x1={0} y1={190} x2={1080} y2={190} stroke={SUMI} strokeWidth={7} />
          </svg>

          <Tab style={{ left: 64, top: 214 }}>CHÀO BẠN THÂN MỖI NGÀY</Tab>
          <div style={{ position: 'absolute', left: 64, top: 284, whiteSpace: 'nowrap' }}>
            {Array.from('またね').map((c, i) => {
              const p = sp(f, swipeAt + 5 + i * 3, fps, 360, 12);
              return (
                <span
                  key={i}
                  style={{
                    display: 'inline-block',
                    fontFamily: JP_SANS,
                    fontWeight: 900,
                    fontSize: 196,
                    lineHeight: 1,
                    color: SUMI,
                    WebkitTextStroke: `10px ${PAPER}`,
                    paintOrder: 'stroke fill',
                    textShadow: `8px 8px 0 ${VERMILION}`,
                    opacity: p > 0 ? 1 : 0,
                    transform: `scale(${interpolate(p, [0, 1], [0.3, 1]) + bounce}) rotate(${Math.sin(f * 0.16 + i) * 1.6}deg)`,
                  }}
                >
                  {c}
                </span>
              );
            })}
          </div>
          <div style={{ position: 'absolute', left: 684, top: 318, fontFamily: HAND, fontWeight: 700, fontSize: 60, lineHeight: 1, color: SUMI, whiteSpace: 'nowrap', transform: 'rotate(-4deg)' }}>mata ne</div>
          <div
            style={{
              position: 'absolute',
              left: 686,
              top: 410,
              backgroundColor: VERMILION,
              color: PAPER,
              border: `5px solid ${SUMI}`,
              boxShadow: `5px 5px 0 ${SUMI}`,
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 38,
              lineHeight: 1,
              padding: '10px 18px 6px',
              whiteSpace: 'nowrap',
              transform: `rotate(3deg) scale(${sp(f, swipeAt + 16, fps, 340, 12)})`,
            }}
          >
            BẠN THÂN
          </div>
          <div
            style={{
              position: 'absolute',
              left: 64,
              top: 530,
              backgroundColor: PAPER,
              color: SUMI,
              border: `6px solid ${SUMI}`,
              boxShadow: HARD,
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 46,
              lineHeight: 1.1,
              letterSpacing: 1,
              padding: '12px 24px 6px',
              whiteSpace: 'nowrap',
              transform: `rotate(-1.5deg) scale(${sp(f, swipeAt + 12, fps, 320, 13)})`,
              transformOrigin: '0% 50%',
            }}
          >
            CHÀO BẠN THÂN · TỰ NHIÊN
          </div>

          <Sparkle left={24} top={236} size={70} p={sp(f, doneAt, fps, 320, 11)} rot={f * 2} />
          <Sparkle left={640} top={236} size={84} p={sp(f, doneAt + 2, fps, 320, 11)} rot={-f * 2} fill={VERMILION} />
          <Sparkle left={40} top={596} size={62} p={sp(f, doneAt + 4, fps, 320, 11)} rot={f * 3} />
          <Sparkle left={872} top={520} size={56} p={sp(f, doneAt + 5, fps, 320, 11)} rot={-f * 3} />
        </div>
      )}

      <Whoosh p={interpolate(f, [swipeAt - 1, swipeAt + 9], [0, 1], CLAMP)} seed={11} />

      <PoBox left={lerp(move, 52, 500)} top={890} size={430} flip={move > 0.5} dx={(1 - enter) * -420} dy={-Math.abs(Math.sin(f * 0.42)) * 6}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
      </PoBox>
    </>
  );
};

const OutroPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat }) => {
  const cta2 = scene.beats[1]?.from ?? scene.from + 116;
  const commentAt = cue(scene, 'comment_pop') ?? scene.from + 71;
  const pingAt = cue(scene, 'langoo_ping') ?? cta2 + 42;
  const loopAt = cue(scene, 'loop_bouquet') ?? scene.to - 35;
  const t = f - scene.to;
  const enter = sp(f, scene.from, fps, 230, 17);
  const wipe = pageWipe(f, scene.to);
  const grab = sp(f, loopAt, fps, 280, 12);
  const hop = f >= loopAt ? Math.sin(Math.min(1, (f - loopAt) / 10) * Math.PI) * 34 : 0;
  const dash = interpolate(f, [loopAt, loopAt + 9], [0, 1], EASE_OUT);
  const shock = tl.moods.shock;
  const kShock = Math.round((8 * Math.max(1, shock.b - shock.a) * fps) / 24) + t;
  const comment = sp(f, commentAt, fps, 320, 12) * interpolate(f, [pingAt - 5, pingAt - 1], [1, 0], CLAMP);
  const ping = sp(f, pingAt, fps, 300, 11);
  const talk = Math.abs(Math.sin(f * 0.42)) * 6;

  const rows = [
    { jp: 'さようなら', vi: 'tránh nói lúc tan làm', kind: 'no' },
    { jp: 'お先に失礼します', vi: 'em xin phép về trước', kind: 'yes' },
    { jp: 'お疲れ様でした · またね', vi: 'đáp lại · chào bạn thân', kind: 'reply' },
  ];

  return (
    <>
      <Tone id="d34-out-page" style={{ opacity: 0.3, maskImage: EDGE_MASK, WebkitMaskImage: EDGE_MASK }} />

      {wipe.p < 1 && (
        <div
          style={{
            position: 'absolute',
            left: 52,
            top: 196,
            width: 888,
            display: 'flex',
            flexDirection: 'column',
            gap: 22,
            transform: `translateY(${(1 - enter) * 70}px)`,
          }}
        >
          <div style={{ position: 'relative', boxSizing: 'border-box', backgroundColor: PAPER, border: `6px solid ${SUMI}`, boxShadow: `8px 8px 0 ${SUMI}`, overflow: 'hidden' }}>
            <Tone id="d34-out-card" style={{ opacity: 0.1 }} />
            <div style={{ position: 'relative', backgroundColor: SUMI, color: PAPER, fontFamily: FONT, fontWeight: 900, fontSize: 34, lineHeight: 1, padding: '14px 20px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', whiteSpace: 'nowrap' }}>
              <span>THẺ BỎ TÚI · CHÀO LÚC TAN LÀM</span>
              <span style={{ backgroundColor: PAPER, color: VERMILION, fontSize: 28, padding: '6px 12px 2px' }}>LƯU LẠI</span>
            </div>
            {rows.map((r, i) => {
              const at = scene.from + 4 + i * 5;
              const p = sp(f, at, fps, 260, 16);
              const draw = interpolate(f, [at + 8, at + 15], [0, 1], CLAMP);
              const yes = r.kind === 'yes';
              return (
                <div
                  key={r.jp}
                  style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 20,
                    padding: '12px 18px 10px',
                    margin: yes ? '4px 10px' : 0,
                    border: yes ? `7px solid ${VERMILION}` : undefined,
                    boxShadow: yes ? `5px 5px 0 ${SUMI}` : undefined,
                    backgroundColor: yes ? PAPER : undefined,
                    opacity: Math.min(1, p * 2),
                    transform: `translateX(${(1 - p) * 240}px)`,
                  }}
                >
                  <div
                    style={{
                      flex: 'none',
                      width: 92,
                      height: 92,
                      boxSizing: 'border-box',
                      border: `5px solid ${SUMI}`,
                      backgroundColor: yes ? VERMILION : r.kind === 'reply' ? SUMI : PAPER,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {r.kind === 'no' && <InkCross p={draw} size={58} />}
                    {yes && <InkCheck p={draw} size={58} color={PAPER} />}
                    {r.kind === 'reply' && (
                      <svg width={62} height={62} viewBox="0 0 100 100">
                        <path d="M14 14 H86 V66 H52 L30 88 V66 H14 Z" fill="none" stroke={PAPER} strokeWidth={9} strokeLinejoin="round" />
                        <path d="M32 40 H68" fill="none" stroke={PAPER} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
                      </svg>
                    )}
                  </div>
                  <div>
                    <div style={{ position: 'relative', display: 'inline-block', fontFamily: JP_SANS, fontWeight: 900, fontSize: r.kind === 'reply' ? 50 : 60, lineHeight: 1.2, color: r.kind === 'no' ? TONE : SUMI, whiteSpace: 'nowrap' }}>
                      {r.jp}
                      {r.kind === 'no' && (
                        <div style={{ position: 'absolute', left: -8, right: -8, top: '46%', height: 9, backgroundColor: VERMILION, transform: `rotate(-3deg) scaleX(${draw})`, transformOrigin: '0% 50%' }} />
                      )}
                    </div>
                    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, lineHeight: 1.2, color: yes ? VERMILION : TONE, whiteSpace: 'nowrap' }}>{r.vi}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {scene.props?.teaser && (
            <div
              style={{
                backgroundColor: SUMI,
                color: PAPER,
                boxShadow: `6px 6px 0 ${VERMILION}`,
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 29,
                lineHeight: 1.25,
                padding: '12px 20px 8px',
                textAlign: 'center',
                transform: `scale(${sp(f, scene.from + 20, fps, 260, 16)})`,
              }}
            >
              {scene.props.teaser}
            </div>
          )}
        </div>
      )}

      {comment > 0 && (
        <div style={{ position: 'absolute', left: 470, top: 884, width: 470, height: 150, transform: `scale(${comment}) rotate(${Math.sin(f * 0.3) * 1.2}deg)`, transformOrigin: '0% 60%', zIndex: 30 }}>
          <svg width={470} height={150} viewBox="0 0 470 150" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
            <path d="M30 0 H434 Q464 0 464 30 V120 Q464 150 434 150 H30 Q0 150 0 120 V96 L-44 110 L0 62 V30 Q0 0 30 0 Z" fill={SUMI} transform="translate(6 6)" />
            <path d="M30 0 H434 Q464 0 464 30 V120 Q464 150 434 150 H30 Q0 150 0 120 V96 L-44 110 L0 62 V30 Q0 0 30 0 Z" fill={PAPER} stroke={SUMI} strokeWidth={6} strokeLinejoin="round" />
          </svg>
          <div style={{ position: 'absolute', left: 0, top: 0, width: 464, height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
            <svg width={78} height={78} viewBox="0 0 100 100">
              <path d="M12 14 H88 V68 H50 L28 90 V68 H12 Z" fill={VERMILION} stroke={SUMI} strokeWidth={7} strokeLinejoin="round" />
              {[32, 50, 68].map((x, i) => (
                <circle key={x} cx={x} cy={41 - Math.abs(Math.sin(f * 0.4 + i)) * 6} r={6.5} fill={PAPER} />
              ))}
            </svg>
            <div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, lineHeight: 1.05, color: VERMILION, whiteSpace: 'nowrap' }}>BÌNH LUẬN</div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, lineHeight: 1.05, color: SUMI, whiteSpace: 'nowrap' }}>THÚ NHẬN ĐI!</div>
            </div>
          </div>
        </div>
      )}

      {ping > 0 && wipe.p < 1 && (
        <div style={{ position: 'absolute', left: 452, top: 880, transform: `rotate(-2deg) scale(${ping})`, transformOrigin: '20% 60%', zIndex: 30 }}>
          <div style={{ display: 'inline-block', backgroundColor: PAPER, color: SUMI, border: `4px solid ${SUMI}`, fontFamily: FONT, fontWeight: 900, fontSize: 26, lineHeight: 1, padding: '9px 14px 5px', whiteSpace: 'nowrap' }}>
            ÔN CÂU CÔNG SỞ MIỄN PHÍ
          </div>
          <div
            style={{
              marginTop: 8,
              backgroundColor: SUMI,
              color: PAPER,
              border: `5px solid ${SUMI}`,
              boxShadow: `8px 8px 0 ${VERMILION}`,
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 72,
              lineHeight: 1.1,
              padding: '6px 28px 0',
              whiteSpace: 'nowrap',
            }}
          >
            langoo.org
          </div>
        </div>
      )}

      {wipe.p < 1 && (
        <>
          {dash > 0 && dash < 1 && (
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, zIndex: 31, pointerEvents: 'none' }}>
              {[0, 1, 2, 3].map((i) => {
                const x0 = 632 + i * 14 + dash * 40;
                return <line key={i} x1={x0} y1={1092 + i * 46} x2={x0 + (150 - i * 24) * (1 - dash)} y2={1092 + i * 46} stroke={SUMI} strokeWidth={7 - i} strokeLinecap="round" />;
              })}
            </svg>
          )}
          <PoBox left={40} top={900} size={420} dx={(1 - enter) * -420} dy={-talk - hop}>
            <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
          </PoBox>
          <Bouquet
            left={330 - grab * 34 - (1 - enter) * 420}
            top={1050 - grab * 14 - hop * 0.4}
            width={320}
            rot={lerp(grab, 3 + Math.sin(f * 0.1) * 2, -9)}
          />
        </>
      )}

      {wipe.next && (
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, clipPath: wipe.next, zIndex: 60 }}>
          <HookTableau t={t} fps={fps} lines={tl.scenes[0]?.props?.lines ?? COVER} />
          <PoBox left={PO_HOME.left} top={PO_HOME.top} size={PO_HOME.size} dx={Math.sin(t * 2.3) * 3.5} dy={Math.cos(t * 2.9) * 3}>
            <PoSprite tl={tl} mood="shock" k={kShock} style={FILL} />
          </PoBox>
          <Bouquet
            left={BQ_HOME.left + Math.sin(t * 2.6 + 1) * 4}
            top={BQ_HOME.top + Math.cos(t * 2.2) * 4}
            width={BQ_HOME.width}
            rot={-4 + Math.sin(t * 2.1) * 2.2}
          />
        </div>
      )}
    </>
  );
};

const D34Manga: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const local = f - scene.from;
  const phase: string = scene.props?.phase ?? 'hook';
  const hits = (SHAKES[phase] ?? []).map((n) => cue(scene, n));
  const p: PhaseProps = { tl, scene, f, fps, beat, local };

  const nudge = beat.ytSubNudge;
  const hide = nudge === undefined ? 0 : interpolate(f, [nudge - 4, nudge, nudge + 78, nudge + 84], [0, 1, 1, 0], CLAMP);
  const wipe = phase === 'outro' ? pageWipe(f, scene.to) : undefined;

  return (
    <AbsoluteFill style={{ backgroundColor: PAPER, overflow: 'hidden' }}>
      <InkDefs />
      <AbsoluteFill style={{ transform: `translate(${shake(f, hits, 9)}px, ${shake(f + 1, hits, 6)}px)` }}>
        {phase === 'hook' && <HookPhase {...p} />}
        {phase === 'flashback' && <FlashbackPhase {...p} />}
        {phase === 'why' && <WhyPhase {...p} />}
        {phase === 'osakini' && <OsakiniPhase {...p} />}
        {phase === 'reply' && <ReplyPhase {...p} />}
        {phase === 'outro' && <OutroPhase {...p} />}
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: wipe?.old }}>
        <ChapterBar chapter={tl.day} step={STEP[phase] ?? 0} detail={phase === 'hook' ? 0 : 1} hide={hide} />
        <MangaCaption beat={beat} f={f} fps={fps} hideAtZero={phase === 'hook'} opacity={1} />
      </AbsoluteFill>
      {wipe?.next && (
        <>
          <AbsoluteFill style={{ clipPath: wipe.next }}>
            <ChapterBar chapter={tl.day} step={0} detail={0} hide={0} />
          </AbsoluteFill>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, zIndex: 70, pointerEvents: 'none' }}>
            <line x1={wipe.xt} y1={-40} x2={wipe.xb} y2={1960} stroke={SUMI} strokeWidth={8} />
            <line x1={wipe.xt + 20} y1={-40} x2={wipe.xb + 20} y2={1960} stroke={SUMI} strokeWidth={3} />
          </svg>
        </>
      )}
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = {
  d34_manga: D34Manga,
};
