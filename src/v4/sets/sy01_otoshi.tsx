// Sets of episode sy01-otoshi (series po-va-3000-yen). Register every set of this episode in SETS below; do not edit hooks.tsx.
// World: an izakaya table seen straight from the ceiling. All scenery and props are painted gouache art
// (public/episodes/sy01-otoshi/art, generated with Codex, keyed by episodes/sy01-otoshi/key_art.py). Code only moves them:
// falling/spinning camera, sliding dishes, rolling coins, a receipt that prints down the frame, text.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from 'remotion';
import { CLAMP, EXIT, Caption, Headline, PoSprite, SetProps, TopBar, beatAt, cue, outlined } from '../kit';
import { HandCircle, MangaSfx, SparkleField } from '../fx';
import { FONT, HAND, INK, JP_SANS, PAPER, RED, YELLOW, pop } from '../ui';
import { WalletTag, yen } from '../wallet';

const ID = 'sy01-otoshi';
const A = (n: string) => staticFile(`episodes/${ID}/art/t/${n}.png`);
const BG = (n: string) => staticFile(`episodes/${ID}/art/${n}.jpg`);
const seed = (i: number, k = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ease = Easing.out(Easing.cubic);
const io = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const prog = (f: number, a: number | undefined, d: number, e: (n: number) => number = ease) => (a === undefined ? 0 : interpolate(f, [a, a + d], [0, 1], { ...CLAMP, easing: e }));
const SHADOW = 'drop-shadow(0 16px 10px rgba(30,14,4,0.45))';
const TAG_TOP = 250; // wallet tag sits under the series pill

/** The painted table top (2400² art) centred on the frame; rotates / zooms / slides as the camera. */
const Table: React.FC<{ rot?: number; s?: number; x?: number; y?: number; filter?: string }> = ({ rot = 0, s = 1, x = 0, y = 0, filter }) => (
  <Img src={BG('bg-table')} style={{ position: 'absolute', left: 540 - 1200, top: 960 - 1200, width: 2400, height: 2400, transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${s})`, filter }} />
);

/** Everything lying on the table shares the camera transform of the table. */
const World: React.FC<{ rot?: number; s?: number; x?: number; y?: number; z?: number; children: React.ReactNode }> = ({ rot = 0, s = 1, x = 0, y = 0, z, children }) => (
  <AbsoluteFill style={{ transformOrigin: '540px 960px', transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${s})`, zIndex: z }}>{children}</AbsoluteFill>
);

/** One painted prop placed by its centre. */
const P: React.FC<{ n: string; x: number; y: number; w: number; rot?: number; s?: number; op?: number; z?: number; filter?: string; sx?: number }> = ({ n, x, y, w, rot = 0, s = 1, op = 1, z, filter = SHADOW, sx = 1 }) =>
  op <= 0 ? null : <Img src={A(n)} style={{ position: 'absolute', left: x, top: y, width: w, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${s * sx}, ${s})`, opacity: op, zIndex: z, filter }} />;

/** 100-yen coin: painted sakura face, the number is drawn by code. `roll` = degrees. */
const Coin: React.FC<{ x: number; y: number; d: number; roll?: number; op?: number; z?: number }> = ({ x, y, d, roll = 0, op = 1, z }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: d, height: d, transform: `translate(-50%, -50%) rotate(${roll}deg)`, opacity: op, zIndex: z, filter: 'drop-shadow(0 9px 6px rgba(30,14,4,0.5))' }}>
    <Img src={A('coin-100')} style={{ position: 'absolute', inset: 0, width: d, height: d, filter: 'brightness(1.08)' }} />
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: d * 0.42, color: '#3A3F46', WebkitTextStroke: `${d * 0.07}px #E9EDF0`, paintOrder: 'stroke fill', lineHeight: 1, paddingTop: d * 0.06 }}>100</div>
  </div>
);

/** Dish of edamame: painted empty dish + painted pile (scale `fill` 0..1). */
const Dish: React.FC<{ x: number; y: number; w: number; rot?: number; fill?: number; s?: number; z?: number; glow?: number }> = ({ x, y, w, rot = 0, fill = 1, s = 1, z, glow = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: w, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${s})`, zIndex: z }}>
    <Img src={A('plate-empty')} style={{ position: 'absolute', inset: 0, width: w, height: w, filter: `${SHADOW} brightness(${1 + glow * 0.18})` }} />
    {fill > 0.02 && <Img src={A('edamame-pile')} style={{ position: 'absolute', left: w * 0.17, top: w * 0.17, width: w * 0.66, height: w * 0.66, transform: `scale(${fill})`, filter: 'drop-shadow(0 6px 4px rgba(30,14,4,0.35))' }} />}
  </div>
);

/** Thermal receipt (painted blank strip) with printed lines; origin = top centre. */
const RW = 403;
const RH = 1387;
const Receipt: React.FC<{ x: number; y: number; w: number; rot?: number; tint?: string; z?: number; children?: React.ReactNode; h?: number }> = ({ x, y, w, rot = 0, tint, z, children, h }) => {
  const hh = h ?? (w * RH) / RW;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: hh, transform: `rotate(${rot}deg)`, transformOrigin: '50% 50%', zIndex: z, filter: SHADOW }}>
      <Img src={A('receipt')} style={{ position: 'absolute', inset: 0, width: w, height: hh }} />
      {tint && <Img src={A('receipt')} style={{ position: 'absolute', inset: 0, width: w, height: hh, filter: 'brightness(0) invert(1)', opacity: 0 }} />}
      {tint && <div style={{ position: 'absolute', inset: 0, backgroundColor: tint, mixBlendMode: 'multiply', WebkitMaskImage: `url(${A('receipt')})`, WebkitMaskSize: '100% 100%', maskImage: `url(${A('receipt')})`, maskSize: '100% 100%' }} />}
      {children}
    </div>
  );
};
const MONO: React.CSSProperties = { fontFamily: JP_SANS, fontWeight: 900, color: '#2B2420', whiteSpace: 'nowrap', lineHeight: 1 };
const Dash: React.FC<{ top: number; w: number }> = ({ top, w }) => <div style={{ position: 'absolute', left: w * 0.1, right: w * 0.1, top, borderTop: '5px dashed rgba(43,36,32,0.55)' }} />;

/** Soft lantern light + vignette so painted layers and text sit in one light. */
const Light: React.FC<{ f: number; red?: number; z?: number }> = ({ f, red = 0, z = 18 }) => (
  <>
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: z, background: `radial-gradient(circle at ${50 + Math.sin(f * 0.05) * 6}% ${42 + Math.cos(f * 0.04) * 4}%, rgba(255,200,120,0.16) 0%, transparent 45%, rgba(24,10,2,0.5) 100%)` }} />
    {red > 0 && <AbsoluteFill style={{ pointerEvents: 'none', zIndex: z, backgroundColor: '#E01818', mixBlendMode: 'multiply', opacity: red }} />}
    {red > 0 && <AbsoluteFill style={{ pointerEvents: 'none', zIndex: z, backgroundColor: '#FF2A1A', opacity: red * 0.28 }} />}
  </>
);

const Cap: React.FC<{ scene: SetProps['scene']; f: number; fps: number; bottom?: number }> = ({ scene, f, fps, bottom = 1585 }) => (
  <AbsoluteFill style={{ zIndex: 32, pointerEvents: 'none' }}>
    <Caption beat={beatAt(scene, f)} f={f} fps={fps} bottom={bottom} />
  </AbsoluteFill>
);

const Chrome: React.FC<{ tl: SetProps['tl']; f: number; fps: number; value: number; at?: number; hit?: number }> = ({ tl, f, fps, value, at = 0, hit }) => (
  <>
    <TopBar tl={tl} />
    <WalletTag value={value} f={f} fps={fps} at={at} hit={hit} style={{ top: TAG_TOP }} />
  </>
);

// ════════════════════════ 1. sy01_drop — the camera falls spinning onto the table ════════════════════════
const Drop: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const loseAt = cue(scene, 'lose') ?? scene.from + 36;
  const coinsAt = cue(scene, 'coins') ?? loseAt + 6;
  const bill = scene.props.bill as { jp: string; price: number };
  // camera: 130° spin that is still turning after second two, pushing in the whole time
  const t = Math.min(1, k / 100);
  const rot = -140 * Math.pow(1 - t, 1.35) - k * 0.1;
  const s = 0.94 + 0.3 * ease(t) + k * 0.0012;
  const hit = f >= loseAt ? Math.sin((f - loseAt) * 2.3) * 22 * Math.exp(-(f - loseAt) / 6) : 0;
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });
  const red = interpolate(f, [loseAt, loseAt + 2, loseAt + 9, loseAt + 22], [0, 0.62, 0.62, 0.16], CLAMP);
  // foreground against the camera: the dish swoops in from the top, the red bill from the right
  const dp = prog(k, 0, 62, Easing.out(Easing.quad));
  const dishX = lerp(300, 262, dp) + Math.sin(dp * Math.PI) * 330;
  const dishY = lerp(60, 800, dp);
  const bp = prog(k, 0, 58, Easing.out(Easing.quad));
  const billX = lerp(985, 800, bp);
  const billY = lerp(600, 560, bp) - Math.sin(bp * Math.PI) * 150;
  const BW = 330;
  const wp = prog(k, 0, 40);
  return (
    <AbsoluteFill style={{ backgroundColor: '#2A1608', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${hit}px, ${hit * 0.5}px) scale(${1 + exit * 0.5})` }}>
        <Table rot={rot} s={s} filter="contrast(1.18) saturate(1.08)" />
        <World rot={rot} s={s}>
          <P n="glass" x={130} y={300} w={330} rot={40} />
          <P n="coaster" x={980} y={1500} w={250} rot={10} />
          <P n="menu" x={1010} y={-140} w={640} rot={-24} />
          <P n="glass" x={-260} y={1560} w={300} rot={200} />
          <P n="coaster" x={-330} y={640} w={240} />
        </World>
        <Light f={f} red={red} z={3} />
        <AbsoluteFill style={{ zIndex: 5 }}>
          <Dish x={dishX} y={dishY} w={lerp(640, 430, dp)} rot={lerp(-260, -12, dp) + k * 0.25} />
          <Receipt x={billX} y={billY} w={BW} h={470} rot={lerp(-34, 9, bp) + Math.sin(k * 0.12) * 1.5} tint={`rgba(255,70,60,${interpolate(f, [loseAt - 2, loseAt + 3], [0.35, 0.8], CLAMP)})`}>
            <div style={{ ...MONO, position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontSize: 86 }}>{bill.jp}</div>
            <Dash top={186} w={BW} />
            <div style={{ ...MONO, position: 'absolute', left: 0, right: 0, top: 226, textAlign: 'center', fontSize: 104, color: '#B3140E' }}>{yen(bill.price)}</div>
            <Dash top={362} w={BW} />
          </Receipt>
        </AbsoluteFill>
        <AbsoluteFill style={{ zIndex: 6 }}>
          <P n="wallet-open" x={lerp(-160, 215, wp)} y={lerp(1700, 1500, wp)} w={500} rot={lerp(-70, -16, wp)} />
        </AbsoluteFill>
        <PoSprite tl={tl} mood="shock" k={f} style={{ left: 170 + hit * 0.6, top: 880, width: 740, height: 740, zIndex: 8, filter: 'drop-shadow(0 18px 12px rgba(30,14,4,0.5))', transform: `rotate(${Math.sin(k * 0.16) * 3.5 + hit * 0.2}deg) scale(${lerp(1.1, 1, prog(k, 0, 30))})` }} />
        {/* four 100-yen coins roll out of the wallet and away across the frame */}
        <AbsoluteFill style={{ zIndex: 9 }}>
          {[0, 1, 2, 3].map((i) => {
            const c = f - coinsAt - i * 3;
            if (c < 0) return null;
            const p = c / 34;
            const x = lerp(260, 1230, p);
            const y = lerp(1480, 560 + i * 200, p) - Math.sin(Math.min(1, p) * Math.PI) * (90 - i * 30);
            return <Coin key={i} x={x} y={y} d={170 - i * 8} roll={c * 17} />;
          })}
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{ zIndex: 20 }}>
        <Headline scene={scene} f={k <= 4 ? scene.from + 14 : f} fps={fps} top={290} size={160} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};


// ───────── shared layout of scenes 2–6: table top above (y < EDGE), tatami + Pô on a cushion below ─────────
const EDGE = 1070;
const Room: React.FC<{ f: number; rot?: number; s?: number; ty?: number; cushion?: number; red?: number; children?: React.ReactNode; floor?: React.ReactNode }> = ({ f, rot = 0, s = 1.14, ty = 0, cushion = 1, red = 0, children, floor }) => {
  const drift = Math.sin(f * 0.035) * 1.1;
  const zoom = s + Math.sin(f * 0.027) * 0.012;
  return (
    <>
      {/* the floor under the table: the same painted wood, turned 90°, far darker and cooler */}
      <Img src={BG('bg-table')} style={{ position: 'absolute', left: 540 - 1200, top: 1500 - 1200, width: 2400, height: 2400, transform: `translate(${Math.sin(f * 0.03) * 8}px, ${Math.cos(f * 0.026) * 6}px) rotate(90deg) scale(0.92)`, filter: 'brightness(0.4) saturate(0.6) hue-rotate(-12deg)' }} />
      <AbsoluteFill style={{ zIndex: 1 }}>
        <P n="zabuton" x={540} y={1405} w={640} s={cushion} rot={-2} />
        {floor}
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, top: EDGE - 6, width: 1080, height: 40, overflow: 'hidden', zIndex: 2, boxShadow: '0 30px 34px rgba(20,8,0,0.6)' }}>
        <Img src={BG('bg-table')} style={{ position: 'absolute', left: -660, top: -700, width: 2400, height: 2400, filter: 'brightness(0.5) saturate(0.9)' }} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: EDGE, overflow: 'hidden', zIndex: 3 }}>
        <Table rot={rot + drift} s={zoom} y={ty} />
        <World rot={drift * 0.5} s={zoom / s} y={0}>
          {children}
        </World>
        <Light f={f} red={red} z={30} />
      </div>
    </>
  );
};
const Po: React.FC<{ tl: SetProps['tl']; mood: string; f: number; w?: number; x?: number; top?: number; rot?: number; sy?: number; z?: number }> = ({ tl, mood, f, w = 660, x = 540, top = 925, rot = 0, sy = 1, z = 8 }) => (
  <PoSprite tl={tl} mood={mood} k={f} style={{ left: x - w / 2, top, width: w, height: w, zIndex: z, filter: 'drop-shadow(0 14px 10px rgba(30,14,4,0.45))', transform: `rotate(${rot}deg) scale(${2 - sy}, ${sy})` }} />
);
const Big: React.FC<{ x: number; y: number; size: number; color?: string; rot?: number; s?: number; op?: number; jp?: boolean; children: React.ReactNode; z?: number }> = ({ x, y, size, color = YELLOW, rot = 0, s = 1, op = 1, jp, children, z = 12 }) => (
  <div style={{ ...outlined(Math.round(size * 0.16)), fontFamily: jp ? JP_SANS : FONT, fontWeight: jp ? 900 : 800, position: 'absolute', left: x, top: y, fontSize: size, lineHeight: 1.1, color, opacity: op, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${s})`, zIndex: z }}>{children}</div>
);

// ════════════════════════ 2. sy01_rewind — coins roll back into the wallet; a hand sets the dish down ════════════════════════
const Rewind: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const walletAt = cue(scene, 'wallet') ?? scene.from + 30;
  const sitAt = cue(scene, 'sit') ?? walletAt + 90;
  const plateAt = cue(scene, 'plate') ?? sitAt + 60;
  const rw = prog(k, 0, 18, io); // rewind spin
  const sit = prog(f, sitAt, 16, io);
  const closeP = prog(f, sitAt - 14, 12, io);
  const countAt = cue(scene, 'count') ?? walletAt + 40; // bills slide back before Pô sits
  // wallet group: big in the middle, then tucked at Pô's left paw
  const wx = lerp(540, 215, sit);
  const wy = lerp(700, 930, sit);
  const ws = lerp(1, 0.5, sit) * lerp(1.5, 1, rw) * (1 + 0.1 * prog(f, walletAt, Math.max(20, sitAt - walletAt), Easing.linear) * (1 - sit));
  const land = f - plateAt;
  const hp = prog(f, plateAt - 12, 12, Easing.in(Easing.quad));
  const back = prog(f, plateAt + 3, 14, io);
  const dishY = lerp(-320, 610, hp);
  const wob = land >= 0 ? 26 * Math.exp(-land / 9) * Math.cos(land * 0.55) : 0;
  const bump = land >= 0 ? Math.sin(land * 1.9) * 9 * Math.exp(-land / 5) : 0;
  const sitB = f >= sitAt ? 1 - 0.1 * Math.sin(Math.min(1, (f - sitAt) / 12) * Math.PI) : 1;
  return (
    <AbsoluteFill style={{ backgroundColor: '#2A1608', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translateY(${bump}px)` }}>
        <Room f={f} rot={lerp(64, 0, rw)} s={lerp(1.5, 1.14, rw)} ty={lerp(0, -70, sit)}>
          <P n="glass" x={lerp(1300, 880, sit)} y={430} w={250} rot={lerp(90, 14, sit)} />
          <div style={{ position: 'absolute', left: wx, top: wy, width: 0, height: 0, transform: `scale(${ws}) rotate(${lerp(-40, -4, rw) + lerp(0, -8, sit)}deg)` }}>
            {[0, 1, 2].map((i) => {
              const out = prog(f, walletAt + i * 7, 12) * (1 - closeP);
              return (
                <div key={i} style={{ position: 'absolute', left: (i - 1) * 250 * out, top: -70 - out * (270 - Math.abs(i - 1) * 50) - (f >= countAt + i * 9 ? 46 * Math.exp(-(f - countAt - i * 9) / 5) : 0), width: 0, height: 0, transform: `rotate(${(i - 1) * 15 * out + Math.sin(f * 0.1 + i) * 2 * out}deg)`, opacity: out > 0.02 ? 1 : 0 }}>
                  <P n="bill-1000" x={0} y={0} w={400} s={lerp(0.6, 1, out)} />
                  <Big x={0} y={4} size={58} color={PAPER} s={pop(f, walletAt + i * 7 + 6, fps, 300, 12) * (closeP > 0.3 ? 0 : 1)}>{yen(1000)}</Big>
                </div>
              );
            })}
            <P n="wallet-open" x={0} y={0} w={700} />
          </div>
          {/* the four coins of the hook roll back into the wallet */}
          {[0, 1, 2, 3].map((i) => {
            const p = prog(k, i * 2, 14, io);
            if (p >= 1) return null;
            return <Coin key={i} x={lerp(1200, 600, p)} y={lerp(300 + i * 190, 720, p)} d={150} roll={-k * 22} />;
          })}
          {f >= plateAt - 12 && (
            <>
              <Dish x={540 + wob * 0.4} y={dishY} w={500} rot={wob - 12 + Math.min(60, Math.max(0, land)) * 0.22} s={1 + (land > 12 ? 0.03 * Math.sin((land - 12) * 0.2) : 0)} />
              <P n="hand-waiter" x={560} y={dishY - 250 - back * 1100} w={330} rot={-4} />
            </>
          )}
        </Room>
        <Po tl={tl} mood={land >= 4 ? 'stare' : 'nervous'} f={f} sy={sitB} />
      </AbsoluteFill>
      <Big x={800} y={1010} size={150} rot={12 + Math.sin(f * 0.2) * 5} s={pop(f, plateAt + 14, fps, 300, 9)} op={land >= 14 ? 1 : 0} z={9}>?</Big>
      {k < 22 && <Big x={540} y={470} size={120} color="#FFFFFF" op={interpolate(k, [0, 3, 16, 22], [0, 1, 1, 0], CLAMP)} z={24}><span style={{ fontFamily: 'sans-serif' }}>◀◀</span> TUA LẠI</Big>}
      <Chrome tl={tl} f={f} fps={fps} value={scene.props.wallet} at={walletAt} />
      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

// ════════════════════════ 3. sy01_receipt — pods fly, the receipt prints down to お通し ¥400 ════════════════════════
const Bill: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const beat = scene.beats[0];
  const eatAt = cue(scene, 'eat') ?? scene.from + 40;
  const printAt = cue(scene, 'print') ?? eatAt + 50;
  const lineAt = cue(scene, 'line') ?? printAt + 45;
  const jaAt = beat.ja?.from ?? lineAt + 30;
  const bill = scene.props.bill as { jp: string; price: number };
  const fill = 1 - prog(f, eatAt, 26, Easing.linear);
  const eating = f >= eatAt && f < eatAt + 34;
  // printer feeds in three bursts (matches sy01_printer), fully out when Pô says "dòng này"
  const span = Math.max(24, lineAt - printAt);
  const u = (f - printAt) / span;
  const feed = f < printAt ? 0 : Math.min(1, 0.3 * io(Math.min(1, Math.max(0, u / 0.28))) + 0.25 * io(Math.min(1, Math.max(0, (u - 0.36) / 0.22))) + 0.45 * io(Math.min(1, Math.max(0, (u - 0.64) / 0.36))));
  const RWD = 600;
  const top = lerp(-1580, 236, feed);
  const push = prog(f, printAt, 20, io); // dish gets out of the receipt's way
  const zoomL = prog(f, lineAt, 12);
  const red = interpolate(f, [jaAt, jaAt + 4, jaAt + 30], [0, 0.3, 0.14], CLAMP);
  const mood = f >= lineAt ? 'shock' : f >= printAt ? 'stare' : 'cheer';
  const chew = eating ? 1 + Math.sin((f - eatAt) * 1.3) * 0.045 : 1;
  return (
    <AbsoluteFill style={{ backgroundColor: '#2A1608', overflow: 'hidden' }}>
      <Room f={f} ty={-70 + feed * 150} red={red}>
        <P n="glass" x={880} y={430 + feed * 60} w={250} rot={14} />
        <P n="wallet-open" x={215} y={930} w={350} rot={-12} />
        <Dish x={lerp(540, 900, push)} y={lerp(610, 900, push)} w={lerp(500, 300, push)} rot={1.2 + (eating ? Math.sin((f - eatAt) * 1.1) * 5 : 0) + push * 50} fill={fill} />
        {Array.from({ length: 12 }, (_, i) => {
          const c = f - eatAt - i * 2.2;
          if (c < 0) return null;
          const p = Math.min(1, c / 15);
          const ang = seed(i, 2) * Math.PI * 2;
          const r = 330 + seed(i, 3) * 150;
          const tx = Math.max(70, Math.min(1000, 540 + Math.cos(ang) * r * 1.15));
          const tyy = Math.max(370, Math.min(1010, 640 + Math.sin(ang) * r * 0.75)) + feed * 60;
          return <P key={i} n="pod" x={lerp(540, tx, p)} y={lerp(610, tyy, p) - Math.sin(p * Math.PI) * 190} w={120} rot={seed(i, 5) * 360 + p * 400} filter="drop-shadow(0 6px 4px rgba(30,14,4,0.4))" />;
        })}
        {f < printAt + 6 && <Big x={540} y={330} size={84} rot={-6} s={pop(f, scene.from + 4, fps, 260, 11) * (1 - prog(f, printAt, 6))}>QUÁN TẶNG? ♥</Big>}
        <div style={{ position: 'absolute', inset: 0, transformOrigin: '470px 640px', transform: `scale(${1 + zoomL * 0.1})` }}>
          <Receipt x={470} y={top} w={RWD} h={1500} rot={-1.5 + Math.sin(f * 0.08) * 0.5}>
            <div style={{ ...MONO, position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', fontSize: 62, opacity: 0.8 }}>お会計</div>
            <div style={{ ...MONO, position: 'absolute', left: 0, right: 0, top: 206, textAlign: 'center', fontSize: 42, opacity: 0.6 }}>1名様</div>
            <Dash top={280} w={RWD} />
            <div style={{ position: 'absolute', left: 54, right: 54, top: 334, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <div style={{ position: 'relative' }}>
                <div style={{ ...MONO, position: 'absolute', left: 0, right: 0, top: -44, textAlign: 'center', fontSize: 38, color: '#B3140E', opacity: pop(f, jaAt, fps, 300, 12) > 0 ? 1 : 0, transform: `scale(${pop(f, jaAt, fps, 300, 12)})` }}>おとおし</div>
                <div style={{ ...MONO, fontSize: 104 }}>{bill.jp}</div>
              </div>
              <div style={{ ...MONO, fontSize: 84, color: '#B3140E' }}>{yen(bill.price)}</div>
            </div>
            <Dash top={478} w={RWD} />
            <div style={{ position: 'absolute', left: 54, right: 54, top: 520, display: 'flex', justifyContent: 'space-between', opacity: 0.8 }}>
              <div style={{ ...MONO, fontSize: 60 }}>合計</div>
              <div style={{ ...MONO, fontSize: 60 }}>{yen(bill.price)}</div>
            </div>
            <Dash top={612} w={RWD} />
          </Receipt>
          <HandCircle f={f} at={jaAt - 4} x={176} y={top + 286} w={600} h={200} />
        </div>
      </Room>
      <Po tl={tl} mood={mood} f={f} sy={chew} rot={f >= lineAt ? Math.sin((f - lineAt) * 2) * 4 * Math.exp(-(f - lineAt) / 8) : 0} />
      <Chrome tl={tl} f={f} fps={fps} value={scene.props.wallet} at={scene.from - 99} />
      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

/** Kraft tag (painted) with text drawn on it; centre-placed. */
const Tag: React.FC<{ x: number; y: number; w: number; rot?: number; s?: number; z?: number; children: React.ReactNode }> = ({ x, y, w, rot = 0, s = 1, z, children }) =>
  s <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${s})`, zIndex: z, filter: SHADOW }}>
      <Img src={A('tag')} style={{ width: w, display: 'block' }} />
      <div style={{ position: 'absolute', left: '22%', right: '4%', top: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>{children}</div>
    </div>
  );

// ════════════════════════ 4. sy01_seat — お通し leaves the receipt and names the dish; the cushion gets a price tag ════════════════════════
const Seat: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const { jp, kana, vi, price } = scene.props as { jp: string; kana: string; vi: string; price: number };
  const viAt = cue(scene, 'vi') ?? scene.from + 20;
  const chargeAt = cue(scene, 'charge') ?? viAt + 80;
  const seatAt = cue(scene, 'seat') ?? chargeAt + 50;
  const fly = prog(k, 0, 16, io);
  const away = prog(k, 2, 16, Easing.in(Easing.quad));
  const land = k - 16;
  const thump = land >= 0 ? Math.sin(land * 1.6) * 0.09 * Math.exp(-land / 6) : 0;
  const seatP = pop(f, seatAt, fps, 260, 9);
  const noAt = cue(scene, 'noorder') ?? viAt + 50;
  const pushIn = prog(f, viAt - 6, 10, io);
  const pushOut = prog(f, viAt + 12, 14, io);
  const dishDy = pushIn * 40;
  const words = vi.split(' ');
  const l1 = words.slice(0, 3).join(' ');
  const l2 = words.slice(3).join(' ');
  const viP = pop(f, viAt, fps, 280, 12);
  const vi2 = pop(f, viAt + 9, fps, 280, 12);
  const red = interpolate(f, [chargeAt, chargeAt + 3, chargeAt + 16], [0, 0.26, 0], CLAMP);
  const mood = f >= seatAt ? 'cry' : f >= viAt + 20 ? 'think' : 'shock';
  const swing = f >= seatAt ? Math.sin((f - seatAt) * 0.35) * 14 * Math.exp(-(f - seatAt) / 22) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: '#2A1608', overflow: 'hidden' }}>
      <Room
        f={f}
        ty={80}
        red={red}
        cushion={1 + seatP * 0.1 - (f >= seatAt ? 0.1 * Math.min(1, (f - seatAt) / 30) : 0)}
        floor={<Tag x={850} y={1235} w={300} rot={-14 + swing} s={seatP}><div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 78, color: '#B3140E', lineHeight: 1 }}>{yen(price)}</div></Tag>}
      >
        <P n="glass" x={880} y={490} w={250} rot={14} />
        <P n="wallet-open" x={215} y={930} w={350} rot={-12} />
        <P n="pod" x={130} y={520} w={120} rot={40} />
        <P n="pod" x={960} y={820} w={120} rot={-70} />
        <P n="pod" x={300} y={400} w={110} rot={150} />
        {away < 1 && (
          <Receipt x={470 - away * 900} y={236 - away * 200} w={600} h={1500} rot={-1.5 - away * 30}>
            <Dash top={280} w={600} />
            <Dash top={478} w={600} />
          </Receipt>
        )}
        <Dish x={lerp(900, 540, fly)} y={lerp(900, 530, fly) + dishDy} w={lerp(300, 470, fly)} rot={38 - fly * 50} fill={0} s={1 + thump} />
        {/* the word lifts off the receipt and lands on the dish as its name tag */}
        <Tag x={lerp(330, 540, fly)} y={lerp(620, 530, fly) + dishDy - Math.sin(fly * Math.PI) * 170} w={lerp(330, 430, fly)} rot={lerp(0, -6, fly)} s={(1 + Math.sin(fly * Math.PI) * 0.35) * (1 + thump)}>
          <div style={{ ...MONO, fontSize: 34, color: '#B3140E', opacity: fly }}>{kana}</div>
          <div style={{ ...MONO, fontSize: 96 }}>{jp}</div>
        </Tag>
        {pushIn > 0 && pushOut < 1 && <P n="hand-waiter" x={600} y={lerp(-520, 30, pushIn) - pushOut * 700} w={330} rot={-6} />}
        <Big x={770} y={335} size={64} color="#FFFFFF" rot={8} s={pop(f, noAt, fps, 300, 10)} op={f >= noAt && f < chargeAt + 20 ? 1 : 0}>KHÔNG GỌI <span style={{ color: '#FF5A4A' }}>✗</span></Big>
        {/* four coins leave the wallet when Pô says the dish is charged anyway */}
        {[0, 1, 2, 3].map((i) => {
          const c = f - chargeAt - i * 3;
          if (c < 0 || c > 40) return null;
          const p = c / 30;
          return <Coin key={i} x={lerp(260, 1200, p)} y={lerp(930, 960 + i * 14, p) - Math.sin(Math.min(1, p) * Math.PI) * 50} d={120} roll={c * 20} />;
        })}
        <Big x={470} y={850} size={78} s={viP} op={viP > 0 ? 1 : 0}>{l1}</Big>
        <Big x={470} y={940} size={78} s={vi2} op={vi2 > 0 ? 1 : 0}>{l2}</Big>
        <Big x={250} y={430} size={96} color="#FF5A4A" rot={-12} s={pop(f, chargeAt, fps, 300, 10)} op={f >= chargeAt ? 1 : 0}>−{yen(price)}</Big>
      </Room>
      <Po tl={tl} mood={mood} f={f} top={925 - seatP * 40 + (f >= seatAt ? Math.min(40, (f - seatAt) * 2) : 0)} />
      {k < 62 && <MangaSfx f={f} fps={fps} at={scene.from + 14} kind="gaan" x={800} y={420} size={58} showVi={false} />}
      <Chrome tl={tl} f={f} fps={fps} value={scene.props.wallet} at={scene.from - 99} />
      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

const MENU: [string, string][] = [['おしながき', ''], ['枝豆', '¥380'], ['冷奴', '¥350'], ['焼き鳥', '¥480'], ['唐揚げ', '¥520'], ['刺身', '¥880'], ['生ビール', '¥550'], ['お茶', '¥200']];

// ════════════════════════ 5. sy01_ask — the question is written on a coaster as the native voice says it ════════════════════════
const Ask: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const beat = scene.beats[0];
  const { jp, vi } = scene.props as { jp: string[]; vi: string };
  const coasterAt = cue(scene, 'coaster') ?? scene.from + 50;
  const viAt = cue(scene, 'vi') ?? scene.from + 200;
  const ja = beat.ja ?? { from: coasterAt + 30, to: coasterAt + 90 };
  const sweep = prog(k, 0, 14, Easing.in(Easing.quad));
  const menuP = prog(k, 2, 18);
  const drop = prog(f, coasterAt - 9, 9, Easing.in(Easing.quad));
  const c = f - coasterAt;
  const wob = c >= 0 ? 18 * Math.exp(-c / 8) * Math.cos(c * 0.6) : 0;
  const chars = jp.flatMap((line, li) => [...line].map((ch) => ({ ch, li })));
  const per = (ja.to - ja.from - 4) / chars.length;
  const viP = pop(f, viAt, fps, 280, 12);
  const said = f >= ja.to;
  return (
    <AbsoluteFill style={{ backgroundColor: '#2A1608', overflow: 'hidden' }}>
      <Room f={f} ty={80 - menuP * 120}>
        <P n="wallet-open" x={215} y={930} w={350} rot={-12} op={1} />
        <Dish x={540 + sweep * 900} y={570} w={470} rot={-12 + sweep * 120} fill={0} />
        <div style={{ position: 'absolute', left: lerp(-600, 540, menuP), top: 640, width: 0, height: 0, transform: `rotate(${lerp(-30, -3, menuP) + Math.sin(f * 0.05) * 0.6}deg)` }}>
          <P n="menu" x={0} y={0} w={1010} />
          {MENU.map(([a, b], i) => {
            const mp = pop(k, 16 + i * 4, fps, 260, 13);
            const col = i < 4 ? 0 : 1;
            return (
              <div key={i} style={{ ...MONO, position: 'absolute', left: col ? 40 : -440, top: -250 + (i % 4) * 118 + (i === 0 ? -6 : 0), width: 400, display: 'flex', justifyContent: i === 0 ? 'center' : 'space-between', fontSize: i === 0 ? 58 : 46, opacity: mp > 0 ? 0.78 : 0, transform: `translateX(${(1 - Math.min(1, mp)) * -30}px)` }}>
                <span>{a}</span>
                <span style={{ color: '#8C2A1C' }}>{b}</span>
              </div>
            );
          })}
        </div>
        <P n="glass" x={880 + (1 - menuP) * 20} y={lerp(490, 395, menuP)} w={230} rot={14} />
        {f >= coasterAt - 9 && (
          <div style={{ position: 'absolute', left: 500, top: 610, width: 0, height: 0, transform: `rotate(${wob - 4 + Math.sin(f * 0.06) * 1.2}deg) scale(${lerp(2.2, 1, drop) * (1 + (said ? 0.03 * Math.sin((f - ja.to) * 0.3) * Math.exp(-(f - ja.to) / 20) : 0))})`, opacity: Math.min(1, drop * 3) }}>
            <P n="coaster" x={0} y={0} w={620} />
            {jp.map((line, li) => (
              <div key={li} style={{ position: 'absolute', left: -330, width: 660, top: -112 + li * 108, display: 'flex', justifyContent: 'center', alignItems: 'flex-end' }}>
                {[...line].map((ch, ci) => {
                  const gi = chars.findIndex((x, n) => x.li === li && n - chars.findIndex((y) => y.li === li) === ci);
                  const p = pop(f, Math.round(ja.from + gi * per), fps, 320, 12);
                  return (
                    <span key={ci} style={{ position: 'relative', fontFamily: HAND, fontWeight: 700, fontSize: 76, lineHeight: 1.15, color: INK, opacity: p > 0 ? 1 : 0, display: 'inline-block', transform: `scale(${lerp(1.7, 1, Math.min(1, p))})` }}>
                      {ch === '通' && <span style={{ position: 'absolute', left: -20, right: -20, top: -26, textAlign: 'center', fontSize: 30, color: '#B3140E', whiteSpace: 'nowrap' }}>とお</span>}
                      {ch}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        )}
        {f >= ja.from && f <= ja.to + 6 && [0, 1, 2].map((i) => {
          const q = ((f - ja.from + i * 6) % 18) / 18;
          const r = 310 + q * 150;
          return <div key={i} style={{ position: 'absolute', left: 500 - r, top: 610 - r, width: r * 2, height: r * 2, borderRadius: 999, border: `8px solid ${YELLOW}`, opacity: (1 - q) * 0.75 }} />;
        })}
        <Tag x={560} y={915} w={770} rot={-2} s={viP}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 66, color: INK, lineHeight: 1.08, whiteSpace: 'nowrap', textAlign: 'center' }}>{vi.split(' ').slice(0, 3).join(' ')}<br />{vi.split(' ').slice(3).join(' ')}</div>
        </Tag>
      </Room>
      <Po tl={tl} mood={f >= viAt ? 'eureka' : beat.po} f={f} />
      <Chrome tl={tl} f={f} fps={fps} value={scene.props.wallet} at={scene.from - 99} />
      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

// ════════════════════════ 6. sy01_lick — Pô licks the 400-yen dish clean ════════════════════════
const Lick: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const k = f - scene.from;
  const { jp, price } = scene.props as { jp: string; price: number };
  const lickAt = cue(scene, 'lick') ?? scene.from + 50;
  const shineAt = cue(scene, 'shine') ?? lickAt + 60;
  const sweep = prog(k, 0, 14, io);
  const grab = prog(f, lickAt - 16, 14, io);
  const up = prog(f, shineAt, 12, Easing.out(Easing.back(2)));
  const licking = f >= lickAt && f < shineAt;
  const spin = f < lickAt ? 0 : f < shineAt ? Math.pow(f - lickAt, 1.35) * 5.5 : Math.pow(shineAt - lickAt, 1.35) * 5.5 + 40 * (1 - Math.exp(-(f - shineAt) / 6));
  const dx = 540 + (licking ? Math.sin((f - lickAt) * 0.9) * 26 : 0);
  const dy = lerp(lerp(570, 1330, grab), 830, up) + (licking ? Math.cos((f - lickAt) * 0.9) * 14 : 0);
  const dw = lerp(lerp(470, 330, grab), 420, up);
  const inFront = grab > 0.5;
  const dish = <Dish x={dx} y={dy} w={dw} rot={-12 + spin} fill={0} glow={prog(f, shineAt, 10)} />;
  return (
    <AbsoluteFill style={{ backgroundColor: '#2A1608', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transformOrigin: '540px 1150px', transform: `scale(${1 + prog(f, lickAt - 10, shineAt - lickAt + 10, Easing.linear) * 0.1 - up * 0.1})` }}>
        <Room f={f} ty={-40 + sweep * 120} rot={licking ? -(f - lickAt) * 0.12 : f >= shineAt ? -(shineAt - lickAt) * 0.12 : 0}>
          <P n="menu" x={540 - sweep * 1300} y={640} w={1010} rot={-3 - sweep * 30} op={sweep < 1 ? 1 : 0} />
          <P n="coaster" x={500 + sweep * 330} y={610 - sweep * 200} w={lerp(620, 250, sweep)} rot={-4 + sweep * 30} />
          <P n="glass" x={880 - sweep * 4} y={lerp(395, 400, sweep)} w={230} rot={14} />
          <P n="wallet-open" x={215} y={930} w={350} rot={-12} />
          <Tag x={lerp(-300, 290, sweep)} y={560} w={330} rot={lerp(-60, 8, sweep)} s={1}>
            <div style={{ ...MONO, fontSize: 74 }}>{jp}</div>
          </Tag>
          {!inFront && <div style={{ position: 'absolute', inset: 0, transform: `translateX(${(1 - sweep) * 900}px)` }}>{dish}</div>}
        </Room>
        <Po tl={tl} mood={f >= shineAt ? 'cry' : 'cheer'} f={f} rot={licking ? Math.sin((f - lickAt) * 0.9) * 5 : 0} />
        {inFront && <AbsoluteFill style={{ zIndex: 10 }}>{dish}</AbsoluteFill>}
        {licking && [0, 1, 2, 3, 4].map((i) => {
          const q = ((f - lickAt) * 0.07 + i / 5) % 1;
          const a = (i * 72 + (f - lickAt) * 9) * (Math.PI / 180);
          return <div key={i} style={{ position: 'absolute', left: dx + Math.cos(a) * (200 + q * 90) - 9, top: dy + Math.sin(a) * (200 + q * 90) - 14, width: 18, height: 28, borderRadius: '50% 50% 50% 50% / 30% 30% 70% 70%', backgroundColor: '#BFE6FF', border: `3px solid ${INK}`, opacity: 1 - q, zIndex: 11, transform: `rotate(${(a * 180) / Math.PI + 90}deg)` }} />;
        })}
        {f >= shineAt && (
          <AbsoluteFill style={{ zIndex: 12 }}>
            <SparkleField f={f} at={shineAt} points={[[330, 700, 70], [760, 690, 84], [300, 960, 56], [790, 980, 66], [540, 600, 60]]} color="#FFF3B0" />
            <Tag x={800} y={1010} w={270} rot={12 + Math.sin((f - shineAt) * 0.3) * 8 * Math.exp(-(f - shineAt) / 20)} s={pop(f, shineAt + 4, fps, 280, 10)}>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 70, color: '#B3140E', lineHeight: 1 }}>{yen(price)}</div>
            </Tag>
          </AbsoluteFill>
        )}
      </AbsoluteFill>
      <MangaSfx f={f} fps={fps} at={shineAt + 2} kind="kira" x={300} y={470} size={56} showVi={false} />
      <Chrome tl={tl} f={f} fps={fps} value={scene.props.wallet} at={scene.from - 99} />
      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = {
  sy01_drop: Drop,
  sy01_rewind: Rewind,
  sy01_receipt: Bill,
  sy01_seat: Seat,
  sy01_ask: Ask,
  sy01_lick: Lick,
};
