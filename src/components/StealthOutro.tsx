import React from 'react';
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { EpisodeScene } from '../types';

interface StealthOutroProps {
  scene: EpisodeScene;
}

export const StealthOutro: React.FC<StealthOutroProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 165, mass: 0.75 },
  });

  const pulse = 1 + 0.03 * Math.sin(frame * 0.25);

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      {/* Compact Brand Header */}
      <div
        style={{
          position: 'absolute',
          top: 230,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: `translateY(${interpolate(enter, [0, 1], [36, 0])}px)`,
          opacity: interpolate(enter, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <div
            style={{
              padding: 8,
              borderRadius: 28,
              backgroundColor: 'rgba(255,255,255,0.16)',
            }}
          >
            <Img
              src={staticFile('brand/langoo_logo.png')}
              style={{ width: 96, height: 96, borderRadius: 22 }}
            />
          </div>
          <span
            style={{
              fontFamily: '"Noto Sans", sans-serif',
              fontWeight: 900,
              fontSize: 78,
              color: '#FFFFFF',
              letterSpacing: -1,
            }}
          >
            Langoo
          </span>
        </div>

        {/* Mini Saved Word Card tied directly to the episode */}
        {scene.kanji && (
          <div
            style={{
              marginTop: 46,
              width: 840,
              background: 'rgba(12, 22, 52, 0.85)',
              border: '3px solid rgba(135, 186, 255, 0.72)',
              borderRadius: 34,
              padding: '32px 42px',
              boxShadow: '0 24px 50px rgba(0, 0, 0, 0.42)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                fontFamily: '"Noto Sans", sans-serif',
                fontWeight: 700,
                fontSize: 26,
                color: '#7CF2B6',
                marginBottom: 10,
              }}
            >
              ✓ ĐÃ THÊM VÀO SỔ TỪ MIỄN PHÍ
            </div>
            <div
              style={{
                fontFamily: '"Noto Serif CJK JP", serif',
                fontWeight: 700,
                fontSize: scene.kanji.length > 8 ? 58 : 82,
                color: '#FFD666',
                lineHeight: 1.15,
                textAlign: 'center',
              }}
            >
              {scene.kanji}
            </div>
            {scene.meaning && (
              <div
                style={{
                  marginTop: 10,
                  fontFamily: '"Noto Sans", sans-serif',
                  fontWeight: 700,
                  fontSize: 36,
                  color: '#FFFFFF',
                  textAlign: 'center',
                }}
              >
                {scene.meaning}
              </div>
            )}
          </div>
        )}

        {/* Punchy CTA Pill */}
        <div
          style={{
            marginTop: 52,
            padding: '22px 72px',
            borderRadius: 999,
            backgroundColor: '#FFD666',
            border: '4px solid #FFF4CC',
            boxShadow: '0 0 42px rgba(255, 214, 102, 0.45)',
            transform: `scale(${pulse})`,
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 900,
            fontSize: 56,
            color: '#0E1A42',
          }}
        >
          {scene.ctaUrl ?? 'langoo.org'}
        </div>

        <div
          style={{
            marginTop: 22,
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 700,
            fontSize: 32,
            color: '#C7DCFF',
            textAlign: 'center',
          }}
        >
          {scene.ctaSub ?? 'Tra từ Nhật–Việt • Flashcard SRS • Miễn phí 100%'}
        </div>
      </div>
    </div>
  );
};
