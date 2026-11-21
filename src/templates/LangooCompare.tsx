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
import {
  CARD_PAPER,
  INK,
  NotebookPaperBg,
  NotebookSeriesBumper,
  NotebookSpeechBubble,
  NotebookStealthOutro,
  PaperSheetSlide,
  PoNotebookSprite,
  SteadyCaption,
  TRANSITION_FRAMES,
} from '../components/NotebookTheme';

const TrapNotebookScene: React.FC<{ compare: CompareSpec }> = ({ compare }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const stampPop = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 11, stiffness: 240, mass: 0.65 },
  });

  return (
    <AbsoluteFill>
      <NotebookPaperBg tint="peach" />

      <div style={{ position: 'absolute', top: 195, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <div
          style={{
            backgroundColor: '#DC2626',
            border: `3.5px solid ${INK}`,
            boxShadow: `5px 5px 0 ${INK}`,
            borderRadius: 999,
            padding: '10px 40px',
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 900,
            fontSize: 32,
            color: '#FFFFFF',
          }}
        >
          ⚠ {compare.hookBadge}
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 325,
          left: 64,
          right: 64,
          backgroundColor: '#FFF5F5',
          border: `4px solid ${INK}`,
          borderRadius: 34,
          padding: '36px 36px 44px',
          boxShadow: `8px 8px 0 ${INK}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          zIndex: 8,
        }}
      >
        <div
          style={{
            backgroundColor: '#FEE2E2',
            border: `2.5px solid ${INK}`,
            borderRadius: 999,
            padding: '6px 28px',
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 900,
            fontSize: 27,
            color: '#B91C1C',
          }}
        >
          ✕ {compare.wrongLabel}
        </div>

        <div
          style={{
            marginTop: 26,
            fontFamily: '"Noto Serif CJK JP", serif',
            fontWeight: 700,
            fontSize: compare.wrongJp.length > 5 ? 88 : 118,
            color: INK,
            lineHeight: 1.12,
            textAlign: 'center',
          }}
        >
          {compare.wrongJp}
        </div>

        <div
          style={{
            marginTop: 10,
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 900,
            fontSize: 34,
            letterSpacing: 4,
            color: '#DC2626',
          }}
        >
          {compare.wrongRomaji.toUpperCase()}
        </div>

        <div
          style={{
            marginTop: 26,
            backgroundColor: INK,
            borderRadius: 22,
            padding: '22px 30px',
            width: '100%',
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 800,
            fontSize: 35,
            lineHeight: 1.35,
            color: '#FFE4E6',
            textAlign: 'center',
          }}
        >
          {compare.wrongWarning}
        </div>

        <div
          style={{
            position: 'absolute',
            top: -28,
            right: -14,
            width: 96,
            height: 96,
            borderRadius: '50%',
            backgroundColor: '#DC2626',
            border: `4px solid ${INK}`,
            boxShadow: `4px 4px 0 ${INK}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 900,
            fontSize: 54,
            color: '#FFFFFF',
            transform: `scale(${interpolate(stampPop, [0, 1], [1.9, 1])}) rotate(-10deg)`,
            opacity: interpolate(stampPop, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
          }}
        >
          ✕
        </div>
      </div>

      <PoNotebookSprite emotion="03_wake_up_hook" left={36} top={1046} size={425} />
      <NotebookSpeechBubble
        lines={compare.poWrongBubble ?? ['Ơ chia tay', 'luôn hả?!']}
        left={465}
        top={1145}
        appearAtFrame={Math.round(0.7 * fps)}
      />
    </AbsoluteFill>
  );
};

const RealNotebookScene: React.FC<{ compare: CompareSpec }> = ({ compare }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardPop = spring({ frame, fps, config: { damping: 14, stiffness: 180, mass: 0.7 } });

  return (
    <AbsoluteFill>
      <NotebookPaperBg tint="sage" />

      {/* Compact crossed-out reminder */}
      <div
        style={{
          position: 'absolute',
          top: 192,
          left: 68,
          right: 68,
          backgroundColor: '#FFF5F5',
          border: `3px solid ${INK}`,
          borderRadius: 24,
          padding: '16px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: 0.72,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: '50%',
              backgroundColor: '#DC2626',
              border: `2.5px solid ${INK}`,
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: '"Noto Sans", sans-serif',
              fontWeight: 900,
              fontSize: 26,
            }}
          >
            ✕
          </div>
          <div style={{ fontFamily: '"Noto Serif CJK JP", serif', fontWeight: 700, fontSize: 42, color: '#7F1D1D', textDecoration: 'line-through' }}>
            {compare.wrongJp}
          </div>
        </div>
        <div style={{ fontFamily: '"Noto Sans", sans-serif', fontWeight: 900, fontSize: 25, color: '#B91C1C' }}>
          Hạn chế dùng
        </div>
      </div>

      {/* Main Emerald Notebook Real Japanese Card */}
      <div
        style={{
          position: 'absolute',
          top: 325,
          left: 64,
          right: 64,
          backgroundColor: '#16A34A',
          border: `4px solid ${INK}`,
          borderRadius: 36,
          padding: '36px 36px 42px',
          boxShadow: `8px 8px 0 ${INK}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: `translateY(${interpolate(cardPop, [0, 1], [48, 0])}px)`,
          opacity: interpolate(cardPop, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
          zIndex: 8,
        }}
      >
        <div
          style={{
            backgroundColor: CARD_PAPER,
            border: `3px solid ${INK}`,
            borderRadius: 999,
            padding: '7px 32px',
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 900,
            fontSize: 27,
            color: '#15803D',
          }}
        >
          ✓ {compare.rightLabel}
        </div>

        <div
          style={{
            marginTop: 26,
            fontFamily: '"Noto Serif CJK JP", serif',
            fontWeight: 700,
            fontSize: compare.rightJp.length > 8 ? 68 : 96,
            color: '#FFFFFF',
            textAlign: 'center',
            lineHeight: 1.18,
          }}
        >
          {compare.rightJp}
        </div>

        <div
          style={{
            marginTop: 18,
            padding: '8px 32px',
            borderRadius: 999,
            backgroundColor: '#FFE388',
            border: `3px solid ${INK}`,
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 900,
            fontSize: 30,
            letterSpacing: 3,
            color: INK,
            textAlign: 'center',
          }}
        >
          {compare.rightRomaji.toUpperCase()}
        </div>

        <div style={{ marginTop: 24, fontFamily: '"Noto Sans", sans-serif', fontWeight: 900, fontSize: 46, color: '#FFFFFF', textAlign: 'center' }}>
          “{compare.rightMeaning}”
        </div>

        {compare.rightSub && (
          <div style={{ marginTop: 10, fontFamily: '"Noto Sans", sans-serif', fontWeight: 700, fontSize: 29, color: '#DCFCE7', textAlign: 'center' }}>
            {compare.rightSub}
          </div>
        )}
      </div>

      <PoNotebookSprite emotion="06_eureka_excited" left={36} top={1046} size={425} beatPopFrame={0} />
      <NotebookSpeechBubble
        lines={compare.poRightBubble ?? ['Nói vầy mới', 'chuẩn Nhật nha!']}
        left={465}
        top={1145}
        appearAtFrame={Math.round(0.45 * fps)}
      />
    </AbsoluteFill>
  );
};

export const LangooCompare: React.FC<{ compare: CompareSpec }> = ({ compare }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const switchFrame = Math.round(compare.switchToRightSec * fps);
  const ctaStartFrame = Math.round(compare.ctaStartSec * fps);
  const contentEndFrame = Math.min(durationInFrames, ctaStartFrame + TRANSITION_FRAMES);
  const rightDurFrames = Math.max(1, contentEndFrame - switchFrame);
  const ctaDurFrames = Math.max(1, durationInFrames - ctaStartFrame);
  const progressPct = Math.min(100, (frame / Math.max(1, durationInFrames)) * 100);

  return (
    <AbsoluteFill style={{ backgroundColor: '#17317B' }}>
      {compare.masterAudioSrc && <Audio src={staticFile(compare.masterAudioSrc)} />}

      {/* LAYER 1: OUTRO UNDERNEATH */}
      <Sequence from={ctaStartFrame} durationInFrames={ctaDurFrames}>
        <NotebookStealthOutro
          kanji={compare.rightJp}
          meaning={compare.rightMeaning}
          ctaUrl={compare.ctaUrl}
          ctaSub={compare.ctaSub ?? 'Giao tiếp chuẩn Nhật • Flashcard SRS • Miễn phí 100%'}
          poBubble={compare.poCtaBubble ?? ['Học thêm câu hay', 'trên Langoo nha!']}
        />
      </Sequence>

      {/* LAYER 2: COMPARE NOTEBOOK PAGES WITH 10-FRAME PAPER SLIDE */}
      <Sequence from={0} durationInFrames={contentEndFrame}>
        <PaperSheetSlide slideStartFrame={ctaStartFrame}>
          <Sequence from={0} durationInFrames={switchFrame}>
            <TrapNotebookScene compare={compare} />
          </Sequence>
          <Sequence from={switchFrame} durationInFrames={rightDurFrames}>
            <RealNotebookScene compare={compare} />
          </Sequence>
          {compare.seriesBumper && (
            <Sequence
              from={Math.round(compare.seriesBumper.startSec * fps)}
              durationInFrames={Math.max(
                1,
                Math.round(compare.seriesBumper.endSec * fps) - Math.round(compare.seriesBumper.startSec * fps),
              )}
            >
              <NotebookSeriesBumper
                seriesName={compare.seriesBumper.seriesName}
                subtitle={compare.seriesBumper.subtitle}
              />
            </Sequence>
          )}
        </PaperSheetSlide>
      </Sequence>

      <SteadyCaption captions={compare.captions} />

      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 8, backgroundColor: 'rgba(48, 28, 18, 0.25)', zIndex: 40 }}>
        <div style={{ height: '100%', width: `${progressPct}%`, backgroundColor: '#FFD666' }} />
      </div>
    </AbsoluteFill>
  );
};
