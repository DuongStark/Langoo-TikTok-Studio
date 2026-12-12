// d30-naruhodo — "Cả phòng họp đóng băng vì Pô khen sếp câu này!" (series noi-nhu-nguoi-nhat, day 30).
// World: Japanese high-rise office meeting room at Tokyo twilight + magnetic whiteboard + politeness siren + Cún Lu cameo.
// Sets: d30_freeze_hook · d30_meeting · d30_lu_warn · d30_swap.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from 'remotion';
import { CLAMP, Caption, Headline, LuSprite, PoSprite, SetProps, beatAt, cue, shake } from '../kit';
import { CheckDraw, ComicSticker, ImpactFlash, MangaSfx, RedXSlash, SparkleField, SpeedLines, SweatDrops } from '../fx';
import { StoryProgress, TvMeaningBar } from './tv_retention';
import { BLUE, FONT, GREEN, HAND, INK, ORANGE, PAPER, RED, YELLOW, pop } from '../ui';

const EP = 'd30-naruhodo';
const ART = (name: string) => staticFile(`episodes/${EP}/art/t/${name}.png`);
const BG = (name: string) => staticFile(`episodes/${EP}/art/${name}.png`);
const ease = Easing.out(Easing.cubic);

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
        background: 'linear-gradient(transparent, rgba(16,22,42,0.62) 35%, rgba(16,22,42,0.62) 80%, transparent)',
      }}
    />
    <Caption beat={beatAt(scene, f)} f={f} fps={fps} bottom={bottom} />
  </AbsoluteFill>
);

const FrostOverlay: React.FC<{ opacity: number; f: number }> = ({ opacity, f }) => {
  if (opacity <= 0.01) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity, zIndex: 22 }}>
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(160,225,255,0.08) 38%, rgba(70,170,245,0.48) 82%, rgba(20,80,150,0.72) 100%)',
        }}
      />
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        {[
          [110, 440, 42],
          [940, 520, 48],
          [140, 1280, 52],
          [920, 1180, 44],
          [540, 1460, 38],
        ].map(([cx, cy, r], idx) => {
          const rot = f * (idx % 2 ? 1.5 : -1.5);
          return (
            <g key={idx} transform={`translate(${cx},${cy}) rotate(${rot})`} stroke="#E6F8FF" strokeWidth="5" opacity="0.85">
              <line x1={-r} y1={0} x2={r} y2={0} />
              <line x1={0} y1={-r} x2={0} y2={r} />
              <line x1={-r * 0.7} y1={-r * 0.7} x2={r * 0.7} y2={r * 0.7} />
              <line x1={-r * 0.7} y1={r * 0.7} x2={r * 0.7} y2={-r * 0.7} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ───────── Scene 1: Hook — Phòng họp đóng băng + còi đỏ nháy xoay ngay frame 0 ─────────
const FreezeHook: React.FC<SetProps> = ({ scene, tl, f, fps }) => {
  const k = f - scene.from;
  const iceAt = cue(scene, 'ice') ?? scene.from + 22;
  const sirenAt = cue(scene, 'siren') ?? scene.from + 48;
  const sh = shake(f, [iceAt, sirenAt], 18);

  const camS = interpolate(k, [0, 75], [1.04, 1.18], CLAMP);
  const bgPan = Math.sin(k * 0.16) * 20;
  const iceP = interpolate(f, [iceAt, iceAt + 14], [0.22, 1], CLAMP);
  const sirenPulse = 0.55 + 0.45 * Math.sin(k * 0.55);

  return (
    <AbsoluteFill style={{ transform: `translate(${sh}px, ${sh * 0.5}px)` }}>
      <Bg name="bg-office" s={camS} dx={bgPan} filter={`saturate(${1 - iceP * 0.45}) hue-rotate(${iceP * 12}deg)`} />

      {/* Rotating red siren sweep beam right from frame 0 for strong motion */}
      <div
        style={{
          position: 'absolute',
          left: 820,
          top: 1180,
          width: 1400,
          height: 360,
          transformOrigin: '0% 50%',
          transform: `translate(0, -50%) rotate(${k * 7 - 150}deg)`,
          background: 'linear-gradient(90deg, rgba(255,40,40,0.52), rgba(255,40,40,0))',
          pointerEvents: 'none',
          zIndex: 10,
        }}
      />

      <SpeedLines f={f} at={scene.from} color="#BAE6FD" opacity={0.32} count={30} cy={980} innerR={280} />

      {/* Japanese word centered cleanly below headline, above Pô */}
      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 620,
          background: PAPER,
          border: `6px solid ${INK}`,
          borderRadius: 24,
          padding: '10px 34px',
          boxShadow: `8px 8px 0 ${INK}`,
          transform: `translate(-50%, 0) rotate(${-2 + Math.sin(k * 0.25) * 2.5}deg)`,
          zIndex: 25,
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 78, color: BLUE, whiteSpace: 'nowrap', lineHeight: 1.1 }}>
          なるほど
        </div>
      </div>

      {/* Pô frozen shocked behind the conference table */}
      <PoSprite
        tl={tl}
        mood="shock"
        k={f}
        style={{
          left: 110 + Math.sin(k * 0.35) * 10,
          top: 785,
          width: 670,
          height: 670,
          zIndex: 14,
        }}
      />

      {/* Glowing red siren dome on the meeting table */}
      <Img
        src={ART('siren')}
        style={{
          position: 'absolute',
          left: 710,
          top: 1120 - Math.abs(Math.sin(k * 0.3)) * 18,
          width: 240,
          zIndex: 20,
          filter: `drop-shadow(0 0 ${20 + sirenPulse * 35}px rgba(255,50,50,0.9)) drop-shadow(0 12px 10px rgba(10,12,20,0.5))`,
        }}
      />

      <FrostOverlay opacity={iceP} f={f} />
      <ImpactFlash f={f} at={iceAt} cx={520} cy={980} color="#7DD3FC" flashBg />

      <div style={{ position: 'absolute', inset: 0, zIndex: 35, pointerEvents: 'none' }}>
        <Headline scene={scene} f={f} fps={fps} top={118} accent="#7DD3FC" size={126} />
      </div>
    </AbsoluteFill>
  );
};

// ───────── Scene 2: Meeting — Bảng trắng văn phòng & tay sếp chỉ vào なるほど ─────────
const MeetingScene: React.FC<SetProps> = ({ scene, tl, f, fps }) => {
  const k = f - scene.from;
  const beat = beatAt(scene, f);
  const bossAt = cue(scene, 'boss') ?? scene.from + 20;
  const wordAt = cue(scene, 'showword') ?? scene.from + 90;
  const inJa = beat.ja && f >= beat.ja.from && f <= beat.ja.to;

  const bossP = pop(f, bossAt, fps, 210, 14);
  const wordP = pop(f, wordAt, fps, 250, 12);

  return (
    <AbsoluteFill>
      <Bg name="bg-board" s={interpolate(k, [0, 200], [1.04, 1.12], CLAMP)} />
      <StoryProgress step={1} f={f} from={scene.from} to={scene.to} />

      {/* Text drawn cleanly inside the painted whiteboard frame (top ~420..1000) */}
      <div
        style={{
          position: 'absolute',
          left: 110,
          right: 110,
          top: 495,
          textAlign: 'center',
          zIndex: 16,
        }}
      >
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: inJa ? 128 : 114,
            color: inJa ? ORANGE : INK,
            lineHeight: 1.08,
            transition: 'none',
          }}
        >
          なるほど
        </div>
        {f >= wordAt && (
          <div style={{ marginTop: 18 }}>
            <TvMeaningBar text="RA LÀ VẬY" bg={YELLOW} color={INK} scale={interpolate(wordP, [0, 1], [1.4, 1])} />
          </div>
        )}
      </div>

      {/* Boss hand pointing from right edge */}
      {f >= bossAt && (
        <Img
          src={ART('boss-hand')}
          style={{
            position: 'absolute',
            left: interpolate(bossP, [0, 1], [1120, 620]),
            top: 690 + Math.sin(k * 0.16) * 8,
            width: 480,
            zIndex: 20,
            filter: 'drop-shadow(0 12px 12px rgba(20,16,12,0.4))',
          }}
        />
      )}

      <SparkleField f={f} at={wordAt} color={YELLOW} />
      <PoSprite tl={tl} mood="smug" k={f} style={{ left: 170, top: 820, width: 650, height: 650, zIndex: 14 }} />
      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

// ───────── Scene 3: Lu Warning — Phòng im phăng phắc, Cún Lu cameo trượt vào kéo áo nhắc Pô ─────────
const LuWarnScene: React.FC<SetProps> = ({ scene, tl, f, fps }) => {
  const k = f - scene.from;
  const silenceAt = cue(scene, 'silence') ?? scene.from + 18;
  const luAt = cue(scene, 'lu_in') ?? scene.from + 52;
  const alarmAt = cue(scene, 'alarm') ?? scene.from + 115;
  const sh = shake(f, [silenceAt, alarmAt], 14);

  const luP = pop(f, luAt, fps, 220, 13);
  const luX = interpolate(luP, [0, 1], [1140, 550]);
  const sirenOn = f >= alarmAt;

  return (
    <AbsoluteFill style={{ transform: `translate(${sh}px, ${sh * 0.4}px)` }}>
      <Bg name="bg-office" s={1.1} filter="saturate(0.45) brightness(0.76)" />
      <StoryProgress step={2} f={f} from={scene.from} to={scene.to} />

      {/* Red alert banner across upper area */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          right: 60,
          top: 235,
          background: sirenOn ? RED : '#1E293B',
          border: `6px solid ${INK}`,
          borderRadius: 28,
          padding: '22px 28px',
          textAlign: 'center',
          boxShadow: `10px 10px 0 ${INK}`,
          zIndex: 20,
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 68, color: '#FFFFFF', lineHeight: 1.1 }}>
          なるほど → SẾP
        </div>
        <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 38, color: YELLOW, marginTop: 6 }}>
          {sirenOn ? 'NGHE NHƯ NGƯỜI TRÊN ĐÁNH GIÁ NGƯỜI DƯỚI!' : 'CẢ PHÒNG IM PHĂNG PHẮC...'}
        </div>
      </div>

      {/* Warning siren flashing */}
      {sirenOn && (
        <Img
          src={ART('siren')}
          style={{
            position: 'absolute',
            left: 440,
            top: 520,
            width: 200,
            zIndex: 22,
            filter: `drop-shadow(0 0 ${24 + 28 * Math.abs(Math.sin(k * 0.5))}px rgba(255,40,40,0.95))`,
          }}
        />
      )}

      <MangaSfx f={f} fps={fps} at={silenceAt} kind="shiin" x={260} y={620} size={64} />
      <ComicSticker f={f} fps={fps} at={alarmAt} text="CẤM VỚI SẾP!" bg={RED} x={790} y={620} rotate={7} size={52} />

      {/* Pô nervous on left, Cún Lu cameo sliding in from right! */}
      <PoSprite tl={tl} mood="nervous" k={f} style={{ left: 30, top: 790, width: 620, height: 620, zIndex: 14 }} />
      <SweatDrops f={f} at={silenceAt} cx={320} cy={920} />

      {f >= luAt && (
        <LuSprite
          mood={sirenOn ? 'point' : 'shock'}
          k={f}
          fps={fps}
          style={{
            left: luX,
            top: 830,
            width: 510,
            height: 510,
            zIndex: 18,
          }}
        />
      )}

      <FrostOverlay opacity={sirenOn ? 0.25 : 0.55} f={f} />
      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

// ───────── Scene 4: Swap — Sổ tay công sở (beat 1) + thẻ TV lớn 勉強になります (beat 2) ─────────
const SwapScene: React.FC<SetProps> = ({ scene, tl, f, fps }) => {
  const k = f - scene.from;
  const beat = beatAt(scene, f);
  const okAt = cue(scene, 'ok_friend') ?? scene.from + 35;
  const crossAt = cue(scene, 'cross') ?? scene.beats[1]?.from ?? scene.from + 115;
  const revAt = cue(scene, 'reveal_polite') ?? crossAt + 45;
  const isBeat2 = beat.id === 'thaysep';

  const revP = pop(f, revAt, fps, 260, 12);
  const cardP = pop(f, crossAt, fps, 240, 12);
  const penX = isBeat2 ? interpolate(revP, [0, 1], [930, 860]) : 865;
  const penY = isBeat2 ? 680 + Math.sin(k * 0.3) * 10 : 590;

  return (
    <AbsoluteFill>
      <Bg name="bg-board" s={interpolate(k, [0, 260], [1.05, 1.13], CLAMP)} />
      <StoryProgress step={3} f={f} from={scene.from} to={scene.to} />

      {!isBeat2 ? (
        <>
          {/* Beat 1: Open Japanese spiral notebook showing Bạn bè OK vs Sếp greyed */}
          <div style={{ position: 'absolute', left: 540 - 470, top: 220, width: 940, height: 610, zIndex: 16 }}>
            <Img
              src={ART('notebook')}
              style={{
                width: 940,
                height: 610,
                objectFit: 'contain',
                filter: 'drop-shadow(0 18px 18px rgba(20,16,12,0.45))',
              }}
            />

            {/* Left page: Bạn bè = なるほど OK */}
            <div style={{ position: 'absolute', left: 95, top: 100, width: 345, textAlign: 'center' }}>
              <div
                style={{
                  display: 'inline-block',
                  background: GREEN,
                  color: '#FFFFFF',
                  borderRadius: 12,
                  padding: '4px 16px',
                  fontFamily: FONT,
                  fontWeight: 800,
                  fontSize: 27,
                  whiteSpace: 'nowrap',
                }}
              >
                VỚI BẠN BÈ
              </div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 64, color: INK, marginTop: 22 }}>なるほど</div>
              <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 34, color: GREEN, marginTop: 10 }}>Tự nhiên!</div>
            </div>

            {/* Right page: Sếp / Thầy cô -> greyed out */}
            <div style={{ position: 'absolute', right: 92, top: 100, width: 350, textAlign: 'center' }}>
              <div
                style={{
                  display: 'inline-block',
                  background: BLUE,
                  color: '#FFFFFF',
                  borderRadius: 12,
                  padding: '4px 16px',
                  fontFamily: FONT,
                  fontWeight: 800,
                  fontSize: 27,
                  whiteSpace: 'nowrap',
                }}
              >
                VỚI SẾP / THẦY CÔ
              </div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 62, color: '#94A3B8', marginTop: 26 }}>
                なるほど
              </div>
            </div>
          </div>

          <CheckDraw f={f} at={okAt} x={270} y={640} size={110} />
        </>
      ) : (
        <>
          {/* Beat 2: Full-width TV-readable polite swap card */}
          <div
            style={{
              position: 'absolute',
              left: 56,
              right: 56,
              top: 230,
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
              zIndex: 20,
            }}
          >
            {/* Crossed-out なるほど row */}
            <div
              style={{
                background: '#FFE8E6',
                border: `5px solid ${INK}`,
                borderRadius: 24,
                padding: '14px 110px 14px 28px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                boxShadow: `8px 8px 0 ${INK}`,
              }}
            >
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 56, color: RED }}>なるほど</div>
              <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 38, color: INK, whiteSpace: 'nowrap' }}>
                Tránh nói với sếp
              </div>
            </div>

            {/* Hero polite phrase card — huge TV typography */}
            <div
              style={{
                background: '#E8FAEE',
                border: `6px solid ${INK}`,
                borderRadius: 32,
                padding: '24px 28px',
                textAlign: 'center',
                boxShadow: `10px 10px 0 ${INK}`,
                transform: `scale(${interpolate(cardP, [0, 1], [0.75, 1])})`,
              }}
            >
              <div
                style={{
                  display: 'inline-block',
                  background: BLUE,
                  color: '#FFFFFF',
                  border: `4px solid ${INK}`,
                  borderRadius: 999,
                  padding: '6px 26px',
                  fontFamily: FONT,
                  fontWeight: 800,
                  fontSize: 32,
                  marginBottom: 10,
                }}
              >
                VỚI SẾP / THẦY CÔ — NÓI CÂU NÀY
              </div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 88, color: INK, lineHeight: 1.12, whiteSpace: 'nowrap' }}>
                勉強になります
              </div>
              <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 42, color: '#4B6356', marginTop: 4 }}>
                べんきょうになります
              </div>
              {f >= revAt && (
                <div style={{ marginTop: 16 }}>
                  <TvMeaningBar
                    text="HỌC HỎI ĐƯỢC NHIỀU QUÁ"
                    bg={YELLOW}
                    color={INK}
                    scale={interpolate(revP, [0, 1], [1.3, 1])}
                    style={{ fontSize: 44 }}
                  />
                </div>
              )}
            </div>
          </div>

          <RedXSlash f={f} at={crossAt} x={952} y={282} size={78} />
          <CheckDraw f={f} at={revAt} x={942} y={470} size={110} />
        </>
      )}

      {/* Fountain pen accent */}
      <Img
        src={ART('pen')}
        style={{
          position: 'absolute',
          left: penX,
          top: penY,
          width: 210,
          zIndex: 24,
          filter: 'drop-shadow(0 12px 10px rgba(20,16,12,0.4))',
        }}
      />

      <SparkleField f={f} at={revAt} color={YELLOW} />
      <PoSprite tl={tl} mood={beat.po} k={f} style={{ left: 210, top: 825, width: 640, height: 640, zIndex: 14 }} />
      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = {
  d30_freeze_hook: FreezeHook,
  d30_meeting: MeetingScene,
  d30_lu_warn: LuWarnScene,
  d30_swap: SwapScene,
};
