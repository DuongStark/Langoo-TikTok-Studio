// Sets of episode sy03-hangaku (series po-va-3000-yen). Register every set of this episode in SETS below; do not edit hooks.tsx.
// "Rình một hộp cơm suốt hai tiếng": a wildlife documentary shot through Pô's binoculars inside a supermarket.
// Everything you see is painted gouache art (public/episodes/sy03-hangaku/art, keyed by episodes/sy03-hangaku/key_art.py);
// code only moves it: whip pan, handheld sway, zoom, stickers slapping, baskets charging, the lens mask.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from 'remotion';
import { CLAMP, Caption, PoSprite, SetProps, beatAt, cue, outlined, shake } from '../kit';
import { MangaSfx, SpeedLines, SweatDrops } from '../fx';
import { FONT, GREEN, INK, JP_SANS, PAPER, RED, YELLOW, pop } from '../ui';
import { WalletTag, yen } from '../wallet';

const EP = 'episodes/sy03-hangaku/art';
const A = (n: string) => staticFile(`${EP}/t/${n}.png`);
const B = (n: string) => staticFile(`${EP}/${n}.png`);
const seed = (i: number, k = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ease = Easing.out(Easing.cubic);
const DUSK = 'rgb(214,132,72)';

// ───────── shared pieces ─────────

/** Handheld binocular sway: never perfectly still. */
const sway = (f: number, amp = 1) => ({
  x: (9 * Math.sin(f * 0.31) + 5 * Math.sin(f * 0.73 + 1)) * amp,
  y: (7 * Math.cos(f * 0.27) + 4 * Math.sin(f * 0.61)) * amp,
  r: 0.5 * Math.sin(f * 0.19) * amp,
});

/** The binocular mask: two overlapping lenses, cross-hair, range ticks. Painted scene shows through the holes only. */
const Lens: React.FC<{ f: number; cy: number; r: number; dx?: number; dy?: number; open?: number; z?: number }> = ({ f, cy, r, dx = 0, dy = 0, open = 0, z = 12 }) => {
  const ax = 540 - r * 0.48;
  const bx = 540 + r * 0.48;

  return (
    <AbsoluteFill style={{ zIndex: z, pointerEvents: 'none', transform: `translate(${dx}px, ${dy + open * 260}px) scale(${1 + open * 2.6}) rotate(${open * -7}deg)`, transformOrigin: `540px ${cy}px`, opacity: open >= 1 ? 0 : 1 }}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <defs>
          <clipPath id="sy03-union">
            <circle cx={ax} cy={cy} r={r} />
            <circle cx={bx} cy={cy} r={r} />
          </clipPath>
          <filter id="sy03-soft" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
          <radialGradient id="sy03-vig" cx="50%" cy="50%" r="50%">
            <stop offset="72%" stopColor="rgba(20,12,8,0)" />
            <stop offset="100%" stopColor="rgba(20,12,8,0.62)" />
          </radialGradient>
        </defs>
        {/* inner lens shading */}
        <g clipPath="url(#sy03-union)">
          <ellipse cx={540} cy={cy} rx={r * 1.5} ry={r} fill="url(#sy03-vig)" />
        </g>
        <mask id="sy03-mask">
          <rect x={-900} y={-2600} width={2880} height={7000} fill="#fff" />
          <g filter="url(#sy03-soft)">
            <circle cx={ax} cy={cy} r={r - 6} fill="#000" />
            <circle cx={bx} cy={cy} r={r - 6} fill="#000" />
          </g>
        </mask>
        <rect x={-900} y={-2600} width={2880} height={7000} fill="#1E140D" mask="url(#sy03-mask)" />
        {/* cross-hair + ticks */}
        <g stroke="rgba(255,250,235,0.5)" strokeWidth={3} fill="none">
          <line x1={540 - 70} y1={cy} x2={540 - 22} y2={cy} />
          <line x1={540 + 22} y1={cy} x2={540 + 70} y2={cy} />
          <line x1={540} y1={cy - 70} x2={540} y2={cy - 22} />
          <line x1={540} y1={cy + 22} x2={540} y2={cy + 70} />
          {Array.from({ length: 9 }, (_, i) => (
            <line key={i} x1={150 + i * 97.5} y1={cy + r - 150} x2={150 + i * 97.5} y2={cy + r - (i % 2 ? 168 : 182)} opacity={0.6} />
          ))}
          <circle cx={540} cy={cy} r={8 + 2 * Math.sin(f * 0.4)} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Documentary HUD: blinking REC dot and the store clock (minutes since 00:00). */
const RecClock: React.FC<{ f: number; minutes: number; pulse?: number; dim?: boolean }> = ({ f, minutes, pulse = 0, dim }) => {
  const hh = String(Math.floor(minutes / 60)).padStart(2, '0');
  const mm = String(Math.floor(minutes % 60)).padStart(2, '0');
  return (
    <div style={{ position: 'absolute', right: 64, top: 170, zIndex: 31, display: 'flex', alignItems: 'center', gap: 14, padding: '4px 20px 0 16px', borderRadius: 16, backgroundColor: 'rgba(20,12,8,0.78)', border: `4px solid ${pulse > 0.05 ? YELLOW : 'rgba(255,250,235,0.55)'}`, transform: `scale(${1 + pulse * 0.28})`, transformOrigin: '100% 50%', opacity: dim ? 0.8 : 1 }}>
      <div style={{ width: 20, height: 20, borderRadius: 99, backgroundColor: '#FF3B30', opacity: Math.floor(f / 12) % 2 ? 0.25 : 1, marginBottom: 4 }} />
      <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: 'rgba(255,250,235,0.8)', letterSpacing: 2 }}>REC</span>
      <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 50, lineHeight: 1.2, color: pulse > 0.05 ? YELLOW : '#FFFDF7', fontVariantNumeric: 'tabular-nums', letterSpacing: 1 }}>
        {hh}:{mm}
      </span>
    </div>
  );
};

/** A painted discount sticker with its Japanese label written on by Remotion. */
const Sticker: React.FC<{ kind: 'yellow' | 'red'; jp: string; w: number; kana?: string; style?: React.CSSProperties }> = ({ kind, jp, w, kana, style }) => (
  <div style={{ position: 'absolute', width: w, height: w, ...style }}>
    <Img src={A(kind === 'red' ? 'sticker-red' : 'sticker-yellow')} style={{ position: 'absolute', inset: 0, width: w, height: w, objectFit: 'contain', filter: 'drop-shadow(0 8px 6px rgba(30,16,8,0.4))' }} />
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: 'rotate(-4deg)' }}>
      <span style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: w * (jp.length > 2 ? 0.25 : 0.31), lineHeight: 1, color: kind === 'red' ? '#FFF6D8' : '#C3201C', textShadow: kind === 'red' ? `0 ${w * 0.012}px 0 ${INK}` : 'none', whiteSpace: 'nowrap' }}>{jp}</span>
      {kana && <span style={{ fontFamily: JP_SANS, fontWeight: 800, fontSize: w * 0.105, marginTop: w * 0.03, color: kind === 'red' ? '#FFE9A8' : INK, whiteSpace: 'nowrap' }}>{kana}</span>}
    </div>
  </div>
);

/** Painted price card with the name of the item and a yen amount (can roll, can be struck). */
const PriceCard: React.FC<{ w: number; label?: string; value: number; old?: number; hot?: boolean; style?: React.CSSProperties }> = ({ w, label, value, old, hot, style }) => {
  const h = w * (389 / 900);
  return (
    <div style={{ position: 'absolute', width: w, height: h, ...style }}>
      <Img src={A('price-tag')} style={{ position: 'absolute', inset: 0, width: w, height: h, filter: 'drop-shadow(0 6px 5px rgba(30,16,8,0.4))' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: h * 0.12, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: w * 0.04 }}>
        {label && <span style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: h * 0.3, color: INK, whiteSpace: 'nowrap' }}>{label}</span>}
        {old !== undefined && <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: h * 0.3, color: 'rgba(48,28,18,0.55)', textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 5 }}>{yen(old)}</span>}
        <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: h * 0.62, lineHeight: 1, paddingTop: h * 0.06, color: hot ? RED : INK, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{yen(value)}</span>
      </div>
    </div>
  );
};

const roll = (f: number, at: number | undefined, from: number, to: number, dur = 14) => {
  if (at === undefined || f < at) return from;
  const t = interpolate(f, [at, at + dur], [0, 1], CLAMP);
  return f >= at + dur ? to : Math.round((from + (to - from) * ease(t)) / 10) * 10;
};

/** The chilled deli case with the bento on its middle shelf. World coords: bento centre = (540, 950). */
const Deli: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <>
    <Img src={B('bg-deli')} style={{ position: 'absolute', left: 540 - 692, top: -219, width: 1384, height: 2076 }} />
    {children}
  </>
);
const Bento: React.FC<{ w?: number; open?: boolean; style?: React.CSSProperties }> = ({ w = 520, open, style }) => {
  const h = open ? w * (556 / 704) : w * (583 / 800);
  return <Img src={A(open ? 'bento-open' : 'bento-closed')} style={{ position: 'absolute', width: w, height: h, filter: 'drop-shadow(0 16px 10px rgba(20,10,4,0.45))', ...style }} />;
};

/** Evening light: multiplies the painted world toward a dim amber. k = 0 (fluorescent white) … 1 (near closing time). */
const Light: React.FC<{ k: number; z?: number }> = ({ k, z }) => (
  <>
    <AbsoluteFill style={{ backgroundColor: 'rgb(226,240,255)', mixBlendMode: 'soft-light', opacity: 0.35 * (1 - k), zIndex: z, pointerEvents: 'none' }} />
    <AbsoluteFill style={{ backgroundColor: DUSK, mixBlendMode: 'multiply', opacity: 0.74 * k, zIndex: z, pointerEvents: 'none' }} />
  </>
);

/** Foreground noodle shelf Pô hides behind (our side of the binoculars). */
const NoodleShelf: React.FC<{ x: number; top: number; z?: number }> = ({ x, top, z = 16 }) => (
  <Img src={A('fg-noodles')} style={{ position: 'absolute', left: -330 + x, top, width: 1740, height: 1740 * (511 / 1536), zIndex: z, filter: 'drop-shadow(0 -10px 14px rgba(10,6,3,0.5)) brightness(0.9)' }} />
);

const Basket: React.FC<{ x: number; y: number; w: number; flip?: boolean; rot?: number; z?: number }> = ({ x, y, w, flip, rot = 0, z = 6 }) => (
  <Img src={A('basket')} style={{ position: 'absolute', left: x - w / 2, top: y - w / 2, width: w, height: w, objectFit: 'contain', transform: `${flip ? 'scaleX(-1) ' : ''}rotate(${rot}deg)`, zIndex: z, filter: 'drop-shadow(0 12px 8px rgba(20,10,4,0.45))' }} />
);

const Chip: React.FC<{ p: number; x: number; y: number; bg?: string; color?: string; size?: number; children: React.ReactNode; rot?: number }> = ({ p, x, y, bg = PAPER, color = INK, size = 54, children, rot = -3 }) =>
  p <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${interpolate(p, [0, 1], [0.4, 1])}) rotate(${rot}deg)`, backgroundColor: bg, color, border: `5px solid ${INK}`, borderRadius: 18, boxShadow: `0 7px 0 ${INK}`, padding: '4px 26px 0', fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.3, whiteSpace: 'nowrap' }}>{children}</div>
  );

const Cap: React.FC<{ scene: SetProps['scene']; f: number; fps: number; bottom: number }> = ({ scene, f, fps, bottom }) => (
  <AbsoluteFill style={{ zIndex: 30, pointerEvents: 'none' }}>
    <Caption beat={beatAt(scene, f)} f={f} fps={fps} bottom={bottom} />
  </AbsoluteFill>
);

const moodOf = (tl: SetProps['tl'], want: string, fallback: string) => (tl.moods[want] ? want : fallback);

// ───────── 1. hook: whip pan across the aisle, snap onto the bento, the clock runs two hours ─────────
const PAN_END = 30;
const DELI_X = 3120; // world x of the deli case centre; the shelf wall fills everything left of it

const Stakeout: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = scene.beats[0];
  const local = f - scene.from;
  const len = scene.to - scene.from;
  const clockAt = cue(scene, 'clock') ?? scene.from + 40;
  // camera: fast decelerating pan, a small overshoot, then a push that never stops
  const t = Math.min(1, local / PAN_END);
  const over = local > PAN_END ? 46 * Math.sin((local - PAN_END) * 0.55) * Math.exp(-(local - PAN_END) / 5) : 0;
  const camX = (DELI_X - 540) * (1 - Math.pow(1 - t, 2.2)) + over;
  const zoom = interpolate(local, [PAN_END - 8, PAN_END + 8, len], [1, 1.34, 1.72], { ...CLAMP, easing: Easing.inOut(Easing.quad) });
  const s = sway(f, 1.5);
  const speed = local < PAN_END ? (1 - t) * 6 : 0;
  // two hours pass on "hai tiếng đồng hồ": the clock runs and the store light steps down to amber
  const ck = interpolate(f, [clockAt, clockAt + 18], [0, 1], CLAMP);
  const minutes = 18 * 60 + Math.round((ck * 120) / 5) * 5;
  const lightK = Math.min(1, Math.floor(ck * 3 + 0.001) / 3 + (ck > 0 ? 1 / 3 : 0)) * (ck > 0 ? 1 : 0);
  const lit = Math.min(1, lightK);
  const landed = local >= PAN_END - 2;
  const lines = scene.props.lines as { t: string; accent?: boolean }[];
  const accent = lines.find((l) => l.accent)?.t ?? '';
  const cut = accent.length > 14 ? accent.lastIndexOf(' ', Math.ceil(accent.length * 0.64)) : -1;
  const rows = [
    ...lines.filter((l) => !l.accent).map((l) => ({ t: l.t, size: 90, color: '#FFFFFF' })),
    ...(cut > 0 ? [{ t: accent.slice(0, cut), size: 124, color: YELLOW }, { t: accent.slice(cut + 1), size: 164, color: YELLOW }] : [{ t: accent, size: 120, color: YELLOW }]),
  ];
  const kick = pop(f, clockAt, fps, 300, 9);
  const out = interpolate(f, [beat.to - 5, beat.to], [1, 0], CLAMP);
  const fgX = interpolate(local, [0, PAN_END, len], [-250, 150, 240], { ...CLAMP, easing: ease });
  const target = pop(f, scene.from + PAN_END - 3, fps, 160, 14);
  return (
    <AbsoluteFill style={{ backgroundColor: '#1E140D', overflow: 'hidden' }}>
      {/* the painted world seen through the lenses */}
      <AbsoluteFill style={{ transform: `translate(${s.x}px, ${s.y}px) rotate(${s.r}deg) scale(${zoom})`, transformOrigin: '540px 950px', filter: speed > 0.5 ? `blur(${speed}px)` : undefined }}>
        <div style={{ position: 'absolute', left: -camX, top: 0, width: 1, height: 1 }}>
          <Img src={B('bg-shelves')} style={{ position: 'absolute', left: -460, top: 0, width: 2880, height: 1920 }} />
          <div style={{ position: 'absolute', left: DELI_X - 540, top: 0, width: 1080, height: 1920 }}>
            <Deli>
              <Bento style={{ left: 280, top: 760 }} />
              <PriceCard w={330} label={scene.props.tag} value={scene.props.price} style={{ left: 380, top: 1100, transform: 'rotate(-3deg)', opacity: interpolate(local, [PAN_END + 6, PAN_END + 16], [1, 0], CLAMP) }} />
            </Deli>
          </div>
        </div>
        <Light k={lit} />
      </AbsoluteFill>
      <Lens f={f} cy={830} r={590} dx={s.x * -1.4} dy={s.y * -1.4} />
      {/* our side: the noodle shelf slides against the pan, Pô peeks over it */}
      <PoSprite tl={tl} mood={beat.po} k={f} style={{ left: 120 + fgX * 0.25, top: 1090 + Math.sin(f * 0.5) * 5, width: 840, height: 840, zIndex: 14 }} />
      <NoodleShelf x={fgX} top={1600} />
      <AbsoluteFill style={{ backgroundColor: DUSK, mixBlendMode: 'multiply', opacity: 0.5 * lit, zIndex: 17, pointerEvents: 'none' }} />
      {/* target card: what is being hunted, readable on the cover; it flies onto the real bento when the pan lands */}
      <div style={{ position: 'absolute', left: interpolate(target, [0, 1], [700, 500]), top: interpolate(target, [0, 1], [700, 900]), width: 300, zIndex: 18, opacity: landed ? Math.max(0, 1 - target * 1.6) : 1, transform: `rotate(${6 + Math.sin(f * 0.4) * 2}deg) scale(${1 + target * 0.5})`, pointerEvents: 'none' }}>
        <div style={{ position: 'relative', width: 300, height: 262, borderRadius: 18, border: `6px solid ${RED}`, backgroundColor: 'rgba(255,253,247,0.92)', boxShadow: `0 8px 0 ${INK}` }}>
          <Bento w={250} style={{ left: 25, top: 14 }} />
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 2, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 50, lineHeight: 1.1, color: RED }}>{yen(scene.props.price)}</div>
        </div>
      </div>
      {/* cover line = the sentence Pô is saying */}
      <div style={{ position: 'absolute', top: 262, left: 30, right: 30, zIndex: 20, textAlign: 'center', opacity: out, transform: `translate(${s.x * -0.6}px, ${s.y * -0.6 - (1 - out) * 60}px) rotate(-2deg)` }}>
        {rows.map((r, i) => (
          <div key={i} style={{ ...outlined(Math.round(r.size * 0.16)), fontSize: r.size, lineHeight: 1.02, color: r.color, transform: i > 0 ? `scale(${1 + 0.16 * Math.sin(kick * Math.PI)})` : undefined }}>{r.t}</div>
        ))}
      </div>
      <RecClock f={f} minutes={minutes} pulse={ck > 0 && ck < 1 ? 1 : Math.max(0, 1 - (f - clockAt - 18) / 8) * (ck >= 1 ? 1 : 0)} />
    </AbsoluteFill>
  );
};

// ───────── 2 + 3. the stake-out view: one deli case, stickers pile up on the bento ─────────
type St = { jp: string; price: number };

const Watch: React.FC<SetProps & { phase: 'sticker' | 'hangaku' }> = ({ tl, scene, f, fps, phase }) => {
  const [b1, b2] = scene.beats;
  const c = (n: string) => cue(scene, n);
  const local = f - scene.from;
  const beat = beatAt(scene, f);
  const second = f >= b2.from;
  const s = sway(f, 1);
  const price0 = scene.props.price as number;
  const LCY = 790;
  const LR = 580;

  // ── phase "sticker": hide → staff walks in → 2割引 slapped → price rolls → Pô almost pounces
  const priceAt = c('price');
  const hideAt = c('hide');
  const staffAt = c('staff');
  const reachAt = c('reach');
  const slapAt = c('slap');
  const offAt = c('off');
  const resistAt = c('resist');
  // ── phase "hangaku": clock runs to 20:00 (3割引 on the way) → hush → 半額 slams → meaning
  const clockAt = c('clock');
  const hushAt = c('hush');
  const slamAt = c('slam');
  const meaningAt = c('meaning');
  const halfAt = c('half');
  const amountAt = c('amount');
  const threeAt = c('three');
  const stickers = (scene.props.stickers ?? []) as St[];
  const first = scene.props.first as (St & { vi: string }) | undefined;
  const isH = phase === 'hangaku';
  const thirdAt = clockAt === undefined ? undefined : clockAt + 12;

  const ck = isH ? interpolate(f, [clockAt ?? scene.from, (clockAt ?? scene.from) + 24], [0, 1], CLAMP) : 0;
  const minutes = isH ? 18 * 60 + Math.round((ck * 120) / 5) * 5 : 18 * 60;
  const lightK = isH ? Math.min(1, 0.15 + ck * 0.85) : 0.15;
  const clockPulse = isH ? (ck > 0 && ck < 1 ? 1 : 0) : second ? Math.max(0, 1 - (f - b2.from) / 16) : 0;

  // camera inside the lens
  const hitS = slapAt !== undefined && f >= slapAt ? Math.exp(-(f - slapAt) / 6) : 0;
  const hitH = slamAt !== undefined && f >= slamAt ? Math.exp(-(f - slamAt) / 7) : 0;
  const base = isH ? interpolate(local, [0, 30], [1.42, 1.3], CLAMP) : interpolate(local, [0, 12, b2.from - scene.from], [1.72, 1.22, 1.3], { ...CLAMP, easing: ease });
  const push = isH
    ? (hushAt !== undefined ? interpolate(f, [hushAt, (slamAt ?? hushAt + 20)], [0, 0.22], CLAMP) : 0) - (second ? interpolate(f, [b2.from, b2.from + 10], [0, 0.34], CLAMP) : 0)
    : slapAt !== undefined ? interpolate(f, [slapAt - 6, slapAt + 4], [0, 0.26], CLAMP) : 0;
  const zoom = base + push + hitS * 0.1 + hitH * 0.16 + 0.012 * Math.sin(f * 0.13);
  const sh = shake(f, [slapAt, thirdAt], 16) + shake(f, [slamAt], 34) + shake(f, [halfAt, threeAt], 10);
  const camY = isH && second ? interpolate(f, [b2.from, b2.from + 10], [-170, -60], CLAMP) : -170;
  const cam = `translate(${s.x + sh}px, ${camY + s.y + sh * 0.5}px) rotate(${s.r}deg) scale(${zoom})`;

  // staff: shoes walk in from the right, the arm reaches for the bento
  const walk = staffAt === undefined ? 0 : interpolate(f, [staffAt, staffAt + 44], [0, 1], { ...CLAMP, easing: Easing.out(Easing.quad) });
  const shoesX = isH ? 640 : interpolate(walk, [0, 1], [1320, 640]);
  const stepBob = !isH && walk > 0 && walk < 1 ? Math.abs(Math.sin((f - (staffAt ?? 0)) * 0.52)) * 22 : 0;
  const armIn = isH
    ? (thirdAt !== undefined ? interpolate(f, [thirdAt - 9, thirdAt, thirdAt + 4, thirdAt + 14], [0, 1, 1, 0], CLAMP) : 0) +
      (hushAt !== undefined && slamAt !== undefined ? interpolate(f, [hushAt, slamAt - 2, slamAt + 3, slamAt + 12], [0, 0.82, 1, 0], CLAMP) : 0)
    : reachAt !== undefined ? interpolate(f, [reachAt, (slapAt ?? reachAt + 20) - 1, (slapAt ?? reachAt + 20) + 5, (slapAt ?? reachAt + 20) + 16], [0, 0.85, 1, 0.1], CLAMP) : 0;
  const armX = interpolate(armIn, [0, 1], [1180, 590]);

  // rival shoppers: baskets creep in, then charge on 半額
  const creep = isH ? 1 : staffAt === undefined ? 0 : interpolate(f, [staffAt + 6, scene.to], [0, 1], CLAMP);
  const charge = (slamAt !== undefined && f >= slamAt ? pop(f, slamAt + 2, fps, 170, 9) : 0) * (isH && second ? interpolate(f, [b2.from, b2.from + 12], [1, 0.4], CLAMP) : 1);
  const jostle = (i: number) => (charge > 0 ? Math.sin(f * 0.9 + i * 2) * 10 : Math.sin(f * 0.12 + i) * 5);

  // stickers on the lid
  const s1 = isH ? 1 : pop(f, slapAt, fps, 380, 13);
  const s2 = isH ? pop(f, thirdAt, fps, 380, 13) : 0;
  const fall = isH && hushAt !== undefined && slamAt !== undefined ? interpolate(f, [hushAt, slamAt], [0, 1], CLAMP) : 0;
  const s3 = isH ? pop(f, slamAt, fps, 300, 10) : 0;
  const dim = isH && second ? interpolate(f, [b2.from, b2.from + 8], [0, 0.74], CLAMP) : 0;

  // price shown on the shelf card
  const price = isH
    ? roll(f, slamAt === undefined ? undefined : slamAt + 4, roll(f, thirdAt, stickers[0]?.price ?? price0, stickers[1]?.price ?? price0), stickers[2]?.price ?? price0, 18)
    : roll(f, offAt, price0, first?.price ?? price0);
  const priceHot = isH ? f >= (thirdAt ?? 1e9) : f >= (offAt ?? 1e9);
  const priceKick = Math.max(pop(f, priceAt, fps, 300, 8) < 1 && priceAt !== undefined && f >= priceAt ? Math.sin(pop(f, priceAt, fps, 300, 8) * Math.PI) : 0, 0);

  // Pô behind the noodle shelf
  const hide = isH ? 1 : pop(f, hideAt, fps, 200, 14);
  const lunge = resistAt !== undefined && f >= resistAt - 12 ? interpolate(f, [resistAt - 12, resistAt - 2, resistAt + 6], [0, 1, 0], { ...CLAMP, easing: Easing.inOut(Easing.quad) }) : 0;
  const jump = isH && slamAt !== undefined && f >= slamAt ? Math.sin(Math.min(1, (f - slamAt) / 12) * Math.PI) : 0;
  const mood = !isH && second && resistAt !== undefined && f >= resistAt - 12 ? moodOf(tl, f >= resistAt ? 'nervous' : 'eureka', beat.po) : beat.po;
  const depth = isH ? 30 : second ? interpolate(f, [b2.from, b2.from + 10], [105, 50], CLAMP) : 105;
  const poTop = 1160 + hide * depth - lunge * 330 - jump * 120 + Math.sin(f * 0.21) * 6;
  const poLeft = 160 + (isH ? 0 : (1 - hide) * -40) + (resistAt !== undefined && f >= resistAt ? Math.sin((f - resistAt) * 1.6) * 14 * Math.exp(-(f - resistAt) / 8) : 0);

  // breakdown of the two kanji (second beat of "hangaku")
  const mP = pop(f, meaningAt, fps, 260, 12);
  const hP = pop(f, halfAt, fps, 230, 13);
  const aP = pop(f, amountAt, fps, 230, 13);
  const tP = pop(f, threeAt, fps, 280, 10);
  const cutK = halfAt === undefined || f < halfAt + 5 ? 0 : Math.min(1, (f - halfAt - 5) / 16);
  const parts = (scene.props.parts ?? []) as { c: string; vi: string }[];
  const big = isH ? (second ? interpolate(f, [b2.from, b2.from + 10], [1, 0], { ...CLAMP, easing: ease }) : 1) : 0; // 1 = slammed over the bento, 0 = parked on top
  const jaOn = beat.ja && f >= beat.ja.from && f < beat.ja.to;

  return (
    <AbsoluteFill style={{ backgroundColor: '#1E140D', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: cam, transformOrigin: '540px 950px' }}>
        <Deli>
          <Bento style={{ left: 280, top: 760, transform: `scale(${1 + hitS * 0.06 + hitH * 0.1}, ${1 - hitS * 0.07 - hitH * 0.12})`, transformOrigin: '50% 100%' }} />
          {/* stickers pile up */}
          {s1 > 0 && <Sticker kind="yellow" jp={first?.jp ?? stickers[0]?.jp ?? ''} w={230} style={{ left: 352, top: 800, transform: `rotate(-12deg) scale(${interpolate(s1, [0, 1], [2.6, 1])})`, opacity: Math.min(1, s1 * 3) }} />}
          {s2 > 0 && <Sticker kind="yellow" jp={stickers[1]?.jp ?? ''} w={236} style={{ left: 470, top: 842, transform: `rotate(9deg) scale(${interpolate(s2, [0, 1], [2.6, 1])})`, opacity: Math.min(1, s2 * 3) }} />}
          <div style={{ position: 'absolute', left: 190, top: 610, transform: `rotate(-3deg) scale(${1 + priceKick * 0.3 + (priceHot ? 0.04 * Math.sin(f * 0.5) : 0)})`, transformOrigin: '165px 70px' }}>
            <PriceCard w={330} label={scene.props.tag} value={price} hot={priceHot} />
          </div>
          {/* rivals */}
          <Basket x={interpolate(creep, [0, 1], [-260, 40]) + charge * 250} y={1210 - charge * 120 + jostle(0)} w={400} rot={-6 + charge * 14} />
          <Basket x={interpolate(creep, [0, 1], [1340, 1040]) - charge * 240} y={1250 - charge * 150 + jostle(1)} w={380} flip rot={-5 + charge * 12} z={8} />
          {isH && charge > 0 && (
            <>
              <Basket x={-300 + charge * 520} y={690 + jostle(2)} w={340} rot={12} />
              <Basket x={1380 - charge * 520} y={640 + jostle(3)} w={350} flip rot={10} />
            </>
          )}
          {/* the clerk */}
          {(isH || walk > 0) && <Img src={A('staff-shoes')} style={{ position: 'absolute', left: shoesX, top: 985 - stepBob, width: 430, height: 430 * (593 / 797), zIndex: 7, transform: `rotate(${stepBob * 0.12}deg)`, filter: 'drop-shadow(0 10px 8px rgba(20,10,4,0.4))' }} />}
          {armIn > 0.01 && <Img src={A('staff-arm')} style={{ position: 'absolute', left: armX, top: 780 + (1 - armIn) * 30, width: 900, height: 900 * (399 / 1200), zIndex: 9, transform: `rotate(${-6 + armIn * 6}deg)`, transformOrigin: '100% 50%', filter: 'drop-shadow(0 12px 8px rgba(20,10,4,0.4))' }} />}
          {/* the red sticker drifts down in the hush before it lands */}
          {isH && fall > 0 && s3 === 0 && (
            <Sticker kind="red" jp={stickers[2]?.jp ?? ''} w={300} style={{ left: 390 + Math.sin(fall * 5) * 40, top: interpolate(fall, [0, 1], [120, 620]), transform: `rotate(${-30 + fall * 40}deg) scale(${0.7 + fall * 0.4})`, zIndex: 10 }} />
          )}
        </Deli>
        <Light k={lightK} />
        {dim > 0 && <AbsoluteFill style={{ backgroundColor: 'rgba(20,10,6,1)', opacity: dim }} />}
      </AbsoluteFill>
      {isH && slamAt !== undefined && f >= slamAt && f < slamAt + 26 && <SpeedLines f={f} at={slamAt} color="#FFF4DD" opacity={0.55 * Math.max(0, 1 - (f - slamAt) / 26)} count={36} cx={540} cy={780} innerR={430} />}
      <Lens f={f} cy={LCY} r={LR} dx={s.x * -1.2 + sh * 0.4} dy={s.y * -1.2} />
      {/* one flash on the conflict word (white then red, never black) */}
      {isH && slamAt !== undefined && f >= slamAt && f < slamAt + 5 && <AbsoluteFill style={{ backgroundColor: f - slamAt < 2 ? '#FFFFFF' : RED, opacity: [0.9, 0.7, 0.5, 0.3, 0.15][f - slamAt], zIndex: 13, pointerEvents: 'none' }} />}

      {/* 半額 itself: slams over half the frame, then parks at the top for the breakdown */}
      {isH && s3 > 0 && (
        <Sticker
          kind="red"
          jp={stickers[2]?.jp ?? ''}
          kana={tl.word.kana}
          w={interpolate(big, [0, 1], [400, 860])}
          style={{ left: 540 - interpolate(big, [0, 1], [400, 860]) / 2, top: interpolate(big, [0, 1], [236, 350]), zIndex: 15, transform: `rotate(${interpolate(big, [0, 1], [-4, -9]) + Math.sin(f * 0.3) * 1.2}deg) scale(${interpolate(s3, [0, 1], [2.4, 1]) * (1 + (jaOn ? 0.03 * Math.sin(f * 0.9) : 0))})`, opacity: Math.min(1, s3 * 2.5) }}
        />
      )}
      {isH && second && (
        <AbsoluteFill style={{ zIndex: 16, pointerEvents: 'none' }}>
          <Chip p={mP} x={540} y={672} bg={YELLOW} size={70} rot={-2}>{scene.props.meaning}</Chip>
          {/* the ¥600 card, sliced in two by 半 */}
          {halfAt !== undefined && f >= halfAt - 8 && tP < 0.5 && (
            <div style={{ position: 'absolute', left: 330, top: 800, width: 420, height: 182, opacity: interpolate(f, [halfAt - 8, halfAt - 2], [0, 1], CLAMP) }}>
              <div style={{ position: 'absolute', inset: 0, clipPath: 'polygon(0 0, 56% 0, 44% 100%, 0 100%)', transform: `translate(${-cutK * 26}px, 0) rotate(${-cutK * 3}deg)` }}>
                <PriceCard w={420} value={price0} />
              </div>
              <div style={{ position: 'absolute', inset: 0, clipPath: 'polygon(56% 0, 100% 0, 100% 100%, 44% 100%)', transform: `translate(${cutK * 90}px, ${cutK * cutK * 520}px) rotate(${cutK * 38}deg)`, opacity: 1 - cutK * 0.9 }}>
                <PriceCard w={420} value={price0} />
              </div>
            </div>
          )}
          {tP > 0 && (
            <div style={{ position: 'absolute', left: 310, top: 786, transform: `scale(${interpolate(tP, [0, 1], [0.3, 1])}) rotate(-3deg)`, transformOrigin: '230px 100px' }}>
              <PriceCard w={460} old={price0} value={roll(f, threeAt, price0, stickers[2]?.price ?? 300, 12)} hot />
            </div>
          )}
          {parts.map((pt, i) => {
            const p = i === 0 ? hP : aP;
            if (p <= 0) return null;
            const x = interpolate(p, [0, 1], [i === 0 ? 480 : 600, i === 0 ? 196 : 864]);
            const y = interpolate(p, [0, 1], [430, 870]) - Math.sin(p * Math.PI) * 60;
            return (
              <React.Fragment key={i}>
                <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${i === 0 ? -8 : 8}deg)`, width: 190, height: 190, borderRadius: 30, backgroundColor: RED, border: `6px solid ${INK}`, boxShadow: `0 8px 0 ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: JP_SANS, fontWeight: 900, fontSize: 132, lineHeight: 1, color: '#FFF6D8' }}>{pt.c}</div>
                <Chip p={p > 0.8 ? 1 : 0} x={i === 0 ? 200 : 860} y={1010} size={50} rot={i === 0 ? -3 : 3}>{pt.vi}</Chip>
              </React.Fragment>
            );
          })}
          {halfAt !== undefined && f >= halfAt && f < halfAt + 9 && (
            <div style={{ position: 'absolute', left: 540 - 6, top: 720, width: 12, height: 360, backgroundColor: '#FFFFFF', transform: `rotate(12deg) scaleY(${Math.min(1, (f - halfAt) / 4)})`, opacity: 1 - (f - halfAt) / 9, boxShadow: '0 0 30px #fff' }} />
          )}
        </AbsoluteFill>
      )}
      {/* first sticker read aloud: big copy beside the lens centre with its reading and meaning */}
      {!isH && first && slapAt !== undefined && f >= slapAt && (
        <AbsoluteFill style={{ zIndex: 16, pointerEvents: 'none' }}>
          <Sticker kind="yellow" jp={first.jp} kana="にわりびき" w={390} style={{ left: 630, top: 262, transform: `rotate(8deg) scale(${interpolate(pop(f, slapAt + 2, fps, 260, 11), [0, 1], [0.2, 1]) * (1 + (jaOn ? 0.04 * Math.sin(f * 0.9) : 0))})` }} />
          <Chip p={pop(f, offAt, fps, 280, 11)} x={300} y={650} bg={YELLOW} size={76} rot={-4}>{first.vi}</Chip>
        </AbsoluteFill>
      )}

      {/* our side of the binoculars */}
      <PoSprite tl={tl} mood={mood} k={f} style={{ left: poLeft, top: poTop, width: 760, height: 760, zIndex: 17 }} />
      {!isH && resistAt !== undefined && f >= resistAt && <AbsoluteFill style={{ zIndex: 18 }}><SweatDrops f={f} at={resistAt} cx={540} cy={1420} /></AbsoluteFill>}
      <NoodleShelf x={Math.sin(f * 0.07) * 14 - sh * 0.5} top={1602} z={19} />
      <WalletTag value={scene.props.wallet} f={f} fps={fps} at={phase === 'sticker' ? scene.from + 4 : 0} hit={phase === 'sticker' ? scene.from + 16 : undefined} />
      <RecClock f={f} minutes={minutes} pulse={clockPulse} />
      {!(isH && !second && slamAt !== undefined && f >= slamAt) && <Cap scene={scene} f={f} fps={fps} bottom={isH && second ? 1340 : 1300} />}
    </AbsoluteFill>
  );
};

const StickerWatch: React.FC<SetProps> = (p) => <Watch {...p} phase="sticker" />;
const HangakuSlam: React.FC<SetProps> = (p) => <Watch {...p} phase="hangaku" />;

// ───────── 4. binoculars down: the wide aisle, Pô holds the bento up and asks ─────────
const Ask: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = scene.beats[0];
  const local = f - scene.from;
  const c = (n: string) => cue(scene, n);
  const liftAt = c('lift');
  const bubbleAt = c('bubble') ?? beat.ja?.from;
  const viAt = c('vi');
  const lower = interpolate(local, [0, 13], [0, 1], { ...CLAMP, easing: Easing.in(Easing.quad) });
  const open = interpolate(local, [0, 14], [1.3, 1.04], { ...CLAMP, easing: ease });
  const s = sway(f, 0.5);
  const lift = pop(f, liftAt, fps, 210, 10);
  const bub = pop(f, bubbleAt, fps, 230, 12);
  const jp = scene.props.jp as string;
  const jaP = beat.ja ? interpolate(f, [beat.ja.from, beat.ja.to - 4], [0, 1], CLAMP) : 1;
  const shown = Math.ceil(jaP * jp.length);
  const jaOn = beat.ja && f >= beat.ja.from && f < beat.ja.to;
  const viP = pop(f, viAt, fps, 260, 12);
  const drift = 1 + 0.03 * Math.sin(f * 0.05);
  return (
    <AbsoluteFill style={{ backgroundColor: '#1E140D', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${s.x}px, ${s.y}px) scale(${open * drift})`, transformOrigin: '50% 60%' }}>
        <Img src={B('bg-aisle')} style={{ position: 'absolute', left: -100, top: 0, width: 1280, height: 1920 }} />
        <Light k={0.35} />
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: 250, top: 1570, width: 600, height: 70, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(30,16,8,0.4), transparent 70%)', zIndex: 4 }} />
      <PoSprite tl={tl} mood={beat.po} k={f} style={{ left: 170, top: 930 + Math.sin(f * 0.2) * 5, width: 700, height: 700, zIndex: 6 }} />
      {/* the bento goes up */}
      <Bento w={interpolate(lift, [0, 1], [300, 400])} style={{ left: interpolate(lift, [0, 1], [640, 600]), top: interpolate(lift, [0, 1], [1330, 880]) + Math.sin(f * 0.25) * 8, transform: `rotate(${interpolate(lift, [0, 1], [0, 10]) + Math.sin(f * 0.25) * 2}deg)`, zIndex: 8 }} />
      {lift > 0 && <Sticker kind="red" jp={tl.word.jp} w={150} style={{ left: 600 + 215, top: 880 + 40 + Math.sin(f * 0.25) * 8, transform: 'rotate(14deg)', zIndex: 9, opacity: Math.min(1, lift * 2) }} />}
      {/* speech bubble: the sentence appears with the native voice */}
      {bub > 0 && (
        <div style={{ position: 'absolute', left: 60, top: 300, width: 900, zIndex: 20, transformOrigin: '40% 100%', transform: `scale(${interpolate(bub, [0, 1], [0.3, 1])}) rotate(-2deg)` }}>
          <div style={{ position: 'relative', backgroundColor: PAPER, border: `7px solid ${INK}`, borderRadius: 54, boxShadow: `0 12px 0 ${INK}`, padding: '26px 30px 22px', textAlign: 'center' }}>
            <div style={{ fontFamily: JP_SANS, fontWeight: 700, fontSize: 40, color: 'rgba(48,28,18,0.7)', letterSpacing: 2, whiteSpace: 'nowrap' }}>{scene.props.kana}</div>
            <div style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 92, lineHeight: 1.25, color: INK, whiteSpace: 'nowrap' }}>
              {[...jp].map((ch, i) => (
                <span key={i} style={{ opacity: i < shown ? 1 : 0.16, color: '半額'.includes(ch) ? RED : INK }}>{ch}</span>
              ))}
            </div>
            <div style={{ position: 'absolute', left: 330, bottom: -52, width: 0, height: 0, borderLeft: '34px solid transparent', borderRight: '34px solid transparent', borderTop: `56px solid ${INK}` }} />
            <div style={{ position: 'absolute', left: 340, bottom: -36, width: 0, height: 0, borderLeft: '24px solid transparent', borderRight: '24px solid transparent', borderTop: `42px solid ${PAPER}` }} />
            {jaOn && <div style={{ position: 'absolute', right: -16, top: -30, width: 84, height: 84, borderRadius: 99, backgroundColor: YELLOW, border: `5px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, transform: `scale(${1 + 0.12 * Math.sin(f * 0.7)}) rotate(8deg)` }}>🔊</div>}
          </div>
        </div>
      )}
      <Chip p={viP} x={500} y={700} bg={YELLOW} size={62} rot={2}>{scene.props.vi}</Chip>
      {lower < 1 && <Lens f={f} cy={790} r={580} open={lower} z={25} />}
      <WalletTag value={scene.props.wallet} f={f} fps={fps} />
      {(bub <= 0 || (beat.ja !== undefined && f >= beat.ja.to + 2 && viP <= 0)) && <Cap scene={scene} f={f} fps={fps} bottom={bub > 0 ? 800 : 760} />}
    </AbsoluteFill>
  );
};

// ───────── 5. the getaway: Pô runs off with the last box, opens it… stone cold ─────────
const Cold: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = scene.beats[0];
  const local = f - scene.from;
  const c = (n: string) => cue(scene, n);
  const openAt = c('open') ?? scene.from + 40;
  const coldAt = c('cold') ?? openAt + 30;
  const queAt = c('que') ?? coldAt + 12;
  // run: the aisle streams past, then brakes when the lid comes off
  const brake = interpolate(f, [openAt - 10, openAt + 6], [1, 0], CLAMP);
  const dist = f < openAt - 10 ? local * 78 : (openAt - 10 - scene.from) * 78 + (1 - brake * brake) * 8 * 39;
  const x = dist % 5760;
  const running = brake > 0.05;
  const opened = pop(f, openAt, fps, 240, 11);
  const lid = f >= openAt ? Math.min(1, (f - openAt) / 14) : 0;
  const cold = interpolate(f, [coldAt, coldAt + 14], [0, 1], CLAMP);
  const flake = f >= coldAt ? (f - coldAt) / 42 : 0;
  const mood = f >= coldAt ? moodOf(tl, 'cry', beat.po) : f >= openAt ? moodOf(tl, 'stare', beat.po) : beat.po;
  const bob = running ? Math.abs(Math.sin(f * 0.6)) * 34 : 0;
  const bw = interpolate(opened, [0, 1], [400, 540]);
  const s = sway(f, 0.6);
  return (
    <AbsoluteFill style={{ backgroundColor: '#1E140D', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${s.x}px, ${s.y - bob * 0.3}px) scale(1.06)`, filter: running ? `blur(${brake * 5}px)` : undefined }}>
        {[0, 1, 2, 3].map((i) => (
          <Img key={i} src={B('bg-shelves')} style={{ position: 'absolute', left: i * 2880 - x - 20, top: 0, width: 2880, height: 1920, transform: i % 2 ? 'scaleX(-1)' : undefined }} />
        ))}
        <Light k={0.55} />
        <AbsoluteFill style={{ backgroundColor: 'rgb(30,16,8)', opacity: 0.28 }} />
        <AbsoluteFill style={{ backgroundColor: 'rgb(120,170,235)', mixBlendMode: 'multiply', opacity: 0.6 * cold }} />
      </AbsoluteFill>
      {running && <SpeedLines f={f} color="#FFF4DD" opacity={0.3 * brake} count={30} cx={540} cy={1100} innerR={520} />}
      <div style={{ position: 'absolute', left: 240, top: 1590, width: 620, height: 70, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(30,16,8,0.45), transparent 70%)' }} />
      <PoSprite tl={tl} mood={mood} k={f} style={{ left: 90 + (running ? Math.sin(f * 0.3) * 16 : 0), top: (f >= openAt ? 880 + opened * 80 : 880) - bob, width: 900, height: 900, zIndex: 6, transform: running ? `rotate(${6 + Math.sin(f * 0.6) * 4}deg)` : undefined }} />
      {/* the prize: overhead while running, then presented and opened */}
      <div style={{ position: 'absolute', left: 540 - bw / 2 + (running ? 60 : 0), top: interpolate(opened, [0, 1], [800, 372]) - bob, width: bw, zIndex: 8, transform: `rotate(${running ? -8 + Math.sin(f * 0.6) * 5 : 0}deg)` }}>
        <Bento w={bw} open={f >= openAt} />
        {f < openAt && <Sticker kind="red" jp={tl.word.jp} w={bw * 0.42} style={{ left: bw * 0.5, top: bw * 0.12, transform: 'rotate(12deg)' }} />}
        {f >= openAt && lid < 1 && <Bento w={bw} style={{ left: 0, top: 0, transform: `translate(${lid * 420}px, ${-lid * 520}px) rotate(${lid * 50}deg)`, opacity: 1 - lid }} />}
      </div>
      {/* no steam. one snowflake. */}
      {f >= coldAt && (
        <>
          <Img src={A('snowflake')} style={{ position: 'absolute', left: 540 - 90 + Math.sin(flake * 9) * 90, top: 500 - flake * 420, width: 180, height: 180, zIndex: 12, transform: `rotate(${flake * 240}deg) scale(${Math.min(1, flake * 8)})`, filter: 'drop-shadow(0 0 18px rgba(200,235,255,0.9))' }} />
          {Array.from({ length: 7 }, (_, i) => {
            const p = Math.max(0, flake - 0.08 - i * 0.06);
            return p <= 0 ? null : <Img key={i} src={A('snowflake')} style={{ position: 'absolute', left: 250 + seed(i, 3) * 560 + Math.sin(p * 7 + i) * 50, top: 640 - p * (400 + seed(i, 5) * 300), width: 54 + seed(i, 2) * 40, height: 54 + seed(i, 2) * 40, zIndex: 12, opacity: 0.85, transform: `rotate(${p * 300}deg)` }} />;
          })}
          <AbsoluteFill style={{ zIndex: 13, pointerEvents: 'none', background: 'radial-gradient(circle at 50% 45%, transparent 48%, rgba(190,225,255,0.5) 100%)', opacity: cold }} />
        </>
      )}
      <AbsoluteFill style={{ zIndex: 14, pointerEvents: 'none' }}>
        <MangaSfx f={f} fps={fps} at={queAt} kind="shiin" x={520} y={176} size={78} />
      </AbsoluteFill>
      <WalletTag value={scene.props.wallet} f={f} fps={fps} />
      <Cap scene={scene} f={f} fps={fps} bottom={f >= openAt ? 1010 : 770} />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = {
  sy03_stakeout: Stakeout,
  sy03_sticker: StickerWatch,
  sy03_hangaku: HangakuSlam,
  sy03_ask: Ask,
  sy03_cold: Cold,
};
