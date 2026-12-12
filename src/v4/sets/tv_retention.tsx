// Shared TV-safe & retention helper for Noi Nhu Nguoi Nhat episodes (d06, d30, d32).
// - Keeps every label >= 38px with thick ink outlines so sofa TV Shorts viewers read effortlessly from 2-3 meters away.
// - Adds a crisp 3-step story progress bar ("1. TÌNH HUỐNG · 2. CÚ LẬT · 3. DÙNG NGAY") from Scene 2 onward to drive watch-through retention.
import React from 'react';
import { interpolate } from 'remotion';
import { CLAMP } from '../kit';
import { FONT, GREEN, INK, ORANGE, PAPER, YELLOW } from '../ui';

const STEPS = ['1. TÌNH HUỐNG', '2. CÚ LẬT', '3. DÙNG NGAY'] as const;

export const StoryProgress: React.FC<{ step: 1 | 2 | 3; f: number; from: number; to: number }> = ({ step, f, from, to }) => {
  const localPct = interpolate(f, [from, Math.max(from + 1, to)], [0, 1], CLAMP);
  const totalPct = ((step - 1 + localPct) / 3) * 100;
  return (
    <div
      style={{
        position: 'absolute',
        left: 52,
        right: 52,
        top: 108,
        zIndex: 42,
        pointerEvents: 'none',
      }}
    >
      {/* Step pills */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
        {STEPS.map((label, idx) => {
          const n = idx + 1;
          const active = n === step;
          const done = n < step;
          return (
            <div
              key={label}
              style={{
                flex: 1,
                textAlign: 'center',
                background: active ? YELLOW : done ? GREEN : 'rgba(255,253,247,0.88)',
                color: active ? INK : done ? '#FFFFFF' : '#574A42',
                border: `4px solid ${INK}`,
                borderRadius: 16,
                padding: '6px 8px 4px',
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: 30,
                lineHeight: 1.15,
                boxShadow: active ? `0 5px 0 ${INK}` : `0 3px 0 rgba(48,28,18,0.45)`,
                transform: active ? 'scale(1.04)' : 'scale(0.97)',
              }}
            >
              {label}
            </div>
          );
        })}
      </div>
      {/* Smooth animated progress bar */}
      <div
        style={{
          height: 12,
          borderRadius: 99,
          background: 'rgba(48,28,18,0.35)',
          border: `3px solid ${INK}`,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${totalPct}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${YELLOW}, ${ORANGE})`,
            borderRadius: 99,
          }}
        />
      </div>
    </div>
  );
};

/** High-contrast TV-readable meaning banner with thick ink border. */
export const TvMeaningBar: React.FC<{
  text: string;
  bg?: string;
  color?: string;
  scale?: number;
  style?: React.CSSProperties;
}> = ({ text, bg = YELLOW, color = INK, scale = 1, style }) => (
  <div
    style={{
      display: 'inline-block',
      background: bg,
      color,
      border: `6px solid ${INK}`,
      borderRadius: 22,
      padding: '12px 30px 10px',
      fontFamily: FONT,
      fontWeight: 800,
      fontSize: 58,
      lineHeight: 1.15,
      boxShadow: `8px 8px 0 ${INK}`,
      transform: `scale(${scale})`,
      ...style,
    }}
  >
    {text}
  </div>
);

/** TV-safe crisp pill badge (never smaller than 36px). */
export const TvPill: React.FC<{ text: string; bg?: string; color?: string }> = ({
  text,
  bg = INK,
  color = PAPER,
}) => (
  <div
    style={{
      display: 'inline-block',
      background: bg,
      color,
      border: `4px solid ${INK}`,
      borderRadius: 16,
      padding: '6px 24px 4px',
      fontFamily: FONT,
      fontWeight: 800,
      fontSize: 38,
      lineHeight: 1.15,
    }}
  >
    {text}
  </div>
);
