// "Ví của Pô" — the running yen balance of the series po-va-3000-yen (one number across six episodes).
import React from 'react';
import { interpolate } from 'remotion';
import { FONT, INK, PAPER, RED, pop } from './ui';

export const yen = (n: number) => '¥' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/** Small wallet tag. `at` = frame it pops in; `hit` = frame it shakes (money just left). */
export const WalletTag: React.FC<{ value: number; f: number; fps: number; at?: number; hit?: number; style?: React.CSSProperties; size?: number }> = ({
  value,
  f,
  fps,
  at = 0,
  hit,
  style,
  size = 40,
}) => {
  const p = pop(f, at, fps, 220, 12);
  const sh = hit !== undefined && f >= hit ? Math.sin((f - hit) * 2.2) * 9 * Math.exp(-(f - hit) / 6) : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: 56,
        top: 172,
        zIndex: 30,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '6px 22px 2px 16px',
        background: PAPER,
        border: `5px solid ${INK}`,
        borderRadius: 18,
        boxShadow: `0 7px 0 ${INK}`,
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: size,
        color: INK,
        opacity: p > 0 ? 1 : 0,
        transform: `translateX(${sh}px) scale(${interpolate(p, [0, 1], [0.6, 1])}) rotate(-2deg)`,
        ...style,
      }}
    >
      <span style={{ fontSize: size * 0.62, background: INK, color: PAPER, borderRadius: 10, padding: '4px 10px 0' }}>VÍ PÔ</span>
      <span>{yen(value)}</span>
    </div>
  );
};

/** Odometer roll from one balance to the next, starting at frame `at`. */
export const WalletRoll: React.FC<{ from: number; to: number; f: number; fps: number; at: number; dur?: number; style?: React.CSSProperties; size?: number }> = ({
  from,
  to,
  f,
  fps,
  at,
  dur = 26,
  style,
  size = 52,
}) => {
  const t = interpolate(f, [at, at + dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const eased = 1 - Math.pow(1 - t, 3);
  const v = Math.round((from + (to - from) * eased) / 10) * 10;
  const done = f >= at + dur;
  return (
    <WalletTag
      value={done ? to : v}
      f={f}
      fps={fps}
      at={Math.max(0, at - 8)}
      hit={to < from ? at + dur : undefined}
      size={size}
      style={{ color: done && to < from ? RED : INK, ...style }}
    />
  );
};
