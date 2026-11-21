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
import { QuizSpec } from '../types';
import {
  CARD_PAPER,
  INK,
  LANGOO_BLUE,
  NotebookPaperBg,
  NotebookSeriesBumper,
  NotebookSpeechBubble,
  NotebookStealthOutro,
  PaperSheetSlide,
  PoNotebookSprite,
  SteadyCaption,
  TRANSITION_FRAMES,
} from '../components/NotebookTheme';

const NotebookCountdownRing: React.FC<{
  secondsLeft: number;
  progress: number;
  tickFrame: number;
}> = ({ secondsLeft, progress, tickFrame }) => {
  const { fps } = useVideoConfig();
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - Math.max(0, Math.min(1, progress)));
  const pulse = spring({
    frame: tickFrame,
    fps,
    config: { damping: 12, stiffness: 260, mass: 0.45 },
  });
  const scale = interpolate(pulse, [0, 1], [1.18, 1]);
  const ringColor = secondsLeft <= 1 ? '#DC2626' : '#E08E1B';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, transform: `scale(${scale})` }}>
      <div
        style={{
          position: 'relative',
          width: 144,
          height: 144,
          borderRadius: '50%',
          backgroundColor: CARD_PAPER,
          border: `4px solid ${INK}`,
          boxShadow: `6px 6px 0 ${INK}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width="132" height="132" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="66" cy="66" r={radius} stroke="rgba(48, 28, 18, 0.14)" strokeWidth="11" fill="none" />
          <circle
            cx="66"
            cy="66"
            r={radius}
            stroke={ringColor}
            strokeWidth="11"
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 900,
            fontSize: 62,
            color: secondsLeft <= 1 ? '#DC2626' : INK,
          }}
        >
          {secondsLeft}
        </div>
      </div>
      <div
        style={{
          fontFamily: '"Noto Sans", sans-serif',
          fontWeight: 900,
          fontSize: 28,
          color: INK,
          backgroundColor: '#FFE388',
          border: `3px solid ${INK}`,
          boxShadow: `4px 4px 0 ${INK}`,
          padding: '6px 24px',
          borderRadius: 999,
        }}
      >
        CHỌN NHANH!
      </div>
    </div>
  );
};

export const LangooQuiz: React.FC<{ quiz: QuizSpec }> = ({ quiz }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const countdownStartFrame = Math.round(quiz.countdownStartSec * fps);
  const revealFrame = Math.round((quiz.countdownStartSec + quiz.countdownDurationSec) * fps);
  const ctaStartFrame = Math.round(quiz.ctaStartSec * fps);
  const quizSheetEndFrame = Math.min(durationInFrames, ctaStartFrame + TRANSITION_FRAMES);
  const ctaDurFrames = Math.max(1, durationInFrames - ctaStartFrame);

  const isCounting = frame >= countdownStartFrame && frame < revealFrame;
  const isRevealed = frame >= revealFrame;

  const revealSpring = isRevealed
    ? spring({ frame: frame - revealFrame, fps, config: { damping: 13, stiffness: 210, mass: 0.65 } })
    : 0;

  const countdownElapsed = Math.max(0, (frame - countdownStartFrame) / fps);
  const countdownRemaining = Math.max(0, quiz.countdownDurationSec - countdownElapsed);
  const secondsLeft = Math.max(1, Math.ceil(countdownRemaining));
  const tickLocalFrame = Math.round((countdownElapsed % 1) * fps);
  const timerProgress = countdownRemaining / Math.max(0.01, quiz.countdownDurationSec);
  const progressPct = Math.min(100, (frame / Math.max(1, durationInFrames)) * 100);

  return (
    <AbsoluteFill style={{ backgroundColor: '#17317B' }}>
      {quiz.masterAudioSrc && <Audio src={staticFile(quiz.masterAudioSrc)} />}

      {/* LAYER 1: OUTRO UNDERNEATH (0-frame gap guarantee) */}
      <Sequence from={ctaStartFrame} durationInFrames={ctaDurFrames}>
        <NotebookStealthOutro
          kanji={quiz.kanji}
          furigana={quiz.furigana}
          meaning={quiz.meaningShort}
          ctaUrl={quiz.ctaUrl}
          ctaSub={quiz.ctaSub ?? 'Luyện Quiz JLPT • Flashcard SRS • Miễn phí 100%'}
          poBubble={quiz.poCtaBubble ?? ['Luyện thêm quiz', 'miễn phí nha!']}
        />
      </Sequence>

      {/* LAYER 2: NOTEBOOK QUIZ PAGE WITH 10-FRAME PAPER SLIDE */}
      <Sequence from={0} durationInFrames={quizSheetEndFrame}>
        <PaperSheetSlide slideStartFrame={ctaStartFrame}>
          <NotebookPaperBg tint="cream" />

          <div style={{ position: 'absolute', top: 178, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
            <div
              style={{
                backgroundColor: isRevealed ? '#22C55E' : '#FFE388',
                border: `3.5px solid ${INK}`,
                boxShadow: `5px 5px 0 ${INK}`,
                borderRadius: 999,
                padding: '10px 38px',
                fontFamily: '"Noto Sans", sans-serif',
                fontWeight: 900,
                fontSize: 31,
                color: isRevealed ? '#FFFFFF' : INK,
              }}
            >
              {isRevealed ? '✓ ĐÁP ÁN CHÍNH XÁC!' : quiz.badge}
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              top: 266,
              left: 64,
              right: 64,
              height: 390,
              backgroundColor: CARD_PAPER,
              border: `4px solid ${INK}`,
              borderRadius: 32,
              padding: '24px 36px',
              boxShadow: `7px 7px 0 ${INK}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ fontFamily: '"Noto Sans", sans-serif', fontWeight: 800, fontSize: 33, color: '#574337', textAlign: 'center' }}>
              {quiz.questionPrompt}
            </div>

            <div
              style={{
                height: 44,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: '"Noto Sans CJK JP", sans-serif',
                fontWeight: 700,
                fontSize: 38,
                color: '#15803D',
                letterSpacing: 8,
                opacity: isRevealed ? interpolate(revealSpring, [0, 0.45], [0, 1], { extrapolateRight: 'clamp' }) : 0,
              }}
            >
              {quiz.furigana}
            </div>

            <div style={{ fontFamily: '"Noto Serif CJK JP", serif', fontWeight: 700, fontSize: 152, lineHeight: 1.0, color: INK }}>
              {quiz.kanji}
            </div>

            <div
              style={{
                height: 42,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: '"Noto Sans", sans-serif',
                fontWeight: 800,
                fontSize: 30,
                color: isRevealed ? '#15803D' : '#7A6454',
              }}
            >
              {isRevealed ? `${quiz.romaji.toUpperCase()}  •  ${quiz.meaningShort}` : (quiz.kanjiHint ?? '')}
            </div>
          </div>

          <div style={{ position: 'absolute', top: 686, left: 64, right: 64, display: 'flex', flexDirection: 'column', gap: 18, zIndex: 8 }}>
            {quiz.options.map((opt) => {
              const isWin = isRevealed && opt.isCorrect;
              const isLose = isRevealed && !opt.isCorrect;
              const winScale = isWin ? interpolate(revealSpring, [0, 0.5, 1], [1, 1.035, 1.015]) : 1;

              return (
                <div
                  key={opt.label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: isWin ? '#22C55E' : CARD_PAPER,
                    border: `3.5px solid ${INK}`,
                    borderRadius: 24,
                    padding: '18px 26px',
                    boxShadow: isLose ? 'none' : isWin ? `6px 6px 0 ${INK}` : `5px 5px 0 rgba(48, 28, 18, 0.22)`,
                    opacity: isLose ? 0.34 : 1,
                    transform: `scale(${winScale})`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
                    <div
                      style={{
                        width: 60,
                        height: 60,
                        borderRadius: 16,
                        backgroundColor: isWin ? CARD_PAPER : LANGOO_BLUE,
                        border: `3px solid ${INK}`,
                        color: isWin ? '#15803D' : '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: '"Noto Sans", sans-serif',
                        fontWeight: 900,
                        fontSize: 34,
                        flexShrink: 0,
                      }}
                    >
                      {opt.label}
                    </div>
                    <div style={{ fontFamily: '"Noto Sans", sans-serif', fontWeight: 800, fontSize: 40, color: isWin ? '#FFFFFF' : INK }}>
                      {opt.text}
                    </div>
                  </div>
                  {isWin && (
                    <div style={{ fontFamily: '"Noto Sans", sans-serif', fontWeight: 900, fontSize: 32, color: '#FEF08A' }}>
                      ✓ ĐÚNG!
                    </div>
                  )}
                </div>
              );
            })}

            <div
              style={{
                height: 14,
                borderRadius: 999,
                backgroundColor: isCounting ? 'rgba(48, 28, 18, 0.12)' : 'transparent',
                border: isCounting ? `2.5px solid ${INK}` : 'none',
                overflow: 'hidden',
              }}
            >
              {isCounting && (
                <div style={{ height: '100%', width: `${timerProgress * 100}%`, backgroundColor: secondsLeft <= 1 ? '#DC2626' : '#F59E0B' }} />
              )}
            </div>
          </div>

          <PoNotebookSprite
            emotion={isRevealed ? '07_happy_celebrate' : '05_thinking_confused'}
            left={36}
            top={1046}
            size={425}
            beatPopFrame={revealFrame}
          />

          {isCounting && (
            <div style={{ position: 'absolute', left: 525, top: 1125, zIndex: 16 }}>
              <NotebookCountdownRing secondsLeft={secondsLeft} progress={timerProgress} tickFrame={tickLocalFrame} />
            </div>
          )}

          {isRevealed && (
            <NotebookSpeechBubble
              lines={quiz.poRevealBubble ?? ['Bạn nào chọn A', 'khai mau đi!!']}
              left={465}
              top={1145}
              appearAtFrame={revealFrame}
            />
          )}

          {quiz.seriesBumper && (
            <Sequence
              from={Math.round(quiz.seriesBumper.startSec * fps)}
              durationInFrames={Math.max(
                1,
                Math.round(quiz.seriesBumper.endSec * fps) - Math.round(quiz.seriesBumper.startSec * fps),
              )}
            >
              <NotebookSeriesBumper
                seriesName={quiz.seriesBumper.seriesName}
                subtitle={quiz.seriesBumper.subtitle}
              />
            </Sequence>
          )}
        </PaperSheetSlide>
      </Sequence>

      <SteadyCaption captions={quiz.captions} />

      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 8, backgroundColor: 'rgba(48, 28, 18, 0.25)', zIndex: 40 }}>
        <div style={{ height: '100%', width: `${progressPct}%`, backgroundColor: '#FFD666' }} />
      </div>
    </AbsoluteFill>
  );
};
