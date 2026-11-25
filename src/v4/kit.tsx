// Building blocks for full-bleed scenes (sets). Timing comes only from beat.cues and say.marks; nothing here decides what a scene looks like.
import React from 'react';
import { Img, interpolate, staticFile } from 'remotion';
import { Beat, Scene, Timeline } from './types';
import { BLUE, FONT, INK, L, PAPER, Pill, YELLOW, pop } from './ui';

export const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const EXIT = 8; // frames of the closing camera push
const SRC_FPS = 24;

export const textOf = (b: Beat) => b.say.segs.map((s) => s.t).join('');
const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
export const cue = (scene: Scene, name: string) => scene.beats.flatMap((b) => b.cues ?? []).find((c) => c.do === name)?.at;
export const beatAt = (scene: Scene, f: number) => scene.beats.find((b) => f >= b.from && f < b.to) ?? scene.beats[scene.beats.length - 1];
/** decaying shake after each hit */
export const shake = (f: number, hits: (number | undefined)[], amp: number) =>
  hits.reduce<number>((n, at) => (at === undefined || f < at ? n : n + Math.sin((f - at) * 2.4) * amp * Math.exp(-(f - at) / 5)), 0);

// Newer Veo-generated sets (09..20) were cropped wider to preserve props (blanket/mic/sparkles),
// making Pô's body appear ~22% smaller than sets 01..08. Compensate automatically so Pô stays big & consistent!
const PO_SCALE_COMP: Record<string, number> = {
  eat: 1.18,
  cry: 1.24,
  panic: 1.22,
  bow: 1.32,
  phone: 1.2,
  blanket: 1.18,
  smug: 1.24,
  sing: 1.18,
  nervous: 1.22,
  study: 1.2,
  angry: 1.22,
  dizzy: 1.2,
};

export const PoSprite: React.FC<{ tl: Timeline; mood: string; k: number; style: React.CSSProperties }> = ({ tl, mood, k, style }) => {
  const m = tl.moods[mood];
  const span = Math.max(1, m.b - m.a);
  const n = Math.floor((k / tl.fps) * SRC_FPS) % (2 * span);
  const idx = m.a + (n <= span ? n : 2 * span - n);
  const comp = PO_SCALE_COMP[mood] ?? 1;
  const mergedTransform = comp !== 1 ? `${style.transform ? style.transform + ' ' : ''}scale(${comp})` : style.transform;
  return (
    <Img
      src={staticFile(`po_frames/${m.emotion}/f_${String(idx + 1).padStart(4, '0')}.webp`)}
      style={{ position: 'absolute', transformOrigin: '50% 62%', ...style, transform: mergedTransform }}
    />
  );
};

/** Co-star sprite (e.g., Shiba mascot in public/shiba_frames/<emotion>/f_0001.webp). */
export const CastSprite: React.FC<{ folder: string; emotion: string; a: number; b: number; k: number; fps: number; style: React.CSSProperties }> = ({
  folder,
  emotion,
  a,
  b,
  k,
  fps,
  style,
}) => {
  const span = Math.max(1, b - a);
  const n = Math.floor((k / fps) * SRC_FPS) % (2 * span);
  const idx = b === a ? a : a + (n <= span ? n : 2 * span - n);
  return <Img src={staticFile(`${folder}/${emotion}/f_${String(idx + 1).padStart(4, '0')}.webp`)} style={{ position: 'absolute', ...style }} />;
};

export const SHIBA_MOODS = {
  idle:     { emotion: '00_idle',           a: 0,  b: 0  },
  coffee:   { emotion: '01_idle_coffee',    a: 6,  b: 92 },
  wave:     { emotion: '02_wave_hello',     a: 4,  b: 72 },
  shock:    { emotion: '03_shock_hook',     a: 10, b: 82 },
  point:    { emotion: '04_point_explain',  a: 12, b: 90 },
  think:    { emotion: '05_think_confused', a: 10, b: 88 },
  eureka:   { emotion: '06_eureka_idea',    a: 12, b: 88 },
  cheer:    { emotion: '07_happy_cheer',    a: 18, b: 88 },
  deadline: { emotion: '08_deadline_tired', a: 12, b: 90 },
  laugh:    { emotion: '09_laugh_tease',    a: 12, b: 88 },
  laptop:   { emotion: '10_laptop_type',    a: 10, b: 90 },
} as const;

export type ShibaMood = keyof typeof SHIBA_MOODS;

export const ShibaSprite: React.FC<{ mood: ShibaMood; k: number; fps: number; style: React.CSSProperties }> = ({ mood, k, fps, style }) => {
  const m = SHIBA_MOODS[mood];
  // Animated Lu frames (01..10) fill ~65% height vs 81% on idle — scale up 1.22x to stay crisp & match Pô!
  const comp = mood === 'idle' ? 1 : 1.22;
  const mergedTransform = comp !== 1 ? `${style.transform ? style.transform + ' ' : ''}scale(${comp})` : style.transform;
  return (
    <CastSprite
      folder="shiba_frames"
      emotion={m.emotion}
      a={m.a}
      b={m.b}
      k={k}
      fps={fps}
      style={{ transformOrigin: '50% 62%', ...style, transform: mergedTransform }}
    />
  );
};

export const LU_MOODS = SHIBA_MOODS;
export type LuMood = ShibaMood;
export const LuSprite = ShibaSprite;

export const outlined = (stroke: number): React.CSSProperties => ({
  fontFamily: FONT,
  fontWeight: 800,
  WebkitTextStroke: `${stroke}px ${INK}`,
  paintOrder: 'stroke fill',
  whiteSpace: 'nowrap',
});

/** The cover line: complete at frame 0, and it is the very sentence Pô is saying — each word kicks as it is spoken. */
export const Headline: React.FC<{ scene: Scene; f: number; fps: number; top: number; accent?: string; size?: number }> = ({ scene, f, fps, top, accent = YELLOW, size = 178 }) => {
  const beat = scene.beats[0];
  const toks = [...textOf(beat).matchAll(/\S+/g)];
  let next = 0;
  const spokenAt = (w: string) => {
    const i = toks.findIndex((t, k) => k >= next && norm(t[0]) === norm(w));
    if (i < 0) return undefined;
    next = i + 1;
    const mark = beat.say.marks.find(([, ce]) => ce > (toks[i].index ?? 0));
    return mark ? beat.from + mark[0] : undefined;
  };
  const out = interpolate(f, [beat.to - 5, beat.to], [1, 0], CLAMP);
  return (
    <div style={{ position: 'absolute', top, left: 40, right: 40, textAlign: 'center', opacity: out, transform: `translateY(${(1 - out) * -60}px)` }}>
      {scene.props.lines.map((l: { t: string; accent?: boolean }, i: number) => {
        const fs = Math.min(l.accent ? size : size * 0.78, Math.floor(950 / (l.t.length * 0.6)));
        return (
          <div key={i} style={{ ...outlined(Math.round(fs * 0.15)), fontSize: fs, lineHeight: 1.04, color: l.accent ? accent : '#FFFFFF', display: 'flex', justifyContent: 'center', gap: fs * 0.24 }}>
            {l.t.split(' ').map((w, j) => {
              const at = spokenAt(w);
              const p = at === undefined || f < at ? 1 : pop(f, at, fps, 330, 11);
              return (
                <span key={j} style={{ display: 'inline-block', transform: `scale(${interpolate(p, [0, 1], [1.2, 1])}) rotate(${interpolate(p, [0, 1], [j % 2 ? 4 : -4, 0])}deg)` }}>
                  {w}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

/** Big spoken captions: one phrase at a time, every word lands when Pô says it. No card, no faint text to read ahead. */
export const Caption: React.FC<{ beat: Beat; f: number; fps: number; bottom: number }> = ({ beat, f, fps, bottom }) => {
  const local = f - beat.from;
  const full = textOf(beat);
  const chunks = beat.say.chunks ?? [[0, full.length, 0] as [number, number, number]];
  const [k0, k1] = chunks.filter((c) => c[2] <= local).at(-1) ?? chunks[0];
  // inside a phrase, stop at the end of a sentence: the question stands alone on screen
  const now = beat.say.marks.filter(([mf]) => mf <= local).at(-1)?.[1] ?? 1;
  const ends = [...full.matchAll(k1 - k0 > 30 ? /[.?!…,]\s/g : /[.?!…]\s/g)].map((m) => (m.index ?? 0) + 2);
  const c0 = Math.max(k0, ...ends.filter((e) => e < now), 0);
  const c1 = Math.min(k1, ...ends.filter((e) => e >= now && e > c0));
  const n = full.slice(c0, c1).trim().length;
  const size = n <= 24 ? Math.max(72, Math.min(100, Math.floor(930 / (n * 0.53)))) : 82;
  const hl = (pos: number) => {
    let n = 0;
    for (const s of beat.say.segs) if (pos < (n += s.t.length)) return s;
    return undefined;
  };
  return (
    <div style={{ position: 'absolute', left: 40, right: 110, bottom: 1920 - bottom, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 20px' }}>
      {[...full.matchAll(/\S+/g)].map((m, i) => {
        const at0 = m.index ?? 0;
        if (at0 < c0 || at0 >= c1) return null;
        const mark = beat.say.marks.find(([, ce]) => ce > at0);
        const at = beat.from + (mark ? mark[0] : 0);
        const p = pop(f, at, fps, 360, 13);
        const seg = hl(at0);
        return (
          <span key={i} style={{ ...outlined(13), fontSize: size, lineHeight: 1.2, color: seg?.hl ? YELLOW : '#FFFFFF', opacity: p > 0 ? 1 : 0, display: 'inline-block', transform: `scale(${interpolate(p, [0, 1], [0.6, 1])})` }}>
            {m[0]}
          </span>
        );
      })}
    </div>
  );
};

/** Persistent top series pill for full-bleed body sets (hidden in frame-0 hooks per PLAYBOOK §3d). */
export const TopBar: React.FC<{ tl: Timeline; hideUrl?: boolean }> = ({ tl, hideUrl }) => (
  <div style={{ position: 'absolute', top: L.tagTop, left: L.stageLeft, right: L.stageRight, display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 20 }}>
    <Pill bg={PAPER} color={BLUE} size={tl.tag.length > 24 ? 31 : 36} style={{ padding: '4px 24px 0 12px' }}>
      <Img src={staticFile('brand/langoo_logo.png')} style={{ width: 44, height: 44, borderRadius: 10, marginBottom: 4 }} />
      {tl.tag}
    </Pill>
    {!hideUrl && (
      <Pill bg={YELLOW} size={34} style={{ padding: '4px 24px 0' }}>
        {tl.url}
      </Pill>
    )}
  </div>
);

export type SetProps = { tl: Timeline; scene: Scene; f: number; fps: number };
