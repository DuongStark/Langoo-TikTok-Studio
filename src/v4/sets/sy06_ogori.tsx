// Sets of episode sy06-ogori (series po-va-3000-yen, finale). Register every set of this episode in SETS below; do not edit hooks.tsx.
// World: a yakiniku booth seen from the rim of the charcoal grill, through smoke. All scenery and props are painted gouache
// art (public/episodes/sy06-ogori/art, made with Codex image gen, keyed by episodes/sy06-ogori/key_art.py). Code only moves
// them: camera, parallax, smoke drift, falling meat, firelight, text.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from 'remotion';
import { CLAMP, Caption, Headline, PoSprite, SetProps, beatAt, cue, shake } from '../kit';
import { ConfettiBurst, SparkleField } from '../fx';
import { FONT, GREEN, HAND, INK, JP_SANS, PAPER, RED, YELLOW, pop } from '../ui';
import { WalletTag, yen } from '../wallet';

const ID = 'sy06-ogori';
const A = (n: string) => staticFile(`episodes/${ID}/art/t/${n}.png`);
const B = (n: string) => staticFile(`episodes/${ID}/art/${n}.png`);
const TABLE_Y = 1412; // far edge of the painted table in bg-room.png
const OUT3 = Easing.out(Easing.cubic);
const seed = (i: number, k = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** gentle charcoal flicker 0..1 (slow sines only, no strobing) */
const flick = (f: number) => 0.5 + 0.25 * Math.sin(f * 0.31) + 0.15 * Math.sin(f * 0.73 + 1.3) + 0.1 * Math.sin(f * 1.21 + 0.4);

const Puff: React.FC<{ i: number; x: number; y: number; w: number; rot?: number; op?: number }> = ({ i, x, y, w, rot = 0, op = 1 }) =>
  op <= 0.01 ? null : (
    <Img src={A(`smoke-${i % 8}`)} style={{ position: 'absolute', left: x - w / 2, top: y - w / 2, width: w, height: w, objectFit: 'contain', opacity: op, transform: `rotate(${rot}deg) scaleX(${i % 3 === 0 ? -1 : 1})` }} />
  );

/** Smoke closes over the lens (p 0→1) or clears (1→0): the scene change of this episode. */
const SmokeWipe: React.FC<{ p: number; f: number }> = ({ p, f }) =>
  p <= 0 ? null : (
    <AbsoluteFill style={{ zIndex: 60, pointerEvents: 'none' }}>
      {Array.from({ length: 10 }, (_, i) => {
        const side = i % 2 ? 1 : -1;
        const row = Math.floor(i / 2);
        return <Puff key={i} i={i} x={540 + side * ((1 - p) * 1250 + 150)} y={160 + row * 400 + Math.sin(f * 0.2 + i) * 30} w={1350} rot={f * 1.6 * side + i * 40} op={Math.min(1, p * 1.7)} />;
      })}
      <AbsoluteFill style={{ backgroundColor: '#F1E8DA', opacity: interpolate(p, [0.5, 1], [0, 1], CLAMP) }} />
    </AbsoluteFill>
  );
const wipeP = (f: number, from: number, to: number, into = true, out = true) =>
  Math.max(into ? interpolate(f, [from, from + 10], [1, 0], CLAMP) : 0, out ? interpolate(f, [to - 9, to - 1], [0, 1], CLAMP) : 0);

/** A grilled slice slams onto the lens (p 0→1) or is flipped away (1→0). */
const MeatWipe: React.FC<{ p: number; cooked?: boolean; dir?: number }> = ({ p, cooked = true, dir = 1 }) =>
  p <= 0 ? null : (
    <AbsoluteFill style={{ zIndex: 58, pointerEvents: 'none' }}>
      <Img src={A(cooked ? 'meat-cooked' : 'meat-raw')} style={{ position: 'absolute', left: 540 - 2300, top: 960 - 1550, width: 4600, height: 3100, objectFit: 'fill', transform: `translate(${dir * (1 - p) * 700}px, ${(1 - p) * 2700}px) rotate(${(1 - p) * 14 * dir}deg)` }} />
    </AbsoluteFill>
  );

/** Warm coal light from below; `heat` 0..1.5 sets the strength. Light only, the picture underneath is painted. */
const Glow: React.FC<{ f: number; heat?: number; z?: number }> = ({ f, heat = 1, z = 18 }) => (
  <AbsoluteFill style={{ zIndex: z, pointerEvents: 'none', mixBlendMode: 'screen', opacity: Math.min(1, heat * (0.42 + 0.3 * flick(f))), background: 'radial-gradient(ellipse 95% 70% at 50% 108%, rgba(255,150,50,0.95) 0%, rgba(255,110,30,0.45) 45%, rgba(120,40,0,0) 100%)' }} />
);
const Vignette: React.FC = () => <AbsoluteFill style={{ zIndex: 19, pointerEvents: 'none', background: 'radial-gradient(circle at 50% 48%, transparent 55%, rgba(40,18,6,0.42) 100%)' }} />;

/** Rising embers above the grill. */
const Embers: React.FC<{ f: number; n?: number; y0?: number; op?: number }> = ({ f, n = 16, y0 = 1700, op = 1 }) => (
  <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 16 }}>
    {Array.from({ length: n }, (_, i) => {
      const p = ((f * (1.4 + seed(i, 2)) + i * 53) % 90) / 90;
      const s = 6 + seed(i, 3) * 9;
      return <div key={i} style={{ position: 'absolute', left: 140 + seed(i, 1) * 800 + Math.sin(f * 0.13 + i * 2) * 50, top: y0 - p * 1100, width: s, height: s, borderRadius: 99, backgroundColor: i % 3 ? '#FFB347' : '#FFE9A8', boxShadow: '0 0 10px #FF7A1A', opacity: op * Math.sin(p * Math.PI) }} />;
    })}
  </AbsoluteFill>
);

/** The booth: painted room, things behind the table (children), the table cut from the same painting, things on the table (front), the grill. */
const Room: React.FC<{ f: number; cam: string; blur?: number; bright?: number; grillTop?: number; grillX?: number; children?: React.ReactNode; front?: React.ReactNode; mid?: React.ReactNode }> = ({
  f,
  cam,
  blur = 0,
  bright = 1,
  grillTop = 1560,
  grillX = 0,
  children,
  front,
  mid,
}) => (
  <AbsoluteFill style={{ backgroundColor: '#4A2A14', filter: `brightness(${bright * (0.97 + 0.07 * flick(f))})` }}>
    <AbsoluteFill style={{ transform: cam, transformOrigin: '50% 60%' }}>
      <Img src={B('bg-room')} style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: 'scale(1.9)', filter: 'blur(14px)' }} />
      <Img src={B('bg-room')} style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, filter: blur ? `blur(${blur}px)` : undefined }} />
    </AbsoluteFill>
    {mid}
    {children}
    <AbsoluteFill style={{ transform: cam, transformOrigin: '50% 60%', zIndex: 8 }}>
      <Img src={B('bg-room')} style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, clipPath: `inset(${TABLE_Y}px 0 0 0)`, filter: blur ? `blur(${blur}px)` : undefined }} />
    </AbsoluteFill>
    <AbsoluteFill style={{ zIndex: 10 }}>{front}</AbsoluteFill>
    <Img src={A('grill')} style={{ position: 'absolute', left: -60 + grillX, top: grillTop, width: 1200, zIndex: 12, filter: `brightness(${1 + 0.12 * flick(f + 7)}) drop-shadow(0 -6px 30px rgba(255,120,30,0.45))` }} />
  </AbsoluteFill>
);

/** A pair of chopsticks: tapered strips cut from the painted table wood. */
const Sticks: React.FC<{ len?: number; style?: React.CSSProperties; spread?: number }> = ({ len = 520, style, spread = 5 }) => (
  <div style={{ position: 'absolute', width: len, height: 80, filter: 'drop-shadow(0 8px 5px rgba(30,16,8,0.45))', ...style }}>
    {[0, 1].map((i) => (
      <div key={i} style={{ position: 'absolute', left: 0, top: 14 + i * 28, width: len, height: 24, overflow: 'hidden', borderRadius: 10, clipPath: 'polygon(0 32%, 100% 0, 100% 100%, 0 68%)', transform: `rotate(${(i ? 1 : -1) * spread * 0.5}deg)`, transformOrigin: '100% 50%' }}>
        <Img src={B('bg-room')} style={{ position: 'absolute', left: -260 - i * 90, top: -1560 - i * 120, width: 1080, height: 1920, filter: 'brightness(0.42) saturate(0.9) contrast(1.3)' }} />
      </div>
    ))}
  </div>
);

const jpStyle = (size: number): React.CSSProperties => ({
  fontFamily: JP_SANS,
  fontWeight: 900,
  fontSize: size,
  lineHeight: 1.12,
  color: '#FFF6E0',
  WebkitTextStroke: `${Math.round(size * 0.13)}px ${INK}`,
  paintOrder: 'stroke fill',
  whiteSpace: 'nowrap',
  textShadow: '0 7px 0 rgba(30,16,8,0.55)',
});

/** Japanese sentence that appears chunk by chunk while the native voice reads it. */
const JpParts: React.FC<{ parts: string[]; kana?: string[]; ja?: { from: number; to: number }; f: number; fps: number; size: number; top: number; breakAfter?: number; float?: boolean; hide?: number }> = ({
  parts,
  kana,
  ja,
  f,
  fps,
  size,
  top,
  breakAfter,
  float,
  hide = 1,
}) => {
  if (!ja) return null;
  const lens = (kana ?? parts).map((s) => [...s].length);
  const total = lens.reduce((a, b) => a + b, 0);
  let acc = 0;
  return (
    <div style={{ position: 'absolute', left: 30, right: 30, top, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-end', gap: `0 ${size * 0.08}px`, zIndex: 24, opacity: hide }}>
      {parts.map((p, i) => {
        const at = Math.round(ja.from + ((ja.to - ja.from) * acc) / total);
        acc += lens[i];
        const s = pop(f, at, fps, 300, 12);
        const reading = f >= at && f < ja.to && f < Math.round(ja.from + ((ja.to - ja.from) * acc) / total);
        const dy = float ? Math.sin(f * 0.11 + i * 1.3) * 12 : 0;
        return (
          <React.Fragment key={i}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: s > 0 ? 1 : 0, transform: `translateY(${(1 - s) * 50 + dy}px) scale(${interpolate(s, [0, 1], [0.6, 1])})` }}>
              {kana && <div style={{ fontFamily: JP_SANS, fontWeight: 800, fontSize: size * 0.3, color: YELLOW, WebkitTextStroke: `7px ${INK}`, paintOrder: 'stroke fill', marginBottom: -4 }}>{kana[i]}</div>}
              <div style={{ ...jpStyle(size), color: reading ? YELLOW : '#FFF6E0' }}>{p}</div>
            </div>
            {breakAfter === i && <div style={{ flexBasis: '100%', height: 0 }} />}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** Vietnamese meaning line that lands when Pô says it. */
const Meaning: React.FC<{ text: string; f: number; fps: number; at?: number; top: number; size?: number }> = ({ text, f, fps, at, top, size = 78 }) => {
  if (at === undefined || f < at) return null;
  const p = pop(f, at, fps, 300, 11);
  return (
    <div style={{ position: 'absolute', left: 30, right: 30, top, textAlign: 'center', zIndex: 25, transform: `scale(${interpolate(p, [0, 1], [1.5, 1])}) rotate(-2deg)` }}>
      <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: size, color: YELLOW, WebkitTextStroke: `${Math.round(size * 0.16)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap', textShadow: '0 6px 0 rgba(30,16,8,0.55)' }}>{text}</span>
    </div>
  );
};

const Cap: React.FC<{ scene: SetProps['scene']; f: number; fps: number; bottom?: number }> = ({ scene, f, fps, bottom = 590 }) => {
  const beat = beatAt(scene, f);
  const ja = beat.ja;
  // while the native voice reads, the sentence is shown big on the set: no small duplicate in the caption
  if (ja && f >= ja.from - 2 && (f <= ja.to + 3 || beat.to - ja.to < 24)) return null;
  return (
    <AbsoluteFill style={{ zIndex: 62, pointerEvents: 'none' }}>
      <Caption beat={beat} f={f} fps={fps} bottom={bottom} />
    </AbsoluteFill>
  );
};

// ════════════════════════ 1. sy06_hook — broke, and invited to yakiniku ════════════════════════
const Hook: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const coinAt = cue(scene, 'coin') ?? scene.from + 14;
  const flareAt = cue(scene, 'flare') ?? scene.from + 30;
  const meatAt = cue(scene, 'meat') ?? scene.from + 55;
  const hit = f >= meatAt ? Math.exp(-(f - meatAt) / 6) : 0;
  const flare = f >= flareAt ? 0.45 + 0.55 * Math.exp(-(f - flareAt) / 14) : 0;
  // camera never rests: spin + pull back + pan across the painted booth
  const zoom = interpolate(k, [0, 75], [1.72, 1.3]) + hit * 0.1;
  const rot = interpolate(k, [0, 75], [-7, 5]);
  const px = interpolate(k, [0, 75], [150, -150]);
  const py = interpolate(k, [0, 75], [-60, 40]);
  const sh = shake(f, [meatAt], 34) + shake(f, [coinAt], 10);
  const cam = `translate(${px + sh}px, ${py + sh * 0.5}px) rotate(${rot}deg) scale(${zoom})`;
  const poCam = `translate(${px * 0.6 + sh}px, ${py * 0.6 + sh * 0.5}px) rotate(${rot * 0.6}deg) scale(${1 + (zoom - 1) * 0.45})`;
  // coin: falls out of the upside-down wallet, rings on the mesh, bounces
  const ct = Math.min(1, k / Math.max(1, coinAt - scene.from));
  const cb = Math.max(0, f - coinAt);
  const coinY = f < coinAt ? 930 + (1640 - 930) * ct * ct : 1640 - Math.abs(Math.sin(cb * 0.36)) * 190 * Math.exp(-cb / 9);
  const coinX = 800 - ct * 150 - cb * 5;
  // meat: drops onto the lens
  const mk = interpolate(f, [meatAt - 12, meatAt], [0, 1], { ...CLAMP, easing: Easing.in(Easing.quad) });
  const mShown = f >= meatAt - 12;
  const out = wipeP(f, scene.from, scene.to, false, true);
  return (
    <AbsoluteFill style={{ backgroundColor: '#4A2A14', overflow: 'hidden' }}>
      <Room
        f={f}
        cam={cam}
        bright={1 + flare * 0.22 + hit * 0.3}
        grillTop={1570 + (1 - Math.min(1, k / 8)) * 0}
        grillX={-px * 0.9}
        mid={
          <AbsoluteFill style={{ transform: poCam, transformOrigin: '50% 60%', zIndex: 4 }}>
            <PoSprite tl={tl} mood={scene.beats[0].po} k={f} style={{ left: 180, top: 760, width: 720, height: 720, transform: `scale(${1 + hit * 0.06}, ${1 - hit * 0.08})` }} />
            <Img src={A('wallet-open')} style={{ position: 'absolute', left: 610, top: 730, width: 470, transform: `rotate(${168 + Math.sin(k * 0.8) * 9}deg) translateY(${Math.sin(k * 1.6) * 10}px)`, filter: 'drop-shadow(0 10px 8px rgba(30,16,8,0.45))' }} />
          </AbsoluteFill>
        }
      />
      {/* flames flare behind the grill on the conflict words */}
      {flare > 0 && <Img src={A('flame')} style={{ position: 'absolute', left: 90 - px * 0.9, top: 1250, width: 900, height: 700, zIndex: 11, opacity: 0.9, transformOrigin: '50% 100%', transform: `scale(${0.8 + flare * 0.5}, ${flare * (1.1 + 0.25 * Math.sin(f * 0.9))})` }} />}
      <Embers f={f} op={0.6 + flare * 0.4} />
      <Img src={A('coin')} style={{ position: 'absolute', left: coinX - 55, top: coinY - 55, width: 110, zIndex: 14, transform: `rotate(${k * 14}deg) scaleX(${0.35 + 0.65 * Math.abs(Math.cos(k * 0.5))})`, filter: 'drop-shadow(0 0 14px rgba(255,200,120,0.7))' }} />
      {/* smoke filling the frame, rolling against the camera and thinning out; a clear window stays over Pô and the headline */}
      <AbsoluteFill style={{ zIndex: 20, pointerEvents: 'none' }}>
        {Array.from({ length: 16 }, (_, i) => {
          const x = -1500 + i * 190 + k * 9 + Math.sin(k * 0.08 + i) * 40;
          const y = [330, 1250, 760, 1640, 120, 1010][i % 6] - k * 4 + Math.cos(k * 0.07 + i * 2) * 40;
          const d = Math.hypot((x - 540) / 520, (y - 900) / 640);
          const hole = interpolate(d, [0.55, 1.15], [0.12, 1], CLAMP);
          return <Puff key={i} i={i} x={x} y={y} w={820 + (i % 4) * 120} rot={k * (i % 2 ? 1.4 : -1.1) + i * 50} op={hole * interpolate(k, [0, 70], [0.96, 0.6], CLAMP)} />;
        })}
      </AbsoluteFill>
      {mShown && (
        <Img
          src={A('meat-raw')}
          style={{ position: 'absolute', left: 540 - 520, top: 
1500 - 255, width: 1040, zIndex: 22, transform: `translateY(${(1 - mk) * -1500 + (hit > 0 ? Math.sin((f - meatAt) * 1.3) * 14 * hit : 0)}px) rotate(${interpolate(mk, [0, 1], [-28, -5])}deg) scale(${interpolate(mk, [0, 1], [2.3, 1]) + hit * 0.12})`, filter: 'drop-shadow(0 20px 18px rgba(30,16,8,0.5))' }}
        />
      )}
      {/* fat sparks + orange wash on impact */}
      {f >= meatAt &&
        Array.from({ length: 16 }, (_, i) => {
          const t = (f - meatAt) / 30;
          const a = -Math.PI / 2 + (seed(i, 4) - 0.5) * 3;
          const sp = 500 + seed(i, 5) * 900;
          const s = 12 + seed(i, 6) * 16;
          return <div key={i} style={{ position: 'absolute', left: 540 + Math.cos(a) * sp * t, top: 1420 + Math.sin(a) * sp * t + 1400 * t * t, width: s, height: s, borderRadius: 99, backgroundColor: '#FFE9A8', boxShadow: '0 0 12px #FF9A2A', zIndex: 23, opacity: interpolate(f - meatAt, [10, 22], [1, 0], CLAMP) }} />;
        })}
      <AbsoluteFill style={{ zIndex: 24, pointerEvents: 'none', backgroundColor: '#FF8A2A', mixBlendMode: 'screen', opacity: Math.min(0.75, flare * 0.3 + hit * 0.65) }} />
      <Glow f={f} heat={1 + flare * 0.5} />
      <Vignette />
      <AbsoluteFill style={{ zIndex: 30 }}>
        <Headline scene={scene} f={f} fps={fps} top={236} accent={YELLOW} size={150} />
      </AbsoluteFill>
      <SmokeWipe p={out} f={f} />
    </AbsoluteFill>
  );
};

const Sticker: React.FC<{ text: string; f: number; fps: number; at?: number; x: number; y: number; size?: number; rot?: number; color?: string; jp?: boolean; life?: number }> = ({ text, f, fps, at, x, y, size = 90, rot = -8, color = '#FFFFFF', jp, life = 999 }) => {
  if (at === undefined || f < at || f > at + life) return null;
  const p = pop(f, at, fps, 300, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, zIndex: 26, transform: `translate(-50%,-50%) rotate(${rot + Math.sin(f * 0.4) * 2}deg) scale(${interpolate(p, [0, 1], [2, 1])})`, opacity: interpolate(f, [at + life - 6, at + life], [1, 0], CLAMP), fontFamily: jp ? JP_SANS : FONT, fontWeight: 900, fontSize: size, color, WebkitTextStroke: `${Math.round(size * 0.15)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap', textShadow: '0 6px 0 rgba(30,16,8,0.5)' }}>{text}</div>
  );
};

type MenuRow = { jp: string; vi: string; yen: number };

// ════════════════════════ 2. sy06_water — ¥580, a glass of free water, everyone else's meat ════════════════════════
const Water: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const t = (n: string) => cue(scene, n);
  const menuAt = t('menu') ?? scene.from + 8;
  const strikeAt = t('strike') ?? menuAt + 30;
  const glassAt = t('glass') ?? strikeAt + 40;
  const grillAt = t('grill') ?? glassAt + 40;
  const growlAt = t('growl');
  const rows = (scene.props.menu ?? []) as MenuRow[];
  const budget = scene.props.wallet ?? 580;
  const g = interpolate(f, [grillAt, grillAt + 14], [0, 1], { ...CLAMP, easing: OUT3 });
  const zoom = interpolate(k, [0, scene.to - scene.from], [1.1, 1.24]) + g * 0.06;
  const sh = shake(f, [strikeAt, growlAt], 12);
  const cam = `translate(${Math.sin(k * 0.04) * 26 + sh}px, ${-g * 60}px) rotate(${Math.sin(k * 0.03) * 1.2}deg) scale(${zoom})`;
  const mIn = pop(f, menuAt, fps, 160, 13);
  const mOut = interpolate(f, [grillAt, grillAt + 10], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });
  const MW = 720;
  const MH = (MW * 737) / 1100;
  const grillTop = 1340 - g * 70;
  const growl = growlAt !== undefined && f >= growlAt ? Math.sin((f - growlAt) * 1.9) * 10 * Math.exp(-(f - growlAt) / 14) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: '#4A2A14', overflow: 'hidden' }}>
      <Room
        f={f}
        cam={cam}
        blur={g * 3}
        grillTop={grillTop}
        mid={
          <AbsoluteFill style={{ transform: cam, transformOrigin: '50% 60%', zIndex: 4 }}>
            <PoSprite tl={tl} mood={scene.beats[0].po} k={f} style={{ left: -120 + g * 310 + growl, top: 740, width: 720, height: 720 }} />
          </AbsoluteFill>
        }
      />
      {/* other people's meat on the grill, flipped again and again by the friend's chopsticks */}
      <AbsoluteFill style={{ zIndex: 14, pointerEvents: 'none' }}>
        {[0, 1, 2].map((i) => {
          const ph = Math.max(0, (k - 4 - i * 9) / 18);
          const turn = Math.abs(Math.cos(ph * Math.PI));
          const lift = Math.sin((ph % 1) * Math.PI) * 70;
          return <Img key={i} src={A(Math.floor(ph + 0.5) % 2 ? 'meat-cooked' : 'meat-raw')} style={{ position: 'absolute', left: 170 + i * 250, top: grillTop + 150 + (i === 1 ? 60 : 0) - lift, width: 280, height: 150, objectFit: 'fill', transform: `scaleY(${0.2 + 0.8 * turn}) rotate(${i * 7 - 6}deg)`, filter: 'drop-shadow(0 6px 5px rgba(30,16,8,0.5))' }} />;
        })}
        <Sticks len={620} style={{ left: 320 + (Math.floor(Math.max(0, k - 4) / 9) % 3) * 250, top: grillTop + 110 + Math.sin(f * 0.7) * 18, transform: 'rotate(-30deg)', transformOrigin: '0 50%' }} />
        {[0, 1, 2, 3, 4].map((i) => {
          const p = (k * 1.3 + i * 23) % 70;
          return <Puff key={i} i={i + 4} x={300 + i * 130 + Math.sin(f * 0.1 + i) * 30} y={grillTop + 60 - p * (5 + g * 5)} w={260 + p * 4} rot={p * 2} op={(0.45 + g * 0.35) * Math.sin((p / 70) * Math.PI)} />;
        })}
      </AbsoluteFill>
      {/* the menu: every price above the wallet gets crossed out */}
      {mIn > 0 && mOut < 1 && (
        <div style={{ position: 'absolute', left: 340, top: 625, width: MW, height: MH, zIndex: 15, transform: `translateX(${(1 - mIn) * 900 + mOut * 1000}px) rotate(${3 - mIn * 5 + mOut * 14}deg)`, transformOrigin: '50% 100%' }}>
          <Img src={A('menu')} style={{ position: 'absolute', inset: 0, width: MW, height: MH, filter: 'drop-shadow(0 16px 12px rgba(30,16,8,0.5))' }} />
          {rows.map((r, i) => {
            const page = i < 3 ? 0 : 1;
            const row = page ? i - 3 : i;
            const over = r.yen > budget;
            const sAt = strikeAt + i * 6;
            const sp = interpolate(f, [sAt, sAt + 5], [0, 1], CLAMP);
            const ok = !over && f >= glassAt ? pop(f, glassAt, fps, 260, 10) : 0;
            return (
              <div key={i} style={{ position: 'absolute', left: page ? MW * 0.535 : MW * 0.065, top: MH * 0.13 + row * (page ? 150 : 118), width: MW * 0.4, transform: over && sp > 0 ? `translateX(${Math.sin((f - sAt) * 2) * 6 * Math.exp(-(f - sAt) / 4)}px)` : `scale(${1 + ok * 0.12})`, transformOrigin: '50% 50%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontFamily: JP_SANS, fontWeight: 900, fontSize: 44, color: over && sp >= 1 ? 'rgba(48,28,18,0.45)' : INK, lineHeight: 1.1 }}>
                  <span>{r.jp}</span>
                  <span style={{ fontFamily: FONT, fontSize: 42, color: over ? (sp >= 1 ? 'rgba(214,40,40,0.6)' : RED) : GREEN }}>{yen(r.yen)}</span>
                </div>
                <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 27, color: 'rgba(48,28,18,0.7)', lineHeight: 1.1 }}>{r.vi}</div>
                {over && <div style={{ position: 'absolute', left: -8, top: 22, height: 9, width: `${sp * 106}%`, backgroundColor: RED, borderRadius: 6, transform: 'rotate(-3deg)' }} />}
                {ok > 0 && <div style={{ position: 'absolute', left: -18, top: -14, right: -18, bottom: -12, border: `8px solid ${GREEN}`, borderRadius: '50%', transform: 'rotate(-3deg)' }} />}
              </div>
            );
          })}
        </div>
      )}
      <Sticker text="MIỄN PHÍ" f={f} fps={fps} at={glassAt + 8} x={770} y={1170} size={84} color="#7CF0A5" life={Math.max(12, grillAt - glassAt - 8)} />
      <Sticker text="ぐぅ〜" jp f={f} fps={fps} at={growlAt} x={700} y={1180} size={150} rot={-10} />
      <Embers f={f} n={10} op={0.5 + g * 0.5} />
      <Glow f={f} heat={0.8 + g * 0.5} />
      <Vignette />
      <WalletTag value={budget} f={f} fps={fps} at={scene.from + 8} hit={strikeAt} />
      <Cap scene={scene} f={f} fps={fps} />
      <SmokeWipe p={wipeP(f, scene.from, scene.to)} f={f} />
    </AbsoluteFill>
  );
};

// ════════════════════════ 3. sy06_curtain — chopsticks down, the smoke parts like a curtain ════════════════════════
const Curtain: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const b = scene.beats[0];
  const t = (n: string) => cue(scene, n);
  const sticksAt = t('sticks') ?? scene.from + 20;
  const partAt = t('part') ?? sticksAt + 30;
  const huhAt = t('huh') ?? partAt + 30;
  const open = interpolate(f, [partAt, partAt + 18], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.cubic) });
  const sp = pop(f, sticksAt, fps, 260, 9);
  const zoom = interpolate(k, [0, scene.to - scene.from], [1.2, 1.08]) + open * 0.04;
  const sh = shake(f, [sticksAt], 14);
  const cam = `translate(${Math.sin(k * 0.05) * -22}px, ${sh}px) rotate(${Math.sin(k * 0.035) * -1.3}deg) scale(${zoom})`;
  const exit = interpolate(f, [scene.to - 7, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });
  return (
    <AbsoluteFill style={{ backgroundColor: '#4A2A14', overflow: 'hidden', transform: `scale(${1 + exit * 0.5})`, transformOrigin: '50% 85%' }}>
      <Room
        f={f}
        cam={cam}
        bright={0.96 + open * 0.08}
        mid={
          <AbsoluteFill style={{ transform: cam, transformOrigin: '50% 60%', zIndex: 4 }}>
            <PoSprite tl={tl} mood={b.po} k={f} style={{ left: 230, top: 900, width: 620, height: 620 }} />
          </AbsoluteFill>
        }
        front={sp > 0 && <Sticks len={700} style={{ left: 70, top: 1425 + (1 - sp) * -260, transform: `rotate(${-6 + (1 - sp) * -30}deg)` }} />}
      />
      {/* question marks drift up with the smoke */}
      {f >= huhAt &&
        [0, 1, 2, 3, 4].map((i) => {
          const p = ((f - huhAt) * 1.2 + i * 17) % 60;
          return (
            <div key={i} style={{ position: 'absolute', left: 250 + i * 140 + Math.sin(f * 0.15 + i * 2) * 40, top: 1080 - p * 9, zIndex: 9, fontFamily: FONT, fontWeight: 900, fontSize: 110 + (i % 2) * 40, color: '#FFF6E0', WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill', opacity: Math.sin((p / 60) * Math.PI), transform: `rotate(${Math.sin(f * 0.1 + i) * 18}deg)` }}>?</div>
          );
        })}
      {/* the smoke bank across the booth splits left and right */}
      <AbsoluteFill style={{ zIndex: 21, pointerEvents: 'none' }}>
        {Array.from({ length: 12 }, (_, i) => {
          const side = i % 2 ? 1 : -1;
          const row = Math.floor(i / 2);
          const x0 = 540 + side * (150 + (row % 3) * 60);
          return <Puff key={i} i={i} x={x0 + side * open * 760 + Math.sin(k * 0.08 + i) * 30} y={640 + (row % 3) * 150 + Math.floor(row / 3) * 40 + Math.cos(k * 0.07 + i) * 24} w={760} rot={k * 0.7 * side + i * 60} op={0.92 - open * 0.25} />;
        })}
      </AbsoluteFill>
      <JpParts parts={scene.props.parts} kana={scene.props.kana} ja={b.ja} f={f} fps={fps} size={128} top={610} breakAfter={1} />
      <Embers f={f} n={10} op={0.6} />
      <Glow f={f} heat={0.9} />
      <Vignette />
      <WalletTag value={scene.props.wallet ?? 580} f={f} fps={fps} at={scene.from} />
      <Cap scene={scene} f={f} fps={fps} />
      <SmokeWipe p={wipeP(f, scene.from, scene.to, true, false)} f={f} />
    </AbsoluteFill>
  );
};

// ════════════════════════ 4. sy06_fire — "today is my treat": the coals flare and おごり burns ════════════════════════
const Fire: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const b = scene.beats[0];
  const t = (n: string) => cue(scene, n);
  const meanAt = t('meaning') ?? scene.from + 30;
  const billAt = t('bill') ?? meanAt + 60;
  const fireAt = t('fire') ?? billAt + 40;
  const dive = interpolate(f, [fireAt, fireAt + 10], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.cubic) });
  const warm = pop(f, meanAt, fps, 120, 14);
  const zoom = interpolate(k, [0, 12], [1.5, 1.1], { ...CLAMP, easing: OUT3 }) + warm * 0.05 + dive * 1.3;
  const sh = shake(f, [meanAt], 12);
  const cam = `translate(${Math.sin(k * 0.05) * 18 + sh}px, ${-dive * 900}px) scale(${zoom})`;
  const bk = f - billAt;
  const shut = pop(f, billAt + 10, fps, 240, 10);
  const word = scene.props.word as string;
  const ja = b.ja;
  const fk = Math.max(0, f - fireAt);
  const out = interpolate(f, [scene.to - 8, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.quad) });
  return (
    <AbsoluteFill style={{ backgroundColor: '#4A2A14', overflow: 'hidden' }}>
      {dive < 1 && (
        <AbsoluteFill style={{ opacity: 1 - interpolate(dive, [0.6, 1], [0, 1], CLAMP) }}>
          <Room
            f={f}
            cam={cam}
            bright={0.9 + warm * 0.16}
            grillTop={1570 - dive * 500}
            mid={
              <AbsoluteFill style={{ transform: cam, transformOrigin: '50% 60%', zIndex: 4 }}>
                <PoSprite tl={tl} mood={b.po} k={f} style={{ left: 230, top: 900, width: 620, height: 620, transform: `translateY(${-Math.abs(Math.sin(Math.max(0, f - meanAt) * 0.4)) * 30 * Math.exp(-Math.max(0, f - meanAt) / 14)}px)` }} />
                {/* the wallet snaps shut, relieved */}
                {bk >= 0 && <Img src={A('wallet-open')} style={{ position: 'absolute', left: 110, top: 1235, width: 300, transformOrigin: '0 50%', transform: `rotate(-8deg) scale(${1 - shut * 0.5}, ${1 + shut * 0.12})`, filter: 'drop-shadow(0 8px 6px rgba(30,16,8,0.5))' }} />}
              </AbsoluteFill>
            }
          />
          {/* the bill flies off to the friend's side */}
          {bk >= 0 && bk < 26 && <Img src={A('receipt')} style={{ position: 'absolute', left: 430 + bk * 34, top: 1120 - bk * 22 + bk * bk * 0.9, width: 130, zIndex: 15, transform: `rotate(${bk * 21}deg)`, filter: 'drop-shadow(0 8px 6px rgba(30,16,8,0.4))' }} />}
          <Sticker text="phù~" f={f} fps={fps} at={billAt + 12} x={250} y={1140} size={80} rot={-12} life={Math.max(14, fireAt - billAt - 12)} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', zIndex: 24, opacity: 1 - dive }}>
            <span style={jpStyle(92)}>{scene.props.sentence}</span>
          </div>
          <Meaning text={scene.props.meaning} f={f} fps={fps} at={meanAt} top={770} size={104} />
          <Glow f={f} heat={0.7 + warm * 0.6} />
        </AbsoluteFill>
      )}
      {/* inside the grill: the word burns on the coals */}
      {dive > 0 && (
        <AbsoluteFill style={{ opacity: interpolate(dive, [0.3, 1], [0, 1], CLAMP), filter: `brightness(${0.95 + 0.12 * flick(f * 1.3) + 0.5 * Math.exp(-fk / 8)})` }}>
          <Img src={B('bg-coals')} style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${1.5 - 0.25 * Math.min(1, fk / 60)}) rotate(${-6 + fk * 0.12}deg)` }} />
          {[0, 1, 2].map((i) => (
            <Img key={i} src={A('flame')} style={{ position: 'absolute', left: -60 + i * 330, top: 560 - (i === 1 ? 70 : 0), width: 540, height: 720, transformOrigin: '50% 100%', opacity: 0.92, transform: `scale(${i % 2 ? -1 : 1}, ${Math.min(1, fk / 6) * (0.9 + 0.16 * Math.sin(f * 0.8 + i * 2))}) skewX(${Math.sin(f * 0.5 + i) * 5}deg)` }} />
          ))}
          <div style={{ position: 'absolute', left: 0, right: 0, top: 800, display: 'flex', justifyContent: 'center', gap: 10, zIndex: 5 }}>
            {[...word].map((c, i) => {
              const at = ja ? Math.round(ja.from + ((ja.to - ja.from) * i) / word.length) : fireAt + 8 + i * 5;
              const p = pop(f, Math.min(at, fireAt + 10 + i * 5), fps, 280, 10);
              const lit = f >= at;
              return (
                <span key={i} style={{ display: 'inline-block', fontFamily: JP_SANS, fontWeight: 900, fontSize: 270, lineHeight: 1.1, color: lit ? '#FFF7C8' : '#FFD08A', WebkitTextStroke: `26px ${lit ? '#B3260A' : '#5A1E08'}`, paintOrder: 'stroke fill', textShadow: `0 0 ${30 + 20 * flick(f * 2 + i)}px #FFB020, 0 0 80px #FF5A00`, opacity: p > 0 ? 1 : 0, transform: `translateY(${(1 - p) * 160 + Math.sin(f * 0.25 + i) * 6}px) scale(${interpolate(p, [0, 1], [0.5, 1]) * (lit ? 1.04 : 1)})` }}>{c}</span>
              );
            })}
          </div>
          <Sticker text={scene.props.kanji} jp f={f} fps={fps} at={fireAt + 12} x={540} y={740} size={76} rot={-4} color={YELLOW} />
          <Meaning text={`= ${scene.props.gloss}`} f={f} fps={fps} at={fireAt + 16} top={1140} size={120} />
          <Embers f={f} n={22} y0={1900} />
          <PoSprite tl={tl} mood={b.po} k={f} style={{ left: 30, top: 1260 + (1 - pop(f, fireAt + 8, fps, 200, 12)) * 700, width: 460, height: 460, zIndex: 6 }} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ zIndex: 26, pointerEvents: 'none', backgroundColor: '#FFB060', mixBlendMode: 'screen', opacity: 0.7 * Math.sin(Math.min(1, dive) * Math.PI) }} />
      <Vignette />
      <WalletTag value={scene.props.wallet ?? 580} f={f} fps={fps} at={scene.from} />
      <Cap scene={scene} f={f} fps={fps} />
      <MeatWipe p={out} />
    </AbsoluteFill>
  );
};

// ════════════════════════ 5. sy06_feast — three plates, two bowls, one ice cream; the wallet does not move ════════════════════════
const Feast: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const b = scene.beats[0];
  const t = (n: string) => cue(scene, n);
  const platesAt = t('plates') ?? scene.from + 30;
  const riceAt = t('rice') ?? platesAt + 40;
  const iceAt = t('ice') ?? riceAt + 40;
  const stillAt = t('still') ?? iceAt + 40;
  const zoom = interpolate(k, [0, scene.to - scene.from], [1.06, 1.16]);
  const sh = shake(f, [platesAt, platesAt + 5, platesAt + 10, riceAt, riceAt + 6, iceAt], 16);
  // the camera has tilted down to the table: the painted room rides 300px higher
  const cam = `translate(${Math.sin(k * 0.06) * 20 + sh}px, ${-300 + sh * 0.5}px) rotate(${Math.sin(k * 0.045) * 1.5}deg) scale(${zoom})`;
  const slam = (at: number, i: number) => {
    const d = f - at;
    return d < -5 || d > 9 ? 0 : d < 0 ? interpolate(d, [-5, 0], [0, 1]) : interpolate(d, [3, 9], [1, 0], CLAMP);
  };
  const land = (at: number) => pop(f, at, fps, 240, 11);
  const plates: [number, number, number, number][] = [
    [40, 1150, -1, 0],
    [700, 1170, 1, 0],
    [370, 1330, 0, 1],
  ];
  const still = pop(f, stillAt, fps, 200, 9);
  return (
    <AbsoluteFill style={{ backgroundColor: '#4A2A14', overflow: 'hidden' }}>
      <Room
        f={f}
        cam={cam}
        grillTop={1700}
        mid={
          <AbsoluteFill style={{ transform: cam, transformOrigin: '50% 60%', zIndex: 4 }}>
            <PoSprite tl={tl} mood={b.po} k={f} style={{ left: 230, top: 880, width: 620, height: 620 }} />
          </AbsoluteFill>
        }
        front={
          <>
            {/* the table continues under the tilted camera: the same painted table, mirrored */}
            <Img src={B('bg-room')} style={{ position: 'absolute', left: -60, top: 140, width: 1200, height: 2133, clipPath: 'inset(1680px 0 0 0)' }} />
            {plates.map(([x, y, dx, dy], i) => {
              const p = land(platesAt + i * 5);
              return p > 0 ? <Img key={i} src={A('plate')} style={{ position: 'absolute', left: x + dx * (1 - p) * 700, top: y + dy * (1 - p) * 700, width: 340, transform: `rotate(${(1 - p) * 40 * (dx || 1) + i * 5 - 5}deg)`, filter: 'drop-shadow(0 12px 8px rgba(30,16,8,0.5))' }} /> : null;
            })}
            {[0, 1].map((i) => {
              const p = land(riceAt + i * 6);
              return p > 0 ? <Img key={i} src={A('rice')} style={{ position: 'absolute', left: i ? 600 : 210, top: 1010 - (1 - p) * 900, width: 250, transform: `rotate(${i ? 5 : -5}deg) scale(${1 + (1 - p) * 0.4})`, filter: 'drop-shadow(0 12px 8px rgba(30,16,8,0.5))' }} /> : null;
            })}
            {land(iceAt) > 0 && <Img src={A('icecream')} style={{ position: 'absolute', left: 455, top: 760 + (1 - land(iceAt)) * -700, width: 170, transform: `rotate(${12 + Math.sin(f * 0.2) * 5}deg)`, transformOrigin: '50% 100%', filter: 'drop-shadow(0 10px 8px rgba(30,16,8,0.5))' }} />}
          </>
        }
      />
      <Sticker text="×3" f={f} fps={fps} at={platesAt + 10} x={170} y={1130} size={110} color={YELLOW} rot={-10} />
      <Sticker text="×2" f={f} fps={fps} at={riceAt + 6} x={870} y={1040} size={110} color={YELLOW} rot={8} />
      <Sticker text="×1" f={f} fps={fps} at={iceAt + 3} x={700} y={800} size={110} color={YELLOW} rot={10} />
      <Embers f={f} n={12} />
      <Glow f={f} heat={1.1} />
      <Vignette />
      {/* each order slaps a slice of meat onto the lens for a blink */}
      <MeatWipe p={Math.max(slam(platesAt, 0), slam(iceAt, 2))} cooked={f > riceAt} dir={-1} />
      <MeatWipe p={slam(riceAt, 1)} cooked={false} />
      <div style={{ position: 'absolute', left: 0, top: 0, zIndex: 61, transformOrigin: '56px 172px', transform: `scale(${1 + still * 0.45})` }}>
        <WalletTag value={scene.props.wallet ?? 580} f={f} fps={fps} at={scene.from} />
      </div>
      {f >= stillAt && (
        <AbsoluteFill style={{ zIndex: 62 }}>
          <SparkleField f={f} at={stillAt} points={[[60, 160, 70], [470, 150, 86], [500, 300, 60], [40, 330, 54]]} color={YELLOW} />
        </AbsoluteFill>
      )}
      <Cap scene={scene} f={f} fps={fps} bottom={still > 0 ? 640 : 590} />
      <MeatWipe p={interpolate(f, [scene.from, scene.from + 9], [1, 0], CLAMP)} />
      <SmokeWipe p={wipeP(f, scene.from, scene.to, false, true)} f={f} />
    </AbsoluteFill>
  );
};

// ════════════════════════ 6. sy06_thanks — empty grill, last wisp of smoke, ごちそうさまでした ════════════════════════
const Thanks: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const b = scene.beats[0];
  const wispAt = cue(scene, 'wisp') ?? scene.from + 40;
  const meanAt = cue(scene, 'meaning');
  const zoom = interpolate(k, [0, scene.to - scene.from], [1.22, 1.08]);
  const cam = `translate(${Math.sin(k * 0.04) * 20}px, ${shake(f, [meanAt], 10)}px) rotate(${Math.sin(k * 0.03) * 1.2}deg) scale(${zoom})`;
  const w = interpolate(f, [wispAt, wispAt + 20], [0, 1], CLAMP);
  return (
    <AbsoluteFill style={{ backgroundColor: '#4A2A14', overflow: 'hidden' }}>
      <Room
        f={f}
        cam={cam}
        bright={0.86}
        mid={
          <AbsoluteFill style={{ transform: cam, transformOrigin: '50% 60%', zIndex: 4 }}>
            <PoSprite tl={tl} mood={b.po} k={f} style={{ left: 220, top: 840, width: 640, height: 640 }} />
          </AbsoluteFill>
        }
        front={
          <>
            <Img src={A('plate-empty')} style={{ position: 'absolute', left: 70, top: 1440, width: 300, height: 130, objectFit: 'fill', filter: 'drop-shadow(0 10px 6px rgba(30,16,8,0.5))' }} />
            <Img src={A('plate-empty')} style={{ position: 'absolute', left: 660, top: 1455, width: 280, height: 120, objectFit: 'fill', filter: 'drop-shadow(0 10px 6px rgba(30,16,8,0.5))' }} />
          </>
        }
      />
      {/* the last thin smoke rises from the cooling coals and carries the sentence */}
      <AbsoluteFill style={{ zIndex: 20, pointerEvents: 'none' }}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const p = (k * 0.9 + i * 30) % 180;
          return <Puff key={i} i={[4, 5, 7, 0, 6, 1][i]} x={540 + Math.sin(k * 0.05 + i * 1.7) * (120 + p)} y={1650 - p * 8} w={420 + p * 3} rot={Math.sin(k * 0.04 + i) * 20} op={0.6 * Math.sin((p / 180) * Math.PI)} />;
        })}
      </AbsoluteFill>
      <JpParts parts={scene.props.parts} ja={b.ja} f={f} fps={fps} size={132} top={610} breakAfter={0} float />
      <Meaning text={scene.props.meaning} f={f} fps={fps} at={meanAt} top={930} size={96} />
      <Embers f={f} n={6} op={0.4 + w * 0.2} />
      <Glow f={f} heat={0.45} />
      <Vignette />
      <WalletTag value={scene.props.wallet ?? 580} f={f} fps={fps} at={scene.from} />
      <Cap scene={scene} f={f} fps={fps} />
      <SmokeWipe p={wipeP(f, scene.from, scene.to, true, false)} f={f} />
    </AbsoluteFill>
  );
};

type BillRow = { jp: string; yen: number };

// ════════════════════════ 7. sy06_pat — "next time it's on you": the pat, the frozen cat, the bill that reaches the floor ════════════════════════
const Pat: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const [b1, b2] = scene.beats;
  const t = (n: string) => cue(scene, n);
  const patAt = t('pat') ?? scene.from + 20;
  const meanAt = t('meaning');
  const billAt = t('bill') ?? (meanAt ?? patAt + 90) + 12;
  const stampAt = t('stamp') ?? b2.from + 20;
  const second = f >= b2.from;
  const rows = (scene.props.bill ?? []) as BillRow[];
  const total = rows.reduce((n, r) => n + r.yen, 0);
  const pk = f - patAt;
  const reach = interpolate(f, [patAt - 8, patAt], [0, 1], { ...CLAMP, easing: OUT3 });
  const leave = interpolate(f, [b2.from - 4, b2.from + 8], [0, 1], CLAMP);
  const tap = pk >= 0 ? Math.abs(Math.sin(Math.min(pk, 12) * (Math.PI / 6))) : 0; // two taps
  const frozen = pk >= 0 && !second;
  const tremble = frozen ? Math.sin(f * 2.3) * 5 : 0;
  const zoom = interpolate(k, [0, scene.to - scene.from], [1.1, 1.2]) + (second ? 0 : 0.03 * Math.min(1, Math.max(0, pk) / 30));
  const sh = shake(f, [patAt, patAt + 6], 12) + shake(f, [meanAt], 26) + shake(f, [stampAt], 30);
  const cam = `translate(${Math.sin(k * 0.04) * 16 + sh}px, ${sh * 0.5}px) rotate(${Math.sin(k * 0.03) * 1.1}deg) scale(${zoom})`;
  // the bill unrolls down to the floor
  const un = interpolate(f, [billAt, billAt + 22], [0, 1], { ...CLAMP, easing: Easing.out(Easing.quad) });
  const RW = 330;
  const RH = (RW * 1387) / 403;
  const sway = Math.sin(f * 0.09) * 1.6 + (f >= billAt ? Math.sin((f - billAt) * 0.4) * 5 * Math.exp(-(f - billAt) / 20) : 0);
  const st = pop(f, stampAt, fps, 320, 11);
  const jpHide = 1 - interpolate(f, [b2.from - 3, b2.from + 5], [0, 1], CLAMP);
  return (
    <AbsoluteFill style={{ backgroundColor: '#4A2A14', overflow: 'hidden' }}>
      <Room
        f={f}
        cam={cam}
        bright={frozen ? 0.9 : 1}
        mid={
          <AbsoluteFill style={{ transform: cam, transformOrigin: '50% 60%', zIndex: 4 }}>
            <PoSprite
              tl={tl}
              mood={second ? b2.po : b1.po}
              k={frozen ? patAt : f}
              style={{ left: 380 + tremble, top: 965 + tap * 16, width: 620, height: 620, transform: `scale(${1 + tap * 0.04}, ${1 - tap * 0.06})`, filter: frozen ? 'saturate(0.45) brightness(1.08) hue-rotate(-12deg)' : undefined }}
            />
            {/* the friend's hand on Pô's shoulder */}
            {reach > 0 && leave < 1 && (
              <Img src={A('hand-pat')} style={{ position: 'absolute', left: 560 + (1 - reach) * 560 + leave * 660, top: 650 - (1 - reach) * 460 - leave * 540 + tap * 34, width: 400, transformOrigin: '50% 100%', transform: 'rotate(38deg)', filter: 'drop-shadow(0 12px 8px rgba(30,16,8,0.45))' }} />
            )}
          </AbsoluteFill>
        }
      />
      {/* today's bill */}
      {un > 0 && (
        <div style={{ position: 'absolute', left: 36, top: 1045, width: RW, height: RH * un, overflow: 'hidden', zIndex: 15, transformOrigin: '50% 0', transform: `rotate(${sway}deg)`, filter: 'drop-shadow(0 10px 8px rgba(30,16,8,0.5))' }}>
          <Img src={A('receipt')} style={{ position: 'absolute', left: 0, top: 0, width: RW, height: RH }} />
          <div style={{ position: 'absolute', left: 34, right: 34, top: 60, fontFamily: JP_SANS, fontWeight: 800, color: INK }}>
            <div style={{ textAlign: 'center', fontSize: 40, letterSpacing: 6, borderBottom: `4px dashed ${INK}`, paddingBottom: 8, marginBottom: 14 }}>お会計</div>
            {rows.map((r, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 28, lineHeight: 1.6 }}>
                <span>{r.jp}</span>
                <span style={{ fontFamily: FONT }}>{yen(r.yen)}</span>
              </div>
            ))}
            <div style={{ borderTop: `4px dashed ${INK}`, marginTop: 16, paddingTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: 38, color: RED }}>
              <span>合計</span>
              <span style={{ fontFamily: FONT, fontSize: 50, fontWeight: 800 }}>{yen(total)}</span>
            </div>
          </div>
        </div>
      )}
      {frozen && <Sticker text="カチーン" jp f={f} fps={fps} at={patAt + 8} x={230} y={1180} size={92} color="#BFE4FF" rot={6} life={Math.max(20, (b1.ja?.from ?? patAt + 40) - patAt)} />}
      <JpParts parts={scene.props.parts} kana={scene.props.kana} ja={b1.ja} f={f} fps={fps} size={108} top={590} breakAfter={1} hide={jpHide} />
      {!second && <Meaning text={scene.props.meaning} f={f} fps={fps} at={meanAt} top={948} size={64} />}
      {/* SURVIVED stamp */}
      {st > 0 && (
        <div style={{ position: 'absolute', left: 540, top: 760, zIndex: 27, transform: `translate(-50%,-50%) rotate(-7deg) scale(${interpolate(st, [0, 1], [3, 1])})`, opacity: interpolate(st, [0, 0.3], [0, 1], CLAMP), border: `14px solid ${GREEN}`, borderRadius: 30, padding: '10px 44px 4px', backgroundColor: 'rgba(255,253,247,0.95)', boxShadow: `0 12px 0 rgba(30,16,8,0.55)`, textAlign: 'center', fontFamily: HAND, fontWeight: 700, color: GREEN, whiteSpace: 'nowrap', lineHeight: 1.15 }}>
          <div style={{ fontSize: 112 }}>SỐNG SÓT ✓</div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 150, color: INK }}>{yen(scene.props.wallet ?? 580)}</div>
        </div>
      )}
      <AbsoluteFill style={{ zIndex: 28, pointerEvents: 'none' }}>
        <ConfettiBurst f={f} at={stampAt + 2} cx={540} cy={760} count={34} />
      </AbsoluteFill>
      <Embers f={f} n={8} op={0.5} />
      <Glow f={f} heat={0.6} />
      <Vignette />
      <div style={{ position: 'absolute', left: 0, top: 0, zIndex: 30, transform: `translateX(${frozen ? Math.sin(f * 2.6) * 7 : 0}px) rotate(${frozen ? Math.sin(f * 1.9) * 1.5 : 0}deg)`, transformOrigin: '200px 200px' }}>
        <WalletTag value={scene.props.wallet ?? 580} f={f} fps={fps} at={scene.from} />
      </div>
      <Cap scene={scene} f={f} fps={fps} />
      <SmokeWipe p={wipeP(f, scene.from, scene.to, true, false)} f={f} />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = {
  sy06_hook: Hook,
  sy06_water: Water,
  sy06_curtain: Curtain,
  sy06_fire: Fire,
  sy06_feast: Feast,
  sy06_thanks: Thanks,
  sy06_pat: Pat,
};
