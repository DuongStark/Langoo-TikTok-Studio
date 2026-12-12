// Shared helpers for the 12/2026 batch of sets: spoken caption strip, spring helper, cue lookup by name.
import React from 'react';
import { spring } from 'remotion';
import { SetProps, textOf } from '../kit';
import { FONT, JP_SANS } from '../ui';

export type BeatT = SetProps['scene']['beats'][number];
export type TL = SetProps['tl'];
export const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const lerp = (p: number, a: number, b: number) => a + (b - a) * p;
export const sp = (f: number, at: number | undefined, fps: number, stiffness = 260, damping = 15) =>
  at === undefined || f < at ? 0 : spring({ frame: f - at, fps, config: { stiffness, damping, mass: 0.7 } });
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** absolute frame of every named cue in the episode; missing names fall back to `fb` */
export const cueMap = (tl: TL) => {
  const beats = tl.scenes.flatMap((s) => s.beats);
  const all = beats.flatMap((b) => b.cues ?? []);
  return {
    at: (name: string, fb = 1e9) => all.find((q) => q.do === name)?.at ?? fb,
    beat: (id: string) => beats.find((b) => b.id === id),
  };
};

export const jaOn = (beat: BeatT, f: number) => !!beat.ja && f >= beat.ja.from && f < beat.ja.to;

export type CapTheme = { bg: string; ink: string; hl: string; jp: string; border: string; radius?: number; shadow?: string; font?: string };

/** spoken caption: one phrase at a time, each word lights up when Pô says it */
export const Caption: React.FC<{ beat: BeatT; f: number; fps: number; theme: CapTheme; top?: number }> = ({ beat, f, fps, theme, top = 1400 }) => {
  const local = f - beat.from;
  const full = textOf(beat);
  const chunks = beat.say.chunks ?? [[0, full.length, 0] as [number, number, number]];
  const [c0, c1] = chunks.filter((c) => c[2] <= local).at(-1) ?? chunks[0];
  const words = [...full.matchAll(/\S+/g)].filter((m) => (m.index ?? 0) >= c0 && (m.index ?? 0) < c1);
  if (!words.length) return null;
  const weight = [...full.slice(c0, c1).trim()].reduce((s, ch) => s + (/[\u3040-\u30ff\u4e00-\u9fff]/.test(ch) ? 2 : 1), 0);
  const size = weight <= 22 ? 78 : weight <= 34 ? 68 : weight <= 48 ? 60 : 54;
  const segAt = (pos: number) => {
    let cur = 0;
    for (const s of beat.say.segs) if (pos < (cur += s.t.length)) return s;
    return undefined;
  };
  return (
    <div style={{ position: 'absolute', left: 40, top, width: 900, height: 190, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
      <div
        style={{
          backgroundColor: theme.bg,
          border: `4px solid ${theme.border}`,
          borderRadius: theme.radius ?? 14,
          boxShadow: theme.shadow ?? '7px 8px 0 rgba(20,14,10,0.3)',
          padding: '10px 24px 4px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          columnGap: Math.ceil(size * 0.34),
        }}
      >
        {words.map((m, i) => {
          const at0 = m.index ?? 0;
          const mark = beat.say.marks.find(([, ce]) => ce > at0);
          const when = beat.from + (mark ? mark[0] : 0);
          const spoken = f >= when;
          const seg = segAt(at0);
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                fontFamily: seg?.jp ? JP_SANS : theme.font ?? FONT,
                fontWeight: 800,
                fontSize: size,
                lineHeight: 1.18,
                color: seg?.hl ? theme.hl : seg?.jp ? theme.jp : theme.ink,
                opacity: spoken ? 1 : 0.28,
                transform: `scale(${spoken ? lerp(sp(f, when, fps, 380, 15), 1.14, 1) : 1})`,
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
