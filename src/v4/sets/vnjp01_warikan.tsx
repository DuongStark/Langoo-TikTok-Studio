// Mixed-Media Editorial Collage & Split-Screen Debate engine for `vnjp01-warikan` (Series: VN vs Nhật).
// Visual language: halftone duotone real photography + torn-paper stickers + whip-pan transitions
// + stop-motion collage wiggle + kinetic Swiss typography + inline SVG flags + live VN vs JP scoreboard!
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile } from 'remotion';
import { CLAMP, LuMood, LuSprite, PoSprite, SetProps, beatAt, cue, shake, textOf } from '../kit';
import { FollowToast, ImpactFlash, ImpactFrame, MangaSfx, SpeedLines, SweatDrops } from '../fx';
import { FONT, GREEN, pop } from '../ui';

const ART = (name: string) => staticFile(`episodes/vnjp01-warikan/art/${name}`);

// High-contrast editorial palette
const VN_RED = '#E11D48';
const VN_DARK = '#450A0A';
const VN_GOLD = '#FACC15';
const JP_NAVY = '#0F172A';
const JP_CYAN = '#38BDF8';
const JP_BLUE = '#1D4ED8';
const ZINE_PAPER = '#F8F4EC';
const ZINE_INK = '#111116';

// Deterministic 10fps stop-motion collage jitter
const wiggle = (f: number, seed = 1, amp = 1.6) => {
  const step = Math.floor(f / 3);
  return Math.sin(step * 19.7 + seed * 7.3) * amp;
};

/** Crisp inline SVG Vietnam & Japan flag badges (never falls back to "VN"/"JP" text on Windows!). */
const FlagBadge: React.FC<{ country: 'vn' | 'jp'; size?: number }> = ({ country, size = 34 }) => {
  const w = Math.round(size * 1.45);
  const h = size;
  if (country === 'vn') {
    return (
      <svg width={w} height={h} viewBox="0 0 36 24" style={{ display: 'inline-block', verticalAlign: 'middle', borderRadius: 4, border: '2px solid #111116', flexShrink: 0 }}>
        <rect width="36" height="24" fill="#DA251D" />
        <polygon points="18,4.2 19.7,9.5 25.3,9.5 20.8,12.8 22.5,18.1 18,14.8 13.5,18.1 15.2,12.8 10.7,9.5 16.3,9.5" fill="#FFDE00" />
      </svg>
    );
  }
  return (
    <svg width={w} height={h} viewBox="0 0 36 24" style={{ display: 'inline-block', verticalAlign: 'middle', borderRadius: 4, border: '2px solid #111116', flexShrink: 0 }}>
      <rect width="36" height="24" fill="#FFFFFF" />
      <circle cx="18" cy="12" r="6.8" fill="#BC002D" />
    </svg>
  );
};

/** Editorial paper-sticker wrapper around Pô or Lu: white sticker rim + hard ink offset shadow + active speaker pop. */
const StickerFighter: React.FC<{
  who: 'po' | 'lu';
  tl: SetProps['tl'];
  mood: string;
  f: number;
  fps: number;
  active: boolean;
  style: React.CSSProperties;
}> = ({ who, tl, mood, f, fps, active, style }) => {
  const talkBob = active ? Math.abs(Math.sin(f * 0.48)) * 10 : Math.sin(f * 0.14) * 3;
  const rot = wiggle(f, who === 'po' ? 3 : 9, active ? 1.8 : 0.8);
  const scale = active ? 1.07 : 0.92;
  const bright = active ? 'brightness(1.04) contrast(1.06)' : 'brightness(0.76) saturate(0.82)';
  const stickerFilter = `${bright} drop-shadow(0 0 5px #FAF6EE) drop-shadow(0 0 2px #FAF6EE) drop-shadow(7px 9px 0 rgba(17,17,22,0.82))`;

  return (
    <div
      style={{
        position: 'absolute',
        transform: `translateY(${-talkBob}px) rotate(${rot}deg) scale(${scale})`,
        transformOrigin: '50% 75%',
        filter: stickerFilter,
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

/** Torn-paper masking tape strip pinned over collage cutouts. */
const TapeStrip: React.FC<{ color?: string; width?: number; rot?: number; style?: React.CSSProperties }> = ({
  color = 'rgba(250, 204, 21, 0.88)',
  width = 160,
  rot = -8,
  style,
}) => (
  <div
    style={{
      position: 'absolute',
      width,
      height: 36,
      backgroundColor: color,
      borderLeft: '4px dashed rgba(17,17,22,0.22)',
      borderRight: '4px dashed rgba(17,17,22,0.22)',
      boxShadow: '0 4px 10px rgba(0,0,0,0.28)',
      transform: `rotate(${rot}deg)`,
      pointerEvents: 'none',
      ...style,
    }}
  />
);

/** Live Tug-of-War Debate Scoreboard HUD (hidden in Hook frame 0; slams in from Scene 2). */
const DebateHUD: React.FC<{ f: number; fps: number; vnPct: number; fromPct: number; sceneFrom: number }> = ({
  f,
  fps,
  vnPct,
  fromPct,
  sceneFrom,
}) => {
  const p = pop(f, sceneFrom + 3, fps, 240, 14);
  const curVn = Math.round(interpolate(p, [0, 1], [fromPct, vnPct], CLAMP));
  const curJp = 100 - curVn;
  const barGlow = curVn > 55 ? VN_GOLD : curJp > 55 ? JP_CYAN : '#FFFFFF';

  return (
    <div style={{ position: 'absolute', top: 64, left: 36, right: 36, zIndex: 40, pointerEvents: 'none' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <div
          style={{
            backgroundColor: ZINE_INK,
            color: VN_GOLD,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 28,
            padding: '4px 18px',
            border: `3px solid ${ZINE_PAPER}`,
            transform: 'rotate(-1.5deg)',
            boxShadow: '4px 4px 0 rgba(0,0,0,0.45)',
          }}
        >
          ⚡ VN VS NHẬT · ĐẤU KHẨU
        </div>
        <div
          style={{
            backgroundColor: ZINE_PAPER,
            color: ZINE_INK,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 26,
            padding: '4px 16px',
            border: `3px solid ${ZINE_INK}`,
            transform: 'rotate(1.2deg)',
            boxShadow: '4px 4px 0 rgba(0,0,0,0.45)',
          }}
        >
          langoo.org
        </div>
      </div>

      {/* Live tug-of-war meter */}
      <div
        style={{
          position: 'relative',
          height: 52,
          borderRadius: 12,
          border: `4px solid ${ZINE_INK}`,
          backgroundColor: ZINE_INK,
          overflow: 'hidden',
          boxShadow: '0 8px 0 rgba(17,17,22,0.55)',
          display: 'flex',
        }}
      >
        <div
          style={{
            width: `${curVn}%`,
            height: '100%',
            background: `linear-gradient(90deg, #991B1B, ${VN_RED})`,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            paddingLeft: 12,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 26,
            color: '#FFFFFF',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
          }}
        >
          <FlagBadge country="vn" size={22} /> {curVn}%
        </div>
        <div
          style={{
            width: `${curJp}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${JP_BLUE}, #0284C7)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 8,
            paddingRight: 12,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 26,
            color: '#FFFFFF',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
          }}
        >
          {curJp}% <FlagBadge country="jp" size={22} />
        </div>
        <div
          style={{
            position: 'absolute',
            left: `${curVn}%`,
            top: -4,
            bottom: -4,
            width: 10,
            marginLeft: -5,
            backgroundColor: barGlow,
            border: `3px solid ${ZINE_INK}`,
          }}
        />
      </div>
    </div>
  );
};

/** Tight Viral Pop-Caption: compact fit-content bar, zero empty black void, hidden before first word lands! */
const CollageCaption: React.FC<{
  beat: SetProps['scene']['beats'][number];
  f: number;
  fps: number;
  speaker: 'po' | 'lu';
  bottom?: number;
  hideAtZero?: boolean;
}> = ({ beat, f, fps, speaker, bottom = 1545, hideAtZero = false }) => {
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
  const fontSize = phraseLen <= 20 ? 60 : phraseLen <= 34 ? 52 : 46;
  const accent = speaker === 'po' ? VN_GOLD : JP_CYAN;
  const badgeBg = speaker === 'po' ? VN_RED : JP_BLUE;
  const badgeText = speaker === 'po' ? 'PÔ' : 'CÚN LU';

  const hlAt = (pos: number) => {
    let cur = 0;
    for (const s of beat.say.segs) if (pos < (cur += s.t.length)) return s;
    return undefined;
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: 36,
        right: 96,
        bottom: 1920 - bottom,
        display: 'flex',
        flexDirection: 'column',
        alignItems: speaker === 'po' ? 'flex-start' : 'flex-end',
        zIndex: 45,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          backgroundColor: badgeBg,
          color: '#FFFFFF',
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 28,
          padding: '3px 16px',
          border: `3px solid ${ZINE_INK}`,
          marginBottom: -4,
          marginLeft: 14,
          marginRight: 14,
          transform: `rotate(${speaker === 'po' ? -2 : 2}deg)`,
          zIndex: 2,
          boxShadow: '4px 4px 0 rgba(17,17,22,0.8)',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <FlagBadge country={speaker === 'po' ? 'vn' : 'jp'} size={22} /> {badgeText}
      </div>

      <div
        style={{
          backgroundColor: 'rgba(17, 17, 22, 0.93)',
          border: `4px solid ${ZINE_PAPER}`,
          boxShadow: `8px 8px 0 ${badgeBg}`,
          padding: '14px 24px 12px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '2px 13px',
          maxWidth: '100%',
        }}
      >
        {words.map((m, i) => {
          const at0 = m.index ?? 0;
          const mark = beat.say.marks.find(([, ce]) => ce > at0);
          const at = beat.from + (mark ? mark[0] : 0);
          const spoken = f >= at;
          const p = spoken ? pop(f, at, fps, 420, 14) : 0;
          const seg = hlAt(at0);
          const color = seg?.jp ? '#FFFFFF' : seg?.hl ? accent : '#FFFFFF';
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT,
                fontWeight: 900,
                fontSize,
                lineHeight: 1.15,
                color,
                backgroundColor: seg?.jp ? JP_BLUE : 'transparent',
                padding: seg?.jp ? '0 10px' : 0,
                borderRadius: seg?.jp ? 8 : 0,
                // Upcoming words in this short phrase stay cleanly visible at 42% (zero empty black void!)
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

/** Halftone paper-grain overlay so every scene shares a cohesive print zine aesthetic. */
const ZineGrainOverlay: React.FC<{ f: number; opacity?: number }> = ({ f, opacity = 0.14 }) => {
  const shift = (Math.floor(f / 2) % 4) * 7;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        opacity,
        backgroundImage: 'radial-gradient(rgba(17,17,22,0.55) 1.6px, transparent 1.6px)',
        backgroundSize: '18px 18px',
        backgroundPosition: `${shift}px ${shift}px`,
        mixBlendMode: 'multiply',
      }}
    />
  );
};

/** Diagonal Whip-Pan entrance wrapper. */
const WhipEnter: React.FC<{ f: number; from: number; dir: 'left' | 'right'; children: React.ReactNode }> = ({
  f,
  from,
  dir,
  children,
}) => {
  const k = f - from;
  const t = interpolate(k, [0, 7], [0, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const tx = (1 - t) * (dir === 'right' ? 980 : -980);
  const skew = (1 - t) * (dir === 'right' ? -10 : 10);
  return <AbsoluteFill style={{ transform: `translateX(${tx}px) skewX(${skew}deg)` }}>{children}</AbsoluteFill>;
};

// =================================================================================================
// SCENE 1: HOOK — High-Kinetic Split-Screen Clash + Scrolling Ticker + Ripping Receipt + Casio ÷2
// Engineered for ≥50% pixel motion in 0–2s while keeping frame 0 thumbnail razor-clean!
// =================================================================================================
const Vnjp01Hook: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const local = f - scene.from;
  const ripAt = cue(scene, 'rip') ?? scene.from;
  const calcAt = cue(scene, 'calc') ?? scene.from + 24;
  const boomAt = cue(scene, 'boom') ?? scene.from + 58;

  const sh = shake(f, [ripAt, calcAt, boomAt], 20);
  // Energetic handheld camera punch + continuous editorial motion across 0-2s
  const camZoom = 1.0 + 0.08 * Math.sin(local * 0.14) + interpolate(local, [0, 60], [0, 0.07], CLAMP);
  const bgSlide = local * 14; // brisk parallax scroll on both halftone photo halves!

  const seamShift = Math.sin(local * 0.42) * 52;
  const ripProg = spring({ frame: f - ripAt, fps, config: { stiffness: 200, damping: 12 } });
  const calcPop = spring({ frame: f - (scene.from + 10), fps, config: { stiffness: 240, damping: 13 } });
  const boomPop = spring({ frame: f - boomAt, fps, config: { stiffness: 280, damping: 12 } });

  // Dynamic editorial ticker scrolling across background behind fighters
  const tickerX = -(local * 26) % 920;

  return (
    <AbsoluteFill style={{ backgroundColor: ZINE_INK, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${camZoom}) translate(${sh * 0.7}px, ${sh * 0.5}px)` }}>
        {/* LEFT HALF: VN Crimson-Gold Halftone scrolling fast */}
        <AbsoluteFill
          style={{
            clipPath: `polygon(0 0, ${55 + seamShift * 0.12}% 0, ${45 - seamShift * 0.12}% 100%, 0 100%)`,
          }}
        >
          <Img
            src={ART('bg-vn-street.jpg')}
            style={{
              width: '130%',
              height: '130%',
              objectFit: 'cover',
              transform: `translate(${-80 - (bgSlide % 160)}px, ${-40 + Math.sin(local * 0.25) * 35}px)`,
            }}
          />
          <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(69,10,10,0.34), rgba(69,10,10,0.62))' }} />
        </AbsoluteFill>

        {/* RIGHT HALF: JP Deep Navy-Cyan Halftone scrolling opposite */}
        <AbsoluteFill
          style={{
            clipPath: `polygon(${55 + seamShift * 0.12}% 0, 100% 0, 100% 100%, ${45 - seamShift * 0.12}% 100%)`,
          }}
        >
          <Img
            src={ART('bg-jp-izakaya.jpg')}
            style={{
              width: '130%',
              height: '130%',
              objectFit: 'cover',
              transform: `translate(${-160 + (bgSlide % 160)}px, ${-40 - Math.sin(local * 0.25) * 35}px)`,
            }}
          />
          <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(15,23,42,0.28), rgba(15,23,42,0.64))' }} />
        </AbsoluteFill>

        {/* HIGH-ENERGY SCROLLING EDITORIAL TICKER RIBBONS (pure kinetic magazine texture!) */}
        {[350, 910, 1620].map((yPos, rowIdx) => (
          <div
            key={rowIdx}
            style={{
              position: 'absolute',
              left: -120,
              right: -120,
              top: yPos,
              height: 54,
              backgroundColor: rowIdx === 1 ? 'rgba(250, 204, 21, 0.92)' : 'rgba(17, 17, 22, 0.85)',
              borderTop: `4px solid ${ZINE_PAPER}`,
              borderBottom: `4px solid ${ZINE_PAPER}`,
              transform: `rotate(${rowIdx % 2 === 0 ? -3.2 : 2.8}deg)`,
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              zIndex: 8,
            }}
          >
            <div
              style={{
                whiteSpace: 'nowrap',
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 34,
                letterSpacing: 3,
                color: rowIdx === 1 ? ZINE_INK : VN_GOLD,
                transform: `translateX(${rowIdx % 2 === 0 ? tickerX : -tickerX - 920}px)`,
              }}
            >
              {'⚡ VN VS NHẬT · CHIA ĐÔI TỪNG ĐỒNG · WARIKAN 割り勘 · BAO NHAU HAY BỎ VỀ?!  '.repeat(4)}
            </div>
          </div>
        ))}

        {/* Jagged torn-paper lightning divider */}
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 10 }}>
          <polyline
            points={`${594 + seamShift},0 ${548 - seamShift * 0.5},320 ${590 + seamShift * 0.6},640 ${515 - seamShift * 0.6},960 ${558 + seamShift * 0.5},1280 ${482 - seamShift * 0.5},1600 ${486 - seamShift},1920`}
            fill="none"
            stroke={ZINE_PAPER}
            strokeWidth="24"
            strokeLinejoin="miter"
          />
          <polyline
            points={`${594 + seamShift},0 ${548 - seamShift * 0.5},320 ${590 + seamShift * 0.6},640 ${515 - seamShift * 0.6},960 ${558 + seamShift * 0.5},1280 ${482 - seamShift * 0.5},1600 ${486 - seamShift},1920`}
            fill="none"
            stroke={ZINE_INK}
            strokeWidth="9"
            strokeLinejoin="miter"
          />
        </svg>

        <SpeedLines f={f} at={scene.from} color={VN_GOLD} opacity={0.28} count={36} cy={820} />

        {/* FLYING TORN PAPER SHREDS bursting across 0-2s */}
        {Array.from({ length: 12 }, (_, i) => {
          const ang = (i / 12) * Math.PI * 2 + 0.3;
          const dist = (local * (12 + (i % 4) * 5)) % 680;
          const px = 540 + Math.cos(ang) * dist;
          const py = 740 + Math.sin(ang) * dist * 0.9;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: px,
                top: py,
                width: 34 + (i % 3) * 14,
                height: 20 + (i % 2) * 10,
                backgroundColor: i % 3 === 0 ? VN_GOLD : i % 3 === 1 ? ZINE_PAPER : JP_CYAN,
                border: `3px solid ${ZINE_INK}`,
                transform: `rotate(${local * (i % 2 ? 16 : -14) + i * 35}deg)`,
                opacity: 0.9,
                zIndex: 11,
              }}
            />
          );
        })}

        {/* TORN RECEIPT HALVES ripping dramatically apart */}
        <div
          style={{
            position: 'absolute',
            left: 118 - interpolate(ripProg, [0, 1], [0, 86]),
            top: 448,
            width: 395,
            backgroundColor: ZINE_PAPER,
            border: `5px solid ${ZINE_INK}`,
            padding: '20px 24px',
            transform: `rotate(${-10 - ripProg * 8 + wiggle(f, 1, 2.2)}deg)`,
            boxShadow: '12px 14px 0 rgba(17,17,22,0.85)',
            zIndex: 14,
          }}
        >
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 32, color: VN_RED, display: 'flex', alignItems: 'center', gap: 10 }}>
            <FlagBadge country="vn" size={26} /> PHE VIỆT
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 54, color: ZINE_INK, lineHeight: 1.05, marginTop: 4 }}>BỎ VỀ?!</div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 28, color: '#555', marginTop: 4 }}>Hóa đơn: 480.000đ</div>
        </div>

        <div
          style={{
            position: 'absolute',
            right: 92 - interpolate(ripProg, [0, 1], [0, 60]),
            top: 472,
            width: 410,
            backgroundColor: ZINE_PAPER,
            border: `5px solid ${ZINE_INK}`,
            padding: '20px 24px',
            transform: `rotate(${8 + ripProg * 7 + wiggle(f, 2, 2.2)}deg)`,
            boxShadow: '12px 14px 0 rgba(17,17,22,0.85)',
            zIndex: 14,
          }}
        >
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 32, color: JP_BLUE, display: 'flex', alignItems: 'center', gap: 10 }}>
            <FlagBadge country="jp" size={26} /> PHE NHẬT
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, color: ZINE_INK, lineHeight: 1.05, marginTop: 4 }}>CHIA ĐÔI!</div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 31, color: VN_RED, marginTop: 4 }}>¥3.000 ÷ 2 = ¥1.500</div>
        </div>

        {/* REAL CASIO CALCULATOR PHOTO CUTOUT slamming in right inside 0.3–1.0s! */}
        <div
          style={{
            position: 'absolute',
            left: 335,
            top: 560,
            width: 390,
            transform: `scale(${interpolate(calcPop, [0, 1], [0.2, 1.05])}) rotate(${interpolate(calcPop, [0, 1], [38, -7]) + wiggle(f, 4, 2.5)}deg)`,
            opacity: interpolate(calcPop, [0, 0.15], [0, 1], CLAMP),
            filter: 'drop-shadow(12px 16px 0 rgba(17,17,22,0.88))',
            zIndex: 18,
          }}
        >
          <Img src={ART('card-calc.png')} style={{ width: '100%', height: 'auto', display: 'block' }} />
          <TapeStrip color="rgba(250,204,21,0.92)" width={150} rot={14} style={{ top: -14, right: 20 }} />
          <div
            style={{
              position: 'absolute',
              right: -28,
              bottom: 14,
              backgroundColor: VN_RED,
              color: VN_GOLD,
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 78,
              padding: '4px 26px',
              border: `6px solid ${ZINE_INK}`,
              transform: `rotate(8deg) scale(${1 + 0.1 * Math.sin(local * 0.55)})`,
              boxShadow: '8px 8px 0 rgba(17,17,22,0.9)',
            }}
          >
            ÷ 2
          </div>
        </div>

        {/* FIGHTERS: Pô raging left vs Lu laughing right */}
        <StickerFighter
          who="po"
          tl={tl}
          mood="angry"
          f={f}
          fps={fps}
          active
          style={{ left: -12, top: 965, width: 545, height: 545, zIndex: 22 }}
        />
        <StickerFighter
          who="lu"
          tl={tl}
          mood="laugh"
          f={f}
          fps={fps}
          active={false}
          style={{ right: -18, top: 990, width: 525, height: 525, zIndex: 21 }}
        />

        {/* Pulsing VS badge */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 1125,
            marginLeft: -84,
            width: 168,
            height: 168,
            borderRadius: 999,
            backgroundColor: VN_GOLD,
            border: `7px solid ${ZINE_INK}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 82,
            color: VN_RED,
            transform: `scale(${1 + boomPop * 0.16 + Math.sin(local * 0.55) * 0.09}) rotate(${-8 + wiggle(f, 6, 4)}deg)`,
            boxShadow: '0 10px 0 rgba(17,17,22,0.9)',
            zIndex: 25,
          }}
        >
          VS
        </div>
      </AbsoluteFill>

      {/* BOLD SWISS MAGAZINE COVER HEADLINE (Frame 0 complete, razor sharp!) */}
      <div style={{ position: 'absolute', top: 92, left: 30, right: 30, zIndex: 35, textAlign: 'center' }}>
        <div
          style={{
            display: 'inline-block',
            backgroundColor: ZINE_INK,
            color: '#FFFFFF',
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 78,
            lineHeight: 1.06,
            padding: '10px 28px',
            border: `5px solid ${ZINE_PAPER}`,
            transform: `rotate(${-1.8 + wiggle(f, 70, 1)}deg)`,
            boxShadow: `10px 10px 0 ${VN_RED}`,
            marginBottom: 12,
          }}
        >
          HẸN HÒ ĐẦU MÀ
        </div>
        <br />
        <div
          style={{
            display: 'inline-block',
            backgroundColor: VN_GOLD,
            color: ZINE_INK,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 80,
            lineHeight: 1.06,
            padding: '10px 26px',
            border: `6px solid ${ZINE_INK}`,
            transform: `rotate(${1.4 + wiggle(f, 71, 1)}deg) scale(${1 + 0.05 * Math.sin(local * 0.4)})`,
            boxShadow: `10px 10px 0 ${JP_CYAN}`,
          }}
        >
          CHIA ĐÔI TỪNG ĐỒNG?!
        </div>
      </div>

      <ImpactFlash f={f} at={calcAt} cx={540} cy={760} color={VN_GOLD} />
      <ImpactFrame f={f} at={boomAt} />
      <ZineGrainOverlay f={f} opacity={0.12} />
      {/* Hidden at frame 0 so cover thumbnail is 100% clean, pops right as Pô starts speaking! */}
      <CollageCaption beat={beat} f={f} fps={fps} speaker="po" bottom={1555} hideAtZero />
    </AbsoluteFill>
  );
};

// =================================================================================================
// SCENE 2: LU FIRES BACK — 割り勘 (WARIKAN) · Team JP Whip-Pan
// =================================================================================================
const Vnjp01Warikan: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const local = f - scene.from;
  const cashAt = cue(scene, 'cash') ?? scene.from + 45;
  const pointAt = cue(scene, 'point_jp') ?? scene.from + 90;
  const sh = shake(f, [cashAt, pointAt], 12);

  const wordPop = spring({ frame: f - (scene.from + 8), fps, config: { stiffness: 260, damping: 14 } });
  const yenPop = spring({ frame: f - cashAt, fps, config: { stiffness: 280, damping: 14 } });
  const tickPop = spring({ frame: f - pointAt, fps, config: { stiffness: 320, damping: 12 } });

  return (
    <AbsoluteFill style={{ backgroundColor: JP_NAVY, overflow: 'hidden' }}>
      <WhipEnter f={f} from={scene.from} dir="right">
        <AbsoluteFill style={{ transform: `translate(${sh * 0.5}px, ${sh * 0.4}px)` }}>
          <Img
            src={ART('bg-jp-izakaya.jpg')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `scale(${interpolate(local, [0, 140], [1.06, 1.15], CLAMP)})`,
            }}
          />
          <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(15,23,42,0.55), rgba(15,23,42,0.78))' }} />
          <SpeedLines f={f} at={scene.from} color={JP_CYAN} opacity={0.16} count={24} cx={740} cy={880} />

          {/* GIANT EDITORIAL KANJI CUTOUT: 割り勘 */}
          <div
            style={{
              position: 'absolute',
              left: 54,
              top: 240,
              width: 970,
              backgroundColor: ZINE_PAPER,
              border: `6px solid ${ZINE_INK}`,
              padding: '22px 34px 26px',
              transform: `scale(${interpolate(wordPop, [0, 1], [0.6, 1])}) rotate(${-1.6 + wiggle(f, 3, 1)}deg)`,
              boxShadow: `14px 14px 0 ${JP_CYAN}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <TapeStrip color="rgba(56,189,248,0.85)" width={170} rot={-6} style={{ top: -22, left: 42 }} />
            <div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 32, color: JP_BLUE, letterSpacing: 2 }}>
                わりかん · WARIKAN
              </div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 124, color: ZINE_INK, lineHeight: 1.0 }}>
                割り勘
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div
                style={{
                  backgroundColor: JP_BLUE,
                  color: '#FFFFFF',
                  fontFamily: FONT,
                  fontWeight: 900,
                  fontSize: 44,
                  padding: '8px 22px',
                  border: `4px solid ${ZINE_INK}`,
                  transform: 'rotate(2deg)',
                }}
              >
                CHIA ĐỀU TIỀN
              </div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 32, color: '#334155', marginTop: 10 }}>
                Sòng phẳng từng yên!
              </div>
            </div>
          </div>

          {/* REAL ¥1,000 BANKNOTE CUTOUT */}
          <div
            style={{
              position: 'absolute',
              left: 48,
              top: 560,
              width: 550,
              transform: `translateY(${interpolate(yenPop, [0, 1], [160, 0])}px) rotate(${-5 + wiggle(f, 5, 1.5)}deg)`,
              opacity: interpolate(yenPop, [0, 0.25], [0, 1], CLAMP),
              filter: 'drop-shadow(12px 14px 0 rgba(17,17,22,0.85))',
            }}
          >
            <Img src={ART('card-yen.png')} style={{ width: '100%', height: 'auto', display: 'block' }} />
            <TapeStrip color="rgba(250,204,21,0.9)" width={140} rot={11} style={{ top: -14, right: 24 }} />
          </div>

          {/* GREEN STAMP */}
          <div
            style={{
              position: 'absolute',
              left: 56,
              top: 855,
              backgroundColor: GREEN,
              color: '#FFFFFF',
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 46,
              padding: '12px 24px',
              border: `5px solid ${ZINE_INK}`,
              transform: `scale(${interpolate(tickPop, [0, 1], [1.7, 1])}) rotate(-3.5deg)`,
              opacity: interpolate(tickPop, [0, 0.2], [0, 1], CLAMP),
              boxShadow: '8px 8px 0 rgba(17,17,22,0.9)',
              zIndex: 26,
            }}
          >
            ✓ KHÔNG NỢ ÂN TÌNH!
          </div>

          <StickerFighter
            who="po"
            tl={tl}
            mood="stare"
            f={f}
            fps={fps}
            active={false}
            style={{ left: -30, top: 1010, width: 430, height: 430, zIndex: 20 }}
          />
          <StickerFighter
            who="lu"
            tl={tl}
            mood="point"
            f={f}
            fps={fps}
            active
            style={{ right: -10, top: 825, width: 610, height: 610, zIndex: 25 }}
          />
        </AbsoluteFill>
      </WhipEnter>

      <ImpactFlash f={f} at={pointAt} cx={280} cy={900} color={JP_CYAN} />
      <ZineGrainOverlay f={f} opacity={0.13} />
      <DebateHUD f={f} fps={fps} fromPct={50} vnPct={28} sceneFrom={scene.from} />
      <CollageCaption beat={beat} f={f} fps={fps} speaker="lu" bottom={1555} />
    </AbsoluteFill>
  );
};

// =================================================================================================
// SCENE 3: PÔ STRIKES BACK — Team VN "ĐỂ TAO TRẢ!!"
// =================================================================================================
const Vnjp01VnBao: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const local = f - scene.from;
  const tugAt = cue(scene, 'tug') ?? scene.from + 45;
  const pointAt = cue(scene, 'point_vn') ?? scene.from + 100;
  const sh = shake(f, [tugAt, pointAt], 14);

  const moneyPop = spring({ frame: f - (scene.from + 12), fps, config: { stiffness: 250, damping: 14 } });
  const tugOsc = f >= tugAt ? Math.sin((f - tugAt) * 0.7) * 24 : 0;
  const warmPop = spring({ frame: f - pointAt, fps, config: { stiffness: 300, damping: 13 } });

  return (
    <AbsoluteFill style={{ backgroundColor: VN_DARK, overflow: 'hidden' }}>
      <WhipEnter f={f} from={scene.from} dir="left">
        <AbsoluteFill style={{ transform: `translate(${sh * 0.5}px, ${sh * 0.4}px)` }}>
          <Img
            src={ART('bg-vn-street.jpg')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `scale(${interpolate(local, [0, 160], [1.06, 1.15], CLAMP)})`,
            }}
          />
          <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(69,10,10,0.48), rgba(69,10,10,0.75))' }} />
          <SpeedLines f={f} at={scene.from} color={VN_GOLD} opacity={0.18} count={24} cx={320} cy={900} />

          <div
            style={{
              position: 'absolute',
              left: 48,
              right: 48,
              top: 240,
              textAlign: 'center',
              transform: `rotate(${-2 + wiggle(f, 8, 1.2)}deg)`,
            }}
          >
            <div
              style={{
                display: 'inline-block',
                backgroundColor: VN_GOLD,
                color: ZINE_INK,
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 94,
                padding: '10px 36px',
                border: `6px solid ${ZINE_INK}`,
                boxShadow: `12px 12px 0 ${VN_RED}`,
                transform: `translateX(${tugOsc * 0.6}px)`,
              }}
            >
              “ĐỂ TAO TRẢ!!”
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              right: 54,
              top: 460,
              width: 610,
              transform: `translateX(${tugOsc}px) scale(${interpolate(moneyPop, [0, 1], [0.5, 1])}) rotate(${4 + tugOsc * 0.25}deg)`,
              filter: 'drop-shadow(12px 14px 0 rgba(17,17,22,0.88))',
            }}
          >
            <Img src={ART('card-vnd.png')} style={{ width: '100%', height: 'auto', display: 'block' }} />
            <TapeStrip color="rgba(225,29,72,0.9)" width={150} rot={-12} style={{ top: -16, left: 32 }} />
            <div
              style={{
                position: 'absolute',
                left: -34,
                bottom: 18,
                backgroundColor: ZINE_PAPER,
                color: VN_RED,
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 42,
                padding: '6px 20px',
                border: `5px solid ${ZINE_INK}`,
                transform: 'rotate(-7deg)',
                boxShadow: '6px 6px 0 rgba(17,17,22,0.85)',
              }}
            >
              GIÀNH HÓA ĐƠN 🔥
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              right: 54,
              top: 865,
              backgroundColor: VN_RED,
              color: VN_GOLD,
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 46,
              padding: '10px 24px',
              border: `5px solid ${ZINE_PAPER}`,
              transform: `scale(${interpolate(warmPop, [0, 1], [1.7, 1])}) rotate(3deg)`,
              opacity: interpolate(warmPop, [0, 0.2], [0, 1], CLAMP),
              boxShadow: '8px 8px 0 rgba(17,17,22,0.9)',
              zIndex: 28,
            }}
          >
            ❤️ ẤM ÁP TÌNH CẢM!
          </div>

          <StickerFighter
            who="po"
            tl={tl}
            mood="proud"
            f={f}
            fps={fps}
            active
            style={{ left: -12, top: 825, width: 610, height: 610, zIndex: 25 }}
          />
          <StickerFighter
            who="lu"
            tl={tl}
            mood="think"
            f={f}
            fps={fps}
            active={false}
            style={{ right: -22, top: 1010, width: 430, height: 430, zIndex: 20 }}
          />
        </AbsoluteFill>
      </WhipEnter>

      <ImpactFlash f={f} at={pointAt} cx={740} cy={890} color={VN_GOLD} />
      <ZineGrainOverlay f={f} opacity={0.13} />
      <DebateHUD f={f} fps={fps} fromPct={28} vnPct={74} sceneFrom={scene.from} />
      <CollageCaption beat={beat} f={f} fps={fps} speaker="po" bottom={1555} />
    </AbsoluteFill>
  );
};

// =================================================================================================
// SCENE 4: LU'S KILLER BLOW — B&W FREEZE-FRAME "GIẢ VỜ ĐI VỆ SINH LÚC TÍNH TIỀN"
// Fixed spacing: FollowToast sits cleanly under HUD, red header below toast, MangaSfx unclipped!
// =================================================================================================
const Vnjp01Wc: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const local = f - scene.from;
  const scratchAt = cue(scene, 'scratch') ?? scene.from + 42;
  const slamAt = cue(scene, 'wc_slam') ?? scene.from + 64;
  const boomAt = cue(scene, 'wc_boom') ?? scene.from + 88;

  const isNoir = f >= scratchAt;
  const sh = shake(f, [scratchAt, slamAt, boomAt], 20);
  const wcPop = spring({ frame: f - scratchAt, fps, config: { stiffness: 300, damping: 13 } });
  const stampPop = spring({ frame: f - slamAt, fps, config: { stiffness: 360, damping: 12 } });
  const redFlash = f >= slamAt && f < slamAt + 20 ? Math.abs(Math.sin((f - slamAt) * 0.9)) * 0.34 : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A0A0E', overflow: 'hidden' }}>
      <WhipEnter f={f} from={scene.from} dir="right">
        <AbsoluteFill style={{ transform: `translate(${sh * 0.6}px, ${sh * 0.4}px)` }}>
          <Img
            src={ART('bg-vn-street.jpg')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: isNoir ? 'grayscale(100%) contrast(155%) brightness(0.42)' : 'brightness(0.55)',
              transform: `scale(${interpolate(local, [0, 140], [1.05, 1.14], CLAMP)})`,
            }}
          />
          {redFlash > 0 && <AbsoluteFill style={{ backgroundColor: VN_RED, opacity: redFlash }} />}

          {/* QUOTE BAR positioned cleanly below FollowToast (top: 300) */}
          <div style={{ position: 'absolute', left: 40, right: 40, top: 300, textAlign: 'center', zIndex: 20 }}>
            <div
              style={{
                display: 'inline-block',
                backgroundColor: isNoir ? VN_RED : ZINE_PAPER,
                color: isNoir ? '#FFFFFF' : ZINE_INK,
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: isNoir ? 58 : 54,
                padding: '8px 26px',
                border: `5px solid ${ZINE_INK}`,
                transform: `rotate(${isNoir ? -1.8 : 1}deg)`,
                boxShadow: '10px 10px 0 rgba(0,0,0,0.85)',
              }}
            >
              {isNoir ? '🚨 BẪY: “ĐI VỆ SINH TÍ…”' : '“MAI TAO BAO LẠI…” 🤨'}
            </div>
          </div>

          {/* REAL B&W WC DOOR PHOTO CUTOUT (compact so zero overlap!) */}
          <div
            style={{
              position: 'absolute',
              left: 255,
              top: 430,
              width: 560,
              transform: `scale(${interpolate(wcPop, [0, 1], [1.6, 1])}) rotate(${interpolate(wcPop, [0, 1], [-12, -2.5]) + wiggle(f, 11, 1.4)}deg)`,
              opacity: interpolate(wcPop, [0, 0.2], [0, 1], CLAMP),
              filter: 'drop-shadow(14px 18px 0 rgba(0,0,0,0.92))',
              zIndex: 18,
            }}
          >
            <Img src={ART('card-wc.png')} style={{ width: '100%', height: 'auto', display: 'block' }} />
            <TapeStrip color="rgba(225,29,72,0.92)" width={160} rot={8} style={{ top: -16, right: 30 }} />
            <div
              style={{
                position: 'absolute',
                left: -20,
                bottom: 12,
                backgroundColor: VN_GOLD,
                color: VN_RED,
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 52,
                padding: '8px 24px',
                border: `6px solid ${ZINE_INK}`,
                transform: `scale(${interpolate(stampPop, [0, 1], [1.9, 1])}) rotate(-6deg)`,
                opacity: interpolate(stampPop, [0, 0.2], [0, 1], CLAMP),
                boxShadow: '8px 8px 0 rgba(17,17,22,0.95)',
                whiteSpace: 'nowrap',
              }}
            >
              CHUỒN LÚC TÍNH TIỀN!
            </div>
          </div>

          <StickerFighter
            who="po"
            tl={tl}
            mood="nervous"
            f={f}
            fps={fps}
            active={false}
            style={{ left: -12, top: 965, width: 470, height: 470, zIndex: 22 }}
          />
          {isNoir && <SweatDrops f={f} at={scratchAt} cx={220} cy={1120} />}
          <StickerFighter
            who="lu"
            tl={tl}
            mood="laugh"
            f={f}
            fps={fps}
            active
            style={{ right: -16, top: 865, width: 580, height: 580, zIndex: 25 }}
          />

          {/* Centered safely inside left margin so ガーン!! is 100% unclipped */}
          {isNoir && <MangaSfx f={f} fps={fps} at={slamAt} kind="gaan" x={235} y={910} size={86} />}
        </AbsoluteFill>
      </WhipEnter>

      <ImpactFrame f={f} at={scratchAt} />
      <ImpactFlash f={f} at={boomAt} cx={540} cy={660} color={VN_RED} />
      <ZineGrainOverlay f={f} opacity={0.18} />
      <DebateHUD f={f} fps={fps} fromPct={74} vnPct={18} sceneFrom={scene.from} />
      {beat.ytSubNudge !== undefined && <FollowToast f={f} at={beat.ytSubNudge} fps={fps} top={184} />}
      <CollageCaption beat={beat} f={f} fps={fps} speaker="lu" bottom={1555} />
    </AbsoluteFill>
  );
};

// =================================================================================================
// SCENE 5: PÔ'S NUCLEAR COUNTER — 1 BÁT CƠM vs 3 ĐĨA THỊT NƯỚNG CHIA ĐỀU!
// Fixed clean 1-line stamp below food cards with zero overlap!
// =================================================================================================
const Vnjp01Meat: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const objAt = cue(scene, 'objection') ?? scene.from;
  const platesAt = cue(scene, 'plates') ?? scene.from + 48;
  const splitAt = cue(scene, 'split_hit') ?? scene.from + 96;
  const sh = shake(f, [objAt, platesAt, platesAt + 5, platesAt + 10, splitAt], 18);

  const ricePop = spring({ frame: f - (scene.from + 14), fps, config: { stiffness: 260, damping: 14 } });
  const meat1 = spring({ frame: f - platesAt, fps, config: { stiffness: 320, damping: 14 } });
  const meat2 = spring({ frame: f - (platesAt + 6), fps, config: { stiffness: 320, damping: 14 } });
  const meat3 = spring({ frame: f - (platesAt + 12), fps, config: { stiffness: 320, damping: 14 } });
  const divPop = spring({ frame: f - splitAt, fps, config: { stiffness: 340, damping: 12 } });

  return (
    <AbsoluteFill style={{ backgroundColor: '#1E1B24', overflow: 'hidden' }}>
      <WhipEnter f={f} from={scene.from} dir="left">
        <AbsoluteFill style={{ transform: `translate(${sh * 0.6}px, ${sh * 0.4}px)` }}>
          <AbsoluteFill
            style={{
              backgroundColor: ZINE_PAPER,
              backgroundImage:
                'linear-gradient(rgba(17,17,22,0.08) 2px, transparent 2px), linear-gradient(90deg, rgba(17,17,22,0.08) 2px, transparent 2px)',
              backgroundSize: '48px 48px',
            }}
          />
          <AbsoluteFill
            style={{
              background:
                'linear-gradient(90deg, rgba(225,29,72,0.16) 0%, rgba(225,29,72,0.16) 46%, rgba(29,78,216,0.18) 54%, rgba(29,78,216,0.18) 100%)',
            }}
          />

          <div style={{ position: 'absolute', left: 36, right: 36, top: 230, textAlign: 'center', zIndex: 25 }}>
            <div
              style={{
                display: 'inline-block',
                backgroundColor: VN_RED,
                color: VN_GOLD,
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 70,
                padding: '6px 30px',
                border: `6px solid ${ZINE_INK}`,
                transform: `rotate(-1.8deg) scale(${interpolate(pop(f, objAt, fps, 320, 12), [0, 1], [1.35, 1])})`,
                boxShadow: '10px 10px 0 rgba(17,17,22,0.9)',
              }}
            >
              KHOAN ĐÃ!! CAY NHẤT NÈ!
            </div>
          </div>

          {/* LEFT: 1 BÁT CƠM */}
          <div
            style={{
              position: 'absolute',
              left: 36,
              top: 435,
              width: 400,
              transform: `scale(${interpolate(ricePop, [0, 1], [0.4, 1])}) rotate(${-5 + wiggle(f, 12, 1.2)}deg)`,
              filter: 'drop-shadow(10px 12px 0 rgba(17,17,22,0.85))',
            }}
          >
            <Img src={ART('card-rice.png')} style={{ width: '100%', height: 'auto', display: 'block' }} />
            <div
              style={{
                position: 'absolute',
                left: 16,
                bottom: -24,
                backgroundColor: ZINE_INK,
                color: '#FFFFFF',
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 36,
                padding: '6px 18px',
                border: `4px solid ${ZINE_PAPER}`,
              }}
            >
              PÔ: 1 BÁT CƠM 🍚
            </div>
          </div>

          {/* RIGHT: 3 STACKED YAKINIKU MEAT CARDS */}
          {[
            { p: meat1, top: 565, right: 38, rot: 4, label: '' },
            { p: meat2, top: 470, right: 56, rot: -4, label: '' },
            { p: meat3, top: 375, right: 34, rot: 5, label: '3 ĐĨA THỊT NƯỚNG!! 🥩' },
          ].map((card, idx) => (
            <div
              key={idx}
              style={{
                position: 'absolute',
                right: card.right,
                top: card.top - interpolate(card.p, [0, 1], [300, 0]),
                width: 470,
                opacity: interpolate(card.p, [0, 0.2], [0, 1], CLAMP),
                transform: `rotate(${card.rot + wiggle(f, 20 + idx, 1.3)}deg)`,
                filter: 'drop-shadow(10px 14px 0 rgba(17,17,22,0.88))',
                zIndex: 14 + idx,
              }}
            >
              <Img src={ART('card-yakiniku.png')} style={{ width: '100%', height: 'auto', display: 'block' }} />
              {card.label && (
                <div
                  style={{
                    position: 'absolute',
                    right: 8,
                    bottom: -24,
                    backgroundColor: VN_RED,
                    color: VN_GOLD,
                    fontFamily: FONT,
                    fontWeight: 900,
                    fontSize: 36,
                    padding: '6px 18px',
                    border: `4px solid ${ZINE_INK}`,
                    boxShadow: '6px 6px 0 rgba(17,17,22,0.9)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {card.label}
                </div>
              )}
            </div>
          ))}

          {/* CRISP 1-LINE STAMP BELOW BOTH FOOD CARDS */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 865,
              marginLeft: -335,
              width: 670,
              textAlign: 'center',
              backgroundColor: VN_GOLD,
              color: VN_RED,
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 56,
              padding: '10px 22px',
              border: `7px solid ${ZINE_INK}`,
              transform: `scale(${interpolate(divPop, [0, 1], [1.9, 1])}) rotate(-2deg)`,
              opacity: interpolate(divPop, [0, 0.18], [0, 1], CLAMP),
              boxShadow: '12px 12px 0 rgba(17,17,22,0.92)',
              whiteSpace: 'nowrap',
              zIndex: 30,
            }}
          >
            VẪN CHIA ĐỀU ÷ 2?! 💀
          </div>

          <StickerFighter
            who="po"
            tl={tl}
            mood="angry"
            f={f}
            fps={fps}
            active
            style={{ left: -12, top: 960, width: 540, height: 540, zIndex: 26 }}
          />
          <StickerFighter
            who="lu"
            tl={tl}
            mood="shock"
            f={f}
            fps={fps}
            active={false}
            style={{ right: -16, top: 1020, width: 440, height: 440, zIndex: 22 }}
          />
        </AbsoluteFill>
      </WhipEnter>

      <ImpactFlash f={f} at={splitAt} cx={540} cy={900} color={VN_RED} />
      <ZineGrainOverlay f={f} opacity={0.12} />
      <DebateHUD f={f} fps={fps} fromPct={18} vnPct={50} sceneFrom={scene.from} />
      <CollageCaption beat={beat} f={f} fps={fps} speaker="po" bottom={1555} />
    </AbsoluteFill>
  );
};

// =================================================================================================
// SCENE 6: 50/50 TENSION DEADLOCK — Vibrating Face-to-Face Split
// =================================================================================================
const Vnjp01Deadlock: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const local = f - scene.from;
  const balAt = cue(scene, 'balance') ?? scene.from + 60;
  const pulse = Math.sin(local * 0.45) * 14;
  const balPop = spring({ frame: f - balAt, fps, config: { stiffness: 280, damping: 14 } });

  return (
    <AbsoluteFill style={{ backgroundColor: ZINE_INK, overflow: 'hidden' }}>
      <AbsoluteFill style={{ clipPath: `polygon(0 0, ${50 + pulse * 0.12}% 0, ${50 - pulse * 0.12}% 100%, 0 100%)` }}>
        <Img src={ART('bg-vn-street.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.62)' }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `polygon(${50 + pulse * 0.12}% 0, 100% 0, 100% 100%, ${50 - pulse * 0.12}% 100%)` }}>
        <Img src={ART('bg-jp-izakaya.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.62)' }} />
      </AbsoluteFill>

      <div
        style={{
          position: 'absolute',
          left: 534 + pulse * 0.6,
          top: 0,
          bottom: 0,
          width: 12,
          backgroundColor: ZINE_PAPER,
          borderLeft: `3px solid ${ZINE_INK}`,
          borderRight: `3px solid ${ZINE_INK}`,
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: 34,
          top: 265,
          width: 472,
          backgroundColor: ZINE_PAPER,
          border: `5px solid ${ZINE_INK}`,
          padding: '20px 22px',
          transform: `rotate(${-2 + wiggle(f, 30, 1.2)}deg)`,
          boxShadow: `10px 10px 0 ${VN_RED}`,
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 38, color: VN_RED, display: 'flex', alignItems: 'center', gap: 10 }}>
          <FlagBadge country="vn" size={28} /> BAO NHAU
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 42, color: ZINE_INK, marginTop: 8 }}>✓ Ấm áp, thân thiết</div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: '#B91C1C', marginTop: 6 }}>✕ Dễ bị quỵt kèo</div>
      </div>

      <div
        style={{
          position: 'absolute',
          right: 34,
          top: 285,
          width: 472,
          backgroundColor: ZINE_PAPER,
          border: `5px solid ${ZINE_INK}`,
          padding: '20px 22px',
          transform: `rotate(${2 + wiggle(f, 31, 1.2)}deg)`,
          boxShadow: `10px 10px 0 ${JP_CYAN}`,
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 38, color: JP_BLUE, display: 'flex', alignItems: 'center', gap: 10 }}>
          <FlagBadge country="jp" size={28} /> CHIA ĐỀU
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 42, color: ZINE_INK, marginTop: 8 }}>✓ Sòng phẳng 100%</div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: '#B91C1C', marginTop: 6 }}>✕ Hơi lạnh lùng</div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 635,
          marginLeft: -175,
          width: 350,
          textAlign: 'center',
          backgroundColor: VN_GOLD,
          color: ZINE_INK,
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 72,
          padding: '8px 18px',
          border: `6px solid ${ZINE_INK}`,
          transform: `scale(${1 + balPop * 0.1 + Math.sin(local * 0.4) * 0.04}) rotate(${wiggle(f, 33, 2)}deg)`,
          boxShadow: '10px 10px 0 rgba(0,0,0,0.9)',
          zIndex: 28,
        }}
      >
        50 / 50 !!
      </div>

      <StickerFighter
        who="po"
        tl={tl}
        mood="think"
        f={f}
        fps={fps}
        active={false}
        style={{ left: -10, top: 885, width: 510, height: 510, zIndex: 22 }}
      />
      <StickerFighter
        who="lu"
        tl={tl}
        mood="point"
        f={f}
        fps={fps}
        active
        style={{ right: -10, top: 870, width: 530, height: 530, zIndex: 24 }}
      />

      <ZineGrainOverlay f={f} opacity={0.14} />
      <DebateHUD f={f} fps={fps} fromPct={50} vnPct={50} sceneFrom={scene.from} />
      <CollageCaption beat={beat} f={f} fps={fps} speaker="lu" bottom={1555} />
    </AbsoluteFill>
  );
};

// =================================================================================================
// SCENE 7: FULL-BLEED DEBATE VOTE CLIFFHANGER OUTRO (`stage: "langoo"`, `set: "vnjp01_outro"`)
// =================================================================================================
const Vnjp01Outro: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const local = f - scene.from;
  const speaker: 'po' | 'lu' = beat.voice === 'lu' ? 'lu' : 'po';
  const voteAt = cue(scene, 'vote_pop') ?? scene.from + 12;
  const v1 = spring({ frame: f - voteAt, fps, config: { stiffness: 300, damping: 14 } });
  const v2 = spring({ frame: f - (voteAt + 8), fps, config: { stiffness: 300, damping: 14 } });
  const pulse = 1 + 0.03 * Math.sin(local * 0.35);

  return (
    <AbsoluteFill style={{ backgroundColor: ZINE_INK, overflow: 'hidden' }}>
      <AbsoluteFill style={{ clipPath: 'polygon(0 0, 100% 0, 100% 48%, 0 54%)' }}>
        <Img src={ART('bg-jp-izakaya.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.45)' }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: 'polygon(0 54%, 100% 48%, 100% 100%, 0 100%)' }}>
        <Img src={ART('bg-vn-street.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.45)' }} />
      </AbsoluteFill>

      <div
        style={{
          position: 'absolute',
          top: 76,
          left: 38,
          right: 38,
          backgroundColor: 'rgba(17,17,22,0.92)',
          border: `4px solid ${VN_GOLD}`,
          borderRadius: 18,
          padding: '12px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 8px 0 rgba(0,0,0,0.6)',
          zIndex: 30,
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 38, color: '#FFFFFF' }}>
          <span style={{ color: JP_CYAN }}>割り勘</span> · chia đều
        </div>
        <div
          style={{
            backgroundColor: VN_GOLD,
            color: ZINE_INK,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 34,
            padding: '4px 20px',
            borderRadius: 12,
          }}
        >
          langoo.org
        </div>
      </div>

      <div style={{ position: 'absolute', top: 196, left: 36, right: 36, textAlign: 'center', zIndex: 28 }}>
        <div
          style={{
            display: 'inline-block',
            backgroundColor: ZINE_PAPER,
            color: ZINE_INK,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 54,
            padding: '8px 28px',
            border: `5px solid ${ZINE_INK}`,
            transform: 'rotate(-1deg)',
            boxShadow: `8px 8px 0 ${VN_RED}`,
          }}
        >
          BÌNH LUẬN CHỌN PHE 👇
        </div>
      </div>

      <div style={{ position: 'absolute', top: 315, left: 38, right: 38, display: 'flex', flexDirection: 'column', gap: 24, zIndex: 26 }}>
        {/* CARD 1: PHE NHẬT */}
        <div
          style={{
            backgroundColor: JP_BLUE,
            border: `6px solid ${ZINE_PAPER}`,
            borderRadius: 24,
            padding: '24px 30px',
            display: 'flex',
            alignItems: 'center',
            gap: 24,
            transform: `scale(${interpolate(v1, [0, 1], [0.7, 1]) * (speaker === 'lu' ? pulse : 1)}) rotate(-1.2deg)`,
            boxShadow: '10px 10px 0 rgba(17,17,22,0.9)',
          }}
        >
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 20,
              backgroundColor: JP_CYAN,
              color: ZINE_INK,
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 64,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: `5px solid ${ZINE_INK}`,
              flexShrink: 0,
            }}
          >
            1
          </div>
          <div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 48, color: '#FFFFFF', lineHeight: 1.05, display: 'flex', alignItems: 'center', gap: 12 }}>
              <FlagBadge country="jp" size={34} /> PHE NHẬT · CHIA ĐỀU
            </div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 32, color: '#E0F2FE', marginTop: 6 }}>
              Sòng phẳng từng đồng, không nợ ai!
            </div>
          </div>
        </div>

        {/* CARD 2: PHE VIỆT */}
        <div
          style={{
            backgroundColor: VN_RED,
            border: `6px solid ${ZINE_PAPER}`,
            borderRadius: 24,
            padding: '24px 30px',
            display: 'flex',
            alignItems: 'center',
            gap: 24,
            transform: `scale(${interpolate(v2, [0, 1], [0.7, 1]) * (speaker === 'po' ? pulse : 1)}) rotate(1.2deg)`,
            boxShadow: '10px 10px 0 rgba(17,17,22,0.9)',
          }}
        >
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 20,
              backgroundColor: VN_GOLD,
              color: ZINE_INK,
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 64,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: `5px solid ${ZINE_INK}`,
              flexShrink: 0,
            }}
          >
            2
          </div>
          <div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 48, color: '#FFFFFF', lineHeight: 1.05, display: 'flex', alignItems: 'center', gap: 12 }}>
              <FlagBadge country="vn" size={34} /> PHE VIỆT · BAO NHAU
            </div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 32, color: '#FEF08A', marginTop: 6 }}>
              Giành trả bill mới ấm áp tình cảm!
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 44,
          right: 44,
          top: 720,
          backgroundColor: ZINE_PAPER,
          border: `5px solid ${ZINE_INK}`,
          padding: '14px 24px',
          textAlign: 'center',
          transform: `rotate(${-0.8 + wiggle(f, 40, 0.8)}deg)`,
          boxShadow: `8px 8px 0 ${VN_GOLD}`,
          zIndex: 25,
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: VN_RED }}>🔔 THEO DÕI HÓNG TẬP 2</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 38, color: ZINE_INK, marginTop: 2 }}>
          HẸN BẠN PHẢI ĐẶT LỊCH TRƯỚC CẢ TUẦN?!
        </div>
      </div>

      <StickerFighter
        who="po"
        tl={tl}
        mood="point"
        f={f}
        fps={fps}
        active={speaker === 'po'}
        style={{ left: 10, top: 890, width: 490, height: 490, zIndex: 22 }}
      />
      <StickerFighter
        who="lu"
        tl={tl}
        mood="cheer"
        f={f}
        fps={fps}
        active={speaker === 'lu'}
        style={{ right: 10, top: 890, width: 490, height: 490, zIndex: 22 }}
      />

      <ZineGrainOverlay f={f} opacity={0.14} />
      <CollageCaption beat={beat} f={f} fps={fps} speaker={speaker} bottom={1555} />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = {
  vnjp01_hook: Vnjp01Hook,
  vnjp01_warikan: Vnjp01Warikan,
  vnjp01_vnbao: Vnjp01VnBao,
  vnjp01_wc: Vnjp01Wc,
  vnjp01_meat: Vnjp01Meat,
  vnjp01_deadlock: Vnjp01Deadlock,
  vnjp01_outro: Vnjp01Outro,
};
