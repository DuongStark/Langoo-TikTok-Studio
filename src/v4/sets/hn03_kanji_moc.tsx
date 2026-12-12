// Hybrid Blender 2.5D Kirigami pop-up book + bold 2D overlay for `hn03-kanji-moc`.
// Background: `public/episodes/hn03-kanji-moc/bg3d/f_XXXX.jpg` (scripts/blender_hn03.py — walnut desk, tinted Washi,
// paper-cut 木 trees, one camera angle per Kanji). Overlay: big Pô that changes place and mood every scene,
// TV-size captions, 5-Kanji progress strip. The last frames rebuild the cover so the video loops seamlessly.
import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile } from 'remotion';
import { LuSprite, PoSprite, SetProps, beatAt, cue, textOf } from '../kit';
import { ConfettiBurst, FollowToast } from '../fx';
import { FONT, pop } from '../ui';

const PAPER = '#FAF6EE';
const SUMI = '#1C1917';
const INK_SUB = '#685F55';
const PAPER_LINE = '#D7C8B0';
const VERMILION = '#C83E2B';
const INDIGO = '#2A5476';
const KRAFT = '#8A5A33';
const MOSS = '#56773A';
const DEEP = '#2F5D46';
const OCHRE = '#B87D28';
const HARD = `6px 6px 0 ${SUMI}`;
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const KANJI_STEPS = [
  { key: 'ki', idx: 1, kanji: '木', kana: 'き', romaji: 'ki', vi: 'CÁI CÂY', color: KRAFT },
  { key: 'hayashi', idx: 2, kanji: '林', kana: 'はやし', romaji: 'hayashi', vi: 'RỪNG THƯA', color: MOSS },
  { key: 'mori', idx: 3, kanji: '森', kana: 'もり', romaji: 'mori', vi: 'RỪNG RẬM', color: DEEP },
  { key: 'hon', idx: 4, kanji: '本', kana: 'ほん', romaji: 'hon', vi: 'GỐC RỄ · QUYỂN SÁCH', color: VERMILION },
  { key: 'yasumu', idx: 5, kanji: '休', kana: 'やすむ', romaji: 'yasumu', vi: 'NGHỈ NGƠI', color: INDIGO },
] as const;

const BG3D_RANGES: Record<string, [number, number]> = {
  hook: [1, 90],
  ki: [91, 230],
  hayashi: [231, 382],
  mori: [383, 520],
  hon: [521, 662],
  yasumu: [663, 808],
  outro: [809, 1025],
};

// Where Pô sits in each Kanji scene (never the same corner twice in a row).
const PO_SPOTS: Record<string, { left: number; top: number; size: number; flip?: boolean; rot?: number }> = {
  ki: { left: 14, top: 1000, size: 440 },
  hayashi: { left: 612, top: 1000, size: 440, flip: true },
  mori: { left: 10, top: 990, size: 460 },
  hon: { left: 604, top: 1000, size: 440, flip: true },
  yasumu: { left: 592, top: 980, size: 450, flip: true, rot: -6 },
};

// Cover pose of Pô: asleep against the left side of the pop-up tree. Frame 0 and the last frame share it.
const PO_COVER = { left: 30, top: 880, size: 480, rot: 9 };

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

const Zzz: React.FC<{ local: number; left: number; top: number; opacity?: number }> = ({ local, left, top, opacity = 1 }) => (
  <>
    {[0, 1, 2].map((i) => {
      const t = (local * 0.022 + i / 3) % 1;
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: left + t * 90 + Math.sin(t * 6.3 + i) * 14,
            top: top - t * 190,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 46 + t * 44,
            color: PAPER,
            WebkitTextStroke: `3px ${SUMI}`,
            textShadow: `4px 4px 0 ${SUMI}`,
            opacity: opacity * Math.sin(Math.min(1, t * 1.15) * Math.PI) ** 0.6,
            transform: `rotate(${-14 + t * 22}deg)`,
            zIndex: 33,
          }}
        >
          Z
        </div>
      );
    })}
  </>
);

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
      NGỦ GỤC DƯỚI GỐC CÂY,
    </div>
    <br />
    <div
      style={{
        display: 'inline-block',
        backgroundColor: VERMILION,
        color: '#FFFDF8',
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 66,
        lineHeight: 1.06,
        padding: '9px 26px',
        border: `5px solid ${SUMI}`,
        borderRadius: 18,
        boxShadow: `7px 7px 0 ${SUMI}`,
        transform: `rotate(0.7deg) scale(${1 + 0.024 * Math.sin(local * 0.35)})`,
      }}
    >
      THÀNH MỘT CHỮ KANJI?!
    </div>
  </div>
);

/** 5-Kanji progress strip + langoo.org (from scene `ki` onwards). */
const TopHUD: React.FC<{ activeIdx: number; opacity?: number }> = ({ activeIdx, opacity = 1 }) => (
  <div
    style={{
      position: 'absolute',
      top: 58,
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
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      {KANJI_STEPS.map((st) => {
        const unlocked = st.idx <= activeIdx;
        const current = st.idx === activeIdx;
        return (
          <div
            key={st.key}
            style={{
              width: current ? 66 : 54,
              height: current ? 66 : 54,
              borderRadius: 12,
              backgroundColor: current ? st.color : unlocked ? '#F1E8D8' : '#F6F1E7',
              border: current ? `3.5px solid ${SUMI}` : `2.5px solid ${unlocked ? SUMI : PAPER_LINE}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: current ? 40 : 31,
              color: current ? '#FFFDF8' : unlocked ? SUMI : '#B8AA96',
              boxShadow: current ? `3px 3px 0 ${SUMI}` : 'none',
            }}
          >
            {unlocked ? st.kanji : '?'}
          </div>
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

/** Organic drifting kirigami paper leaves falling from the canopy during the hook. */
const KirigamiLeaves: React.FC<{ local: number; fade: number }> = ({ local, fade }) => {
  if (fade <= 0) return null;
  const leafPalette = ['#6B8E4E', '#8BAE5D', '#4A6E35', '#B9873E', '#7DA353'];
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 26, opacity: fade }}>
      {Array.from({ length: 14 }).map((_, i) => {
        const seedX = 110 + ((i * 197) % 860);
        const speedY = 14 + (i % 4) * 5;
        const y = ((local * speedY + i * 165) % 1620) - 90;
        const x = seedX + Math.sin(local * 0.14 + i * 1.1) * 58 - local * (1.8 + (i % 3) * 0.6);
        const rot = local * (i % 2 ? 4.8 : -4.2) + i * 37;
        const sc = 0.8 + (i % 3) * 0.28;
        const col = leafPalette[i % leafPalette.length];
        return (
          <svg
            key={i}
            width={58}
            height={36}
            viewBox="0 0 58 36"
            style={{
              position: 'absolute',
              left: x,
              top: y,
              transform: `rotate(${rot}deg) scale(${sc})`,
              filter: 'drop-shadow(3px 5px 4px rgba(34,26,16,0.22))',
            }}
          >
            <path d="M4,18 Q28,1 54,18 Q28,35 4,18 Z" fill={col} stroke={SUMI} strokeWidth="2.4" />
            <line x1="8" y1="18" x2="50" y2="18" stroke="rgba(255,253,245,0.45)" strokeWidth="2" />
          </svg>
        );
      })}
    </div>
  );
};

const Hn03KirigamiScene: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const local = f - scene.from;
  const phase: string = scene.props?.phase ?? 'hook';

  const [bStart, bEnd] = BG3D_RANGES[phase] ?? [1, 1025];
  const frameNum = Math.max(bStart, Math.min(bEnd, bStart + local));
  const bgSrc = staticFile(`episodes/hn03-kanji-moc/bg3d/f_${String(frameNum).padStart(4, '0')}.jpg`);

  const stepInfo = KANJI_STEPS.find((s) => s.key === phase);
  const accent = stepInfo?.color ?? (phase === 'outro' ? OCHRE : VERMILION);
  const enter = spring({ frame: local, fps, config: { stiffness: 220, damping: 17 } });
  const talkBob = Math.abs(Math.sin(f * 0.42)) * 6;

  // Hook
  const morphAt = cue(scene, 'morph') ?? scene.from + 50;
  const morph = phase === 'hook' && f >= morphAt ? spring({ frame: f - morphAt, fps, config: { stiffness: 240, damping: 15 } }) : 0;
  const morphJump = phase === 'hook' && f >= morphAt ? Math.sin(Math.min(1, (f - morphAt) / 11) * Math.PI) * 70 : 0;

  // Mori
  const darkAt = cue(scene, 'mori_dark') ?? scene.from + 82;
  const dark = phase === 'mori' ? interpolate(f, [darkAt, darkAt + 12], [0, 1], CLAMP) : 0;

  // Outro
  const cta2From = scene.beats[1]?.from ?? scene.from + 83;
  const pingAt = cue(scene, 'langoo_ping') ?? cta2From + 35;
  const snoreAt = cue(scene, 'loop_snore') ?? cta2From + 95;
  const inCta2 = phase === 'outro' && f >= cta2From;
  const cardOut = phase === 'outro' ? interpolate(f, [cta2From, cta2From + 14], [0, 1], CLAMP) : 0;
  const home = phase === 'outro' ? smooth((f - cta2From - 10) / 56) : 0;
  const loopFade = phase === 'outro' ? interpolate(f, [snoreAt, snoreAt + 22], [0, 1], CLAMP) : 0;

  const spot = PO_SPOTS[phase];

  return (
    <AbsoluteFill style={{ backgroundColor: '#3B2616', overflow: 'hidden' }}>
      {/* 1. BLENDER 2.5D KIRIGAMI POP-UP RENDER */}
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
              ? `scale(${1.02 + 0.045 * Math.sin(local * 0.25)}) translate(${Math.sin(local * 0.18) * 16}px, ${Math.cos(local * 0.21) * 12}px)`
              : undefined,
        }}
      />

      {/* Deep-forest darkness closing in at `mori_dark` */}
      {dark > 0 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse at 50% 40%, rgba(6, 20, 12, ${0.08 * dark}) 30%, rgba(6, 20, 12, ${0.66 * dark}) 100%)`,
            pointerEvents: 'none',
            zIndex: 20,
          }}
        />
      )}

      {/* 2. HOOK — one focal point: giant sleeping Pô against the paper tree, then 休 pops */}
      {phase === 'hook' && (
        <>
          <KirigamiLeaves local={local} fade={interpolate(f, [morphAt + 14, morphAt + 28], [1, 0], CLAMP)} />
          <CoverTitle local={local} />

          <PoBox
            left={interpolate(morph, [0, 1], [PO_COVER.left, 16])}
            top={interpolate(morph, [0, 1], [PO_COVER.top, 1030])}
            size={interpolate(morph, [0, 1], [PO_COVER.size, 440])}
            rot={interpolate(morph, [0, 1], [PO_COVER.rot + Math.sin(local * 0.12) * 1.2, 0])}
            dy={-morphJump}
          >
            <PoSprite tl={tl} mood={f >= morphAt ? 'shock' : 'sleepy'} k={f} style={SPRITE_FILL} />
          </PoBox>

          {f < morphAt + 4 && (
            <Zzz local={local} left={330} top={900} opacity={interpolate(f, [morphAt - 2, morphAt + 4], [1, 0], CLAMP)} />
          )}

          {f >= morphAt + 8 && (
            <div
              style={{
                position: 'absolute',
                left: 430,
                top: 1168,
                zIndex: 37,
                backgroundColor: VERMILION,
                color: '#FFFDF8',
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 66,
                lineHeight: 1.05,
                padding: '10px 26px',
                border: `5px solid ${SUMI}`,
                borderRadius: 18,
                boxShadow: `7px 7px 0 ${SUMI}`,
                transformOrigin: '20% 80%',
                transform: `rotate(-4deg) scale(${spring({ frame: f - morphAt - 8, fps, config: { stiffness: 300, damping: 11 } })})`,
              }}
            >
              休 = NGHỈ NGƠI
            </div>
          )}
        </>
      )}

      {/* 3. KANJI SCENES 1/5 → 5/5 */}
      {stepInfo && spot && (
        <>
          <TopHUD activeIdx={stepInfo.idx} />

          {beat.ytSubNudge !== undefined && <FollowToast f={f} at={beat.ytSubNudge} fps={fps} top={1240} />}

          <div
            style={{
              position: 'absolute',
              top: 152,
              left: 42,
              right: 42,
              backgroundColor: PAPER,
              border: `4px solid ${SUMI}`,
              borderLeft: `14px solid ${stepInfo.color}`,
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
                  borderRadius: 14,
                  backgroundColor: stepInfo.color,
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
                {stepInfo.kanji}
              </div>
              <div>
                <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 31, color: stepInfo.color, lineHeight: 1.05 }}>
                  {stepInfo.kana} · {stepInfo.romaji}
                </div>
                <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: SUMI, lineHeight: 1.08, marginTop: 1 }}>
                  {stepInfo.vi}
                </div>
              </div>
            </div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 32, color: INK_SUB }}>{stepInfo.idx}/5</div>
          </div>

          <PoBox
            left={spot.left}
            top={spot.top}
            size={spot.size}
            rot={spot.rot}
            flip={spot.flip}
            dx={(1 - enter) * (spot.flip ? 420 : -420) + (dark > 0 ? Math.sin(f * 1.9) * 5 * dark : 0)}
            dy={-talkBob}
          >
            <PoSprite tl={tl} mood={dark > 0.5 ? 'nervous' : beat.po} k={f} style={SPRITE_FILL} />
          </PoBox>

          {phase === 'yasumu' && (
            <ConfettiBurst f={f} at={cue(scene, 'yasumu_done') ?? scene.from + 96} cx={540} cy={650} count={24} />
          )}
        </>
      )}

      {/* 4. OUTRO — Karuta flat-lay + comment card, then everything glides back to the cover (seamless loop) */}
      {phase === 'outro' && (
        <>
          <TopHUD activeIdx={5} opacity={1 - cardOut} />
          {loopFade > 0 && <CoverTitle local={0} opacity={loopFade} />}

          {cardOut < 1 && (
            <div
              style={{
                position: 'absolute',
                left: 38,
                right: 38,
                top: 975,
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
                  CẬU NHỚ NGAY CHỮ NÀO NHẤT?! ▼
                </div>
                <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, color: SUMI, marginTop: 4 }}>
                  1. 木 cây · 2. 林 rừng thưa · 3. 森 rừng rậm · 4. 本 sách · 5. 休 nghỉ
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
            rot={interpolate(home, [0, 1], [0, PO_COVER.rot])}
            dy={-talkBob * (1 - home)}
          >
            <PoSprite tl={tl} mood={f >= snoreAt ? 'sleepy' : inCta2 ? 'proud' : 'point'} k={f} style={SPRITE_FILL} />
          </PoBox>

          {home < 1 && (
            <PoBox left={696} top={1200} size={360} dx={home * 520} dy={-talkBob}>
              <LuSprite mood="cheer" k={f} fps={fps} style={SPRITE_FILL} />
            </PoBox>
          )}

          {loopFade > 0 && <Zzz local={f - snoreAt} left={330} top={900} opacity={loopFade} />}
        </>
      )}

      <BigCaption beat={beat} f={f} fps={fps} accent={accent} hideAtZero={phase === 'hook'} />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = {
  hn03_moc: Hn03KirigamiScene,
};
