// Pilot Episode st01-tin-nhan-tuong-lai: "Tin nhắn từ 5 phút sau"
// Two-tier animated short (mode: story): 100% comedy-thriller entertainment + natural embedded Japanese.
import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { CLAMP, LuSprite, PoSprite, SetProps, beatAt, cue, outlined, textOf } from '../kit';
import { CheckDraw, SpeedLines, SteamPuffs } from '../fx';
import { BLUE, FONT, GREEN, HAND, INK, JP_SANS, ORANGE, PAPER, RED, YELLOW, pop } from '../ui';
import { Beat } from '../types';

// ───────────────────── Shared Story UI & Props ─────────────────────

/** Clean anime-style bottom subtitle bar — hidden automatically on silent action beats. */
const StorySub: React.FC<{ beat: Beat; f: number; fps: number; customJaSub?: string }> = ({ beat, f, fps, customJaSub }) => {
  const full = textOf(beat).trim();
  if (!full) return null;
  const local = f - beat.from;
  const isJaOnly = beat.say.segs.length === 1 && !!beat.say.segs[0].jp;
  const isLu = beat.voice === 'lu';
  const speaker = isLu ? 'Lu' : 'Pô';
  const pillBg = isLu ? ORANGE : BLUE;

  if (isJaOnly) {
    const p = pop(f, beat.ja?.from ?? beat.from, fps, 240, 14);
    return (
      <div
        style={{
          position: 'absolute',
          left: 60,
          right: 110,
          bottom: 340,
          textAlign: 'center',
          opacity: interpolate(p, [0, 0.3], [0, 1], CLAMP),
          transform: `translateY(${interpolate(p, [0, 1], [14, 0])}px)`,
          zIndex: 35,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            backgroundColor: 'rgba(20, 26, 46, 0.88)',
            border: `5px solid ${YELLOW}`,
            borderRadius: 28,
            padding: '14px 36px 16px',
            boxShadow: `8px 8px 0 rgba(0,0,0,0.45)`,
          }}
        >
          <div style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 56, color: YELLOW, lineHeight: 1.18 }}>
            「{full}。」
          </div>
          {customJaSub && (
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 36, color: '#FFFFFF', marginTop: 4 }}>
              {customJaSub}
            </div>
          )}
        </div>
      </div>
    );
  }

  let shown = 0;
  for (const [mf, ce] of beat.say.marks) if (mf <= local) shown = ce;
  const enter = pop(f, beat.from, fps, 300, 16);

  let cursor = 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: 48,
        right: 120,
        bottom: 336,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        zIndex: 35,
        opacity: interpolate(enter, [0, 0.3], [0, 1], CLAMP),
        transform: `translateY(${interpolate(enter, [0, 1], [12, 0])}px)`,
      }}
    >
      <div
        style={{
          backgroundColor: pillBg,
          color: '#FFFFFF',
          border: `4px solid ${INK}`,
          borderRadius: 999,
          padding: '2px 26px',
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 32,
          marginBottom: 8,
          boxShadow: `4px 4px 0 ${INK}`,
        }}
      >
        {speaker}
      </div>
      <div
        style={{
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: full.length > 34 ? 54 : 62,
          lineHeight: 1.24,
          ...outlined(12),
          color: '#FFFFFF',
          whiteSpace: 'normal',
        }}
      >
        {beat.say.segs.map((s, i) => {
          const from = cursor;
          cursor += s.t.length;
          const said = Math.max(0, Math.min(s.t.length, shown - from));
          return (
            <span key={i} style={{ color: s.hl ? YELLOW : '#FFFFFF' }}>
              {s.t.slice(0, said)}
              <span style={{ opacity: 0.35 }}>{s.t.slice(said)}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** Warm Japanese apartment interior — smoothly shifts between bright, dim lamp, and blackout-blue (never pure black). */
const RoomWall: React.FC<{ mode: 'bright' | 'dim' | 'blackout'; lampOn?: boolean }> = ({ mode, lampOn = true }) => {
  const wallBg =
    mode === 'blackout'
      ? 'radial-gradient(circle at 50% 42%, #1E325C 0%, #10182C 78%)'
      : mode === 'dim'
        ? 'radial-gradient(circle at 38% 36%, #33415C 0%, #1B243B 82%)'
        : 'linear-gradient(180deg, #FBF2E1 0%, #F3DFC1 72%, #E5C89F 100%)';
  const deskBg = mode === 'blackout' ? '#18233C' : mode === 'dim' ? '#3B2F2F' : '#C68B59';
  const deskEdge = mode === 'blackout' ? '#0D1426' : INK;
  return (
    <AbsoluteFill style={{ background: wallBg }}>
      {/* Subtle vertical wood paneling */}
      {mode === 'bright' && (
        <AbsoluteFill
          style={{
            backgroundImage: 'repeating-linear-gradient(90deg, rgba(139,94,52,0.06) 0 4px, transparent 4px 120px)',
          }}
        />
      )}
      {/* Ceiling pendant lamp */}
      <svg width="1080" height="280" viewBox="0 0 1080 280" style={{ position: 'absolute', top: 0, left: 0 }}>
        <line x1="540" y1="0" x2="540" y2="115" stroke={mode === 'blackout' ? '#475569' : INK} strokeWidth="7" />
        <path d="M475 155 Q540 102 605 155 Z" fill={lampOn && mode === 'bright' ? YELLOW : '#475569'} stroke={INK} strokeWidth="7" />
        {lampOn && mode === 'bright' && (
          <polygon points="480,158 600,158 760,360 320,360" fill="rgba(255,235,160,0.16)" />
        )}
      </svg>
      {/* Window / curtain edge on far left */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 240,
          width: 112,
          height: 920,
          backgroundColor: mode === 'bright' ? '#FFF8EB' : '#26334D',
          borderRight: `6px solid ${INK}`,
          backgroundImage: 'repeating-linear-gradient(90deg, rgba(48,28,18,0.08) 0 8px, transparent 8px 34px)',
        }}
      />
      {/* Desk surface */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 1270,
          bottom: 0,
          backgroundColor: deskBg,
          borderTop: `9px solid ${deskEdge}`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Hand-drawn comic Fried Chicken Takeout Box — corner piece is visibly bigger and takes red 激辛 glaze! */
const ChickenBox: React.FC<{
  f: number;
  sauce?: number; // 0..1 red spicy glaze on big piece
  onlyLast?: boolean;
  style?: React.CSSProperties;
  scale?: number;
}> = ({ f, sauce = 0, onlyLast = false, style, scale = 1 }) => (
  <svg width={380 * scale} height={310 * scale} viewBox="0 0 380 310" style={{ overflow: 'visible', ...style }}>
    {/* Subtle steam */}
    {[0, 1, 2].map((i) => {
      const k = ((f * 1.4 + i * 26) % 70) / 70;
      return (
        <path
          key={i}
          d={`M${130 + i * 58} ${95 - k * 55} Q${118 + i * 58} ${75 - k * 55} ${134 + i * 58} ${58 - k * 55}`}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="6"
          strokeLinecap="round"
          opacity={0.55 * Math.sin(k * Math.PI)}
        />
      );
    })}
    {/* Open back lid */}
    <polygon points="54,132 326,132 350,62 32,62" fill="#FFF3D6" stroke={INK} strokeWidth="7" strokeLinejoin="round" />
    <polygon points="74,126 306,126 324,74 56,74" fill="#FDE68A" opacity="0.55" />
    {/* Smaller pieces (hidden when onlyLast=true) */}
    {!onlyLast && (
      <>
        <ellipse cx="130" cy="140" rx="54" ry="38" fill="#D97706" stroke={INK} strokeWidth="7" transform="rotate(-12 130 140)" />
        <ellipse cx="122" cy="132" rx="18" ry="10" fill="#FBBF24" opacity="0.65" />
        <ellipse cx="204" cy="148" rx="50" ry="36" fill="#C2640A" stroke={INK} strokeWidth="7" transform="rotate(8 204 148)" />
        <ellipse cx="162" cy="122" rx="46" ry="34" fill="#E08214" stroke={INK} strokeWidth="7" />
      </>
    )}
    {/* BIG CORNER PIECE (the hero spicy piece!) */}
    <g>
      <path
        d="M206 144 C206 100 296 86 318 124 C334 152 308 188 262 186 C224 185 206 168 206 144 Z"
        fill="#D97706"
        stroke={INK}
        strokeWidth="7.5"
        strokeLinejoin="round"
      />
      {/* Drumstick bone tip */}
      <rect x="306" y="114" width="32" height="16" rx="7" fill="#FFFDF7" stroke={INK} strokeWidth="6" transform="rotate(-18 320 122)" />
      <circle cx="336" cy="112" r="9" fill="#FFFDF7" stroke={INK} strokeWidth="5.5" />
      <circle cx="340" cy="123" r="9" fill="#FFFDF7" stroke={INK} strokeWidth="5.5" />
      {/* Crispy highlight */}
      <ellipse cx="248" cy="128" rx="22" ry="11" fill="#FCD34D" opacity="0.6" transform="rotate(-10 248 128)" />
      {/* Red 激辛 spicy glaze overlay */}
      {sauce > 0 && (
        <path
          d="M222 132 C238 110 288 106 302 128 C296 142 282 134 274 148 C264 162 252 142 242 154 C232 162 218 148 222 132 Z"
          fill="#DC2626"
          opacity={Math.min(0.92, sauce)}
          stroke="#7F1D1D"
          strokeWidth="4"
        />
      )}
    </g>
    {/* Box front body */}
    <polygon points="44,148 336,148 318,266 62,266" fill="#EF4444" stroke={INK} strokeWidth="8" strokeLinejoin="round" />
    {/* Cream stripe */}
    <polygon points="50,188 330,188 324,230 56,230" fill="#FFFDF7" stroke={INK} strokeWidth="6" />
    <text x="190" y="219" textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize="34" fill={INK}>
      GÀ RÁN
    </text>
  </svg>
);

/** Red Japanese Chili Sauce Bottle labeled 激辛 (natural prop). */
const HotSauceBottle: React.FC<{ style?: React.CSSProperties; pouring?: boolean; f?: number }> = ({ style, pouring = false, f = 0 }) => (
  <svg width="160" height="230" viewBox="0 0 160 230" style={{ overflow: 'visible', ...style }}>
    {/* Bottle body */}
    <rect x="44" y="64" width="72" height="148" rx="20" fill="#DC2626" stroke={INK} strokeWidth="7" />
    {/* Neck & nozzle */}
    <path d="M62 64 L68 28 L92 28 L98 64 Z" fill="#B91C1C" stroke={INK} strokeWidth="7" strokeLinejoin="round" />
    <rect x="64" y="14" width="32" height="18" rx="6" fill={YELLOW} stroke={INK} strokeWidth="6" />
    {/* White Japanese label 激辛 */}
    <rect x="51" y="96" width="58" height="86" rx="10" fill={PAPER} stroke={INK} strokeWidth="5" />
    <text x="80" y="144" textAnchor="middle" fontFamily={JP_SANS} fontWeight="900" fontSize="27" fill={RED}>
      激辛
    </text>
    <text x="80" y="170" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="14" fill={INK}>
      SIÊU CAY
    </text>
    {/* Dripping red sauce drops when pouring */}
    {pouring &&
      [0, 1, 2].map((i) => {
        const dy = ((f * 5 + i * 28) % 85);
        return <ellipse key={i} cx="80" cy={-6 - dy} rx="7" ry="11" fill="#DC2626" stroke="#7F1D1D" strokeWidth="3" />;
      })}
  </svg>
);

/** Realistic modern smartphone chat card — Japanese header is plain typed text by the sender (NOT a system badge). */
const ChatCard: React.FC<{
  sender: string;
  avatarBg: string;
  avatarEmoji: string;
  isNew?: boolean;
  jpHeader?: string;
  jpSub?: string;
  text: string;
  highlight?: string;
  f: number;
  at: number;
  fps: number;
  top?: number;
}> = ({ sender, avatarBg, avatarEmoji, isNew = true, jpHeader, jpSub, text, highlight, f, at, fps, top = 195 }) => {
  if (f < at) return null;
  const p = pop(f, at, fps, 260, 15);
  const parts = highlight ? text.split(highlight) : [text];
  return (
    <div
      style={{
        position: 'absolute',
        left: 58,
        right: 58,
        top,
        transform: `translateY(${interpolate(p, [0, 1], [-45, 0])}px) scale(${interpolate(p, [0, 1], [0.92, 1])})`,
        opacity: interpolate(p, [0, 0.3], [0, 1], CLAMP),
        zIndex: 25,
      }}
    >
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: `7px solid ${INK}`,
          borderRadius: 34,
          boxShadow: `12px 14px 0 rgba(20,16,32,0.34)`,
          overflow: 'hidden',
        }}
      >
        {/* App header */}
        <div
          style={{
            backgroundColor: '#F1F5F9',
            borderBottom: `4px solid ${INK}`,
            padding: '14px 26px',
            display: 'flex',
            alignItems: 'center',
            gap: 18,
          }}
        >
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 999,
              backgroundColor: avatarBg,
              border: `4px solid ${INK}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 36,
            }}
          >
            {avatarEmoji}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 38, color: INK, lineHeight: 1.1 }}>{sender}</div>
            {isNew && (
              <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 25, color: '#64748B', lineHeight: 1.15 }}>
                Tài khoản mới · Vừa xong
              </div>
            )}
          </div>
        </div>
        {/* Message bubble */}
        <div style={{ padding: '24px 30px 28px', backgroundColor: '#F8FAFC' }}>
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: `4px solid #CBD5E1`,
              borderRadius: '8px 26px 26px 26px',
              padding: '20px 26px',
            }}
          >
            {jpHeader && (
              <div style={{ marginBottom: 10, paddingBottom: 10, borderBottom: '2px dashed #E2E8F0' }}>
                <div style={{ fontFamily: JP_SANS, fontWeight: 800, fontSize: 34, color: '#334155', lineHeight: 1.2 }}>
                  {jpHeader}
                </div>
                {jpSub && (
                  <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 24, color: '#64748B', lineHeight: 1.15 }}>
                    ({jpSub})
                  </div>
                )}
              </div>
            )}
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 45, lineHeight: 1.3, color: INK }}>
              {parts.length === 2 ? (
                <>
                  {parts[0]}
                  <span style={{ backgroundColor: '#FEF08A', padding: '0 8px', borderRadius: 10 }}>{highlight}</span>
                  {parts[1]}
                </>
              ) : (
                text
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/** Adjoining balcony background (Lu left, low partition wall center-left, Pô right + small table flush with partition!). */
const BalconyWorld: React.FC<{ f: number; panX?: number; children?: React.ReactNode }> = ({ f, panX = 0, children }) => (
  <AbsoluteFill style={{ background: 'linear-gradient(180deg, #0F1C3A 0%, #1E2E54 55%, #2D3D63 100%)', overflow: 'hidden' }}>
    {/* Twinkling stars & crescent moon */}
    <svg width="1080" height="720" viewBox="0 0 1080 720" style={{ position: 'absolute', top: 0, left: 0 }}>
      <circle cx="880" cy="230" r="54" fill="#FEF08A" />
      <circle cx="902" cy="218" r="48" fill="#132142" />
      {[
        [140, 210], [280, 180], [420, 260], [640, 195], [740, 300], [970, 340], [200, 340], [520, 160],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={4 + (i % 3) * 1.6} fill="#FFFBEB" opacity={0.45 + 0.45 * Math.sin(f * 0.1 + i * 1.4)} />
      ))}
      {/* Distant Tokyo skyline silhouette + glowing apartment windows */}
      <path
        d="M0 720 L0 540 L90 540 L90 480 L185 480 L185 555 L260 555 L260 440 L360 440 L360 535 L465 535 L465 470 L560 470 L560 545 L680 545 L680 435 L795 435 L795 520 L910 520 L910 475 L1080 475 L1080 720 Z"
        fill="#0D162D"
      />
      {[
        [115, 515], [145, 515], [285, 475], [320, 475], [285, 515], [490, 505], [705, 470], [740, 470], [705, 515], [935, 510],
      ].map(([wx, wy], i) => (
        <rect key={i} x={wx} y={wy} width="18" height="22" rx="3" fill="#FEF08A" opacity={i % 3 === 0 ? 0.45 : 0.72} />
      ))}
    </svg>
    {/* Subtle apartment exterior wall soffit & balcony overhang at top */}
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 110, backgroundColor: '#1E293B', borderBottom: `7px solid ${INK}` }} />
    {/* Movable balcony world layer */}
    <div style={{ position: 'absolute', inset: 0, transform: `translateX(${panX}px)` }}>
      {/* Balcony metal railing across background */}
      <div
        style={{
          position: 'absolute',
          left: -400,
          right: -400,
          top: 760,
          height: 520,
          borderTop: `12px solid #94A3B8`,
          backgroundImage: 'repeating-linear-gradient(90deg, rgba(148,163,184,0.45) 0 10px, transparent 10px 76px)',
        }}
      />
      {/* Balcony concrete floor */}
      <div
        style={{
          position: 'absolute',
          left: -400,
          right: -400,
          top: 1260,
          bottom: 0,
          backgroundColor: '#64748B',
          borderTop: `9px solid ${INK}`,
        }}
      />
      {children}
    </div>
  </AbsoluteFill>
);

/** Low waist-high partition wall + Pô's small wooden balcony table flush with it (spatial logic crystal clear!). */
const PartitionAndTable: React.FC<{
  left: number;
  hasChicken?: boolean;
  hasNote?: boolean;
  hasMilk?: boolean;
  milkSlide?: number; // 0 = Pô side, 1 = on table by partition
  f: number;
}> = ({ left, hasChicken = false, hasNote = false, hasMilk = false, milkSlide = 1, f }) => (
  <div style={{ position: 'absolute', left, top: 820 }}>
    {/* Low partition wall between Lu's balcony (left) and Pô's balcony (right) */}
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 60,
        width: 44,
        height: 410,
        backgroundColor: '#E2E8F0',
        border: `7px solid ${INK}`,
        borderRadius: '14px 14px 0 0',
        boxShadow: `6px 0 0 rgba(15,23,42,0.28)`,
      }}
    />
    {/* Small wooden table on Pô's side (right of partition), tabletop level with partition! */}
    <div
      style={{
        position: 'absolute',
        left: 52,
        top: 155,
        width: 320,
        height: 36,
        backgroundColor: '#D99B66',
        border: `7px solid ${INK}`,
        borderRadius: 12,
      }}
    />
    <div style={{ position: 'absolute', left: 78, top: 191, width: 26, height: 278, backgroundColor: '#B47442', border: `6px solid ${INK}` }} />
    <div style={{ position: 'absolute', left: 320, top: 191, width: 26, height: 278, backgroundColor: '#B47442', border: `6px solid ${INK}` }} />

    {hasChicken && <ChickenBox f={f} sauce={0.9} scale={0.72} style={{ position: 'absolute', left: 72, top: -38 }} />}

    {hasNote && (
      <div
        style={{
          position: 'absolute',
          left: 108,
          top: 64,
          backgroundColor: '#FEF08A',
          border: `6px solid ${INK}`,
          borderRadius: 12,
          padding: '10px 20px',
          transform: 'rotate(-5deg)',
          boxShadow: `7px 8px 0 rgba(15,23,42,0.35)`,
          textAlign: 'center',
        }}
      >
        {/* Sticky tape strip */}
        <div style={{ position: 'absolute', left: '50%', top: -16, width: 64, height: 22, transform: 'translateX(-50%) rotate(3deg)', backgroundColor: 'rgba(255,255,255,0.72)', border: `3px solid ${INK}` }} />
        <div style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 34, color: INK, whiteSpace: 'nowrap' }}>ごちそうさま！</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 22, color: '#78350F' }}>(Cảm ơn vì bữa ăn!)</div>
      </div>
    )}

    {hasMilk && (
      <div style={{ position: 'absolute', left: interpolate(milkSlide, [0, 1], [340, 150]), top: 24 }}>
        <MilkGlass size={135} />
      </div>
    )}
  </div>
);

const MilkGlass: React.FC<{ size?: number; style?: React.CSSProperties }> = ({ size = 150, style }) => (
  <svg width={size} height={size * 1.15} viewBox="0 0 140 160" style={style}>
    <path d="M28 24 L112 24 L100 146 Q70 154 40 146 Z" fill="#E0F2FE" stroke={INK} strokeWidth="7" strokeLinejoin="round" />
    <path d="M33 48 L107 48 L98 142 Q70 149 42 142 Z" fill="#FFFFFF" />
    <ellipse cx="70" cy="48" rx="37" ry="9" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="3" />
    <ellipse cx="70" cy="24" rx="42" ry="9" fill="#E0F2FE" fillOpacity="0.65" stroke={INK} strokeWidth="6" />
    <text x="70" y="110" textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize="26" fill={BLUE}>
      SỮA
    </text>
  </svg>
);

// ═══════════════════════════════════════════════════════════════════════
// SCENE 1: fm_hook (0–8s) — Pouring 激辛 sauce + Future Message + Blackout!
// ═══════════════════════════════════════════════════════════════════════
export const FmHook: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const [bSauce, bRead, , bBlack] = scene.beats;
  const beat = beatAt(scene, f);
  const inBlack = f >= bBlack.from;
  const inChat = f >= bRead.from;
  const sauceProg = interpolate(f, [bSauce.from + 3, bSauce.to - 6], [0.1, 1], CLAMP);
  const bottleTilt = interpolate(f, [bSauce.from, bSauce.from + 12, bSauce.to], [-132, -158, -148], CLAMP);
  const hookZoom = !inChat ? interpolate(f, [bSauce.from, bSauce.to], [1.14, 1.0], { ...CLAMP, easing: Easing.out(Easing.cubic) }) : 1;
  const hookFade = interpolate(f, [bRead.from - 4, bRead.from + 6], [1, 0], CLAMP);

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${hookZoom})`, transformOrigin: '54% 58%' }}>
        <RoomWall mode={inBlack ? 'blackout' : 'bright'} lampOn={!inBlack} />
        {!inChat && <SpeedLines f={f} color={ORANGE} opacity={0.14} count={28} cx={580} cy={980} innerR={260} />}

        {/* Blue phone screen glow cone in blackout! */}
        {inBlack && (
          <div
            style={{
              position: 'absolute',
              left: 140,
              top: 520,
              width: 800,
              height: 820,
              borderRadius: 999,
              background: 'radial-gradient(circle, rgba(96,165,250,0.42) 0%, rgba(56,189,248,0.14) 45%, transparent 74%)',
            }}
          />
        )}

        {/* Mèo Pô */}
        <PoSprite
          tl={tl}
          mood={beat.po}
          k={f}
          style={{
            left: inChat ? 170 : 75,
            top: inChat ? 690 : 540 + Math.sin(f * 0.45) * 10,
            width: inChat ? 650 : 690,
            height: inChat ? 650 : 690,
            filter: inBlack
              ? 'brightness(0.88) drop-shadow(0 0 28px rgba(96,165,250,0.55))'
              : 'drop-shadow(0 16px 0 rgba(48,28,18,0.2))',
          }}
        />

        {/* Fried Chicken Box on desk */}
        <ChickenBox
          f={f}
          sauce={sauceProg}
          scale={inChat ? 0.85 : 1.12}
          style={{
            position: 'absolute',
            left: inChat ? 650 : 475,
            top: inChat ? 1135 : 1040,
            filter: inBlack ? 'brightness(0.35)' : undefined,
          }}
        />

        {/* Hot sauce bottle aimed cleanly DOWN onto the giant corner chicken piece! */}
        {!inChat && (
          <HotSauceBottle
            pouring={f < bSauce.to - 4}
            f={f}
            style={{
              position: 'absolute',
              left: 785,
              top: 745 + Math.sin(f * 0.65) * 18,
              transform: `rotate(${bottleTilt}deg)`,
            }}
          />
        )}

        {/* Spicy sauce splash badge pulsing near chicken on beat 1 */}
        {!inChat && (
          <div
            style={{
              position: 'absolute',
              right: 52,
              top: 635,
              backgroundColor: RED,
              color: YELLOW,
              border: `6px solid ${INK}`,
              borderRadius: 22,
              padding: '6px 24px',
              fontFamily: JP_SANS,
              fontWeight: 900,
              fontSize: 44,
              transform: `rotate(8deg) scale(${1 + 0.08 * Math.sin(f * 0.6)})`,
              boxShadow: `7px 7px 0 ${INK}`,
            }}
          >
            激辛 🌶️
          </div>
        )}

        {/* Phone on desk buzzing at end of beat 1 */}
        {!inChat && (
          <div
            style={{
              position: 'absolute',
              left: 88,
              top: 1205,
              width: 240,
              height: 126,
              backgroundColor: f >= (cue(scene, 'phone_ding') ?? 1e6) ? '#EFF6FF' : '#1E293B',
              border: `7px solid ${INK}`,
              borderRadius: 24,
              transform: `rotate(-10deg) ${f >= (cue(scene, 'phone_ding') ?? 1e6) ? `translateX(${Math.sin(f * 2.5) * 9}px)` : ''}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `9px 9px 0 rgba(48,28,18,0.28)`,
            }}
          >
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, color: f >= (cue(scene, 'phone_ding') ?? 1e6) ? BLUE : '#64748B', textAlign: 'center', lineHeight: 1.15 }}>
              {f >= (cue(scene, 'phone_ding') ?? 1e6) ? '💬 1 tin mới!' : '21:15'}
            </div>
          </div>
        )}
      </AbsoluteFill>

      {/* Frame-0 curiosity title — balanced 2 lines cleanly below ceiling lamp */}
      {hookFade > 0.02 && (
        <div
          style={{
            position: 'absolute',
            top: 215,
            left: 44,
            right: 44,
            textAlign: 'center',
            opacity: hookFade,
            transform: `translateY(${(1 - hookFade) * -28}px)`,
            zIndex: 20,
          }}
        >
          <div style={{ ...outlined(13), fontSize: 66, lineHeight: 1.14, color: '#FFFFFF', whiteSpace: 'normal' }}>
            NẾU <span style={{ color: YELLOW }}>MÀY Ở 5 PHÚT SAU</span>
            <br />
            NHẮN TIN CHO MÀY?
          </div>
        </div>
      )}

      {/* Future Message Chat Card (beats 2-4) */}
      {inChat && (
        <ChatCard
          sender="Mèo Pô"
          avatarBg="#FFE4B5"
          avatarEmoji="🐱"
          jpHeader="未来からのメッセージ"
          jpSub="Tin nhắn từ tương lai"
          text="Tao là mày ở 5 phút sau. 3 giây nữa đèn phòng mày sẽ tắt."
          highlight="đèn phòng mày sẽ tắt."
          f={f}
          at={bRead.from}
          fps={fps}
          top={195}
        />
      )}

      {/* Blackout sound label positioned cleanly on upper-left away from Pô's hat */}
      {inBlack && (
        <div
          style={{
            position: 'absolute',
            left: 68,
            top: 635,
            ...outlined(14),
            fontSize: 80,
            color: YELLOW,
            transform: 'rotate(-9deg)',
            opacity: interpolate(f - bBlack.from, [0, 3, 28, 38], [0, 1, 1, 0], CLAMP),
          }}
        >
          PHỤT!
        </div>
      )}

      <StorySub beat={beat} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════
// SCENE 2: fm_knock (8–15s) — Light back on + Msg 2 (no Lu named!) + Knock!
// ═══════════════════════════════════════════════════════════════════════
export const FmKnock: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const [bMsg2, bDoubt, bKnockSfx] = scene.beats;
  const beat = beatAt(scene, f);
  const inKnock = f >= bKnockSfx.from;
  const knockAge = f - bKnockSfx.from;
  const doorShake = inKnock && knockAge < 22 ? Math.sin(knockAge * 2.6) * 14 * Math.exp(-knockAge / 10) : 0;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <RoomWall mode="bright" lampOn />

      {/* Wooden front door on right — shakes on knock */}
      <div
        style={{
          position: 'absolute',
          right: -14 + doorShake,
          top: 320,
          width: inKnock ? 260 : 140,
          height: 960,
          backgroundColor: '#A16236',
          borderLeft: `9px solid ${INK}`,
          borderTop: `9px solid ${INK}`,
          boxShadow: `-12px 0 0 rgba(48,28,18,0.16)`,
        }}
      >
        <div style={{ position: 'absolute', left: 32, top: 470, width: 34, height: 34, borderRadius: 999, backgroundColor: YELLOW, border: `5px solid ${INK}` }} />
      </div>

      {/* Knock sound waves on door */}
      {inKnock && (
        <div
          style={{
            position: 'absolute',
            right: 215,
            top: 660,
            backgroundColor: RED,
            color: '#FFFFFF',
            border: `6px solid ${INK}`,
            borderRadius: 22,
            padding: '6px 24px',
            fontFamily: HAND,
            fontWeight: 700,
            fontSize: 52,
            transform: `rotate(-8deg) scale(${pop(f, bKnockSfx.from, fps, 300, 12)})`,
            boxShadow: `6px 6px 0 ${INK}`,
            zIndex: 28,
          }}
        >
          CỘC! CỘC!
        </div>
      )}

      {/* Pô reacting */}
      <PoSprite
        tl={tl}
        mood={beat.po}
        k={f}
        style={{
          left: inKnock ? 105 : 195,
          top: 695,
          width: 650,
          height: 650,
          filter: 'drop-shadow(0 16px 0 rgba(48,28,18,0.2))',
        }}
      />

      <ChickenBox f={f} sauce={0.9} scale={0.78} style={{ position: 'absolute', left: 60, top: 1150 }} />

      {/* Chat message 2 — intentionally does NOT name Lu! */}
      <ChatCard
        sender="Mèo Pô"
        avatarBg="#FFE4B5"
        avatarEmoji="🐱"
        jpHeader="絶対に開けるな"
        jpSub="Tuyệt đối đừng mở"
        text="5 giây nữa có người gõ cửa. Đừng mở!"
        highlight="Đừng mở!"
        f={f}
        at={cue(scene, 'msg2') ?? bMsg2.from + 12}
        fps={fps}
        top={195}
      />

      <StorySub beat={beat} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════
// SCENE 3: fm_trap (15–24s) — Lu threatens spare key & leaves + Msg 3 Trap!
// ═══════════════════════════════════════════════════════════════════════
export const FmTrap: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const [bKey, bMsg3] = scene.beats;
  const beat = beatAt(scene, f);
  const stepsAt = cue(scene, 'steps') ?? bMsg3.from;
  const msg3At = cue(scene, 'msg3') ?? bMsg3.from + 24;
  const showSteps = f >= stepsAt && f < msg3At + 24;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <RoomWall mode="dim" lampOn={false} />

      {/* Front door on right */}
      <div
        style={{
          position: 'absolute',
          right: -12,
          top: 320,
          width: 220,
          height: 960,
          backgroundColor: '#5B3A29',
          borderLeft: `9px solid ${INK}`,
          borderTop: `9px solid ${INK}`,
        }}
      >
        <div style={{ position: 'absolute', left: 28, top: 470, width: 32, height: 32, borderRadius: 999, backgroundColor: '#CA8A04', border: `5px solid ${INK}` }} />
      </div>

      {/* Off-screen speech badge during Lu's threat */}
      {f < bMsg3.from && (
        <div
          style={{
            position: 'absolute',
            right: 210,
            top: 470,
            backgroundColor: '#FFF7ED',
            color: INK,
            border: `6px solid ${INK}`,
            borderRadius: 24,
            padding: '12px 26px',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 36,
            boxShadow: `7px 7px 0 ${INK}`,
            transform: `scale(${pop(f, bKey.from + 4, fps, 260, 14)})`,
          }}
        >
          🔑 Tiếng Lu ngoài cửa…
        </div>
      )}

      {/* Receding footsteps graphic when Lu walks away */}
      {showSteps && (
        <div style={{ position: 'absolute', right: 200, top: 530, display: 'flex', gap: 18, alignItems: 'center' }}>
          {[0, 1, 2, 3].map((i) => {
            const on = f >= stepsAt + i * 7;
            return (
              <div
                key={i}
                style={{
                  fontSize: 44 - i * 5,
                  opacity: on ? 0.95 - i * 0.2 : 0,
                  transform: `translateY(${i % 2 ? -10 : 10}px) rotate(12deg)`,
                }}
              >
                🐾
              </div>
            );
          })}
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 30, color: '#CBD5E1', marginLeft: 6 }}>
            tiếng bước chân rời đi…
          </span>
        </div>
      )}

      <PoSprite
        tl={tl}
        mood={beat.po}
        k={f}
        style={{
          left: 130,
          top: 715,
          width: 640,
          height: 640,
          filter: 'drop-shadow(0 14px 0 rgba(0,0,0,0.35))',
        }}
      />

      <ChickenBox f={f} sauce={0.9} scale={0.76} style={{ position: 'absolute', left: 615, top: 1145 }} />

      {/* Chat message 3 — double-meaning balcony table instruction! */}
      <ChatCard
        sender="Mèo Pô"
        avatarBg="#FFE4B5"
        avatarEmoji="🐱"
        jpHeader="今すぐ！"
        jpSub="Ngay bây giờ!"
        text="Giấu hộp gà lên bàn nhỏ sát vách ngăn ban công đi! Chỗ đó nó không thấy đâu!"
        highlight="bàn nhỏ sát vách ngăn"
        f={f}
        at={msg3At}
        fps={fps}
        top={185}
      />

      <StorySub beat={beat} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════
// SCENE 4: fm_hide (24–32s) — GAG #1 (ditch wallet, save chicken!) + Place on balcony table!
// ═══════════════════════════════════════════════════════════════════════
export const FmHide: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const [bWallet, bPlace] = scene.beats;
  const inPlace = f >= bPlace.from;

  if (!inPlace) {
    const pushAt = cue(scene, 'push_wallet') ?? bWallet.from + 48;
    const grabAt = cue(scene, 'grab_chicken') ?? bWallet.from + 66;
    const walletX = interpolate(f, [pushAt, pushAt + 14], [115, -420], { ...CLAMP, easing: Easing.in(Easing.cubic) });
    const walletRot = interpolate(f, [pushAt, pushAt + 14], [-4, -48], CLAMP);
    const chickenLift = interpolate(f, [grabAt, grabAt + 12], [0, -140], { ...CLAMP, easing: Easing.out(Easing.cubic) });
    const lookRight = f >= bWallet.from + 26;

    return (
      <AbsoluteFill style={{ overflow: 'hidden' }}>
        <RoomWall mode="dim" lampOn={false} />
        {/* Warm spotlight on the two desk items */}
        <div style={{ position: 'absolute', left: 50, top: 210, right: 50, textAlign: 'center' }}>
          <div style={{ display: 'inline-block', backgroundColor: 'rgba(15,23,42,0.75)', border: `4px solid ${YELLOW}`, borderRadius: 20, padding: '8px 30px', fontFamily: FONT, fontWeight: 800, fontSize: 40, color: '#FFFFFF' }}>
            Cứu cái nào trước?!
          </div>
        </div>

        {/* Pô agonizing over wallet vs chicken */}
        <PoSprite
          tl={tl}
          mood={f >= grabAt ? 'panic' : 'think'}
          k={f}
          style={{
            left: lookRight ? 260 : 180,
            top: 460,
            width: 620,
            height: 620,
            filter: 'drop-shadow(0 16px 0 rgba(0,0,0,0.35))',
          }}
        />

        {/* LEFT: Fat brown wallet with ¥10,000 — gets shoved away! */}
        <div
          style={{
            position: 'absolute',
            left: walletX,
            top: 1120,
            transform: `rotate(${walletRot}deg)`,
          }}
        >
          <svg width="310" height="220" viewBox="0 0 310 220">
            {/* Yen bills peeking out */}
            <rect x="60" y="18" width="190" height="70" rx="8" fill="#86EFAC" stroke={INK} strokeWidth="6" transform="rotate(-6 155 53)" />
            <text x="155" y="64" textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize="34" fill="#14532D">
              ¥10,000
            </text>
            {/* Leather wallet */}
            <rect x="24" y="62" width="262" height="140" rx="24" fill="#78350F" stroke={INK} strokeWidth="8" />
            <rect x="210" y="106" width="76" height="52" rx="14" fill="#92400E" stroke={INK} strokeWidth="6" />
            <circle cx="235" cy="132" r="10" fill={YELLOW} stroke={INK} strokeWidth="4" />
          </svg>
          <div style={{ textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 34, color: '#CBD5E1', marginTop: -8 }}>
            Ví tiền
          </div>
        </div>

        {/* RIGHT: Golden halo Fried Chicken Box — SAVED! */}
        <div style={{ position: 'absolute', left: 530, top: 1055 + chickenLift }}>
          <div
            style={{
              position: 'absolute',
              left: 20,
              top: 20,
              width: 340,
              height: 260,
              borderRadius: 999,
              background: 'radial-gradient(circle, rgba(254,240,138,0.5) 0%, transparent 72%)',
            }}
          />
          <ChickenBox f={f} sauce={0.9} scale={1.0} />
          <div style={{ textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 38, color: YELLOW, ...outlined(8), marginTop: -12 }}>
            HỘP GÀ!
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // Beat 2: Balcony placement on the small table flush with the low partition wall + curtain slam shut!
  const setAt = cue(scene, 'set_down') ?? bPlace.from + 40;
  const curtainAt = cue(scene, 'close_curtain') ?? bPlace.from + 70;
  const placed = f >= setAt;
  const curtainClose = interpolate(f, [curtainAt, curtainAt + 14], [0, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const poX = placed
    ? interpolate(f, [setAt + 6, curtainAt + 4], [470, 820], CLAMP)
    : interpolate(f, [bPlace.from, setAt], [760, 470], { ...CLAMP, easing: Easing.out(Easing.cubic) });

  return (
    <BalconyWorld f={f} panX={0}>
      {/* Clear label pointing to low partition + table */}
      <PartitionAndTable left={175} hasChicken={placed} f={f} />

      {/* Pô hurrying out, placing chicken, darting back in */}
      <PoSprite
        tl={tl}
        mood="panic"
        k={f}
        style={{
          left: poX,
          top: 760,
          width: 560,
          height: 560,
          filter: 'drop-shadow(0 14px 0 rgba(0,0,0,0.35))',
        }}
      />
      {!placed && <ChickenBox f={f} sauce={0.9} scale={0.68} style={{ position: 'absolute', left: poX - 55, top: 965 }} />}

      {/* Cream balcony curtain sliding shut with bedroom window molding & subtle moonlight seam */}
      {curtainClose > 0 && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            right: 0,
            width: `${curtainClose * 1080}px`,
            backgroundColor: '#EFE0C6',
            borderLeft: `10px solid ${INK}`,
            backgroundImage: 'repeating-linear-gradient(90deg, rgba(120,80,45,0.14) 0 18px, transparent 18px 84px)',
            zIndex: 25,
          }}
        >
          <div style={{ position: 'absolute', top: 160, left: 0, right: 0, height: 22, backgroundColor: '#78350F', borderTop: `5px solid ${INK}`, borderBottom: `5px solid ${INK}` }} />
          <div style={{ position: 'absolute', bottom: 380, left: '50%', transform: 'translateX(-50%)', backgroundColor: 'rgba(20,26,46,0.78)', color: YELLOW, border: `5px solid ${INK}`, borderRadius: 20, padding: '8px 32px', fontFamily: HAND, fontWeight: 700, fontSize: 54, whiteSpace: 'nowrap' }}>
            XOẸT!
          </div>
        </div>
      )}
    </BalconyWorld>
  );
};

// ═══════════════════════════════════════════════════════════════════════
// SCENE 5: fm_blanket (32–40s) — GAG #2 (Belly growl!) + False Victory!
// ═══════════════════════════════════════════════════════════════════════
export const FmBlanket: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const [bBelly, bShush, bRelief] = scene.beats;
  const beat = beatAt(scene, f);
  const inRelief = f >= bRelief.from;
  const growlAt = cue(scene, 'growl') ?? bBelly.from + 24;
  const growling = f >= growlAt && f < bShush.from + 18;
  const bellyShake = growling ? Math.sin((f - growlAt) * 1.9) * 10 : 0;
  const quietDots = f >= bShush.from + bShush.say.doneAt && !inRelief;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <RoomWall mode={inRelief ? 'bright' : 'dim'} lampOn={inRelief} />

      {/* Cozy bed frame */}
      <div
        style={{
          position: 'absolute',
          left: 80,
          right: 80,
          top: 1120,
          height: 280,
          backgroundColor: inRelief ? '#DBEAFE' : '#334155',
          border: `8px solid ${INK}`,
          borderRadius: 34,
        }}
      />

      {/* Pô under blanket -> pops out relieved! */}
      <PoSprite
        tl={tl}
        mood={beat.po}
        k={f}
        style={{
          left: 205 + bellyShake,
          top: inRelief ? 610 : 655,
          width: 670,
          height: 670,
          filter: 'drop-shadow(0 16px 0 rgba(0,0,0,0.3))',
        }}
      />

      {/* Funny belly growl waves (GAG #2) */}
      {growling && (
        <div
          style={{
            position: 'absolute',
            left: 540,
            top: 940,
            transform: `translate(-50%, -50%) scale(${pop(f, growlAt, fps, 280, 12)}) rotate(-6deg)`,
            backgroundColor: '#FEF08A',
            color: INK,
            border: `6px solid ${INK}`,
            borderRadius: 24,
            padding: '8px 28px',
            fontFamily: HAND,
            fontWeight: 700,
            fontSize: 52,
            boxShadow: `7px 7px 0 ${INK}`,
            zIndex: 25,
          }}
        >
          ỌT ỌT!! 〰️
        </div>
      )}

      {/* Calm silence indicator before relief */}
      {quietDots && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 410,
            textAlign: 'center',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 56,
            color: '#CBD5E1',
            letterSpacing: 16,
            opacity: 0.85,
          }}
        >
          · · ·
        </div>
      )}

      <StorySub beat={beat} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════════════
// SCENE 6: fm_empty (40–47s) — GOLDEN SILENCE (no vine boom!) + Crunch off-screen!
// ═══════════════════════════════════════════════════════════════════════
export const FmEmpty: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const [bSilence, bCrunch] = scene.beats;
  const beat = beatAt(scene, f);
  const openProg = interpolate(f, [bSilence.from, bSilence.from + 14], [1, 0], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const crunchAt = cue(scene, 'crunch') ?? bCrunch.from + 7;
  const hasCrunch = f >= crunchAt;

  return (
    <BalconyWorld f={f} panX={0}>
      {/* Gentle night breeze lines drifting slowly during golden silence */}
      {[0, 1, 2].map((i) => {
        const wx = ((f * 4 + i * 360) % 1300) - 180;
        return (
          <svg key={i} width="260" height="50" viewBox="0 0 260 50" style={{ position: 'absolute', left: wx, top: 360 + i * 155, opacity: 0.35 }}>
            <path d="M10 26 Q90 6 160 24 T245 18" fill="none" stroke="#E2E8F0" strokeWidth="5" strokeLinecap="round" />
          </svg>
        );
      })}

      {/* EMPTY table with ONLY the yellow sticky note ごちそうさま！ */}
      <PartitionAndTable left={175} hasChicken={false} hasNote f={f} />

      {/* Pô frozen still staring at empty table, then snapping head left on crunch! */}
      <PoSprite
        tl={tl}
        mood={hasCrunch ? 'shock' : 'dizzy'}
        k={hasCrunch ? f : Math.floor(f * 0.25)} // nearly motionless during golden silence!
        style={{
          left: 510,
          top: 760,
          width: 560,
          height: 560,
          filter: 'drop-shadow(0 16px 0 rgba(0,0,0,0.4))',
        }}
      />

      {/* Crisp RỘP! RỘP! crunch sound bursting from LEFT across the low partition wall */}
      {hasCrunch && (
        <div
          style={{
            position: 'absolute',
            left: 52,
            top: 635,
            transform: `rotate(-10deg) scale(${pop(f, crunchAt, fps, 300, 12)})`,
            backgroundColor: YELLOW,
            color: INK,
            border: `7px solid ${INK}`,
            borderRadius: 26,
            padding: '10px 30px',
            fontFamily: HAND,
            fontWeight: 700,
            fontSize: 64,
            boxShadow: `9px 9px 0 ${INK}`,
            zIndex: 28,
          }}
        >
          RỘP! RỘP! 🍗
        </div>
      )}

      {/* Opening curtain overlay */}
      {openProg > 0 && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            right: 0,
            width: `${openProg * 1080}px`,
            backgroundColor: '#F3E5D0',
            borderLeft: `10px solid ${INK}`,
            zIndex: 30,
          }}
        />
      )}
    </BalconyWorld>
  );
};

// ═══════════════════════════════════════════════════════════════════════
// SCENE 7: fm_flashback (47–60s) — Lu reveal + 3 clear minimalist flashback cards + Last piece!
// ═══════════════════════════════════════════════════════════════════════
export const FmFlashback: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const [bLu, bFb1, bFb2, bFb3, bLast] = scene.beats;
  const beat = beatAt(scene, f);
  const inFb1 = f >= bFb1.from && f < bFb2.from;
  const inFb2 = f >= bFb2.from && f < bFb3.from;
  const inFb3 = f >= bFb3.from && f < bLast.from;
  const inLast = f >= bLast.from;

  // ── Flashback 1: Pô's Story (revealed now!) + Smart Light App 照明 オフ ──
  if (inFb1) {
    const tapAt = cue(scene, 'tap_light') ?? bFb1.from + 40;
    const isOff = f >= tapAt;
    const enter = pop(f, bFb1.from, fps, 260, 15);
    return (
      <AbsoluteFill style={{ backgroundColor: '#F6EBD8', overflow: 'hidden' }}>
        <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(48,28,18,0.09) 2px, transparent 2px)', backgroundSize: '28px 28px' }} />
        <div style={{ position: 'absolute', top: 185, left: 0, right: 0, textAlign: 'center' }}>
          <span style={{ display: 'inline-block', backgroundColor: INK, color: YELLOW, borderRadius: 999, padding: '8px 34px', fontFamily: FONT, fontWeight: 800, fontSize: 36 }}>
            KẾ HOẠCH CỦA LU · 1/3
          </span>
        </div>

        {/* Left-Top Card: Pô's Story revealed! */}
        <div
          style={{
            position: 'absolute',
            left: 64,
            right: 64,
            top: 290,
            backgroundColor: '#FFFFFF',
            border: `7px solid ${INK}`,
            borderRadius: 30,
            padding: '24px 30px',
            boxShadow: `10px 10px 0 ${INK}`,
            transform: `scale(${interpolate(enter, [0, 1], [0.92, 1])})`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
            <div style={{ width: 52, height: 52, borderRadius: 999, backgroundColor: '#FFE4B5', border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30 }}>🐱</div>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: INK }}>Story của Pô · 5 phút trước</div>
          </div>
          <div style={{ backgroundColor: '#FFF7ED', border: `4px solid ${INK}`, borderRadius: 20, padding: '18px 24px', fontFamily: FONT, fontWeight: 800, fontSize: 40, color: INK, lineHeight: 1.3 }}>
            “Ăn một mình mới ngon. <span style={{ color: RED }}>Đặc biệt không chia cho Lu 🍗</span>”
          </div>
        </div>

        {/* Bottom Card: Smart Light App 照明 オフ */}
        <div
          style={{
            position: 'absolute',
            left: 110,
            right: 110,
            top: 760,
            backgroundColor: isOff ? '#1E293B' : '#FFFBEB',
            border: `8px solid ${INK}`,
            borderRadius: 38,
            padding: '32px 36px',
            textAlign: 'center',
            boxShadow: `12px 14px 0 ${INK}`,
          }}
        >
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 30, color: isOff ? '#94A3B8' : '#64748B', marginBottom: 12 }}>
            App Đèn Thông Minh · Phòng Pô
          </div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 22,
              backgroundColor: isOff ? '#334155' : YELLOW,
              color: isOff ? '#FFFFFF' : INK,
              border: `6px solid ${INK}`,
              borderRadius: 999,
              padding: '16px 46px',
              fontFamily: JP_SANS,
              fontWeight: 900,
              fontSize: 56,
              transform: `scale(${isOff ? pop(f, tapAt, fps, 300, 14) : 1})`,
            }}
          >
            <span>{isOff ? '🌑' : '💡'}</span>
            <span>{isOff ? '照明 オフ' : '照明 オン'}</span>
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 32, color: isOff ? '#CBD5E1' : '#78350F', marginTop: 18 }}>
            {isOff ? 'Tắt đèn phòng Pô từ xa (được cấp quyền từ trước!)' : 'Đang bấm tắt đèn…'}
          </div>
        </div>
        <LuSprite mood="laptop" k={f} fps={fps} style={{ left: 310, top: 1125, width: 460, height: 460 }} />
      </AbsoluteFill>
    );
  }

  // ── Flashback 2: Knock door -> Threaten key -> Walk straight back to own room! ──
  if (inFb2) {
    const walkAt = cue(scene, 'walk_back') ?? bFb2.from + 26;
    const walkP = interpolate(f, [walkAt, walkAt + 34], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.cubic) });
    return (
      <AbsoluteFill style={{ backgroundColor: '#F6EBD8', overflow: 'hidden' }}>
        <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(48,28,18,0.09) 2px, transparent 2px)', backgroundSize: '28px 28px' }} />
        <div style={{ position: 'absolute', top: 185, left: 0, right: 0, textAlign: 'center' }}>
          <span style={{ display: 'inline-block', backgroundColor: INK, color: YELLOW, borderRadius: 999, padding: '8px 34px', fontFamily: FONT, fontWeight: 800, fontSize: 36 }}>
            KẾ HOẠCH CỦA LU · 2/3
          </span>
        </div>

        {/* Clean Top-Down Floorplan of the 2 adjoining rooms */}
        <div
          style={{
            position: 'absolute',
            left: 64,
            right: 64,
            top: 320,
            backgroundColor: '#FFFFFF',
            border: `8px solid ${INK}`,
            borderRadius: 34,
            padding: '28px 24px 36px',
            boxShadow: `12px 14px 0 ${INK}`,
          }}
        >
          <div style={{ textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 40, color: INK, marginBottom: 18 }}>
            Gõ cửa dọa lấy chìa → Về thẳng phòng mình!
          </div>
          <svg width="904" height="680" viewBox="0 0 904 680">
            {/* Corridor at bottom */}
            <rect x="20" y="470" width="864" height="170" rx="16" fill="#E2E8F0" stroke={INK} strokeWidth="6" />
            <text x="452" y="618" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="30" fill="#475569">
              HÀNH LANG CHUNG
            </text>
            {/* Lu's room (left) */}
            <rect x="20" y="90" width="420" height="380" fill="#FEF3C7" stroke={INK} strokeWidth="7" />
            <text x="230" y="160" textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize="36" fill={ORANGE}>
              PHÒNG LU
            </text>
            {/* Pô's room (right) */}
            <rect x="440" y="90" width="444" height="380" fill="#DBEAFE" stroke={INK} strokeWidth="7" />
            <text x="662" y="160" textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize="36" fill={BLUE}>
              PHÒNG PÔ
            </text>
            {/* Adjoining balconies at top */}
            <rect x="20" y="14" width="864" height="76" fill="#CBD5E1" stroke={INK} strokeWidth="6" />
            <line x1="440" y1="14" x2="440" y2="90" stroke={RED} strokeWidth="8" strokeDasharray="10 6" />
            <text x="452" y="62" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="26" fill={INK}>
              BAN CÔNG LIỀN VÁCH
            </text>
            {/* Doors */}
            <rect x="190" y="458" width="90" height="24" fill="#92400E" stroke={INK} strokeWidth="5" />
            <rect x="610" y="458" width="90" height="24" fill="#92400E" stroke={INK} strokeWidth="5" />
            {/* Animated dashed path of Lu walking from Pô's door straight to Lu's room! */}
            <path
              d="M655 520 L235 520 L235 280"
              fill="none"
              stroke={ORANGE}
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="18 14"
              pathLength={1}
              strokeDashoffset={1 - walkP}
            />
            {/* Lu marker moving along path */}
            <circle
              cx={walkP < 0.65 ? interpolate(walkP, [0, 0.65], [655, 235]) : 235}
              cy={walkP < 0.65 ? 520 : interpolate(walkP, [0.65, 1], [520, 280])}
              r="34"
              fill={ORANGE}
              stroke={INK}
              strokeWidth="6"
            />
            <text
              x={walkP < 0.65 ? interpolate(walkP, [0, 0.65], [655, 235]) : 235}
              y={(walkP < 0.65 ? 520 : interpolate(walkP, [0.65, 1], [520, 280])) + 12}
              textAnchor="middle"
              fontSize="36"
            >
              🐶
            </text>
            {/* Pô hiding inside his room */}
            <circle cx="662" cy="310" r="34" fill={BLUE} stroke={INK} strokeWidth="6" />
            <text x="662" y="322" textAnchor="middle" fontSize="36">🐱</text>
          </svg>
        </div>
        <LuSprite mood="point" k={f} fps={fps} style={{ left: 325, top: 1145, width: 430, height: 430 }} />
      </AbsoluteFill>
    );
  }

  // ── Flashback 3: Side-view architectural diagram proving Lu easily reaches the table! ──
  if (inFb3) {
    const grabAt = cue(scene, 'grab_over') ?? bFb3.from + 34;
    const reach = interpolate(f, [grabAt - 12, grabAt + 14], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.cubic) });
    return (
      <AbsoluteFill style={{ backgroundColor: '#F6EBD8', overflow: 'hidden' }}>
        <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(48,28,18,0.09) 2px, transparent 2px)', backgroundSize: '28px 28px' }} />
        <div style={{ position: 'absolute', top: 185, left: 0, right: 0, textAlign: 'center' }}>
          <span style={{ display: 'inline-block', backgroundColor: INK, color: YELLOW, borderRadius: 999, padding: '8px 34px', fontFamily: FONT, fontWeight: 800, fontSize: 36 }}>
            KẾ HOẠCH CỦA LU · 3/3
          </span>
        </div>

        <div
          style={{
            position: 'absolute',
            left: 58,
            right: 58,
            top: 310,
            backgroundColor: '#FFFFFF',
            border: `8px solid ${INK}`,
            borderRadius: 34,
            padding: '28px 24px 36px',
            boxShadow: `12px 14px 0 ${INK}`,
          }}
        >
          <div style={{ textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 38, color: INK, marginBottom: 14 }}>
            “Giấu lên bàn nhỏ sát vách ngăn…”
          </div>
          <svg width="916" height="650" viewBox="0 0 916 650">
            {/* Night balcony background inside diagram */}
            <rect x="16" y="16" width="884" height="530" rx="22" fill="#1E2E54" stroke={INK} strokeWidth="6" />
            {/* Balcony floor */}
            <rect x="16" y="476" width="884" height="70" fill="#64748B" stroke={INK} strokeWidth="6" />
            {/* Labels */}
            <text x="230" y="76" textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize="34" fill={YELLOW}>
              BAN CÔNG LU
            </text>
            <text x="680" y="76" textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize="34" fill="#93C5FD">
              BAN CÔNG PÔ
            </text>
            {/* Low partition wall (waist-high!) */}
            <rect x="438" y="236" width="38" height="240" rx="8" fill="#E2E8F0" stroke={INK} strokeWidth="6" />
            <text x="457" y="592" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="28" fill={RED}>
              Vách ngăn thấp
            </text>
            {/* Pô's small table FLUSH with partition height! */}
            <rect x="488" y="310" width="240" height="28" rx="8" fill="#D99B66" stroke={INK} strokeWidth="6" />
            <rect x="508" y="338" width="20" height="138" fill="#B47442" stroke={INK} strokeWidth="5" />
            <rect x="688" y="338" width="20" height="138" fill="#B47442" stroke={INK} strokeWidth="5" />
            {/* Curved grab arc over partition */}
            <path d="M350 220 Q460 130 585 245" fill="none" stroke={YELLOW} strokeWidth="9" strokeDasharray="14 10" />
            {/* Moving Chicken box lifted smoothly from Pô's table to Lu's side! */}
            <g transform={`translate(${interpolate(reach, [0, 1], [540, 235])}, ${interpolate(reach, [0, 0.5, 1], [208, 130, 250])})`}>
              <rect x="0" y="20" width="128" height="80" rx="12" fill="#EF4444" stroke={INK} strokeWidth="6" />
              <rect x="10" y="46" width="108" height="26" fill="#FFFDF7" stroke={INK} strokeWidth="4" />
              <text x="64" y="66" textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize="20" fill={INK}>
                GÀ RÁN
              </text>
            </g>
            {/* Sticky note left behind once box moves */}
            {reach > 0.45 && (
              <g transform="translate(545, 252) rotate(-6)">
                <rect x="0" y="0" width="126" height="54" rx="8" fill="#FEF08A" stroke={INK} strokeWidth="4" />
                <text x="63" y="34" textAnchor="middle" fontFamily={JP_SANS} fontWeight="900" fontSize="18" fill={INK}>
                  ごちそうさま!
                </text>
              </g>
            )}
            {/* Lu silhouette standing comfortably on left */}
            <circle cx="290" cy="240" r="46" fill="#F59E0B" stroke={INK} strokeWidth="6" />
            <text x="290" y="256" textAnchor="middle" fontSize="48">🐶</text>
            <rect x="245" y="288" width="90" height="186" rx="26" fill="#FFFFFF" stroke={INK} strokeWidth="6" />
          </svg>
        </div>
        <LuSprite mood="laugh" k={f} fps={fps} style={{ left: 315, top: 1125, width: 450, height: 450 }} />
      </AbsoluteFill>
    );
  }

  // ── Live Balcony Beats (bLu & bLast) ──
  const panIn = interpolate(f, [bLu.from, bLu.from + 12], [-220, 0], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  return (
    <BalconyWorld f={f} panX={inLast ? 0 : panIn}>
      {/* Partition on right side of frame so Lu's balcony is center-left! */}
      <PartitionAndTable left={690} hasChicken={false} hasNote f={f} />

      {/* Cún Lu sitting smugly holding chicken box & fake account phone! */}
      <LuSprite
        mood="laugh"
        k={f}
        fps={fps}
        style={{
          left: 80,
          top: 670,
          width: 590,
          height: 590,
          filter: 'drop-shadow(0 18px 0 rgba(0,0,0,0.4))',
        }}
      />

      {/* Chicken box on Lu's balcony table */}
      <ChickenBox f={f} sauce={0.9} scale={0.82} style={{ position: 'absolute', left: 325, top: 1065 }} />

      {/* Fake profile phone badge in bLu */}
      {!inLast && (
        <div
          style={{
            position: 'absolute',
            left: 88,
            top: 230,
            backgroundColor: '#FFFFFF',
            border: `7px solid ${INK}`,
            borderRadius: 28,
            padding: '18px 30px',
            boxShadow: `10px 10px 0 ${INK}`,
            transform: `scale(${pop(f, bLu.from + 4, fps, 280, 14)}) rotate(-2deg)`,
          }}
        >
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 28, color: '#64748B' }}>Nick phụ của Lu:</div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, color: INK }}>
            🐱 Mèo Pô <span style={{ color: RED }}>→ 🐶 Cún Lu</span>
          </div>
        </div>
      )}

      {/* Pô fuming & marching back inside on right in bLast */}
      {inLast && (
        <PoSprite
          tl={tl}
          mood="angry"
          k={f}
          style={{
            left: interpolate(f, [bLast.from + 20, bLast.to], [660, 960], CLAMP),
            top: 760,
            width: 520,
            height: 520,
          }}
        />
      )}

      <StorySub beat={beat} f={f} fps={fps} />
    </BalconyWorld>
  );
};

// ═══════════════════════════════════════════════════════════════════════
// SCENE 8: fm_counter (60–71s) — Time-skip + Lu hesitates -> Pô peeks & sends TRUTH trap -> Lu bites!
// ═══════════════════════════════════════════════════════════════════════
export const FmCounter: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const [bHes, bMsg, bBite] = scene.beats;
  const beat = beatAt(scene, f);
  const putDownAt = cue(scene, 'put_down') ?? bHes.from + 55;
  const poSendAt = cue(scene, 'po_send') ?? bHes.from + 84;
  const biteAt = cue(scene, 'bite_big') ?? bBite.to - 22;
  const inTimeSkip = f < bHes.from + 34;
  const inMsg = f >= bMsg.from;
  const inBite = f >= biteAt;

  return (
    <BalconyWorld f={f} panX={0}>
      {/* "Một lát sau…" clean time-skip badge */}
      {inTimeSkip && (
        <div
          style={{
            position: 'absolute',
            top: 205,
            left: 0,
            right: 0,
            textAlign: 'center',
            opacity: interpolate(f - bHes.from, [0, 6, 26, 34], [0, 1, 1, 0], CLAMP),
            zIndex: 30,
          }}
        >
          <span style={{ display: 'inline-block', backgroundColor: 'rgba(15,23,42,0.88)', color: '#FFFFFF', border: `4px solid ${YELLOW}`, borderRadius: 999, padding: '8px 36px', fontFamily: FONT, fontWeight: 800, fontSize: 40 }}>
            Một lát sau…
          </span>
        </div>
      )}

      {/* Lu on balcony: hesitating -> reading message -> smirking & biting! */}
      <LuSprite
        mood={f >= bBite.from ? 'laugh' : 'think'}
        k={f}
        fps={fps}
        style={{
          left: inBite ? 170 : 140,
          top: inMsg ? 690 : 610,
          width: inBite ? 670 : 620,
          height: inBite ? 670 : 620,
          filter: 'drop-shadow(0 18px 0 rgba(0,0,0,0.4))',
        }}
      />

      {/* Pile of chicken bones + ONLY THE 1 GIANT SPICY PIECE left! */}
      <div style={{ position: 'absolute', left: 485, top: 1090 }}>
        {/* Eaten chicken bones beside box */}
        <svg width="210" height="90" viewBox="0 0 210 90" style={{ position: 'absolute', left: -115, top: 155 }}>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${24 + i * 52}, ${30 + (i % 2) * 14}) rotate(${i * 22 - 18})`}>
              <rect x="0" y="6" width="44" height="10" rx="4" fill="#FFFDF7" stroke={INK} strokeWidth="4" />
              <circle cx="0" cy="7" r="6" fill="#FFFDF7" stroke={INK} strokeWidth="3.5" />
              <circle cx="0" cy="15" r="6" fill="#FFFDF7" stroke={INK} strokeWidth="3.5" />
              <circle cx="44" cy="7" r="6" fill="#FFFDF7" stroke={INK} strokeWidth="3.5" />
              <circle cx="44" cy="15" r="6" fill="#FFFDF7" stroke={INK} strokeWidth="3.5" />
            </g>
          ))}
        </svg>
        <ChickenBox f={f} sauce={0.95} onlyLast scale={0.85} />
        {/* Spicy red aroma lines drifting off the last piece while Lu sniffs & hesitates! */}
        {!inMsg && f < putDownAt + 20 && (
          <div style={{ position: 'absolute', left: 165, top: -35, fontFamily: FONT, fontWeight: 800, fontSize: 32, color: '#FCA5A5' }}>
            🌶️ mùi cay…?
          </div>
        )}
      </div>

      {/* Tiny PiP inset (0.8s): Pô peeking through curtain seeing Lu hesitate & hitting SEND! */}
      {f >= poSendAt && f < bMsg.from + 6 && (
        <div
          style={{
            position: 'absolute',
            right: 48,
            top: 210,
            width: 340,
            height: 290,
            backgroundColor: '#1E293B',
            border: `7px solid ${YELLOW}`,
            borderRadius: 28,
            overflow: 'hidden',
            boxShadow: `10px 10px 0 rgba(0,0,0,0.45)`,
            transform: `scale(${pop(f, poSendAt, fps, 300, 14)})`,
            zIndex: 28,
          }}
        >
          <PoSprite tl={tl} mood="smug" k={f} style={{ left: 10, top: 20, width: 310, height: 310 }} />
          <div style={{ position: 'absolute', bottom: 10, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 26, color: YELLOW }}>
            Pô hé rèm bấm gửi… 📩
          </div>
        </div>
      )}

      {/* Pô's counter-trap TRUTH message */}
      {inMsg && !inBite && (
        <ChatCard
          sender="Cún Lu"
          avatarBg="#FEF08A"
          avatarEmoji="🐶"
          text="Tao là mày ở 5 phút sau. Đừng ăn miếng cuối. Để lại cho Pô."
          highlight="Để lại cho Pô."
          f={f}
          at={bMsg.from + 2}
          fps={fps}
          top={200}
        />
      )}

      {/* Big crunch banner right as Lu bites! */}
      {inBite && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 430,
            textAlign: 'center',
            transform: `scale(${pop(f, biteAt, fps, 320, 12)}) rotate(-5deg)`,
            zIndex: 30,
          }}
        >
          <span style={{ display: 'inline-block', backgroundColor: RED, color: YELLOW, border: `8px solid ${INK}`, borderRadius: 28, padding: '10px 44px', fontFamily: HAND, fontWeight: 700, fontSize: 78, boxShadow: `10px 10px 0 ${INK}` }}>
            NGOẠM!! 🌶️
          </span>
        </div>
      )}

      <StorySub beat={beat} f={f} fps={fps} />
    </BalconyWorld>
  );
};

// ═══════════════════════════════════════════════════════════════════════
// SCENE 9: fm_payoff (71–83s) — Spicy scream -> ¥1,200 Bill -> Transfer -> Slide milk across SAME balcony table + ごゆっくりどうぞ!
// ═══════════════════════════════════════════════════════════════════════
export const FmPayoff: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const [bSpicy, bBill, bTransfer, bServe] = scene.beats;
  const beat = beatAt(scene, f);
  const inSpicy = f < bBill.from;
  const inBill = f >= bBill.from && f < bTransfer.from;
  const inTransfer = f >= bTransfer.from && f < bServe.from;
  const inServe = f >= bServe.from;

  // ── Beat 1: Lu bright red steaming from spice! ──
  if (inSpicy) {
    return (
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 45%, #F97316 0%, #DC2626 65%, #7F1D1D 100%)', overflow: 'hidden' }}>
        <SteamPuffs f={f} x={240} y={720} color="#FEF2F2" count={5} />
        <SteamPuffs f={f} x={840} y={720} color="#FEF2F2" count={5} />
        <LuSprite
          mood="shock"
          k={f}
          fps={fps}
          style={{
            left: 190 + Math.sin(f * 2.2) * 8,
            top: 560,
            width: 700,
            height: 700,
            filter: 'sepia(0.35) saturate(2.2) hue-rotate(-25deg) drop-shadow(0 18px 0 rgba(0,0,0,0.35))',
          }}
        />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center' }}>
          <span style={{ display: 'inline-block', backgroundColor: YELLOW, color: RED, border: `7px solid ${INK}`, borderRadius: 24, padding: '8px 34px', fontFamily: JP_SANS, fontWeight: 900, fontSize: 64, boxShadow: `8px 8px 0 ${INK}` }}>
            激辛!! 🔥🔥🔥
          </span>
        </div>
        <StorySub beat={beat} f={f} fps={fps} />
      </AbsoluteFill>
    );
  }

  // ── Beat 3: Clean Bank Transfer Confirmation Card (+¥1,200) + Proud Pô! ──
  if (inTransfer) {
    const paidAt = cue(scene, 'paid') ?? bTransfer.from + 4;
    const cardPop = pop(f, bTransfer.from, fps, 280, 14);
    return (
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, #ECFDF5 0%, #A7F3D0 100%)', overflow: 'hidden' }}>
        <SpeedLines f={f} color={GREEN} opacity={0.14} count={26} cx={540} cy={640} innerR={300} />
        <div
          style={{
            position: 'absolute',
            left: 72,
            right: 72,
            top: 295,
            backgroundColor: '#FFFFFF',
            border: `9px solid ${INK}`,
            borderRadius: 42,
            padding: '54px 36px 46px',
            textAlign: 'center',
            boxShadow: `14px 16px 0 ${INK}`,
            transform: `scale(${interpolate(cardPop, [0, 1], [0.85, 1])})`,
          }}
        >
          <div style={{ height: 150 }} />
          <div style={{ fontFamily: JP_SANS, fontWeight: 800, fontSize: 40, color: '#059669' }}>振込完了</div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 32, color: '#64748B', marginBottom: 14 }}>
            Đã nhận chuyển khoản từ Cún Lu
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 112, color: GREEN, lineHeight: 1.05, ...outlined(10) }}>
            +¥1,200
          </div>
        </div>
        <CheckDraw f={f} at={paidAt} x={540} y={415} size={185} />
        <PoSprite tl={tl} mood="proud" k={f} style={{ left: 250, top: 960, width: 580, height: 580 }} />
      </AbsoluteFill>
    );
  }

  // ── Beat 2 (Bill) & Beat 4 (Slide milk across SAME balcony table + ごゆっくりどうぞ + dark navy closing frame) ──
  const slideAt = cue(scene, 'slide_milk') ?? bServe.from + 2;
  const milkSlide = inServe ? interpolate(f, [slideAt, slideAt + 18], [0, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) }) : 0;
  const billPop = inBill ? pop(f, cue(scene, 'show_bill') ?? bBill.from + 3, fps, 280, 13) : 0;
  const inEndCard = inServe && f >= bServe.to - 10;

  if (inEndCard) {
    return (
      <AbsoluteFill style={{ backgroundColor: '#17223B', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 78, color: YELLOW, letterSpacing: 2 }}>
            PÔ &amp; LU
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 38, color: '#CBD5E1', marginTop: 8 }}>
            TẬP 01 · HẾT
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 28, color: '#64748B', marginTop: 28 }}>
            langoo.org
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <BalconyWorld f={f} panX={0}>
      {/* SAME balcony partition + small wooden table — now Pô slides milk across to Lu! */}
      <PartitionAndTable left={365} hasChicken={false} hasMilk={inServe} milkSlide={milkSlide} f={f} />

      {/* Lu desperate on the left side of partition */}
      <LuSprite
        mood="shock"
        k={f}
        fps={fps}
        style={{
          left: -40,
          top: 760,
          width: 490,
          height: 490,
          filter: 'sepia(0.25) saturate(1.8) hue-rotate(-20deg)',
        }}
      />

      {/* Pô cool & victorious on the right side */}
      <PoSprite
        tl={tl}
        mood="smug"
        k={f}
        style={{
          left: 525,
          top: 700,
          width: 560,
          height: 560,
          filter: 'drop-shadow(0 16px 0 rgba(0,0,0,0.4))',
        }}
      />

      {/* In Beat 2: Milk glass held back + Chicken Receipt ¥1,200 held up! */}
      {inBill && (
        <>
          <MilkGlass size={135} style={{ position: 'absolute', left: 840, top: 960 }} />
          <div
            style={{
              position: 'absolute',
              left: 335,
              top: 290,
              width: 410,
              backgroundColor: PAPER,
              border: `7px solid ${INK}`,
              borderRadius: 20,
              padding: '22px 28px',
              boxShadow: `12px 12px 0 rgba(0,0,0,0.38)`,
              transform: `rotate(-3deg) scale(${interpolate(billPop, [0, 1], [1.6, 1])})`,
              zIndex: 28,
            }}
          >
            <div style={{ textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 34, color: INK, borderBottom: '3px dashed #94A3B8', paddingBottom: 10 }}>
              🧾 HÓA ĐƠN GÀ RÁN
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT, fontWeight: 800, fontSize: 34, color: INK, marginTop: 14 }}>
              <span>1× Hộp gà đêm</span>
              <span style={{ color: RED }}>¥1,200</span>
            </div>
          </div>
        </>
      )}

      <StorySub beat={beat} f={f} fps={fps} customJaSub="Cứ từ từ thưởng thức nha." />
    </BalconyWorld>
  );
};
