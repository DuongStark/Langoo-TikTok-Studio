// `da01-atsui` (Một Âm Nhiều Chữ #1): a night-time physics bench. Pô's "あつい" travels as a beam of light into a glass prism
// and splits into three coloured beams: the sun (暑い), a steaming tea cup (熱い) and a fat dictionary (厚い).
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { Headline, PoSprite, SetProps, TopBar, beatAt, shake } from '../kit';
import { FONT, JP_SANS, JP_SERIF } from '../ui';
import { CLAMP, Caption, CapTheme, TL, cueMap, easeOut, jaOn, lerp, sp } from './cap';

const ART = 'episodes/da01-atsui/art/';
const NAVY = '#16213F';
const CREAM = '#FBF4E4';
const INK = '#1B1A22';
const THEME: CapTheme = { bg: CREAM, ink: INK, hl: '#C8452B', jp: '#2C4F8C', border: INK, radius: 18 };

type Item = { key: string; img: string; kanji: string; rad: string; rest: string; color: string; vi: string; ex: string; exKana: string; mean: string; cue: string };
const ITEMS: Item[] = [
  { key: 'r1', img: 'prop_sun', kanji: '暑い', rad: '日', rest: '者', color: '#F2A23A', vi: 'TRỜI NÓNG', ex: '今日は暑いですね', exKana: 'きょうは あついですね', mean: 'HÔM NAY NÓNG GHÊ', cue: 'r1' },
  { key: 'r2', img: 'prop_tea', kanji: '熱い', rad: '灬', rest: '埶', color: '#E2553A', vi: 'ĐỒ NÓNG', ex: 'お茶が熱い', exKana: 'おちゃが あつい', mean: 'TRÀ NÓNG QUÁ', cue: 'r2' },
  { key: 'r3', img: 'prop_book', kanji: '厚い', rad: '厂', rest: '㫗', color: '#7FA7E8', vi: 'DÀY', ex: '厚い本', exKana: 'あつい ほん', mean: 'CUỐN SÁCH DÀY', cue: 'r3' },
];
// right column cards
const CARD = { x: 660, w: 280, ys: [360, 700, 1040], h: 300 };
const PRISM = { x: 330, y: 620, w: 320 }; // image box
const P_IN = { x: 420, y: 800 };
const P_OUT = { x: 600, y: 790 };
const PO = { left: -40, top: 930, size: 540 };
const MOUTH = { x: 210, y: 1150 };
const SHUFFLE = [1, 2, 0]; // chip order during the guess: 熱い 厚い 暑い

const keysOf = (tl: TL) => {
  const c = cueMap(tl);
  const ask = c.beat('ask');
  return {
    beam: c.at('beam_in', 0),
    swap: c.at('swap', 40),
    chips: c.at('chips_in'),
    cd: ask?.countdown,
    askFrom: ask?.from ?? 60,
    r: [c.at('r1'), c.at('r2'), c.at('r3')],
    rad: [c.at('r1_rad'), c.at('r2_rad'), c.at('r3_rad')],
    mean: [c.at('r1_mean'), c.at('r2_mean'), c.at('r3_mean')],
    recap: c.at('recap_all'),
    rc: [c.at('rc1'), c.at('rc2'), c.at('rc3')],
    sum: c.at('sum'),
    ping: c.at('langoo_ping'),
  };
};
type Keys = ReturnType<typeof keysOf>;

const Bg: React.FC<{ f: number; zoom: number; jx: number; jy: number }> = ({ f, zoom, jx, jy }) => (
  <>
    <Img src={staticFile(ART + 'bg_prism_night.png')} style={{ position: 'absolute', left: -50 + jx, top: -40 + jy, width: 1180, height: 2000, objectFit: 'cover', transform: `scale(${zoom})`, transformOrigin: '50% 45%' }} />
    {/* chalk dust drifting through the lamp glow */}
    <svg width="1080" height="1920" style={{ position: 'absolute', left: 0, top: 0 }}>
      {Array.from({ length: 26 }, (_, i) => {
        const x = (i * 173 + f * (0.6 + (i % 5) * 0.15)) % 1080;
        const y = (i * 271 + Math.sin(f * 0.02 + i) * 40) % 1300;
        return <circle key={i} cx={x} cy={y} r={1.5 + (i % 3)} fill="#FFE9C0" opacity={0.25 + 0.2 * Math.sin(f * 0.1 + i)} />;
      })}
    </svg>
  </>
);

/** beams: white in, three coloured out; `lit` = which card is being taught (-1 = all) */
const Beams: React.FC<{ f: number; on: number; lit: number; swapP: number }> = ({ f, on, lit, swapP }) => {
  if (on <= 0) return null;
  const flick = 0.85 + 0.15 * Math.sin(f * 0.6);
  return (
    <svg width="1080" height="1920" style={{ position: 'absolute', left: 0, top: 0, mixBlendMode: 'screen' }}>
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      <g opacity={on * flick}>
        <line x1={MOUTH.x} y1={MOUTH.y} x2={P_IN.x} y2={P_IN.y} stroke="#FFFFFF" strokeWidth={26} filter="url(#glow)" />
        <line x1={MOUTH.x} y1={MOUTH.y} x2={P_IN.x} y2={P_IN.y} stroke="#FFFFFF" strokeWidth={8} />
        {ITEMS.map((it, i) => {
          const cy = CARD.ys[i] + CARD.h * 0.42;
          // during the hook glitch the tea beam (i=1) is hit by the book's blue
          const col = i === 1 && swapP > 0 && swapP < 1 ? ITEMS[2].color : it.color;
          const a = lit < 0 || lit === i ? 1 : 0.25;
          const dots = Array.from({ length: 5 }, (_, k) => {
            const t = ((f * 0.035 + k / 5 + i * 0.13) % 1);
            return <circle key={k} cx={lerp(t, P_OUT.x, CARD.x + 30)} cy={lerp(t, P_OUT.y, cy)} r={7} fill="#FFFFFF" opacity={0.9 * Math.sin(t * Math.PI)} />;
          });
          return (
            <g key={i} opacity={a}>
              {dots}
              <polygon points={`${P_OUT.x},${P_OUT.y - 6} ${P_OUT.x},${P_OUT.y + 6} ${CARD.x + 30},${cy + 40} ${CARD.x + 30},${cy - 40}`} fill={col} opacity={0.35} filter="url(#glow)" />
              <line x1={P_OUT.x} y1={P_OUT.y} x2={CARD.x + 30} y2={cy} stroke={col} strokeWidth={7} />
            </g>
          );
        })}
      </g>
    </svg>
  );
};

const Card: React.FC<{ it: Item; i: number; f: number; fps: number; label: number; dim: number; swapP: number; badge?: number; enter?: number }> = ({ it, i, f, fps, label, dim, swapP, badge = 0, enter = 1 }) => {
  const y = CARD.ys[i];
  const ex = (1 - enter) * 320;
  const bob = Math.sin(f * 0.07 + i * 1.7) * 6;
  // hook glitch: the tea cup turns into the dictionary for a moment
  const img = i === 1 && swapP > 0.5 && swapP < 1 ? ITEMS[2].img : it.img;
  const lab = i === 1 && swapP > 0.5 && swapP < 1 ? ITEMS[2].kanji : it.kanji;
  return (
    <div style={{ position: 'absolute', left: CARD.x + ex, top: y + bob, width: CARD.w, height: CARD.h, opacity: 1 - dim * 0.65, transform: `rotate(${(1 - enter) * 25}deg)` }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 24, backgroundColor: 'rgba(251,244,228,0.1)', border: `3px solid ${it.color}`, boxShadow: `0 0 30px ${it.color}55` }} />
      <Img src={staticFile(ART + `t/${img}.png`)} style={{ position: 'absolute', left: 30, top: 14, width: 220, height: 200, objectFit: 'contain', transform: `rotate(${i === 1 && swapP > 0.5 && swapP < 1 ? Math.sin(f * 2) * 8 : 0}deg)` }} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 10,
          textAlign: 'center',
          fontFamily: label > 0 ? JP_SERIF : FONT,
          fontWeight: 900,
          fontSize: label > 0 ? 70 : 64,
          color: label > 0 ? CREAM : 'rgba(251,244,228,0.6)',
          transform: `scale(${label > 0 ? lerp(label, 1.5, 1) : 1})`,
        }}
      >
        {label > 0 ? lab : '？'}
      </div>
      {badge > 0 && (
        <div style={{ position: 'absolute', left: -70, top: 70, width: 110, height: 110, borderRadius: '50%', backgroundColor: it.color, border: `5px solid ${CREAM}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: JP_SERIF, fontWeight: 900, fontSize: 70, color: '#FFFFFF', transform: `scale(${lerp(badge, 0.3, 1)})`, boxShadow: `0 0 30px ${it.color}` }}>
          {it.rad}
        </div>
      )}
    </div>
  );
};

/** the three kanji chips, shuffled, wobbling during the countdown, flying to their cards on reveal */
const Chips: React.FC<{ f: number; fps: number; K: Keys }> = ({ f, fps, K }) => {
  const inP = sp(f, K.chips, fps, 280, 14);
  if (inP <= 0) return null;
  return (
    <>
      {SHUFFLE.map((idx, slot) => {
        const it = ITEMS[idx];
        const fly = easeOut(interpolate(f, [K.r[idx], K.r[idx] + 10], [0, 1], CLAMP));
        if (fly >= 1) return null;
        const x0 = 56 + slot * 192;
        const y0 = 300 + Math.sin(f * 0.25 + slot * 2) * 10;
        const x1 = CARD.x + 40;
        const y1 = CARD.ys[idx] + CARD.h - 90;
        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: lerp(fly, x0, x1),
              top: lerp(fly, y0, y1),
              transform: `rotate(${(1 - fly) * Math.sin(f * 0.3 + slot) * 7}deg) scale(${lerp(inP, 0.4, 1) * lerp(fly, 1, 0.8)})`,
              backgroundColor: CREAM,
              border: `5px solid ${INK}`,
              borderRadius: 16,
              padding: '6px 22px 4px',
              fontFamily: JP_SERIF,
              fontWeight: 900,
              fontSize: 74,
              color: INK,
              boxShadow: '6px 8px 0 rgba(0,0,0,0.35)',
            }}
          >
            {it.kanji}
          </div>
        );
      })}
    </>
  );
};

const Stopwatch: React.FC<{ f: number; fps: number; cd?: { from: number; sec: number } }> = ({ f, fps, cd }) => {
  if (!cd) return null;
  const end = cd.from + cd.sec * fps;
  const inP = interpolate(f, [cd.from - 8, cd.from], [0, 1], CLAMP) * interpolate(f, [end + 2, end + 10], [1, 0], CLAMP);
  if (inP <= 0) return null;
  const t = Math.max(0, f - cd.from);
  const left = Math.max(1, cd.sec - Math.floor(t / fps));
  const kick = 1 + 0.15 * Math.exp(-((t % fps) / 5));
  return (
    <div style={{ position: 'absolute', left: 70, top: 470, width: 180, height: 180, borderRadius: '50%', backgroundColor: CREAM, border: `8px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: inP, transform: `scale(${kick})`, fontFamily: FONT, fontWeight: 800, fontSize: 110, color: '#C8452B' }}>
      {left}
    </div>
  );
};

/** big lesson card for the item being taught */
const Lesson: React.FC<{ it: Item; i: number; f: number; fps: number; K: Keys; beat: SetProps['scene']['beats'][number] }> = ({ it, i, f, fps, K, beat }) => {
  const p = sp(f, K.r[i], fps, 230, 16);
  const rad = sp(f, K.rad[i], fps, 320, 12);
  const mean = sp(f, K.mean[i], fps, 320, 14);
  const ja = jaOn(beat, f);
  return (
    <div
      style={{
        position: 'absolute',
        left: 50,
        top: 270,
        width: 590,
        height: 620,
        opacity: Math.min(1, p * 2),
        transform: `translate(${(1 - p) * 300}px, ${(1 - p) * (CARD.ys[i] - 270)}px) scale(${lerp(p, 0.5, 1)})`,
        transformOrigin: '100% 0%',
        backgroundColor: CREAM,
        borderRadius: 26,
        border: `6px solid ${it.color}`,
        boxShadow: `0 0 50px ${it.color}66, 10px 14px 0 rgba(0,0,0,0.35)`,
        padding: '30px 34px',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
        <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 140, color: INK, lineHeight: 1 }}>{it.kanji}</div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: '#FFFFFF', backgroundColor: it.color, borderRadius: 12, padding: '6px 14px 0' }}>{it.vi}</div>
      </div>
      <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 14, fontFamily: JP_SERIF, fontWeight: 900, fontSize: 64, color: INK }}>
        <span>{it.kanji[0]}</span>
        <span style={{ fontFamily: FONT, fontSize: 56 }}>=</span>
        <span
          style={{
            color: '#FFFFFF',
            backgroundColor: it.color,
            borderRadius: 14,
            padding: '0 14px',
            transform: `scale(${1 + 0.35 * rad * Math.exp(-Math.max(0, f - K.rad[i]) / 10)})`,
            boxShadow: rad > 0 ? `0 0 ${30 * rad}px ${it.color}` : 'none',
            opacity: 0.35 + 0.65 * rad,
          }}
        >
          {it.rad}
        </span>
        <span style={{ fontFamily: FONT, fontSize: 56 }}>+</span>
        <span style={{ opacity: 0.55 }}>{it.rest}</span>
      </div>
      <div style={{ marginTop: 22, whiteSpace: 'nowrap', fontFamily: JP_SERIF, fontWeight: 900, fontSize: 58, color: INK, borderBottom: ja ? `6px solid ${it.color}` : '6px solid transparent', display: 'inline-block' }}>{it.ex}</div>
      <div style={{ fontFamily: JP_SANS, fontSize: 30, color: '#6E6658', marginTop: 6 }}>{it.exKana}</div>
      <div
        style={{
          marginTop: 18,
          display: 'inline-block',
          backgroundColor: '#FFE68A',
          padding: '10px 20px 4px',
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 44,
          color: INK,
          transform: `rotate(-2deg) scale(${lerp(mean, 0.6, 1)})`,
          opacity: Math.min(1, mean * 2),
        }}
      >
        {it.mean}
      </div>
    </div>
  );
};

const Summary: React.FC<{ tl: TL; f: number; fps: number; K: Keys; teaser?: string }> = ({ tl, f, fps, K, teaser }) => {
  const p = sp(f, K.sum, fps, 230, 16);
  const ping = f >= K.ping ? 1 + 0.12 * Math.exp(-(f - K.ping) / 8) : 1;
  return (
    <div style={{ position: 'absolute', left: 50, top: 270, width: 880, opacity: Math.min(1, p * 2), transform: `scale(${lerp(p, 0.8, 1)})` }}>
      <div style={{ backgroundColor: CREAM, borderRadius: 26, padding: '26px 34px 20px', boxShadow: '10px 14px 0 rgba(0,0,0,0.35)' }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: INK }}>
          <span style={{ fontFamily: JP_SERIF }}>あつい</span> = 3 CHỮ
        </div>
        {ITEMS.map((it, i) => {
          const r = sp(f, K.sum + 6 + i * 6, fps, 300, 15);
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 12, opacity: r, transform: `translateX(${(1 - r) * -40}px)` }}>
              <Img src={staticFile(ART + `t/${it.img}.png`)} style={{ width: 90, height: 90, objectFit: 'contain' }} />
              <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 72, color: INK, width: 190 }}>{it.kanji}</div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: INK }}>
                {it.vi} <span style={{ color: '#FFFFFF', backgroundColor: it.color, borderRadius: 10, padding: '0 10px', fontFamily: JP_SERIF }}>{it.rad}</span>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 26, display: 'inline-block', backgroundColor: '#FFD666', border: `5px solid ${INK}`, borderRadius: 18, padding: '6px 28px 0', fontFamily: FONT, fontWeight: 800, fontSize: 66, color: INK, transform: `scale(${ping})` }}>{tl.url}</div>
      {teaser && <div style={{ marginTop: 18, maxWidth: 400, fontFamily: FONT, fontWeight: 800, fontSize: 36, lineHeight: 1.2, color: '#FFFFFF', backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 12, padding: '10px 18px 4px' }}>{teaser}</div>}
    </div>
  );
};

const Da01Prism: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const K = keysOf(tl);
  const jx = shake(f, [K.swap, ...K.r], 6);
  const jy = shake(f + 1, [K.swap, ...K.r], 4);
  const local = f - scene.from;
  const zoom = phase === 'hook' ? interpolate(local, [0, 72], [1.5, 1.04], { ...CLAMP, easing: easeOut }) : 1.04 + 0.0003 * local;
  const camRot = phase === 'hook' ? interpolate(local, [0, 72], [-7, 0], { ...CLAMP, easing: easeOut }) : 0;
  const beamOn = phase === 'outro' ? 0.5 : interpolate(f, [K.beam, K.beam + 8], [0, 1], CLAMP);
  const swapP = interpolate(f, [K.swap, K.swap + 30], [0, 1], CLAMP);
  const lit = phase === 'reveal' ? ITEMS.findIndex((it) => it.key === beat.id) : -1;
  // labels: hook shows all three (with the glitch), ask hides them, reveal shows the taught ones
  const label = (i: number) => (phase === 'hook' ? 1 : phase === 'ask' ? 0 : phase === 'outro' ? 1 : f >= K.r[i] + 10 ? sp(f, K.r[i] + 10, fps, 340, 13) : 0);
  const prismRot = Math.sin(f * 0.05) * 3 + (phase === 'hook' ? interpolate(local, [0, 50], [40, 0], { ...CLAMP, easing: easeOut }) : 0);
  return (
    <AbsoluteFill style={{ backgroundColor: NAVY, overflow: 'hidden' }}>
     <AbsoluteFill style={{ transform: `rotate(${camRot}deg) scale(${phase === 'hook' ? interpolate(local, [0, 72], [1.14, 1], { ...CLAMP, easing: easeOut }) : 1})` }}>
      <Bg f={f} zoom={zoom} jx={jx * 0.4} jy={jy * 0.4} />
      <Beams f={f} on={beamOn} lit={lit} swapP={phase === 'hook' ? swapP : 0} />
      {phase !== 'outro' && (
        <Img src={staticFile(ART + 't/prop_prism.png')} style={{ position: 'absolute', left: PRISM.x + jx, top: PRISM.y + jy, width: PRISM.w, transform: `rotate(${prismRot}deg)`, filter: 'drop-shadow(0 0 30px rgba(200,230,255,0.5))' }} />
      )}
      {phase !== 'outro' && ITEMS.map((it, i) => <Card key={i} it={it} i={i} f={f} fps={fps} label={label(i)} dim={lit >= 0 && lit !== i ? 1 : 0} swapP={phase === 'hook' ? swapP : 0} badge={beat.id === 'recap' ? sp(f, K.rc[i], fps, 320, 12) : 0} enter={phase === 'hook' ? easeOut(interpolate(local, [i * 6, i * 6 + 22], [0.25, 1], CLAMP)) : 1} />)}
      {phase === 'ask' && <Chips f={f} fps={fps} K={K} />}
      {phase === 'ask' && <Stopwatch f={f} fps={fps} cd={K.cd} />}
      {phase === 'reveal' && lit >= 0 && <Lesson it={ITEMS[lit]} i={lit} f={f} fps={fps} K={K} beat={beat} />}
      {phase === 'outro' && <Summary tl={tl} f={f} fps={fps} K={K} teaser={scene.props?.teaser} />}
      <div style={{ position: 'absolute', left: phase === 'outro' ? 480 : PO.left, top: phase === 'outro' ? 960 : PO.top, width: PO.size, height: PO.size }}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
      </div>
     </AbsoluteFill>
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

export const SETS: Record<string, React.FC<SetProps>> = { da01_prism: Da01Prism };
