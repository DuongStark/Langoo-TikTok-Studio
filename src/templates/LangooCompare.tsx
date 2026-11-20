import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CompareSpec } from '../types';
import { BgMedia } from '../components/BgMedia';
import { PoMascot } from '../components/PoMascot';
import { KineticCaption } from '../components/KineticCaption';
import { StealthOutro } from '../components/StealthOutro';

export const LangooCompare: React.FC<{ compare: CompareSpec }> = ({ compare }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const switchFrame = Math.round(compare.switchToRightSec * fps);
  const ctaFromFrame = Math.round(compare.ctaStartSec * fps);
  const rightDurFrames = Math.max(1, ctaFromFrame - switchFrame);
  const ctaDurFrames = Math.max(1, durationInFrames - ctaFromFrame);

  const progressPct = Math.min(100, (frame / Math.max(1, durationInFrames)) * 100);

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A0F1A' }}>
      {compare.masterAudioSrc && <Audio src={staticFile(compare.masterAudioSrc)} />}

      {/* SCENE 1: TEXTBOOK / TRAP WARNING (Frame 0 visible!) */}
      <Sequence from={0} durationInFrames={switchFrame}>
        <TrapScene compare={compare} durationFrames={switchFrame} />
      </Sequence>

      {/* SCENE 2: SPLIT COMPARISON — REAL JAPANESE */}
      <Sequence from={switchFrame} durationInFrames={rightDurFrames}>
        <RealJapaneseScene compare={compare} durationFrames={rightDurFrames} />
      </Sequence>

      {/* SCENE 3: STEALTH CTA */}
      <Sequence from={ctaFromFrame} durationInFrames={ctaDurFrames}>
        <BgMedia bgType="motion_canvas" canvasTheme="langoo_blue" durationFrames={ctaDurFrames} />
        <StealthOutro
          scene={{
            id: 'compare_cta',
            kind: 'stealth_cta',
            startSec: compare.ctaStartSec,
            endSec: compare.totalDurationSec,
            bgType: 'motion_canvas',
            canvasTheme: 'langoo_blue',
            kanji: compare.rightJp,
            meaning: compare.rightMeaning,
            ctaUrl: compare.ctaUrl ?? 'langoo.org',
            ctaSub: compare.ctaSub ?? 'Học tiếng Nhật tự nhiên • Flashcard SRS • Miễn phí',
            po: {
              emotion: '08_cta_logo_outro',
              position: 'bottom-left',
              size: 400,
            },
          }}
        />
        <PoMascot
          po={{
            emotion: '08_cta_logo_outro',
            position: 'bottom-left',
            size: 400,
            bubble: compare.poCtaBubble ?? ['Lưu cụm này', 'vô Langoo nha!'],
            bubbleDelaySec: 0.4,
          }}
        />
      </Sequence>

      <KineticCaption captions={compare.captions} />

      {/* Top progress bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 8,
          backgroundColor: 'rgba(20, 28, 44, 0.7)',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progressPct}%`,
            backgroundColor: '#FFD666',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

const TrapScene: React.FC<{ compare: CompareSpec; durationFrames: number }> = ({
  compare,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const stampPop = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 11, stiffness: 240, mass: 0.65 },
  });

  return (
    <AbsoluteFill>
      <BgMedia bgType="motion_canvas" canvasTheme="peach_sunset" durationFrames={durationFrames} />

      {/* Top Warning Pill — visible immediately at Frame 0 */}
      <div
        style={{
          position: 'absolute',
          top: 210,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            backgroundColor: '#DC2626',
            border: '3px solid #FFFFFF',
            borderRadius: 999,
            padding: '12px 42px',
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 900,
            fontSize: 33,
            color: '#FFFFFF',
            boxShadow: '0 12px 28px rgba(220, 38, 38, 0.34)',
          }}
        >
          ⚠ {compare.hookBadge}
        </div>
      </div>

      {/* Big Red Trap Card */}
      <div
        style={{
          position: 'absolute',
          top: 345,
          left: 66,
          right: 66,
          backgroundColor: '#FFF5F5',
          border: '4px solid #EF4444',
          borderRadius: 38,
          padding: '38px 36px 46px',
          boxShadow: '0 24px 52px rgba(185, 28, 28, 0.20)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            backgroundColor: '#FEE2E2',
            border: '2px solid #F87171',
            borderRadius: 999,
            padding: '8px 30px',
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 900,
            fontSize: 28,
            color: '#B91C1C',
          }}
        >
          ✕ {compare.wrongLabel}
        </div>

        <div
          style={{
            marginTop: 28,
            fontFamily: '"Noto Serif CJK JP", serif',
            fontWeight: 700,
            fontSize: compare.wrongJp.length > 5 ? 86 : 112,
            color: '#1E293B',
            lineHeight: 1.15,
            textAlign: 'center',
          }}
        >
          {compare.wrongJp}
        </div>

        <div
          style={{
            marginTop: 12,
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 800,
            fontSize: 36,
            letterSpacing: 4,
            color: '#DC2626',
          }}
        >
          {compare.wrongRomaji.toUpperCase()}
        </div>

        <div
          style={{
            marginTop: 28,
            backgroundColor: '#1E293B',
            borderRadius: 24,
            padding: '22px 32px',
            width: '100%',
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 800,
            fontSize: 36,
            lineHeight: 1.35,
            color: '#FFE4E6',
            textAlign: 'center',
          }}
        >
          {compare.wrongWarning}
        </div>

        {/* Slammed Red X Stamp */}
        <div
          style={{
            position: 'absolute',
            top: -28,
            right: -14,
            width: 96,
            height: 96,
            borderRadius: '50%',
            backgroundColor: '#DC2626',
            border: '5px solid #FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 900,
            fontSize: 56,
            color: '#FFFFFF',
            boxShadow: '0 10px 24px rgba(220, 38, 38, 0.4)',
            transform: `scale(${interpolate(stampPop, [0, 1], [2.0, 1])}) rotate(-10deg)`,
            opacity: interpolate(stampPop, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
          }}
        >
          ✕
        </div>
      </div>

      <PoMascot
        po={{
          emotion: '03_wake_up_hook',
          position: 'bottom-left',
          size: 425,
          bubble: compare.poWrongBubble ?? ['Ơ chia tay', 'luôn hả?!'],
          bubbleDelaySec: 0.7,
        }}
      />
    </AbsoluteFill>
  );
};

const RealJapaneseScene: React.FC<{ compare: CompareSpec; durationFrames: number }> = ({
  compare,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardPop = spring({
    frame,
    fps,
    config: { damping: 13, stiffness: 170, mass: 0.75 },
  });

  return (
    <AbsoluteFill>
      <BgMedia bgType="motion_canvas" canvasTheme="sage_matcha" durationFrames={durationFrames} />

      {/* Top Dimmed Compact "Don't Say" Reminder */}
      <div
        style={{
          position: 'absolute',
          top: 205,
          left: 72,
          right: 72,
          backgroundColor: 'rgba(255, 241, 242, 0.85)',
          border: '2.5px solid rgba(239, 68, 68, 0.45)',
          borderRadius: 26,
          padding: '18px 30px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: 0.72,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              backgroundColor: '#EF4444',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: '"Noto Sans", sans-serif',
              fontWeight: 900,
              fontSize: 28,
            }}
          >
            ✕
          </div>
          <div>
            <div
              style={{
                fontFamily: '"Noto Serif CJK JP", serif',
                fontWeight: 700,
                fontSize: 42,
                color: '#7F1D1D',
                textDecoration: 'line-through',
              }}
            >
              {compare.wrongJp}
            </div>
          </div>
        </div>
        <div
          style={{
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 800,
            fontSize: 26,
            color: '#B91C1C',
          }}
        >
          Hạn chế dùng
        </div>
      </div>

      {/* Main Vibrant Green "Real Japanese" Card */}
      <div
        style={{
          position: 'absolute',
          top: 345,
          left: 64,
          right: 64,
          background: 'linear-gradient(145deg, #14532D 0%, #166534 55%, #15803D 100%)',
          border: '4px solid #86EFAC',
          borderRadius: 40,
          padding: '38px 36px 44px',
          boxShadow: '0 26px 56px rgba(21, 128, 61, 0.34)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: `translateY(${interpolate(cardPop, [0, 1], [65, 0])}px) scale(${interpolate(cardPop, [0, 1], [0.9, 1])})`,
          opacity: interpolate(cardPop, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        <div
          style={{
            backgroundColor: '#DCFCE7',
            borderRadius: 999,
            padding: '8px 34px',
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 900,
            fontSize: 28,
            color: '#15803D',
          }}
        >
          ✓ {compare.rightLabel}
        </div>

        <div
          style={{
            marginTop: 28,
            fontFamily: '"Noto Serif CJK JP", serif',
            fontWeight: 700,
            fontSize: compare.rightJp.length > 8 ? 68 : 94,
            color: '#FFFFFF',
            textAlign: 'center',
            lineHeight: 1.18,
            textShadow: '0 4px 20px rgba(0,0,0,0.3)',
          }}
        >
          {compare.rightJp}
        </div>

        <div
          style={{
            marginTop: 18,
            padding: '10px 34px',
            borderRadius: 999,
            backgroundColor: 'rgba(255, 255, 255, 0.16)',
            border: '2px solid rgba(187, 247, 208, 0.7)',
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 800,
            fontSize: 32,
            letterSpacing: 3,
            color: '#FEF08A',
            textAlign: 'center',
          }}
        >
          {compare.rightRomaji.toUpperCase()}
        </div>

        <div
          style={{
            marginTop: 28,
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 900,
            fontSize: 46,
            color: '#FFFFFF',
            textAlign: 'center',
          }}
        >
          “{compare.rightMeaning}”
        </div>

        {compare.rightSub && (
          <div
            style={{
              marginTop: 10,
              fontFamily: '"Noto Sans", sans-serif',
              fontWeight: 600,
              fontSize: 30,
              color: '#DCFCE7',
              textAlign: 'center',
            }}
          >
            {compare.rightSub}
          </div>
        )}
      </div>

      <PoMascot
        po={{
          emotion: '06_eureka_excited',
          position: 'bottom-left',
          size: 420,
          bubble: compare.poRightBubble ?? ['Nói vầy mới', 'chuẩn Nhật nha!'],
          bubbleDelaySec: 0.5,
        }}
      />
    </AbsoluteFill>
  );
};
