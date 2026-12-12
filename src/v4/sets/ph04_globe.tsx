// `ph04-dotakyan` (Chuyện Của Pô): the whole Christmas Eve happens inside a snow globe on a street of golden lights —
// a table for two, a bucket of fried chicken, and the chair across from Pô that stays empty. Bad news shakes the globe.
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { Headline, PoSprite, SetProps, TopBar, beatAt } from '../kit';
import { FONT, HAND, JP_SANS, JP_SERIF } from '../ui';
import { CLAMP, Caption, CapTheme, TL, cueMap, easeOut, jaOn, lerp, sp } from './cap';

const ART = 'episodes/ph04-dotakyan/art/';
const INK = '#1C1A2E';
const CREAM = '#FBF5EA';
const RED = '#C8372D';
const GOLD = '#F2C14E';
const THEME: CapTheme = { bg: CREAM, ink: INK, hl: RED, jp: '#2C4F8C', border: INK, radius: 22 };
const GLOBE = { x: 70, y: 380, w: 940 };
const GH = (GLOBE.w * 1200) / 1016;
const SPHERE = { cx: GLOBE.x + GLOBE.w * 0.5, cy: GLOBE.y + GH * 0.4, r: GLOBE.w * 0.44 };

const keysOf = (tl: TL) => {
  const c = cueMap(tl);
  return {
    shake: c.at('shake_globe', 0),
    cancelHit: c.at('cancel_hit', 30),
    lights: c.at('lights'),
    hearts: c.at('hearts'),
    bucket: c.at('bucket'),
    reserve: c.at('reserve'),
    msg: c.at('msg'),
    big: c.at('big_shake'),
    dota: c.at('dota_card'),
    split: c.at('split_go'),
    splitMean: c.at('split_mean'),
    chairFade: c.at('chair_fade'),
    bocchiMean: c.at('bocchi_mean'),
    settle: c.at('settle'),
    double: c.at('double'),
    sum: c.at('sum'),
    ping: c.at('langoo_ping'),
  };
};
type Keys = ReturnType<typeof keysOf>;

const swing = (f: number, at: number, amp: number) => (f < at ? 0 : Math.sin((f - at) * 0.55) * amp * Math.exp(-(f - at) / 18));

const Globe: React.FC<{ tl: TL; f: number; mood: string; rot: number; storm: number; showBucket: boolean; showCake: boolean; ghost: number; double: number; poScale?: number }> = ({ tl, f, mood, rot, storm, showBucket, showCake, ghost, double, poScale = 1 }) => {
  const n = 40 + Math.round(storm * 80);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `rotate(${rot}deg)`, transformOrigin: `${SPHERE.cx}px ${GLOBE.y + GH}px` }}>
      <Img src={staticFile(ART + 't/prop_snowglobe.png')} style={{ position: 'absolute', left: GLOBE.x, top: GLOBE.y, width: GLOBE.w, filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.5))' }} />
      {/* inside the glass */}
      <div style={{ position: 'absolute', left: SPHERE.cx - SPHERE.r, top: SPHERE.cy - SPHERE.r, width: SPHERE.r * 2, height: SPHERE.r * 2, borderRadius: '50%', overflow: 'hidden' }}>
        {showBucket && <Img src={staticFile(ART + 't/prop_chicken_bucket.png')} style={{ position: 'absolute', left: SPHERE.r * 1.0, top: SPHERE.r * 1.02, width: 170 * (1 + 0.2 * double), transform: `rotate(${Math.sin(f * 0.2) * 2}deg)` }} />}
        {showCake && <Img src={staticFile(ART + 't/prop_cake.png')} style={{ position: 'absolute', left: SPHERE.r * 1.28, top: SPHERE.r * 1.12, width: 150 }} />}
        <div style={{ position: 'absolute', left: SPHERE.r * 0.12, top: SPHERE.r * 0.5, width: 470 * poScale, height: 470 * poScale }}>
          <PoSprite tl={tl} mood={mood} k={f} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
        </div>
        {ghost > 0 && (
          <svg width={SPHERE.r * 2} height={SPHERE.r * 2} style={{ position: 'absolute', left: 0, top: 0 }}>
            <path transform={`translate(${SPHERE.r * 1.42} ${SPHERE.r * 0.82}) scale(1.6)`} d="M0 10 C -20 -12, -46 8, 0 40 C 46 8, 20 -12, 0 10 Z" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeDasharray="8 6" opacity={ghost} />
          </svg>
        )}
        <svg width={SPHERE.r * 2} height={SPHERE.r * 2} style={{ position: 'absolute', left: 0, top: 0 }}>
          {Array.from({ length: n }, (_, i) => {
            const sp2 = 0.6 + (i % 5) * 0.25 + storm * 4;
            const x = (i * 83 + Math.sin(f * 0.05 * (1 + storm * 3) + i) * (20 + storm * 120)) % (SPHERE.r * 2);
            const y = (i * 61 + f * sp2) % (SPHERE.r * 2);
            return <circle key={i} cx={x} cy={y} r={2.5 + (i % 3)} fill="#FFFFFF" opacity={0.85} />;
          })}
        </svg>
        <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle at 35% 25%, rgba(255,255,255,0.35), transparent 30%)' }} />
      </div>
    </div>
  );
};

const Card: React.FC<{ p: number; top: number; children: React.ReactNode; glow?: boolean }> = ({ p, top, children, glow }) =>
  p <= 0 ? null : (
    <div style={{ position: 'absolute', left: 60, right: 140, top, display: 'flex', justifyContent: 'center', transform: `scale(${lerp(p, 0.6, 1)})`, opacity: Math.min(1, p * 2) }}>
      <div style={{ backgroundColor: CREAM, border: `5px solid ${INK}`, borderRadius: 22, padding: '12px 30px 8px', boxShadow: glow ? `0 0 30px ${GOLD}` : '8px 10px 0 rgba(0,0,0,0.35)', textAlign: 'center' }}>{children}</div>
    </div>
  );

const Note: React.FC<{ p: number; text: string; left: number; top: number }> = ({ p, text, left, top }) =>
  p <= 0 ? null : (
    <div style={{ position: 'absolute', left, top, backgroundColor: '#FFE68A', padding: '10px 22px 4px', fontFamily: FONT, fontWeight: 800, fontSize: 42, color: INK, transform: `rotate(-2deg) scale(${lerp(p, 0.6, 1)})`, opacity: Math.min(1, p * 2), whiteSpace: 'nowrap', boxShadow: '4px 6px 0 rgba(0,0,0,0.3)' }}>{text}</div>
  );

const Ph04Globe: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const K = keysOf(tl);
  const local = f - scene.from;
  const ja = jaOn(beat, f);
  const rot = swing(f, K.shake, 9) + swing(f, K.cancelHit, 6) + swing(f, K.big, 12) + swing(f, K.split, 4);
  const storm = phase === 'hook' ? Math.max(0, 1 - local / 70) : f >= K.big && f < K.big + 50 ? 1 - (f - K.big) / 50 : 0;
  const zoom = phase === 'hook' ? interpolate(local, [0, 72], [1.4, 1.04], { ...CLAMP, easing: easeOut }) : 1.04;
  const showBucket = phase !== 'story' || beat.id !== 'eve' || f >= K.hearts;
  const ghost = phase === 'words' && beat.id === 'bocchi' ? interpolate(f, [K.chairFade, K.chairFade + 20], [1, 0], CLAMP) : phase === 'story' && beat.id === 'cancel' ? 1 : 0;
  const double = phase === 'payoff' ? sp(f, K.double, fps, 280, 12) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#14182E', overflow: 'hidden' }}>
      <Img src={staticFile(ART + 'bg_illumination.png')} style={{ position: 'absolute', left: -50, top: -40, width: 1180, height: 2000, objectFit: 'cover', transform: `scale(${zoom})`, filter: phase === 'words' && beat.id === 'bocchi' ? 'saturate(0.5) brightness(0.8)' : undefined }} />
      {phase === 'story' && beat.id === 'eve' && f >= K.hearts && (
        <svg width="1080" height="1920" style={{ position: 'absolute', left: 0, top: 0 }}>
          {Array.from({ length: 10 }, (_, i) => {
            const y = 1300 - ((f - K.hearts) * (3 + (i % 3)) + i * 90) % 1000;
            const x = 80 + ((i * 113) % 900);
            return <path key={i} transform={`translate(${x} ${y}) scale(${0.8 + (i % 3) * 0.3})`} d="M0 10 C -20 -12, -46 8, 0 40 C 46 8, 20 -12, 0 10 Z" fill="#FF8FA3" opacity={0.7} />;
          })}
        </svg>
      )}
      <Globe tl={tl} f={f} mood={beat.po} rot={rot} storm={storm} showBucket={showBucket} showCake={phase !== 'hook'} ghost={ghost} double={double} poScale={phase === 'payoff' ? 1.08 : 1} />

      {phase === 'story' && beat.id === 'eve' && <Note p={sp(f, K.lights, fps, 300, 14)} text="24/12 = ĐÊM CỦA CẶP ĐÔI" left={170} top={300} />}
      {phase === 'story' && beat.id === 'kfc' && (
        <>
          <Card p={beat.ja ? sp(f, beat.ja.from, fps, 300, 14) : 0} top={290} glow={ja}>
            <span style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 84, color: INK }}>ケンタッキー</span>
          </Card>
          <Note p={sp(f, K.reserve, fps, 320, 13)} text="ĐẶT TRƯỚC CẢ THÁNG" left={420} top={1250} />
        </>
      )}
      {phase === 'story' && beat.id === 'cancel' && f >= K.msg && (
        <div style={{ position: 'absolute', left: 230, top: 300, transform: `scale(${sp(f, K.msg, fps, 300, 13)}) rotate(${swing(f, K.big, 4)}deg)`, transformOrigin: '90% 100%' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: 30, border: `5px solid ${INK}`, padding: '14px 26px 10px', boxShadow: '6px 8px 0 rgba(0,0,0,0.35)' }}>
            <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 56, color: INK, whiteSpace: 'nowrap' }}>ごめん、今日行けなくなった</div>
            <div style={{ fontFamily: JP_SANS, fontSize: 28, color: '#6A6155' }}>ごめん、きょう いけなくなった</div>
          </div>
          {f >= K.big && <div style={{ marginTop: 14, display: 'inline-block', backgroundColor: '#FFE68A', padding: '8px 18px 2px', fontFamily: FONT, fontWeight: 800, fontSize: 40, color: INK, whiteSpace: 'nowrap' }}>XIN LỖI, HÔM NAY KHÔNG ĐI ĐƯỢC</div>}
        </div>
      )}
      {phase === 'words' && (beat.id === 'dota' || beat.id === 'split') && (
        <Card p={sp(f, beat.id === 'dota' ? K.dota : beat.from, fps, 320, 13)} top={280} glow={ja}>
          <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 120, color: RED, lineHeight: 1 }}>ドタキャン</div>
          {beat.id === 'split' && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 8, fontFamily: JP_SERIF, fontWeight: 900, fontSize: 54, color: INK, transform: `scale(${lerp(sp(f, K.split, fps, 300, 14), 0.6, 1)})` }}>
              <span><b style={{ color: RED }}>土</b>壇場</span>
              <span style={{ fontFamily: FONT }}>+</span>
              <span><b style={{ color: RED }}>キャン</b>セル</span>
            </div>
          )}
          {beat.id === 'split' && <div style={{ fontFamily: JP_SANS, fontSize: 28, color: '#6A6155' }}>どたんば キャンセル</div>}
        </Card>
      )}
      {phase === 'words' && beat.id === 'split' && <Note p={sp(f, K.splitMean, fps, 320, 14)} text="HỦY VÀO GIÂY CUỐI CÙNG" left={260} top={1290} />}
      {phase === 'words' && beat.id === 'dota' && f >= K.dota && <Note p={sp(f, K.dota + 6, fps, 320, 14)} text="HỦY KÈO PHÚT CHÓT" left={300} top={1290} />}
      {phase === 'words' && beat.id === 'bocchi' && (
        <>
          <Card p={beat.ja ? sp(f, beat.ja.from, fps, 300, 14) : 0} top={290} glow={ja}>
            <span style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 110, color: INK }}>クリぼっち</span>
          </Card>
          <Note p={sp(f, K.bocchiMean, fps, 320, 14)} text="NOEL LẺ BÓNG" left={360} top={1290} />
        </>
      )}
      {phase === 'payoff' && f >= K.double && (
        <div style={{ position: 'absolute', left: 300, top: 300, fontFamily: HAND, fontWeight: 800, fontSize: 84, color: GOLD, WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill', transform: `rotate(-6deg) scale(${sp(f, K.double, fps, 320, 12)})` }}>×2 PHẦN GÀ!</div>
      )}
      {phase === 'outro' && (() => {
        const p = sp(f, K.sum, fps, 230, 16);
        const ping = f >= K.ping ? 1 + 0.12 * Math.exp(-(f - K.ping) / 8) : 1;
        return (
          <div style={{ position: 'absolute', left: 50, top: 260, width: 900, opacity: Math.min(1, p * 2), transform: `scale(${lerp(p, 0.85, 1)})` }}>
            <div style={{ backgroundColor: CREAM, borderRadius: 22, border: `5px solid ${INK}`, padding: '20px 30px 16px', boxShadow: '10px 14px 0 rgba(0,0,0,0.35)' }}>
              {[
                ['ドタキャン', 'hủy kèo phút chót · 土壇場キャンセル'],
                ['クリぼっち', 'Noel lẻ bóng'],
              ].map(([jp, vi], i) => (
                <div key={i} style={{ marginTop: i ? 14 : 0 }}>
                  <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 76, color: INK, lineHeight: 1.05 }}>{jp}</div>
                  <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: RED }}>{vi}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 22, display: 'inline-block', backgroundColor: '#FFD666', border: `5px solid ${INK}`, borderRadius: 18, padding: '6px 28px 0', fontFamily: FONT, fontWeight: 800, fontSize: 66, color: INK, transform: `scale(${ping})` }}>{tl.url}</div>
          </div>
        );
      })()}
      {phase === 'hook' ? (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 360, background: 'linear-gradient(180deg, rgba(10,10,30,0.8), rgba(10,10,30,0))' }}>
          <Headline scene={scene} f={f} fps={fps} top={70} size={130} accent={GOLD} />
        </div>
      ) : (
        <TopBar tl={tl} hideUrl={phase === 'outro'} />
      )}
      {phase !== 'hook' && <Caption beat={beat} f={f} fps={fps} theme={THEME} />}
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = { ph04_globe: Ph04Globe };
