// sn01-boncau v3 — "Pô Thử Sống Kiểu Nhật #1: Nước bắn lên trần vì Pô bấm nhầm bồn cầu Nhật!"
// ZERO static slides! Every scene has a totally different cinema angle & physical gag (never pinning the same flat
// Washlet panel across 4 scenes!): Pô walks into 5-star booth -> lid flips with warm heat waves -> panel swings in 3D ->
// spaceship cockpit puts Washlet as an ANGLED 3D PILOT DASHBOARD in foreground -> EXTREME CLOSE-UP on ♪音姫 -> panel
// flies away as waterfall & music notes flood booth -> Pô bends head-first over toilet -> nozzle blasts diagonal jet ->
// water splashes slide down camera lens -> EXTREME CLOSE-UP paw slamming crimson 止 4 times -> Dutch-angle horror close-up
// on 呼出 with rotating red strobe beam -> sweeping heavenly spotlight onto 流す/大/小 -> hallway shuffle leaving growing puddle
// + wooden hanko stamp dropping from sky!
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile } from 'remotion';
import { CLAMP, Caption, Headline, LuSprite, PoSprite, SetProps, beatAt, cue, shake } from '../kit';
import { FollowToast, ImpactFlash, MangaSfx, SparkleField, SpeedLines, SweatDrops } from '../fx';
import { FONT, INK, JP_SANS, RED, YELLOW, pop } from '../ui';

const ID = 'sn01-boncau';
const A = (n: string) => staticFile(`episodes/${ID}/art/t/${n}.png`);
const B = (n: string) => staticFile(`episodes/${ID}/art/${n}.png`);
const OUT3 = Easing.out(Easing.cubic);
const IN3 = Easing.in(Easing.cubic);

const outlineText = (size: number, color = '#FFF6E0'): React.CSSProperties => ({
  fontFamily: FONT,
  fontWeight: 800,
  fontSize: size,
  lineHeight: 1.12,
  color,
  WebkitTextStroke: `${Math.round(size * 0.16)}px ${INK}`,
  paintOrder: 'stroke fill',
  textShadow: '0 7px 0 rgba(16,24,42,0.55)',
  whiteSpace: 'nowrap',
});

const jpOutline = (size: number, color = '#FFF6E0'): React.CSSProperties => ({
  fontFamily: JP_SANS,
  fontWeight: 900,
  fontSize: size,
  lineHeight: 1.12,
  color,
  WebkitTextStroke: `${Math.round(size * 0.14)}px ${INK}`,
  paintOrder: 'stroke fill',
  textShadow: '0 7px 0 rgba(16,24,42,0.55)',
  whiteSpace: 'nowrap',
});

const WaterSplashWipe: React.FC<{ p: number; f: number }> = ({ p, f }) =>
  p <= 0.01 ? null : (
    <AbsoluteFill style={{ zIndex: 58, pointerEvents: 'none' }}>
      {Array.from({ length: 8 }, (_, i) => {
        const side = i % 2 ? 1 : -1;
        const row = Math.floor(i / 2);
        return (
          <Img
            key={i}
            src={A(`splash-${i % 4}`)}
            style={{
              position: 'absolute',
              left: 540 + side * ((1 - p) * 1150 + 60) - 520,
              top: 140 + row * 440 - 380,
              width: 1040,
              height: 760,
              objectFit: 'contain',
              opacity: Math.min(1, p * 1.7),
              transform: `rotate(${f * 2 * side + i * 35}deg) scale(${0.8 + p * 0.55})`,
            }}
          />
        );
      })}
      <AbsoluteFill style={{ backgroundColor: '#5CC8FF', opacity: interpolate(p, [0.55, 1], [0, 0.92], CLAMP) }} />
    </AbsoluteFill>
  );

const wipeP = (f: number, from: number, to: number, into = true, out = true) =>
  Math.max(into ? interpolate(f, [from, from + 10], [1, 0], CLAMP) : 0, out ? interpolate(f, [to - 9, to - 1], [0, 1], CLAMP) : 0);

type BtnId = 'stop' | 'oshiri' | 'bidet' | 'otohime' | 'flush_big' | 'flush_small' | 'alarm' | null;

const BTN_MAP: Record<Exclude<BtnId, null>, { x: number; y: number; w: number; h: number; jp: string; sub?: string; color: string; fs: number }> = {
  stop:        { x: 10.6, y: 20.5, w: 10.6, h: 59.0, jp: '止',   sub: 'とめる', color: '#FFF8F0', fs: 56 },
  oshiri:      { x: 26.2, y: 20.5, w: 9.8,  h: 59.0, jp: 'お\nし\nり', color: '#FFFFFF', fs: 38 },
  bidet:       { x: 38.6, y: 20.5, w: 9.8,  h: 59.0, jp: 'ビ\nデ',     color: '#FFFFFF', fs: 40 },
  otohime:     { x: 53.3, y: 48.0, w: 12.1, h: 22.0, jp: '♪音姫',      color: '#FFFFFF', fs: 28 },
  flush_big:   { x: 61.3, y: 19.3, w: 13.0, h: 23.6, jp: '流す', sub: '大', color: '#1E293B', fs: 34 },
  flush_small: { x: 76.6, y: 19.3, w: 13.0, h: 23.6, jp: '小',   sub: '流す', color: '#1E293B', fs: 40 },
  alarm:       { x: 74.7, y: 53.6, w: 15.8, h: 29.0, jp: '呼出',       color: '#FFF9C4', fs: 36 },
};

const WashletPanel: React.FC<{
  width?: number;
  active?: BtnId;
  spotlight?: BtnId;
  f: number;
  style?: React.CSSProperties;
}> = ({ width = 960, active = null, spotlight = null, f, style }) => {
  const height = Math.round(width * (706 / 1310));
  const scale = width / 960;
  const pulse = 0.5 + 0.5 * Math.sin(f * 0.45);
  return (
    <div style={{ position: 'absolute', width, height, ...style }}>
      <Img src={A('washlet-panel')} style={{ width, height, objectFit: 'contain', filter: 'drop-shadow(0 18px 18px rgba(10,16,32,0.65))' }} />
      {(Object.keys(BTN_MAP) as Array<Exclude<BtnId, null>>).map((key) => {
        const b = BTN_MAP[key];
        const isAct = active === key;
        const isSpot = spotlight === key;
        const dim = spotlight !== null && !isSpot && !(spotlight === 'flush_big' && key === 'flush_small');
        return (
          <div
            key={key}
            style={{
              position: 'absolute',
              left: `${b.x}%`,
              top: `${b.y}%`,
              width: `${b.w}%`,
              height: `${b.h}%`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              borderRadius: key === 'alarm' ? 999 : 16,
              background: isAct ? 'rgba(255,255,255,0.32)' : dim ? 'rgba(10,16,28,0.54)' : 'transparent',
              boxShadow: isAct
                ? `0 0 ${24 + pulse * 22}px #FFE066, inset 0 0 16px rgba(255,255,255,0.8)`
                : isSpot
                ? `0 0 ${26 + pulse * 24}px #FFE066`
                : 'none',
              transform: isAct ? 'scale(0.89)' : isSpot ? `scale(${1.05 + pulse * 0.05})` : 'scale(1)',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                fontFamily: JP_SANS,
                fontWeight: 900,
                fontSize: Math.round(b.fs * scale),
                lineHeight: 1.05,
                color: b.color,
                whiteSpace: 'pre-line',
                textShadow: b.color === '#1E293B' ? '0 1px 0 rgba(255,255,255,0.8)' : '0 2px 3px rgba(0,0,0,0.55)',
              }}
            >
              {b.jp}
            </div>
            {b.sub && (
              <div style={{ fontFamily: JP_SANS, fontWeight: 800, fontSize: Math.round(22 * scale), color: b.color === '#1E293B' ? '#0F172A' : '#FFE082', marginTop: 2 }}>
                {b.sub}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const Cap: React.FC<{ scene: SetProps['scene']; f: number; fps: number; bottom?: number }> = ({ scene, f, fps, bottom = 1615 }) => {
  const beat = beatAt(scene, f);
  const ja = beat.ja;
  if (ja && f >= ja.from - 2 && (f <= ja.to + 3 || beat.to - ja.to < 20)) return null;
  return (
    <AbsoluteFill style={{ zIndex: 52, pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: bottom - 230,
          height: 350,
          background: 'linear-gradient(transparent, rgba(12,18,34,0.58) 38%, rgba(12,18,34,0.62) 82%, transparent)',
        }}
      />
      <Caption beat={beat} f={f} fps={fps} bottom={bottom} />
    </AbsoluteFill>
  );
};

// ══════════════════ 1. sn01_jet_hook — Water jet blasts Pô & wet hat skyward right in 0..2s! ══════════════════
const JetHook: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const jetAt = cue(scene, 'jet') ?? scene.from + 12;
  const sh = shake(f, [jetAt], 32);
  const jetP = interpolate(f, [jetAt - 2, jetAt + 14], [0.28, 1], { ...CLAMP, easing: OUT3 });

  const zoom = interpolate(k, [0, 74], [1.46, 1.06], CLAMP);
  const rot = interpolate(k, [0, 74], [4.5, -3.5], CLAMP);
  const cam = `translate(${sh}px, ${sh * 0.5}px) rotate(${rot}deg) scale(${zoom})`;
  const hatY = interpolate(f, [scene.from, jetAt, jetAt + 34], [540, 400, 190], CLAMP);
  const hatRot = interpolate(k, [0, 74], [-18, 380], CLAMP);

  return (
    <AbsoluteFill style={{ backgroundColor: '#1B2434', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: cam, transformOrigin: '50% 55%' }}>
        <Img src={B('bg-toilet-luxury')} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920 }} />
        <Img src={A('toilet-open')} style={{ position: 'absolute', left: 540 - 250, top: 1120, width: 500, zIndex: 8, filter: 'drop-shadow(0 18px 14px rgba(18,22,30,0.4))' }} />
        <PoSprite tl={tl} mood="panic" k={f} style={{ left: 195 + Math.sin(k * 0.75) * 22, top: 790 - jetP * 135, width: 660, height: 660, zIndex: 12 }} />
        <Img
          src={A('water-jet')}
          style={{
            position: 'absolute',
            left: 540 - 295,
            top: interpolate(jetP, [0, 1], [1360, 420]),
            width: 590,
            height: 1180,
            objectFit: 'contain',
            zIndex: 18,
            transform: `scaleX(${0.9 + 0.12 * Math.sin(k * 0.95)})`,
            filter: 'drop-shadow(0 0 24px rgba(90,200,255,0.75))',
          }}
        />
        <Img
          src={A('wet-hat')}
          style={{
            position: 'absolute',
            left: 540 - 190 + Math.sin(k * 0.35) * 48,
            top: hatY,
            width: 380,
            zIndex: 22,
            transform: `rotate(${hatRot}deg)`,
            filter: 'drop-shadow(0 14px 12px rgba(10,16,32,0.5))',
          }}
        />
        {[0, 1, 2, 3].map((i) => {
          const x = [150, 930, 210, 890][i] + Math.sin(k * 0.28 + i) * 65;
          const y = [920, 980, 1340, 1280][i] - k * 8;
          return (
            <Img
              key={i}
              src={A(`splash-${i}`)}
              style={{
                position: 'absolute',
                left: x - 200,
                top: y - 160,
                width: 400,
                zIndex: 20,
                transform: `rotate(${k * (i % 2 ? 3.5 : -3.5)}deg) scale(${0.85 + 0.22 * Math.sin(k * 0.4 + i)})`,
              }}
            />
          );
        })}
      </AbsoluteFill>

      <WashletPanel width={420} active="oshiri" f={f} style={{ right: 28, bottom: 82, transform: 'rotate(-5deg)', zIndex: 28 }} />
      <SpeedLines f={f} at={scene.from} color="#BAE6FD" opacity={0.36} count={30} cy={960} innerR={260} />
      <ImpactFlash f={f} at={jetAt} cx={540} cy={920} color="#7DD3FC" flashBg />
      <div style={{ position: 'absolute', inset: 0, zIndex: 35, pointerEvents: 'none' }}>
        <Headline scene={scene} f={f} fps={fps} top={120} accent="#7DD3FC" size={140} />
      </div>
      <WaterSplashWipe p={wipeP(f, scene.from, scene.to, false, true)} f={f} />
    </AbsoluteFill>
  );
};

// ══════════════════ 2. sn01_luxury_welcome — Pô hops into booth -> lid opens with rising golden warm waves -> freeze whip + 3D angled panel swings in! ══════════════════
const LuxuryWelcome: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const beat = beatAt(scene, f);
  const openAt = cue(scene, 'lid_open') ?? scene.from + 34;
  const warmAt = cue(scene, 'warm') ?? scene.from + 90;
  const frzAt = cue(scene, 'freeze') ?? scene.beats[1]?.from ?? scene.from + 140;
  const isBeat2 = beat.id === 'chao2';
  const sh = shake(f, [openAt, frzAt], 16);

  const walkP = interpolate(k, [0, 32], [0, 1], { ...CLAMP, easing: OUT3 });
  const openP = pop(f, openAt, fps, 240, 12);
  const frzP = pop(f, frzAt, fps, 250, 11);

  // Camera glides smoothly in, then WHIP-PANS right toward the wall panel on freeze!
  const zoom = interpolate(k, [0, scene.to - scene.from], [1.02, 1.15], CLAMP) + (isBeat2 ? 0.08 : 0);
  const panX = (isBeat2 ? -65 : Math.sin(k * 0.05) * 20) + sh;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: '#1E1A15' }}>
      <AbsoluteFill style={{ transform: `translate(${panX}px, ${sh * 0.4}px) scale(${zoom})`, transformOrigin: '50% 55%' }}>
        <Img
          src={B('bg-toilet-luxury')}
          style={{
            position: 'absolute',
            inset: 0,
            width: 1080,
            height: 1920,
            filter: isBeat2 ? 'saturate(0.5) brightness(0.76)' : undefined,
          }}
        />

        {/* Rising warm golden waves floating continuously off the heated 5-star seat! */}
        {f >= warmAt && !isBeat2 && (
          <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, zIndex: 15, pointerEvents: 'none' }}>
            {[0, 1, 2, 3, 4].map((i) => {
              const cyc = (((f - warmAt) * 1.4 + i * 16) % 60) / 60;
              const x = 390 + i * 75 + Math.sin(cyc * Math.PI * 2 + i) * 20;
              const y = 1140 - cyc * 340;
              return (
                <path
                  key={i}
                  d={`M ${x} ${y} q 18 -24 0 -48 q -18 -24 0 -48`}
                  fill="none"
                  stroke="#FFD166"
                  strokeWidth="9"
                  strokeLinecap="round"
                  opacity={Math.sin(cyc * Math.PI) * 0.85}
                />
              );
            })}
          </svg>
        )}

        <Img
          src={A(f >= openAt ? 'toilet-open' : 'toilet-closed')}
          style={{
            position: 'absolute',
            left: 540 - 275,
            top: f >= openAt ? 865 : 1070,
            width: 550,
            zIndex: 14,
            transform: `scale(${f >= openAt ? interpolate(openP, [0, 1], [0.9, 1]) : 1})`,
            filter: 'drop-shadow(0 18px 14px rgba(30,22,14,0.38))',
          }}
        />

        {/* Pô physically hops into the restroom from the left edge! */}
        <PoSprite
          tl={tl}
          mood={beat.po}
          k={f}
          style={{
            left: interpolate(walkP, [0, 1], [-380, 45]),
            top: 840 - (walkP < 1 ? Math.abs(Math.sin(walkP * Math.PI * 3)) * 55 : 0),
            width: 580,
            height: 580,
            zIndex: 18,
          }}
        />
      </AbsoluteFill>

      {/* Beat 2: Question marks drift upward + Washlet panel swings in 3D from the right wall! */}
      {isBeat2 &&
        [0, 1, 2, 3].map((i) => {
          const cyc = (((f - frzAt) * 1.4 + i * 14) % 54) / 54;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 160 + i * 155 + Math.sin(f * 0.16 + i) * 35,
                top: 980 - cyc * 520,
                ...outlineText(96 + (i % 2) * 30, YELLOW),
                opacity: Math.sin(cyc * Math.PI),
                transform: `rotate(${Math.sin(f * 0.12 + i) * 18}deg)`,
                zIndex: 24,
              }}
            >
              ?
            </div>
          );
        })}

      {isBeat2 && (
        <WashletPanel
          width={560}
          f={f}
          style={{
            right: interpolate(frzP, [0, 1], [-580, 28]),
            top: 430,
            transform: 'perspective(900px) rotateY(-24deg) rotate(-3deg)',
            zIndex: 26,
          }}
        />
      )}

      {f >= openAt && !isBeat2 && (
        <div style={{ position: 'absolute', left: 30, right: 30, top: 265, textAlign: 'center', zIndex: 24 }}>
          <div style={outlineText(74, YELLOW)}>{f >= warmAt ? 'GHẾ ẤM NHƯ KHÁCH SẠN 5★' : 'TỰ BẬT NẮP CHÀO!!'}</div>
        </div>
      )}
      {isBeat2 && (
        <div style={{ position: 'absolute', left: 30, right: 30, top: 240, textAlign: 'center', zIndex: 28, transform: `scale(${interpolate(frzP, [0, 1], [1.45, 1])})` }}>
          <div style={outlineText(82, '#FF6B4A')}>NÚT XẢ NƯỚC ĐÂU?!</div>
        </div>
      )}

      <SparkleField f={f} at={openAt} color={YELLOW} />
      {isBeat2 && <MangaSfx f={f} fps={fps} at={frzAt} kind="bikkuri" x={320} y={760} size={62} />}
      <Cap scene={scene} f={f} fps={fps} />
      <WaterSplashWipe p={wipeP(f, scene.from, scene.to, true, false)} f={f} />
    </AbsoluteFill>
  );
};

// ══════════════════ 3. sn01_cockpit — HYPER-SPACE COCKPIT: Pô in pilot chair BEHIND a 3D-tilted foreground Washlet console! ══════════════════
const CockpitScene: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const enterP = interpolate(k, [0, 14], [0, 1], { ...CLAMP, easing: OUT3 });
  const zoom = interpolate(k, [0, 160], [1.34, 1.04], CLAMP);
  const camRot = Math.sin(k * 0.06) * 2.5;
  const scanY = 240 + ((k * 16) % 720);

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A1224', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `rotate(${camRot}deg) scale(${zoom})`, transformOrigin: '50% 45%' }}>
        <Img src={B('bg-cockpit')} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920 }} />
      </AbsoluteFill>

      {/* Flying starfield warp streaks across upper galaxy canopy! */}
      <SpeedLines f={f} at={scene.from} color="#7DD3FC" opacity={0.28} count={32} cy={620} innerR={180} />

      {/* Glowing cyan sci-fi radar scanline sweeping the canopy */}
      <div
        style={{
          position: 'absolute',
          left: 120,
          right: 120,
          top: scanY,
          height: 6,
          background: 'linear-gradient(90deg, transparent, #38BDF8, transparent)',
          boxShadow: '0 0 18px #38BDF8',
          opacity: 0.65,
          zIndex: 14,
        }}
      />

      {/* Floating holographic mystery Japanese symbols drifting across the starry canopy! */}
      {['止', 'おしり', '音姫', '呼出', '流す'].map((sym, i) => {
        const ang = k * 0.04 + (i / 5) * Math.PI * 2;
        const x = 540 + Math.cos(ang) * 320;
        const y = 470 + Math.sin(ang) * 145;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              transform: 'translate(-50%,-50%)',
              ...jpOutline(58, i % 2 ? '#7DD3FC' : YELLOW),
              opacity: 0.72 + 0.25 * Math.sin(k * 0.2 + i),
              zIndex: 16,
            }}
          >
            {sym}
          </div>
        );
      })}

      {/* Nervous Pô sitting IN the cockpit seat behind the foreground dashboard! */}
      <PoSprite tl={tl} mood="nervous" k={f} style={{ left: 215 + Math.sin(k * 0.25) * 18, top: 515, width: 640, height: 640, zIndex: 18 }} />
      <SweatDrops f={f} at={scene.from + 12} cx={540} cy={640} />

      {/* 3D-TILTED FOREGROUND SPACESHIP DASHBOARD (completely different framing from every other scene!) */}
      <WashletPanel
        width={1020}
        f={f}
        style={{
          left: 30,
          top: interpolate(enterP, [0, 1], [1920, 935]),
          transform: 'perspective(760px) rotateX(26deg)',
          zIndex: 24,
        }}
      />

      <div style={{ position: 'absolute', left: 30, right: 30, top: 155, textAlign: 'center', zIndex: 28 }}>
        <span style={outlineText(62, '#7DD3FC')}>BUỒNG LÁI TÀU VŨ TRỤ?!</span>
      </div>

      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

// ══════════════════ 4. sn01_wrong_buttons — 2 COMPLETELY DIFFERENT SHOTS!
// Beat 1: EXTREME CLOSE-UP pressing ♪音姫 -> panel FLIES AWAY -> giant waterfall + 8 musical notes flood booth!
// Beat 2: Pô leans head-first over toilet -> nozzle shoots diagonal jet -> splashes hit lens -> EXTREME CLOSE-UP slamming crimson 止 4x! ══════════════════
const WrongButtons: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const beat = beatAt(scene, f);
  const wfAt = cue(scene, 'waterfall') ?? scene.from + 34;
  const sprayAt = cue(scene, 'spray') ?? scene.beats[1]?.from ?? scene.from + 185;
  const stopAt = cue(scene, 'slam_stop') ?? sprayAt + 78;
  const isBeat2 = beat.id === 'nham2';
  const sh = shake(f, [wfAt, sprayAt, stopAt, stopAt + 8, stopAt + 16, stopAt + 24], 26);

  // Beat 1 sub-cuts: 0..wfAt = extreme close-up on ♪音姫; wfAt+ = panel flies away, waterfall floods screen!
  const wfOut = interpolate(f, [wfAt - 2, wfAt + 10], [0, 1], { ...CLAMP, easing: IN3 });
  const wfP = pop(f, wfAt, fps, 240, 11);

  // Beat 2 sub-cuts: sprayAt..stopAt = toilet-side POV Pô bending down blasted by nozzle; stopAt+ = EXTREME CLOSE-UP slamming 止!
  const nozP = pop(f, sprayAt, fps, 280, 10);
  const stopP = pop(f, stopAt, fps, 280, 10);
  const slamBeat = f >= stopAt ? Math.abs(Math.sin((f - stopAt) * 0.85)) : 0;

  return (
    <AbsoluteFill style={{ transform: `translate(${sh}px, ${sh * 0.45}px)`, backgroundColor: '#121B2E', overflow: 'hidden' }}>
      {/* ─── BEAT 1: EXTREME CLOSE-UP ON ♪音姫 -> THEN FULL WATERFALL FLOOD! ─── */}
      {!isBeat2 && (
        <>
          <Img
            src={B('bg-toilet-luxury')}
            style={{
              position: 'absolute',
              inset: 0,
              width: 1080,
              height: 1920,
              transform: `scale(${interpolate(k, [0, 180], [1.06, 1.18], CLAMP)})`,
              filter: f >= wfAt ? 'hue-rotate(15deg) brightness(0.86)' : 'brightness(0.75)',
            }}
          />

          {/* Extreme zoom on lilac ♪音姫 button -> flies off top once waterfall triggers! */}
          {wfOut < 0.99 && (
            <AbsoluteFill style={{ transform: `translateY(${-wfOut * 1400}px)`, zIndex: 22 }}>
              <WashletPanel width={1680} active={f >= wfAt - 12 ? 'otohime' : null} spotlight="otohime" f={f} style={{ left: -455, top: 280 }} />
              <Img
                src={A('po-paw')}
                style={{
                  position: 'absolute',
                  left: interpolate(f, [scene.from, wfAt - 10], [880, 520], CLAMP),
                  top: interpolate(f, [scene.from, wfAt - 10], [1080, 740], CLAMP),
                  width: 520,
                  transform: 'rotate(-8deg)',
                  filter: 'drop-shadow(0 18px 14px rgba(0,0,0,0.6))',
                }}
              />
            </AbsoluteFill>
          )}

          {/* Once waterfall hits: FULL BOOTH FLOODED WITH RUSHING MOUNTAIN WATERFALL & FLYING MUSICAL NOTES! */}
          {f >= wfAt && (
            <>
              <Img
                src={A('waterfall')}
                style={{
                  position: 'absolute',
                  left: 220,
                  top: 390,
                  width: 880,
                  zIndex: 14,
                  transform: `scale(${interpolate(wfP, [0, 1], [0.25, 1.06])})`,
                  filter: 'drop-shadow(0 20px 18px rgba(8,14,30,0.55))',
                }}
              />
              {/* Swirling water waves rushing across bottom */}
              {[0, 1, 2, 3].map((i) => (
                <Img
                  key={i}
                  src={A(`splash-${i}`)}
                  style={{
                    position: 'absolute',
                    left: -120 + i * 330 + Math.sin(k * 0.25 + i) * 55,
                    top: 1120 + Math.cos(k * 0.3 + i) * 28,
                    width: 480,
                    zIndex: 20,
                    opacity: 0.9,
                  }}
                />
              ))}
              {/* 8 Musical notes floating upward all across screen */}
              {['♪', '♫', '♩', '♬', '♪', '♫', '♬', '♪'].map((note, i) => {
                const cyc = (((f - wfAt) * 1.6 + i * 11) % 64) / 64;
                return (
                  <div
                    key={i}
                    style={{
                      position: 'absolute',
                      left: 110 + i * 125 + Math.sin(cyc * 6 + i) * 45,
                      top: 1120 - cyc * 880,
                      ...outlineText(94, i % 2 ? YELLOW : '#7DD3FC'),
                      opacity: Math.sin(cyc * Math.PI),
                      transform: `rotate(${Math.sin(k * 0.2 + i) * 20}deg)`,
                      zIndex: 24,
                    }}
                  >
                    {note}
                  </div>
                );
              })}
              <PoSprite
                tl={tl}
                mood="shock"
                k={f}
                style={{
                  left: interpolate(wfP, [0, 1], [240, 20]),
                  top: 760 + Math.sin(k * 0.4) * 14,
                  width: 620,
                  height: 620,
                  zIndex: 18,
                }}
              />
              <div style={{ position: 'absolute', left: 30, right: 30, top: 215, textAlign: 'center', zIndex: 28 }}>
                <span style={outlineText(62, '#7DD3FC')}>♪ 音姫 · TIẾNG SUỐI CHE NGẠI!!</span>
              </div>
              <FollowToast f={f} fps={fps} at={wfAt + 12} top={92} title="Theo dõi Pô" subtitle="Tập mới 11:30 hằng ngày" />
            </>
          )}
        </>
      )}

      {/* ─── BEAT 2: PÔ BENDS OVER TOILET -> NOZZLE BLASTS FACE -> EXTREME CLOSE-UP SLAMMING 止 4x! ─── */}
      {isBeat2 && (
        <>
          <Img
            src={B('bg-toilet-luxury')}
            style={{
              position: 'absolute',
              inset: 0,
              width: 1080,
              height: 1920,
              transform: `scale(${f >= stopAt ? 1.24 : 1.12})`,
              filter: f >= stopAt ? 'brightness(0.55) blur(4px)' : undefined,
            }}
          />

          {/* Sub-shot 2A (before stopAt): Toilet POV — Pô bends head-first peering in, nozzle blasts water straight at Pô! */}
          {f < stopAt && (
            <>
              <Img src={A('toilet-open')} style={{ position: 'absolute', left: 60, top: 1060, width: 520, zIndex: 12 }} />
              <Img
                src={A('nozzle-arm')}
                style={{
                  position: 'absolute',
                  left: interpolate(nozP, [0, 1], [-420, 40]),
                  top: 990,
                  width: 480,
                  zIndex: 18,
                  filter: 'drop-shadow(0 14px 12px rgba(0,0,0,0.45))',
                }}
              />
              {f >= sprayAt && (
                <Img
                  src={A('water-jet')}
                  style={{
                    position: 'absolute',
                    left: 260,
                    top: 520,
                    width: 560,
                    height: 980,
                    objectFit: 'contain',
                    zIndex: 22,
                    transform: `rotate(42deg) scaleX(${0.9 + 0.14 * Math.sin(k * 1.1)})`,
                  }}
                />
              )}
              {/* Pô tilted forward peering down -> knocked flying backward on spray! */}
              <PoSprite
                tl={tl}
                mood="panic"
                k={f}
                style={{
                  left: f >= sprayAt ? interpolate(f, [sprayAt, sprayAt + 14], [320, 460], CLAMP) : 320,
                  top: f >= sprayAt ? interpolate(f, [sprayAt, sprayAt + 14], [690, 580], CLAMP) : 690,
                  width: 640,
                  height: 640,
                  transform: `rotate(${f >= sprayAt ? interpolate(f, [sprayAt, sprayAt + 12], [-22, 18], CLAMP) : -22}deg)`,
                  zIndex: 20,
                }}
              />
              {/* Water splashes splatting right onto the camera lens and dripping down! */}
              {f >= sprayAt + 4 &&
                [0, 1, 2].map((i) => {
                  const dt = f - (sprayAt + 4 + i * 3);
                  return (
                    <Img
                      key={i}
                      src={A(`splash-${i}`)}
                      style={{
                        position: 'absolute',
                        left: [80, 560, 290][i],
                        top: [260, 420, 740][i] + Math.max(0, dt) * 6,
                        width: 460,
                        opacity: 0.9,
                        zIndex: 26,
                      }}
                    />
                  );
                })}
            </>
          )}

          {/* Sub-shot 2B (at stopAt+): EXTREME CLOSE-UP ON GIANT CRIMSON 止 BUTTON — PAW SLAMS 4 TIMES! */}
          {f >= stopAt && (
            <>
              <WashletPanel
                width={1750}
                active={slamBeat > 0.45 ? 'stop' : null}
                spotlight="stop"
                f={f}
                style={{
                  left: 80,
                  top: 315,
                  transform: `scale(${interpolate(stopP, [0, 1], [1.25, 1])}) rotate(-3deg)`,
                  zIndex: 20,
                }}
              />
              <Img
                src={A('po-paw')}
                style={{
                  position: 'absolute',
                  left: 330 - slamBeat * 70,
                  top: 630 - slamBeat * 75,
                  width: 580,
                  transform: `rotate(${-12 - slamBeat * 14}deg)`,
                  zIndex: 28,
                  filter: 'drop-shadow(0 18px 14px rgba(0,0,0,0.65))',
                }}
              />
              <SpeedLines f={f} at={stopAt} color="#FF5C5C" opacity={0.36} count={30} cy={720} innerR={240} />
              <ImpactFlash f={f} at={stopAt} cx={360} cy={720} color="#FFE066" flashBg />
              <div
                style={{
                  position: 'absolute',
                  left: 30,
                  right: 30,
                  top: 175,
                  textAlign: 'center',
                  zIndex: 34,
                  transform: `scale(${1 + slamBeat * 0.1})`,
                }}
              >
                <div style={jpOutline(66, '#FF5C5C')}>止 (とめる) = DỪNG LẠI!!</div>
              </div>
            </>
          )}
        </>
      )}

      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

// ══════════════════ 5. sn01_alarm_miss — DUTCH-ANGLE HORROR CLOSE-UP ON 呼出 + ROTATING RED SIREN BEAM + PAW CREEPING 1mm AWAY THEN WHIPPING BACK! ══════════════════
const AlarmMiss: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const hovAt = cue(scene, 'hover_red') ?? scene.from + 14;
  const pullAt = cue(scene, 'pull_back') ?? scene.from + 96;
  const sh = shake(f, [hovAt, pullAt], 22);
  const redPulse = 0.4 + 0.6 * Math.abs(Math.sin(k * 0.6));
  const pulled = f >= pullAt;
  const pullP = interpolate(f, [pullAt, pullAt + 12], [0, 1], { ...CLAMP, easing: OUT3 });

  // Slow suspenseful horror push-in toward the deadly crimson alarm circle!
  const creepZoom = interpolate(f, [scene.from, pullAt], [1.0, 1.18], CLAMP);

  return (
    <AbsoluteFill style={{ transform: `translate(${sh}px, ${sh * 0.45}px)`, backgroundColor: '#1E080B', overflow: 'hidden' }}>
      <Img src={B('bg-cockpit')} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920, filter: 'saturate(0.35) brightness(0.38)' }} />

      {/* Rotating red security spotlight sweeping the entire frame! */}
      <div
        style={{
          position: 'absolute',
          left: 185,
          top: 280,
          width: 1500,
          height: 380,
          transformOrigin: '0% 50%',
          transform: `translate(0,-50%) rotate(${k * 9 - 20}deg)`,
          background: 'linear-gradient(90deg, rgba(255,35,35,0.6), rgba(255,35,35,0))',
          pointerEvents: 'none',
          zIndex: 11,
        }}
      />

      <AbsoluteFill style={{ background: `radial-gradient(circle at 55% 50%, transparent 28%, rgba(220,20,20,${0.32 + redPulse * 0.38}) 100%)`, pointerEvents: 'none', zIndex: 13 }} />

      {/* Rocking red strobe alarm bell upper-left */}
      <Img
        src={A('alarm-bell')}
        style={{
          position: 'absolute',
          left: 48,
          top: 145,
          width: 260,
          transform: `rotate(${Math.sin(k * 0.7) * 10}deg)`,
          zIndex: 22,
          filter: `drop-shadow(0 0 ${26 + redPulse * 38}px rgba(255,40,30,0.95))`,
        }}
      />

      <div style={{ position: 'absolute', left: 315, right: 30, top: 165, zIndex: 24 }}>
        <div style={jpOutline(66, '#FFE066')}>呼出 (よびだし)</div>
        <div style={outlineText(46, '#FF5C5C')}>GỌI BẢO VỆ CỨU HỘ!!</div>
      </div>

      {/* DUTCH-ANGLE EXTREME CLOSE-UP strictly on the bottom-right crimson 呼出 circle! */}
      <AbsoluteFill style={{ transform: `scale(${creepZoom}) rotate(-5deg)`, transformOrigin: '60% 56%', zIndex: 18 }}>
        <WashletPanel
          width={1720}
          spotlight="alarm"
          active={!pulled && f >= hovAt ? 'alarm' : null}
          f={f}
          style={{ left: -815, top: 325 }}
        />
        {/* Pulsing concentric radar rings around 呼出 */}
        {[0, 1, 2].map((i) => {
          const cyc = ((k * 1.4 + i * 16) % 48) / 48;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 605 - cyc * 240,
                top: 955 - cyc * 240,
                width: cyc * 480,
                height: cyc * 480,
                borderRadius: 999,
                border: '7px solid #FF4D4D',
                opacity: 1 - cyc,
                pointerEvents: 'none',
              }}
            />
          );
        })}
      </AbsoluteFill>

      {/* Trembling paw creeping closer millimeter by millimeter -> WHIPS AWAY on pullAt! */}
      <Img
        src={A('po-paw')}
        style={{
          position: 'absolute',
          left: pulled ? interpolate(pullP, [0, 1], [590, 1220]) : interpolate(f, [scene.from, pullAt], [820, 595], CLAMP) + Math.sin(k * 2.1) * 12,
          top: pulled ? interpolate(pullP, [0, 1], [855, 1260]) : interpolate(f, [scene.from, pullAt], [1045, 860], CLAMP) + Math.cos(k * 2.3) * 9,
          width: 500,
          zIndex: 28,
          filter: 'drop-shadow(0 16px 14px rgba(0,0,0,0.7))',
        }}
      />

      <PoSprite tl={tl} mood="dizzy" k={f} style={{ left: 20, top: 895, width: 440, height: 440, zIndex: 22 }} />
      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

// ══════════════════ 6. sn01_flush_hero — Sweeping spotlight zooms tight onto silver 流す/大/小 -> panel exits -> swirling sparkling clean flush! ══════════════════
const FlushHero: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const beat = beatAt(scene, f);
  const spotAt = cue(scene, 'spotlight') ?? scene.from + 10;
  const pressAt = cue(scene, 'press_flush') ?? scene.beats[1]?.from ?? scene.from + 140;
  const flushAt = cue(scene, 'flush_sound') ?? pressAt + 18;
  const pressP = pop(f, pressAt, fps, 260, 11);
  // Once flushed, the zoomed panel glides upward out of view revealing the sparkling clean toilet & celebrating Pô!
  const panelOut = interpolate(f, [flushAt - 2, flushAt + 12], [0, 1], { ...CLAMP, easing: IN3 });

  return (
    <AbsoluteFill style={{ backgroundColor: '#121C2E', overflow: 'hidden' }}>
      <Img
        src={B('bg-toilet-luxury')}
        style={{
          position: 'absolute',
          inset: 0,
          width: 1080,
          height: 1920,
          transform: `scale(${interpolate(k, [0, 210], [1.04, 1.14], CLAMP)})`,
          filter: `brightness(${f >= flushAt ? 1.05 : 0.48})`,
        }}
      />

      {/* Sweeping heavenly golden spotlight beam */}
      <div
        style={{
          position: 'absolute',
          left: 340 + Math.sin(k * 0.08) * 35,
          top: -80,
          width: 580,
          height: 1120,
          background: 'linear-gradient(180deg, rgba(255,232,128,0.48) 0%, rgba(255,232,128,0.18) 65%, transparent 100%)',
          clipPath: 'polygon(28% 0%, 72% 0%, 100% 100%, 0% 100%)',
          pointerEvents: 'none',
          zIndex: 12,
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: 30,
          right: 30,
          top: 135,
          textAlign: 'center',
          zIndex: 28,
          transform: `scale(${interpolate(pop(f, spotAt, fps, 260, 11), [0, 1], [0.7, 1])})`,
        }}
      >
        <div style={jpOutline(42, '#7DD3FC')}>ながす</div>
        <div style={jpOutline(122, YELLOW)}>流す · 大 / 小</div>
        <div style={{ ...outlineText(60, '#7CFF9B'), marginTop: 4 }}>NÚT XẢ NƯỚC CỨU MẠNG!</div>
      </div>

      {/* Zoomed-in close-up specifically on the silver 流す/大/小 buttons -> exits cleanly on flush! */}
      {panelOut < 0.99 && (
        <AbsoluteFill style={{ transform: `translateY(${-panelOut * 1200}px)`, zIndex: 18 }}>
          <WashletPanel width={1420} spotlight="flush_big" active={f >= pressAt ? 'flush_big' : null} f={f} style={{ left: -475, top: 375 }} />
          {f >= pressAt - 12 && (
            <Img
              src={A('po-paw')}
              style={{
                position: 'absolute',
                left: interpolate(pressP, [0, 1], [940, 485]),
                top: interpolate(pressP, [0, 1], [1040, 560]),
                width: 470,
                filter: 'drop-shadow(0 16px 14px rgba(0,0,0,0.55))',
              }}
            />
          )}
        </AbsoluteFill>
      )}

      {/* After flush press: sparkling clean toilet + swirling water waves + jumping cheering Pô! */}
      {f >= flushAt && (
        <>
          <Img src={A('toilet-open')} style={{ position: 'absolute', left: 540 - 250, top: 760, width: 500, zIndex: 14 }} />
          <Img
            src={A('splash-3')}
            style={{
              position: 'absolute',
              left: 540 - 270,
              top: 760,
              width: 540,
              zIndex: 16,
              opacity: 0.85,
              transform: `rotate(${k * 9}deg) scale(${0.85 + 0.15 * Math.sin(k * 0.4)})`,
            }}
          />
        </>
      )}

      <SparkleField f={f} at={flushAt} color={YELLOW} />
      <PoSprite
        tl={tl}
        mood={beat.po}
        k={f}
        style={{
          left: 215,
          top: 930 - (f >= flushAt ? Math.abs(Math.sin((f - flushAt) * 0.35)) * 65 : 0),
          width: 620,
          height: 620,
          zIndex: 20,
        }}
      />
      <Cap scene={scene} f={f} fps={fps} />
      <WaterSplashWipe p={wipeP(f, scene.from, scene.to, false, true)} f={f} />
    </AbsoluteFill>
  );
};

// ══════════════════ 7. sn01_hallway_twist — Soaked Pô shuffles out of ajar door leaving growing puddle -> Lu laughs -> Wooden hanko slams 9/10! ══════════════════
const HallwayTwist: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const beat = beatAt(scene, f);
  const luAt = cue(scene, 'lu_laugh') ?? scene.beats[1]?.from ?? scene.from + 60;
  const stAt = cue(scene, 'stamp_score') ?? luAt + 42;
  const sh = shake(f, [stAt], 22);
  const stP = pop(f, stAt, fps, 280, 10);

  // Pô physically shuffles OUT of the wooden restroom door on left edge, puddle grows underneath!
  const exitP = interpolate(k, [0, 38], [0, 1], { ...CLAMP, easing: OUT3 });
  const zoom = interpolate(k, [0, scene.to - scene.from], [1.03, 1.13], CLAMP);
  const camX = interpolate(f, [luAt - 6, luAt + 20], [35, -25], CLAMP) + sh;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${camX}px, ${sh * 0.45}px) scale(${zoom})`, transformOrigin: '50% 55%' }}>
        <Img src={B('bg-mall-hallway')} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920 }} />

        {/* Growing sparkling puddle spreading under soaked Pô */}
        <Img
          src={A('puddle')}
          style={{
            position: 'absolute',
            left: 35,
            top: 1295,
            width: 570,
            zIndex: 12,
            transform: `scale(${0.25 + exitP * 0.78})`,
            filter: 'drop-shadow(0 8px 8px rgba(20,50,80,0.28))',
          }}
        />

        {/* Pô shuffling out dripping continuous water splashes! */}
        <PoSprite
          tl={tl}
          mood={beat.po}
          k={f}
          style={{
            left: interpolate(exitP, [0, 1], [-320, 20]),
            top: 790 + (exitP < 1 ? Math.abs(Math.sin(exitP * Math.PI * 4)) * -22 : 0),
            width: 590,
            height: 590,
            zIndex: 16,
          }}
        />
        <Img src={A('splash-2')} style={{ position: 'absolute', left: 120, top: 1260, width: 390, zIndex: 18, opacity: exitP * 0.88 }} />
        <Img
          src={A('splash-3')}
          style={{
            position: 'absolute',
            left: 115,
            top: 810 + (k % 22) * 16,
            width: 340,
            zIndex: 20,
            opacity: exitP * interpolate(k % 22, [0, 11, 21], [0.2, 0.82, 0.1], CLAMP),
          }}
        />

        {/* Cún Lu reacts with floating '?' then hops laughing! */}
        <LuSprite
          mood={f >= luAt ? 'laugh' : 'think'}
          k={f}
          fps={fps}
          style={{
            left: 550,
            top: 850 - (f >= luAt ? Math.abs(Math.sin((f - luAt) * 0.45)) * 28 : 0),
            width: 500,
            height: 500,
            zIndex: 18,
          }}
        />
      </AbsoluteFill>

      {/* Painted wooden hanko stamp drops from sky, slams 9/10 seal, then lifts away! */}
      {f >= stAt && (
        <div
          style={{
            position: 'absolute',
            left: 540 - 380,
            top: 230,
            width: 760,
            padding: '18px 28px',
            border: `10px solid ${RED}`,
            borderRadius: 24,
            background: 'rgba(255,248,240,0.92)',
            textAlign: 'center',
            transform: `scale(${interpolate(stP, [0, 1], [1.7, 1])}) rotate(-4deg)`,
            boxShadow: '0 14px 20px rgba(28,12,8,0.35)',
            zIndex: 30,
          }}
        >
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: RED, letterSpacing: 2 }}>SANG CHẤN NHẬT BẢN #01</div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 94, color: RED, lineHeight: 1.05 }}>9 / 10 ĐIỂM!</div>
          <Img
            src={A('stamp-wood')}
            style={{
              position: 'absolute',
              right: -70,
              top: -95,
              width: 220,
              transform: `rotate(18deg) translateY(${interpolate(stP, [0, 1], [-260, 0])}px)`,
              opacity: interpolate(f - stAt, [0, 16, 26], [1, 1, 0], CLAMP),
            }}
          />
        </div>
      )}

      <ImpactFlash f={f} at={stAt} cx={540} cy={320} color="#FF5C5C" />
      <Cap scene={scene} f={f} fps={fps} />
      <WaterSplashWipe p={wipeP(f, scene.from, scene.to, true, false)} f={f} />
    </AbsoluteFill>
  );
};

// ══════════════════ 8. sn01_outro — Silky 4s Full-Bleed Animated Cliffhanger + ?/10 Score Vote + Follow Ribbon ══════════════════
const Sn01Outro: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const beat = beatAt(scene, f);
  const voteAt = cue(scene, 'vote_score') ?? scene.from + 34;

  const zoom = interpolate(k, [0, 140], [1.06, 1.16], { ...CLAMP, easing: OUT3 });
  const barIn = spring({ frame: k, fps, config: { stiffness: 185, damping: 18, mass: 0.9 } });
  const teaserIn = spring({ frame: Math.max(0, k - 6), fps, config: { stiffness: 190, damping: 17, mass: 0.85 } });
  const poIn = spring({ frame: Math.max(0, k - 4), fps, config: { stiffness: 175, damping: 16, mass: 0.9 } });
  const cardIn = spring({ frame: Math.max(0, f - voteAt), fps, config: { stiffness: 220, damping: 15, mass: 0.85 } });
  const ribIn = spring({ frame: Math.max(0, k - 14), fps, config: { stiffness: 190, damping: 17, mass: 0.9 } });
  const sheen = interpolate((k * 1.4) % 72, [0, 46], [-240, 1100], { ...CLAMP, easing: Easing.inOut(Easing.quad) });

  return (
    <AbsoluteFill style={{ backgroundColor: '#121828', overflow: 'hidden' }}>
      <Img
        src={B('bg-mall-hallway')}
        style={{
          position: 'absolute',
          inset: 0,
          width: 1080,
          height: 1920,
          transform: `translate(${Math.sin(k * 0.05) * 14}px, 0px) scale(${zoom})`,
          filter: 'brightness(0.54) saturate(1.12)',
        }}
      />
      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle at 50% 42%, rgba(125,211,252,0.16) 0%, rgba(12,18,34,0.74) 88%)',
          pointerEvents: 'none',
        }}
      />
      <SpeedLines f={f} at={scene.from} color="#7DD3FC" opacity={0.16} count={24} cy={680} innerR={260} />
      <SparkleField f={f} at={scene.from} color={YELLOW} />

      {/* Compact floating survival buttons + langoo.org pill */}
      <div
        style={{
          position: 'absolute',
          top: 112,
          left: 44,
          right: 44,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          padding: '12px 20px',
          borderRadius: 999,
          background: 'rgba(16, 22, 42, 0.88)',
          border: '3.5px solid rgba(125, 211, 252, 0.88)',
          boxShadow: '0 12px 26px rgba(0,0,0,0.45)',
          transform: `translateY(${interpolate(barIn, [0, 1], [-50, 0])}px) scale(${interpolate(barIn, [0, 1], [0.92, 1])})`,
          opacity: interpolate(k, [0, 8], [0, 1], CLAMP),
          zIndex: 24,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
          <span style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 40, color: '#7DD3FC' }}>流す</span>
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 25, color: '#E2E8F0' }}>xả</span>
          <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 26, color: '#64748B' }}>·</span>
          <span style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 40, color: '#FF6B6B' }}>止</span>
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 25, color: '#E2E8F0' }}>dừng</span>
        </div>
        <div
          style={{
            background: 'linear-gradient(135deg, #FFD166 0%, #FFB703 100%)',
            color: INK,
            borderRadius: 999,
            padding: '6px 22px 4px',
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 30,
            whiteSpace: 'nowrap',
            boxShadow: '0 4px 12px rgba(255,183,3,0.4)',
          }}
        >
          langoo.org
        </div>
      </div>

      {/* Dynamic Next-Episode Cliffhanger Banner */}
      <div
        style={{
          position: 'absolute',
          top: 252,
          left: 36,
          right: 36,
          textAlign: 'center',
          transform: `translateY(${interpolate(teaserIn, [0, 1], [40, 0])}px) rotate(-1.4deg) scale(${interpolate(teaserIn, [0, 1], [0.88, 1])})`,
          opacity: interpolate(k, [4, 12], [0, 1], CLAMP),
          zIndex: 25,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            background: 'linear-gradient(135deg, #0284C7 0%, #38BDF8 100%)',
            color: '#FFFDF7',
            borderRadius: 999,
            padding: '4px 26px 2px',
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 28,
            letterSpacing: 1.5,
            marginBottom: 8,
            boxShadow: '0 6px 16px rgba(56,189,248,0.45)',
          }}
        >
          TẬP SAU · THỬ SỐNG KIỂU NHẬT #2
        </div>
        <div style={outlineText(52, YELLOW)}>NGỦ KHÁCH SẠN CON NHỘNG SIÊU BÉ!</div>
      </div>

      {/* Left: Proud Pô bouncing smoothly */}
      <PoSprite
        tl={tl}
        mood={beat.po}
        k={f}
        style={{
          left: interpolate(poIn, [0, 1], [-180, 22]),
          top: 505 + Math.sin(k * 0.28) * 10,
          width: 530,
          height: 530,
          zIndex: 20,
        }}
      />

      {/* Right: Animated ? / 10 Score Comment Card */}
      <div
        style={{
          position: 'absolute',
          right: 40,
          top: 530,
          width: 485,
          padding: '26px 24px 24px',
          borderRadius: 32,
          background: 'linear-gradient(155deg, rgba(255,248,236,0.96) 0%, rgba(255,235,214,0.96) 100%)',
          border: `6px solid ${RED}`,
          boxShadow: '0 16px 32px rgba(0,0,0,0.45)',
          textAlign: 'center',
          transform: `translateX(${interpolate(cardIn, [0, 1], [150, 0])}px) rotate(2.2deg) scale(${f >= voteAt ? 1 + 0.03 * Math.sin((f - voteAt) * 0.35) : 0.9})`,
          opacity: f >= voteAt - 4 ? interpolate(f, [voteAt - 4, voteAt + 4], [0, 1], CLAMP) : 0.45,
          zIndex: 26,
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: INK, letterSpacing: 0.5 }}>💬 BÌNH LUẬN CHẤM ĐIỂM</div>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 112,
            color: RED,
            lineHeight: 1.02,
            margin: '8px 0 4px',
            textShadow: '0 6px 0 rgba(225,29,72,0.18)',
          }}
        >
          ? / 10
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, color: '#991B1B' }}>ĐỘ SANG CHẤN CỦA PÔ!</div>
      </div>

      {/* Silky Shimmering Neutral 3-Channel Follow Ribbon (cleanly above bottom caption!) */}
      <div
        style={{
          position: 'absolute',
          left: 88,
          right: 88,
          top: 1110,
          display: 'flex',
          justifyContent: 'center',
          transform: `translateY(${interpolate(ribIn, [0, 1], [48, 0])}px) scale(${1 + 0.02 * Math.sin(k * 0.25)})`,
          opacity: interpolate(k, [10, 18], [0, 1], CLAMP),
          zIndex: 28,
        }}
      >
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 14,
            padding: '14px 36px 12px',
            borderRadius: 999,
            background: 'linear-gradient(135deg, #FF5A36 0%, #FF8A3D 100%)',
            border: '4px solid #FFD166',
            boxShadow: '0 10px 26px rgba(255,90,54,0.52)',
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 36,
            color: '#FFFDF7',
            whiteSpace: 'nowrap',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: -20,
              bottom: -20,
              left: sheen,
              width: 140,
              background: 'linear-gradient(110deg, transparent 15%, rgba(255,255,255,0.28) 50%, transparent 85%)',
              transform: 'skewX(-18deg)',
              pointerEvents: 'none',
            }}
          />
          <span style={{ display: 'inline-block', transform: `rotate(${Math.sin(k * 0.45) * 14}deg)` }}>🔔</span>
          <span>Theo dõi Pô · Hóng Tập 2 nhé!</span>
        </div>
      </div>

      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = {
  sn01_jet_hook: JetHook,
  sn01_luxury_welcome: LuxuryWelcome,
  sn01_cockpit: CockpitScene,
  sn01_wrong_buttons: WrongButtons,
  sn01_alarm_miss: AlarmMiss,
  sn01_flush_hero: FlushHero,
  sn01_hallway_twist: HallwayTwist,
  sn01_outro: Sn01Outro,
};
