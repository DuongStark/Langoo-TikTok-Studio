import React from 'react';
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CARD_PAPER, INK, LANGOO_BLUE } from './NotebookTheme';

interface LangooFlashcard3DProps {
  kanji: string;
  furigana: string;
  romaji: string;
  meaning: string;
  meaningSub?: string;
  flipAtSec: number;
  appearAtSec?: number;
}

export const LangooFlashcard3D: React.FC<LangooFlashcard3DProps> = ({
  kanji,
  furigana,
  romaji,
  meaning,
  meaningSub,
  flipAtSec,
  appearAtSec = 0.1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const appearFrame = Math.round(appearAtSec * fps);
  const flipFrame = Math.round(flipAtSec * fps);
  if (frame < appearFrame) return null;

  const enter = spring({
    frame: frame - appearFrame,
    fps,
    config: { damping: 15, stiffness: 170, mass: 0.75 },
  });

  const flipSpring =
    frame >= flipFrame
      ? spring({
          frame: frame - flipFrame,
          fps,
          config: { damping: 15, stiffness: 120, mass: 0.85 },
        })
      : 0;

  const rotateY = interpolate(flipSpring, [0, 1], [0, 180]);

  const cardFaceStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    borderRadius: 34,
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '32px 42px',
    border: `4px solid ${INK}`,
    boxShadow: `8px 8px 0 ${INK}`,
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: 68,
        right: 68,
        top: 385,
        height: 550,
        perspective: 1400,
        transform: `translateY(${interpolate(enter, [0, 1], [40, 0])}px)`,
        opacity: interpolate(enter, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
        zIndex: 8,
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          transformStyle: 'preserve-3d',
          transform: `rotateY(${rotateY}deg)`,
        }}
      >
        {/* FRONT FACE: Illustrated Notebook Flashcard */}
        <div style={{ ...cardFaceStyle, backgroundColor: CARD_PAPER }}>
          <div
            style={{
              position: 'absolute',
              top: 24,
              left: 30,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <Img src={staticFile('brand/langoo_logo.png')} style={{ width: 38, height: 38, borderRadius: 10 }} />
            <span
              style={{
                fontFamily: '"Noto Sans", sans-serif',
                fontWeight: 900,
                fontSize: 24,
                color: LANGOO_BLUE,
                letterSpacing: 1,
              }}
            >
              LANGOO FLASHCARD
            </span>
          </div>

          <div
            style={{
              fontFamily: '"Noto Sans CJK JP", sans-serif',
              fontWeight: 700,
              fontSize: 40,
              color: '#B8501A',
              letterSpacing: 8,
              marginBottom: 8,
              marginTop: 22,
            }}
          >
            {furigana}
          </div>
          <div
            style={{
              fontFamily: '"Noto Serif CJK JP", serif',
              fontWeight: 700,
              fontSize: kanji.length <= 3 ? 156 : 122,
              color: INK,
              lineHeight: 1.1,
            }}
          >
            {kanji}
          </div>
          <div
            style={{
              marginTop: 26,
              padding: '8px 34px',
              borderRadius: 999,
              border: `3px solid ${INK}`,
              backgroundColor: '#FFE388',
              fontFamily: '"Noto Sans", sans-serif',
              fontWeight: 900,
              fontSize: 32,
              letterSpacing: 4,
              color: INK,
            }}
          >
            {romaji.toUpperCase()}
          </div>
        </div>

        {/* BACK FACE: Langoo Blue Ink Card */}
        <div
          style={{
            ...cardFaceStyle,
            transform: 'rotateY(180deg)',
            backgroundColor: LANGOO_BLUE,
          }}
        >
          <div
            style={{
              fontFamily: '"Noto Serif CJK JP", serif',
              fontWeight: 700,
              fontSize: 54,
              color: '#FFD666',
              marginBottom: 16,
            }}
          >
            {kanji} ({romaji})
          </div>
          <div
            style={{
              fontFamily: '"Noto Sans", sans-serif',
              fontWeight: 900,
              fontSize: 50,
              color: '#FFFFFF',
              textAlign: 'center',
              lineHeight: 1.26,
            }}
          >
            “{meaning}”
          </div>
          {meaningSub && (
            <div
              style={{
                marginTop: 16,
                fontFamily: '"Noto Sans", sans-serif',
                fontWeight: 600,
                fontSize: 31,
                color: '#D7E6FF',
                textAlign: 'center',
              }}
            >
              {meaningSub}
            </div>
          )}
          <div
            style={{
              marginTop: 32,
              padding: '10px 28px',
              borderRadius: 999,
              backgroundColor: '#DCFCE7',
              border: `3px solid ${INK}`,
              fontFamily: '"Noto Sans", sans-serif',
              fontWeight: 900,
              fontSize: 25,
              color: '#15803D',
            }}
          >
            ✓ Đã lưu ôn tập SRS trên langoo.org
          </div>
        </div>
      </div>
    </div>
  );
};
