import React from 'react';
import { continueRender, delayRender, interpolate, spring, staticFile } from 'remotion';
import { Tint } from './types';

export const INK = '#301C12';
export const PAPER = '#FFFDF7';
export const BLUE = '#1C3A8C';
export const YELLOW = '#FFD666';
export const ORANGE = '#D9480F';
export const GREEN = '#178A45';
export const RED = '#D62828';

export const FONT = '"Baloo 2", "Noto Sans CJK JP", "Yu Gothic UI", "Yu Gothic", "Noto Sans", sans-serif';
export const HAND = '"Mali", "Baloo 2", "Noto Sans CJK JP", "Yu Gothic UI", "Yu Gothic", sans-serif';
export const JP_SERIF = '"Noto Serif CJK JP", "Yu Mincho", "Yu Gothic", serif';
export const JP_SANS = '"Noto Sans CJK JP", "Yu Gothic", "Yu Gothic UI", "Meiryo", sans-serif';

/** Layout grid (1080×1920). TikTok UI covers: top ~150px, bottom ~330px, right rail ~130px from mid-screen down. */
export const L = {
  tagTop: 172,
  stageTop: 262,
  stageBottom: 850,
  stageLeft: 56,
  stageRight: 56,
  poSize: 640,
  poTop: 772,
  poLeft: 182,
  dialogTop: 1338,
  dialogBottom: 1590,
  dialogLeft: 56,
  dialogRight: 132,
};

export const TINTS: Record<Tint, { bg: string; dot: string; frame: string; text: string }> = {
  cream: { bg: '#FAF4E6', dot: 'rgba(96,68,46,0.14)', frame: INK, text: INK },
  peach: { bg: '#FBEBDD', dot: 'rgba(130,74,48,0.14)', frame: INK, text: INK },
  sage: { bg: '#EAF3E6', dot: 'rgba(54,96,66,0.14)', frame: INK, text: INK },
  midnight: { bg: '#1A2346', dot: 'rgba(255,234,185,0.12)', frame: 'rgba(255,232,180,0.4)', text: '#FFFDF7' },
  blue: { bg: '#17317B', dot: 'rgba(255,255,255,0.10)', frame: 'rgba(255,255,255,0.35)', text: '#FFFFFF' },
};

// ── fonts: bundled OFL files so every machine renders identically ──
let fontsReady: Promise<void> | null = null;
export const loadFonts = () => {
  if (fontsReady || typeof document === 'undefined') return;
  const handle = delayRender('fonts');
  const faces = [
    new FontFace('Baloo 2', `url(${staticFile('fonts/Baloo2.ttf')})`, { weight: '400 800' }),
    new FontFace('Mali', `url(${staticFile('fonts/Mali-Bold.ttf')})`, { weight: '700' }),
  ];
  fontsReady = Promise.all(faces.map((f) => f.load()))
    .then((loaded) => {
      loaded.forEach((f) => (document as any).fonts.add(f));
    })
    .catch((e) => console.error('font load failed', e))
    .then(() => continueRender(handle));
};

/** 0→1 spring that starts at frame `at`. Returns 0 before, undefined-safe. */
export const pop = (f: number, at: number | undefined, fps: number, stiff = 200, damp = 13) =>
  at === undefined || f < at ? 0 : spring({ frame: f - at, fps, config: { damping: damp, stiffness: stiff, mass: 0.6 } });

export const fade = (f: number, at: number | undefined, len = 6) =>
  at === undefined ? 0 : interpolate(f, [at, at + len], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

export const Card: React.FC<{
  bg?: string;
  style?: React.CSSProperties;
  shadow?: number;
  radius?: number;
  children: React.ReactNode;
}> = ({ bg = PAPER, style, shadow = 9, radius = 36, children }) => (
  <div
    style={{
      backgroundColor: bg,
      border: `5px solid ${INK}`,
      borderRadius: radius,
      boxShadow: `${shadow}px ${shadow}px 0 ${INK}`,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Pill: React.FC<{ bg?: string; color?: string; size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  bg = YELLOW,
  color = INK,
  size = 36,
  style,
  children,
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 12,
      backgroundColor: bg,
      color,
      border: `4px solid ${INK}`,
      boxShadow: `5px 5px 0 ${INK}`,
      borderRadius: 999,
      padding: '4px 30px 0',
      fontFamily: FONT,
      fontWeight: 800,
      fontSize: size,
      lineHeight: 1.5,
      letterSpacing: 0.5,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);

/** Small pulsing "native audio is playing" badge. */
export const Listening: React.FC<{ f: number; on: boolean; style?: React.CSSProperties }> = ({ f, on, style }) => {
  if (!on) return null;
  const pulse = 1 + 0.12 * Math.sin(f * 0.7);
  return (
    <div
      style={{
        position: 'absolute',
        width: 84,
        height: 84,
        borderRadius: 999,
        backgroundColor: YELLOW,
        border: `5px solid ${INK}`,
        boxShadow: `5px 5px 0 ${INK}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${pulse}) rotate(8deg)`,
        ...style,
      }}
    >
      <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 5 6 9H3v6h3l5 4z" fill={INK} />
        <path d="M15.5 8.5a5 5 0 0 1 0 7" />
        <path d="M18.5 5.5a9 9 0 0 1 0 13" />
      </svg>
    </div>
  );
};
