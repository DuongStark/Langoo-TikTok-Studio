import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { CLAMP, EXIT, Caption, Headline, LuSprite, PoSprite, SetProps, TopBar, beatAt, cue, outlined, shake } from '../kit';
import { ConfettiBurst, ImpactFlash, ImpactFrame, MangaSfx, SpeedLines, VignetteFocus } from '../fx';
import { BLUE, FONT, GREEN, HAND, INK, JP_SANS, JP_SERIF, ORANGE, PAPER, RED, YELLOW, pop } from '../ui';

const PuddingIcon: React.FC<{ size?: number; style?: React.CSSProperties }> = ({ size = 180, style }) => (
  <svg width={size} height={size} viewBox="0 0 160 160" style={style}>
    <ellipse cx="80" cy="132" rx="68" ry="18" fill={PAPER} stroke={INK} strokeWidth="7" />
    <path d="M34 124 L46 58 Q80 46 114 58 L126 124 Q80 138 34 124 Z" fill="#FFE066" stroke={INK} strokeWidth="7" strokeLinejoin="round" />
    <path d="M46 58 Q80 42 114 58 L118 76 Q106 84 98 73 Q88 86 78 74 Q66 86 56 74 Q48 82 42 74 Z" fill="#9A3412" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
    <circle cx="80" cy="40" r="14" fill={RED} stroke={INK} strokeWidth="6" />
    <path d="M84 28 Q94 12 106 16" fill="none" stroke="#15803D" strokeWidth="6" strokeLinecap="round" />
    <circle cx="75" cy="36" r="4" fill="#FFFFFF" />
  </svg>
);

const MilkTeaIcon: React.FC<{ size?: number; style?: React.CSSProperties }> = ({ size = 165, style }) => (
  <svg width={size} height={size} viewBox="0 0 140 160" style={style}>
    <rect x="64" y="8" width="16" height="44" rx="4" fill="#FF6B9D" stroke={INK} strokeWidth="6" transform="rotate(8 72 30)" />
    <path d="M32 52 L108 52 L98 144 Q70 152 42 144 Z" fill="#E6B88A" stroke={INK} strokeWidth="7" strokeLinejoin="round" />
    <path d="M26 54 Q70 22 114 54 Z" fill="#FFFFFF" fillOpacity="0.88" stroke={INK} strokeWidth="7" strokeLinejoin="round" />
    {[48, 63, 78, 92, 56, 71, 86].map((cx, i) => (
      <circle key={i} cx={cx} cy={i < 4 ? 132 : 118} r="7" fill={INK} />
    ))}
  </svg>
);

const EmptyBowls: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <svg width="245" height="260" viewBox="0 0 210 230" style={style}>
    {[0, 1, 2].map((i) => {
      const y = 145 - i * 48;
      return (
        <g key={i}>
          <path d={`M30 ${y} Q105 ${y + 62} 180 ${y} Z`} fill={i % 2 ? '#FFFFFF' : '#FFE8C8'} stroke={INK} strokeWidth="7" strokeLinejoin="round" />
          <rect x="74" y={y + 38} width="62" height="14" rx="5" fill="#FFFFFF" stroke={INK} strokeWidth="6" />
          <ellipse cx="105" cy={y} rx="75" ry="13" fill="#FFFDF7" stroke={INK} strokeWidth="6" />
        </g>
      );
    })}
    <line x1="28" y1="34" x2="188" y2="56" stroke="#B45309" strokeWidth="9" strokeLinecap="round" />
    <line x1="28" y1="46" x2="188" y2="42" stroke="#92400E" strokeWidth="9" strokeLinecap="round" />
  </svg>
);

// ───────── 1. belly_xray (WOW Hook): Giant Pô + bursting 別腹 + DIAGONAL MANGA SPLIT-SCREEN with Cún Lu + full-screen X-ray sweep! ─────────
export const BellyXray: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const { sign } = scene.props as { sign: string[] };
  const [b1, b2, b3] = scene.beats;
  const local = f - scene.from;
  const t = (name: string) => cue(scene, name);
  const inLu = f >= b2.from && f < b3.from;
  const inThird = f >= b3.from;
  const beat = beatAt(scene, f);

  const punch = interpolate(local, [0, 10], [1.14, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });
  const dx = shake(f, [t('hit'), t('cake'), b2.from, t('scan')], 18);

  const alarmPulse = 0.5 + 0.5 * Math.sin(f * 0.65);
  const cakePop = f >= (t('cake') ?? 1e6) ? pop(f, t('cake'), fps, 280, 11) : 1;
  const cakeBounce = Math.sin(f * 0.4) * 18;
  const splitIn = f >= b2.from ? pop(f, b2.from, fps, 260, 14) : 0;

  // Full-screen cyan X-ray sweep across Pô on beat 3
  const scanAt = t('scan') ?? b3.from;
  const scanOn = f >= scanAt;
  const sweepY = interpolate((f - scanAt) % 44, [0, 44], [180, 1480], CLAMP);
  const jaOn = !!b3.ja && f >= b3.ja.from && f < b3.ja.to;

  return (
    <AbsoluteFill style={{ backgroundColor: '#CCFBF1', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dx * 0.4}px) scale(${punch * (1 + exit * 1.15)})`, transformOrigin: '50% 48%' }}>
        {/* ═══ BEAT 1 & BEAT 3: BIG HERO STAGE (no boxed card!) ═══ */}
        {!inLu && (
          <>
            <AbsoluteFill
              style={{
                background: scanOn
                  ? 'radial-gradient(circle at 50% 54%, #155E75 0%, #082F49 78%)'
                  : 'radial-gradient(circle at 50% 58%, #FFFBEB 0%, #CCFBF1 58%, #99F6E4 100%)',
              }}
            />
            <SpeedLines f={f} color={scanOn ? '#2DD4BF' : '#0D9488'} opacity={scanOn ? 0.24 : 0.14} count={30} cx={540} cy={920} innerR={300} />

            {/* Floating giant 3D-extruded Kanji 別腹 right in the world — NO rectangle card! */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: inThird ? 185 : 495,
                display: 'flex',
                justifyContent: 'center',
                gap: 44,
                transform: `scale(${jaOn ? 1.1 : 1}) rotate(${Math.sin(f * 0.16) * 1.8}deg)`,
              }}
            >
              {sign.map((c, i) => (
                <div
                  key={i}
                  style={{
                    fontFamily: JP_SERIF,
                    fontWeight: 900,
                    fontSize: inThird ? 285 : 240,
                    lineHeight: 1.0,
                    color: scanOn ? '#5EEAD4' : '#FFFFFF',
                    WebkitTextStroke: `18px ${INK}`,
                    paintOrder: 'stroke fill',
                    filter: scanOn
                      ? 'drop-shadow(0 0 36px rgba(45,212,191,0.9)) drop-shadow(0 14px 0 #082F49)'
                      : `drop-shadow(12px 14px 0 ${INK})`,
                    transform: `translateY(${Math.sin(f * 0.3 + i * 1.6) * 10}px) rotate(${i ? 4 : -4}deg)`,
                  }}
                >
                  {c}
                </div>
              ))}
            </div>

            {/* Pulsing RED belly battery HUD floating over Pô's belly on beat 1 */}
            {!inThird && (
              <div
                style={{
                  position: 'absolute',
                  left: 195,
                  right: 195,
                  top: 755,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 18,
                  transform: `scale(${1 + 0.04 * alarmPulse}) rotate(-2deg)`,
                }}
              >
                <div style={{ backgroundColor: RED, color: '#FFFFFF', border: `6px solid ${INK}`, borderRadius: 18, padding: '4px 24px', fontFamily: FONT, fontWeight: 800, fontSize: 42, boxShadow: `6px 6px 0 ${INK}` }}>
                  BỤNG 100% FULL!
                </div>
              </div>
            )}

            {/* Kana pill on beat 3 */}
            {inThird && (
              <div style={{ position: 'absolute', left: 0, right: 0, top: 485, textAlign: 'center' }}>
                <span
                  style={{
                    display: 'inline-block',
                    backgroundColor: YELLOW,
                    color: INK,
                    border: `6px solid ${INK}`,
                    borderRadius: 999,
                    padding: '4px 44px',
                    fontFamily: JP_SANS,
                    fontWeight: 900,
                    fontSize: 58,
                    boxShadow: `8px 8px 0 ${INK}`,
                    transform: `scale(${jaOn ? 1.12 : 1})`,
                  }}
                >
                  べつばら
                </span>
              </div>
            )}

            {/* Big props flanking GIANT Pô */}
            <EmptyBowls style={{ position: 'absolute', left: 10, top: inThird ? 820 : 940, transform: `rotate(${-10 + Math.sin(f * 0.25) * 4}deg)` }} />
            <PuddingIcon
              size={240}
              style={{
                position: 'absolute',
                right: 12,
                top: (inThird ? 800 : 915) + cakeBounce,
                transform: `scale(${interpolate(cakePop, [0, 1], [1.5, 1])}) rotate(${10 + Math.sin(f * 0.35) * 7}deg)`,
              }}
            />

            {/* GIANT MÈO PÔ (700px + auto-comp 1.18-1.24x = true hero star!) */}
            <PoSprite
              tl={tl}
              mood={inThird ? 'smug' : 'eat'}
              k={f}
              style={{
                left: 190,
                top: inThird ? 635 : 805 + Math.sin(f * 0.5) * 12,
                width: 700,
                height: 700,
                filter: scanOn ? 'drop-shadow(0 0 28px rgba(45,212,191,0.65))' : 'drop-shadow(0 18px 0 rgba(48,28,18,0.25))',
              }}
            />

            {/* Full-screen glowing X-ray laser beam sweeping across Pô on beat 3! */}
            {scanOn && (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: sweepY,
                  height: 16,
                  background: 'linear-gradient(90deg, transparent, #2DD4BF, #FFFFFF, #2DD4BF, transparent)',
                  boxShadow: '0 0 42px 14px rgba(45,212,191,0.85)',
                }}
              />
            )}
          </>
        )}

        {/* ═══ BEAT 2: DIAGONAL MANGA SPLIT-SCREEN — GIANT PÔ vs GIANT CÚN LU CAMEO! ═══ */}
        {inLu && (
          <AbsoluteFill>
            {/* Top-left panel: Pô full & wrapped in blanket */}
            <AbsoluteFill style={{ background: 'linear-gradient(135deg, #BAE6FD 0%, #E0F2FE 100%)' }}>
              <SpeedLines f={f} color={BLUE} opacity={0.14} count={20} cx={300} cy={470} innerR={220} />
              <PoSprite
                tl={tl}
                mood="blanket"
                k={f}
                style={{
                  left: interpolate(splitIn, [0, 1], [-220, 40]),
                  top: 215,
                  width: 670,
                  height: 670,
                  filter: 'drop-shadow(0 16px 0 rgba(48,28,18,0.22))',
                }}
              />
              <div style={{ position: 'absolute', left: 56, top: 210, backgroundColor: BLUE, color: '#FFFFFF', border: `6px solid ${INK}`, borderRadius: 20, padding: '4px 28px', fontFamily: FONT, fontWeight: 800, fontSize: 44, boxShadow: `6px 6px 0 ${INK}`, transform: 'rotate(-5deg)' }}>
                Pô · NO 100%
              </div>
            </AbsoluteFill>

            {/* Bottom-right diagonal clipped panel: GIANT CÚN LU with coffee teasing Pô! */}
            <AbsoluteFill
              style={{
                clipPath: 'polygon(100% 34%, 0% 62%, 0% 100%, 100% 100%)',
                background: 'linear-gradient(135deg, #FEF08A 0%, #FDE047 100%)',
              }}
            >
              <SpeedLines f={f} color={ORANGE} opacity={0.22} count={26} cx={680} cy={1120} innerR={220} />
              <LuSprite
                mood="coffee"
                k={f}
                fps={fps}
                style={{
                  left: interpolate(splitIn, [0, 1], [1120, 415]),
                  top: 790,
                  width: 580,
                  height: 580,
                  filter: 'drop-shadow(0 18px 0 rgba(48,28,18,0.25))',
                }}
              />
              {/* Giant comic ?! bursting cleanly in the yellow left area */}
              <div style={{ position: 'absolute', left: 95, top: 1030, ...outlined(18), fontSize: 175, color: '#FFFFFF', transform: `rotate(${-12 + Math.sin(f * 0.5) * 6}deg)` }}>
                ?!
              </div>
              <div style={{ position: 'absolute', left: 88, top: 1215, backgroundColor: '#FFFFFF', color: INK, border: `6px solid ${INK}`, borderRadius: 999, padding: '4px 32px', fontFamily: FONT, fontWeight: 800, fontSize: 44, boxShadow: `7px 7px 0 ${INK}`, transform: 'rotate(-4deg)' }}>
                🐾 Cún Lu
              </div>
            </AbsoluteFill>

            {/* Thick manga ink diagonal slash line dividing the two panels */}
            <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
              <line x1="-20" y1="1195" x2="1100" y2="650" stroke={INK} strokeWidth="22" />
              <line x1="-20" y1="1195" x2="1100" y2="650" stroke="#FFFFFF" strokeWidth="6" />
            </svg>
          </AbsoluteFill>
        )}

        <ImpactFlash f={f} at={t('hit')} cx={540} cy={720} color={YELLOW} flashBg />
        <ImpactFrame f={f} at={t('scan')} accent="#14B8A6" cx={540} cy={880} />
      </AbsoluteFill>

      <Headline scene={scene} f={f} fps={fps} top={138} size={160} />
      {f >= b2.from && exit === 0 && <Caption beat={beat} f={f} fps={fps} bottom={1580} />}
    </AbsoluteFill>
  );
};

// ───────── 2. xray_split (WOW Body 1): GIANT Pô center-stage + LIVE CIRCULAR X-RAY LENS scanning directly onto Pô's belly + falling sweets! ─────────
export const XraySplit: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const [b1, b2] = scene.beats;
  const beat = beatAt(scene, f);
  const t = (name: string) => cue(scene, name);
  const inSecond = f >= b2.from;
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });

  const g0 = pop(f, t('g0'), fps, 280, 12);
  const g1 = pop(f, t('g1'), fps, 280, 12);
  const sweet = pop(f, t('sweet'), fps, 260, 11);
  const r1 = pop(f, t('r1'), fps, 260, 12);
  const r2 = pop(f, t('r2'), fps, 260, 12);
  const r3 = pop(f, t('r3'), fps, 260, 12);
  const dx = shake(f, [t('g0'), t('g1'), t('r2'), t('r3')], 14);

  // Live X-ray circular scanner glides right over GIANT Pô's BELLY (keeping Pô's cute face 100% visible above!)
  const lensScale = pop(f, scene.from + 4, fps, 200, 13);
  const lensX = 540 + Math.sin((f - scene.from) * 0.08) * 14;
  const lensY = inSecond ? 1135 : 1145;

  // Physics drop: milk tea & pudding fall from sky straight into Pô's dessert compartment!
  const teaDrop = t('r2') !== undefined ? interpolate(f, [t('r2')!, t('r2')! + 14], [-220, 745], { ...CLAMP, easing: Easing.out(Easing.bounce) }) : -300;
  const flanDrop = t('r3') !== undefined ? interpolate(f, [t('r3')!, t('r3')! + 14], [-220, 755], { ...CLAMP, easing: Easing.out(Easing.bounce) }) : -300;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A2536', overflow: 'hidden' }}>
      <TopBar tl={tl} hideUrl />
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dx * 0.4}px) scale(${1 + exit * 0.6})` }}>
        <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 52%, #155E75 0%, #071E2E 82%)' }} />
        <AbsoluteFill
          style={{
            backgroundImage: 'linear-gradient(rgba(45,212,191,0.11) 2px, transparent 2px), linear-gradient(90deg, rgba(45,212,191,0.11) 2px, transparent 2px)',
            backgroundSize: '44px 44px',
          }}
        />
        <SpeedLines f={f} color="#2DD4BF" opacity={0.14} count={24} cx={540} cy={980} innerR={340} />

        {/* TOP: Bold typographic kanji split 別 + 腹 floating cleanly with electric beams (no boxy cards!) */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 215, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 70 }}>
          {[
            { ch: '別', gl: 'RIÊNG', p: g0, col: '#2DD4BF', shift: -26 },
            { ch: '腹', gl: 'BỤNG', p: g1, col: YELLOW, shift: 26 },
          ].map((item, i) => (
            <div key={i} style={{ textAlign: 'center', transform: `translateX(${interpolate(item.p, [0, 1], [0, item.shift])}px)` }}>
              <div
                style={{
                  fontFamily: JP_SERIF,
                  fontWeight: 900,
                  fontSize: inSecond ? 170 : 210,
                  lineHeight: 1.0,
                  color: '#FFFFFF',
                  WebkitTextStroke: `14px ${INK}`,
                  paintOrder: 'stroke fill',
                  filter: `drop-shadow(0 0 22px ${item.col})`,
                }}
              >
                {item.ch}
              </div>
              <div
                style={{
                  display: 'inline-block',
                  marginTop: -6,
                  opacity: item.p > 0 ? 1 : 0,
                  transform: `scale(${interpolate(item.p, [0, 1], [2.1, 1])}) rotate(${i ? 4 : -4}deg)`,
                  backgroundColor: item.col,
                  color: INK,
                  border: `5px solid ${INK}`,
                  borderRadius: 16,
                  padding: '2px 28px',
                  fontFamily: FONT,
                  fontWeight: 900,
                  fontSize: 48,
                  boxShadow: `6px 6px 0 ${INK}`,
                }}
              >
                {item.gl}
              </div>
            </div>
          ))}
        </div>

        {/* Beat 1 glowing banner */}
        {!inSecond && sweet > 0 && (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 530, textAlign: 'center' }}>
            <div
              style={{
                display: 'inline-block',
                backgroundColor: YELLOW,
                color: INK,
                border: `7px solid ${INK}`,
                borderRadius: 24,
                padding: '8px 38px',
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 52,
                boxShadow: `10px 10px 0 ${INK}`,
                transform: `scale(${interpolate(sweet, [0, 1], [0.5, 1])}) rotate(-1.5deg)`,
              }}
            >
              = CÒN CHỖ CHO ĐỒ NGỌT!
            </div>
          </div>
        )}

        {/* GIANT HERO MÈO PÔ IN CENTER — full cute face visible ABOVE the X-ray belly lens! */}
        <PoSprite
          tl={tl}
          mood={inSecond ? 'eureka' : 'point'}
          k={f}
          style={{
            left: 165,
            top: inSecond ? 535 : 610,
            width: 750,
            height: 750,
            filter: 'drop-shadow(0 18px 0 rgba(0,0,0,0.4))',
          }}
        />

        {/* LIVE CIRCULAR X-RAY LENS OVERLAYING DIRECTLY ONTO PÔ'S BELLY (leaves face 100% clear!) */}
        <div
          style={{
            position: 'absolute',
            left: lensX - 205,
            top: lensY - 140,
            width: 410,
            height: 280,
            borderRadius: 999,
            border: `8px solid #2DD4BF`,
            backgroundColor: 'rgba(6, 40, 56, 0.9)',
            boxShadow: `0 0 0 5px ${INK}, 0 0 42px rgba(45,212,191,0.75), inset 0 0 32px rgba(45,212,191,0.45)`,
            transform: `scale(${lensScale})`,
            overflow: 'hidden',
            display: 'flex',
          }}
        >
          {/* Left chamber inside Pô's belly: RICE 100% FULL RED */}
          <div
            style={{
              flex: 1,
              background: 'linear-gradient(180deg, rgba(239,68,68,0.28) 0%, rgba(239,68,68,0.8) 100%)',
              borderRight: '5px dashed #5EEAD4',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 12,
              transform: r1 > 0 ? `translateX(${Math.sin(f * 1.4) * 4}px)` : undefined,
            }}
          >
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 28, color: '#FECACA', textAlign: 'center' }}>NGĂN CƠM</div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 50, color: '#FFFFFF', lineHeight: 1.05, ...outlined(6) }}>100%</div>
            <div style={{ backgroundColor: RED, color: '#FFFFFF', borderRadius: 99, padding: '2px 14px', fontFamily: FONT, fontWeight: 800, fontSize: 22, marginTop: 4 }}>
              ĐẦY Ứ HỰ!
            </div>
          </div>

          {/* Right chamber inside Pô's belly: DESSERT 0% EMPTY -> GLOWING GREEN! */}
          <div
            style={{
              flex: 1,
              background: 'linear-gradient(180deg, rgba(16,185,129,0.2) 0%, rgba(16,185,129,0.62) 100%)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 12,
            }}
          >
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 28, color: '#A7F3D0', textAlign: 'center' }}>ĐỒ NGỌT</div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 48, color: YELLOW, lineHeight: 1.05, ...outlined(6) }}>
              {r3 > 0 ? 'TRỐNG!' : '0%'}
            </div>
            <div style={{ backgroundColor: GREEN, color: '#FFFFFF', borderRadius: 99, padding: '2px 14px', fontFamily: FONT, fontWeight: 800, fontSize: 22, marginTop: 4 }}>
              CÒN CHỖ!
            </div>
          </div>
        </div>

        {/* Falling desserts physically plummeting into Pô's dessert belly! */}
        {inSecond && t('r2') !== undefined && f >= (t('r2') as number) && (
          <div style={{ position: 'absolute', left: 32, top: teaDrop, transform: `rotate(${-14 + Math.sin(f * 0.4) * 6}deg)` }}>
            <MilkTeaIcon size={205} />
            <div style={{ backgroundColor: YELLOW, color: INK, border: `5px solid ${INK}`, borderRadius: 14, padding: '2px 18px', fontFamily: FONT, fontWeight: 900, fontSize: 34, textAlign: 'center', marginTop: -12, boxShadow: `5px 5px 0 ${INK}` }}>
              TRÀ SỮA!
            </div>
          </div>
        )}
        {inSecond && t('r3') !== undefined && f >= (t('r3') as number) && (
          <div style={{ position: 'absolute', right: 24, top: flanDrop, transform: `rotate(${12 + Math.cos(f * 0.4) * 6}deg)` }}>
            <PuddingIcon size={215} />
            <div style={{ backgroundColor: '#6EE7B7', color: INK, border: `5px solid ${INK}`, borderRadius: 14, padding: '2px 18px', fontFamily: FONT, fontWeight: 900, fontSize: 34, textAlign: 'center', marginTop: -18, boxShadow: `5px 5px 0 ${INK}` }}>
              BÁNH FLAN!
            </div>
          </div>
        )}

        <ImpactFlash f={f} at={t('r3')} cx={540} cy={980} color={YELLOW} />
        <ConfettiBurst f={f} at={t('r3')} cx={540} cy={920} count={36} />
        <MangaSfx f={f} fps={fps} at={t('r3') ?? 1e6} kind="kira" x={840} y={585} size={56} />
      </AbsoluteFill>

      {exit === 0 && <Caption beat={beat} f={f} fps={fps} bottom={1580} />}
    </AbsoluteFill>
  );
};

// ───────── 3. dessert_card (WOW Body 2): Raining Japanese patisserie + hanging bakery signboard + GIANT cheering Pô! ─────────
export const DessertCard: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const t = (name: string) => cue(scene, name);
  const signIn = pop(f, scene.from + 2, fps, 220, 12);
  const meanPop = pop(f, t('meaning'), fps, 280, 11);
  const jaOn = !!beat.ja && f >= beat.ja.from && f < beat.ja.to;
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });

  return (
    <AbsoluteFill style={{ backgroundColor: '#FFE4EC', overflow: 'hidden' }}>
      <TopBar tl={tl} hideUrl />
      <AbsoluteFill style={{ transform: `scale(${1 + exit * 0.5})` }}>
        <AbsoluteFill style={{ backgroundImage: 'repeating-linear-gradient(90deg, #FFD6E5 0 72px, #FFF5F8 72px 144px)' }} />

        {/* Parallax raining sweets in background! */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const p = ((f * (1.8 + (i % 3) * 0.7) + i * 33) % 140) / 140;
          const x = 60 + i * 135 + Math.sin(f * 0.1 + i) * 24;
          const y = -160 + p * 2080;
          const sz = i % 2 ? 120 : 105;
          return (
            <div key={i} style={{ position: 'absolute', left: x, top: y, opacity: 0.42, transform: `rotate(${f * (i % 2 ? 2 : -2)}deg)` }}>
              {i % 2 ? <PuddingIcon size={sz} /> : <MilkTeaIcon size={sz} />}
            </div>
          );
        })}

        {/* Scalloped bakery awning */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 205, height: 68, display: 'flex' }}>
          {Array.from({ length: 9 }, (_, i) => (
            <div key={i} style={{ flex: 1, height: 68, backgroundColor: i % 2 ? '#FB7185' : '#FFFFFF', borderBottom: `6px solid ${INK}`, borderLeft: i ? `4px solid ${INK}` : 'none', borderRadius: '0 0 38px 38px' }} />
          ))}
        </div>

        {/* Swinging Japanese patisserie signboard hanging on ropes */}
        <div
          style={{
            position: 'absolute',
            left: 64,
            right: 64,
            top: 305,
            transformOrigin: '50% 0%',
            transform: `rotate(${Math.sin(f * 0.14) * 2.2}deg) scale(${interpolate(signIn, [0, 1], [0.85, 1]) * (jaOn ? 1.05 : 1)})`,
          }}
        >
          <div style={{ backgroundColor: PAPER, border: `9px solid ${INK}`, borderRadius: 36, padding: '22px 28px 26px', textAlign: 'center', boxShadow: `14px 16px 0 ${INK}` }}>
            <div style={{ fontFamily: JP_SANS, fontWeight: 800, fontSize: 38, color: BLUE, letterSpacing: 4 }}>あまいものは べつばら</div>
            <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 112, lineHeight: 1.18, color: INK }}>甘い物は別腹。</div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontStyle: 'italic', fontSize: 38, color: '#9A3412' }}>Amai mono wa betsubara.</div>
          </div>
        </div>

        {/* Bold sticker meaning pop */}
        {meanPop > 0 && (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center' }}>
            <div
              style={{
                display: 'inline-block',
                backgroundColor: BLUE,
                color: '#FFFFFF',
                border: `7px solid ${INK}`,
                borderRadius: 28,
                padding: '10px 44px',
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 56,
                boxShadow: `10px 10px 0 ${INK}`,
                transform: `rotate(-2deg) scale(${interpolate(meanPop, [0, 1], [1.9, 1])})`,
              }}
            >
              “Đồ ngọt là bụng riêng!”
            </div>
          </div>
        )}

        {/* GIANT CHEERING PÔ (740px!) */}
        <PoSprite
          tl={tl}
          mood="cheer"
          k={f}
          style={{
            left: 170,
            top: 720,
            width: 740,
            height: 740,
            filter: 'drop-shadow(0 20px 0 rgba(48,28,18,0.24))',
          }}
        />
        <PuddingIcon size={210} style={{ position: 'absolute', right: 26, top: 960 + Math.cos(f * 0.4) * 16, transform: 'rotate(10deg)' }} />
        <MilkTeaIcon size={195} style={{ position: 'absolute', left: 26, top: 970 + Math.sin(f * 0.4) * 16, transform: 'rotate(-10deg)' }} />
        <MangaSfx f={f} fps={fps} at={t('meaning') ?? 1e6} kind="nikoniko" x={845} y={795} size={56} />
        <ConfettiBurst f={f} at={t('meaning')} cx={540} cy={740} count={28} />
      </AbsoluteFill>

      {exit === 0 && <Caption beat={beat} f={f} fps={fps} bottom={1580} />}
    </AbsoluteFill>
  );
};
