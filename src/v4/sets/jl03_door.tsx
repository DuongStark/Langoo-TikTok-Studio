// `jl03-aku-akeru` (Bẫy Đề JLPT #2): the series' exam desk plus a real apartment door that acts out the answer —
// 開いて: the wind swings it open by itself (が); 開ける: Pô has to push it (を).
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { Headline, PoSprite, SetProps, TopBar, beatAt, shake } from '../kit';
import { FONT, HAND, JP_SANS, JP_SERIF } from '../ui';
import { CLAMP, Caption, CapTheme, TL, cueMap, easeOut, jaOn, lerp, sp } from './cap';

const DESK = 'episodes/jl01-ga-wa/art/';
const ART = 'episodes/jl03-aku-akeru/art/';
const INK = '#2A1E16';
const PAPER = '#FBF6EA';
const RED = '#C8372D';
const NAVY = '#1F3F72';
const GA = '#B5481B';
const THEME: CapTheme = { bg: PAPER, ink: INK, hl: GA, jp: NAVY, border: INK, radius: 14 };
const SHEET = { left: 40, top: 290, w: 900, h: 330 };
const DOOR = { x: 610, y: 650, w: 360 };

const keysOf = (tl: TL) => {
  const c = cueMap(tl);
  const ask = c.beat('ask');
  return {
    bang: c.at('door_bang', 0),
    minus: c.at('minus_point', 40),
    opts: c.at('opts'),
    cd: ask?.countdown,
    fill: c.at('fill'),
    gaTag: c.at('ga_tag'),
    wind: c.at('wind'),
    selfOpen: c.at('self_open'),
    shut: c.at('door_shut'),
    push: c.at('push'),
    woTag: c.at('wo_tag'),
    tip: c.at('tip_card'),
    sum: c.at('sum'),
    ping: c.at('langoo_ping'),
  };
};
type Keys = ReturnType<typeof keysOf>;

const Bubble: React.FC<{ x: number; n: string; jp: string; fill: number; cross: number; stamp: number }> = ({ x, n, jp, fill, cross, stamp }) => (
  <div style={{ position: 'absolute', left: x, top: 200, display: 'flex', alignItems: 'center', gap: 18 }}>
    <svg width="86" height="86">
      <ellipse cx="43" cy="43" rx="36" ry="40" fill="none" stroke={NAVY} strokeWidth="5" />
      <text x="43" y="57" textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize="36" fill={NAVY} opacity={1 - fill}>{n}</text>
      {fill > 0 && <ellipse cx="43" cy="43" rx={32 * fill} ry={36 * fill} fill="#3B3936" />}
    </svg>
    <div style={{ fontFamily: JP_SERIF, fontWeight: 700, fontSize: 84, color: INK, lineHeight: 1 }}>{jp}</div>
    {cross > 0 && (
      <svg width="320" height="110" style={{ position: 'absolute', left: -20, top: -10 }}>
        <path d={`M10 15 L${10 + 290 * Math.min(1, cross * 2)} ${15 + 80 * Math.min(1, cross * 2)}`} stroke={RED} strokeWidth="12" strokeLinecap="round" />
        {cross > 0.5 && <path d={`M300 15 L${300 - 290 * (cross - 0.5) * 2} ${15 + 80 * (cross - 0.5) * 2}`} stroke={RED} strokeWidth="12" strokeLinecap="round" />}
      </svg>
    )}
    {stamp > 0 && (
      <div style={{ position: 'absolute', left: 120, top: 70, transform: `rotate(-10deg) scale(${lerp(stamp, 2.2, 1)})`, opacity: Math.min(1, stamp * 3), border: `7px solid ${RED}`, borderRadius: 16, padding: '0 16px', fontFamily: HAND, fontWeight: 800, fontSize: 46, color: RED, backgroundColor: 'rgba(251,246,234,0.9)', whiteSpace: 'nowrap' }}>−1 ĐIỂM</div>
    )}
  </div>
);

const Sheet: React.FC<{ f: number; fps: number; K: Keys; phase: string; beatId: string; ja: boolean }> = ({ f, fps, K, phase, beatId, ja }) => {
  const filled = phase !== 'hook' && phase !== 'ask' && f >= K.fill + 8;
  const fill = phase === 'hook' || phase === 'ask' ? 0 : interpolate(f, [K.fill + 2, K.fill + 12], [0, 1], CLAMP);
  const cross = phase === 'hook' || phase === 'ask' ? 0 : interpolate(f, [K.fill + 6, K.fill + 16], [0, 1], CLAMP);
  const stamp = phase === 'hook' ? sp(f, K.minus, fps, 340, 12) : 0;
  const choose = phase === 'ask' && f >= K.opts ? 0.5 + 0.5 * Math.sin((f - K.opts) * 0.35) : 0;
  return (
    <div style={{ position: 'absolute', left: SHEET.left, top: SHEET.top, width: SHEET.w, height: SHEET.h, backgroundColor: PAPER, borderRadius: 8, boxShadow: '10px 14px 0 rgba(42,30,22,0.22)', transform: `rotate(-1deg)` }}>
      <div style={{ position: 'absolute', left: 28, top: 18, display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ border: `3px solid ${INK}`, padding: '2px 12px 0', fontFamily: JP_SERIF, fontWeight: 700, fontSize: 30, color: INK }}>もんだい２</div>
        <div style={{ fontFamily: JP_SERIF, fontSize: 28, color: INK }}>（　）に 何を 入れますか。</div>
        <div style={{ backgroundColor: NAVY, color: '#FFFFFF', borderRadius: 999, padding: '2px 16px 0', fontFamily: FONT, fontWeight: 800, fontSize: 26 }}>N4</div>
      </div>
      <div style={{ position: 'absolute', left: 36, top: 80, display: 'flex', alignItems: 'center', fontFamily: JP_SERIF, fontWeight: 700, fontSize: 84, color: INK, whiteSpace: 'nowrap' }}>
        ドア<span style={{ color: beatId === 'reveal' && f >= K.gaTag ? GA : INK, transform: beatId === 'reveal' && f >= K.gaTag ? `scale(${1 + 0.3 * Math.exp(-(f - K.gaTag) / 8)})` : undefined, display: 'inline-block' }}>が</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 160, height: 96, margin: '0 8px', border: `4px solid ${ja ? '#F2B632' : INK}`, borderRadius: 8, fontFamily: HAND, color: '#3B3936', fontSize: 64 }}>
          {filled ? '開いて' : <span style={{ opacity: 0.25 + 0.6 * choose }}>？</span>}
        </span>
        います。
      </div>
      <Bubble x={60} n="1" jp="開いて" fill={fill} cross={0} stamp={0} />
      <Bubble x={470} n="2" jp="開けて" fill={0} cross={cross} stamp={stamp} />
    </div>
  );
};

const Tag: React.FC<{ p: number; text: string; color: string; x: number; y: number; f: number }> = ({ p, text, color, x, y, f }) =>
  p <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transformOrigin: '50% 0%', transform: `rotate(${Math.sin(f * 0.15) * 8}deg) scale(${lerp(p, 0.4, 1)})` }}>
      <div style={{ width: 4, height: 40, backgroundColor: INK, margin: '0 auto' }} />
      <div style={{ width: 110, height: 110, borderRadius: 18, backgroundColor: color, border: `5px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: JP_SERIF, fontWeight: 900, fontSize: 76, color: '#FFFFFF' }}>{text}</div>
    </div>
  );

const Jl03Door: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const K = keysOf(tl);
  const local = f - scene.from;
  const jx = shake(f, [K.bang, K.minus, K.fill, K.shut], 6);
  const ja = jaOn(beat, f);

  // door state
  let open = false;
  if (phase === 'hook') open = Math.floor(local / 9) % 2 === 1;
  if (phase === 'reveal') {
    if (beat.id === 'reveal') open = f >= K.fill + 10;
    if (beat.id === 'aku') open = f >= K.selfOpen || f < K.wind;
    if (beat.id === 'akeru') open = f < K.shut || f >= K.push + 6;
    if (beat.id === 'tip') open = true;
  }
  const doorKick = phase === 'hook' ? 1 + 0.04 * Math.sin(local * 0.7) : 1;
  const pushX = phase === 'reveal' && beat.id === 'akeru' ? easeOut(interpolate(f, [K.push - 12, K.push], [0, 1], CLAMP)) * 260 : 0;
  const zoom = phase === 'hook' ? interpolate(local, [0, 72], [1.45, 1.04], { ...CLAMP, easing: easeOut }) : 1.04;

  return (
    <AbsoluteFill style={{ backgroundColor: '#C99A5B', overflow: 'hidden' }}>
      <Img src={staticFile(DESK + 'bg_exam_desk.png')} style={{ position: 'absolute', left: -40 + jx * 0.5, top: -60, width: 1160, height: 2040, objectFit: 'cover', transform: `scale(${zoom})` }} />
      {phase !== 'outro' && <Sheet f={f} fps={fps} K={K} phase={phase} beatId={beat.id} ja={ja} />}
      {phase !== 'outro' && (
        <div style={{ position: 'absolute', left: DOOR.x + jx, top: DOOR.y, width: DOOR.w, transform: `scale(${doorKick})`, transformOrigin: '50% 100%' }}>
          <Img src={staticFile(ART + `t/${open ? 'prop_door_open' : 'prop_door_closed'}.png`)} style={{ width: '100%', filter: 'drop-shadow(10px 14px 6px rgba(0,0,0,0.3))' }} />
        </div>
      )}
      {phase === 'reveal' && beat.id === 'aku' && f >= K.wind && f < K.wind + 60 && (
        <svg width="1080" height="1920" style={{ position: 'absolute', left: 0, top: 0 }}>
          {[0, 1, 2, 3].map((i) => {
            const t = ((f - K.wind) * 14 + i * 90) % 600;
            return <path key={i} d={`M${200 + t} ${720 + i * 70} q 60 -30 120 0 t 120 0`} fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.8} />;
          })}
        </svg>
      )}
      {phase === 'reveal' && (beat.id === 'reveal' || beat.id === 'aku') && <Tag p={sp(f, beat.id === 'aku' ? beat.from : K.gaTag, fps, 280, 13)} text="が" color={GA} x={DOOR.x + 60} y={DOOR.y + 230} f={f} />}
      {phase === 'reveal' && beat.id === 'akeru' && <Tag p={sp(f, K.woTag, fps, 280, 13)} text="を" color={NAVY} x={DOOR.x + 60} y={DOOR.y + 230} f={f} />}
      {phase === 'reveal' && beat.id === 'aku' && (
        <div style={{ position: 'absolute', left: 60, top: 680, backgroundColor: PAPER, border: `5px solid ${GA}`, borderRadius: 16, padding: '10px 22px 4px', transform: `scale(${sp(f, K.wind, fps, 300, 14)})` }}>
          <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 72, color: INK }}>開く <span style={{ fontFamily: JP_SANS, fontSize: 32 }}>あく</span></div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: GA }}>TỰ ĐỘNG TỪ · が</div>
        </div>
      )}
      {phase === 'reveal' && beat.id === 'akeru' && (
        <div style={{ position: 'absolute', left: 60, top: 680, backgroundColor: PAPER, border: `5px solid ${NAVY}`, borderRadius: 16, padding: '10px 22px 4px', transform: `scale(${sp(f, K.shut, fps, 300, 14)})` }}>
          <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 72, color: INK }}>開ける <span style={{ fontFamily: JP_SANS, fontSize: 32 }}>あける</span></div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: NAVY }}>THA ĐỘNG TỪ · を</div>
          {beat.ja && f >= beat.ja.from && <div style={{ fontFamily: JP_SERIF, fontWeight: 700, fontSize: 44, color: INK, marginTop: 6, borderBottom: ja ? `5px solid #F2B632` : undefined }}>私がドア<b style={{ color: NAVY }}>を</b>開けます</div>}
        </div>
      )}
      {phase === 'reveal' && beat.id === 'tip' && (
        <div style={{ position: 'absolute', left: 60, top: 680, backgroundColor: '#FFF3C4', border: `5px solid ${INK}`, borderRadius: 16, padding: '14px 24px 6px', transform: `rotate(-2deg) scale(${sp(f, K.tip, fps, 300, 14)})` }}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 46, color: INK }}><span style={{ fontFamily: JP_SERIF, color: GA }}>が</span> → TỰ ĐỘNG TỪ</div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 46, color: INK }}><span style={{ fontFamily: JP_SERIF, color: NAVY }}>を</span> → THA ĐỘNG TỪ</div>
        </div>
      )}
      {phase === 'ask' && K.cd && (() => {
        const cd = K.cd!;
        const end = cd.from + cd.sec * fps;
        const inP = interpolate(f, [cd.from - 8, cd.from], [0, 1], CLAMP) * interpolate(f, [end + 2, end + 10], [1, 0], CLAMP);
        if (inP <= 0) return null;
        const t = Math.max(0, f - cd.from);
        return (
          <div style={{ position: 'absolute', left: 300, top: 700, width: 200, height: 200, borderRadius: '50%', backgroundColor: PAPER, border: `8px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: inP, transform: `scale(${1 + 0.15 * Math.exp(-((t % fps) / 5))})`, fontFamily: FONT, fontWeight: 800, fontSize: 120, color: RED }}>
            {Math.max(1, cd.sec - Math.floor(t / fps))}
          </div>
        );
      })()}
      {phase === 'outro' && (() => {
        const p = sp(f, K.sum, fps, 230, 16);
        const ping = f >= K.ping ? 1 + 0.12 * Math.exp(-(f - K.ping) / 8) : 1;
        return (
          <div style={{ position: 'absolute', left: 50, top: 270, width: 900, opacity: Math.min(1, p * 2), transform: `scale(${lerp(p, 0.85, 1)})` }}>
            <div style={{ backgroundColor: PAPER, borderRadius: 12, borderTop: `18px solid #F2B632`, padding: '24px 32px 18px', boxShadow: '10px 14px 0 rgba(42,30,22,0.25)' }}>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: INK }}>MẸO CÁNH CỬA</div>
              {[
                [<>ドア<b style={{ color: GA }}>が</b>開いています</>, 'cửa tự mở · tự động từ'],
                [<>ドア<b style={{ color: NAVY }}>を</b>開けます</>, 'có người mở · tha động từ'],
              ].map(([jp, vi], i) => (
                <div key={i} style={{ marginTop: 14 }}>
                  <div style={{ fontFamily: JP_SERIF, fontWeight: 700, fontSize: 60, color: INK }}>{jp}</div>
                  <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 32, color: '#6B5A48' }}>{vi}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 24, display: 'flex', alignItems: 'center', gap: 18 }}>
              <div style={{ backgroundColor: '#FFD666', border: `5px solid ${INK}`, borderRadius: 18, padding: '6px 28px 0', fontFamily: FONT, fontWeight: 800, fontSize: 64, color: INK, transform: `scale(${ping})` }}>{tl.url}</div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: '#FFFFFF', backgroundColor: NAVY, borderRadius: 14, padding: '8px 18px 2px', opacity: f >= K.ping ? 1 : 0 }}>› Luyện thi · N4</div>
            </div>
            {scene.props?.teaser && <div style={{ marginTop: 18, maxWidth: 380, fontFamily: FONT, fontWeight: 800, fontSize: 36, color: '#FFFFFF', backgroundColor: 'rgba(42,30,22,0.82)', borderRadius: 12, padding: '10px 18px 4px' }}>{scene.props.teaser}</div>}
          </div>
        );
      })()}
      <div style={{ position: 'absolute', left: (phase === 'outro' ? 470 : -30) + pushX, top: phase === 'outro' ? 940 : 930, width: 560, height: 560 }}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
      </div>
      {phase === 'hook' ? (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 300, background: 'linear-gradient(180deg, rgba(30,20,12,0.6), rgba(30,20,12,0))' }}>
          <Headline scene={scene} f={f} fps={fps} top={60} size={130} accent="#FFD666" />
        </div>
      ) : (
        <TopBar tl={tl} hideUrl={phase === 'outro'} />
      )}
      {phase !== 'hook' && <Caption beat={beat} f={f} fps={fps} theme={THEME} />}
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = { jl03_door: Jl03Door };
