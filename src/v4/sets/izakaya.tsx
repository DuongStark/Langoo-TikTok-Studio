import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { CLAMP, EXIT, cue, beatAt, shake, PoSprite, outlined, Headline, Caption, SetProps } from '../kit';
import { BLUE, FONT, INK, JP_SANS, ORANGE, PAPER, RED, YELLOW, pop } from '../ui';

// ───────── izakaya: the question lands and Pô literally freezes ─────────
const Lantern: React.FC<{ x: number; y: number; f: number; s: number; c: string }> = ({ x, y, f, s, c }) => (
  <div style={{ position: 'absolute', left: x, top: 0, width: s, transform: `rotate(${Math.sin(f * 0.13 + x) * 6}deg)`, transformOrigin: '50% 0' }}>
    <div style={{ margin: '0 auto', width: 8, height: y, backgroundColor: INK }} />
    <div style={{ width: s, height: s * 1.25, borderRadius: '46%', backgroundColor: '#E8402F', border: `6px solid ${INK}`, boxSizing: 'border-box', boxShadow: '0 0 70px 24px rgba(255,170,80,0.55)', backgroundImage: 'repeating-linear-gradient(transparent 0 22px, rgba(90,10,10,0.35) 22px 26px)', fontFamily: JP_SANS, fontWeight: 900, fontSize: s * 0.46, lineHeight: `${s * 1.2}px`, color: '#FFF3D0', textAlign: 'center' }}>{c}</div>
  </div>
);

export const Izakaya: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const { bubble } = scene.props as { bubble: string[] };
  const [b1, b2] = scene.beats;
  const t = (name: string) => cue(scene, name);
  const freezeAt = t('freeze') ?? 1e6;
  const thawAt = t('thaw') ?? 1e6;
  const frozen = f >= freezeAt && f < thawAt;
  const second = f >= b2.from;
  // the world clock really stops while Pô is frozen
  const w = f < freezeAt ? f : f < thawAt ? freezeAt : freezeAt + (f - thawAt);
  const ice = frozen ? pop(f, freezeAt, fps, 260, 15) : 0;
  const punch = interpolate(f, [0, 10], [1.1, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const creep = frozen ? interpolate(f, [freezeAt, thawAt], [0.06, 0.16], CLAMP) : second ? interpolate(f, [b2.from, b2.from + 10], [0.16, 0], CLAMP) : 0;
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });
  const dx = shake(f, [0, freezeAt, thawAt], 15);
  const jaOn = b1.ja && f >= b1.ja.from && f < b1.ja.to;
  const glyphs = [...bubble.join('')];
  const lit = b1.ja ? interpolate(f, [b1.ja.from, b1.ja.to - 4], [0, glyphs.length], CLAMP) : 0;
  const talk = f < freezeAt ? 1 + 0.025 * Math.sin(f * 0.8) : jaOn ? 1.02 + 0.03 * Math.sin(f * 0.9) : 1;
  const mini = second ? pop(f, b2.from, fps, 170, 15) : 0;
  const cards = t('cards');
  const away = cards === undefined ? mini : interpolate(f, [cards - 4, cards + 4], [0, 1], CLAMP);
  const hitIn = interpolate(f, [0, 8], [1.035, 1], CLAMP);
  const score = pop(f, t('score'), fps, 260, 11);
  const breathe = Math.sin(w * 0.2) * 8;
  let gi = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: '#3A1712', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dx * 0.6}px) scale(${punch * (1 + creep) * (1 + exit * 0.9)})`, transformOrigin: '50% 55%' }}>
        <AbsoluteFill style={{ filter: frozen ? `grayscale(${0.8 * ice}) brightness(${1 + 0.06 * ice})` : undefined }}>
          <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, #B4552B 0%, #7A2F1C 45%, #3A1712 95%)' }} />
          <AbsoluteFill style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 128px, rgba(30,8,4,0.4) 128px 134px)' }} />
          {/* menu strips */}
          {['ラーメン', 'ぎょうざ', 'からあげ', 'カレー', 'うどん'].map((m, i) => (
            <div key={m} style={{ position: 'absolute', left: 70 + i * 196, top: 800, width: 92, height: 330, backgroundColor: '#F6E6BE', border: `5px solid ${INK}`, transform: `rotate(${Math.sin(w * 0.11 + i) * 3}deg)`, transformOrigin: '50% 0', fontFamily: JP_SANS, fontWeight: 900, fontSize: 56, lineHeight: '86px', color: INK, writingMode: 'vertical-rl', textAlign: 'center' }}>{m}</div>
          ))}
          <Lantern x={-40} y={720} f={w} s={200} c="酒" />
          <Lantern x={915} y={860} f={w} s={200} c="食" />
          {/* Pô behind the counter */}
          <PoSprite tl={tl} mood={second ? (score > 0 ? 'think' : 'shock') : 'stare'} k={w} style={{ left: second ? interpolate(mini, [0, 1], [30, 170]) : 30, top: (second ? interpolate(mini, [0, 1], [672, 900]) : 672) + breathe, width: second ? interpolate(mini, [0, 1], [1010, 740]) : 1010 }} />
          {/* steam */}
          {[0, 1, 2].map((i) => {
            const k = ((w * 1.5 + i * 40) % 120) / 120;
            return <div key={i} style={{ position: 'absolute', left: 755 + i * 60 + Math.sin(w * 0.12 + i) * 20, top: 1366 - k * 300, width: 60, height: 60, borderRadius: 60, backgroundColor: '#FFFFFF', opacity: 0.42 * (1 - k), transform: `scale(${0.8 + k * 1.6})` }} />;
          })}
          {/* counter + bowl */}
          <div style={{ position: 'absolute', left: -80, right: -80, top: 1460, bottom: -80, backgroundColor: '#C98445', borderTop: `10px solid ${INK}`, backgroundImage: 'repeating-linear-gradient(transparent 0 74px, rgba(90,45,15,0.3) 74px 79px)' }} />
          <div style={{ position: 'absolute', left: 725, top: 1378, width: 250, height: 130, borderRadius: '20px 20px 120px 120px', backgroundColor: '#1F3E8F', border: `7px solid ${INK}` }}>
            <div style={{ position: 'absolute', left: -16, right: -16, top: -30, height: 46, borderRadius: 30, backgroundColor: '#FFFDF7', border: `7px solid ${INK}` }} />
          </div>
        </AbsoluteFill>
        {frozen && <AbsoluteFill style={{ backgroundColor: '#58B7F2', mixBlendMode: 'soft-light', opacity: 0.95 * ice }} />}
        {/* ice: grows from the edges on "đứng hình", bursts on the next line */}
        {(frozen || (f >= thawAt && f < thawAt + 16)) &&
          [[0, 900, 1], [1080, 1000, -1], [0, 1500, 1], [1080, 1560, -1], [0, 1240, 1], [1080, 1290, -1]].map(([x, y, d], i) => {
            const g = frozen ? pop(f, freezeAt + i * 2, fps, 200, 14) : 1;
            const gone = f >= thawAt ? (f - thawAt) / 16 : 0;
            const len = (190 + (i % 3) * 70) * g;
            return (
              <svg key={i} width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: 1 - gone, transform: `translate(${-d * gone * 320}px, ${gone * gone * 420}px) rotate(${d * gone * 16}deg)` }}>
                <polygon points={`${x},${y - 150} ${x + d * len},${y - 40} ${x + d * len * 0.55},${y + 10} ${x + d * len * 0.9},${y + 90} ${x},${y + 170}`} fill="#CFF1FF" stroke="#FFFFFF" strokeWidth="8" opacity="0.93" />
                <polygon points={`${x},${y - 90} ${x + d * len * 0.6},${y - 20} ${x},${y + 60}`} fill="#9ADBF7" />
              </svg>
            );
          })}
        {frozen && Array.from({ length: 16 }, (_, i) => {
          const tw = Math.abs(Math.sin(f * 0.13 + i * 1.7));
          return <div key={i} style={{ position: 'absolute', left: (i * 397) % 1040, top: 780 + ((i * 211) % 780), width: 14, height: 14, transform: `rotate(45deg) scale(${tw})`, backgroundColor: '#FFFFFF' }} />;
        })}
        {/* the promise: three questions */}
        {cards !== undefined && f >= cards - 1 &&
          [0, 1, 2].map((i) => {
            const p = pop(f, cards + i * 5, fps, 230, 12);
            return (
              <div key={i} style={{ position: 'absolute', left: 70 + i * 310, top: 420, width: 280, height: 340, opacity: p > 0 ? 1 : 0, transform: `translateY(${(1 - p) * 500}px) rotate(${(i - 1) * 5 + (1 - p) * 30 + Math.sin(f * 0.2 + i) * 1.6}deg)`, backgroundColor: PAPER, border: `8px solid ${INK}`, borderRadius: 34, boxShadow: `10px 12px 0 rgba(30,8,4,0.55)`, textAlign: 'center', fontFamily: FONT, fontWeight: 800 }}>
                <div style={{ fontSize: 62, lineHeight: 1.2, paddingTop: 22, color: BLUE }}>CÂU {i + 1}</div>
                <div style={{ fontSize: 190, lineHeight: 1.1, color: ORANGE, transform: `scale(${1 + 0.08 * Math.sin(f * 0.4 + i * 1.3)})` }}>?</div>
              </div>
            );
          })}
        {score > 0 && (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 226, textAlign: 'center', transform: `scale(${interpolate(score, [0, 1], [2, 1])}) rotate(-3deg)` }}>
            <span style={{ ...outlined(22), fontSize: 150, lineHeight: 1.1, color: YELLOW }}>BẠN: {Math.floor((f - (t('score') as number)) / 4) % 4}/3</span>
          </div>
        )}
      </AbsoluteFill>
        {/* the waiter's question stays in colour: it is the only thing alive while everything is frozen */}
        {away < 1 ? (
          <div style={{ position: 'absolute', left: 60, top: 478, width: 900, opacity: 1 - away, transform: `translate(${dx}px, ${dx * 0.6}px) scale(${talk * hitIn * (1 - away * 0.4)}) rotate(${-1.5 + (jaOn ? Math.sin(f * 0.5) : 0)}deg)`, transformOrigin: '80% 100%' }}>
            <div style={{ position: 'absolute', right: 70, bottom: -62, width: 0, height: 0, borderLeft: '26px solid transparent', borderRight: '74px solid transparent', borderTop: `74px solid ${INK}` }} />
            <div style={{ position: 'relative', backgroundColor: PAPER, border: `8px solid ${INK}`, borderRadius: 56, padding: '20px 20px 26px', textAlign: 'center', boxShadow: `12px 14px 0 rgba(30,8,4,0.55)` }}>
              {bubble.map((line, li) => (
                <div key={li} style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 104, lineHeight: 1.2, whiteSpace: 'nowrap', letterSpacing: -2 }}>
                  {[...line].map((g, k) => {
                    const on = gi++ < lit;
                    return (
                      <span key={k} style={{ color: on ? RED : INK }}>
                        {g}
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
            <div style={{ position: 'absolute', right: 100, bottom: -50, width: 0, height: 0, borderLeft: '20px solid transparent', borderRight: '58px solid transparent', borderTop: `58px solid ${PAPER}` }} />
          </div>
        ) : null}
      <Headline scene={scene} f={f} fps={fps} top={172} accent={f >= freezeAt ? '#9BE4FF' : YELLOW} size={164} />
      {second && exit === 0 && <Caption beat={beatAt(scene, f)} f={f} fps={fps} bottom={1590} />}
    </AbsoluteFill>
  );
};
