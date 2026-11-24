import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, interpolate, interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { Beat, PhotoEdit, Scene, Timeline } from './types';
import { FONT, JP_SANS, L, loadFonts, pop } from './ui';

const DARK = '#171b22';
const WHITE = '#fff9ed';
const ACID = '#eaff62';
const RED = '#e24632';
const PAPER = '#f4ebd5';

const progress = (f: number, length: number) =>
  interpolate(f, [0, length], [0, 1], {
    easing: Easing.inOut(Easing.sin), extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });

const area: React.CSSProperties = {
  position: 'absolute', left: L.stageLeft, right: L.dialogRight, top: 330,
};

const inkLabel: React.CSSProperties = {
  display: 'inline-block', backgroundColor: DARK, color: WHITE,
  padding: '9px 24px 3px', fontSize: 38, fontWeight: 800, lineHeight: 1.15,
};

function viewAt(tl: Timeline, frame: number) {
  const scene = tl.scenes.find((item) => frame >= item.from && frame < item.to) ?? tl.scenes[0];
  const beat = scene.beats.find((item) => frame >= item.from && frame < item.to) ?? scene.beats[0];
  const edits = scene.beats.flatMap((item) => item.edits ?? []).filter((edit) => edit.at <= frame);
  const shown = new Set([...scene.start, ...scene.beats.filter((item) => item.from <= frame).flatMap((item) => item.show)]);
  return { scene, beat, edits, shown };
}

type View = ReturnType<typeof viewAt>;

const poPlacement: Record<string, { left: number; top: number; width: number }> = {
  statement: { left: 378, top: 747, width: 635 },
  word: { left: 307, top: 876, width: 545 },
  list: { left: 52, top: 823, width: 590 },
  example: { left: 390, top: 786, width: 590 },
  langoo: { left: 313, top: 926, width: 485 },
};

const photoPlacement: Record<string, { left: number; top: number; width: number; height: number; angle: number }> = {
  statement: { left: 91, top: 525, width: 645, height: 550, angle: -5 },
  list: { left: 527, top: 815, width: 405, height: 392, angle: 6 },
  example: { left: 103, top: 792, width: 588, height: 458, angle: -5 },
};

const PhotoCard: React.FC<{ stage: Scene['stage']; edits: PhotoEdit[]; f: number; fps: number }> = ({ stage, edits, f, fps }) => {
  const placement = photoPlacement[stage];
  const photo = edits.at(-1);
  if (!placement || !photo?.photo) return null;
  const previous = edits.at(-2);
  const dissolve = previous ? progress(f - photo.at, fps * 0.42) : 1;
  const { angle, ...position } = placement;
  return (
    <div style={{
      position: 'absolute', ...position, padding: 15, boxSizing: 'border-box',
      transform: `translateY(${5 * Math.sin(f / 27)}px) rotate(${angle + 1.4 * (1 - dissolve)}deg)`,
      borderRadius: 33, background: WHITE, boxShadow: '0 22px 0 #11192c80, 0 34px 80px #11192c73',
    }}>
      <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', borderRadius: 19, background: '#d3c4ad' }}>
        {previous?.photo && dissolve < 1 && (
          <Img src={staticFile(previous.photo)} style={{
            position: 'absolute', width: '100%', height: '100%', objectFit: 'cover',
            transform: `scale(${1.03 + 0.08 * progress(f - previous.at, fps * 4)})`,
          }} />
        )}
        <Img src={staticFile(photo.photo)} style={{
          position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', opacity: dissolve,
          transform: `scale(${1.03 + 0.08 * progress(f - photo.at, fps * 4)})`,
        }} />
      </div>
    </div>
  );
};

const Meme: React.FC<{ tl: Timeline; scene: Scene; beat: Beat; f: number; edit: PhotoEdit; close: boolean }> = ({ tl, scene, beat, f, edit, close }) => {
  const mood = tl.moods[close ? 'sleepy' : beat.po];
  const age = Math.max(0, f - edit.at);
  const span = Math.max(1, mood.b - mood.a);
  const travel = Math.floor(age * 24 / tl.fps) % (2 * span);
  const index = mood.a + Math.min(travel, 2 * span - travel);
  const source = staticFile(`po_frames/${mood.emotion}/f_${String(index + 1).padStart(4, '0')}.webp`);
  const enter = edit.at === 0 ? 1 : progress(f - edit.at, tl.fps * 0.46);
  const scale = 0.93 + 0.07 * enter;
  const lift = 22 * (1 - enter) + Math.sin(age / 15) * 6;
  const placement = close ? { left: -30, top: 208, width: 1060 } : poPlacement[scene.stage];
  return (
    <Img src={source} style={{
      position: 'absolute', ...placement,
      transform: `translateY(${lift}px) scale(${scale})`,
      filter: close ? 'drop-shadow(0 22px 0 #1a1823)' : 'drop-shadow(0 14px 2px #191e314f)',
    }} />
  );
};

const Lettering: React.FC<{ scene: Scene; split: boolean; f: number; beat: Beat; fps: number }> = ({ scene, split, f, beat, fps }) => {
  const p = split ? progress(f - beat.from, fps * 0.47) : 0;
  return (
    <div style={{ display: 'flex', justifyContent: 'center', fontFamily: JP_SANS, fontSize: 148, fontWeight: 900, textAlign: 'center' }}>
      {scene.props.chars.map(({ c, gloss }: { c: string; gloss: string }, i: number) => (
        <div key={c} style={{ transform: `translateX(${(i === 0 ? -1 : 1) * 36 * p}px)` }}>
          <div>{c}</div>
          <div style={{ height: 58, lineHeight: 0 }}>
            <span style={{ ...inkLabel, fontFamily: FONT, background: RED, opacity: p, transform: `translateY(${-12 * (1 - p)}px)` }}>{gloss}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

const Shot: React.FC<{ tl: Timeline; view: View; f: number }> = ({ tl, view, f }) => {
  const { scene, beat, edits, shown } = view;
  const meme = edits.filter((edit) => edit.meme).at(-1);
  const close = meme?.meme === 'close';
  const paper = scene.stage === 'word' || scene.stage === 'example';
  const stageColor = close || scene.stage === 'langoo' ? RED : paper ? PAPER : DARK;
  const checks = edits.filter((edit) => edit.tick);
  const jaStart = scene.beats.find((item) => item.ja)?.ja?.from;
  const kanaIn = jaStart === undefined ? 1 : progress(f - jaStart, tl.fps * 0.29);
  const translationIn = beat.ja ? progress(f - beat.ja.to, tl.fps * 0.28) : Number(shown.has('vi'));
  const meaningBeat = scene.beats.find((item) => item.show.includes('meaning'));
  const meaningIn = meaningBeat ? progress(f - meaningBeat.from, tl.fps * 0.42) : 1;
  const stampAt = (meme?.at ?? f) + (tl.photoMeme?.hitFrames ?? 0);
  const stamp = pop(f, stampAt, tl.fps, 220, 16);

  return (
    <AbsoluteFill style={{ backgroundColor: stageColor, color: paper ? DARK : WHITE, fontFamily: FONT, overflow: 'hidden' }}>
      {!paper && !close && scene.stage !== 'langoo' && (
        <AbsoluteFill style={{
          background: 'radial-gradient(ellipse at 67% 45%, #324a68 0%, #202c43 46%, #151c2c 90%)',
        }}>
          <AbsoluteFill style={{ backgroundImage: 'repeating-linear-gradient(145deg, transparent 0 53px, #d6e4ff12 54px 57px)' }} />
        </AbsoluteFill>
      )}
      {paper && (
        <AbsoluteFill style={{
          backgroundImage: 'linear-gradient(90deg, transparent 8%, #c56f688c 8% 9.2%, transparent 9.2%), repeating-linear-gradient(transparent 0 68px, #1a213425 69px 71px)',
        }} />
      )}
      {scene.stage === 'langoo' && (
        <AbsoluteFill style={{ background: 'linear-gradient(145deg, #aa252b 0% 28%, transparent 28% 68%, #bd2f2b 68%), repeating-linear-gradient(-42deg, transparent 0 46px, #a72a1f45 46px 53px)' }} />
      )}
      {close && (
        <AbsoluteFill style={{ background: 'repeating-conic-gradient(from 6deg at 47% 40%, #181b2744 0deg 4deg, transparent 4deg 15deg), radial-gradient(ellipse at 45% 43%, #f58c49 0%, #b82439 76%)' }} />
      )}
      {!close && <PhotoCard stage={scene.stage} edits={edits.filter((edit) => edit.photo)} f={f} fps={tl.fps} />}
      {meme && <Meme tl={tl} scene={scene} beat={beat} f={f} edit={meme} close={close} />}
      {scene.stage === 'statement' && (
        <div style={{ ...area, top: 309 }}>
          {scene.props.lines.map((line: { t: string; accent?: boolean }) => (
            <div key={line.t} style={{ fontSize: line.accent ? 106 : 81, lineHeight: 0.97, fontWeight: 800, color: line.accent ? ACID : WHITE, textShadow: '0 5px 24px #16191f, 0 4px 0 #171b22' }}>
              {line.t}
            </div>
          ))}
        </div>
      )}
      {scene.stage === 'word' && (
        <div style={{ ...area, top: 289, textAlign: 'center' }}>
          <div style={{ ...inkLabel, transform: 'rotate(-3deg)' }}>{scene.props.label}</div>
          <Lettering scene={scene} split={shown.has('gloss')} f={f} beat={scene.beats.find((item) => item.show.includes('gloss')) ?? beat} fps={tl.fps} />
          <div style={{ fontFamily: JP_SANS, fontSize: 63, fontWeight: 700, marginTop: 12, color: '#283752', opacity: kanaIn, transform: `translateY(${9 * (1 - kanaIn)}px)` }}>{tl.word.kana}</div>
          {shown.has('meaning') && (
            <div style={{
              display: 'inline-block', background: ACID, marginTop: 39, padding: '14px 29px 4px',
              fontSize: 66, fontWeight: 800, opacity: meaningIn,
              transform: `translateY(${24 * (1 - meaningIn)}px) rotate(${-3 * meaningIn}deg)`,
              borderBottom: `9px solid ${DARK}`,
            }}>
              {scene.props.meaning}
            </div>
          )}
        </div>
      )}
      {scene.stage === 'list' && !close && (
        <div style={{ ...area, top: 307, display: 'grid', gap: 17 }}>
          <div><span style={inkLabel}>{scene.props.label}</span></div>
          {scene.props.rows.map((row: { l: string; r: string }, i: number) => {
            const checked = checks[i] ? progress(f - checks[i].at, tl.fps * 0.30) : 0;
            return (
              <div key={row.l} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                background: interpolateColors(checked, [0, 1], [WHITE, ACID]), color: DARK,
                transform: `rotate(${i % 2 ? 1.5 : -1.8}deg)`,
                padding: '14px 28px 7px', borderLeft: `12px solid ${interpolateColors(checked, [0, 1], [RED, '#528341'])}`,
                fontSize: 55, fontWeight: 800, boxShadow: '7px 11px 0 #1a182280',
              }}>
                <span>{row.l}</span>
                <span style={{ position: 'relative', width: 50, textAlign: 'center' }}>
                  <span style={{ opacity: 1 - checked }}>···</span>
                  <span style={{ position: 'absolute', inset: 0, opacity: checked, transform: `scale(${0.65 + 0.35 * checked})` }}>✓</span>
                </span>
              </div>
            );
          })}
        </div>
      )}
      {close && (
        <div style={{
          ...area, top: 1020, textAlign: 'center', fontSize: 144, lineHeight: 1,
          color: ACID, fontWeight: 800, letterSpacing: -3, textShadow: '8px 9px 0 #221822',
          transform: `translateY(${-36 * (1 - stamp)}px) rotate(${-8 + 3 * (1 - stamp)}deg) scale(${1 + (1 - stamp) * 0.24})`,
          opacity: progress(f - stampAt, tl.fps * 0.21),
        }}>
          {scene.props.rows?.at(-1)?.r}
        </div>
      )}
      {scene.stage === 'example' && (
        <div style={{ ...area, top: 325, textAlign: 'center', transform: 'rotate(-2deg)' }}>
          <span style={inkLabel}>{scene.props.label}</span>
          <div style={{
            marginTop: 32, padding: '38px 22px', background: '#fffaf0eb',
            borderBlock: `8px solid ${DARK}`, fontFamily: JP_SANS, fontWeight: 900, fontSize: 68,
            color: interpolateColors(kanaIn, [0, 1], ['#484651', DARK]),
          }}>
            {scene.props.jp}
          </div>
          <div style={{ marginTop: 22, fontSize: 60, fontWeight: 800, opacity: translationIn, transform: `translateY(${16 * (1 - translationIn)}px)` }}>
            {scene.props.vi}
          </div>
        </div>
      )}
      {scene.stage === 'langoo' && (
        <div style={{ ...area, top: 303, textAlign: 'center' }}>
          <div style={{ background: PAPER, color: DARK, border: `8px solid ${DARK}`, boxShadow: `12px 14px 0 ${DARK}`, padding: '25px 22px', transform: 'rotate(-3deg)' }}>
            <div style={{ fontSize: 100, fontWeight: 900, fontFamily: JP_SANS }}>{tl.word.jp}</div>
            <div style={{ fontSize: 51, fontFamily: JP_SANS }}>{tl.word.kana}</div>
            <div style={{ fontSize: 53, fontWeight: 800, marginTop: 10 }}>{tl.word.meaning}</div>
          </div>
          <div style={{ ...inkLabel, background: ACID, color: DARK, fontSize: 55, marginTop: 43 }}>{tl.url}</div>
          <div style={{ fontSize: 41, fontWeight: 800, lineHeight: 1.2, marginTop: 29 }}>{scene.props.teaser}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const Subtitle: React.FC<{ beat: Beat; f: number }> = ({ beat, f }) => {
  const local = f - beat.from;
  const plain = beat.say.segs.map(({ t }) => t).join('');
  const chunk = beat.say.chunks?.filter((item) => item[2] <= local).at(-1) ?? [0, plain.length, 0];
  const [start, end] = chunk;
  let offset = 0;
  return (
    <div style={{
      position: 'absolute', bottom: 390, left: 65, right: 155,
      fontFamily: FONT, fontSize: 55, lineHeight: 1.28, fontWeight: 800,
      color: WHITE, textAlign: 'center', textShadow: '0 4px 0 #161820, 0 0 12px #000',
    }}>
      <span style={{ background: '#161820e8', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '2px 14px 0' }}>
        {beat.say.segs.map((seg, i) => {
          const from = offset;
          offset += seg.t.length;
          const a = Math.max(start, from) - from;
          const b = Math.min(end, offset) - from;
          if (b <= a) return null;
          return <span key={i} style={{ color: seg.hl || seg.jp ? ACID : WHITE, fontFamily: seg.jp ? JP_SANS : FONT }}>{seg.t.slice(a, b)}</span>;
        })}
      </span>
    </div>
  );
};

export const PhotoMemeDiary: React.FC<Timeline> = (tl) => {
  loadFonts();
  const f = useCurrentFrame();
  const view = viewAt(tl, f);
  const edit = view.edits.filter((item) => item.slash || item.motion).at(-1);
  const timing = tl.photoMeme!;
  const length = edit?.slash === 'hit' ? timing.hitFrames : timing.revealFrames;
  const p = edit ? progress(f - edit.at, length) : 1;
  const moving = !!edit && p < 1;
  const slash = moving && !!edit.slash;
  const sceneFade = view.scene.from > 0 && !view.edits.some((item) => item.at === view.scene.from && (item.slash || item.motion))
    ? progress(f - view.scene.from, timing.hitFrames) : 1;
  const previousFrame = moving ? edit.at - 1 : view.scene.from - 1;
  const usePrevious = moving || sceneFade < 1;
  const edge = -26 + p * 152;
  const diagonal = (width: number) => `polygon(${edge + 25 - width}% 0, ${edge + 25 + width}% 0, ${edge - 25 + width}% 100%, ${edge - 25 - width}% 100%)`;
  const clip = slash
    ? `polygon(0 0, ${edge + 25}% 0, ${edge - 25}% 100%, 0 100%)`
    : moving && edit.motion === 'flip' ? `inset(0 0 ${(1 - p) * 100}% 0)` : undefined;

  return (
    <AbsoluteFill style={{ background: DARK, overflow: 'hidden' }}>
      <Audio src={staticFile(tl.audioSrc)} />
      {usePrevious && <Shot tl={tl} view={viewAt(tl, previousFrame)} f={previousFrame} />}
      <AbsoluteFill style={{
        clipPath: clip, opacity: sceneFade,
        transform: moving && edit.motion === 'slide' ? `translateX(${(1 - p) * 100}%)` : undefined,
      }}>
        <Shot tl={tl} view={view} f={f} />
      </AbsoluteFill>
      {slash && <>
        <AbsoluteFill style={{ clipPath: diagonal(4.1), background: edit.slash === 'hit' ? DARK : RED }} />
        <AbsoluteFill style={{ clipPath: diagonal(1.35), background: edit.slash === 'hit' ? ACID : WHITE }} />
      </>}
      <div style={{
        position: 'absolute', top: L.tagTop, left: L.stageLeft, right: L.dialogRight,
        display: 'flex', justifyContent: 'space-between', gap: 18, alignItems: 'start',
        fontFamily: FONT,
      }}>
        <div style={inkLabel}>{tl.tag}</div>
        {view.scene.stage !== 'langoo' && <div style={{ ...inkLabel, fontSize: 32, backgroundColor: ACID, color: DARK }}>{tl.url}</div>}
      </div>
      <Subtitle beat={view.beat} f={f} />
    </AbsoluteFill>
  );
};
