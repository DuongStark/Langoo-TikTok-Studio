import React from 'react';
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CanvasTheme } from '../types';

interface BgMediaProps {
  bgType: 'motion_canvas' | 'video' | 'image' | 'brand_gradient';
  canvasTheme?: CanvasTheme;
  bgSrc?: string;
  durationFrames: number;
  punchInAtSec?: number;
}

const THEMES: Record<
  CanvasTheme,
  {
    bg: string;
    dotColor: string;
    blob1: string;
    blob2: string;
    glyphColor: string;
    isLight: boolean;
  }
> = {
  midnight_snack: {
    bg: 'linear-gradient(165deg, #171F3F 0%, #24305E 52%, #141B36 100%)',
    dotColor: 'rgba(255, 232, 175, 0.10)',
    blob1: 'rgba(255, 200, 110, 0.16)',
    blob2: 'rgba(115, 165, 255, 0.18)',
    glyphColor: 'rgba(255, 235, 190, 0.08)',
    isLight: false,
  },
  peach_sunset: {
    bg: 'linear-gradient(165deg, #FFF5E8 0%, #FDE5CC 55%, #F9D9BC 100%)',
    dotColor: 'rgba(140, 82, 48, 0.11)',
    blob1: 'rgba(255, 178, 122, 0.34)',
    blob2: 'rgba(255, 214, 102, 0.28)',
    glyphColor: 'rgba(166, 94, 52, 0.09)',
    isLight: true,
  },
  warm_cream: {
    bg: 'linear-gradient(165deg, #FBF6EC 0%, #F4EBDA 55%, #EFE2CB 100%)',
    dotColor: 'rgba(108, 86, 62, 0.13)',
    blob1: 'rgba(255, 212, 128, 0.28)',
    blob2: 'rgba(126, 172, 238, 0.20)',
    glyphColor: 'rgba(120, 88, 56, 0.08)',
    isLight: true,
  },
  sage_matcha: {
    bg: 'linear-gradient(165deg, #F1F7EE 0%, #E2EFE0 55%, #D5E7D4 100%)',
    dotColor: 'rgba(58, 102, 72, 0.12)',
    blob1: 'rgba(136, 204, 152, 0.28)',
    blob2: 'rgba(255, 216, 130, 0.25)',
    glyphColor: 'rgba(52, 98, 68, 0.09)',
    isLight: true,
  },
  langoo_blue: {
    bg: 'radial-gradient(circle at 50% 24%, #2851B8 0%, #17317B 48%, #0A1538 100%)',
    dotColor: 'rgba(255, 255, 255, 0.09)',
    blob1: 'rgba(110, 175, 255, 0.22)',
    blob2: 'rgba(255, 214, 102, 0.14)',
    glyphColor: 'rgba(255, 255, 255, 0.07)',
    isLight: false,
  },
};

const FLOATING_GLYPHS = [
  { char: 'あ', x: 95, y: 260, size: 120, speed: 0.7 },
  { char: '口', x: 855, y: 340, size: 145, speed: 0.55 },
  { char: 'の', x: 145, y: 980, size: 115, speed: 0.85 },
  { char: '語', x: 830, y: 1120, size: 140, speed: 0.65 },
  { char: '日', x: 510, y: 1580, size: 130, speed: 0.75 },
  { char: '文', x: 180, y: 1620, size: 110, speed: 0.6 },
];

export const isLightTheme = (bgType: string, theme?: CanvasTheme): boolean => {
  if (bgType !== 'motion_canvas' || !theme) return false;
  return THEMES[theme]?.isLight ?? false;
};

export const BgMedia: React.FC<BgMediaProps> = ({
  bgType,
  canvasTheme = 'warm_cream',
  bgSrc,
  durationFrames,
  punchInAtSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (bgType === 'motion_canvas' || bgType === 'brand_gradient' || !bgSrc) {
    const themeKey: CanvasTheme = bgType === 'brand_gradient' ? 'langoo_blue' : canvasTheme;
    const th = THEMES[themeKey] ?? THEMES.warm_cream;
    const t = frame / fps;

    // Gentle organic motion of background pastel blobs
    const b1x = 180 + Math.sin(t * 0.9) * 45;
    const b1y = 260 + Math.cos(t * 0.7) * 35;
    const b2x = 840 + Math.cos(t * 0.8) * 50;
    const b2y = 1360 + Math.sin(t * 0.65) * 40;

    return (
      <AbsoluteFill style={{ background: th.bg, overflow: 'hidden' }}>
        {/* Soft animated ambient blobs */}
        <div
          style={{
            position: 'absolute',
            left: b1x - 280,
            top: b1y - 280,
            width: 560,
            height: 560,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${th.blob1} 0%, transparent 72%)`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: b2x - 320,
            top: b2y - 320,
            width: 640,
            height: 640,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${th.blob2} 0%, transparent 72%)`,
          }}
        />

        {/* Japanese stationery dot-grid pattern */}
        <AbsoluteFill
          style={{
            backgroundImage: `radial-gradient(${th.dotColor} 2.5px, transparent 2.5px)`,
            backgroundSize: '42px 42px',
          }}
        />

        {/* Subtle drifting Japanese kana/kanji watermarks */}
        {FLOATING_GLYPHS.map((g, i) => {
          const dy = -t * 28 * g.speed;
          const dx = Math.sin(t * 1.1 + i * 1.4) * 14;
          const rot = Math.sin(t * 0.6 + i) * 8;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: g.x + dx,
                top: g.y + dy,
                fontFamily: '"Noto Serif CJK JP", serif',
                fontWeight: 700,
                fontSize: g.size,
                color: th.glyphColor,
                transform: `rotate(${rot}deg)`,
                userSelect: 'none',
                pointerEvents: 'none',
              }}
            >
              {g.char}
            </div>
          );
        })}

        {/* Subtle framed editorial border */}
        <div
          style={{
            position: 'absolute',
            inset: 28,
            borderRadius: 42,
            border: th.isLight
              ? '2px solid rgba(90, 66, 44, 0.12)'
              : '2px solid rgba(255, 255, 255, 0.10)',
            pointerEvents: 'none',
          }}
        />
      </AbsoluteFill>
    );
  }

  // Real video B-roll or photo fallback
  const baseScale = interpolate(frame, [0, Math.max(1, durationFrames)], [1.02, 1.09], {
    extrapolateRight: 'clamp',
  });
  let punchScale = 0;
  if (punchInAtSec !== undefined) {
    const punchFrame = Math.round(punchInAtSec * fps);
    if (frame >= punchFrame) {
      punchScale =
        spring({
          frame: frame - punchFrame,
          fps,
          config: { damping: 16, stiffness: 180, mass: 0.7 },
        }) * 0.06;
    }
  }
  const totalScale = baseScale + punchScale;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: '#0A0F1A' }}>
      {bgType === 'video' ? (
        <OffthreadVideo
          src={staticFile(bgSrc)}
          muted
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${totalScale})`,
          }}
        />
      ) : (
        <Img
          src={staticFile(bgSrc)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${totalScale})`,
          }}
        />
      )}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(10,14,24,0.48) 0%, rgba(10,14,24,0.42) 45%, rgba(10,14,24,0.80) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
