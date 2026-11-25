import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { CLAMP, EXIT, Caption, Headline, LuSprite, PoSprite, SetProps, TopBar, beatAt, cue, outlined, shake } from '../kit';
import { ConfettiBurst, ImpactFlash, MangaSfx, SpeedLines } from '../fx';
import { BLUE, FONT, GREEN, HAND, INK, JP_SANS, JP_SERIF, ORANGE, PAPER, RED, YELLOW, pop } from '../ui';

// Cute hand-drawn SVG pudding (bánh flan)
const PuddingIcon: React.FC<{ size?: number; style?: React.CSSProperties }> = ({ size = 150, style }) => (
  <svg width={size} height={size} viewBox="0 0 160 160" style={style}>
    {/* Plate */}
    <ellipse cx="80" cy="132" rx="68" ry="18" fill={PAPER} stroke={INK} strokeWidth="7" />
    {/* Custard body */}
    <path d="M34 124 L46 58 Q80 46 114 58 L126 124 Q80 138 34 124 Z" fill="#FFE066" stroke={INK} strokeWidth="7" strokeLinejoin="round" />
    {/* Caramel crown dripping */}
    <path
      d="M46 58 Q80 42 114 58 L118 76 Q106 84 98 73 Q88 86 78 74 Q66 86 56 74 Q48 82 42 74 Z"
      fill="#9A3412"
      stroke={INK}
      strokeWidth="6"
      strokeLinejoin="round"
    />
    {/* Cherry + shine */}
    <circle cx="80" cy="40" r="14" fill={RED} stroke={INK} strokeWidth="6" />
    <path d="M84 28 Q94 12 106 16" fill="none" stroke="#15803D" strokeWidth="6" strokeLinecap="round" />
    <circle cx="75" cy="36" r="4" fill="#FFFFFF" />
  </svg>
);

// Cute hand-drawn SVG milk tea cup (trà sữa)
const MilkTeaIcon: React.FC<{ size?: number; style?: React.CSSProperties }> = ({ size = 140, style }) => (
  <svg width={size} height={size} viewBox="0 0 140 160" style={style}>
    {/* Straw */}
    <rect x="64" y="8" width="16" height="44" rx="4" fill="#FF6B9D" stroke={INK} strokeWidth="6" transform="rotate(8 72 30)" />
    {/* Cup */}
    <path d="M32 52 L108 52 L98 144 Q70 152 42 144 Z" fill="#E6B88A" stroke={INK} strokeWidth="7" strokeLinejoin="round" />
    {/* Dome lid */}
    <path d="M26 54 Q70 22 114 54 Z" fill="#FFFFFF" fillOpacity="0.88" stroke={INK} strokeWidth="7" strokeLinejoin="round" />
    {/* Tapioca pearls */}
    {[48, 63, 78, 92, 56, 71, 86].map((cx, i) => (
      <circle key={i} cx={cx} cy={i < 4 ? 132 : 118} r="7" fill={INK} />
    ))}
  </svg>
);

// Cute stacked empty rice bowls
const EmptyBowls: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <svg width="210" height="230" viewBox="0 0 210 230" style={style}>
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
    {/* Chopsticks resting on top */}
    <line x1="28" y1="34" x2="188" y2="56" stroke="#B45309" strokeWidth="9" strokeLinecap="round" />
    <line x1="28" y1="46" x2="188" y2="42" stroke="#92400E" strokeWidth="9" strokeLinecap="round" />
  </svg>
);

// ───────── 1. belly_xray (Hook): 100% FULL belly meter + 3 empty rice bowls + Cún Lu cameo + X-ray 別腹 ─────────
export const BellyXray: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const { sign } = scene.props as { sign: string[] };
  const [b1, b2, b3] = scene.beats;
  const local = f - scene.from;
  const t = (name: string) => cue(scene, name);
  const inLu = f >= b2.from && f < b3.from;
  const inThird = f >= b3.from;
  const beat = beatAt(scene, f);

  const punch = interpolate(local, [0, 10], [1.08, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });
  const dx = shake(f, [t('hit'), t('cake'), t('scan')], 13);

  // Belly fullness warning pulse at frame 0 (keeps early motion super vivid)
  const alarmPulse = 0.5 + 0.5 * Math.sin(f * 0.55);
  const cakePop = f >= (t('cake') ?? 1e6) ? pop(f, t('cake'), fps, 280, 11) : 1;
  const cakeBounce = Math.sin(f * 0.35) * 14;

  // Cún Lu slides in smoothly from right edge on beat 2, exits cleanly on beat 3
  const luIn = f >= b2.from ? pop(f, b2.from, fps, 220, 14) : 0;
  const luOut = f >= b3.from ? interpolate(f, [b3.from, b3.from + 10], [1, 0], CLAMP) : 1;
  const luVis = luIn * luOut;
  const luX = interpolate(luVis, [0, 1], [1120, 560]);

  // Pô shifts slightly left during Lu's cameo so both stand side-by-side at matching chibi height!
  const poShift = interpolate(luVis, [0, 1], [0, -210]);
  const poMood = inThird ? 'smug' : inLu ? 'blanket' : 'eat';

  // X-ray scan beam sweeps over 別腹 card on beat 3
  const scanAt = t('scan') ?? b3.from;
  const scanOn = f >= scanAt;
  const scanY = interpolate((f - scanAt) % 36, [0, 36], [0, 290], CLAMP);
  const jaOn = !!b3.ja && f >= b3.ja.from && f < b3.ja.to;

  return (
    <AbsoluteFill style={{ backgroundColor: '#D6F5EB', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dx * 0.4}px) scale(${punch * (1 + exit * 1.1)})`, transformOrigin: '50% 45%' }}>
        {/* Clean clinic-mint background with subtle cross grid */}
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, #C7F2E4 0%, #EEFCF7 55%, #C8EDE4 100%)' }} />
        <AbsoluteFill
          style={{
            backgroundImage: 'radial-gradient(rgba(15,118,110,0.13) 3px, transparent 3px)',
            backgroundSize: '42px 42px',
          }}
        />
        {/* Rotating starburst aura behind center for lively frame-0 motion */}
        <SpeedLines f={f} color="#0D9488" opacity={inThird ? 0.16 : 0.11} count={24} cx={540} cy={760} innerR={340} />

        {/* TOP-CENTER X-RAY MONITOR showing 別腹 right at Frame 0! */}
        <div
          style={{
            position: 'absolute',
            left: 110,
            top: f >= b2.from ? 220 : 495,
            width: 860,
            height: 365,
            backgroundColor: '#0E2A3B',
            border: `9px solid ${INK}`,
            borderRadius: 34,
            boxShadow: `14px 16px 0 rgba(48,28,18,0.28)`,
            overflow: 'hidden',
            transform: `scale(${jaOn ? 1.04 : 1})`,
          }}
        >
          {/* X-ray scanline grid inside monitor */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: 'linear-gradient(rgba(45,212,191,0.12) 2px, transparent 2px), linear-gradient(90deg, rgba(45,212,191,0.12) 2px, transparent 2px)',
              backgroundSize: '36px 36px',
            }}
          />
          {/* Top status strip: 100% FULL warning bar */}
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 28px 10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 20, height: 20, borderRadius: 99, backgroundColor: scanOn ? '#2DD4BF' : RED, opacity: 0.55 + 0.45 * alarmPulse }} />
              <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: scanOn ? '#5EEAD4' : '#FCA5A5', letterSpacing: 1.5 }}>
                {scanOn ? 'X-QUANG PHÁT HIỆN!' : 'CẢNH BÁO BỤNG PÔ'}
              </span>
            </div>
            <div style={{ width: 280, height: 34, borderRadius: 99, backgroundColor: '#1E293B', border: '4px solid #5EEAD4', padding: 3, overflow: 'hidden' }}>
              <div
                style={{
                  width: `${96 + Math.sin(f * 0.9) * 4}%`,
                  height: '100%',
                  borderRadius: 99,
                  background: 'linear-gradient(90deg, #F97316, #EF4444)',
                }}
              />
            </div>
          </div>

          {/* Giant glowing 別腹 kanji inside X-ray monitor */}
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 44, marginTop: -4 }}>
            {sign.map((c, i) => (
              <div
                key={i}
                style={{
                  fontFamily: JP_SERIF,
                  fontWeight: 900,
                  fontSize: 210,
                  lineHeight: '225px',
                  color: scanOn ? '#5EEAD4' : '#FFFFFF',
                  textShadow: scanOn ? '0 0 28px rgba(45,212,191,0.85)' : '0 8px 0 rgba(0,0,0,0.45)',
                  transform: `scale(${1 + Math.sin(f * 0.25 + i) * 0.03})`,
                }}
              >
                {c}
              </div>
            ))}
          </div>

          {/* Kana pill appears when Japanese voice reads べつばら */}
          {inThird && (
            <div style={{ position: 'absolute', right: 26, bottom: 16, backgroundColor: YELLOW, border: `4px solid ${INK}`, borderRadius: 99, padding: '2px 24px', fontFamily: JP_SANS, fontWeight: 800, fontSize: 38, color: INK }}>
              べつばら
            </div>
          )}

          {/* Moving cyan X-ray laser line */}
          {scanOn && (
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 60 + scanY,
                height: 10,
                background: 'linear-gradient(90deg, transparent, #2DD4BF, #FFFFFF, #2DD4BF, transparent)',
                boxShadow: '0 0 26px 8px rgba(45,212,191,0.75)',
              }}
            />
          )}
        </div>

        {/* Left prop: 3 empty rice bowls stacked up */}
        {!inLu && (
          <EmptyBowls
            style={{
              position: 'absolute',
              left: 42,
              top: f >= b2.from ? 840 : 1030,
              transform: `rotate(${-6 + Math.sin(f * 0.2) * 3}deg)`,
            }}
          />
        )}

        {/* Right prop: bouncing pudding (hides while Lu steps in so frame stays clean) */}
        {luVis < 0.2 && (
          <PuddingIcon
            size={195}
            style={{
              position: 'absolute',
              right: 52,
              top: (f >= b2.from ? 830 : 1020) + cakeBounce,
              transform: `scale(${interpolate(cakePop, [0, 1], [1.4, 1])}) rotate(${8 + Math.sin(f * 0.3) * 5}deg)`,
            }}
          />
        )}

        {/* MÈO PÔ — always main star */}
        <PoSprite
          tl={tl}
          mood={poMood}
          k={f}
          style={{
            left: 255 + poShift,
            top: f >= b2.from ? 685 : 915 + Math.sin(f * 0.45) * 10,
            width: f >= b2.from ? 540 : 590,
            height: f >= b2.from ? 540 : 590,
            filter: 'drop-shadow(0 16px 0 rgba(48,28,18,0.22))',
          }}
        />

        {/* CÚN LU CAMEO (exact matching chibi height, holding coffee, slides in cleanly from right) */}
        {luVis > 0.02 && (
          <div style={{ position: 'absolute', left: luX, top: 695, width: 500, height: 540, opacity: luVis }}>
            {/* Speaker pill above Lu so muted viewers immediately know Lu is speaking */}
            <div
              style={{
                position: 'absolute',
                left: 165,
                top: -26,
                backgroundColor: YELLOW,
                color: INK,
                border: `5px solid ${INK}`,
                borderRadius: 999,
                padding: '2px 26px',
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: 36,
                boxShadow: `5px 5px 0 ${INK}`,
                zIndex: 10,
              }}
            >
              🐾 Lu
            </div>
            <LuSprite
              mood="coffee"
              k={f}
              fps={fps}
              style={{
                left: 0,
                top: 0,
                width: 500,
                height: 500,
                filter: 'drop-shadow(0 16px 0 rgba(48,28,18,0.22))',
              }}
            />
          </div>
        )}

        <ImpactFlash f={f} at={t('hit')} cx={540} cy={680} color={YELLOW} />
      </AbsoluteFill>

      <Headline scene={scene} f={f} fps={fps} top={148} size={156} />
      {f >= b2.from && exit === 0 && <Caption beat={beat} f={f} fps={fps} bottom={1580} />}
    </AbsoluteFill>
  );
};

// ───────── 2. xray_split (Body 1): 別 + 腹 splits belly into 3 visual compartments (Cơm 100% vs Trà sữa / Bánh flan 0%!) ─────────
export const XraySplit: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const [b1, b2] = scene.beats;
  const beat = beatAt(scene, f);
  const t = (name: string) => cue(scene, name);
  const inSecond = f >= b2.from;
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });

  const g0 = pop(f, t('g0'), fps, 280, 12);
  const g1 = pop(f, t('g1'), fps, 280, 12);
  const sweet = pop(f, t('sweet'), fps, 250, 12);
  const r1 = pop(f, t('r1'), fps, 260, 12);
  const r2 = pop(f, t('r2'), fps, 260, 12);
  const r3 = pop(f, t('r3'), fps, 260, 12);
  const dx = shake(f, [t('g0'), t('g1'), t('r3')], 10);

  return (
    <AbsoluteFill style={{ backgroundColor: '#0F293A', overflow: 'hidden' }}>
      <TopBar tl={tl} hideUrl />
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dx * 0.4}px) scale(${1 + exit * 0.6})` }}>
        {/* Deep medical X-ray screen backdrop */}
        <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 38%, #164E63 0%, #0B2233 78%)' }} />
        <AbsoluteFill
          style={{
            backgroundImage: 'linear-gradient(rgba(94,234,212,0.08) 2px, transparent 2px), linear-gradient(90deg, rgba(94,234,212,0.08) 2px, transparent 2px)',
            backgroundSize: '48px 48px',
          }}
        />

        {/* Top Kanji split cards: 別 (RIÊNG) + 腹 (BỤNG) */}
        <div style={{ position: 'absolute', left: 74, right: 74, top: 245, display: 'flex', justifyContent: 'center', gap: 36 }}>
          {[
            { ch: '別', gl: 'RIÊNG', p: g0, col: '#2DD4BF', xoff: -18 },
            { ch: '腹', gl: 'BỤNG', p: g1, col: YELLOW, xoff: 18 },
          ].map((item, i) => (
            <div
              key={i}
              style={{
                width: 425,
                backgroundColor: '#13374B',
                border: `7px solid ${item.col}`,
                borderRadius: 30,
                padding: '16px 20px 22px',
                textAlign: 'center',
                boxShadow: `0 12px 0 rgba(0,0,0,0.35)`,
                transform: `translateX(${interpolate(item.p, [0, 1], [0, item.xoff])}px) scale(${inSecond ? 0.88 : 1})`,
              }}
            >
              <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: inSecond ? 148 : 185, lineHeight: 1.05, color: '#FFFFFF' }}>{item.ch}</div>
              <div
                style={{
                  display: 'inline-block',
                  marginTop: 4,
                  opacity: item.p > 0 ? 1 : 0,
                  transform: `scale(${interpolate(item.p, [0, 1], [1.9, 1])})`,
                  backgroundColor: item.col,
                  color: INK,
                  border: `5px solid ${INK}`,
                  borderRadius: 16,
                  padding: '2px 28px',
                  fontFamily: FONT,
                  fontWeight: 800,
                  fontSize: 48,
                }}
              >
                {item.gl}
              </div>
            </div>
          ))}
        </div>

        {/* Beat 1 bottom card: meaning "CÒN CHỖ CHO ĐỒ NGỌT" */}
        {!inSecond && sweet > 0 && (
          <div
            style={{
              position: 'absolute',
              left: 96,
              right: 96,
              top: 625,
              backgroundColor: YELLOW,
              border: `7px solid ${INK}`,
              borderRadius: 28,
              padding: '16px 28px',
              textAlign: 'center',
              boxShadow: `10px 10px 0 ${INK}`,
              transform: `scale(${interpolate(sweet, [0, 1], [0.6, 1])})`,
            }}
          >
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 54, color: INK }}>= CÒN CHỖ CHO ĐỒ NGỌT!</div>
          </div>
        )}

        {/* Beat 2: 3 visual belly meters (Cơm 100% ĐỎ · Trà sữa 0% TRỐNG · Bánh flan 0% TRỐNG) */}
        {inSecond && (
          <div style={{ position: 'absolute', left: 66, right: 66, top: 530, display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              { label: 'Ngăn 1 · Cơm', status: 'ĐẦY 100%', pct: 100, col: RED, bg: '#FEE2E2', p: r1 },
              { label: 'Ngăn 2 · Trà sữa', status: 'TRỐNG TRƠN!', pct: 14, col: '#F59E0B', bg: '#FEF3C7', p: r2 },
              { label: 'Ngăn 3 · Bánh flan', status: 'CÒN CHỖ!', pct: 8, col: '#10B981', bg: '#D1FAE5', p: r3 },
            ].map((row, idx) => (
              <div
                key={idx}
                style={{
                  opacity: row.p > 0 ? 1 : 0,
                  transform: `translateX(${interpolate(row.p, [0, 1], [-80, 0])}px)`,
                  backgroundColor: PAPER,
                  border: `6px solid ${INK}`,
                  borderRadius: 24,
                  padding: '14px 24px',
                  boxShadow: `8px 8px 0 ${INK}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 14,
                }}
              >
                <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: INK, whiteSpace: 'nowrap' }}>
                  {row.label}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ width: 150, height: 28, borderRadius: 99, backgroundColor: row.bg, border: `4px solid ${INK}`, overflow: 'hidden' }}>
                    <div style={{ width: `${row.pct}%`, height: '100%', backgroundColor: row.col }} />
                  </div>
                  <span style={{ fontFamily: HAND, fontWeight: 700, fontSize: 36, color: row.col, minWidth: 195, textAlign: 'right', whiteSpace: 'nowrap' }}>{row.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pô at center-bottom */}
        <PoSprite
          tl={tl}
          mood={inSecond ? 'eureka' : 'point'}
          k={f}
          style={{
            left: 290,
            top: inSecond ? 870 : 790,
            width: 490,
            height: 490,
            filter: 'drop-shadow(0 14px 0 rgba(0,0,0,0.35))',
          }}
        />

        {/* Cute dessert icons flanking Pô in beat 2 */}
        {inSecond && r2 > 0 && <MilkTeaIcon size={150} style={{ position: 'absolute', left: 78, top: 1015 + Math.sin(f * 0.35) * 10, transform: `scale(${r2}) rotate(-8deg)` }} />}
        {inSecond && r3 > 0 && <PuddingIcon size={160} style={{ position: 'absolute', right: 78, top: 1040 + Math.cos(f * 0.35) * 10, transform: `scale(${r3}) rotate(8deg)` }} />}

        <MangaSfx f={f} fps={fps} at={t('r3') ?? 1e6} kind="kira" x={845} y={965} size={48} />
        <ConfettiBurst f={f} at={t('r3')} cx={540} cy={780} count={26} />
      </AbsoluteFill>

      {exit === 0 && <Caption beat={beat} f={f} fps={fps} bottom={1580} />}
    </AbsoluteFill>
  );
};

// ───────── 3. dessert_card (Body 2): Japanese patisserie awning + 甘い物は別腹。 + bouncing sweets ─────────
export const DessertCard: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const t = (name: string) => cue(scene, name);
  const cardIn = pop(f, scene.from + 2, fps, 220, 13);
  const meanPop = pop(f, t('meaning'), fps, 280, 12);
  const jaOn = !!beat.ja && f >= beat.ja.from && f < beat.ja.to;
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });

  return (
    <AbsoluteFill style={{ backgroundColor: '#FFE8EF', overflow: 'hidden' }}>
      <TopBar tl={tl} hideUrl />
      <AbsoluteFill style={{ transform: `scale(${1 + exit * 0.5})` }}>
        {/* Warm pastel patisserie striped wallpaper */}
        <AbsoluteFill
          style={{
            backgroundImage: 'repeating-linear-gradient(90deg, #FFE4EC 0 72px, #FFF4F7 72px 144px)',
          }}
        />
        {/* Cute scalloped red-white cafe awning below TopBar */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 205, height: 64, display: 'flex' }}>
          {Array.from({ length: 9 }, (_, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: 64,
                backgroundColor: i % 2 ? '#FB7185' : '#FFFFFF',
                borderBottom: `6px solid ${INK}`,
                borderLeft: i ? `4px solid ${INK}` : 'none',
                borderRadius: '0 0 36px 36px',
              }}
            />
          ))}
        </div>

        {/* Main phrase card */}
        <div
          style={{
            position: 'absolute',
            left: 72,
            right: 72,
            top: 318,
            backgroundColor: PAPER,
            border: `8px solid ${INK}`,
            borderRadius: 36,
            padding: '28px 34px 32px',
            textAlign: 'center',
            boxShadow: `14px 16px 0 ${INK}`,
            transform: `translateY(${(1 - cardIn) * 80}px) scale(${jaOn ? 1.03 : 1})`,
          }}
        >
          <div style={{ display: 'inline-block', backgroundColor: '#FB7185', color: '#FFFFFF', border: `4px solid ${INK}`, borderRadius: 999, padding: '2px 28px', fontFamily: FONT, fontWeight: 800, fontSize: 34 }}>
            CÂU CỬA MIỆNG KHI ĐI ĂN
          </div>
          <div style={{ fontFamily: JP_SANS, fontWeight: 700, fontSize: 38, color: BLUE, marginTop: 14, letterSpacing: 3 }}>
            あまいものは べつばら
          </div>
          <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 108, lineHeight: 1.2, color: INK, marginTop: 4 }}>
            甘い物は別腹。
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 600, fontStyle: 'italic', fontSize: 40, color: '#7A5548', marginTop: 6 }}>
            Amai mono wa betsubara.
          </div>
        </div>

        {/* Vietnamese meaning reveal pill */}
        {meanPop > 0 && (
          <div
            style={{
              position: 'absolute',
              left: 110,
              right: 110,
              top: 720,
              backgroundColor: BLUE,
              color: '#FFFFFF',
              border: `7px solid ${INK}`,
              borderRadius: 30,
              padding: '14px 30px',
              textAlign: 'center',
              boxShadow: `10px 10px 0 ${INK}`,
              transform: `scale(${interpolate(meanPop, [0, 1], [0.6, 1])})`,
            }}
          >
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 56 }}>“Đồ ngọt là bụng riêng!”</div>
          </div>
        )}

        {/* Bouncing desserts + cheering Pô */}
        <MilkTeaIcon size={165} style={{ position: 'absolute', left: 68, top: 960 + Math.sin(f * 0.35) * 14, transform: 'rotate(-10deg)' }} />
        <PuddingIcon size={175} style={{ position: 'absolute', right: 68, top: 960 + Math.cos(f * 0.35) * 14, transform: 'rotate(10deg)' }} />
        <PoSprite
          tl={tl}
          mood="cheer"
          k={f}
          style={{
            left: 270,
            top: 845,
            width: 530,
            height: 530,
            filter: 'drop-shadow(0 16px 0 rgba(48,28,18,0.22))',
          }}
        />
        <MangaSfx f={f} fps={fps} at={t('meaning') ?? 1e6} kind="nikoniko" x={825} y={870} size={52} />
      </AbsoluteFill>

      {exit === 0 && <Caption beat={beat} f={f} fps={fps} bottom={1580} />}
    </AbsoluteFill>
  );
};
