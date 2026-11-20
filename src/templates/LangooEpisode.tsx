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
import { EpisodeScene, EpisodeSpec } from '../types';
import { BgMedia, isLightTheme } from '../components/BgMedia';
import { PoMascot } from '../components/PoMascot';
import { LangooFlashcard3D } from '../components/LangooFlashcard3D';
import { KineticCaption } from '../components/KineticCaption';
import { StealthOutro } from '../components/StealthOutro';

const SceneContent: React.FC<{ scene: EpisodeScene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const light = isLightTheme(scene.bgType, scene.canvasTheme);

  if (scene.kind === 'hook') {
    // Frame 0 rule: Hook text is IMMEDIATELY visible at frame 0 (no fade-in from blank!)
    const pop = spring({ frame, fps, config: { damping: 14, stiffness: 200, mass: 0.6 } });
    return (
      <div style={{ position: 'absolute', inset: 0 }}>
        {scene.badge && (
          <div
            style={{
              position: 'absolute',
              top: 265,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                backgroundColor: '#FFD666',
                border: '3px solid #FFF5D1',
                borderRadius: 999,
                padding: '12px 42px',
                fontFamily: '"Noto Sans", sans-serif',
                fontWeight: 900,
                fontSize: 34,
                color: '#161A28',
                boxShadow: '0 10px 26px rgba(0,0,0,0.35)',
                transform: `scale(${interpolate(pop, [0, 1], [0.92, 1])})`,
              }}
            >
              {scene.badge}
            </div>
          </div>
        )}

        {scene.hookLines && (
          <div
            style={{
              position: 'absolute',
              top: 390,
              left: 64,
              right: 64,
              backgroundColor: 'rgba(12, 18, 32, 0.78)',
              border: '3px solid rgba(255, 214, 102, 0.58)',
              borderRadius: 36,
              padding: '44px 36px',
              boxShadow: '0 24px 54px rgba(0,0,0,0.45)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12,
            }}
          >
            {scene.hookLines.map((line, i) => (
              <div
                key={i}
                style={{
                  fontFamily: '"Noto Sans", sans-serif',
                  fontWeight: 900,
                  fontSize: 60,
                  lineHeight: 1.24,
                  color: line.accent ? '#FFD666' : '#FFFFFF',
                  textAlign: 'center',
                  textShadow: '0 4px 14px rgba(0,0,0,0.65)',
                }}
              >
                {line.text}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (scene.kind === 'reveal_flashcard') {
    return (
      <div style={{ position: 'absolute', inset: 0 }}>
        {scene.leadText && (
          <div
            style={{
              position: 'absolute',
              top: 290,
              left: 60,
              right: 60,
              textAlign: 'center',
              fontFamily: '"Noto Sans", sans-serif',
              fontWeight: 800,
              fontStyle: 'italic',
              fontSize: 42,
              color: light ? '#2A231E' : '#EAEFF8',
              textShadow: light ? 'none' : '0 4px 16px rgba(0,0,0,0.65)',
            }}
          >
            {scene.leadText}
          </div>
        )}
        <LangooFlashcard3D
          kanji={scene.kanji ?? ''}
          furigana={scene.furigana ?? ''}
          romaji={scene.romaji ?? ''}
          meaning={scene.meaning ?? ''}
          meaningSub={scene.meaningSub}
          flipAtSec={scene.flipAtSec ?? 2.0}
          appearAtSec={0.2}
        />
      </div>
    );
  }

  if (scene.kind === 'breakdown') {
    return (
      <div style={{ position: 'absolute', inset: 0 }}>
        <div
          style={{
            position: 'absolute',
            top: 235,
            left: 60,
            right: 60,
            textAlign: 'center',
          }}
        >
          {scene.badge && (
            <div
              style={{
                fontFamily: '"Noto Sans", sans-serif',
                fontWeight: 900,
                fontSize: 34,
                color: light ? '#B8501A' : '#FFD666',
                letterSpacing: 1,
              }}
            >
              {scene.badge}
            </div>
          )}
          {scene.leadText && (
            <div
              style={{
                marginTop: 10,
                fontFamily: '"Noto Serif CJK JP", serif',
                fontWeight: 700,
                fontSize: 68,
                color: light ? '#1F2538' : '#FFFFFF',
                textShadow: light ? 'none' : '0 4px 16px rgba(0,0,0,0.6)',
              }}
            >
              {scene.leadText}
            </div>
          )}
        </div>

        <div
          style={{
            position: 'absolute',
            top: 435,
            left: 68,
            right: 68,
            display: 'flex',
            flexDirection: 'column',
            gap: 28,
          }}
        >
          {(scene.cards ?? []).map((card, i) => {
            const delayFrames = Math.round(card.delaySec * fps);
            if (frame < delayFrames) return null;
            const s = spring({
              frame: frame - delayFrames,
              fps,
              config: { damping: 14, stiffness: 180, mass: 0.7 },
            });
            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 30,
                  backgroundColor: 'rgba(14, 22, 36, 0.86)',
                  border: '2.5px solid rgba(255, 214, 102, 0.65)',
                  borderRadius: 32,
                  padding: '24px 30px',
                  boxShadow: '0 18px 40px rgba(0,0,0,0.4)',
                  transform: `translateX(${interpolate(s, [0, 1], [80, 0])}px)`,
                  opacity: interpolate(s, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' }),
                }}
              >
                <div
                  style={{
                    width: 180,
                    height: 168,
                    flexShrink: 0,
                    borderRadius: 24,
                    backgroundColor: 'rgba(255, 214, 102, 0.16)',
                    border: '2px solid rgba(255, 214, 102, 0.78)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: '"Noto Serif CJK JP", serif',
                    fontWeight: 700,
                    fontSize: card.kanji.length > 2 ? 52 : 76,
                    color: '#FFF0C2',
                  }}
                >
                  {card.kanji}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div
                    style={{
                      fontFamily: '"Noto Sans", sans-serif',
                      fontWeight: 800,
                      fontSize: 28,
                      color: '#FFD666',
                      letterSpacing: 1.5,
                    }}
                  >
                    {card.reading}
                  </div>
                  <div
                    style={{
                      fontFamily: '"Noto Sans", sans-serif',
                      fontWeight: 800,
                      fontSize: 44,
                      color: '#FFFFFF',
                    }}
                  >
                    {card.meaning}
                  </div>
                  <div
                    style={{
                      fontFamily: '"Noto Sans", sans-serif',
                      fontWeight: 500,
                      fontSize: 30,
                      color: '#CEDBF0',
                    }}
                  >
                    {card.subtext}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (scene.kind === 'example') {
    const enter = spring({ frame, fps, config: { damping: 14, stiffness: 160, mass: 0.7 } });
    return (
      <div style={{ position: 'absolute', inset: 0 }}>
        <div
          style={{
            position: 'absolute',
            top: 260,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              backgroundColor: light ? '#1C3A8C' : 'rgba(255, 209, 102, 0.2)',
              border: light ? '3px solid #FFFFFF' : '2px solid #FFD666',
              borderRadius: 999,
              padding: '10px 38px',
              fontFamily: '"Noto Sans", sans-serif',
              fontWeight: 800,
              fontSize: 32,
              color: light ? '#FFFFFF' : '#FFE9A8',
              boxShadow: light ? '0 8px 20px rgba(28, 58, 140, 0.25)' : 'none',
            }}
          >
            {scene.badge ?? 'CÂU NÓI THỰC TẾ'}
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            top: 375,
            left: 64,
            right: 64,
            display: 'flex',
            flexDirection: 'column',
            gap: 28,
            transform: `translateY(${interpolate(enter, [0, 1], [40, 0])}px)`,
            opacity: interpolate(enter, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' }),
          }}
        >
          <div
            style={{
              backgroundColor: 'rgba(14, 22, 36, 0.88)',
              border: '2.5px solid rgba(255,255,255,0.28)',
              borderRadius: 34,
              padding: '40px 32px',
              textAlign: 'center',
              boxShadow: '0 20px 44px rgba(0,0,0,0.4)',
            }}
          >
            {(scene.exampleJp ?? []).map((line, i) => (
              <div
                key={i}
                style={{
                  fontFamily: '"Noto Serif CJK JP", serif',
                  fontWeight: 700,
                  fontSize: 64,
                  lineHeight: 1.3,
                  color: i === 0 ? '#FFD666' : '#FFFFFF',
                }}
              >
                {line}
              </div>
            ))}
            {scene.exampleRomaji && (
              <div
                style={{
                  marginTop: 18,
                  fontFamily: '"Noto Sans", sans-serif',
                  fontStyle: 'italic',
                  fontSize: 34,
                  color: '#C2D6F4',
                }}
              >
                {scene.exampleRomaji}
              </div>
            )}
          </div>

          <div
            style={{
              backgroundColor: 'rgba(28, 58, 140, 0.9)',
              border: '2.5px solid rgba(145, 190, 255, 0.72)',
              borderRadius: 30,
              padding: '32px 32px',
              textAlign: 'center',
            }}
          >
            {(scene.exampleVi ?? []).map((line, i) => (
              <div
                key={i}
                style={{
                  fontFamily: '"Noto Sans", sans-serif',
                  fontWeight: 800,
                  fontSize: 44,
                  lineHeight: 1.32,
                  color: i === 1 ? '#FFD666' : '#FFFFFF',
                }}
              >
                {line}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return <StealthOutro scene={scene} />;
};

export const LangooEpisode: React.FC<{ episode: EpisodeSpec }> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const progressPct = Math.min(100, (frame / Math.max(1, durationInFrames)) * 100);

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A0F1A' }}>
      {episode.masterAudioSrc && <Audio src={staticFile(episode.masterAudioSrc)} />}

      {episode.scenes.map((scene) => {
        const from = Math.round(scene.startSec * fps);
        const dur = Math.max(1, Math.round((scene.endSec - scene.startSec) * fps));
        return (
          <Sequence key={scene.id} from={from} durationInFrames={dur}>
            <BgMedia
              bgType={scene.bgType}
              canvasTheme={scene.canvasTheme}
              bgSrc={scene.bgSrc}
              durationFrames={dur}
              punchInAtSec={scene.punchInAtSec}
            />
            <SceneContent scene={scene} />
            <PoMascot po={scene.po} />
          </Sequence>
        );
      })}

      {/* Minimalist Keyword-Highlighted Captions */}
      <KineticCaption captions={episode.captions} />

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
