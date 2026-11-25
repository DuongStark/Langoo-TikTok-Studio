// Reusable anime/TikTok VFX & transition library for Langoo × Mèo Pô (v4).
// 100% deterministic (depends only on `f` and `fps` — no Math.random, no CSS transitions).
// Every effect matches Pô's ink-outlined comic palette so any set can drop them in with 1 line.
import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { CLAMP, outlined } from './kit';
import { BLUE, FONT, GREEN, HAND, INK, ORANGE, PAPER, RED, YELLOW, pop } from './ui';

const seed = (i: number, k = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ───────── 1. SpeedLines: manga radial action lines (normal / panic / burst) ─────────
export const SpeedLines: React.FC<{
  f: number;
  at?: number;
  color?: string;
  opacity?: number;
  count?: number;
  cx?: number;
  cy?: number;
  innerR?: number;
}> = ({ f, at = 0, color = INK, opacity = 0.22, count = 32, cx = 540, cy = 960, innerR = 390 }) => {
  if (f < at) return null;
  const step = Math.floor(f / 2); // crisp 15fps anime jitter
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity }}>
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2 + seed(i, step % 5) * 0.08;
        const r0 = innerR + seed(i, (step + 2) % 7) * 140;
        const r1 = 1350;
        const w = 4 + seed(i, 3) * 14;
        const dx = Math.cos(a);
        const dy = Math.sin(a);
        const px = -dy * w;
        const py = dx * w;
        const x0 = cx + dx * r0;
        const y0 = cy + dy * r0;
        const x1 = cx + dx * r1;
        const y1 = cy + dy * r1;
        return <polygon key={i} points={`${x0},${y0} ${x1 + px},${y1 + py} ${x1 - px},${y1 - py}`} fill={color} />;
      })}
    </svg>
  );
};

// ───────── 2. ImpactFlash: punchy 8-frame comic starburst + shockwave ring at cue frame ─────────
export const ImpactFlash: React.FC<{
  f: number;
  at?: number;
  cx?: number;
  cy?: number;
  color?: string;
  flashBg?: boolean;
}> = ({ f, at, cx = 540, cy = 860, color = YELLOW, flashBg = false }) => {
  if (at === undefined || f < at || f > at + 14) return null;
  const k = f - at;
  const t = k / 14;
  const ringR = interpolate(k, [0, 14], [40, 560], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const ringOp = interpolate(k, [0, 14], [0.95, 0], CLAMP);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {flashBg && k < 4 && <AbsoluteFill style={{ backgroundColor: '#FFFFFF', opacity: (4 - k) * 0.14 }} />}
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <circle cx={cx} cy={cy} r={ringR} fill="none" stroke={color} strokeWidth={24 * (1 - t)} opacity={ringOp} />
        <circle cx={cx} cy={cy} r={ringR * 0.72} fill="none" stroke={INK} strokeWidth={10 * (1 - t)} opacity={ringOp * 0.7} />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2 + 0.15;
          const r0 = interpolate(k, [0, 14], [70, 320], CLAMP);
          const r1 = interpolate(k, [0, 14], [180, 540], CLAMP);
          return (
            <line
              key={i}
              x1={cx + Math.cos(a) * r0}
              y1={cy + Math.sin(a) * r0}
              x2={cx + Math.cos(a) * r1}
              y2={cy + Math.sin(a) * r1}
              stroke={i % 2 ? color : '#FFFFFF'}
              strokeWidth={14 * (1 - t)}
              strokeLinecap="round"
              opacity={ringOp}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ───────── 3. ConfettiBurst: full physics-arc confetti explosion from (cx, cy) ─────────
export const ConfettiBurst: React.FC<{
  f: number;
  at?: number;
  cx?: number;
  cy?: number;
  count?: number;
  duration?: number;
}> = ({ f, at, cx = 540, cy = 760, count = 28, duration = 42 }) => {
  if (at === undefined || f < at || f > at + duration) return null;
  const k = f - at;
  const t = k / 30;
  const colors = [YELLOW, ORANGE, '#4ADE80', '#38BDF8', '#FB7185', '#FFFFFF'];
  const op = interpolate(k, [duration - 12, duration], [1, 0], CLAMP);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity: op }}>
      {Array.from({ length: count }, (_, i) => {
        const angle = -Math.PI / 2 + (seed(i, 1) - 0.5) * 2.4;
        const speed = 380 + seed(i, 2) * 620;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed - 180;
        const x = cx + vx * t;
        const y = cy + vy * t + 680 * t * t;
        const w = 18 + seed(i, 3) * 16;
        const h = i % 3 === 0 ? w : w * 0.52;
        const rot = k * (8 + seed(i, 4) * 14) * (i % 2 ? 1 : -1);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: w,
              height: h,
              borderRadius: i % 3 === 0 ? 999 : 4,
              backgroundColor: colors[i % colors.length],
              border: `3px solid ${INK}`,
              transform: `rotate(${rot}deg)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// ───────── 4. SparkleField: twinkling 4-point anime sparkles around a box ─────────
export const SparkleField: React.FC<{
  f: number;
  at?: number;
  points?: [number, number, number][]; // [x, y, size]
  color?: string;
}> = ({
  f,
  at = 0,
  points = [
    [130, 520, 68],
    [890, 490, 82],
    [170, 960, 58],
    [860, 940, 72],
    [520, 390, 54],
  ],
  color = YELLOW,
}) => {
  if (f < at) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {points.map(([x, y, s], i) => {
        const pulse = 0.55 + 0.45 * Math.sin((f - at) * 0.34 + i * 1.5);
        return (
          <svg
            key={i}
            width={s}
            height={s}
            viewBox="0 0 64 64"
            style={{
              position: 'absolute',
              left: x - s / 2,
              top: y - s / 2,
              transform: `scale(${pulse}) rotate(${Math.sin(f * 0.1 + i) * 12}deg)`,
            }}
          >
            <path d="M32 4 L39 25 L60 32 L39 39 L32 60 L25 39 L4 32 L25 25 Z" fill={color} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          </svg>
        );
      })}
    </AbsoluteFill>
  );
};

// ───────── 5. ShockBolts: comic lightning bolts + dramatic dark aura ─────────
export const ShockBolts: React.FC<{ f: number; at?: number; duration?: number }> = ({ f, at, duration = 36 }) => {
  if (at === undefined || f < at || f > at + duration) return null;
  const k = f - at;
  const op = interpolate(k, [0, 3, duration - 8, duration], [0, 1, 1, 0], CLAMP);
  const bolts: [number, number, number][] = [
    [80, 420, -14],
    [820, 400, 16],
    [70, 940, -24],
    [830, 960, 22],
  ];
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity: op }}>
      {bolts.map(([x, y, r], i) => (
        <svg
          key={i}
          width="170"
          height="230"
          viewBox="0 0 120 170"
          style={{
            position: 'absolute',
            left: x,
            top: y,
            transform: `rotate(${r + Math.sin(f * 1.6 + i) * 5}deg) scale(${0.85 + 0.18 * Math.sin(f * 1.9 + i * 2)})`,
          }}
        >
          <polygon points="65,6 18,92 56,92 34,164 104,70 64,70" fill={YELLOW} stroke={INK} strokeWidth="7" strokeLinejoin="round" />
        </svg>
      ))}
    </AbsoluteFill>
  );
};

// ───────── 6. SweatDrops: animated flying anime sweat drops around (cx, cy) ─────────
export const SweatDrops: React.FC<{ f: number; at?: number; cx?: number; cy?: number }> = ({ f, at = 0, cx = 540, cy = 960 }) => {
  if (f < at) return null;
  const drops: [number, number, number][] = [
    [-250, -180, -35],
    [240, -170, 35],
    [-290, -50, -55],
    [280, -40, 55],
  ];
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {drops.map(([ox, oy, rot], i) => {
        const cycle = ((f - at + i * 7) % 24) / 24;
        const x = cx + ox * (0.8 + cycle * 0.45);
        const y = cy + oy + cycle * 70;
        return (
          <svg
            key={i}
            width="44"
            height="62"
            viewBox="0 0 44 62"
            style={{
              position: 'absolute',
              left: x,
              top: y,
              opacity: 1 - cycle,
              transform: `rotate(${rot}deg) scale(${0.7 + cycle * 0.4})`,
            }}
          >
            <path d="M22 4 C22 4 40 30 40 42 A18 18 0 1 1 4 42 C4 30 22 4 22 4 Z" fill="#60C5FF" stroke={INK} strokeWidth="4.5" />
            <ellipse cx="15" cy="39" rx="4" ry="7" fill="#FFFFFF" opacity="0.8" />
          </svg>
        );
      })}
    </AbsoluteFill>
  );
};

// ───────── 7. SteamPuffs: rising anime steam clouds (hot ramen, tea, angry Pô) ─────────
export const SteamPuffs: React.FC<{ f: number; x?: number; y?: number; color?: string; count?: number }> = ({
  f,
  x = 540,
  y = 1120,
  color = '#FFFFFF',
  count = 4,
}) => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    {Array.from({ length: count }, (_, i) => {
      const k = ((f * 1.4 + i * 28) % 100) / 100;
      const sx = x + (i - (count - 1) / 2) * 58 + Math.sin(f * 0.14 + i) * 18;
      const sy = y - k * 240;
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: sx - 32,
            top: sy - 32,
            width: 64,
            height: 64,
            borderRadius: 999,
            backgroundColor: color,
            border: `4px solid rgba(48,28,18,0.22)`,
            opacity: 0.72 * (1 - k),
            transform: `scale(${0.6 + k * 1.3})`,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

// ───────── 8. FloatingNotes: rising musical notes for happy/singing beats ─────────
export const FloatingNotes: React.FC<{ f: number; at?: number; count?: number }> = ({ f, at = 0, count = 6 }) => {
  if (f < at) return null;
  const glyphs = ['♪', '♫', '♬'];
  const colors = ['#FF6B9D', YELLOW, '#38BDF8', '#4ADE80'];
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: count }, (_, i) => {
        const k = (((f - at) * 1.6 + i * 22) % 110) / 110;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 110 + i * 165 + Math.sin(f * 0.22 + i) * 32,
              top: 1320 - k * 760,
              fontSize: 72 + (i % 2) * 20,
              color: colors[i % colors.length],
              ...outlined(10),
              opacity: Math.sin(k * Math.PI),
              transform: `rotate(${Math.sin(f * 0.18 + i) * 16}deg)`,
            }}
          >
            {glyphs[i % glyphs.length]}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ───────── 9. HeartPop: rising comic hearts for food/delight moments ─────────
export const HeartPop: React.FC<{ f: number; at?: number; cx?: number; cy?: number; count?: number }> = ({
  f,
  at = 0,
  cx = 540,
  cy = 1040,
  count = 6,
}) => {
  if (f < at) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: count }, (_, i) => {
        const k = (((f - at) * 1.5 + i * 18) % 90) / 90;
        const ox = (seed(i, 5) - 0.5) * 460;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: cx + ox + Math.sin(f * 0.2 + i) * 20,
              top: cy - k * 340,
              fontSize: 58 + (i % 3) * 16,
              color: i % 2 ? '#FF4D6D' : '#FF8FA3',
              ...outlined(8),
              opacity: Math.sin(k * Math.PI),
              transform: `scale(${0.7 + k * 0.5}) rotate(${(i % 2 ? 1 : -1) * 12}deg)`,
            }}
          >
            ♥
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ───────── 10. QuestionSwarm: bouncing '?' marks around mystery Japanese ─────────
export const QuestionSwarm: React.FC<{ f: number; fps: number; at?: number }> = ({ f, fps, at }) => {
  if (at === undefined || f < at) return null;
  const items: [number, number, number, number][] = [
    [90, 680, -18, 175],
    [820, 650, 16, 200],
    [125, 960, -24, 128],
    [840, 950, 22, 138],
  ];
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {items.map(([x, y, r, s], i) => {
        const p = pop(f, at + i * 4, fps, 240, 10);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              ...outlined(16),
              fontSize: s,
              lineHeight: 1,
              color: i % 2 ? YELLOW : '#FFFFFF',
              opacity: p > 0 ? 1 : 0,
              transform: `scale(${p}) rotate(${r + Math.sin(f * 0.3 + i) * 7}deg)`,
            }}
          >
            ?
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ───────── 11. VignetteFocus: dramatic dark radial spotlight for plot twists / musicBreak ─────────
export const VignetteFocus: React.FC<{
  f: number;
  at?: number;
  strength?: number;
  cx?: string;
  cy?: string;
}> = ({ f, at = 0, strength = 0.65, cx = '50%', cy = '48%' }) => {
  if (f < at) return null;
  const k = interpolate(f, [at, at + 8], [0, 1], CLAMP);
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        background: `radial-gradient(circle at ${cx} ${cy}, transparent 26%, rgba(16,12,28,${strength * k}) 92%)`,
      }}
    />
  );
};

// ───────── 12. ComicSticker: starburst comic reaction stamp ("TOANG!", "BỤP!", "QUÊ XỆ!") ─────────
export const ComicSticker: React.FC<{
  f: number;
  fps: number;
  at?: number;
  text: string;
  bg?: string;
  color?: string;
  x?: number;
  y?: number;
  rotate?: number;
  size?: number;
}> = ({ f, fps, at, text, bg = RED, color = '#FFFFFF', x = 540, y = 860, rotate = -8, size = 76 }) => {
  if (at === undefined || f < at) return null;
  const p = pop(f, at, fps, 320, 11);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${interpolate(p, [0, 1], [2.4, 1])})`,
        opacity: interpolate(p, [0, 0.25], [0, 1], CLAMP),
        pointerEvents: 'none',
        zIndex: 25,
      }}
    >
      <div
        style={{
          backgroundColor: bg,
          color,
          border: `8px solid ${INK}`,
          borderRadius: 28,
          padding: '8px 38px 6px',
          fontFamily: HAND,
          fontWeight: 700,
          fontSize: size,
          lineHeight: 1.18,
          whiteSpace: 'nowrap',
          boxShadow: `10px 10px 0 ${INK}`,
        }}
      >
        {text}
      </div>
    </div>
  );
};

// ───────── 13. RedXSlash: animated thick brush X over a wrong meaning ─────────
export const RedXSlash: React.FC<{ f: number; at?: number; x?: number; y?: number; size?: number }> = ({
  f,
  at,
  x = 540,
  y = 560,
  size = 240,
}) => {
  if (at === undefined || f < at) return null;
  const d1 = interpolate(f, [at, at + 6], [1, 0], CLAMP);
  const d2 = interpolate(f, [at + 5, at + 11], [1, 0], CLAMP);
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, pointerEvents: 'none', zIndex: 24 }}>
      <line x1="16" y1="16" x2="104" y2="104" stroke={RED} strokeWidth="18" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={d1} />
      <line x1="104" y1="16" x2="16" y2="104" stroke={RED} strokeWidth="18" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={d2} />
    </svg>
  );
};

// ───────── 14. CheckDraw: animated green checkmark drawing smoothly ─────────
export const CheckDraw: React.FC<{ f: number; at?: number; x?: number; y?: number; size?: number }> = ({
  f,
  at,
  x = 540,
  y = 560,
  size = 200,
}) => {
  if (at === undefined || f < at) return null;
  const d = interpolate(f, [at, at + 10], [1, 0], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, pointerEvents: 'none', zIndex: 24 }}>
      <path d="M18 66 L48 96 L104 26" fill="none" stroke={INK} strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={d} />
      <path d="M18 66 L48 96 L104 26" fill="none" stroke={GREEN} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={d} />
    </svg>
  );
};

// ───────── 15. HandCircle: red/orange hand-drawn oval circling any target ─────────
export const HandCircle: React.FC<{
  f: number;
  at?: number;
  x: number;
  y: number;
  w: number;
  h: number;
  color?: string;
}> = ({ f, at, x, y, w, h, color = RED }) => {
  if (at === undefined || f < at) return null;
  const d = interpolate(f, [at, at + 11], [1, 0], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  return (
    <svg width={w} height={h} viewBox="0 0 400 200" preserveAspectRatio="none" style={{ position: 'absolute', left: x, top: y, pointerEvents: 'none', zIndex: 22 }}>
      <path
        d="M200 14 C65 6 12 52 16 104 C20 174 140 192 220 186 C340 180 392 134 386 88 C380 34 290 8 165 18"
        fill="none"
        stroke={color}
        strokeWidth="12"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset={d}
      />
    </svg>
  );
};

// ───────── 16. GlitchJitter: brief comic RGB/scanline glitch overlay on shock/error ─────────
export const GlitchJitter: React.FC<{ f: number; at?: number; duration?: number }> = ({ f, at, duration = 10 }) => {
  if (at === undefined || f < at || f > at + duration) return null;
  const k = f - at;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 30 }}>
      {[0, 1, 2, 3, 4].map((i) => {
        const y = Math.floor(seed(i, k) * 1600) + 120;
        const h = 18 + Math.floor(seed(i, k + 9) * 54);
        const shift = (seed(i, k + 3) - 0.5) * 90;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: shift,
              right: -shift,
              top: y,
              height: h,
              backgroundColor: i % 2 ? 'rgba(0,255,255,0.22)' : 'rgba(255,0,90,0.22)',
              mixBlendMode: 'screen',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// ───────── 17. TransitionWipe: 6 full-frame comic transitions (always covers frame, zero black frames!) ─────────
export type WipeKind = 'iris' | 'slash' | 'curtain' | 'blinds' | 'zoom' | 'dots';

export const TransitionWipe: React.FC<{
  kind: WipeKind;
  progress: number; // 0 = start entering, 1 = fully revealed
  color?: string;
  children: React.ReactNode;
}> = ({ kind, progress, color = YELLOW, children }) => {
  const p = Math.max(0, Math.min(1, progress));
  if (p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  if (kind === 'iris') {
    const r = interpolate(p, [0, 1], [0, 120], { ...CLAMP, easing: Easing.out(Easing.cubic) });
    return <AbsoluteFill style={{ clipPath: `circle(${r}% at 50% 48%)` }}>{children}</AbsoluteFill>;
  }
  if (kind === 'slash') {
    const cut = interpolate(p, [0, 1], [100, 0], { ...CLAMP, easing: Easing.out(Easing.cubic) });
    return (
      <AbsoluteFill style={{ clipPath: `polygon(${cut}% 0, 100% 0, 100% 100%, ${Math.max(0, cut - 22)}% 100%)` }}>
        {children}
        {p > 0.05 && p < 0.92 && (
          <div style={{ position: 'absolute', left: `${cut - 4}%`, top: -200, width: 28, height: 2400, backgroundColor: color, borderLeft: `6px solid ${INK}`, borderRight: `6px solid ${INK}`, transform: 'rotate(11deg)' }} />
        )}
      </AbsoluteFill>
    );
  }
  if (kind === 'curtain') {
    const inset = interpolate(p, [0, 1], [50, 0], { ...CLAMP, easing: Easing.out(Easing.cubic) });
    return <AbsoluteFill style={{ clipPath: `inset(0 ${inset}% 0 ${inset}%)` }}>{children}</AbsoluteFill>;
  }
  if (kind === 'blinds') {
    const h = interpolate(p, [0, 1], [100, 0], { ...CLAMP, easing: Easing.out(Easing.cubic) });
    return (
      <AbsoluteFill>
        {children}
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: i * 320, height: `${(h / 100) * 320}px`, backgroundColor: color, borderBottom: `5px solid ${INK}` }} />
        ))}
      </AbsoluteFill>
    );
  }
  if (kind === 'zoom') {
    const sc = interpolate(p, [0, 1], [1.35, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
    return <AbsoluteFill style={{ transform: `scale(${sc})`, opacity: interpolate(p, [0, 0.35], [0, 1], CLAMP) }}>{children}</AbsoluteFill>;
  }
  // 'dots': comic pop grid reveal
  const rad = interpolate(p, [0, 1], [160, 0], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill>
      {children}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          backgroundImage: `radial-gradient(${color} ${rad}px, transparent ${rad + 1}px)`,
          backgroundSize: '216px 216px',
        }}
      />
    </AbsoluteFill>
  );
};

// ───────── 18. MangaSfx: authentic Japanese manga onomatopoeia (擬音語) with subtle Vietnamese gloss ─────────
export type MangaSfxKind = 'gaan' | 'shiin' | 'dokidoki' | 'pekopeko' | 'kira' | 'bikkuri' | 'gakkari' | 'nikoniko';

export const MANGA_SFX: Record<MangaSfxKind, { jp: string; vi: string; fg: string; bg: string; rot: number }> = {
  gaan: { jp: 'ガーン!!', vi: 'sốc ngang', fg: '#FFFFFF', bg: '#7C2D92', rot: -10 },
  shiin: { jp: 'シーン…', vi: 'im phăng phắc', fg: '#E0F2FE', bg: '#1E3A8A', rot: -4 },
  dokidoki: { jp: 'ドキドキ', vi: 'hồi hộp', fg: '#FFFFFF', bg: '#E11D48', rot: 7 },
  pekopeko: { jp: 'ペコペコ', vi: 'đói meo', fg: '#FFFFFF', bg: ORANGE, rot: -6 },
  kira: { jp: 'キラキラ✦', vi: 'lấp lánh', fg: INK, bg: YELLOW, rot: 8 },
  bikkuri: { jp: 'ビクッ!!', vi: 'giật mình', fg: YELLOW, bg: RED, rot: -12 },
  gakkari: { jp: 'ガッカリ…', vi: 'hụt hẫng', fg: '#DCE8FF', bg: '#334155', rot: 6 },
  nikoniko: { jp: 'ニコニコ', vi: 'cười tươi', fg: '#FFFFFF', bg: GREEN, rot: -5 },
};

export const MangaSfx: React.FC<{
  f: number;
  fps: number;
  at?: number;
  kind: MangaSfxKind;
  x?: number;
  y?: number;
  size?: number;
  showVi?: boolean;
}> = ({ f, fps, at = 0, kind, x = 800, y = 780, size = 66, showVi = true }) => {
  if (f < at) return null;
  const spec = MANGA_SFX[kind];
  const p = pop(f, at, fps, 300, 11);
  const wobble = kind === 'dokidoki'
    ? 1 + 0.08 * Math.abs(Math.sin((f - at) * 0.45))
    : kind === 'gaan' || kind === 'bikkuri'
      ? 1 + 0.04 * Math.sin((f - at) * 1.4) * Math.exp(-(f - at) / 14)
      : 1;
  const drift = kind === 'shiin' || kind === 'gakkari' ? Math.sin((f - at) * 0.12) * 8 : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y + drift,
        transform: `translate(-50%, -50%) rotate(${spec.rot}deg) scale(${interpolate(p, [0, 1], [2.1, 1]) * wobble})`,
        opacity: interpolate(p, [0, 0.25], [0, 1], CLAMP),
        pointerEvents: 'none',
        zIndex: 26,
        textAlign: 'center',
      }}
    >
      <div
        style={{
          backgroundColor: spec.bg,
          color: spec.fg,
          border: `6px solid ${INK}`,
          borderRadius: 22,
          padding: '4px 26px 2px',
          fontFamily: '"Noto Sans CJK JP", "Yu Gothic", sans-serif',
          fontWeight: 900,
          fontSize: size,
          lineHeight: 1.15,
          whiteSpace: 'nowrap',
          boxShadow: `8px 8px 0 ${INK}`,
        }}
      >
        {spec.jp}
      </div>
      {showVi && (
        <div
          style={{
            display: 'inline-block',
            marginTop: -10,
            backgroundColor: PAPER,
            color: INK,
            border: `4px solid ${INK}`,
            borderRadius: 999,
            padding: '1px 18px',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: Math.round(size * 0.42),
            whiteSpace: 'nowrap',
          }}
        >
          {spec.vi}
        </div>
      )}
    </div>
  );
};

// ───────── 19. PassportStamp: Japan passport ink stamp ("PASSPORT JAPAN · #04 · 迷惑 ✓") ─────────
export const PassportStamp: React.FC<{
  f: number;
  fps: number;
  at?: number;
  num: number;
  total?: number;
  jp: string;
  title?: string;
  latin?: boolean;
  x?: number;
  y?: number;
}> = ({ f, fps, at = 8, num, total = 100, jp, title = 'HỘ CHIẾU NHẬT', latin = false, x = 860, y = 415 }) => {
  if (f < at) return null;
  const p = pop(f, at, fps, 340, 12);
  const tag = `#${String(num).padStart(2, '0')}/${total}`;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(11deg) scale(${interpolate(p, [0, 1], [2.5, 1])})`,
        opacity: interpolate(p, [0, 0.25], [0, 0.94], CLAMP),
        pointerEvents: 'none',
        zIndex: 28,
      }}
    >
      <div
        style={{
          width: 210,
          height: 210,
          borderRadius: 999,
          border: `8px solid ${RED}`,
          backgroundColor: 'rgba(255,253,247,0.92)',
          boxShadow: `inset 0 0 0 5px rgba(214,40,40,0.28), 6px 6px 0 rgba(48,28,18,0.25)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: RED,
          textAlign: 'center',
          padding: 8,
          boxSizing: 'border-box',
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 20, letterSpacing: 1.2, lineHeight: 1 }}>{title}</div>
        <div style={{ width: 150, height: 3, backgroundColor: RED, margin: '6px 0' }} />
        <div style={{ fontFamily: latin ? FONT : '"Noto Serif CJK JP", "Yu Gothic", serif', fontWeight: 900, fontSize: Math.min(latin ? 38 : 54, Math.floor((latin ? 240 : 155) / Math.max(2, [...jp].length))), lineHeight: 1.1 }}>{jp}</div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, lineHeight: 1.1, marginTop: 4 }}>{tag} ✓</div>
      </div>
    </div>
  );
};

// ───────── 20. ImpactFrame: 3-frame high-contrast anime B&W/accent smash flash on big plot twists ─────────
export const ImpactFrame: React.FC<{
  f: number;
  at?: number;
  accent?: string;
  cx?: number;
  cy?: number;
}> = ({ f, at, accent = RED, cx = 540, cy = 880 }) => {
  if (at === undefined || f < at || f > at + 3) return null;
  const k = f - at;
  const bg = k === 0 ? '#FFFFFF' : k === 1 ? '#0B0B0F' : accent;
  const fg = k === 0 ? '#0B0B0F' : '#FFFFFF';
  return (
    <AbsoluteFill style={{ backgroundColor: bg, opacity: k === 3 ? 0.45 : 0.92, pointerEvents: 'none', zIndex: 40 }}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        {Array.from({ length: 28 }, (_, i) => {
          const a = (i / 28) * Math.PI * 2 + k * 0.14;
          const r0 = 120 + seed(i, k + 1) * 180;
          const r1 = 1400;
          const w = 10 + seed(i, k + 5) * 26;
          const dx = Math.cos(a), dy = Math.sin(a);
          const px = -dy * w, py = dx * w;
          return <polygon key={i} points={`${cx + dx * r0},${cy + dy * r0} ${cx + dx * r1 + px},${cy + dy * r1 + py} ${cx + dx * r1 - px},${cy + dy * r1 - py}`} fill={fg} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ───────── 21. InkSplash: Japanese sumi-e ink splatter burst for calligraphy & dramatic reveals ─────────
export const InkSplash: React.FC<{
  f: number;
  fps: number;
  at?: number;
  cx?: number;
  cy?: number;
  color?: string;
  scale?: number;
}> = ({ f, fps, at = 0, cx = 540, cy = 620, color = INK, scale = 1 }) => {
  if (f < at) return null;
  const p = pop(f, at, fps, 280, 12);
  return (
    <svg
      width="700"
      height="700"
      viewBox="-350 -350 700 700"
      style={{
        position: 'absolute',
        left: cx - 350,
        top: cy - 350,
        pointerEvents: 'none',
        transform: `scale(${interpolate(p, [0, 1], [0.25, scale])})`,
        opacity: interpolate(p, [0, 0.3], [0, 0.9], CLAMP),
      }}
    >
      {Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2 + seed(i, 1) * 0.25;
        const dist = 110 + seed(i, 2) * 190;
        const r = 8 + seed(i, 3) * 24;
        return <circle key={i} cx={Math.cos(a) * dist} cy={Math.sin(a) * dist} r={r} fill={color} />;
      })}
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 + 0.12;
        const r1 = 150 + seed(i, 4) * 165;
        return <line key={`l${i}`} x1={Math.cos(a) * 40} y1={Math.sin(a) * 40} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1} stroke={color} strokeWidth={10 + seed(i, 5) * 14} strokeLinecap="round" />;
      })}
    </svg>
  );
};

// Re-export palette helpers for convenience when writing new sets
export { BLUE, FONT, GREEN, HAND, INK, ORANGE, PAPER, RED, YELLOW };
