// Small shared pieces for the 12/2026 story sets (Chuyện Của Pô): painted background, Pô box, word card, sticky note, summary end card.
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { Headline, PoSprite, SetProps, TopBar } from '../kit';
import { FONT, JP_SANS, JP_SERIF } from '../ui';
import { CLAMP, Caption, CapTheme, TL, easeOut, lerp, sp } from './cap';

export const Bg: React.FC<{ src: string; zoom?: number; dx?: number; dy?: number; top?: number; filter?: string }> = ({ src, zoom = 1.04, dx = 0, dy = 0, top = -40, filter }) => (
  <Img src={staticFile(src)} style={{ position: 'absolute', left: -50 + dx, top: top + dy, width: 1180, height: 2000, objectFit: 'cover', transform: `scale(${zoom})`, filter }} />
);

export const hookZoom = (local: number, from = 1.55) => interpolate(local, [0, 72], [from, 1.04], { ...CLAMP, easing: easeOut });

export const Po: React.FC<{ tl: TL; mood: string; f: number; left: number; top: number; size: number; rot?: number }> = ({ tl, mood, f, left, top, size, rot = 0 }) => (
  <div style={{ position: 'absolute', left, top, width: size, height: size, transform: rot ? `rotate(${rot}deg)` : undefined }}>
    <PoSprite tl={tl} mood={mood} k={f} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
  </div>
);

export const WordCard: React.FC<{ p: number; jp: string; kana?: string; vi?: string; top?: number; glow?: boolean; color: string; ink: string; bg: string; size?: number }> = ({ p, jp, kana, vi, top = 290, glow, color, ink, bg, size = 110 }) =>
  p <= 0 ? null : (
    <div style={{ position: 'absolute', left: 50, right: 130, top, display: 'flex', justifyContent: 'center', transform: `scale(${lerp(p, 0.6, 1)})`, opacity: Math.min(1, p * 2) }}>
      <div style={{ backgroundColor: bg, border: `5px solid ${ink}`, borderRadius: 22, padding: '12px 30px 8px', boxShadow: glow ? `0 0 30px ${color}` : '8px 10px 0 rgba(0,0,0,0.35)', textAlign: 'center' }}>
        <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: size, color: ink, lineHeight: 1.05, whiteSpace: 'nowrap' }}>{jp}</div>
        {kana && <div style={{ fontFamily: JP_SANS, fontSize: 32, color: '#6A6155' }}>{kana}</div>}
        {vi && <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color }}>{vi}</div>}
      </div>
    </div>
  );

export const Note: React.FC<{ p: number; text: string; left: number; top: number; bg?: string; size?: number; rot?: number }> = ({ p, text, left, top, bg = '#FFE68A', size = 42, rot = -2 }) =>
  p <= 0 ? null : (
    <div style={{ position: 'absolute', left, top, backgroundColor: bg, padding: '10px 22px 4px', fontFamily: FONT, fontWeight: 800, fontSize: size, color: '#1F1A16', transform: `rotate(${rot}deg) scale(${lerp(p, 0.6, 1)})`, opacity: Math.min(1, p * 2), whiteSpace: 'nowrap', boxShadow: '4px 6px 0 rgba(0,0,0,0.3)' }}>
      {text}
    </div>
  );

export const Stamp: React.FC<{ p: number; text: string; left: number; top: number; color: string; size?: number; rot?: number }> = ({ p, text, left, top, color, size = 64, rot = -8 }) =>
  p <= 0 ? null : (
    <div style={{ position: 'absolute', left, top, transform: `rotate(${rot}deg) scale(${lerp(p, 2.2, 1)})`, opacity: Math.min(1, p * 3), border: `9px solid ${color}`, borderRadius: 18, padding: '8px 26px 2px', backgroundColor: 'rgba(251,245,232,0.94)', fontFamily: FONT, fontWeight: 800, fontSize: size, color, whiteSpace: 'nowrap' }}>
      {text}
    </div>
  );

export const Summary: React.FC<{ tl: TL; f: number; fps: number; sumAt: number; pingAt: number; rows: [string, string][]; ink: string; bg: string; color: string; teaser?: string }> = ({ tl, f, fps, sumAt, pingAt, rows, ink, bg, color, teaser }) => {
  const p = sp(f, sumAt, fps, 230, 16);
  const ping = f >= pingAt ? 1 + 0.12 * Math.exp(-(f - pingAt) / 8) : 1;
  return (
    <div style={{ position: 'absolute', left: 50, top: 260, width: 900, opacity: Math.min(1, p * 2), transform: `scale(${lerp(p, 0.85, 1)})` }}>
      <div style={{ backgroundColor: bg, borderRadius: 22, border: `5px solid ${ink}`, padding: '20px 30px 16px', boxShadow: '10px 14px 0 rgba(0,0,0,0.35)' }}>
        {rows.map(([jp, vi], i) => (
          <div key={i} style={{ marginTop: i ? 12 : 0 }}>
            <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: jp.length > 9 ? 54 : 70, color: ink, lineHeight: 1.05, whiteSpace: 'nowrap' }}>{jp}</div>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color }}>{vi}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 22, display: 'inline-block', backgroundColor: '#FFD666', border: `5px solid ${ink}`, borderRadius: 18, padding: '6px 28px 0', fontFamily: FONT, fontWeight: 800, fontSize: 66, color: ink, transform: `scale(${ping})` }}>{tl.url}</div>
      {teaser && <div style={{ marginTop: 18, maxWidth: 420, fontFamily: FONT, fontWeight: 800, fontSize: 34, lineHeight: 1.2, color: '#FFFFFF', backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 12, padding: '10px 18px 4px' }}>{teaser}</div>}
    </div>
  );
};

/** headline (hook) or top bar, plus caption — the frame every story set shares */
export const Chrome: React.FC<SetProps & { phase: string; beat: SetProps['scene']['beats'][number]; theme: CapTheme; accent: string; headSize?: number; shade?: string }> = ({ tl, scene, f, fps, phase, beat, theme, accent, headSize = 140, shade = 'rgba(10,10,20,0.75)' }) => (
  <>
    {phase === 'hook' ? (
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 360, background: `linear-gradient(180deg, ${shade}, rgba(0,0,0,0))` }}>
        <Headline scene={scene} f={f} fps={fps} top={70} size={headSize} accent={accent} />
      </div>
    ) : (
      <TopBar tl={tl} hideUrl={phase === 'outro'} />
    )}
    {phase !== 'hook' && <Caption beat={beat} f={f} fps={fps} theme={theme} />}
  </>
);

export { AbsoluteFill };
