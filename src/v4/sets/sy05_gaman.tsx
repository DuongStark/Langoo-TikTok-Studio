// sy05-gaman — "Bạn thân dán lên trán Pô hai chữ ngã mạn" (series po-va-3000-yen, episode 5, wallet 700 → 580).
// World: a conveyor-belt sushi bar. A belt lane runs across the frame in every scene and never stops.
// All scenery and props are hand-painted gouache art in public/episodes/sy05-gaman/art (Codex image gen, keyed by
// episodes/sy05-gaman/process_art.py; crown / coin / tamago derived by derive_art.py). Code only moves them:
// camera, parallax, belt, physics, light — and writes 我慢 with a brush, stroke by stroke in the official order
// (stroke centre lines: KanjiVG, CC BY-SA 3.0, kanjivg.tagaini.net — see episodes/sy05-gaman/kvg_to_strokes.py).
// Sets: sy05_slap (hook) · sy05_brush · sy05_crown · sy05_gauge · sy05_resist. Timing only from cues.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from 'remotion';
import { CLAMP, Caption, PoSprite, SetProps, beatAt, cue, outlined, shake } from '../kit';
import { FONT, HAND, INK, PAPER, RED, YELLOW, pop } from '../ui';
import { WalletTag, yen } from '../wallet';

// prettier-ignore
const STROKES: Record<string, number[][][]> = {"我":[[[46.0,16.1],[45.5,18.2],[43.6,20.0],[41.6,21.7],[39.1,23.6],[36.2,25.5],[32.7,27.6],[30.7,28.7],[28.6,29.8],[26.3,31.0],[23.8,32.2]],[[15.8,45.0],[18.2,45.3],[20.7,45.4],[23.1,45.2],[26.7,44.7],[29.8,44.3],[33.4,43.8],[37.5,43.2],[42.0,42.6],[46.8,41.9],[51.7,41.2],[56.8,40.5],[61.9,39.8],[67.0,39.2],[71.8,38.6],[76.4,38.0],[80.7,37.6],[84.5,37.3],[87.1,37.1],[89.7,37.1],[92.2,37.3],[93.5,37.6]],[[39.0,27.3],[40.2,29.2],[40.5,31.6],[40.5,35.1],[40.5,39.1],[40.5,43.6],[40.5,48.5],[40.5,53.6],[40.5,58.8],[40.5,64.0],[40.5,69.1],[40.5,73.9],[40.5,78.3],[40.5,82.3],[40.5,85.6],[40.5,88.2],[40.4,92.2],[39.8,94.8],[38.2,95.5],[36.1,93.8],[34.8,92.2],[33.3,90.5]],[[15.6,74.5],[17.5,75.1],[19.6,74.5],[22.0,73.1],[25.5,70.9],[27.7,69.5],[30.1,68.0],[32.7,66.3],[35.4,64.6],[38.1,62.8],[40.9,61.1],[43.5,59.4],[46.0,57.8],[48.3,56.3],[50.2,55.0]],[[60.0,12.2],[61.1,14.4],[61.6,16.8],[62.4,26.0],[63.2,33.1],[64.1,39.9],[65.3,46.5],[66.6,52.8],[68.1,58.7],[69.9,64.4],[71.9,69.7],[74.3,74.7],[77.0,79.3],[80.0,83.6],[83.5,87.6],[87.3,91.2],[91.5,94.4],[93.7,95.8],[95.9,96.5],[97.0,94.8],[96.9,91.8],[96.4,88.8]],[[84.2,47.1],[84.2,49.2],[83.0,52.9],[81.9,55.2],[80.7,57.7],[79.2,60.4],[77.5,63.2],[75.6,66.2],[73.4,69.2],[71.1,72.3],[68.5,75.3],[65.7,78.4],[62.7,81.3],[59.4,84.2],[56.0,86.9],[52.3,89.5]],[[80.9,16.6],[83.2,18.1],[84.8,19.3],[86.5,20.7],[88.0,22.1],[89.9,24.3],[90.8,25.7]]],"慢":[[[16.0,34.5],[15.8,37.4],[15.3,40.4],[14.5,43.5],[13.7,46.3],[12.8,48.8],[12.1,50.8],[11.5,52.0]],[[32.4,29.5],[33.9,31.0],[35.4,33.3],[36.9,35.8],[37.9,38.1],[38.3,39.5]],[[24.1,13.0],[25.1,14.9],[25.3,17.1],[25.3,19.1],[25.3,21.9],[25.3,25.7],[25.3,30.3],[25.3,35.7],[25.3,41.5],[25.3,47.8],[25.3,54.3],[25.3,60.8],[25.3,67.3],[25.4,73.5],[25.4,79.4],[25.4,84.7],[25.4,89.2],[25.4,92.0],[25.4,94.3],[25.4,96.5],[25.4,97.5]],[[46.6,13.9],[47.7,15.8],[48.3,18.5],[49.0,21.4],[49.4,23.6],[49.8,25.8],[50.1,28.2],[50.5,30.5],[50.8,32.7],[51.1,34.8],[51.1,35.3]],[[48.3,15.2],[50.4,14.9],[52.6,14.7],[55.0,14.5],[57.5,14.2],[60.1,14.0],[62.7,13.7],[65.4,13.5],[68.1,13.3],[70.7,13.0],[73.2,12.8],[75.7,12.7],[78.0,12.5],[80.2,12.4],[82.2,12.3],[84.3,12.5],[85.7,14.0],[85.5,16.8],[85.0,19.4],[84.3,22.4],[83.9,24.5],[83.4,26.6],[83.0,28.7],[82.6,30.8],[82.2,32.9],[82.0,34.1]],[[50.7,24.7],[54.0,24.3],[58.0,23.8],[60.2,23.6],[62.6,23.4],[65.0,23.2],[67.6,22.9],[70.2,22.7],[72.8,22.5],[75.4,22.3],[78.0,22.2],[80.6,22.0],[83.1,21.9]],[[52.4,34.3],[54.5,34.1],[56.6,33.9],[58.7,33.6],[60.8,33.4],[62.9,33.2],[65.0,33.0],[67.0,32.9],[69.1,32.7],[71.1,32.5],[73.2,32.4],[75.2,32.3],[77.2,32.2],[79.2,32.1],[81.2,32.0]],[[41.8,43.5],[42.7,45.3],[43.3,47.6],[43.8,50.0],[44.2,52.0],[44.6,54.2],[44.9,56.4],[45.1,58.0]],[[43.5,44.4],[47.3,44.0],[50.0,43.7],[53.0,43.4],[56.3,43.0],[59.8,42.7],[63.4,42.3],[67.2,42.0],[70.9,41.7],[74.5,41.4],[77.9,41.1],[81.1,40.9],[84.0,40.7],[86.4,40.6],[88.7,40.6],[90.7,41.5],[91.0,44.1],[90.5,46.3],[90.0,48.3],[89.3,50.4],[88.6,52.5],[87.9,54.5]],[[57.7,43.9],[58.6,45.6],[58.9,48.1],[59.2,50.1],[59.4,52.5],[59.6,54.2]],[[73.2,42.5],[73.8,44.4],[73.6,46.7],[73.3,49.0],[73.1,51.1],[72.9,53.1]],[[46.2,56.7],[48.7,56.4],[51.4,56.1],[54.2,55.8],[57.1,55.6],[60.1,55.3],[63.1,55.0],[66.2,54.7],[69.2,54.5],[72.3,54.2],[75.4,54.0],[78.4,53.8],[81.4,53.7],[84.3,53.5],[87.1,53.4]],[[50.8,65.6],[53.2,65.9],[55.6,65.9],[57.6,65.7],[60.0,65.3],[62.7,64.8],[65.7,64.2],[68.7,63.7],[71.5,63.1],[74.1,62.5],[76.2,62.0],[78.4,61.9],[79.9,63.3],[79.8,65.2],[77.5,69.3],[75.4,72.6],[73.3,75.6],[71.0,78.5],[68.6,81.2],[66.0,83.7],[63.3,86.0],[60.5,88.2],[57.6,90.2],[54.4,92.0],[51.2,93.7],[47.7,95.3],[44.1,96.7],[40.3,98.0]],[[50.2,72.1],[52.7,72.9],[56.2,74.9],[58.3,76.2],[60.5,77.7],[62.9,79.4],[65.4,81.2],[68.1,83.1],[70.8,85.1],[73.6,87.1],[76.5,89.1],[79.3,91.1],[82.2,93.0],[84.1,94.2],[86.2,95.3],[88.7,96.4],[90.1,96.9]]]};

const EP = 'sy05-gaman';
const ART = (name: string) => staticFile(`episodes/${EP}/art/t/${name}.png`);
const BG = (name: string) => staticFile(`episodes/${EP}/art/${name}.png`);
const seed = (i: number, k = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const mod = (a: number, n: number) => ((a % n) + n) % n;
const ease = Easing.out(Easing.cubic);
const INKY = '#2A1810';
const NOTE_K = 0.16; // note width / Pô sprite size
const NOTE_Y = 0.262; // where the tape sits on the hat brim

// ───────────────────────── painted pieces ─────────────────────────

/** Painted 2:3 background drawn at full image width (1280×1920 at s=1) so the camera can pan sideways over it. */
const Bg: React.FC<{ name: string; s?: number; dx?: number; dy?: number; filter?: string }> = ({ name, s = 1, dx = 0, dy = 0, filter }) => (
  <Img src={BG(name)} style={{ position: 'absolute', width: 1280 * s, height: 1920 * s, left: 540 - 640 * s + dx, top: 960 - 960 * s + dy, maxWidth: 'none', filter }} />
);

const PRICE: Record<string, number> = {
  'plate-tuna': 180,
  'plate-shrimp': 150,
  'plate-maki': 110,
  'plate-ikura': 280,
  'plate-squid': 130,
  'plate-eel': 380,
  'plate-inari': 110,
  'plate-pudding': 200,
  'plate-salmon': 160,
  'plate-tamago': 120,
};
const MENU = ['plate-tuna', 'plate-maki', 'plate-shrimp', 'plate-inari', 'plate-ikura', 'plate-squid', 'plate-eel', 'plate-pudding'];

/** Little paper price flag standing behind a plate. */
const PriceFlag: React.FC<{ v: number; s?: number }> = ({ v, s = 1 }) => (
  <div
    style={{
      position: 'absolute',
      right: -6 * s,
      top: -34 * s,
      transform: 'rotate(7deg)',
      background: PAPER,
      border: `${Math.max(3, 4 * s)}px solid ${INK}`,
      borderRadius: 8 * s,
      padding: `${2 * s}px ${10 * s}px 0`,
      fontFamily: FONT,
      fontWeight: 800,
      fontSize: 30 * s,
      lineHeight: 1.25,
      color: INK,
      whiteSpace: 'nowrap',
      boxShadow: `0 ${4 * s}px 0 rgba(30,16,8,0.45)`,
    }}
  >
    {yen(v)}
  </div>
);

const Plate: React.FC<{ art: string; w: number; cx: number; baseY: number; tag?: boolean; glow?: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({
  art,
  w,
  cx,
  baseY,
  tag,
  glow,
  children,
  style,
}) => {
  const h = w * 0.76;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: baseY - h, width: w, height: h, ...style }}>
      <Img
        src={ART(art)}
        style={{
          position: 'absolute',
          left: 0,
          bottom: 0,
          width: w,
          height: h,
          objectFit: 'contain',
          objectPosition: '50% 100%',
          filter: `${glow ? `drop-shadow(0 0 ${w * 0.08}px ${glow}) ` : ''}drop-shadow(0 ${w * 0.035}px ${w * 0.02}px rgba(20,10,4,0.5))`,
        }}
      />
      {tag && <PriceFlag v={PRICE[art] ?? 100} s={w / 300} />}
      {children}
    </div>
  );
};

const BELT_AR = 1399 / 338;
/** The conveyor lane: seamless painted tile scrolled by `shift` px, with plates riding it. It never stops. */
const Belt: React.FC<{
  top: number;
  h: number;
  shift: number;
  gap?: number;
  items?: string[];
  tags?: boolean;
  plateW?: number;
  skip?: (i: number) => boolean;
  filter?: string;
  children?: React.ReactNode;
}> = ({ top, h, shift, gap = 380, items = MENU, tags, plateW, skip, filter, children }) => {
  const tw = h * BELT_AR;
  const x0 = mod(shift, tw) - tw - 420;
  const nT = Math.ceil(1920 / tw) + 2;
  const nP = Math.ceil(1920 / gap) + 1;
  const total = nP * gap;
  const pw = plateW ?? h * 0.98;
  return (
    <div style={{ position: 'absolute', left: 0, top, width: 1080, height: h, filter }}>
      {Array.from({ length: nT }, (_, i) => (
        <Img key={i} src={ART('belt')} style={{ position: 'absolute', left: x0 + i * tw - (i ? 1 : 0), top: 0, width: tw + 2, height: h, maxWidth: 'none' }} />
      ))}
      {Array.from({ length: nP }, (_, i) =>
        skip?.(i) ? null : <Plate key={i} art={items[i % items.length]} w={pw} cx={mod(i * gap + shift, total) - 420} baseY={h * 0.52} tag={tags} />,
      )}
      {children}
    </div>
  );
};

/** One kanji written with a loaded brush: tapered strokes along the KanjiVG centre lines, `n` = strokes done (fractional). */
const BrushChar: React.FC<{ ch: string; size: number; n?: number; color?: string; style?: React.CSSProperties }> = ({ ch, size, n = 99, color = INKY, style }) => {
  const strokes = STROKES[ch] ?? [];
  return (
    <svg viewBox="0 0 109 109" width={size} height={size} style={{ overflow: 'visible', ...style }}>
      {strokes.map((pts, si) => {
        const p = Math.max(0, Math.min(1, n - si));
        if (p <= 0) return null;
        const lens = pts.map((q, i) => (i ? Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0));
        const total = lens.reduce((a, b) => a + b, 0);
        const base = 6.6 + (si % 3) * 0.5;
        let acc = 0;
        const segs: React.ReactNode[] = [];
        for (let i = 1; i < pts.length; i++) {
          const u0 = acc / total;
          acc += lens[i];
          if (u0 >= p) break;
          const u1 = acc / total;
          const k = u1 <= p ? 1 : (p - u0) / Math.max(1e-6, u1 - u0);
          const x2 = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k;
          const y2 = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k;
          // press down at the start, lift into a point at the end; short strokes stay fat like a dot
          const lift = total < 14 ? 0.35 : 0.72;
          const w = base * (u0 < 0.12 ? 0.82 + 1.5 * u0 : 1 - lift * Math.pow(Math.max(0, (u0 - 0.5) / 0.5), 1.6));
          segs.push(<line key={i} x1={pts[i - 1][0]} y1={pts[i - 1][1]} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" />);
        }
        return <g key={si}>{segs}</g>;
      })}
    </svg>
  );
};
const NSTROKES = (word: string) => [...word].map((c) => (STROKES[c] ?? []).length);
/** where the brush tip is (109-box coords of the char being written) after `n` strokes of `word` */
const tipOf = (word: string, n: number) => {
  const chars = [...word];
  let rest = Math.max(0, n);
  for (let ci = 0; ci < chars.length; ci++) {
    const ss = STROKES[chars[ci]] ?? [];
    if (rest < ss.length || ci === chars.length - 1) {
      const si = Math.min(ss.length - 1, Math.floor(rest));
      const p = Math.min(1, rest - si);
      const pts = ss[si];
      const q = pts[Math.min(pts.length - 1, Math.round(p * (pts.length - 1)))];
      return { ci, x: q[0], y: q[1] };
    }
    rest -= ss.length;
  }
  return { ci: 0, x: 54, y: 54 };
};

/** The washi note with 我慢 written top to bottom. `n` = strokes written so far across both chars; `lit` = index of the char glowing. */
const Note: React.FC<{ word: string; w: number; n?: number; lit?: number; style?: React.CSSProperties }> = ({ word, w, n = 99, lit, style }) => {
  const h = w * (1100 / 728);
  const cs = w * 0.6;
  const counts = NSTROKES(word);
  let used = 0;
  return (
    <div style={{ position: 'absolute', width: w, height: h, ...style }}>
      <Img src={ART('note')} style={{ position: 'absolute', inset: 0, width: w, height: h, filter: `drop-shadow(0 ${w * 0.03}px ${w * 0.03}px rgba(20,10,4,0.45))` }} />
      {[...word].map((c, i) => {
        const k = n - used;
        used += counts[i];
        return (
          <BrushChar
            key={i}
            ch={c}
            size={cs}
            n={k}
            color={lit === i ? '#C8281E' : INKY}
            style={{
              position: 'absolute',
              left: (w - cs) / 2,
              top: h * 0.13 + i * cs * 1.08,
              filter: lit === i ? `drop-shadow(0 0 ${w * 0.05}px rgba(255,120,60,0.9))` : undefined,
              transform: lit === i ? 'scale(1.1)' : undefined,
            }}
          />
        );
      })}
    </div>
  );
};

/** Pô with the note stuck on the forehead (the brim of the hat). `flap` wobbles the note, `lit` makes one char glow. */
const Po: React.FC<{
  tl: SetProps['tl'];
  mood: string;
  f: number;
  left: number;
  top: number;
  size: number;
  word?: string;
  flap?: number;
  lit?: number;
  noteStyle?: React.CSSProperties;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ tl, mood, f, left, top, size, word, flap = 0, lit, noteStyle, style, children }) => {
  const nw = size * NOTE_K;
  return (
    <div style={{ position: 'absolute', left, top, width: size, height: size, ...style }}>
      <PoSprite tl={tl} mood={mood} k={f} style={{ left: 0, top: 0, width: size, height: size }} />
      {word && <Note word={word} w={nw} lit={lit} style={{ left: (size - nw) / 2, top: size * NOTE_Y, transformOrigin: '50% 4%', transform: `rotate(${-3 + flap}deg)`, ...noteStyle }} />}
      {children}
    </div>
  );
};

/** Painted steam puffs shooting sideways out of Pô's head, looping while he fumes. */
const Fume: React.FC<{ f: number; at?: number; cx: number; cy: number; s?: number }> = ({ f, at, cx, cy, s = 1 }) => {
  if (at === undefined || f < at) return null;
  return (
    <>
      {[0, 1, 2, 3].map((i) => {
        const side = i % 2 ? 1 : -1;
        if (f - at < i * 6) return null;
        const k = mod(f - at - i * 6, 24) / 24;
        const w = (200 + 160 * k) * s;
        return (
          <Img
            key={i}
            src={ART(['steam-a', 'steam-b', 'steam-c'][i % 3])}
            style={{
              position: 'absolute',
              left: cx + side * (150 + 330 * ease(k)) * s - w / 2,
              top: cy - (40 + 150 * k) * s - w / 2 + (i > 1 ? 60 * s : 0),
              width: w,
              opacity: Math.min(1, 3 * (1 - k)),
              transform: `scaleX(${-side}) rotate(${side * -12 * k}deg)`,
            }}
          />
        );
      })}
    </>
  );
};

/** Brass pressure gauge of Pô's craving. v: 0 = calm green … 1 = red. */
const Gauge: React.FC<{ v: number; w: number; f: number; label?: string; style?: React.CSSProperties }> = ({ v, w, f, label = 'THÈM', style }) => {
  const h = w * (874 / 853);
  const jitter = v > 0.75 ? Math.sin(f * 1.9) * 8 * (v - 0.6) : Math.sin(f * 0.6) * 0.8;
  const ang = -74 + Math.max(0, Math.min(1.06, v)) * 148 + jitter;
  const nh = w * 0.46;
  const nw = nh * (91 / 508);
  return (
    <div style={{ position: 'absolute', width: w, height: h, ...style }}>
      <Img src={ART('gauge')} style={{ position: 'absolute', inset: 0, width: w, height: h, filter: `drop-shadow(0 ${w * 0.03}px ${w * 0.03}px rgba(20,10,4,0.5))` }} />
      <Img src={ART('needle')} style={{ position: 'absolute', left: w * 0.5 - nw / 2, top: h * 0.515 - nh * 0.945, width: nw, height: nh, transformOrigin: '50% 94.5%', transform: `rotate(${ang}deg)` }} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: h * 0.66,
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: w * 0.13,
          letterSpacing: w * 0.01,
          color: v > 0.7 ? '#B8261C' : v < 0.35 ? '#2E7D4F' : '#8A5A1C',
        }}
      >
        {label}
      </div>
    </div>
  );
};

/** Warm grade + vignette so the UI text and the painted art sit in one light. */
const Grade: React.FC<{ tint?: string }> = ({ tint = 'rgba(255,190,120,0.08)' }) => (
  <AbsoluteFill style={{ pointerEvents: 'none', background: `radial-gradient(circle at 50% 45%, transparent 55%, rgba(30,16,8,0.4) 100%), linear-gradient(${tint}, ${tint})` }} />
);

const Cap: React.FC<{ scene: SetProps['scene']; f: number; fps: number; bottom?: number }> = ({ scene, f, fps, bottom = 1578 }) => (
  <AbsoluteFill style={{ zIndex: 40, pointerEvents: 'none' }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: bottom - 300, height: 400, background: 'linear-gradient(transparent, rgba(24,12,6,0.5) 35%, rgba(24,12,6,0.5) 80%, transparent)' }} />
    <Caption beat={beatAt(scene, f)} f={f} fps={fps} bottom={bottom} />
  </AbsoluteFill>
);

/** Sticker label in the house ink style. */
const Tag: React.FC<{ children: React.ReactNode; p: number; bg?: string; color?: string; size?: number; rot?: number; style?: React.CSSProperties }> = ({
  children,
  p,
  bg = YELLOW,
  color = INK,
  size = 64,
  rot = -3,
  style,
}) =>
  p <= 0 ? null : (
    <div
      style={{
        position: 'absolute',
        background: bg,
        color,
        border: `5px solid ${INK}`,
        borderRadius: 16,
        boxShadow: `0 7px 0 ${INK}`,
        padding: `2px ${size * 0.4}px 0`,
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.25,
        whiteSpace: 'nowrap',
        transform: `scale(${interpolate(p, [0, 1], [0.4, 1])}) rotate(${rot}deg)`,
        ...style,
      }}
    >
      {children}
    </div>
  );

/** 我慢 written big in brush strokes on a paper card (top-left). `lit` = glowing char index (-1 = both); optional reading under each char. */
const WordCard: React.FC<{ word: string; p: number; lit?: number; kana?: string[]; bump?: number }> = ({ word, p, lit, kana, bump = 0 }) =>
  p <= 0 ? null : (
    <div
      style={{
        position: 'absolute',
        left: 56,
        top: 262,
        display: 'flex',
        gap: 10,
        padding: '10px 22px 6px',
        background: 'rgba(255,248,232,0.96)',
        border: `6px solid ${INK}`,
        borderRadius: 26,
        boxShadow: `0 9px 0 ${INK}`,
        transform: `scale(${interpolate(Math.min(1, p), [0, 1], [0.5, 1]) * (1 + bump * 0.16)}) rotate(${-4 + bump * 3}deg)`,
        transformOrigin: '30% 50%',
        zIndex: 21,
      }}
    >
      {[...word].map((c, i) => {
        const on = lit === -1 || lit === i;
        return (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <BrushChar ch={c} size={190} color={on ? '#C8281E' : INKY} style={{ transform: on ? 'scale(1.06)' : undefined }} />
            {kana && <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 60, lineHeight: 1.1, color: on ? '#C8281E' : INK }}>{kana[i]}</div>}
          </div>
        );
      })}
    </div>
  );

const Star: React.FC<{ x: number; y: number; sz: number; o: number; c?: string }> = ({ x, y, sz, o, c = '#FFF3C2' }) => (
  <div style={{ position: 'absolute', left: x - sz / 2, top: y - sz / 2, width: sz, height: sz, background: c, clipPath: 'polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%)', opacity: o }} />
);

// ───────────────────────── 1 · hook: the slap ─────────────────────────
// Two belt lanes run in opposite directions behind and in front of Pô while the camera dollies sideways and pushes in.
// The friend's hand slaps the note onto Pô's forehead on "dán"; on "ngã mạn" the whole room turns red and Pô fumes.
const Slap: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const word = (scene.props.note as string) ?? '我慢';
  const local = f - scene.from;
  const slapAt = cue(scene, 'slap') ?? scene.from + 14;
  const rageAt = cue(scene, 'rage');
  const raged = rageAt !== undefined && f >= rageAt;
  const hit = f < slapAt ? 0 : Math.exp(-(f - slapAt) / 6);
  const rk = raged ? f - (rageAt as number) : -1;

  // camera: sideways dolly over the painted room + steady push; a jolt on the slap, a second one on the rage
  const push = interpolate(local, [0, 110], [0, 1], CLAMP);
  const s = 1.3 + 0.16 * push + hit * 0.05;
  const dx = interpolate(local, [0, 110], [-270, 250], CLAMP);
  const rot = interpolate(local, [0, 110], [-2.2, 2.2], CLAMP) + hit * Math.sin((f - slapAt) * 1.1) * 1.6;
  const jolt = shake(f, [slapAt], 26) + shake(f, [rageAt], 20);
  const poS = 1 + 0.1 * push + hit * 0.06;
  const size = 1200;
  const poLeft = -60;
  const poTop = 560;

  // hand + note: fly in from the upper right, land on the forehead at the cue, the hand pulls back out
  const t = interpolate(f, [scene.from, slapAt], [0, 1], { ...CLAMP, easing: Easing.in(Easing.quad) });
  const landed = f >= slapAt;
  const nw = size * NOTE_K;
  const nh = nw * (1100 / 728);
  const nx = interpolate(t, [0, 1], [870, 540]);
  const ny = interpolate(t, [0, 1], [850, poTop + size * NOTE_Y + nh / 2]);
  const nS = interpolate(t, [0, 1], [1.35, 1]);
  const nR = interpolate(t, [0, 1], [16, -3]);
  const back = landed ? interpolate(f, [slapAt + 3, slapAt + 13], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) }) : 0;
  const HH = 1250;
  const HW = HH * (717 / 1100);
  const hx = nx + back * 900 + (1 - t) * 190;
  const hy = ny - back * 420 - (1 - t) * 150;
  const flap = landed ? Math.sin((f - slapAt) * 0.9) * 10 * Math.exp(-(f - slapAt) / 9) + (raged ? Math.sin(f * 2.3) * 5 : 0) : 0;

  const lines = (scene.props.lines ?? []) as { t: string; accent?: boolean }[];
  const out = interpolate(f, [scene.to - 5, scene.to], [1, 0], CLAMP);

  return (
    <AbsoluteFill style={{ backgroundColor: '#24140A', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${jolt}px, ${jolt * 0.5}px) rotate(${rot}deg)`, transformOrigin: '50% 55%' }}>
        <Bg name="bg-kaiten" s={s} dx={dx} dy={-40} />
        {/* back lane, running left */}
        <Belt top={690} h={250} shift={-local * 21 - 200} gap={330} tags />
        <div style={{ position: 'absolute', left: -200, right: -200, top: 690, height: 250, background: 'rgba(30,14,6,0.22)' }} />
        {/* Pô */}
        <div style={{ position: 'absolute', left: poLeft, top: poTop, width: size, height: size, transformOrigin: '50% 45%', transform: `scale(${poS}) translateY(${hit * 26}px)` }}>
          <Fume f={f} at={rageAt} cx={size / 2} cy={size * 0.36} s={1.5} />
          <Po tl={tl} mood={raged ? 'angry' : 'shock'} f={raged ? rk + 40 : f} left={0} top={0} size={size} word={landed ? word : undefined} flap={flap} />
        </div>
        {/* front lane, running right, covers Pô's feet */}
        <Belt top={1440} h={360} shift={local * 30 + 120} gap={470} items={[...MENU].reverse()} />
        {/* the friend's hand and the note */}
        {!landed && <Note word={word} w={nw} style={{ left: nx - nw / 2, top: ny - nh / 2, transform: `rotate(${nR}deg) scale(${nS})`, zIndex: 5 }} />}
        {back < 1 && (
          <Img
            src={ART('hand-slap')}
            style={{
              position: 'absolute',
              left: hx - HW / 2 + 40,
              top: hy - HH * 0.6,
              width: HW,
              height: HH,
              maxWidth: 'none',
              transformOrigin: '50% 60%',
              transform: `rotate(${interpolate(t, [0, 1], [-66, -52])}deg) scale(${interpolate(t, [0, 1], [1.25, 1]) * (1 - hit * 0.06)})`,
              zIndex: landed ? 6 : 4,
              filter: 'drop-shadow(0 20px 18px rgba(20,10,4,0.45))',
            }}
          />
        )}
      </AbsoluteFill>
      {/* light: the slap pops warm and decays; the rage floods the room red */}
      <AbsoluteFill style={{ backgroundColor: '#FFE9C4', opacity: landed ? 0.62 * Math.exp(-(f - slapAt) / 10) : 0, mixBlendMode: 'screen', pointerEvents: 'none' }} />
      <AbsoluteFill style={{ backgroundColor: '#E8301C', opacity: raged ? 0.34 + 0.3 * Math.exp(-rk / 5) + 0.05 * Math.sin(rk * 0.5) : 0, mixBlendMode: 'multiply', pointerEvents: 'none' }} />
      <Grade tint={raged ? 'rgba(255,60,30,0.14)' : undefined} />
      {/* cover line = the sentence Pô is saying */}
      <div style={{ position: 'absolute', top: 168, left: 30, right: 30, textAlign: 'center', opacity: out, zIndex: 30 }}>
        {lines.map((l, i) => {
          const big = !!l.accent;
          const fs = big ? 196 : l.t.length <= 8 ? 84 : 106;
          const p = big && rageAt !== undefined ? pop(f, rageAt, fps, 320, 9) : 0;
          return (
            <div
              key={i}
              style={{
                ...outlined(Math.round(fs * 0.14)),
                fontSize: fs,
                lineHeight: big ? 1.02 : 1.06,
                color: big ? (raged ? '#FF5A3C' : YELLOW) : '#FFFFFF',
                transform: big ? `scale(${1 + 0.16 * Math.sin(Math.min(1, p) * Math.PI) + (raged ? 0.06 : 0)}) rotate(${raged ? -3 + Math.sin(rk * 1.7) * 1.2 * Math.exp(-rk / 12) : 0}deg)` : undefined,
              }}
            >
              {l.t}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── 2 · the brush ─────────────────────────
// Wide: Pô slides onto a seat behind the lane (wallet tag pops). Close-up on "vừa ngồi": the friend's brush writes
// 我 then 慢 stroke by stroke. On "dán thẳng" the note is slapped onto Pô's forehead.
const Brush: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const word = (scene.props.note as string) ?? '我慢';
  const local = f - scene.from;
  const writeAt = cue(scene, 'write') ?? scene.from + 90;
  const stickAt = cue(scene, 'stick') ?? scene.to - 30;
  const walletAt = cue(scene, 'wallet') ?? scene.from;
  const close = f >= writeAt - 4 && f < stickAt;
  const total = NSTROKES(word).reduce((a, b) => a + b, 0);
  const n = interpolate(f, [writeAt + 4, stickAt - 8], [0, total], CLAMP);
  const shift = -local * 7 - 60;

  // wide shot
  const sit = pop(f, scene.from + 2, fps, 90, 12);
  const stuck = f >= stickAt + 5;
  const sk = f - (stickAt + 5);
  const hit = stuck ? Math.exp(-sk / 6) : 0;
  const zoomW = interpolate(local, [0, writeAt - scene.from], [1.0, 1.1], CLAMP) + (f >= stickAt ? 0.12 + hit * 0.06 : 0);
  const size = 1040;
  const PT = 150; // Pô top in the wide shot
  const fly = interpolate(f, [stickAt, stickAt + 5], [0, 1], CLAMP);
  const flyW = interpolate(fly, [0, 1], [520, size * NOTE_K]);
  const wide = (
    <AbsoluteFill style={{ transform: `translate(${shake(f, [stickAt + 5], 22)}px, 0) scale(${zoomW})`, transformOrigin: '50% 48%' }}>
      <Bg name="bg-counter" s={1.16} dx={interpolate(local, [0, 300], [40, -60], CLAMP)} dy={-190} />
      <Po
        tl={tl}
        mood={stuck ? 'shock' : 'nervous'}
        f={f}
        left={interpolate(sit, [0, 1], [-900, 20])}
        top={PT + (1 - sit) * 40 + hit * 20}
        size={size}
        word={stuck ? word : undefined}
        flap={stuck ? Math.sin(sk * 0.9) * 10 * Math.exp(-sk / 9) : 0}
      />
      <Belt top={1000} h={340} shift={shift} gap={400} tags />
      {f >= stickAt && !stuck && <Note word={word} w={flyW} style={{ left: 540 - flyW / 2, top: interpolate(fly, [0, 1], [900, PT + size * NOTE_Y]), transform: `rotate(${interpolate(fly, [0, 1], [20, -3])}deg)` }} />}
      {f >= stickAt && f < stickAt + 16 && (
        <Img
          src={ART('hand-slap')}
          style={{
            position: 'absolute',
            width: 620,
            left: interpolate(f, [stickAt, stickAt + 5, stickAt + 16], [700, 300, 1100], CLAMP),
            top: interpolate(f, [stickAt, stickAt + 5, stickAt + 16], [500, 60, -500], CLAMP),
            transform: 'rotate(-52deg)',
            filter: 'drop-shadow(0 16px 14px rgba(20,10,4,0.45))',
          }}
        />
      )}
    </AbsoluteFill>
  );

  // close-up on the counter top: the note, the brush hand, the lane still running above
  const cz = interpolate(f, [writeAt - 4, stickAt], [1.0, 1.07], CLAMP);
  const NW = 560;
  const NH = NW * (1100 / 728);
  const NL = 250;
  const NT = 330;
  const cs = NW * 0.6;
  const tip = tipOf(word, Math.min(n, total - 0.001));
  const tx = NL + (NW - cs) / 2 + (tip.x / 109) * cs;
  const ty = NT + NH * 0.13 + tip.ci * cs * 1.08 + (tip.y / 109) * cs;
  const lifted = n >= total;
  const wob = Math.sin(f * 0.8) * 3;
  const HB = 900; // hand-brush height
  const HBW = HB * (774 / 1100);
  const closeUp = (
    <AbsoluteFill style={{ transform: `scale(${cz}) rotate(${interpolate(f, [writeAt, stickAt], [-1.5, 1], CLAMP)}deg)`, transformOrigin: '50% 50%' }}>
      <Bg name="bg-counter" s={3.1} dx={interpolate(f, [writeAt, stickAt], [60, -40], CLAMP)} dy={-1500} filter="brightness(0.92)" />
      <Belt top={-40} h={330} shift={shift * 1.6} gap={420} filter="blur(2px) brightness(0.85)" />
      <Note word={word} w={NW} n={n} style={{ left: NL, top: NT, transform: 'rotate(-2deg)' }} />
      <Img
        src={ART('hand-brush')}
        style={{
          position: 'absolute',
          left: tx - HBW * 0.035 + wob + (lifted ? 60 : 0),
          top: ty - HB * 0.86 - (lifted ? 70 : 0) - Math.abs(wob),
          width: HBW,
          height: HB,
          maxWidth: 'none',
          filter: 'drop-shadow(-14px 22px 14px rgba(20,10,4,0.4))',
        }}
      />
    </AbsoluteFill>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#24140A', overflow: 'hidden' }}>
      {close ? closeUp : wide}
      {stuck && <AbsoluteFill style={{ backgroundColor: '#FFE9C4', opacity: 0.5 * Math.exp(-sk / 8), mixBlendMode: 'screen' }} />}
      <Grade />
      <WalletTag value={scene.props.wallet ?? 700} f={f} fps={fps} at={walletAt + 3} />
      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

// ───────────────────────── 3 · the crown (inside Pô's head) ─────────────────────────
// 我慢 read the Vietnamese way: NGÃ · MẠN. Pô, crowned with a paper crown, sits on a tower of plates — until the
// wallet tag turns upside down, exactly seven coins fall out, and the tower goes over.
const Crown: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const word = (scene.props.note as string) ?? '我慢';
  const hv = (scene.props.hv ?? []) as string[];
  const local = f - scene.from;
  const hvAt = cue(scene, 'hv');
  const crownAt = cue(scene, 'crown');
  const angryAt = cue(scene, 'angry');
  const fallAt = cue(scene, 'collapse');
  const fk = fallAt === undefined ? -1 : f - fallAt;
  const fell = fk >= 14;
  const angry = angryAt !== undefined && f >= angryAt;
  const cp = pop(f, crownAt, fps, 170, 8);
  const tilt = fk > 8 ? interpolate(fk, [8, 26], [0, 1], { ...CLAMP, easing: Easing.in(Easing.quad) }) : 0;
  const wobble = fk >= 0 && fk < 14 ? Math.sin(fk * 1.4) * 3 * (fk / 14) : 0;
  const size = 560;
  const stackH = 440;
  const stackW = stackH * (734 / 1100);
  const baseY = 1335;
  const poTop0 = baseY - stackH - size * 0.8;
  const drop = fk > 12 ? interpolate(fk, [12, 26], [0, 1], { ...CLAMP, easing: Easing.in(Easing.quad) }) : 0;
  const bounce = fk > 26 ? Math.abs(Math.sin((fk - 26) * 0.5)) * 40 * Math.exp(-(fk - 26) / 8) : 0;
  const poTop = poTop0 + drop * (baseY - size * 0.9 - poTop0) - bounce;
  const mood = fell ? 'dizzy' : angry ? 'angry' : beatAt(scene, f).po;
  const zoom = interpolate(local, [0, scene.to - scene.from], [1.12, 1.2], CLAMP);
  const wv = (scene.props.wallet as number) ?? 700;
  // wallet tag flies toward the middle, flips over and shakes the coins out
  const wp = fallAt === undefined ? 0 : interpolate(f, [fallAt, fallAt + 8], [0, 1], { ...CLAMP, easing: ease });
  const ck = fk - 12; // crown thrown off

  return (
    <AbsoluteFill style={{ backgroundColor: '#3A1410', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${shake(f, [crownAt, fallAt === undefined ? undefined : fallAt + 26], 16)}px, 0)` }}>
        <Bg name="bg-dream" s={zoom} dy={-30} dx={Math.sin(local * 0.03) * 20} />
        {Array.from({ length: 16 }, (_, i) => (
          <Star key={i} x={120 + seed(i, 1) * 840} y={560 + seed(i, 2) * 700 - mod(f * (0.6 + seed(i, 3)), 200)} sz={14 + (i % 4) * 8} o={(0.5 + 0.5 * Math.sin(f * 0.25 + i * 1.7)) * (angry ? 0.25 : 0.9)} />
        ))}
        {/* the tower and Pô */}
        <Img
          src={ART('stack')}
          style={{
            position: 'absolute',
            left: 540 - stackW / 2,
            top: baseY - stackH,
            width: stackW,
            height: stackH,
            transformOrigin: '50% 100%',
            transform: `translate(${tilt * 150}px, ${-tilt * stackW * 0.45}px) rotate(${wobble + tilt * 86}deg)`,
            filter: 'drop-shadow(0 12px 10px rgba(20,10,4,0.5))',
          }}
        />
        <Po tl={tl} mood={mood} f={f} left={540 - size / 2 - drop * 150} top={poTop} size={size} style={{ transform: `rotate(${wobble * 1.5 - drop * 14 + (fell ? 14 : 0)}deg)` }}>
          {cp > 0 && (
            <Img
              src={ART('crown')}
              style={{
                position: 'absolute',
                left: size * 0.31 - (ck > 0 ? ck * 12 : 0),
                top: size * 0.04 - (1 - Math.min(1, cp)) * 500 + (ck > 0 ? ck * ck * 0.9 - ck * 16 : 0),
                width: size * 0.38,
                transform: `rotate(${-8 + (1 - cp) * 30 - (ck > 0 ? ck * 14 : 0)}deg)`,
                filter: 'drop-shadow(0 6px 5px rgba(20,10,4,0.45))',
              }}
            />
          )}
        </Po>
        <Fume f={f} at={angry && !fell ? angryAt : undefined} cx={540} cy={poTop + size * 0.33} s={0.8} />
        {/* seven coins out of the upside-down wallet */}
        {fallAt !== undefined &&
          Array.from({ length: 7 }, (_, i) => {
            const k = f - fallAt - 7 - i * 3.3;
            if (k < 0) return null;
            const floor = baseY - 30 - (i % 3) * 18;
            const y0 = 700;
            const tFall = Math.sqrt((floor - y0) / 1.3);
            const y = k < tFall ? y0 + 1.3 * k * k : floor - Math.abs(Math.sin((k - tFall) * 0.45)) * 120 * Math.exp(-(k - tFall) / 9);
            const roll = Math.min(k, tFall + 26);
            const x = 150 + i * 14 + roll * (1.2 + i * 2.3);
            const spinning = k < tFall + 26;
            return (
              <Img
                key={i}
                src={ART('coin')}
                style={{
                  position: 'absolute',
                  left: x,
                  top: y,
                  width: 104,
                  transform: `rotate(${spinning ? k * (9 + i * 3) : (i % 2 ? 4 : -5)}deg) scaleY(${spinning ? 0.7 + 0.5 * Math.abs(Math.cos(k * 0.5 + i)) : 1})`,
                  filter: 'drop-shadow(0 5px 4px rgba(20,10,4,0.5))',
                }}
              />
            );
          })}
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: '#E8301C', opacity: angry && !fell ? 0.28 : fell ? interpolate(fk, [14, 26], [0.28, 0], CLAMP) : 0, mixBlendMode: 'multiply', pointerEvents: 'none' }} />
      <Grade tint="rgba(255,210,140,0.06)" />
      {/* the two characters and the way Pô reads them */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center', gap: 30, zIndex: 20 }}>
        {[...word].map((c, i) => {
          const p = pop(f, hvAt === undefined ? undefined : hvAt + i * 7, fps, 260, 11);
          return (
            <div key={i} style={{ width: 250, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div
                style={{
                  width: 200,
                  height: 200,
                  background: 'rgba(255,248,232,0.94)',
                  border: `6px solid ${INK}`,
                  borderRadius: 26,
                  boxShadow: `0 9px 0 ${INK}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: `rotate(${i ? 2 : -2}deg) scale(${1 + 0.08 * Math.sin(Math.min(1, p) * Math.PI)})`,
                }}
              >
                <BrushChar ch={c} size={172} />
              </div>
              <div style={{ marginTop: 18, height: 90 }}>
                <Tag p={p} bg={RED} color="#FFFFFF" size={60} rot={i ? 3 : -3} style={{ position: 'relative' }}>
                  {hv[i] ?? ''}
                </Tag>
              </div>
            </div>
          );
        })}
      </div>
      <Tag p={fell ? 0 : pop(f, crownAt === undefined ? undefined : crownAt + 2, fps, 240, 10)} bg={YELLOW} size={62} rot={6} style={{ left: 600, top: 640, zIndex: 21 }}>
        = KIÊU CĂNG?!
      </Tag>
      {/* the wallet tag: sits in its corner, then flips over above the coins */}
      <WalletTag
        value={wv}
        f={f}
        fps={fps}
        at={scene.from}
        hit={fallAt === undefined ? undefined : fallAt + 8}
        style={{ left: 56 + wp * 20, top: 172 + wp * 470, transform: `rotate(${-2 + wp * 182 + (fk > 8 && fk < 40 ? Math.sin(fk * 1.6) * 7 : 0)}deg) scale(${1 + wp * 0.25})` }}
      />
      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

// ───────────────────────── 4 · the gauge ─────────────────────────
// Back at the lane. The friend's finger points at the note; three plates が・ま・ん ride the belt and light up with the
// native voice. "ráng nhịn": the craving gauge is in the red, the note turns like a valve, the needle falls to green.
const GaugeScene: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const word = (scene.props.note as string) ?? '我慢';
  const kana = (scene.props.kana ?? []) as string[];
  const [b1, b2] = scene.beats;
  const local = f - scene.from;
  const pointAt = cue(scene, 'point');
  const meanAt = cue(scene, 'meaning');
  const valveAt = cue(scene, 'valve');
  const ja = b1.ja;
  const second = f >= b2.from;
  const speed = 6.5;
  const shift = -local * speed - 140;
  const size = 900;
  const poLeft = 240;
  const poTop = 215;
  // which mora is being read: が | ま | ん share the native clip evenly
  const jk = ja && f >= ja.from ? Math.min(kana.length - 1, Math.floor(((f - ja.from) / Math.max(1, ja.to - ja.from)) * kana.length)) : -1;
  const reading = !!ja && f >= ja.from && f < ja.to + 6;
  const lit = reading ? (jk === 0 ? 0 : 1) : undefined;
  // craving: high and twitching, released at the valve cue
  const rel = valveAt === undefined ? 0 : interpolate(f, [valveAt, valveAt + 34], [0, 1], { ...CLAMP, easing: Easing.out(Easing.quad) });
  const v = 0.9 + 0.04 * Math.sin(f * 0.21) - rel * 0.78;
  const turn = valveAt === undefined || f < valveAt ? 0 : interpolate(f, [valveAt, valveAt + 22], [0, 360], { ...CLAMP, easing: Easing.inOut(Easing.cubic) });
  const turning = turn > 0 && turn < 360;
  const pp = pop(f, pointAt, fps, 150, 12);
  const pout = second ? interpolate(f, [b2.from, b2.from + 8], [0, 1], CLAMP) : 0;
  const mp = pop(f, meanAt, fps, 260, 10);
  const zoom = 1.04 + (reading ? 0.05 : 0) + 0.04 * Math.min(1, mp);
  // the paper crown from the daydream is still on, and tumbles off on "Thì ra"
  const ck = f - b2.from;
  const gaugeP = pop(f, scene.from + 4, fps, 200, 12);
  // the kana plates are placed so they sit mid-frame while the native voice reads them
  const jf = ja ? ja.from + (ja.to - ja.from) / 2 : scene.from + 120;

  return (
    <AbsoluteFill style={{ backgroundColor: '#24140A', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${shake(f, [meanAt], 18)}px, 0) scale(${zoom})`, transformOrigin: '60% 40%' }}>
        <Bg name="bg-counter" s={1.16} dx={interpolate(local, [0, 400], [-50, 50], CLAMP)} dy={-190} />
        <Po
          tl={tl}
          mood={beatAt(scene, f).po}
          f={f}
          left={poLeft}
          top={poTop}
          size={size}
          word={word}
          lit={lit}
          flap={Math.sin(f * 0.12) * 2}
          noteStyle={{ transform: `rotate(${-3 + turn}deg) scale(${reading ? 1.5 : 1 + 0.25 * Math.sin((turn / 360) * Math.PI)})`, transformOrigin: turning ? '50% 50%' : '50% 4%' }}
        >
          {ck < 40 && (
            <Img
              src={ART('crown')}
              style={{
                position: 'absolute',
                left: size * 0.33 + (ck > 0 ? ck * 9 : 0),
                top: size * 0.02 + (ck > 0 ? ck * ck * 0.9 - ck * 10 : 0),
                width: size * 0.36,
                transform: `rotate(${12 + (ck > 0 ? ck * 13 : Math.sin(f * 0.15) * 3)}deg)`,
                filter: 'drop-shadow(0 6px 5px rgba(20,10,4,0.45))',
              }}
            />
          )}
        </Po>
        {/* the friend's finger */}
        {pp > 0 && pout < 1 && (
          <Img
            src={ART('hand-point')}
            style={{
              position: 'absolute',
              width: 620,
              left: interpolate(pp, [0, 1], [1200, poLeft + size * 0.61]) + pout * 700 + Math.sin(f * 0.5) * 6,
              top: poTop + size * 0.33 + Math.sin(f * 0.5) * 3,
              transform: 'rotate(-6deg)',
              filter: 'drop-shadow(0 14px 12px rgba(20,10,4,0.45))',
            }}
          />
        )}
        {/* steam let out of the valve */}
        {valveAt !== undefined && f >= valveAt && f < valveAt + 40 && (
          <Img src={ART('steam-b')} style={{ position: 'absolute', left: 150 - (f - valveAt) * 2, top: 650 - (f - valveAt) * 7, width: 200 + (f - valveAt) * 5, opacity: 1 - (f - valveAt) / 40, transform: 'rotate(40deg)' }} />
        )}
        <Belt top={1000} h={340} shift={shift} gap={400} tags />
        {/* three tiles carrying が ま ん ride the lane with the plates */}
        {kana.map((k, i) => {
          const cx = 280 + i * 260 - (f - jf) * speed;
          const on = reading && jk >= i;
          const now = reading && jk === i;
          return (
            <div key={i} style={{ position: 'absolute', left: cx - 120, top: 905 - (now ? 26 : 0), width: 240, height: 240 }}>
              <Img src={ART('coin')} style={{ position: 'absolute', left: -4, top: 150, width: 248, filter: `sepia(0.5) saturate(1.6) brightness(${on ? 1.25 : 0.95}) drop-shadow(0 8px 6px rgba(20,10,4,0.5))` }} />
              <div
                style={{
                  position: 'absolute',
                  left: 30,
                  top: 0,
                  width: 180,
                  height: 180,
                  borderRadius: 34,
                  background: on ? '#FFF6D8' : 'rgba(255,248,232,0.9)',
                  border: `6px solid ${INK}`,
                  boxShadow: on ? `0 0 34px rgba(255,190,80,0.95), 0 8px 0 ${INK}` : `0 8px 0 ${INK}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: HAND,
                  fontWeight: 700,
                  fontSize: 128,
                  lineHeight: 1,
                  color: on ? '#C8281E' : INK,
                  transform: `scale(${now ? 1.14 : 1}) rotate(${(i - 1) * 3}deg)`,
                }}
              >
                {k}
              </div>
            </div>
          );
        })}
        {/* craving gauge */}
        <Gauge v={v} w={300} f={f} style={{ left: 24, top: 700, transform: `scale(${interpolate(gaugeP, [0, 1], [0.3, 1])}) rotate(-4deg)`, opacity: gaugeP > 0 ? 1 : 0 }} />
      </AbsoluteFill>
      <Grade />
      <WalletTag value={scene.props.wallet ?? 700} f={f} fps={fps} at={scene.from} />
      {/* meaning — exactly what Pô says */}
      <WordCard word={word} p={pop(f, pointAt, fps, 240, 11)} lit={lit} kana={['が', 'まん']} />
      <Tag p={mp} bg={YELLOW} size={96} rot={-3} style={{ left: 56, top: 560, zIndex: 22 }}>
        {String(scene.props.meaning ?? '').toUpperCase()}
      </Tag>
      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

// ───────────────────────── 5 · resisting ─────────────────────────
// The salmon plate sails past the lens; Pô leans after it and 我慢 yanks him back, twice, with the native voice.
// Then the fast-forward: twelve plates resisted, the thirteenth (tamagoyaki) slows down, the needle slams red,
// the note flies off, Pô eats — ¥120.
const Resist: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const word = (scene.props.note as string) ?? '我慢';
  const [b1, b2] = scene.beats;
  const local = f - scene.from;
  const reachAt = cue(scene, 'reach');
  const meanAt = cue(scene, 'nghia2');
  const countAt = cue(scene, 'count') ?? b2.from;
  const tamaAt = cue(scene, 'tamago') ?? b2.from + 60;
  const loseAt = cue(scene, 'lose') ?? b2.to - 60;
  const priceAt = cue(scene, 'price');
  const second = f >= b2.from;
  const ja = b1.ja;
  const size = 900;
  const PT = 240;

  // belt: steady crawl, fast-forward between "nhịn được" and the 13th plate
  const ff = Math.max(0, Math.min(f, tamaAt) - countAt);
  const shift = local * 7 + ff * 62;
  const fast = f >= countAt && f < tamaAt;
  const count = f < countAt ? 0 : Math.min(12, Math.floor(((f - countAt) / Math.max(1, tamaAt - countAt - 4)) * 12) + 1);

  // the salmon plate crosses the frame during the first beat
  const sx = interpolate(f, [b1.from, b1.to], [-360, 1500]);
  // 我慢 pulls: two tugs across the native clip
  const tugs = ja ? [ja.from + 2, ja.from + (ja.to - ja.from) * 0.52] : [];
  const tugK = tugs.reduce((a, t) => (f >= t ? Math.max(a, Math.exp(-(f - t) / 7)) : a), 0);
  const tugN = tugs.filter((t) => f >= t).length;
  const lean = reachAt === undefined || second ? 0 : interpolate(f, [reachAt, reachAt + 16], [0, 1], { ...CLAMP, easing: ease });
  const follow = second ? 0 : interpolate(sx, [-360, 1500], [-1, 1]);
  const leanNow = lean * (tugN === 0 ? 1 : ja && f < ja.to ? 0.2 + 0.5 * (1 - tugK) : 0.12);

  // tamago: enters slowly, stops in front of Pô, gets eaten
  const tk = f - tamaAt;
  const tx = interpolate(f, [tamaAt, loseAt], [-320, 500], { ...CLAMP, easing: Easing.out(Easing.quad) });
  const lost = f >= loseAt;
  const lk = f - loseAt;
  const eatP = lost ? interpolate(lk, [0, 12], [0, 1], { ...CLAMP, easing: ease }) : 0;
  const goneAt = (priceAt ?? loseAt + 40) + 16;
  const gone = interpolate(f, [goneAt, goneAt + 18], [1, 0], CLAMP);

  // craving
  const vSalmon = interpolate(f, [b1.from, reachAt ?? b1.from + 60], [0.2, 0.86], CLAMP) - tugN * 0.14 - (ja && f >= ja.to ? 0.12 : 0);
  const v = !second ? vSalmon : f < tamaAt ? 0.3 + count * 0.035 : lost ? interpolate(lk, [0, 50], [1.05, 0.12], CLAMP) : 1.05;
  const mood = lost ? 'cheer' : second ? (f >= tamaAt ? 'think' : 'nervous') : 'sleepy';
  const mp = second ? 0 : pop(f, meanAt, fps, 240, 11);
  const jp = ja && !second ? pop(f, ja.from, fps, 260, 10) : 0;
  const pricep = pop(f, priceAt, fps, 260, 10);
  const munch = lost ? Math.abs(Math.sin(lk * 0.55)) * 14 * gone : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#24140A', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${shake(f, [...tugs, tamaAt, loseAt], 16)}px, 0) scale(${1.03 + (f >= tamaAt && !lost ? 0.05 * Math.min(1, tk / 20) : 0)})`, transformOrigin: '50% 45%' }}>
        <Bg name="bg-kaiten" s={1.22} dx={interpolate(local, [0, 600], [90, -90], CLAMP)} dy={-70} filter={fast ? 'blur(1.5px)' : undefined} />
        <Po
          tl={tl}
          mood={mood}
          f={f}
          left={90 + follow * 70 + leanNow * 90 - tugK * 40}
          top={PT + leanNow * 70 - munch}
          size={size}
          word={lost ? undefined : word}
          lit={tugK > 0.3 ? (tugN % 2 ? 0 : 1) : undefined}
          flap={Math.sin(f * 0.14) * 2 + (f >= tamaAt && !lost ? Math.sin(f * 1.8) * 9 : 0)}
          noteStyle={{ transform: `rotate(-3deg) scale(${1 + tugK * 0.9})` }}
          style={{ transform: `rotate(${follow * 5 + leanNow * 9 - tugK * 8}deg)`, transformOrigin: '50% 90%' }}
        />
        {/* the note gives up and flutters away */}
        {lost && lk < 40 && <Note word={word} w={size * NOTE_K} style={{ left: 540 - size * NOTE_K * 0.5 + lk * 16, top: PT + size * NOTE_Y - lk * 22 + lk * lk * 0.35, transform: `rotate(${lk * 17}deg) scale(${1 + lk * 0.02})`, opacity: 1 - lk / 40 }} />}
        <Belt top={1000} h={340} shift={shift} gap={fast ? 300 : 430} tags={!fast} filter={fast ? 'blur(2px)' : undefined} />
        {fast &&
          Array.from({ length: 7 }, (_, i) => (
            <div key={i} style={{ position: 'absolute', left: mod(i * 190 + f * 90, 1400) - 200, top: 960 + seed(i, 4) * 330, width: 260, height: 7, borderRadius: 4, background: 'rgba(255,244,220,0.75)' }} />
          ))}
        {/* hero salmon plate, close to the lens */}
        {!second && <Plate art="plate-salmon" w={600} cx={sx} baseY={1345} tag glow="rgba(255,170,90,0.55)" />}
        {/* the thirteenth plate */}
        {second && f >= tamaAt && gone > 0 && (
          <Plate
            art="plate-tamago"
            w={interpolate(eatP, [0, 1], [520, 330])}
            cx={interpolate(eatP, [0, 1], [tx, 540])}
            baseY={interpolate(eatP, [0, 1], [1335, 1010]) - munch}
            glow={`rgba(255,214,90,${0.5 + 0.3 * Math.sin(f * 0.4)})`}
            style={{ opacity: gone, transform: `scale(${0.4 + 0.6 * gone})` }}
          >
            {pricep > 0 && <PriceFlag v={scene.props.price ?? 120} s={1.5} />}
          </Plate>
        )}
        {second &&
          f >= tamaAt &&
          !lost &&
          Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2 + f * 0.05;
            return <Star key={i} x={tx + Math.cos(a) * 300} y={1160 + Math.sin(a) * 190} sz={26 + (i % 3) * 12} o={0.5 + 0.5 * Math.sin(f * 0.5 + i)} c="#FFE89A" />;
          })}
      </AbsoluteFill>
      <Grade />
      <WalletTag value={scene.props.wallet ?? 700} f={f} fps={fps} at={scene.from} hit={priceAt} />
      <Tag p={pricep} bg={RED} color="#FFFFFF" size={54} rot={4} style={{ left: 340, top: 166, zIndex: 31 }}>
        −{yen(scene.props.price ?? 120)}
      </Tag>
      <Gauge v={v} w={300} f={f} style={{ left: 740, top: 250, transform: 'rotate(5deg)', zIndex: 20 }} />
      {/* 我慢 written big, stamped once per native "がまん" */}
      <WordCard word={word} p={jp} lit={tugK > 0.35 ? -1 : undefined} bump={tugK} />
      <Tag p={mp} bg={YELLOW} size={72} rot={-2} style={{ left: 56, top: 540, zIndex: 22 }}>
        {scene.props.meaning}
      </Tag>
      {/* resisted-plates counter */}
      {second && (
        <div
          style={{
            position: 'absolute',
            left: 60,
            top: 270,
            zIndex: 21,
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            padding: '4px 30px 0 24px',
            background: f >= tamaAt ? '#FFD666' : PAPER,
            border: `6px solid ${INK}`,
            borderRadius: 26,
            boxShadow: `0 9px 0 ${INK}`,
            transform: `rotate(-3deg) scale(${1 + (fast ? 0.05 * Math.sin(f * 1.2) : 0) + (f >= tamaAt ? 0.1 * Math.exp(-tk / 6) : 0)})`,
            transformOrigin: '0 50%',
          }}
        >
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 46, color: INK, lineHeight: 1.1 }}>{f >= tamaAt ? 'ĐĨA THỨ' : 'ĐÃ NHỊN'}</span>
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 150, color: f >= tamaAt ? '#B8261C' : INK, lineHeight: 1.05, minWidth: 150, textAlign: 'center' }}>{f >= tamaAt ? 13 : count}</span>
          {f < tamaAt && <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 46, color: INK }}>ĐĨA</span>}
        </div>
      )}
      <Cap scene={scene} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = {
  sy05_slap: Slap,
  sy05_brush: Brush,
  sy05_crown: Crown,
  sy05_gauge: GaugeScene,
  sy05_resist: Resist,
};
