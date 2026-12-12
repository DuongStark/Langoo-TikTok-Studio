// hd03-dango — "Đi khám bệnh mà bị cắt tóc": listening quiz where every Japanese mora is a dango ball on a skewer.
// All scenery and props are hand-painted gouache art (public/episodes/<id>/art, made with ChatGPT image gen,
// trimmed by scripts/trim_art.py into art/t/). Code only moves them: camera push/drift, parallax, swing, fall, light.
// World 1: hair salon — 美容院 neon on the painted sign, scissors snipping over Pô, a wooden board swings down
//   with 病院(4) vs 美容院(5) dango, then the scissors slice the frame in half.
// World 2: night yatai — two skewers in cups on the counter (Pô stands behind it), dango countdown, the answer
//   skewer lies down and its mora balls light up with the native audio.
// World 3: clinic entrance — the painted sign flips 美容院 → 病院, three score dango, Pô eats a skewer.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from 'remotion';
import { CLAMP, EXIT, Caption, Headline, PoSprite, SetProps, TopBar, beatAt, cue, outlined, shake } from '../kit';
import { ConfettiBurst, ImpactFrame, SpeedLines, SteamPuffs } from '../fx';
import { FONT, GREEN, INK, JP_SANS, ORANGE, RED, YELLOW, pop } from '../ui';

const seed = (i: number, k = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const ART = (id: string, name: string) => staticFile(`episodes/${id}/art/t/${name}.png`);
const BG = (id: string, name: string) => staticFile(`episodes/${id}/art/${name}.png`);
const BALLS = ['dango-pink', 'dango-white', 'dango-green'];

type DangoKind = 'normal' | 'extra' | 'long' | 'silent';
type Mark = { i: number; kind: DangoKind; text: string };
type Option = { jp: string; kana: string[]; vi: string; mark?: Mark; extra?: number };

/** Full-frame painted background; `clipTop` keeps only the part below that y (used to put the counter in front of Pô). */
const Backdrop: React.FC<{ src: string; transform: string; clipTop?: number; z?: number }> = ({ src, transform, clipTop, z }) => (
  <AbsoluteFill style={{ transform, transformOrigin: '50% 50%', zIndex: z }}>
    <Img src={src} style={{ width: 1080, height: 1920, objectFit: 'cover', clipPath: clipTop === undefined ? undefined : `inset(${clipTop}px 0 0 0)` }} />
  </AbsoluteFill>
);

/** Warm grade + soft vignette so code-drawn UI and painted art sit in one light. */
const Grade: React.FC<{ tint?: string; z?: number }> = ({ tint = 'rgba(255,190,120,0.10)', z = 17 }) => (
  <AbsoluteFill style={{ pointerEvents: 'none', zIndex: z, background: `radial-gradient(circle at 50% 45%, transparent 55%, rgba(30,16,8,0.38) 100%), linear-gradient(${tint}, ${tint})` }} />
);

/** One painted dango ball with its kana written on in ink. Unlit = dim + "?". */
const Ball: React.FC<{ id: string; kana: string; i: number; size: number; lit?: number; kind?: DangoKind; sticker?: string; f?: number }> = ({
  id,
  kana,
  i,
  size,
  lit = 1,
  kind = 'normal',
  sticker,
  f = 0,
}) => {
  const on = lit > 0.55;
  const k: DangoKind = on ? kind : 'normal';
  const w = k === 'long' ? size * 1.75 : size;
  const pulse = k === 'extra' ? 1 + 0.07 * Math.sin(f * 0.5) : 1;
  const src = ART(id, k === 'long' ? 'dango-long' : k === 'silent' ? 'dango-glass' : BALLS[i % 3]);
  const glow = !on ? 'brightness(0.62) saturate(0.75)' : k === 'extra' ? `drop-shadow(0 0 ${size * 0.22}px rgba(255,80,40,0.95))` : `drop-shadow(0 0 ${size * 0.14}px rgba(255,220,150,${0.55 * lit}))`;
  return (
    <div style={{ position: 'relative', width: w, height: size, transform: `scale(${interpolate(lit, [0, 1], [0.94, 1]) * pulse})` }}>
      <Img src={src} style={{ position: 'absolute', inset: 0, width: w, height: size, objectFit: 'fill', filter: `${glow} drop-shadow(0 ${size * 0.07}px ${size * 0.05}px rgba(30,16,8,0.35))` }} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: JP_SANS,
          fontWeight: 900,
          fontSize: size * (on ? (k === 'long' ? 0.44 : 0.5) : 0.46),
          lineHeight: 1,
          color: on ? INK : 'rgba(48,28,18,0.55)',
          textShadow: on ? '0 0 6px rgba(255,250,240,0.95), 0 0 2px rgba(255,250,240,1)' : 'none',
          opacity: k === 'silent' ? 0.55 : 1,
        }}
      >
        {on ? kana : '?'}
      </div>
      {sticker && on && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: k === 'extra' ? size * 0.98 : -size * 0.42,
            transform: `translateX(-50%) rotate(${k === 'long' ? 4 : -6}deg) scale(${1 + 0.05 * Math.sin(f * 0.45)})`,
            backgroundColor: k === 'silent' ? '#4C7BD9' : k === 'long' ? ORANGE : RED,
            color: '#FFFFFF',
            border: `4px solid ${INK}`,
            borderRadius: 10,
            padding: '2px 14px',
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: Math.max(22, size * 0.24),
            lineHeight: 1.25,
            whiteSpace: 'nowrap',
            boxShadow: `3px 4px 0 rgba(30,16,8,0.6)`,
            zIndex: 4,
          }}
        >
          {sticker}
        </div>
      )}
    </div>
  );
};

/** Painted bamboo skewer; `vertical` stands it up with the tip on top. */
const Stick: React.FC<{ id: string; len: number; vertical?: boolean; style?: React.CSSProperties }> = ({ id, len, vertical, style }) => {
  const th = Math.max(14, len * 0.035);
  return (
    <div style={{ position: 'absolute', width: vertical ? th : len, height: vertical ? len : th, ...style }}>
      <Img
        src={ART(id, 'skewer')}
        style={{
          position: 'absolute',
          width: len,
          height: th,
          left: vertical ? (th - len) / 2 : 0,
          top: vertical ? (len - th) / 2 : 0,
          transform: vertical ? 'rotate(-90deg)' : undefined,
          filter: 'drop-shadow(0 4px 3px rgba(30,16,8,0.35))',
        }}
      />
    </div>
  );
};

/** Balls in a row on a horizontal skewer, positioned by mora index with a shared pitch so two rows line up. */
const Row: React.FC<{ id: string; kana: string[]; lit: number[]; mark?: Mark; f: number; fps: number; size: number; pitch: number; x0: number; top: number; popIn?: number }> = ({
  id,
  kana,
  lit,
  mark,
  f,
  fps,
  size,
  pitch,
  x0,
  top,
  popIn,
}) => {
  const longI = mark && mark.kind === 'long' ? mark.i : -1;
  const xs: number[] = [];
  let x = x0;
  kana.forEach((_, i) => {
    const extra = i === longI ? size * 0.75 : 0;
    xs.push(x + extra / 2);
    x += pitch + extra;
  });
  const len = x - x0 + size * 0.9;
  return (
    <>
      <Stick id={id} len={len} style={{ left: x0 - size * 0.75, top: top + size * 0.46 }} />
      {kana.map((k, i) => {
        const p = popIn === undefined ? 1 : pop(f, popIn + i * 2, fps, 280, 12);
        const w = i === longI ? size * 1.75 : size;
        return (
          <div key={i} style={{ position: 'absolute', left: xs[i] - w / 2, top, opacity: p > 0 ? 1 : 0, transform: `perspective(900px) translateZ(${(1 - p) * -380}px) rotateY(${(1 - p) * 360}deg)` }}>
            <Ball id={id} kana={k} i={i} size={size} lit={lit[i]} kind={mark && mark.i === i ? mark.kind : 'normal'} sticker={mark && mark.i === i ? mark.text : undefined} f={f} />
          </div>
        );
      })}
    </>
  );
};

/** Painted scissors: open/closed images swapped to read as snipping. */
const Shears: React.FC<{ id: string; f: number; shut?: boolean; snip?: boolean; w: number; style?: React.CSSProperties }> = ({ id, f, shut, snip, w, style }) => {
  const closed = shut || (snip && Math.floor(f / 5) % 2 === 1);
  return <Img src={ART(id, closed ? 'scissors-closed' : 'scissors-open')} style={{ position: 'absolute', width: w, filter: 'drop-shadow(0 12px 8px rgba(30,16,8,0.35))', ...style }} />;
};

/** Painted fur tufts: either a gentle fall from Pô's head or a burst at frame `at`. */
const Fur: React.FC<{ id: string; f: number; at?: number; cx: number; cy: number; burst?: boolean; count?: number; z?: number }> = ({ id, f, at = 0, cx, cy, burst, count = 7, z = 16 }) => {
  if (f < at) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: z }}>
      {Array.from({ length: count }, (_, i) => {
        const w = (burst ? 80 : 58) + seed(i, 3) * 46;
        let x: number, y: number, rot: number, op: number;
        if (burst) {
          const k = f - at;
          if (k > 40) return null;
          const ang = -Math.PI / 2 + (seed(i, 1) - 0.5) * 2.8;
          const sp = 260 + seed(i, 2) * 460;
          const t = k / 30;
          x = cx + Math.cos(ang) * sp * t;
          y = cy + Math.sin(ang) * sp * t + 700 * t * t;
          rot = k * (i % 2 ? 9 : -11);
          op = interpolate(k, [28, 40], [1, 0], CLAMP);
        } else {
          const p = ((f * (0.9 + seed(i, 4) * 0.5) + i * 47) % 120) / 120;
          x = cx + (seed(i, 5) - 0.5) * 520 + Math.sin(f * 0.12 + i * 2) * 50;
          y = cy + p * 760;
          rot = Math.sin(f * 0.1 + i) * 40 + i * 50;
          op = Math.sin(p * Math.PI);
        }
        return <Img key={i} src={ART(id, `fur-${i % 5}`)} style={{ position: 'absolute', left: x - w / 2, top: y - w / 2, width: w, transform: `rotate(${rot}deg)`, opacity: op }} />;
      })}
    </AbsoluteFill>
  );
};

/** Paper lantern swinging on its string, with a coloured glow. */
const Lantern: React.FC<{ id: string; f: number; x: number; y: number; h: number; color: string; i: number; blur?: number }> = ({ id, f, x, y, h, color, i, blur = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: h * 0.54, height: h, transform: `rotateZ(${Math.sin(f * 0.09 + i * 1.7) * 6}deg)`, transformOrigin: '50% 0', filter: blur ? `blur(${blur}px)` : undefined }}>
    <div style={{ position: 'absolute', left: '50%', top: '58%', width: h * 1.5, height: h * 1.5, transform: 'translate(-50%,-50%)', borderRadius: 999, background: `radial-gradient(circle, ${color}88 0%, ${color}22 40%, transparent 70%)`, opacity: 0.85 + 0.15 * Math.sin(f * 0.21 + i) }} />
    <Img src={ART(id, 'lantern')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
    <div style={{ position: 'absolute', left: '18%', right: '18%', top: '34%', bottom: '14%', borderRadius: '40%', background: color, mixBlendMode: 'multiply', opacity: 0.45 }} />
  </div>
);

const JpSticker: React.FC<{ f: number; fps: number; at?: number; jp: string; bg?: string; x: number; y: number; rot?: number; size?: number }> = ({ f, fps, at, jp, bg = RED, x, y, rot = -8, size = 72 }) => {
  if (at === undefined || f < at) return null;
  const p = pop(f, at, fps, 300, 11);
  const out = interpolate(f, [at + 34, at + 44], [1, 0], CLAMP);
  if (out <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${interpolate(p, [0, 1], [2.2, 1])})`, opacity: Math.min(out, interpolate(p, [0, 0.25], [0, 1], CLAMP)), zIndex: 26, pointerEvents: 'none' }}>
      <div style={{ ...outlined(Math.round(size * 0.16)), fontFamily: JP_SANS, fontWeight: 900, fontSize: size, color: bg === RED ? '#FFF1E6' : '#EAF2FF', WebkitTextStroke: `${Math.round(size * 0.16)}px ${bg}`, textShadow: `0 6px 0 ${INK}` }}>{jp}</div>
    </div>
  );
};

const SoundRings: React.FC<{ f: number; from?: number; to?: number; x: number; y: number; color: string }> = ({ f, from, to, x, y, color }) => {
  if (from === undefined || to === undefined || f < from || f > to + 8) return null;
  return (
    <>
      {[0, 1, 2].map((i) => {
        const k = ((f - from - i * 5) % 16) / 16;
        const r = 40 + k * 230;
        return <div key={i} style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: 999, border: `7px solid ${color}`, opacity: (1 - k) * 0.7, zIndex: 24, pointerEvents: 'none' }} />;
      })}
    </>
  );
};

/** Text on a painted board/card: absolutely placed panel area of the art (fractions of the image box). */
const Painted: React.FC<{ src: string; w: number; h: number; panel: [number, number, number, number]; style?: React.CSSProperties; children?: React.ReactNode }> = ({ src, w, h, panel, style, children }) => (
  <div style={{ position: 'absolute', width: w, height: h, ...style }}>
    <Img src={src} style={{ position: 'absolute', inset: 0, width: w, height: h, filter: 'drop-shadow(0 14px 10px rgba(30,16,8,0.4))' }} />
    <div style={{ position: 'absolute', left: w * panel[0], top: h * panel[1], width: w * (panel[2] - panel[0]), height: h * (panel[3] - panel[1]) }}>{children}</div>
  </div>
);
// sign-wood.png / tag-card.png (trimmed): ropes on top, the plank roughly spans these fractions
const PLANK: [number, number, number, number] = [0.05, 0.27, 0.95, 0.95];

// ════════════════════════ 1. salon_mixup — hook: the haircut mixup ════════════════════════
export const SalonMixup: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const id = tl.id;
  const [, b2] = scene.beats;
  const t = (name: string) => cue(scene, name);
  const local = f - scene.from;
  const second = f >= b2.from;
  const snipAt = t('snip');
  const flipAt = t('flip');
  const extraAt = t('extra');
  const cutAt = t('cut') ?? scene.to + 999;
  const pair = (scene.props.pair ?? []) as Option[];
  const sign = (scene.props.sign as string) ?? '美容院';
  const mood = beatAt(scene, f).po;

  // camera: slow tense push toward Pô while the scissors close in; a punch on "cắt tóc"; wider for beat 2
  const hit = snipAt === undefined || f < snipAt ? 0 : Math.exp(-(f - snipAt) / 7);
  const zoom = second
    ? interpolate(f, [b2.from, b2.from + 10], [1.16, 1.03], { ...CLAMP, easing: Easing.out(Easing.cubic) })
    : interpolate(local, [0, b2.from - scene.from], [1.08, 1.17], CLAMP) + hit * 0.14;
  const dx = shake(f, [scene.from + 2, flipAt, extraAt, cutAt], 14) + shake(f, [snipAt], 30);
  const cam = `translate(${dx}px, ${dx * 0.4}px) scale(${zoom})`;
  const cutK = Math.max(0, f - cutAt);
  const split = cutK > 0 ? Math.min(1, cutK / 12) : 0;
  const snipped = snipAt !== undefined && f >= snipAt && f < snipAt + 12;
  // the scissors swoop in from the right edge toward Pô's head, chopping, and snap shut on the cue
  const swoop = snipAt === undefined ? 1 : interpolate(f, [scene.from, snipAt], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.cubic) });
  const squash = hit * Math.cos((f - (snipAt ?? 0)) * 0.9);

  // board swings down from the ceiling on "nói dư", pendulum settles
  const board = pop(f, flipAt, fps, 120, 9);
  const swing = flipAt === undefined || f < flipAt ? 0 : Math.sin((f - flipAt) * 0.32) * 14 * Math.exp(-(f - flipAt) / 22);
  const BW = 820;
  const BH = BW * (448 / 700);

  const world = (
    <AbsoluteFill>
      <Backdrop src={BG(id, 'bg-salon')} transform={cam} />
      {/* neon letters painted onto the salon's own sign (x309–782, y265–444 of the frame) */}
      <AbsoluteFill style={{ transform: cam, transformOrigin: '50% 50%', zIndex: 2 }}>
        <div style={{ position: 'absolute', left: 330, top: 288, width: 430, height: 134, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 104, letterSpacing: 10, color: '#FFE6F2', textShadow: `0 0 10px #FF5FAE, 0 0 30px #FF3E96, 0 0 64px #FF2E8A`, opacity: 0.88 + 0.12 * Math.sin(f * 0.37) }}>{sign}</span>
        </div>
        {/* sunbeam dust */}
        {Array.from({ length: 14 }, (_, i) => {
          const p = ((f * (0.35 + seed(i, 2) * 0.3) + i * 37) % 160) / 160;
          return <div key={i} style={{ position: 'absolute', left: 300 + seed(i, 1) * 360 + Math.sin(f * 0.05 + i) * 30, top: 1350 - p * 420, width: 6 + (i % 3) * 3, height: 6 + (i % 3) * 3, borderRadius: 999, backgroundColor: '#FFF1C9', opacity: 0.7 * Math.sin(p * Math.PI) }} />;
        })}
      </AbsoluteFill>

      {/* Pô + scissors + fur */}
      <AbsoluteFill style={{ transform: cam, transformOrigin: '50% 50%', zIndex: 6 }}>
        <div style={{ position: 'absolute', left: second ? 290 : 190, top: second ? 1690 : 1690, width: second ? 500 : 700, height: 70, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(30,16,8,0.45), transparent 70%)' }} />
        <PoSprite
          tl={tl}
          mood={mood}
          k={f}
          style={{ left: second ? 240 : 100, top: second ? 1150 : 860, width: second ? 600 : 880, height: second ? 600 : 880, transform: `scale(${1 + squash * 0.08}, ${1 - squash * 0.1})`, transformOrigin: '50% 100%', zIndex: 10 }}
        />
        {!second && <Fur id={id} f={f} cx={540} cy={1000} count={snipAt !== undefined && f >= snipAt ? 10 : 4} z={11} />}
        {snipAt !== undefined && <Fur id={id} f={f} at={snipAt} cx={560} cy={1010} burst count={16} z={12} />}
        {second ? (
          <Shears id={id} f={f} snip w={260} style={{ left: 740, top: 1120, transform: `rotate(30deg) translateY(${Math.sin(f * 0.3) * 12}px)`, zIndex: 13 }} />
        ) : (
          <Shears
            id={id}
            f={f * 1.7}
            snip={!snipped}
            shut={snipped}
            w={interpolate(swoop, [0, 1], [820, 620])}
            style={{ left: interpolate(swoop, [0, 1], [520, 360]), top: interpolate(swoop, [0, 1], [700, 800]), transform: `scaleX(-1) rotate(${interpolate(swoop, [0, 1], [8, -16])}deg)`, zIndex: 13 }}
          />
        )}
      </AbsoluteFill>
      {!second && snipAt !== undefined && <SpeedLines f={f} at={snipAt} color="#FFF4DD" opacity={0.5 * Math.max(0, 1 - (f - snipAt) / 18)} count={34} cx={560} cy={1010} innerR={300} />}
      <ImpactFrame f={f} at={snipAt} accent={RED} cx={560} cy={1010} />
      {!second && <JpSticker f={f} fps={fps} at={snipAt === undefined ? undefined : snipAt + 3} jp="チョキン!!" x={540} y={1500} rot={-8} size={130} />}

      {/* the wooden board with the two words as dango rows */}
      {second && board > 0 && (
        <div style={{ position: 'absolute', left: (1080 - BW) / 2, top: 400, width: BW, height: BH, transformOrigin: '50% 0', transform: `perspective(1400px) translateY(${(1 - board) * -900}px) rotateX(${(1 - board) * 40}deg) rotateZ(${swing}deg)`, zIndex: 15 }}>
          <Painted src={ART(id, 'sign-wood')} w={BW} h={BH} panel={PLANK}>
            {pair.map((row, ri) => {
              const top = 30 + ri * 176;
              const extraI = row.extra;
              return (
                <React.Fragment key={ri}>
                  <div style={{ position: 'absolute', left: 30, top, display: 'flex', alignItems: 'baseline', gap: 14 }}>
                    <span style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 46, color: INK }}>{row.jp}</span>
                    <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 32, color: ri === 0 ? '#2F5FB8' : '#B8322C' }}>{row.vi}</span>
                  </div>
                  {row.kana.map((k, i) => {
                    const isExtra = extraI === i;
                    const dp = isExtra ? pop(f, extraAt, fps, 300, 10) : 1;
                    const left = 50 + i * 120;
                    return isExtra && dp === 0 ? (
                      <div key={i} style={{ position: 'absolute', left, top: top + 68, width: 96, height: 96, borderRadius: 999, border: `5px dashed ${RED}`, boxSizing: 'border-box', opacity: 0.6 }} />
                    ) : (
                      <div key={i} style={{ position: 'absolute', left, top: top + 68, transform: `translateY(${interpolate(dp, [0, 1], [-520, 0])}px)` }}>
                        <Ball id={id} kana={k} i={i} size={96} lit={1} kind={isExtra ? 'extra' : 'normal'} sticker={isExtra ? '+1 PHÁCH' : undefined} f={f} />
                      </div>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </Painted>
        </div>
      )}
      {second && <TopBar tl={tl} />}
      <Grade />
    </AbsoluteFill>
  );

  // cue "cut": scissors slice the frame diagonally, the two halves slide apart
  const halves = cutK > 0 && (
    <>
      <AbsoluteFill style={{ clipPath: 'polygon(0 0, 100% 0, 100% 46%, 0 62%)', transform: `translate(${-split * 620}px, ${-split * 190}px)`, zIndex: 30 }}>{world}</AbsoluteFill>
      <AbsoluteFill style={{ clipPath: 'polygon(0 62%, 100% 46%, 100% 100%, 0 100%)', transform: `translate(${split * 620}px, ${split * 190}px)`, zIndex: 31 }}>{world}</AbsoluteFill>
      {cutK < 14 && <Shears id={tl.id} f={f} snip w={420} style={{ left: interpolate(cutK, [0, 12], [-420, 1180], CLAMP), top: interpolate(cutK, [0, 12], [1540, 300], CLAMP), transform: 'rotate(-10deg)', zIndex: 33 }} />}
    </>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#1A1208', overflow: 'hidden' }}>
      {split > 0 ? halves : world}
      <Headline scene={scene} f={f} fps={fps} top={470} size={150} />
      {second && split === 0 && <AbsoluteFill style={{ zIndex: 30, pointerEvents: 'none' }}><Caption beat={beatAt(scene, f)} f={f} fps={fps} bottom={1150} /></AbsoluteFill>}
    </AbsoluteFill>
  );
};

// ════════════════════════ 2. dango_quiz — the night yatai listening quiz ════════════════════════
export const DangoQuiz: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const id = tl.id;
  const { label, lantern = '#FF8A3D', orbit = 1, gag } = scene.props as { label: string; lantern: string; orbit: number; gag?: 'snip' | 'steam' | 'run' };
  const options = (scene.props.options ?? []) as Option[];
  const answer = scene.props.answer ?? 0;
  const [bq, ba] = scene.beats;
  const t = (name: string) => cue(scene, name);
  const inAnswer = f >= ba.from;
  const countAt = t('count');
  const compareAt = t('compare');
  const gagAt = t('gag') ?? ba.from + 10;
  const markedIdx = options.findIndex((o) => o.mark);
  const focusIdx = markedIdx >= 0 ? markedIdx : answer;
  const cd = bq.countdown;
  const mood = beatAt(scene, f).po;
  const local = f - scene.from;

  // light-up schedule: when the native clip plays right after the cue, balls light one per mora across it
  const sched = (ja: { from: number; to: number } | undefined, at: number | undefined, n: number, i: number): number | undefined => {
    if (at === undefined) return undefined;
    if (ja && at <= ja.from + 2 && n > 1) return ja.from + i * Math.min(7, (ja.to - ja.from) / n);
    return at + i * 6;
  };
  const cmpBeat = scene.beats.find((b) => b.cues?.some((c) => c.do === 'compare'));
  const litBall = (i: number, ki: number): number => {
    if (!inAnswer) return 0;
    if (i === focusIdx) return pop(f, sched(ba.ja, countAt, options[i].kana.length, ki), fps, 320, 11);
    if (i === answer) return 1;
    return pop(f, sched(cmpBeat?.ja, compareAt, options[i].kana.length, ki), fps, 320, 11);
  };

  const dx = shake(f, [ba.from, gagAt, countAt], 12);
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });
  const enter = interpolate(local, [0, 14], [1.14, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const drift = orbit * Math.sin(f * 0.05) * 18 + orbit * interpolate(local, [0, scene.to - scene.from], [-24, 24]);
  const answerPop = pop(f, ba.from, fps, 190, 12);
  const gagK = pop(f, gagAt, fps, 280, 12);
  const runShake = gag === 'run' && f >= gagAt ? Math.sin((f - gagAt) * 1.7) * 16 * Math.exp(-(f - gagAt) / 14) : 0;
  const cam = (depth: number) => `translate(${-drift * depth + dx}px, ${dx * 0.4}px) scale(${(1.06 + exit * 0.7) * enter})`;

  // painted yatai: counter surface starts ~y1212 of the frame. Pô stands behind it, cups sit on it.
  const COUNTER = 1212;
  const DS = 104;
  const STEP = DS * 0.9;
  const cupY = 1150;
  const slotC = (i: number) => (i === 0 ? 205 : 875);
  const poW = inAnswer ? interpolate(answerPop, [0, 1], [560, 500]) : 560;
  const poTop = inAnswer ? interpolate(answerPop, [0, 1], [720, mood === 'bow' ? 660 : 860]) : 720;

  const wrongFall = (i: number) => {
    const k = Math.min(1, pop(f, ba.from + 2, fps, 340, 9));
    return { y: interpolate(k, [0, 1], [0, 760]), rot: interpolate(k, [0, 1], [0, i === 0 ? -60 : 60]), op: interpolate(k, [0, 0.7, 1], [1, 1, 0], CLAMP) };
  };

  const cmpIdx = focusIdx !== answer ? focusIdx : compareAt !== undefined ? 1 - answer : -1;
  const cmpAt = focusIdx !== answer ? countAt : compareAt;
  const PITCH = 128;
  const nMax = Math.max(...options.map((o) => o.kana.length));
  const rowX0 = 540 - ((nMax - 1) * PITCH) / 2;
  const CW = 330;
  const CH = CW * (448 / 700);

  return (
    <AbsoluteFill style={{ backgroundColor: '#0E0B14', overflow: 'hidden' }}>
      <Backdrop src={BG(id, 'bg-yatai')} transform={cam(0.45)} />
      {/* distant lanterns (blurred) + near lanterns swinging at the edges */}
      <AbsoluteFill style={{ transform: cam(0.6), transformOrigin: '50% 50%', zIndex: 2 }}>
        <Lantern id={id} f={f} x={330} y={700} h={120} color={lantern} i={5} blur={3} />
        <Lantern id={id} f={f} x={640} y={720} h={100} color={lantern} i={7} blur={4} />
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: cam(1.2), transformOrigin: '50% 50%', zIndex: 4 }}>
        <Lantern id={id} f={f} x={-60} y={380} h={300} color={lantern} i={0} />
        <Lantern id={id} f={f} x={960} y={360} h={320} color={lantern} i={2} />
      </AbsoluteFill>
      <SoundRings f={f} from={bq.ja?.from} to={bq.ja?.to} x={540} y={700} color={lantern} />

      {/* Pô behind the counter */}
      <AbsoluteFill style={{ transform: cam(0.9), transformOrigin: '50% 50%', zIndex: 6 }}>
        <PoSprite tl={tl} mood={mood} k={f} style={{ left: 540 - poW / 2 + orbit * -20, top: poTop, width: poW, height: poW }} />
      </AbsoluteFill>
      {/* the counter, cut from the same painting, in front of Pô */}
      <Backdrop src={BG(id, 'bg-yatai')} transform={cam(0.45)} clipTop={COUNTER} z={7} />
      <AbsoluteFill style={{ transform: cam(0.45), transformOrigin: '50% 50%', zIndex: 7, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: COUNTER, height: 120, background: `linear-gradient(180deg, ${lantern}40, transparent)`, mixBlendMode: 'screen' }} />
      </AbsoluteFill>

      {/* skewers in cups (question), cards above */}
      <AbsoluteFill style={{ transform: cam(1), transformOrigin: '50% 50%', zIndex: 10 }}>
        {options.map((o, i) => {
          const isAns = i === answer;
          const fall = inAnswer && !isAns ? wrongFall(i) : { y: 0, rot: 0, op: 1 };
          if (fall.op <= 0.01) return null;
          const inP = pop(f, bq.from + i * 7, fps, 190, 13);
          const n = o.kana.length;
          const stickLen = n * STEP + DS * 1.4;
          const cardP = isAns ? answerPop : 0;
          const cardL = (i === 0 ? 40 : 1080 - 40 - CW) + (inAnswer && isAns ? interpolate(cardP, [0, 1], [0, 540 - CW / 2 - (i === 0 ? 40 : 1080 - 40 - CW)]) : 0);
          const cardT = inAnswer && isAns ? interpolate(cardP, [0, 1], [330, 290]) : 330;
          return (
            <div key={i} style={{ position: 'absolute', inset: 0, opacity: fall.op, transform: `translateY(${fall.y}px)` }}>
              {!inAnswer && (
                <>
                  <div style={{ position: 'absolute', left: slotC(i) - 100, top: cupY + 120, width: 200, height: 36, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,0.55), transparent 70%)' }} />
                  <div
                    style={{
                      position: 'absolute',
                      left: slotC(i) - DS / 2,
                      top: cupY + 40 - stickLen,
                      width: DS,
                      height: stickLen,
                      transform: `perspective(1400px) translateX(${(1 - inP) * (i ? 560 : -560)}px) translateZ(${(1 - inP) * -700}px) rotateY(${(1 - inP) * (i ? -540 : 540) + orbit * 8}deg) rotateZ(${(i ? 1 : -1) * 4 + Math.sin(f * 0.07 + i) * 1.5}deg)`,
                      transformOrigin: '50% 100%',
                      opacity: interpolate(inP, [0, 0.15], [0, 1], CLAMP),
                    }}
                  >
                    <Stick id={id} len={stickLen + 30} vertical style={{ left: DS / 2 - Math.max(14, (stickLen + 30) * 0.035) / 2, top: -30 }} />
                    {o.kana.map((k, ki) => (
                      <div key={ki} style={{ position: 'absolute', left: 0, top: 10 + ki * STEP }}>
                        <Ball id={id} kana={k} i={ki} size={DS} lit={0} f={f} />
                      </div>
                    ))}
                  </div>
                  <Img src={ART(id, 'cup')} style={{ position: 'absolute', left: slotC(i) - 78, top: cupY, width: 156, height: 158, filter: 'drop-shadow(0 8px 6px rgba(0,0,0,0.4))' }} />
                </>
              )}
              <Painted
                src={ART(id, 'tag-card')}
                w={CW}
                h={CH}
                panel={PLANK}
                style={{ left: cardL, top: cardT, opacity: interpolate(inP, [0, 0.15], [0, 1], CLAMP), transform: `rotate(${(i ? 1 : -1) * (inAnswer && isAns ? 0 : 3) + Math.sin(f * 0.08 + i) * 1.5 + fall.rot * 0.3}deg) scale(${inAnswer && isAns ? 1 + cardP * 0.12 : 1})`, transformOrigin: '50% 0', zIndex: 13 }}
              >
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: [...o.jp].length >= 4 ? 50 : 62, lineHeight: 1.1, color: INK, whiteSpace: 'nowrap' }}>{o.jp}</div>
                  <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: o.vi.length > 14 ? 26 : 32, lineHeight: 1.15, color: inAnswer && isAns ? '#2E7D4F' : '#6B4A33', whiteSpace: 'nowrap' }}>{o.vi}</div>
                </div>
                <div style={{ position: 'absolute', left: -26, top: -30, width: 60, height: 60, borderRadius: 999, backgroundColor: inAnswer && isAns ? GREEN : YELLOW, border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 36, color: inAnswer && isAns ? '#FFFFFF' : INK }}>
                  {inAnswer && isAns ? '✓' : 'AB'[i]}
                </div>
              </Painted>
            </div>
          );
        })}

        {/* answer: skewers laid sideways, rows aligned mora-for-mora */}
        {inAnswer && (
          <div style={{ position: 'absolute', inset: 0, transform: `translateX(${runShake}px)`, zIndex: 14 }}>
            <Row id={id} kana={options[answer].kana} lit={options[answer].kana.map((_, ki) => litBall(answer, ki))} mark={options[answer].mark} f={f} fps={fps} size={112} pitch={PITCH} x0={rowX0} top={590} popIn={ba.from + 4} />
            {cmpIdx >= 0 && cmpAt !== undefined && f >= cmpAt - 2 && (
              <>
                <div style={{ position: 'absolute', left: Math.max(20, rowX0 - 120), top: 790, ...outlined(9), fontSize: 42, color: '#FFE2A8' }}>vs</div>
                <Row id={id} kana={options[cmpIdx].kana} lit={options[cmpIdx].kana.map((_, ki) => litBall(cmpIdx, ki))} mark={options[cmpIdx].mark} f={f} fps={fps} size={112} pitch={PITCH} x0={rowX0} top={770} popIn={cmpAt} />
              </>
            )}
          </div>
        )}

        {/* countdown: three dango on a skewer above Pô, one pops off per second */}
        {cd && f >= cd.from && !inAnswer && (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 600, zIndex: 16 }}>
            {(() => {
              const k = Math.min(cd.sec, Math.max(0, Math.floor((f - cd.from) / fps)));
              const show = cd.sec - k;
              const flip = pop(f, cd.from + k * fps, fps, 300, 11);
              return (
                <div style={{ position: 'absolute', left: 0, right: 0, top: -120, textAlign: 'center', ...outlined(14), fontSize: 120, lineHeight: 1, color: show > 0 ? YELLOW : '#9BE3A8', transform: `perspective(600px) rotateX(${(1 - flip) * -95}deg)`, transformOrigin: '50% 100%' }}>
                  {show > 0 ? show : 'GO!'}
                </div>
              );
            })()}
            <Stick id={id} len={480} style={{ left: 300, top: 52 }} />
            {[0, 1, 2].map((i) => {
              const g = pop(f, cd.from + (cd.sec - 1 - i) * fps, fps, 340, 10);
              return (
                <div key={i} style={{ position: 'absolute', left: 350 + i * 130, top: 0, transform: `translate(${g * (i % 2 ? 360 : -360)}px, ${-g * g * 560}px) rotate(${g * (i % 2 ? 170 : -170)}deg)`, opacity: 1 - g }}>
                  <Ball id={id} kana="" i={i} size={110} lit={1} f={f} />
                </div>
              );
            })}
          </div>
        )}

        <ConfettiBurst f={f} at={ba.from + 3} cx={540} cy={640} count={26} />

        {gag === 'snip' && (
          <>
            {gagK > 0 && gagK < 1.05 && <Shears id={id} f={f} snip w={260} style={{ left: interpolate(gagK, [0, 1], [160, 760], CLAMP), top: 980, transform: 'rotate(-20deg)', zIndex: 24 }} />}
            <Fur id={id} f={f} at={gagAt} cx={540} cy={1000} burst count={7} z={24} />
            <JpSticker f={f} fps={fps} at={gagAt} jp="チョキン" x={820} y={980} size={62} />
          </>
        )}
        {gag === 'steam' && f >= gagAt && (
          <>
            <AbsoluteFill style={{ pointerEvents: 'none', background: `radial-gradient(circle at 50% 55%, transparent 40%, rgba(200,40,30,${0.26 * Math.max(0, Math.sin(Math.min(1, (f - gagAt) / 26) * Math.PI))}) 96%)`, zIndex: 15 }} />
            <SteamPuffs f={f} x={540} y={1000} count={6} color="#FFD0C8" />
            <JpSticker f={f} fps={fps} at={gagAt} jp="ムカッ" x={820} y={1000} size={70} />
          </>
        )}
        {gag === 'run' && f >= gagAt && (
          <>
            <SpeedLines f={f} at={gagAt} color="#FFE2A8" opacity={0.22} count={28} cx={540} cy={760} innerR={340} />
            <JpSticker f={f} fps={fps} at={gagAt} jp="ダッシュ!" x={220} y={1000} size={62} bg={'#2F5FB8'} rot={7} />
          </>
        )}
      </AbsoluteFill>

      {/* foreground bokeh drifting faster than everything (depth) */}
      <AbsoluteFill style={{ transform: cam(1.9), transformOrigin: '50% 50%', zIndex: 18, pointerEvents: 'none' }}>
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: ((i * 263 + f * (i % 2 ? 0.5 : -0.4)) % 1250) - 80, top: 1300 + ((i * 211) % 260) + Math.sin(f * 0.1 + i) * 20, width: 90 + (i % 3) * 40, height: 90 + (i % 3) * 40, borderRadius: 999, backgroundColor: lantern, opacity: 0.1, filter: 'blur(14px)' }} />
        ))}
      </AbsoluteFill>
      <Grade tint="rgba(255,170,90,0.06)" z={19} />
      <TopBar tl={tl} />
      {label && !inAnswer && (
        <div style={{ position: 'absolute', top: 240, left: 0, right: 0, display: 'flex', justifyContent: 'center', zIndex: 20 }}>
          <div style={{ backgroundColor: YELLOW, border: `5px solid ${INK}`, borderRadius: 999, padding: '5px 34px 2px', fontFamily: FONT, fontWeight: 900, fontSize: 40, color: INK, boxShadow: `5px 5px 0 rgba(30,16,8,0.7)`, transform: 'rotate(-1.5deg)' }}>{label}</div>
        </div>
      )}
      {exit === 0 && <AbsoluteFill style={{ zIndex: 30, pointerEvents: 'none' }}><Caption beat={beatAt(scene, f)} f={f} fps={fps} bottom={1580} /></AbsoluteFill>}
    </AbsoluteFill>
  );
};

// ════════════════════════ 3. dango_score — "cậu đúng mấy câu?" ════════════════════════
export const DangoScore: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const id = tl.id;
  const t = (name: string) => cue(scene, name);
  const scoreAt = t('score');
  const flipAt = t('flipback');
  const signs = (scene.props.sign as string[]) ?? ['美容院', '病院'];
  const local = f - scene.from;
  const zoom = interpolate(local, [0, 16], [1.16, 1.04], { ...CLAMP, easing: Easing.out(Easing.cubic) }) + 0.01 * Math.sin(local * 0.05);
  const drum = pop(f, scoreAt, fps, 260, 10);
  const dx = shake(f, [scene.from + 2, scoreAt, flipAt], 12);
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });
  const cam = `translate(${dx}px, ${dx * 0.4}px) scale(${zoom * (1 + drum * 0.04) * (1 + exit * 0.6)})`;
  const rolling = scoreAt === undefined || f < scoreAt;
  const num = rolling ? Math.floor(local / 3) % 4 : null;
  const flip = pop(f, flipAt, fps, 160, 12);
  const showBack = flip > 0.5;
  const CW = 600;
  const CH = CW * (448 / 700);

  return (
    <AbsoluteFill style={{ backgroundColor: '#1A1020', overflow: 'hidden' }}>
      <Backdrop src={BG(id, 'bg-hospital')} transform={cam} />
      {/* text on the clinic's own sign (x190–874, y304–524): 美容院 flips to 病院 + red cross */}
      <AbsoluteFill style={{ transform: cam, transformOrigin: '50% 50%', zIndex: 2 }}>
        <div style={{ position: 'absolute', left: 220, top: 330, width: 624, height: 170, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, transform: `perspective(900px) rotateX(${flip * 180 - (showBack ? 180 : 0)}deg)` }}>
          {showBack && (
            <div style={{ width: 96, height: 96, borderRadius: 16, backgroundColor: '#FFFFFF', border: `5px solid ${RED}`, position: 'relative' }}>
              <div style={{ position: 'absolute', left: '50%', top: '50%', width: 22, height: 62, marginLeft: -11, marginTop: -31, backgroundColor: RED, borderRadius: 4 }} />
              <div style={{ position: 'absolute', left: '50%', top: '50%', width: 62, height: 22, marginLeft: -31, marginTop: -11, backgroundColor: RED, borderRadius: 4 }} />
            </div>
          )}
          <span style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 118, letterSpacing: 8, color: showBack ? '#2B3A55' : '#D2457F', textShadow: showBack ? 'none' : '0 0 18px rgba(255,95,174,0.6)' }}>{showBack ? signs[1] : signs[0]}</span>
        </div>
        {showBack && (
          <div style={{ position: 'absolute', left: 820, top: 300, width: 70, height: 70, borderRadius: 999, backgroundColor: GREEN, border: `5px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 44, color: '#FFFFFF', transform: `scale(${pop(f, flipAt === undefined ? undefined : flipAt + 6, fps, 320, 10)}) rotate(10deg)` }}>✓</div>
        )}
      </AbsoluteFill>
      <TopBar tl={tl} />

      {/* three score dango on one skewer */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 600, height: 240, zIndex: 8 }}>
        <Stick id={id} len={860} style={{ left: 110, top: 104 }} />
        {[0, 1, 2].map((i) => {
          const p = pop(f, scene.from + 4 + i * 5, fps, 240, 11);
          const lit = scoreAt === undefined ? 1 : Math.max(0.3, pop(f, scoreAt + i * 4, fps, 300, 11));
          return (
            <div key={i} style={{ position: 'absolute', left: 170 + i * 270, top: 0, opacity: p > 0 ? 1 : 0, transform: `translateY(${(1 - p) * -500 + Math.sin(f * 0.12 + i * 2) * 8}px) rotate(${Math.sin(f * 0.1 + i) * 6}deg)` }}>
              <Ball id={id} kana={['１', '２', '３'][i]} i={i} size={210} lit={lit} f={f} />
            </div>
          );
        })}
      </div>

      {/* the question on a paper tag */}
      <Painted src={ART(id, 'tag-card')} w={CW} h={CH} panel={PLANK} style={{ left: 30, top: 900, zIndex: 9, transform: `rotate(${-3 + Math.sin(f * 0.08) * 1.5}deg) scale(${1 + drum * 0.1})`, transformOrigin: '50% 0' }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: INK }}>CẬU ĐÚNG</span>
          <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 120, lineHeight: 0.9, color: rolling ? '#2F5FB8' : '#D2452C' }}>{rolling ? num : '?'}</span>
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: INK }}>/3 CÂU?</span>
        </div>
      </Painted>

      {/* Pô eating on the doorstep */}
      <div style={{ position: 'absolute', left: 610, top: 1400, width: 400, height: 50, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(30,16,8,0.45), transparent 70%)', zIndex: 10 }} />
      <PoSprite tl={tl} mood={beatAt(scene, f).po} k={f} style={{ left: 560, top: 930, width: 500, height: 500, zIndex: 11 }} />
      <ConfettiBurst f={f} at={scoreAt} cx={540} cy={700} count={24} />
      <Grade tint="rgba(255,170,120,0.06)" z={15} />
      {exit === 0 && <AbsoluteFill style={{ zIndex: 30, pointerEvents: 'none' }}><Caption beat={beatAt(scene, f)} f={f} fps={fps} bottom={1590} /></AbsoluteFill>}
    </AbsoluteFill>
  );
};
