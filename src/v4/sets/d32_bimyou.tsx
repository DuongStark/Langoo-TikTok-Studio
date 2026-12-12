// d32-bimyou — "Mình tưởng được khen vi diệu ai dè bị chê khéo!" (series noi-nhu-nguoi-nhat, day 32).
// World: cozy evening Japanese apartment kitchen with bubbling mysterious curry pot + 5 falling review stars + moody weather window.
// Sets: d32_pot_hook · d32_taste · d32_stars_drop · d32_weather.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from 'remotion';
import { CLAMP, Caption, Headline, PoSprite, SetProps, beatAt, cue, shake } from '../kit';
import { ComicSticker, ImpactFlash, MangaSfx, SparkleField, SpeedLines } from '../fx';
import { StoryProgress, TvMeaningBar, TvPill } from './tv_retention';
import { FONT, HAND, INK, ORANGE, PAPER, RED, YELLOW, pop } from '../ui';

const EP = 'd32-bimyou';
const ART = (name: string) => staticFile(`episodes/${EP}/art/t/${name}.png`);
const BG = (name: string) => staticFile(`episodes/${EP}/art/${name}.png`);

const Bg: React.FC<{ name: string; s?: number; dx?: number; dy?: number; filter?: string }> = ({
  name,
  s = 1.08,
  dx = 0,
  dy = 0,
  filter,
}) => (
  <Img
    src={BG(name)}
    style={{
      position: 'absolute',
      width: 1080 * s,
      height: 1920 * s,
      left: 540 - 540 * s + dx,
      top: 960 - 960 * s + dy,
      objectFit: 'cover',
      maxWidth: 'none',
      filter,
    }}
  />
);

const Cap: React.FC<{ scene: SetProps['scene']; f: number; fps: number; bottom?: number }> = ({
  scene,
  f,
  fps,
  bottom = 1575,
}) => (
  <AbsoluteFill style={{ zIndex: 40, pointerEvents: 'none' }}>
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: bottom - 280,
        height: 380,
        background: 'linear-gradient(transparent, rgba(24,14,34,0.6) 35%, rgba(24,14,34,0.6) 80%, transparent)',
      }}
    />
    <Caption beat={beatAt(scene, f)} f={f} fps={fps} bottom={bottom} />
  </AbsoluteFill>
);

/** Rising mysterious lavender-purple kitchen steam clouds (pure SVG, deterministic by `f`). */
const PurpleSteam: React.FC<{ f: number; cx?: number; baseY?: number; intensity?: number }> = ({
  f,
  cx = 540,
  baseY = 1180,
  intensity = 1,
}) => (
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 17 }}>
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const cycle = ((f * 1.4 + i * 16) % 90) / 90;
      const x = cx + Math.sin(cycle * Math.PI * 2 + i * 1.3) * 140 + (i - 2.5) * 55;
      const y = baseY - cycle * 580;
      const r = (55 + cycle * 95) * intensity;
      const op = Math.sin(cycle * Math.PI) * 0.58 * intensity;
      return (
        <g key={i} opacity={op}>
          <circle cx={x} cy={y} r={r} fill="#C084FC" />
          <circle cx={x + r * 0.45} cy={y - r * 0.25} r={r * 0.72} fill="#E9D5FF" />
        </g>
      );
    })}
  </svg>
);

// ───────── Scene 1: Hook — Vung nồi cà ri bật tung + khói tím cuộn kín ngay frame 0 ─────────
const PotHook: React.FC<SetProps> = ({ scene, tl, f, fps }) => {
  const k = f - scene.from;
  const popAt = cue(scene, 'lid_pop') ?? scene.from + 14;
  const sizzleAt = cue(scene, 'sizzle') ?? scene.from + 34;
  const sh = shake(f, [popAt, sizzleAt], 17);

  const camS = interpolate(k, [0, 75], [1.04, 1.18], CLAMP);
  const lidBounce =
    f < popAt
      ? Math.abs(Math.sin(k * 0.65)) * 34
      : interpolate(f, [popAt, popAt + 22], [30, 290], { ...CLAMP, easing: Easing.out(Easing.back(1.6)) });
  const lidRot = f < popAt ? Math.sin(k * 0.8) * 9 : interpolate(f, [popAt, popAt + 22], [8, 34], CLAMP);

  return (
    <AbsoluteFill style={{ transform: `translate(${sh}px, ${sh * 0.5}px)` }}>
      <Bg name="bg-kitchen" s={camS} dx={Math.sin(k * 0.14) * 18} />
      <SpeedLines f={f} at={scene.from} color="#E9D5FF" opacity={0.34} count={28} cy={1120} innerR={260} />

      {/* Japanese word centered cleanly below headline, above Pô */}
      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 612,
          background: '#FAF5FF',
          border: `6px solid ${INK}`,
          borderRadius: 24,
          padding: '8px 34px',
          boxShadow: `8px 8px 0 ${INK}`,
          textAlign: 'center',
          transform: `translate(-50%, 0) rotate(${2 + Math.sin(k * 0.24) * 2.5}deg)`,
          zIndex: 25,
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 74, color: '#6B21A8', lineHeight: 1.08, whiteSpace: 'nowrap' }}>
          微妙
        </div>
        <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 34, color: ORANGE, lineHeight: 1.15 }}>びみょう</div>
      </div>

      {/* Pô shocked behind the steaming curry counter */}
      <PoSprite tl={tl} mood="shock" k={f} style={{ left: 105, top: 760, width: 660, height: 660, zIndex: 13 }} />

      {/* Bubbling purple steam rising right from frame 0 */}
      <PurpleSteam f={f} cx={540} baseY={1200} intensity={1.15} />

      {/* Mustard curry pot sitting on counter */}
      <Img
        src={ART('pot')}
        style={{
          position: 'absolute',
          left: 540 - 250,
          top: 1150,
          width: 500,
          zIndex: 18,
          filter: 'drop-shadow(0 18px 14px rgba(24,10,30,0.5))',
        }}
      />

      {/* Pot lid popping wildly into the air */}
      <Img
        src={ART('lid')}
        style={{
          position: 'absolute',
          left: 540 - 205 + (f >= popAt ? 60 : 0),
          top: 1050 - lidBounce,
          width: 410,
          transform: `rotate(${lidRot}deg)`,
          zIndex: 20,
          filter: 'drop-shadow(0 16px 12px rgba(24,10,30,0.45))',
        }}
      />

      <ImpactFlash f={f} at={sizzleAt} cx={540} cy={1040} color="#D8B4FE" flashBg />
      <div style={{ position: 'absolute', inset: 0, zIndex: 35, pointerEvents: 'none' }}>
        <Headline scene={scene} f={f} fps={fps} top={118} accent={YELLOW} size={126} />
      </div>
    </AbsoluteFill>
  );
};

// ───────── Scene 2: Taste — Thìa cà ri múc lên, 5 sao vàng bay quanh Pô ─────────
const TasteScene: React.FC<SetProps> = ({ scene, tl, f, fps }) => {
  const k = f - scene.from;
  const beat = beatAt(scene, f);
  const spoonAt = cue(scene, 'spoon') ?? scene.from + 40;
  const starsAt = cue(scene, 'five_stars') ?? scene.from + 80;
  const inJa = beat.ja && f >= beat.ja.from && f <= beat.ja.to;

  const spoonP = pop(f, spoonAt, fps, 220, 12);

  return (
    <AbsoluteFill>
      <Bg name="bg-kitchen" s={interpolate(k, [0, 200], [1.05, 1.14], CLAMP)} />
      <StoryProgress step={1} f={f} from={scene.from} to={scene.to} />
      <PurpleSteam f={f} cx={240} baseY={1160} intensity={0.75} />

      {/* 5 golden stars orbiting proudly across upper frame */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 245, display: 'flex', justifyContent: 'center', gap: 18, zIndex: 20 }}>
        {[0, 1, 2, 3, 4].map((i) => {
          const p = pop(f, starsAt + i * 4, fps, 280, 11);
          return (
            <Img
              key={i}
              src={ART('star-gold')}
              style={{
                width: 150,
                height: 150,
                transform: `scale(${p}) translateY(${Math.sin(k * 0.16 + i) * 10}px) rotate(${Math.sin(k * 0.1 + i) * 8}deg)`,
                filter: 'drop-shadow(0 10px 10px rgba(40,20,0,0.35))',
              }}
            />
          );
        })}
      </div>

      {/* Friend's speech bubble when VOICEVOX speaks */}
      {inJa && (
        <div
          style={{
            position: 'absolute',
            left: 540,
            top: 430,
            transform: 'translate(-50%, 0)',
            background: PAPER,
            border: `6px solid ${INK}`,
            borderRadius: 28,
            padding: '14px 36px',
            boxShadow: `9px 9px 0 ${INK}`,
            zIndex: 26,
          }}
        >
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 66, color: '#6B21A8', whiteSpace: 'nowrap' }}>
            うーん、微妙…
          </div>
        </div>
      )}

      {/* Curry pot on left + spoon swooping in */}
      <Img src={ART('pot')} style={{ position: 'absolute', left: 20, top: 1090, width: 390, zIndex: 16 }} />
      {f >= spoonAt && (
        <Img
          src={ART('spoon')}
          style={{
            position: 'absolute',
            left: interpolate(spoonP, [0, 1], [1100, 660]),
            top: 560 + Math.sin(k * 0.18) * 14,
            width: 340,
            zIndex: 22,
            filter: 'drop-shadow(0 14px 12px rgba(20,10,4,0.45))',
          }}
        />
      )}

      <SparkleField f={f} at={starsAt} color={YELLOW} />
      <PoSprite tl={tl} mood="cheer" k={f} style={{ left: 320, top: 770, width: 650, height: 650, zIndex: 14 }} />
      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

// ───────── Scene 3: Stars Drop — 5 sao tụt ầm xuống còn 2 sao, lộ nghĩa chê khéo ─────────
const StarsDropScene: React.FC<SetProps> = ({ scene, tl, f, fps }) => {
  const k = f - scene.from;
  const hvAt = cue(scene, 'hv') ?? scene.from + 18;
  const crackAt = cue(scene, 'crack') ?? scene.from + 88;
  const sh = shake(f, [crackAt], 18);

  const hvP = pop(f, hvAt, fps, 240, 12);
  const meaningP = pop(f, crackAt, fps, 280, 11);

  return (
    <AbsoluteFill style={{ transform: `translate(${sh}px, ${sh * 0.45}px)` }}>
      <Bg name="bg-kitchen" s={1.12} filter="saturate(0.45) brightness(0.68) hue-rotate(-14deg)" />
      <StoryProgress step={2} f={f} from={scene.from} to={scene.to} />

      {/* Two Han-Viet tiles: 微 (VI) · 妙 (DIỆU) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 215,
          display: 'flex',
          justifyContent: 'center',
          gap: 34,
          transform: `scale(${interpolate(hvP, [0, 1], [0.5, 1])})`,
          zIndex: 20,
        }}
      >
        {[
          ['微', 'VI'],
          ['妙', 'DIỆU'],
        ].map(([kanji, hv], i) => (
          <div
            key={i}
            style={{
              background: PAPER,
              border: `6px solid ${INK}`,
              borderRadius: 26,
              width: 240,
              padding: '12px 0 14px',
              textAlign: 'center',
              boxShadow: `9px 9px 0 ${INK}`,
            }}
          >
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 102, color: INK, lineHeight: 1.05 }}>{kanji}</div>
            <div
              style={{
                display: 'inline-block',
                marginTop: 6,
                background: f >= crackAt ? '#64748B' : '#7E22CE',
                color: '#FFFFFF',
                borderRadius: 12,
                padding: '2px 24px',
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: 34,
              }}
            >
              {hv}
            </div>
          </div>
        ))}
      </div>

      {/* 5 stars: first 2 stay gold, last 3 crack to grey & plunge down with gravity! */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', justifyContent: 'center', gap: 16, zIndex: 22 }}>
        {[0, 1, 2, 3, 4].map((i) => {
          const broken = f >= crackAt && i >= 2;
          const dt = Math.max(0, f - (crackAt + (i - 2) * 5));
          const dropY = broken ? Math.min(240, dt * dt * 0.55) : 0;
          const rot = broken ? (i % 2 ? 1 : -1) * Math.min(35, dt * 2.2) : 0;
          return (
            <Img
              key={i}
              src={ART(broken ? 'star-grey' : 'star-gold')}
              style={{
                width: 146,
                height: 146,
                transform: `translateY(${dropY}px) rotate(${rot}deg)`,
                opacity: broken ? interpolate(dt, [0, 35], [1, 0.72], CLAMP) : 1,
              }}
            />
          );
        })}
      </div>

      {/* True meaning card slamming in at crackAt */}
      {f >= crackAt && (
        <div
          style={{
            position: 'absolute',
            left: 60,
            right: 60,
            top: 635,
            background: '#6B21A8',
            border: `6px solid ${INK}`,
            borderRadius: 28,
            padding: '18px 26px',
            textAlign: 'center',
            boxShadow: `10px 10px 0 ${INK}`,
            transform: `scale(${interpolate(meaningP, [0, 1], [1.45, 1])})`,
            zIndex: 24,
          }}
        >
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 50, color: YELLOW, lineHeight: 1.15 }}>
            HƠI KHÓ NÓI, KHÔNG ỔN LẮM
          </div>
        </div>
      )}

      <MangaSfx f={f} fps={fps} at={crackAt} kind="gakkari" x={810} y={850} size={62} />
      <ComicSticker f={f} fps={fps} at={crackAt} text="CHÊ KHÉO!" bg={RED} x={240} y={850} rotate={-10} size={52} />

      <PoSprite tl={tl} mood="dizzy" k={f} style={{ left: 200, top: 830, width: 650, height: 650, zIndex: 14 }} />
      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

// ───────── Scene 4: Weather — Cửa sổ trời âm u + cảnh báo đừng múc thêm tô ─────────
const WeatherScene: React.FC<SetProps> = ({ scene, tl, f, fps }) => {
  const k = f - scene.from;
  const beat = beatAt(scene, f);
  const viAt = cue(scene, 'vi_weather') ?? scene.from + 70;
  const bowlAt = cue(scene, 'bowl') ?? scene.beats[1]?.from ?? scene.from + 145;
  const isBeat2 = beat.id === 'canhbao';

  const viP = pop(f, viAt, fps, 250, 12);
  const potP = pop(f, bowlAt, fps, 240, 12);

  return (
    <AbsoluteFill>
      <Bg name="bg-weather" s={interpolate(k, [0, 260], [1.04, 1.14], CLAMP)} />
      <StoryProgress step={3} f={f} from={scene.from} to={scene.to} />

      {/* Subtle animated drizzle streaks across left side of window */}
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 12 }}>
        {Array.from({ length: 18 }, (_, i) => {
          const x = 140 + ((i * 73) % 420);
          const y = 240 + (((k * 24 + i * 97) % 860));
          return <line key={i} x1={x} y1={y} x2={x - 14} y2={y + 42} stroke="rgba(225,235,255,0.55)" strokeWidth="4" strokeLinecap="round" />;
        })}
      </svg>

      {/* Example sentence card floating inside the window */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          right: 72,
          top: 255,
          background: 'rgba(255,253,247,0.95)',
          border: `6px solid ${INK}`,
          borderRadius: 30,
          padding: '24px 30px',
          textAlign: 'center',
          boxShadow: `10px 10px 0 ${INK}`,
          zIndex: 20,
        }}
      >
        <div style={{ marginBottom: 10 }}>
          <TvPill text="DÙNG CHO THỜI TIẾT DỞ ƯƠNG" bg="#6B21A8" color="#FFFFFF" />
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 78, color: INK, lineHeight: 1.12 }}>
          今日の天気は微妙
        </div>
        <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 40, color: '#645A72', marginTop: 4 }}>
          きょうのてんきは びみょう
        </div>
        {f >= viAt && (
          <div style={{ marginTop: 14 }}>
            <TvMeaningBar text="THỜI TIẾT HÔM NAY HƠI DỞ ƯƠNG" bg={YELLOW} color={INK} scale={interpolate(viP, [0, 1], [1.3, 1])} style={{ fontSize: 46 }} />
          </div>
        )}
      </div>

      {/* On beat 2, the ominous curry pot pops back up on the sill! */}
      {isBeat2 && (
        <Img
          src={ART('pot')}
          style={{
            position: 'absolute',
            left: 590,
            top: interpolate(potP, [0, 1], [1500, 1030]),
            width: 420,
            zIndex: 22,
            filter: 'drop-shadow(0 16px 14px rgba(24,10,30,0.5))',
          }}
        />
      )}
      {isBeat2 && <ComicSticker f={f} fps={fps} at={bowlAt} text="ĐỪNG MÚC THÊM!" bg={ORANGE} x={770} y={960} rotate={7} size={46} />}

      <PoSprite
        tl={tl}
        mood={beat.po}
        k={f}
        style={{ left: isBeat2 ? 50 : 210, top: 800, width: 650, height: 650, zIndex: 16 }}
      />
      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = {
  d32_pot_hook: PotHook,
  d32_taste: TasteScene,
  d32_stars_drop: StarsDropScene,
  d32_weather: WeatherScene,
};
