import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { CLAMP, EXIT, Caption, Headline, PoSprite, SetProps, TopBar, beatAt, cue, outlined, shake } from '../kit';
import { ImpactFlash, ImpactFrame, InkSplash, MangaSfx, SpeedLines, VignetteFocus } from '../fx';
import { BLUE, FONT, GREEN, HAND, INK, JP_SANS, JP_SERIF, ORANGE, PAPER, RED, YELLOW, pop } from '../ui';

// ───────── 1. intercom_vip (WOW Hook): Peephole Fisheye lens -> Zoom burst into 2-layer raining gold Yen coins + GIANT Pô! ─────────
export const IntercomVip: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const { sign, gloss } = scene.props as { sign: string[]; gloss: string[] };
  const [b1, b2, b3] = scene.beats;
  const local = f - scene.from;
  const t = (name: string) => cue(scene, name);
  const second = f >= b2.from;
  const third = f >= b3.from;
  const beat = beatAt(scene, f);

  const punch = interpolate(local, [0, 10], [1.14, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });
  const creep = third ? interpolate(f, [b3.from, scene.to], [0, 0.1], CLAMP) : 0;
  const tilt = third ? interpolate(f, [b3.from, scene.to], [0, -2.5], CLAMP) : 0;
  const dx = shake(f, [scene.from + 2, t('knock'), t('vip'), t('g0'), t('g1')], 16);

  const g0 = pop(f, t('g0'), fps, 280, 12);
  const g1 = pop(f, t('g1'), fps, 280, 12);
  const ask = pop(f, t('ask'), fps, 240, 11);
  const jaOn = !!b2.ja && f >= b2.ja.from && f < b2.ja.to;
  const ringBlink = 0.45 + 0.55 * Math.abs(Math.sin(f * 0.55));
  const shimmerX = ((f * 22) % 980) - 200;

  // Peephole lens opens wide on beat 2!
  const peepRadius = second ? interpolate(f, [b2.from, b2.from + 12], [58, 130], { ...CLAMP, easing: Easing.out(Easing.cubic) }) : 58;
  const poMood = third ? 'think' : second ? 'cheer' : 'shock';

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A0C16', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dx * 0.45}px) rotate(${tilt}deg) scale(${punch * (1 + creep) * (1 + exit * 1.15)})`, transformOrigin: '50% 48%' }}>
        {/* Luxe velvet-gold backdrop */}
        <AbsoluteFill
          style={{
            background: second && !third
              ? 'radial-gradient(circle at 50% 46%, #78350F 0%, #2E1A0B 55%, #0F0D18 100%)'
              : 'radial-gradient(circle at 50% 42%, #31254A 0%, #101222 76%)',
          }}
        />
        <SpeedLines f={f} color={YELLOW} opacity={second ? 0.24 : 0.15} count={32} cx={540} cy={660} innerR={290} />

        {/* 2-LAYER RAINING GOLDEN YEN COINS on Beat 2 (rich parallax depth!) */}
        {second && !third &&
          Array.from({ length: 14 }, (_, i) => {
            const near = i % 3 === 0;
            const speed = near ? 3.8 : 2.1;
            const p = ((f * speed + i * 27) % 135) / 135;
            const cx = 55 + ((i * 83) % 970) + Math.sin(f * 0.15 + i) * 30;
            const cy = -120 + p * 2100;
            const sz = near ? 108 : 68;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: cx,
                  top: cy,
                  width: sz,
                  height: sz,
                  borderRadius: 999,
                  background: 'radial-gradient(circle at 35% 35%, #FEF9C3, #FACC15 55%, #B45309 100%)',
                  border: `${near ? 6 : 4}px solid ${INK}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONT,
                  fontWeight: 900,
                  fontSize: sz * 0.56,
                  color: '#78350F',
                  opacity: near ? 0.92 : 0.55,
                  transform: `scaleX(${0.35 + 0.65 * Math.abs(Math.cos(f * 0.18 + i))}) rotate(${f * 3 + i * 25}deg)`,
                  zIndex: near ? 15 : 2,
                }}
              >
                ¥
              </div>
            );
          })}

        {/* HUGE 3D FLOATING GOLD VIP CARD held right up to the peephole camera! */}
        <div
          style={{
            position: 'absolute',
            left: 110,
            top: second ? 225 : 445,
            width: 860,
            height: 410,
            borderRadius: 28,
            background: 'linear-gradient(135deg, #FEF08A 0%, #FACC15 44%, #D97706 100%)',
            border: `9px solid ${INK}`,
            boxShadow: `0 0 60px rgba(250,204,21,0.45), 16px 20px 0 ${INK}`,
            overflow: 'hidden',
            transform: `perspective(1000px) rotateX(${Math.sin(f * 0.14) * 5}deg) rotateY(${Math.cos(f * 0.12) * 7}deg) rotate(${-2 + Math.sin(f * 0.18) * 1.6}deg) scale(${jaOn ? 1.06 : 1})`,
            zIndex: 6,
          }}
        >
          {/* Glossy gold glint sweep */}
          <div style={{ position: 'absolute', left: shimmerX, top: -80, width: 140, height: 560, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.68), transparent)', transform: 'rotate(24deg)' }} />
          {/* VIP Ring badge inside top bar */}
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 26px 0' }}>
            <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: '#78350F', letterSpacing: 2 }}>🔔 CAM CỬA · RING!!</span>
            {second && (
              <span style={{ backgroundColor: PAPER, border: `4px solid ${INK}`, borderRadius: 12, padding: '2px 18px', fontFamily: JP_SANS, fontWeight: 900, fontSize: 32, color: BLUE }}>
                おおやです
              </span>
            )}
          </div>
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', gap: 68, marginTop: -8 }}>
            {sign.map((c, i) => {
              const gp = i === 0 ? g0 : g1;
              return (
                <div key={i} style={{ textAlign: 'center', width: 270 }}>
                  <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 235, lineHeight: '245px', color: INK }}>{c}</div>
                  <div
                    style={{
                      display: 'inline-block',
                      marginTop: -10,
                      opacity: gp > 0 ? 1 : 0,
                      transform: `scale(${interpolate(gp, [0, 1], [2.2, 1])}) rotate(${i ? 4 : -4}deg)`,
                      backgroundColor: INK,
                      color: YELLOW,
                      border: `5px solid ${PAPER}`,
                      borderRadius: 16,
                      fontFamily: HAND,
                      fontWeight: 700,
                      fontSize: 60,
                      padding: '0 28px',
                    }}
                  >
                    {gloss[i]}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* GIANT HERO PÔ (720px!) */}
        <PoSprite
          tl={tl}
          mood={poMood}
          k={f}
          style={{
            left: 180,
            top: second ? 660 : 845 + Math.sin(f * 0.5) * 12,
            width: 720,
            height: 720,
            filter: 'drop-shadow(0 20px 0 rgba(0,0,0,0.48))',
            zIndex: 8,
          }}
        />

        {/* PEEPHOLE FISHEYE RING VIGNETTE on Beat 1 (dramatically bursts open on Beat 2!) */}
        {peepRadius < 125 && (
          <AbsoluteFill
            style={{
              pointerEvents: 'none',
              background: `radial-gradient(circle at 50% 52%, transparent ${peepRadius - 12}%, rgba(6,8,18,0.55) ${peepRadius}%, rgba(4,6,14,0.92) ${peepRadius + 16}%)`,
              zIndex: 12,
            }}
          />
        )}
        {!second && (
          <div style={{ position: 'absolute', right: 86, top: 386, display: 'flex', alignItems: 'center', gap: 10, zIndex: 14 }}>
            <div style={{ width: 22, height: 22, borderRadius: 99, backgroundColor: RED, opacity: ringBlink }} />
            <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 32, color: '#FCA5A5', letterSpacing: 2 }}>REC</span>
          </div>
        )}

        {/* Giant spinning ? on beat 3 */}
        {ask > 0 &&
          [[68, 690, -16, 195], [825, 680, 18, 210]].map(([qx, qy, qr, qs], i) => {
            const qp = pop(f, (t('ask') as number) + i * 4, fps, 240, 10);
            return (
              <div key={i} style={{ position: 'absolute', left: qx, top: qy, ...outlined(18), fontSize: qs, lineHeight: 1, color: YELLOW, opacity: qp > 0 ? 1 : 0, transform: `scale(${qp}) rotate(${qr + Math.sin(f * 0.35 + i) * 8}deg)`, zIndex: 14 }}>
                ?
              </div>
            );
          })}

        <ImpactFlash f={f} at={t('vip')} cx={540} cy={640} color={YELLOW} flashBg />
      </AbsoluteFill>

      <Headline scene={scene} f={f} fps={fps} top={138} size={158} />
      {second && exit === 0 && <Caption beat={beat} f={f} fps={fps} bottom={1580} />}
    </AbsoluteFill>
  );
};

// ───────── 2. bill_flip (WOW Body 1): IMPACT FRAME SHATTERS GOLD CARD -> RAINING RED RENT BILLS + GIANT PÔ RUNNING ACROSS SCREEN! ─────────
export const BillFlip: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const [b1, b2] = scene.beats;
  const beat = beatAt(scene, f);
  const t = (name: string) => cue(scene, name);
  const inSecond = f >= b2.from;
  const flipAt = t('flip') ?? scene.from + 12;
  const billAt = t('bill') ?? flipAt + 12;
  const stampAt = t('stamp') ?? billAt + 14;
  const politeAt = t('polite') ?? b2.from + 4;

  const shattered = f >= flipAt;
  const shatterK = Math.max(0, f - flipAt);
  const billPop = pop(f, billAt, fps, 300, 11);
  const stampPop = pop(f, stampAt, fps, 320, 10);
  const politePop = pop(f, politeAt, fps, 250, 12);
  const jaOn = !!b2.ja && f >= b2.ja.from && f < b2.ja.to;
  const dx = shake(f, [flipAt, billAt, stampAt], 20);
  const dutchTilt = shattered && !inSecond ? interpolate(billPop, [0, 1], [0, -4]) : 0;
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });

  // GIANT Pô physically dashes back and forth across the screen dodging falling rent bills!!
  const runT = Math.max(0, f - flipAt);
  const runX = shattered && !inSecond ? 175 + Math.sin(runT * 0.14) * 215 : 175;
  const runFlip = shattered && !inSecond && Math.cos(runT * 0.14) < 0 ? -1 : 1;

  return (
    <AbsoluteFill style={{ backgroundColor: '#FEE2E2', overflow: 'hidden' }}>
      <TopBar tl={tl} hideUrl />
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dx * 0.45}px) rotate(${dutchTilt}deg) scale(${1 + exit * 0.6})`, transformOrigin: '50% 50%' }}>
        <AbsoluteFill
          style={{
            background: inSecond
              ? 'radial-gradient(circle at 50% 45%, #DCFCE7 0%, #BBF7D0 100%)'
              : shattered
                ? 'radial-gradient(circle at 50% 45%, #FEE2E2 0%, #FCA5A5 100%)'
                : 'radial-gradient(circle at 50% 45%, #FEF3C7 0%, #FDE047 100%)',
          }}
        />
        {shattered && !inSecond && <SpeedLines f={f} color={RED} opacity={0.26} count={36} cx={540} cy={700} innerR={260} />}

        {/* BEFORE SHATTER: Gold VIP card */}
        {!shattered && (
          <div
            style={{
              position: 'absolute',
              left: 110,
              top: 290,
              width: 860,
              height: 430,
              borderRadius: 30,
              background: 'linear-gradient(135deg, #FEF08A 0%, #FACC15 50%, #D97706 100%)',
              border: `9px solid ${INK}`,
              boxShadow: `16px 18px 0 ${INK}`,
              textAlign: 'center',
              paddingTop: 28,
            }}
          >
            <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 225, lineHeight: 1.05, color: INK }}>大家</div>
            <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 64, color: '#92400E' }}>“ĐẠI GIA”?!</div>
          </div>
        )}

        {/* GOLD CARD SHATTERING INTO 8 FLYING SHARDS RIGHT ON "KHÔNG PHẢI"! */}
        {shattered && shatterK < 22 && !inSecond &&
          Array.from({ length: 8 }, (_, i) => {
            const ang = (i / 8) * Math.PI * 2 + 0.3;
            const dist = shatterK * (34 + (i % 3) * 14);
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: 460 + Math.cos(ang) * dist,
                  top: 470 + Math.sin(ang) * dist + shatterK * shatterK * 1.4,
                  width: 150,
                  height: 110,
                  background: 'linear-gradient(135deg, #FEF08A, #D97706)',
                  border: `6px solid ${INK}`,
                  clipPath: 'polygon(12% 0, 100% 18%, 84% 100%, 0 78%)',
                  transform: `rotate(${shatterK * (i % 2 ? 18 : -20)}deg)`,
                  opacity: interpolate(shatterK, [12, 22], [1, 0], CLAMP),
                  zIndex: 18,
                }}
              />
            );
          })}

        {/* RAINING RED RENT BILLS (14 bills falling in 2 parallax layers!) */}
        {shattered && !inSecond &&
          Array.from({ length: 14 }, (_, i) => {
            const near = i % 3 === 0;
            const p = ((f * (near ? 3.5 : 2.1) + i * 29) % 130) / 130;
            const bx = 40 + ((i * 91) % 940) + Math.sin(f * 0.14 + i) * 35;
            const by = -160 + p * 2120;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: bx,
                  top: by,
                  width: near ? 175 : 120,
                  height: near ? 108 : 74,
                  backgroundColor: PAPER,
                  border: `${near ? 5 : 4}px solid ${RED}`,
                  borderRadius: 12,
                  padding: '6px 10px',
                  boxShadow: `6px 6px 0 rgba(48,28,18,0.22)`,
                  transform: `rotate(${-24 + (i % 5) * 12 + Math.sin(f * 0.2 + i) * 12}deg)`,
                  opacity: near ? 0.85 : 0.5,
                  zIndex: near ? 6 : 2,
                }}
              >
                <div style={{ backgroundColor: RED, color: '#FFFFFF', fontFamily: FONT, fontWeight: 900, fontSize: near ? 20 : 14, borderRadius: 6, textAlign: 'center' }}>
                  TIỀN NHÀ
                </div>
                <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: near ? 30 : 20, color: RED, textAlign: 'center', marginTop: 4 }}>¥55,000</div>
              </div>
            );
          })}

        {/* GIANT SLANTED RED INVOICE SLAMMING IN ON BEAT 1 */}
        {shattered && !inSecond && (
          <div
            style={{
              position: 'absolute',
              left: 76,
              right: 76,
              top: 265,
              backgroundColor: PAPER,
              border: `9px solid ${INK}`,
              borderRadius: 30,
              boxShadow: `16px 18px 0 ${INK}`,
              overflow: 'hidden',
              transform: `rotate(2.5deg) scale(${interpolate(billPop, [0, 1], [1.65, 1])})`,
              zIndex: 14,
            }}
          >
            <div style={{ backgroundColor: RED, color: '#FFFFFF', padding: '12px 28px', borderBottom: `6px solid ${INK}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40 }}>HÓA ĐƠN TIỀN NHÀ</span>
              <span style={{ backgroundColor: YELLOW, color: INK, border: `4px solid ${INK}`, borderRadius: 10, padding: '2px 18px', fontFamily: FONT, fontWeight: 900, fontSize: 36 }}>
                ¥55,000
              </span>
            </div>
            <div style={{ padding: '14px 28px 26px', textAlign: 'center', position: 'relative' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 28 }}>
                <span style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 160, lineHeight: 1.0, color: INK }}>大家</span>
                <span style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 52, color: BLUE }}>おおや</span>
              </div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: RED, marginTop: 2 }}>= CHỦ NHÀ TRỌ!</div>
              {stampPop > 0 && (
                <div
                  style={{
                    position: 'absolute',
                    right: 22,
                    bottom: 12,
                    border: `8px solid ${RED}`,
                    borderRadius: 18,
                    padding: '2px 22px',
                    backgroundColor: 'rgba(255,253,247,0.96)',
                    color: RED,
                    fontFamily: FONT,
                    fontWeight: 900,
                    fontSize: 44,
                    transform: `rotate(-8deg) scale(${interpolate(stampPop, [0, 1], [2.5, 1])})`,
                    boxShadow: `6px 6px 0 rgba(48,28,18,0.25)`,
                  }}
                >
                  ĐÒI TIỀN NHÀ!
                </div>
              )}
            </div>
          </div>
        )}

        {/* BEAT 2: Clean BIG polite callout 大家さん (no stacked double boxes!) */}
        {inSecond && (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 245, textAlign: 'center', transform: `scale(${interpolate(politePop, [0, 1], [0.65, 1]) * (jaOn ? 1.06 : 1)})` }}>
            <div style={{ display: 'inline-block', backgroundColor: GREEN, color: '#FFFFFF', border: `6px solid ${INK}`, borderRadius: 999, padding: '6px 36px', fontFamily: FONT, fontWeight: 900, fontSize: 40, boxShadow: `7px 7px 0 ${INK}` }}>
              GỌI LỊCH SỰ Ở NHẬT
            </div>
            <div
              style={{
                fontFamily: JP_SERIF,
                fontWeight: 900,
                fontSize: 215,
                lineHeight: 1.08,
                color: '#FFFFFF',
                WebkitTextStroke: `18px ${INK}`,
                paintOrder: 'stroke fill',
                filter: `drop-shadow(10px 12px 0 ${INK})`,
                marginTop: 18,
              }}
            >
              大家<span style={{ color: '#4ADE80' }}>さん</span>
            </div>
            <div style={{ display: 'inline-block', marginTop: 10, backgroundColor: PAPER, border: `6px solid ${INK}`, borderRadius: 22, padding: '6px 36px', fontFamily: JP_SANS, fontWeight: 900, fontSize: 48, color: BLUE, boxShadow: `8px 8px 0 ${INK}` }}>
              おおやさん · Bác chủ nhà trọ
            </div>
          </div>
        )}

        {/* GIANT PÔ DASHING HORIZONTALLY ON PANIC, THEN BOWING BIG ON POLITE! */}
        <PoSprite
          tl={tl}
          mood={inSecond ? 'bow' : shattered ? 'panic' : 'cheer'}
          k={f}
          style={{
            left: inSecond ? 175 : runX,
            top: inSecond ? 740 : 760,
            width: 730,
            height: 730,
            transform: `scaleX(${runFlip})`,
            filter: 'drop-shadow(0 20px 0 rgba(48,28,18,0.28))',
            zIndex: 10,
          }}
        />

        {!inSecond && <MangaSfx f={f} fps={fps} at={billAt} kind="gaan" x={845} y={760} size={64} />}
        <ImpactFrame f={f} at={flipAt} accent={RED} cx={540} cy={520} />
        <ImpactFlash f={f} at={stampAt} cx={540} cy={520} color={RED} flashBg />
      </AbsoluteFill>

      {exit === 0 && <Caption beat={beat} f={f} fps={fps} bottom={1580} />}
    </AbsoluteFill>
  );
};

// ───────── 3. brush_scroll (WOW Body 2): FULL-BLEED SUMI-E INK SPLASH CALLIGRAPHY + DRAMATIC SPOTLIGHT ZOOM ON CRYING PÔ! ─────────
export const BrushScroll: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const [b1, b2] = scene.beats;
  const beat = beatAt(scene, f);
  const t = (name: string) => cue(scene, name);
  const inSecond = f >= b2.from;
  const masterPop = pop(f, t('master'), fps, 280, 11);
  const sadAt = t('sad') ?? b2.from + 4;
  const sadPop = pop(f, sadAt, fps, 300, 11);
  const jaOn = !!b1.ja && f >= b1.ja.from && f < b1.ja.to;
  const dx = shake(f, [scene.from + 2, sadAt], 14);
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });

  // Dramatic close-up zoom onto crying Pô when the debt punchline hits!
  const cryZoom = inSecond ? interpolate(sadPop, [0, 1], [1, 1.24]) : 1;

  return (
    <AbsoluteFill style={{ backgroundColor: '#F7F0DF', overflow: 'hidden' }}>
      <TopBar tl={tl} hideUrl />
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dx * 0.4}px) scale(${1 + exit * 0.5})` }}>
        {/* Full-bleed Washi calligraphy paper with giant vermilion sun circle */}
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, #F3E8D0 0%, #FCF8EE 55%, #E8D7B5 100%)' }} />
        <div
          style={{
            position: 'absolute',
            left: 190,
            top: 230,
            width: 700,
            height: 700,
            borderRadius: 999,
            backgroundColor: inSecond ? 'rgba(100,116,139,0.2)' : 'rgba(220,38,38,0.14)',
            transform: `scale(${1 + Math.sin(f * 0.1) * 0.03})`,
          }}
        />
        {/* Dynamic sumi-e ink splatter burst right behind the calligraphy! */}
        <InkSplash f={f} fps={fps} at={scene.from + 2} cx={540} cy={475} color="rgba(48,28,18,0.16)" scale={1.35} />

        {/* FULL-BLEED CALLIGRAPHY 書道の大家 — directly on Washi paper, NO cramped box! */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 235, textAlign: 'center', opacity: inSecond ? 0.38 : 1 }}>
          <div style={{ display: 'inline-block', backgroundColor: INK, color: YELLOW, borderRadius: 12, padding: '4px 30px', fontFamily: FONT, fontWeight: 900, fontSize: 34, letterSpacing: 2 }}>
            CÁCH ĐỌC THỨ HAI · SANG HẲN!
          </div>
          <div style={{ fontFamily: JP_SANS, fontWeight: 800, fontSize: 44, color: BLUE, marginTop: 14, letterSpacing: 6 }}>しょどう の たいか</div>
          <div
            style={{
              fontFamily: JP_SERIF,
              fontWeight: 900,
              fontSize: 185,
              lineHeight: 1.08,
              color: INK,
              textShadow: '6px 8px 0 rgba(255,255,255,0.85)',
              transform: `scale(${jaOn ? 1.06 : 1})`,
            }}
          >
            書道の<span style={{ color: '#B91C1C' }}>大家</span>
          </div>
          {masterPop > 0 && (
            <div
              style={{
                display: 'inline-block',
                marginTop: 8,
                backgroundColor: YELLOW,
                border: `7px solid ${INK}`,
                borderRadius: 22,
                padding: '6px 40px',
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 54,
                color: INK,
                boxShadow: `10px 10px 0 ${INK}`,
                transform: `scale(${interpolate(masterPop, [0, 1], [1.9, 1])}) rotate(-1.5deg)`,
              }}
            >
              = BẬC THẦY THƯ PHÁP
            </div>
          )}
          {/* Crisp 2-reading contrast bar */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 26, marginTop: 18 }}>
            <span style={{ backgroundColor: PAPER, border: `4px solid ${RED}`, borderRadius: 99, padding: '4px 24px', fontFamily: FONT, fontWeight: 900, fontSize: 34, color: RED }}>
              おおや = Chủ nhà trọ
            </span>
            <span style={{ backgroundColor: PAPER, border: `4px solid ${GREEN}`, borderRadius: 99, padding: '4px 24px', fontFamily: FONT, fontWeight: 900, fontSize: 34, color: GREEN }}>
              たいか = Bậc thầy
            </span>
          </div>
        </div>

        {/* DRAMATIC DARK SPOTLIGHT ON CRYING PÔ ZOOMED HUGE FOR THE PUNCHLINE!! */}
        {inSecond && (
          <VignetteFocus f={f} at={sadAt} strength={0.85} cy="56%" />
        )}

        {/* GIANT PÔ (740px -> zooms to ~920px close-up on crying punchline!) */}
        <PoSprite
          tl={tl}
          mood={inSecond ? 'cry' : 'eureka'}
          k={f}
          style={{
            left: 170,
            top: inSecond ? 690 : 730,
            width: 740,
            height: 740,
            transform: `scale(${cryZoom})`,
            filter: inSecond ? 'drop-shadow(0 0 42px rgba(255,255,255,0.45))' : 'drop-shadow(0 18px 0 rgba(48,28,18,0.24))',
            zIndex: 12,
          }}
        />

        {/* Giant comic stamp slamming down on beat 2 */}
        {inSecond && sadPop > 0 && (
          <div
            style={{
              position: 'absolute',
              left: 90,
              right: 90,
              top: 410,
              textAlign: 'center',
              backgroundColor: 'rgba(255,253,247,0.97)',
              border: `9px solid ${RED}`,
              borderRadius: 26,
              padding: '12px 26px',
              color: RED,
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 60,
              boxShadow: `12px 14px 0 ${INK}`,
              transform: `rotate(-6deg) scale(${interpolate(sadPop, [0, 1], [2.4, 1])})`,
              zIndex: 16,
            }}
          >
            BẬC THẦY… NỢ TIỀN NHÀ!
          </div>
        )}

        {inSecond && <MangaSfx f={f} fps={fps} at={sadAt} kind="gakkari" x={835} y={760} size={58} />}
        <ImpactFlash f={f} at={sadAt} cx={540} cy={520} color={RED} />
      </AbsoluteFill>

      {exit === 0 && <Caption beat={beat} f={f} fps={fps} bottom={1580} />}
    </AbsoluteFill>
  );
};
