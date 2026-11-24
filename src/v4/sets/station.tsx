import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { CLAMP, EXIT, cue, beatAt, shake, PoSprite, outlined, Headline, Caption, SetProps } from '../kit';
import { FONT, HAND, INK, JP_SANS, ORANGE, RED, YELLOW, pop } from '../ui';

// ───────── station: the train leaves, the sign stays ─────────
const TRAIN_W = 3300;
const Train: React.FC<{ x: number }> = ({ x }) => (
  <div style={{ position: 'absolute', left: x, top: 760, width: TRAIN_W, height: 520, backgroundColor: '#E9EEF2', border: `6px solid ${INK}`, borderRadius: '26px 70px 20px 20px', boxSizing: 'border-box', overflow: 'hidden' }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 300, height: 74, backgroundColor: '#2F9E62', borderTop: `6px solid ${INK}`, borderBottom: `6px solid ${INK}` }} />
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 70, backgroundColor: '#8D99A6' }} />
    {Array.from({ length: 11 }, (_, i) => (
      <React.Fragment key={i}>
        <div style={{ position: 'absolute', left: 40 + i * 300, top: 70, width: 176, height: 170, borderRadius: 18, backgroundColor: '#FFE9A8', border: `6px solid ${INK}` }}>
          <div style={{ position: 'absolute', left: 48 + (i % 3) * 14, bottom: 0, width: 74, height: 96, borderRadius: '40px 40px 0 0', backgroundColor: ['#C98D5B', '#6F86B5', '#B5687A'][i % 3] }} />
        </div>
        <div style={{ position: 'absolute', left: 240 + i * 300, top: 46, width: 76, height: 400, borderLeft: `5px solid ${INK}`, borderRight: `5px solid ${INK}` }} />
      </React.Fragment>
    ))}
  </div>
);

export const Station: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const { sign, gloss } = scene.props;
  const b2 = scene.beats[1];
  const t = (name: string) => cue(scene, name);
  const second = f >= b2.from;
  const beat = beatAt(scene, f);
  const punch = interpolate(f, [0, 10], [1.09, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const toSign = pop(f, t('circle'), fps, 90, 16) * (second ? 0 : 1);
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });
  const dx = shake(f, [0, t('miss'), t('broken'), t('gloss0'), t('gloss1')], 13);
  // the train already fills the frame at frame 0 and is gone in about 1.4 s
  const trainX = interpolate(f, [0, 46], [-420, -TRAIN_W - 120], { ...CLAMP, easing: Easing.in(Easing.quad) });
  const chase = interpolate(f, [0, 22], [-110, 20], { ...CLAMP, easing: Easing.out(Easing.quad) });
  const hop = f < 30 ? Math.abs(Math.sin(f * 0.42)) * 44 : 0;
  const down = pop(f, b2.from, fps, 150, 15);
  const kick = t('sign') !== undefined && f >= (t('sign') as number) ? Math.exp(-(f - (t('sign') as number)) / 9) : 0;
  const creep = second ? interpolate(f, [b2.from, scene.to], [0, 0.05], CLAMP) : 0;
  const signIn = down;
  const signY = 585 - signIn * 295;
  const signScale = 1 + signIn * 0.06 + toSign * 0.05 + kick * 0.09;
  const sway = Math.sin(f * 0.16) * 1.6 * Math.exp(-f / 60) + (f < 40 ? Math.sin(f * 0.7) * 1.4 : 0);
  const circ = interpolate(f, [t('circle') ?? 1e6, (t('circle') ?? 1e6) + 11], [1, 0], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const lift = pop(f, t('lift'), fps, 170, 14);
  const tape = pop(f, t('broken'), fps, 330, 12);
  const liftGone = interpolate(f, [(t('where') ?? 1e6) - 4, (t('where') ?? 1e6) + 6], [0, 1], CLAMP);
  const ask = pop(f, t('where'), fps, 240, 11);
  const poMood = second ? (t('where') !== undefined && f >= (t('where') as number) ? 'think' : 'stare') : 'shock';
  const poX = second ? interpolate(pop(f, b2.from, fps, 160, 15), [0, 1], [chase, -130 + liftGone * 160]) : chase;
  return (
    <AbsoluteFill style={{ backgroundColor: '#FBD89B', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dx * 0.5}px) scale(${punch * (1 + creep) * (1 + exit * 1.5)})`, transformOrigin: '54% 24%' }}>
        {/* dusk behind the tracks */}
        <AbsoluteFill style={{ background: 'linear-gradient(#2B3A78 0%, #7B5B9A 26%, #F0896B 48%, #FBD08A 62%)' }} />
        {[[0, 300, 250], [210, 220, 330], [430, 330, 200], [700, 240, 300], [880, 260, 230]].map(([x, w, h], i) => (
          <div key={i} style={{ position: 'absolute', left: x - 20, bottom: 1920 - 1230, width: w, height: h, backgroundColor: '#4A3E78', borderTop: '6px solid #382E60' }}>
            {Array.from({ length: 6 }, (_, k) => (
              <div key={k} style={{ position: 'absolute', left: 24 + (k % 3) * 66, top: 26 + Math.floor(k / 3) * 70, width: 34, height: 40, backgroundColor: (k + i) % 3 ? '#FFD98A' : '#382E60' }} />
            ))}
          </div>
        ))}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1225, height: 70, backgroundColor: '#5B5468' }} />
        <Train x={trainX} />
        {f < 60 &&
          Array.from({ length: 9 }, (_, i) => {
            const x = 1150 - ((f * (58 + i * 7) + i * 260) % 1900);
            return <div key={i} style={{ position: 'absolute', left: x, top: 690 + i * 66, width: 240 + i * 14, height: 8, borderRadius: 8, backgroundColor: '#FFFFFF', opacity: 0.75 * interpolate(f, [30, 60], [1, 0], CLAMP) }} />;
          })}
        {/* platform */}
        <div style={{ position: 'absolute', left: -60, right: -60, top: 1290, bottom: -60, backgroundColor: '#B9B4BE', borderTop: `8px solid ${INK}` }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 26, height: 86, backgroundColor: '#F2B92E', backgroundImage: 'radial-gradient(#B98410 9px, transparent 10px)', backgroundSize: '43px 43px', borderTop: `5px solid ${INK}`, borderBottom: `5px solid ${INK}` }} />
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: 220 + i * 130, height: 5, backgroundColor: '#9E98A6' }} />
          ))}
        </div>
        {/* roof */}
        <div style={{ position: 'absolute', left: -60, right: -60, top: -60, height: 205, backgroundColor: '#232B45', borderBottom: `8px solid ${INK}` }} />
        {/* Pô */}
        <PoSprite tl={tl} mood={poMood} k={f} style={{ left: 100 + poX, top: (second ? 800 : 835) - hop, width: second ? 720 : 860, height: second ? 720 : 860, filter: 'drop-shadow(0 16px 0 rgba(48,28,18,0.22))' }} />
        {/* broken lift */}
        {second && (
          <div style={{ position: 'absolute', left: 590, top: 770, width: 400, height: 620, transform: `translateY(${(1 - lift) * -900}px) translateX(${liftGone * 620}px) rotate(${liftGone * 14}deg)`, backgroundColor: '#6C7690', border: `7px solid ${INK}`, borderRadius: 22, boxShadow: `12px 12px 0 rgba(48,28,18,0.35)` }}>
            <div style={{ position: 'absolute', left: 30, top: 86, width: 164, bottom: 0, backgroundColor: '#C9D2DE', border: `6px solid ${INK}`, borderBottom: 'none' }} />
            <div style={{ position: 'absolute', right: 30, top: 86, width: 164, bottom: 0, backgroundColor: '#C9D2DE', border: `6px solid ${INK}`, borderBottom: 'none' }} />
            <div style={{ position: 'absolute', left: 146, top: 16, width: 96, height: 52, borderRadius: 10, backgroundColor: '#1B1F2E', color: '#FF6B5A', fontFamily: FONT, fontWeight: 800, fontSize: 44, lineHeight: '58px', textAlign: 'center' }}>{f % 16 < 9 ? '– –' : ''}</div>
            <div style={{ position: 'absolute', left: -26, right: -26, top: 220, opacity: tape > 0 ? 1 : 0, transform: `rotate(-11deg) scale(${interpolate(tape, [0, 1], [2.1, 1])})`, backgroundColor: RED, color: '#FFFFFF', border: `6px solid ${INK}`, fontFamily: FONT, fontWeight: 800, fontSize: 128, lineHeight: 1.16, textAlign: 'center', paddingTop: 8 }}>HỎNG</div>
          </div>
        )}
        {/* hanging sign — the thing the story is about */}
        <div style={{ position: 'absolute', left: 80, top: signY, width: 920, height: 290, transform: `rotate(${sway}deg) scale(${signScale})`, transformOrigin: '50% -60%' }}>
          {[14, 890].map((x) => (
            <div key={x} style={{ position: 'absolute', left: x, top: -520, width: 16, height: 524, backgroundColor: INK }} />
          ))}
          <div style={{ position: 'absolute', inset: 0, borderRadius: 22, backgroundColor: '#14204A', border: `8px solid ${INK}`, boxShadow: `0 16px 0 rgba(30,18,18,0.35)`, overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 22, backgroundColor: YELLOW }} />
          </div>
          <div style={{ position: 'absolute', left: 42, top: 44, width: 178, height: 178, borderRadius: 18, backgroundColor: YELLOW, transform: `scale(${1 + ask * 0.08 * Math.sin(f * 0.5)})` }}>
            <svg width="178" height="178" viewBox="0 0 178 178">
              <path d="M44 134 L124 54 M64 48 H130 V114" fill="none" stroke={INK} strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" transform={`translate(${Math.sin(f * 0.45) * 5} ${-Math.sin(f * 0.45) * 5})`} />
            </svg>
          </div>
          {sign.map((c: string, i: number) => {
            const g = pop(f, t(`gloss${i}`), fps, 330, 12);
            const ring = ask * (1 + 0.04 * Math.sin(f * 0.6 + i));
            return (
              <div key={i} style={{ position: 'absolute', left: 290 + i * 300, top: 2, width: 270, textAlign: 'center' }}>
                <div style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 218, lineHeight: '246px', color: '#FFFFFF', transform: `scale(${1 + 0.1 * g * Math.exp(-Math.max(0, f - (t(`gloss${i}`) ?? f)) / 8) + ring * 0.03})` }}>{c}</div>
                <div style={{ display: 'inline-block', marginTop: 14, opacity: g > 0 ? 1 : 0, transform: `rotate(${i ? 4 : -4}deg) scale(${interpolate(g, [0, 1], [2.4, 1])})`, backgroundColor: ORANGE, color: '#FFFFFF', border: `6px solid ${INK}`, borderRadius: 18, fontFamily: HAND, fontWeight: 700, fontSize: 82, lineHeight: 1.2, padding: '0 30px' }}>{gloss[i]}</div>
              </div>
            );
          })}
          {!second && t('circle') !== undefined && f >= (t('circle') as number) && (
            <svg width="720" height="330" viewBox="0 0 720 330" style={{ position: 'absolute', left: 232, top: -24 }}>
              <path d="M360 16 C120 4 14 84 18 170 C24 290 250 320 400 312 C610 302 712 226 700 148 C688 60 520 10 300 26" fill="none" stroke={RED} strokeWidth="17" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={circ} />
            </svg>
          )}
        </div>
        {ask > 0 &&
          [[95, 660, -16, 190], [80, 890, -24, 130], [800, 800, 16, 230]].map(([x, y, r, s], i) => {
            const p = pop(f, (t('where') as number) + i * 5, fps, 240, 10);
            return (
              <div key={i} style={{ position: 'absolute', left: x, top: y, ...outlined(18), fontSize: s, lineHeight: 1, color: YELLOW, opacity: p > 0 ? 1 : 0, transform: `scale(${p}) rotate(${r + Math.sin(f * 0.3 + i) * 7}deg)` }}>?</div>
            );
          })}
      </AbsoluteFill>
      <Headline scene={scene} f={f} fps={fps} top={196} />
      {second && exit === 0 && <Caption beat={beat} f={f} fps={fps} bottom={1580} />}
    </AbsoluteFill>
  );
};
