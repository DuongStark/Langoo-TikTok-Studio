// Tokyo Cyber-Arcade POV Survival Game engine for `stjp01-taudien` (Series: Sinh Tồn 30 Giây Ở Nhật).
// Completely distinct visual language: Cyberpunk Metro POV + Arcade HP HUD + glowing interactive A/B/C buttons
// + CRT scanlines + Glitch GAME OVER / Neon Green MISSION CLEAR!
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile } from 'remotion';
import { CLAMP, LuMood, LuSprite, PoSprite, SetProps, beatAt, cue, shake, textOf } from '../kit';
import { ConfettiBurst, FollowToast, ImpactFlash, ImpactFrame, MangaSfx, SpeedLines, SweatDrops } from '../fx';
import { FONT, pop } from '../ui';

const ART = (name: string) => staticFile(`episodes/stjp01-taudien/art/${name}`);

// Tokyo Cyber-Arcade palette
const BG_DARK = '#060B18';
const CYAN = '#00F0FF';
const PINK_RED = '#FF2A5F';
const ACID_YEL = '#FFE600';
const NEON_GRN = '#00FF87';
const HUD_BG = 'rgba(7, 13, 28, 0.90)';

/** Crisp SVG Heart for Arcade HP bar (filled neon red or shattered empty outline). */
const HpHeart: React.FC<{ alive: boolean; cracking?: boolean; size?: number }> = ({ alive, cracking, size = 34 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    style={{
      display: 'inline-block',
      filter: alive ? `drop-shadow(0 0 8px ${PINK_RED})` : 'none',
      transform: cracking ? 'scale(1.28) rotate(-14deg)' : 'scale(1)',
    }}
  >
    <path
      d="M16 28s-11-7.2-11-15.2C5 8.6 8.2 5.5 11.8 5.5c2.2 0 3.7 1.2 4.2 2.4.5-1.2 2-2.4 4.2-2.4 3.6 0 6.8 3.1 6.8 7.3C27 20.8 16 28 16 28z"
      fill={alive ? PINK_RED : 'rgba(255,255,255,0.12)'}
      stroke={alive ? '#FFFFFF' : 'rgba(255,255,255,0.35)'}
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
  </svg>
);

/** CRT Scanline + Cyber Viewfinder corner brackets. */
const ArcadeOverlay: React.FC<{ f: number; tint?: string }> = ({ f, tint = CYAN }) => {
  const scanOffset = (f * 3) % 8;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 32 }}>
      {/* Subtle moving CRT scanlines */}
      <AbsoluteFill
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 2px, transparent 2px, transparent 6px)',
          backgroundPosition: `0 ${scanOffset}px`,
          opacity: 0.45,
        }}
      />
      {/* Corner POV brackets */}
      {[
        { top: 26, left: 26, borderTop: `5px solid ${tint}`, borderLeft: `5px solid ${tint}` },
        { top: 26, right: 26, borderTop: `5px solid ${tint}`, borderRight: `5px solid ${tint}` },
        { bottom: 325, left: 26, borderBottom: `5px solid ${tint}`, borderLeft: `5px solid ${tint}` },
        { bottom: 325, right: 26, borderBottom: `5px solid ${tint}`, borderRight: `5px solid ${tint}` },
      ].map((st, idx) => (
        <div key={idx} style={{ position: 'absolute', width: 42, height: 42, opacity: 0.72, ...st }} />
      ))}
    </AbsoluteFill>
  );
};

/** Persistent Top Arcade Game HUD (HP Hearts + Stage tag + langoo.org; hidden on Frame 0 hook). */
const ArcadeHUD: React.FC<{ hp: number; crackIdx?: number; status?: string; accent?: string }> = ({
  hp,
  crackIdx = -1,
  status = 'STAGE 01 · TÀU ĐIỆN',
  accent = CYAN,
}) => (
  <div
    style={{
      position: 'absolute',
      top: 62,
      left: 34,
      right: 34,
      zIndex: 42,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: HUD_BG,
      border: `3px solid ${accent}`,
      borderRadius: 16,
      padding: '10px 20px',
      boxShadow: `0 0 18px ${accent}55, 0 6px 0 rgba(0,0,0,0.65)`,
      pointerEvents: 'none',
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 28, color: '#FFFFFF', letterSpacing: 1 }}>HP</span>
      {[0, 1, 2].map((i) => (
        <HpHeart key={i} alive={i < hp} cracking={i === crackIdx} size={32} />
      ))}
    </div>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 25, color: ACID_YEL, letterSpacing: 1 }}>{status}</div>
    <div
      style={{
        backgroundColor: accent,
        color: BG_DARK,
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 24,
        padding: '3px 14px',
        borderRadius: 8,
      }}
    >
      langoo.org
    </div>
  </div>
);

/** Interactive Arcade Choice Pill (A / B / C) with pressed-down, fail, or win states. */
const ChoiceBtn: React.FC<{
  letter: 'A' | 'B' | 'C';
  label: string;
  state?: 'idle' | 'selected' | 'fail' | 'win' | 'dim';
  pulse?: number;
}> = ({ letter, label, state = 'idle', pulse = 1 }) => {
  const styles: Record<string, { bg: string; border: string; badgeBg: string; badgeInk: string; text: string }> = {
    idle: { bg: 'rgba(10, 18, 38, 0.90)', border: CYAN, badgeBg: CYAN, badgeInk: BG_DARK, text: '#FFFFFF' },
    selected: { bg: 'rgba(255, 230, 0, 0.22)', border: ACID_YEL, badgeBg: ACID_YEL, badgeInk: BG_DARK, text: ACID_YEL },
    fail: { bg: 'rgba(255, 42, 95, 0.30)', border: PINK_RED, badgeBg: PINK_RED, badgeInk: '#FFFFFF', text: '#FFD1DC' },
    win: { bg: 'rgba(0, 255, 135, 0.24)', border: NEON_GRN, badgeBg: NEON_GRN, badgeInk: BG_DARK, text: '#FFFFFF' },
    dim: { bg: 'rgba(10, 14, 24, 0.55)', border: 'rgba(255,255,255,0.2)', badgeBg: '#334155', badgeInk: '#94A3B8', text: 'rgba(255,255,255,0.4)' },
  };
  const s = styles[state];
  const pressed = state === 'selected' || state === 'fail' || state === 'win';
  return (
    <div
      style={{
        backgroundColor: s.bg,
        border: `4px solid ${s.border}`,
        borderRadius: 18,
        padding: '14px 20px',
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        transform: `translateY(${pressed ? 5 : 0}px) scale(${pulse})`,
        boxShadow: pressed ? `0 0 24px ${s.border}88` : `0 7px 0 rgba(0,0,0,0.75), 0 0 12px ${s.border}44`,
      }}
    >
      <div
        style={{
          width: 62,
          height: 62,
          borderRadius: 12,
          backgroundColor: s.badgeBg,
          color: s.badgeInk,
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 42,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {letter}
      </div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 39, color: s.text, lineHeight: 1.1 }}>{label}</div>
    </div>
  );
};

/** Glowing Arcade Player Sprite Avatar (neon rim lighting matching Tokyo metro aesthetic). */
const ArcadeFighter: React.FC<{
  who: 'po' | 'lu';
  tl: SetProps['tl'];
  mood: string;
  f: number;
  fps: number;
  glow?: string;
  style: React.CSSProperties;
}> = ({ who, tl, mood, f, fps, glow = CYAN, style }) => {
  const bob = Math.abs(Math.sin(f * 0.45)) * 8;
  return (
    <div
      style={{
        position: 'absolute',
        transform: `translateY(${-bob}px)`,
        filter: `drop-shadow(0 0 10px ${glow}) drop-shadow(0 10px 14px rgba(0,0,0,0.85))`,
        ...style,
      }}
    >
      {who === 'po' ? (
        <PoSprite tl={tl} mood={mood} k={f} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
      ) : (
        <LuSprite mood={mood as LuMood} k={f} fps={fps} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
      )}
    </div>
  );
};

/** Cyber-Arcade Terminal Subtitle Bar (zero empty black void, hidden at frame 0 for clean cover!). */
const ArcadeCaption: React.FC<{
  beat: SetProps['scene']['beats'][number];
  f: number;
  fps: number;
  speaker: 'po' | 'lu';
  accent?: string;
  bottom?: number;
  hideAtZero?: boolean;
}> = ({ beat, f, fps, speaker, accent = CYAN, bottom = 1555, hideAtZero = false }) => {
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
  const fontSize = phraseLen <= 20 ? 58 : phraseLen <= 34 ? 50 : 45;
  const hlColor = speaker === 'po' ? ACID_YEL : CYAN;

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
        bottom: 1920 - bottom,
        zIndex: 46,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'inline-block',
          backgroundColor: accent,
          color: BG_DARK,
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 26,
          padding: '2px 16px',
          borderRadius: '10px 10px 0 0',
          marginLeft: 16,
        }}
      >
        {speaker === 'po' ? '▶ PLAYER 1: PÔ' : '🎮 GAME MASTER: CÚN LU'}
      </div>
      <div
        style={{
          backgroundColor: 'rgba(6, 11, 24, 0.94)',
          border: `3.5px solid ${accent}`,
          borderRadius: 18,
          boxShadow: `0 0 22px ${accent}55, 0 8px 0 rgba(0,0,0,0.85)`,
          padding: '14px 24px 12px',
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
          const p = spoken ? pop(f, at, fps, 420, 14) : 0;
          const seg = hlAt(at0);
          const color = seg?.jp ? BG_DARK : seg?.hl ? hlColor : '#FFFFFF';
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT,
                fontWeight: 900,
                fontSize,
                lineHeight: 1.15,
                color,
                backgroundColor: seg?.jp ? CYAN : 'transparent',
                padding: seg?.jp ? '0 10px' : 0,
                borderRadius: seg?.jp ? 8 : 0,
                opacity: spoken ? 1 : 0.42,
                display: 'inline-block',
                transform: spoken ? `scale(${interpolate(p, [0, 1], [1.18, 1])})` : 'scale(1)',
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

// =================================================================================================
// SCENE 1: HOOK — Silent Tokyo Train + Max-Volume Ringing Smartphone + Flashing A/B/C Choices!
// Engineered for ≥50% pixel motion in 0–2s with moving subway lights, vibrating phone & soundwaves!
// =================================================================================================
const Stjp01Hook: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const local = f - scene.from;
  const alertAt = cue(scene, 'alert') ?? scene.from + 24;
  const sh = shake(f, [scene.from, alertAt], 18);

  // Moving subway train sway + continuous high-energy tunnel light streaks
  const trainSwayX = Math.sin(local * 0.28) * 18;
  const trainZoom = 1.08 + 0.05 * Math.sin(local * 0.18);
  const phoneVibX = Math.sin(local * 2.8) * 16;
  const phoneVibRot = Math.cos(local * 2.4) * 9;
  const pulseChoice = Math.floor(local / 6) % 3; // cycles glowing highlight A -> B -> C rapidly!

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${trainZoom}) translate(${trainSwayX + sh * 0.6}px, ${sh * 0.4}px)` }}>
        {/* Real Tokyo Yamanote Train interior */}
        <Img
          src={ART('bg-train-inside.jpg')}
          style={{
            width: '128%',
            height: '128%',
            objectFit: 'cover',
            filter: 'brightness(1.22) contrast(1.15)',
            transform: `translate(${-110 - ((local * 26) % 200)}px, ${-70 + Math.sin(local * 0.45) * 28}px)`,
          }}
        />
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(6,11,24,0.42), rgba(6,11,24,0.68))' }} />

        {/* Pulsing neon arcade sound-equalizer / subway tunnel light panels across full height */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const x = ((local * (74 + i * 12) + i * 195) % 1560) - 260;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: 75 + i * 225,
                width: 480,
                height: 46 + (i % 2) * 24,
                background: `linear-gradient(90deg, transparent, ${i % 2 ? CYAN : PINK_RED}CC, transparent)`,
                transform: 'skewX(-28deg)',
              }}
            />
          );
        })}

        {/* Fast-scrolling cyber danger hazard stripes (top & bottom background) */}
        {[345, 1485].map((yPos, idx) => (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: -100,
              right: -100,
              top: yPos,
              height: 46,
              backgroundColor: idx === 0 ? 'rgba(255, 42, 95, 0.88)' : 'rgba(255, 230, 0, 0.90)',
              borderTop: '3px solid #FFFFFF',
              borderBottom: '3px solid #FFFFFF',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              transform: `rotate(${idx === 0 ? -1.8 : 1.6}deg)`,
              zIndex: 9,
            }}
          >
            <div
              style={{
                whiteSpace: 'nowrap',
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 30,
                letterSpacing: 3,
                color: idx === 0 ? ACID_YEL : BG_DARK,
                transform: `translateX(${idx === 0 ? -((local * 32) % 900) : ((local * 32) % 900) - 900}px)`,
              }}
            >
              {'⚠ CẢNH BÁO TÀU ĐIỆN · MAX VOLUME · CHỌN A B C NGAY · マナーモード  '.repeat(4)}
            </div>
          </div>
        ))}

        {/* Flashing crimson danger pulse across top & edges */}
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 42%, transparent 32%, ${PINK_RED} 115%)`,
            opacity: 0.25 + 0.25 * Math.abs(Math.sin(local * 0.55)),
          }}
        />

        <SpeedLines f={f} at={scene.from} color={PINK_RED} opacity={0.28} count={34} cx={270} cy={670} />

        {/* EXPANDING CONCENTRIC RED RINGTONE SOUNDWAVES radiating from smartphone */}
        {[0, 1, 2, 3].map((k) => {
          const r = ((local * 24 + k * 95) % 380) + 60;
          const op = interpolate(r, [60, 440], [0.95, 0], CLAMP);
          return (
            <div
              key={k}
              style={{
                position: 'absolute',
                left: 265 - r,
                top: 660 - r,
                width: r * 2,
                height: r * 2,
                borderRadius: 999,
                border: `10px solid ${k % 2 ? ACID_YEL : PINK_RED}`,
                opacity: op,
              }}
            />
          );
        })}

        {/* GIANT VIBRATING SMARTPHONE MOCKUP (LEFT) */}
        <div
          style={{
            position: 'absolute',
            left: 72 + phoneVibX,
            top: 455,
            width: 365,
            height: 465,
            backgroundColor: '#0F172A',
            border: `7px solid ${PINK_RED}`,
            borderRadius: 42,
            padding: '24px 20px',
            transform: `rotate(${-6 + phoneVibRot}deg)`,
            boxShadow: `0 0 36px ${PINK_RED}AA, 0 14px 0 rgba(0,0,0,0.85)`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            zIndex: 18,
          }}
        >
          <div style={{ width: 96, height: 12, borderRadius: 999, backgroundColor: '#334155' }} />
          <div
            style={{
              backgroundColor: PINK_RED,
              color: '#FFFFFF',
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 32,
              padding: '4px 16px',
              borderRadius: 10,
            }}
          >
            🔊 MAX VOLUME!
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 54, color: ACID_YEL, lineHeight: 1.05 }}>RENG RENG!!</div>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: '#E2E8F0', marginTop: 6 }}>📞 CUỘC GỌI ĐẾN</div>
          </div>
          <div style={{ display: 'flex', gap: 28 }}>
            <div
              style={{
                width: 80,
                height: 80,
                borderRadius: 999,
                backgroundColor: PINK_RED,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 38,
              }}
            >
              📵
            </div>
            <div
              style={{
                width: 80,
                height: 80,
                borderRadius: 999,
                backgroundColor: NEON_GRN,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 38,
              }}
            >
              📞
            </div>
          </div>
        </div>

        {/* 3 GLOWING INTERACTIVE CHOICE BUTTONS (RIGHT COLUMN) */}
        <div
          style={{
            position: 'absolute',
            left: 468,
            right: 36,
            top: 455,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
            zIndex: 20,
          }}
        >
          <ChoiceBtn letter="A" label="Bắt máy nói nhỏ" state={pulseChoice === 0 ? 'selected' : 'idle'} pulse={pulseChoice === 0 ? 1.03 : 1} />
          <ChoiceBtn letter="B" label="Giả điếc lờ đi" state={pulseChoice === 1 ? 'selected' : 'idle'} pulse={pulseChoice === 1 ? 1.03 : 1} />
          <ChoiceBtn letter="C" label="Tắt + Cúi đầu" state={pulseChoice === 2 ? 'selected' : 'idle'} pulse={pulseChoice === 2 ? 1.03 : 1} />
        </div>

        {/* ARCADE SURVIVAL BADGE + PÔ PANICKING */}
        <div
          style={{
            position: 'absolute',
            left: 485,
            top: 970,
            backgroundColor: HUD_BG,
            border: `4px solid ${ACID_YEL}`,
            borderRadius: 16,
            padding: '12px 22px',
            boxShadow: `0 0 24px ${ACID_YEL}66`,
            zIndex: 24,
          }}
        >
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: CYAN }}>🎮 SINH TỒN 30 GIÂY</div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, color: ACID_YEL, marginTop: 2 }}>CHỌN CỬA NÀO?!</div>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <HpHeart alive size={36} />
            <HpHeart alive size={36} />
            <HpHeart alive size={36} />
          </div>
        </div>

        <ArcadeFighter
          who="po"
          tl={tl}
          mood="panic"
          f={f}
          fps={fps}
          glow={PINK_RED}
          style={{ left: -12, top: 960, width: 510, height: 510, zIndex: 24 }}
        />
      </AbsoluteFill>

      {/* CRISP ARCADE COVER HEADLINE (Frame 0 complete!) */}
      <div style={{ position: 'absolute', top: 88, left: 28, right: 28, textAlign: 'center', zIndex: 35 }}>
        <div
          style={{
            display: 'inline-block',
            backgroundColor: BG_DARK,
            color: '#FFFFFF',
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 72,
            lineHeight: 1.06,
            padding: '10px 26px',
            border: `5px solid ${CYAN}`,
            boxShadow: `0 0 22px ${CYAN}88, 8px 8px 0 rgba(0,0,0,0.85)`,
            marginBottom: 12,
          }}
        >
          TRÊN TÀU NHẬT MÀ
        </div>
        <br />
        <div
          style={{
            display: 'inline-block',
            backgroundColor: PINK_RED,
            color: ACID_YEL,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 74,
            lineHeight: 1.06,
            padding: '10px 26px',
            border: `5px solid ${ACID_YEL}`,
            transform: `scale(${1 + 0.04 * Math.sin(local * 0.45)})`,
            boxShadow: `0 0 28px ${PINK_RED}AA, 8px 8px 0 rgba(0,0,0,0.9)`,
          }}
        >
          ĐIỆN THOẠI NỔ CHUÔNG!
        </div>
      </div>

      <ImpactFlash f={f} at={alertAt} cx={270} cy={660} color={ACID_YEL} />
      <ArcadeOverlay f={f} tint={PINK_RED} />
      <ArcadeCaption beat={beat} f={f} fps={fps} speaker="po" accent={PINK_RED} bottom={1555} hideAtZero />
    </AbsoluteFill>
  );
};

// =================================================================================================
// SCENE 2: CHOICE A — BẮT MÁY NÓI NHỎ → GLITCH GAME OVER #1 + マナーモード SIGN!
// =================================================================================================
const Stjp01ChoiceA: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const local = f - scene.from;
  const failAt = cue(scene, 'fail_a') ?? scene.from + 42;
  const heartAt = cue(scene, 'heart_a') ?? scene.from + 110;
  const isFail = f >= failAt;
  const sh = shake(f, [failAt, heartAt], 20);

  const failPop = spring({ frame: f - failAt, fps, config: { stiffness: 320, damping: 12 } });
  const signPop = spring({ frame: f - (failAt + 14), fps, config: { stiffness: 260, damping: 14 } });
  const redGlitch = isFail && f < failAt + 18 ? Math.sin((f - failAt) * 2.5) * 18 : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${sh * 0.6 + redGlitch}px, ${sh * 0.4}px)` }}>
        <Img
          src={ART('bg-train-crowd.jpg')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: isFail ? 'contrast(145%) saturate(135%) brightness(0.45)' : 'brightness(0.55)',
            transform: `scale(${interpolate(local, [0, 150], [1.05, 1.16], CLAMP)})`,
          }}
        />
        {isFail && <AbsoluteFill style={{ backgroundColor: PINK_RED, opacity: 0.22 }} />}

        {/* SELECTED BUTTON A */}
        <div style={{ position: 'absolute', top: 196, left: 40, right: 40, zIndex: 20 }}>
          <ChoiceBtn letter="A" label="Bắt máy nói nhỏ: “Alô con trên tàu…”" state={isFail ? 'fail' : 'selected'} />
        </div>

        {/* EXPLOSIVE RED GAME OVER #1 BANNER */}
        {isFail && (
          <div
            style={{
              position: 'absolute',
              left: 44,
              right: 44,
              top: 345,
              textAlign: 'center',
              transform: `scale(${interpolate(failPop, [0, 1], [1.85, 1])}) rotate(-2deg)`,
              zIndex: 26,
            }}
          >
            <div
              style={{
                display: 'inline-block',
                backgroundColor: PINK_RED,
                color: '#FFFFFF',
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 82,
                padding: '8px 34px',
                border: `6px solid ${ACID_YEL}`,
                boxShadow: `0 0 36px ${PINK_RED}CC, 10px 10px 0 rgba(0,0,0,0.92)`,
              }}
            >
              ✖ GAME OVER #1!
            </div>
          </div>
        )}

        {/* CRISP AUTHENTIC TOKYO TRAIN MANNER MODE SIGN (マナーモード) */}
        <div
          style={{
            position: 'absolute',
            left: 60,
            right: 60,
            top: 525,
            backgroundColor: '#F8FAFC',
            border: `7px solid ${PINK_RED}`,
            borderRadius: 24,
            padding: '22px 28px',
            display: 'flex',
            alignItems: 'center',
            gap: 24,
            transform: `scale(${interpolate(signPop, [0, 1], [0.5, 1])})`,
            opacity: interpolate(signPop, [0, 0.2], [0, 1], CLAMP),
            boxShadow: `0 0 28px ${CYAN}55, 0 12px 0 rgba(0,0,0,0.85)`,
            zIndex: 22,
          }}
        >
          {/* Red No-Call SVG icon */}
          <div
            style={{
              width: 145,
              height: 145,
              borderRadius: 999,
              border: `12px solid ${PINK_RED}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              flexShrink: 0,
              backgroundColor: '#FFF1F2',
            }}
          >
            <span style={{ fontSize: 70 }}>📱</span>
            <div
              style={{
                position: 'absolute',
                width: 132,
                height: 12,
                backgroundColor: PINK_RED,
                transform: 'rotate(-45deg)',
              }}
            />
          </div>
          <div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: PINK_RED }}>LUẬT TÀU ĐIỆN NHẬT</div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: BG_DARK, lineHeight: 1.06 }}>マナーモード</div>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: '#334155', marginTop: 4 }}>
              Chế độ im lặng · Cấm nghe gọi!
            </div>
          </div>
        </div>

        {/* PÔ DIZZY KNOCKED OUT */}
        <ArcadeFighter
          who="po"
          tl={tl}
          mood={isFail ? 'dizzy' : 'phone'}
          f={f}
          fps={fps}
          glow={PINK_RED}
          style={{ left: 260, top: 880, width: 540, height: 540, zIndex: 25 }}
        />
        {isFail && <MangaSfx f={f} fps={fps} at={failAt} kind="gaan" x={235} y={960} size={86} />}
      </AbsoluteFill>

      <ImpactFrame f={f} at={failAt} />
      <ImpactFlash f={f} at={failAt} cx={540} cy={410} color={PINK_RED} />
      <ArcadeOverlay f={f} tint={isFail ? PINK_RED : CYAN} />
      <ArcadeHUD hp={isFail ? 2 : 3} crackIdx={isFail && f < failAt + 20 ? 2 : -1} accent={isFail ? PINK_RED : CYAN} />
      <ArcadeCaption beat={beat} f={f} fps={fps} speaker="po" accent={PINK_RED} bottom={1555} />
    </AbsoluteFill>
  );
};

// =================================================================================================
// SCENE 3: CHOICE B — GIẢ ĐIẾC → GAME OVER #2 + RINGING POCKET + CÚN LU ROASTING!
// =================================================================================================
const Stjp01ChoiceB: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const local = f - scene.from;
  const failAt = cue(scene, 'fail_b') ?? scene.from + 44;
  const ringAt = cue(scene, 'pocket_ring') ?? scene.from + 76;
  const isFail = f >= failAt;
  const sh = shake(f, [failAt, ringAt], 18);

  const failPop = spring({ frame: f - failAt, fps, config: { stiffness: 320, damping: 12 } });
  const pocketVib = f >= ringAt ? Math.sin((f - ringAt) * 2.6) * 14 : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${sh * 0.6}px, ${sh * 0.4}px)` }}>
        <Img
          src={ART('bg-train-inside.jpg')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: isFail ? 'contrast(140%) brightness(0.42)' : 'brightness(0.56)',
            transform: `scale(${interpolate(local, [0, 140], [1.06, 1.15], CLAMP)})`,
          }}
        />
        {isFail && <AbsoluteFill style={{ backgroundColor: PINK_RED, opacity: 0.20 }} />}

        {/* SELECTED BUTTON B (shifted below FollowToast slot) */}
        <div style={{ position: 'absolute', top: 280, left: 40, right: 40, zIndex: 20 }}>
          <ChoiceBtn letter="B" label="Giả điếc: “Không phải máy mình…”" state={isFail ? 'fail' : 'selected'} />
        </div>

        {/* GAME OVER #2 STAMP */}
        {isFail && (
          <div
            style={{
              position: 'absolute',
              left: 40,
              right: 40,
              top: 430,
              textAlign: 'center',
              transform: `scale(${interpolate(failPop, [0, 1], [1.8, 1])}) rotate(1.8deg)`,
              zIndex: 26,
            }}
          >
            <div
              style={{
                display: 'inline-block',
                backgroundColor: PINK_RED,
                color: ACID_YEL,
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 74,
                padding: '8px 30px',
                border: `6px solid #FFFFFF`,
                boxShadow: `0 0 32px ${PINK_RED}CC, 10px 10px 0 rgba(0,0,0,0.92)`,
              }}
            >
              ✖ GAME OVER #2 · QUÊ ×2!
            </div>
          </div>
        )}

        {/* GLOWING RINGING POCKET RADAR POINTER */}
        <div
          style={{
            position: 'absolute',
            left: 58 + pocketVib,
            top: 635,
            backgroundColor: ACID_YEL,
            color: BG_DARK,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 44,
            padding: '12px 26px',
            border: `5px solid ${PINK_RED}`,
            borderRadius: 18,
            boxShadow: `0 0 26px ${ACID_YEL}AA`,
            transform: 'rotate(-4deg)',
            zIndex: 28,
          }}
        >
          🔊 RENG RENG NGAY TÚI CẬU KÌA!! 👇
        </div>

        {/* PÔ SWEATING LEFT, CÚN LU GAME MASTER LAUGHING RIGHT */}
        <ArcadeFighter
          who="po"
          tl={tl}
          mood="nervous"
          f={f}
          fps={fps}
          glow={PINK_RED}
          style={{ left: -12, top: 865, width: 530, height: 530, zIndex: 24 }}
        />
        <SweatDrops f={f} at={failAt} cx={245} cy={1040} />
        <ArcadeFighter
          who="lu"
          tl={tl}
          mood="laugh"
          f={f}
          fps={fps}
          glow={CYAN}
          style={{ right: -12, top: 865, width: 540, height: 540, zIndex: 25 }}
        />
      </AbsoluteFill>

      <ImpactFrame f={f} at={failAt} />
      <ImpactFlash f={f} at={ringAt} cx={290} cy={700} color={ACID_YEL} />
      <ArcadeOverlay f={f} tint={isFail ? PINK_RED : CYAN} />
      <ArcadeHUD hp={isFail ? 1 : 2} crackIdx={isFail && f < failAt + 20 ? 1 : -1} accent={isFail ? PINK_RED : CYAN} />
      {beat.ytSubNudge !== undefined && <FollowToast f={f} at={beat.ytSubNudge} fps={fps} top={166} />}
      <ArcadeCaption beat={beat} f={f} fps={fps} speaker="lu" accent={CYAN} bottom={1555} />
    </AbsoluteFill>
  );
};

// =================================================================================================
// SCENE 4: CHOICE C — MISSION CLEAR ✓ + BOWING すみません + MUTE TOGGLE FLIP!
// =================================================================================================
const Stjp01ChoiceC: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const local = f - scene.from;
  const winAt = cue(scene, 'win_c') ?? scene.from + 20;
  const muteAt = cue(scene, 'mute_ok') ?? scene.from + 96;
  const isWin = f >= winAt;
  const isMuted = f >= muteAt;

  const winPop = spring({ frame: f - winAt, fps, config: { stiffness: 300, damping: 13 } });
  const toggleSlide = spring({ frame: f - muteAt, fps, config: { stiffness: 280, damping: 15 } });

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: 'hidden' }}>
      <Img
        src={ART('bg-train-inside.jpg')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          filter: 'brightness(0.50) hue-rotate(35deg)',
          transform: `scale(${interpolate(local, [0, 150], [1.05, 1.12], CLAMP)})`,
        }}
      />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, ${NEON_GRN}26, rgba(6,11,24,0.82))` }} />
      <SpeedLines f={f} at={winAt} color={NEON_GRN} opacity={0.20} count={28} cx={540} cy={700} />

      {/* SELECTED BUTTON C IN ELECTRIC MATRIX GREEN */}
      <div style={{ position: 'absolute', top: 192, left: 40, right: 40, zIndex: 20 }}>
        <ChoiceBtn letter="C" label="Tắt chuông + Cúi đầu + Bật rung!" state="win" pulse={1.02} />
      </div>

      {/* GIANT MISSION CLEAR BANNER */}
      <div
        style={{
          position: 'absolute',
          left: 40,
          right: 40,
          top: 335,
          textAlign: 'center',
          transform: `scale(${interpolate(winPop, [0, 1], [1.65, 1])})`,
          opacity: interpolate(winPop, [0, 0.2], [0, 1], CLAMP),
          zIndex: 26,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            backgroundColor: NEON_GRN,
            color: BG_DARK,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 78,
            padding: '8px 34px',
            border: `6px solid #FFFFFF`,
            borderRadius: 18,
            boxShadow: `0 0 38px ${NEON_GRN}CC, 0 10px 0 rgba(0,0,0,0.85)`,
          }}
        >
          ★ MISSION CLEAR ✓
        </div>
      </div>

      {/* BIG GLOWING JAPANESE APOLOGY CARD: すみません + LIVE MUTE SWITCH */}
      <div
        style={{
          position: 'absolute',
          left: 48,
          right: 48,
          top: 500,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          zIndex: 24,
        }}
      >
        <div
          style={{
            backgroundColor: HUD_BG,
            border: `5px solid ${CYAN}`,
            borderRadius: 24,
            padding: '18px 28px',
            textAlign: 'center',
            boxShadow: `0 0 26px ${CYAN}66`,
          }}
        >
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: CYAN }}>CÂU CỨU MẠNG · CÚI ĐẦU NÓI NGAY</div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 82, color: '#FFFFFF', lineHeight: 1.08 }}>すみません</div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: ACID_YEL }}>Sumimasen · “Tôi xin lỗi ạ!”</div>
        </div>

        {/* Interactive Phone Silent Switch flipping live! */}
        <div
          style={{
            backgroundColor: isMuted ? 'rgba(0, 255, 135, 0.22)' : 'rgba(255, 42, 95, 0.22)',
            border: `4px solid ${isMuted ? NEON_GRN : PINK_RED}`,
            borderRadius: 20,
            padding: '14px 26px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 38, color: '#FFFFFF' }}>
            {isMuted ? '🔕 マナーモード: ON ✓' : '🔊 ĐANG BẬT CHUÔNG!'}
          </div>
          <div
            style={{
              width: 112,
              height: 54,
              borderRadius: 999,
              backgroundColor: isMuted ? NEON_GRN : PINK_RED,
              padding: 6,
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 999,
                backgroundColor: '#FFFFFF',
                transform: `translateX(${interpolate(toggleSlide, [0, 1], [0, 58])}px)`,
                boxShadow: '0 3px 8px rgba(0,0,0,0.45)',
              }}
            />
          </div>
        </div>
      </div>

      {/* PÔ BOWING SINCERELY */}
      <ArcadeFighter
        who="po"
        tl={tl}
        mood="bow"
        f={f}
        fps={fps}
        glow={NEON_GRN}
        style={{ left: 260, top: 895, width: 540, height: 540, zIndex: 25 }}
      />

      <ConfettiBurst f={f} at={winAt} cx={540} cy={460} count={32} />
      <ImpactFlash f={f} at={winAt} cx={540} cy={410} color={NEON_GRN} />
      <ArcadeOverlay f={f} tint={NEON_GRN} />
      <ArcadeHUD hp={1} status="MISSION CLEAR ✓" accent={NEON_GRN} />
      <ArcadeCaption beat={beat} f={f} fps={fps} speaker="po" accent={NEON_GRN} bottom={1555} />
    </AbsoluteFill>
  );
};

// =================================================================================================
// SCENE 5: FULL-BLEED ARCADE SCORE & NEXT STAGE OUTRO (`stage: "langoo"`, `set: "stjp01_outro"`)
// =================================================================================================
const Stjp01Outro: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const local = f - scene.from;
  const speaker: 'po' | 'lu' = beat.voice === 'lu' ? 'lu' : 'po';
  const popAt = cue(scene, 'score_pop') ?? scene.from + 12;
  const scPop = spring({ frame: f - popAt, fps, config: { stiffness: 300, damping: 14 } });

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, overflow: 'hidden' }}>
      <Img src={ART('bg-train-inside.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.32)' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(6,11,24,0.65), rgba(6,11,24,0.92))' }} />

      {/* Compact vocab + langoo.org top bar */}
      <div
        style={{
          position: 'absolute',
          top: 72,
          left: 36,
          right: 36,
          backgroundColor: HUD_BG,
          border: `4px solid ${CYAN}`,
          borderRadius: 18,
          padding: '12px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: `0 0 20px ${CYAN}55`,
          zIndex: 30,
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 34, color: '#FFFFFF' }}>
          <span style={{ color: CYAN }}>マナーモード</span> · im lặng
        </div>
        <div
          style={{
            backgroundColor: ACID_YEL,
            color: BG_DARK,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 32,
            padding: '4px 18px',
            borderRadius: 10,
          }}
        >
          langoo.org
        </div>
      </div>

      {/* ARCADE SCORE COMMENT BAIT CARD */}
      <div
        style={{
          position: 'absolute',
          top: 196,
          left: 38,
          right: 38,
          backgroundColor: HUD_BG,
          border: `5px solid ${NEON_GRN}`,
          borderRadius: 24,
          padding: '22px 24px',
          textAlign: 'center',
          transform: `scale(${interpolate(scPop, [0, 1], [0.82, 1])})`,
          boxShadow: `0 0 30px ${NEON_GRN}55`,
          zIndex: 26,
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 48, color: ACID_YEL }}>CẬU CHỌN CỬA NÀO?! 👇</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 18, marginTop: 16 }}>
          {[
            { k: 'A', sub: 'TOANG', c: PINK_RED },
            { k: 'B', sub: 'QUÊ ×2', c: '#F97316' },
            { k: 'C', sub: 'SỐNG SÓT ✓', c: NEON_GRN },
          ].map((item) => (
            <div
              key={item.k}
              style={{
                flex: 1,
                backgroundColor: `${item.c}22`,
                border: `4px solid ${item.c}`,
                borderRadius: 16,
                padding: '12px 10px',
              }}
            >
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 56, color: item.c, lineHeight: 1 }}>{item.k}</div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 28, color: '#FFFFFF', marginTop: 4 }}>{item.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* NEXT STAGE CARTRIDGE TEASER */}
      <div
        style={{
          position: 'absolute',
          top: 525,
          left: 44,
          right: 44,
          backgroundColor: 'rgba(255, 42, 95, 0.22)',
          border: `5px solid ${ACID_YEL}`,
          borderRadius: 20,
          padding: '18px 24px',
          textAlign: 'center',
          boxShadow: `0 0 26px ${PINK_RED}66`,
          transform: `scale(${1 + 0.02 * Math.sin(local * 0.35)})`,
          zIndex: 25,
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: CYAN }}>▶ STAGE 02 · THEO DÕI CHƠI TIẾP!</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 42, color: '#FFFFFF', marginTop: 4, lineHeight: 1.15 }}>
          VÀO NHÀ BẠN NHẬT LỘ TẤT THỦNG NGÓN CÁI?! 🧦
        </div>
      </div>

      <ArcadeFighter
        who="po"
        tl={tl}
        mood="cheer"
        f={f}
        fps={fps}
        glow={NEON_GRN}
        style={{ left: 10, top: 865, width: 510, height: 510, zIndex: 24 }}
      />
      <ArcadeFighter
        who="lu"
        tl={tl}
        mood="point"
        f={f}
        fps={fps}
        glow={CYAN}
        style={{ right: 10, top: 865, width: 500, height: 500, zIndex: 24 }}
      />

      <ArcadeOverlay f={f} tint={CYAN} />
      <ArcadeCaption beat={beat} f={f} fps={fps} speaker={speaker} accent={speaker === 'po' ? NEON_GRN : CYAN} bottom={1555} />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = {
  stjp01_hook: Stjp01Hook,
  stjp01_choice_a: Stjp01ChoiceA,
  stjp01_choice_b: Stjp01ChoiceB,
  stjp01_choice_c: Stjp01ChoiceC,
  stjp01_outro: Stjp01Outro,
};
