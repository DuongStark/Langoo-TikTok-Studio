// Hybrid Blender 2.5D Japanese Washi Paper-Craft + Warm Editorial Stationery overlay for `hn06-kanji-mieng`.
// Pairs the sunlit Hinoki desk + Genkouyoushi Washi tabletop render (`public/episodes/hn06-kanji-mieng/bg3d/f_XXXX.jpg`)
// with cohesive Sumi-ink & Vermilion Hanko stationery UI, Pô & Lu hand-drawn hosts, and kinetic captions.
import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile } from 'remotion';
import { LuSprite, PoSprite, SetProps, beatAt, cue, textOf } from '../kit';
import { ConfettiBurst, FollowToast } from '../fx';
import { FONT, pop } from '../ui';

const PAPER = '#FAF6EE';
const SUMI = '#221F1D';
const INK_SUB = '#685F55';
const PAPER_LINE = '#D7C8B0';
const VERMILION = '#C83E2B';
const INDIGO = '#2A5476';
const KRAFT = '#B67B3E';
const SAGE = '#4C7A68';
const OCHRE = '#B87D28';

const KANJI_STEPS = [
  { key: 'kuchi', idx: 1, kanji: '口', kana: 'くち', romaji: 'kuchi', vi: 'CÁI MIỆNG · LỐI VÀO', color: VERMILION },
  { key: 'kai', idx: 2, kanji: '回', kana: 'かい', romaji: 'kai', vi: 'SỐ LẦN · VÒNG QUAY', color: INDIGO },
  { key: 'shina', idx: 3, kanji: '品', kana: 'しな', romaji: 'shina', vi: 'HÀNG HÓA · SẢN PHẨM', color: KRAFT },
  { key: 'koto', idx: 4, kanji: '言', kana: 'こと', romaji: 'koto', vi: 'LỜI NÓI · NGÔN TỪ', color: SAGE },
  { key: 'furui', idx: 5, kanji: '古', kana: 'ふるい', romaji: 'furui', vi: 'CỔ XƯA · CŨ KỸ', color: OCHRE },
] as const;

/** Warm Japanese Stationery 5-Kanji Hanko Progress Strip (top bar from Scene 2 onwards). */
const WashiTopHUD: React.FC<{ activeIdx: number }> = ({ activeIdx }) => (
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
      border: `3.5px solid ${SUMI}`,
      borderRadius: 18,
      padding: '10px 18px',
      boxShadow: '0 6px 0 rgba(34, 31, 29, 0.16), 0 10px 24px rgba(45, 32, 18, 0.14)',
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
              width: current ? 64 : 52,
              height: current ? 64 : 52,
              borderRadius: 12,
              backgroundColor: current ? st.color : unlocked ? '#F1E8D8' : '#F6F1E7',
              border: current ? `3.5px solid ${SUMI}` : `2.5px solid ${unlocked ? SUMI : PAPER_LINE}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: current ? 38 : 30,
              color: current ? '#FFFDF8' : unlocked ? SUMI : '#B8AA96',
              boxShadow: current ? '3px 3px 0 #221F1D' : 'none',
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
        fontSize: 27,
        padding: '7px 18px',
        borderRadius: 11,
        letterSpacing: 0.4,
      }}
    >
      langoo.org
    </div>
  </div>
);

/** Tactile Cream Washi Editorial Subtitle Slip (hidden at frame 0 for clean cover!). */
const WashiCaption: React.FC<{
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
  const fontSize = phraseLen <= 20 ? 56 : phraseLen <= 34 ? 49 : 44;

  const hlAt = (pos: number) => {
    let cur = 0;
    for (const s of beat.say.segs) if (pos < (cur += s.t.length)) return s;
    return undefined;
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: 34,
        right: 92,
        bottom: 365,
        zIndex: 45,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(250, 246, 238, 0.96)',
          border: `3.5px solid ${SUMI}`,
          borderLeft: `12px solid ${accent}`,
          borderRadius: 20,
          padding: '15px 24px 13px',
          boxShadow: '6px 6px 0 #221F1D, 0 12px 24px rgba(45, 32, 18, 0.16)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '2px 13px',
        }}
      >
        {words.map((m, i) => {
          const at0 = m.index ?? 0;
          const mark = beat.say.marks.find(([, ce]) => ce > at0);
          const at = beat.from + (mark ? mark[0] : 0);
          const spoken = f >= at;
          const p = spoken ? pop(f, at, fps, 380, 15) : 0;
          const seg = hlAt(at0);
          const color = seg?.jp ? '#FFFDF8' : seg?.hl ? accent : SUMI;
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT,
                fontWeight: 900,
                fontSize,
                lineHeight: 1.16,
                color,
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

const BG3D_RANGES: Record<string, [number, number]> = {
  hook: [1, 129],
  kuchi: [130, 268],
  kai: [269, 430],
  shina: [431, 590],
  koto: [591, 741],
  furui: [742, 935],
  outro: [936, 1151],
};

const Hn06WashiScene: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const local = f - scene.from;
  const phase: string = scene.props?.phase ?? 'hook';

  const [bStart, bEnd] = BG3D_RANGES[phase] ?? [1, 1151];
  const frameNum = Math.max(bStart, Math.min(bEnd, bStart + local));
  const bgSrc = staticFile(`episodes/hn06-kanji-mieng/bg3d/f_${String(frameNum).padStart(4, '0')}.jpg`);

  const stepInfo = KANJI_STEPS.find((s) => s.key === phase);
  const accent = stepInfo?.color ?? (phase === 'outro' ? OCHRE : VERMILION);
  const cardPop = spring({ frame: local, fps, config: { stiffness: 260, damping: 16 } });
  const talkBob = Math.abs(Math.sin(f * 0.42)) * 6;

  return (
    <AbsoluteFill style={{ backgroundColor: '#EADBC4', overflow: 'hidden' }}>
      {/* 1. REAL BLENDER 2.5D SUNLIT WASHI PAPER-CRAFT TABLETOP RENDER */}
      <Img
        src={bgSrc}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />

      {/* Ultra-subtle warm paper edge vignette (no dark haze, keeps morning sunlight airy!) */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, transparent 58%, rgba(72, 48, 22, 0.14) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* 2. HOOK COVER OVERLAY (Clean Editorial Stationery Title + 5 Mini Stamp Pills + Pô) */}
      {phase === 'hook' && (
        <>
          <div style={{ position: 'absolute', top: 76, left: 30, right: 30, textAlign: 'center', zIndex: 35 }}>
            <div
              style={{
                display: 'inline-block',
                backgroundColor: PAPER,
                color: SUMI,
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 66,
                lineHeight: 1.06,
                padding: '10px 28px',
                border: `4px solid ${SUMI}`,
                borderRadius: 18,
                boxShadow: '6px 6px 0 #221F1D',
                transform: 'rotate(-0.8deg)',
                marginBottom: 12,
              }}
            >
              CHỈ TỪ 1 Ô VUÔNG <span style={{ color: VERMILION }}>口</span>,
            </div>
            <br />
            <div
              style={{
                display: 'inline-block',
                backgroundColor: VERMILION,
                color: '#FFFDF8',
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 70,
                lineHeight: 1.06,
                padding: '9px 28px',
                border: `4px solid ${SUMI}`,
                borderRadius: 18,
                transform: `rotate(0.7deg) scale(${1 + 0.024 * Math.sin(local * 0.35)})`,
                boxShadow: '6px 6px 0 #221F1D',
              }}
            >
              HACK THUỘC 5 KANJI!
            </div>
          </div>

          {/* 5 handcrafted stationery unlock stamps below the Blender Karuta fan-out */}
          <div
            style={{
              position: 'absolute',
              left: 52,
              right: 52,
              top: 1038,
              display: 'flex',
              justifyContent: 'center',
              gap: 16,
              zIndex: 28,
            }}
          >
            {KANJI_STEPS.map((st, i) => (
              <div
                key={st.key}
                style={{
                  width: 118,
                  height: 118,
                  borderRadius: 16,
                  backgroundColor: i === 0 ? VERMILION : PAPER,
                  border: `3.5px solid ${SUMI}`,
                  borderTop: i === 0 ? `3.5px solid ${SUMI}` : `10px solid ${st.color}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: `translateY(${Math.sin(local * 0.22 + i * 0.9) * 6}px)`,
                  boxShadow: '4px 4px 0 rgba(34, 31, 29, 0.85)',
                }}
              >
                <div
                  style={{
                    fontFamily: FONT,
                    fontWeight: 900,
                    fontSize: 52,
                    color: i === 0 ? '#FFFDF8' : SUMI,
                    lineHeight: 1,
                  }}
                >
                  {i === 0 ? '口' : '?'}
                </div>
                <div
                  style={{
                    fontFamily: FONT,
                    fontWeight: 900,
                    fontSize: 21,
                    color: i === 0 ? '#FDE6D8' : st.color,
                    marginTop: 2,
                  }}
                >
                  #{st.idx}
                </div>
              </div>
            ))}
          </div>

          {/* Pô 2D host resting naturally on the sunlit Washi page */}
          <div
            style={{
              position: 'absolute',
              left: 16,
              top: 1125,
              width: 390,
              height: 390,
              transform: `translateY(${-talkBob}px)`,
              filter: 'drop-shadow(0 10px 14px rgba(45, 32, 18, 0.26))',
              zIndex: 30,
            }}
          >
            <PoSprite tl={tl} mood="point" k={f} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
          </div>
        </>
      )}

      {/* 3. BODY KANJI PHASES (1/5 -> 5/5): Washi Top HUD + Stationery Vocab Index Card + Pô */}
      {stepInfo && (
        <>
          <WashiTopHUD activeIdx={stepInfo.idx} />

          {beat.ytSubNudge !== undefined && <FollowToast f={f} at={beat.ytSubNudge} fps={fps} top={1095} />}

          {/* Warm Japanese Index Card Header — clean breathing space above the 2.5D Washi card! */}
          <div
            style={{
              position: 'absolute',
              top: 168,
              left: 42,
              right: 42,
              backgroundColor: PAPER,
              border: `3.5px solid ${SUMI}`,
              borderLeft: `12px solid ${stepInfo.color}`,
              borderRadius: 20,
              padding: '13px 24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              transform: `scale(${interpolate(cardPop, [0, 1], [0.88, 1])})`,
              boxShadow: '6px 6px 0 #221F1D, 0 10px 22px rgba(45, 32, 18, 0.14)',
              zIndex: 34,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div
                style={{
                  width: 92,
                  height: 92,
                  borderRadius: 15,
                  backgroundColor: stepInfo.color,
                  border: `3px solid ${SUMI}`,
                  color: '#FFFDF8',
                  fontFamily: FONT,
                  fontWeight: 900,
                  fontSize: 62,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '3px 3px 0 #221F1D',
                }}
              >
                {stepInfo.kanji}
              </div>
              <div>
                <div
                  style={{
                    fontFamily: FONT,
                    fontWeight: 900,
                    fontSize: 33,
                    color: stepInfo.color,
                    lineHeight: 1.05,
                  }}
                >
                  {stepInfo.kana} · {stepInfo.romaji}
                </div>
                <div
                  style={{
                    fontFamily: FONT,
                    fontWeight: 900,
                    fontSize: 42,
                    color: SUMI,
                    lineHeight: 1.1,
                    marginTop: 2,
                  }}
                >
                  {stepInfo.vi}
                </div>
              </div>
            </div>
            <div
              style={{
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 34,
                color: INK_SUB,
              }}
            >
              {stepInfo.idx}/5
            </div>
          </div>

          {/* Pô 2D host bottom-left reacting organically to the paper-craft Kanji */}
          <div
            style={{
              position: 'absolute',
              left: 14,
              top: 1055,
              width: 410,
              height: 410,
              transform: `translateY(${-talkBob}px)`,
              filter: 'drop-shadow(0 10px 14px rgba(45, 32, 18, 0.26))',
              zIndex: 32,
            }}
          >
            <PoSprite tl={tl} mood={beat.po} k={f} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
          </div>

          {phase === 'furui' && <ConfettiBurst f={f} at={cue(scene, 'furui_done') ?? scene.from + 75} cx={540} cy={650} count={24} />}
        </>
      )}

      {/* 4. OUTRO SUNLIT FLAT-LAY STUDY SHEET (`stage: "langoo"`) */}
      {phase === 'outro' && (
        <>
          <WashiTopHUD activeIdx={5} />

          {/* Warm Washi Comment Card & Next Episode Bookmark tucked cleanly below all 5 Karuta cards */}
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
            }}
          >
            <div
              style={{
                backgroundColor: PAPER,
                border: `3.5px solid ${SUMI}`,
                borderTop: `9px solid ${VERMILION}`,
                borderRadius: 20,
                padding: '13px 22px',
                textAlign: 'center',
                boxShadow: '6px 6px 0 #221F1D',
              }}
            >
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: VERMILION }}>
                CẬU NHỚ NGAY CHỮ NÀO NHẤT?! 👇
              </div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, color: SUMI, marginTop: 4 }}>
                1. 口 miệng · 2. 回 lần · 3. 品 hàng · 4. 言 lời · 5. 古 cổ
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#F3E5CE',
                border: `3px solid ${SUMI}`,
                borderRadius: 16,
                padding: '9px 18px',
                textAlign: 'center',
                boxShadow: '4px 4px 0 #221F1D',
              }}
            >
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: SUMI }}>
                🔔 TẬP SAU ▸ 1 CHỮ <span style={{ color: VERMILION }}>木</span> HACK THUỘC 5 KANJI!
              </div>
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              left: 24,
              top: 1215,
              width: 335,
              height: 335,
              transform: `translateY(${-talkBob}px)`,
              filter: 'drop-shadow(0 8px 12px rgba(45, 32, 18, 0.24))',
              zIndex: 32,
            }}
          >
            <PoSprite tl={tl} mood="point" k={f} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
          </div>
          <div
            style={{
              position: 'absolute',
              right: 24,
              top: 1215,
              width: 335,
              height: 335,
              transform: `translateY(${-talkBob}px)`,
              filter: 'drop-shadow(0 8px 12px rgba(45, 32, 18, 0.24))',
              zIndex: 32,
            }}
          >
            <LuSprite mood="cheer" k={f} fps={fps} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
          </div>
        </>
      )}

      <WashiCaption beat={beat} f={f} fps={fps} accent={accent} hideAtZero={phase === 'hook'} />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = {
  hn06_3d: Hn06WashiScene,
};
