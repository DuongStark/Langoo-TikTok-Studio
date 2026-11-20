import React from 'react';
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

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
  appearAtSec = 0.25,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const appearFrame = Math.round(appearAtSec * fps);
  const flipFrame = Math.round(flipAtSec * fps);

  if (frame < appearFrame) return null;

  const enter = spring({
    frame: frame - appearFrame,
    fps,
    config: { damping: 14, stiffness: 150, mass: 0.8 },
  });

  const flipSpring =
    frame >= flipFrame
      ? spring({
          frame: frame - flipFrame,
          fps,
          config: { damping: 15, stiffness: 110, mass: 0.9 },
        })
      : 0;

  const rotateY = interpolate(flipSpring, [0, 1], [0, 180]);
  const enterScale = interpolate(enter, [0, 1], [0.78, 1]);
  const enterY = interpolate(enter, [0, 1], [60, 0]);

  const cardFaceStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    borderRadius: 38,
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '36px 44px',
    boxShadow: '0 26px 60px rgba(0, 0, 0, 0.48)',
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: 78,
        right: 78,
        top: 410,
        height: 560,
        perspective: 1400,
        transform: `translateY(${enterY}px) scale(${enterScale})`,
        opacity: interpolate(enter, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' }),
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
        {/* FRONT FACE: Kanji + Furigana + Romaji */}
        <div
          style={{
            ...cardFaceStyle,
            background: 'linear-gradient(145deg, rgba(18,28,52,0.94) 0%, rgba(12,18,34,0.96) 100%)',
            border: '3px solid rgba(255, 218, 120, 0.72)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 26,
              left: 32,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              opacity: 0.9,
            }}
          >
            <Img
              src={staticFile('brand/langoo_logo.png')}
              style={{ width: 38, height: 38, borderRadius: 10 }}
            />
            <span
              style={{
                fontFamily: '"Noto Sans", sans-serif',
                fontWeight: 700,
                fontSize: 24,
                color: '#A9C7FF',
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
              fontSize: 42,
              color: '#FFD666',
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
              fontSize: kanji.length <= 3 ? 154 : 118,
              color: '#FFFFFF',
              textShadow: '0 0 36px rgba(255, 214, 102, 0.45)',
              lineHeight: 1.12,
            }}
          >
            {kanji}
          </div>
          <div
            style={{
              marginTop: 28,
              padding: '10px 36px',
              borderRadius: 999,
              border: '2px solid rgba(255, 214, 102, 0.75)',
              backgroundColor: 'rgba(255, 214, 102, 0.14)',
              fontFamily: '"Noto Sans", sans-serif',
              fontWeight: 800,
              fontSize: 34,
              letterSpacing: 5,
              color: '#FFF0C2',
            }}
          >
            {romaji.toUpperCase()}
          </div>
        </div>

        {/* BACK FACE: Vietnamese Meaning + Saved Badge */}
        <div
          style={{
            ...cardFaceStyle,
            transform: 'rotateY(180deg)',
            background: 'linear-gradient(145deg, #1E409C 0%, #10245E 100%)',
            border: '3px solid rgba(155, 198, 255, 0.85)',
          }}
        >
          <div
            style={{
              fontFamily: '"Noto Serif CJK JP", serif',
              fontWeight: 700,
              fontSize: 56,
              color: '#FFD666',
              marginBottom: 18,
            }}
          >
            {kanji} ({romaji})
          </div>
          <div
            style={{
              fontFamily: '"Noto Sans", sans-serif',
              fontWeight: 800,
              fontSize: 50,
              color: '#FFFFFF',
              textAlign: 'center',
              lineHeight: 1.28,
            }}
          >
            “{meaning}”
          </div>
          {meaningSub && (
            <div
              style={{
                marginTop: 18,
                fontFamily: '"Noto Sans", sans-serif',
                fontWeight: 500,
                fontSize: 32,
                color: '#CFE0FF',
                textAlign: 'center',
              }}
            >
              {meaningSub}
            </div>
          )}
          <div
            style={{
              marginTop: 34,
              padding: '10px 28px',
              borderRadius: 999,
              backgroundColor: 'rgba(67, 217, 138, 0.2)',
              border: '2px solid #5EE8A2',
              fontFamily: '"Noto Sans", sans-serif',
              fontWeight: 700,
              fontSize: 26,
              color: '#A7F9CE',
            }}
          >
            ✓ Đã lưu ôn tập SRS trên langoo.org
          </div>
        </div>
      </div>
    </div>
  );
};
