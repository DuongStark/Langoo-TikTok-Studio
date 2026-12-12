// `ph01-neko-kaburu` (Chuyện Của Pô): a job interview staged on a Noh theatre. Pô wears a serene Noh cat mask over his real cat face;
// every time greed shows, the mask slips. The manager only appears as a golden fan from the wings.
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { Headline, PoSprite, SetProps, TopBar, beatAt, shake } from '../kit';
import { FONT, HAND, JP_SANS, JP_SERIF } from '../ui';
import { CLAMP, Caption, CapTheme, TL, cueMap, easeOut, jaOn, lerp, sp } from './cap';

const ART = 'episodes/ph01-neko-kaburu/art/';
const INK = '#1E1712';
const SUMI = '#14100D';
const VERMILION = '#C23B22';
const GOLD = '#E0B04A';
const WASHI = '#F8F1E2';
const THEME: CapTheme = { bg: WASHI, ink: INK, hl: VERMILION, jp: '#2D4A7A', border: SUMI, radius: 6 };

// face centre and width inside Pô's box, per mood (measured on the sprites)
const FACE: Record<string, { x: number; y: number; w: number }> = {
  bow: { x: 0.5, y: 0.56, w: 0.4 },
  eat: { x: 0.52, y: 0.38, w: 0.4 },
  nervous: { x: 0.47, y: 0.38, w: 0.4 },
  default: { x: 0.5, y: 0.38, w: 0.42 },
};

const keysOf = (tl: TL) => {
  const c = cueMap(tl);
  return {
    sweep: c.at('fan_sweep', 0),
    slip: c.at('mask_slip', 30),
    real: c.at('real_cat', 50),
    maskOn: c.at('mask_on'),
    bow: c.at('bow_down'),
    tray: c.at('tray_in'),
    drop: c.at('mask_drop'),
    greedy: c.at('greedy'),
    back: c.at('mask_back'),
    growl: c.at('growl'),
    fanOpen: c.at('fan_open'),
    laugh: c.at('laugh'),
    scroll: c.at('scroll_open'),
    literal: c.at('literal'),
    stamp: c.at('meaning_stamp'),
    exIn: c.at('ex_in'),
    exMean: c.at('ex_mean'),
    hired: c.at('hired'),
    taster: c.at('taster'),
    roll: c.at('scroll_roll'),
    ping: c.at('langoo_ping'),
    managerBeat: c.beat('manager'),
  };
};
type Keys = ReturnType<typeof keysOf>;

const Stage: React.FC<{ f: number; zoom: number; dx: number; dy: number; dim?: number }> = ({ f, zoom, dx, dy, dim = 0 }) => (
  <>
    <Img
      src={staticFile(ART + 'bg_noh_stage.png')}
      style={{ position: 'absolute', left: -60 + dx, top: -40 + dy, width: 1200, height: 2000, objectFit: 'cover', transform: `scale(${zoom})`, transformOrigin: '50% 55%' }}
    />
    {/* lantern flicker */}
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 700px 900px at 50% 38%, rgba(255,200,120,${0.1 + 0.04 * Math.sin(f * 0.37)}), transparent 70%)` }} />
    {dim > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(16,10,6,${dim})` }} />}
  </>
);

/** mask state machine: x/y offset as a fraction of the face width, rotation, and whether it lies on the floor */
const maskPose = (f: number, K: Keys, phase: string) => {
  if (phase === 'hook') {
    const s = easeOut(interpolate(f, [K.slip, K.slip + 10], [0, 1], CLAMP));
    const wob = Math.sin(f * 0.4) * 3;
    return { dx: lerp(s, -0.05, -0.32), dy: lerp(s, 0.08, 0.34), rot: lerp(s, -8, -34) + wob, floor: 0, alpha: 1 };
  }
  if (phase === 'story') {
    if (f < K.maskOn) return { dx: 0, dy: -1.6, rot: 0, floor: 0, alpha: interpolate(f, [K.maskOn - 8, K.maskOn], [0, 1], CLAMP) };
    const on = easeOut(interpolate(f, [K.maskOn, K.maskOn + 8], [0, 1], CLAMP));
    if (f < K.drop) return { dx: 0, dy: lerp(on, -1.2, 0), rot: 0, floor: 0, alpha: 1 };
    if (f < K.back) {
      const t = f - K.drop;
      const fall = Math.min(1, t / 9);
      const bounce = t > 9 ? Math.abs(Math.sin((t - 9) * 0.5)) * 40 * Math.exp(-(t - 9) / 6) : 0;
      return { dx: lerp(fall, 0, 0.55), dy: lerp(fall * fall, 0, 1.0), rot: lerp(fall, 0, 96), floor: bounce, alpha: 1 };
    }
    const b = easeOut(interpolate(f, [K.back, K.back + 7], [0, 1], CLAMP));
    const jitter = f >= K.growl ? Math.sin((f - K.growl) * 1.9) * 6 * Math.exp(-(f - K.growl) / 25) : 0;
    const crooked = K.managerBeat && f >= K.managerBeat.from ? 0.12 : 0;
    return { dx: lerp(b, 0.55, crooked * 0.5), dy: lerp(b, 1.0, crooked), rot: lerp(b, 96, -9 * (crooked > 0 ? 1 : 0)) + jitter, floor: 0, alpha: 1 };
  }
  return { dx: 0, dy: 0, rot: 0, floor: 0, alpha: 0 };
};

const Mask: React.FC<{ box: { left: number; top: number; size: number }; mood: string; pose: ReturnType<typeof maskPose> }> = ({ box, mood, pose }) => {
  if (pose.alpha <= 0) return null;
  const fc = FACE[mood] ?? FACE.default;
  const w = box.size * fc.w * 1.08;
  const cx = box.left + box.size * fc.x + pose.dx * w;
  const cy = box.top + box.size * fc.y + pose.dy * w - pose.floor;
  return (
    <Img
      src={staticFile(ART + 't/prop_cat_mask.png')}
      style={{ position: 'absolute', left: cx - w / 2, top: cy - w * 0.55, width: w, opacity: pose.alpha, transform: `rotate(${pose.rot}deg)`, filter: 'drop-shadow(6px 10px 4px rgba(10,6,3,0.35))' }}
    />
  );
};

const Banner: React.FC<{ f: number }> = ({ f }) => (
  <div
    style={{
      position: 'absolute',
      left: 46,
      top: 330,
      width: 130,
      padding: '24px 0 30px',
      backgroundColor: WASHI,
      border: `3px solid ${SUMI}`,
      boxShadow: '6px 8px 0 rgba(10,6,3,0.35)',
      transformOrigin: '50% 0%',
      transform: `rotate(${Math.sin(f * 0.07) * 2.2 + (f < 60 ? Math.sin(f * 0.4) * 6 * (1 - f / 60) : 0)}deg)`,
      display: 'flex',
      justifyContent: 'center',
    }}
  >
    <div style={{ writingMode: 'vertical-rl', fontFamily: JP_SERIF, fontWeight: 900, fontSize: 96, color: SUMI, lineHeight: 1 }}>猫をかぶる</div>
    <div style={{ position: 'absolute', bottom: -22, left: 40, width: 50, height: 50, backgroundColor: VERMILION, borderRadius: 6, transform: 'rotate(8deg)' }} />
  </div>
);

const Fan: React.FC<{ f: number; K: Keys; phase: string }> = ({ f, K, phase }) => {
  let x = 1200;
  let rot = 0;
  let scale = 0.8;
  if (phase === 'hook') {
    const t = interpolate(f, [K.sweep, K.sweep + 26], [0, 1], CLAMP);
    x = lerp(easeOut(t), 1150, 640);
    rot = lerp(t, 50, -12) + Math.sin(f * 0.5) * 6;
  } else if (phase === 'story') {
    const peek = f >= K.maskOn ? 760 + Math.sin(f * 0.12) * 14 : 1200;
    x = peek;
    rot = -18 + Math.sin(f * 0.3) * 8;
    if (f >= K.fanOpen) {
      const o = easeOut(interpolate(f, [K.fanOpen, K.fanOpen + 10], [0, 1], CLAMP));
      x = lerp(o, peek, 560);
      scale = lerp(o, 0.8, 1.15);
      rot = lerp(o, -18, -6) + Math.sin(f * 0.45) * (f >= K.laugh ? 9 : 4);
    }
  } else return null;
  return (
    <Img
      src={staticFile(ART + 't/prop_fan.png')}
      style={{ position: 'absolute', left: x, top: 520, width: 520, transformOrigin: '50% 92%', transform: `rotate(${rot}deg) scale(${scale})`, filter: 'drop-shadow(8px 12px 6px rgba(10,6,3,0.4))' }}
    />
  );
};

const Bubble: React.FC<{ left: number; top: number; jp: string; kana?: string; on: number; tail: 'left' | 'right' }> = ({ left, top, jp, kana, on, tail }) => {
  if (on <= 0) return null;
  return (
    <div style={{ position: 'absolute', left, top, transform: `scale(${lerp(on, 0.6, 1)})`, opacity: Math.min(1, on * 2), transformOrigin: tail === 'left' ? '10% 100%' : '90% 100%' }}>
      <div style={{ backgroundColor: WASHI, border: `5px solid ${SUMI}`, borderRadius: 26, padding: '16px 30px 12px', boxShadow: '6px 8px 0 rgba(10,6,3,0.35)', textAlign: 'center' }}>
        <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 80, color: SUMI, whiteSpace: 'nowrap', lineHeight: 1.1 }}>{jp}</div>
        {kana && <div style={{ fontFamily: JP_SANS, fontSize: 32, color: '#6A5845', marginTop: 4 }}>{kana}</div>}
      </div>
      <svg width="60" height="46" style={{ position: 'absolute', bottom: -40, [tail]: 50 } as React.CSSProperties}>
        <polygon points={tail === 'left' ? '4,0 40,0 10,44' : '20,0 56,0 50,44'} fill={WASHI} stroke={SUMI} strokeWidth="5" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

const Growl: React.FC<{ f: number; at: number; cx: number; cy: number }> = ({ f, at, cx, cy }) => {
  if (f < at || f > at + 60) return null;
  const t = f - at;
  return (
    <>
      <svg width="1080" height="1920" style={{ position: 'absolute', left: 0, top: 0 }}>
        {[0, 1, 2].map((i) => {
          const r = 40 + ((t * 7 + i * 40) % 130);
          return <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={VERMILION} strokeWidth={8} opacity={Math.max(0, 1 - r / 170)} strokeDasharray="18 14" />;
        })}
      </svg>
      <div style={{ position: 'absolute', left: cx + 110, top: cy - 70, fontFamily: HAND, fontWeight: 800, fontSize: 78, color: VERMILION, transform: `rotate(${-8 + Math.sin(t * 0.9) * 6}deg) scale(${1 + 0.08 * Math.sin(t * 1.3)})`, WebkitTextStroke: `3px ${WASHI}`, paintOrder: 'stroke fill' }}>
        ỌC ỌC~
      </div>
    </>
  );
};

const Tray: React.FC<{ f: number; at: number; x: number; y: number; w: number }> = ({ f, at, x, y, w }) => {
  if (f < at) return null;
  const p = easeOut(interpolate(f, [at, at + 12], [0, 1], CLAMP));
  return <Img src={staticFile(ART + 't/prop_cake_tray.png')} style={{ position: 'absolute', left: lerp(p, 1100, x), top: y, width: w, filter: 'drop-shadow(6px 10px 4px rgba(10,6,3,0.4))' }} />;
};

const Scroll: React.FC<{ f: number; fps: number; K: Keys; beatId: string; on: boolean }> = ({ f, fps, K, beatId, on }) => {
  const open = sp(f, K.scroll, fps, 200, 18);
  const lit = sp(f, K.literal, fps, 300, 14);
  const st = sp(f, K.stamp, fps, 340, 12);
  const ex = beatId === 'example';
  const exP = sp(f, K.exIn, fps, 260, 15);
  const exM = sp(f, K.exMean, fps, 300, 14);
  return (
    <div style={{ position: 'absolute', left: 60, top: 280, width: 860, height: lerp(open, 40, 620), overflow: 'hidden', backgroundColor: WASHI, border: `4px solid ${SUMI}`, boxShadow: '10px 14px 0 rgba(10,6,3,0.35)' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 26, backgroundColor: '#5B3A22' }} />
      {!ex ? (
        <div style={{ padding: '60px 50px 0', textAlign: 'center' }}>
          <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 150, color: SUMI, lineHeight: 1.05, textShadow: on ? '0 0 24px rgba(224,176,74,0.7)' : 'none' }}>猫をかぶる</div>
          <div style={{ fontFamily: JP_SANS, fontSize: 40, color: '#6A5845', letterSpacing: 4 }}>ねこをかぶる · neko o kaburu</div>
          <div style={{ marginTop: 30, opacity: lit, transform: `translateY(${(1 - lit) * 20}px)`, fontFamily: FONT, fontWeight: 700, fontSize: 44, color: INK }}>
            dịch sát: <b>trùm lên mình một con mèo</b>
          </div>
          <div
            style={{
              margin: '34px auto 0',
              display: 'inline-block',
              border: `7px solid ${VERMILION}`,
              borderRadius: 14,
              padding: '8px 26px 2px',
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 44,
              whiteSpace: 'nowrap',
              color: VERMILION,
              transform: `rotate(-4deg) scale(${lerp(st, 2, 1)})`,
              opacity: Math.min(1, st * 3),
            }}
          >
            GIẢ VỜ HIỀN LÀNH, GIẤU TÍNH THẬT
          </div>
        </div>
      ) : (
        <div style={{ padding: '70px 50px 0', opacity: exP, transform: `translateY(${(1 - exP) * 30}px)` }}>
          <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 84, color: SUMI, lineHeight: 1.15, whiteSpace: 'nowrap' }}>
            上司の前では
            <br />
            <span style={{ color: VERMILION }}>猫をかぶって</span>いる
          </div>
          <div style={{ fontFamily: JP_SANS, fontSize: 32, color: '#6A5845', marginTop: 10 }}>じょうしのまえでは ねこをかぶっている</div>
          <div
            style={{
              marginTop: 36,
              display: 'inline-block',
              backgroundColor: '#FFE68A',
              padding: '12px 24px 6px',
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 40,
              whiteSpace: 'nowrap',
              color: INK,
              transform: `rotate(-2deg) scale(${lerp(exM, 0.6, 1)})`,
              opacity: Math.min(1, exM * 2),
              boxShadow: '4px 6px 0 rgba(10,6,3,0.25)',
            }}
          >
            TRƯỚC MẶT SẾP, CẬU ẤY GIẢ HIỀN LẮM
          </div>
        </div>
      )}
    </div>
  );
};

const HiredStamp: React.FC<{ f: number; fps: number; K: Keys }> = ({ f, fps, K }) => {
  const h = sp(f, K.hired, fps, 300, 13);
  const t = sp(f, K.taster, fps, 340, 11);
  return (
    <>
      {h > 0 && (
        <div style={{ position: 'absolute', left: 120, top: 330, width: 840, textAlign: 'center', transform: `scale(${lerp(h, 0.5, 1)})`, opacity: Math.min(1, h * 2) }}>
          <div style={{ display: 'inline-block', backgroundColor: WASHI, border: `5px solid ${SUMI}`, padding: '14px 34px 6px', fontFamily: FONT, fontWeight: 800, fontSize: 62, color: INK, boxShadow: '8px 10px 0 rgba(10,6,3,0.35)' }}>
            ĐÃ NHẬN VIỆC!
          </div>
        </div>
      )}
      {t > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 170,
            top: 500,
            transform: `rotate(-8deg) scale(${lerp(t, 2.2, 1)})`,
            opacity: Math.min(1, t * 3),
            border: `9px solid ${VERMILION}`,
            borderRadius: 20,
            padding: '10px 30px 2px',
            backgroundColor: 'rgba(248,241,226,0.94)',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 70,
            color: VERMILION,
            whiteSpace: 'nowrap',
          }}
        >
          CHÂN NẾM THỬ BÁNH
        </div>
      )}
    </>
  );
};

const Outro: React.FC<{ tl: TL; f: number; fps: number; K: Keys }> = ({ tl, f, fps, K }) => {
  const r = sp(f, K.roll, fps, 220, 16);
  const ping = f >= K.ping ? 1 + 0.12 * Math.exp(-(f - K.ping) / 8) : 1;
  return (
    <div style={{ position: 'absolute', left: 60, top: 280, width: 860, opacity: Math.min(1, r * 2), transform: `translateY(${(1 - r) * -60}px)` }}>
      <div style={{ backgroundColor: WASHI, border: `4px solid ${SUMI}`, boxShadow: '10px 14px 0 rgba(10,6,3,0.35)', padding: '44px 44px 34px' }}>
        <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 110, color: SUMI, lineHeight: 1 }}>猫をかぶる</div>
        <div style={{ fontFamily: JP_SANS, fontSize: 34, color: '#6A5845', marginTop: 8 }}>ねこをかぶる</div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 48, color: VERMILION, marginTop: 18 }}>= giả vờ hiền lành, giấu tính thật</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 36, color: INK, marginTop: 18 }}>
          Họ hàng: <span style={{ fontFamily: JP_SERIF }}>猫舌 · 猫背 · 猫の手も借りたい</span>
        </div>
      </div>
      <div style={{ marginTop: 28, display: 'flex', gap: 18, alignItems: 'center' }}>
        <div style={{ backgroundColor: GOLD, border: `5px solid ${SUMI}`, borderRadius: 16, padding: '6px 28px 0', fontFamily: FONT, fontWeight: 800, fontSize: 66, color: SUMI, transform: `scale(${ping})`, boxShadow: '6px 8px 0 rgba(10,6,3,0.35)' }}>
          {tl.url}
        </div>
      </div>
      <div style={{ marginTop: 18, display: 'inline-block', maxWidth: 400, backgroundColor: 'rgba(20,14,10,0.85)', color: '#FFFFFF', borderRadius: 12, padding: '10px 18px 4px', fontFamily: FONT, fontWeight: 800, fontSize: 36, lineHeight: 1.2 }}>
        gõ <span style={{ fontFamily: JP_SERIF }}>猫</span> vào ô tra
      </div>
    </div>
  );
};

const Ph01Noh: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const K = keysOf(tl);
  const hits = [K.slip, K.drop, K.growl, K.fanOpen, K.taster];
  const jx = shake(f, hits, 7);
  const jy = shake(f + 1, hits, 5);
  const local = f - scene.from;

  let box = { left: 110, top: 600, size: 860 };
  let zoom = 1.04 + local * 0.0004;
  if (phase === 'hook') {
    box = { left: 60, top: 560, size: 960 };
    zoom = interpolate(local, [0, 60], [1.42, 1.08], { ...CLAMP, easing: easeOut });
  }
  if (phase === 'lesson') box = { left: 200, top: 960, size: 600 };
  if (phase === 'outro') box = { left: 470, top: 930, size: 540 };
  const mood = beat.po;
  const pose = maskPose(f, K, phase);
  const bowDip = phase === 'story' && f >= K.bow && beat.id === 'setup' ? Math.sin(Math.min(1, (f - K.bow) / 14) * Math.PI) * 30 : 0;
  const pb = { ...box, top: box.top + bowDip };

  return (
    <AbsoluteFill style={{ backgroundColor: SUMI, overflow: 'hidden' }}>
      <Stage f={f} zoom={zoom} dx={jx * 0.4} dy={jy * 0.4} dim={phase === 'lesson' || phase === 'outro' ? 0.35 : 0} />
      {(phase === 'hook' || phase === 'story') && <Banner f={f} />}
      {phase === 'story' && <Tray f={f} at={K.tray} x={600} y={1230} w={430} />}
      {phase === 'payoff' && <Tray f={f} at={scene.from - 20} x={520} y={1160} w={500} />}
      {phase === 'lesson' && <Scroll f={f} fps={fps} K={K} beatId={beat.id} on={jaOn(beat, f)} />}
      {phase === 'payoff' && <HiredStamp f={f} fps={fps} K={K} />}
      {phase === 'outro' && <Outro tl={tl} f={f} fps={fps} K={K} />}
      <div style={{ position: 'absolute', left: pb.left + jx, top: pb.top + jy, width: pb.size, height: pb.size }}>
        <PoSprite tl={tl} mood={mood} k={f} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
      </div>
      <Mask box={{ ...pb, left: pb.left + jx, top: pb.top + jy }} mood={mood} pose={pose} />
      {phase === 'lesson' && (
        // the mask hovers over Pô's head and comes down on "trùm lên mình"
        <Mask
          box={pb}
          mood={mood}
          pose={{ dx: 0, dy: f >= K.literal && f < K.stamp + 20 ? lerp(easeOut(interpolate(f, [K.literal, K.literal + 8], [0, 1], CLAMP)), -0.75, 0) : -0.75 + Math.sin(f * 0.1) * 0.05, rot: Math.sin(f * 0.08) * 4, floor: 0, alpha: 1 }}
        />
      )}
      {phase === 'story' && <Growl f={f} at={K.growl} cx={pb.left + pb.size * 0.5} cy={pb.top + pb.size * 0.66} />}
      <Fan f={f} K={K} phase={phase} />
      {phase === 'story' && beat.id === 'setup' && <Bubble left={60} top={470} jp="よろしくお願いします" on={jaOn(beat, f) ? sp(f, beat.ja!.from, fps, 300, 14) : 0} tail="right" />}
      {phase === 'story' && beat.id === 'manager' && <Bubble left={130} top={360} jp="猫をかぶってるね" kana="ねこをかぶってるね" on={f >= beat.ja!.from ? sp(f, beat.ja!.from, fps, 300, 14) : 0} tail="right" />}
      {phase === 'hook' ? (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 360, background: 'linear-gradient(180deg, rgba(10,6,3,0.7), rgba(10,6,3,0))' }}>
          <Headline scene={scene} f={f} fps={fps} top={80} size={150} accent={GOLD} />
        </div>
      ) : (
        <TopBar tl={tl} hideUrl={phase === 'outro'} />
      )}
      {phase !== 'hook' && <Caption beat={beat} f={f} fps={fps} theme={THEME} />}
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = { ph01_noh: Ph01Noh };
