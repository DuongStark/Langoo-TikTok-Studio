import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { STAGES } from './stages';
import { Hook } from './hooks';
import { TransitionWipe, YtSubToast } from './fx';
import { PhotoMemeDiary } from './PhotoMemeDiary';
import { Beat, Els, Scene, Timeline } from './types';
import { BLUE, Card, FONT, HAND, INK, L, ORANGE, PAPER, Pill, RED, GREEN, TINTS, YELLOW, loadFonts, pop, JP_SANS } from './ui';

const SLIDE = 9; // frames: new page slides over the old one — never a black frame
const SRC_FPS = 24;

const elsAt = (scene: Scene, f: number, isFirst: boolean): Els => {
  const els: Els = {};
  for (const name of scene.start) els[name] = isFirst ? -1000 : scene.from;
  for (const b of scene.beats) if (b.from <= f) for (const name of b.show) {
    // a cue with the element's name holds the reveal until Pô actually says it
    const at = b.cues?.find((c) => c.do === name)?.at ?? b.from;
    if (at <= f) els[name] = at;
  }
  return els;
};

const SceneBg: React.FC<{ scene: Scene }> = ({ scene }) => {
  const tint = TINTS[scene.tint];
  // opt-in painted backdrop for a card stage (e.g. hd03 ends on the clinic painting instead of the dotted tint)
  if (scene.props?.bgArt)
    return (
      <AbsoluteFill style={{ backgroundColor: tint.bg }}>
        <Img src={staticFile(scene.props.bgArt)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(20,12,6,0.25), rgba(20,12,6,0.45))' }} />
      </AbsoluteFill>
    );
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

/** Host character (Pô or Lu) — one continuous performance: mood loops, pops on every mood change, bobs while talking, punches in on reactions. */
const Po: React.FC<{ tl: Timeline; beats: Beat[]; i: number; f: number }> = ({ tl, beats, i, f }) => {
  const { fps } = useVideoConfig();
  const beat = beats[i];
  let run = i;
  while (run > 0 && beats[run - 1].po === beat.po) run--;
  const runStart = beats[run].from;
  const mood = tl.moods[beat.po];
  const span = Math.max(1, mood.b - mood.a);
  const k = Math.floor(((f - runStart) / fps) * SRC_FPS) % (2 * span);
  const idx = mood.b === mood.a ? mood.a : mood.a + (k <= span ? k : 2 * span - k);
  const folder = tl.host === 'lu' ? 'shiba_frames' : 'po_frames';
  const src = staticFile(`${folder}/${mood.emotion}/f_${String(idx + 1).padStart(4, '0')}.webp`);

  const enter = runStart === 0 ? 1 : pop(f, runStart, fps, 230, 11);
  const zin = pop(f, beat.from, fps, 190, 13);
  const zoom = beat.zoom ? zin : i > 0 && beats[i - 1].zoom ? 1 - zin : 0;
  const talking = f - beat.from < beat.say.doneAt;
  const bob = talking ? Math.abs(Math.sin((f - beat.from) * 0.55)) * 9 : 0;
  const hostComp = tl.host === 'lu' && beat.po !== 'idle' ? 1.22 : 1;
  // close-up grows DOWN from the hat (body slips behind the dialog box) so it never covers the stage
  const scale = interpolate(enter, [0, 1], [0.86, 1]) * (1 + 0.22 * zoom) * hostComp;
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

/** Dialog box = the caption. A long line is shown one short phrase at a time (say.chunks): each phrase
 *  appears whole when Pô starts saying it, words already spoken are solid, the rest of the phrase is faint. */
const Dialog: React.FC<{ beat: Beat; f: number; host?: 'po' | 'lu' }> = ({ beat, f, host }) => {
  const { fps } = useVideoConfig();
  const local = f - beat.from;
  let shown = 0;
  for (const [mf, chars] of beat.say.marks) if (mf <= local) shown = chars;
  const total = beat.say.segs.reduce((n, s) => n + s.t.length, 0);
  const chunks = beat.say.chunks ?? [[0, total, 0]];
  let ci = 0;
  chunks.forEach(([, , at], i) => (at <= local ? (ci = i) : null));
  const [c0, c1, cAt] = chunks[ci];
  // Japanese glyphs count double for width; the box is sized for the longest phrase so it never jumps.
  const widthOf = (a: number, b: number) => {
    let n = 0, cur = 0;
    for (const s of beat.say.segs) {
      n += Math.max(0, Math.min(b, cur + s.t.length) - Math.max(a, cur)) * (s.jp ? 2 : 1);
      cur += s.t.length;
    }
    return n;
  };
  const weight = Math.max(...chunks.map(([a, b]) => widthOf(a, b)));
  const size = weight > 150 ? 42 : weight > 105 ? 46 : weight > 44 ? 52 : 56;
  const perLine = Math.floor(800 / (size * 0.5));
  const lines = Math.max(2, Math.ceil(weight / perLine));
  const boxH = Math.max(L.dialogBottom - L.dialogTop, 70 + lines * size * 1.3);
  const bump = pop(f, beat.from, fps, 300, 14);
  const phrase = ci === 0 ? 1 : pop(f, beat.from + cAt, fps, 380, 16);
  const done = local > beat.say.doneAt + 4;
  let cursor = 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: L.dialogLeft,
        right: L.dialogRight,
        top: L.dialogBottom - boxH,
        height: boxH,
        transform: `translateY(${interpolate(bump, [0, 1], [12, 0])}px)`,
      }}
    >
      <Card style={{ height: '100%', padding: '44px 40px 0', boxSizing: 'border-box' }} shadow={10} radius={34}>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: size,
            lineHeight: 1.3,
            color: INK,
            wordBreak: 'keep-all',
            opacity: interpolate(phrase, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `translateY(${interpolate(phrase, [0, 1], [10, 0])}px)`,
          }}
        >
          {beat.say.segs.map((s, i) => {
            const from = cursor;
            cursor += s.t.length;
            let a = Math.max(c0, from) - from;
            let b = Math.min(c1, cursor) - from;
            if (b <= a) return null;
            if (from + a === c0) while (a < b && s.t[a] === ' ') a++;
            if (from + b === c1) while (b > a && s.t[b - 1] === ' ') b--;
            const said = Math.max(a, Math.min(b, shown - from));
            const style: React.CSSProperties = s.jp
              ? { fontFamily: JP_SANS, color: BLUE, fontWeight: 700, padding: '0 4px' }
              : s.en
                ? { fontFamily: FONT, color: BLUE, fontWeight: 800, padding: '0 4px' }
                : s.hl
                  ? { color: ORANGE, fontWeight: 800 }
                  : {};
            return (
              <span key={i} style={style}>
                {s.t.slice(a, said)}
                <span style={{ opacity: 0.3 }}>{s.t.slice(said, b)}</span>
              </span>
            );
          })}
        </div>
      </Card>
      <Pill bg={host === 'lu' ? ORANGE : BLUE} color="#FFFFFF" size={38} style={{ position: 'absolute', left: 30, top: -30, padding: '2px 28px 0' }}>
        {host === 'lu' ? 'Lu' : 'Pô'}
      </Pill>
      {done && (
        <svg width="34" height="26" viewBox="0 0 34 26" style={{ position: 'absolute', right: 34, bottom: 22 + Math.abs(Math.sin(f * 0.25)) * 8 }}>
          <polygon points="2,2 32,2 17,24" fill={ORANGE} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
};

const Stamp: React.FC<{ beat: Beat; f: number; low?: boolean }> = ({ beat, f, low }) => {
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
        top: low ? 1040 : 912,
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

const ClassicDiary: React.FC<Timeline> = (tl) => {
  loadFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const si = Math.max(0, tl.scenes.findIndex((s) => f >= s.from && f < s.to));
  const scene = tl.scenes[si];
  const beats = tl.scenes.flatMap((s) => s.beats);
  const bi = Math.max(0, beats.findIndex((b) => f >= b.from && f < b.to));
  if (scene.stage === 'hook' || (scene.stage === 'langoo' && scene.props?.set)) {
    const tr = scene.props?.transition as 'iris' | 'slash' | 'curtain' | 'blinds' | 'zoom' | 'dots' | undefined;
    const prev = si > 0 ? tl.scenes[si - 1] : undefined;
    const trDur = 11;
    const inTr = !!tr && !!prev && (prev.stage === 'hook' || !!prev.props?.set) && f - scene.from < trDur;
    const activeNudge = scene.beats.find((b) => b.ytSubNudge !== undefined && f >= b.ytSubNudge && f <= b.ytSubNudge + Math.round(2.6 * fps))?.ytSubNudge;
    return (
      <AbsoluteFill>
        <Audio src={staticFile(tl.audioSrc)} />
        {inTr && <Hook tl={tl} scene={prev} f={scene.from - 1} fps={fps} />}
        {inTr ? (
          <TransitionWipe kind={tr} progress={(f - scene.from) / trDur} color={scene.props?.transitionColor ?? YELLOW}>
            <Hook tl={tl} scene={scene} f={f} fps={fps} />
          </TransitionWipe>
        ) : (
          <Hook tl={tl} scene={scene} f={f} fps={fps} />
        )}
        {activeNudge !== undefined && <YtSubToast f={f} fps={fps} at={activeNudge} />}
      </AbsoluteFill>
    );
  }
  // the hook ends on a camera push, so the next page lands with a zoom instead of sliding in
  const afterHook = si > 0 && tl.scenes[si - 1].stage === 'hook';
  const land = afterHook ? interpolate(f - scene.from, [0, 8], [1.14, 1], { easing: Easing.out(Easing.cubic), extrapolateRight: 'clamp' }) : 1;
  const sliding = si > 0 && !afterHook && f - scene.from < SLIDE;
  const slide = sliding
    ? interpolate(f - scene.from, [0, SLIDE], [1080, 0], { easing: Easing.out(Easing.cubic), extrapolateRight: 'clamp' })
    : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: TINTS[scene.tint].bg, transform: land > 1 ? `scale(${land})` : undefined }}>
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

      <Stamp beat={beats[bi]} f={f} low={scene.stage === 'versus'} />
      <Dialog beat={beats[bi]} f={f} host={tl.host} />
    </AbsoluteFill>
  );
};

export const PoDiary: React.FC<Timeline> = (tl) =>
  tl.photoMeme ? <PhotoMemeDiary {...tl} /> : <ClassicDiary {...tl} />;
