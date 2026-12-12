// `bo05-tam` (Nhìn Bộ Đoán Chữ #2): an old green phosphor heart monitor. The pulse line jumps up into the vertical stroke of 忄 with
// two beats as its dots; five kanji appear on the screen with their Hán Việt reading. For 忙 the line goes flat: the heart is lost.
import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { SetProps, beatAt, shake } from '../kit';
import { FONT, JP_SANS, JP_SERIF } from '../ui';
import { CLAMP, CapTheme, cueMap, jaOn, lerp, sp } from './cap';
import { Bg, Chrome, Note, Po, Summary, hookZoom } from './storykit';

const ART = 'episodes/bo05-tam/art/';
const INK = '#0F1F18';
const PHOS = '#7CFFB2';
const CREAM = '#F3F8EE';
const RED = '#E2554B';
const THEME: CapTheme = { bg: CREAM, ink: INK, hl: '#1E8F5A', jp: '#2C4F8C', border: INK, radius: 16 };
const SCREEN = { x: 150, y: 420, w: 780, h: 520 };
type K = { k: string; hv: string; word: string; read: string; vi: string };
const KS: K[] = [
  { k: '情', hv: 'tình', word: '感情', read: 'かんじょう', vi: 'CẢM XÚC' },
  { k: '性', hv: 'tính', word: '性格', read: 'せいかく', vi: 'TÍNH CÁCH' },
  { k: '快', hv: 'khoái', word: '快適', read: 'かいてき', vi: 'DỄ CHỊU' },
  { k: '慣', hv: 'quán', word: '慣れる', read: 'なれる', vi: 'QUEN' },
  { k: '忙', hv: 'mang', word: '忙しい', read: 'いそがしい', vi: 'BẬN' },
];

/** ECG trace across the screen; flat = heart lost */
const Trace: React.FC<{ f: number; flat: number; amp?: number }> = ({ f, flat, amp = 1 }) => {
  const pts = Array.from({ length: 120 }, (_, i) => {
    const x = (i / 119) * SCREEN.w;
    const ph = (i * 4 + f * 6) % 120;
    let y = 0;
    if (ph > 50 && ph < 54) y = -30;
    else if (ph >= 54 && ph < 58) y = 150;
    else if (ph >= 58 && ph < 62) y = -40;
    y *= (1 - flat) * amp;
    return `${i ? 'L' : 'M'}${x.toFixed(1)} ${(SCREEN.h * 0.78 - y * 0.6).toFixed(1)}`;
  }).join(' ');
  return (
    <svg width={SCREEN.w} height={SCREEN.h} style={{ position: 'absolute', left: SCREEN.x, top: SCREEN.y }}>
      <path d={pts} fill="none" stroke={flat > 0.5 ? RED : PHOS} strokeWidth={6} style={{ filter: `drop-shadow(0 0 8px ${flat > 0.5 ? RED : PHOS})` }} />
    </svg>
  );
};

const Bo05Pulse: React.FC<SetProps> = (p) => {
  const { tl, scene, f, fps } = p;
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const C = cueMap(tl);
  const local = f - scene.from;
  const ja = jaOn(beat, f);
  const flatAt = phase === 'hook' ? C.at('flatline', 40) : beat.id === 'tip' ? C.at('lose') : 1e9;
  const flat = interpolate(f, [flatAt, flatAt + 8], [0, 1], CLAMP);
  const jx = shake(f, [flatAt], 5);
  const cur = ['k1', 'k2', 'k3', 'k4', 'k5'].indexOf(beat.id);
  const wipe = (i: number) => C.at(`w${i + 1}`);
  const cd = beat.countdown;
  const big = phase === 'hook' || beat.id === 'name' || beat.id === 'tip';
  const bigText = beat.id === 'name' ? '忄' : '忙';

  return (
    <AbsoluteFill style={{ backgroundColor: '#0B1410', overflow: 'hidden' }}>
      <Bg src={ART + 'bg_monitor_night.png'} zoom={phase === 'hook' ? hookZoom(local, 1.5) : 1.04} dx={jx * 0.5} filter={phase === 'outro' ? 'brightness(0.55)' : undefined} />
      {phase !== 'outro' && <div style={{ position: 'absolute', left: SCREEN.x, top: SCREEN.y, width: SCREEN.w, height: SCREEN.h, borderRadius: 40, background: 'radial-gradient(ellipse at center, rgba(20,60,40,0.55), rgba(5,20,12,0.85))', boxShadow: 'inset 0 0 60px rgba(0,0,0,0.8)' }} />}
      {phase !== 'outro' && <Trace f={f} flat={flat} amp={big ? 0.6 : 0.4} />}
      {big && phase !== 'outro' && (
        <div style={{ position: 'absolute', left: SCREEN.x, top: SCREEN.y + 20, width: SCREEN.w, textAlign: 'center', fontFamily: JP_SERIF, fontWeight: 900, fontSize: 300, color: flat > 0.5 ? RED : PHOS, lineHeight: 1.1, textShadow: `0 0 30px ${flat > 0.5 ? RED : PHOS}` }}>
          {bigText}
          {beat.id === 'name' && ja && <div style={{ fontFamily: JP_SANS, fontSize: 44, color: '#FFFFFF' }}>りっしんべん</div>}
        </div>
      )}
      {beat.id === 'tip' && (
        <div style={{ position: 'absolute', left: SCREEN.x, top: SCREEN.y + SCREEN.h + 20, width: SCREEN.w, textAlign: 'center', fontFamily: JP_SERIF, fontWeight: 900, fontSize: 70, color: '#FFFFFF' }}>
          <span style={{ color: PHOS }}>忄</span> + <span style={{ color: RED }}>亡</span> <span style={{ fontFamily: FONT, fontSize: 44 }}>(mất)</span> = 忙
        </div>
      )}
      {!big && phase !== 'outro' && (
        <div style={{ position: 'absolute', left: SCREEN.x + 30, top: SCREEN.y + 30, width: SCREEN.w - 60, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18 }}>
          {KS.map((k, i) => {
            const on = phase === 'reveal' && f >= wipe(i);
            const focus = cur === i;
            const inP = phase === 'ask' ? sp(f, C.at('grid_in') + i * 3, fps, 280, 14) : 1;
            return (
              <div key={i} style={{ width: 210, height: 200, borderRadius: 20, border: `4px solid ${focus ? '#FFFFFF' : PHOS}`, backgroundColor: focus ? 'rgba(124,255,178,0.18)' : 'rgba(0,0,0,0.2)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${inP * (focus ? 1.08 : 1)})`, opacity: Math.min(1, inP * 2), boxShadow: focus ? `0 0 30px ${PHOS}` : 'none' }}>
                <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 120, color: PHOS, lineHeight: 1, textShadow: `0 0 12px ${PHOS}` }}>{k.k}</div>
                {on && <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: '#FFFFFF' }}>{k.hv}</div>}
              </div>
            );
          })}
        </div>
      )}
      {cur >= 0 && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: SCREEN.y + SCREEN.h + 24, display: 'flex', justifyContent: 'center' }}>
          <div style={{ backgroundColor: CREAM, border: `5px solid ${INK}`, borderRadius: 20, padding: '10px 26px 4px', display: 'flex', alignItems: 'baseline', gap: 16, boxShadow: ja ? `0 0 24px ${PHOS}` : '6px 8px 0 rgba(0,0,0,0.35)', transform: `scale(${lerp(sp(f, wipe(cur), fps, 300, 14), 0.7, 1)})` }}>
            <span style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 70, color: INK }}>{KS[cur].word}</span>
            <span style={{ fontFamily: JP_SANS, fontSize: 32, color: '#55636B' }}>{KS[cur].read}</span>
            <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: '#1E8F5A' }}>{KS[cur].vi}</span>
          </div>
        </div>
      )}
      {cd && (() => {
        const end = cd.from + cd.sec * fps;
        const inP = interpolate(f, [cd.from - 8, cd.from], [0, 1], CLAMP) * interpolate(f, [end + 2, end + 10], [1, 0], CLAMP);
        if (inP <= 0) return null;
        const t = Math.max(0, f - cd.from);
        return <div style={{ position: 'absolute', left: 720, top: 1000, width: 200, height: 200, borderRadius: '50%', backgroundColor: CREAM, border: `8px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: inP, transform: `scale(${1 + 0.15 * Math.exp(-((t % fps) / 5))})`, fontFamily: FONT, fontWeight: 800, fontSize: 120, color: '#1E8F5A' }}>{Math.max(1, cd.sec - Math.floor(t / fps))}</div>;
      })()}
      {phase === 'hook' && f >= flatAt && <Note p={sp(f, flatAt, fps, 320, 12)} text="BÍP… TIM MẤT RỒI!" left={300} top={960} bg="#FFD1C2" />}
      {phase === 'outro' && (
        <Summary tl={tl} f={f} fps={fps} sumAt={C.at('sum', scene.from)} pingAt={C.at('langoo_ping')} ink={INK} bg={CREAM} color="#1E8F5A" teaser={scene.props?.teaser}
          rows={[['忄 りっしんべん', 'trái tim · cảm xúc'], ['情 tình · 性 tính · 快 khoái', '感情 · 性格 · 快適'], ['慣 quán · 忙 mang', '慣れる · 忙しい (忄+亡)']]} />
      )}
      <Po tl={tl} mood={beat.po} f={f} left={phase === 'outro' ? 480 : -30} top={phase === 'outro' ? 960 : cur >= 0 || beat.id === 'tip' ? 1010 : 930} size={560} />
      <Chrome {...p} phase={phase} beat={beat} theme={THEME} accent={PHOS} shade="rgba(5,15,10,0.8)" />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = { bo05_pulse: Bo05Pulse };
