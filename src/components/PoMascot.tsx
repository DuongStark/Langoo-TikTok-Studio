import React from 'react';
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { PoPlacement } from '../types';
import poFramesManifest from '../poFramesManifest.json';

interface PoMascotProps {
  po: PoPlacement;
}

const SOURCE_FPS = 24;

export const PoMascot: React.FC<PoMascotProps> = ({ po }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const size = po.size ?? 440;
  // Elastic spring pop-in from bottom edge
  const pop = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 160, mass: 0.75 },
  });
  const translateY = interpolate(pop, [0, 1], [150, 0]);
  const scale = interpolate(pop, [0, 1], [0.84, 1]);
  const opacity = interpolate(frame, [0, 6], [0, 1], { extrapolateRight: 'clamp' });

  // Deterministic frame-accurate ping-pong lookup (ZERO VP9 alpha black-box flicker!)
  const totalSrcFrames =
    (poFramesManifest as Record<string, number>)[po.emotion] ?? 94;
  const rawIdx = Math.floor((frame / fps) * SOURCE_FPS);
  const period = Math.max(1, 2 * totalSrcFrames - 2);
  const m = rawIdx % period;
  const zeroBased = m < totalSrcFrames ? m : period - m;
  const frameNum = String(zeroBased + 1).padStart(4, '0');
  const imgSrc = staticFile(`po_frames/${po.emotion}/f_${frameNum}.webp`);

  const leftPos =
    po.position === 'bottom-left'
      ? 42
      : po.position === 'bottom-right'
        ? 1080 - size - 135 // respect TikTok right icon column
        : (1080 - size) / 2;

  const topPos = 1475 - size; // cleanly above captions & TikTok bottom safe zone

  const bubDelayFrames = Math.round((po.bubbleDelaySec ?? 0.6) * fps);
  const bubPop =
    po.bubble && frame >= bubDelayFrames
      ? spring({
          frame: frame - bubDelayFrames,
          fps,
          config: { damping: 13, stiffness: 190, mass: 0.65 },
        })
      : 0;

  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: leftPos,
          top: topPos,
          width: size,
          height: size,
          transform: `translateY(${translateY}px) scale(${scale})`,
          opacity,
          filter: 'drop-shadow(0px 14px 24px rgba(0, 0, 0, 0.34))',
          pointerEvents: 'none',
        }}
      >
        <Img
          src={imgSrc}
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        />
      </div>

      {po.bubble && po.bubble.length > 0 && bubPop > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: po.position === 'bottom-left' ? leftPos + size - 18 : 68,
            top: topPos + 55,
            maxWidth: 460,
            backgroundColor: '#FFFDF5',
            border: '4px solid #301C12',
            borderRadius: 28,
            padding: '20px 28px',
            boxShadow: '0 12px 28px rgba(0,0,0,0.30)',
            transform: `scale(${interpolate(bubPop, [0, 1], [0.6, 1])})`,
            transformOrigin: po.position === 'bottom-left' ? 'left center' : 'right center',
            opacity: interpolate(bubPop, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
          }}
        >
          {po.bubble.map((line, idx) => (
            <div
              key={idx}
              style={{
                fontFamily: '"Noto Sans", sans-serif',
                fontWeight: 800,
                fontSize: 33,
                lineHeight: 1.32,
                color: '#261710',
                textAlign: 'center',
              }}
            >
              {line}
            </div>
          ))}
        </div>
      )}
    </>
  );
};
