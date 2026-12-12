// Sets of episode sy04-zeikomi (series po-va-3000-yen). Register every set of this episode in SETS below; do not edit hooks.tsx.
// "Tiệm 100 yên mà Pô thiếu tiền": a money quiz at the self-checkout of a 100-yen shop.
// All scenery and props are painted gouache art (public/episodes/sy04-zeikomi/art, made with Codex image generation,
// keyed/trimmed by episodes/sy04-zeikomi/prep_art.py into art/t/). Code only moves them: camera, parallax, physics, text.
//   sy04_rush         hook — shop shelves pan one way, the checkout belt carries ten items the other way, red scanner beam,
//                     the total climbs 100…1.000 then jumps to 1.100 and the whole frame turns red.
//   sy04_tally        ten items × ¥100 on the counter, the sum on the machine screen gets struck out.
//   sy04_tag_quiz     a price tag under a magnifier (税抜 / 税込), two cash trays as options, coins drop as countdown,
//                     抜 pulls a 10-yen coin out of the tag / 込 keeps it inside a purse.
//   sy04_onigiri_quiz konbini: eat-in vs take-out, two receipts print side by side, Pô runs for the door.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from 'remotion';
import { CLAMP, EXIT, Caption, Headline, PoSprite, SetProps, TopBar, beatAt, cue, outlined, shake } from '../kit';
import { CheckDraw, ConfettiBurst, ImpactFrame, SpeedLines } from '../fx';
import { FONT, GREEN, INK, JP_SANS, RED, YELLOW, pop } from '../ui';
import { WalletTag, yen } from '../wallet';

const seed = (i: number, k = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const T = (id: string, name: string) => staticFile(`episodes/${id}/art/t/${name}.png`);
const BG = (id: string, name: string) => staticFile(`episodes/${id}/art/${name}.png`);
const BELT_ITEMS = Array.from({ length: 17 }, (_, i) => i);
const ITEMS = ['item-a0', 'item-b1', 'item-a1', 'item-b0', 'item-a2', 'item-b3', 'item-a3', 'item-b2', 'item-a4', 'item-b4'];
const SHADOW = 'drop-shadow(0 12px 8px rgba(30,16,8,0.4))';
const LED = '#B8FFD9';

type Opt = { label: string; vi: string };

/** A painted strip repeated sideways (every other tile mirrored so the seams match). `off` scrolls it. */
const Strip: React.FC<{ src: string; top: number; h: number; ratio: number; off: number; style?: React.CSSProperties }> = ({ src, top, h, ratio, off, style }) => {
  const tw = h * ratio;
  const first = Math.floor((-500 - off) / tw);
  const n = Math.ceil(2100 / tw) + 1;
  return (
    <div style={{ position: 'absolute', left: 0, top, width: 1080, height: h, ...style }}>
      {Array.from({ length: n }, (_, k) => {
        const i = first + k;
        return <Img key={i} src={src} style={{ position: 'absolute', left: off + i * tw - 0.5, top: 0, width: tw + 1, height: h, transform: i % 2 ? 'scaleX(-1)' : undefined }} />;
      })}
    </div>
  );
};

/** Warm grade + vignette so code-drawn text and painted art sit in one light. */
const Grade: React.FC<{ tint?: string; z?: number }> = ({ tint = 'rgba(255,190,120,0.08)', z = 17 }) => (
  <AbsoluteFill style={{ pointerEvents: 'none', zIndex: z, background: `radial-gradient(circle at 50% 45%, transparent 55%, rgba(30,16,8,0.42) 100%), linear-gradient(${tint}, ${tint})` }} />
);

/** Small yellow price sticker with the tiny tax word — the culprit of the whole episode. */
const Sticker: React.FC<{ price: string; jp?: string; size?: number; style?: React.CSSProperties }> = ({ price, jp, size = 40, style }) => (
  <div style={{ position: 'absolute', backgroundColor: '#FFE14D', border: `${Math.max(3, size * 0.09)}px solid ${INK}`, borderRadius: size * 0.22, padding: `${size * 0.05}px ${size * 0.26}px 0`, fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.15, color: RED, whiteSpace: 'nowrap', display: 'flex', alignItems: 'baseline', gap: size * 0.14, boxShadow: `0 ${size * 0.1}px 0 rgba(30,16,8,0.55)`, ...style }}>
    {price}
    {jp && <span style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: size * 0.42, color: INK }}>{jp}</span>}
  </div>
);

/** A painted coin with a number written on it. */
const Coin: React.FC<{ id: string; kind: 0 | 1; size: number; text?: string; style?: React.CSSProperties }> = ({ id, kind, size, text, style }) => (
  <div style={{ position: 'absolute', width: size, height: size, ...style }}>
    <Img src={T(id, `coin${kind}`)} style={{ position: 'absolute', inset: 0, width: size, height: size, objectFit: 'fill', filter: SHADOW }} />
    {text && (
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: size * (text.length > 2 ? 0.3 : 0.5), lineHeight: 1, paddingTop: size * 0.06, color: kind ? '#3B4350' : '#5A2E12', textShadow: '0 2px 0 rgba(255,255,255,0.55)' }}>{text}</div>
    )}
  </div>
);

/** Cash tray with an answer written over it. state: 0 idle, 1 correct, -1 wrong. */
const Tray: React.FC<{ id: string; label: string; badge: string; w: number; state?: number; f: number }> = ({ id, label, badge, w, state = 0, f }) => {
  const h = w * 0.393;
  const fs = Math.min(w * 0.26, (w * 1.2) / label.length);
  return (
    <div style={{ position: 'relative', width: w, height: h }}>
      <Img src={T(id, 'tray')} style={{ position: 'absolute', inset: 0, width: w, height: h, objectFit: 'fill', filter: `${SHADOW}${state > 0 ? ' drop-shadow(0 0 26px rgba(120,255,160,0.95))' : ''}` }} />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', ...outlined(Math.round(fs * 0.17)), fontSize: fs, color: state > 0 ? '#B9FFC9' : '#FFFFFF', transform: `scale(${state > 0 ? 1 + 0.04 * Math.sin(f * 0.4) : 1})` }}>{label}</div>
      <div style={{ position: 'absolute', left: -14, top: -22, width: 64, height: 64, borderRadius: 999, backgroundColor: state > 0 ? GREEN : YELLOW, border: `5px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 38, paddingTop: 4, color: state > 0 ? '#FFFFFF' : INK }}>{state > 0 ? '✓' : badge}</div>
    </div>
  );
};

/** Countdown: one coin drops onto a pile per second, the number of seconds left is written on it. */
const CoinCountdown: React.FC<{ id: string; f: number; fps: number; cd?: { from: number; sec: number }; x: number; y: number; hide?: boolean }> = ({ id, f, fps, cd, x, y, hide }) => {
  if (!cd || f < cd.from || hide) return null;
  return (
    <>
      {Array.from({ length: cd.sec }, (_, k) => {
        const at = cd.from + k * fps;
        if (f < at) return null;
        const p = pop(f, at, fps, 260, 9);
        const top = interpolate(p, [0, 1], [-320, y - k * 70]);
        return <Coin key={k} id={id} kind={1} size={240} text={String(cd.sec - k)} style={{ left: x - 120 + (k % 2 ? 34 : -20), top, transform: `rotate(${interpolate(p, [0, 1], [-200, k % 2 ? 9 : -7])}deg)`, zIndex: 22 + k }} />;
      })}
    </>
  );
};

const LocalCaption: React.FC<{ scene: SetProps['scene']; f: number; fps: number; bottom: number }> = ({ scene, f, fps, bottom }) => (
  <AbsoluteFill style={{ zIndex: 32, pointerEvents: 'none' }}>
    <Caption beat={beatAt(scene, f)} f={f} fps={fps} bottom={bottom} />
  </AbsoluteFill>
);

const useCam = (scene: SetProps['scene'], f: number, dir = 1, hits: (number | undefined)[] = []) => {
  const local = f - scene.from;
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });
  const enter = interpolate(local, [0, 12], [1.16, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const drift = dir * (Math.sin(f * 0.05) * 16 + interpolate(local, [0, scene.to - scene.from], [-26, 26]));
  const dx = shake(f, hits, 13);
  const cam = (depth: number) => `translate(${-drift * depth + dx}px, ${dx * 0.4}px) scale(${(1.05 + exit * 0.6) * enter})`;
  return { local, cam, exit, dx };
};

const Chrome: React.FC<{ tl: SetProps['tl']; scene: SetProps['scene']; f: number; fps: number; label?: string }> = ({ tl, scene, f, fps, label }) => (
  <>
    <TopBar tl={tl} hideUrl />
    <WalletTag value={scene.props.wallet ?? 1800} f={f} fps={fps} at={scene.from + 3} size={46} style={{ top: 262 }} />
    {label && (
      <div style={{ position: 'absolute', right: 56, top: 172, zIndex: 30, backgroundColor: RED, color: '#FFFFFF', border: `5px solid ${INK}`, borderRadius: 16, padding: '4px 22px 0', fontFamily: FONT, fontWeight: 900, fontSize: 40, lineHeight: 1.4, transform: `rotate(3deg) scale(${interpolate(pop(f, scene.from + 2, fps, 260, 11), [0, 1], [0.4, 1])})`, boxShadow: `0 6px 0 ${INK}` }}>{label}</div>
    )}
  </>
);

// ════════════════════════ 1. sy04_rush — hook: the total jumps past the money in Pô's paw ════════════════════════
export const Rush: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const id = tl.id;
  const beat = scene.beats[0];
  const local = f - scene.from;
  const shortAt = cue(scene, 'short') ?? scene.from + 48;
  const after = Math.max(0, f - shortAt);
  const hit = f >= shortAt ? Math.exp(-after / 6) : 0;
  const tag = scene.props.tag as { price: string; jp: string };
  // the belt runs flat out, then judders to a stop after the buzzer
  const run = Math.min(local, shortAt - scene.from) + (1 - Math.exp(-after / 9)) * 9;
  const beltOff = run * 30;
  const wallOff = -run * 18 - 300;
  const span = shortAt - scene.from - 4;
  const crossAt = (i: number) => ((i + 0.3) / 10) * span;
  const count = Math.max(1, Math.min(10, ITEMS.filter((_, i) => local >= crossAt(i)).length));
  const total = f >= shortAt ? (scene.props.total as number) : count * 100;
  const bump = Math.max(0, ...ITEMS.map((_, i) => (local >= crossAt(i) ? Math.exp(-(local - crossAt(i)) / 2.5) : 0)));
  const sh = shake(f, [shortAt], 34);
  const rot = interpolate(local, [0, 60], [-3.2, 2.6]) + hit * -2;
  const zoom = interpolate(local, [0, 60], [1.2, 1.07], CLAMP) + hit * 0.1;
  const bob = Math.sin(local * 0.21) * 46;
  const cam = `translate(${sh}px, ${bob + sh * 0.5}px) rotate(${rot}deg) scale(${zoom})`;
  const beamX = 540 + Math.sin(local * 0.42) * 430;
  const droop = pop(f, shortAt, fps, 120, 7);
  const BELT_TOP = 1215;
  return (
    <AbsoluteFill style={{ backgroundColor: '#1A1208', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: cam, transformOrigin: '50% 60%' }}>
        <Strip src={BG(id, 'bg-shop')} top={-260} h={1540} ratio={1.5} off={wallOff} />
        <div style={{ position: 'absolute', left: -300, right: -300, top: BELT_TOP - 70, height: 110, background: 'linear-gradient(180deg, transparent, rgba(20,10,5,0.75))' }} />
      </AbsoluteFill>
      {/* Pô behind the belt, holding the only banknote he has */}
      <AbsoluteFill style={{ transform: `translate(${sh * 0.6}px, ${sh * 0.3}px)`, zIndex: 5 }}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={{ left: 20, top: 610, width: 680, height: 680, transform: `scale(${1 + hit * 0.06})` }} />
        <div style={{ position: 'absolute', left: 500, top: 965, width: 330, height: 150, transformOrigin: '8% 60%', transform: `rotate(${interpolate(droop, [0, 1], [-14 + Math.sin(f * 0.5) * 5, 62])}deg)`, filter: f >= shortAt ? 'saturate(0.55) brightness(0.9)' : undefined }}>
          <Img src={T(id, 'note')} style={{ position: 'absolute', inset: 0, width: 330, height: 150, objectFit: 'fill', filter: SHADOW }} />
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 64, paddingTop: 8, color: '#2B3F63' }}>{yen(scene.props.have ?? 1000).slice(1)}</div>
        </div>
      </AbsoluteFill>
      {/* the checkout belt, in front of Pô, running against the camera pan */}
      <AbsoluteFill style={{ transform: cam, transformOrigin: '50% 60%', zIndex: 8 }}>
        <Strip src={T(id, 'belt')} top={BELT_TOP} h={560} ratio={2.5} off={beltOff - 700} style={{ filter: 'brightness(1.25) contrast(1.15)' }} />
        <div style={{ position: 'absolute', left: -300, right: -300, top: BELT_TOP + 555, height: 400, backgroundColor: '#20140C' }} />
        {BELT_ITEMS.map((i) => {
          const name = ITEMS[i % 10];
          const x = 540 + (run - crossAt(i)) * 30;
          if (x < -400 || x > 1500) return null;
          const lane = i % 2;
          const s = 250 + seed(i, 2) * 40;
          const y = BELT_TOP + (lane ? 300 : 120) + Math.sin(local * 0.9 + i) * 5;
          const scanned = Math.abs(x - beamX) < 90 ? 1 : 0;
          return (
            <div key={i} style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, transform: `rotate(${(seed(i, 5) - 0.5) * 26}deg)`, zIndex: lane ? 3 : 2 }}>
              <Img src={T(id, name)} style={{ width: s, height: s, objectFit: 'contain', filter: `${SHADOW}${scanned ? ' brightness(1.25) sepia(0.6) hue-rotate(-40deg) saturate(2.4)' : ''}` }} />
              <Sticker price={tag.price} jp={tag.jp} size={38} style={{ left: s * 0.42, top: s * 0.64, transform: 'rotate(-7deg)' }} />
            </div>
          );
        })}
        {/* scanner beam sweeping the belt */}
        <div style={{ position: 'absolute', left: beamX - 130, top: BELT_TOP - 30, width: 260, height: 640, background: 'linear-gradient(90deg, transparent, rgba(255,40,40,0.34) 45%, rgba(255,60,60,0.34) 55%, transparent)', mixBlendMode: 'screen', zIndex: 5 }} />
        <div style={{ position: 'absolute', left: beamX - 5, top: BELT_TOP - 30, width: 10, height: 640, backgroundColor: '#FF3B3B', boxShadow: '0 0 26px 10px rgba(255,40,40,0.8)', zIndex: 6 }} />
      </AbsoluteFill>
      {/* the machine screen with the running total */}
      <div style={{ position: 'absolute', left: 600, top: 650, width: 460, height: 285, transform: `translate(${sh}px, ${Math.sin(local * 0.3) * 6}px) rotate(${4 - hit * 7}deg) scale(${1 + bump * 0.07 + hit * 0.16})`, transformOrigin: '50% 100%', zIndex: 12 }}>
        <Img src={T(id, 'screen')} style={{ position: 'absolute', inset: 0, width: 460, height: 285, objectFit: 'fill', filter: SHADOW }} />
        <div style={{ position: 'absolute', left: '7%', right: '7%', top: '11%', bottom: '13%', borderRadius: 8, backgroundColor: f >= shortAt ? 'rgba(214,40,40,0.92)' : 'transparent', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, lineHeight: 1, color: f >= shortAt ? '#FFE9A8' : '#8FB6FF', letterSpacing: 2 }}>{f >= shortAt ? 'THIẾU ¥100!' : `TỔNG · ${count} MÓN`}</div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 104, lineHeight: 1.1, color: f >= shortAt ? '#FFFFFF' : LED, textShadow: f >= shortAt ? 'none' : `0 0 18px ${LED}` }}>{yen(total)}</div>
        </div>
      </div>
      {/* one light change for the whole frame on "thiếu tiền" */}
      {f >= shortAt && <AbsoluteFill style={{ backgroundColor: '#FF2A2A', mixBlendMode: 'multiply', opacity: interpolate(after, [0, 3, 30], [0.75, 0.6, 0.5], CLAMP), zIndex: 10, pointerEvents: 'none' }} />}
      {f >= shortAt && <SpeedLines f={f} at={shortAt} color="#FFE1D6" opacity={0.5 * Math.max(0, 1 - after / 16)} count={30} cx={830} cy={740} innerR={300} />}
      <ImpactFrame f={f} at={shortAt} accent={RED} cx={830} cy={740} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(20,10,5,0.5) 0%, rgba(20,10,5,0.28) 22%, transparent 34%)', zIndex: 13, pointerEvents: 'none' }} />
      <AbsoluteFill style={{ zIndex: 14 }}>
        <Headline scene={scene} f={f} fps={fps} top={172} size={170} accent={YELLOW} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** bg-checkout.png (1024×1536) laid over the 1080×1920 frame by height: 1280×1920 at x = -100. Screen ≈ x167–935, y288–747; counter top ≈ y800–1000. */
const Checkout: React.FC<{ id: string; transform: string }> = ({ id, transform }) => (
  <AbsoluteFill style={{ transform, transformOrigin: '50% 50%' }}>
    <Img src={BG(id, 'bg-checkout')} style={{ position: 'absolute', left: -100, top: 0, width: 1280, height: 1920 }} />
  </AbsoluteFill>
);

// ════════════════════════ 2. sy04_tally — ten items, one banknote, and the machine still says no ════════════════════════
export const Tally: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const id = tl.id;
  const beat = beatAt(scene, f);
  const t = (n: string) => cue(scene, n);
  const noteAt = t('note') ?? scene.from + 6;
  const itemsAt = t('items') ?? scene.from + 30;
  const strikeAt = t('strike') ?? scene.from + 80;
  const threeAt = t('three') ?? scene.to + 999;
  const { cam } = useCam(scene, f, 1, [strikeAt, threeAt]);
  const tag = scene.props.tag as { price: string; jp: string };
  const struck = f >= strikeAt;
  const sK = interpolate(f, [strikeAt, strikeAt + 7], [0, 1], CLAMP);
  const third = f >= threeAt;
  const sweep = pop(f, threeAt, fps, 160, 14);
  const nShown = Math.max(0, Math.min(10, Math.floor((f - itemsAt) / 3) + 1));
  // slow push toward Pô while he dares the viewer
  const push = third ? interpolate(f, [threeAt, scene.to - EXIT], [1, 1.09], CLAMP) : 1;
  return (
    <AbsoluteFill style={{ backgroundColor: '#1A1208', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: '50% 70%' }}>
        <Checkout id={id} transform={cam(0.5)} />
        <AbsoluteFill style={{ transform: cam(0.5), transformOrigin: '50% 50%', zIndex: 2 }}>
          {/* the machine's screen */}
          <div style={{ position: 'absolute', left: 177, top: 298, width: 748, height: 440, borderRadius: 14, backgroundColor: struck && !third ? 'rgba(190,30,30,0.88)' : 'transparent', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            {!third && f >= itemsAt && (
              <div style={{ position: 'relative', fontFamily: FONT, fontWeight: 900, fontSize: 104, lineHeight: 1.1, color: struck ? 'rgba(255,255,255,0.75)' : LED, textShadow: struck ? 'none' : `0 0 18px ${LED}`, whiteSpace: 'nowrap', transform: `scale(${struck ? 0.7 : 1})` }}>
                {nShown} × 100 = {yen(nShown * 100).slice(1)}
                {struck && <div style={{ position: 'absolute', left: -10, top: '46%', height: 14, width: `${sK * 104}%`, backgroundColor: '#FFE14D', borderRadius: 8, transform: 'rotate(-4deg)' }} />}
              </div>
            )}
            {!third && struck && (
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 190, lineHeight: 1, color: '#FFFFFF', transform: `scale(${interpolate(pop(f, strikeAt + 3, fps, 300, 9), [0, 1], [2.4, 1])})`, opacity: f >= strikeAt + 3 ? 1 : 0 }}>{yen(scene.props.total)}</div>
            )}
            {!third && f < itemsAt && <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 170, color: LED, textShadow: `0 0 18px ${LED}`, opacity: f >= noteAt ? 1 : 0.25, transform: `scale(${interpolate(pop(f, noteAt, fps, 260, 9), [0, 1], [0.8, 1])})` }}>¥1.000</div>}
            {third &&
              [0, 1, 2].map((i) => {
                const p = pop(f, threeAt + 3 + i * 4, fps, 240, 10);
                const hopY = -Math.abs(Math.sin(Math.max(0, f - threeAt - 20) * 0.17 - i * 1.05)) * 34;
                return (
                  <div key={i} style={{ position: 'absolute', left: 40 + i * 232, top: 70, width: 208, height: 290, opacity: p > 0 ? 1 : 0, transform: `translateY(${(1 - p) * -500 + hopY}px) rotate(${(i - 1) * 6 + Math.sin(f * 0.12 + i) * 4}deg)` }}>
                    <Img src={T(id, 'price-tag')} style={{ position: 'absolute', inset: 0, width: 208, height: 290, objectFit: 'fill', filter: SHADOW }} />
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: 50, fontFamily: FONT, fontWeight: 900, color: INK, lineHeight: 1 }}>
                      <span style={{ fontSize: 38, color: RED }}>CÂU</span>
                      <span style={{ fontSize: 140 }}>{i + 1}</span>
                    </div>
                  </div>
                );
              })}
          </div>
          {/* ten items land on the counter, each with its ¥100 sticker */}
          {ITEMS.map((name, i) => {
            const at = itemsAt + i * 3;
            const p = pop(f, at, fps, 260, 11);
            if (p <= 0) return null;
            const col = i % 5;
            const row = Math.floor(i / 5);
            const x = 110 + col * 215 + (row ? 50 : 0);
            const y = 800 + row * 150;
            const out = third ? sweep : 0;
            if (out > 0.98) return null;
            return (
              <div key={i} style={{ position: 'absolute', left: x - 105, top: y - 105 + (1 - p) * -700, width: 210, height: 210, transform: `translateX(${out * (col < 2.5 ? -1000 : 1000)}px) rotate(${(seed(i, 7) - 0.5) * 18 + out * 200}deg) scale(${struck && !third ? 1 + 0.04 * Math.sin(f * 0.6 + i) : 1})`, zIndex: 3 + row }}>
                <Img src={T(id, name)} style={{ width: 210, height: 210, objectFit: 'contain', filter: SHADOW }} />
                <Sticker price={tag.price} jp={tag.jp} size={38} style={{ left: 48, top: 140, transform: 'rotate(-6deg)' }} />
              </div>
            );
          })}
        </AbsoluteFill>
        <AbsoluteFill style={{ transform: cam(0.9), transformOrigin: '50% 50%', zIndex: 6 }}>
          <div style={{ position: 'absolute', left: 250, top: 1770, width: 580, height: 60, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(30,16,8,0.45), transparent 70%)' }} />
          <PoSprite tl={tl} mood={beat.po} k={f} style={{ left: 190, top: 1195, width: 660, height: 660 }} />
          {(() => {
            const p = pop(f, noteAt, fps, 220, 10);
            const d = pop(f, strikeAt, fps, 120, 7);
            return (
              <div style={{ position: 'absolute', left: 700, top: 1370, width: 310, height: 142, opacity: p > 0 ? 1 : 0, transformOrigin: '6% 60%', transform: `scale(${interpolate(p, [0, 1], [0.3, 1])}) rotate(${interpolate(d, [0, 1], [-12 + Math.sin(f * 0.3) * 5, 58])}deg)`, filter: struck ? 'saturate(0.6)' : undefined }}>
                <Img src={T(id, 'note')} style={{ position: 'absolute', inset: 0, width: 310, height: 142, objectFit: 'fill', filter: SHADOW }} />
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 58, paddingTop: 8, color: '#2B3F63' }}>1.000</div>
              </div>
            );
          })()}
        </AbsoluteFill>
      </AbsoluteFill>
      {struck && !third && <AbsoluteFill style={{ backgroundColor: '#FF2A2A', mixBlendMode: 'multiply', opacity: interpolate(f, [strikeAt, strikeAt + 3, strikeAt + 40], [0.5, 0.36, 0.22], CLAMP), zIndex: 9, pointerEvents: 'none' }} />}
      <Grade />
      <Chrome tl={tl} scene={scene} f={f} fps={fps} />
      <LocalCaption scene={scene} f={f} fps={fps} bottom={1250} />
    </AbsoluteFill>
  );
};

// ════════════════════════ 3. sy04_tag_quiz — the price tag under the magnifier ════════════════════════
export const TagQuiz: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const id = tl.id;
  const { label, kind, price, jp, kana, meaning, answer } = scene.props as { label: string; kind: 'nuki' | 'komi'; price: number; jp: string; kana: string; meaning: string; answer: number };
  const options = scene.props.options as Opt[];
  const [bq, ba] = scene.beats;
  const t = (n: string) => cue(scene, n);
  const beat = beatAt(scene, f);
  const inAns = f >= ba.from;
  const lensAt = t('lens') ?? bq.from + 30;
  const optAt = [t('optA') ?? bq.from + 60, t('optB') ?? bq.from + 70];
  const meanAt = t('mean') ?? ba.from + 30;
  const coinAt = t('coin') ?? ba.from + 60;
  const nuki = kind === 'nuki';
  const { cam, local } = useCam(scene, f, nuki ? 1 : -1, [ba.from, nuki ? coinAt + 11 : meanAt + 10]);
  const ansP = pop(f, ba.from, fps, 190, 12);
  const lensP = pop(f, lensAt, fps, 150, 13);
  const jaOn = !!bq.ja && f >= bq.ja.from && f <= bq.ja.to + 6;
  const TW = 760;
  const TH = 367;
  const tagX = interpolate(ansP, [0, 1], [60, 160]);
  const tagY = 345;
  const swing = Math.sin(local * 0.14) * 9 * Math.exp(-local / 26) + Math.sin(f * 0.06) * 1.2;
  const tagIn = pop(f, scene.from + 1, fps, 150, 11);
  const R = 150; // lens glass radius
  const lensS = interpolate(lensP, [0, 1], [0.7, 1]) * (jaOn ? 1.07 + 0.03 * Math.sin(f * 0.8) : 1);
  const lensX = interpolate(lensP, [0, 1], [-220, 772]);
  const lensY = interpolate(lensP, [0, 1], [980, 628]) + Math.sin(f * 0.11) * 8;
  const meanP = pop(f, meanAt, fps, 220, 11);
  const trayW = 440;
  const trayH = trayW * 0.393;
  const trayY = 806;
  const trayX = (i: number) => (i === 0 ? 70 : 570);
  const ansTrayX = interpolate(ansP, [0, 1], [trayX(answer), 320]);
  const wallOff = nuki ? -260 - local * 0.6 : -1900 + local * 0.6;
  // where the big kanji sits on the tag once the answer is out
  const kx = 160 + TW * 0.72;
  const ky = tagY + TH * 0.42;
  // 10-yen coin: 抜 pulls it out of the tag and it lands in the tray at the till; 込 keeps it inside the purse
  let cx = 0;
  let cy = 0;
  let coinRot = 0;
  const coinShow = inAns && f >= meanAt;
  const landed = nuki ? f >= coinAt + 11 : f >= meanAt + 10;
  if (coinShow && nuki) {
    const x0 = interpolate(meanP, [0, 1], [kx, 905]);
    const y0 = interpolate(meanP, [0, 1], [ky, 328]) + (f < coinAt ? Math.sin(f * 0.25) * 8 : 0);
    const k = interpolate(f, [coinAt, coinAt + 11], [0, 1], CLAMP);
    const bounce = landed ? -Math.abs(Math.sin((f - coinAt - 11) * 0.7)) * 30 * Math.exp(-(f - coinAt - 11) / 5) : 0;
    cx = x0 + (808 - x0) * k;
    cy = y0 + (trayY + trayH * 0.3 - y0) * k - Math.sin(k * Math.PI) * 120 + bounce;
    coinRot = k * 360;
  }
  if (coinShow && !nuki) {
    const k = interpolate(f, [meanAt, meanAt + 10], [0, 1], { ...CLAMP, easing: Easing.in(Easing.quad) });
    cx = kx + (905 - kx) * k;
    cy = ky + (762 - ky) * k - Math.sin(k * Math.PI) * 150;
    coinRot = k * 320;
  }
  const trayBump = landed && nuki ? Math.exp(-(f - coinAt - 11) / 5) * 0.1 : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: '#1A1208', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: cam(0.4), transformOrigin: '50% 50%' }}>
        <Strip src={BG(id, 'bg-shop')} top={-120} h={2160} ratio={1.5} off={wallOff} style={{ filter: `blur(7px) brightness(0.5) saturate(0.85)${nuki ? '' : ' hue-rotate(-18deg)'}` }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, transparent 40%, rgba(16,9,4,0.62) 62%, rgba(16,9,4,0.78) 100%)' }} />
      <AbsoluteFill style={{ transform: cam(1), transformOrigin: '50% 50%', zIndex: 4 }}>
        {/* the price tag */}
        <div style={{ position: 'absolute', left: tagX, top: tagY, width: TW, height: TH, transformOrigin: '50% 0', transform: `translateY(${(1 - tagIn) * -800}px) rotate(${-2.5 + swing}deg)` }}>
          <Img src={T(id, 'price-tag')} style={{ position: 'absolute', inset: 0, width: TW, height: TH, objectFit: 'fill', filter: SHADOW }} />
          {!inAns ? (
            <>
              <div style={{ position: 'absolute', left: 44, top: TH * 0.25, fontFamily: FONT, fontWeight: 900, fontSize: 184, lineHeight: 1.1, color: INK, letterSpacing: -2 }}>{yen(price)}</div>
              <div style={{ position: 'absolute', left: TW * 0.76, top: TH * 0.7, fontFamily: JP_SANS, fontWeight: 900, fontSize: 46, color: INK }}>{jp}</div>
            </>
          ) : (
            <>
              <div style={{ position: 'absolute', left: 40, top: TH * 0.22, fontFamily: FONT, fontWeight: 900, fontSize: 136, lineHeight: 1.1, color: INK, letterSpacing: -2 }}>{yen(price)}</div>
              <div style={{ position: 'absolute', left: TW * 0.53, top: TH * 0.2, fontFamily: JP_SANS, fontWeight: 900, fontSize: 128, lineHeight: 1.15, color: RED, whiteSpace: 'nowrap', transform: `scale(${interpolate(ansP, [0, 1], [0.4, 1]) * (1 + 0.08 * Math.exp(-Math.max(0, f - meanAt) / 5) * (f >= meanAt ? 1 : 0))})`, transformOrigin: '50% 50%' }}>{jp}</div>
              <div style={{ position: 'absolute', left: 0, right: 0, top: TH * 0.66, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 70, lineHeight: 1.2, color: INK, opacity: meanP > 0 ? 1 : 0, transform: `scale(${interpolate(meanP, [0, 1], [0.5, 1])})` }}>
                = <span style={{ backgroundColor: '#FFE14D', padding: '0 14px', borderRadius: 12 }}>{meaning}</span>
              </div>
            </>
          )}
        </div>
        {inAns && !nuki && <CheckDraw f={f} at={coinAt} x={975} y={395} size={160} />}
        {/* magnifier slides to the two small characters and blows them up */}
        {!inAns && lensP > 0 && (
          <div style={{ position: 'absolute', left: lensX - R, top: lensY - R, width: R * 2, height: R * 2, transform: `scale(${lensS})`, zIndex: 8 }}>
            <div style={{ position: 'absolute', inset: R * 0.03, borderRadius: 999, backgroundColor: '#FFF8E4', boxShadow: 'inset 0 0 40px rgba(120,80,30,0.35)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              <div style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 124, lineHeight: 1.05, color: RED, whiteSpace: 'nowrap' }}>{jp}</div>
              <div style={{ fontFamily: JP_SANS, fontWeight: 800, fontSize: 42, lineHeight: 1.1, color: INK, opacity: bq.ja && f >= bq.ja.from ? 1 : 0 }}>{kana}</div>
            </div>
            <Img src={T(id, 'magnifier')} style={{ position: 'absolute', left: -R * 0.23, top: -R * 0.155, width: R * 3.33, filter: SHADOW }} />
          </div>
        )}
        {inAns && !nuki && meanP > 0 && (
          <Img src={T(id, 'pouch')} style={{ position: 'absolute', left: 780, top: 730, width: 250, filter: SHADOW, transformOrigin: '50% 100%', transform: `scale(${interpolate(meanP, [0, 1], [0.3, 1]) * (1 + (landed ? Math.exp(-(f - meanAt - 10) / 4) * 0.14 : 0))}) rotate(${Math.sin(f * 0.2) * 3}deg)`, zIndex: 11 }} />
        )}
        {coinShow && (
          <div style={{ position: 'absolute', left: cx - 80, top: cy - 80, width: 160, height: 160, zIndex: nuki ? 15 : 10 }}>
            <Coin id={id} kind={0} size={160} text="10" style={{ transform: `rotate(${coinRot}deg)` }} />
            {nuki && f < coinAt && <Sticker price="+ THUẾ" size={40} style={{ left: -210, top: 50, transform: 'rotate(-6deg)' }} />}
          </div>
        )}
        {/* trays */}
        {options.map((o, i) => {
          const isAns = i === answer;
          const p = pop(f, optAt[i], fps, 220, 11);
          if (p <= 0 && !(inAns && isAns)) return null;
          if (inAns && !isAns) {
            const k = Math.min(1, (f - ba.from) / 12);
            if (k >= 1) return null;
            return (
              <div key={i} style={{ position: 'absolute', left: trayX(i), top: trayY + k * k * 1100, transform: `rotate(${k * (i ? 50 : -50)}deg)`, opacity: 1 - k * 0.5, zIndex: 12 }}>
                <Tray id={id} label={o.label} badge={'AB'[i]} w={trayW} state={-1} f={f} />
              </div>
            );
          }
          return (
            <div key={i} style={{ position: 'absolute', left: inAns ? ansTrayX : trayX(i), top: inAns ? trayY : trayY + (1 - p) * 300, transform: `scale(${inAns ? 1 + 0.1 * ansP + trayBump : interpolate(p, [0, 1], [0.5, 1])}) rotate(${inAns ? 0 : i ? 2 : -2}deg)`, zIndex: 12 }}>
              <Tray id={id} label={o.label} badge={'AB'[i]} w={trayW} state={inAns ? 1 : 0} f={f} />
            </div>
          );
        })}
        {inAns && nuki && landed && <Sticker price="¥100 + ¥10 thuế" size={38} style={{ left: 150, top: 714, transform: `rotate(-5deg) scale(${interpolate(pop(f, coinAt + 11, fps, 260, 10), [0, 1], [0.4, 1])})`, zIndex: 14 }} />}
        {inAns && !nuki && landed && <Sticker price="thuế nằm sẵn trong giá" size={36} style={{ left: 150, top: 718, transform: `rotate(-4deg) scale(${interpolate(pop(f, meanAt + 10, fps, 260, 10), [0, 1], [0.4, 1])})`, zIndex: 14 }} />}
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: cam(0.9), transformOrigin: '50% 50%', zIndex: 6 }}>
        <div style={{ position: 'absolute', left: 110, top: 1775, width: 580, height: 60, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,0.6), transparent 70%)' }} />
        <PoSprite tl={tl} mood={beat.po} k={f} style={{ left: 60, top: 1195, width: 660, height: 660 }} />
        <CoinCountdown id={id} f={f} fps={fps} cd={bq.countdown} x={850} y={1490} hide={inAns} />
      </AbsoluteFill>
      <ConfettiBurst f={f} at={ba.from + 1} cx={540} cy={880} />
      <Grade tint={nuki ? 'rgba(255,190,120,0.08)' : 'rgba(120,220,170,0.08)'} />
      <Chrome tl={tl} scene={scene} f={f} fps={fps} label={label} />
      <LocalCaption scene={scene} f={f} fps={fps} bottom={1250} />
    </AbsoluteFill>
  );
};

// ════════════════════════ 4. sy04_onigiri_quiz — eat in or take out ════════════════════════
export const OnigiriQuiz: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const id = tl.id;
  const { label, jp, kana, meaning, answer } = scene.props as { label: string; jp: string; kana: string; meaning: string; answer: number };
  const options = scene.props.options as Opt[];
  const bills = scene.props.bills as { title: string; rate: string; total: string }[];
  const [bq, ba] = scene.beats;
  const t = (n: string) => cue(scene, n);
  const beat = beatAt(scene, f);
  const inAns = f >= ba.from;
  const oniAt = t('onigiri') ?? bq.from + 20;
  const sitAt = t('sit') ?? bq.from + 70;
  const optAt = [t('optA') ?? bq.from + 100, t('optB') ?? bq.from + 110];
  const billAt = [t('billA') ?? ba.from + 20, t('billB') ?? ba.from + 60];
  const runAt = t('run') ?? ba.from + 110;
  const { cam } = useCam(scene, f, -1, [ba.from, billAt[0] + 14, billAt[1] + 14]);
  const oniP = pop(f, oniAt, fps, 200, 10);
  const sitP = interpolate(f, [sitAt, sitAt + 12], [0, 1], CLAMP);
  const sitPop = pop(f, sitAt + 6, fps, 260, 9);
  const runP = interpolate(f, [runAt, runAt + 16], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.cubic) });
  const ran = f >= runAt;
  const shrink = pop(f, runAt, fps, 170, 14);
  const jaAt = ba.ja ? ba.ja.from - 2 : undefined;
  const jaOn = jaAt !== undefined && f >= jaAt;
  const jaP = pop(f, jaAt, fps, 220, 10);
  const trayW = 440;
  const trayY = 806;
  const trayX = (i: number) => (i === 0 ? 70 : 570);
  const poS = inAns ? interpolate(runP, [0, 1], [660, 560]) : 660;
  const poX = inAns ? interpolate(runP, [0, 1], [200, -40]) : 200;
  const hop = ran ? Math.abs(Math.sin((f - runAt) * 0.55)) * 36 * (runP < 1 ? 1 : 0.4) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: '#1A1208', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: cam(0.5), transformOrigin: '50% 50%' }}>
        <Img src={BG(id, 'bg-konbini')} style={{ position: 'absolute', left: -100, top: 0, width: 1280, height: 1920, filter: 'brightness(0.74)' }} />
        {/* dusk light pours in when the door slides open for Pô */}
        {ran && <div style={{ position: 'absolute', left: -100, top: 0, width: 900, height: 1920, background: 'radial-gradient(ellipse 70% 45% at 0% 45%, rgba(130,180,255,0.6), transparent 100%)', opacity: runP, mixBlendMode: 'screen' }} />}
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: cam(1), transformOrigin: '50% 50%', zIndex: 4 }}>
        {/* question: one onigiri, two ways to go */}
        {!inAns && oniP > 0 && (
          <>
            <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
              <path d="M 400 470 C 250 450 130 500 110 640" fill="none" stroke={INK} strokeWidth="24" strokeLinecap="round" opacity={oniP} />
              <path d="M 400 470 C 250 450 130 500 110 640" fill="none" stroke="#CFE0FF" strokeWidth="12" strokeLinecap="round" strokeDasharray="6 30" opacity={oniP} />
              <path d="M 690 470 C 850 450 960 500 980 640" fill="none" stroke={INK} strokeWidth="30" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - sitP} />
              <path d="M 690 470 C 850 450 960 500 980 640" fill="none" stroke={YELLOW} strokeWidth="16" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - sitP} />
            </svg>
            <div style={{ position: 'absolute', left: 360, top: 335, width: 360, height: 328, transform: `scale(${interpolate(oniP, [0, 1], [0.2, 1])}) rotate(${Math.sin(f * 0.1) * 4}deg)` }}>
              <Img src={T(id, 'onigiri')} style={{ width: 360, height: 328, objectFit: 'fill', filter: SHADOW }} />
              <Sticker price="¥100" jp="税抜" size={50} style={{ left: 170, top: 232, transform: 'rotate(-6deg)' }} />
            </div>
            <div style={{ position: 'absolute', left: 76, top: 672, ...outlined(12), fontSize: 62, color: '#CFE0FF', opacity: oniP > 0 ? 1 : 0, transform: `rotate(-4deg) scale(${interpolate(oniP, [0, 1], [0.4, 1])})`, transformOrigin: '0 50%' }}>mang về</div>
            <div style={{ position: 'absolute', right: 84, top: 668, ...outlined(13), fontSize: 68, color: YELLOW, opacity: sitPop > 0 ? 1 : 0, transform: `rotate(3deg) scale(${interpolate(sitPop, [0, 1], [0.4, 1])})`, transformOrigin: '100% 50%' }}>ăn tại tiệm</div>
          </>
        )}
        {!inAns &&
          options.map((o, i) => {
            const p = pop(f, optAt[i], fps, 220, 11);
            if (p <= 0) return null;
            return (
              <div key={i} style={{ position: 'absolute', left: trayX(i), top: trayY + (1 - p) * 300, transform: `scale(${interpolate(p, [0, 1], [0.5, 1])}) rotate(${i ? 2 : -2}deg)`, zIndex: 12 }}>
                <Tray id={id} label={o.label} badge={'AB'[i]} w={trayW} f={f} />
              </div>
            );
          })}
        {/* answer: two receipts print side by side; they shrink up when the phrase comes */}
        {inAns && (
          <div style={{ position: 'absolute', left: 0, top: 335, width: 1080, height: 560, transformOrigin: '50% 0', transform: `scale(${1 - shrink * 0.3})`, zIndex: 10 }}>
            {bills.map((b, i) => {
              const p = interpolate(f, [billAt[i], billAt[i] + 14], [0, 1], CLAMP);
              if (p <= 0) return null;
              const W = 400;
              const H = 560;
              const hot = i === 0;
              return (
                <div key={i} style={{ position: 'absolute', left: i === 0 ? 96 : 584, top: 0, width: W, height: H, overflow: 'hidden', transform: `rotate(${i ? 2.5 : -2.5}deg)`, transformOrigin: '50% 0' }}>
                  <div style={{ position: 'absolute', left: 0, top: (p - 1) * H, width: W, height: H, transform: `translateX(${p < 1 ? Math.sin(f * 2.2) * 3 : 0}px)` }}>
                    <Img src={T(id, 'receipt')} style={{ position: 'absolute', inset: 0, width: W, height: H, objectFit: 'fill' }} />
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: H * 0.11, fontFamily: FONT, color: INK, lineHeight: 1.1 }}>
                      <div style={{ fontWeight: 900, fontSize: 50 }}>{b.title}</div>
                      <div style={{ width: '62%', borderTop: `5px dashed rgba(48,28,18,0.4)`, margin: '12px 0 10px' }} />
                      <div style={{ fontWeight: 800, fontSize: 38, color: '#6B4A33' }}>¥100 + thuế</div>
                      <div style={{ fontWeight: 900, fontSize: 124, color: hot ? RED : '#2F5FB8' }}>{b.rate}</div>
                      <div style={{ width: '62%', borderTop: `5px dashed rgba(48,28,18,0.4)`, margin: '2px 0 8px' }} />
                      <div style={{ fontWeight: 900, fontSize: 112, color: hot ? RED : '#2F5FB8' }}>{b.total}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {inAns && f < billAt[0] + 6 && (
          <div style={{ position: 'absolute', left: 320, top: 560, transform: `scale(${interpolate(pop(f, ba.from, fps, 200, 11), [0, 1], [0.5, 1.2])})`, opacity: interpolate(f, [billAt[0], billAt[0] + 6], [1, 0], CLAMP), zIndex: 12 }}>
            <Tray id={id} label={options[answer].label} badge="B" w={trayW} state={1} f={f} />
          </div>
        )}
        {inAns && !ran && <Sticker price="ĐẮT HƠN ¥2" size={50} style={{ left: 120, top: 905, transform: `rotate(-5deg) scale(${interpolate(pop(f, billAt[1] + 14, fps, 260, 10), [0, 1], [0, 1])})`, zIndex: 14 }} />}
        {/* the phrase that saves two yen */}
        {jaOn && (
          <>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 742, textAlign: 'center', transform: `scale(${interpolate(jaP, [0, 1], [0.4, 1])})`, zIndex: 16 }}>
              <span style={{ ...outlined(18), fontFamily: JP_SANS, fontWeight: 900, fontSize: 132, color: '#FFFFFF' }}>{jp}</span>
            </div>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 916, textAlign: 'center', zIndex: 16, opacity: jaP > 0 ? 1 : 0 }}>
              <span style={{ ...outlined(10), fontFamily: JP_SANS, fontWeight: 800, fontSize: 54, color: '#DCE8FF' }}>{kana}</span>
              <span style={{ ...outlined(12), fontSize: 62, color: YELLOW }}> = {meaning}</span>
            </div>
          </>
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: cam(0.9), transformOrigin: '50% 50%', zIndex: 6 }}>
        <div style={{ position: 'absolute', left: poX + 40, top: 1775, width: poS - 80, height: 56, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(10,6,3,0.5), transparent 70%)' }} />
        <PoSprite tl={tl} mood={ran ? 'cheer' : beat.po} k={f} style={{ left: poX, top: 1195 + (660 - poS) - hop, width: poS, height: poS, transform: ran ? 'scaleX(-1)' : undefined }} />
        {ran && <Img src={T(id, 'onigiri')} style={{ position: 'absolute', left: poX + poS * 0.6, top: 1195 + (660 - poS) + poS * 0.44 - hop, width: 190, filter: SHADOW, transform: `rotate(${Math.sin(f * 0.4) * 8}deg)` }} />}
        <CoinCountdown id={id} f={f} fps={fps} cd={bq.countdown} x={880} y={1490} hide={inAns} />
      </AbsoluteFill>
      <ConfettiBurst f={f} at={ba.from + 1} cx={540} cy={700} />
      <Grade tint="rgba(120,150,255,0.08)" />
      <Chrome tl={tl} scene={scene} f={f} fps={fps} label={label} />
      <LocalCaption scene={scene} f={f} fps={fps} bottom={1250} />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = {
  sy04_rush: Rush,
  sy04_tally: Tally,
  sy04_tag_quiz: TagQuiz,
  sy04_onigiri_quiz: OnigiriQuiz,
};
