// d06-kekkou — "Mình mất ly trà sữa chỉ vì khen tuyệt vời!" (series noi-nhu-nguoi-nhat, day 6).
// World: retro Japanese kissaten / milk tea cafe in golden afternoon light (sage green + warm honey wood).
// Sets: d06_snatch_hook · d06_order · d06_reject · d06_compare.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from 'remotion';
import { CLAMP, Caption, Headline, PoSprite, SetProps, beatAt, cue, outlined, shake } from '../kit';
import { ComicSticker, ImpactFlash, MangaSfx, RedXSlash, SparkleField, SpeedLines, CheckDraw } from '../fx';
import { StoryProgress, TvMeaningBar, TvPill } from './tv_retention';
import { FONT, GREEN, HAND, INK, ORANGE, PAPER, RED, YELLOW, pop } from '../ui';

const EP = 'd06-kekkou';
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

const Grade: React.FC<{ tint?: string }> = ({ tint = 'rgba(255,210,140,0.08)' }) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      background: `radial-gradient(circle at 50% 45%, transparent 52%, rgba(26,20,10,0.42) 100%), linear-gradient(${tint}, ${tint})`,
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
        background: 'linear-gradient(transparent, rgba(22,16,8,0.56) 35%, rgba(22,16,8,0.56) 80%, transparent)',
      }}
    />
    <Caption beat={beatAt(scene, f)} f={f} fps={fps} bottom={bottom} />
  </AbsoluteFill>
);

const JpBadge: React.FC<{ text: string; sub?: string; style?: React.CSSProperties; highlight?: boolean }> = ({
  text,
  sub,
  style,
  highlight,
}) => (
  <div
    style={{
      position: 'absolute',
      background: highlight ? YELLOW : PAPER,
      border: `6px solid ${INK}`,
      borderRadius: 24,
      padding: '10px 28px',
      boxShadow: `8px 8px 0 ${INK}`,
      textAlign: 'center',
      ...style,
    }}
  >
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 78, color: INK, lineHeight: 1.12, whiteSpace: 'nowrap' }}>
      {text}
    </div>
    {sub && (
      <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 40, color: ORANGE, lineHeight: 1.2, marginTop: 2 }}>
        {sub}
      </div>
    )}
  </div>
);

// ───────── Scene 1: Hook — Khay trà sữa trượt ngang, tay nhân viên giật phăng ly ─────────
const SnatchHook: React.FC<SetProps> = ({ scene, tl, f, fps }) => {
  const k = f - scene.from;
  const grabAt = cue(scene, 'grab') ?? scene.from + 14;
  const shockAt = cue(scene, 'shock') ?? scene.from + 48;
  const sh = shake(f, [grabAt, shockAt], 18);

  // Continuous camera push + tray glide right from frame 0 for >45% hook motion
  const camS = interpolate(k, [0, 70], [1.04, 1.18], CLAMP);
  const bgPan = Math.sin(k * 0.14) * 18 - interpolate(k, [0, 60], [0, 42], CLAMP);

  // Tray & boba glide into center during 0..grabAt, then waiter hand swoops in and yanks cup off right!
  const trayX = interpolate(f, [scene.from, grabAt], [-220, 430], { ...CLAMP, easing: ease });
  const grabP = interpolate(f, [grabAt, grabAt + 18], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.cubic) });
  const cupX = trayX + interpolate(grabP, [0, 1], [0, 680]);
  const cupY = 1090 - Math.sin(grabP * Math.PI) * 120;
  const cupRot = interpolate(grabP, [0, 1], [Math.sin(k * 0.25) * 4, 24]);

  const handX = interpolate(f, [grabAt - 8, grabAt + 2, grabAt + 18], [1160, 560, 1260], CLAMP);
  const handY = 1010 - Math.sin(grabP * Math.PI) * 90;

  const poX = 140 + Math.sin(k * 0.28) * 14;
  const poY = 775 + Math.abs(Math.sin(k * 0.35)) * -20;

  return (
    <AbsoluteFill style={{ transform: `translate(${sh}px, ${sh * 0.5}px)` }}>
      <Bg name="bg-cafe" s={camS} dx={bgPan} />
      <SpeedLines f={f} at={scene.from} color="#FFF8DC" opacity={f >= grabAt ? 0.34 : 0.18} count={28} cy={1040} innerR={300} />

      {/* Japanese word visible at frame 0 — centered cleanly below headline, above Pô */}
      <JpBadge
        text="結構です"
        sub="けっこうです"
        highlight={f >= grabAt}
        style={{
          left: 540,
          top: 612,
          transform: `translate(-50%, 0) rotate(${-2 + Math.sin(k * 0.22) * 2.5}deg) scale(${interpolate(pop(f, scene.from, fps), [0, 1], [0.85, 1])})`,
          zIndex: 25,
        }}
      />

      {/* Pô shocked behind the counter */}
      <PoSprite tl={tl} mood="shock" k={f} style={{ left: poX, top: poY, width: 680, height: 680, zIndex: 12 }} />

      {/* Sliding wooden tray */}
      <Img
        src={ART('tray')}
        style={{
          position: 'absolute',
          left: trayX - 240,
          top: 1320,
          width: 480,
          zIndex: 16,
          filter: 'drop-shadow(0 16px 14px rgba(20,10,4,0.45))',
        }}
      />

      {/* Glossy boba cup being snatched away */}
      <Img
        src={ART('boba-cup')}
        style={{
          position: 'absolute',
          left: cupX - 150,
          top: cupY - 190,
          width: 300,
          transform: `rotate(${cupRot}deg)`,
          zIndex: 20,
          filter: 'drop-shadow(0 16px 14px rgba(20,10,4,0.5))',
        }}
      />

      {/* Waiter hand reaching in to grab */}
      <Img
        src={ART('waiter-hand')}
        style={{
          position: 'absolute',
          left: handX,
          top: handY,
          width: 480,
          zIndex: 22,
          filter: 'drop-shadow(0 12px 12px rgba(20,10,4,0.45))',
        }}
      />

      <ImpactFlash f={f} at={grabAt} cx={580} cy={1040} color={YELLOW} flashBg />
      <Grade tint={f >= grabAt ? 'rgba(214,40,40,0.12)' : 'rgba(255,210,140,0.08)'} />

      <div style={{ position: 'absolute', inset: 0, zIndex: 35, pointerEvents: 'none' }}>
        <Headline scene={scene} f={f} fps={fps} top={118} accent={YELLOW} size={128} />
      </div>
    </AbsoluteFill>
  );
};

// ───────── Scene 2: Order — Nhân viên mời thêm trân châu, Pô mở sách thấy "tuyệt vời" ─────────
const OrderScene: React.FC<SetProps> = ({ scene, tl, f, fps }) => {
  const k = f - scene.from;
  const beat = beatAt(scene, f);
  const bookAt = cue(scene, 'book') ?? scene.from + 45;
  const glowAt = cue(scene, 'glow') ?? scene.from + 85;
  const inJa = beat.ja && f >= beat.ja.from && f <= beat.ja.to;

  const bookP = pop(f, bookAt, fps, 240, 12);
  const glowP = pop(f, glowAt, fps, 260, 11);
  const camS = interpolate(k, [0, 180], [1.05, 1.14], CLAMP);

  return (
    <AbsoluteFill>
      <Bg name="bg-cafe" s={camS} dx={Math.sin(k * 0.04) * 16} />
      <Grade />
      <StoryProgress step={1} f={f} from={scene.from} to={scene.to} />

      {/* Big appetizing boba cup on tray on the left */}
      <Img
        src={ART('tray')}
        style={{ position: 'absolute', left: 30, top: 1120, width: 420, zIndex: 10, filter: 'drop-shadow(0 12px 12px rgba(20,10,4,0.4))' }}
      />
      <Img
        src={ART('boba-cup')}
        style={{
          position: 'absolute',
          left: 110,
          top: 810 + Math.sin(k * 0.14) * 10,
          width: 260,
          zIndex: 12,
          filter: 'drop-shadow(0 14px 14px rgba(20,10,4,0.45))',
        }}
      />

      {/* Open vintage textbook popping up in upper center */}
      {f >= bookAt && (
        <div
          style={{
            position: 'absolute',
            left: 540 - 330,
            top: 230,
            width: 660,
            height: 440,
            transform: `scale(${interpolate(bookP, [0, 1], [0.3, 1])}) rotate(${interpolate(bookP, [0, 1], [-8, -2])}deg)`,
            zIndex: 18,
          }}
        >
          <Img
            src={ART('textbook')}
            style={{ width: 660, height: 440, objectFit: 'contain', filter: 'drop-shadow(0 18px 18px rgba(20,10,4,0.45))' }}
          />
          <div
            style={{
              position: 'absolute',
              left: 88,
              top: 110,
              width: 210,
              textAlign: 'center',
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 72,
              color: INK,
            }}
          >
            結構
          </div>
          <div
            style={{
              position: 'absolute',
              right: 82,
              top: 108,
              width: 225,
              textAlign: 'center',
              fontFamily: HAND,
              fontWeight: 700,
              fontSize: 44,
              color: GREEN,
              lineHeight: 1.15,
              transform: `scale(${0.85 + glowP * 0.2})`,
            }}
          >
            = TUYỆT
            <br />
            VỜI!
          </div>
        </div>
      )}

      {/* Japanese speech bubble lighting up when VOICEVOX speaks */}
      {inJa && (
        <JpBadge
          text="結構です!"
          sub="けっこうです"
          highlight
          style={{
            left: 540,
            top: 670,
            transform: 'translate(-50%, 0) scale(1.12)',
            zIndex: 24,
          }}
        />
      )}

      <SparkleField f={f} at={glowAt} color={YELLOW} />
      <PoSprite tl={tl} mood="eureka" k={f} style={{ left: 370, top: 750, width: 640, height: 640, zIndex: 14 }} />
      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

// ───────── Scene 3: Reject — Bàn tay bưng ly đi mất + dấu đỏ TỪ CHỐI KHÉO ─────────
const RejectScene: React.FC<SetProps> = ({ scene, tl, f, fps }) => {
  const k = f - scene.from;
  const takeAt = cue(scene, 'take') ?? scene.from + 24;
  const stampAt = cue(scene, 'stamp') ?? scene.from + 90;
  const sh = shake(f, [takeAt, stampAt], 15);

  const takeP = interpolate(f, [takeAt, takeAt + 34], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.cubic) });
  const cupX = interpolate(takeP, [0, 1], [460, 1240]);
  const handX = interpolate(f, [takeAt - 12, takeAt + 4, takeAt + 34], [1160, 560, 1340], CLAMP);

  const meaningP = pop(f, stampAt, fps, 280, 11);

  return (
    <AbsoluteFill style={{ transform: `translate(${sh}px, ${sh * 0.4}px)` }}>
      <Bg name="bg-cafe" s={1.12} dx={-24} filter={f >= stampAt ? 'saturate(0.65) brightness(0.84)' : undefined} />
      <Grade tint={f >= stampAt ? 'rgba(180,30,30,0.16)' : 'rgba(255,200,140,0.08)'} />
      <StoryProgress step={2} f={f} from={scene.from} to={scene.to} />

      {/* Cup whisked away */}
      <Img
        src={ART('boba-cup')}
        style={{
          position: 'absolute',
          left: cupX - 135,
          top: 860 - Math.sin(takeP * Math.PI) * 110,
          width: 270,
          transform: `rotate(${takeP * 18}deg)`,
          zIndex: 16,
          filter: 'drop-shadow(0 16px 14px rgba(20,10,4,0.45))',
        }}
      />
      <Img
        src={ART('waiter-hand')}
        style={{
          position: 'absolute',
          left: handX,
          top: 880 - Math.sin(takeP * Math.PI) * 90,
          width: 460,
          zIndex: 18,
        }}
      />

      {/* Meaning reveal card */}
      <div
        style={{
          position: 'absolute',
          left: 70,
          right: 70,
          top: 250,
          background: PAPER,
          border: `6px solid ${INK}`,
          borderRadius: 32,
          padding: '26px 32px',
          boxShadow: `10px 10px 0 ${INK}`,
          textAlign: 'center',
          zIndex: 20,
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 108, color: INK, lineHeight: 1.08 }}>結構です</div>
        <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 46, color: '#6E5A4F', marginTop: 4 }}>けっこうです</div>
        {f >= stampAt && (
          <div style={{ marginTop: 18 }}>
            <TvMeaningBar text="THÔI, KHÔNG CẦN ĐÂU" bg={RED} color="#FFFFFF" scale={interpolate(meaningP, [0, 1], [1.4, 1])} />
          </div>
        )}
      </div>

      <ComicSticker f={f} fps={fps} at={stampAt} text="TỪ CHỐI KHÉO!" bg={RED} x={310} y={670} rotate={-9} size={56} />
      <MangaSfx f={f} fps={fps} at={stampAt} kind="gaan" x={820} y={760} size={62} />

      <PoSprite tl={tl} mood="cry" k={f} style={{ left: 190, top: 790, width: 660, height: 660, zIndex: 14 }} />
      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

// ───────── Scene 4: Compare — Lật nghĩa 結構おいしい & cách nhận thật お願いします ─────────
const CompareScene: React.FC<SetProps> = ({ scene, tl, f, fps }) => {
  const k = f - scene.from;
  const beat = beatAt(scene, f);
  const flipAt = cue(scene, 'flip') ?? scene.from + 20;
  const tastyAt = cue(scene, 'tasty') ?? scene.from + 70;
  const serveAt = cue(scene, 'serve') ?? scene.beats[1]?.from ?? scene.from + 140;
  const sipAt = cue(scene, 'sip') ?? serveAt + 55;

  const isBeat2 = beat.id === 'xin';
  const card1P = pop(f, flipAt, fps, 240, 12);
  const tastyP = pop(f, tastyAt, fps, 260, 11);
  const serveP = pop(f, serveAt, fps, 240, 12);

  return (
    <AbsoluteFill>
      <Bg name="bg-book" s={interpolate(k, [0, 260], [1.04, 1.13], CLAMP)} />
      <Grade tint="rgba(255,220,150,0.08)" />
      <StoryProgress step={3} f={f} from={scene.from} to={scene.to} />

      {/* Top comparison card */}
      {!isBeat2 ? (
        <div
          style={{
            position: 'absolute',
            left: 60,
            right: 60,
            top: 225,
            display: 'flex',
            flexDirection: 'column',
            gap: 22,
            zIndex: 20,
          }}
        >
          {/* Red card: 結構です */}
          <div
            style={{
              background: '#FFE8E6',
              border: `5px solid ${INK}`,
              borderRadius: 26,
              padding: '18px 116px 18px 28px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              boxShadow: `8px 8px 0 ${INK}`,
            }}
          >
            <div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 62, color: RED }}>結構です</div>
              <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 36, color: INK }}>Khi được mời</div>
            </div>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: RED, textAlign: 'right', whiteSpace: 'nowrap' }}>
              Thôi, không cần
            </div>
          </div>

          {/* Green card: 結構おいしい */}
          {f >= flipAt && (
            <div
              style={{
                background: '#E8FAEE',
                border: `6px solid ${INK}`,
                borderRadius: 28,
                padding: '22px 28px',
                boxShadow: `10px 10px 0 ${INK}`,
                transform: `scale(${interpolate(card1P, [0, 1], [0.5, 1])})`,
              }}
            >
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 78, color: GREEN, lineHeight: 1.12 }}>
                結構おいしい
              </div>
              <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 40, color: '#4B6356' }}>
                けっこうおいしい · Trước tính từ
              </div>
              {f >= tastyAt && (
                <div style={{ marginTop: 14 }}>
                  <TvMeaningBar text="= KHÁ NGON ĐẤY!" bg={YELLOW} color={INK} scale={interpolate(tastyP, [0, 1], [1.3, 1])} />
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* Beat 2: Muốn lấy thật -> お願いします */
        <div
          style={{
            position: 'absolute',
            left: 56,
            right: 56,
            top: 235,
            background: '#E8FAEE',
            border: `6px solid ${INK}`,
            borderRadius: 32,
            padding: '26px 30px',
            textAlign: 'center',
            boxShadow: `10px 10px 0 ${INK}`,
            transform: `scale(${interpolate(serveP, [0, 1], [0.7, 1])})`,
            zIndex: 20,
          }}
        >
          <div style={{ marginBottom: 10 }}>
            <TvPill text="MUỐN LẤY THẬT THÌ NÓI" bg={GREEN} color="#FFFFFF" />
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 96, color: INK, lineHeight: 1.1 }}>
            お願いします
          </div>
          <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 44, color: '#4B6356' }}>おねがいします</div>
          {f >= sipAt && (
            <div style={{ marginTop: 16 }}>
              <TvMeaningBar text="CHO MÌNH XIN Ạ!" bg={YELLOW} color={INK} />
            </div>
          )}
        </div>
      )}

      {/* Returning hero boba cup on beat 2 */}
      {isBeat2 && (
        <Img
          src={ART('boba-cup')}
          style={{
            position: 'absolute',
            left: interpolate(serveP, [0, 1], [-260, 70]),
            top: 860 + Math.sin(k * 0.16) * 10,
            width: 280,
            zIndex: 18,
            filter: 'drop-shadow(0 16px 14px rgba(20,10,4,0.45))',
          }}
        />
      )}

      {!isBeat2 && <RedXSlash f={f} at={flipAt} x={948} y={295} size={82} />}
      {isBeat2 && <CheckDraw f={f} at={sipAt} x={910} y={320} size={120} />}
      <SparkleField f={f} at={isBeat2 ? sipAt : tastyAt} color={YELLOW} />

      <PoSprite
        tl={tl}
        mood={beat.po}
        k={f}
        style={{ left: isBeat2 ? 320 : 210, top: 775, width: 650, height: 650, zIndex: 14 }}
      />
      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = {
  d06_snatch_hook: SnatchHook,
  d06_order: OrderScene,
  d06_reject: RejectScene,
  d06_compare: CompareScene,
};
