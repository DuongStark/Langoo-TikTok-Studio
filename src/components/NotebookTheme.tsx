import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CaptionBeat, PoEmotion } from '../types';
import poFramesManifest from '../poFramesManifest.json';

export const INK = '#301C12';
export const PAPER_CREAM = '#FAF4E6';
export const PAPER_PEACH = '#FBF0E4';
export const PAPER_SAGE = '#EFF5EC';
export const CARD_PAPER = '#FFFDF7';
export const LANGOO_BLUE = '#1C3A8C';
export const SOURCE_FPS = 24;
export const TRANSITION_FRAMES = 10; // crisp 10-frame paper sheet slide (0.33s @ 30fps)

export type PaperTint = 'cream' | 'peach' | 'sage' | 'midnight';

const TINT_COLORS: Record<PaperTint, { bg: string; dot: string; rule: string; border: string }> = {
  cream: {
    bg: PAPER_CREAM,
    dot: 'rgba(96, 68, 46, 0.14)',
    rule: 'rgba(205, 118, 92, 0.22)',
    border: INK,
  },
  peach: {
    bg: PAPER_PEACH,
    dot: 'rgba(130, 74, 48, 0.13)',
    rule: 'rgba(215, 108, 88, 0.25)',
    border: INK,
  },
  sage: {
    bg: PAPER_SAGE,
    dot: 'rgba(54, 96, 66, 0.13)',
    rule: 'rgba(64, 130, 86, 0.22)',
    border: INK,
  },
  midnight: {
    bg: '#1A2346',
    dot: 'rgba(255, 234, 185, 0.11)',
    rule: 'rgba(255, 214, 102, 0.20)',
    border: 'rgba(255, 232, 180, 0.35)',
  },
};

/**
 * Calm illustrated notebook paper backdrop — zero floating clutter.
 */
export const NotebookPaperBg: React.FC<{ tint?: PaperTint }> = ({ tint = 'cream' }) => {
  const th = TINT_COLORS[tint];
  return (
    <AbsoluteFill style={{ backgroundColor: th.bg }}>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${th.dot} 2.2px, transparent 2.2px)`,
          backgroundSize: '38px 38px',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 152,
          left: 26,
          right: 26,
          height: 2,
          backgroundColor: th.rule,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 22,
          borderRadius: 34,
          border: `3.5px solid ${th.border}`,
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * Rock-steady minimal caption bar — centered symmetrically (maxWidth: 820px leaves 130px clear on BOTH sides for TikTok/Reels/Shorts).
 */
export const SteadyCaption: React.FC<{ captions?: CaptionBeat[] }> = ({ captions }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nowSec = frame / fps;
  if (!captions || captions.length === 0) return null;

  const active = captions.find((c) => nowSec >= c.startSec && nowSec < c.endSec);
  if (!active) return null;

  const renderText = () => {
    if (!active.highlight) return active.text;
    const idx = active.text.toLowerCase().indexOf(active.highlight.toLowerCase());
    if (idx === -1) return active.text;
    return (
      <>
        {active.text.slice(0, idx)}
        <span style={{ color: '#FFD666' }}>{active.text.slice(idx, idx + active.highlight.length)}</span>
        {active.text.slice(idx + active.highlight.length)}
      </>
    );
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: 130,
        right: 130, // symmetric 130px margin: centered AND clears right-hand TikTok/Reels/Shorts buttons!
        bottom: 335, // clears bottom UI bar across TikTok/Reels/Shorts
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 30,
      }}
    >
      <div
        style={{
          maxWidth: 820,
          backgroundColor: 'rgba(35, 23, 16, 0.92)',
          border: `3px solid ${INK}`,
          borderRadius: 20,
          padding: '12px 26px',
          fontFamily: '"Noto Sans", sans-serif',
          fontWeight: 800,
          fontSize: 36,
          lineHeight: 1.26,
          color: '#FFFDF7',
          textAlign: 'center',
        }}
      >
        {renderText()}
      </div>
    </div>
  );
};

/**
 * Zero-flicker Mèo Pô WebP sprite integrated physically into the illustrated page.
 */
export const PoNotebookSprite: React.FC<{
  emotion: PoEmotion;
  left: number;
  top: number;
  size: number;
  beatPopFrame?: number;
}> = ({ emotion, left, top, size, beatPopFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const totalSrcFrames = (poFramesManifest as Record<string, number>)[emotion] ?? 94;
  const rawIdx = Math.floor((frame / fps) * SOURCE_FPS);
  const period = Math.max(1, 2 * totalSrcFrames - 2);
  const m = rawIdx % period;
  const zeroBased = m < totalSrcFrames ? m : period - m;
  const frameNum = String(zeroBased + 1).padStart(4, '0');
  const imgSrc = staticFile(`po_frames/${emotion}/f_${frameNum}.webp`);

  let scale = 1;
  if (beatPopFrame !== undefined && frame >= beatPopFrame) {
    const p = spring({
      frame: frame - beatPopFrame,
      fps,
      config: { damping: 12, stiffness: 220, mass: 0.6 },
    });
    scale = interpolate(p, [0, 0.5, 1], [0.92, 1.05, 1.0]);
  }

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width: size,
        height: size,
        transform: `scale(${scale})`,
        transformOrigin: 'center bottom',
        pointerEvents: 'none',
        zIndex: 15,
      }}
    >
      <Img src={imgSrc} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
    </div>
  );
};

/**
 * Hand-drawn ink speech bubble with triangular tail pointing directly at Pô.
 */
export const NotebookSpeechBubble: React.FC<{
  lines: string[];
  left: number;
  top: number;
  appearAtFrame: number;
}> = ({ lines, left, top, appearAtFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < appearAtFrame) return null;

  const pop = spring({
    frame: frame - appearAtFrame,
    fps,
    config: { damping: 13, stiffness: 210, mass: 0.6 },
  });

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        maxWidth: 445,
        backgroundColor: CARD_PAPER,
        border: `4px solid ${INK}`,
        borderRadius: 28,
        padding: '20px 28px',
        boxShadow: `6px 6px 0 ${INK}`,
        transform: `scale(${interpolate(pop, [0, 1], [0.72, 1])})`,
        transformOrigin: 'left center',
        opacity: interpolate(pop, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' }),
        zIndex: 16,
      }}
    >
      <svg
        width="30"
        height="34"
        viewBox="0 0 30 34"
        style={{ position: 'absolute', left: -27, top: '42%' }}
      >
        <polygon points="30,4 2,17 30,30" fill={CARD_PAPER} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <rect x="26" y="6" width="6" height="22" fill={CARD_PAPER} />
      </svg>
      {lines.map((line, i) => (
        <div
          key={i}
          style={{
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 800,
            fontSize: 33,
            lineHeight: 1.32,
            color: INK,
            textAlign: 'center',
          }}
        >
          {line}
        </div>
      ))}
    </div>
  );
};

/**
 * Reusable 10-frame flat paper sheet slide transition wrapper (0-frame black gap guarantee!).
 */
export const PaperSheetSlide: React.FC<{
  slideStartFrame: number;
  children: React.ReactNode;
}> = ({ slideStartFrame, children }) => {
  const frame = useCurrentFrame();
  const p =
    frame >= slideStartFrame
      ? interpolate(frame, [slideStartFrame, slideStartFrame + TRANSITION_FRAMES], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.inOut(Easing.cubic),
        })
      : 0;
  const tx = interpolate(p, [0, 1], [0, -1180]);
  const rot = interpolate(p, [0, 1], [0, -2.5]);

  return (
    <AbsoluteFill
      style={{
        transform: `translateX(${tx}px) rotate(${rot}deg)`,
        transformOrigin: 'left top',
        boxShadow: p > 0 ? '24px 0 48px rgba(0,0,0,0.45)' : 'none',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/**
 * Shared Langoo Brand Outro with Notebook Saved-Word Card & Pô.
 */
export const NotebookStealthOutro: React.FC<{
  kanji?: string;
  furigana?: string;
  meaning?: string;
  ctaUrl?: string;
  ctaSub?: string;
  poBubble?: string[];
}> = ({ kanji, furigana, meaning, ctaUrl, ctaSub, poBubble }) => {
  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle at 50% 22%, #244AA8 0%, #17317B 55%, #0F2157 100%)',
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.09) 2.2px, transparent 2.2px)',
          backgroundSize: '38px 38px',
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: 205,
          left: 0,
          right: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 20,
        }}
      >
        <div
          style={{
            backgroundColor: CARD_PAPER,
            border: `3.5px solid ${INK}`,
            boxShadow: `5px 5px 0 ${INK}`,
            borderRadius: 24,
            padding: 8,
            display: 'flex',
          }}
        >
          <Img src={staticFile('brand/langoo_logo.png')} style={{ width: 82, height: 82, borderRadius: 16 }} />
        </div>
        <span
          style={{
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 900,
            fontSize: 74,
            color: '#FFFFFF',
            letterSpacing: -1,
          }}
        >
          Langoo
        </span>
      </div>

      {kanji && (
        <div
          style={{
            position: 'absolute',
            top: 350,
            left: 68,
            right: 68,
            backgroundColor: CARD_PAPER,
            border: `4px solid ${INK}`,
            borderRadius: 34,
            padding: '32px 36px 40px',
            boxShadow: `8px 8px 0 ${INK}`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              backgroundColor: '#DCFCE7',
              border: `2.5px solid ${INK}`,
              borderRadius: 999,
              padding: '6px 26px',
              fontFamily: '"Noto Sans", sans-serif',
              fontWeight: 900,
              fontSize: 25,
              color: '#15803D',
            }}
          >
            ✓ ĐÃ LƯU VÀO SỔ TỪ MIỄN PHÍ
          </div>

          {furigana && (
            <div
              style={{
                marginTop: 16,
                fontFamily: '"Noto Sans CJK JP", sans-serif',
                fontWeight: 700,
                fontSize: 34,
                color: LANGOO_BLUE,
                letterSpacing: 6,
              }}
            >
              {furigana}
            </div>
          )}

          <div
            style={{
              marginTop: furigana ? 4 : 18,
              fontFamily: '"Noto Serif CJK JP", serif',
              fontWeight: 700,
              fontSize: kanji.length > 8 ? 64 : 118,
              color: INK,
              lineHeight: 1.12,
              textAlign: 'center',
            }}
          >
            {kanji}
          </div>

          {meaning && (
            <div
              style={{
                marginTop: 10,
                fontFamily: '"Noto Sans", sans-serif',
                fontWeight: 800,
                fontSize: 38,
                color: '#15803D',
                textAlign: 'center',
              }}
            >
              {meaning}
            </div>
          )}
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          top: 845,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
        }}
      >
        <div
          style={{
            padding: '20px 68px',
            borderRadius: 999,
            backgroundColor: '#FFD666',
            border: `4px solid ${INK}`,
            boxShadow: `7px 7px 0 ${INK}`,
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 900,
            fontSize: 54,
            color: INK,
          }}
        >
          {ctaUrl ?? 'langoo.org'}
        </div>
        <div
          style={{
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 700,
            fontSize: 30,
            color: '#D7E6FF',
            textAlign: 'center',
          }}
        >
          {ctaSub ?? 'Tra từ Nhật–Việt • Flashcard SRS • Miễn phí 100%'}
        </div>
      </div>

      <PoNotebookSprite emotion="08_cta_logo_outro" left={42} top={1055} size={415} />
      <NotebookSpeechBubble
        lines={poBubble ?? ['Lưu kẻo mai', 'quên nha!']}
        left={462}
        top={1155}
        appearAtFrame={8}
      />
    </AbsoluteFill>
  );
};

/**
 * Post-Hook Series Title Bumper (1.6-2.5s) — reinforces channel series identity
 * and makes every episode cleanly groupable into TikTok Playlists.
 */
export const NotebookSeriesBumper: React.FC<{
  seriesName: string;
  subtitle?: string;
}> = ({ seriesName, subtitle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardPop = spring({
    frame,
    fps,
    config: { damping: 13, stiffness: 220, mass: 0.6 },
  });
  const scale = interpolate(cardPop, [0, 1], [0.84, 1]);
  const opacity = interpolate(cardPop, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ zIndex: 22 }}>
      <NotebookPaperBg tint="cream" />

      {/* Brand pill */}
      <div
        style={{
          position: 'absolute',
          top: 235,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            backgroundColor: CARD_PAPER,
            border: `3.5px solid ${INK}`,
            boxShadow: `5px 5px 0 ${INK}`,
            borderRadius: 999,
            padding: '10px 30px 10px 18px',
          }}
        >
          <Img src={staticFile('brand/langoo_logo.png')} style={{ width: 46, height: 46, borderRadius: 12 }} />
          <span
            style={{
              fontFamily: '"Noto Sans", sans-serif',
              fontWeight: 900,
              fontSize: 30,
              color: LANGOO_BLUE,
              letterSpacing: 1,
            }}
          >
            LANGOO × MÈO PÔ
          </span>
        </div>
      </div>

      {/* Main Illustrated Series Stamp Card */}
      <div
        style={{
          position: 'absolute',
          top: 390,
          left: 68,
          right: 68,
          backgroundColor: '#FFE388',
          border: `4.5px solid ${INK}`,
          boxShadow: `9px 9px 0 ${INK}`,
          borderRadius: 36,
          padding: '44px 36px 42px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 20,
          transform: `scale(${scale}) rotate(-1deg)`,
          opacity,
        }}
      >
        <div
          style={{
            backgroundColor: CARD_PAPER,
            border: `3px solid ${INK}`,
            borderRadius: 999,
            padding: '6px 28px',
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 900,
            fontSize: 26,
            color: '#B8501A',
            letterSpacing: 2.5,
          }}
        >
          CHUYÊN MỤC
        </div>

        <div
          style={{
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 900,
            fontSize: seriesName.length > 22 ? 56 : 66,
            lineHeight: 1.2,
            color: INK,
            textAlign: 'center',
          }}
        >
          {seriesName}
        </div>

        {subtitle && (
          <div
            style={{
              marginTop: 4,
              backgroundColor: LANGOO_BLUE,
              border: `3px solid ${INK}`,
              boxShadow: `4px 4px 0 ${INK}`,
              borderRadius: 999,
              padding: '10px 32px',
              fontFamily: '"Noto Sans", sans-serif',
              fontWeight: 800,
              fontSize: 30,
              color: '#FFFFFF',
              textAlign: 'center',
            }}
          >
            {subtitle}
          </div>
        )}
      </div>

      <PoNotebookSprite emotion="02_wave_hello" left={315} top={985} size={450} beatPopFrame={0} />
    </AbsoluteFill>
  );
};
