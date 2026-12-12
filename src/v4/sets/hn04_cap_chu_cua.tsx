// Pure 2D Showa enamel-sign wall for `hn04-cap-chu-cua`: riveted porcelain-enamel plates on a cedar wall, sumi-ink mnemonics painted straight onto the enamel; only Pô.
// The lift doors that clamp the boss's tie open the story, and the same doors sweep the last frames back to frame 0 so the video loops.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile } from 'remotion';
import { CLAMP, PoSprite, SetProps, beatAt, cue, shake, textOf } from '../kit';
import { FONT, JP_SANS, pop } from '../ui';

const RED = '#C43628';
const COBALT = '#1F4A78';
const CREAM = '#F7F0DF';
const MUSTARD = '#D89C2B';
const RUST = '#6E3822';
const INK = '#1C1814';
const DOOR = '#93A07C';
const DOOR_SHADE = '#7F8D6A';
const DOOR_EDGE = '#57483A';
const FUR = '#F6E7D3';
const FUR_LINE = '#3B2A21';
const SKIN = '#EDCBA2';
const SUIT = '#1A3555';
const SUIT_LAPEL = '#284E7A';
const TROUSER = '#474C56';
const SHOE = '#26201C';
const LEATHER = '#9A622F';
const LEATHER_DARK = '#74431F';
const ART = 'episodes/hn04-cap-chu-cua/art/';
const FILL = { width: '100%', height: '100%', left: 0, top: 0 } as const;
const ROUGH = 'url(#hn04-rough)';
const EASE_OUT = { ...CLAMP, easing: Easing.out(Easing.cubic) };
const EASE_IN = { ...CLAMP, easing: Easing.in(Easing.quad) };

type BeatT = SetProps['scene']['beats'][number];
type SceneT = SetProps['scene'];
type PhaseProps = SetProps & { beat: BeatT };
type CoverLine = { t: string; accent?: boolean };

const COVER: CoverLine[] = [{ t: 'BẤM NHẦM NÚT THANG MÁY,' }, { t: 'KẸP LUÔN SẾP!', accent: true }];
const LOBBY_DY = 247;
const OPEN = { x0: 250, x1: 831, top: 651, bottom: 1804 };
const CX = 540;
const LEAF = 291;
const DIAL = { cx: 540, cy: 533, r: 158 };
const PINCH_Y = 900;
const GRIP_Y = 1216;
const HIP_Y = GRIP_Y + 74;
const MIRROR = 'translate(1080 0) scale(-1 1)';
const ARM = `M484 934 L480 1090 L524 ${GRIP_Y}`;
const SHEETS = [
  { x: 0, y: 910, vx: -9, vy: -21, spin: 10 },
  { x: 0, y: 910, vx: 8, vy: -25, spin: -12 },
  { x: -14, y: HIP_Y - 40, vx: -6.5, vy: -30, spin: -9 },
  { x: 14, y: HIP_Y - 40, vx: 5, vy: -34, spin: 13 },
];
const WIPE = 18;
const WIPE_SHUT = 8;
const PW = 420;
const PH = 680;
const STEP: Record<string, number> = { pair1: 1, pair2: 2, pair3: 3, pair4: 4, outro: 5 };
const STEP_NAMES = ['THANG MÁY', 'CỬA KÍNH', 'LỐI ĐI', 'TAXI · BÃI XE', 'LƯU LẠI NHA!'];
const SHAKES: Record<string, string[]> = {
  hook: ['door_slam'],
  pair1: ['p1_sign', 'p1_slam'],
  pair2: ['p2_sign', 'p2_bow'],
  pair3: ['p3_in', 'p3_out'],
  pair4: ['p4_full', 'p4_done'],
  outro: ['langoo_ping'],
};
const GALLERY: { k: string; m: string; face: string; rim: string; ink: string }[] = [
  { k: '開', m: 'MỞ', face: COBALT, rim: CREAM, ink: CREAM },
  { k: '閉', m: 'ĐÓNG', face: RED, rim: CREAM, ink: CREAM },
  { k: '引', m: 'KÉO', face: CREAM, rim: COBALT, ink: COBALT },
  { k: '押', m: 'ĐẨY', face: CREAM, rim: RED, ink: RED },
  { k: '入口', m: 'VÀO', face: COBALT, rim: CREAM, ink: CREAM },
  { k: '出口', m: 'RA', face: RED, rim: MUSTARD, ink: CREAM },
  { k: '空', m: 'TRỐNG', face: COBALT, rim: CREAM, ink: CREAM },
  { k: '満', m: 'HẾT CHỖ', face: RED, rim: CREAM, ink: CREAM },
];

const rnd = (i: number, salt = 0) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const lerp = (p: number, a: number, b: number) => a + (b - a) * p;
const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const sp = (f: number, at: number, fps: number, stiffness = 240, damping = 15) =>
  f < at ? 0 : spring({ frame: f - at, fps, config: { stiffness, damping } });
const draw = (f: number, at: number, len = 9) => interpolate(f, [at, at + len], [0, 1], EASE_OUT);
const cueAt = (scene: SceneT, name: string, fallback: number) => cue(scene, name) ?? scene.from + fallback;
const jaOn = (b: BeatT | undefined, f: number) => {
  const ja = b?.ja;
  return ja !== undefined && f >= ja.from && f < ja.to;
};
const spokenAt = (b: BeatT | undefined, idx: number): number | undefined => {
  if (!b) return undefined;
  let pos = 0;
  let n = -1;
  for (const s of b.say.segs) {
    if (s.hl && ++n === idx) {
      const mark = b.say.marks.find(([, ce]) => ce > pos);
      return mark ? b.from + mark[0] : undefined;
    }
    pos += s.t.length;
  }
  return undefined;
};
const arrow = (x1: number, y1: number, x2: number, y2: number, head = 26) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const wing = (da: number) => `${(x2 - Math.cos(a + da) * head).toFixed(1)} ${(y2 - Math.sin(a + da) * head).toFixed(1)}`;
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} M${wing(0.6)} L${x2.toFixed(1)} ${y2.toFixed(1)} L${wing(-0.6)}`;
};
const pinch = (y: number) =>
  `M${CX - 20} ${(y - 12).toFixed(1)} L${CX - 7} ${y.toFixed(1)} L${CX - 20} ${(y + 12).toFixed(1)} M${CX + 20} ${(y - 12).toFixed(1)} L${CX + 7} ${y.toFixed(1)} L${CX + 20} ${(y + 12).toFixed(1)}`;
const chipShape = (cx: number, cy: number, r: number, seed: number, k = 1) =>
  Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2;
    const rr = r * k * (0.6 + rnd(i, seed) * 0.55);
    return `${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr * 0.8).toFixed(1)}`;
  }).join(' ');
const chipsOf = (w: number, h: number, seed: number, n: number) =>
  Array.from({ length: n }, (_, i) => {
    const side = Math.floor(rnd(i, seed) * 4);
    const t = 0.12 + rnd(i, seed + 1) * 0.76;
    const r = 12 + rnd(i, seed + 2) * Math.min(20, h * 0.08);
    const x = side === 1 ? w - 3 : side === 3 ? 3 : t * w;
    const y = side === 0 ? 3 : side === 2 ? h - 3 : t * h;
    return { x, y, r, s: seed * 10 + i };
  });

const Defs: React.FC = () => (
  <svg width={0} height={0} style={{ position: 'absolute' }}>
    <defs>
      <filter id="hn04-rough" x="-8%" y="-12%" width="116%" height="124%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={11} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={5} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  </svg>
);

const Layer: React.FC<{ z: number; children: React.ReactNode }> = ({ z, children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, zIndex: z, overflow: 'visible', pointerEvents: 'none' }}>
    {children}
  </svg>
);

const Rivet: React.FC<{ x: number; y: number; r?: number; rot?: number }> = ({ x, y, r = 9, rot = 30 }) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})`}>
    <circle r={r} fill={MUSTARD} stroke={INK} strokeWidth={3} />
    <line x1={-r * 0.55} y1={0} x2={r * 0.55} y2={0} stroke={RUST} strokeWidth={2.4} strokeLinecap="round" />
  </g>
);

const FlyRivet: React.FC<{ x: number; y: number; vx: number; vy: number; a: number }> = ({ x, y, vx, vy, a }) => {
  const py = y + vy * a + 0.75 * a * a;
  return a < 0 || py > 1330 ? null : <Rivet x={x + vx * a} y={py} rot={a * 31} />;
};

const Stroke: React.FC<{ d: string; p?: number; color?: string; w?: number; halo?: string }> = ({ d, p = 1, color = INK, w = 10, halo }) => {
  if (p <= 0) return null;
  const dash = p < 1 ? { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p } : {};
  return (
    <>
      {halo && <path d={d} fill="none" stroke={halo} strokeWidth={w + 8} strokeLinecap="round" strokeLinejoin="round" {...dash} />}
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" {...dash} />
    </>
  );
};

const Paint: React.FC<{
  x: number;
  y: number;
  size: number;
  fill: string;
  jp?: boolean;
  shadow?: number;
  anchor?: 'start' | 'middle' | 'end';
  track?: number;
  children: React.ReactNode;
}> = ({ x, y, size, fill, jp = false, shadow = 0.045, anchor = 'middle', track, children }) => {
  const off = Math.max(2, size * shadow);
  const common = { textAnchor: anchor, fontFamily: jp ? JP_SANS : FONT, fontWeight: jp ? 900 : 800, fontSize: size, letterSpacing: track } as const;
  return (
    <>
      {shadow > 0 && fill !== INK && (
        <text x={x + off} y={y + off * 1.2} fill={INK} {...common}>
          {children}
        </text>
      )}
      <text x={x} y={y} fill={fill} {...common}>
        {children}
      </text>
    </>
  );
};

type PlateProps = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  face: string;
  rim?: string;
  seed?: number;
  chips?: number;
  rot?: number;
  scale?: number;
  scaleY?: number;
  dx?: number;
  dy?: number;
  origin?: string;
  z?: number;
  dim?: number;
  rivets?: boolean[];
  children?: React.ReactNode;
  over?: React.ReactNode;
};

const Plate: React.FC<PlateProps> = ({
  id,
  x,
  y,
  w,
  h,
  face,
  rim = CREAM,
  seed = 1,
  chips = 4,
  rot = 0,
  scale = 1,
  scaleY = 1,
  dx = 0,
  dy = 0,
  origin = '50% 50%',
  z = 10,
  dim = 0,
  rivets,
  children,
  over,
}) => {
  const r = Math.min(16, h * 0.12);
  const inset = Math.min(27, h * 0.2);
  const pins: [number, number][] = [
    [inset, inset],
    [w - inset, inset],
    [inset, h - inset],
    [w - inset, h - inset],
  ];
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) rotate(${rot.toFixed(3)}deg) scale(${scale.toFixed(4)}, ${(scale * scaleY).toFixed(4)})`,
        transformOrigin: origin,
        zIndex: z,
      }}
    >
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        <defs>
          <clipPath id={`hn04-clip-${id}`}>
            <rect width={w} height={h} rx={r} />
          </clipPath>
        </defs>
        <rect x={9} y={12} width={w} height={h} rx={r} fill="rgba(28, 24, 20, 0.46)" />
        <g filter={ROUGH}>
          <rect width={w} height={h} rx={r} fill={face} stroke={INK} strokeWidth={5} />
          <rect x={11} y={11} width={w - 22} height={h - 22} rx={Math.max(4, r - 6)} fill="none" stroke={rim} strokeWidth={5} />
          <rect x={18.5} y={18.5} width={w - 37} height={h - 37} rx={Math.max(3, r - 9)} fill="none" stroke={INK} strokeWidth={1.6} opacity={0.55} />
          <g clipPath={`url(#hn04-clip-${id})`}>
            {chipsOf(w, h, seed, chips).map((c) => (
              <g key={c.s}>
                <rect x={c.x - 3} y={c.y} width={6} height={c.r * 2.4} fill={RUST} opacity={0.35} />
                <polygon points={chipShape(c.x, c.y, c.r, c.s)} fill={RUST} stroke={INK} strokeWidth={1.5} />
                <polygon points={chipShape(c.x, c.y, c.r, c.s + 5, 0.5)} fill="#34201A" />
              </g>
            ))}
          </g>
        </g>
        {children}
        {dim > 0 && <rect width={w} height={h} rx={r} fill={INK} opacity={dim} />}
        {pins.map(([px, py], i) =>
          rivets?.[i] ?? true ? <Rivet key={i} x={px} y={py} r={h < 160 ? 7 : 9} rot={20 + i * 37} /> : <circle key={i} cx={px} cy={py} r={6} fill="#2A1B14" />,
        )}
      </svg>
      {over && <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h }}>{over}</div>}
    </div>
  );
};

const Tie: React.FC<{ id: string; x: number; y: number; rot: number; len?: number }> = ({ id, x, y, rot, len = 250 }) => {
  const k = len / 250;
  const shape = `M-13 0 L13 0 L${(39 * k).toFixed(1)} ${(200 * k).toFixed(1)} L0 ${len} L${(-39 * k).toFixed(1)} ${(200 * k).toFixed(1)} Z`;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(2)})`}>
      <defs>
        <clipPath id={`hn04-tie-${id}`}>
          <path d={shape} />
        </clipPath>
      </defs>
      <path d={shape} fill={RED} />
      <g clipPath={`url(#hn04-tie-${id})`}>
        {[0.16, 0.36, 0.56, 0.76].map((v) => (
          <line key={v} x1={-60} y1={len * v + 20} x2={60} y2={len * v - 20} stroke={CREAM} strokeWidth={11} />
        ))}
      </g>
      <path d={shape} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

const PoBox: React.FC<{ left: number; top: number; size: number; rot?: number; dx?: number; dy?: number; children: React.ReactNode }> = ({
  left,
  top,
  size,
  rot = 0,
  dx = 0,
  dy = 0,
  children,
}) => (
  <div
    style={{
      position: 'absolute',
      left,
      top,
      width: size,
      height: size,
      transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) rotate(${rot.toFixed(2)}deg)`,
      transformOrigin: '50% 90%',
      filter: 'drop-shadow(6px 8px 0 rgba(28, 24, 20, 0.28))',
      zIndex: 30,
    }}
  >
    {children}
  </div>
);

const Wall: React.FC<{ night?: boolean }> = ({ night = false }) => (
  <>
    <Img src={staticFile(`${ART}bg_enamel_wall.png`)} style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920 }} />
    {night && <AbsoluteFill style={{ backgroundColor: 'rgba(13, 20, 40, 0.56)' }} />}
  </>
);

const ProgressTag: React.FC<{ step: number; hide: number }> = ({ step, hide }) => {
  const tag = (bg: string, color: string): React.CSSProperties => ({
    backgroundColor: bg,
    color,
    border: `3px solid ${INK}`,
    borderRadius: 6,
    boxShadow: '4px 5px 0 rgba(28, 24, 20, 0.5)',
    fontFamily: FONT,
    fontWeight: 800,
    fontSize: 28,
    lineHeight: 1,
    letterSpacing: 1,
    padding: '11px 16px 7px',
    whiteSpace: 'nowrap',
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  });
  const stud: React.CSSProperties = { width: 10, height: 10, borderRadius: 5, backgroundColor: MUSTARD, border: `2px solid ${INK}`, marginBottom: 4 };
  return (
    <div
      style={{
        position: 'absolute',
        top: 118,
        left: 52,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        zIndex: 40,
        opacity: hide >= 1 ? 0 : 1,
        transform: `translateY(${(-hide * 130).toFixed(1)}px)`,
        pointerEvents: 'none',
      }}
    >
      <div style={tag(INK, CREAM)}>
        <span style={stud} />
        {step > 4 ? 'ĐỦ 4 CẶP' : `CẶP ${step}/4`}
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            style={{
              width: 30,
              height: 30,
              boxSizing: 'border-box',
              border: `3px solid ${INK}`,
              borderRadius: 4,
              backgroundColor: n < step ? MUSTARD : n === step ? RED : CREAM,
              transform: n === step ? 'scale(1.2) rotate(-4deg)' : undefined,
            }}
          />
        ))}
      </div>
      <div style={tag(CREAM, INK)}>{STEP_NAMES[Math.min(step, STEP_NAMES.length) - 1]}</div>
    </div>
  );
};

const EnamelCaption: React.FC<{ beat: BeatT; f: number; fps: number; hideAtZero: boolean }> = ({ beat, f, fps, hideAtZero }) => {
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
  const fontSize = phraseLen <= 18 ? 62 : phraseLen <= 30 ? 56 : phraseLen <= 52 ? 50 : 44;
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
          border: `5px solid ${INK}`,
          borderLeft: `14px solid ${RED}`,
          borderRadius: 10,
          padding: '12px 20px 8px',
          boxShadow: '6px 7px 0 rgba(28, 24, 20, 0.6)',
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
                fontWeight: 800,
                fontSize,
                lineHeight: 1.16,
                color: seg?.jp ? COBALT : seg?.hl ? RED : INK,
                borderBottom: seg?.jp ? `6px solid ${MUSTARD}` : undefined,
                opacity: spoken ? 1 : 0.32,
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

const Leaf: React.FC<{ x: number; y: number; w: number; h: number; side: number }> = ({ x, y, w, h, side }) => (
  <g transform={`translate(${x.toFixed(1)} ${y})`}>
    <rect width={w} height={h} fill={DOOR} />
    {[0, 1, 2, 3, 4].map((i) => (
      <rect
        key={i}
        x={20 + rnd(i, 7 + side) * (w - 80)}
        y={rnd(i, 9 + side) * 320}
        width={18 + rnd(i, 5) * 30}
        height={h * (0.4 + rnd(i, 3) * 0.45)}
        fill={i % 2 ? DOOR_SHADE : '#A5B08E'}
        opacity={0.35}
      />
    ))}
    <rect x={30} y={34} width={w - 60} height={h - 68} rx={6} fill="none" stroke={INK} strokeWidth={3} opacity={0.3} />
    <rect x={side < 0 ? w - 13 : 0} width={13} height={h} fill={DOOR_EDGE} />
    <rect width={w} height={h} fill="none" stroke={INK} strokeWidth={4} opacity={0.75} />
  </g>
);

const WipeDoors: React.FC<{ cover: number }> = ({ cover }) =>
  cover <= 0 ? null : (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, zIndex: 80, pointerEvents: 'none' }}>
      <Leaf x={-580 + 540 * cover} y={-20} w={580} h={1960} side={-1} />
      <Leaf x={1080 - 540 * cover} y={-20} w={580} h={1960} side={1} />
    </svg>
  );

const Dial: React.FC<{ needle: number }> = ({ needle }) => {
  const { cx, cy, r } = DIAL;
  const half = (rad: number) => `M${cx - rad} ${cy} A${rad} ${rad} 0 0 1 ${cx + rad} ${cy} Z`;
  const ray = (i: number, rad: number, axis: 'x' | 'y') => {
    const a = Math.PI + (i / 6) * Math.PI;
    return axis === 'x' ? cx + Math.cos(a) * rad : cy + Math.sin(a) * rad;
  };
  return (
    <g>
      <path d={half(r + 10)} fill={INK} />
      <path d={half(r + 6)} fill={MUSTARD} />
      <path d={half(r - 9)} fill={INK} />
      <path d={half(r - 12)} fill={CREAM} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <line key={i} x1={ray(i, r - 24, 'x')} y1={ray(i, r - 24, 'y')} x2={ray(i, r - 50, 'x')} y2={ray(i, r - 50, 'y')} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      ))}
      {[1, 2, 3, 4, 5].map((n) => (
        <text key={n} x={ray(n, r - 78, 'x')} y={ray(n, r - 78, 'y') + 10} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill={INK}>
          {n}
        </text>
      ))}
      <g transform={`rotate(${Math.max(-84, Math.min(84, needle)).toFixed(2)} ${cx} ${cy - 8})`}>
        <path d={`M${cx - 9} ${cy - 8} L${cx} ${cy - r + 26} L${cx + 9} ${cy - 8} Z`} fill={RED} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </g>
      <rect x={cx - r - 18} y={cy - 4} width={(r + 18) * 2} height={20} rx={5} fill={MUSTARD} stroke={INK} strokeWidth={4} />
      <circle cx={cx} cy={cy - 8} r={17} fill={MUSTARD} stroke={INK} strokeWidth={4} />
      <circle cx={cx} cy={cy - 8} r={5} fill={INK} />
    </g>
  );
};

const Briefcase: React.FC<{ x: number; y: number; rot: number; sx: number; sy: number }> = ({ x, y, rot, sx, sy }) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`}>
    <path d="M-27 -38 Q-27 -74 0 -74 Q27 -74 27 -38" fill="none" stroke={INK} strokeWidth={17} strokeLinecap="round" />
    <path d="M-27 -38 Q-27 -74 0 -74 Q27 -74 27 -38" fill="none" stroke={LEATHER_DARK} strokeWidth={8} strokeLinecap="round" />
    <rect x={-68} y={-40} width={136} height={80} rx={11} fill={LEATHER} stroke={INK} strokeWidth={5} />
    <path d="M-68 -29 Q-68 -40 -57 -40 L57 -40 Q68 -40 68 -29 L68 -10 L18 -10 L0 6 L-18 -10 L-68 -10 Z" fill={LEATHER_DARK} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <rect x={-10} y={-8} width={20} height={22} rx={4} fill={MUSTARD} stroke={INK} strokeWidth={3} />
    <path d="M-54 29 L54 29" fill="none" stroke={CREAM} strokeWidth={3} strokeDasharray="9 8" strokeLinecap="round" opacity={0.6} />
    {[-1, 1].map((s) => (
      <path key={s} d={`M${s * 68} 20 L${s * 68} 29 Q${s * 68} 40 ${s * 57} 40 L${s * 46} 40 Z`} fill={LEATHER_DARK} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    ))}
  </g>
);

const Cabin: React.FC<{ t: number; bob: number; shiver: number }> = ({ t, bob, shiver }) => (
  <g>
    <rect x={OPEN.x0} y={OPEN.top} width={OPEN.x1 - OPEN.x0} height={OPEN.bottom - OPEN.top} fill="#B5813F" />
    <rect x={OPEN.x0} y={OPEN.top} width={OPEN.x1 - OPEN.x0} height={40} fill="#F0D9A0" />
    <rect x={330} y={716} width={420} height={1090} fill="#C99A52" stroke={INK} strokeWidth={3} opacity={0.6} />
    <path d={`M${OPEN.x0} ${OPEN.bottom} L330 1640 L750 1640 L${OPEN.x1} ${OPEN.bottom} Z`} fill="#8F6230" stroke={INK} strokeWidth={3} />
    <ellipse cx={540} cy={1712} rx={94} ry={15} fill={INK} opacity={0.3} />
    {[1, -1].map((s) => (
      <g key={s} transform={s < 0 ? MIRROR : undefined}>
        <path d="M470 1716 Q467 1682 492 1670 L530 1670 Q535 1694 533 1716 Z" fill={SHOE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M482 1694 Q487 1683 500 1681" fill="none" stroke={CREAM} strokeWidth={4} strokeLinecap="round" opacity={0.55} />
      </g>
    ))}
    <path d="M478 1160 L602 1160 L598 1674 L556 1674 L540 1250 L524 1674 L482 1674 Z" fill={TROUSER} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M506 1296 L503 1650 M574 1296 L577 1650" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.35} />
    <g transform={`translate(${shiver.toFixed(2)} ${bob.toFixed(2)})`}>
      <rect x={476} y={1150} width={128} height={26} rx={4} fill={SHOE} stroke={INK} strokeWidth={4} />
      <path d="M510 888 Q480 892 472 930 L468 1154 L612 1154 L608 930 Q600 892 570 888 Z" fill={SUIT} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <rect x={512} y={846} width={56} height={54} fill={SKIN} stroke={INK} strokeWidth={4} />
      <path d="M512 889 L540 1040 L568 889 Z" fill={CREAM} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {[1, -1].map((s) => (
        <g key={s} transform={s < 0 ? MIRROR : undefined}>
          <path d={ARM} fill="none" stroke={INK} strokeWidth={36} strokeLinecap="round" strokeLinejoin="round" />
          <path d={ARM} fill="none" stroke={SUIT} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M511.1 1179.2 L518.4 1200" fill="none" stroke={INK} strokeWidth={36} />
          <path d="M512.1 1182 L517.4 1197.1" fill="none" stroke={CREAM} strokeWidth={26} />
          <path d="M512 889 L490 928 L503 942 L490 968 L540 1040 Z" fill={SUIT_LAPEL} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        </g>
      ))}
      <line x1={540} y1={1040} x2={540} y2={1152} stroke={INK} strokeWidth={3} opacity={0.7} />
      {[1066, 1098, 1130].map((y) => (
        <circle key={y} cx={540} cy={y} r={7.5} fill={MUSTARD} stroke={INK} strokeWidth={3} />
      ))}
      <rect x={527} y={1153} width={26} height={22} rx={4} fill={MUSTARD} stroke={INK} strokeWidth={3} />
      <ellipse cx={540} cy={776} rx={84} ry={92} fill={SKIN} stroke={INK} strokeWidth={5} />
      <path d="M456 772 Q452 676 540 678 Q628 676 624 772 Q606 722 540 728 Q482 722 456 772 Z" fill={INK} />
      <rect x={486} y={754} width={44} height={34} rx={6} fill={CREAM} stroke={INK} strokeWidth={5} />
      <rect x={550} y={754} width={44} height={34} rx={6} fill={CREAM} stroke={INK} strokeWidth={5} />
      <line x1={530} y1={768} x2={550} y2={768} stroke={INK} strokeWidth={5} />
      <circle cx={508} cy={771} r={4.5} fill={INK} />
      <circle cx={572} cy={771} r={4.5} fill={INK} />
      <path d="M484 742 L526 732 M554 732 L596 742" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <ellipse cx={540} cy={828} rx={19} ry={15 + Math.abs(Math.sin(t * 0.8)) * 6} fill="#6B2219" stroke={INK} strokeWidth={4} />
      <path d="M523 886 L557 886 L551 914 L529 914 Z" fill={RED} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    </g>
  </g>
);

const Rush: React.FC<{ seed: number; opacity: number }> = ({ seed, opacity }) =>
  opacity <= 0 ? null : (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, opacity, pointerEvents: 'none' }}>
      {Array.from({ length: 26 }, (_, i) => {
        const a = (i / 26) * Math.PI * 2 + rnd(i, seed) * 0.16;
        const r0 = 470 + rnd(i, seed + 1) * 200;
        const w = 0.006 + rnd(i, seed + 2) * 0.012;
        const pt = (ang: number, r: number) => `${(CX + Math.cos(ang) * r).toFixed(1)},${(PINCH_Y + Math.sin(ang) * r * 1.25).toFixed(1)}`;
        return <polygon key={i} points={`${pt(a, r0)} ${pt(a - w, 1500)} ${pt(a + w, 1500)}`} fill={INK} />;
      })}
    </svg>
  );

const Knob: React.FC<{ cy: number; color: string; glyph: string; down: boolean }> = ({ cy, color, glyph, down }) => {
  const o = down ? 6 : 0;
  const size = down ? 106 : 112;
  return (
    <g>
      <circle cx={150} cy={cy} r={100} fill={MUSTARD} stroke={INK} strokeWidth={4} />
      {!down && <circle cx={155} cy={cy + 8} r={86} fill={INK} opacity={0.5} />}
      <circle cx={150} cy={cy + o} r={down ? 83 : 86} fill={color} stroke={INK} strokeWidth={5} />
      <circle cx={150} cy={cy + o} r={down ? 70 : 73} fill="none" stroke={CREAM} strokeWidth={3} />
      <Paint x={150} y={cy + o + size * 0.38} size={size} fill={CREAM} jp shadow={0.03}>
        {glyph}
      </Paint>
    </g>
  );
};

const ButtonInset: React.FC<{ t: number }> = ({ t }) => {
  const ph = ((t % 8) + 8) % 8;
  const lift = ph < 4 ? 0 : 30 * Math.sin(((ph - 4) / 4) * Math.PI);
  const down = lift < 8;
  const d = { x: 0.2885, y: -0.9574 };
  const n = { x: 0.9574, y: 0.2885 };
  const base = { x: 64, y: 560 };
  const tip = { x: 108 - d.x * lift, y: 414 - d.y * lift };
  const toe = (side: number, along: number, axis: 'x' | 'y') => tip[axis] + d[axis] * along + n[axis] * 17 * side;
  return (
    <Plate id="btn" x={634} y={872} w={300} h={470} face={CREAM} rim={COBALT} seed={6} chips={4} rot={down ? 2.6 : 2} z={34}>
      <Knob cy={128} color={COBALT} glyph="開" down={false} />
      <Knob cy={346} color={RED} glyph="閉" down={down} />
      {down &&
        [0, 1, 2, 3, 4, 5].map((i) => {
          const a = -2.6 + i * 0.62;
          return (
            <line
              key={i}
              x1={150 + Math.cos(a) * 110}
              y1={346 + Math.sin(a) * 110}
              x2={150 + Math.cos(a) * 132}
              y2={346 + Math.sin(a) * 132}
              stroke={RED}
              strokeWidth={7}
              strokeLinecap="round"
            />
          );
        })}
      <g clipPath="url(#hn04-clip-btn)">
        <line x1={base.x} y1={base.y} x2={tip.x} y2={tip.y} stroke={FUR_LINE} strokeWidth={92} strokeLinecap="round" />
        <line x1={base.x} y1={base.y} x2={tip.x} y2={tip.y} stroke={FUR} strokeWidth={82} strokeLinecap="round" />
        <circle cx={tip.x} cy={tip.y} r={52} fill={FUR} stroke={FUR_LINE} strokeWidth={5} />
        {[-1, 1].map((s) => (
          <line key={s} x1={toe(s, 50, 'x')} y1={toe(s, 50, 'y')} x2={toe(s, 22, 'x')} y2={toe(s, 22, 'y')} stroke={FUR_LINE} strokeWidth={5} strokeLinecap="round" />
        ))}
      </g>
    </Plate>
  );
};

const CoverPlates: React.FC<{ scene: SceneT; f: number; fps: number; jolt: number }> = ({ scene, f, fps, jolt }) => {
  const beat = scene.beats[0];
  const lines: CoverLine[] = scene.props?.lines ?? COVER;
  const toks = [...textOf(beat).matchAll(/\S+/g)];
  let next = 0;
  const kickAt = (w: string) => {
    const i = toks.findIndex((tk, k) => k >= next && norm(tk[0]) === norm(w));
    if (i < 0) return undefined;
    next = i + 1;
    const mark = beat.say.marks.find(([, ce]) => ce > (toks[i].index ?? 0));
    return mark ? beat.from + mark[0] : undefined;
  };
  return (
    <>
      {lines.slice(0, 2).map((l, i) => {
        const big = i > 0;
        const fs = Math.min(big ? 92 : 56, Math.floor((big ? 680 : 700) / (l.t.length * 0.56)));
        const w = big ? 768 : 856;
        return (
          <Plate
            key={i}
            id={`cv${i}`}
            x={496 - w / 2}
            y={big ? 230 : 122}
            w={w}
            h={big ? 128 : 98}
            face={big ? RED : CREAM}
            rim={big ? CREAM : COBALT}
            seed={3 + i}
            chips={3}
            rot={big ? 0.9 + jolt * 2.2 : -0.8}
            scale={big ? 1 + jolt * 0.07 : 1}
            z={36}
            over={
              <div
                style={{
                  ...FILL,
                  position: 'absolute',
                  boxSizing: 'border-box',
                  paddingTop: fs * 0.1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: fs * 0.24,
                  fontFamily: FONT,
                  fontWeight: 800,
                  fontSize: fs,
                  lineHeight: 1,
                  color: big ? CREAM : INK,
                  textShadow: big ? `4px 5px 0 ${INK}` : undefined,
                  whiteSpace: 'nowrap',
                }}
              >
                {l.t.split(' ').map((word, j) => {
                  const at = kickAt(word);
                  const p = at === undefined || f <= at ? 1 : pop(f, at, fps, 330, 11);
                  return (
                    <span key={j} style={{ display: 'inline-block', transform: `scale(${interpolate(p, [0, 1], [1.24, 1])}) rotate(${interpolate(p, [0, 1], [j % 2 ? 5 : -5, 0])}deg)` }}>
                      {word}
                    </span>
                  );
                })}
              </div>
            }
          />
        );
      })}
    </>
  );
};

const HookTableau: React.FC<{ tl: SetProps['tl']; scene: SceneT; f: number; fps: number }> = ({ tl, scene, f, fps }) => {
  const t = f - scene.from;
  const slam = Math.max(8, cueAt(scene, 'door_slam', 32) - scene.from);
  const after = t - slam;
  const closing = interpolate(t, [0, slam], [0, 1], CLAMP);
  const thump = shake(t, [slam + 34, slam + 58, slam + 84], 9);
  const gap = after < 0 ? 176 * (1 - Math.pow(closing, 1.7)) : 30 * Math.exp(-after / 4.5) * Math.abs(Math.sin(after * 0.8)) + Math.abs(thump);
  const rattle = after < 0 ? Math.sin(t * 2.2) * 4 * Math.sin(closing * Math.PI) : thump * 0.4;
  const push = after < 0 ? 0.06 * Math.pow(closing, 1.3) : 0.022 + 0.038 * Math.exp(-after / 4) + 0.008 * Math.min(1, after / 50);
  const jolt = after < 0 ? 0 : Math.exp(-after / 5);
  const tilt = after < 0 ? 0 : 0.4 * jolt * Math.sin(after * 1.9);
  const flash = 0.55 * jolt;
  const sheen = after < 0 ? lerp(closing, 330, 1010) : interpolate(after, [3, 27], [-50, 1010], CLAMP);
  const bob = Math.sin(t * 0.9) * 4;
  const shiver = Math.sin(t * 2.6) * 2.5 * closing;
  const drop = after < 0 ? 0 : 1 - Math.exp(-after / 4);
  const caseRot = after < 0 ? Math.sin(t * 0.5) * 2.5 : -12 * (1 - Math.exp(-after / 3)) + 10 * jolt * Math.sin(after * 1.1) + thump * 0.9;
  const caseY = HIP_Y + bob * (1 - drop) + 10 * drop;
  const leftX = CX - gap / 2 - LEAF + rattle;
  const rightX = CX + gap / 2 + rattle;
  const needle = 56 * Math.sin(t * 0.37 + 0.6) + 11 * Math.sin(t * 2.9) + 34 * jolt * Math.sin(after * 3.1);
  const tieRot = after < 0 ? -25 + Math.sin(t * 0.55) * 9 : -34 * Math.exp(-after / 16) * Math.cos(after * 0.5) + thump * 1.6 + Math.sin(t * 0.21) * 4;
  const rush = interpolate(t, [slam + 6, slam + 26], [0.45, 0], CLAMP);
  const doorH = OPEN.bottom - OPEN.top;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${(1 + push).toFixed(4)}) rotate(${tilt.toFixed(3)}deg)`, transformOrigin: '540px 470px' }}>
        {[0, 123, LOBBY_DY].map((top) => (
          <Img key={top} src={staticFile(`${ART}bg_elevator_doors.png`)} style={{ position: 'absolute', left: 0, top, width: 1080, height: 1920 }} />
        ))}
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
          <defs>
            <clipPath id="hn04-open">
              <rect x={OPEN.x0} y={OPEN.top} width={OPEN.x1 - OPEN.x0} height={doorH} />
            </clipPath>
            <clipPath id="hn04-gap">
              <rect x={leftX + LEAF} y={OPEN.top} width={Math.max(0, gap)} height={doorH} />
            </clipPath>
            <clipPath id="hn04-leaves">
              <rect x={leftX} y={OPEN.top} width={LEAF} height={doorH} />
              <rect x={rightX} y={OPEN.top} width={LEAF} height={doorH} />
            </clipPath>
          </defs>
          <Dial needle={needle} />
          <g clipPath="url(#hn04-open)">
            <Cabin t={t} bob={bob} shiver={shiver} />
            <Leaf x={leftX} y={OPEN.top} w={LEAF} h={doorH} side={-1} />
            <Leaf x={rightX} y={OPEN.top} w={LEAF} h={doorH} side={1} />
            <g clipPath="url(#hn04-leaves)">
              {[
                { dx: 0, w: 84, o: 0.3 },
                { dx: 124, w: 24, o: 0.22 },
              ].map((b) => {
                const x = sheen + b.dx;
                return (
                  <polygon
                    key={b.dx}
                    points={`${(x + 150).toFixed(1)},${OPEN.top} ${(x + 150 + b.w).toFixed(1)},${OPEN.top} ${(x - 150 + b.w).toFixed(1)},${OPEN.bottom} ${(x - 150).toFixed(1)},${OPEN.bottom}`}
                    fill={CREAM}
                    opacity={b.o}
                  />
                );
              })}
            </g>
          </g>
          <Briefcase x={CX + shiver * (1 - drop) + 8 * drop} y={caseY} rot={caseRot} sx={1 - 0.14 * jolt} sy={1 + 0.07 * jolt} />
          <g clipPath="url(#hn04-gap)">
            <g transform={`translate(${shiver.toFixed(2)} ${bob.toFixed(2)})`}>
              {[524, 556].map((x) => (
                <g key={x}>
                  <circle cx={x} cy={GRIP_Y} r={18} fill={SKIN} stroke={INK} strokeWidth={4} />
                  <path d={`M${x - 7} ${GRIP_Y - 5} L${x - 7} ${GRIP_Y + 6} M${x + 1} ${GRIP_Y - 6} L${x + 1} ${GRIP_Y + 7}`} fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" opacity={0.6} />
                </g>
              ))}
            </g>
          </g>
          <Tie id="hook" x={CX} y={PINCH_Y} rot={tieRot} len={220} />
          {after >= 0 && (
            <>
              <path d={`${pinch(PINCH_Y)} ${pinch(caseY + 22)}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
              {after < 9 &&
                Array.from({ length: 10 }, (_, i) => {
                  const a = (i / 10) * Math.PI * 2 + 0.3;
                  const r0 = 50 + after * 10;
                  const r1 = r0 + 56 - after * 4;
                  return (
                    <line
                      key={i}
                      x1={CX + Math.cos(a) * r0}
                      y1={PINCH_Y + Math.sin(a) * r0}
                      x2={CX + Math.cos(a) * r1}
                      y2={PINCH_Y + Math.sin(a) * r1}
                      stroke={INK}
                      strokeWidth={8}
                      strokeLinecap="round"
                    />
                  );
                })}
              {SHEETS.map((s, i) => {
                const y = s.y + s.vy * after + 0.62 * after * after;
                if (y > 2020) return null;
                const k = Math.min(1, 0.4 + after * 0.15);
                const flip = 0.4 + 0.6 * Math.abs(Math.cos(after * 0.28 + i * 1.3));
                return (
                  <g key={i} transform={`translate(${(CX + s.x + s.vx * after).toFixed(1)} ${y.toFixed(1)}) rotate(${(after * s.spin + i * 40).toFixed(1)}) scale(${(k * flip).toFixed(3)} ${k.toFixed(3)})`}>
                    <rect x={-46} y={-60} width={92} height={120} fill={CREAM} stroke={INK} strokeWidth={4} />
                    {[0, 1, 2, 3].map((j) => (
                      <line key={j} x1={-30} y1={-36 + j * 20} x2={j === 3 ? 4 : 30} y2={-36 + j * 20} stroke={INK} strokeWidth={4} opacity={0.6} />
                    ))}
                    <circle cx={24} cy={38} r={10} fill="none" stroke={RED} strokeWidth={4} />
                  </g>
                );
              })}
            </>
          )}
        </svg>
        {flash > 0.01 && <AbsoluteFill style={{ backgroundColor: CREAM, opacity: flash }} />}
        <Rush seed={Math.floor(t / 3)} opacity={rush} />
      </AbsoluteFill>
      <CoverPlates scene={scene} f={f} fps={fps} jolt={jolt} />
      <PoBox left={44} top={945} size={470} dx={Math.sin(t * 2.3) * 5 + shake(t, [slam], 12)} dy={Math.cos(t * 2.9) * 4 - Math.abs(Math.sin(t * 0.45)) * 14}>
        <PoSprite tl={tl} mood={scene.beats[0].po} k={t} style={FILL} />
      </PoBox>
      <Layer z={31}>
        {[0, 1, 2].map((i) => {
          const k = ((t + i * 5) % 15) / 15;
          const a = -2.4 + i * 0.85;
          const r = 158 + k * 70;
          return k > 0.85 ? null : (
            <ellipse
              key={i}
              cx={279 + Math.cos(a) * r}
              cy={1178 + Math.sin(a) * r * 0.9}
              rx={9}
              ry={15}
              transform={`rotate(${((a * 180) / Math.PI + 90).toFixed(1)} ${(279 + Math.cos(a) * r).toFixed(1)} ${(1178 + Math.sin(a) * r * 0.9).toFixed(1)})`}
              fill={CREAM}
              stroke={INK}
              strokeWidth={4}
            />
          );
        })}
      </Layer>
      <ButtonInset t={t} />
    </AbsoluteFill>
  );
};

type SignProps = {
  id: string;
  x: number;
  face: string;
  rim: string;
  letter: string;
  band: string;
  bandInk: string;
  kanaInk: string;
  hot: string;
  kanji: string;
  kana: string;
  meaning: string;
  meaningSize?: number;
  seed: number;
  f: number;
  fps: number;
  at: number;
  meaningAt?: number;
  speaking: boolean;
  dim?: number;
  rot?: number;
  dx?: number;
  dy?: number;
  grow?: number;
  origin?: string;
  rivets?: boolean[];
  children?: React.ReactNode;
};

const Sign: React.FC<SignProps> = ({
  id,
  x,
  face,
  rim,
  letter,
  band,
  bandInk,
  kanaInk,
  hot,
  kanji,
  kana,
  meaning,
  meaningSize = 78,
  seed,
  f,
  fps,
  at,
  meaningAt,
  speaking,
  dim = 0,
  rot = 0,
  dx = 0,
  dy = 0,
  grow = 1,
  origin,
  rivets,
  children,
}) => {
  if (f < at) return null;
  const p = pop(f, at, fps, 300, 14);
  const said = meaningAt === undefined || f >= meaningAt;
  const mp = meaningAt === undefined ? 1 : pop(f, meaningAt, fps, 340, 12);
  return (
    <Plate
      id={id}
      x={x}
      y={192}
      w={PW}
      h={PH}
      face={face}
      rim={rim}
      seed={seed}
      chips={5}
      rot={rot + (1 - p) * (seed % 2 ? 7 : -7)}
      scale={lerp(p, 1.45, 1) * grow}
      dx={dx}
      dy={dy}
      origin={origin}
      dim={dim}
      rivets={rivets}
    >
      <Paint x={210} y={304} size={300} fill={letter} jp shadow={0.02}>
        {kanji}
      </Paint>
      <Paint x={210} y={418} size={speaking ? 62 + Math.sin(f * 0.7) * 3 : 58} fill={speaking ? hot : kanaInk} jp shadow={0}>
        {kana}
      </Paint>
      {speaking &&
        [-1, 1].map((s) => (
          <path
            key={s}
            d={`M${210 + s * 112} 396 L${210 + s * 136} 396 M${210 + s * 110} 380 L${210 + s * 130} 366 M${210 + s * 110} 412 L${210 + s * 130} 426`}
            fill="none"
            stroke={hot}
            strokeWidth={6}
            strokeLinecap="round"
          />
        ))}
      {children}
      <rect x={30} y={520} width={360} height={128} rx={8} fill={band} stroke={INK} strokeWidth={4} />
      {said && (
        <Paint x={210} y={584 + (meaningSize * 28) / 78} size={lerp(mp, meaningSize * (meaning.length > 6 ? 1.2 : 4 / 3), meaningSize)} fill={bandInk} track={meaningSize < 78 ? -0.5 : undefined}>
          {meaning}
        </Paint>
      )}
    </Plate>
  );
};

const HandsDoodle: React.FC<{ f: number; fps: number; at: number }> = ({ f, fps, at }) => {
  if (f < at) return null;
  const p = draw(f, at, 8);
  const lift = sp(f, at + 5, fps, 170, 9) + (f > at + 14 ? Math.sin((f - at) * 0.32) * 0.18 : 0);
  const by = 236 - lift * 20;
  return (
    <g>
      <rect x={124} y={187} width={172} height={138} rx={10} fill={COBALT} opacity={0.84 * p} />
      {[162, 258].map((x) => (
        <g key={x}>
          <Stroke d={`M${x} 322 L${x} ${(by + 36).toFixed(1)}`} p={p} color={RED} w={12} halo={CREAM} />
          <Stroke d={`M${x - 21} ${(by + 14).toFixed(1)} Q${x} ${(by + 46).toFixed(1)} ${x + 21} ${(by + 14).toFixed(1)}`} p={p} color={RED} w={11} halo={CREAM} />
        </g>
      ))}
      <Stroke d={`M120 ${by.toFixed(1)} L300 ${by.toFixed(1)}`} p={p} color={MUSTARD} w={20} halo={INK} />
    </g>
  );
};

const LatchDoodle: React.FC<{ f: number; fps: number; at: number; clip: string }> = ({ f, fps, at, clip }) => {
  if (f < at) return null;
  const p = sp(f, at, fps, 260, 17);
  const age = f - at;
  return (
    <g clipPath={`url(#hn04-clip-${clip})`}>
      <rect x={124} y={187} width={172} height={138} rx={10} fill={RED} opacity={0.84 * Math.min(1, p * 2)} />
      <g transform={`translate(${lerp(p, -210, 0).toFixed(1)} 0)`}>
        <rect x={92} y={238} width={236} height={34} rx={9} fill={MUSTARD} stroke={INK} strokeWidth={6} />
        <rect x={200} y={218} width={20} height={74} rx={7} fill={MUSTARD} stroke={INK} strokeWidth={6} />
      </g>
      {[146, 274].map((sx) => (
        <rect key={sx} x={sx - 15} y={228} width={30} height={54} rx={7} fill="none" stroke={INK} strokeWidth={7} />
      ))}
      {age >= 5 && age < 20 && <path d="M344 255 L364 255 M342 242 L358 229 M342 268 L358 281" fill="none" stroke={CREAM} strokeWidth={6} strokeLinecap="round" />}
    </g>
  );
};

const BowDoodle: React.FC<{ f: number; at: number; pull: number }> = ({ f, at, pull }) => {
  if (f < at) return null;
  const p = draw(f, at, 8);
  const px = 168 - 100 * pull;
  return (
    <g>
      <Stroke d="M168 49 Q286 190 168 331" p={p} color={MUSTARD} w={16} halo={INK} />
      {p > 0.5 && (
        <>
          <path d={`M168 49 L${px.toFixed(1)} 190 L168 331`} fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          <path d={arrow(px, 190, px + 196, 190, 24)} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={px} cy={190} r={14} fill={RED} stroke={INK} strokeWidth={4} />
        </>
      )}
    </g>
  );
};

const HookPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps }) => <HookTableau tl={tl} scene={scene} f={f} fps={fps} />;

const Pair1Phase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat }) => {
  const [a, b] = scene.beats;
  const sign = cueAt(scene, 'p1_sign', 0);
  const hands = cueAt(scene, 'p1_hands', 75);
  const latch = cueAt(scene, 'p1_latch', 180);
  const slam = cueAt(scene, 'p1_slam', 234);
  const second = b?.from ?? scene.from + 120;
  const hit = sp(f, slam, fps, 210, 8);
  const move = sp(f, second, fps, 190, 18);
  const hop = Math.sin(interpolate(f, [second, second + 10], [0, 1], CLAMP) * Math.PI) * 70;
  const divider = <line x1={44} y1={470} x2={376} y2={470} stroke={CREAM} strokeWidth={4} strokeLinecap="round" opacity={0.8} />;
  return (
    <>
      <Wall />
      <Layer z={8}>{f >= slam && <Tie id="p1" x={728} y={622 + 172 * hit} rot={Math.sin(f * 0.55) * 5} />}</Layer>
      <Sign
        id="p1a"
        x={56}
        face={COBALT}
        rim={CREAM}
        letter={CREAM}
        band={CREAM}
        bandInk={COBALT}
        kanaInk={CREAM}
        hot={MUSTARD}
        kanji="開"
        kana="あける"
        meaning="MỞ CỬA"
        meaningSize={68}
        seed={11}
        f={f}
        fps={fps}
        at={sign}
        meaningAt={spokenAt(a, 0)}
        speaking={jaOn(a, f)}
      >
        <HandsDoodle f={f} fps={fps} at={hands} />
        {divider}
      </Sign>
      <Sign
        id="p1b"
        x={516}
        face={RED}
        rim={CREAM}
        letter={CREAM}
        band={CREAM}
        bandInk={RED}
        kanaInk={CREAM}
        hot={MUSTARD}
        kanji="閉"
        kana="しめる"
        meaning="ĐÓNG CỬA"
        meaningSize={68}
        seed={12}
        f={f}
        fps={fps}
        at={sign + 5}
        meaningAt={spokenAt(b, 0)}
        speaking={jaOn(b, f)}
        dim={f < second ? 0.44 : 0}
        grow={f < second ? 1 : lerp(sp(f, second, fps, 300, 12), 1.06, 1)}
        rot={2.8 * hit + shake(f, [slam], 2)}
        dy={shake(f + 1, [slam], 6)}
        origin="27px 27px"
        rivets={[true, true, true, f < slam]}
      >
        <LatchDoodle f={f} fps={fps} at={latch} clip="p1b" />
        {divider}
      </Sign>
      <Layer z={20}>
        <FlyRivet x={909} y={845} vx={2.4} vy={-8} a={f - slam} />
      </Layer>
      <PoBox left={lerp(move, 500, 46)} top={905 - hop} size={450}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
      </PoBox>
    </>
  );
};

const Pair2Phase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat }) => {
  const [a, b] = scene.beats;
  const sign = cueAt(scene, 'p2_sign', 0);
  const bow = cueAt(scene, 'p2_bow', 69);
  const push = cueAt(scene, 'p2_push', 128);
  const ok = cueAt(scene, 'p2_ok', 220);
  const snap = bow + 6;
  const pull = f < snap ? 0 : Math.min(1.2, sp(f, snap, fps, 130, 8)) + Math.sin(f * 1.3) * 0.02;
  const lit = sp(f, push, fps, 300, 11);
  const yes = Math.sin(interpolate(f, [ok, ok + 9], [0, 1], CLAMP) * Math.PI) * 18;
  const move = sp(f, push, fps, 190, 18);
  const hop = Math.sin(interpolate(f, [push, push + 10], [0, 1], CLAMP) * Math.PI) * 70;
  const loop = ((f - bow) % 18) / 18;
  const glow = f - push;
  return (
    <>
      <Wall />
      <Sign
        id="p2a"
        x={76}
        face={CREAM}
        rim={COBALT}
        letter={COBALT}
        band={COBALT}
        bandInk={CREAM}
        kanaInk={INK}
        hot={RED}
        kanji="引"
        kana="ひく"
        meaning="KÉO"
        seed={21}
        f={f}
        fps={fps}
        at={sign}
        meaningAt={spokenAt(a, 0)}
        speaking={jaOn(a, f)}
        dx={-20 * pull}
        dy={-yes}
        rot={-4.2 * pull}
        origin={`${PW - 27}px 27px`}
        rivets={[f < snap, true, f < snap, f < snap]}
      >
        <BowDoodle f={f} at={bow} pull={pull} />
        {f >= bow && <Stroke d={arrow(312 - loop * 14, 470, 112 - loop * 14, 470, 28)} p={draw(f, bow, 8)} color={RED} w={14} />}
      </Sign>
      <Sign
        id="p2b"
        x={516}
        face={CREAM}
        rim={RED}
        letter={RED}
        band={RED}
        bandInk={CREAM}
        kanaInk={INK}
        hot={COBALT}
        kanji="押"
        kana="おす"
        meaning="ĐẨY"
        seed={22}
        f={f}
        fps={fps}
        at={sign + 5}
        meaningAt={spokenAt(b, 0)}
        speaking={jaOn(b, f)}
        dim={f < push ? 0.46 : 0}
        grow={f < push ? 1 : lerp(lit, 1.1, 1)}
        dx={shake(f, [push], 9)}
        dy={-yes}
      >
        {f >= push && <Stroke d={arrow(108 + (((f - push) % 18) / 18) * 14, 470, 308 + (((f - push) % 18) / 18) * 14, 470, 28)} p={draw(f, push, 8)} color={MUSTARD} w={14} halo={INK} />}
        {f >= ok && <Stroke d="M300 46 L340 96 L412 -14" p={draw(f, ok, 7)} color={MUSTARD} w={22} halo={INK} />}
      </Sign>
      <Layer z={20}>
        <FlyRivet x={103} y={219} vx={-3} vy={-9} a={f - snap} />
        <FlyRivet x={103} y={845} vx={-2} vy={-6} a={f - snap} />
        <FlyRivet x={469} y={845} vx={3} vy={-7} a={f - snap} />
        {glow >= 0 &&
          glow < 16 &&
          Array.from({ length: 12 }, (_, i) => {
            const ang = (i / 12) * Math.PI * 2 + 0.26;
            const k = 1 + glow * 0.012;
            const x0 = 726 + Math.cos(ang) * 262 * k;
            const y0 = 532 + Math.sin(ang) * 392 * k;
            const len = 52 - glow * 2.4;
            return <Stroke key={i} d={`M${x0.toFixed(1)} ${y0.toFixed(1)} L${(x0 + Math.cos(ang) * len).toFixed(1)} ${(y0 + Math.sin(ang) * len).toFixed(1)}`} color={CREAM} w={9} halo={INK} />;
          })}
      </Layer>
      <PoBox left={lerp(move, 46, 500)} top={905 - hop} size={450}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
      </PoBox>
    </>
  );
};

const StationPlate: React.FC<{
  id: string;
  y: number;
  face: string;
  rim: string;
  kanji: string;
  kana: string;
  meaning: string;
  out?: boolean;
  seed: number;
  f: number;
  fps: number;
  at: number;
  meaningAt?: number;
  speaking: boolean;
}> = ({ id, y, face, rim, kanji, kana, meaning, out = false, seed, f, fps, at, meaningAt, speaking }) => {
  if (f < at) return null;
  const p = pop(f, at, fps, 300, 14);
  const said = meaningAt === undefined || f >= meaningAt;
  const mp = meaningAt === undefined ? 1 : pop(f, meaningAt, fps, 340, 12);
  const slide = interpolate(((f - at) % 22) / 22, [0, 0.5, 1], [-22, 0, 0], CLAMP);
  const door = out ? 702 : 762;
  const x1 = (out ? 736 : 684) + slide;
  const x2 = (out ? 838 : 806) + slide;
  return (
    <Plate id={id} x={60} y={y} w={872} h={300} face={face} rim={rim} seed={seed} chips={5} rot={(1 - p) * (out ? 6 : -6)} scale={lerp(p, 1.4, 1)} dy={(1 - p) * -60}>
      <Paint x={212} y={214} size={180} fill={CREAM} jp shadow={0.025}>
        {kanji}
      </Paint>
      <Paint x={548} y={120} size={speaking ? 54 + Math.sin(f * 0.7) * 2 : 50} fill={speaking ? MUSTARD : CREAM} jp shadow={0}>
        {kana}
      </Paint>
      <line x1={424} y1={146} x2={672} y2={146} stroke={CREAM} strokeWidth={4} strokeLinecap="round" opacity={0.8} />
      {said && (
        <Paint x={548} y={228} size={lerp(mp, 88, 66)} fill={out ? MUSTARD : CREAM}>
          {meaning}
        </Paint>
      )}
      <Stroke d={`M${door} 238 L${door} 72 L${door + 76} 72 L${door + 76} 238`} p={draw(f, at + 6, 8)} color={CREAM} w={10} />
      <Stroke d={arrow(x1, 154, x2, 154, 30)} p={draw(f, at + 10, 7)} color={MUSTARD} w={16} halo={INK} />
    </Plate>
  );
};

const Pair3Phase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat }) => {
  const b = scene.beats[0];
  const enter = cueAt(scene, 'p3_in', 0);
  const exit = cueAt(scene, 'p3_out', 91);
  const move = sp(f, exit, fps, 190, 18);
  const hop = Math.sin(interpolate(f, [exit, exit + 10], [0, 1], CLAMP) * Math.PI) * 70;
  return (
    <>
      <Wall />
      {f < exit && (
        <Layer z={8}>
          <rect x={60} y={512} width={872} height={300} rx={16} fill="rgba(28, 24, 20, 0.1)" stroke={INK} strokeWidth={3} strokeDasharray="14 12" opacity={0.5} />
          {[
            [87, 539],
            [905, 539],
            [87, 785],
            [905, 785],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={5} fill={INK} />
          ))}
        </Layer>
      )}
      <StationPlate id="p3a" y={190} face={COBALT} rim={CREAM} kanji="入口" kana="いりぐち" meaning="LỐI VÀO" seed={31} f={f} fps={fps} at={enter} meaningAt={spokenAt(b, 0)} speaking={jaOn(b, f)} />
      <StationPlate id="p3b" y={512} face={RED} rim={MUSTARD} kanji="出口" kana="でぐち" meaning="LỐI RA" out seed={32} f={f} fps={fps} at={exit} meaningAt={spokenAt(b, 1)} speaking={false} />
      <PoBox left={lerp(move, 56, 480)} top={890 - hop} size={460}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
      </PoBox>
    </>
  );
};

const Pair4Phase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat }) => {
  const b = scene.beats[0];
  const empty = cueAt(scene, 'p4_empty', 0);
  const full = cueAt(scene, 'p4_full', 113);
  const done = cueAt(scene, 'p4_done', 139);
  const on = sp(f, empty, fps, 300, 13);
  const flip = interpolate(f, [full, full + 8], [0, 1], CLAMP);
  const isFull = flip >= 0.5;
  const turn = Math.max(0.04, Math.abs(Math.cos(flip * Math.PI)));
  const kick = isFull ? lerp(sp(f, full + 4, fps, 320, 10), 1.08, 1) : 1;
  const size = lerp(on, 0.9, 1);
  const tone = isFull ? RED : COBALT;
  const saidEmpty = spokenAt(b, 0);
  const saidFull = spokenAt(b, 1);
  const said = isFull ? saidFull === undefined || f >= saidFull : saidEmpty === undefined || f >= saidEmpty;
  const mp = pop(f, isFull ? saidFull ?? full : saidEmpty ?? empty, fps, 340, 12);
  const flick = Math.floor(f / 4) % 2 ? 0.1 : -0.1;
  const stamp = pop(f, done, fps, 320, 12);
  const pool = isFull ? '196, 54, 40' : '236, 184, 92';
  return (
    <>
      <Wall night />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 496px 440px, rgba(${pool}, 0.34) 0px, rgba(${pool}, 0.34) ${310 + flick * 60}px, rgba(${pool}, 0.18) ${310 + flick * 60}px, rgba(${pool}, 0.18) 540px, rgba(${pool}, 0.08) 540px, rgba(${pool}, 0.08) 780px, transparent 780px)`,
        }}
      />
      <Layer z={9}>
        <g transform={`translate(496 436) scale(${size.toFixed(4)}) translate(-496 -436)`}>
          <rect x={250} y={180} width={492} height={20} rx={4} fill={RUST} stroke={INK} strokeWidth={4} />
          {[310, 682].map((x) => (
            <rect key={x} x={x - 7} y={198} width={14} height={44} fill={INK} />
          ))}
          <rect x={125} y={248} width={760} height={400} rx={18} fill="rgba(8, 8, 12, 0.5)" />
          <rect x={116} y={236} width={760} height={400} rx={18} fill="#2B2622" stroke={INK} strokeWidth={6} />
          <rect x={127} y={247} width={738} height={378} rx={12} fill="none" stroke={MUSTARD} strokeWidth={5} />
        </g>
        {[-1, 1].flatMap((side) =>
          [-0.32, 0, 0.32].map((da, i) => {
            const ang = (side < 0 ? Math.PI : 0) + da + flick * side;
            const x0 = 496 + Math.cos(ang) * 404;
            const y0 = 436 + Math.sin(ang) * 300;
            const len = (i === 1 ? 46 : 34) * on;
            return (
              <Stroke
                key={`${side}${i}`}
                d={`M${x0.toFixed(1)} ${y0.toFixed(1)} L${(x0 + Math.cos(ang) * len).toFixed(1)} ${(y0 + Math.sin(ang) * len).toFixed(1)}`}
                color={isFull ? RED : MUSTARD}
                w={10}
                halo={isFull ? CREAM : INK}
              />
            );
          }),
        )}
      </Layer>
      <Plate id="lamp" x={146} y={262} w={700} h={348} face={tone} rim={CREAM} seed={isFull ? 42 : 41} chips={4} scale={size * kick} scaleY={turn}>
        {isFull ? (
          <Paint x={350} y={269} size={250} fill={CREAM} jp shadow={0.025}>
            満
          </Paint>
        ) : (
          <Paint x={350} y={264} size={236} fill={CREAM} jp shadow={0.025}>
            空車
          </Paint>
        )}
      </Plate>
      <Plate id="strip" x={116} y={662} w={760} h={128} face={CREAM} rim={tone} seed={43} chips={3} scale={size} scaleY={turn}>
        <Paint x={isFull ? 200 : 165} y={84} size={!isFull && jaOn(b, f) ? 58 : 54} fill={!isFull && jaOn(b, f) ? RED : tone} jp shadow={0}>
          {isFull ? 'まん' : 'くうしゃ'}
        </Paint>
        {said && (
          <>
            <circle cx={300} cy={66} r={7} fill={MUSTARD} stroke={INK} strokeWidth={3} />
            <Paint x={isFull ? 508 : 520} y={88} size={lerp(mp, 90, 68)} fill={tone}>
              {isFull ? 'HẾT CHỖ!' : 'CÒN TRỐNG'}
            </Paint>
          </>
        )}
      </Plate>
      {f >= done && (
        <div
          style={{
            position: 'absolute',
            left: 520,
            top: 1000,
            width: 400,
            height: 124,
            boxSizing: 'border-box',
            border: `8px solid ${RED}`,
            borderRadius: 10,
            boxShadow: `inset 0 0 0 4px ${CREAM}, inset 0 0 0 8px ${RED}`,
            backgroundColor: 'rgba(247, 240, 223, 0.95)',
            color: RED,
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 70,
            lineHeight: 1,
            paddingTop: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            whiteSpace: 'nowrap',
            transform: `rotate(-8deg) scale(${lerp(stamp, 2.3, 1).toFixed(3)})`,
            zIndex: 33,
          }}
        >
          ĐỦ 4 CẶP!
        </div>
      )}
      <PoBox left={50} top={890} size={460} dy={-Math.abs(Math.sin(f * 0.22)) * 6}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
      </PoBox>
    </>
  );
};

const OutroPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat }) => {
  const vote = cueAt(scene, 'gallery_pop', 50);
  const ping = cueAt(scene, 'langoo_ping', 118);
  const loop = cueAt(scene, 'loop_ding', 181);
  const run = sp(f, loop, fps, 220, 14);
  const dash = f >= loop ? (f - loop) % 6 : -1;
  return (
    <>
      <Wall />
      {GALLERY.map((g, i) => {
        const at = scene.from + 2 + i * 3;
        if (f < at) return null;
        const p = pop(f, at, fps, 300, 14);
        const two = g.k.length > 1;
        const size = two ? 80 : 98;
        return (
          <Plate
            key={g.k}
            id={`g${i}`}
            x={56 + (i % 2) * 470}
            y={186 + Math.floor(i / 2) * 158}
            w={410}
            h={146}
            face={g.face}
            rim={g.rim}
            seed={50 + i}
            chips={3}
            rot={(rnd(i, 3) - 0.5) * 2.4 + (1 - p) * (i % 2 ? 8 : -8)}
            scale={lerp(p, 1.5, 1)}
          >
            <Paint x={34} y={73 + size * 0.38} size={size} fill={g.ink} jp shadow={0.03} anchor="start">
              {g.k}
            </Paint>
            <Paint x={34 + g.k.length * size + 22} y={93} size={54} fill={g.ink} anchor="start">
              {g.m}
            </Paint>
          </Plate>
        );
      })}
      <Layer z={12}>
        {[0, 1, 2, 3].map((row) => {
          const y = 259 + row * 158;
          return <Stroke key={row} d={`${arrow(496, y, 520, y, 12)} ${arrow(496, y, 472, y, 12)}`} p={draw(f, scene.from + 8 + row * 6, 6)} color={MUSTARD} w={7} halo={INK} />;
        })}
        {dash >= 0 &&
          [0, 1, 2].map((i) => (
            <line key={i} x1={36 - dash * 5} y1={1150 + i * 52} x2={96 - dash * 5 - i * 12} y2={1150 + i * 52} stroke={INK} strokeWidth={7 - i} strokeLinecap="round" />
          ))}
      </Layer>
      {f >= vote && (
        <Plate id="vote" x={468} y={832} w={460} h={112} face={CREAM} rim={RED} seed={61} chips={3} rot={-1.2 + Math.sin(f * 0.3) * 0.8} scale={lerp(pop(f, vote, fps, 320, 12), 1.5, 1)}>
          <path d="M32 26 H94 V72 H64 L46 92 V72 H32 Z" fill={RED} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {[47, 63, 79].map((x, i) => (
            <circle key={x} cx={x} cy={49 - Math.abs(Math.sin(f * 0.4 + i)) * 5} r={5} fill={CREAM} />
          ))}
          <Paint x={114} y={54} size={40} fill={RED} shadow={0} anchor="start">
            BÌNH LUẬN
          </Paint>
          <Paint x={114} y={93} size={36} fill={INK} anchor="start">
            THÚ NHẬN ĐI!
          </Paint>
        </Plate>
      )}
      {f >= ping && (
        <Plate id="url" x={468} y={960} w={460} h={150} face={COBALT} rim={CREAM} seed={62} chips={3} rot={0.8} scale={lerp(pop(f, ping, fps, 320, 11), 1.4, 1)}>
          <Paint x={230} y={50} size={27} fill={MUSTARD} shadow={0}>
            LƯU TRỌN BỘ BIỂN CHỮ
          </Paint>
          <Paint x={230} y={121} size={74} fill={CREAM}>
            {tl.url || 'langoo.org'}
          </Paint>
        </Plate>
      )}
      {f >= ping + 4 && (
        <Plate
          id="next"
          x={468}
          y={1128}
          w={460}
          h={112}
          face={MUSTARD}
          rim={INK}
          seed={63}
          chips={3}
          rot={-0.9}
          scale={lerp(pop(f, ping + 4, fps, 320, 12), 1.4, 1)}
          over={
            <div
              style={{
                ...FILL,
                position: 'absolute',
                boxSizing: 'border-box',
                padding: '8px 26px 0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: 30,
                lineHeight: 1.16,
                color: INK,
              }}
            >
              {scene.props?.teaser ?? ''}
            </div>
          }
        />
      )}
      <PoBox left={8} top={949} size={396} rot={run * 6} dx={run * 10 + (f >= loop ? Math.sin(f * 1.9) * 5 : 0)} dy={-Math.abs(Math.sin(f * (f >= loop ? 0.9 : 0.3))) * (f >= loop ? 14 : 6)}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
      </PoBox>
    </>
  );
};

const Hn04Enamel: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const p: PhaseProps = { tl, scene, f, fps, beat };
  const shut = scene.to - WIPE + WIPE_SHUT;
  const looping = phase === 'outro' && f >= shut;
  const cover =
    phase !== 'outro' ? 0 : f < shut ? interpolate(f, [scene.to - WIPE, shut], [0, 1], EASE_IN) : 1 - interpolate(f, [shut, scene.to - 1], [0, 1], EASE_OUT);
  const hits = looping ? [] : (SHAKES[phase] ?? []).map((n) => cue(scene, n));
  const nudge = scene.beats.map((b) => b.ytSubNudge).find((n) => n !== undefined);
  const hide = nudge === undefined ? 0 : interpolate(f, [nudge - 4, nudge, nudge + 78, nudge + 84], [0, 1, 1, 0], CLAMP);
  const first = tl.scenes[0] ?? scene;
  const step = STEP[phase] ?? 0;

  return (
    <AbsoluteFill style={{ backgroundColor: phase === 'hook' || looping ? '#F6E7C8' : '#8A6238', overflow: 'hidden' }}>
      <Defs />
      <AbsoluteFill style={{ transform: `translate(${shake(f, hits, 9).toFixed(2)}px, ${shake(f + 1, hits, 6).toFixed(2)}px)` }}>
        {looping ? (
          <HookTableau tl={tl} scene={first} f={first.from} fps={fps} />
        ) : (
          <>
            {phase === 'hook' && <HookPhase {...p} />}
            {phase === 'pair1' && <Pair1Phase {...p} />}
            {phase === 'pair2' && <Pair2Phase {...p} />}
            {phase === 'pair3' && <Pair3Phase {...p} />}
            {phase === 'pair4' && <Pair4Phase {...p} />}
            {phase === 'outro' && <OutroPhase {...p} />}
          </>
        )}
      </AbsoluteFill>
      {!looping && step > 0 && <ProgressTag step={step} hide={hide} />}
      {!looping && <EnamelCaption beat={beat} f={f} fps={fps} hideAtZero={phase === 'hook'} />}
      <WipeDoors cover={cover} />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = { hn04_enamel: Hn04Enamel };
