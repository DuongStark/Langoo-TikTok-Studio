// `bo01-thuy` (Nhìn Bộ Đoán Chữ #1): a rainy window. Three raindrops on the glass are the radical 氵; five kanji are written on
// the misted glass, and each one is wiped clean when Pô reads its meaning, revealing what is outside (sea, pond, swim ring, soap, sake).
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { Headline, PoSprite, SetProps, TopBar, beatAt, shake } from '../kit';
import { FONT, JP_SANS, JP_SERIF } from '../ui';
import { CLAMP, Caption, CapTheme, TL, cueMap, easeOut, jaOn, lerp, sp } from './cap';

const ART = 'episodes/bo01-thuy/art/';
const INK = '#16232B';
const CREAM = '#F6F4EC';
const BLUE = '#2F7FC1';
const THEME: CapTheme = { bg: CREAM, ink: INK, hl: BLUE, jp: '#1F4F8C', border: INK, radius: 18 };

type K5 = { kanji: string; rest: string; read: string; vi: string; icon: string };
const KANJI: K5[] = [
  { kanji: '海', rest: '毎', read: 'うみ', vi: 'BIỂN', icon: 'icon_sea' },
  { kanji: '池', rest: '也', read: 'いけ', vi: 'CÁI AO', icon: 'icon_pond' },
  { kanji: '泳', rest: '永', read: 'およぐ', vi: 'BƠI', icon: 'icon_swim' },
  { kanji: '洗', rest: '先', read: 'あらう', vi: 'RỬA', icon: 'icon_wash' },
  { kanji: '酒', rest: '酉', read: 'さけ', vi: 'RƯỢU', icon: 'icon_sake' },
];
// tile grid on the glass: 3 on top, 2 below
const TILE = 250;
const POS = [
  { x: 75, y: 300 },
  { x: 365, y: 300 },
  { x: 655, y: 300 },
  { x: 220, y: 600 },
  { x: 510, y: 600 },
];

const keysOf = (tl: TL) => {
  const c = cueMap(tl);
  const ask = c.beat('ask');
  return {
    drops: c.at('drops', 0),
    assemble: c.at('assemble', 40),
    nameGlow: c.at('name_glow'),
    grid: c.at('grid_in'),
    cd: ask?.countdown,
    wipe: [c.at('wipe1'), c.at('wipe2'), c.at('wipe3'), c.at('wipe4'), c.at('wipe5')],
    jar: c.at('jar'),
    sum: c.at('sum'),
    ping: c.at('langoo_ping'),
  };
};
type Keys = ReturnType<typeof keysOf>;

const Rain: React.FC<{ f: number }> = ({ f }) => (
  <svg width="1080" height="1920" style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
    {Array.from({ length: 70 }, (_, i) => {
      const x = (i * 157) % 1080;
      const len = 30 + (i % 4) * 14;
      const y = ((i * 263 + f * (18 + (i % 5) * 4)) % 2100) - 100;
      return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + len} stroke="#DDEBF5" strokeWidth={2 + (i % 2)} opacity={0.35} />;
    })}
    {/* slow droplets sliding on the glass */}
    {Array.from({ length: 14 }, (_, i) => {
      const x = 60 + ((i * 211) % 960);
      const y = ((i * 397 + f * (1.2 + (i % 3) * 0.6)) % 1500) + 200;
      return <ellipse key={`d${i}`} cx={x} cy={y} rx={7} ry={10} fill="rgba(230,244,255,0.55)" stroke="rgba(255,255,255,0.7)" strokeWidth={2} />;
    })}
  </svg>
);

/** the radical drawn as three fat raindrops */
const Drops: React.FC<{ x: number; y: number; s: number; glow?: number; f: number }> = ({ x, y, s, glow = 0, f }) => {
  const drop = (cx: number, cy: number, r: number, k: number) => (
    <path key={k} d={`M${cx} ${cy - r * 1.6} C ${cx + r} ${cy - r * 0.4}, ${cx + r} ${cy + r}, ${cx} ${cy + r} C ${cx - r} ${cy + r}, ${cx - r} ${cy - r * 0.4}, ${cx} ${cy - r * 1.6} Z`} fill={BLUE} stroke="#FFFFFF" strokeWidth={4} />
  );
  return (
    <svg width={160 * s} height={240 * s} style={{ position: 'absolute', left: x, top: y, overflow: 'visible', filter: glow > 0 ? `drop-shadow(0 0 ${20 * glow}px #9FD3FF)` : undefined }}>
      <g transform={`scale(${s})`}>
        {drop(70, 50 + Math.sin(f * 0.2) * 3, 20, 0)}
        {drop(50, 115 + Math.sin(f * 0.2 + 1) * 3, 20, 1)}
        {drop(35, 195 + Math.sin(f * 0.2 + 2) * 3, 22, 2)}
      </g>
    </svg>
  );
};

/** one misted-glass tile with its kanji; `wipe` 0..1 clears the mist diagonally and shows the picture */
const Tile: React.FC<{ k: K5; x: number; y: number; wipe: number; focus: number; f: number; inP: number }> = ({ k, x, y, wipe, focus, f, inP }) => {
  const sc = lerp(focus, 1, 1.12) * lerp(inP, 0.6, 1);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: TILE, height: TILE + 40, transform: `scale(${sc})`, opacity: Math.min(1, inP * 2) }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 26, backgroundColor: 'rgba(240,248,255,0.55)', border: `4px solid rgba(255,255,255,${0.6 + 0.4 * focus})`, boxShadow: focus > 0 ? `0 0 ${30 * focus}px rgba(160,210,255,0.9)` : 'none', overflow: 'hidden', backdropFilter: 'blur(2px)' }}>
        {wipe > 0 && (
          <Img src={staticFile(ART + `t/${k.icon}.png`)} style={{ position: 'absolute', left: 30, top: 18, width: TILE - 60, height: TILE - 70, objectFit: 'contain', clipPath: `polygon(0 0, ${wipe * 200}% 0, 0 ${wipe * 200}%)` }} />
        )}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: wipe > 0.5 ? TILE - 80 : 40, textAlign: 'center', fontFamily: JP_SERIF, fontWeight: 900, fontSize: wipe > 0.5 ? 70 : 150, color: INK, lineHeight: 1, textShadow: '0 0 8px rgba(255,255,255,0.9)' }}>
        {k.kanji}
        {wipe > 0.5 && <span style={{ fontFamily: FONT, fontSize: 40, color: BLUE, marginLeft: 10 }}>{k.vi}</span>}
      </div>
    </div>
  );
};

const Stopwatch: React.FC<{ f: number; fps: number; cd?: { from: number; sec: number } }> = ({ f, fps, cd }) => {
  if (!cd) return null;
  const end = cd.from + cd.sec * fps;
  const inP = interpolate(f, [cd.from - 8, cd.from], [0, 1], CLAMP) * interpolate(f, [end + 2, end + 10], [1, 0], CLAMP);
  if (inP <= 0) return null;
  const t = Math.max(0, f - cd.from);
  const left = Math.max(1, cd.sec - Math.floor(t / fps));
  return (
    <div style={{ position: 'absolute', left: 700, top: 960, width: 200, height: 200, borderRadius: '50%', backgroundColor: CREAM, border: `8px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: inP, transform: `scale(${1 + 0.15 * Math.exp(-((t % fps) / 5))})`, fontFamily: FONT, fontWeight: 800, fontSize: 120, color: BLUE }}>
      {left}
    </div>
  );
};

const Bo01Rain: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const K = keysOf(tl);
  const local = f - scene.from;
  const zoom = phase === 'hook' ? interpolate(local, [0, 72], [1.5, 1.04], { ...CLAMP, easing: easeOut }) : 1.04;
  const jx = shake(f, [K.assemble, K.jar], 6);
  const ja = jaOn(beat, f);
  const cur = phase === 'reveal' ? ['k1', 'k2', 'k3', 'k4', 'k5'].indexOf(beat.id) : -1;

  let body: React.ReactNode = null;
  if (phase === 'hook' || (phase === 'ask' && beat.id === 'name')) {
    // big 氵 + 毎 assembling into 海
    const as = phase === 'hook' ? easeOut(interpolate(f, [K.assemble, K.assemble + 12], [0, 1], CLAMP)) : 1;
    const glow = phase === 'ask' ? sp(f, K.nameGlow, fps, 300, 14) : 0;
    body = (
      <>
        <Drops x={lerp(as, 140, 250)} y={460} s={1.6} glow={glow} f={f} />
        <div style={{ position: 'absolute', left: lerp(as, 600, 460), top: 470, fontFamily: JP_SERIF, fontWeight: 900, fontSize: 320, color: INK, lineHeight: 1, textShadow: '0 0 16px rgba(255,255,255,0.9)', opacity: lerp(as, 0.55, 1) }}>毎</div>
        {as >= 1 && (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 860, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 70, color: '#FFFFFF', WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill', transform: `scale(${sp(f, K.assemble + 10, fps, 320, 13)})` }}>
            = <span style={{ fontFamily: JP_SERIF }}>海</span> BIỂN
          </div>
        )}
        {phase === 'ask' && (
          <div style={{ position: 'absolute', left: 120, top: 300, backgroundColor: CREAM, border: `5px solid ${INK}`, borderRadius: 18, padding: '8px 26px 2px', display: 'flex', alignItems: 'baseline', gap: 16, opacity: ja || f > (beat.ja?.to ?? 0) ? 1 : 0 }}>
            <span style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 80, color: BLUE }}>氵</span>
            <span style={{ fontFamily: JP_SANS, fontSize: 44, color: INK }}>さんずい</span>
            <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: INK }}>· BA CHẤM NƯỚC</span>
          </div>
        )}
      </>
    );
  } else if (phase === 'ask' || phase === 'reveal') {
    const inP = sp(f, K.grid, fps, 260, 15);
    body = (
      <>
        {KANJI.map((k, i) => {
          const w = interpolate(f, [K.wipe[i], K.wipe[i] + 12], [0, 1], CLAMP);
          return <Tile key={i} k={k} x={POS[i].x} y={POS[i].y} wipe={w} focus={cur === i ? 1 : 0} f={f} inP={phase === 'ask' ? inP : 1} />;
        })}
        {cur >= 0 && (
          <div style={{ position: 'absolute', left: 60, right: 60, top: 940, display: 'flex', justifyContent: 'center' }}>
            <div style={{ backgroundColor: CREAM, border: `5px solid ${INK}`, borderRadius: 20, padding: '10px 28px 4px', display: 'flex', alignItems: 'center', gap: 16, fontFamily: JP_SERIF, fontWeight: 900, fontSize: 76, color: INK, boxShadow: ja ? '0 0 24px rgba(47,127,193,0.8)' : '6px 8px 0 rgba(0,0,0,0.3)' }}>
              <span style={{ color: BLUE }}>氵</span>
              <span style={{ fontFamily: FONT, fontSize: 56 }}>+</span>
              <span style={{ color: cur === 4 && f >= K.jar ? '#B5481B' : INK, transform: cur === 4 && f >= K.jar ? `scale(${1 + 0.3 * Math.exp(-(f - K.jar) / 8)})` : undefined }}>{KANJI[cur].rest}</span>
              <span style={{ fontFamily: FONT, fontSize: 56 }}>=</span>
              <span>{KANJI[cur].kanji}</span>
              <span style={{ fontFamily: JP_SANS, fontSize: 36, color: '#55636B' }}>{KANJI[cur].read}</span>
            </div>
          </div>
        )}
        {phase === 'ask' && <Stopwatch f={f} fps={fps} cd={K.cd} />}
      </>
    );
  } else {
    const p = sp(f, K.sum, fps, 230, 16);
    const ping = f >= K.ping ? 1 + 0.12 * Math.exp(-(f - K.ping) / 8) : 1;
    body = (
      <div style={{ position: 'absolute', left: 50, top: 270, width: 900, opacity: Math.min(1, p * 2), transform: `scale(${lerp(p, 0.85, 1)})` }}>
        <div style={{ backgroundColor: CREAM, borderRadius: 22, border: `5px solid ${INK}`, padding: '22px 30px 18px', boxShadow: '10px 14px 0 rgba(0,0,0,0.35)' }}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: BLUE }}>
            <span style={{ fontFamily: JP_SERIF }}>氵</span> さんずい = NƯỚC
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 14 }}>
            {KANJI.map((k, i) => (
              <div key={i} style={{ width: 150, textAlign: 'center' }}>
                <Img src={staticFile(ART + `t/${k.icon}.png`)} style={{ width: 90, height: 90, objectFit: 'contain' }} />
                <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 64, color: INK, lineHeight: 1 }}>{k.kanji}</div>
                <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, color: BLUE }}>{k.vi}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ marginTop: 24, display: 'inline-block', backgroundColor: '#FFD666', border: `5px solid ${INK}`, borderRadius: 18, padding: '6px 28px 0', fontFamily: FONT, fontWeight: 800, fontSize: 66, color: INK, transform: `scale(${ping})` }}>{tl.url}</div>
        {scene.props?.teaser && <div style={{ marginTop: 18, maxWidth: 420, fontFamily: FONT, fontWeight: 800, fontSize: 34, lineHeight: 1.2, color: '#FFFFFF', backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 12, padding: '10px 18px 4px' }}>{scene.props.teaser}</div>}
      </div>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: '#2C4558', overflow: 'hidden' }}>
      <Img src={staticFile(ART + 'bg_rain_window.png')} style={{ position: 'absolute', left: -50 + jx * 0.4, top: -40, width: 1180, height: 2000, objectFit: 'cover', transform: `scale(${zoom})` }} />
      <Rain f={f} />
      {body}
      <div style={{ position: 'absolute', left: phase === 'outro' ? 480 : -30, top: phase === 'outro' ? 960 : phase === 'reveal' ? 1000 : 930, width: 560, height: 560 }}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
      </div>
      {phase === 'hook' ? (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 360, background: 'linear-gradient(180deg, rgba(10,20,30,0.75), rgba(10,20,30,0))' }}>
          <Headline scene={scene} f={f} fps={fps} top={70} size={140} accent="#FFD666" />
        </div>
      ) : (
        <TopBar tl={tl} hideUrl={phase === 'outro'} />
      )}
      {phase !== 'hook' && <Caption beat={beat} f={f} fps={fps} theme={THEME} />}
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = { bo01_rain: Bo01Rain };
