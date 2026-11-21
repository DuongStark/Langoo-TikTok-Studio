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
import {
  CARD_PAPER,
  INK,
  LANGOO_BLUE,
  NotebookPaperBg,
  NotebookSeriesBumper,
  NotebookSpeechBubble,
  NotebookStealthOutro,
  PaperSheetSlide,
  PaperTint,
  PoNotebookSprite,
  SteadyCaption,
  TRANSITION_FRAMES,
} from '../components/NotebookTheme';
import { LangooFlashcard3D } from '../components/LangooFlashcard3D';

const sceneTint = (scene: EpisodeScene): PaperTint => {
  if (scene.canvasTheme === 'midnight_snack') return 'midnight';
  if (scene.canvasTheme === 'peach_sunset') return 'peach';
  if (scene.canvasTheme === 'sage_matcha') return 'sage';
  return 'cream';
};

const EpisodeSceneLayer: React.FC<{ scene: EpisodeScene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tint = sceneTint(scene);
  const dark = tint === 'midnight';

  if (scene.kind === 'hook') {
    return (
      <AbsoluteFill>
        <NotebookPaperBg tint={tint} />
        {scene.badge && (
          <div style={{ position: 'absolute', top: 230, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
            <div
              style={{
                backgroundColor: '#FFE388',
                border: `3.5px solid ${INK}`,
                boxShadow: `5px 5px 0 ${INK}`,
                borderRadius: 999,
                padding: '10px 40px',
                fontFamily: '"Noto Sans", sans-serif',
                fontWeight: 900,
                fontSize: 33,
                color: INK,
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
              top: 350,
              left: 64,
              right: 64,
              backgroundColor: CARD_PAPER,
              border: `4px solid ${INK}`,
              boxShadow: `8px 8px 0 ${INK}`,
              borderRadius: 34,
              padding: '48px 36px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12,
              zIndex: 8,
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
                  color: line.accent ? '#B8501A' : INK,
                  textAlign: 'center',
                }}
              >
                {line.text}
              </div>
            ))}
          </div>
        )}

        <PoNotebookSprite emotion={scene.po.emotion} left={38} top={1046} size={425} />
        {scene.po.bubble && (
          <NotebookSpeechBubble
            lines={scene.po.bubble}
            left={465}
            top={1145}
            appearAtFrame={Math.round((scene.po.bubbleDelaySec ?? 0.6) * fps)}
          />
        )}
      </AbsoluteFill>
    );
  }

  if (scene.kind === 'reveal_flashcard') {
    const flipFrame = Math.round((scene.flipAtSec ?? 2.2) * fps);
    const flipped = frame >= flipFrame;
    return (
      <AbsoluteFill>
        <NotebookPaperBg tint={tint} />
        {scene.leadText && (
          <div
            style={{
              position: 'absolute',
              top: 265,
              left: 60,
              right: 60,
              textAlign: 'center',
              fontFamily: '"Noto Sans", sans-serif',
              fontWeight: 800,
              fontSize: 40,
              color: dark ? '#FFFDF7' : INK,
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
          flipAtSec={scene.flipAtSec ?? 2.2}
          appearAtSec={0.1}
        />

        {/* Beat-synced Pô: curious before flip -> sparkling star eyes at exact flipFrame! */}
        <PoNotebookSprite
          emotion={flipped ? scene.po.emotion : '05_thinking_confused'}
          left={325}
          top={1035}
          size={430}
          beatPopFrame={flipFrame}
        />
      </AbsoluteFill>
    );
  }

  if (scene.kind === 'breakdown') {
    return (
      <AbsoluteFill>
        <NotebookPaperBg tint={tint} />
        <div style={{ position: 'absolute', top: 205, left: 60, right: 60, textAlign: 'center' }}>
          {scene.badge && (
            <div style={{ fontFamily: '"Noto Sans", sans-serif', fontWeight: 900, fontSize: 32, color: '#B8501A', letterSpacing: 1 }}>
              {scene.badge}
            </div>
          )}
          {scene.leadText && (
            <div style={{ marginTop: 8, fontFamily: '"Noto Serif CJK JP", serif', fontWeight: 700, fontSize: 70, color: INK }}>
              {scene.leadText}
            </div>
          )}
        </div>

        <div style={{ position: 'absolute', top: 410, left: 64, right: 64, display: 'flex', flexDirection: 'column', gap: 24, zIndex: 8 }}>
          {(scene.cards ?? []).map((card, i) => {
            const delayFrames = Math.round(card.delaySec * fps);
            if (frame < delayFrames) return null;
            const s = spring({ frame: frame - delayFrames, fps, config: { damping: 14, stiffness: 185, mass: 0.7 } });
            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 28,
                  backgroundColor: CARD_PAPER,
                  border: `4px solid ${INK}`,
                  borderRadius: 28,
                  padding: '22px 28px',
                  boxShadow: `6px 6px 0 ${INK}`,
                  transform: `translateX(${interpolate(s, [0, 1], [65, 0])}px)`,
                  opacity: interpolate(s, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
                }}
              >
                <div
                  style={{
                    width: 174,
                    height: 162,
                    flexShrink: 0,
                    borderRadius: 22,
                    backgroundColor: '#FFE388',
                    border: `3.5px solid ${INK}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: '"Noto Serif CJK JP", serif',
                    fontWeight: 700,
                    fontSize: card.kanji.length > 2 ? 52 : 78,
                    color: INK,
                  }}
                >
                  {card.kanji}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div style={{ fontFamily: '"Noto Sans", sans-serif', fontWeight: 900, fontSize: 27, color: '#B8501A', letterSpacing: 1.5 }}>
                    {card.reading}
                  </div>
                  <div style={{ fontFamily: '"Noto Sans", sans-serif', fontWeight: 900, fontSize: 44, color: INK }}>
                    {card.meaning}
                  </div>
                  <div style={{ fontFamily: '"Noto Sans", sans-serif', fontWeight: 600, fontSize: 29, color: '#5E4B3E' }}>
                    {card.subtext}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <PoNotebookSprite emotion={scene.po.emotion} left={36} top={1046} size={425} />
        {scene.po.bubble && (
          <NotebookSpeechBubble
            lines={scene.po.bubble}
            left={465}
            top={1145}
            appearAtFrame={Math.round((scene.po.bubbleDelaySec ?? 1.0) * fps)}
          />
        )}
      </AbsoluteFill>
    );
  }

  // Example scene
  return (
    <AbsoluteFill>
      <NotebookPaperBg tint={tint} />
      <div style={{ position: 'absolute', top: 220, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <div
          style={{
            backgroundColor: LANGOO_BLUE,
            border: `3.5px solid ${INK}`,
            boxShadow: `5px 5px 0 ${INK}`,
            borderRadius: 999,
            padding: '10px 38px',
            fontFamily: '"Noto Sans", sans-serif',
            fontWeight: 900,
            fontSize: 31,
            color: '#FFFFFF',
          }}
        >
          {scene.badge ?? 'VÍ DỤ THỰC TẾ'}
        </div>
      </div>

      <div style={{ position: 'absolute', top: 345, left: 64, right: 64, display: 'flex', flexDirection: 'column', gap: 24, zIndex: 8 }}>
        <div
          style={{
            backgroundColor: CARD_PAPER,
            border: `4px solid ${INK}`,
            borderRadius: 32,
            padding: '38px 32px',
            boxShadow: `7px 7px 0 ${INK}`,
            textAlign: 'center',
          }}
        >
          {(scene.exampleJp ?? []).map((line, i) => (
            <div key={i} style={{ fontFamily: '"Noto Serif CJK JP", serif', fontWeight: 700, fontSize: 64, lineHeight: 1.28, color: INK }}>
              {line}
            </div>
          ))}
          {scene.exampleRomaji && (
            <div style={{ marginTop: 14, fontFamily: '"Noto Sans", sans-serif', fontStyle: 'italic', fontWeight: 700, fontSize: 33, color: '#6E5A4C' }}>
              {scene.exampleRomaji}
            </div>
          )}
        </div>

        <div
          style={{
            backgroundColor: LANGOO_BLUE,
            border: `4px solid ${INK}`,
            borderRadius: 28,
            padding: '28px 32px',
            boxShadow: `6px 6px 0 ${INK}`,
            textAlign: 'center',
          }}
        >
          {(scene.exampleVi ?? []).map((line, i) => (
            <div key={i} style={{ fontFamily: '"Noto Sans", sans-serif', fontWeight: 900, fontSize: 44, lineHeight: 1.3, color: i === 1 ? '#FFD666' : '#FFFFFF' }}>
              {line}
            </div>
          ))}
        </div>
      </div>

      <PoNotebookSprite emotion={scene.po.emotion} left={36} top={1046} size={420} />
      {scene.po.bubble && (
        <NotebookSpeechBubble
          lines={scene.po.bubble}
          left={465}
          top={1145}
          appearAtFrame={Math.round((scene.po.bubbleDelaySec ?? 0.9) * fps)}
        />
      )}
    </AbsoluteFill>
  );
};

export const LangooEpisode: React.FC<{ episode: EpisodeSpec }> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const progressPct = Math.min(100, (frame / Math.max(1, durationInFrames)) * 100);

  const ctaScene = episode.scenes.find((s) => s.kind === 'stealth_cta');
  const mainScenes = episode.scenes.filter((s) => s.kind !== 'stealth_cta');

  const ctaStartFrame = ctaScene ? Math.round(ctaScene.startSec * fps) : durationInFrames;
  const ctaDurFrames = Math.max(1, durationInFrames - ctaStartFrame);
  const mainEndFrame = Math.min(durationInFrames, ctaStartFrame + TRANSITION_FRAMES);

  // Integer frame boundaries across mainScenes with zero gap
  const boundaries = mainScenes.map((s) => Math.round(s.startSec * fps));
  boundaries.push(mainEndFrame);

  return (
    <AbsoluteFill style={{ backgroundColor: '#17317B' }}>
      {episode.masterAudioSrc && <Audio src={staticFile(episode.masterAudioSrc)} />}

      {/* LAYER 1: OUTRO UNDERNEATH (0-frame gap guarantee) */}
      {ctaScene && (
        <Sequence from={ctaStartFrame} durationInFrames={ctaDurFrames}>
          <NotebookStealthOutro
            kanji={ctaScene.kanji}
            furigana={ctaScene.furigana}
            meaning={ctaScene.meaning}
            ctaUrl={ctaScene.ctaUrl}
            ctaSub={ctaScene.ctaSub}
            poBubble={ctaScene.po.bubble}
          />
        </Sequence>
      )}

      {/* LAYER 2: NOTEBOOK CONTENT SCENES WITH 10-FRAME PAPER SLIDE OUTRO TRANSITION */}
      <Sequence from={0} durationInFrames={mainEndFrame}>
        <PaperSheetSlide slideStartFrame={ctaStartFrame}>
          {mainScenes.map((scene, idx) => {
            const from = boundaries[idx];
            const dur = Math.max(1, boundaries[idx + 1] - from);
            return (
              <Sequence key={scene.id} from={from} durationInFrames={dur}>
                <EpisodeSceneLayer scene={scene} />
              </Sequence>
            );
          })}
          {episode.seriesBumper && (
            <Sequence
              from={Math.round(episode.seriesBumper.startSec * fps)}
              durationInFrames={Math.max(
                1,
                Math.round(episode.seriesBumper.endSec * fps) - Math.round(episode.seriesBumper.startSec * fps),
              )}
            >
              <NotebookSeriesBumper
                seriesName={episode.seriesBumper.seriesName}
                subtitle={episode.seriesBumper.subtitle}
              />
            </Sequence>
          )}
        </PaperSheetSlide>
      </Sequence>

      <SteadyCaption captions={episode.captions} />

      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 8, backgroundColor: 'rgba(48, 28, 18, 0.25)', zIndex: 40 }}>
        <div style={{ height: '100%', width: `${progressPct}%`, backgroundColor: '#FFD666' }} />
      </div>
    </AbsoluteFill>
  );
};
