// Hybrid Blender 2.5D miniature izakaya diorama + bold 2D overlay for `hn01-ngon-5-cap`.
// Background: `public/episodes/hn01-ngon-5-cap/bg3d/f_XXXX.jpg` (scripts/blender_hn01.py — planked counter + ledge props,
// matte ceramics and carved Kifuda 木札 menu tags, noren / koushi wall / chochin bokeh behind, one camera angle per level).
// Overlay: big Pô that changes place and mood every level, Lu's single surprise cameo at `やばい`, TV-size captions,
// 5-level progress strip. The last frames rebuild the cover so the video loops.
import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile } from 'remotion';
import { LuSprite, PoSprite, SetProps, beatAt, cue, textOf } from '../kit';
import { ConfettiBurst, FollowToast } from '../fx';
import { FONT, pop } from '../ui';

const PAPER = '#FAF6EE';
const SUMI = '#1C1917';
const INK_SUB = '#685F55';
const PAPER_LINE = '#D7C8B0';
const VERMILION = '#C8321F';
const MOSS = '#56773A';
const CEDAR = '#B0662B';
const OCHRE = '#B87D28';
const SAKURA = '#D2456B';
const GOLD = '#FFD970';
const HARD = `6px 6px 0 ${SUMI}`;
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// One entry per level: label + where the actor stands (never the same corner twice in a row).
const LEVELS = [
  { key: 'lv1', idx: 1, jp: 'おいしい', romaji: 'oishii', vi: 'NGON (LỊCH SỰ)', color: MOSS, mood: 'wave', left: 14, top: 1000, size: 440, flip: false },
  { key: 'lv2', idx: 2, jp: 'うまい', romaji: 'umai', vi: 'NGON GHÊ! (BẠN BÈ)', color: CEDAR, mood: 'eat', left: 612, top: 1000, size: 440, flip: true },
  { key: 'lv3', idx: 3, jp: 'めっちゃうまい', romaji: 'meccha umai', vi: 'NGON CỰC KỲ!', color: OCHRE, mood: 'eureka', left: 10, top: 990, size: 450, flip: false },
  { key: 'lv4', idx: 4, jp: 'やばい', romaji: 'yabai', vi: 'NGON ĐIÊN ĐẢO!', color: VERMILION, mood: 'eureka', left: 624, top: 990, size: 440, flip: false },
  { key: 'lv5', idx: 5, jp: 'ほっぺが落ちそう', romaji: 'hoppe ga ochisou', vi: 'NGON MUỐN RỚT MÁ!', color: SAKURA, mood: 'cheer', left: 14, top: 990, size: 450, flip: false },
] as const;

const BG3D_RANGES: Record<string, [number, number]> = {
  hook: [1, 102],
  lv1: [103, 219],
  lv2: [220, 356],
  lv3: [357, 479],
  lv4: [480, 609],
  lv5: [610, 737],
  outro: [738, 933],
};
const END = BG3D_RANGES.outro[1];

// Cover pose of Pô: slurping right beside the left of the ramen bowl. Frame 0 and the last frame share it.
const PO_COVER = { left: 30, top: 900, size: 470, rot: 0 };

const smooth = (t: number) => {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
};

const PoBox: React.FC<{
  left: number;
  top: number;
  size: number;
  rot?: number;
  flip?: boolean;
  dx?: number;
  dy?: number;
  z?: number;
  children: React.ReactNode;
}> = ({ left, top, size, rot = 0, flip = false, dx = 0, dy = 0, z = 32, children }) => (
  <div
    style={{
      position: 'absolute',
      left,
      top,
      width: size,
      height: size,
      transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scaleX(${flip ? -1 : 1})`,
      transformOrigin: '50% 90%',
      filter: 'drop-shadow(0 12px 14px rgba(20, 12, 4, 0.38))',
      zIndex: z,
    }}
  >
    {children}
  </div>
);

const SPRITE_FILL = { width: '100%', height: '100%', left: 0, top: 0 } as const;

/** Layered paper-cut steam curling up from the ramen bowl. `t` runs through 0 at the loop point. */
const PaperSteam: React.FC<{ t: number; opacity?: number }> = ({ t, opacity = 1 }) => {
  if (opacity <= 0) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 30, opacity }}>
      {Array.from({ length: 6 }).map((_, i) => {
        const p = (((t * 0.016 + i / 6) % 1) + 1) % 1;
        const x = 600 + i * 38 + Math.sin(p * 6.3 + i * 1.7) * 44;
        const y = 900 - p * 470;
        return (
          <svg
            key={i}
            width={96}
            height={260}
            viewBox="-12 0 108 260"
            style={{
              position: 'absolute',
              left: x,
              top: y,
              opacity: Math.sin(Math.min(1, p * 1.12) * Math.PI) ** 0.6,
              transform: `scale(${0.75 + p * 0.75 + (i % 3) * 0.12}) rotate(${Math.sin(p * 5 + i) * 9}deg) scaleX(${i % 2 ? -1 : 1})`,
              filter: 'drop-shadow(4px 7px 5px rgba(34, 22, 10, 0.28))',
            }}
          >
            <path
              d="M22,252 C-12,196 60,164 30,112 C6,72 54,46 38,6 C72,46 30,78 58,118 C92,168 22,196 50,252 Z"
              fill={i % 2 ? '#FFFDF5' : '#F6EEDC'}
              stroke="rgba(70, 48, 26, 0.42)"
              strokeWidth="3"
            />
          </svg>
        );
      })}
    </div>
  );
};

const CoverTitle: React.FC<{ local: number; opacity?: number }> = ({ local, opacity = 1 }) => (
  <div style={{ position: 'absolute', top: 78, left: 24, right: 24, textAlign: 'center', zIndex: 36, opacity }}>
    <div
      style={{
        display: 'inline-block',
        backgroundColor: PAPER,
        color: SUMI,
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 62,
        lineHeight: 1.06,
        padding: '10px 26px',
        border: `5px solid ${SUMI}`,
        borderRadius: 18,
        boxShadow: `7px 7px 0 ${SUMI}`,
        transform: 'rotate(-0.8deg)',
        marginBottom: 12,
      }}
    >
      NĂM CẤP ĐỘ KHEN NGON,
    </div>
    <br />
    <div
      style={{
        display: 'inline-block',
        backgroundColor: VERMILION,
        color: '#FFFDF8',
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 64,
        lineHeight: 1.06,
        padding: '9px 26px',
        border: `5px solid ${SUMI}`,
        borderRadius: 18,
        boxShadow: `7px 7px 0 ${SUMI}`,
        transform: `rotate(0.7deg) scale(${1 + 0.024 * Math.sin(local * 0.35)})`,
      }}
    >
      CẤP NĂM ÍT SÁCH DẠY!
    </div>
  </div>
);

/** 5-level progress strip `1 · 2 · 3 · 4 · 5` + langoo.org (from `lv1` onwards). */
const TopHUD: React.FC<{ activeIdx: number; opacity?: number }> = ({ activeIdx, opacity = 1 }) => {
  if (opacity <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top: 56,
        left: 34,
        right: 34,
        zIndex: 40,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        backgroundColor: PAPER,
        border: `4px solid ${SUMI}`,
        borderRadius: 18,
        padding: '10px 18px',
        boxShadow: `0 6px 0 ${SUMI}`,
        opacity,
        pointerEvents: 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {LEVELS.map((lv, i) => {
          const unlocked = lv.idx <= activeIdx;
          const current = lv.idx === activeIdx;
          return (
            <React.Fragment key={lv.key}>
              {i > 0 && (
                <div style={{ width: 16, height: 6, borderRadius: 3, backgroundColor: unlocked ? SUMI : PAPER_LINE }} />
              )}
              <div
                style={{
                  width: current ? 66 : 54,
                  height: current ? 66 : 54,
                  borderRadius: 12,
                  backgroundColor: current ? lv.color : unlocked ? '#F1E8D8' : '#F6F1E7',
                  border: current ? `3.5px solid ${SUMI}` : `2.5px solid ${unlocked ? SUMI : PAPER_LINE}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONT,
                  fontWeight: 900,
                  fontSize: current ? 42 : 32,
                  color: current ? '#FFFDF8' : unlocked ? SUMI : '#B8AA96',
                  boxShadow: current ? `3px 3px 0 ${SUMI}` : 'none',
                }}
              >
                {lv.idx}
              </div>
            </React.Fragment>
          );
        })}
      </div>
      <div
        style={{
          backgroundColor: SUMI,
          color: PAPER,
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 28,
          padding: '7px 18px',
          borderRadius: 11,
          letterSpacing: 0.4,
        }}
      >
        langoo.org
      </div>
    </div>
  );
};

/** TV-size caption slip sitting right above the 330px TikTok safe zone (hidden at frame 0 for a clean cover). */
const BigCaption: React.FC<{
  beat: SetProps['scene']['beats'][number];
  f: number;
  fps: number;
  accent: string;
  hideAtZero?: boolean;
}> = ({ beat, f, fps, accent, hideAtZero = false }) => {
  const local = f - beat.from;
  if (hideAtZero && local < 4) return null;

  const full = textOf(beat);
  const chunks = beat.say.chunks ?? [[0, full.length, 0] as [number, number, number]];
  const [k0, k1] = chunks.filter((c) => c[2] <= local).at(-1) ?? chunks[0];
  const now = beat.say.marks.filter(([mf]) => mf <= local).at(-1)?.[1] ?? 1;
  const ends = [...full.matchAll(k1 - k0 > 30 ? /[.?!…,]\s/g : /[.?!…]\s/g)].map((m) => (m.index ?? 0) + 2);
  const c0 = Math.max(k0, ...ends.filter((e) => e < now), 0);
  const c1 = Math.min(k1, ...ends.filter((e) => e >= now && e > c0));

  const words = [...full.matchAll(/\S+/g)].filter((m) => {
    const at0 = m.index ?? 0;
    return at0 >= c0 && at0 < c1;
  });
  if (!words.length) return null;

  const phraseLen = full.slice(c0, c1).trim().length;
  const fontSize = phraseLen <= 18 ? 64 : phraseLen <= 30 ? 58 : 52;

  const hlAt = (pos: number) => {
    let cur = 0;
    for (const s of beat.say.segs) if (pos < (cur += s.t.length)) return s;
    return undefined;
  };

  return (
    <div style={{ position: 'absolute', left: 30, right: 88, bottom: 348, zIndex: 45, pointerEvents: 'none' }}>
      <div
        style={{
          backgroundColor: 'rgba(250, 246, 238, 0.97)',
          border: `4px solid ${SUMI}`,
          borderLeft: `14px solid ${accent}`,
          borderRadius: 20,
          padding: '14px 22px 12px',
          boxShadow: HARD,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '2px 14px',
        }}
      >
        {words.map((m, i) => {
          const at0 = m.index ?? 0;
          const mark = beat.say.marks.find(([, ce]) => ce > at0);
          const at = beat.from + (mark ? mark[0] : 0);
          const spoken = f >= at;
          const p = spoken ? pop(f, at, fps, 380, 15) : 0;
          const seg = hlAt(at0);
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT,
                fontWeight: 900,
                fontSize,
                lineHeight: 1.14,
                color: seg?.jp ? '#FFFDF8' : seg?.hl ? accent : SUMI,
                backgroundColor: seg?.jp ? accent : 'transparent',
                padding: seg?.jp ? '0 12px' : 0,
                borderRadius: seg?.jp ? 9 : 0,
                opacity: spoken ? 1 : 0.36,
                display: 'inline-block',
                transform: spoken ? `scale(${interpolate(p, [0, 1], [1.14, 1])})` : 'scale(1)',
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

/** Organic rising paper-cut ramen aroma curls & warm golden sparkles during the hook. */
const AromaFlecks: React.FC<{ local: number; fade: number }> = ({ local, fade }) => {
  if (fade <= 0) return null;
  const cols = ['#FAF3E0', '#F5C469', '#E88B5A', '#F9E5B4', '#D95D39'];
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 25, opacity: fade }}>
      {Array.from({ length: 14 }).map((_, i) => {
        const baseX = 95 + ((i * 193) % 880);
        const speedY = 16 + (i % 4) * 5;
        const y = 1640 - ((local * speedY + i * 175) % 1620);
        const x = baseX + Math.sin(local * 0.16 + i * 1.2) * 54;
        const rot = local * (i % 2 ? 5.0 : -4.4) + i * 33;
        const sc = 0.78 + (i % 3) * 0.28;
        const col = cols[i % cols.length];
        return (
          <svg
            key={i}
            width={44}
            height={44}
            viewBox="0 0 44 44"
            style={{
              position: 'absolute',
              left: x,
              top: y,
              transform: `rotate(${rot}deg) scale(${sc})`,
              filter: 'drop-shadow(2px 4px 3px rgba(34,22,10,0.24))',
            }}
          >
            {i % 2 === 0 ? (
              <path d="M22,3 L27,17 L41,22 L27,27 L22,41 L17,27 L3,22 L17,17 Z" fill={col} stroke={SUMI} strokeWidth="2.2" />
            ) : (
              <circle cx="22" cy="22" r="10" fill={col} stroke={SUMI} strokeWidth="2.2" />
            )}
          </svg>
        );
      })}
    </div>
  );
};

const Hn01RamenCounterScene: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const local = f - scene.from;
  const phase: string = scene.props?.phase ?? 'hook';

  const [bStart, bEnd] = BG3D_RANGES[phase] ?? [1, END];
  const frameNum = Math.max(bStart, Math.min(bEnd, bStart + local));
  const bgSrc = staticFile(`episodes/hn01-ngon-5-cap/bg3d/f_${String(frameNum).padStart(4, '0')}.jpg`);

  const lv = LEVELS.find((s) => s.key === phase);
  const accent = lv?.color ?? (phase === 'outro' ? OCHRE : VERMILION);
  const enter = spring({ frame: local, fps, config: { stiffness: 220, damping: 17 } });
  const talkBob = Math.abs(Math.sin(f * 0.42)) * 6;

  // Hook
  const ladderAt = cue(scene, 'hook_ladder') ?? scene.from + 59;
  const ladder = phase === 'hook' && f >= ladderAt ? spring({ frame: f - ladderAt, fps, config: { stiffness: 240, damping: 15 } }) : 0;
  const ladderJump = phase === 'hook' && f >= ladderAt ? Math.sin(Math.min(1, (f - ladderAt) / 11) * Math.PI) * 46 : 0;

  // Lv4 — Lu's twist
  const alarmAt = cue(scene, 'lv4_alarm') ?? scene.from + 60;
  const flipAt = cue(scene, 'lv4_flip') ?? scene.from + 105;
  const flipT = phase === 'lv4' ? interpolate(f, [flipAt, flipAt + 8], [0, 1], CLAMP) : 0;
  const flipped = flipT >= 0.5;
  const alarm = phase === 'lv4' && f >= alarmAt && !flipped ? Math.exp(-(f - alarmAt) / 16) : 0;

  // Outro
  const cta2From = scene.beats[1]?.from ?? scene.from + 65;
  const pingAt = cue(scene, 'langoo_ping') ?? cta2From + 34;
  const slurpAt = cue(scene, 'loop_slurp') ?? cta2From + 82;
  const popAt = cue(scene, 'ladder_pop') ?? scene.from + 48;
  const inCta2 = phase === 'outro' && f >= cta2From;
  const cardOut = phase === 'outro' ? interpolate(f, [cta2From, cta2From + 14], [0, 1], CLAMP) : 0;
  const home = phase === 'outro' ? smooth((f - cta2From - 10) / 56) : 0;
  const loopFade = phase === 'outro' ? interpolate(f, [slurpAt, slurpAt + 20], [0, 1], CLAMP) : 0;

  // Pô's slurp bob on the cover: same clock before and after the loop point.
  const coverBob = (t: number) => Math.sin(t * 0.5) * 4;

  return (
    <AbsoluteFill style={{ backgroundColor: '#3E2514', overflow: 'hidden' }}>
      {/* 1. BLENDER 2.5D RAMEN COUNTER RENDER */}
      <Img
        src={bgSrc}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform:
            phase === 'hook'
              ? `scale(${1.02 + 0.045 * Math.sin(local * 0.25)}) translate(${Math.sin(local * 0.19) * 18}px, ${Math.cos(local * 0.22) * 14}px)`
              : undefined,
        }}
      />

      {/* Lantern alarm pulse around the edges (keeps the centre bright) */}
      {alarm > 0 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse at 50% 42%, rgba(160, 20, 8, 0) 46%, rgba(160, 20, 8, ${(0.2 + 0.16 * Math.sin(f * 0.9)) * alarm}) 100%)`,
            pointerEvents: 'none',
            zIndex: 20,
          }}
        />
      )}

      {/* 2. HOOK — big Pô slurping beside the steaming bowl, then the Kifuda ladder pops with #5 sealed */}
      {phase === 'hook' && (
        <>
          <AromaFlecks local={local} fade={interpolate(f, [ladderAt + 12, ladderAt + 26], [1, 0], CLAMP)} />
          <PaperSteam t={local} opacity={interpolate(f, [ladderAt + 2, ladderAt + 14], [1, 0], CLAMP)} />
          <CoverTitle local={local} />

          <PoBox
            left={interpolate(ladder, [0, 1], [PO_COVER.left, 16])}
            top={interpolate(ladder, [0, 1], [PO_COVER.top, 960])}
            size={interpolate(ladder, [0, 1], [PO_COVER.size, 440])}
            dy={coverBob(local) * (1 - ladder) - ladderJump}
          >
            <PoSprite tl={tl} mood={f >= ladderAt ? 'shock' : 'eat'} k={f} style={SPRITE_FILL} />
          </PoBox>

          {f >= ladderAt + 10 && (
            <div
              style={{
                position: 'absolute',
                left: 560,
                top: 912,
                zIndex: 37,
                backgroundColor: VERMILION,
                color: '#FFFDF8',
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 62,
                lineHeight: 1.05,
                padding: '10px 26px',
                border: `5px solid ${SUMI}`,
                borderRadius: 18,
                boxShadow: `7px 7px 0 ${SUMI}`,
                transformOrigin: '80% 20%',
                transform: `rotate(${4 + Math.sin(f * 1.9) * 1.6}deg) scale(${spring({ frame: f - ladderAt - 10, fps, config: { stiffness: 300, damping: 11 } })})`,
              }}
            >
              CẤP 5 = ???
            </div>
          )}
        </>
      )}

      {/* 3. LEVELS 1/5 → 5/5 */}
      {lv && (
        <>
          <TopHUD activeIdx={lv.idx} />

          {beat.ytSubNudge !== undefined && (
            <FollowToast f={f} at={beat.ytSubNudge} fps={fps} top={phase === 'lv4' ? 1055 : 1240} />
          )}

          <div
            style={{
              position: 'absolute',
              top: 152,
              left: 42,
              right: 42,
              backgroundColor: PAPER,
              border: `4px solid ${SUMI}`,
              borderLeft: `14px solid ${lv.color}`,
              borderRadius: 18,
              padding: '8px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              transform: `scale(${interpolate(enter, [0, 1], [0.86, 1])})`,
              boxShadow: HARD,
              zIndex: 34,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div
                style={{
                  width: 76,
                  height: 76,
                  flexShrink: 0,
                  borderRadius: 14,
                  backgroundColor: lv.color,
                  border: `3.5px solid ${SUMI}`,
                  color: '#FFFDF8',
                  fontFamily: FONT,
                  fontWeight: 900,
                  fontSize: 54,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: `3px 3px 0 ${SUMI}`,
                }}
              >
                {lv.idx}
              </div>
              <div>
                <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 31, color: lv.color, lineHeight: 1.05 }}>
                  {lv.jp} · {lv.romaji}
                </div>
                <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: SUMI, lineHeight: 1.08, marginTop: 1 }}>
                  {phase === 'lv4' && !flipped ? 'NGUY HIỂM?!' : lv.vi}
                </div>
              </div>
            </div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 32, color: INK_SUB }}>{lv.idx}/5</div>
          </div>

          <PoBox
            left={lv.left}
            top={lv.top}
            size={lv.size}
            flip={lv.flip}
            dx={(1 - enter) * (lv.left > 400 ? 420 : -420) + Math.sin(f * 1.9) * 6 * alarm}
            dy={-talkBob - (phase === 'lv4' ? Math.sin(flipT * Math.PI) * 60 : 0)}
          >
            {phase === 'lv4' ? (
              <LuSprite mood="eureka" k={f} fps={fps} style={SPRITE_FILL} />
            ) : (
              <PoSprite tl={tl} mood={lv.mood} k={f} style={SPRITE_FILL} />
            )}
          </PoBox>

          {/* Quick-flip label: NGUY HIỂM → NGON ĐIÊN ĐẢO! exactly at `lv4_flip` */}
          {phase === 'lv4' && f >= alarmAt && (
            <div
              style={{
                position: 'absolute',
                left: 36,
                top: 1215,
                zIndex: 37,
                backgroundColor: flipped ? VERMILION : SUMI,
                color: flipped ? GOLD : '#FF6A4A',
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: flipped ? 60 : 64,
                lineHeight: 1.05,
                padding: '12px 26px',
                border: `5px solid ${flipped ? GOLD : '#FF6A4A'}`,
                borderRadius: 18,
                boxShadow: `7px 7px 0 ${SUMI}`,
                transformOrigin: '50% 50%',
                transform: `rotate(${-3 + Math.sin(f * 2.1) * 3 * alarm}deg) scale(${
                  spring({ frame: f - alarmAt, fps, config: { stiffness: 300, damping: 12 } }) *
                  (1 + 0.18 * Math.sin(Math.min(1, Math.max(0, (f - flipAt - 4) / 10)) * Math.PI))
                }) scaleX(${Math.max(0.04, Math.abs(Math.cos(flipT * Math.PI)))})`,
              }}
            >
              {flipped ? 'NGON ĐIÊN ĐẢO!' : 'NGUY HIỂM?!'}
            </div>
          )}

          {phase === 'lv5' && (
            <ConfettiBurst f={f} at={cue(scene, 'lv5_done') ?? scene.from + 106} cx={540} cy={650} count={24} />
          )}
        </>
      )}

      {/* 4. OUTRO — Kifuda flat-lay + comment card, then everything glides back to the cover (seamless loop) */}
      {phase === 'outro' && (
        <>
          <TopHUD activeIdx={5} opacity={1 - cardOut} />
          {loopFade > 0 && <CoverTitle local={f - END} opacity={loopFade} />}
          <PaperSteam t={f - END} opacity={loopFade} />

          {cardOut < 1 && (
            <div
              style={{
                position: 'absolute',
                left: 38,
                right: 38,
                top: 985,
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                zIndex: 34,
                opacity: 1 - cardOut,
                transform: `translateY(${cardOut * 60}px) scale(${interpolate(enter, [0, 1], [0.86, 1])})`,
              }}
            >
              <div
                style={{
                  backgroundColor: PAPER,
                  border: `4px solid ${SUMI}`,
                  borderTop: `10px solid ${VERMILION}`,
                  borderRadius: 20,
                  padding: '13px 20px',
                  textAlign: 'center',
                  boxShadow: HARD,
                }}
              >
                <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 42, color: VERMILION }}>
                  CẬU HAY KHEN NGON CẤP MẤY?! ▼
                </div>
                <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, color: SUMI, marginTop: 4 }}>
                  1. おいしい · 2. うまい · 3. めっちゃ · 4. やばい · 5. ほっぺ
                </div>
              </div>
              {scene.props?.teaser && (
                <div
                  style={{
                    backgroundColor: '#F3E5CE',
                    border: `3px solid ${SUMI}`,
                    borderRadius: 16,
                    padding: '9px 18px',
                    textAlign: 'center',
                    boxShadow: `4px 4px 0 ${SUMI}`,
                    fontFamily: FONT,
                    fontWeight: 900,
                    fontSize: 30,
                    color: SUMI,
                  }}
                >
                  {scene.props.teaser}
                </div>
              )}
            </div>
          )}

          {inCta2 && f >= pingAt && loopFade < 1 && (
            <div
              style={{
                position: 'absolute',
                top: 330,
                left: 0,
                right: 0,
                textAlign: 'center',
                zIndex: 38,
                opacity: 1 - loopFade,
              }}
            >
              <div
                style={{
                  display: 'inline-block',
                  backgroundColor: SUMI,
                  color: PAPER,
                  fontFamily: FONT,
                  fontWeight: 900,
                  fontSize: 84,
                  lineHeight: 1.05,
                  padding: '12px 40px',
                  borderRadius: 24,
                  border: `5px solid ${PAPER}`,
                  boxShadow: `8px 8px 0 ${VERMILION}`,
                  transform: `rotate(-2deg) scale(${spring({ frame: f - pingAt, fps, config: { stiffness: 280, damping: 12 } })})`,
                }}
              >
                langoo.org
              </div>
            </div>
          )}

          <PoBox
            left={interpolate(home, [0, 1], [24, PO_COVER.left])}
            top={interpolate(home, [0, 1], [1200, PO_COVER.top])}
            size={interpolate(home, [0, 1], [360, PO_COVER.size])}
            dy={-talkBob * (1 - home) + coverBob(f - END) * home}
          >
            <PoSprite
              tl={tl}
              mood={f >= slurpAt || home > 0.9 ? 'eat' : inCta2 ? 'proud' : f >= popAt ? 'point' : 'cheer'}
              k={f}
              style={SPRITE_FILL}
            />
          </PoBox>
        </>
      )}

      <BigCaption beat={beat} f={f} fps={fps} accent={accent} hideAtZero={phase === 'hook'} />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = {
  hn01_ngon: Hn01RamenCounterScene,
};
