// Custom full-bleed sets for Cún Lu's debut English episode `en01-pretty-petty` ("Bẫy Từ Quen" #01):
// 1. `crush_block`      — Gen Z pastel DM chat: "You're so petty!" -> instant crush BLOCK + Lu shock
// 2. `letter_drop`      — Glossy 3D tile PRETTY physically loses golden "R" -> shatters into shards -> ImpactFrame PETTY twist
// 3. `langoo_audio_lab` — Interactive langoo.org dictionary sound-wave comparison (/ˈprɪt.i/ vs /ˈpet.i/) + crowned R memory trick
import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import {
  ConfettiBurst,
  HeartPop,
  ImpactFrame,
  ShockBolts,
  SparkleField,
  SpeedLines,
  SweatDrops,
} from '../fx';
import { CLAMP, Caption, EXIT, Headline, LuMood, LuSprite, SetProps, TopBar, beatAt, cue, outlined, shake } from '../kit';
import { BLUE, FONT, GREEN, HAND, INK, ORANGE, PAPER, Pill, RED, YELLOW, pop } from '../ui';

const PINK = '#FF4D8D';
const DARK_VIOLET = '#190B28';

// ───────────────────────── 1. CRUSH BLOCK (Hook, frame 0) ─────────────────────────
export const CrushBlock: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const b = beatAt(scene, f);
  const local = f - scene.from;
  const blockAt = cue(scene, 'block') ?? scene.from + 14;
  const blocked = f >= blockAt;
  const bp = blocked ? pop(f, blockAt, fps, 360, 11) : 0;
  const sh = shake(f, [blockAt], 22);
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [1, 1.09], CLAMP);

  // Continuous live pulse from frame 0 so 0–2s hook motion is super lively
  const pulse = 1 + Math.sin(local * 0.35) * 0.04;
  const phoneTilt = -2.2 + Math.sin(local * 0.22) * 1.4;
  const ringScale = 1 + Math.sin(local * 0.45) * 0.08;

  return (
    <AbsoluteFill
      style={{
        background: blocked
          ? 'linear-gradient(170deg, #FF3B6B 0%, #C81D4E 55%, #4A0E2E 100%)'
          : 'linear-gradient(170deg, #FF70A6 0%, #FF97B7 50%, #FFD6E0 100%)',
        transform: `translate(${sh}px, ${sh * 0.45}px) scale(${exit})`,
        overflow: 'hidden',
      }}
    >
      {/* Dynamic halftone dot backdrop */}
      <AbsoluteFill
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.22) 3px, transparent 3px)',
          backgroundSize: '34px 34px',
          transform: `translateY(${(local * 1.8) % 34}px)`,
        }}
      />

      {blocked && <SpeedLines f={f} color="rgba(255,230,109,0.28)" count={30} cy={920} />}
      <ImpactFrame f={f} at={blockAt} accent={PINK} cx={540} cy={760} />

      {/* Floating animated broken/pink hearts right from frame 0 */}
      {Array.from({ length: 8 }, (_, i) => {
        const y = ((1920 - ((local * (7 + (i % 3) * 2) + i * 240) % 1920)));
        const x = 60 + i * 130 + Math.sin(local * 0.14 + i) * 26;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              fontSize: 48 + (i % 3) * 16,
              opacity: 0.45,
              transform: `rotate(${Math.sin(local * 0.15 + i) * 20}deg)`,
            }}
          >
            {blocked ? '💔' : '💕'}
          </div>
        );
      })}

      {/* Headline (exact frame-0 cover text matching Lu's opening sentence) */}
      <Headline scene={scene} f={f} fps={fps} top={118} accent={YELLOW} size={136} />

      {/* Giant phone DM window in upper-middle */}
      <div
        style={{
          position: 'absolute',
          left: 74,
          right: 74,
          top: 446,
          transform: `rotate(${phoneTilt}deg) scale(${pulse})`,
        }}
      >
        <div
          style={{
            backgroundColor: '#FFFDFB',
            borderRadius: 40,
            border: `7px solid ${INK}`,
            boxShadow: `12px 14px 0 ${INK}`,
            overflow: 'hidden',
          }}
        >
          {/* Chat top bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '20px 30px',
              backgroundColor: blocked ? '#2B1B2E' : '#FFE4EE',
              borderBottom: `5px solid ${INK}`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 999,
                  backgroundColor: blocked ? '#6B7280' : '#FF85A1',
                  border: `4px solid ${INK}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 40,
                  filter: blocked ? 'grayscale(1)' : 'none',
                }}
              >
                {blocked ? '👤' : '🥰'}
              </div>
              <div>
                <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 42, lineHeight: 1.05, color: blocked ? '#D1D5DB' : INK }}>
                  Crush {blocked ? '(Đã chặn)' : '💕'}
                </div>
                <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 26, color: blocked ? '#F87171' : '#16A34A' }}>
                  {blocked ? '● Không hoạt động' : '● Đang hoạt động'}
                </div>
              </div>
            </div>
            <div style={{ fontSize: 42 }}>{blocked ? '🚫' : '💌'}</div>
          </div>

          {/* Chat body */}
          <div style={{ padding: '26px 28px 30px', display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* Lu's sent message bubble */}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <div
                style={{
                  position: 'relative',
                  backgroundColor: BLUE,
                  color: '#FFFFFF',
                  borderRadius: '30px 30px 8px 30px',
                  border: `5px solid ${INK}`,
                  padding: '16px 32px',
                  fontFamily: FONT,
                  fontWeight: 800,
                  fontSize: 54,
                  lineHeight: 1.15,
                  boxShadow: `6px 6px 0 ${INK}`,
                }}
              >
                You&apos;re so{' '}
                <span
                  style={{
                    color: YELLOW,
                    display: 'inline-block',
                    transform: `scale(${ringScale})`,
                    textDecoration: 'underline',
                    textDecorationColor: '#FF4D6D',
                    textDecorationThickness: '7px',
                  }}
                >
                  petty
                </span>
                ! 😍
              </div>
            </div>

            {/* Instant BLOCK red alert banner */}
            <div
              style={{
                backgroundColor: blocked ? '#FEE2E2' : '#FEF3C7',
                border: `5px solid ${blocked ? RED : ORANGE}`,
                borderRadius: 22,
                padding: '16px 24px',
                textAlign: 'center',
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: 36,
                lineHeight: 1.2,
                color: blocked ? RED : INK,
                transform: blocked ? `scale(${interpolate(bp, [0, 1], [1.28, 1])})` : 'scale(1)',
              }}
            >
              {blocked ? '🚫 Bạn không thể nhắn tin cho người này' : '⚠️ Đã xem 0:01 · Đang chuẩn bị BLOCK...'}
            </div>
          </div>
        </div>
      </div>

      {/* Big shocked Cún Lu */}
      <LuSprite
        mood={(b.po as LuMood) || 'shock'}
        k={local}
        fps={fps}
        style={{
          left: 220,
          top: 930,
          width: 640,
          height: 640,
          filter: 'drop-shadow(0 16px 0 rgba(28,12,24,0.38))',
        }}
      />
      <ShockBolts f={f} at={scene.from + 4} />
      {blocked && <SweatDrops f={f} at={blockAt} cx={735} cy={1035} />}

      {/* Big tilted BLOCKED stamp */}
      {blocked && (
        <div
          style={{
            position: 'absolute',
            left: 56,
            top: 930,
            transform: `rotate(-14deg) scale(${interpolate(bp, [0, 1], [2.4, 1])})`,
            backgroundColor: RED,
            color: '#FFFFFF',
            border: `7px solid ${INK}`,
            borderRadius: 24,
            padding: '10px 30px',
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 60,
            boxShadow: `8px 8px 0 ${INK}`,
          }}
        >
          BLOCKED! 🚫
        </div>
      )}
    </AbsoluteFill>
  );
};

// ───────────────────────── 2. LETTER DROP (PRETTY -> R falls & shatters -> PETTY twist) ─────────────────────────
export const LetterDrop: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const b = beatAt(scene, f);
  const local = f - scene.from;
  const dropAt = cue(scene, 'drop_r') ?? scene.beats[0].from + Math.round((scene.beats[0].to - scene.beats[0].from) * 0.58);
  const twistBeat = scene.beats[1];
  const twistAt = cue(scene, 'twist') ?? (twistBeat ? twistBeat.from + 4 : scene.to);
  const isTwist = f >= twistAt;
  const sh = shake(f, [dropAt + 9, twistAt], 24);

  const dropT = Math.max(0, f - dropAt);
  const dropped = f >= dropAt;
  // Smooth physics fall for letter R: tilts, drops fast, smashes at frame dropAt + 9
  const fallProgress = Math.min(1, dropT / 10);
  const rDropY = fallProgress * fallProgress * 420;
  const rRot = fallProgress * 58;
  const rSmashed = dropT >= 9;
  // Remaining letters P E T T Y slide inward smoothly to close the gap once R drops
  const closeGap = dropped ? pop(f, dropAt + 3, fps, 240, 14) : 0;
  const twistP = isTwist ? pop(f, twistAt, fps, 340, 12) : 0;

  const letters = ['P', 'R', 'E', 'T', 'T', 'Y'];
  const tileW = 136;
  const tileGap = 16;

  // Compute horizontal position for each tile (6 tiles centered at 540 -> 5 tiles centered at 540)
  const xFor = (idx: number) => {
    const start6 = 540 - (6 * tileW + 5 * tileGap) / 2;
    const x6 = start6 + idx * (tileW + tileGap);
    if (idx === 1) return x6; // R falls straight down
    const idx5 = idx === 0 ? 0 : idx - 1;
    const start5 = 540 - (5 * tileW + 4 * tileGap) / 2;
    const x5 = start5 + idx5 * (tileW + tileGap);
    return interpolate(closeGap, [0, 1], [x6, x5], CLAMP);
  };

  // Highlight bounce during native English audio playback
  const enSpans = b.en ?? [];
  const en0On = enSpans[0] ? f >= enSpans[0].from && f < enSpans[0].to : false;
  const en1On = enSpans[1] ? f >= enSpans[1].from && f < enSpans[1].to : false;

  return (
    <AbsoluteFill
      style={{
        background: isTwist
          ? `radial-gradient(circle at 50% 35%, #4A0D3A 0%, ${DARK_VIOLET} 72%)`
          : 'linear-gradient(180deg, #FFF0F6 0%, #FFE3EE 55%, #FDE2FF 100%)',
        transform: `translate(${sh}px, ${sh * 0.4}px)`,
        overflow: 'hidden',
      }}
    >
      <TopBar tl={tl} />
      {!isTwist && <HeartPop f={f} at={scene.from} cx={540} cy={690} count={6} />}
      {isTwist && <SpeedLines f={f} color="rgba(255, 77, 141, 0.25)" count={32} cy={540} />}
      <ImpactFrame f={f} at={twistAt} accent={RED} cx={540} cy={520} />

      {/* Top context pill */}
      <div style={{ position: 'absolute', top: 268, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <Pill
          bg={isTwist ? RED : dropped ? '#FEF3C7' : '#FFFFFF'}
          color={isTwist ? '#FFFFFF' : INK}
          size={40}
          style={{ padding: '6px 34px 2px', boxShadow: `7px 7px 0 ${INK}` }}
        >
          {isTwist ? '⚡ RỚT 1 CHỮ R — ĐỔI NGHĨA 180°!' : dropped ? '😱 Rớt mất chữ R rồi...' : '💌 Ý định ban đầu của Lu'}
        </Pill>
      </div>

      {/* 3D Letter Tiles Stage */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 382, height: 220 }}>
        {letters.map((ch, idx) => {
          const isR = idx === 1;
          if (isR && rSmashed) return null;
          const enter = pop(local, 2 + idx * 2, fps, 280, 13);
          const waveY = en0On || en1On ? Math.sin((local + idx * 3) * 0.65) * 14 : Math.sin((local + idx * 6) * 0.14) * 5;
          const bg = isR
            ? YELLOW
            : isTwist
              ? '#FF2E63'
              : '#FFFFFF';
          const fg = isR ? INK : isTwist ? '#FFFFFF' : PINK;
          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                left: xFor(idx),
                top: (isR ? rDropY : 0) + waveY,
                width: tileW,
                height: 178,
                borderRadius: 28,
                backgroundColor: bg,
                border: `7px solid ${INK}`,
                boxShadow: `0 12px 0 ${INK}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 118,
                color: fg,
                transform: `scale(${enter * (isTwist ? interpolate(twistP, [0, 1], [1.24, 1]) : 1)}) rotate(${isR ? rRot : isTwist ? (idx % 2 ? 3 : -3) : 0}deg)`,
              }}
            >
              {ch}
            </div>
          );
        })}

        {/* Gold shards bursting when R smashes */}
        {rSmashed && dropT < 34 && (
          <div style={{ position: 'absolute', left: 320, top: 410 }}>
            {Array.from({ length: 7 }, (_, i) => {
              const t = dropT - 9;
              const angle = (-150 + i * 24) * (Math.PI / 180);
              const dist = t * 18;
              const op = interpolate(t, [0, 18, 25], [1, 0.9, 0], CLAMP);
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: Math.cos(angle) * dist,
                    top: Math.sin(angle) * dist + t * t * 1.1,
                    width: 28 + (i % 3) * 10,
                    height: 22,
                    backgroundColor: i % 2 ? YELLOW : ORANGE,
                    border: `4px solid ${INK}`,
                    borderRadius: 6,
                    transform: `rotate(${t * (i % 2 ? 22 : -18)}deg)`,
                    opacity: op,
                  }}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Meaning Reveal Pill right under the letters */}
      <div style={{ position: 'absolute', top: 604, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        {!dropped && (
          <Pill bg="#DCFCE7" color="#15803D" size={48} style={{ padding: '6px 40px 2px', boxShadow: `7px 7px 0 ${INK}` }}>
            ✨ pretty = Xinh đẹp
          </Pill>
        )}
        {dropped && !isTwist && (
          <Pill bg="#FEF3C7" color={ORANGE} size={48} style={{ padding: '6px 40px 2px', boxShadow: `7px 7px 0 ${INK}` }}>
            petty = ??? 😱
          </Pill>
        )}
        {isTwist && (
          <div
            style={{
              transform: `rotate(-2.5deg) scale(${interpolate(twistP, [0, 1], [2.1, 1])})`,
              backgroundColor: '#FFFDF7',
              border: `8px solid ${RED}`,
              borderRadius: 28,
              padding: '12px 42px',
              boxShadow: `10px 10px 0 ${INK}`,
              textAlign: 'center',
            }}
          >
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 60, lineHeight: 1.12, color: RED }}>
              NHỎ MỌN · CHẤP NHẶT!
            </div>
            <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 36, color: INK, marginTop: 4 }}>
              &ldquo;You&apos;re so petty&rdquo; = &ldquo;Cậu nhỏ mọn ghê!&rdquo; 💀
            </div>
          </div>
        )}
      </div>

      {/* Giant expressive Cún Lu */}
      <LuSprite
        mood={(b.po as LuMood) || 'think'}
        k={local}
        fps={fps}
        style={{
          left: 250,
          top: 868,
          width: 580,
          height: 580,
          filter: isTwist ? 'drop-shadow(0 16px 0 rgba(0,0,0,0.5))' : 'drop-shadow(0 14px 0 rgba(48,28,18,0.22))',
        }}
      />
      {isTwist && <SweatDrops f={f} at={twistAt} cx={720} cy={960} />}

      <Caption beat={b} f={f} fps={fps} bottom={1580} />
    </AbsoluteFill>
  );
};

// ───────────────────────── 3. LANGOO AUDIO LAB + MEMORY TRICK ─────────────────────────
export const LangooAudioLab: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const b = beatAt(scene, f);
  const local = f - scene.from;
  const trickBeat = scene.beats[1];
  const isTrick = !!trickBeat && f >= trickBeat.from;
  const trickLocal = trickBeat ? Math.max(0, f - trickBeat.from) : 0;

  // Live soundwave animation synced directly to native English clips in Beat 4!
  const b0 = scene.beats[0];
  const enSpans = b0.en ?? [];
  const leftSpeaking = !isTrick && enSpans[0] ? f >= enSpans[0].from && f < enSpans[0].to : false;
  const rightSpeaking = !isTrick && enSpans[1] ? f >= enSpans[1].from && f < enSpans[1].to : false;

  const trickP = isTrick ? pop(f, trickBeat.from + 4, fps, 260, 12) : 0;
  const crownSnap = isTrick ? pop(f, trickBeat.from + 12, fps, 240, 12) : 0;

  const WaveBars: React.FC<{ active: boolean; color: string }> = ({ active, color }) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, height: 54, marginTop: 10 }}>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const h = active ? 16 + Math.abs(Math.sin(local * 0.65 + i * 1.1)) * 36 : 12 + (i % 3) * 4;
        return (
          <div
            key={i}
            style={{
              width: 10,
              height: h,
              borderRadius: 6,
              backgroundColor: active ? color : '#CBD5E1',
              border: `2px solid ${INK}`,
            }}
          />
        );
      })}
    </div>
  );

  return (
    <AbsoluteFill
      style={{
        background: isTrick
          ? 'linear-gradient(180deg, #ECFDF5 0%, #FEF9C3 55%, #FFEDD5 100%)'
          : 'linear-gradient(180deg, #E0F2FE 0%, #F0F9FF 55%, #DBEAFE 100%)',
        overflow: 'hidden',
      }}
    >
      <TopBar tl={tl} />

      {/* Subtle notebook grid */}
      <AbsoluteFill
        style={{
          backgroundImage: 'linear-gradient(rgba(37,99,235,0.06) 2px, transparent 2px), linear-gradient(90deg, rgba(37,99,235,0.06) 2px, transparent 2px)',
          backgroundSize: '48px 48px',
        }}
      />

      {isTrick && <SparkleField f={f} at={trickBeat.from} />}
      {isTrick && <ConfettiBurst f={f} at={trickBeat.from + 8} cx={540} cy={470} count={28} />}

      {!isTrick ? (
        /* PART A: Live langoo.org Dictionary Pronunciation Side-by-Side */
        <div style={{ position: 'absolute', top: 266, left: 48, right: 48 }}>
          {/* Sleek langoo.org browser bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#FFFFFF',
              border: `6px solid ${INK}`,
              borderRadius: 28,
              padding: '14px 28px',
              marginBottom: 22,
              boxShadow: `8px 8px 0 ${INK}`,
            }}
          >
            <div style={{ display: 'flex', gap: 10 }}>
              <div style={{ width: 20, height: 20, borderRadius: 99, backgroundColor: '#FF5F56', border: `3px solid ${INK}` }} />
              <div style={{ width: 20, height: 20, borderRadius: 99, backgroundColor: '#FFBD2E', border: `3px solid ${INK}` }} />
              <div style={{ width: 20, height: 20, borderRadius: 99, backgroundColor: '#27C93F', border: `3px solid ${INK}` }} />
            </div>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: BLUE }}>
              🔊 langoo.org · Nghe phân biệt
            </div>
            <div style={{ fontSize: 32 }}>📖</div>
          </div>

          {/* Two side-by-side pronunciation cards */}
          <div style={{ display: 'flex', gap: 24 }}>
            {/* LEFT: PRETTY */}
            <div
              style={{
                flex: 1,
                backgroundColor: leftSpeaking ? '#FEF9C3' : '#FFFFFF',
                border: `7px solid ${leftSpeaking ? GREEN : INK}`,
                borderRadius: 34,
                padding: '24px 20px',
                textAlign: 'center',
                boxShadow: `10px 10px 0 ${INK}`,
                transform: `scale(${leftSpeaking ? 1.06 : 1})`,
              }}
            >
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: '#15803D', marginBottom: 14 }}>
                CÓ ÂM R ✨
              </div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 78, lineHeight: 1.0, color: INK, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span>p</span>
                <span
                  style={{
                    display: 'inline-block',
                    color: '#FFFFFF',
                    backgroundColor: ORANGE,
                    borderRadius: 16,
                    padding: '4px 12px 0',
                    lineHeight: 0.94,
                    border: `4px solid ${INK}`,
                    margin: '0 4px',
                  }}
                >
                  r
                </span>
                <span>etty</span>
              </div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: BLUE, marginTop: 14 }}>
                /ˈprɪt.i/
              </div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 42, color: '#15803D', marginTop: 6 }}>
                xinh đẹp
              </div>
              <WaveBars active={leftSpeaking} color={GREEN} />
            </div>

            {/* RIGHT: PETTY */}
            <div
              style={{
                flex: 1,
                backgroundColor: rightSpeaking ? '#FEE2E2' : '#FFFFFF',
                border: `7px solid ${rightSpeaking ? RED : INK}`,
                borderRadius: 34,
                padding: '24px 20px',
                textAlign: 'center',
                boxShadow: `10px 10px 0 ${INK}`,
                transform: `scale(${rightSpeaking ? 1.06 : 1})`,
              }}
            >
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: RED, marginBottom: 14 }}>
                KHÔNG CÓ R ⚠️
              </div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 78, lineHeight: 1.0, color: RED }}>
                petty
              </div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: BLUE, marginTop: 14 }}>
                /ˈpet.i/
              </div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 42, color: RED, marginTop: 6 }}>
                nhỏ mọn
              </div>
              <WaveBars active={rightSpeaking} color={RED} />
            </div>
          </div>
        </div>
      ) : (
        /* PART B: 3-Second Crowned-R Memory Trick */
        <div style={{ position: 'absolute', top: 266, left: 52, right: 52, display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <Pill bg={YELLOW} color={INK} size={42} style={{ padding: '6px 36px 2px', boxShadow: `7px 7px 0 ${INK}` }}>
              💡 MẸO NHỚ TRONG 3 GIÂY
            </Pill>
          </div>

          {/* Card 1: Crowned R = Rạng rỡ -> PRETTY */}
          <div
            style={{
              position: 'relative',
              backgroundColor: '#FFFFFF',
              border: `7px solid ${INK}`,
              borderRadius: 34,
              padding: '24px 32px',
              boxShadow: `10px 10px 0 ${INK}`,
              transform: `scale(${interpolate(trickP, [0, 1], [0.82, 1])})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: 1.08, color: INK }}>
                P
                <span
                  style={{
                    display: 'inline-block',
                    color: INK,
                    backgroundColor: YELLOW,
                    border: `5px solid ${INK}`,
                    borderRadius: 18,
                    padding: '2px 14px 0',
                    lineHeight: 0.96,
                    margin: '0 4px',
                    transform: `translateY(${interpolate(crownSnap, [0, 1], [-80, 0])}px) scale(${interpolate(crownSnap, [0, 1], [1.4, 1])})`,
                  }}
                >
                  R
                </span>
                ETTY
              </div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 38, color: '#15803D', marginTop: 8 }}>
                👑 Có <span style={{ color: ORANGE }}>R</span> = <b>Rạng rỡ</b> (xinh đẹp)
              </div>
            </div>
            <div
              style={{
                width: 96,
                height: 96,
                borderRadius: 999,
                backgroundColor: '#DCFCE7',
                border: `5px solid ${GREEN}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${pop(f, trickBeat.from + 10, fps, 280, 11)})`,
              }}
            >
              <svg width="56" height="56" viewBox="0 0 60 60">
                <path d="M12 32 L25 46 L49 16" fill="none" stroke={GREEN} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>

          {/* Card 2: No R = Rơi hết điểm -> PETTY */}
          <div
            style={{
              position: 'relative',
              backgroundColor: '#FFF1F2',
              border: `7px solid ${RED}`,
              borderRadius: 34,
              padding: '22px 32px',
              boxShadow: `10px 10px 0 ${INK}`,
              transform: `scale(${interpolate(pop(f, trickBeat.from + 22, fps, 240, 12), [0, 1], [0.85, 1])})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 62, lineHeight: 1.08, color: RED }}>
                PETTY
              </div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 38, color: INK, marginTop: 6 }}>
                💔 Mất <span style={{ color: RED }}>R</span> = <b>Rơi điểm</b> (nhỏ mọn)
              </div>
            </div>
            <div
              style={{
                width: 92,
                height: 92,
                borderRadius: 999,
                backgroundColor: '#FEE2E2',
                border: `5px solid ${RED}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${pop(f, trickBeat.from + 24, fps, 280, 11)})`,
              }}
            >
              <svg width="48" height="48" viewBox="0 0 60 60">
                <path d="M14 14 L46 46 M46 14 L14 46" fill="none" stroke={RED} strokeWidth="9" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* Giant Cún Lu */}
      <LuSprite
        mood={(b.po as LuMood) || 'point'}
        k={isTrick ? trickLocal : local}
        fps={fps}
        style={{
          left: 250,
          top: 882,
          width: 580,
          height: 580,
          filter: 'drop-shadow(0 14px 0 rgba(48,28,18,0.2))',
        }}
      />

      <Caption beat={b} f={f} fps={fps} bottom={1580} />
    </AbsoluteFill>
  );
};
