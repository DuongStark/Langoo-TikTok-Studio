// hv01-biet-san — "Người Việt biết sẵn hàng trăm từ tiếng Nhật".
// World: a rain of kanji tiles → the shared-Hán secret → a side-scrolling Japanese street whose signs light up and
// morph romaji into Hán Việt → the 愛人 trap on shop-window TVs → three lamp-post signs left for the viewer.
import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { CLAMP, EXIT, Caption, Headline, LuSprite, PoSprite, SetProps, TopBar, beatAt, cue, outlined, shake } from '../kit';
import { CheckDraw, ConfettiBurst, GlitchJitter, HeartPop, ImpactFlash, ImpactFrame, MangaSfx, QuestionSwarm, RedXSlash, SpeedLines } from '../fx';
import { BLUE, FONT, GREEN, HAND, INK, JP_SANS, JP_SERIF, ORANGE, PAPER, RED, YELLOW, pop } from '../ui';

const seed = (i: number, k = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const TILES: [string, string][] = [
  ['学', 'HỌC'], ['心', 'TÂM'], ['国', 'QUỐC'], ['家', 'GIA'], ['人', 'NHÂN'], ['大', 'ĐẠI'], ['時', 'THỜI'], ['間', 'GIAN'],
  ['世', 'THẾ'], ['界', 'GIỚI'], ['生', 'SINH'], ['意', 'Ý'], ['安', 'AN'], ['文', 'VĂN'], ['化', 'HÓA'], ['経', 'KINH'],
  ['済', 'TẾ'], ['結', 'KẾT'], ['婚', 'HÔN'], ['自', 'TỰ'], ['由', 'DO'], ['感', 'CẢM'], ['動', 'ĐỘNG'], ['運', 'VẬN'],
  ['命', 'MỆNH'], ['問', 'VẤN'], ['題', 'ĐỀ'], ['準', 'CHUẨN'], ['備', 'BỊ'], ['簡', 'GIẢN'], ['単', 'ĐƠN'], ['留', 'LƯU'],
  ['先', 'TIÊN'], ['天', 'THIÊN'], ['地', 'ĐỊA'], ['山', 'SƠN'], ['水', 'THỦY'], ['花', 'HOA'], ['愛', 'ÁI'], ['注', 'CHÚ'],
];

const exitOf = (scene: SetProps['scene'], f: number) =>
  interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });

/** One kanji tile with its Hán Việt reading underneath. */
const Tile: React.FC<{ c: string; hv: string; size: number; style?: React.CSSProperties; glow?: boolean }> = ({ c, hv, size, style, glow }) => (
  <div
    style={{
      position: 'absolute',
      width: size,
      height: size * 1.18,
      borderRadius: size * 0.16,
      backgroundColor: PAPER,
      border: `${Math.max(4, size * 0.05)}px solid ${INK}`,
      boxShadow: glow ? `0 0 ${size * 0.5}px ${YELLOW}, 0 ${size * 0.07}px 0 ${INK}` : `0 ${size * 0.07}px 0 ${INK}`,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      ...style,
    }}
  >
    <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: size * 0.62, lineHeight: 1, color: INK }}>{c}</div>
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: size * 0.2, lineHeight: 1.1, color: ORANGE, marginTop: size * 0.04 }}>{hv}</div>
  </div>
);

/** The core trick: the Japanese sound written in romaji morphs, letter by letter, into the Hán Việt reading. */
const SoundMorph: React.FC<{ f: number; fps: number; at?: number; romaji: string; hv: string; x: number; y: number; size?: number; show?: number }> = ({
  f,
  fps,
  at,
  romaji,
  hv,
  x,
  y,
  size = 96,
  show,
}) => {
  const vis = show === undefined ? 1 : pop(f, show, fps, 260, 13);
  if (vis <= 0) return null;
  const p = pop(f, at, fps, 220, 14);
  const letters = [...hv];
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${vis})`, display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 18 }}>
      <div
        style={{
          ...outlined(Math.round(size * 0.12)),
          fontSize: size * interpolate(p, [0, 1], [1, 0.52]),
          color: '#BFE3FF',
          letterSpacing: 2,
          transform: `translateY(${interpolate(p, [0, 1], [size * 0.55, 0])}px)`,
        }}
      >
        {romaji}
        {p > 0.05 && <span style={{ color: YELLOW, marginLeft: size * 0.18 }}>≈</span>}
      </div>
      <div style={{ display: 'flex', height: size * 1.15, marginTop: -size * 0.06 }}>
        {letters.map((ch, i) => {
          const q = pop(f, at === undefined ? undefined : at + i * 2, fps, 320, 11);
          return (
            <span
              key={i}
              style={{
                ...outlined(Math.round(size * 0.14)),
                fontSize: size * 1.05,
                lineHeight: 1.1,
                color: YELLOW,
                whiteSpace: 'pre',
                opacity: q > 0 ? 1 : 0,
                display: 'inline-block',
                transform: `translateY(${interpolate(q, [0, 1], [-size * 0.7, 0])}px) scale(${interpolate(q, [0, 1], [1.8, 1])}) rotate(${interpolate(q, [0, 1], [i % 2 ? 18 : -18, 0])}deg)`,
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** Rolling counter "TỪ BIẾT SẴN". */
const Counter: React.FC<{ f: number; fps: number; steps: [number | undefined, number][]; x: number; y: number; label?: string; scale?: number }> = ({
  f,
  fps,
  steps,
  x,
  y,
  label = 'TỪ BIẾT SẴN',
  scale = 1,
}) => {
  let val = 0;
  let lastAt: number | undefined;
  for (const [at, v] of steps) {
    if (at === undefined || f < at) break;
    const prev = val;
    val = prev + (v - prev) * interpolate(f, [at, at + 12], [0, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
    lastAt = at;
  }
  const kick = lastAt === undefined ? 0 : 1 - pop(f, lastAt, fps, 380, 9);
  const top = steps[steps.length - 1][1];
  const n = Math.round(val);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '6px 22px 4px',
        backgroundColor: INK,
        border: `5px solid ${YELLOW}`,
        borderRadius: 20,
        transform: `scale(${scale * (1 + kick * 0.18)}) rotate(-2deg)`,
        transformOrigin: '0 50%',
        zIndex: 22,
      }}
    >
      <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: PAPER, letterSpacing: 1 }}>{label}</span>
      <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, lineHeight: 1, color: YELLOW, minWidth: 120 }}>
        {n}
        {n >= top && top >= 100 ? '+' : ''}
      </span>
    </div>
  );
};

// ───────── 1. hv_rain: hundreds of kanji tiles pour onto Pô; 注意 flies out and its sound turns into CHÚ Ý ─────────
export const HvRain: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const [b1, b2] = scene.beats;
  const t = (n: string) => cue(scene, n);
  const local = f - scene.from;
  const second = f >= b2.from;
  const beat = beatAt(scene, f);
  const exit = exitOf(scene, f);
  const pileAt = t('pile');
  const rush = pileAt !== undefined && f >= pileAt ? interpolate(f, [pileAt, pileAt + 10], [1, 2.1], CLAMP) : 1;
  const calm = second ? interpolate(f, [b2.from, b2.from + 12], [1, 0.25], CLAMP) : 1;
  const punch = interpolate(local, [0, 10], [1.12, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const dx = shake(f, [scene.from + 1, pileAt, t('morph')], 14);
  const jaOn = !!b2.ja && f >= b2.ja.from && f < b2.ja.to;

  // 注意 tile travels from the rain to centre stage on beat 2
  const fly = pop(f, t('pick') ?? b2.from, fps, 170, 15);
  const count = pileAt !== undefined && f >= pileAt ? 46 : 30;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0E1430', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dx * 0.4}px) scale(${punch * (1 + exit * 1.1)})` }}>
        <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 55%, #2A3A7A 0%, #121A3E 60%, #090D20 100%)' }} />
        <SpeedLines f={f} color="#6C8CFF" opacity={0.12 * calm + 0.05} count={28} cx={540} cy={1000} innerR={330} />

        {/* the rain: far layer small and faint, near layer big — always moving from frame 0 */}
        <AbsoluteFill style={{ opacity: interpolate(calm, [0.25, 1], [0.35, 1]) }}>
          {Array.from({ length: count }, (_, i) => {
            const [c, hv] = TILES[i % TILES.length];
            const near = i % 3 === 0;
            const sz = near ? 150 : 96;
            const speed = (near ? 21 : 13) * rush * calm;
            const y = ((local * speed + i * 211 + 900) % 2400) - 260;
            const x = ((i * 137 + (near ? 40 : 0)) % 1020) - 40 + Math.sin(local * 0.06 + i) * 18;
            return <Tile key={i} c={c} hv={hv} size={sz} style={{ left: x, top: y, opacity: near ? 0.95 : 0.5, transform: `rotate(${(seed(i, 3) - 0.5) * 50 + local * (near ? 1.2 : 0.6) * (i % 2 ? 1 : -1)}deg)`, zIndex: near ? 9 : 2 }} />;
          })}
        </AbsoluteFill>

        <PoSprite
          tl={tl}
          mood={second ? 'point' : 'shock'}
          k={f}
          style={{ left: second ? 300 : 190, top: second ? 900 : 780 + Math.sin(f * 0.55) * 10, width: second ? 600 : 700, height: second ? 600 : 700, filter: 'drop-shadow(0 18px 0 rgba(0,0,0,0.5))', zIndex: 8 }}
        />

        {!second && <Counter f={f} fps={fps} steps={[[scene.from, 2], [pileAt, 300]]} x={60} y={790} />}

        {second && (
          <>
            {/* the yellow caution sign: big kanji, Hán Việt line removed until the morph says it */}
            <div style={{ position: 'absolute', left: interpolate(fly, [0, 1], [760, 290]), top: interpolate(fly, [0, 1], [-200, 250]), width: 500, height: 330, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${interpolate(fly, [0, 1], [30, -3])}deg) scale(${jaOn ? 1.05 : 1})`, zIndex: 17, backgroundColor: YELLOW, borderRadius: 34, overflow: 'hidden' }}>
              <div style={{ position: 'absolute', inset: 0, background: `repeating-linear-gradient(-45deg, ${INK} 0 26px, transparent 26px 52px)`, opacity: 0.16 }} />
              <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 210, lineHeight: 1, color: INK }}>注意</div>
            </div>
            <SoundMorph f={f} fps={fps} at={t('morph')} romaji="chūi" hv="CHÚ Ý" x={540} y={600} size={100} show={b2.ja?.from} />
            <ImpactFlash f={f} at={t('morph')} cx={540} cy={700} color={YELLOW} />
          </>
        )}
        <ImpactFlash f={f} at={pileAt} cx={540} cy={1000} color="#8FB3FF" flashBg />
      </AbsoluteFill>

      {f < b1.to && <AbsoluteFill style={{ background: 'linear-gradient(rgba(9,13,32,0.92) 0%, rgba(9,13,32,0.75) 30%, rgba(9,13,32,0) 42%)', opacity: interpolate(f, [b1.to - 5, b1.to], [1, 0], CLAMP) }} />}
      <Headline scene={scene} f={f} fps={fps} top={120} size={150} />
      {second && exit === 0 && <Caption beat={beat} f={f} fps={fps} bottom={1585} />}
    </AbsoluteFill>
  );
};

// ───────── 2. hv_secret: one brush-stroke 漢 splits into the Japanese and the Vietnamese road; ≈ 50% gauge fills ─────────
export const HvSecret: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const t = (n: string) => cue(scene, n);
  const local = f - scene.from;
  const exit = exitOf(scene, f);
  const draw = interpolate(f, [t('brush') ?? scene.from, (t('brush') ?? scene.from) + 16], [0, 1], { ...CLAMP, easing: Easing.out(Easing.quad) });
  const split = pop(f, t('split'), fps, 160, 15);
  const half = interpolate(f, [t('half') ?? scene.to, (t('half') ?? scene.to) + 22], [0, 0.48], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const halfOn = pop(f, t('half'), fps, 240, 12);
  const drift = Math.sin(local * 0.05) * 8;

  const Side: React.FC<{ dir: -1 | 1 }> = ({ dir }) => {
    const jp = dir === -1;
    return (
      <div
        style={{
          position: 'absolute',
          left: jp ? 70 : 560,
          top: 300,
          width: 450,
          height: 440,
          borderRadius: 34,
          backgroundColor: jp ? PAPER : RED,
          border: `8px solid ${INK}`,
          boxShadow: `12px 14px 0 ${INK}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: split > 0 ? 1 : 0,
          transform: `translateX(${interpolate(split, [0, 1], [-dir * 230, 0])}px) rotate(${dir * 3 * split}deg) scale(${interpolate(split, [0, 1], [0.6, 1])})`,
        }}
      >
        {jp ? <div style={{ width: 120, height: 120, borderRadius: 99, backgroundColor: RED, border: `6px solid ${INK}` }} /> : <svg width="130" height="124" viewBox="-50 -48 100 96"><polygon points="0,-46 13,-14 47,-14 19,6 30,40 0,20 -30,40 -19,6 -47,-14 -13,-14" fill={YELLOW} stroke={INK} strokeWidth="5" /></svg>}
        <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 130, lineHeight: 1.05, color: jp ? INK : PAPER, ...(jp ? {} : { WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill' }) }}>漢</div>
        <div style={{ ...outlined(8), fontSize: 64, color: jp ? '#BFE3FF' : YELLOW }}>{jp ? 'KAN' : 'HÁN'}</div>
      </div>
    );
  };

  return (
    <AbsoluteFill style={{ backgroundColor: '#FFF4DC', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${1 + exit * 1.1}) translateY(${drift}px)` }}>
        <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 40%, #FFFBF0 0%, #FBE7C0 70%, #F2D39A 100%)' }} />
        {/* faint washi grid */}
        <AbsoluteFill style={{ backgroundImage: 'linear-gradient(rgba(48,28,18,0.06) 2px, transparent 2px), linear-gradient(90deg, rgba(48,28,18,0.06) 2px, transparent 2px)', backgroundSize: '90px 90px' }} />

        {/* the single 漢 brushed in, then torn in two */}
        {split < 0.98 && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 270,
              textAlign: 'center',
              fontFamily: JP_SERIF,
              fontWeight: 900,
              fontSize: 470,
              lineHeight: 1,
              color: INK,
              clipPath: `inset(0 0 ${(1 - draw) * 100}% 0)`,
              opacity: 1 - split,
              transform: `scale(${1 + split * 0.3})`,
            }}
          >
            漢
          </div>
        )}
        <Side dir={-1} />
        <Side dir={1} />
        {split > 0.3 && <div style={{ position: 'absolute', left: 0, right: 0, top: 455, textAlign: 'center', ...outlined(14), fontSize: 150, color: YELLOW, transform: `scale(${split})`, zIndex: 5 }}>≈</div>}

        {/* ≈ 50% gauge */}
        {halfOn > 0 && (
          <div style={{ position: 'absolute', left: 90, right: 90, top: 790, transform: `scale(${halfOn}) rotate(-1.5deg)`, zIndex: 6 }}>
            <div style={{ ...outlined(9), fontSize: 54, color: PAPER, textAlign: 'center', marginBottom: 8 }}>TỪ VỰNG GỐC HÁN</div>
            <div style={{ height: 92, borderRadius: 46, border: `7px solid ${INK}`, backgroundColor: PAPER, overflow: 'hidden', position: 'relative', boxShadow: `8px 10px 0 ${INK}` }}>
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${half * 100}%`, background: `repeating-linear-gradient(-45deg, ${ORANGE} 0 30px, #F97316 30px 60px)`, backgroundPositionX: local * 3 }} />
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', ...outlined(8), fontSize: 60, color: YELLOW }}>≈ {Math.round(half * 100)}%</div>
            </div>
          </div>
        )}
        <ConfettiBurst f={f} at={t('half')} cx={540} cy={840} count={22} />

        <PoSprite tl={tl} mood={beat.po} k={f} style={{ left: 250, top: 930, width: 580, height: 580, filter: 'drop-shadow(0 16px 0 rgba(48,28,18,0.35))', zIndex: 4 }} />
      </AbsoluteFill>
      <TopBar tl={tl} />
      {exit === 0 && <Caption beat={beat} f={f} fps={fps} bottom={1585} />}
    </AbsoluteFill>
  );
};

// ───────── 3. hv_street: the camera walks a Japanese street; each sign lights up and its sound becomes Hán Việt ─────────
type Shop = { kind: 'ramen' | 'konbini' | 'chapel' | 'news'; sign: string; romaji: string; hv: string; signFont?: number };
const SHOPS: Shop[] = [
  { kind: 'ramen', sign: '準備中', romaji: 'junbi', hv: 'CHUẨN BỊ' },
  { kind: 'konbini', sign: '簡単', romaji: 'kantan', hv: 'GIẢN ĐƠN' },
  { kind: 'chapel', sign: '結婚', romaji: 'kekkon', hv: 'KẾT HÔN' },
  { kind: 'news', sign: '経済', romaji: 'keizai', hv: 'KINH TẾ' },
];
const SHOP_W = 1080;

const Facade: React.FC<{ shop: Shop; i: number; f: number; fps: number; lit?: number; dropAt?: number }> = ({ shop, i, f, fps, lit, dropAt }) => {
  const on = lit !== undefined && f >= lit;
  const swing = on ? Math.sin((f - (lit as number)) * 0.35) * 6 * Math.exp(-(f - (lit as number)) / 18) : 0;
  const glow = on ? `0 0 70px ${YELLOW}` : 'none';
  const wallBg = { ramen: '#7A2E1E', konbini: '#E7F6EE', chapel: '#FFF7FB', news: '#3B4A6B' }[shop.kind];
  const sign = (style: React.CSSProperties, bg: string, color: string, size = 150) => (
    <div
      style={{
        position: 'absolute',
        padding: '14px 34px',
        backgroundColor: bg,
        border: `9px solid ${INK}`,
        borderRadius: 22,
        boxShadow: `${glow}, 10px 12px 0 ${INK}`,
        fontFamily: JP_SERIF,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.05,
        color,
        filter: on ? 'brightness(1.08)' : 'brightness(0.7)',
        transform: `rotate(${swing}deg)`,
        transformOrigin: '50% -40px',
        ...style,
      }}
    >
      {shop.sign}
    </div>
  );
  const drop = pop(f, dropAt, fps, 260, 8);
  return (
    <div style={{ position: 'absolute', left: i * SHOP_W, top: 0, width: SHOP_W, height: 1920 }}>
      {/* building */}
      <div style={{ position: 'absolute', left: 30, right: 30, top: 230, height: 1000, backgroundColor: wallBg, border: `8px solid ${INK}`, borderRadius: '26px 26px 0 0' }} />
      {shop.kind === 'ramen' && (
        <>
          {/* noren curtain */}
          {[0, 1, 2, 3].map((k) => (
            <div key={k} style={{ position: 'absolute', left: 150 + k * 195, top: 660, width: 180, height: 300, backgroundColor: '#1C3A8C', border: `6px solid ${INK}`, borderRadius: '0 0 16px 16px', transform: `skewX(${Math.sin(f * 0.08 + k) * 3}deg)`, transformOrigin: '50% 0' }}>
              <div style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 92, color: PAPER, textAlign: 'center', marginTop: 70 }}>{'ラーメン'[k]}</div>
            </div>
          ))}
          {[110, 900].map((x, k) => (
            <div key={k} style={{ position: 'absolute', left: x - 50, top: 300 + Math.sin(f * 0.1 + k) * 6, width: 100, height: 150, borderRadius: 50, backgroundColor: RED, border: `6px solid ${INK}`, boxShadow: '0 0 50px rgba(255,120,80,0.6)' }} />
          ))}
          {sign({ left: 270, top: 360 }, '#F5E6C8', INK, 140)}
        </>
      )}
      {shop.kind === 'konbini' && (
        <>
          <div style={{ position: 'absolute', left: 30, right: 30, top: 230, height: 90, background: `linear-gradient(${GREEN} 0 33%, ${PAPER} 33% 66%, #1C7CD6 66%)`, borderBottom: `8px solid ${INK}` }} />
          <div style={{ position: 'absolute', left: 90, right: 90, top: 380, height: 560, backgroundColor: '#CFEFFF', border: `8px solid ${INK}`, borderRadius: 18 }}>
            {[0, 1, 2].map((r) => (
              <div key={r} style={{ position: 'absolute', left: 20, right: 20, top: 140 + r * 150, height: 14, backgroundColor: INK, opacity: 0.4 }} />
            ))}
          </div>
          {/* the noodle cup drops in and bounces */}
          <div style={{ position: 'absolute', left: 330, top: interpolate(drop, [0, 1], [-500, 380]), width: 420, height: 470, transform: `rotate(${interpolate(drop, [0, 1], [-25, -4])}deg)` }}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 70, backgroundColor: '#E8E8E8', border: `8px solid ${INK}`, borderRadius: 18 }} />
            <div style={{ position: 'absolute', left: 25, right: 25, top: 60, bottom: 0, backgroundColor: RED, border: `8px solid ${INK}`, borderRadius: '10px 10px 60px 60px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: glow }}>
              <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 150, color: PAPER, WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1 }}>{shop.sign}</div>
              <div style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 40, color: YELLOW, marginTop: 10 }}>3分ラーメン</div>
            </div>
          </div>
        </>
      )}
      {shop.kind === 'chapel' && (
        <>
          <svg width="1080" height="400" viewBox="0 0 1080 400" style={{ position: 'absolute', left: 0, top: -60 }}>
            <polygon points="540,30 900,300 180,300" fill="#FFE4EF" stroke={INK} strokeWidth="8" />
            <rect x="515" y="0" width="50" height="120" fill={YELLOW} stroke={INK} strokeWidth="7" />
          </svg>
          {/* swinging bell */}
          <div style={{ position: 'absolute', left: 480, top: 120, width: 120, height: 110, borderRadius: '60px 60px 18px 18px', backgroundColor: YELLOW, border: `7px solid ${INK}`, transform: `rotate(${on ? Math.sin((f - (lit as number)) * 0.5) * 22 : 0}deg)`, transformOrigin: '50% 0' }} />
          <div style={{ position: 'absolute', left: 360, top: 620, width: 360, height: 610, borderRadius: '180px 180px 0 0', backgroundColor: '#FBCFE8', border: `8px solid ${INK}` }} />
          {sign({ left: 300, top: 360 }, PAPER, '#BE185D', 150)}
        </>
      )}
      {shop.kind === 'news' && (
        <>
          <div style={{ position: 'absolute', left: 30, right: 30, top: 230, height: 110, backgroundColor: YELLOW, borderBottom: `8px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: JP_SANS, fontWeight: 900, fontSize: 70, color: INK }}>新聞・雑誌</div>
          {[0, 1, 2].map((k) => (
            <div key={k} style={{ position: 'absolute', left: 120 + k * 290, top: 720 + (k % 2) * 30, width: 260, height: 330, backgroundColor: PAPER, border: `6px solid ${INK}`, transform: `rotate(${(k - 1) * 5}deg)` }}>
              {[0, 1, 2, 3, 4].map((r) => <div key={r} style={{ margin: '24px 20px 0', height: 14, backgroundColor: 'rgba(48,28,18,0.25)' }} />)}
            </div>
          ))}
          {/* giant newspaper front page */}
          <div style={{ position: 'absolute', left: 170, top: 380, width: 740, height: 320, backgroundColor: PAPER, border: `9px solid ${INK}`, boxShadow: `${glow}, 10px 12px 0 ${INK}`, transform: `rotate(${-2 + swing * 0.5}deg)`, display: 'flex', alignItems: 'center', gap: 30, padding: '0 40px' }}>
            <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 190, lineHeight: 1, color: INK }}>{shop.sign}</div>
            <div style={{ flex: 1 }}>
              {[0, 1, 2, 3].map((r) => <div key={r} style={{ marginTop: 22, height: 16, backgroundColor: 'rgba(48,28,18,0.3)' }} />)}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export const HvStreet: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const t = (n: string) => cue(scene, n);
  const exit = exitOf(scene, f);
  const bi = scene.beats.indexOf(beat);
  // camera: whip-pan to shop i at the start of beat i
  let camX = 0;
  let vel = 0;
  scene.beats.forEach((b, i) => {
    if (i === 0) return;
    const p = interpolate(f, [b.from - 2, b.from + 9], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.cubic) });
    camX += p * SHOP_W;
    vel += interpolate(f, [b.from - 2, b.from + 3, b.from + 9], [0, 1, 0], CLAMP);
  });
  const walk = Math.sin(f * 0.45);
  const dx = shake(f, [t('m0'), t('m1'), t('m2'), t('m3'), t('max')], 10);
  const morphAt = [t('m0'), t('m1'), t('m2'), t('m3')];
  const litAt = [t('s0'), t('s1'), t('s2'), t('s3')];
  const maxAt = t('max');

  return (
    <AbsoluteFill style={{ backgroundColor: '#FFB98A', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${dx}px, 0) scale(${1 + exit * 1.1})` }}>
        {/* sunset sky + far skyline parallax */}
        <AbsoluteFill style={{ background: 'linear-gradient(#FF9F6B 0%, #FFC48A 35%, #FFE2B0 60%)' }} />
        <div style={{ position: 'absolute', left: -camX * 0.25, top: 0, width: 4000, height: 1300 }}>
          {Array.from({ length: 22 }, (_, k) => (
            <div key={k} style={{ position: 'absolute', left: k * 180, bottom: 0, width: 150, height: 300 + seed(k, 4) * 500, backgroundColor: '#E07A5F', opacity: 0.45, borderRadius: '10px 10px 0 0' }} />
          ))}
        </div>
        {/* the street */}
        <div style={{ position: 'absolute', left: -camX, top: 0, width: SHOP_W * SHOPS.length, height: 1920 }}>
          {SHOPS.map((s, i) => (
            <Facade key={i} shop={s} i={i} f={f} fps={fps} lit={litAt[i]} dropAt={s.kind === 'konbini' ? litAt[i] : undefined} />
          ))}
          {/* pavement */}
          <div style={{ position: 'absolute', left: 0, top: 1230, width: SHOP_W * SHOPS.length, height: 700, backgroundColor: '#C9B79C', borderTop: `8px solid ${INK}` }}>
            {Array.from({ length: 30 }, (_, k) => <div key={k} style={{ position: 'absolute', left: k * 150, top: 0, width: 8, height: 700, backgroundColor: 'rgba(48,28,18,0.15)' }} />)}
          </div>
        </div>
        {/* whip-pan streaks */}
        {vel > 0.05 && (
          <AbsoluteFill style={{ opacity: vel * 0.7, pointerEvents: 'none' }}>
            {Array.from({ length: 14 }, (_, k) => (
              <div key={k} style={{ position: 'absolute', left: -100, right: -100, top: 250 + k * 70, height: 10 + seed(k, 2) * 14, backgroundColor: PAPER, opacity: 0.6 }} />
            ))}
          </AbsoluteFill>
        )}
        {SHOPS.map((s, i) =>
          i === bi ? <SoundMorph key={i} f={f} fps={fps} at={morphAt[i]} romaji={s.romaji} hv={s.hv} x={540} y={s.kind === 'konbini' ? 860 : 700} size={92} show={scene.beats[i].ja?.from} /> : null,
        )}
        <SpeedLines f={f} at={maxAt} color={YELLOW} opacity={0.3} count={30} cx={540} cy={1000} innerR={300} />
        <ConfettiBurst f={f} at={t('m2')} cx={540} cy={560} count={26} />
        <ConfettiBurst f={f} at={maxAt} cx={540} cy={900} count={34} />

        <PoSprite
          tl={tl}
          mood={beat.po}
          k={f}
          style={{ left: 250 + walk * 6, top: 900 + Math.abs(walk) * -14, width: 600, height: 600, filter: 'drop-shadow(0 16px 0 rgba(48,28,18,0.35))', zIndex: 12 }}
        />
        {maxAt !== undefined && f >= maxAt && <MangaSfx f={f} fps={fps} at={maxAt} kind="kira" x={790} y={930} size={70} showVi={false} />}
      </AbsoluteFill>
      <TopBar tl={tl} />
      <Counter f={f} fps={fps} steps={[[scene.from, 2], [morphAt[0], 30], [morphAt[1], 80], [morphAt[2], 150], [maxAt, 300]]} x={56} y={262} scale={0.75} />
      {exit === 0 && <Caption beat={beat} f={f} fps={fps} bottom={1585} />}
    </AbsoluteFill>
  );
};

// ───────── 4. hv_trap: four shop-window TVs show 愛人 in pink hearts — "người yêu" gets slashed into BỒ NHÍ ─────────
export const HvTrap: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const [b1, b2, b3] = scene.beats;
  const beat = beatAt(scene, f);
  const t = (n: string) => cue(scene, n);
  const exit = exitOf(scene, f);
  const flipAt = t('flip');
  const flipped = flipAt !== undefined && f >= flipAt;
  const third = f >= b3.from;
  const tvOn = (k: number) => pop(f, (t('tv') ?? scene.from) + k * 3, fps, 260, 14);
  const dx = shake(f, [t('tv'), flipAt, t('boinhi'), t('wrong')], 16);
  const word = third ? '勉強' : '愛人';
  const screenBg = third ? '#DBEAFE' : flipped ? '#7F1D1D' : '#FBCFE8';
  const lover = pop(f, t('lover'), fps, 260, 12);
  const boinhi = pop(f, t('boinhi'), fps, 300, 10);
  const luIn = pop(f, t('boinhi'), fps, 180, 13);
  const luOut = interpolate(f, [b3.from, b3.from + 8], [0, 1], CLAMP);
  const jaOn = !!b1.ja && f >= b1.ja.from && f < b1.ja.to;

  return (
    <AbsoluteFill style={{ backgroundColor: '#14112B', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dx * 0.3}px) scale(${1 + exit * 1.1})` }}>
        <AbsoluteFill style={{ background: flipped && !third ? 'radial-gradient(circle at 50% 40%, #5B1020 0%, #1A0B18 80%)' : 'radial-gradient(circle at 50% 40%, #2E2A5E 0%, #110E26 80%)' }} />
        {/* shop window frame */}
        <div style={{ position: 'absolute', left: 50, right: 50, top: 270, height: 700, border: `10px solid ${INK}`, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.05)', boxShadow: 'inset 0 0 80px rgba(120,160,255,0.25)' }} />
        <div style={{ position: 'absolute', left: 50, right: 50, top: 230, height: 70, backgroundColor: YELLOW, border: `8px solid ${INK}`, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: JP_SANS, fontWeight: 900, fontSize: 46, color: INK, zIndex: 3 }}>電器店 · TIỆM ĐIỆN MÁY</div>
        {/* 2×2 TV wall */}
        {[0, 1, 2, 3].map((k) => {
          const p = tvOn(k);
          const x = 95 + (k % 2) * 455;
          const y = 330 + Math.floor(k / 2) * 315;
          const ch = third ? pop(f, (t('bk') ?? b3.from) + k * 2, fps, 300, 14) : 1;
          return (
            <div key={k} style={{ position: 'absolute', left: x, top: y, width: 435, height: 290, backgroundColor: INK, borderRadius: 22, padding: 14, transform: `scale(${jaOn ? 1.03 : 1})` }}>
              <div style={{ width: '100%', height: '100%', borderRadius: 12, overflow: 'hidden', position: 'relative', backgroundColor: p > 0.5 ? screenBg : '#222', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {p > 0.5 && (
                  <>
                    <div style={{ position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(rgba(0,0,0,0.08) 0 3px, transparent 3px 6px)' }} />
                    <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 170, lineHeight: 1, color: flipped && !third ? PAPER : INK, transform: `scale(${ch})` }}>{word}</div>
                    {!third && !flipped && <div style={{ position: 'absolute', right: 18, top: 10, fontSize: 60, color: '#E11D48' }}>♥</div>}
                  </>
                )}
              </div>
            </div>
          );
        })}
        <GlitchJitter f={f} at={t('tv')} duration={8} />
        <GlitchJitter f={f} at={t('bk')} duration={6} />
        {!flipped && <HeartPop f={f} at={t('heart')} cx={540} cy={700} count={8} />}

        {/* "ÁI NHÂN = NGƯỜI YÊU" label, slashed into BỒ NHÍ */}
        {!third && lover > 0 && (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 1000, display: 'flex', justifyContent: 'center', transform: `scale(${lover})`, zIndex: 20 }}>
            <div style={{ position: 'relative', padding: '6px 34px 2px', backgroundColor: PAPER, border: `7px solid ${INK}`, borderRadius: 20, ...outlined(0), fontSize: 64, color: '#BE185D', opacity: boinhi > 0 ? 0.55 : 1 }}>
              ái nhân = người yêu ♥
              {boinhi > 0 && <div style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 14, backgroundColor: RED, transform: `scaleX(${boinhi}) rotate(-4deg)`, transformOrigin: '0 50%' }} />}
            </div>
          </div>
        )}
        {!third && boinhi > 0 && (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', zIndex: 26 }}>
            <div style={{ padding: '10px 50px 4px', backgroundColor: RED, border: `10px solid ${INK}`, borderRadius: 28, ...outlined(14), fontSize: 170, color: YELLOW, transform: `scale(${interpolate(boinhi, [0, 1], [2.4, 1])}) rotate(-7deg)`, boxShadow: `14px 16px 0 ${INK}` }}>BỒ NHÍ!</div>
          </div>
        )}
        {!third && <MangaSfx f={f} fps={fps} at={t('boinhi')} kind="gaan" x={760} y={1060} size={64} showVi={false} />}
        <ImpactFrame f={f} at={flipAt} accent={RED} cx={540} cy={640} />

        {/* 勉強: miễn cưỡng ✗ → học bài ✓ */}
        {third && (
          <div style={{ position: 'absolute', left: 60, right: 60, top: 990, display: 'flex', justifyContent: 'space-between', zIndex: 20 }}>
            {[
              ['miễn cưỡng', t('wrong'), false],
              ['HỌC BÀI', t('right'), true],
            ].map(([label, at, ok], k) => {
              const p = pop(f, at as number | undefined, fps, 260, 12);
              return (
                <div key={k} style={{ position: 'relative', width: 450, padding: '8px 0 2px', textAlign: 'center', backgroundColor: ok ? '#DCFCE7' : PAPER, border: `7px solid ${INK}`, borderRadius: 20, ...outlined(ok ? 8 : 0), fontSize: ok ? 72 : 60, color: ok ? GREEN : '#6B7280', opacity: p > 0 ? 1 : 0, transform: `scale(${p})` }}>
                  {label as string}
                </div>
              );
            })}
          </div>
        )}
        {third && <RedXSlash f={f} at={t('wrong')} x={285} y={1045} size={170} />}
        {third && <CheckDraw f={f} at={t('right')} x={940} y={985} size={150} />}

        <PoSprite tl={tl} mood={beat.po} k={f} style={{ left: 270, top: 1010, width: 560, height: 560, filter: 'drop-shadow(0 16px 0 rgba(0,0,0,0.5))', zIndex: 14 }} />
        {/* Lu peeks in from the left and laughs at Pô */}
        {luIn > 0 && luOut < 1 && (
          <LuSprite mood="laugh" k={f} fps={fps} style={{ left: interpolate(luIn, [0, 1], [-420, -90]) - luOut * 400, top: 1060, width: 480, height: 480, zIndex: 15, transform: 'rotate(8deg)' }} />
        )}
      </AbsoluteFill>
      <TopBar tl={tl} />
      {exit === 0 && <Caption beat={beat} f={f} fps={fps} bottom={1585} />}
    </AbsoluteFill>
  );
};

// ───────── 5. hv_challenge: three lamp-post signs light up one by one — the viewer guesses; a 注意 sign drops by Pô ─────────
const CHALLENGE = ['自由', '運命', '感動'];
export const HvChallenge: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const t = (n: string) => cue(scene, n);
  const exit = exitOf(scene, f);
  const base = t('lamps') ?? scene.from;
  const ja = scene.beats[0].ja;
  // light each sign as the native voice reads it (three equal thirds of the ja clip)
  const litAt = (k: number) => (ja ? Math.round(ja.from + ((ja.to - ja.from) * k) / 3) : base + k * 8);
  const note = pop(f, t('note'), fps, 260, 9);
  const stars = Array.from({ length: 40 }, (_, k) => [seed(k, 1) * 1080, seed(k, 2) * 700 + 220, 2 + seed(k, 3) * 5] as const);

  return (
    <AbsoluteFill style={{ backgroundColor: '#0B1026', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${1 + exit * 1.1})` }}>
        <AbsoluteFill style={{ background: 'linear-gradient(#0B1026 0%, #1B2350 70%, #2A2F5E 100%)' }} />
        {stars.map(([x, y, r], k) => (
          <div key={k} style={{ position: 'absolute', left: x, top: y, width: r, height: r, borderRadius: 9, backgroundColor: PAPER, opacity: 0.35 + 0.4 * Math.abs(Math.sin(f * 0.08 + k)) }} />
        ))}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1300, height: 700, backgroundColor: '#2B2A3F', borderTop: `8px solid ${INK}` }} />
        {CHALLENGE.map((w, k) => {
          const at = litAt(k);
          const p = pop(f, at, fps, 240, 12);
          const on = f >= at;
          const x = 60 + k * 330;
          return (
            <div key={k} style={{ position: 'absolute', left: x, top: 270, width: 300, height: 1050 }}>
              {/* light cone */}
              {on && <div style={{ position: 'absolute', left: -60, top: 120, width: 420, height: 900, background: 'linear-gradient(rgba(255,214,102,0.42), rgba(255,214,102,0))', clipPath: 'polygon(40% 0, 60% 0, 100% 100%, 0 100%)', opacity: interpolate(p, [0, 1], [0, 1]) }} />}
              <div style={{ position: 'absolute', left: 140, top: 60, width: 20, height: 990, backgroundColor: INK }} />
              <div style={{ position: 'absolute', left: 100, top: 40, width: 100, height: 70, borderRadius: '50px 50px 10px 10px', backgroundColor: on ? YELLOW : '#6B6B7B', border: `6px solid ${INK}`, boxShadow: on ? `0 0 60px ${YELLOW}` : 'none' }} />
              {/* hanging sign */}
              <div style={{ position: 'absolute', left: 10, top: 170, width: 280, padding: '18px 0 10px', backgroundColor: on ? PAPER : '#9CA3AF', border: `8px solid ${INK}`, borderRadius: 22, textAlign: 'center', transform: `rotate(${on ? Math.sin((f - at) * 0.3) * 5 * Math.exp(-(f - at) / 20) : 0}deg) scale(${on ? interpolate(p, [0, 1], [1.15, 1]) : 1})`, transformOrigin: '50% -20px', boxShadow: `8px 10px 0 ${INK}` }}>
                <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 120, lineHeight: 1.05, color: INK }}>{w}</div>
                <div style={{ marginTop: 8, display: 'inline-block', padding: '0 20px', backgroundColor: INK, borderRadius: 12, ...outlined(0), fontSize: 50, color: YELLOW }}>???</div>
              </div>
            </div>
          );
        })}
        <QuestionSwarm f={f} fps={fps} at={t('ask')} />

        <PoSprite tl={tl} mood={beat.po} k={f} style={{ left: 380, top: 960, width: 600, height: 600, filter: 'drop-shadow(0 16px 0 rgba(0,0,0,0.5))', zIndex: 12 }} />
        {/* callback: the 注意 caution sign from the opening drops next to Pô */}
        {note > 0 && (
          <div style={{ position: 'absolute', left: 50, top: interpolate(note, [0, 1], [-300, 1050]), width: 340, height: 270, backgroundColor: YELLOW, border: `9px solid ${INK}`, borderRadius: 26, overflow: 'hidden', transform: `rotate(${interpolate(note, [0, 1], [-30, -6])}deg)`, boxShadow: `10px 12px 0 ${INK}`, zIndex: 14, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ position: 'absolute', inset: 0, background: `repeating-linear-gradient(-45deg, ${INK} 0 20px, transparent 20px 40px)`, opacity: 0.14 }} />
            <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 120, lineHeight: 1, color: INK }}>注意</div>
            <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 36, color: INK, marginTop: 6 }}>đoán xong nhớ tra!</div>
          </div>
        )}
      </AbsoluteFill>
      <TopBar tl={tl} />
      {exit === 0 && <Caption beat={beat} f={f} fps={fps} bottom={1585} />}
    </AbsoluteFill>
  );
};
