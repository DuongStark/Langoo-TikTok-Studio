import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { STAGES } from './stages';
import { Beat, Els, Scene, Timeline } from './types';
import { BLUE, Card, FONT, HAND, INK, L, ORANGE, PAPER, Pill, RED, GREEN, TINTS, YELLOW, loadFonts, pop } from './ui';

const SLIDE = 9; // frames: new page slides over the old one — never a black frame
const SRC_FPS = 24;

const elsAt = (scene: Scene, f: number, isFirst: boolean): Els => {
  const els: Els = {};
  for (const name of scene.start) els[name] = isFirst ? -1000 : scene.from;
  for (const b of scene.beats) if (b.from <= f) for (const name of b.show) els[name] = b.from;
  return els;
};

const SceneBg: React.FC<{ scene: Scene }> = ({ scene }) => {
  const tint = TINTS[scene.tint];
  return (
    <AbsoluteFill style={{ backgroundColor: tint.bg }}>
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(${tint.dot} 2.4px, transparent 2.4px)`, backgroundSize: '40px 40px' }} />
      <div style={{ position: 'absolute', inset: 20, borderRadius: 36, border: `4px solid ${tint.frame}` }} />
    </AbsoluteFill>
  );
};

const SceneStage: React.FC<{ tl: Timeline; scene: Scene; f: number; isFirst: boolean }> = ({ tl, scene, f, isFirst }) => {
  const { fps } = useVideoConfig();
  const Stage = STAGES[scene.stage];
  const beat = scene.beats.find((b) => f >= b.from && f < b.to) ?? scene.beats[scene.beats.length - 1];
  const jaOn = !!beat.ja && f >= beat.ja.from && f < beat.ja.to;
  return <Stage f={f} fps={fps} scene={scene} els={elsAt(scene, f, isFirst)} jaOn={jaOn} tl={tl} />;
};

/** Pô — one continuous performance: mood loops, pops on every mood change, bobs while talking, punches in on reactions. */
const Po: React.FC<{ tl: Timeline; beats: Beat[]; i: number; f: number }> = ({ tl, beats, i, f }) => {
  const { fps } = useVideoConfig();
  const beat = beats[i];
  let run = i;
  while (run > 0 && beats[run - 1].po === beat.po) run--;
  const runStart = beats[run].from;
  const mood = tl.moods[beat.po];
  const span = Math.max(1, mood.b - mood.a);
  const k = Math.floor(((f - runStart) / fps) * SRC_FPS) % (2 * span);
  const idx = mood.a + (k <= span ? k : 2 * span - k);
  const src = staticFile(`po_frames/${mood.emotion}/f_${String(idx + 1).padStart(4, '0')}.webp`);

  const enter = runStart === 0 ? 1 : pop(f, runStart, fps, 230, 11);
  const zin = pop(f, beat.from, fps, 190, 13);
  const zoom = beat.zoom ? zin : i > 0 && beats[i - 1].zoom ? 1 - zin : 0;
  const talking = f - beat.from < beat.say.doneAt;
  const bob = talking ? Math.abs(Math.sin((f - beat.from) * 0.55)) * 9 : 0;
  // close-up grows DOWN from the hat (body slips behind the dialog box) so it never covers the stage
  const scale = interpolate(enter, [0, 1], [0.86, 1]) * (1 + 0.22 * zoom);
  return (
    <div
      style={{
        position: 'absolute',
        left: L.poLeft,
        top: L.poTop,
        width: L.poSize,
        height: L.poSize,
        transform: `translateY(${-bob}px) scale(${scale})`,
        transformOrigin: zoom > 0 ? '50% 16%' : '50% 86%',
        filter: 'drop-shadow(0 10px 0 rgba(48,28,18,0.16))',
      }}
    >
      <Img src={src} style={{ width: '100%', height: '100%' }} />
    </div>
  );
};

/** Dialog box = the caption. Text types on in sync with Pô's voice; layout never reflows. */
const Dialog: React.FC<{ beat: Beat; f: number }> = ({ beat, f }) => {
  const { fps } = useVideoConfig();
  const local = f - beat.from;
  let shown = 0;
  for (const [mf, chars] of beat.say.marks) if (mf <= local) shown = chars;
  const total = beat.say.segs.reduce((n, s) => n + s.t.length, 0);
  const size = total > 58 ? 46 : total > 40 ? 50 : 56;
  const bump = pop(f, beat.from, fps, 300, 14);
  const done = local > beat.say.doneAt + 4;
  let cursor = 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: L.dialogLeft,
        right: L.dialogRight,
        top: L.dialogTop,
        height: L.dialogBottom - L.dialogTop,
        transform: `translateY(${interpolate(bump, [0, 1], [12, 0])}px)`,
      }}
    >
      <Card style={{ height: '100%', padding: '44px 40px 0', boxSizing: 'border-box' }} shadow={10} radius={34}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.24, color: INK, wordBreak: 'keep-all' }}>
          {beat.say.segs.map((s, i) => {
            const vis = Math.max(0, Math.min(s.t.length, shown - cursor));
            cursor += s.t.length;
            const style: React.CSSProperties = s.hl ? { color: ORANGE, fontWeight: 800 } : {};
            return (
              <span key={i} style={style}>
                {s.t.slice(0, vis)}
                <span style={{ opacity: 0 }}>{s.t.slice(vis)}</span>
              </span>
            );
          })}
        </div>
      </Card>
      <Pill bg={BLUE} color="#FFFFFF" size={38} style={{ position: 'absolute', left: 30, top: -30, padding: '2px 28px 0' }}>
        Pô
      </Pill>
      {done && (
        <svg width="34" height="26" viewBox="0 0 34 26" style={{ position: 'absolute', right: 34, bottom: 22 + Math.abs(Math.sin(f * 0.25)) * 8 }}>
          <polygon points="2,2 32,2 17,24" fill={ORANGE} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
};

const Stamp: React.FC<{ beat: Beat; f: number }> = ({ beat, f }) => {
  const { fps } = useVideoConfig();
  if (!beat.stamp || f < beat.from + beat.stamp.at) return null;
  const p = pop(f, beat.from + beat.stamp.at, fps, 320, 12);
  const out = interpolate(f, [beat.to - 4, beat.to], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const color = beat.stamp.tone === 'green' ? GREEN : RED;
  return (
    <div
      style={{
        position: 'absolute',
        left: 44,
        top: 912,
        transformOrigin: 'left center',
        transform: `rotate(-9deg) scale(${interpolate(p, [0, 1], [2.6, 1])})`,
        opacity: Math.min(out, interpolate(p, [0, 0.25], [0, 1], { extrapolateRight: 'clamp' })),
        border: `8px solid ${color}`,
        borderRadius: 22,
        padding: '6px 30px',
        backgroundColor: 'rgba(255,253,247,0.96)',
        fontFamily: HAND,
        fontWeight: 700,
        fontSize: 62,
        lineHeight: 1.25,
        color,
        boxShadow: `6px 6px 0 ${INK}`,
      }}
    >
      {beat.stamp.text}
    </div>
  );
};

export const PoDiary: React.FC<Timeline> = (tl) => {
  loadFonts();
  const f = useCurrentFrame();
  const si = Math.max(0, tl.scenes.findIndex((s) => f >= s.from && f < s.to));
  const scene = tl.scenes[si];
  const beats = tl.scenes.flatMap((s) => s.beats);
  const bi = Math.max(0, beats.findIndex((b) => f >= b.from && f < b.to));
  const sliding = si > 0 && f - scene.from < SLIDE;
  const slide = sliding
    ? interpolate(f - scene.from, [0, SLIDE], [1080, 0], { easing: Easing.out(Easing.cubic), extrapolateRight: 'clamp' })
    : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: TINTS[scene.tint].bg }}>
      <Audio src={staticFile(tl.audioSrc)} />
      {sliding && <SceneBg scene={tl.scenes[si - 1]} />}
      <AbsoluteFill style={{ transform: `translateX(${slide}px)`, boxShadow: sliding ? '-30px 0 50px rgba(0,0,0,0.35)' : 'none' }}>
        <SceneBg scene={scene} />
      </AbsoluteFill>

      <Po tl={tl} beats={beats} i={bi} f={f} />

      {sliding && (
        <AbsoluteFill style={{ clipPath: `inset(0 ${1080 - slide}px 0 0)` }}>
          <SceneStage tl={tl} scene={tl.scenes[si - 1]} f={scene.from - 1} isFirst={si - 1 === 0} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ transform: `translateX(${slide}px)` }}>
        <SceneStage tl={tl} scene={scene} f={f} isFirst={si === 0} />
      </AbsoluteFill>

      {/* persistent series tag — replaces the 3.5s title bumper */}
      <div style={{ position: 'absolute', top: L.tagTop, left: L.stageLeft, right: L.stageRight, display: 'flex', justifyContent: 'space-between' }}>
        <Pill bg={PAPER} color={BLUE} size={tl.tag.length > 24 ? 31 : 36} style={{ padding: '4px 24px 0 12px' }}>
          <Img src={staticFile('brand/langoo_logo.png')} style={{ width: 44, height: 44, borderRadius: 10, marginBottom: 4 }} />
          {tl.tag}
        </Pill>
        {scene.stage !== 'langoo' && (
          <Pill bg={YELLOW} size={34} style={{ padding: '4px 24px 0' }}>
            {tl.url}
          </Pill>
        )}
      </div>

      <Stamp beat={beats[bi]} f={f} />
      <Dialog beat={beats[bi]} f={f} />
    </AbsoluteFill>
  );
};
