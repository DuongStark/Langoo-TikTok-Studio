// Sets of episode sy02-anzan (series po-va-3000-yen). Register every set of this episode in SETS below; do not edit hooks.tsx.
// Story: Pô reads the poster 暗算大会 as "ám toán" (assassin contest); it is a mental-arithmetic contest.
// Three materials in a row: a market noticeboard of layered paper → black-and-white negative "assassin film"
// with throwing stars → the stars break into a sum and the numbers move onto an LED board.
// All scenery and props are painted gouache art (public/episodes/sy02-anzan/art, made with Codex image gen,
// keyed by episodes/sy02-anzan/key_art.py). Code only moves them: camera, parallax, light, physics, text.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from 'remotion';
import { CLAMP, Caption, Headline, PoSprite, SetProps, beatAt, cue, outlined, shake } from '../kit';
import { BLUE, FONT, GREEN, HAND, INK, JP_SANS, JP_SERIF, PAPER, Pill, RED, YELLOW, pop } from '../ui';
import { WalletTag, yen } from '../wallet';

const ID = 'sy02-anzan';
const ART = (name: string) => staticFile(`episodes/${ID}/art/t/${name}.png`);
const BG = (name: string) => staticFile(`episodes/${ID}/art/bg-${name}.png`);
const seed = (i: number, k = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const io = (f: number, a: number, b: number) => interpolate(f, [a, Math.max(a + 1, b)], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.cubic) });
const out = (f: number, a: number, b: number) => interpolate(f, [a, Math.max(a + 1, b)], [0, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
const NEG = 'invert(1) grayscale(1) contrast(1.25)';

/** The long noticeboard wall: the painted tile repeated sideways (every other one mirrored, so the seams match). `x` = camera travel in px. */
const Wall: React.FC<{ x: number; h?: number; top?: number; filter?: string }> = ({ x, h = 2300, top = -190, filter }) => {
  const w = Math.round((h * 1024) / 1536);
  const period = 2 * w;
  const off = ((x % period) + period) % period;
  return (
    <div style={{ position: 'absolute', left: -off, top, height: h, width: period * 2, display: 'flex', filter }}>
      {[0, 1, 2, 3].map((i) => (
        <Img key={i} src={BG('wall')} style={{ width: w, height: h, flex: 'none', transform: i % 2 ? 'scaleX(-1)' : undefined }} />
      ))}
    </div>
  );
};

/** Painted background at a chosen width (the art is 2:3, the frame 9:16); a mirrored copy continues it under the bottom edge. */
const Bg: React.FC<{ name: string; w?: number; x?: number; y?: number; filter?: string }> = ({ name, w = 1280, x = -100, y = 0, filter }) => {
  const h = w * 1.5;
  return (
    <>
      <Img src={BG(name)} style={{ position: 'absolute', left: x, top: y, width: w, height: h, filter }} />
      <Img src={BG(name)} style={{ position: 'absolute', left: x, top: y + h - 1, width: w, height: h, transform: 'scaleY(-1)', filter }} />
    </>
  );
};

const POSTER_H = 1000 / 910; // height / width of the painted paper
const KANJI_C = 0.445; // centre of the two big kanji, as a share of the poster height
/** The contest poster: painted paper, text drawn here. 暗算 huge, 大会 under it, the prize on top. */
const Poster: React.FC<{ w: number; jp: string; prize: string; style?: React.CSSProperties; rest?: number; glow?: number }> = ({ w, jp, prize, style, rest = 1, glow = 0 }) => {
  const h = w * POSTER_H;
  return (
    <div style={{ position: 'absolute', width: w, height: h, ...style }}>
      <Img src={ART('poster')} style={{ position: 'absolute', inset: 0, width: w, height: h, filter: 'drop-shadow(0 10px 8px rgba(30,16,8,0.45))' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: h * 0.15, textAlign: 'center', fontFamily: JP_SANS, fontWeight: 900, fontSize: w * 0.105, lineHeight: 1, color: RED, opacity: rest, whiteSpace: 'nowrap' }}>{prize}</div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: h * 0.29,
          textAlign: 'center',
          fontFamily: JP_SERIF,
          fontWeight: 900,
          fontSize: w * 0.34,
          lineHeight: 1,
          color: INK,
          whiteSpace: 'nowrap',
          textShadow: glow > 0 ? `0 0 ${w * 0.05 * glow}px rgba(255,170,60,${0.9 * glow})` : undefined,
        }}
      >
        {jp.slice(0, 2)}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: h * 0.63, textAlign: 'center', fontFamily: JP_SERIF, fontWeight: 900, fontSize: w * 0.19, lineHeight: 1, color: INK, opacity: rest, whiteSpace: 'nowrap', letterSpacing: w * 0.04 }}>{jp.slice(2)}</div>
    </div>
  );
};

const Star: React.FC<{ x: number; y: number; size: number; rot: number; opacity?: number }> = ({ x, y, size, rot, opacity = 1 }) => (
  <Img src={ART('shuriken')} style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, transform: `rotate(${rot}deg)`, opacity }} />
);

/** Series pill on the right; the wallet tag owns the left corner from scene two on. */
const Tags: React.FC<{ tl: SetProps['tl']; f: number; fps: number; from: number; value: number; hit?: number; red?: boolean }> = ({ tl, f, fps, from, value, hit, red }) => (
  <>
    <WalletTag value={value} f={f} fps={fps} at={from + 3} hit={hit} style={red ? { color: RED } : undefined} />
    <div style={{ position: 'absolute', top: 176, right: 56, zIndex: 30 }}>
      <Pill bg={PAPER} color={BLUE} size={29} style={{ padding: '4px 20px 0' }}>
        {tl.tag} · 2/6
      </Pill>
    </div>
  </>
);

const Cap: React.FC<{ scene: SetProps['scene']; f: number; fps: number; bottom?: number }> = ({ scene, f, fps, bottom = 1175 }) => (
  <AbsoluteFill style={{ zIndex: 28, pointerEvents: 'none' }}>
    <Caption beat={beatAt(scene, f)} f={f} fps={fps} bottom={bottom} />
  </AbsoluteFill>
);

const Vignette: React.FC<{ a?: number; tint?: string }> = ({ a = 0.38, tint = 'rgba(255,190,120,0.08)' }) => (
  <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 17, background: `radial-gradient(circle at 50% 45%, transparent 55%, rgba(30,16,8,${a}) 100%), linear-gradient(${tint}, ${tint})` }} />
);

// ════════════════════════ 1. sy02_wall — the hook: walking along the noticeboard, the poster slaps in, the world turns negative ════════════════════════
export const SyWall: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const t = (name: string) => cue(scene, name);
  const darkAt = t('dark') ?? scene.from + 36;
  const s2 = t('star2') ?? darkAt + 6;
  const s3 = t('star3') ?? darkAt + 12;
  const thunkAt = Math.max(t('thunk') ?? s3 + 10, s3 + 6);
  const dk = f - darkAt;
  const dark = dk >= 0;
  const { jp, prize } = scene.props.poster as { jp: string; prize: string };

  // the camera never rests: it tracks along the wall, breathing in and out, and punches in when the world flips
  const scroll = 240 + k * 22;
  const zoom = 1.1 + 0.04 * Math.sin(k * 0.13) + (dark ? 0.12 * Math.exp(-dk / 5) : 0);
  const rot = -2.5 + 2.2 * Math.sin(k * 0.1 + 0.6);
  const sx = shake(f, [scene.from, thunkAt], 16) + shake(f, [darkAt], 34);

  // the poster is slapped on in the first frames (already readable at frame 0), then drifts against the wall
  const slap = out(k, 0, 7);
  const pw = 590;
  const px = lerp(396, 452, slap) + k * 1.5 + shake(f, [thunkAt], 10);
  const py = 668 + Math.sin(k * 0.17) * 12;
  const prot = 13 - 9 * slap + 3 * Math.sin(k * 0.12);

  const flying = [darkAt + 1, s2].map((st, i) => {
    const p = (f - st) / 11;
    return { p, x: lerp(1280, -320, p), y: lerp(-180 + i * 520, 860 + i * 560, p), size: 430 - i * 50 };
  });
  const p3 = out(f, s3, thunkAt);
  const stuck = f >= thunkAt;
  const wob = stuck ? Math.sin((f - thunkAt) * 1.9) * 16 * Math.exp(-(f - thunkAt) / 7) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#1A1208', overflow: 'hidden' }}>
      <AbsoluteFill style={{ filter: dark ? NEG : undefined }}>
        <AbsoluteFill style={{ transform: `translate(${sx}px, ${sx * 0.4}px) rotate(${rot}deg) scale(${zoom})`, transformOrigin: '50% 50%' }}>
          <Wall x={scroll} />
          {/* awning shadows sliding over the wall as Pô walks under them */}
          <div
            style={{
              position: 'absolute',
              inset: -200,
              backgroundImage: 'repeating-linear-gradient(104deg, rgba(48,24,10,0.34) 0px, rgba(48,24,10,0.34) 210px, rgba(48,24,10,0) 250px, rgba(48,24,10,0) 440px, rgba(48,24,10,0.34) 480px)',
              backgroundPosition: `${-scroll * 1.3}px 0px`,
            }}
          />
          {/* loose flyers blown the other way */}
          {[0, 1, 2, 3].map((i) => {
            const x = -420 + ((k * 40 + i * 530 + 300) % 2000);
            const s = 210 + seed(i, 3) * 110;
            return (
              <Img
                key={i}
                src={ART('poster')}
                style={{ position: 'absolute', left: x, top: 220 + i * 370 + Math.sin(k * 0.2 + i * 2) * 70, width: s, height: s * POSTER_H, transform: `rotate(${k * (5 + i * 2) + i * 70}deg)`, filter: 'drop-shadow(0 8px 6px rgba(30,16,8,0.4))' }}
              />
            );
          })}
          {dark && <div style={{ position: 'absolute', inset: -300, backgroundColor: 'rgba(255,255,255,0.4)' }} />}
          <Poster w={pw} jp={jp} prize={prize} style={{ left: px, top: py, transformOrigin: '50% 50%', transform: `rotate(${prot}deg) scale(${1.24 - 0.24 * slap})` }} />
        </AbsoluteFill>
      </AbsoluteFill>
      {/* throwing stars: bright steel against the negative */}
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sx * 0.4}px) rotate(${rot}deg) scale(${zoom})`, transformOrigin: '50% 50%', filter: 'grayscale(1) brightness(2.3) contrast(1.2) drop-shadow(0 0 10px rgba(0,0,0,0.9))' }}>
          {flying.map((s, i) =>
            s.p < 0 || s.p > 1.2 ? null : (
              <React.Fragment key={i}>
                <Star x={lerp(1280, -320, s.p - 0.14)} y={s.y - 150} size={s.size} rot={f * 43} opacity={0.25} />
                <Star x={lerp(1280, -320, s.p - 0.07)} y={s.y - 75} size={s.size} rot={f * 43 + 20} opacity={0.5} />
                <Star x={s.x} y={s.y} size={s.size} rot={f * 43 + 40} />
              </React.Fragment>
            ),
          )}
          {f >= s3 && <Star x={lerp(1320, px + pw * 0.8, p3)} y={lerp(120, py + 120, p3)} size={lerp(460, 300, p3)} rot={stuck ? 24 + wob : f * 43} />}
      </AbsoluteFill>
      <PoSprite
        tl={tl}
        mood={dark ? 'panic' : 'stare'}
        k={f}
        style={{
          left: dark ? 20 : 0,
          top: 1090,
          width: 640,
          height: 640,
          zIndex: 10,
          transformOrigin: '50% 100%',
          transform: dark ? `translateX(${shake(f, [darkAt, thunkAt], 22)}px) scale(${0.84 + 0.1 * Math.exp(-dk / 4)})` : `translateY(${-Math.abs(Math.sin(k * 0.42)) * 16}px) rotate(${Math.sin(k * 0.42) * 2.5}deg)`,
          filter: dark ? 'grayscale(1) contrast(1.15) drop-shadow(0 0 16px rgba(255,255,255,0.9))' : 'drop-shadow(0 12px 0 rgba(48,28,18,0.25))',
        }}
      />
      <AbsoluteFill style={{ zIndex: 20 }}>
        <Headline scene={scene} f={f} fps={fps} top={196} size={196} accent={dark ? '#FF5A4A' : YELLOW} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ════════════════════════ 2. sy02_torch — night market, a torch beam reads the poster piece by piece ════════════════════════
export const SyTorch: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const t = (name: string) => cue(scene, name);
  const prizeAt = t('prize') ?? scene.from + 60;
  const kanjiAt = t('kanji') ?? prizeAt + 40;
  const hanAt = t('han') ?? kanjiAt + 30;
  const ninjaAt = t('ninja') ?? hanAt + 40;
  const { jp, prize, han } = scene.props.poster as { jp: string; prize: string; han: string };
  const pw = 600;
  const ph = pw * POSTER_H;
  const pl = 240;
  const pt = 252;
  const p0 = io(f, scene.from + 2, scene.from + 22); // the beam climbs from Pô to the poster, then searches it
  const p1 = io(f, prizeAt - 12, prizeAt + 2);
  const p2 = io(f, kanjiAt - 8, kanjiAt + 5);
  const p3 = io(f, ninjaAt - 4, ninjaAt + 12);
  const nk = f - ninjaAt;
  const beat = nk >= 0 ? Math.pow(Math.max(0, Math.sin(nk * 0.42)), 6) : 0; // calm heartbeat pulse
  const lx = lerp(330, 540, p0) + Math.sin(k * 0.13) * 230 * p0 * (1 - p1) + Math.sin(k * 0.23) * 14;
  const ly = lerp(lerp(lerp(lerp(1300, pt + ph * 0.8, p0) + Math.sin(k * 0.21) * 90 * p0 * (1 - p1), pt + ph * 0.2, p1), pt + ph * KANJI_C, p2), 720, p3) + Math.cos(k * 0.19) * 10;
  const lr = lerp(lerp(lerp(230, 250, p1), 300, p2), 640, p3) * (1 + beat * 0.04);
  const zoom = 1.04 + k * 0.0006 + beat * 0.012;
  const hanP = pop(f, hanAt, fps, 260, 11);
  const grow = out(f, ninjaAt, ninjaAt + 16);

  return (
    <AbsoluteFill style={{ backgroundColor: '#070A1C', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${Math.sin(k * 0.05) * 10}px, 0) scale(${zoom})`, transformOrigin: `${lx}px ${ly}px` }}>
        <Wall x={1400 + k * 1.4} filter="saturate(0.8) brightness(0.9)" />
        {/* shoppers' shadows on the wall stretch into ninja */}
        {[0, 1, 2].map((i) => {
          const flip = i === 1;
          const w = [330, 350, 300][i];
          return (
            <Img
              key={i}
              src={ART('ninja')}
              style={{
                position: 'absolute',
                left: [-80, 810, 20][i] + Math.sin(k * 0.07 + i) * 14,
                top: [300, 380, 1080][i],
                width: w,
                transformOrigin: '50% 100%',
                transform: `scale(${flip ? -1 : 1}, ${lerp(0.55, 1.28 + beat * 0.05, grow)}) skewX(${(flip ? 1 : -1) * lerp(0, 9, grow)}deg)`,
                opacity: 0.74 * out(f, ninjaAt - 6, ninjaAt + 6),
                filter: 'blur(3px)',
              }}
            />
          );
        })}
        <Poster w={pw} jp={jp} prize={prize} style={{ left: pl, top: pt, transform: `rotate(${-2 + Math.sin(k * 0.06) * 0.6}deg)` }} glow={io(f, kanjiAt, kanjiAt + 8) * 0.6} />
        {hanP > 0 && (
          <div
            style={{
              position: 'absolute',
              left: pl + 70,
              top: pt + ph * 0.83,
              width: pw - 140,
              textAlign: 'center',
              transform: `rotate(-5deg) scale(${lerp(1.8, 1, hanP)})`,
            }}
          >
            <span style={{ display: 'inline-block', border: `7px solid ${RED}`, borderRadius: 16, padding: '0 26px', backgroundColor: 'rgba(255,253,247,0.94)', fontFamily: HAND, fontWeight: 700, fontSize: 76, lineHeight: 1.3, color: RED, whiteSpace: 'nowrap' }}>{han}</span>
          </div>
        )}
      </AbsoluteFill>
      {/* darkness with the torch hole; red breathes in with the heartbeat */}
      <AbsoluteFill
        style={{
          zIndex: 8,
          background: `radial-gradient(circle at ${lx}px ${ly}px, rgba(255,226,160,0.10) 0px, rgba(255,214,140,0.05) ${lr * 0.72}px, rgba(${Math.round(8 + 70 * beat * p3)},8,26,${0.9 - 0.12 * p3}) ${lr * 1.12}px)`,
        }}
      />
      {/* the beam from Pô's paw */}
      <AbsoluteFill style={{ zIndex: 9, opacity: 0.16 * (1 - p3 * 0.6) }}>
        <svg width={1080} height={1920}>
          <polygon points={`520,1370 ${lx - lr * 0.7},${ly + lr * 0.5} ${lx + lr * 0.7},${ly + lr * 0.5}`} fill="#FFE9B0" />
        </svg>
      </AbsoluteFill>
      <PoSprite tl={tl} mood={nk >= 0 ? 'panic' : 'nervous'} k={f} style={{ left: 260, top: 1225, width: 540, height: 540, zIndex: 12, transform: `translateX(${shake(f, [ninjaAt], 18)}px)`, filter: 'drop-shadow(0 0 22px rgba(255,220,150,0.45))' }} />
      <Tags tl={tl} f={f} fps={fps} from={scene.from} value={scene.props.wallet ?? 2600} />
      <Cap scene={scene} f={f} fps={fps} bottom={1215} />
    </AbsoluteFill>
  );
};

// ════════════════════════ 3. sy02_fish — the fishmonger points with a mackerel and reads the word ════════════════════════
export const SyFish: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const b = scene.beats[0];
  const pointAt = cue(scene, 'point') ?? scene.from + 20;
  const ja = b.ja ?? { from: scene.to - 40, to: scene.to - 8 };
  const { jp, kana } = scene.props as { jp: string; kana: string[] };
  const pw = 540;
  const ph = pw * POSTER_H;
  const pl = 270;
  const pt = 364;
  const ky = pt + ph * KANJI_C;
  const z = io(f, ja.from - 7, ja.from + 4);
  const enter = out(f, pointAt, pointAt + 9);
  const tap = f >= pointAt + 8 ? Math.max(0, Math.sin((f - pointAt - 8) * 0.55)) * Math.exp(-(f - pointAt - 8) / 26) : 0;
  const gone = io(f, ja.from - 5, ja.from + 6);
  const pk = f - pointAt;
  return (
    <AbsoluteFill style={{ backgroundColor: '#20160E', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transformOrigin: `540px ${ky}px`, transform: `translate(${shake(f, [pointAt + 9], 8)}px, ${lerp(Math.sin(k * 0.06) * 8, 690 - ky, z)}px) scale(${lerp(1.03 + k * 0.0012, 2.25, z)})` }}>
        <Bg name="fish" />
        {/* the bulb sways, its light breathes */}
        <AbsoluteFill style={{ background: `radial-gradient(circle at 110px 330px, rgba(255,214,130,${0.2 + 0.05 * Math.sin(k * 0.3)}) 0px, transparent 560px)` }} />
        <Poster w={pw} jp={jp + '大会'} prize="賞金 5,000円" rest={1 - z} glow={z} style={{ left: pl, top: pt, transformOrigin: '50% 0', transform: `rotate(${-1.5 + tap * 3.2}deg)` }} />
        <Img
          src={ART('fish-hand')}
          style={{
            position: 'absolute',
            left: lerp(1120, 668, enter) - tap * 46 + gone * 700,
            top: ky - 122 + Math.sin(k * 0.21) * 6,
            width: 900,
            transformOrigin: '100% 50%',
            transform: `rotate(${lerp(-22, -5, enter) + (pk >= 0 ? Math.sin(pk * 0.9) * 5 * Math.exp(-pk / 14) : 0)}deg)`,
            filter: 'drop-shadow(0 14px 8px rgba(20,10,4,0.45))',
          }}
        />
      </AbsoluteFill>
      {/* the reading, one kana per mora, lit by the native voice */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 936, display: 'flex', justifyContent: 'center', gap: 18, zIndex: 14 }}>
        {kana.map((c, i) => {
          const at = ja.from + ((ja.to - ja.from) * i) / kana.length;
          const p = pop(f, Math.round(at), fps, 300, 11);
          return (
            <div key={i} style={{ width: 132, height: 132, borderRadius: 28, backgroundColor: p > 0 ? YELLOW : 'rgba(255,253,247,0.9)', border: `6px solid ${INK}`, boxShadow: `0 8px 0 ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: JP_SANS, fontWeight: 900, fontSize: 88, color: INK, opacity: z, transform: `translateY(${(1 - z) * 60 - p * 14 + (p > 0 ? 14 * p : 0)}px) scale(${1 + 0.18 * Math.sin(Math.min(1, p) * Math.PI)})` }}>
              {c}
            </div>
          );
        })}
      </div>
      <PoSprite tl={tl} mood={z > 0.5 ? 'think' : 'shock'} k={f} style={{ left: 40, top: 1190, width: 560, height: 560, zIndex: 12, filter: 'drop-shadow(0 12px 0 rgba(20,10,4,0.3))' }} />
      <Vignette />
      <Tags tl={tl} f={f} fps={fps} from={scene.from} value={scene.props.wallet ?? 2600} />
      <Cap scene={scene} f={f} fps={fps} bottom={z > 0.5 ? 1290 : 1175} />
    </AbsoluteFill>
  );
};

// ════════════════════════ 4. sy02_reveal — colour comes back, the throwing stars break into a sum ════════════════════════
export const SyReveal: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const t = (name: string) => cue(scene, name);
  const colorAt = t('color') ?? scene.from + 50;
  const anAt = t('an') ?? colorAt + 30;
  const sanAt = t('san') ?? anAt + 30;
  const headAt = t('head') ?? sanAt + 40;
  const safeAt = t('safe') ?? headAt + 30;
  const { jp, meaning, parts } = scene.props as { jp: string; meaning: string; parts: { c: string; vi: string }[] };
  const neg = f < colorAt;
  const ck = f - colorAt;
  const cx = [360, 720];
  const tiles = ['3', '+', '8'];
  const tx = [200, 380, 560];
  const ty = 818;
  const KS = 260; // kanji size
  const burst = out(f, colorAt, colorAt + 9);
  const mean = pop(f, colorAt + 2, fps, 240, 11);
  const fly = io(f, headAt, headAt + 13);
  const eq = pop(f, headAt + 12, fps, 260, 11);
  const ok = pop(f, safeAt, fps, 260, 10);
  const cloud = pop(f, headAt + 6, fps, 200, 12);
  const sk = f - sanAt;
  return (
    <AbsoluteFill style={{ backgroundColor: '#1A1208', overflow: 'hidden' }}>
      <AbsoluteFill style={{ filter: neg ? NEG : `brightness(${1 + 0.35 * Math.exp(-ck / 5)})` }}>
        <AbsoluteFill style={{ transform: `translate(${shake(f, [colorAt], 22)}px, 0) rotate(${neg ? -2 + Math.sin(k * 0.08) : 0}deg) scale(${neg ? 1.16 - k * 0.0015 : 1.04 + 0.08 * Math.exp(-ck / 6)})` }}>
          <Wall x={2100 + k * (neg ? 9 : 2)} filter={neg ? undefined : 'brightness(1.04) saturate(0.9)'} />
          {/* a soft paper wash so the lesson reads on the busy wall */}
          {!neg && <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 30%, rgba(255,248,230,0.74) 0%, rgba(255,248,230,0.46) 45%, rgba(255,248,230,0.08) 75%)' }} />}
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{ filter: neg ? 'grayscale(1) brightness(2.3) contrast(1.2) drop-shadow(0 0 10px rgba(0,0,0,0.9))' : undefined }}>
        {/* stars hang in the air, then break into the sum */}
        {tiles.map((_, i) => {
          const arrive = out(k, i * 3, 12 + i * 3);
          const x = lerp(1400, tx[i], arrive);
          return (
            burst < 1 && (
              <Star key={i} x={x + Math.sin(k * 0.2 + i) * 10} y={ty + Math.cos(k * 0.17 + i * 2) * 14} size={lerp(210, 320, burst)} rot={k * (neg ? 21 : 34) + i * 30} opacity={1 - burst} />
            )
          );
        })}
      </AbsoluteFill>
      {!neg &&
        tiles.map((_, i) =>
          [0, 1, 2, 3].map((j) => {
            const a = (j / 4) * Math.PI * 2 + i;
            const d = burst * 260 + Math.max(0, ck - 9) * 3;
            return <Img key={`${i}-${j}`} src={ART('shuriken')} style={{ position: 'absolute', left: tx[i] - 35 + Math.cos(a) * d, top: ty - 35 + Math.sin(a) * d + Math.max(0, ck - 4) ** 2 * 0.9, width: 70, height: 70, transform: `rotate(${ck * 30 + j * 50}deg)`, opacity: interpolate(ck, [6, 22], [0.9, 0], CLAMP) }} />;
          }),
        )}
      {/* the two kanji */}
      {parts.map((p, i) => {
        const at = i === 0 ? anAt : sanAt;
        const lp = pop(f, at, fps, 260, 11);
        const kick = f >= at ? Math.sin(Math.min(1, (f - at) / 8) * Math.PI) : 0;
        const gone = i === 0 ? fly : 0;
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: 'absolute',
                left: lerp(cx[i], 320, gone) - 160,
                top: lerp(244, 1300, gone),
                width: 320,
                textAlign: 'center',
                fontFamily: JP_SERIF,
                fontWeight: 900,
                fontSize: KS,
                lineHeight: 1,
                color: neg ? '#FFFFFF' : i === 0 && f >= anAt ? '#3B2F6B' : INK,
                transform: `scale(${(1 + 0.16 * kick) * lerp(1, 0.12, gone)}) rotate(${gone * 200}deg)`,
                opacity: gone >= 1 ? 0 : 1,
                zIndex: 13,
                textShadow: neg ? 'none' : '0 6px 0 rgba(255,253,247,0.9)',
              }}
            >
              {p.c}
            </div>
            {lp > 0 && (
              <div style={{ position: 'absolute', left: cx[i] - 190, top: 512, width: 380, textAlign: 'center', transform: `scale(${lerp(0.5, 1, lp)}) rotate(${i ? 2 : -2}deg)`, zIndex: 12 }}>
                <span style={{ display: 'inline-block', backgroundColor: i ? '#FFE2B8' : '#DAD3F5', border: `5px solid ${INK}`, borderRadius: 18, padding: '0 22px', fontFamily: HAND, fontWeight: 700, fontSize: 56, lineHeight: 1.35, color: INK, whiteSpace: 'nowrap', boxShadow: `0 6px 0 ${INK}` }}>{p.vi}</span>
              </div>
            )}
          </React.Fragment>
        );
      })}
      {/* ghost of 暗 stays faint on the wall after it dives into Pô's head */}
      {fly > 0 && <div style={{ position: 'absolute', left: cx[0] - 160, top: 244, width: 320, textAlign: 'center', fontFamily: JP_SERIF, fontWeight: 900, fontSize: KS, lineHeight: 1, color: '#3B2F6B', opacity: 0.22 * fly, zIndex: 11 }}>{parts[0].c}</div>}
      {/* the meaning */}
      {mean > 0 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 612, textAlign: 'center', zIndex: 14, transform: `scale(${lerp(1.7, 1, mean)}) rotate(-2deg)` }}>
          <span style={{ ...outlined(16), fontSize: 128, color: YELLOW, lineHeight: 1 }}>= {meaning.toUpperCase()}</span>
        </div>
      )}
      {/* the sum */}
      {!neg &&
        tiles.map((c, i) => {
          const p = pop(f, colorAt + 2 + i * 2, fps, 300, 10);
          return (
            <div key={i} style={{ position: 'absolute', left: tx[i] - 65, top: ty - 65, width: 130, height: 130, borderRadius: 28, backgroundColor: c === '+' ? 'transparent' : PAPER, border: c === '+' ? 'none' : `6px solid ${INK}`, boxShadow: c === '+' ? 'none' : `0 8px 0 ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 104, lineHeight: 1, color: c === '+' ? '#FFFFFF' : INK, WebkitTextStroke: c === '+' ? `10px ${INK}` : undefined, paintOrder: 'stroke fill', transform: `scale(${p}) rotate(${(i - 1) * 4}deg)`, zIndex: 12 }}>
              <span style={{ marginTop: 10 }}>{c}</span>
            </div>
          );
        })}
      {eq > 0 && (
        <div style={{ position: 'absolute', left: 650, top: ty - 82, zIndex: 12, transform: `scale(${eq})`, transformOrigin: '0 50%', display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ ...outlined(12), fontSize: 124, color: '#FFFFFF', lineHeight: 1.2 }}>=</span>
          <span style={{ ...outlined(12), fontSize: 138, color: ok > 0 ? '#8BE28F' : '#FFFFFF', lineHeight: 1.2, transform: `scale(${1 + 0.2 * Math.sin(Math.min(1, ok) * Math.PI)})`, display: 'inline-block' }}>11</span>
        </div>
      )}
      {/* inside Pô's head: 算 works as an abacus */}
      {cloud > 0 && (
        <div style={{ position: 'absolute', left: 520, top: 1226, width: 440, height: 330, transform: `scale(${cloud}) rotate(${Math.sin(k * 0.1) * 1.5}deg)`, transformOrigin: '0% 80%', zIndex: 13 }}>
          <Img src={ART('cloud')} style={{ position: 'absolute', inset: 0, width: 440, height: 330, objectFit: 'fill', filter: 'drop-shadow(0 8px 0 rgba(48,28,18,0.25))' }} />
          <Img src={ART('abacus')} style={{ position: 'absolute', left: 84, top: 78, width: 280, transform: `rotate(${Math.sin(k * 0.9) * 2.4}deg) translateY(${Math.abs(Math.sin(k * 0.45)) * -6}px)` }} />
        </div>
      )}
      {sk >= 0 && fly === 0 && <Img src={ART('abacus')} style={{ position: 'absolute', left: cx[1] + 120, top: 300, width: 170, zIndex: 14, transform: `scale(${pop(f, sanAt, fps, 260, 10)}) rotate(${8 + Math.sin(sk * 0.8) * 5 * Math.exp(-sk / 12)}deg)`, filter: 'drop-shadow(0 6px 0 rgba(48,28,18,0.3))' }} />}
      <PoSprite
        tl={tl}
        mood={neg ? 'nervous' : ok > 0 ? 'cheer' : 'eureka'}
        k={f}
        style={{ left: 30, top: 1215, width: 545, height: 545, zIndex: 12, transformOrigin: '50% 100%', transform: `scale(${1 + 0.07 * Math.sin(io(f, headAt + 10, headAt + 20) * Math.PI)}, ${1 - 0.09 * Math.sin(io(f, headAt + 10, headAt + 20) * Math.PI)})`, filter: neg ? 'grayscale(1) contrast(1.15) drop-shadow(0 0 16px rgba(255,255,255,0.9))' : 'drop-shadow(0 12px 0 rgba(48,28,18,0.25))' }}
      />
      {!neg && <Vignette a={0.3} />}
      <Tags tl={tl} f={f} fps={fps} from={scene.from} value={scene.props.wallet ?? 2600} />
      <Cap scene={scene} f={f} fps={fps} bottom={1205} />
    </AbsoluteFill>
  );
};

// ════════════════════════ 5. sy02_led — the entry fee, the flashing numbers, and the sentence on the board ════════════════════════
const LED_COLORS = ['#FFB23E', '#8BE28F', '#7FD6FF', '#FF9C86'];
const led = (color: string, size: number): React.CSSProperties => ({
  fontFamily: JP_SANS,
  fontWeight: 900,
  fontSize: size,
  lineHeight: 1,
  color,
  whiteSpace: 'nowrap',
  textShadow: `0 0 ${size * 0.05}px ${color}, 0 0 ${size * 0.12}px ${color}`,
  WebkitMaskImage: 'radial-gradient(circle, #000 62%, transparent 72%)',
  WebkitMaskSize: size > 200 ? '10px 10px' : '7px 7px',
  maskImage: 'radial-gradient(circle, #000 62%, transparent 72%)',
  maskSize: size > 200 ? '10px 10px' : '7px 7px',
});
// screen of the painted board, in the coordinates of <Bg name="led" w={1140} x={-30}>
const SCREEN = { l: 52, t: 432, w: 976, h: 348 };

export const SyLed: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const [b1, b2] = scene.beats;
  const t = (name: string) => cue(scene, name);
  const coinAt = t('coin') ?? scene.from + 40;
  const flashAt = t('flash') ?? coinAt + 60;
  const toesAt = t('toes') ?? flashAt + 60;
  const missAt = t('miss') ?? toesAt + 40;
  const marqueeAt = t('marquee') ?? b2.from + 60;
  const viAt = t('vi') ?? b2.to - 40;
  const ja = b2.ja ?? { from: marqueeAt + 30, to: marqueeAt + 80 };
  const second = f >= b2.from;
  const { numbers, jp, vi, fee } = scene.props as { numbers: number[]; jp: string; vi: string; fee: number };
  const wallet = scene.props.wallet ?? 2600;

  // camera: low on the fee table first, then tilts up to the board
  const up = io(f, flashAt - 12, flashAt + 2);
  const s = lerp(1.32, 1.06, up) + (second ? 0.03 * out(f, b2.from, b2.from + 12) : 0);
  const cy = lerp(-720, 70, up);
  const cam = `translate(${Math.sin(k * 0.045) * 9 + shake(f, [coinAt + 9], 10)}px, ${cy}px) scale(${s})`;
  const toScreen = (x: number, y: number) => ({ x: (x - 540) * s + 540, y: (y - 960) * s + 960 + cy });

  // coin: out of the wallet tag, into the slot
  const slot = toScreen(690, 1452);
  const cp = interpolate(f, [coinAt, coinAt + 9], [0, 1], CLAMP);
  const paid = f >= coinAt + 9;
  const fk = f - coinAt - 9;

  // numbers: one every 7 frames, a calm slide and colour change (no flash)
  const nk = f - flashAt;
  const lost = f >= missAt;
  const idx = Math.max(0, Math.floor(nk / 7));
  const inP = interpolate(nk - idx * 7, [0, 3], [0, 1], CLAMP);
  const mk = f - missAt;

  // sentence on the board
  const run = out(f, marqueeAt, Math.min(ja.from, marqueeAt + 26));
  const chars = [...jp];
  const placard = pop(f, viAt, fps, 170, 12);

  return (
    <AbsoluteFill style={{ backgroundColor: '#1D130B', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: cam, transformOrigin: '50% 50%' }}>
        <Bg name="led" w={1140} x={-30} />
        {/* glow of the board on the hall */}
        {nk >= 0 && <AbsoluteFill style={{ background: `radial-gradient(ellipse at 540px 600px, ${LED_COLORS[second ? 0 : idx % 4]}33 0%, transparent 60%)` }} />}
        <div style={{ position: 'absolute', left: SCREEN.l, top: SCREEN.t, width: SCREEN.w, height: SCREEN.h, overflow: 'hidden' }}>
          {!second && nk >= 0 && !lost && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateY(${(1 - inP) * 70}px)`, opacity: inP }}>
              <span style={led(LED_COLORS[idx % 4], 330)}>{numbers[idx % numbers.length]}</span>
            </div>
          )}
          {!second && lost && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: out(f, missAt + 6, missAt + 14) }}>
              <span style={led('#FF9C86', 300)}>= ?</span>
            </div>
          )}
          {/* progress dots */}
          {!second && nk >= 0 && (
            <div style={{ position: 'absolute', left: 30, bottom: 16, display: 'flex', gap: 10 }}>
              {numbers.map((_, i) => (
                <div key={i} style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: i <= idx ? '#FFB23E' : '#3A342C' }} />
              ))}
            </div>
          )}
          {/* Pô's score waits on the board until the sentence pushes it out */}
          {second && run < 1 && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 40, transform: `translate(${-run * 1100}px, ${(1 - out(f, b2.from, b2.from + 8)) * 120}px)` }}>
              <span style={{ ...led('#FF9C86', 150), fontFamily: FONT, fontWeight: 800 }}>PÔ</span>
              <span style={led(f % 30 < 20 ? '#FF9C86' : '#8A4A40', 210)}>0/{numbers.length}</span>
            </div>
          )}
          {second && (
            <>
              <div style={{ position: 'absolute', left: 0, right: 0, top: 54, display: 'flex', justifyContent: 'center', transform: `translateX(${(1 - run) * 1100}px)` }}>
                {chars.map((c, i) => {
                  const at = ja.from + ((ja.to - ja.from) * i) / chars.length;
                  const lit = f >= at && f < ja.to + 4;
                  return (
                    <span key={i} style={led(lit ? '#FFF6D0' : '#FFC048', 116)}>
                      {c}
                    </span>
                  );
                })}
              </div>
              <div style={{ position: 'absolute', left: 0, right: 0, top: 220, textAlign: 'center', opacity: out(f, ja.from, ja.from + 6) }}>
                <span style={led('#9BF0A0', 66)}>あんざんは にがてです</span>
              </div>
            </>
          )}
        </div>
        {/* fee box on the table */}
        <Img src={ART('feebox')} style={{ position: 'absolute', left: 560, top: 1440, width: 270, transformOrigin: '50% 100%', transform: `scale(${1 + 0.08 * (paid ? Math.sin(Math.min(1, fk / 8) * Math.PI) : 0)}, ${1 - 0.1 * (paid ? Math.sin(Math.min(1, fk / 8) * Math.PI) : 0)})`, filter: 'drop-shadow(0 10px 6px rgba(20,10,4,0.4))' }} />
      </AbsoluteFill>

      {/* the 500-yen coin */}
      {f >= coinAt && !paid && (
        <Img
          src={ART('coin')}
          style={{ position: 'absolute', left: lerp(300, slot.x, cp) - 75, top: lerp(210, slot.y, cp * cp) - 75 - Math.sin(cp * Math.PI) * 180, width: 150, height: 150, transform: `scaleX(${Math.cos(cp * 14)}) rotate(${cp * 200}deg)`, zIndex: 31, filter: 'drop-shadow(0 8px 6px rgba(20,10,4,0.4))' }}
        />
      )}
      {paid && fk < 40 && (
        <div style={{ position: 'absolute', left: 330, top: 250 - fk * 1.2, zIndex: 31, ...outlined(10), fontSize: 76, color: '#FF6B5A', opacity: interpolate(fk, [26, 40], [1, 0], CLAMP), transform: `scale(${pop(f, coinAt + 9, fps, 280, 10)}) rotate(-4deg)` }}>−{yen(fee)}</div>
      )}

      {/* the number that got away slides over Pô's head */}
      {!second && lost && mk < 24 && (
        <div style={{ position: 'absolute', left: lerp(380, -420, mk / 22), top: lerp(520, 1330, out(f, missAt, missAt + 22)), zIndex: 15, transform: `rotate(${-mk * 9}deg) scale(${lerp(1, 0.5, mk / 22)})` }}>
          <span style={led(LED_COLORS[idx % 4], 300)}>{numbers[Math.max(0, Math.floor((missAt - flashAt) / 7)) % numbers.length]}</span>
        </div>
      )}

      {/* counting on toes: paw prints, always a few numbers behind */}
      {!second &&
        Array.from({ length: 8 }, (_, i) => {
          const at = toesAt + i * 9;
          const p = pop(f, at, fps, 320, 10);
          if (p === 0) return null;
          const fall = lost ? mk : 0;
          return (
            <Img
              key={i}
              src={ART('pawprint')}
              style={{ position: 'absolute', left: 560 + (i % 4) * 102 + (lost ? Math.sin(mk * 1.3 + i) * 8 : 0), top: 1240 + Math.floor(i / 4) * 112 + fall * fall * 0.5 * (0.5 + seed(i)), width: 96, height: 96, objectFit: 'contain', transform: `scale(${p}) rotate(${(seed(i, 2) - 0.5) * 40 + fall * (i % 2 ? 6 : -6)}deg)`, opacity: at > missAt ? 0 : 1, zIndex: 13 }}
            />
          );
        })}

      {/* Pô's cardboard sign with the meaning */}
      {placard > 0 && (
        <div style={{ position: 'absolute', left: 440, top: 1180 + (1 - placard) * 700, width: 520, height: 440, zIndex: 13, transformOrigin: '50% 100%', transform: `rotate(${4 + Math.sin(k * 0.12) * 2.5}deg)` }}>
          <Img src={ART('placard')} style={{ position: 'absolute', left: 0, top: 0, width: 520, filter: 'drop-shadow(0 10px 6px rgba(20,10,4,0.4))' }} />
          <div style={{ position: 'absolute', left: 30, top: 0, width: 460, height: 290, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: HAND, fontWeight: 700, fontSize: 72, lineHeight: 1.2, color: INK }}>{vi}</div>
        </div>
      )}

      <PoSprite tl={tl} mood={second ? b2.po : paid && nk < 0 ? 'proud' : nk < 0 ? 'point' : b1.po} k={f} style={{ left: -10, top: 1150, width: 610, height: 610, zIndex: 12, filter: 'drop-shadow(0 12px 0 rgba(20,10,4,0.3))' }} />
      <Vignette a={0.42} tint="rgba(255,170,90,0.06)" />
      <Tags tl={tl} f={f} fps={fps} from={scene.from - 100} value={paid ? wallet - fee : wallet} hit={coinAt + 9} red={paid} />
      <Cap scene={scene} f={f} fps={fps} bottom={second ? 1140 : 1175} />
    </AbsoluteFill>
  );
};

// ════════════════════════ 6. sy02_podium — last place, and a pack of tissues ════════════════════════
export const SyPodium: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const t = (name: string) => cue(scene, name);
  const lastAt = t('last') ?? scene.from + 20;
  const tissueAt = t('tissue') ?? lastAt + 40;
  const wipeAt = t('wipe') ?? tissueAt + 40;
  const hitAt = tissueAt + 10;
  const dim = io(f, lastAt, lastAt + 12);
  const fall = interpolate(f, [tissueAt, hitAt], [0, 1], CLAMP);
  const bk = f - hitAt;
  const bounce = bk >= 0 ? out(f, hitAt, hitAt + 14) : 0;
  const squash = bk >= 0 ? Math.sin(Math.min(1, bk / 9) * Math.PI) : 0;
  const tx = bk < 0 ? 330 : lerp(330, 690, bounce);
  const ty = bk < 0 ? lerp(-260, 1215, fall * fall) : 1215 - Math.sin(bounce * Math.PI) * 190 + bounce * 300;
  const wk = f - wipeAt;
  const pull = out(f, wipeAt, wipeAt + 10);
  const nums = [
    { n: '2', x: 461, y: 905 },
    { n: '1', x: 657, y: 860 },
    { n: '3', x: 853, y: 960 },
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: '#1D130B', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transformOrigin: '62% 48%', transform: `translate(${shake(f, [hitAt], 12)}px, ${-k * 0.2}px) scale(${1.12 + k * 0.0011})` }}>
        <Bg name="podium" w={1280} x={-230} />
        {nums.map((p) => (
          <div key={p.n} style={{ position: 'absolute', left: p.x - 50, top: p.y, width: 100, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 84, lineHeight: 1, color: 'rgba(120,60,30,0.85)' }}>{p.n}</div>
        ))}
        {/* confetti keeps falling on the podium only */}
        {Array.from({ length: 26 }, (_, i) => {
          const p = ((k * (2.2 + seed(i) * 2.4) + seed(i, 2) * 900) % 900) / 900;
          return <div key={i} style={{ position: 'absolute', left: 400 + seed(i, 3) * 600 + Math.sin(k * 0.08 + i) * 24, top: 60 + p * 900, width: 16, height: 22, borderRadius: 3, backgroundColor: ['#F2C14E', '#E4572E', '#F7EBD0', '#76B5A0'][i % 4], transform: `rotate(${k * (4 + (i % 5)) + i * 40}deg) scaleY(${Math.cos(k * 0.2 + i)})`, opacity: 0.9 * Math.sin(p * Math.PI) }} />;
        })}
        {/* the light leaves Pô's corner */}
        <AbsoluteFill style={{ background: `linear-gradient(90deg, rgba(14,8,4,${0.5 * dim}) 0%, rgba(14,8,4,${0.34 * dim}) 30%, transparent 46%)` }} />
      </AbsoluteFill>
      <PoSprite tl={tl} mood="cry" k={f} style={{ left: 30, top: 1150, width: 600, height: 600, zIndex: 12, transformOrigin: '50% 100%', transform: `scale(${1 + squash * 0.1}, ${1 - squash * 0.14})`, filter: 'drop-shadow(0 12px 0 rgba(20,10,4,0.3))' }} />
      {f >= tissueAt && <Img src={ART('tissue')} style={{ position: 'absolute', left: tx - 110, top: ty - 90, width: 220, zIndex: 14, transform: `rotate(${bk < 0 ? fall * 200 - 30 : lerp(170, 372, bounce)}deg)`, filter: 'drop-shadow(0 10px 6px rgba(20,10,4,0.4))' }} />}
      {bk >= 0 && bk < 12 && (
        <div style={{ position: 'absolute', left: 380, top: 1120, zIndex: 15, ...outlined(10), fontSize: 86, color: '#FFFFFF', transform: `rotate(-10deg) scale(${pop(f, hitAt, fps, 320, 9)})` }}>BỘP!</div>
      )}
      {wk >= 0 && (
        <Img src={ART('tissue-sheet')} style={{ position: 'absolute', left: lerp(640, 350, pull) + Math.sin(wk * 0.7) * 18 * pull, top: lerp(1420, 1370, pull) + Math.cos(wk * 0.7) * 8, width: 200, zIndex: 15, transform: `rotate(${Math.sin(wk * 0.7) * 14}deg)`, filter: 'drop-shadow(0 6px 4px rgba(20,10,4,0.35))' }} />
      )}
      <Vignette a={0.42} />
      <Tags tl={tl} f={f} fps={fps} from={scene.from - 100} value={scene.props.wallet ?? 2100} red />
      <Cap scene={scene} f={f} fps={fps} bottom={650} />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = {
  sy02_wall: SyWall,
  sy02_torch: SyTorch,
  sy02_fish: SyFish,
  sy02_reveal: SyReveal,
  sy02_led: SyLed,
  sy02_podium: SyPodium,
};
