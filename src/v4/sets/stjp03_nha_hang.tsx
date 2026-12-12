// Warm gouache night izakaya for `stjp03-nha-hang` (Sinh Tồn 30 Giây Ở Nhật, màn 3). 100% flat 2D: honey wood, lantern light, cream menu tags, beni seals, moss clear, sumi ink.
// One set, five phases (scene.props.phase): hook → optA → optB → optC → outro. Menu tags, hearts, seals, skillet, bell, clock and dish are inline SVG/CSS; the last frames close and reopen a noren on frame 0 so the video loops.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile } from 'remotion';
import { PoSprite, SetProps, beatAt, cue, shake, textOf } from '../kit';
import { FONT, JP_SANS, JP_SERIF, pop } from '../ui';

const WOOD = '#6E4326';
const WOOD_DEEP = '#43281A';
const WOOD_MID = '#9A6A3C';
const WOOD_PALE = '#D8A866';
const LANTERN = '#F2A93B';
const GOLD = '#F6CF6B';
const CREAM = '#F8EED8';
const BENI = '#C83C2B';
const MOSS = '#3F6A48';
const INK = '#1F1713';
const AI = '#2B4460';
const IRON = '#2E2926';
const BRASS = '#D9A441';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const EASE_OUT = { ...CLAMP, easing: Easing.out(Easing.cubic) };
const ART = 'episodes/stjp03-nha-hang/art/';
const FULL: React.CSSProperties = { position: 'absolute', left: 0, top: 0, width: 1080, height: 1920 };
const FILL = { width: '100%', height: '100%', left: 0, top: 0 } as const;
const ROUGH = 'url(#stjp03-rough)';
const GRAIN = 'repeating-linear-gradient(1.5deg, rgba(110, 67, 38, 0) 0px, rgba(110, 67, 38, 0) 15px, rgba(110, 67, 38, 0.14) 15px, rgba(110, 67, 38, 0.14) 17px)';

type BeatT = SetProps['scene']['beats'][number];
type PhaseProps = SetProps & { beat: BeatT; local: number; hide: number };
type CoverLine = { t: string; accent?: boolean };
type Pt = readonly [number, number];
type HeartState = { breakAt?: number; dead?: boolean };
type Cam = { s: number; sx: number; sy: number; rot: number };
type CardFx = { rot: number; glow?: number; flip?: number; gold?: number };

const COVER: CoverLine[] = [{ t: 'QUÁN NHẬT KHÔNG MENU ẢNH,' }, { t: 'CHỌN A, B HAY C?!', accent: true }];
const OPTS = [
  { letter: 'A', short: 'CHỈ ĐẠI', text: 'CHỈ ĐẠI MỘT THẺ', color: BENI },
  { letter: 'B', short: 'NGỒI IM', text: 'NGỒI IM CHỜ', color: AI },
  { letter: 'C', short: 'HỎI ĐẶC SẢN', text: 'HỎI MÓN ĐẶC SẢN', color: MOSS },
] as const;
type Opt = (typeof OPTS)[number];
const SHAKES: Record<string, string[]> = {
  hook: ['hook_cards', 'hook_menu', 'hook_abc'],
  optA: ['a_fail', 'a_heart'],
  optB: ['b_fail', 'b_heart'],
  optC: ['c_clear'],
  outro: ['langoo_ping'],
};

// 20 real izakaya items, hard to read without a photo; index 6 is the trap of option A, index 14 turns gold in option C.
const MENU = ['軟骨', '砂肝', '煮込み', '鳥皮', '手羽先', '馬刺し', 'ホルモン', '牛すじ', '鮟肝', '白子', '塩辛', '豚足', '冷奴', '銀杏', '厚揚げ', '山芋', '枝豆', '唐揚げ', '漬物', '牛タン'];
const TRAP = 6;
const LUCKY = 14;
const ROULETTE = [3, 15, 8, 11, 1, 17, 4, 12, 9, 13, TRAP];

// Everything on the wall is laid out in the coordinates of bg_izakaya_counter.png; the camera maps the board centre BC to a screen point.
const BC: Pt = [546, 748];
const CARD_W = 56;
const CARD_H = 160;
const ROW_Y = [586, 768];
const cardPos = (i: number): Pt => [254 + (i % 10) * 64.9, ROW_Y[Math.floor(i / 10)]];
// [x, y, glow radius, rx, ry] of the six painted paper lanterns
const LANTERNS: [number, number, number, number, number][] = [
  [289, 321, 235, 78, 148],
  [793, 321, 235, 78, 148],
  [21, 414, 190, 62, 140],
  [121, 529, 172, 56, 112],
  [950, 540, 172, 56, 112],
  [1057, 429, 190, 62, 140],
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
const hopY = (d: number, h: number) => (d < 0 ? 0 : h * Math.exp(-d / 7) * Math.abs(Math.sin(d * 0.45)));
const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
/** absolute frame at which Pô starts saying `phrase` */
const saidAt = (b: BeatT, phrase: string) => {
  const i = textOf(b).indexOf(phrase);
  if (i < 0) return undefined;
  const mark = b.say.marks.find(([, ce]) => ce > i);
  return mark ? b.from + mark[0] : undefined;
};
/** is the native clip playing, and how far through it are we */
const jaState = (b: BeatT, f: number) => {
  const j = b.ja;
  if (!j) return { on: 0, under: 0 };
  return { on: f >= j.from && f < j.to ? 1 : 0, under: interpolate(f, [j.from, Math.max(j.from + 2, j.to)], [0, 1], CLAMP) };
};
const camPt = (c: Cam, x: number, y: number): Pt => [c.sx + (x - BC[0]) * c.s, c.sy + (y - BC[1]) * c.s];

/** Hook camera: pushes into the wall of tags while the room sways; t = 0 is exactly the cover framing. */
const hookCam = (t: number): Cam => {
  const k = Math.min(1, t / 60);
  const late = Math.max(0, t - 60);
  const settle = t <= 60 ? 1 : Math.max(0.4, 1 - late / 50);
  const on = Math.min(1, t / 5) * settle;
  return {
    s: 1.04 + 0.2 * k + late * 0.0003,
    sx: lerp(k, 541, 502) + on * (Math.sin(t * 0.42) * 8 + Math.sin(t * 0.97 + 1.3) * 2.5),
    sy: lerp(k, 747.5, 700) + on * Math.sin(t * 0.6) * 4,
    rot: Math.min(1, t / 16) * settle * 1.2 * Math.sin(t * 0.31 + 0.6),
  };
};
/** Option camera: whips onto the wall, then keeps creeping in. */
const wallCam = (f: number, from: number): Cam => {
  const d = f - from;
  const e = interpolate(d, [0, 9], [0, 1], EASE_OUT);
  return { s: lerp(e, 1.2, 1.27) + Math.min(0.02, d * 0.00012), sx: 496 + Math.sin(d * 0.045) * 3, sy: lerp(e, 560, 479), rot: Math.sin(d * 0.05) * 0.25 };
};

const LOOP_WIPE = 14;
/** 0 = noren fully open, 1 = fully shut: shut by the 5th frame, open again exactly on the last one */
const norenShut = (d: number) => (d < 0 ? 0 : d <= 5 ? smooth((d + 1) / 5) : 1 - smooth((d - 5) / 8));

const InkDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: 'absolute' }}>
    <defs>
      <filter id="stjp03-rough" x="-6%" y="-6%" width="112%" height="112%">
        <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves={2} seed={7} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={5} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  </svg>
);

/** The painted room under one camera; children are placed in painting coordinates. */
const Room: React.FC<{ cam: Cam; t: number; lamp?: number; boost?: number; children?: React.ReactNode }> = ({ cam, t, lamp = 1, boost = 1, children }) => (
  <div
    style={{
      ...FULL,
      transformOrigin: `${BC[0]}px ${BC[1]}px`,
      transform: `translate(${(cam.sx - BC[0]).toFixed(2)}px, ${(cam.sy - BC[1]).toFixed(2)}px) rotate(${cam.rot.toFixed(3)}deg) scale(${cam.s.toFixed(4)})`,
    }}
  >
    <Img src={staticFile(`${ART}bg_izakaya_counter.png`)} style={FULL} />
    {LANTERNS.map(([x, y, r, rx, ry], i) => {
      const flick = 0.78 + 0.22 * Math.sin(t * (0.21 + i * 0.045) + i * 1.7);
      const size = r * 2 * (1 + 0.07 * Math.sin(t * 0.17 + i)) * (0.85 + 0.15 * boost);
      return (
        <React.Fragment key={i}>
          {lamp < 1 && <div style={{ position: 'absolute', left: x - rx, top: y - ry, width: rx * 2, height: ry * 2, borderRadius: '50%', backgroundColor: 'rgb(26, 28, 44)', opacity: (1 - lamp) * 0.66 }} />}
          <div
            style={{
              position: 'absolute',
              left: x - size / 2,
              top: y - size / 2,
              width: size,
              height: size,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255, 224, 152, 0.62) 0%, rgba(255, 196, 96, 0.28) 42%, rgba(255, 196, 96, 0) 70%)',
              opacity: Math.min(1, flick * lamp * boost),
              mixBlendMode: 'screen',
            }}
          />
        </React.Fragment>
      );
    })}
    {children}
  </div>
);

/** One hanging menu tag: cream wood, brush kanji written top to bottom; it can swing, light up, turn gold or flip to its back. */
const MenuCard: React.FC<{ name: string; i: number; fx: CardFx }> = ({ name, i, fx }) => {
  const [x, y] = cardPos(i);
  const turn = Math.cos((fx.flip ?? 0) * Math.PI);
  const back = turn < 0;
  const glow = fx.glow ?? 0;
  const gold = fx.gold ?? 0;
  const lit = Math.max(glow, gold);
  const fs = Math.min(36, Math.floor(128 / Array.from(name).length));
  return (
    <div
      style={{
        position: 'absolute',
        left: x - CARD_W / 2,
        top: y,
        width: CARD_W,
        height: CARD_H,
        zIndex: lit > 0 ? 3 : 1,
        transformOrigin: '50% 6px',
        transform: `rotate(${fx.rot.toFixed(2)}deg) scale(${(1 + glow * 0.14 + gold * 0.12).toFixed(3)})`,
      }}
    >
      <div style={{ position: 'absolute', left: 4, top: 5, width: '100%', height: '100%', borderRadius: 6, backgroundColor: INK, opacity: 0.42 }} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: '100%',
          height: '100%',
          boxSizing: 'border-box',
          borderRadius: 6,
          border: `3px solid ${INK}`,
          backgroundColor: back ? WOOD_PALE : gold > 0 ? GOLD : CREAM,
          boxShadow: lit > 0 ? `0 0 0 ${(5 * lit).toFixed(1)}px ${LANTERN}` : undefined,
          transform: `scaleX(${Math.max(0.04, Math.abs(turn)).toFixed(3)})`,
        }}
      >
        <div style={{ position: 'absolute', left: '50%', top: 5, width: 8, height: 8, marginLeft: -4, borderRadius: '50%', backgroundColor: INK }} />
        {back ? (
          <svg width={40} height={40} viewBox="0 0 40 40" style={{ position: 'absolute', left: 5, top: 60 }}>
            <path d="M6 6 L34 34 M34 6 L6 34" fill="none" stroke={BENI} strokeWidth={7} strokeLinecap="round" />
          </svg>
        ) : (
          <div style={{ position: 'absolute', left: 0, top: 17, width: '100%', height: 134, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ writingMode: 'vertical-rl', textOrientation: 'upright', fontFamily: JP_SERIF, fontWeight: 900, fontSize: fs, lineHeight: 1, color: INK, whiteSpace: 'nowrap' }}>{name}</div>
          </div>
        )}
      </div>
    </div>
  );
};

/** Dark honey board with two rails, hung over the painted blank tags so the 20 written tags can swing freely. */
const Board: React.FC<{ fx: (i: number) => CardFx }> = ({ fx }) => (
  <>
    <svg width={700} height={412} viewBox="0 0 700 412" style={{ position: 'absolute', left: 196, top: 542 }}>
      <rect x={17} y={18} width={680} height={392} rx={10} fill={INK} opacity={0.38} />
      <rect x={10} y={10} width={680} height={392} rx={10} fill={WOOD} stroke={INK} strokeWidth={6} />
      <rect x={22} y={22} width={656} height={368} rx={5} fill="none" stroke={WOOD_MID} strokeWidth={3} opacity={0.7} />
      {[70, 118, 166, 262, 310, 358].map((y, i) => (
        <path key={i} d={`M${(30 + rnd(i, 3) * 60).toFixed(0)} ${y} C210 ${y - 5} 430 ${y + 6} ${(668 - rnd(i, 4) * 80).toFixed(0)} ${y - 2}`} fill="none" stroke={WOOD_DEEP} strokeWidth={3} strokeLinecap="round" opacity={0.5} />
      ))}
      {[30, 212].map((y) => (
        <rect key={y} x={24} y={y} width={652} height={14} rx={5} fill={WOOD_PALE} stroke={INK} strokeWidth={4} />
      ))}
    </svg>
    {MENU.map((name, i) => (
      <MenuCard key={i} name={name} i={i} fx={fx(i)} />
    ))}
  </>
);

/** Soft diagonal bands of lantern light and shadow gliding across the whole room. */
const LightShafts: React.FC<{ t: number; k: number; v: number }> = ({ t, k, v }) =>
  k <= 0 ? null : (
    <div style={{ ...FULL, overflow: 'hidden', opacity: k, pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left: -1300,
          top: -700,
          width: 3800,
          height: 3400,
          transform: `rotate(-24deg) translateX(${((((t * v) % 600) + 600) % 600).toFixed(1)}px)`,
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(255, 224, 152, 0) 0px, rgba(255, 224, 152, 0.26) 100px, rgba(255, 224, 152, 0.26) 200px, rgba(255, 224, 152, 0) 300px, rgba(31, 23, 19, 0) 300px, rgba(31, 23, 19, 0.26) 400px, rgba(31, 23, 19, 0.26) 500px, rgba(31, 23, 19, 0) 600px)',
        }}
      />
    </div>
  );

const RIBBON_D = 'M0 120 C120 40 220 180 360 100 C480 30 600 150 720 80 C800 40 860 70 900 60 L900 118 C840 136 790 104 720 144 C600 204 480 96 360 164 C230 224 120 114 0 174 Z';
/** A translucent wash of grill smoke crossing the room on a slant; wraps around off screen. */
const SmokeRibbon: React.FC<{ x0: number; y0: number; s: number; v: number; rise: number; rot: number; t: number; alpha: number }> = ({ x0, y0, s, v, rise, rot, t, alpha }) => {
  const w = 900 * s;
  const span = 1080 + w + 80;
  const u = ((((x0 + v * t + w) % span) + span) % span) - w;
  const y = y0 - rise * (u - x0) + Math.sin(t * 0.21 + s * 3) * 10;
  return (
    <svg
      width={w}
      height={240 * s}
      viewBox="0 0 900 240"
      style={{ position: 'absolute', left: u, top: y, opacity: alpha, pointerEvents: 'none', transform: `rotate(${rot}deg) scaleY(${(1 + Math.sin(t * 0.17 + x0) * 0.12).toFixed(3)})` }}
    >
      <path d={RIBBON_D} fill={CREAM} opacity={0.6} />
      <path d={RIBBON_D} fill="#FFE2B0" opacity={0.55} transform="translate(70 30) scale(0.82 0.6)" />
    </svg>
  );
};

/** Hand-drawn steam: ink-wash wisps that rise, sway and thin out. (x, y) is the bottom centre. */
const Steam: React.FC<{ x: number; y: number; w: number; h: number; t: number; n?: number; alpha?: number; thick?: number; seed?: number }> = ({ x, y, w, h, t, n = 4, alpha = 0.7, thick = 9, seed = 0 }) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', left: x - w / 2, top: y - h, overflow: 'visible', pointerEvents: 'none' }}>
    {Array.from({ length: n }, (_, i) => {
      const u = (((t * (0.014 + rnd(i, seed) * 0.01) + rnd(i, seed + 1)) % 1) + 1) % 1;
      const bx = w * (0.14 + 0.72 * ((i + 0.5) / n));
      const by = h * (1 - u * 0.72);
      const sway = Math.sin(t * 0.13 + i * 2.1) * w * 0.06;
      const len = h * 0.28;
      return (
        <path
          key={i}
          d={`M${bx.toFixed(1)} ${by.toFixed(1)} C${(bx - 24 + sway).toFixed(1)} ${(by - len * 0.33).toFixed(1)} ${(bx + 24 + sway).toFixed(1)} ${(by - len * 0.66).toFixed(1)} ${(bx + sway * 0.5).toFixed(1)} ${(by - len).toFixed(1)}`}
          fill="none"
          stroke={CREAM}
          strokeWidth={thick + u * thick}
          strokeLinecap="round"
          opacity={Math.sin(Math.PI * u) * alpha}
        />
      );
    })}
  </svg>
);

const Vignette: React.FC<{ k: number }> = ({ k }) => (
  <div style={{ ...FULL, pointerEvents: 'none', opacity: k, background: 'radial-gradient(ellipse 78% 62% at 50% 44%, rgba(31, 23, 19, 0) 52%, rgba(31, 23, 19, 0.62) 100%)' }} />
);

/** Short noren over the door at the very top: indigo and beni panels on a bamboo rod, lifting in the draught. */
const NorenTop: React.FC<{ t: number; gust?: number }> = ({ t, gust = 1 }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 120, pointerEvents: 'none' }}>
    {Array.from({ length: 6 }, (_, i) => {
      const a = Math.sin(t * 0.33 + i * 1.3) * (1.5 + 5.5 * gust);
      const lift = 1 - (0.03 + 0.07 * gust) * (0.5 + 0.5 * Math.sin(t * 0.41 + i * 2.2));
      return (
        <div key={i} style={{ position: 'absolute', left: -6 + i * 182, top: 18, width: 176, height: 84, transformOrigin: '50% 0%', transform: `skewX(${a.toFixed(2)}deg) scaleY(${lift.toFixed(3)})` }}>
          <div style={{ position: 'absolute', left: 5, top: 5, width: '100%', height: '100%', borderRadius: '0 0 8px 8px', backgroundColor: INK, opacity: 0.4 }} />
          <div style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: '0 0 8px 8px', border: `4px solid ${INK}`, backgroundColor: i % 2 ? BENI : AI, overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: 64, top: 22, width: 40, height: 40, boxSizing: 'border-box', borderRadius: '50%', border: `6px solid ${CREAM}`, opacity: 0.9 }} />
            <div style={{ position: 'absolute', left: 0, bottom: 0, width: '100%', height: 7, backgroundColor: CREAM, opacity: 0.85 }} />
          </div>
        </div>
      );
    })}
    <div style={{ position: 'absolute', left: -10, top: 4, width: 1100, height: 22, boxSizing: 'border-box', borderRadius: 11, border: `4px solid ${INK}`, backgroundColor: WOOD_PALE }} />
  </div>
);

const PAW = (
  <>
    <ellipse cx={100} cy={128} rx={46} ry={38} />
    <ellipse cx={42} cy={80} rx={19} ry={24} />
    <ellipse cx={80} cy={52} rx={19} ry={25} />
    <ellipse cx={122} cy={52} rx={19} ry={25} />
    <ellipse cx={160} cy={80} rx={19} ry={24} />
  </>
);
/** Loop curtain: two full-height noren halves slide shut over the end card and open again on frame 0. Hard edges, no fade. */
const NorenWipe: React.FC<{ d: number }> = ({ d }) => {
  const shut = norenShut(d);
  if (shut <= 0) return null;
  return (
    <>
      {[0, 1].map((side) => (
        <div
          key={side}
          style={{
            position: 'absolute',
            left: side ? 1080 - shut * 550 : -570 + shut * 550,
            top: 0,
            width: 570,
            height: 1920,
            zIndex: 80,
            boxSizing: 'border-box',
            overflow: 'hidden',
            backgroundColor: AI,
            backgroundImage: 'repeating-linear-gradient(90deg, rgba(31, 23, 19, 0) 0px, rgba(31, 23, 19, 0) 88px, rgba(31, 23, 19, 0.24) 88px, rgba(31, 23, 19, 0.24) 94px)',
            borderLeft: side ? `8px solid ${INK}` : undefined,
            borderRight: side ? undefined : `8px solid ${INK}`,
          }}
        >
          <div style={{ position: 'absolute', left: side ? 10 : undefined, right: side ? undefined : 10, top: 0, width: 12, height: 1920, backgroundColor: BENI }} />
          <div style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: 30, boxSizing: 'border-box', borderBottom: `6px solid ${INK}`, backgroundColor: WOOD_PALE }} />
          <svg width={330} height={330} viewBox="0 0 200 200" style={{ position: 'absolute', left: 120, top: 700 }}>
            <circle cx={100} cy={100} r={92} fill="none" stroke={CREAM} strokeWidth={10} />
            <g fill={CREAM}>{PAW}</g>
          </svg>
          <div style={{ position: 'absolute', left: 0, bottom: 0, width: '100%', height: 36, boxSizing: 'border-box', borderTop: `6px solid ${INK}`, backgroundColor: CREAM }} />
        </div>
      ))}
    </>
  );
};

const LetterSeal: React.FC<{ letter: string; size: number; color: string }> = ({ letter, size, color }) => (
  <div style={{ position: 'relative', width: size, height: size, flex: 'none' }}>
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: 'absolute', left: 0, top: 0 }}>
      <circle cx={50} cy={50} r={44} fill={color} stroke={INK} strokeWidth={7} />
      <circle cx={50} cy={50} r={33} fill="none" stroke={CREAM} strokeWidth={3} opacity={0.7} />
    </svg>
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: size,
        height: size,
        boxSizing: 'border-box',
        paddingTop: size * 0.1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: size * 0.62,
        lineHeight: 1,
        color: CREAM,
      }}
    >
      {letter}
    </div>
  </div>
);

/** Wooden choice plaque: cream board, colour band, round letter seal. */
const Plaque: React.FC<{ w: number; h: number; letter: string; text: string; color: string; fontSize: number }> = ({ w, h, letter, text, color, fontSize }) => (
  <div style={{ position: 'relative', width: w, height: h }}>
    <div style={{ position: 'absolute', left: 7, top: 8, width: w, height: h, borderRadius: 10, backgroundColor: INK, opacity: 0.55 }} />
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: w,
        height: h,
        boxSizing: 'border-box',
        overflow: 'hidden',
        borderRadius: 10,
        border: `5px solid ${INK}`,
        backgroundColor: CREAM,
        backgroundImage: GRAIN,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '0 16px 0 28px',
      }}
    >
      <div style={{ position: 'absolute', left: 0, top: 0, width: 16, height: '100%', backgroundColor: color }} />
      <LetterSeal letter={letter} size={h - 28} color={color} />
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize, lineHeight: 1, color: INK, whiteSpace: 'nowrap', paddingTop: Math.round(fontSize * 0.2) }}>{text}</div>
    </div>
  </div>
);

/** The option Pô takes, slapped big onto the wall under the tags until its verdict lands. */
const ChoicePlaque: React.FC<{ o: Opt; f: number; fps: number; at: number; outAt: number; y: number }> = ({ o, f, fps, at, outAt, y }) => {
  if (f < at || f >= outAt + 6) return null;
  const p = sp(f, at, fps, 260, 13);
  const out = interpolate(f, [outAt, outAt + 6], [1, 0], CLAMP);
  const d = f - at;
  return (
    <div style={{ position: 'absolute', left: 176, top: y, width: 640, height: 112, transform: `rotate(${(-2 - (1 - p) * 10).toFixed(2)}deg) scale(${(lerp(p, 0.3, 1) * out).toFixed(3)})` }}>
      {d < 14 && (
        <svg width={760} height={232} viewBox="-380 -116 760 232" style={{ position: 'absolute', left: -60, top: -60, overflow: 'visible' }}>
          <ellipse cx={0} cy={0} rx={330 + d * 9} ry={66 + d * 5} fill="none" stroke={o.color} strokeWidth={Math.max(0, 12 - d)} opacity={1 - d / 14} />
        </svg>
      )}
      <Plaque w={640} h={112} letter={o.letter} text={o.text} color={o.color} fontSize={46} />
    </div>
  );
};

const HEART_D = 'M50 86 C20 62 4 44 4 26 C4 10 16 2 28 2 C38 2 46 8 50 16 C54 8 62 2 72 2 C84 2 96 10 96 26 C96 44 80 62 50 86 Z';
const HEART_HALVES = [
  'polygon(-20% -20%, 50% -20%, 50% 17.4%, 42% 32.6%, 56% 45.7%, 44% 60.9%, 54% 73.9%, 50% 93.5%, 50% 120%, -20% 120%)',
  'polygon(120% -20%, 50% -20%, 50% 17.4%, 42% 32.6%, 56% 45.7%, 44% 60.9%, 54% 73.9%, 50% 93.5%, 50% 120%, 120% 120%)',
];
const HeartArt: React.FC<{ size: number; ghost?: boolean }> = ({ size, ghost = false }) => (
  <svg width={size} height={size * 0.92} viewBox="0 0 100 92" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
    {ghost ? (
      <path d={HEART_D} fill="rgba(248, 238, 216, 0.6)" stroke={INK} strokeWidth={5} strokeDasharray="9 7" strokeLinejoin="round" />
    ) : (
      <>
        <path d={HEART_D} fill="none" stroke={CREAM} strokeWidth={14} strokeLinejoin="round" />
        <path d={HEART_D} fill={WOOD_DEEP} transform="translate(6 6)" opacity={0.85} />
        <path d={HEART_D} fill={BENI} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M22 16 C15 20 13 28 15 35" fill="none" stroke={CREAM} strokeWidth={6} strokeLinecap="round" opacity={0.85} />
      </>
    )}
  </svg>
);
const heartAlive = (h: HeartState, f: number) => !h.dead && (h.breakAt === undefined || f < h.breakAt);

/** HP heart seal: cracks along an ink zigzag and the halves fall apart. */
const Heart: React.FC<{ h: HeartState; f: number; size: number }> = ({ h, f, size }) => {
  const box: React.CSSProperties = { position: 'relative', width: size, height: size * 0.92, flex: 'none' };
  if (h.dead) {
    return (
      <div style={box}>
        <HeartArt size={size} ghost />
      </div>
    );
  }
  if (heartAlive(h, f)) {
    return (
      <div style={{ ...box, transform: `scale(${(1 + Math.sin(f * 0.35) * 0.035).toFixed(4)})` }}>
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
          <path d="M50 16 L42 30 L56 42 L44 56 L54 68 L50 86" fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
};

const HpChip: React.FC<{ alive: number; total: number; size: number }> = ({ alive, total, size }) => (
  <div
    style={{
      marginLeft: 4,
      backgroundColor: INK,
      color: CREAM,
      border: `3px solid ${CREAM}`,
      borderRadius: 8,
      fontFamily: FONT,
      fontWeight: 800,
      fontSize: size,
      lineHeight: 1,
      padding: `${Math.round(size * 0.32)}px ${Math.round(size * 0.36)}px ${Math.round(size * 0.14)}px`,
      whiteSpace: 'nowrap',
    }}
  >
    {alive}/{total}
  </div>
);

const Hud: React.FC<{
  top: number;
  day: number;
  label?: { letter?: string; text: string; color: string };
  hearts: HeartState[];
  f: number;
  hide?: number;
}> = ({ top, day, label, hearts, f, hide = 0 }) => (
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
          color: CREAM,
          border: `4px solid ${INK}`,
          borderRadius: 8,
          boxShadow: `5px 5px 0 ${INK}`,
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
            backgroundColor: CREAM,
            backgroundImage: GRAIN,
            border: `4px solid ${INK}`,
            borderRadius: 8,
            boxShadow: `5px 5px 0 ${label.color}`,
            padding: label.letter ? '5px 16px 5px 8px' : '9px 16px 5px',
          }}
        >
          {label.letter && <LetterSeal letter={label.letter} size={46} color={label.color} />}
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 32, lineHeight: 1, color: INK, whiteSpace: 'nowrap', paddingTop: 5 }}>{label.text}</div>
        </div>
      )}
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      {hearts.map((h, i) => (
        <Heart key={i} h={h} f={f} size={56} />
      ))}
      <HpChip alive={hearts.filter((h) => heartAlive(h, f)).length} total={hearts.length} size={28} />
    </div>
  </div>
);

/** Carved seal: big kanji over a caption band, rough edges and an offset second colour. */
const Seal: React.FC<{ kanji: string; label: string; w: number; fill: string; ink: string; band: string; bandText: string; shadow: string; kanjiSize: number; labelSize: number }> = ({
  kanji,
  label,
  w,
  fill,
  ink,
  band,
  bandText,
  shadow,
  kanjiSize,
  labelSize,
}) => (
  <div style={{ position: 'relative', width: w, filter: ROUGH }}>
    <div style={{ position: 'absolute', left: 11, top: 11, width: '100%', height: '100%', backgroundColor: shadow, borderRadius: 16, opacity: 0.9 }} />
    <div style={{ position: 'relative', boxSizing: 'border-box', backgroundColor: fill, border: `7px solid ${INK}`, borderRadius: 16, padding: 9 }}>
      <div style={{ border: `4px solid ${ink}`, borderRadius: 8, overflow: 'hidden' }}>
        <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: kanjiSize, lineHeight: 1.12, color: ink, textAlign: 'center', whiteSpace: 'nowrap' }}>{kanji}</div>
        <div style={{ backgroundColor: band, color: bandText, fontFamily: FONT, fontWeight: 800, fontSize: labelSize, lineHeight: 1.2, textAlign: 'center', whiteSpace: 'nowrap', padding: '8px 0 0' }}>{label}</div>
      </div>
    </div>
  </div>
);

/** Stamps its child down at `at`; `tuck` later shrinks it into a corner to make room for the phrase board. */
const Slam: React.FC<{ f: number; at: number; x: number; y: number; w: number; rot: number; tuck?: { at: number; x: number; y: number; s: number }; children: React.ReactNode }> = ({ f, at, x, y, w, rot, tuck, children }) => {
  if (f < at) return null;
  const d = f - at;
  const k = tuck ? interpolate(f, [tuck.at, tuck.at + 9], [0, 1], EASE_OUT) : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: (tuck ? lerp(k, x, tuck.x) : x) - w / 2,
        top: tuck ? lerp(k, y, tuck.y) : y,
        width: w,
        zIndex: 40,
        opacity: Math.min(1, 0.4 + d * 0.3),
        transform: `translateY(-50%) rotate(${(rot + Math.exp(-d / 3) * 9 + k * 6).toFixed(2)}deg) scale(${(slamScale(d) * (tuck ? lerp(k, 1, tuck.s) : 1)).toFixed(3)})`,
      }}
    >
      {children}
    </div>
  );
};

/** Ink droplets thrown out by a stamp. */
const Splat: React.FC<{ f: number; at: number; x: number; y: number; color: string; seed: number; r?: number }> = ({ f, at, x, y, color, seed, r = 200 }) => {
  const d = f - at;
  if (d < 0 || d > 24) return null;
  const k = 1 - Math.exp(-d / 5);
  return (
    <svg width={r * 2} height={r * 2} viewBox={`${-r} ${-r} ${r * 2} ${r * 2}`} style={{ position: 'absolute', left: x - r, top: y - r, overflow: 'visible', pointerEvents: 'none', zIndex: 39 }}>
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2 + rnd(i, seed) * 0.5;
        const dist = r * (0.45 + rnd(i, seed + 1) * 0.55) * k;
        const size = (6 + rnd(i, seed + 2) * 13) * Math.max(0, 1 - d / 24);
        const cx = Math.cos(a) * dist;
        const cy = Math.sin(a) * dist;
        return <ellipse key={i} cx={cx} cy={cy} rx={size * 1.5} ry={size} transform={`rotate(${((a * 180) / Math.PI).toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})`} fill={color} stroke={INK} strokeWidth={2.5} />;
      })}
    </svg>
  );
};

/** Red ink question marks bursting off the wall of tags. */
const QMarks: React.FC<{ t: number; at: number; ox: number; oy: number; seed: number }> = ({ t, at, ox, oy, seed }) => {
  const d = t - at;
  if (d < 0 || d > 36) return null;
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2 + rnd(i, seed) * 0.6;
        const dist = (170 + rnd(i, seed + 1) * 330) * (1 - Math.exp(-d / 7));
        const size = 64 + rnd(i, seed + 2) * 78;
        const scale = Math.min(1, (d + 1) / 3) * (d > 26 ? (36 - d) / 10 : 1);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: ox + Math.cos(a) * dist * 1.05 - size * 0.3,
              top: oy + Math.sin(a) * dist * 0.82 - d * 2 - size * 0.5,
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: size,
              lineHeight: 1,
              color: BENI,
              WebkitTextStroke: `${Math.round(size * 0.1)}px ${CREAM}`,
              paintOrder: 'stroke fill',
              textShadow: `4px 5px 0 ${INK}`,
              transform: `rotate(${((rnd(i, seed + 3) - 0.5) * 50 + Math.sin(d * 0.3 + i) * 12).toFixed(1)}deg) scale(${scale.toFixed(3)})`,
              pointerEvents: 'none',
            }}
          >
            ?
          </div>
        );
      })}
    </>
  );
};

const FLAKE_COLORS = [GOLD, MOSS, CREAM, BENI, LANTERN];
/** Paper flakes thrown up when the mission is cleared. */
const Flakes: React.FC<{ d: number; x: number; y: number }> = ({ d, x, y }) =>
  d < 0 || d > 70 ? null : (
    <>
      {Array.from({ length: 30 }, (_, i) => {
        const a = -Math.PI * (0.08 + 0.84 * rnd(i, 21));
        const reach = (16 + rnd(i, 22) * 22) * 18 * (1 - Math.exp(-d / 18));
        const size = 14 + rnd(i, 23) * 16;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x + Math.cos(a) * reach,
              top: y + Math.sin(a) * reach + 0.22 * d * d,
              width: size,
              height: size * 0.62,
              zIndex: 41,
              backgroundColor: FLAKE_COLORS[i % FLAKE_COLORS.length],
              border: `2px solid ${INK}`,
              opacity: d > 56 ? (70 - d) / 14 : 1,
              transform: `rotate(${(d * (8 + rnd(i, 24) * 14) * (i % 2 ? 1 : -1)).toFixed(1)}deg) scaleY(${Math.cos(d * 0.4 + i).toFixed(2)})`,
            }}
          />
        );
      })}
    </>
  );

const InkCheck: React.FC<{ p: number; size: number }> = ({ p, size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ flex: 'none', overflow: 'visible' }}>
    <path d="M14 54 L40 80 L88 20" fill="none" stroke={CREAM} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - p)} />
    <path d="M14 54 L40 80 L88 20" fill="none" stroke={MOSS} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - p)} />
  </svg>
);
const InkCross: React.FC<{ p: number; size: number }> = ({ p, size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ flex: 'none', overflow: 'visible' }}>
    {['M16 18 L84 84', 'M84 16 L18 86'].map((d, i) => {
      const q = Math.max(0, Math.min(1, p * 2 - i));
      return <path key={i} d={d} fill="none" stroke={BENI} strokeWidth={15} strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - q)} />;
    })}
  </svg>
);

const Tag: React.FC<{ bg: string; color: string; size: number; shadow: string; children: React.ReactNode }> = ({ bg, color, size, shadow, children }) => (
  <div style={{ position: 'relative' }}>
    <div style={{ position: 'absolute', left: 7, top: 7, width: '100%', height: '100%', backgroundColor: shadow, borderRadius: 8 }} />
    <div
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        backgroundColor: bg,
        color,
        border: `5px solid ${INK}`,
        borderRadius: 8,
        padding: `${Math.round(size * 0.34)}px 22px ${Math.round(size * 0.12)}px`,
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </div>
  </div>
);

/** Hanging phrase board: the Japanese big in brush weight, its reading, and a meaning band that wipes in when Pô says it. */
const Kotoba: React.FC<{
  x: number;
  y: number;
  w: number;
  p: number;
  from?: Pt;
  jp: string[];
  jpSize: number;
  read: string;
  readJp?: boolean;
  meaning: string;
  meaningSize: number;
  meaningP: number;
  accent: string;
  talk: number;
  under: number;
  f: number;
}> = ({ x, y, w, p, from, jp, jpSize, read, readJp = false, meaning, meaningSize, meaningP, accent, talk, under, f }) => {
  if (p <= 0) return null;
  const dx = from ? (1 - p) * (from[0] - (x + w / 2)) : 0;
  const dy = from ? (1 - p) * (from[1] - y) : (1 - p) * -90;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        zIndex: 30,
        transformOrigin: '50% 0%',
        transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${((1 - p) * -5).toFixed(2)}deg) scale(${lerp(Math.min(p, 1.08), from ? 0.1 : 0.55, 1).toFixed(3)})`,
      }}
    >
      {[0.16, 0.84].map((k) => (
        <div key={k} style={{ position: 'absolute', left: w * k - 4, top: -46, width: 8, height: 52, backgroundColor: INK, borderRadius: 4 }} />
      ))}
      <div style={{ position: 'absolute', left: 10, top: 11, width: '100%', height: '100%', backgroundColor: WOOD_DEEP, borderRadius: 14 }} />
      <div style={{ position: 'relative', boxSizing: 'border-box', overflow: 'hidden', backgroundColor: CREAM, backgroundImage: GRAIN, border: `6px solid ${INK}`, borderRadius: 14, boxShadow: `inset 0 0 0 4px ${WOOD_PALE}`, padding: '12px 0 0' }}>
        <div style={{ transform: `scale(${(1 + talk * 0.03 * Math.sin(f * 0.9)).toFixed(4)})` }}>
          {jp.map((line, i) => (
            <div key={i} style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: jpSize, lineHeight: 1.14, color: INK, textAlign: 'center', whiteSpace: 'nowrap' }}>
              {line}
            </div>
          ))}
        </div>
        <svg width={w * 0.66} height={16} viewBox="0 0 200 16" preserveAspectRatio="none" style={{ display: 'block', margin: '0 auto' }}>
          <path d="M4 9 C60 3 130 13 196 7" fill="none" stroke={BENI} strokeWidth={6} strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - under)} />
        </svg>
        <div style={{ fontFamily: readJp ? JP_SANS : FONT, fontWeight: readJp ? 700 : 800, fontSize: 40, lineHeight: 1.32, color: WOOD, textAlign: 'center', whiteSpace: 'nowrap' }}>{read}</div>
        <div style={{ position: 'relative', marginTop: 6, height: Math.round(meaningSize * 1.5), backgroundColor: 'rgba(110, 67, 38, 0.16)', borderTop: `4px solid ${INK}` }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: '100%',
              height: '100%',
              boxSizing: 'border-box',
              paddingTop: Math.round(meaningSize * 0.18),
              backgroundColor: accent,
              color: CREAM,
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: meaningSize,
              lineHeight: `${Math.round(meaningSize * 1.32)}px`,
              textAlign: 'center',
              whiteSpace: 'nowrap',
              clipPath: `inset(0 ${((1 - meaningP) * 100).toFixed(1)}% 0 0)`,
            }}
          >
            {meaning}
          </div>
        </div>
      </div>
    </div>
  );
};

const HORU_D = 'M-26 2 C-30 -14 -10 -24 8 -19 C26 -15 32 2 20 14 C8 26 -20 20 -26 2 Z';
// [x, y, rotation, scale] of each grilled piece inside the skillet
const HORU: [number, number, number, number][] = [
  [120, 138, -20, 1],
  [176, 122, 30, 0.9],
  [232, 140, -8, 1.08],
  [288, 124, 42, 0.92],
  [150, 164, 12, 0.88],
  [214, 170, -32, 0.95],
  [274, 162, 18, 1],
  [326, 146, -14, 0.84],
];
/** Cast-iron skillet of grilled horumon on a wooden trivet: the pieces jiggle and fat spits. */
const HorumonPan: React.FC<{ t: number }> = ({ t }) => (
  <svg width={460} height={260} viewBox="0 0 460 260" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
    <ellipse cx={220} cy={226} rx={206} ry={24} fill={INK} opacity={0.3} />
    <ellipse cx={215} cy={204} rx={204} ry={44} fill={WOOD_PALE} stroke={INK} strokeWidth={6} />
    <path d="M60 204 C150 196 290 212 372 202" fill="none" stroke={WOOD_MID} strokeWidth={4} strokeLinecap="round" />
    <path d="M388 138 L450 114 L458 134 L398 164 Z" fill={IRON} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M30 150 C30 214 400 214 400 150 Z" fill={IRON} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <ellipse cx={215} cy={150} rx={185} ry={64} fill={IRON} stroke={INK} strokeWidth={7} />
    <ellipse cx={215} cy={146} rx={166} ry={54} fill="#3D3531" stroke={INK} strokeWidth={4} />
    <path d="M62 132 C84 108 130 96 170 94" fill="none" stroke={CREAM} strokeWidth={5} strokeLinecap="round" opacity={0.35} />
    {HORU.map(([x, y, rot, s], i) => (
      <g key={i} transform={`translate(${x} ${(y + Math.sin(t * 0.9 + i * 1.7) * 2.4).toFixed(1)}) rotate(${(rot + Math.sin(t * 0.7 + i) * 4).toFixed(1)}) scale(${s})`}>
        <path d={HORU_D} fill="#EBC79F" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M-12 2 C-10 -8 6 -10 12 -2 C16 4 8 10 0 8" fill="none" stroke="#B9773F" strokeWidth={3.5} strokeLinecap="round" />
        <path d="M-18 -4 L-9 -12 M8 12 L17 5" fill="none" stroke="#6B3A1E" strokeWidth={4} strokeLinecap="round" />
      </g>
    ))}
    {[
      [146, 142],
      [250, 118],
      [304, 150],
      [196, 150],
    ].map(([x, y], i) => (
      <path key={i} d={`M${x} ${y} l9 -4`} fill="none" stroke={MOSS} strokeWidth={6} strokeLinecap="round" />
    ))}
    {Array.from({ length: 9 }, (_, i) => {
      const u = (((t * 0.085 + rnd(i, 5)) % 1) + 1) % 1;
      return <circle key={i} cx={215 + (rnd(i, 6) - 0.5) * 290} cy={132 - 70 * 4 * u * (1 - u) * (0.5 + rnd(i, 7) * 0.5)} r={4.5 - u * 2} fill={GOLD} stroke={INK} strokeWidth={1.5} opacity={1 - u} />;
    })}
  </svg>
);

/** Brass call bell on a wooden base; `ring` >= 0 is frames since it was struck. */
const Bell: React.FC<{ ring: number }> = ({ ring }) => {
  const press = ring >= 0 ? 9 * Math.exp(-ring / 5) : 0;
  const wob = ring >= 0 ? Math.sin(ring * 1.5) * 5 * Math.exp(-ring / 16) : 0;
  return (
    <svg width={260} height={220} viewBox="0 0 260 220" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      <ellipse cx={132} cy={204} rx={118} ry={14} fill={INK} opacity={0.3} />
      <ellipse cx={130} cy={186} rx={114} ry={22} fill={WOOD} stroke={INK} strokeWidth={6} />
      <g transform={`rotate(${wob.toFixed(2)} 130 180)`}>
        <path d="M34 176 C34 96 78 62 130 62 C182 62 226 96 226 176 C226 198 34 198 34 176 Z" fill={BRASS} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M44 172 C80 188 180 188 216 172" fill="none" stroke="#A8742A" strokeWidth={6} strokeLinecap="round" />
        <path d="M70 150 C70 112 92 88 118 82" fill="none" stroke={CREAM} strokeWidth={9} strokeLinecap="round" opacity={0.85} />
        <rect x={122} y={38 + press} width={16} height={28 - press} fill="#A8742A" stroke={INK} strokeWidth={5} />
        <ellipse cx={130} cy={34 + press} rx={23} ry={12} fill={GOLD} stroke={INK} strokeWidth={5} />
      </g>
      {ring >= 0 &&
        [0, 1, 2].map((k) => {
          const u = (((ring / 16 + k / 3) % 1) + 1) % 1;
          const R = 126 + u * 78;
          const dx = (R * 0.866).toFixed(1);
          const dy = (R * 0.5).toFixed(1);
          return (
            <path
              key={k}
              d={`M${130 - Number(dx)} ${120 - Number(dy)} A${R} ${R} 0 0 0 ${130 - Number(dx)} ${120 + Number(dy)} M${130 + Number(dx)} ${120 - Number(dy)} A${R} ${R} 0 0 1 ${130 + Number(dx)} ${120 + Number(dy)}`}
              fill="none"
              stroke={BENI}
              strokeWidth={3 + 6 * (1 - u)}
              strokeLinecap="round"
              opacity={1 - u}
            />
          );
        })}
    </svg>
  );
};

/** Wall clock whose hands race while Pô waits. */
const Clock: React.FC<{ d: number }> = ({ d }) => (
  <svg width={200} height={200} viewBox="0 0 240 240" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
    <circle cx={126} cy={128} r={110} fill={INK} opacity={0.35} />
    <circle cx={120} cy={120} r={108} fill={WOOD} stroke={INK} strokeWidth={8} />
    <circle cx={120} cy={120} r={86} fill={CREAM} stroke={INK} strokeWidth={5} />
    {Array.from({ length: 12 }, (_, i) => (
      <line key={i} x1={120} y1={44} x2={120} y2={i % 3 ? 54 : 62} stroke={INK} strokeWidth={i % 3 ? 4 : 7} strokeLinecap="round" transform={`rotate(${i * 30} 120 120)`} />
    ))}
    <line x1={120} y1={120} x2={120} y2={76} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${(d * 2.6).toFixed(1)} 120 120)`} />
    <line x1={120} y1={120} x2={120} y2={52} stroke={BENI} strokeWidth={7} strokeLinecap="round" transform={`rotate(${(d * 31).toFixed(1)} 120 120)`} />
    <circle cx={120} cy={120} r={9} fill={INK} />
  </svg>
);

const STAR_D = 'M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4 Z';
/** The house special: three glazed skewers on an indigo-rimmed plate, twinkling. */
const SpecialDish: React.FC<{ t: number }> = ({ t }) => (
  <svg width={480} height={250} viewBox="0 0 480 250" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
    <ellipse cx={244} cy={226} rx={214} ry={20} fill={INK} opacity={0.3} />
    <ellipse cx={240} cy={162} rx={224} ry={70} fill={CREAM} stroke={INK} strokeWidth={7} />
    <ellipse cx={240} cy={158} rx={198} ry={56} fill="none" stroke={AI} strokeWidth={6} />
    <ellipse cx={240} cy={156} rx={172} ry={44} fill="#EFE0BE" stroke={INK} strokeWidth={3} />
    <path d="M70 150 C92 118 136 112 160 132 C140 162 100 170 70 150 Z" fill={MOSS} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M78 148 C104 138 132 134 154 134" fill="none" stroke={CREAM} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
    {[0, 1, 2].map((k) => (
      <g key={k} transform={`translate(${112 + k * 14} ${122 + k * 27}) rotate(${-7 + k * 2})`}>
        <rect x={-22} y={-4} width={310} height={8} rx={4} fill={WOOD_PALE} stroke={INK} strokeWidth={3} />
        {[0, 1, 2, 3].map((m) => (
          <g key={m} transform={`translate(${30 + m * 55} 0)`}>
            <rect x={-24} y={-19} width={48} height={38} rx={12} fill="#E3A33B" stroke={INK} strokeWidth={4} />
            <path d="M-12 -8 L-4 10 M2 -10 L10 8" fill="none" stroke="#9A5A22" strokeWidth={4} strokeLinecap="round" />
            <path d="M-15 -10 C-8 -15 4 -15 12 -12" fill="none" stroke="#FFE9A8" strokeWidth={4} strokeLinecap="round" />
          </g>
        ))}
      </g>
    ))}
    <path d="M356 190 C366 164 398 158 416 176 C404 198 376 204 356 190 Z" fill="#F6D75A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {[
      [84, 70],
      [236, 44],
      [398, 74],
      [150, 30],
      [330, 26],
    ].map(([x, y], i) => (
      <path key={i} d={STAR_D} fill={GOLD} stroke={INK} strokeWidth={3} strokeLinejoin="round" transform={`translate(${x} ${y}) rotate(${(t * 3 + i * 40).toFixed(1)}) scale(${Math.max(0, 0.35 + Math.sin(t * 0.32 + i * 2.1)).toFixed(3)})`} />
    ))}
  </svg>
);

/** Framed photo with a red cross through it: this menu has none. */
const NoPhotoIcon: React.FC = () => (
  <svg width={74} height={62} viewBox="0 0 74 62" style={{ flex: 'none', marginTop: -8 }}>
    <rect x={4} y={6} width={62} height={50} rx={5} fill={CREAM} stroke={INK} strokeWidth={5} />
    <path d="M10 50 L28 30 L40 42 L48 34 L60 50 Z" fill={WOOD_PALE} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <circle cx={50} cy={20} r={6} fill={LANTERN} stroke={INK} strokeWidth={3} />
    <path d="M6 4 L68 58 M68 4 L6 58" fill="none" stroke={BENI} strokeWidth={7} strokeLinecap="round" />
  </svg>
);

const PoBox: React.FC<{ left: number; top: number; size: number; dx?: number; dy?: number; rot?: number; children: React.ReactNode }> = ({ left, top, size, dx = 0, dy = 0, rot = 0, children }) => (
  <>
    <div style={{ position: 'absolute', left: left + size * 0.2, top: top + size * 0.86, width: size * 0.6, height: size * 0.09, borderRadius: '50%', backgroundColor: INK, opacity: 0.28 }} />
    <div style={{ position: 'absolute', left, top, width: size, height: size, transformOrigin: '50% 90%', transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${rot.toFixed(2)}deg)` }}>{children}</div>
  </>
);

/** Cover title as two izakaya signs: a dark plank for the setup, lantern-orange brush letters for the dare. Each word kicks as Pô says it. */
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
    <div style={{ position: 'absolute', left: 52, top: 130, width: 888, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: 'rotate(-1.4deg)' }}>
      {lines.map((l, i) =>
        l.accent ? (
          <div
            key={i}
            style={{
              display: 'flex',
              gap: 22,
              marginTop: 6,
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 96,
              lineHeight: 1.08,
              color: LANTERN,
              WebkitTextStroke: `14px ${INK}`,
              paintOrder: 'stroke fill',
              textShadow: `7px 8px 0 ${BENI}`,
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
            <div style={{ position: 'absolute', left: 7, top: 8, width: '100%', height: '100%', backgroundColor: INK, borderRadius: 8, opacity: 0.7 }} />
            <div
              style={{
                position: 'relative',
                display: 'flex',
                gap: 13,
                backgroundColor: WOOD,
                backgroundImage: 'repeating-linear-gradient(2deg, rgba(31, 23, 19, 0) 0px, rgba(31, 23, 19, 0) 13px, rgba(31, 23, 19, 0.2) 13px, rgba(31, 23, 19, 0.2) 15px)',
                border: `5px solid ${INK}`,
                borderRadius: 8,
                boxShadow: `inset 0 0 0 3px ${WOOD_MID}`,
                padding: '15px 36px 6px',
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: 50,
                lineHeight: 1,
                color: CREAM,
                whiteSpace: 'nowrap',
              }}
            >
              {[12, -1].map((x) => (
                <div key={x} style={{ position: 'absolute', left: x > 0 ? x : undefined, right: x > 0 ? undefined : 12, top: '50%', width: 12, height: 12, marginTop: -6, boxSizing: 'border-box', borderRadius: '50%', border: `3px solid ${INK}`, backgroundColor: LANTERN }} />
              ))}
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

/** Frame-0 picture and the whole hook: a wall of 20 unreadable tags rattling under swaying lantern light, Pô panicking at the counter. */
const HookTableau: React.FC<{
  tl: SetProps['tl'];
  t: number;
  f: number;
  fps: number;
  lines: CoverLine[];
  mood: string;
  cardsAt: number;
  menuAt: number;
  abcAt: number;
  beat?: BeatT;
  loop?: boolean;
}> = ({ tl, t, f, fps, lines, mood, cardsAt, menuAt, abcAt, beat, loop = false }) => {
  const cam = hookCam(t);
  const kick = (at: number) => (t < at ? 0 : Math.exp(-(t - at) / 12));
  const amp = 2.2 + 6.5 * Math.min(1, t / 5) + 9 * (kick(cardsAt) + kick(menuAt)) + 5 * kick(abcAt);
  const fx = (i: number): CardFx => ({ rot: amp * Math.sin(t * 0.62 + (i % 10) * 0.8 + Math.floor(i / 10) * Math.PI) });
  const [bx, by] = camPt(cam, BC[0], BC[1]);
  // one panic heartbeat darkens the edges of the room; it is 0 on the cover frame
  const pulse = Math.sin(t * 0.42 - 0.276) + 0.2725;
  const tagOut = interpolate(t, [abcAt - 5, abcAt - 1], [1, 0], CLAMP);
  return (
    <>
      <Room cam={cam} t={t}>
        <Board fx={fx} />
      </Room>
      <LightShafts t={t} k={1} v={24} />
      <div style={{ ...FULL, backgroundColor: LANTERN, opacity: 0.04 + 0.1 * (0.5 - 0.5 * Math.cos(t * 0.52)), pointerEvents: 'none' }} />
      <SmokeRibbon x0={420} y0={610} s={1} v={-13} rise={-0.12} rot={8} t={t} alpha={0.42} />
      <SmokeRibbon x0={-240} y0={1190} s={1.25} v={17} rise={0.25} rot={-14} t={t} alpha={0.5} />
      <Vignette k={0.7 + 0.3 * pulse} />
      <Steam x={730} y={1590} w={520} h={600} t={t} n={5} alpha={0.55} thick={13} seed={9} />
      {!loop && <QMarks t={t} at={cardsAt} ox={bx} oy={by} seed={2} />}
      {!loop && <QMarks t={t} at={menuAt} ox={bx} oy={by + 40} seed={8} />}
      <PoBox left={56} top={915} size={430} dx={Math.sin(t * 1.9) * 9} dy={-Math.abs(Math.sin(t * 0.95)) * 14} rot={Math.sin(t * 1.3) * 2.5}>
        <PoSprite tl={tl} mood={mood} k={t} style={FILL} />
      </PoBox>
      <SmokeRibbon x0={80} y0={1560} s={1.5} v={22} rise={0.3} rot={-16} t={t} alpha={0.5} />
      {!loop && tagOut > 0 && (
        <Slam f={t} at={menuAt} x={716} y={1150} w={440} rot={4}>
          <div style={{ display: 'flex', justifyContent: 'center', transform: `scale(${tagOut.toFixed(3)})` }}>
            <Tag bg={CREAM} color={INK} size={40} shadow={BENI}>
              <NoPhotoIcon />
              TOÀN CHỮ HÁN!
            </Tag>
          </div>
        </Slam>
      )}
      {!loop && <Splat f={t} at={abcAt} x={bx} y={by} color={LANTERN} seed={3} r={150} />}
      {!loop &&
        OPTS.map((o, i) => {
          const p = sp(t, abcAt + 1 + i * 4, fps, 250, 14);
          if (p <= 0) return null;
          return (
            <div
              key={o.letter}
              style={{
                position: 'absolute',
                left: lerp(p, bx - 214, 508),
                top: lerp(p, by - 43, 1046 + i * 98) + Math.sin(t * 0.3 + i) * 3,
                transform: `rotate(${((1 - p) * (i - 1) * 26 - (i - 1) * 1.2).toFixed(2)}deg) scale(${lerp(Math.min(p, 1.1), 0.2, 1).toFixed(3)})`,
              }}
            >
              <Plaque w={428} h={86} letter={o.letter} text={o.short} color={o.color} fontSize={36} />
            </div>
          );
        })}
      <NorenTop t={t} />
      <Hud top={366} day={tl.day} hearts={[{}, {}, {}]} f={t} />
      <CoverTitle lines={lines} beat={beat} f={f} fps={fps} />
    </>
  );
};

const hookCues = (scene: SetProps['scene'] | undefined) => {
  const at = (name: string, fallback: number) => (scene ? (cue(scene, name) ?? scene.from + fallback) - scene.from : fallback);
  return { cardsAt: at('hook_cards', 1), menuAt: at('hook_menu', 20), abcAt: at('hook_abc', 74) };
};

const HookPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, local }) => (
  <HookTableau tl={tl} t={local} f={f} fps={fps} lines={scene.props?.lines ?? COVER} mood={beat.po} beat={beat} {...hookCues(scene)} />
);

/** which roulette stop the lantern cursor is on (-1 before it starts) and when it got there */
const rouletteAt = (f: number, r0: number, span: number) => {
  let k = -1;
  let since = r0;
  ROULETTE.forEach((_, i) => {
    const at = r0 + span * Math.pow(i / (ROULETTE.length - 1), 1.7);
    if (f >= at) {
      k = i;
      since = at;
    }
  });
  return { k, since };
};

const OptAPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, hide }) => {
  const o = OPTS[0];
  const pickAt = cue(scene, 'a_pick') ?? scene.from;
  const failAt = cue(scene, 'a_fail') ?? scene.from + 69;
  const heartAt = cue(scene, 'a_heart') ?? failAt + 11;
  const sizzleAt = cue(scene, 'a_sizzle') ?? heartAt + 76;
  const wordAt = Math.max(failAt + 14, Math.min(sizzleAt, beat.ja?.from ?? sizzleAt - 30) - 3);
  const landAt = failAt - 12;
  const r0 = pickAt + 6;
  const hop = rouletteAt(f, r0, Math.max(12, landAt - r0));
  const cam = wallCam(f, scene.from);
  const sway = 1.5 + 5 * Math.exp(-(f - pickAt) / 10) + (f < failAt ? 0 : 10 * Math.exp(-(f - failAt) / 12));
  const flip = interpolate(f, [landAt + 2, landAt + 9], [0, 1], CLAMP);
  const fx = (i: number): CardFx => ({
    rot: sway * Math.sin(f * 0.3 + (i % 10) * 0.8 + Math.floor(i / 10) * Math.PI),
    glow: hop.k >= 0 && ROULETTE[hop.k] === i ? 1 + 0.6 * Math.exp(-(f - hop.since) / 2.5) : 0,
    flip: i === TRAP ? flip : 0,
  });
  const cursor = hop.k >= 0 && f < failAt ? cardPos(ROULETTE[hop.k]) : undefined;
  const ja = jaState(beat, f);
  const panP = sp(f, sizzleAt, fps, 170, 16);
  const panX = lerp(panP, 1330, 690);
  const fd = f - failAt;
  return (
    <>
      <Room cam={cam} t={f}>
        <Board fx={fx} />
        {cursor && (
          <svg width={48} height={44} viewBox="0 0 48 44" style={{ position: 'absolute', left: cursor[0] - 24, top: cursor[1] - 46 + Math.sin(f * 0.8) * 4, zIndex: 4 }}>
            <path d="M5 5 L43 5 L24 39 Z" fill={LANTERN} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          </svg>
        )}
      </Room>
      <LightShafts t={f} k={0.32} v={9} />
      <SmokeRibbon x0={-300} y0={1010} s={1.2} v={7} rise={0.18} rot={-12} t={f} alpha={0.3} />
      {fd >= 0 && <div style={{ ...FULL, backgroundColor: BENI, opacity: 0.34 * Math.exp(-fd / 8), pointerEvents: 'none' }} />}
      <Vignette k={fd >= 0 ? 0.9 : 0.5} />
      <ChoicePlaque o={o} f={f} fps={fps} at={pickAt + 1} outAt={failAt - 2} y={792} />
      <Splat f={f} at={failAt} x={496} y={478} color={BENI} seed={11} r={330} />
      <Slam f={f} at={failAt} x={496} y={478} w={520} rot={-4} tuck={{ at: wordAt, x: 806, y: 700, s: 0.44 }}>
        <Seal kanji="負" label="THUA LIỀN!" w={520} fill={INK} ink={BENI} band={BENI} bandText={CREAM} shadow={BENI} kanjiSize={190} labelSize={70} />
      </Slam>
      <Kotoba
        x={106}
        y={262}
        w={780}
        p={sp(f, wordAt, fps, 220, 15)}
        jp={['ホルモン']}
        jpSize={150}
        read="ほるもん"
        readJp
        meaning="LÒNG NƯỚNG SIÊU DAI"
        meaningSize={44}
        meaningP={interpolate(f, [sizzleAt, sizzleAt + 7], [0, 1], EASE_OUT)}
        accent={BENI}
        talk={ja.on}
        under={ja.under}
        f={f}
      />
      {panP > 0 && (
        <>
          <Steam x={panX} y={1180} w={360} h={330} t={f} n={5} alpha={0.8 * Math.min(1, panP)} seed={4} />
          <div style={{ position: 'absolute', left: panX - 230, top: 1070, width: 460, height: 260, transform: `rotate(${((1 - Math.min(1, panP)) * 8).toFixed(2)}deg)` }}>
            <HorumonPan t={f} />
          </div>
          {panP > 0.9 && (
            <div
              style={{
                position: 'absolute',
                left: 486,
                top: 1012,
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: 46,
                lineHeight: 1,
                color: LANTERN,
                WebkitTextStroke: `9px ${INK}`,
                paintOrder: 'stroke fill',
                whiteSpace: 'nowrap',
                transform: `rotate(${(-7 + Math.sin(f * 1.1) * 3).toFixed(2)}deg) scale(${(1 + Math.sin(f * 0.9) * 0.05).toFixed(3)})`,
              }}
            >
              XÈO XÈO~
            </div>
          )}
        </>
      )}
      <PoBox left={52} top={915} size={420} dx={fd >= 0 ? Math.sin(fd * 2.2) * 10 * Math.exp(-fd / 9) : 0} dy={-hopY(fd, 70) - Math.abs(Math.sin(f * 0.2)) * 6}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
      </PoBox>
      <NorenTop t={f} gust={0.3} />
      <Hud top={122} day={tl.day} label={{ letter: o.letter, text: o.text, color: o.color }} hearts={[{ breakAt: heartAt + 6 }, { breakAt: heartAt + 3 }, { breakAt: heartAt }]} f={f} hide={hide} />
    </>
  );
};

const OptBPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, hide }) => {
  const o = OPTS[1];
  const pickAt = cue(scene, 'b_pick') ?? scene.from;
  const failAt = cue(scene, 'b_fail') ?? scene.from + 63;
  const heartAt = cue(scene, 'b_heart') ?? failAt + 22;
  const bellAt = cue(scene, 'b_bell') ?? heartAt + 90;
  const wordAt = Math.max(heartAt + 10, Math.min(bellAt, beat.ja?.from ?? bellAt - 30) - 3);
  const stripOut = (beat.ytSubNudge ?? heartAt + 4) + 82;
  const d = f - scene.from;
  const e = interpolate(d, [0, 9], [0, 1], EASE_OUT);
  // pulls back so Pô looks small and alone, then creeps in while nothing happens
  const cam: Cam = { s: lerp(e, 1.3, 1.2) + Math.min(0.045, d * 0.00035), sx: 496 + Math.sin(d * 0.04) * 3, sy: lerp(e, 500, 520), rot: Math.sin(d * 0.045) * 0.3 };
  const cold = interpolate(f, [pickAt + 4, pickAt + 44], [0, 1], CLAMP) * (1 - interpolate(f, [bellAt, bellAt + 10], [0, 1], CLAMP));
  const fx = (i: number): CardFx => ({ rot: (0.8 + 1.2 * (1 - cold) + (f < failAt ? 0 : 8 * Math.exp(-(f - failAt) / 12))) * Math.sin(f * 0.16 + (i % 10) * 0.8 + Math.floor(i / 10) * Math.PI) });
  const ja = jaState(beat, f);
  const waitOut = interpolate(f, [wordAt, wordAt + 6], [1, 0], CLAMP);
  const clockP = sp(f, pickAt + 8, fps, 240, 14) * waitOut;
  const laterP = sp(f, pickAt + 30, fps, 240, 14) * waitOut;
  const bellP = sp(f, bellAt, fps, 300, 11);
  const replyP = sp(f, bellAt + 12, fps, 260, 14);
  const hearts: HeartState[] = [{}, {}, { breakAt: heartAt }];
  const stripP = f < stripOut ? sp(f, failAt + 3, fps, 280, 14) : interpolate(f, [stripOut, stripOut + 6], [1, 0], CLAMP);
  const fd = f - failAt;
  const bd = f - bellAt;
  return (
    <>
      <Room cam={cam} t={f} lamp={1 - 0.82 * cold}>
        <Board fx={fx} />
      </Room>
      <LightShafts t={f} k={0.3 * (1 - cold) + 0.06} v={5} />
      <SmokeRibbon x0={300} y0={1040} s={1.3} v={-4} rise={-0.1} rot={6} t={f} alpha={0.26} />
      <div style={{ ...FULL, backgroundColor: 'rgb(74, 100, 142)', opacity: 0.6 * cold, mixBlendMode: 'multiply', pointerEvents: 'none' }} />
      {bd >= 0 && <div style={{ ...FULL, backgroundColor: GOLD, opacity: 0.3 * Math.exp(-bd / 7), pointerEvents: 'none' }} />}
      <Vignette k={0.5 + 0.5 * cold} />
      <ChoicePlaque o={o} f={f} fps={fps} at={pickAt + 1} outAt={failAt - 2} y={778} />
      {clockP > 0 && (
        <div style={{ position: 'absolute', left: 616, top: 890, width: 200, height: 200, transform: `rotate(${(Math.sin(f * 0.5) * 3).toFixed(2)}deg) scale(${Math.min(clockP, 1.1).toFixed(3)})` }}>
          <Clock d={f - pickAt} />
        </div>
      )}
      {laterP > 0 && (
        <div style={{ position: 'absolute', left: 520, top: 1110, width: 400, display: 'flex', justifyContent: 'center', transform: `rotate(-3deg) scale(${Math.min(laterP, 1.1).toFixed(3)})` }}>
          <Tag bg={CREAM} color={INK} size={38} shadow={AI}>
            30 PHÚT SAU…
          </Tag>
        </div>
      )}
      {f >= pickAt + 12 && f < failAt && (
        <svg width={150} height={40} viewBox="0 0 150 40" style={{ position: 'absolute', left: 300, top: 890 }}>
          {[0, 1, 2].map((k) => (
            <circle key={k} cx={22 + k * 52} cy={20} r={8 + 7 * Math.max(0, Math.sin(f * 0.22 - k * 1.1))} fill={CREAM} stroke={INK} strokeWidth={5} />
          ))}
        </svg>
      )}
      <Splat f={f} at={failAt} x={496} y={505} color={CREAM} seed={17} r={330} />
      <Slam f={f} at={failAt} x={496} y={505} w={520} rot={3} tuck={{ at: wordAt, x: 806, y: 726, s: 0.44 }}>
        <Seal kanji="減" label="MẤT TIM!" w={520} fill={CREAM} ink={BENI} band={BENI} bandText={CREAM} shadow={INK} kanjiSize={190} labelSize={70} />
      </Slam>
      {stripP > 0 && (
        <div style={{ position: 'absolute', left: 300, top: 698, width: 392, display: 'flex', justifyContent: 'center', zIndex: 41, transform: `rotate(-2deg) scale(${Math.min(stripP, 1.1).toFixed(3)})` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, backgroundColor: WOOD, backgroundImage: GRAIN, border: `5px solid ${INK}`, borderRadius: 12, boxShadow: `7px 7px 0 ${INK}`, padding: '12px 18px 10px' }}>
            {hearts.map((h, i) => (
              <Heart key={i} h={h} f={f} size={72} />
            ))}
            <HpChip alive={hearts.filter((h) => heartAlive(h, f)).length} total={3} size={40} />
          </div>
        </div>
      )}
      <Kotoba
        x={106}
        y={318}
        w={780}
        p={sp(f, wordAt, fps, 220, 15)}
        jp={['すみません']}
        jpSize={132}
        read="sumimasen"
        meaning="GỌI NHÂN VIÊN!"
        meaningSize={46}
        meaningP={interpolate(f, [bellAt, bellAt + 7], [0, 1], EASE_OUT)}
        accent={AI}
        talk={ja.on}
        under={ja.under}
        f={f}
      />
      {bellP > 0 && (
        <div style={{ position: 'absolute', left: 560, top: 1040, width: 260, height: 220, transformOrigin: '50% 100%', transform: `scale(${Math.min(bellP, 1.15).toFixed(3)})` }}>
          <Bell ring={bd} />
        </div>
      )}
      {replyP > 0 && (
        <div style={{ position: 'absolute', left: 560, top: 900, width: 372, display: 'flex', justifyContent: 'flex-end', transform: `translateX(${((1 - Math.min(1, replyP)) * 420).toFixed(1)}px) rotate(${(2 + Math.sin(f * 0.4) * 1.5).toFixed(2)}deg)` }}>
          <Tag bg={GOLD} color={INK} size={40} shadow={MOSS}>
            DẠ, TỚI LIỀN!
            <svg width={34} height={36} viewBox="0 0 34 36" style={{ marginTop: -10 }}>
              <path d="M6 4 L30 18 L6 32 Z" fill={MOSS} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            </svg>
          </Tag>
        </div>
      )}
      <PoBox left={52} top={915} size={420} dx={fd >= 0 ? Math.sin(fd * 2.2) * 9 * Math.exp(-fd / 9) : 0} dy={-hopY(bd, 60) - Math.abs(Math.sin(f * 0.12)) * 4}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
      </PoBox>
      <NorenTop t={f} gust={0.15} />
      <Hud top={122} day={tl.day} label={{ letter: o.letter, text: o.text, color: o.color }} hearts={hearts} f={f} hide={hide} />
    </>
  );
};

const OptCPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, hide }) => {
  const o = OPTS[2];
  const pickAt = cue(scene, 'c_pick') ?? scene.from;
  const askAt = cue(scene, 'c_ask') ?? scene.from + 47;
  const clearAt = cue(scene, 'c_clear') ?? askAt + 77;
  const dishAt = cue(scene, 'c_dish') ?? clearAt + 51;
  const meanAt = Math.max(askAt + 8, Math.min(clearAt, saidAt(beat, 'nghĩa là') ?? clearAt - 8));
  const cam = wallCam(f, scene.from);
  const gold = interpolate(f, [pickAt + 4, pickAt + 12], [0, 1], CLAMP) * (1 - interpolate(f, [askAt, askAt + 5], [0, 1], CLAMP));
  const fx = (i: number): CardFx => ({
    rot: (i === LUCKY ? 1 + 9 * gold : 1.4 + 3 * Math.exp(-(f - pickAt) / 10)) * Math.sin(f * (i === LUCKY ? 0.7 : 0.24) + (i % 10) * 0.8 + Math.floor(i / 10) * Math.PI),
    gold: i === LUCKY ? gold : 0,
  });
  const lucky = cardPos(LUCKY);
  const ja = jaState(beat, f);
  const dishP = sp(f, dishAt, fps, 170, 16);
  const dishX = lerp(dishP, 1340, 690);
  const cd = f - clearAt;
  return (
    <>
      <Room cam={cam} t={f} boost={1.35}>
        <Board fx={fx} />
      </Room>
      <LightShafts t={f} k={0.5} v={10} />
      <div style={{ ...FULL, backgroundColor: GOLD, opacity: 0.1 + 0.42 * Math.exp(-(f - pickAt) / 9) + (cd >= 0 ? 0.3 * Math.exp(-cd / 8) : 0), mixBlendMode: 'screen', pointerEvents: 'none' }} />
      <SmokeRibbon x0={-300} y0={1010} s={1.2} v={8} rise={0.18} rot={-12} t={f} alpha={0.3} />
      <Vignette k={0.3} />
      <ChoicePlaque o={o} f={f} fps={fps} at={pickAt + 1} outAt={askAt - 3} y={792} />
      <Kotoba
        x={76}
        y={250}
        w={840}
        p={sp(f, askAt, fps, 210, 14)}
        from={camPt(cam, lucky[0], lucky[1] + CARD_H / 2)}
        jp={['おすすめは', 'どれですか']}
        jpSize={124}
        read="osusume wa dore desu ka"
        meaning="MÓN ĐẶC SẢN LÀ MÓN NÀO Ạ?"
        meaningSize={42}
        meaningP={interpolate(f, [meanAt, meanAt + 7], [0, 1], EASE_OUT)}
        accent={MOSS}
        talk={ja.on}
        under={ja.under}
        f={f}
      />
      <Splat f={f} at={clearAt} x={700} y={836} color={GOLD} seed={23} r={300} />
      <Flakes d={cd} x={520} y={640} />
      <Slam f={f} at={clearAt} x={700} y={836} w={420} rot={-5}>
        <Seal kanji="勝" label="SỐNG SÓT 100%!" w={420} fill={MOSS} ink={GOLD} band={GOLD} bandText={INK} shadow={WOOD_DEEP} kanjiSize={130} labelSize={42} />
      </Slam>
      {dishP > 0 && (
        <>
          <Steam x={dishX} y={1170} w={380} h={230} t={f} n={5} alpha={0.8 * Math.min(1, dishP)} seed={6} />
          <div style={{ position: 'absolute', left: dishX - 240, top: 1076, width: 480, height: 250, transform: `rotate(${((1 - Math.min(1, dishP)) * 7).toFixed(2)}deg)` }}>
            <SpecialDish t={f} />
          </div>
        </>
      )}
      <PoBox left={52} top={915} size={420} dy={-hopY(cd, 70) - hopY(f - dishAt, 50) - Math.abs(Math.sin(f * 0.26)) * 12}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
      </PoBox>
      <NorenTop t={f} gust={0.5} />
      <Hud top={122} day={tl.day} label={{ letter: o.letter, text: o.text, color: o.color }} hearts={[{}, {}, {}]} f={f} hide={hide} />
    </>
  );
};

/** One line of the save-worthy recap: colour band, letter seal, the phrase, and an inked verdict. */
const ResultRow: React.FC<{ o: Opt; top: number; h: number; ok: boolean; p: number; draw: number; pulse: number; children: React.ReactNode }> = ({ o, top, h, ok, p, draw, pulse, children }) => (
  <div style={{ position: 'absolute', left: 60, top, width: 872, height: h, transform: `translateX(${((1 - Math.min(1, p)) * -960).toFixed(1)}px) scale(${(1 + pulse * 0.045).toFixed(4)})` }}>
    <div style={{ position: 'absolute', left: 8, top: 8, width: '100%', height: '100%', borderRadius: 12, backgroundColor: ok ? MOSS : INK, opacity: ok ? 1 : 0.6 }} />
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: '100%',
        height: '100%',
        boxSizing: 'border-box',
        overflow: 'hidden',
        borderRadius: 12,
        border: `5px solid ${INK}`,
        backgroundColor: ok ? '#FFF0C2' : CREAM,
        backgroundImage: GRAIN,
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '0 18px 0 32px',
      }}
    >
      <div style={{ position: 'absolute', left: 0, top: 0, width: 18, height: '100%', backgroundColor: o.color }} />
      <LetterSeal letter={o.letter} size={ok ? 84 : 66} color={o.color} />
      <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
      {ok ? <InkCheck p={draw} size={84} /> : <InkCross p={draw} size={62} />}
    </div>
  </div>
);

const OutroPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, hide }) => {
  const b1 = scene.beats[0];
  const b2 = scene.beats.length > 1 ? scene.beats[1] : undefined;
  const cta2 = b2?.from ?? scene.from + 86;
  const voteAt = cue(scene, 'score_pop') ?? scene.from + 42;
  const pingAt = cue(scene, 'langoo_ping') ?? cta2 + 56;
  const said = [saidAt(b1, 'A,'), saidAt(b1, 'B hay'), saidAt(b1, 'C,')];
  const d = f - scene.from;
  const cam: Cam = { s: 1.22 + Math.min(0.03, d * 0.00018), sx: 496 + Math.sin(d * 0.04) * 3, sy: 540, rot: Math.sin(d * 0.045) * 0.25 };
  const voteOut = 1 - interpolate(f, [cta2 - 2, cta2 + 4], [0, 1], CLAMP);
  const pd = f - pingAt;
  const teaser = String(scene.props?.teaser ?? '');
  const cut = teaser.indexOf('▸');
  const head = cut < 0 ? '' : teaser.slice(0, cut).trim();
  const tail = cut < 0 ? teaser : teaser.slice(cut + 1).trim();
  const tp = sp(f, cta2 + 6, fps, 200, 16);
  const bp = sp(f, cta2 + 18, fps, 200, 16);
  const billJp = tl.word.jp.split('·')[1]?.trim() || 'お会計お願いします';
  const billVi = tl.word.meaning.split('·')[1]?.trim() || 'cho tôi thanh toán';
  const row = (i: number) => {
    const at = scene.from + 3 + i * 5;
    const s = said[i];
    return { p: sp(f, at, fps, 230, 16), draw: interpolate(f, [at + 9, at + 19], [0, 1], CLAMP), pulse: s === undefined || f < s ? 0 : Math.exp(-(f - s) / 4) };
  };
  const small: React.CSSProperties = { fontFamily: FONT, fontWeight: 700, fontSize: 29, lineHeight: 1.1, color: WOOD, whiteSpace: 'nowrap' };
  return (
    <>
      <Room cam={cam} t={f}>
        <Board fx={(i) => ({ rot: 1.6 * Math.sin(f * 0.14 + (i % 10) * 0.8 + Math.floor(i / 10) * Math.PI) })} />
      </Room>
      <LightShafts t={f} k={0.3} v={6} />
      <div style={{ ...FULL, backgroundColor: INK, opacity: 0.44, pointerEvents: 'none' }} />
      <SmokeRibbon x0={-200} y0={1180} s={1.3} v={6} rise={0.2} rot={-12} t={f} alpha={0.28} />
      <ResultRow o={OPTS[0]} top={214} h={104} ok={false} {...row(0)}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
          <span style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 54, lineHeight: 1, color: INK, whiteSpace: 'nowrap' }}>ホルモン</span>
          <span style={small}>lòng nướng siêu dai</span>
        </div>
      </ResultRow>
      <ResultRow o={OPTS[1]} top={330} h={104} ok={false} {...row(1)}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, lineHeight: 1, color: INK, whiteSpace: 'nowrap' }}>Ngồi im</span>
          <span style={small}>
            phải gọi <span style={{ fontFamily: JP_SANS, fontWeight: 700, color: INK }}>すみません</span>
          </span>
        </div>
      </ResultRow>
      <ResultRow o={OPTS[2]} top={446} h={150} ok {...row(2)}>
        <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 56, lineHeight: 1.16, color: INK, whiteSpace: 'nowrap' }}>おすすめはどれですか</div>
        <div style={{ ...small, fontSize: 31, color: MOSS }}>món đặc sản là món nào ạ?</div>
      </ResultRow>
      {f >= voteAt && voteOut > 0 && (
        <div style={{ position: 'absolute', left: 52, top: 668, width: 888, display: 'flex', justifyContent: 'center', opacity: voteOut, transform: `rotate(-1.5deg) scale(${lerp(sp(f, voteAt, fps, 300, 12), 0.3, 1).toFixed(3)})` }}>
          <Tag bg={CREAM} color={INK} size={44} shadow={BENI}>
            <svg width={58} height={52} viewBox="0 0 58 52" style={{ marginTop: -10 }}>
              <path d="M5 6 H53 V36 H27 L14 48 V36 H5 Z" fill={CREAM} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              <circle cx={17} cy={21} r={5} fill={BENI} />
              <circle cx={29} cy={21} r={5} fill={AI} />
              <circle cx={41} cy={21} r={5} fill={MOSS} />
            </svg>
            THÚ NHẬN DƯỚI BÌNH LUẬN!
          </Tag>
        </div>
      )}
      {f >= cta2 && (
        <div style={{ position: 'absolute', left: 100, top: 620, transformOrigin: '0% 100%', transform: `rotate(-2deg) translateX(${((1 - Math.min(1, sp(f, cta2, fps, 240, 16))) * -520).toFixed(1)}px)` }}>
          <Tag bg={BENI} color={CREAM} size={34} shadow={INK}>
            LƯU CÂU GỌI MÓN · MIỄN PHÍ
          </Tag>
        </div>
      )}
      <Slam f={f} at={pingAt} x={496} y={778} w={800} rot={-1.2}>
        <div style={{ position: 'relative', width: 800, height: 150, transform: `scale(${(1 + (pd > 8 ? Math.sin(pd * 0.2) * 0.012 : 0)).toFixed(4)})` }}>
          <div style={{ position: 'absolute', left: 10, top: 10, width: 800, height: 150, backgroundColor: INK, borderRadius: 10, opacity: 0.6 }} />
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 800,
              height: 150,
              boxSizing: 'border-box',
              backgroundColor: WOOD,
              backgroundImage: 'repeating-linear-gradient(1.5deg, rgba(31, 23, 19, 0) 0px, rgba(31, 23, 19, 0) 15px, rgba(31, 23, 19, 0.2) 15px, rgba(31, 23, 19, 0.2) 17px)',
              border: `7px solid ${INK}`,
              borderRadius: 10,
              boxShadow: `inset 0 0 0 4px ${LANTERN}`,
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 108,
              lineHeight: '146px',
              textAlign: 'center',
              color: CREAM,
              textShadow: `6px 6px 0 ${BENI}`,
              whiteSpace: 'nowrap',
            }}
          >
            {tl.url}
          </div>
          {[
            [16, 16],
            [760, 16],
            [16, 110],
            [760, 110],
          ].map(([x, y], i) => (
            <div key={i} style={{ position: 'absolute', left: x, top: y, width: 24, height: 24, boxSizing: 'border-box', backgroundColor: GOLD, border: `4px solid ${INK}`, borderRadius: '50%' }} />
          ))}
        </div>
      </Slam>
      <Splat f={f} at={pingAt} x={496} y={778} color={GOLD} seed={41} r={340} />
      <PoBox left={56} top={890} size={410} dy={(1 - Math.min(1, sp(f, scene.from + 2, fps, 200, 16))) * 240 - hopY(pd, 50) - Math.abs(Math.sin(f * 0.22)) * 8}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
      </PoBox>
      <div style={{ position: 'absolute', left: 486, top: 888, width: 448, display: 'flex', flexDirection: 'column', gap: 18 }}>
        {tail.length > 0 && tp > 0 && (
          <div style={{ position: 'relative', transform: `translateX(${((1 - Math.min(1, tp)) * 620).toFixed(1)}px) rotate(${(1.6 - Math.min(1, tp) * 0.6).toFixed(2)}deg)` }}>
            <div style={{ position: 'absolute', left: 9, top: 9, width: '100%', height: '100%', backgroundColor: AI, borderRadius: 8 }} />
            <div style={{ position: 'relative', boxSizing: 'border-box', backgroundColor: CREAM, backgroundImage: GRAIN, border: `5px solid ${INK}`, borderRadius: 8, padding: '14px 18px 8px' }}>
              {head.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <div style={{ backgroundColor: BENI, color: CREAM, border: `4px solid ${INK}`, borderRadius: 6, fontFamily: FONT, fontWeight: 800, fontSize: 32, lineHeight: 1, padding: '10px 14px 4px', whiteSpace: 'nowrap' }}>{head}</div>
                  <svg width={30} height={34} viewBox="0 0 30 34">
                    <path d="M5 4 L26 17 L5 30 Z" fill={BENI} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
                  </svg>
                </div>
              )}
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, lineHeight: 1.16, color: INK }}>{tail}</div>
            </div>
          </div>
        )}
        {bp > 0 && (
          <div style={{ position: 'relative', marginLeft: 14, width: 420, transform: `translateX(${((1 - Math.min(1, bp)) * 620).toFixed(1)}px) rotate(${(-2.4 + Math.min(1, bp) * 0.8).toFixed(2)}deg)` }}>
            <div style={{ position: 'absolute', left: 7, top: 8, width: '100%', height: '100%', backgroundColor: INK, borderRadius: 4, opacity: 0.55 }} />
            <div style={{ position: 'relative', boxSizing: 'border-box', backgroundColor: '#FFFAEC', border: `4px solid ${INK}`, borderRadius: 4, padding: '22px 16px 8px', textAlign: 'center' }}>
              <div style={{ position: 'absolute', left: '50%', top: -16, width: 92, height: 30, marginLeft: -46, boxSizing: 'border-box', backgroundColor: WOOD_PALE, border: `4px solid ${INK}`, borderRadius: 6 }} />
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 25, lineHeight: 1.2, color: BENI, whiteSpace: 'nowrap' }}>LÚC TÍNH TIỀN</div>
              <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 40, lineHeight: 1.25, color: INK, whiteSpace: 'nowrap', borderTop: `3px dashed ${WOOD_MID}`, borderBottom: `3px dashed ${WOOD_MID}`, margin: '2px 0 4px' }}>{billJp}</div>
              <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 28, lineHeight: 1.2, color: WOOD, whiteSpace: 'nowrap' }}>{billVi}</div>
            </div>
          </div>
        )}
      </div>
      <NorenTop t={f} gust={0.3} />
      <Hud top={122} day={tl.day} label={{ text: 'KẾT QUẢ', color: MOSS }} hearts={[{}, {}, {}]} f={f} hide={hide} />
    </>
  );
};

const SUB_SIZES = [58, 52, 47, 43];
/** TV-size subtitle strip (y 1365..1535): one phrase at a time, every word lands when Pô says it. */
const Subtitle: React.FC<{ beat: BeatT; f: number; fps: number; hideUntil: number }> = ({ beat, f, fps, hideUntil }) => {
  const local = f - beat.from;
  if (local < hideUntil) return null;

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
    <div style={{ position: 'absolute', left: 52, right: 140, bottom: 392, zIndex: 60, pointerEvents: 'none', display: 'flex', justifyContent: 'center' }}>
      <div style={{ position: 'relative', maxWidth: '100%' }}>
        <div style={{ position: 'absolute', left: 7, top: 7, width: '100%', height: '100%', backgroundColor: WOOD_DEEP, borderRadius: 8 }} />
        <div
          style={{
            position: 'relative',
            boxSizing: 'border-box',
            backgroundColor: CREAM,
            border: `5px solid ${INK}`,
            borderLeft: `16px solid ${BENI}`,
            borderRadius: 8,
            padding: '10px 20px 6px',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: `0 ${Math.ceil(fontSize * 0.34)}px`,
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
                  whiteSpace: 'pre-wrap',
                  fontFamily: seg?.jp ? JP_SERIF : FONT,
                  fontWeight: seg?.jp ? 900 : 800,
                  fontSize,
                  lineHeight: 1.16,
                  color: seg?.hl ? BENI : INK,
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

const Stjp03Izakaya: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const hits = (SHAKES[phase] ?? []).map((n) => cue(scene, n));
  const nudge = beat.ytSubNudge;
  const hide = nudge === undefined ? 0 : interpolate(f, [nudge - 4, nudge, nudge + 78, nudge + 84], [0, 1, 1, 0], CLAMP);
  const p: PhaseProps = { tl, scene, f, fps, beat, local: f - scene.from, hide };
  const wipe = phase === 'outro' ? f - (scene.to - LOOP_WIPE) : -1;
  // the noren is fully shut on wipe frames 4 and 5: that is where the end card is swapped for the cover
  const cover = wipe >= 5;
  const first = tl.scenes[0];

  return (
    <AbsoluteFill style={{ backgroundColor: WOOD_DEEP, overflow: 'hidden' }}>
      <InkDefs />
      <AbsoluteFill style={{ transform: `translate(${shake(f, hits, 9).toFixed(1)}px, ${shake(f + 1, hits, 6).toFixed(1)}px)` }}>
        {phase === 'hook' && <HookPhase {...p} />}
        {phase === 'optA' && <OptAPhase {...p} />}
        {phase === 'optB' && <OptBPhase {...p} />}
        {phase === 'optC' && <OptCPhase {...p} />}
        {phase === 'outro' &&
          (cover ? (
            <HookTableau tl={tl} t={Math.max(0, scene.to - 1 - f)} f={f} fps={fps} lines={first?.props?.lines ?? COVER} mood={first?.beats[0]?.po ?? 'panic'} loop {...hookCues(first)} />
          ) : (
            <OutroPhase {...p} />
          ))}
      </AbsoluteFill>
      {!cover && <Subtitle beat={beat} f={f} fps={fps} hideUntil={phase === 'hook' ? 3 : 0} />}
      {wipe >= 0 && <NorenWipe d={wipe} />}
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = {
  stjp03_izakaya: Stjp03Izakaya,
};
