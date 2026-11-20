import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptionBeat } from '../types';

interface KineticCaptionProps {
  captions?: CaptionBeat[];
}

export const KineticCaption: React.FC<KineticCaptionProps> = ({ captions }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nowSec = frame / fps;

  if (!captions || captions.length === 0) return null;

  const active = captions.find((c) => nowSec >= c.startSec && nowSec < c.endSec);
  if (!active) return null;

  const localFrame = Math.max(0, frame - Math.round(active.startSec * fps));
  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 240, mass: 0.5 },
  });

  const renderText = () => {
    if (!active.highlight) {
      return active.text;
    }
    const idx = active.text.toLowerCase().indexOf(active.highlight.toLowerCase());
    if (idx === -1) return active.text;
    const before = active.text.slice(0, idx);
    const match = active.text.slice(idx, idx + active.highlight.length);
    const after = active.text.slice(idx + active.highlight.length);
    return (
      <>
        {before}
        <span style={{ color: '#FFD666' }}>{match}</span>
        {after}
      </>
    );
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 120, // leave right TikTok action bar clear
        bottom: 315, // cleanly below Pô and strictly above TikTok bottom UI bar
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(10, 14, 24, 0.84)',
          border: '2px solid rgba(255, 255, 255, 0.18)',
          borderRadius: 20,
          padding: '12px 28px',
          fontFamily: '"Noto Sans", sans-serif',
          fontWeight: 800,
          fontSize: 38,
          lineHeight: 1.25,
          color: '#FFFFFF',
          textAlign: 'center',
          textShadow: '0 3px 10px rgba(0,0,0,0.65)',
          transform: `scale(${interpolate(pop, [0, 1], [0.9, 1])})`,
          opacity: interpolate(pop, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        {renderText()}
      </div>
    </div>
  );
};
