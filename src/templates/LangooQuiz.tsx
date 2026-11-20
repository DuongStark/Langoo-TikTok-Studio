import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { staticFile } from 'remotion';
import { QuizSpec } from '../types';
import { BgMedia, isLightTheme } from '../components/BgMedia';
import { PoMascot } from '../components/PoMascot';
import { KineticCaption } from '../components/KineticCaption';
import { StealthOutro } from '../components/StealthOutro';

const CountdownRing: React.FC<{
  secondsLeft: number;
  progress: number; // 1 -> 0
  tickFrame: number;
}> = ({ secondsLeft, progress, tickFrame }) => {
  const { fps } = useVideoConfig();
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - Math.max(0, Math.min(1, progress)));
  const pulse = spring({
    frame: tickFrame,
    fps,
    config: { damping: 12, stiffness: 260, mass: 0.45 },
  });
  const scale = interpolate(pulse, [0, 1], [1.24, 1]);
  const ringColor = secondsLeft <= 1 ? '#EF4444' : '#F59E0B';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        transform: `scale(${scale})`,
      }}
    >
      <div style={{ position: 'relative', width: 136, height: 136 }}>
        <svg width="136" height="136" style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx="68"
            cy="68"
            r={radius}
            stroke="rgba(28, 40, 72, 0.16)"
            strokeWidth="12"
            fill="rgba(255, 255, 255, 0.92)"
          />
          <circle
            cx="68"
            cy="68"
            r={radius}
            stroke={ringColor}
            strokeWidth="12"
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 900,
            fontSize: 60,
            color: secondsLeft <= 1 ? '#DC2626' : '#1E293B',
          }}
        >
          {secondsLeft}
        </div>
      </div>
    </div>
  );
};

export const LangooQuiz: React.FC<{ quiz: QuizSpec }> = ({ quiz }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const nowSec = frame / fps;

  const revealSec = quiz.countdownStartSec + quiz.countdownDurationSec;
  const ctaFromFrame = Math.round(quiz.ctaStartSec * fps);
  const ctaDurFrames = Math.max(1, durationInFrames - ctaFromFrame);

  const isCounting = nowSec >= quiz.countdownStartSec && nowSec < revealSec;
  const isRevealed = nowSec >= revealSec;
  const theme = quiz.canvasTheme ?? 'warm_cream';
  const light = isLightTheme('motion_canvas', theme);

  const revealFrame = Math.round(revealSec * fps);
  const revealSpring = isRevealed
    ? spring({
        frame: frame - revealFrame,
        fps,
        config: { damping: 12, stiffness: 200, mass: 0.65 },
      })
    : 0;

  const countdownElapsed = Math.max(0, nowSec - quiz.countdownStartSec);
  const countdownRemaining = Math.max(0, quiz.countdownDurationSec - countdownElapsed);
  const secondsLeft = Math.max(1, Math.ceil(countdownRemaining));
  const tickLocalFrame = Math.round((countdownElapsed % 1) * fps);
  const timerProgress = countdownRemaining / Math.max(0.01, quiz.countdownDurationSec);

  const progressPct = Math.min(100, (frame / Math.max(1, durationInFrames)) * 100);

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A0F1A' }}>
      {quiz.masterAudioSrc && <Audio src={staticFile(quiz.masterAudioSrc)} />}

      {/* MAIN QUIZ SEGMENT (Question -> 3s Countdown -> Answer Reveal) */}
      <Sequence from={0} durationInFrames={ctaFromFrame}>
        <BgMedia
          bgType="motion_canvas"
          canvasTheme={theme}
          durationFrames={ctaFromFrame}
        />

        {/* Top Challenge Badge (Frame 0 visible!) */}
        <div
          style={{
            position: 'absolute',
            top: 185,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              backgroundColor: isRevealed ? '#16A34A' : '#1C3A8C',
              border: '3px solid #FFFFFF',
              borderRadius: 999,
              padding: '10px 40px',
              fontFamily: '"Noto Sans", sans-serif',
              fontWeight: 900,
              fontSize: 32,
              color: '#FFFFFF',
              boxShadow: '0 10px 26px rgba(28, 58, 140, 0.28)',
            }}
          >
            {isRevealed ? '✓ ĐÁP ÁN CHÍNH XÁC!' : quiz.badge}
          </div>
        </div>

        {/* Question + Giant Kanji Card */}
        <div
          style={{
            position: 'absolute',
            top: 278,
            left: 64,
            right: 64,
            backgroundColor: '#131C33',
            border: isRevealed
              ? '4px solid #4ADE80'
              : '3px solid rgba(255, 214, 102, 0.78)',
            borderRadius: 36,
            padding: '28px 36px 32px',
            boxShadow: '0 22px 48px rgba(15, 23, 42, 0.30)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              fontFamily: '"Noto Sans", sans-serif',
              fontWeight: 700,
              fontSize: 34,
              color: '#D8E5FF',
              textAlign: 'center',
            }}
          >
            {quiz.questionPrompt}
          </div>

          {/* Revealed Furigana above Kanji */}
          <div
            style={{
              height: 44,
              marginTop: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: '"Noto Sans CJK JP", sans-serif',
              fontWeight: 700,
              fontSize: 36,
              color: '#4ADE80',
              letterSpacing: 6,
              opacity: isRevealed ? interpolate(revealSpring, [0, 0.5], [0, 1], { extrapolateRight: 'clamp' }) : 0,
            }}
          >
            {quiz.furigana}
          </div>

          <div
            style={{
              fontFamily: '"Noto Serif CJK JP", serif',
              fontWeight: 700,
              fontSize: 132,
              lineHeight: 1.08,
              color: '#FFFFFF',
              textShadow: isRevealed
                ? '0 0 32px rgba(74, 222, 128, 0.45)'
                : '0 0 28px rgba(255, 214, 102, 0.35)',
            }}
          >
            {quiz.kanji}
          </div>

          <div
            style={{
              marginTop: 14,
              padding: '8px 28px',
              borderRadius: 999,
              backgroundColor: isRevealed
                ? 'rgba(74, 222, 128, 0.18)'
                : 'rgba(255, 214, 102, 0.15)',
              border: isRevealed
                ? '2px solid #4ADE80'
                : '2px solid rgba(255, 214, 102, 0.65)',
              fontFamily: '"Noto Sans", sans-serif',
              fontWeight: 800,
              fontSize: 28,
              color: isRevealed ? '#BBF7D0' : '#FFE8A3',
            }}
          >
            {isRevealed ? `${quiz.romaji.toUpperCase()} • ${quiz.meaningShort}` : (quiz.kanjiHint ?? 'Chọn đáp án bên dưới')}
          </div>
        </div>

        {/* 3 Option Cards (A / B / C) */}
        <div
          style={{
            position: 'absolute',
            top: 678,
            left: 64,
            right: 64,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
          }}
        >
          {quiz.options.map((opt, idx) => {
            const optEnter = spring({
              frame: Math.max(0, frame - idx * 5),
              fps,
              config: { damping: 14, stiffness: 190, mass: 0.65 },
            });

            const highlightCorrect = isRevealed && opt.isCorrect;
            const dimWrong = isRevealed && !opt.isCorrect;

            const bg = highlightCorrect
              ? '#16A34A'
              : light
                ? '#FFFFFF'
                : 'rgba(20, 29, 52, 0.92)';
            const border = highlightCorrect
              ? '4px solid #BBF7D0'
              : light
                ? '3px solid rgba(30, 41, 59, 0.18)'
                : '3px solid rgba(255, 255, 255, 0.22)';
            const textColor = highlightCorrect ? '#FFFFFF' : light ? '#1E293B' : '#FFFFFF';
            const badgeBg = highlightCorrect ? '#FFFFFF' : '#1C3A8C';
            const badgeColor = highlightCorrect ? '#15803D' : '#FFFFFF';

            const correctScale = highlightCorrect
              ? interpolate(revealSpring, [0, 0.5, 1], [1, 1.045, 1.02])
              : 1;

            return (
              <div
                key={opt.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: bg,
                  border,
                  borderRadius: 26,
                  padding: '20px 28px',
                  boxShadow: highlightCorrect
                    ? '0 16px 36px rgba(22, 163, 74, 0.42)'
                    : '0 10px 24px rgba(15, 23, 42, 0.12)',
                  opacity: dimWrong ? 0.36 : interpolate(optEnter, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
                  transform: `translateY(${interpolate(optEnter, [0, 1], [28, 0])}px) scale(${correctScale})`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                  <div
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: 18,
                      backgroundColor: badgeBg,
                      color: badgeColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: '"Noto Sans", sans-serif',
                      fontWeight: 900,
                      fontSize: 36,
                      flexShrink: 0,
                    }}
                  >
                    {opt.label}
                  </div>
                  <div
                    style={{
                      fontFamily: '"Noto Sans", sans-serif',
                      fontWeight: 800,
                      fontSize: 40,
                      color: textColor,
                    }}
                  >
                    {opt.text}
                  </div>
                </div>
                {highlightCorrect && (
                  <div
                    style={{
                      fontFamily: '"Noto Sans", sans-serif',
                      fontWeight: 900,
                      fontSize: 32,
                      color: '#FEF08A',
                    }}
                  >
                    ✓ ĐÚNG!
                  </div>
                )}
              </div>
            );
          })}

          {/* Draining Countdown Bar during 3-2-1 */}
          {isCounting && (
            <div
              style={{
                marginTop: 8,
                height: 16,
                borderRadius: 999,
                backgroundColor: 'rgba(15, 23, 42, 0.16)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${timerProgress * 100}%`,
                  background:
                    secondsLeft <= 1
                      ? 'linear-gradient(90deg, #EF4444, #F97316)'
                      : 'linear-gradient(90deg, #F59E0B, #FFD666)',
                  borderRadius: 999,
                }}
              />
            </div>
          )}
        </div>

        {/* Circular Countdown Ring floating cleanly right next to Pô during 3-2-1 */}
        {isCounting && (
          <div
            style={{
              position: 'absolute',
              left: 560,
              top: 1140,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <CountdownRing
              secondsLeft={secondsLeft}
              progress={timerProgress}
              tickFrame={tickLocalFrame}
            />
            <div
              style={{
                fontFamily: '"Noto Sans", sans-serif',
                fontWeight: 900,
                fontSize: 30,
                color: '#B45309',
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                padding: '6px 24px',
                borderRadius: 999,
                border: '2px solid #F59E0B',
              }}
            >
              CHỌN NHANH NÀO!
            </div>
          </div>
        )}

        {/* Mèo Pô switches emotion live: Confused during question/countdown -> Celebrating on reveal! */}
        {!isRevealed ? (
          <Sequence from={0} durationInFrames={revealFrame}>
            <PoMascot
              po={{
                emotion: '05_thinking_confused',
                position: 'bottom-left',
                size: 405,
              }}
            />
          </Sequence>
        ) : (
          <Sequence from={revealFrame} durationInFrames={Math.max(1, ctaFromFrame - revealFrame)}>
            <PoMascot
              po={{
                emotion: '07_happy_celebrate',
                position: 'bottom-left',
                size: 405,
                bubble: quiz.poRevealBubble ?? ['Ai chọn nhầm', 'comment nha!!'],
                bubbleDelaySec: 0.4,
              }}
            />
          </Sequence>
        )}
      </Sequence>

      {/* STEALTH CTA SEGMENT */}
      <Sequence from={ctaFromFrame} durationInFrames={ctaDurFrames}>
        <BgMedia bgType="motion_canvas" canvasTheme="langoo_blue" durationFrames={ctaDurFrames} />
        <StealthOutro
          scene={{
            id: 'quiz_cta',
            kind: 'stealth_cta',
            startSec: quiz.ctaStartSec,
            endSec: quiz.totalDurationSec,
            bgType: 'motion_canvas',
            canvasTheme: 'langoo_blue',
            kanji: `${quiz.kanji} (${quiz.furigana})`,
            meaning: quiz.meaningShort,
            ctaUrl: quiz.ctaUrl ?? 'langoo.org',
            ctaSub: quiz.ctaSub ?? 'Luyện Quiz JLPT • Flashcard SRS • Miễn phí 100%',
            po: {
              emotion: '08_cta_logo_outro',
              position: 'bottom-left',
              size: 400,
              bubble: quiz.poCtaBubble ?? ['Thử sức thêm', 'ở Langoo nha!'],
              bubbleDelaySec: 0.4,
            },
          }}
        />
        <PoMascot
          po={{
            emotion: '08_cta_logo_outro',
            position: 'bottom-left',
            size: 400,
            bubble: quiz.poCtaBubble ?? ['Thử sức thêm', 'ở Langoo nha!'],
            bubbleDelaySec: 0.4,
          }}
        />
      </Sequence>

      <KineticCaption captions={quiz.captions} />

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
