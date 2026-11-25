import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { CLAMP, EXIT, Caption, Headline, PoSprite, SetProps, TopBar, beatAt, cue, outlined, shake } from '../kit';
import { ImpactFlash, MangaSfx, SpeedLines } from '../fx';
import { BLUE, FONT, GREEN, HAND, INK, JP_SANS, JP_SERIF, ORANGE, PAPER, RED, YELLOW, pop } from '../ui';

// ───────── 1. intercom_vip (Hook): Apartment Intercom camera screen + golden 大家 VIP card + coin sparkles ─────────
export const IntercomVip: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const { sign, gloss } = scene.props as { sign: string[]; gloss: string[] };
  const [b1, b2, b3] = scene.beats;
  const local = f - scene.from;
  const t = (name: string) => cue(scene, name);
  const second = f >= b2.from;
  const third = f >= b3.from;
  const beat = beatAt(scene, f);

  const punch = interpolate(local, [0, 10], [1.08, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });
  const dx = shake(f, [scene.from + 2, t('knock'), t('vip'), t('g0'), t('g1')], 14);

  const g0 = pop(f, t('g0'), fps, 280, 12);
  const g1 = pop(f, t('g1'), fps, 280, 12);
  const ask = pop(f, t('ask'), fps, 240, 11);
  const jaOn = !!b2.ja && f >= b2.ja.from && f < b2.ja.to;

  // Intercom ring flash & golden shimmer sweep across business card (ensures crisp frame 0-2s motion!)
  const ringBlink = 0.45 + 0.55 * Math.abs(Math.sin(f * 0.45));
  const shimmerX = ((f * 18) % 960) - 180;
  const poMood = third ? 'think' : second ? 'cheer' : 'shock';

  return (
    <AbsoluteFill style={{ backgroundColor: '#131624', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dx * 0.45}px) scale(${punch * (1 + exit * 1.15)})`, transformOrigin: '50% 42%' }}>
        {/* Luxe dark-gold ambient backdrop */}
        <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 42%, #31254A 0%, #141625 72%)' }} />
        <SpeedLines f={f} color={YELLOW} opacity={second ? 0.16 : 0.1} count={28} cx={540} cy={680} innerR={330} />

        {/* Intercom Camera Monitor Frame */}
        <div
          style={{
            position: 'absolute',
            left: 88,
            top: second ? 205 : 465,
            width: 904,
            height: 465,
            backgroundColor: '#1E2438',
            border: `10px solid #0B0E18`,
            borderRadius: 36,
            boxShadow: `0 0 0 5px #64748B, 14px 18px 0 rgba(0,0,0,0.45)`,
            padding: 20,
            boxSizing: 'border-box',
          }}
        >
          {/* Inner CCTV screen */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              borderRadius: 22,
              background: 'linear-gradient(180deg, #1E293B 0%, #0F172A 100%)',
              border: `5px solid ${INK}`,
              overflow: 'hidden',
            }}
          >
            {/* Subtle CRT scanlines */}
            <div style={{ position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0 3px, transparent 3px 7px)' }} />
            {/* Intercom top HUD: REC dot + RING! bell */}
            <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 18, height: 18, borderRadius: 99, backgroundColor: RED, opacity: ringBlink }} />
                <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, color: '#E2E8F0', letterSpacing: 2 }}>
                  CAM CỬA · PHÒNG PÔ
                </span>
              </div>
              <div
                style={{
                  backgroundColor: YELLOW,
                  color: INK,
                  border: `3px solid ${INK}`,
                  borderRadius: 10,
                  padding: '2px 16px',
                  fontFamily: FONT,
                  fontWeight: 800,
                  fontSize: 26,
                  transform: `scale(${0.94 + 0.1 * ringBlink})`,
                }}
              >
                🔔 RING!!
              </div>
            </div>

            {/* Golden VIP business card held up to the camera */}
            <div
              style={{
                position: 'relative',
                margin: '4px auto 0',
                width: 710,
                height: 316,
                borderRadius: 22,
                background: 'linear-gradient(135deg, #FFF099 0%, #FACC15 45%, #D97706 100%)',
                border: `7px solid ${INK}`,
                boxShadow: `0 12px 24px rgba(0,0,0,0.45)`,
                overflow: 'hidden',
                transform: `rotate(${-1.8 + Math.sin(f * 0.2) * 1.4}deg) scale(${jaOn ? 1.04 : 1})`,
              }}
            >
              {/* Moving glossy shine across gold card */}
              <div
                style={{
                  position: 'absolute',
                  left: shimmerX,
                  top: -60,
                  width: 110,
                  height: 460,
                  background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.58), transparent)',
                  transform: 'rotate(22deg)',
                }}
              />
              <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', gap: 66, paddingTop: 10 }}>
                {sign.map((c, i) => {
                  const gp = i === 0 ? g0 : g1;
                  return (
                    <div key={i} style={{ textAlign: 'center', width: 240 }}>
                      <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 196, lineHeight: '210px', color: INK }}>{c}</div>
                      <div
                        style={{
                          display: 'inline-block',
                          marginTop: -6,
                          opacity: gp > 0 ? 1 : 0,
                          transform: `scale(${interpolate(gp, [0, 1], [2.1, 1])}) rotate(${i ? 4 : -4}deg)`,
                          backgroundColor: INK,
                          color: YELLOW,
                          border: `4px solid ${PAPER}`,
                          borderRadius: 14,
                          fontFamily: HAND,
                          fontWeight: 700,
                          fontSize: 54,
                          padding: '0 24px',
                        }}
                      >
                        {gloss[i]}
                      </div>
                    </div>
                  );
                })}
              </div>
              {second && (
                <div style={{ position: 'absolute', right: 18, top: 12, backgroundColor: PAPER, border: `4px solid ${INK}`, borderRadius: 12, padding: '2px 16px', fontFamily: JP_SANS, fontWeight: 800, fontSize: 30, color: BLUE }}>
                  おおやです
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Floating golden coins & sparkles when Pô daydreams about getting rich */}
        {second && !third &&
          [0, 1, 2, 3, 4, 5].map((i) => {
            const p = ((f * 2.4 + i * 24) % 120) / 120;
            const cx = 110 + i * 165 + Math.sin(f * 0.25 + i) * 28;
            const cy = 1280 - p * 600;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: cx,
                  top: cy,
                  fontSize: 64,
                  color: YELLOW,
                  ...outlined(8),
                  opacity: 1 - p,
                }}
              >
                {i % 2 ? '¥' : '✦'}
              </div>
            );
          })}

        {/* Question marks on beat 3 */}
        {ask > 0 &&
          [[88, 720, -14, 168], [848, 710, 16, 185]].map(([qx, qy, qr, qs], i) => {
            const qp = pop(f, (t('ask') as number) + i * 4, fps, 240, 10);
            return (
              <div key={i} style={{ position: 'absolute', left: qx, top: qy, ...outlined(16), fontSize: qs, lineHeight: 1, color: YELLOW, opacity: qp > 0 ? 1 : 0, transform: `scale(${qp}) rotate(${qr + Math.sin(f * 0.3 + i) * 7}deg)` }}>
                ?
              </div>
            );
          })}

        {/* Pô underneath Intercom */}
        <PoSprite
          tl={tl}
          mood={poMood}
          k={f}
          style={{
            left: 245,
            top: second ? 745 : 955 + Math.sin(f * 0.5) * 10,
            width: second ? 590 : 600,
            height: second ? 590 : 600,
            filter: 'drop-shadow(0 18px 0 rgba(0,0,0,0.4))',
          }}
        />
        <ImpactFlash f={f} at={t('vip')} cx={540} cy={680} color={YELLOW} />
      </AbsoluteFill>

      <Headline scene={scene} f={f} fps={fps} top={145} size={156} />
      {second && exit === 0 && <Caption beat={beat} f={f} fps={fps} bottom={1580} />}
    </AbsoluteFill>
  );
};

// ───────── 2. bill_flip (Body 1): 3D flip golden VIP card -> RED RENT BILL (¥55,000) + ĐÒI TIỀN NHÀ + 大家さん polite card ─────────
export const BillFlip: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const [b1, b2] = scene.beats;
  const beat = beatAt(scene, f);
  const t = (name: string) => cue(scene, name);
  const inSecond = f >= b2.from;
  const flipAt = t('flip') ?? scene.from + 12;
  const billAt = t('bill') ?? flipAt + 14;
  const stampAt = t('stamp') ?? billAt + 14;
  const politeAt = t('polite') ?? b2.from + 4;

  const flipProg = interpolate(f, [flipAt, flipAt + 14], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.cubic) });
  const rotY = interpolate(flipProg, [0, 1], [0, 180]);
  const showBack = flipProg >= 0.5;
  const stampPop = pop(f, stampAt, fps, 300, 11);
  const politePop = pop(f, politeAt, fps, 240, 12);
  const jaOn = !!b2.ja && f >= b2.ja.from && f < b2.ja.to;
  const dx = shake(f, [flipAt, billAt, stampAt], 16);
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });

  return (
    <AbsoluteFill style={{ backgroundColor: '#FDE8E8', overflow: 'hidden' }}>
      <TopBar tl={tl} hideUrl />
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dx * 0.45}px) scale(${1 + exit * 0.6})` }}>
        {/* Background flips from warm gold to urgent red alert, then calms to sage on polite beat */}
        <AbsoluteFill
          style={{
            background: inSecond
              ? 'linear-gradient(180deg, #DCFCE7 0%, #F0FDF4 65%, #D1FAE5 100%)'
              : showBack
                ? 'linear-gradient(180deg, #FECACA 0%, #FEF2F2 60%, #FCA5A5 100%)'
                : 'linear-gradient(180deg, #FEF3C7 0%, #FFFBEB 60%, #FDE68A 100%)',
          }}
        />
        {showBack && !inSecond && <SpeedLines f={f} color={RED} opacity={0.18} count={32} cx={540} cy={560} innerR={320} />}

        {/* 3D Flipping Card (Front: Gold 大 家 · Back: Red Rent Invoice!) */}
        <div
          style={{
            position: 'absolute',
            left: 110,
            top: inSecond ? 245 : 300,
            width: 860,
            height: inSecond ? 330 : 475,
            perspective: 1200,
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 32,
              border: `8px solid ${INK}`,
              boxShadow: `14px 16px 0 ${INK}`,
              transform: `rotateY(${showBack ? rotY - 180 : rotY}deg) rotate(${showBack ? -1.5 : 1.5}deg)`,
              background: showBack ? PAPER : 'linear-gradient(135deg, #FFF099 0%, #FACC15 50%, #D97706 100%)',
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            {!showBack ? (
              <div style={{ textAlign: 'center', paddingTop: 42 }}>
                <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: INK, letterSpacing: 2 }}>DANH THIẾP VIP (?)</div>
                <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 215, lineHeight: 1.1, color: INK }}>大家</div>
                <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 56, color: '#92400E' }}>“ĐẠI GIA”?!</div>
              </div>
            ) : (
              <div>
                {/* Red Invoice Header */}
                <div style={{ backgroundColor: RED, color: '#FFFFFF', padding: '14px 30px', borderBottom: `6px solid ${INK}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 38 }}>🧾 HÓA ĐƠN TIỀN NHÀ</span>
                  <span style={{ fontFamily: JP_SANS, fontWeight: 800, fontSize: 34, backgroundColor: YELLOW, color: INK, padding: '2px 16px', borderRadius: 10, border: `3px solid ${INK}` }}>
                    ¥55,000
                  </span>
                </div>
                <div style={{ padding: inSecond ? '14px 36px' : '16px 36px', textAlign: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 26 }}>
                    <span style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: inSecond ? 115 : 142, lineHeight: 1.02, color: INK }}>大家</span>
                    <span style={{ fontFamily: JP_SANS, fontWeight: 800, fontSize: 46, color: BLUE }}>おおや</span>
                  </div>
                  <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: inSecond ? 52 : 56, color: RED, marginTop: 2 }}>
                    = CHỦ NHÀ TRỌ!
                  </div>
                </div>
              </div>
            )}

            {/* Giant Red Stamp: ĐÒI TIỀN NHÀ */}
            {showBack && !inSecond && stampPop > 0 && (
              <div
                style={{
                  position: 'absolute',
                  right: 26,
                  bottom: 16,
                  border: `7px solid ${RED}`,
                  borderRadius: 16,
                  padding: '2px 22px',
                  backgroundColor: 'rgba(255,253,247,0.95)',
                  color: RED,
                  fontFamily: FONT,
                  fontWeight: 800,
                  fontSize: 40,
                  transform: `rotate(-7deg) scale(${interpolate(stampPop, [0, 1], [2.4, 1])})`,
                  boxShadow: `6px 6px 0 rgba(48,28,18,0.22)`,
                }}
              >
                ĐÒI TIỀN NHÀ!
              </div>
            )}
          </div>
        </div>

        {/* Beat 2: Polite way to address landlord — 大家さん */}
        {inSecond && politePop > 0 && (
          <div
            style={{
              position: 'absolute',
              left: 92,
              right: 92,
              top: 615,
              backgroundColor: '#FFFFFF',
              border: `7px solid ${INK}`,
              borderRadius: 30,
              padding: '18px 30px',
              textAlign: 'center',
              boxShadow: `10px 12px 0 ${INK}`,
              transform: `scale(${interpolate(politePop, [0, 1], [0.7, 1]) * (jaOn ? 1.03 : 1)})`,
            }}
          >
            <div style={{ display: 'inline-block', backgroundColor: GREEN, color: '#FFFFFF', border: `4px solid ${INK}`, borderRadius: 99, padding: '2px 24px', fontFamily: FONT, fontWeight: 800, fontSize: 32 }}>
              GỌI LỊCH SỰ Ở NHẬT
            </div>
            <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 96, lineHeight: 1.15, color: INK, marginTop: 6 }}>
              大家<span style={{ color: GREEN }}>さん</span>
            </div>
            <div style={{ fontFamily: JP_SANS, fontWeight: 700, fontSize: 38, color: BLUE }}>おおやさん · Bác chủ nhà trọ</div>
          </div>
        )}

        {/* Pô panicking on rent bill, then bowing politely for 大家さん */}
        <PoSprite
          tl={tl}
          mood={inSecond ? 'bow' : showBack ? 'panic' : 'cheer'}
          k={f}
          style={{
            left: 270,
            top: inSecond ? 910 : 830,
            width: 530,
            height: 530,
            filter: 'drop-shadow(0 16px 0 rgba(48,28,18,0.22))',
          }}
        />
        {!inSecond && <MangaSfx f={f} fps={fps} at={billAt} kind="gaan" x={825} y={845} size={58} />}
        <ImpactFlash f={f} at={stampAt} cx={540} cy={540} color={RED} flashBg />
      </AbsoluteFill>

      {exit === 0 && <Caption beat={beat} f={f} fps={fps} bottom={1580} />}
    </AbsoluteFill>
  );
};

// ───────── 3. brush_scroll (Body 2): Traditional Japanese calligraphy scroll (書道の大家) + 2 readings comparison + debt gag ─────────
export const BrushScroll: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const [b1, b2] = scene.beats;
  const beat = beatAt(scene, f);
  const t = (name: string) => cue(scene, name);
  const inSecond = f >= b2.from;
  const scrollOpen = pop(f, scene.from + 2, fps, 170, 14);
  const masterPop = pop(f, t('master'), fps, 260, 12);
  const sadPop = pop(f, t('sad'), fps, 280, 12);
  const jaOn = !!b1.ja && f >= b1.ja.from && f < b1.ja.to;
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });

  return (
    <AbsoluteFill style={{ backgroundColor: '#F5EFE2', overflow: 'hidden' }}>
      <TopBar tl={tl} hideUrl />
      <AbsoluteFill style={{ transform: `scale(${1 + exit * 0.5})` }}>
        {/* Washi paper texture backdrop */}
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, #EFE5D1 0%, #FAF5EA 60%, #E7D9BE 100%)' }} />
        <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(48,28,18,0.08) 2px, transparent 2px)', backgroundSize: '34px 34px' }} />

        {/* Japanese Calligraphy Scroll unrolling from top */}
        <div style={{ position: 'absolute', left: 78, right: 78, top: 245 }}>
          {/* Top wooden scroll roller */}
          <div style={{ height: 34, borderRadius: 17, backgroundColor: '#991B1B', border: `6px solid ${INK}`, boxShadow: `0 6px 0 rgba(48,28,18,0.25)` }} />
          {/* Cream scroll body */}
          <div
            style={{
              margin: '-6px 26px 0',
              backgroundColor: '#FFFDF7',
              borderLeft: `7px solid ${INK}`,
              borderRight: `7px solid ${INK}`,
              padding: '24px 32px 26px',
              textAlign: 'center',
              maxHeight: interpolate(scrollOpen, [0, 1], [60, 620]),
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            <div style={{ display: 'inline-block', backgroundColor: INK, color: YELLOW, borderRadius: 10, padding: '2px 24px', fontFamily: FONT, fontWeight: 800, fontSize: 32, letterSpacing: 1.5 }}>
              CÁCH ĐỌC THỨ HAI · SANG HẲN!
            </div>
            <div style={{ fontFamily: JP_SANS, fontWeight: 700, fontSize: 38, color: BLUE, marginTop: 12, letterSpacing: 4 }}>
              しょどう の たいか
            </div>
            <div
              style={{
                fontFamily: JP_SERIF,
                fontWeight: 900,
                fontSize: 126,
                lineHeight: 1.15,
                color: INK,
                transform: `scale(${jaOn ? 1.04 : 1})`,
              }}
            >
              書道の<span style={{ color: '#991B1B' }}>大家</span>
            </div>

            {/* Meaning badge */}
            {masterPop > 0 && (
              <div
                style={{
                  display: 'inline-block',
                  marginTop: 8,
                  backgroundColor: '#FEF3C7',
                  border: `5px solid ${INK}`,
                  borderRadius: 18,
                  padding: '4px 30px',
                  fontFamily: FONT,
                  fontWeight: 800,
                  fontSize: 48,
                  color: INK,
                  transform: `scale(${interpolate(masterPop, [0, 1], [0.6, 1])})`,
                }}
              >
                = BẬC THẦY THƯ PHÁP
              </div>
            )}

            {/* Quick 2-reading summary strip */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 22, marginTop: 18, paddingTop: 14, borderTop: `4px dashed rgba(48,28,18,0.22)` }}>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: RED }}>おおや = Chủ nhà trọ</div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: '#991B1B' }}>·</div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: GREEN }}>たいか = Bậc thầy</div>
            </div>

            {/* Self-deprecating stamp on beat 2: BẬC THẦY NỢ TIỀN NHÀ */}
            {inSecond && sadPop > 0 && (
              <div
                style={{
                  position: 'absolute',
                  left: 115,
                  right: 115,
                  top: 155,
                  backgroundColor: 'rgba(255,253,247,0.96)',
                  border: `8px solid ${RED}`,
                  borderRadius: 22,
                  padding: '10px 20px',
                  color: RED,
                  fontFamily: FONT,
                  fontWeight: 800,
                  fontSize: 52,
                  boxShadow: `10px 10px 0 rgba(48,28,18,0.26)`,
                  transform: `rotate(-6deg) scale(${interpolate(sadPop, [0, 1], [2.2, 1])})`,
                }}
              >
                BẬC THẦY… NỢ TIỀN NHÀ!
              </div>
            )}
          </div>
          {/* Bottom wooden scroll roller */}
          <div style={{ height: 34, marginTop: -4, borderRadius: 17, backgroundColor: '#991B1B', border: `6px solid ${INK}`, boxShadow: `0 10px 0 rgba(48,28,18,0.22)` }} />
        </div>

        {/* Pô proud/eureka on master reading, then crying on debt joke */}
        <PoSprite
          tl={tl}
          mood={inSecond ? 'cry' : 'eureka'}
          k={f}
          style={{
            left: 270,
            top: 865,
            width: 530,
            height: 530,
            filter: 'drop-shadow(0 16px 0 rgba(48,28,18,0.22))',
          }}
        />
        {inSecond && <MangaSfx f={f} fps={fps} at={t('sad') ?? b2.from} kind="gakkari" x={835} y={880} size={52} />}
      </AbsoluteFill>

      {exit === 0 && <Caption beat={beat} f={f} fps={fps} bottom={1580} />}
    </AbsoluteFill>
  );
};
