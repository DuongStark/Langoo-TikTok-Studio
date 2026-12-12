// Shared set for "Một Âm Nhiều Chữ" from #2 on: the series' night bench + glass prism (art from da01). One reading goes in as a white beam
// and splits into one coloured beam per kanji. Items come from scene.props.items:
//   { key (beat id), img, kanji, rad (big character shown in the badge), rest (Hán Việt reading), color, vi, ex, exKana, mean }
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { Headline, PoSprite, SetProps, TopBar, beatAt, shake } from '../kit';
import { FONT, JP_SANS, JP_SERIF } from '../ui';
import { CLAMP, Caption, CapTheme, cueMap, easeOut, jaOn, lerp, sp } from './cap';

const SER = 'episodes/da01-atsui/art/';
const NAVY = '#16213F';
const CREAM = '#FBF4E4';
const INK = '#1B1A22';
const THEME: CapTheme = { bg: CREAM, ink: INK, hl: '#C8452B', jp: '#2C4F8C', border: INK, radius: 18 };
type Item = { key: string; img: string; kanji: string; rad: string; rest: string; color: string; vi: string; ex: string; exKana: string; mean: string };
const CARD = { x: 660, w: 280, ys: [360, 700, 1040], h: 300 };
const PRISM = { x: 330, y: 620, w: 320 };
const P_IN = { x: 420, y: 800 };
const P_OUT = { x: 600, y: 790 };
const MOUTH = { x: 210, y: 1150 };
const SHUFFLE = [1, 2, 0];

const DaPrism: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const items: Item[] = scene.props?.items ?? [];
  const C = cueMap(tl);
  const local = f - scene.from;
  const r = items.map((_, i) => C.at(`r${i + 1}`));
  const rad = items.map((_, i) => C.at(`r${i + 1}_rad`));
  const mean = items.map((_, i) => C.at(`r${i + 1}_mean`));
  const rc = items.map((_, i) => C.at(`rc${i + 1}`));
  const swapAt = C.at('swap', 40);
  const jx = shake(f, [swapAt, ...r], 6);
  const ja = jaOn(beat, f);
  const zoom = phase === 'hook' ? interpolate(local, [0, 72], [2.0, 1.04], { ...CLAMP, easing: easeOut }) : 1.04 + 0.0003 * local;
  const camRot = phase === 'hook' ? interpolate(local, [0, 72], [-12, 0], { ...CLAMP, easing: easeOut }) : 0;
  const swapP = phase === 'hook' ? interpolate(f, [swapAt, swapAt + 30], [0, 1], CLAMP) : 0;
  const sFrom = scene.props?.swapFrom ?? 1;
  const sTo = scene.props?.swapTo ?? 2;
  const lit = phase === 'reveal' ? items.findIndex((it) => it.key === beat.id) : -1;
  const label = (i: number) => (phase === 'hook' || phase === 'outro' ? 1 : phase === 'ask' ? 0 : f >= r[i] + 10 ? sp(f, r[i] + 10, fps, 340, 13) : 0);
  const chipsAt = C.at('chips_in');
  const cd = beat.countdown;

  return (
    <AbsoluteFill style={{ backgroundColor: NAVY, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `rotate(${camRot}deg) scale(${phase === 'hook' ? interpolate(local, [0, 72], [1.14, 1], { ...CLAMP, easing: easeOut }) : 1})` }}>
        <Img src={staticFile(SER + 'bg_prism_night.png')} style={{ position: 'absolute', left: -50 + jx * 0.4, top: -40, width: 1180, height: 2000, objectFit: 'cover', transform: `scale(${zoom})`, transformOrigin: '50% 45%' }} />
        {phase !== 'outro' && (
          <svg width="1080" height="1920" style={{ position: 'absolute', left: 0, top: 0, mixBlendMode: 'screen' }}>
            <defs>
              <filter id="glow2"><feGaussianBlur stdDeviation="9" /></filter>
            </defs>
            <line x1={MOUTH.x} y1={MOUTH.y} x2={P_IN.x} y2={P_IN.y} stroke="#FFFFFF" strokeWidth={26} filter="url(#glow2)" />
            <line x1={MOUTH.x} y1={MOUTH.y} x2={P_IN.x} y2={P_IN.y} stroke="#FFFFFF" strokeWidth={8} />
            {items.map((it, i) => {
              const cy = CARD.ys[i] + CARD.h * 0.42;
              const col = i === sFrom && swapP > 0 && swapP < 1 ? items[sTo].color : it.color;
              return (
                <g key={i} opacity={lit < 0 || lit === i ? 1 : 0.25}>
                  {Array.from({ length: 5 }, (_, k) => {
                    const t = (f * 0.035 + k / 5 + i * 0.13) % 1;
                    return <circle key={k} cx={lerp(t, P_OUT.x, CARD.x + 30)} cy={lerp(t, P_OUT.y, cy)} r={7} fill="#FFFFFF" opacity={0.9 * Math.sin(t * Math.PI)} />;
                  })}
                  <polygon points={`${P_OUT.x},${P_OUT.y - 6} ${P_OUT.x},${P_OUT.y + 6} ${CARD.x + 30},${cy + 40} ${CARD.x + 30},${cy - 40}`} fill={col} opacity={0.35} filter="url(#glow2)" />
                  <line x1={P_OUT.x} y1={P_OUT.y} x2={CARD.x + 30} y2={cy} stroke={col} strokeWidth={7} />
                </g>
              );
            })}
          </svg>
        )}
        {phase !== 'outro' && (
          <Img src={staticFile(SER + 't/prop_prism.png')} style={{ position: 'absolute', left: PRISM.x + jx, top: PRISM.y, width: PRISM.w, transform: `rotate(${Math.sin(f * 0.05) * 3 + (phase === 'hook' ? interpolate(local, [0, 60], [200, 0], { ...CLAMP, easing: easeOut }) : 0)}deg)`, filter: 'drop-shadow(0 0 30px rgba(200,230,255,0.5))' }} />
        )}
        {phase !== 'outro' &&
          items.map((it, i) => {
            const glitch = i === sFrom && swapP > 0.5 && swapP < 1;
            const enter = phase === 'hook' ? easeOut(interpolate(local, [i * 6, i * 6 + 22], [0.25, 1], CLAMP)) : 1;
            const badge = beat.id === 'recap' ? sp(f, rc[i], fps, 320, 12) : 0;
            const lb = label(i);
            return (
              <div key={i} style={{ position: 'absolute', left: CARD.x + (1 - enter) * 320, top: CARD.ys[i] + Math.sin(f * 0.07 + i * 1.7) * 6, width: CARD.w, height: CARD.h, opacity: lit >= 0 && lit !== i ? 0.35 : 1, transform: `rotate(${(1 - enter) * 25}deg)` }}>
                <div style={{ position: 'absolute', inset: 0, borderRadius: 24, backgroundColor: 'rgba(251,244,228,0.1)', border: `3px solid ${it.color}`, boxShadow: `0 0 30px ${it.color}55` }} />
                <Img src={staticFile(glitch ? items[sTo].img : it.img)} style={{ position: 'absolute', left: 30, top: 14, width: 220, height: 200, objectFit: 'contain', transform: `rotate(${glitch ? Math.sin(f * 2) * 8 : 0}deg)` }} />
                <div style={{ position: 'absolute', left: 0, right: 0, bottom: 10, textAlign: 'center', fontFamily: lb > 0 ? JP_SERIF : FONT, fontWeight: 900, fontSize: lb > 0 ? 70 : 64, color: lb > 0 ? CREAM : 'rgba(251,244,228,0.6)', transform: `scale(${lb > 0 ? lerp(lb, 1.5, 1) : 1})` }}>
                  {lb > 0 ? (glitch ? items[sTo].kanji : it.kanji) : '？'}
                </div>
                {badge > 0 && (
                  <div style={{ position: 'absolute', left: -90, top: 80, minWidth: 130, height: 90, borderRadius: 45, padding: '0 16px', backgroundColor: it.color, border: `5px solid ${CREAM}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 44, color: '#FFFFFF', transform: `scale(${lerp(badge, 0.3, 1)})` }}>
                    {it.rest}
                  </div>
                )}
              </div>
            );
          })}
      </AbsoluteFill>
      {phase === 'ask' &&
        sp(f, chipsAt, fps, 280, 14) > 0 &&
        SHUFFLE.map((idx, slot) => (
          <div key={idx} style={{ position: 'absolute', left: 56 + slot * 192, top: 300 + Math.sin(f * 0.25 + slot * 2) * 10, transform: `rotate(${Math.sin(f * 0.3 + slot) * 7}deg) scale(${sp(f, chipsAt, fps, 280, 14)})`, backgroundColor: CREAM, border: `5px solid ${INK}`, borderRadius: 16, padding: '6px 22px 4px', fontFamily: JP_SERIF, fontWeight: 900, fontSize: 74, color: INK, boxShadow: '6px 8px 0 rgba(0,0,0,0.35)' }}>
            {items[idx]?.kanji}
          </div>
        ))}
      {cd && (() => {
        const end = cd.from + cd.sec * fps;
        const inP = interpolate(f, [cd.from - 8, cd.from], [0, 1], CLAMP) * interpolate(f, [end + 2, end + 10], [1, 0], CLAMP);
        if (inP <= 0) return null;
        const t = Math.max(0, f - cd.from);
        return (
          <div style={{ position: 'absolute', left: 70, top: 470, width: 180, height: 180, borderRadius: '50%', backgroundColor: CREAM, border: `8px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: inP, transform: `scale(${1 + 0.15 * Math.exp(-((t % fps) / 5))})`, fontFamily: FONT, fontWeight: 800, fontSize: 110, color: '#C8452B' }}>
            {Math.max(1, cd.sec - Math.floor(t / fps))}
          </div>
        );
      })()}
      {lit >= 0 && (() => {
        const it = items[lit];
        const p = sp(f, r[lit], fps, 230, 16);
        const rd = sp(f, rad[lit], fps, 320, 12);
        const mn = sp(f, mean[lit], fps, 320, 14);
        return (
          <div style={{ position: 'absolute', left: 50, top: 270, width: 590, height: 620, opacity: Math.min(1, p * 2), transform: `translate(${(1 - p) * 300}px, ${(1 - p) * (CARD.ys[lit] - 270)}px) scale(${lerp(p, 0.5, 1)})`, transformOrigin: '100% 0%', backgroundColor: CREAM, borderRadius: 26, border: `6px solid ${it.color}`, boxShadow: `0 0 50px ${it.color}66, 10px 14px 0 rgba(0,0,0,0.35)`, padding: '30px 34px', boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
              <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 140, color: INK, lineHeight: 1 }}>{it.kanji}</div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: '#FFFFFF', backgroundColor: it.color, borderRadius: 12, padding: '6px 14px 0' }}>{it.vi}</div>
            </div>
            <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 16, fontFamily: FONT, fontWeight: 800, fontSize: 46, color: INK }}>
              <span style={{ fontFamily: JP_SERIF, fontSize: 70, color: '#FFFFFF', backgroundColor: it.color, borderRadius: 14, padding: '0 14px', transform: `scale(${1 + 0.35 * rd * Math.exp(-Math.max(0, f - rad[lit]) / 10)})`, opacity: 0.35 + 0.65 * rd }}>{it.rad}</span>
              <span style={{ opacity: rd }}>Hán Việt: {it.rest}</span>
            </div>
            <div style={{ marginTop: 22, whiteSpace: 'nowrap', fontFamily: JP_SERIF, fontWeight: 900, fontSize: 58, color: INK, borderBottom: ja ? `6px solid ${it.color}` : '6px solid transparent', display: 'inline-block' }}>{it.ex}</div>
            <div style={{ fontFamily: JP_SANS, fontSize: 30, color: '#6E6658', marginTop: 6 }}>{it.exKana}</div>
            <div style={{ marginTop: 18, display: 'inline-block', backgroundColor: '#FFE68A', padding: '10px 20px 4px', fontFamily: FONT, fontWeight: 800, fontSize: 44, color: INK, transform: `rotate(-2deg) scale(${lerp(mn, 0.6, 1)})`, opacity: Math.min(1, mn * 2) }}>{it.mean}</div>
          </div>
        );
      })()}
      {phase === 'outro' && (() => {
        const p = sp(f, C.at('sum', scene.from), fps, 230, 16);
        const pingAt = C.at('langoo_ping');
        const ping = f >= pingAt ? 1 + 0.12 * Math.exp(-(f - pingAt) / 8) : 1;
        return (
          <div style={{ position: 'absolute', left: 50, top: 270, width: 880, opacity: Math.min(1, p * 2), transform: `scale(${lerp(p, 0.8, 1)})` }}>
            <div style={{ backgroundColor: CREAM, borderRadius: 26, padding: '26px 34px 20px', boxShadow: '10px 14px 0 rgba(0,0,0,0.35)' }}>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: INK }}>{scene.props?.title}</div>
              {items.map((it, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 12 }}>
                  <Img src={staticFile(it.img)} style={{ width: 90, height: 90, objectFit: 'contain' }} />
                  <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 68, color: INK, width: 190 }}>{it.kanji}</div>
                  <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: INK }}>
                    {it.vi} <span style={{ color: '#FFFFFF', backgroundColor: it.color, borderRadius: 10, padding: '0 10px' }}>{it.rest}</span>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 26, display: 'inline-block', backgroundColor: '#FFD666', border: `5px solid ${INK}`, borderRadius: 18, padding: '6px 28px 0', fontFamily: FONT, fontWeight: 800, fontSize: 66, color: INK, transform: `scale(${ping})` }}>{tl.url}</div>
            {scene.props?.teaser && <div style={{ marginTop: 18, maxWidth: 400, fontFamily: FONT, fontWeight: 800, fontSize: 36, lineHeight: 1.2, color: '#FFFFFF', backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 12, padding: '10px 18px 4px' }}>{scene.props.teaser}</div>}
          </div>
        );
      })()}
      <div style={{ position: 'absolute', left: phase === 'outro' ? 480 : -40, top: phase === 'outro' ? 960 : 930, width: 540, height: 540 }}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
      </div>
      {phase === 'hook' ? (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 340, background: 'linear-gradient(180deg, rgba(5,8,20,0.75), rgba(5,8,20,0))' }}>
          <Headline scene={scene} f={f} fps={fps} top={70} size={140} accent="#FFD666" />
        </div>
      ) : (
        <TopBar tl={tl} hideUrl={phase === 'outro'} />
      )}
      {phase !== 'hook' && <Caption beat={beat} f={f} fps={fps} theme={THEME} />}
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = { da_prism: DaPrism };
