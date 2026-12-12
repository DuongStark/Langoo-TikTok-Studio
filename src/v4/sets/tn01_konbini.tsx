// tn01-konbini v3 — "Pô Trả Nợ ¥6.500 #1: Pô làm nổ lò vi sóng khi mới đi làm 5 phút!"
// ZERO static slides! Full sy05/sy06-level physical animation: continuous living nikuman steam + handheld camera,
// tumbling receipt slapping Pô's face, coins raining, 3 giant hearts flying into HUD, Lu tossing bento in parabolic arc,
// sunglasses dropping with glint, sticker peeling & whipping away, camera DIVING through microwave glass into spinning POV,
// heart splitting physically in half with gravity, coins shooting out of salary envelope, Pô chomping charcoal with crumbs!
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile } from 'remotion';
import { CLAMP, Caption, Headline, LuSprite, PoSprite, SetProps, beatAt, cue, shake } from '../kit';
import { FollowToast, ImpactFlash, MangaSfx, SparkleField, SpeedLines, SweatDrops } from '../fx';
import { FONT, GREEN, HAND, INK, JP_SANS, ORANGE, RED, YELLOW, pop } from '../ui';

const ID = 'tn01-konbini';
const A = (n: string) => staticFile(`episodes/${ID}/art/t/${n}.png`);
const B = (n: string) => staticFile(`episodes/${ID}/art/${n}.png`);
const COUNTER_Y = 1135;
const OUT3 = Easing.out(Easing.cubic);
const IN3 = Easing.in(Easing.cubic);

const seed = (i: number, k = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const flick = (f: number) => 0.5 + 0.25 * Math.sin(f * 0.31) + 0.15 * Math.sin(f * 0.73 + 1.1) + 0.1 * Math.sin(f * 1.19);

const SmokePuff: React.FC<{ i: number; x: number; y: number; w: number; rot?: number; op?: number; z?: number }> = ({
  i,
  x,
  y,
  w,
  rot = 0,
  op = 1,
  z,
}) =>
  op <= 0.01 ? null : (
    <Img
      src={A(`smoke-${i % 4}`)}
      style={{
        position: 'absolute',
        left: x - w / 2,
        top: y - w / 2,
        width: w,
        height: w,
        objectFit: 'contain',
        opacity: op,
        zIndex: z,
        transform: `rotate(${rot}deg) scaleX(${i % 2 ? -1 : 1})`,
      }}
    />
  );

const SmokeWipe: React.FC<{ p: number; f: number }> = ({ p, f }) =>
  p <= 0.01 ? null : (
    <AbsoluteFill style={{ zIndex: 58, pointerEvents: 'none' }}>
      {Array.from({ length: 10 }, (_, i) => {
        const side = i % 2 ? 1 : -1;
        const row = Math.floor(i / 2);
        return (
          <SmokePuff
            key={i}
            i={i}
            x={540 + side * ((1 - p) * 1150 + 120)}
            y={180 + row * 390 + Math.sin(f * 0.2 + i) * 28}
            w={1150}
            rot={f * 1.5 * side + i * 45}
            op={Math.min(1, p * 1.65)}
          />
        );
      })}
      <AbsoluteFill style={{ backgroundColor: '#2B221D', opacity: interpolate(p, [0.55, 1], [0, 0.96], CLAMP) }} />
    </AbsoluteFill>
  );

const wipeP = (f: number, from: number, to: number, into = true, out = true) =>
  Math.max(into ? interpolate(f, [from, from + 10], [1, 0], CLAMP) : 0, out ? interpolate(f, [to - 9, to - 1], [0, 1], CLAMP) : 0);

const outlineText = (size: number, color = '#FFF6E0'): React.CSSProperties => ({
  fontFamily: FONT,
  fontWeight: 800,
  fontSize: size,
  lineHeight: 1.12,
  color,
  WebkitTextStroke: `${Math.round(size * 0.16)}px ${INK}`,
  paintOrder: 'stroke fill',
  textShadow: '0 7px 0 rgba(28,15,6,0.55)',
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
  textShadow: '0 7px 0 rgba(28,15,6,0.55)',
  whiteSpace: 'nowrap',
});

/** Japanese sentence appearing chunk by chunk synced to VOICEVOX (just like sy06's JpParts!). */
const JpParts: React.FC<{
  parts: string[];
  kana?: string[];
  ja?: { from: number; to: number };
  f: number;
  fps: number;
  size: number;
  top: number;
}> = ({ parts, kana, ja, f, fps, size, top }) => {
  if (!ja) return null;
  const lens = (kana ?? parts).map((s) => [...s].length);
  const total = lens.reduce((a, b) => a + b, 0);
  let acc = 0;
  return (
    <div style={{ position: 'absolute', left: 30, right: 30, top, display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: size * 0.06, zIndex: 32 }}>
      {parts.map((p, i) => {
        const at = Math.round(ja.from + ((ja.to - ja.from) * acc) / total);
        acc += lens[i];
        const s = pop(f, at, fps, 300, 11);
        const reading = f >= at && f < Math.round(ja.from + ((ja.to - ja.from) * acc) / total);
        const dy = Math.sin(f * 0.14 + i * 1.4) * 9;
        return (
          <div
            key={i}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              opacity: s > 0 ? 1 : 0,
              transform: `translateY(${(1 - s) * 48 + dy}px) scale(${interpolate(s, [0, 1], [0.55, 1])})`,
            }}
          >
            {kana && (
              <div style={{ fontFamily: JP_SANS, fontWeight: 800, fontSize: Math.round(size * 0.34), color: YELLOW, WebkitTextStroke: `7px ${INK}`, paintOrder: 'stroke fill', marginBottom: -4 }}>
                {kana[i]}
              </div>
            )}
            <div style={jpOutline(size, reading ? YELLOW : '#FFF6E0')}>{p}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Persistent compact Konbini Staff Debt & 3-Heart HUD with live rolling yen counter + pop hit. */
const ShiftTag: React.FC<{
  earned: number;
  goal?: number;
  hearts: number;
  breakingAt?: number;
  pulseAt?: number;
  f: number;
  fps: number;
}> = ({ earned, goal = 6500, hearts, breakingAt, pulseAt, f, fps }) => {
  const brk = breakingAt !== undefined && f >= breakingAt;
  const dt = brk ? f - breakingAt! : 0;
  const badgeShake = breakingAt !== undefined ? shake(f, [breakingAt], 14) : 0;
  const bump = pulseAt !== undefined && f >= pulseAt ? Math.exp(-(f - pulseAt) / 7) * 0.2 : 0;

  return (
    <div
      style={{
        position: 'absolute',
        left: 38 + badgeShake,
        top: 96,
        zIndex: 45,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        background: 'rgba(28,20,16,0.9)',
        border: `4px solid #F4D8B0`,
        borderRadius: 18,
        padding: '8px 18px',
        boxShadow: '0 6px 0 rgba(16,10,6,0.65)',
        transformOrigin: '0% 50%',
        transform: `scale(${1 + bump})`,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 22, color: '#F6C27B', letterSpacing: 1 }}>
          TRẢ NỢ THỊT NƯỚNG
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 34, color: earned > 0 ? '#7CFF9B' : '#FFF6E0', lineHeight: 1.05 }}>
          ¥{earned.toLocaleString('en-US')}{' '}
          <span style={{ fontSize: 24, color: '#D6C4B0' }}>/ ¥{goal.toLocaleString('en-US')}</span>
        </div>
      </div>
      <div style={{ width: 3, height: 48, background: 'rgba(244,216,176,0.35)' }} />
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        {[0, 1, 2].map((idx) => {
          const isBreaking = brk && idx === 2;
          const alive = idx < (brk ? 2 : hearts);
          if (isBreaking) {
            return (
              <Img
                key={idx}
                src={A('heart')}
                style={{
                  width: 44,
                  height: 44,
                  objectFit: 'contain',
                  filter: 'grayscale(0.8)',
                  transform: `translateY(${dt * dt * 1.6}px) rotate(${dt * 12}deg)`,
                  opacity: interpolate(dt, [0, 18], [1, 0], CLAMP),
                }}
              />
            );
          }
          return (
            <Img
              key={idx}
              src={A('heart')}
              style={{
                width: 44,
                height: 44,
                objectFit: 'contain',
                opacity: alive ? 1 : 0.2,
                filter: alive ? undefined : 'grayscale(1)',
                transform: alive ? `scale(${1 + 0.06 * Math.sin(f * 0.22 + idx)})` : 'scale(0.82)',
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

/** Continuous living konbini world: subtle fluorescent flicker + rising steam from nikuman warmer + 3D parallax counter! */
const KonbiniRoom: React.FC<{
  f: number;
  cam: string;
  poCam?: string;
  blur?: number;
  bright?: number;
  behind?: React.ReactNode;
  onCounter?: React.ReactNode;
}> = ({ f, cam, poCam, blur = 0, bright = 1, behind, onCounter }) => (
  <AbsoluteFill style={{ backgroundColor: '#2A1D15', overflow: 'hidden', filter: `brightness(${bright * (0.98 + 0.03 * flick(f))})` }}>
    <AbsoluteFill style={{ transform: cam, transformOrigin: '50% 55%' }}>
      <Img src={B('bg-konbini')} style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: 'scale(1.65)', filter: 'blur(14px)' }} />
      <Img src={B('bg-konbini')} style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, filter: blur ? `blur(${blur}px)` : undefined }} />
      {/* Living world detail: warm steam continuously drifting from the nikuman steamed-bun glass warmer on right */}
      {[0, 1, 2, 3].map((i) => {
        const cyc = ((f * 1.1 + i * 22) % 85) / 85;
        return (
          <SmokePuff
            key={i}
            i={i}
            x={860 + Math.sin(cyc * Math.PI * 2 + i) * 35 + i * 24}
            y={870 - cyc * 240}
            w={130 + cyc * 110}
            rot={cyc * 60}
            op={Math.sin(cyc * Math.PI) * 0.26}
            z={3}
          />
        );
      })}
    </AbsoluteFill>
    {/* Characters standing behind counter with depth parallax */}
    <AbsoluteFill style={{ transform: poCam ?? cam, transformOrigin: '50% 55%', zIndex: 5 }}>{behind}</AbsoluteFill>
    {/* Clipped foreground wooden counter + snack aisles IN FRONT of Pô */}
    <AbsoluteFill style={{ transform: cam, transformOrigin: '50% 55%', zIndex: 10, pointerEvents: 'none' }}>
      <Img
        src={B('bg-konbini')}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1080,
          height: 1920,
          clipPath: `inset(${COUNTER_Y}px 0 0 0)`,
          filter: blur ? `blur(${blur}px)` : undefined,
        }}
      />
    </AbsoluteFill>
    <AbsoluteFill style={{ zIndex: 14 }}>{onCounter}</AbsoluteFill>
    <AbsoluteFill
      style={{
        zIndex: 19,
        pointerEvents: 'none',
        background: 'radial-gradient(circle at 50% 45%, transparent 54%, rgba(26,14,6,0.46) 100%)',
      }}
    />
  </AbsoluteFill>
);

/** Continuous sparks rising inside overheating microwave. */
const HeatSparks: React.FC<{ f: number; intensity?: number }> = ({ f, intensity = 1 }) =>
  intensity <= 0.05 ? null : (
    <AbsoluteFill style={{ zIndex: 21, pointerEvents: 'none' }}>
      {Array.from({ length: 16 }, (_, i) => {
        const cyc = ((f * (1.8 + seed(i, 2) * 1.5) + i * 29) % 70) / 70;
        const s = 8 + seed(i, 3) * 12;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 140 + seed(i, 1) * 800 + Math.sin(f * 0.2 + i * 2) * 55,
              top: 1650 - cyc * 1100,
              width: s,
              height: s,
              borderRadius: 99,
              backgroundColor: i % 2 ? '#FFE9A8' : '#FF7A1A',
              boxShadow: '0 0 12px #FF6A00',
              opacity: Math.sin(cyc * Math.PI) * Math.min(1, intensity),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );

/** POV from INSIDE commercial microwave looking OUT through dotted glass at Pô! */
const MicrowavePov: React.FC<{
  f: number;
  cam: string;
  poMood: string;
  tl: SetProps['tl'];
  heat?: number;
  ledText: string;
  ledRed?: boolean;
  bentoProp: 'bento-deluxe' | 'bento-puffed' | 'bento-charcoal';
  bentoScale?: number;
  bentoSpin?: number;
  poDx?: number;
  poDy?: number;
  bentoY?: number;
  showGlassNote?: boolean;
}> = ({
  f,
  cam,
  poMood,
  tl,
  heat = 0,
  ledText,
  ledRed = false,
  bentoProp,
  bentoScale = 1,
  bentoSpin = 0,
  poDx = 0,
  poDy = 0,
  bentoY = 1280,
  showGlassNote = false,
}) => (
  <AbsoluteFill style={{ backgroundColor: '#1E1814', overflow: 'hidden', filter: `brightness(${0.96 + 0.08 * flick(f) * Math.max(0.3, heat)})` }}>
    <AbsoluteFill style={{ transform: cam, transformOrigin: '50% 55%' }}>
      <Img src={B('bg-microwave-inside')} style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920 }} />

      {/* Pô outside looking through perforated microwave window */}
      <div style={{ position: 'absolute', left: 212, top: 556, width: 654, height: 734, borderRadius: 34, overflow: 'hidden', zIndex: 5 }}>
        <PoSprite
          tl={tl}
          mood={poMood}
          k={f}
          style={{ left: -20 + poDx, top: 90 + poDy, width: 690, height: 690, filter: 'brightness(0.92) sepia(0.14)' }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'radial-gradient(rgba(18,14,10,0.42) 2.2px, transparent 2.4px)',
            backgroundSize: '12px 12px',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(125deg, rgba(255,244,215,0.22) 0%, transparent 45%, rgba(255,140,40,0.14) 100%)',
            pointerEvents: 'none',
          }}
        />
        {showGlassNote && (
          <div
            style={{
              position: 'absolute',
              right: 22,
              top: 20,
              fontFamily: JP_SANS,
              fontWeight: 900,
              fontSize: 40,
              color: '#FFE699',
              background: 'rgba(24,18,14,0.78)',
              border: '3px solid #FFE699',
              borderRadius: 12,
              padding: '4px 14px',
            }}
          >
            業務用 1500W · 温め
          </div>
        )}
      </div>

      {/* Live digital LED display on microwave bezel */}
      <div
        style={{
          position: 'absolute',
          left: 540 - 150,
          top: 454,
          width: 300,
          height: 78,
          background: '#160A08',
          border: '5px solid #4A423C',
          borderRadius: 14,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 11,
          boxShadow: `0 0 ${16 + heat * 26}px ${ledRed ? 'rgba(255,50,30,0.9)' : 'rgba(255,190,70,0.6)'}`,
        }}
      >
        <span
          style={{
            fontFamily: 'Consolas, monospace',
            fontWeight: 900,
            fontSize: 54,
            letterSpacing: 6,
            color: ledRed ? '#FF3B30' : '#FFB84D',
            textShadow: `0 0 14px ${ledRed ? '#FF3B30' : '#FF9500'}`,
          }}
        >
          {ledText}
        </span>
      </div>

      {/* Bento spinning & bouncing on glass turntable */}
      <Img
        src={A(bentoProp)}
        style={{
          position: 'absolute',
          left: 540 - 340,
          top: bentoY,
          width: 680,
          zIndex: 14,
          transform: `scale(${bentoScale}) rotate(${Math.sin(bentoSpin) * 9}deg) scaleX(${0.88 + 0.12 * Math.cos(bentoSpin)})`,
          filter: `drop-shadow(0 20px 18px rgba(10,6,2,0.72)) brightness(${1 + heat * 0.28})`,
        }}
      />
    </AbsoluteFill>

    <HeatSparks f={f} intensity={heat} />
    {heat > 0.02 && (
      <AbsoluteFill
        style={{
          zIndex: 18,
          pointerEvents: 'none',
          mixBlendMode: 'screen',
          opacity: Math.min(0.95, heat),
          background: 'radial-gradient(ellipse 90% 70% at 50% 82%, rgba(255,95,25,0.92) 0%, rgba(255,155,40,0.35) 50%, transparent 100%)',
        }}
      />
    )}
  </AbsoluteFill>
);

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
          background: 'linear-gradient(transparent, rgba(16,10,6,0.58) 38%, rgba(16,10,6,0.62) 82%, transparent)',
        }}
      />
      <Caption beat={beat} f={f} fps={fps} bottom={bottom} />
    </AbsoluteFill>
  );
};

// ══════════════════ 1. tn01_mw_hook — POV inside 1500W microwave exploding right in 0..2s! ══════════════════
const MwHook: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const pingAt = cue(scene, 'ping') ?? scene.from + 18;
  const boomAt = cue(scene, 'boom') ?? scene.from + 32;
  const sh = shake(f, [pingAt, boomAt], 34);
  const hit = f >= boomAt ? Math.exp(-(f - boomAt) / 7) : 0;

  const zoom = interpolate(k, [0, 74], [1.24, 1.04], CLAMP) + hit * 0.14;
  const rot = interpolate(k, [0, 74], [-4.5, 3.2], CLAMP);
  const px = interpolate(k, [0, 74], [85, -75], CLAMP);
  const py = interpolate(k, [0, 74], [35, 0], CLAMP);
  const cam = `translate(${px + sh}px, ${py + sh * 0.55}px) rotate(${rot}deg) scale(${zoom})`;

  const ledText = f < pingAt ? '00:01' : '00:00';
  const bentoProp = f >= boomAt + 4 ? 'bento-charcoal' : 'bento-puffed';
  const bentoScale = f < boomAt ? 1 + 0.14 * Math.sin(k * 0.85) + interpolate(k, [0, 32], [0, 0.24], CLAMP) : 1.06 + hit * 0.25;

  return (
    <AbsoluteFill style={{ backgroundColor: '#1E1814', overflow: 'hidden' }}>
      <MicrowavePov
        f={f}
        cam={cam}
        poMood="shock"
        tl={tl}
        heat={f >= boomAt ? 1.15 : 0.5 + 0.35 * Math.sin(k * 0.7)}
        ledText={ledText}
        ledRed={f >= pingAt - 4}
        bentoProp={bentoProp}
        bentoScale={bentoScale}
        bentoSpin={k * 0.38}
        poDx={Math.sin(k * 0.65) * 20}
        poDy={Math.cos(k * 0.72) * 16}
        showGlassNote
      />

      <AbsoluteFill style={{ zIndex: 22, pointerEvents: 'none' }}>
        {Array.from({ length: 12 }, (_, i) => {
          const dt = Math.max(0, f - boomAt);
          const angle = (i / 12) * Math.PI * 2 + 0.3;
          const x =
            f < boomAt
              ? [130, 950, 220, 860, 140, 940, 340, 740, 100, 980, 260, 820][i] + Math.sin(k * 0.35 + i) * 48
              : 540 + Math.cos(angle) * (120 + dt * (28 + (i % 4) * 10));
          const y =
            f < boomAt
              ? [1420, 1440, 1580, 1560, 1260, 1280, 1620, 1610, 1120, 1140, 1490, 1480][i] - k * 5
              : 1220 + Math.sin(angle) * (110 + dt * (22 + (i % 3) * 9)) - dt * 15;
          const w = f < boomAt ? 260 + (i % 3) * 60 : 540 + (i % 3) * 140;
          const op = f < boomAt ? 0.56 : interpolate(dt, [0, 26], [0.95, 0.45], CLAMP);
          return <SmokePuff key={i} i={i} x={x} y={y} w={w} rot={k * (i % 2 ? 3.5 : -3.5) + i * 35} op={op} />;
        })}
      </AbsoluteFill>

      <SpeedLines f={f} at={scene.from} color="#FFD166" opacity={f >= boomAt ? 0.44 : 0.24} count={30} cy={1040} innerR={260} />
      <ImpactFlash f={f} at={boomAt} cx={540} cy={1260} color="#FF9F1C" flashBg />
      <div style={{ position: 'absolute', inset: 0, zIndex: 35, pointerEvents: 'none' }}>
        <Headline scene={scene} f={f} fps={fps} top={125} accent={YELLOW} size={142} />
      </div>
      <SmokeWipe p={wipeP(f, scene.from, scene.to, false, true)} f={f} />
    </AbsoluteFill>
  );
};

// ══════════════════ 2. tn01_debt_shift — Receipt slaps Pô & flutters away -> coins spill -> apron drops -> 3 giant hearts fly into HUD! ══════════════════
const DebtShift: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const beat = beatAt(scene, f);
  const chimeAt = cue(scene, 'chime') ?? scene.from + 76;
  const apronAt = cue(scene, 'apron') ?? scene.beats[1]?.from ?? scene.from + 128;
  const isBeat2 = beat.id === 'no2';
  const sh = shake(f, [scene.from + 8, chimeAt, apronAt], 16);

  // Continuous camera dolly + dramatic push-in on beat 2!
  const b2P = interpolate(f, [apronAt - 10, apronAt + 12], [0, 1], { ...CLAMP, easing: OUT3 });
  const zoom = interpolate(k, [0, scene.to - scene.from], [1.14, 1.05], CLAMP) + b2P * 0.12;
  const camX = Math.sin(k * 0.05) * 28 + sh;
  const camY = -b2P * 55 + sh * 0.4;
  const cam = `translate(${camX}px, ${camY}px) rotate(${Math.sin(k * 0.035) * 1.4}deg) scale(${zoom})`;
  const poCam = `translate(${camX * 0.72}px, ${camY * 0.72}px) scale(${1 + (zoom - 1) * 0.6})`;

  // Receipt tumbles in, SLAPS Pô's face (shaking Pô!), then flutters away left when konbini chime rings!
  const recIn = pop(f, scene.from + 6, fps, 240, 11);
  const recOut = interpolate(f, [chimeAt - 4, chimeAt + 14], [0, 1], { ...CLAMP, easing: IN3 });
  const apronDrop = pop(f, chimeAt + 4, fps, 220, 12);

  // 3 Giant hearts pop out in a celebratory arc across midground, then swoosh UP into the top-left ShiftTag!
  const heartsFly = interpolate(f, [apronAt + 28, apronAt + 48], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.cubic) });

  return (
    <AbsoluteFill>
      <KonbiniRoom
        f={f}
        cam={cam}
        poCam={poCam}
        behind={
          <PoSprite
            tl={tl}
            mood={beat.po}
            k={f}
            style={{
              left: 205 + (f >= scene.from + 6 && f < chimeAt ? shake(f, [scene.from + 8], 22) : 0),
              top: 635 + Math.sin(k * 0.16) * 10 - b2P * 25,
              width: 670,
              height: 670,
            }}
          />
        }
        onCounter={
          <>
            {/* Empty-pocket 100-yen coins tumbling & bouncing across the wood counter on receipt slap */}
            {f >= scene.from + 12 &&
              f < chimeAt + 24 &&
              [0, 1, 2, 3, 4].map((i) => {
                const dt = Math.max(0, f - (scene.from + 12 + i * 4));
                const t = dt / 24;
                const x = 440 + (i - 2) * 145 + dt * (i - 2) * 4;
                const ground = 1190 + (i % 2) * 35;
                const y = Math.min(ground, 780 + 1150 * t * t) - (dt > 14 ? Math.abs(Math.sin((dt - 14) * 0.45)) * 85 * Math.exp(-(dt - 14) / 10) : 0);
                return (
                  <Img
                    key={i}
                    src={A('coin')}
                    style={{
                      position: 'absolute',
                      left: x,
                      top: y,
                      width: 82,
                      transform: `rotate(${dt * (i % 2 ? 16 : -16)}deg) scaleX(${0.4 + 0.6 * Math.abs(Math.cos(dt * 0.35))})`,
                      opacity: interpolate(f, [chimeAt + 6, chimeAt + 22], [1, 0], CLAMP),
                      zIndex: 18,
                    }}
                  />
                );
              })}

            {/* Striped Konbini apron drops from sky onto Pô's chest when chime rings! */}
            {f >= chimeAt + 4 && (
              <div
                style={{
                  position: 'absolute',
                  left: 345,
                  top: interpolate(apronDrop, [0, 1], [-420, 1085]),
                  width: 390,
                  transform: `rotate(${interpolate(apronDrop, [0, 1], [24, -4])}deg) scale(${1 + Math.sin(k * 0.12) * 0.03})`,
                  filter: 'drop-shadow(0 16px 14px rgba(18,10,4,0.55))',
                  zIndex: 16,
                }}
              >
                <Img src={A('apron')} style={{ width: 390, objectFit: 'contain' }} />
                <div style={{ position: 'absolute', right: 52, top: 158, fontFamily: HAND, fontWeight: 800, fontSize: 32, color: INK, transform: 'rotate(14deg)' }}>
                  PÔ
                </div>
              </div>
            )}

            {/* Giant Yakiniku ¥6.500 receipt tumbles in, slaps center, then flutters away fast! */}
            {recOut < 0.99 && (
              <div
                style={{
                  position: 'absolute',
                  left: 540 - 210 - recOut * 980,
                  top: interpolate(recIn, [0, 1], [-550, 295]) - recOut * 220,
                  width: 420,
                  height: 780,
                  transform: `rotate(${interpolate(recIn, [0, 1], [35, -6]) - recOut * 42}deg) scale(${interpolate(recIn, [0, 1], [1.4, 1])})`,
                  filter: 'drop-shadow(0 20px 18px rgba(16,8,4,0.55))',
                  zIndex: 26,
                }}
              >
                <Img src={A('receipt-debt')} style={{ width: 420, height: 780, objectFit: 'contain' }} />
                <div style={{ position: 'absolute', left: 58, right: 58, top: 112, textAlign: 'center', fontFamily: JP_SANS, color: INK }}>
                  <div style={{ fontSize: 32, fontWeight: 900, letterSpacing: 4 }}>お会計</div>
                  <div style={{ fontSize: 22, fontFamily: FONT, fontWeight: 700, color: '#6E5A4F', marginTop: 4 }}>HÓA ĐƠN THỊT NƯỚNG</div>
                  <div style={{ borderTop: '3px dashed #8B7365', margin: '14px 0' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 24, fontWeight: 700 }}>
                    <span>カルビ ×3</span>
                    <span>¥2,940</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 24, fontWeight: 700, marginTop: 8 }}>
                    <span>その他</span>
                    <span>¥3,560</span>
                  </div>
                  <div style={{ borderTop: '4px solid #301C12', margin: '20px 0 12px' }} />
                  <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 62, color: RED, lineHeight: 1.05 }}>¥6.500</div>
                  <div style={{ fontFamily: HAND, fontWeight: 800, fontSize: 32, color: RED, marginTop: 6 }}>“LẦN SAU PÔ BAO!”</div>
                </div>
              </div>
            )}

            {/* 3 GIANT CRIMSON HEARTS pop in one-by-one across center-top, then FLY into the top-left ShiftTag! */}
            {f >= apronAt &&
              [0, 1, 2].map((i) => {
                const p = pop(f, apronAt + i * 5, fps, 280, 10);
                const startX = 270 + i * 270;
                const startY = 470 - (i === 1 ? 55 : 0);
                const targetX = 345 + i * 50;
                const targetY = 128;
                const x = interpolate(heartsFly, [0, 1], [startX, targetX]);
                const y = interpolate(heartsFly, [0, 1], [startY, targetY]) - Math.sin(heartsFly * Math.PI) * 110;
                const sz = interpolate(heartsFly, [0, 1], [210, 44]);
                return (
                  <Img
                    key={i}
                    src={A('heart')}
                    style={{
                      position: 'absolute',
                      left: x - sz / 2,
                      top: y - sz / 2,
                      width: sz,
                      height: sz,
                      objectFit: 'contain',
                      transform: `scale(${p}) rotate(${Math.sin(k * 0.25 + i) * 10}deg)`,
                      opacity: interpolate(heartsFly, [0.85, 1], [1, 0], CLAMP),
                      filter: 'drop-shadow(0 12px 10px rgba(20,6,6,0.5))',
                      zIndex: 44,
                    }}
                  />
                );
              })}

            {isBeat2 && (
              <div
                style={{
                  position: 'absolute',
                  left: 30,
                  right: 30,
                  top: 265,
                  textAlign: 'center',
                  zIndex: 35,
                  transform: `scale(${interpolate(pop(f, apronAt + 8, fps, 280, 11), [0, 1], [1.4, 1])}) rotate(-2deg)`,
                }}
              >
                <div style={outlineText(62, '#FF8A80')}>SAI 3 LẦN LÀ ĐUỔI!!</div>
              </div>
            )}
          </>
        }
      />

      <ShiftTag earned={0} hearts={heartsFly > 0.7 ? 3 : 0} pulseAt={apronAt + 42} f={f} fps={fps} />
      <SparkleField f={f} at={apronAt} color={YELLOW} />
      <Cap scene={scene} f={f} fps={fps} />
      <SmokeWipe p={wipeP(f, scene.from, scene.to, true, false)} f={f} />
    </AbsoluteFill>
  );
};

// ══════════════════ 3. tn01_lu_vip — Camera pans to Lu, sunglasses drop with glint, bento flies in parabolic arc onto counter! ══════════════════
const LuVip: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const beat = beatAt(scene, f);
  const dropAt = cue(scene, 'drop_bento') ?? scene.from + 30;
  const luP = pop(f, scene.from + 2, fps, 200, 13);
  const glassDrop = pop(f, scene.from + 14, fps, 260, 11);
  const tossT = interpolate(f, [dropAt - 12, dropAt], [0, 1], { ...CLAMP, easing: Easing.out(Easing.quad) });
  const sh = shake(f, [dropAt], 18);

  // Camera starts leaning left on Pô, pans right to greet VIP Lu, then punches in on the landing bento!
  const panX = interpolate(k, [0, 45, 120], [70, -45, 10], CLAMP) + sh;
  const zoom = interpolate(k, [0, 140], [1.08, 1.18], CLAMP);
  const cam = `translate(${panX}px, ${sh * 0.45}px) rotate(${Math.sin(k * 0.04) * 1.2}deg) scale(${zoom})`;
  const poCam = `translate(${panX * 0.72}px, ${sh * 0.35}px) scale(${1 + (zoom - 1) * 0.65})`;

  // Parabolic arc toss from Lu's paw -> slamming onto the wood counter!
  const bentoX = interpolate(tossT, [0, 1], [670, 175]);
  const bentoY = interpolate(tossT, [0, 1], [860, 1085]) - Math.sin(tossT * Math.PI) * 320;
  const bentoRot = interpolate(tossT, [0, 1], [38, -3]);
  const hitSquash = f >= dropAt ? Math.exp(-(f - dropAt) / 5) : 0;

  return (
    <AbsoluteFill>
      <KonbiniRoom
        f={f}
        cam={cam}
        poCam={poCam}
        behind={<PoSprite tl={tl} mood="cheer" k={f} style={{ left: 42, top: 655 + Math.sin(k * 0.2) * 10, width: 610, height: 610 }} />}
        onCounter={
          <>
            {/* VIP Cún Lu sliding in + cool sunglasses dropping straight onto his eyes! */}
            <div style={{ position: 'absolute', left: interpolate(luP, [0, 1], [1140, 505]), top: 715, width: 560, height: 560, zIndex: 15 }}>
              <LuSprite mood="point" k={f} fps={fps} style={{ left: 0, top: 0, width: 540, height: 540 }} />
              <Img
                src={A('sunglasses')}
                style={{
                  position: 'absolute',
                  left: 162,
                  top: interpolate(glassDrop, [0, 1], [-180, 162]) + Math.sin(k * 0.22) * 5,
                  width: 205,
                  transform: `rotate(${interpolate(glassDrop, [0, 1], [-35, -4])}deg)`,
                  zIndex: 20,
                  filter: 'drop-shadow(0 6px 6px rgba(10,6,2,0.5))',
                }}
              />
            </div>

            {/* Bento tossed in a crisp parabolic arc and squashing onto counter! */}
            {f >= dropAt - 12 && (
              <div
                style={{
                  position: 'absolute',
                  left: bentoX,
                  top: bentoY,
                  width: 470,
                  zIndex: 18,
                  transform: `rotate(${bentoRot}deg) scale(${1 + hitSquash * 0.18}, ${1 - hitSquash * 0.16})`,
                  filter: 'drop-shadow(0 18px 14px rgba(18,10,4,0.55))',
                }}
              >
                <Img src={A('bento-deluxe')} style={{ width: 470, objectFit: 'contain' }} />
                <div
                  style={{
                    position: 'absolute',
                    right: 28,
                    top: 18,
                    background: '#FFE45E',
                    border: `4px solid ${INK}`,
                    borderRadius: 12,
                    padding: '4px 14px',
                    fontFamily: FONT,
                    fontWeight: 900,
                    fontSize: 34,
                    color: RED,
                    transform: 'rotate(8deg)',
                  }}
                >
                  ¥680
                </div>
              </div>
            )}

            {/* Rising warm steam wisps above the landed bento */}
            {f >= dropAt &&
              [0, 1, 2].map((i) => {
                const cyc = (((f - dropAt) * 1.4 + i * 20) % 60) / 60;
                return <SmokePuff key={i} i={i} x={340 + i * 95 + Math.sin(cyc * 6) * 20} y={1080 - cyc * 320} w={180 + cyc * 100} op={Math.sin(cyc * Math.PI) * 0.35} z={17} />;
              })}
          </>
        }
      />

      {/* Syllable-by-syllable floating Japanese speech synced directly to VOICEVOX! */}
      <JpParts parts={['温めて', 'ください']} kana={['あたためて', 'ください']} ja={beat.ja} f={f} fps={fps} size={98} top={310} />
      {beat.ja && f >= beat.ja.to - 2 && (
        <div
          style={{
            position: 'absolute',
            left: 30,
            right: 30,
            top: 470,
            textAlign: 'center',
            zIndex: 33,
            transform: `scale(${interpolate(pop(f, beat.ja.to, fps, 280, 11), [0, 1], [1.4, 1])}) rotate(-2deg)`,
          }}
        >
          <span style={outlineText(62, '#7CFF9B')}>“HÂM NÓNG GIÙM ANH!”</span>
        </div>
      )}

      <SparkleField f={f} at={scene.from + 18} color={YELLOW} />
      <ShiftTag earned={0} hearts={3} f={f} fps={fps} />
      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

// ══════════════════ 4. tn01_label_trap — Sticker peels up -> flies off -> microwave slams in -> sticker whips back with red circle -> CAMERA DIVES INTO GLASS! ══════════════════
const LabelTrap: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const beat = beatAt(scene, f);
  const pressAt = cue(scene, 'press_2') ?? scene.from + 42;
  const revAt = cue(scene, 'reveal_1500') ?? scene.beats[1]?.from ?? scene.from + 100;
  const sh = shake(f, [pressAt, revAt], 22);

  // Dive STRAIGHT into the dark microwave glass on the last 12 frames -> seamless cut into Scene 5 POV!
  const dive = interpolate(f, [scene.to - 12, scene.to], [0, 1], { ...CLAMP, easing: IN3 });
  const mwZoom = 1 + dive * 2.1;
  const mwTx = -dive * 180;
  const mwTy = -dive * 240;

  // Phase 1: Sticker swoops close (scene.from..pressAt), slides slightly up as microwave slams from right;
  // Phase 2 (revAt): Sticker whips closer & red circle draws dynamically around 1500W 40秒!
  const lblIn = pop(f, scene.from + 3, fps, 240, 12);
  const mwIn = pop(f, pressAt - 10, fps, 240, 11);
  const revP = pop(f, revAt, fps, 280, 10);
  const circleP = interpolate(f, [revAt, revAt + 12], [0, 1], CLAMP);

  const mwShake = f >= revAt ? Math.sin(k * 1.9) * 11 : 0;
  const ledDigits = f < pressAt ? '0:00' : f < pressAt + 8 ? '0:20' : '2:00';

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#241811',
        overflow: 'hidden',
        transform: `translate(${mwTx + sh}px, ${mwTy + sh * 0.4}px) scale(${mwZoom})`,
        transformOrigin: '62% 58%',
      }}
    >
      <Img
        src={B('bg-konbini')}
        style={{
          position: 'absolute',
          inset: 0,
          width: 1080,
          height: 1920,
          transform: `scale(${interpolate(k, [0, 220], [1.15, 1.28], CLAMP)}) rotate(${Math.sin(k * 0.04) * 1.4}deg)`,
          filter: `blur(8px) brightness(${f >= revAt ? 0.45 : 0.65})`,
        }}
      />

      {/* Dynamic Sticker: tilts & scales physically between 500W read and 1500W shock! */}
      <div
        style={{
          position: 'absolute',
          left: 540 - 440,
          top: interpolate(lblIn, [0, 1], [-580, f >= revAt ? 235 : 265]) + (f >= revAt ? Math.sin(k * 0.22) * 8 : 0),
          width: 880,
          height: 560,
          transform: `rotate(${interpolate(lblIn, [0, 1], [-22, f >= revAt ? 2.5 : -3])}deg) scale(${f >= revAt ? interpolate(revP, [0, 1], [1.18, 1.04]) : 0.98})`,
          filter: 'drop-shadow(0 18px 16px rgba(10,6,2,0.65))',
          zIndex: 20,
        }}
      >
        <Img src={A('bento-label')} style={{ width: 880, height: 560, objectFit: 'contain' }} />
        <div style={{ position: 'absolute', left: 82, right: 82, top: 72, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 32, color: '#6E5A4F' }}>レンジ加熱目安 (Thời gian quay lò)</div>
          {/* Row 1: 500W -> gets crossed out dramatically at revAt! */}
          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 20px',
              borderRadius: 14,
              background: f < revAt ? 'rgba(255,214,102,0.65)' : 'rgba(180,170,160,0.2)',
              border: f < revAt ? `5px solid ${ORANGE}` : '3px solid rgba(48,28,18,0.18)',
            }}
          >
            <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 42, color: INK, whiteSpace: 'nowrap' }}>500W (Ở nhà)</span>
            <span style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 54, color: f < revAt ? ORANGE : '#7C6D64', whiteSpace: 'nowrap' }}>2分 (2 phút)</span>
            {/* Animated red strike-through line (just like sy06 menu!) */}
            {f >= revAt && (
              <div
                style={{
                  position: 'absolute',
                  left: 10,
                  top: '50%',
                  height: 10,
                  width: `${circleP * 96}%`,
                  background: RED,
                  borderRadius: 6,
                  transform: 'rotate(-1.5deg)',
                }}
              />
            )}
          </div>
          {/* Row 2: 1500W 40秒! pulses huge with animated crimson frame */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 20px',
              borderRadius: 14,
              background: f >= revAt ? '#FFE2E0' : 'transparent',
              border: f >= revAt ? `7px solid ${RED}` : '3px dashed rgba(48,28,18,0.25)',
              transform: f >= revAt ? `scale(${1.04 + 0.04 * Math.sin(k * 0.6)})` : 'scale(0.94)',
              opacity: f >= revAt ? 1 : 0.4,
            }}
          >
            <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 42, color: RED, whiteSpace: 'nowrap' }}>1500W (Tiệm Nhật)</span>
            <span style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 60, color: RED, whiteSpace: 'nowrap' }}>40秒!</span>
          </div>
        </div>
      </div>

      {/* Commercial Microwave SLAMS IN from right edge and shakes violently when 1500W trap reveals! */}
      <div
        style={{
          position: 'absolute',
          left: interpolate(mwIn, [0, 1], [1160, 325]) + mwShake,
          top: 825 + Math.abs(mwShake) * 0.3,
          width: 730,
          height: 500,
          zIndex: 15,
          transform: `rotate(${f >= revAt ? Math.sin(k * 1.4) * 3 : 0}deg)`,
        }}
      >
        <Img src={A('microwave-ext')} style={{ width: 730, height: 500, objectFit: 'contain', filter: 'drop-shadow(0 18px 16px rgba(10,6,2,0.65))' }} />
        <div
          style={{
            position: 'absolute',
            right: 84,
            top: 152,
            width: 112,
            height: 44,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'Consolas, monospace',
            fontWeight: 900,
            fontSize: 36,
            color: f >= revAt ? '#FF3B30' : '#7CFF9B',
            textShadow: `0 0 12px ${f >= revAt ? '#FF3B30' : '#7CFF9B'}`,
          }}
        >
          {ledDigits}
        </div>
        {f >= revAt && (
          <div style={{ position: 'absolute', left: 105, top: 220, ...outlineText(46, YELLOW), transform: `rotate(-4deg) scale(${1 + 0.06 * Math.sin(k * 0.7)})` }}>
            MẠNH GẤP 3 LẦN!!
          </div>
        )}
      </div>

      {/* Pô jumps backward in mid-air when shocked! */}
      <PoSprite
        tl={tl}
        mood={beat.po}
        k={f}
        style={{
          left: f >= revAt ? -25 - interpolate(revP, [0, 1], [0, 20]) : 10,
          top: 825 - (f >= revAt ? Math.sin(Math.min(1, (f - revAt) / 14) * Math.PI) * 95 : 0),
          width: 510,
          height: 510,
          zIndex: 22,
        }}
      />
      {f >= revAt && <MangaSfx f={f} fps={fps} at={revAt} kind="bikkuri" x={250} y={810} size={62} />}
      {f >= revAt && <SpeedLines f={f} at={revAt} color="#FF7A1A" opacity={0.32} count={26} cy={1040} innerR={260} />}
      <ImpactFlash f={f} at={revAt} cx={640} cy={1020} color="#FF9F1C" />

      <ShiftTag earned={0} hearts={3} f={f} fps={fps} />
      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

// ══════════════════ 5. tn01_countdown_boom — Inside spinning microwave: bento swells huge -> launches -> explodes into charcoal! ══════════════════
const CountdownBoom: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const beat = beatAt(scene, f);
  const puffAt = cue(scene, 'puff') ?? scene.from + 14;
  const pingAt = cue(scene, 'ping2') ?? scene.beats[1]?.from ?? scene.from + 96;
  const boomAt = cue(scene, 'charcoal') ?? pingAt + 34;
  const sh = shake(f, [pingAt, boomAt], 34);

  const secsLeft = Math.max(0, Math.round(interpolate(f, [scene.from, pingAt], [40, 0], CLAMP)));
  const ledText = f >= pingAt ? '0:00' : `0:${String(secsLeft).padStart(2, '0')}`;

  const heat = f < puffAt ? 0.35 : f < boomAt ? interpolate(f, [puffAt, boomAt], [0.45, 1.25], CLAMP) : 0.95;
  const bentoProp = f >= boomAt ? 'bento-charcoal' : f >= puffAt ? 'bento-puffed' : 'bento-deluxe';
  const bentoScale =
    f < puffAt ? 0.92 : f < boomAt ? 1.0 + interpolate(f, [puffAt, boomAt], [0, 0.36], CLAMP) + 0.08 * Math.sin(k * 1.25) : 1.06;
  const bentoHop = f >= boomAt ? -Math.abs(Math.sin(Math.min(18, f - boomAt) * 0.25)) * 180 * Math.exp(-(f - boomAt) / 10) : 0;

  // Dynamic handheld wobble + zoom tightening toward explosion!
  const enterZoom = interpolate(k, [0, 12], [1.45, 1.06], { ...CLAMP, easing: OUT3 });
  const zoom = enterZoom + interpolate(k, [12, 185], [0, 0.16], CLAMP);
  const cam = `translate(${Math.sin(k * 0.08) * 20 + sh}px, ${sh * 0.5}px) rotate(${Math.sin(k * 0.06) * 2}deg) scale(${zoom})`;

  return (
    <AbsoluteFill>
      <MicrowavePov
        f={f}
        cam={cam}
        poMood={beat.po}
        tl={tl}
        heat={heat}
        ledText={ledText}
        ledRed={secsLeft <= 15}
        bentoProp={bentoProp}
        bentoScale={bentoScale}
        bentoSpin={f >= boomAt ? 0 : k * 0.36}
        bentoY={1280 + bentoHop}
        poDx={f >= boomAt ? Math.sin(k * 0.9) * 22 : Math.sin(k * 0.22) * 42}
        poDy={f >= boomAt ? 0 : Math.abs(Math.sin(k * 0.22)) * -24}
      />

      {f >= boomAt - 4 && (
        <AbsoluteFill style={{ zIndex: 24, pointerEvents: 'none' }}>
          {Array.from({ length: 14 }, (_, i) => {
            const dt = Math.max(0, f - (boomAt - 4));
            const a = (i / 14) * Math.PI * 2;
            const r = 90 + dt * (22 + (i % 4) * 10);
            return (
              <SmokePuff
                key={i}
                i={i}
                x={540 + Math.cos(a) * r}
                y={1280 + Math.sin(a) * r * 0.72 - dt * 14}
                w={500 + (i % 3) * 130}
                rot={dt * (i % 2 ? 4.5 : -4.5)}
                op={interpolate(dt, [0, 8, 42], [0.25, 0.96, 0.35], CLAMP)}
              />
            );
          })}
        </AbsoluteFill>
      )}

      {f >= boomAt && (
        <div
          style={{
            position: 'absolute',
            left: 30,
            right: 30,
            top: 250,
            textAlign: 'center',
            zIndex: 30,
            transform: `scale(${interpolate(pop(f, boomAt, fps, 280, 11), [0, 1], [1.55, 1])}) rotate(-3deg)`,
          }}
        >
          <div style={outlineText(82, '#FF6B4A')}>HÓA CỤC THAN ĐEN THUI!!</div>
        </div>
      )}

      <ImpactFlash f={f} at={boomAt} cx={540} cy={1300} color="#FF7A1A" flashBg />
      <ShiftTag earned={0} hearts={3} f={f} fps={fps} />
      <FollowToast f={f} fps={fps} at={scene.from + 8} top={202} title="Theo dõi Pô" subtitle="Tập mới 11:30 hằng ngày" />
      <Cap scene={scene} f={f} fps={fps} />
      <SmokeWipe p={wipeP(f, scene.from, scene.to, false, true)} f={f} />
    </AbsoluteFill>
  );
};

// ══════════════════ 6. tn01_boss_scold — Boss slams 温め sign -> sign flies off -> GIANT HEART SPLITS IN HALF WITH GRAVITY! ══════════════════
const BossScold: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const beat = beatAt(scene, f);
  const slapAt = cue(scene, 'slap_rule') ?? scene.from + 14;
  const breakAt = cue(scene, 'break_heart') ?? scene.beats[1]?.from ?? scene.from + 150;
  const isBeat2 = beat.id === 'sepmang2';
  const sh = shake(f, [slapAt, breakAt], 24);

  const slapP = pop(f, slapAt, fps, 280, 11);
  // Rule sheet flies OFF top-right right when Beat 2 starts so the GIANT SHATTERING HEART owns the whole screen!
  const sheetOut = interpolate(f, [breakAt - 14, breakAt - 2], [0, 1], { ...CLAMP, easing: IN3 });
  const zoom = interpolate(k, [0, scene.to - scene.from], [1.05, 1.18], CLAMP) + (isBeat2 ? 0.08 : 0);
  const cam = `translate(${Math.sin(k * 0.05) * 20 + sh}px, ${sh * 0.4}px) scale(${zoom})`;

  const bDt = Math.max(0, f - breakAt);
  const splitX = bDt * 11;
  const splitY = bDt * bDt * 1.15;
  const splitRot = bDt * 3.8;

  return (
    <AbsoluteFill>
      <KonbiniRoom
        f={f}
        cam={cam}
        bright={isBeat2 ? 0.65 : 0.84}
        behind={
          <PoSprite
            tl={tl}
            mood={beat.po}
            k={f}
            style={{
              left: 195,
              top: 690 + (isBeat2 ? interpolate(bDt, [0, 14], [0, 110], CLAMP) : 0),
              width: 650,
              height: 650,
            }}
          />
        }
        onCounter={
          <>
            {/* Smoking charcoal bento with live rising smoke trails! */}
            <Img src={A('bento-charcoal')} style={{ position: 'absolute', left: 55, top: 1125, width: 340, filter: 'drop-shadow(0 14px 12px rgba(10,6,2,0.65))' }} />
            {[0, 1, 2].map((i) => {
              const cyc = ((k * 1.4 + i * 22) % 66) / 66;
              return <SmokePuff key={i} i={i} x={190 + i * 45 + Math.sin(cyc * 6) * 24} y={1140 - cyc * 360} w={170 + cyc * 100} op={Math.sin(cyc * Math.PI) * 0.45} z={16} />;
            })}

            {/* Boss slams painted rule sheet in Beat 1, then it WHOOSHES AWAY before Beat 2! */}
            {f >= slapAt && sheetOut < 0.99 && (
              <div
                style={{
                  position: 'absolute',
                  left: 540 - 440 + sheetOut * 1100,
                  top: 255 - sheetOut * 260,
                  width: 880,
                  height: 550,
                  transform: `scale(${interpolate(slapP, [0, 1], [1.45, 1])}) rotate(${-1.5 + sheetOut * 28}deg)`,
                  filter: 'drop-shadow(0 18px 18px rgba(10,6,2,0.65))',
                  zIndex: 24,
                }}
              >
                <Img src={A('deduction-slip')} style={{ width: 880, height: 550, objectFit: 'contain' }} />
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 95px' }}>
                  <div style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 34, color: RED }}>あたため · HÂM NÓNG (1500W)</div>
                  <div style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 132, color: INK, lineHeight: 1.04 }}>温め</div>
                  <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, color: RED, marginTop: 6, whiteSpace: 'nowrap' }}>CHỈ 30 — 40 GIÂY THÔI!!</div>
                </div>
                <Img
                  src={A('boss-hand')}
                  style={{
                    position: 'absolute',
                    right: -55,
                    top: -115,
                    width: 340,
                    transform: `rotate(-14deg) translateY(${interpolate(slapP, [0, 1], [-220, 0])}px)`,
                  }}
                />
              </div>
            )}

            {/* BEAT 2 PHYSICAL DRAMA: GIANT HEART SPLITS IN HALF WITH GRAVITY! */}
            {isBeat2 && (
              <AbsoluteFill style={{ zIndex: 30, pointerEvents: 'none' }}>
                {/* Left half of shattering heart */}
                <Img
                  src={A('heart')}
                  style={{
                    position: 'absolute',
                    left: 540 - 180 - splitX,
                    top: 340 + splitY,
                    width: 360,
                    height: 360,
                    objectFit: 'contain',
                    clipPath: 'polygon(0 0, 52% 0, 44% 38%, 56% 65%, 48% 100%, 0 100%)',
                    transform: `rotate(${-splitRot}deg)`,
                    filter: 'drop-shadow(0 14px 12px rgba(0,0,0,0.6))',
                  }}
                />
                {/* Right half of shattering heart */}
                <Img
                  src={A('heart')}
                  style={{
                    position: 'absolute',
                    left: 540 - 180 + splitX,
                    top: 340 + splitY,
                    width: 360,
                    height: 360,
                    objectFit: 'contain',
                    clipPath: 'polygon(52% 0, 100% 0, 100% 100%, 48% 100%, 56% 65%, 44% 38%)',
                    transform: `rotate(${splitRot}deg)`,
                    filter: 'drop-shadow(0 14px 12px rgba(0,0,0,0.6))',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    left: 30,
                    right: 30,
                    top: 235,
                    textAlign: 'center',
                    transform: `scale(${interpolate(pop(f, breakAt, fps, 280, 10), [0, 1], [1.6, 1])}) rotate(-3deg)`,
                  }}
                >
                  <span style={outlineText(80, '#FF5C5C')}>MẤT 1 TIM THỬ VIỆC!!</span>
                </div>
              </AbsoluteFill>
            )}
          </>
        }
      />

      <ImpactFlash f={f} at={breakAt} cx={540} cy={520} color="#FF5C5C" flashBg />
      <SweatDrops f={f} at={slapAt} cx={480} cy={830} />
      {f >= breakAt && <MangaSfx f={f} fps={fps} at={breakAt} kind="gaan" x={820} y={840} size={62} />}
      <ShiftTag earned={0} hearts={3} breakingAt={breakAt} f={f} fps={fps} />
      <Cap scene={scene} f={f} fps={fps} />
      <SmokeWipe p={wipeP(f, scene.from, scene.to, true, false)} f={f} />
    </AbsoluteFill>
  );
};

// ══════════════════ 7. tn01_payday_twist — Envelope drops -> Red deduction slams & coins shoot OUT -> slips fly away -> Pô chomps charcoal with crumbs while Lu laughs! ══════════════════
const PaydayTwist: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const beat = beatAt(scene, f);
  const salAt = cue(scene, 'salary') ?? scene.from + 12;
  const dedAt = cue(scene, 'deduct') ?? scene.from + 72;
  const crAt = cue(scene, 'crunch') ?? scene.beats[1]?.from ?? scene.from + 150;
  const isBeat2 = beat.id === 'truluong2';
  const sh = shake(f, [salAt, dedAt, crAt, crAt + 14], 20);

  const salP = pop(f, salAt, fps, 240, 11);
  const dedP = pop(f, dedAt, fps, 280, 10);
  // On Beat 2, both papers WHOOSH AWAY UPWARD so pure physical character comedy (Pô chomping charcoal + Lu laughing!) fills the frame!
  const paperOut = interpolate(f, [crAt - 12, crAt + 2], [0, 1], { ...CLAMP, easing: IN3 });

  // Live rolling earned counter: 0 -> 1100 on salary, then drops smoothly 1100 -> 420 on deduct!
  const earnedNow =
    f < salAt
      ? 0
      : f < dedAt
      ? Math.round(interpolate(f, [salAt, salAt + 16], [0, 1100], CLAMP))
      : Math.round(interpolate(f, [dedAt, dedAt + 18], [1100, 420], CLAMP));

  // Camera glides smoothly across storefront then PUSHES IN TIGHT on Pô chomping charcoal!
  const zoom = interpolate(k, [0, 150], [1.05, 1.14], CLAMP) + (isBeat2 ? interpolate(f, [crAt, crAt + 25], [0, 0.12], CLAMP) : 0);
  const camX = Math.sin(k * 0.05) * 22 + sh;

  return (
    <AbsoluteFill style={{ backgroundColor: '#1B1826', overflow: 'hidden' }}>
      <Img
        src={B('bg-konbini-exterior')}
        style={{
          position: 'absolute',
          inset: 0,
          width: 1080,
          height: 1920,
          transform: `translate(${camX}px, ${sh * 0.4}px) scale(${zoom})`,
        }}
      />
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 50%, transparent 48%, rgba(12,10,22,0.52) 100%)', pointerEvents: 'none' }} />

      {/* Salary envelope drops in from above, shrinks when robbed, then flies off before Beat 2! */}
      {f >= salAt && paperOut < 0.99 && (
        <div
          style={{
            position: 'absolute',
            left: 82 - paperOut * 650,
            top: interpolate(salP, [0, 1], [-450, 260]) - paperOut * 280,
            width: 310,
            transform: `scale(${f >= dedAt ? 0.85 : 1}) rotate(${-6 - paperOut * 28}deg)`,
            filter: 'drop-shadow(0 16px 14px rgba(10,6,2,0.6))',
            zIndex: 18,
          }}
        >
          <Img src={A('salary-envelope')} style={{ width: 310, objectFit: 'contain' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 270, textAlign: 'center', ...outlineText(62, '#7CFF9B') }}>+¥1.100</div>
        </div>
      )}

      {/* Red deduction slip slams across from right, then flies off before Beat 2! */}
      {f >= dedAt && paperOut < 0.99 && (
        <div
          style={{
            position: 'absolute',
            right: 45 - paperOut * 750,
            top: 285 - paperOut * 280,
            width: 630,
            height: 415,
            transform: `scale(${interpolate(dedP, [0, 1], [1.5, 1])}) rotate(${4 + paperOut * 30}deg)`,
            filter: 'drop-shadow(0 18px 16px rgba(10,6,2,0.65))',
            zIndex: 22,
          }}
        >
          <Img src={A('deduction-slip')} style={{ width: 630, height: 415, objectFit: 'contain' }} />
          <div style={{ position: 'absolute', inset: 0, paddingRight: 56, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 36, color: INK }}>TRỪ HỘP CƠM CHÁY</div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 82, color: RED, lineHeight: 1.05 }}>−¥680</div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 38, color: ORANGE, marginTop: 4 }}>CÒN ĐÚNG ¥420!</div>
          </div>
        </div>
      )}

      {/* 7 Silver coins shooting OUT of the envelope in parabolic arcs off-screen right on deduct! */}
      {f >= dedAt &&
        Array.from({ length: 7 }, (_, i) => {
          const dt = Math.max(0, f - (dedAt + i * 2));
          const t = dt / 22;
          return (
            <Img
              key={i}
              src={A('coin')}
              style={{
                position: 'absolute',
                left: 220 + dt * (26 + i * 5),
                top: 410 - dt * (16 + i * 2) + 900 * t * t,
                width: 82,
                opacity: interpolate(dt, [0, 32], [1, 0], CLAMP),
                transform: `rotate(${dt * 18}deg)`,
                zIndex: 26,
              }}
            />
          );
        })}

      {/* Beat 2 pure slapstick banner floating cleanly in night sky */}
      {isBeat2 && (
        <div
          style={{
            position: 'absolute',
            left: 30,
            right: 30,
            top: 295,
            textAlign: 'center',
            zIndex: 28,
            transform: `scale(${interpolate(pop(f, crAt, fps, 260, 11), [0, 1], [1.45, 1])}) rotate(-2deg)`,
          }}
        >
          <div style={outlineText(84, YELLOW)}>CÒN ĐÚNG ¥420!!</div>
          <div style={{ ...outlineText(52, '#FF8A80'), marginTop: 6 }}>RỘP! RỘP! GẶM CỤC THAN...</div>
        </div>
      )}

      {/* Pô bouncing happily -> shocked -> chomping up-and-down on charcoal with flying ash crumbs! */}
      <PoSprite
        tl={tl}
        mood={beat.po}
        k={f}
        style={{
          left: 35,
          top: 820 - (f >= salAt && f < dedAt ? Math.abs(Math.sin(k * 0.35)) * 45 : 0),
          width: 610,
          height: 610,
          zIndex: 16,
        }}
      />
      <Img
        src={A('bento-charcoal')}
        style={{
          position: 'absolute',
          left: 145,
          top: 1185 + (isBeat2 ? Math.sin(k * 1.3) * 24 : 0),
          width: 315,
          zIndex: 20,
          transform: `rotate(${isBeat2 ? -8 + Math.sin(k * 1.3) * 14 : -8}deg)`,
          filter: 'drop-shadow(0 14px 12px rgba(10,6,2,0.6))',
        }}
      />
      {/* Flying charcoal crunch crumbs on Beat 2 */}
      {isBeat2 &&
        Array.from({ length: 8 }, (_, i) => {
          const cyc = (((f - crAt) + i * 7) % 24) / 24;
          const a = -Math.PI * 0.8 + (i / 7) * Math.PI * 0.6;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 300 + Math.cos(a) * cyc * 240,
                top: 1180 + Math.sin(a) * cyc * 220 + cyc * cyc * 180,
                width: 16 + (i % 3) * 6,
                height: 16 + (i % 3) * 6,
                borderRadius: 4,
                backgroundColor: i % 2 ? '#2B221D' : '#FF7A1A',
                border: '2px solid #0E0907',
                opacity: 1 - cyc,
                transform: `rotate(${cyc * 360}deg)`,
                zIndex: 24,
              }}
            />
          );
        })}

      {/* Cún Lu struts in from right laughing with sunglasses! */}
      {f >= dedAt && (
        <div
          style={{
            position: 'absolute',
            right: interpolate(pop(f, dedAt + 4, fps, 200, 12), [0, 1], [-480, 15]),
            top: 875 - Math.abs(Math.sin(k * 0.4)) * 18,
            width: 470,
            height: 470,
            zIndex: 17,
          }}
        >
          <LuSprite mood="laugh" k={f} fps={fps} style={{ left: 0, top: 0, width: 470, height: 470 }} />
          <Img src={A('sunglasses')} style={{ position: 'absolute', left: 140, top: 145 + Math.sin(k * 0.45) * 6, width: 175, transform: 'rotate(4deg)', zIndex: 20 }} />
        </div>
      )}

      <ShiftTag earned={earnedNow} hearts={2} pulseAt={dedAt} f={f} fps={fps} />
      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

// ══════════════════ 8. tn01_outro — Silky 3.8s Full-Bleed Animated Cliffhanger + 1/2 Vote + Follow Ribbon (ZERO static slide!) ══════════════════
const Tn01Outro: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const beat = beatAt(scene, f);
  const v1At = cue(scene, 'vote1') ?? scene.from + 48;
  const v2At = cue(scene, 'vote2') ?? scene.from + 68;

  const zoom = interpolate(k, [0, 130], [1.08, 1.18], { ...CLAMP, easing: OUT3 });
  const barIn = spring({ frame: k, fps, config: { stiffness: 185, damping: 18, mass: 0.9 } });
  const teaserIn = spring({ frame: Math.max(0, k - 6), fps, config: { stiffness: 190, damping: 17, mass: 0.85 } });
  const poIn = spring({ frame: Math.max(0, k - 4), fps, config: { stiffness: 175, damping: 16, mass: 0.9 } });
  const v1In = spring({ frame: Math.max(0, f - v1At), fps, config: { stiffness: 230, damping: 15, mass: 0.8 } });
  const v2In = spring({ frame: Math.max(0, f - v2At), fps, config: { stiffness: 230, damping: 15, mass: 0.8 } });
  const ribIn = spring({ frame: Math.max(0, k - 14), fps, config: { stiffness: 190, damping: 17, mass: 0.9 } });
  const sheen = interpolate((k * 1.4) % 72, [0, 46], [-240, 1100], { ...CLAMP, easing: Easing.inOut(Easing.quad) });

  return (
    <AbsoluteFill style={{ backgroundColor: '#121626', overflow: 'hidden' }}>
      <Img
        src={B('bg-konbini-exterior')}
        style={{
          position: 'absolute',
          inset: 0,
          width: 1080,
          height: 1920,
          transform: `translate(${Math.sin(k * 0.05) * 14}px, 0px) scale(${zoom})`,
          filter: 'brightness(0.56) saturate(1.15)',
        }}
      />
      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle at 50% 42%, rgba(255,190,90,0.14) 0%, rgba(12,16,32,0.72) 88%)',
          pointerEvents: 'none',
        }}
      />
      <SpeedLines f={f} at={scene.from} color="#FFD166" opacity={0.16} count={24} cy={680} innerR={260} />
      <SparkleField f={f} at={scene.from} color={YELLOW} />

      <ShiftTag earned={420} hearts={2} f={f} fps={fps} />

      {/* Compact floating Word + langoo.org pill (NO giant static white box!) */}
      <div
        style={{
          position: 'absolute',
          top: 204,
          left: 44,
          right: 44,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 14,
          padding: '12px 20px',
          borderRadius: 999,
          background: 'rgba(16, 22, 42, 0.88)',
          border: '3.5px solid rgba(255, 209, 102, 0.85)',
          boxShadow: '0 12px 26px rgba(0,0,0,0.45)',
          transform: `translateY(${interpolate(barIn, [0, 1], [-50, 0])}px) scale(${interpolate(barIn, [0, 1], [0.92, 1])})`,
          opacity: interpolate(k, [0, 8], [0, 1], CLAMP),
          zIndex: 24,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
          <span style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 44, color: '#FFFDF7' }}>温め</span>
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 28, color: '#7CFF9B' }}>hâm nóng (30–40s)</span>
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
          top: 326,
          left: 40,
          right: 40,
          textAlign: 'center',
          transform: `translateY(${interpolate(teaserIn, [0, 1], [40, 0])}px) rotate(-1.4deg) scale(${interpolate(teaserIn, [0, 1], [0.88, 1])})`,
          opacity: interpolate(k, [4, 12], [0, 1], CLAMP),
          zIndex: 25,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            background: 'linear-gradient(135deg, #FF5A36 0%, #E11D48 100%)',
            color: '#FFFDF7',
            borderRadius: 999,
            padding: '4px 26px 2px',
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 28,
            letterSpacing: 1.5,
            marginBottom: 8,
            boxShadow: '0 6px 16px rgba(225,29,72,0.45)',
          }}
        >
          TẬP SAU · MAI 11:30
        </div>
        <div style={outlineText(56, YELLOW)}>KHÁCH TRẢ TIỀN BẰNG 1 CHỮ LẠ?!</div>
      </div>

      {/* Left: Animated Pô eager/nervous */}
      <PoSprite
        tl={tl}
        mood={beat.po}
        k={f}
        style={{
          left: interpolate(poIn, [0, 1], [-180, 22]),
          top: 545 + Math.sin(k * 0.28) * 10,
          width: 520,
          height: 520,
          zIndex: 20,
        }}
      />

      {/* Right: Silky 1-Tap Comment Vote Pills (1 vs 2) */}
      <div
        style={{
          position: 'absolute',
          right: 38,
          top: 548,
          width: 495,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          zIndex: 26,
        }}
      >
        <div style={{ ...outlineText(34, '#BAE6FD'), textAlign: 'center' }}>💬 BÌNH LUẬN CHỌN PHE:</div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '18px 22px',
            borderRadius: 26,
            background: 'linear-gradient(135deg, #16A34A 0%, #22C55E 100%)',
            border: '4px solid #FFFDF7',
            boxShadow: '0 12px 24px rgba(22,163,74,0.45)',
            transform: `translateX(${interpolate(v1In, [0, 1], [140, 0])}px) scale(${f >= v1At ? 1 + 0.03 * Math.sin((f - v1At) * 0.35) : 0.85})`,
            opacity: f >= v1At - 4 ? interpolate(f, [v1At - 4, v1At + 4], [0, 1], CLAMP) : 0.38,
          }}
        >
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 999,
              backgroundColor: '#FFFDF7',
              color: '#15803D',
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 44,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            1
          </div>
          <div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 34, color: '#FFFDF7', lineHeight: 1.1 }}>TRẢ NỔI ¥6.500</div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 22, color: '#DCFCE7' }}>Pô qua thử việc!</div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '18px 22px',
            borderRadius: 26,
            background: 'linear-gradient(135deg, #E11D48 0%, #FB7185 100%)',
            border: '4px solid #FFFDF7',
            boxShadow: '0 12px 24px rgba(225,29,72,0.45)',
            transform: `translateX(${interpolate(v2In, [0, 1], [140, 0])}px) scale(${f >= v2At ? 1 + 0.03 * Math.sin((f - v2At) * 0.35 + 1.5) : 0.85})`,
            opacity: f >= v2At - 4 ? interpolate(f, [v2At - 4, v2At + 4], [0, 1], CLAMP) : 0.38,
          }}
        >
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 999,
              backgroundColor: '#FFFDF7',
              color: '#BE123C',
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 44,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            2
          </div>
          <div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 34, color: '#FFFDF7', lineHeight: 1.1 }}>BỊ ĐUỔI THẲNG</div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 22, color: '#FFE4E6' }}>Mất sạch 2 tim còn lại!</div>
          </div>
        </div>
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
  tn01_mw_hook: MwHook,
  tn01_debt_shift: DebtShift,
  tn01_lu_vip: LuVip,
  tn01_label_trap: LabelTrap,
  tn01_countdown_boom: CountdownBoom,
  tn01_boss_scold: BossScold,
  tn01_payday_twist: PaydayTwist,
  tn01_outro: Tn01Outro,
};
