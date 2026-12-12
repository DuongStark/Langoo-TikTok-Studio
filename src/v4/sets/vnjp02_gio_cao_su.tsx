// Pure 2D split-flap departure board × dusk station platform for `vnjp02-gio-cao-su`.
// Every fact travels through flap tiles; Pô argues both sides, Lu only blows the whistle for one second, and the last frames flip back to the cover.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile } from 'remotion';
import { LuSprite, PoSprite, SetProps, beatAt, cue, shake, textOf } from '../kit';
import { FONT, HAND, JP_SANS, JP_SERIF } from '../ui';

const COAL = '#1F1D1B';
const TILE = '#26231F';
const BRASS = '#D4A13B';
const BRASS_HI = '#F3D27A';
const BRASS_LO = '#8C6520';
const CREAM = '#FAF5E8';
const RED = '#C83E2B';
const INDIGO = '#1E4470';
const DUSK = '#E68A3E';
const INK = '#12100E';
const W = 1080;
const H = 1920;
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const EASE_OUT = { ...CLAMP, easing: Easing.out(Easing.cubic) };
const ART = 'episodes/vnjp02-gio-cao-su/art/';
const FILL = { width: '100%', height: '100%', left: 0, top: 0 } as const;
const STICKER = `drop-shadow(4px 0 0 ${CREAM}) drop-shadow(-4px 0 0 ${CREAM}) drop-shadow(0 4px 0 ${CREAM}) drop-shadow(0 -4px 0 ${CREAM}) drop-shadow(6px 8px 0 rgba(18,16,14,0.36))`;
const BRASS_GRAD = `linear-gradient(135deg, ${BRASS_HI} 0%, ${BRASS} 28%, ${BRASS_LO} 52%, ${BRASS} 76%, ${BRASS_HI} 100%)`;
const SHADE_TOP = 'linear-gradient(180deg, rgba(255,255,255,0.10), rgba(255,255,255,0) 70%)';
const SHADE_BOTTOM = 'linear-gradient(180deg, rgba(0,0,0,0.26), rgba(0,0,0,0) 46%)';
const GRADE_JP1 = 'linear-gradient(180deg, rgba(30,68,112,0.20) 0%, rgba(30,68,112,0) 38%, rgba(230,138,62,0.10) 100%)';
const GRADE_JP2 = 'linear-gradient(180deg, rgba(24,38,78,0.50) 0%, rgba(96,48,84,0.30) 44%, rgba(230,138,62,0.24) 74%, rgba(31,29,27,0.38) 100%)';
const GRADE_SAVE = 'radial-gradient(ellipse at 50% 26%, rgba(255,224,150,0.40) 0%, rgba(255,224,150,0.10) 46%, rgba(250,245,232,0.06) 100%)';
const GRADE_VN1 = 'radial-gradient(ellipse at 28% 46%, rgba(230,138,62,0.42) 0%, rgba(200,62,43,0.30) 56%, rgba(31,29,27,0.30) 100%)';
const GRADE_OUTRO = 'radial-gradient(ellipse at 50% 45%, rgba(31,29,27,0) 40%, rgba(18,16,14,0.45) 100%)';

// bg_flap_board.png: 12 × 13 painted cells
const GX = 89;
const GPX = 75.9;
const GW = 71;
const GY = 61;
const GPY = 140.1;
const GH = 115;
const COLS = 12;
const ROWS = 13;
// bg_platform_dusk.png: blank cream face of the hanging clock
const CLOCK = { x: 544, y: 438, r: 126 };
// accessories, as fractions of Pô's box
const TIE = { x: 0.5, y: 0.57, w: 0.13 };
const HAT = { x: 0.5, y: -0.08, w: 0.56 };
const LEAD = 240;
const PAN: Record<string, number> = { jp1: 1, vn1: -1, jp2: 1, save: -1 };
const SHAKES: Record<string, string[]> = {
  hook: ['flap_vn', 'flap_jp'],
  jp1: ['jp_late'],
  vn1: ['vn_home'],
  jp2: ['jp2_cert', 'jp2_boss'],
  save: [],
  outro: ['lu_whistle', 'langoo_ping'],
};

type SceneT = SetProps['scene'];
type BeatT = SceneT['beats'][number];
type PhaseProps = SetProps & { beat: BeatT; t: number };
type CoverLine = { t: string; accent?: boolean };
type Face = { ch: string; bg: string; fg: string };
type Arc = { m0: number; m1: number; p: number };
type Score = { from: number; to: number; at: number | undefined };
type PlatformState = { s: number; tx: number; ty: number; minutes: number; arc?: Arc; grade: string };
type Cell = { i: number; row: number; x: number; y: number; ph: number; s: number; j: number };

const COVER: CoverLine[] = [{ t: 'HẸN 7 GIỜ, MẤY GIỜ TỚI?' }, { t: 'VIỆT 7 RƯỠI, NHẬT 6:50!', accent: true }];
const ROLL_POOL = [...'0123456789:0123456789時分前遅延駅発着VIETNAMHG'];
const LATIN_POOL = [...'0123456789ABCDEGHIKLMNOPRSTUVXY'];
const JP_POOL = [...'あいうえおかきくけこさしすせそ時分前駅発着遅延'];
const STAR4 = '0,-30 8,-8 30,0 8,8 0,30 -8,8 -30,0 -8,-8';
const TICKET_BODY = 'M14 2 H105 A13 13 0 0 0 131 2 H414 A12 12 0 0 1 426 14 V282 A12 12 0 0 1 414 294 H131 A13 13 0 0 0 105 294 H14 A12 12 0 0 1 2 282 V14 A12 12 0 0 1 14 2 Z';
const TICKET_STUB = 'M14 2 H105 A13 13 0 0 0 118 15 V281 A13 13 0 0 0 105 294 H14 A12 12 0 0 1 2 282 V14 A12 12 0 0 1 14 2 Z';

const rnd = (i: number, salt = 0) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const lerp = (p: number, a: number, b: number) => a + (b - a) * p;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const sp = (f: number, at: number | undefined, fps: number, stiffness = 240, damping = 15) =>
  at === undefined || f < at ? 0 : spring({ frame: f - at, fps, config: { stiffness, damping } });
const isJp = (s: string) => /[\u3040-\u30ff\u3400-\u9fff]/.test(s);
const saidAt = (b: BeatT | undefined, phrase: string) => {
  if (!b) return undefined;
  const i = textOf(b).toLowerCase().indexOf(phrase.toLowerCase());
  if (i < 0) return undefined;
  const m = b.say.marks.find(([, ce]) => ce > i);
  return m ? b.from + m[0] : undefined;
};
const emW = (ch: string) => {
  if (ch === ' ') return 0.26;
  if (isJp(ch)) return 1;
  const b = ch.normalize('NFD').charAt(0);
  if (/[.,:;!']/.test(b)) return 0.28;
  if (b === '?') return 0.54;
  if (/[0-9]/.test(b)) return 0.6;
  if (b === 'I') return 0.32;
  if (/[MW]/.test(b)) return 0.9;
  if (/[DĐGHNOQU]/.test(b)) return 0.74;
  if (/[A-Z]/.test(b)) return 0.66;
  if (/[ilj]/.test(b)) return 0.28;
  if (/[mw]/.test(b)) return 0.86;
  return 0.56;
};
const emOf = (s: string) => [...s].reduce((n, ch) => n + emW(ch), 0);
const star = (cx: number, cy: number, R: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? R * 0.382 : R;
    return `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`;
  }).join(' ');
const STAR5 = star(45, 30, 18);

const CELLS: Cell[] = Array.from({ length: ROWS * COLS }, (_, i) => {
  const row = Math.floor(i / COLS);
  const col = i % COLS;
  return {
    i,
    row,
    x: GX + col * GPX - 1,
    y: GY + row * GPY - 1,
    ph: (ROWS - row + Math.floor(rnd(i, 3) * 3)) % 6,
    s: rnd(i, 4) > 0.5 ? 1 : 0,
    j: rnd(i, 5),
  };
});
const AMBIENT = CELLS.filter((c) => rnd(c.i, 21) < 0.2);

const HalfFace: React.FC<{ face: Face; w: number; h: number; top: boolean; fs: number; r: number; sy?: number }> = ({ face, w, h, top, fs, r, sy }) => {
  const jp = isJp(face.ch);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: top ? 0 : h / 2,
        width: w,
        height: h / 2,
        overflow: 'hidden',
        backgroundColor: face.bg,
        backgroundImage: top ? SHADE_TOP : SHADE_BOTTOM,
        borderRadius: top ? `${r}px ${r}px 0 0` : `0 0 ${r}px ${r}px`,
        transform: sy === undefined ? undefined : `scaleY(${sy.toFixed(3)})`,
        transformOrigin: top ? '50% 100%' : '50% 0%',
        filter: sy === undefined ? undefined : 'brightness(0.84)',
      }}
    >
      {face.ch !== '' && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: top ? 0 : -h / 2,
            width: w,
            height: h,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: jp ? JP_SANS : FONT,
            fontWeight: jp ? 900 : 800,
            fontSize: fs,
            lineHeight: 1,
            color: face.fg,
            whiteSpace: 'pre',
            transform: `translateY(${(jp ? 0 : fs * 0.06).toFixed(1)}px)`,
          }}
        >
          {face.ch}
        </div>
      )}
    </div>
  );
};

const Flap: React.FC<{ x: number; y: number; w: number; h: number; a: Face; b: Face; p: number; fs: number; r?: number; pins?: boolean }> = ({
  x,
  y,
  w,
  h,
  a,
  b,
  p,
  fs,
  r = 8,
  pins = false,
}) => {
  const hinge = Math.max(2, Math.round(h * 0.028));
  const pinW = Math.max(3, Math.round(w * 0.06));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h }}>
      <HalfFace face={p > 0 ? b : a} w={w} h={h} top fs={fs} r={r} />
      <HalfFace face={p >= 1 ? b : a} w={w} h={h} top={false} fs={fs} r={r} />
      {p > 0 && p < 0.5 && <HalfFace face={a} w={w} h={h} top fs={fs} r={r} sy={1 - p * 2} />}
      {p > 0.5 && p < 1 && <HalfFace face={b} w={w} h={h} top={false} fs={fs} r={r} sy={p * 2 - 1} />}
      <div style={{ position: 'absolute', left: 0, top: h / 2 - hinge / 2, width: w, height: hinge, backgroundColor: INK }} />
      {pins && (
        <>
          <div style={{ position: 'absolute', left: -1, top: h * 0.43, width: pinW, height: h * 0.14, backgroundColor: '#C9CCD1', borderRadius: 1 }} />
          <div style={{ position: 'absolute', right: -1, top: h * 0.43, width: pinW, height: h * 0.14, backgroundColor: '#C9CCD1', borderRadius: 1 }} />
        </>
      )}
    </div>
  );
};

const FlapRow: React.FC<{
  text: string;
  x: number;
  y: number;
  tw: number;
  th: number;
  f: number;
  at: number | undefined;
  gap?: number;
  stagger?: number;
  roll?: number;
  bg?: string;
  fg?: string;
  fs?: number;
  seed?: number;
  from?: string;
  r?: number;
  pins?: boolean;
}> = ({ text, x, y, tw, th, f, at, gap = 4, stagger = 1, roll = 6, bg = TILE, fg = CREAM, fs, seed = 1, from, r, pins }) => {
  const chars = [...text];
  const old = from ? [...from] : [];
  const size = fs ?? Math.round(Math.min(th * 0.74, tw * 1.08));
  return (
    <>
      {chars.map((ch, i) => {
        const fin: Face = { ch: ch === ' ' ? '' : ch, bg, fg };
        const prev: Face = { ch: old[i] && old[i] !== ' ' ? old[i] : '', bg, fg };
        const start = at === undefined ? Infinity : at + i * stagger;
        const lock = ch === ' ' ? start : start + roll;
        const pool = isJp(ch) ? JP_POOL : LATIN_POOL;
        const scr = (n: number): Face => (n < 0 ? prev : { ch: pool[Math.floor(rnd(n * 3.1 + i * 13.7, seed) * pool.length)], bg, fg });
        let a = prev;
        let b = prev;
        let p = 1;
        if (old[i] === ch) {
          a = fin;
          b = fin;
        } else if (f >= lock) {
          a = lock > start ? scr(Math.floor((lock - start - 1) / 2)) : prev;
          b = fin;
          p = interpolate(f, [lock, lock + 3], [0.3, 1], CLAMP);
        } else if (f >= start) {
          const k = f - start;
          const n = Math.floor(k / 2);
          a = scr(n - 1);
          b = scr(n);
          p = k % 2 === 0 ? 0.5 : 1;
        }
        return <Flap key={i} x={x + i * (tw + gap)} y={y} w={tw} h={th} a={a} b={b} p={p} fs={size} r={r} pins={pins} />;
      })}
    </>
  );
};

const BrassPanel: React.FC<{ x: number; y: number; w: number; h: number; bg?: string; glow?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({
  x,
  y,
  w,
  h,
  bg = '#191715',
  glow,
  style,
  children,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: w,
      height: h,
      borderRadius: 16,
      backgroundImage: BRASS_GRAD,
      boxShadow: `0 0 0 4px ${INK}, 9px 11px 0 rgba(18,16,14,0.42)${glow ? `, 0 0 70px ${glow}` : ''}`,
      ...style,
    }}
  >
    <div style={{ position: 'absolute', left: 8, top: 8, right: 8, bottom: 8, borderRadius: 9, backgroundColor: bg, boxShadow: `inset 0 0 0 3px ${INK}` }}>{children}</div>
    {[0, 1, 2, 3].map((k) => (
      <div
        key={k}
        style={{
          position: 'absolute',
          left: k % 2 ? undefined : 1,
          right: k % 2 ? 1 : undefined,
          top: k < 2 ? 1 : undefined,
          bottom: k < 2 ? undefined : 1,
          width: 6,
          height: 6,
          borderRadius: 3,
          backgroundColor: BRASS_LO,
          boxShadow: `inset 0 0 0 1px ${INK}`,
        }}
      />
    ))}
  </div>
);

const Label: React.FC<{
  x: number;
  y: number;
  w?: number;
  size?: number;
  color?: string;
  align?: 'left' | 'center' | 'right';
  font?: string;
  opacity?: number;
  spacing?: number;
  children: React.ReactNode;
}> = ({ x, y, w, size = 26, color = BRASS_HI, align = 'center', font = FONT, opacity = 1, spacing = 1, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, fontFamily: font, fontWeight: 800, fontSize: size, lineHeight: 1.15, color, textAlign: align, whiteSpace: 'nowrap', letterSpacing: spacing, opacity }}>
    {children}
  </div>
);

const Flag: React.FC<{ kind: 'vn' | 'jp'; x: number; y: number; w: number; rot?: number }> = ({ kind, x, y, w, rot = 0 }) => (
  <svg width={w} height={(w * 2) / 3} viewBox="0 0 90 60" style={{ position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg)`, overflow: 'visible' }}>
    <rect x={1.5} y={1.5} width={87} height={57} rx={3} fill={kind === 'vn' ? RED : '#FFFDF6'} stroke={INK} strokeWidth={3} />
    {kind === 'vn' ? <polygon points={STAR5} fill="#FFD43B" /> : <circle cx={45} cy={30} r={17} fill={RED} />}
  </svg>
);

const ClockDial: React.FC<{ cx: number; cy: number; R: number; minutes: number; arc?: Arc; rim?: boolean }> = ({ cx, cy, R, minutes, arc, rim = false }) => {
  const xy = (deg: number, r: number): [number, number] => {
    const a = (deg * Math.PI) / 180;
    return [cx + Math.sin(a) * r, cy - Math.cos(a) * r];
  };
  const a0 = arc ? arc.m0 * 6 : 0;
  const [sx, sy] = xy(a0, R * 0.9);
  const [ex, ey] = xy(arc ? a0 + (arc.m1 - arc.m0) * 6 * arc.p : 0, R * 0.9);
  return (
    <g>
      {rim && (
        <>
          <circle cx={cx + 7} cy={cy + 9} r={R + 16} fill="rgba(18,16,14,0.4)" />
          <circle cx={cx} cy={cy} r={R + 14} fill={BRASS} stroke={INK} strokeWidth={6} />
          <circle cx={cx} cy={cy} r={R + 5} fill="none" stroke={BRASS_LO} strokeWidth={4} />
        </>
      )}
      <circle cx={cx} cy={cy} r={R} fill="#FBF4DF" opacity={rim ? 1 : 0.55} stroke={rim ? INK : 'none'} strokeWidth={rim ? 4 : 0} />
      {arc && arc.p > 0 && (
        <path d={`M${cx} ${cy} L${sx.toFixed(1)} ${sy.toFixed(1)} A${(R * 0.9).toFixed(1)} ${(R * 0.9).toFixed(1)} 0 0 1 ${ex.toFixed(1)} ${ey.toFixed(1)} Z`} fill={RED} opacity={0.82} />
      )}
      {Array.from({ length: 60 }, (_, i) => {
        const big = i % 5 === 0;
        const [x1, y1] = xy(i * 6, R * (big ? 0.8 : 0.87));
        const [x2, y2] = xy(i * 6, R * 0.94);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={R * (big ? 0.036 : 0.014)} strokeLinecap="round" />;
      })}
      {[12, 3, 6, 9].map((n) => {
        const [tx, ty] = xy(n * 30, R * 0.63);
        return (
          <text key={n} x={tx} y={ty + R * 0.02} textAnchor="middle" dominantBaseline="central" fontFamily={FONT} fontWeight={800} fontSize={R * 0.24} fill={INK}>
            {n}
          </text>
        );
      })}
      <g transform={`rotate(${(((minutes / 60) % 12) * 30).toFixed(2)} ${cx} ${cy})`}>
        <line x1={cx} y1={cy + R * 0.1} x2={cx} y2={cy - R * 0.5} stroke={INK} strokeWidth={R * 0.085} strokeLinecap="round" />
      </g>
      <g transform={`rotate(${((minutes % 60) * 6).toFixed(2)} ${cx} ${cy})`}>
        <line x1={cx} y1={cy + R * 0.12} x2={cx} y2={cy - R * 0.78} stroke={INK} strokeWidth={R * 0.055} strokeLinecap="round" />
      </g>
      <circle cx={cx} cy={cy} r={R * 0.075} fill={RED} stroke={INK} strokeWidth={R * 0.025} />
    </g>
  );
};

const BoardArt: React.FC<{ zoom?: number; grade?: string; children?: React.ReactNode }> = ({ zoom = 1, grade, children }) => (
  <>
    <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${zoom.toFixed(4)})`, transformOrigin: '50% 50%' }}>
      <Img src={staticFile(`${ART}bg_flap_board.png`)} style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }} />
      {children}
    </div>
    {grade && <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, backgroundImage: grade }} />}
  </>
);

const PlatformArt: React.FC<PlatformState> = ({ s, tx, ty, minutes, arc, grade }) => (
  <>
    <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${s.toFixed(4)})` }}>
      <Img src={staticFile(`${ART}bg_platform_dusk.png`)} style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }}>
        <ClockDial cx={CLOCK.x} cy={CLOCK.y} R={CLOCK.r} minutes={minutes} arc={arc} />
      </svg>
    </div>
    <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, backgroundImage: grade }} />
  </>
);

const platformState = (phase: string, sc: SceneT, f: number, fps: number): PlatformState | undefined => {
  const local = Math.max(0, Math.min(f, sc.to) - sc.from);
  const len = Math.max(1, sc.to - sc.from);
  if (phase === 'jp1') {
    const five = cue(sc, 'jp_five') ?? sc.from + 99;
    const s = interpolate(local, [0, len], [1.4, 1.48], CLAMP);
    const rewind = interpolate(local, [2, 24], [0, 1], EASE_OUT);
    return {
      s,
      tx: 540 - CLOCK.x * s,
      ty: 452 - CLOCK.y * s,
      minutes: lerp(rewind, 1170, 1140) - 5 * sp(f, five, fps, 170, 9),
      arc: { m0: 55, m1: 60, p: interpolate(f, [five + 5, five + 15], [0, 1], CLAMP) },
      grade: GRADE_JP1,
    };
  }
  if (phase === 'jp2') {
    const delay = cue(sc, 'jp2_delay') ?? sc.from + 17;
    const s = interpolate(local, [0, len], [1.3, 1.36], CLAMP);
    return {
      s,
      tx: W * (1 - s),
      ty: 420 - CLOCK.y * s,
      minutes: 1140 + 5 * sp(f, delay, fps, 170, 10),
      arc: { m0: 0, m1: 5, p: interpolate(f, [delay + 3, delay + 13], [0, 1], CLAMP) },
      grade: GRADE_JP2,
    };
  }
  if (phase === 'save') {
    const s = interpolate(local, [0, len], [1.12, 1.17], CLAMP);
    return { s, tx: (W * (1 - s)) / 2, ty: H * (1 - s), minutes: 1145, grade: GRADE_SAVE };
  }
  return undefined;
};

const Backdrop: React.FC<{ phase: string; scene: SceneT; f: number; fps: number }> = ({ phase, scene, f, fps }) => {
  const st = platformState(phase, scene, f, fps);
  if (st) return <PlatformArt {...st} />;
  return <BoardArt zoom={phase === 'hook' ? 1.12 : phase === 'vn1' ? 1.03 : 1} grade={phase === 'vn1' ? GRADE_VN1 : phase === 'outro' ? GRADE_OUTRO : undefined} />;
};

const rollFace = (c: Cell, n: number): Face => {
  const ch = ROLL_POOL[Math.floor(rnd(c.i * 3.7 + n * 1.3, 6) * ROLL_POOL.length)];
  if ((Math.floor(n / 2) + c.s) % 2 === 0) return { ch, bg: COAL, fg: rnd(c.i, 9) > 0.8 ? BRASS : CREAM };
  return { ch, bg: rnd(c.i + n, 11) > 0.86 ? BRASS_HI : CREAM, fg: COAL };
};

const RollCells: React.FC<{ t: number; settle: number }> = ({ t, settle }) => (
  <>
    {CELLS.map((c) => {
      if (t >= settle + c.row * 1.1 + c.j * 4) return null;
      const k = t + c.ph;
      const n = Math.floor(k / 3) + 8;
      const mid = k % 3 === 0;
      return <Flap key={c.i} x={c.x} y={c.y} w={GW + 2} h={GH + 2} a={rollFace(c, mid ? n - 1 : n)} b={rollFace(c, n)} p={mid ? 0.5 : 1} fs={62} r={9} />;
    })}
  </>
);

const AmbientCells: React.FC<{ t: number }> = ({ t }) => (
  <>
    {AMBIENT.map((c) => {
      const period = 16 + Math.floor(rnd(c.i, 22) * 16);
      const k = t + Math.floor(rnd(c.i, 23) * period);
      const n = Math.floor(k / period);
      const face = (m: number): Face => ({ ch: ROLL_POOL[Math.floor(rnd(c.i * 1.7 + m * 5.3, 24) * ROLL_POOL.length)], bg: TILE, fg: 'rgba(212,161,59,0.6)' });
      return <Flap key={c.i} x={c.x} y={c.y} w={GW + 2} h={GH + 2} a={face(n - 1)} b={face(n)} p={interpolate(k % period, [0, 4], [0.2, 1], CLAMP)} fs={62} r={9} />;
    })}
  </>
);

const PoBox: React.FC<{ left: number; top: number; size: number; rot?: number; dx?: number; dy?: number; children: React.ReactNode }> = ({
  left,
  top,
  size,
  rot = 0,
  dx = 0,
  dy = 0,
  children,
}) => (
  <div
    style={{
      position: 'absolute',
      left,
      top,
      width: size,
      height: size,
      transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`,
      transformOrigin: '50% 90%',
      filter: STICKER,
    }}
  >
    {children}
  </div>
);

const Tie: React.FC = () => (
  <svg viewBox="0 0 60 110" style={{ position: 'absolute', left: `${(TIE.x - TIE.w / 2) * 100}%`, top: `${TIE.y * 100}%`, width: `${TIE.w * 100}%`, overflow: 'visible' }}>
    <polygon points="18,4 42,4 38,24 22,24" fill={RED} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <polygon points="22,24 38,24 48,82 30,106 12,82" fill={RED} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <line x1={27} y1={36} x2={24} y2={78} stroke="rgba(250,245,232,0.55)" strokeWidth={4} strokeLinecap="round" />
  </svg>
);

const Hat: React.FC = () => (
  <svg
    viewBox="0 0 240 120"
    style={{ position: 'absolute', left: `${(HAT.x - HAT.w / 2) * 100}%`, top: `${HAT.y * 100}%`, width: `${HAT.w * 100}%`, overflow: 'visible', transform: 'rotate(-7deg)' }}
  >
    <path d="M120 6 L232 98 Q120 126 8 98 Z" fill="#EBD9A2" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M120 6 L84 108 M120 6 L156 108 M120 6 L48 104 M120 6 L192 104" fill="none" stroke="#B99A55" strokeWidth={3} strokeLinecap="round" />
    <path d="M36 92 Q120 116 204 92" fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" />
  </svg>
);

const Tem: React.FC<{ text: string; color: string; x: number; y: number; rot?: number; scale?: number; size?: number }> = ({ text, color, x, y, rot = -4, scale = 1, size = 34 }) =>
  scale <= 0 ? null : (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `rotate(${rot}deg) scale(${scale.toFixed(3)})`,
        transformOrigin: '50% 50%',
        backgroundColor: CREAM,
        border: `4px solid ${color}`,
        borderRadius: 8,
        boxShadow: `0 0 0 3px ${INK}, inset 0 0 0 3px ${CREAM}, inset 0 0 0 5px ${color}, 5px 6px 0 rgba(18,16,14,0.38)`,
        padding: `${Math.round(size * 0.32)}px ${Math.round(size * 0.5)}px ${Math.round(size * 0.12)}px`,
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1,
        color,
        whiteSpace: 'nowrap',
        letterSpacing: 1,
      }}
    >
      {text}
    </div>
  );

const InkStamp: React.FC<{ lines: string[]; x: number; y: number; f: number; at: number | undefined; fps: number; rot?: number; size?: number; color?: string }> = ({
  lines,
  x,
  y,
  f,
  at,
  fps,
  rot = -8,
  size = 60,
  color = RED,
}) => {
  if (at === undefined || f < at) return null;
  const p = spring({ frame: f - at, fps, config: { stiffness: 420, damping: 20 } });
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `rotate(${rot}deg) scale(${lerp(p, 2.3, 1).toFixed(3)})`,
        transformOrigin: '50% 50%',
        opacity: Math.min(1, p * 3),
        border: `7px solid ${color}`,
        borderRadius: 14,
        padding: '14px 26px 4px',
        backgroundColor: 'rgba(250,245,232,0.95)',
        boxShadow: `inset 0 0 0 4px rgba(250,245,232,0.95), inset 0 0 0 8px ${color}, 6px 8px 0 rgba(18,16,14,0.35)`,
      }}
    >
      {lines.map((l, i) => (
        <div key={i} style={{ fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.02, color, whiteSpace: 'nowrap', textAlign: 'center', letterSpacing: 1 }}>
          {l}
        </div>
      ))}
    </div>
  );
};

const Subtitle: React.FC<{ beat: BeatT; f: number; fps: number }> = ({ beat, f, fps }) => {
  const local = f - beat.from;
  const full = textOf(beat);
  const chunks = beat.say.chunks && beat.say.chunks.length > 0 ? beat.say.chunks : [[0, full.length, 0] as [number, number, number]];
  const [k0, k1] = chunks.filter((c) => c[2] <= local).at(-1) ?? chunks[0];
  const now = beat.say.marks.filter(([mf]) => mf <= local).at(-1)?.[1] ?? 1;
  const ends = [...full.matchAll(k1 - k0 > 30 ? /[.?!…,:]\s/g : /[.?!…]\s/g)].map((m) => (m.index ?? 0) + 2);
  const c0 = Math.max(k0, ...ends.filter((e) => e < now), 0);
  const c1 = Math.min(k1, ...ends.filter((e) => e >= now && e > c0));
  const words = [...full.matchAll(/\S+/g)].filter((m) => (m.index ?? 0) >= c0 && (m.index ?? 0) < c1);
  if (!words.length) return null;

  const n = full.slice(c0, c1).trim().length;
  const fs = n <= 16 ? 62 : n <= 28 ? 56 : n <= 46 ? 50 : 44;
  const segAt = (pos: number) => {
    let cur = 0;
    for (const s of beat.say.segs) if (pos < (cur += s.t.length)) return s;
    return undefined;
  };

  return (
    <div style={{ position: 'absolute', left: 52, width: 888, bottom: H - 1535, display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
      <div
        style={{
          maxWidth: 888,
          boxSizing: 'border-box',
          backgroundColor: 'rgba(31,29,27,0.96)',
          border: `5px solid ${BRASS}`,
          borderRadius: 14,
          boxShadow: `0 0 0 3px ${INK}, 6px 8px 0 rgba(18,16,14,0.4)`,
          padding: '11px 24px 7px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: `2px ${Math.ceil(fs * 0.34)}px`,
          whiteSpace: 'pre-wrap',
        }}
      >
        {words.map((m, i) => {
          const at0 = m.index ?? 0;
          const mark = beat.say.marks.find(([, ce]) => ce > at0);
          const at = beat.from + (mark ? mark[0] : 0);
          const said = f >= at;
          const seg = segAt(at0);
          return (
            <span
              key={`${c0}-${i}`}
              style={{
                display: 'inline-block',
                whiteSpace: 'pre-wrap',
                fontFamily: seg?.jp ? JP_SANS : FONT,
                fontWeight: seg?.jp ? 900 : 800,
                fontSize: fs,
                lineHeight: 1.16,
                color: seg?.hl ? BRASS_HI : CREAM,
                borderBottom: seg?.jp ? `5px solid ${DUSK}` : undefined,
                opacity: said ? 1 : 0.4,
                transform: `scale(${(said ? lerp(sp(f, at, fps, 380, 18), 1.14, 1) : 1).toFixed(3)})`,
              }}
            >
              {m[0]}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const ScoreBar: React.FC<{ f: number; vn: Score; jp: Score; active: 'vn' | 'jp'; hide: number; enter: number }> = ({ f, vn, jp, active, hide, enter }) => {
  const digits = (sc: Score, x: number) => {
    const face = (v: number): Face => ({ ch: String(v % 10), bg: TILE, fg: CREAM });
    return (
      <>
        <Flap x={x} y={6} w={42} h={56} a={face(0)} b={face(0)} p={1} fs={46} r={6} />
        <Flap x={x + 46} y={6} w={42} h={56} a={face(sc.from)} b={face(sc.to)} p={sc.at === undefined || f < sc.at ? 0 : interpolate(f, [sc.at, sc.at + 7], [0, 1], CLAMP)} fs={46} r={6} />
      </>
    );
  };
  const hit = active === 'vn' ? vn.at : jp.at;
  const bump = hit === undefined || f < hit ? 1 : 1 + 0.08 * Math.exp(-(f - hit) / 5);
  const vnFace: Face = { ch: 'VIỆT', bg: RED, fg: CREAM };
  const jpFace: Face = { ch: 'NHẬT', bg: INDIGO, fg: CREAM };
  return (
    <BrassPanel x={172} y={116} w={648} h={84} style={{ transform: `translateY(${((1 - enter) * -230 - hide * 230).toFixed(1)}px) scale(${bump.toFixed(4)})`, opacity: 1 - hide }}>
      <Flag kind="vn" x={22} y={12} w={66} />
      <Flap x={98} y={6} w={104} h={56} a={vnFace} b={vnFace} p={1} fs={36} r={6} />
      {digits(vn, 210)}
      <div style={{ position: 'absolute', left: 298, top: 0, width: 28, height: 68, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 44, lineHeight: '70px', color: CREAM }}>:</div>
      {digits(jp, 326)}
      <Flap x={422} y={6} w={120} h={56} a={jpFace} b={jpFace} p={1} fs={36} r={6} />
      <Flag kind="jp" x={552} y={12} w={66} />
      <div style={{ position: 'absolute', left: active === 'vn' ? 98 : 422, top: 63, width: active === 'vn' ? 104 : 120, height: 4, borderRadius: 2, backgroundColor: BRASS_HI }} />
    </BrassPanel>
  );
};

const scoreOf = (phase: string, sc: SceneT): { vn: Score; jp: Score; active: 'vn' | 'jp' } | undefined => {
  if (phase === 'jp1') return { vn: { from: 0, to: 0, at: undefined }, jp: { from: 0, to: 1, at: cue(sc, 'jp_five') ?? sc.from + 99 }, active: 'jp' };
  if (phase === 'vn1') return { vn: { from: 0, to: 1, at: cue(sc, 'vn_dress') ?? sc.from + 70 }, jp: { from: 1, to: 1, at: undefined }, active: 'vn' };
  if (phase === 'jp2') return { vn: { from: 1, to: 1, at: undefined }, jp: { from: 1, to: 2, at: cue(sc, 'jp2_delay') ?? sc.from + 17 }, active: 'jp' };
  return undefined;
};

const Slats: React.FC<{ p: number }> = ({ p }) =>
  p <= 0 ? null : (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: 15 }, (_, k) => {
        const q = clamp01(p * 1.3 - (k / 14) * 0.3);
        if (q <= 0) return null;
        const c = GY + GH / 2 + (k - 1) * GPY;
        const h = (GPY + 2) * q;
        return (
          <div
            key={k}
            style={{
              position: 'absolute',
              left: 0,
              width: W,
              top: c - h / 2,
              height: h,
              boxSizing: 'border-box',
              backgroundColor: k % 2 ? '#2B2826' : BRASS,
              borderTop: `4px solid ${INK}`,
              borderBottom: `4px solid ${INK}`,
            }}
          >
            <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 4, marginTop: -2, backgroundColor: INK }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );

const Streaks: React.FC<{ amount: number; seed: number }> = ({ amount, seed }) =>
  amount <= 0.02 ? null : (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0, opacity: Math.min(1, amount * 1.4), pointerEvents: 'none' }}>
      {Array.from({ length: 14 }, (_, i) => (
        <rect
          key={i}
          x={rnd(i, seed) * 700 - 100}
          y={140 + rnd(i, seed + 1) * 1300}
          width={320 + rnd(i, seed + 2) * 520}
          height={4 + rnd(i, seed + 3) * 8}
          rx={4}
          fill={i % 3 ? CREAM : BRASS_HI}
          opacity={0.75}
        />
      ))}
    </svg>
  );

const GiantHands: React.FC<{ t: number }> = ({ t }) => {
  const cx = 540;
  const cy = 840;
  const hand = (deg: number, len: number, wd: number, fill: string) => (
    <g transform={`rotate(${deg.toFixed(2)} ${cx} ${cy})`}>
      <polygon
        points={`${cx - wd},${cy + 70} ${cx + wd},${cy + 70} ${cx + wd * 0.34},${cy - len} ${cx},${cy - len - 34} ${cx - wd * 0.34},${cy - len}`}
        fill={fill}
        stroke={INK}
        strokeWidth={8}
        strokeLinejoin="round"
      />
      <line x1={cx} y1={cy + 40} x2={cx} y2={cy - len + 20} stroke="rgba(250,245,232,0.45)" strokeWidth={4} strokeLinecap="round" />
    </g>
  );
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0, filter: 'drop-shadow(7px 9px 0 rgba(18,16,14,0.4))' }}>
      {hand(224 - t * 8.5, 300, 28, RED)}
      {hand(43 + t * 13, 400, 22, BRASS)}
      <circle cx={cx} cy={cy} r={30} fill={BRASS_HI} stroke={INK} strokeWidth={8} />
    </svg>
  );
};

const TimePanel: React.FC<{ team: 'vn' | 'jp'; x: number; y: number; t: number; lock: number }> = ({ team, x, y, t, lock }) => {
  const color = team === 'vn' ? RED : INDIGO;
  const chars = [...(team === 'vn' ? '19:30' : '18:50')];
  const seed = team === 'vn' ? 61 : 67;
  const bump = t > 0 && t >= lock ? 1 + 0.06 * Math.exp(-(t - lock) / 5) : 1;
  let x0 = 12;
  return (
    <BrassPanel x={x} y={y} w={590} h={250} style={{ transform: `scale(${bump.toFixed(4)})` }}>
      <Flag kind={team} x={12} y={9} w={66} />
      <Label x={90} y={8} size={38} color={CREAM} align="left">
        {team === 'vn' ? 'VIỆT NAM' : 'NHẬT BẢN'}
      </Label>
      <Label x={370} y={15} w={192} size={27} align="right">
        HẸN 19:00
      </Label>
      {chars.map((ch, j) => {
        const w = ch === ':' ? 54 : 118;
        const xx = x0;
        x0 += w + 6;
        const fin: Face = { ch, bg: color, fg: CREAM };
        const face = (n: number): Face => {
          const d = ch === ':' ? ':' : String(Math.floor(rnd(n * 2.3 + j * 17, seed) * 10));
          return Math.floor((n + j + 30) / 3) % 2 ? { ch: d, bg: CREAM, fg: color } : { ch: d, bg: color, fg: CREAM };
        };
        const lockJ = lock + j * 2;
        const k = t - 1;
        const n = Math.floor(k / 2);
        const st =
          t <= 0
            ? { a: fin, b: fin, p: 1 }
            : t >= lockJ
              ? { a: face(Math.floor((lockJ - 2) / 2)), b: fin, p: interpolate(t, [lockJ, lockJ + 3], [0.3, 1], CLAMP) }
              : { a: n === 0 ? fin : face(n - 1), b: face(n), p: k % 2 === 0 ? 0.5 : 1 };
        return <Flap key={j} x={xx} y={64} w={w} h={162} a={st.a} b={st.b} p={st.p} fs={150} r={10} pins />;
      })}
    </BrassPanel>
  );
};

const CoverPlate: React.FC<{ lines: CoverLine[]; t: number }> = ({ lines, t }) => (
  <BrassPanel x={52} y={115} w={888} h={225}>
    {lines.slice(0, 2).map((l, i) => {
      const words = l.t.split(' ').filter(Boolean);
      const fs = Math.min(64, Math.floor((860 - words.length * 20 - (words.length - 1) * 6) / (emOf(words.join('')) * 1.05)));
      const ws = words.map((w) => Math.ceil(emOf(w) * fs * 1.05) + 20);
      const total = ws.reduce((n, w) => n + w, 0) + (words.length - 1) * 6;
      const split = l.accent ? words.findIndex((w) => w.endsWith(',')) : -1;
      let x = (872 - total) / 2;
      return words.map((w, j) => {
        const face: Face = l.accent ? { ch: w, bg: CREAM, fg: split >= 0 && j > split ? INDIGO : RED } : { ch: w, bg: TILE, fg: CREAM };
        const at = 2 + (i * words.length + j) * 2;
        const x0 = x;
        x += ws[j] + 6;
        return <Flap key={`${i}-${j}`} x={x0} y={7 + i * 101} w={ws[j]} h={94} a={face} b={face} p={t < at ? 1 : interpolate(t, [at, at + 4], [0, 1], CLAMP)} fs={fs} r={7} />;
      });
    })}
  </BrassPanel>
);

const HookPhase: React.FC<PhaseProps> = ({ tl, scene, fps, beat, t }) => {
  const lockVn = (cue(scene, 'flap_vn') ?? scene.from + 32) - scene.from;
  const lockJp = (cue(scene, 'flap_jp') ?? scene.from + 88) - scene.from;
  const zoom = 1 + 0.12 * interpolate(t, [0, 60], [0, 1], EASE_OUT);
  const lines: CoverLine[] = scene.props?.lines ?? COVER;
  return (
    <>
      <BoardArt zoom={zoom}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: 0.68 }}>
          <RollCells t={t} settle={lockJp + 4} />
        </div>
      </BoardArt>
      <GiantHands t={t} />
      <TimePanel team="vn" x={52} y={356} t={t} lock={lockVn} />
      <PoBox left={320} top={648} size={440} dx={Math.sin(t * 2.3) * 6 + shake(t, [lockVn, lockJp], 14)} dy={Math.cos(t * 2.9) * 5} rot={Math.sin(t * 1.7) * 2.5}>
        <PoSprite tl={tl} mood={beat.po} k={t} style={FILL} />
      </PoBox>
      <TimePanel team="jp" x={350} y={1084} t={t} lock={lockJp} />
      <InkStamp lines={['TRỄ', '30 PHÚT']} x={672} y={420} f={t} at={lockVn + 9} fps={fps} rot={6} size={46} color={RED} />
      <InkStamp lines={['SỚM', '10 PHÚT']} x={62} y={1150} f={t} at={lockJp + 9} fps={fps} rot={-6} size={46} color={INDIGO} />
      <CoverPlate lines={lines} t={t} />
    </>
  );
};

const Jp1Phase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, t }) => {
  const cRule = cue(scene, 'jp_rule') ?? scene.from + 37;
  const cFive = cue(scene, 'jp_five') ?? scene.from + 99;
  const cLate = cue(scene, 'jp_late') ?? scene.from + 156;
  const st = platformState('jp1', scene, f, fps);
  const chip = sp(f, cFive + 2, fps, 300, 16);
  const lit = interpolate(f, [cRule + 8, cRule + 18], [0, 1], CLAMP);
  const hop = Math.sin(clamp01((f - cFive) / 10) * Math.PI) * 28;
  return (
    <>
      {st && <PlatformArt {...st} />}
      <BrassPanel x={736} y={386} w={204} h={132}>
        <Label x={0} y={8} w={188}>
          GIỜ HẸN
        </Label>
        <FlapRow text="19:00" x={3} y={46} tw={34} th={62} gap={3} f={f} at={scene.from + 8} roll={4} seed={31} />
      </BrassPanel>
      {chip > 0 && (
        <BrassPanel x={52} y={380} w={292} h={144} style={{ transform: `scale(${chip.toFixed(3)})`, transformOrigin: '100% 50%' }}>
          <Label x={0} y={8} w={276}>
            CÓ MẶT LÚC
          </Label>
          <FlapRow text="18:55" x={5} y={46} tw={50} th={76} gap={4} f={f} at={cFive + 2} roll={4} bg={INDIGO} seed={32} />
        </BrassPanel>
      )}
      <BrassPanel x={52} y={656} w={888} h={300} glow={`rgba(255,214,130,${(0.5 * lit).toFixed(2)})`}>
        <Flag kind="jp" x={22} y={34} w={150} />
        <FlapRow text="5分前行動" x={206} y={12} tw={124} th={140} gap={8} f={f} at={cRule} stagger={2} roll={6} fs={96} seed={33} pins />
        <Label x={206} y={160} w={652} size={34} color={CREAM} font={JP_SANS} opacity={lit} spacing={5}>
          ごふんまえこうどう
        </Label>
        <FlapRow text="ĐẾN TRƯỚC 5 PHÚT" x={38} y={214} tw={46} th={60} gap={4} f={f} at={cFive} roll={4} bg={INDIGO} seed={34} />
      </BrassPanel>
      <InkStamp lines={['TRỄ 1 PHÚT', 'MẤT UY TÍN!']} x={70} y={1040} f={f} at={cLate} fps={fps} rot={-7} size={58} color={RED} />
      <Tem text="PHE NHẬT" color={INDIGO} x={640} y={968} rot={5} size={36} scale={sp(f, scene.from + 10, fps, 300, 16)} />
      <PoBox left={545} top={985} size={385} dx={shake(f, [cLate], 10)} dy={-hop} rot={Math.sin(t * 0.12) * 1.5}>
        <PoSprite tl={tl} mood={beat.po} k={t} style={FILL} />
        <Tie />
      </PoBox>
    </>
  );
};

const Vn1Phase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, t }) => {
  const cDress = cue(scene, 'vn_dress') ?? scene.from + 70;
  const cMsg = cue(scene, 'vn_msg') ?? scene.from + 102;
  const cHome = cue(scene, 'vn_home') ?? scene.from + 125;
  const bubble = sp(f, cMsg, fps, 320, 17);
  const shrug = Math.sin(clamp01((f - cHome) / 12) * Math.PI) * 24;
  return (
    <>
      <BoardArt zoom={1.03} grade={GRADE_VN1}>
        <AmbientCells t={t} />
      </BoardArt>
      <BrassPanel x={52} y={236} w={592} h={236}>
        <FlapRow text="HẸN 19:00" x={10} y={12} tw={52} th={88} gap={4} f={f} at={scene.from + 6} roll={4} seed={41} />
        <FlapRow text="MỚI THAY ĐỒ" x={10} y={116} tw={47} th={88} gap={4} f={f} at={cDress} roll={5} bg={RED} seed={42} />
      </BrassPanel>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }}>
        <ClockDial cx={795} cy={352} R={112} minutes={1140 + 5 * sp(f, cMsg, fps, 170, 10)} arc={{ m0: 0, m1: 5, p: interpolate(f, [cMsg + 3, cMsg + 13], [0, 1], CLAMP) }} rim />
      </svg>
      <BrassPanel x={684} y={494} w={224} h={84}>
        {f >= cMsg ? (
          <FlapRow text="19:05" from="19:00" x={1} y={4} tw={38} th={60} gap={4} f={f} at={cMsg} roll={4} seed={43} />
        ) : (
          <FlapRow text="19:00" x={1} y={4} tw={38} th={60} gap={4} f={f} at={scene.from + 10} roll={4} seed={44} />
        )}
      </BrassPanel>
      {bubble > 0 && (
        <div style={{ position: 'absolute', left: 52, top: 606, width: 876, height: 236, transform: `scale(${bubble.toFixed(3)})`, transformOrigin: '14% 100%' }}>
          <svg width={96} height={70} viewBox="0 0 96 70" style={{ position: 'absolute', left: 112, top: 166 }}>
            <polygon points="10,2 86,2 22,64" fill={BRASS} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          </svg>
          <BrassPanel x={0} y={0} w={876} h={176}>
            <Label x={18} y={6} size={24} align="left">
              TIN NHẮN GỬI LÚC 19:05
            </Label>
            <FlapRow text="ĐANG TỚI RỒI!" x={23} y={42} tw={58} th={108} gap={5} f={f} at={cMsg} roll={3} fs={72} seed={45} pins />
          </BrassPanel>
        </div>
      )}
      <InkStamp lines={['VẪN CÒN', 'Ở NHÀ!']} x={500} y={850} f={f} at={cHome} fps={fps} rot={-8} size={80} color={RED} />
      <Tem text="PHE VIỆT" color={RED} x={505} y={1236} rot={4} size={36} scale={sp(f, scene.from + 10, fps, 300, 16)} />
      <PoBox left={60} top={905} size={420} dy={-shrug} rot={Math.sin(t * 0.11) * 2 - 2}>
        <PoSprite tl={tl} mood={beat.po} k={t} style={FILL} />
        <Hat />
      </PoBox>
    </>
  );
};

const Train: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg width={250} height={46} viewBox="0 0 250 46" style={{ position: 'absolute', left: x, top: y, overflow: 'visible' }}>
    {[0, 126].map((cx, k) => (
      <g key={k}>
        <path d={k === 0 ? 'M16 4 H118 V38 H6 V16 Q6 4 16 4 Z' : `M${cx} 4 H${cx + 118} V38 H${cx} Z`} fill={CREAM} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <rect x={cx + (k === 0 ? 8 : 2)} y={24} width={k === 0 ? 108 : 114} height={7} fill={INDIGO} />
        {[0, 1, 2, 3].map((w) => (
          <rect key={w} x={cx + 16 + w * 25} y={10} width={17} height={11} rx={2} fill="#9CC4D6" stroke={INK} strokeWidth={2} />
        ))}
        <circle cx={cx + 26} cy={40} r={5} fill={INK} />
        <circle cx={cx + 94} cy={40} r={5} fill={INK} />
      </g>
    ))}
    <circle cx={10} cy={31} r={4} fill={DUSK} stroke={INK} strokeWidth={2} />
  </svg>
);

const CertPaper: React.FC<{ seal: number; tag: number }> = ({ seal, tag }) => (
  <>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 436, height: 506, boxSizing: 'border-box', backgroundColor: '#FBF6E6', border: `5px solid ${INK}`, borderRadius: '7px 10px 6px 11px', boxShadow: '8px 10px 0 rgba(18,16,14,0.4)' }}>
      <div style={{ position: 'absolute', left: 10, top: 10, right: 10, bottom: 10, border: `6px double ${INDIGO}` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', fontFamily: JP_SERIF, fontWeight: 900, fontSize: 60, lineHeight: 1.1, color: INK, letterSpacing: 4, whiteSpace: 'nowrap' }}>遅延証明書</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 102, textAlign: 'center', fontFamily: JP_SANS, fontWeight: 700, fontSize: 23, lineHeight: 1.2, color: INDIGO, letterSpacing: 3, whiteSpace: 'nowrap' }}>ちえんしょうめいしょ</div>
      <div style={{ position: 'absolute', left: 40, right: 40, top: 142, height: 4, backgroundColor: RED }} />
      <div style={{ position: 'absolute', left: 44, top: 160, fontFamily: JP_SANS, fontWeight: 700, fontSize: 25, lineHeight: 1.2, color: '#5B554C', whiteSpace: 'nowrap' }}>遅延時分</div>
      <div style={{ position: 'absolute', left: 50, top: 190, fontFamily: HAND, fontWeight: 700, fontSize: 74, lineHeight: 1.1, color: RED, whiteSpace: 'nowrap', transform: 'rotate(-4deg)' }}>5分</div>
      <svg width={220} height={56} viewBox="0 0 220 56" style={{ position: 'absolute', left: 44, top: 284 }}>
        <path d="M2 12 Q30 2 58 12 T114 12 T170 12 T210 10" fill="none" stroke="#8B857A" strokeWidth={4} strokeLinecap="round" />
        <path d="M2 40 Q26 30 50 40 T98 40 T150 38" fill="none" stroke="#8B857A" strokeWidth={4} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 350, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 36, lineHeight: 1.1, color: INK, whiteSpace: 'nowrap' }}>GIẤY CHỨNG NHẬN</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 392, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 52, lineHeight: 1.1, color: RED, whiteSpace: 'nowrap' }}>TÀU TRỄ</div>
    </div>
    {seal > 0 && (
      <svg
        width={150}
        height={150}
        viewBox="0 0 150 150"
        style={{ position: 'absolute', left: 256, top: 168, transform: `rotate(-13deg) scale(${lerp(seal, 2.6, 1).toFixed(3)})`, opacity: Math.min(1, seal * 3), mixBlendMode: 'multiply', overflow: 'visible' }}
      >
        <circle cx={75} cy={75} r={66} fill="rgba(200,62,43,0.07)" stroke={RED} strokeWidth={7} />
        <circle cx={75} cy={75} r={54} fill="none" stroke={RED} strokeWidth={3} />
        <text x={75} y={56} textAnchor="middle" dominantBaseline="central" fontFamily={JP_SERIF} fontWeight={900} fontSize={38} fill={RED}>
          駅長
        </text>
        <text x={75} y={98} textAnchor="middle" dominantBaseline="central" fontFamily={JP_SERIF} fontWeight={900} fontSize={38} fill={RED}>
          之印
        </text>
      </svg>
    )}
    <Tem text="NỘP CHO SẾP" color={INDIGO} x={196} y={-36} rot={7} size={32} scale={tag} />
  </>
);

const Jp2Phase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, t }) => {
  const cDelay = cue(scene, 'jp2_delay') ?? scene.from + 17;
  const cCert = cue(scene, 'jp2_cert') ?? scene.from + 126;
  const cBoss = cue(scene, 'jp2_boss') ?? scene.from + 162;
  const tJa = beat.ja?.from ?? cCert - 56;
  const st = platformState('jp2', scene, f, fps);
  const train = interpolate(f, [scene.from + 2, Math.max(scene.from + 3, cDelay + 6)], [1, 0], EASE_OUT);
  const warn = sp(f, cDelay, fps, 320, 16);
  const term = sp(f, tJa - 6, fps, 300, 18);
  const drop = sp(f, cCert, fps, 150, 13);
  const boss = sp(f, cBoss, fps, 380, 18);
  const jump = Math.sin(clamp01((f - cCert) / 12) * Math.PI) * 40;
  return (
    <>
      {st && <PlatformArt {...st} />}
      <BrassPanel x={574} y={262} w={366} h={316}>
        <Label x={0} y={8} w={350}>
          GIỜ TÀU TỚI
        </Label>
        {f >= cDelay ? (
          <FlapRow text="19:05" from="19:00" x={10} y={46} tw={62} th={100} gap={5} f={f} at={cDelay} roll={4} seed={51} pins />
        ) : (
          <FlapRow text="19:00" x={10} y={46} tw={62} th={100} gap={5} f={f} at={scene.from + 4} roll={4} seed={52} pins />
        )}
        {warn > 0 && (
          <div
            style={{
              position: 'absolute',
              left: 10,
              top: 158,
              width: 330,
              height: 62,
              boxSizing: 'border-box',
              paddingTop: 5,
              borderRadius: 8,
              backgroundColor: Math.floor((f - cDelay) / 7) % 2 ? DUSK : RED,
              boxShadow: `inset 0 0 0 3px ${INK}`,
              transform: `scale(${warn.toFixed(3)})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 38,
              lineHeight: 1,
              color: CREAM,
              whiteSpace: 'nowrap',
            }}
          >
            DELAY +5 PHÚT
          </div>
        )}
        <div style={{ position: 'absolute', left: 0, top: 230, width: 350, height: 66, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 55, height: 5, backgroundColor: BRASS_LO }} />
          <div style={{ position: 'absolute', left: 28, top: 38, width: 4, height: 18, backgroundColor: BRASS }} />
          <div style={{ position: 'absolute', left: 10, top: 6, width: 40, height: 34, boxSizing: 'border-box', backgroundColor: CREAM, border: `3px solid ${INK}`, borderRadius: 5, fontFamily: JP_SANS, fontWeight: 900, fontSize: 22, lineHeight: '28px', textAlign: 'center', color: INDIGO }}>駅</div>
          <Train x={64 + train * 330} y={10} />
        </div>
      </BrassPanel>
      {term > 0 && (
        <BrassPanel x={140} y={614} w={700} h={204} style={{ transform: `scale(${term.toFixed(3)})` }}>
          <FlapRow text="遅延証明書" x={16} y={10} tw={124} th={124} gap={8} f={f} at={tJa} stagger={2} roll={6} fs={90} seed={53} pins />
          <Label x={0} y={142} w={684} size={32} color={CREAM} font={JP_SANS} spacing={5} opacity={interpolate(f, [tJa + 10, tJa + 18], [0, 1], CLAMP)}>
            ちえんしょうめいしょ
          </Label>
        </BrassPanel>
      )}
      <Tem text="PHE NHẬT" color={INDIGO} x={730} y={846} rot={5} size={32} scale={sp(f, scene.from + 10, fps, 300, 16)} />
      {drop > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 62,
            top: 842,
            width: 436,
            height: 506,
            transform: `translate(${(boss * 14).toFixed(1)}px, ${((1 - drop) * -1500).toFixed(1)}px) rotate(${(lerp(Math.min(1, drop), -22, -5) + boss * 2).toFixed(2)}deg)`,
          }}
        >
          <CertPaper seal={sp(f, cCert + 9, fps, 420, 20)} tag={boss} />
        </div>
      )}
      <PoBox left={522} top={912} size={420} dx={shake(f, [cBoss], 8)} dy={-jump}>
        <PoSprite tl={tl} mood={beat.po} k={t} style={FILL} />
        <Tie />
      </PoBox>
    </>
  );
};

const SavePhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, t }) => {
  const cBow = cue(scene, 'save_bow') ?? scene.from + 60;
  const cFlap = cue(scene, 'save_flap') ?? scene.from + 152;
  const cDone = cue(scene, 'save_done') ?? scene.from + 178;
  const tJa = beat.ja?.from ?? cBow + 40;
  const tJam = saidAt(beat, 'kẹt xe') ?? scene.from + 8;
  const tNap = saidAt(beat, 'ngủ quên') ?? scene.from + 26;
  const tLife = Math.min(saidAt(beat, 'câu cứu mạng') ?? cDone, cDone);
  const st = platformState('save', scene, f, fps);
  const lit = interpolate(f, [tJa, tJa + 12], [0, 1], CLAMP);
  const away = 1 - interpolate(f, [cBow - 4, cBow + 2], [0, 1], CLAMP);
  const jam = sp(f, tJam, fps, 300, 16) * away;
  const nap = sp(f, tNap, fps, 300, 16) * away;
  const bow = sp(f, cBow, fps, 200, 12);
  const arcs = f >= cBow ? 1 - clamp01((f - cBow) / 16) : 0;
  const done = f >= cDone ? Math.exp(-(f - cDone) / 6) : 0;
  return (
    <>
      {st && <PlatformArt {...st} />}
      <div style={{ position: 'absolute', left: 0, top: 480, width: W, height: 620, backgroundImage: `radial-gradient(ellipse at 50% 0%, rgba(255,214,130,${(0.42 * lit).toFixed(2)}) 0%, rgba(255,214,130,0) 68%)` }} />
      <BrassPanel x={52} y={160} w={888} h={372} glow={`rgba(255,214,130,${(0.65 * lit).toFixed(2)})`}>
        <Label x={0} y={12} w={872} size={30}>
          NHỚ CÚI ĐẦU NÓI
        </Label>
        <FlapRow text="遅れてすみません" x={8} y={58} tw={100} th={144} gap={8} f={f} at={tJa - 10} roll={10} fs={84} seed={61} pins />
        <Label x={0} y={212} w={872} size={36} color={CREAM} font={JP_SANS} spacing={6} opacity={lit}>
          おくれてすみません
        </Label>
        <FlapRow text="XIN LỖI VÌ ĐẾN TRỄ" x={24} y={268} tw={42} th={72} gap={4} f={f} at={cFlap - 18} roll={4} bg={CREAM} fg={COAL} seed={62} />
      </BrassPanel>
      {jam > 0 && (
        <BrassPanel x={60} y={588} w={300} h={96} style={{ transform: `scale(${jam.toFixed(3)})` }}>
          <FlapRow text="KẸT XE" x={6} y={8} tw={42} th={64} gap={4} f={f} at={tJam} roll={3} bg={RED} seed={63} />
        </BrassPanel>
      )}
      {nap > 0 && (
        <BrassPanel x={560} y={588} w={380} h={96} style={{ transform: `scale(${nap.toFixed(3)})` }}>
          <FlapRow text="NGỦ QUÊN" x={4} y={8} tw={41} th={64} gap={4} f={f} at={tNap} roll={3} bg={RED} seed={64} />
        </BrassPanel>
      )}
      {arcs > 0 && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0, opacity: arcs }}>
          <path d="M318 846 Q286 792 312 736" fill="none" stroke={CREAM} strokeWidth={10} strokeLinecap="round" />
          <path d="M282 866 Q262 826 274 790" fill="none" stroke={CREAM} strokeWidth={7} strokeLinecap="round" />
          <path d="M762 846 Q794 792 768 736" fill="none" stroke={CREAM} strokeWidth={10} strokeLinecap="round" />
          <path d="M798 866 Q818 826 806 790" fill="none" stroke={CREAM} strokeWidth={7} strokeLinecap="round" />
        </svg>
      )}
      <PoBox left={305} top={806} size={470} dy={bow * 22}>
        <PoSprite tl={tl} mood={beat.po} k={t} style={FILL} />
      </PoBox>
      <Tem text="CÂU CỨU MẠNG" color={RED} x={578} y={114} rot={5} size={40} scale={sp(f, tLife, fps, 380, 16) * (1 + 0.22 * done)} />
      {done > 0.02 && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }}>
          {[
            [86, 150],
            [540, 122],
            [112, 556],
            [906, 548],
          ].map(([sx, sy], i) => (
            <polygon key={i} points={STAR4} transform={`translate(${sx} ${sy}) rotate(${f * 6 + i * 40}) scale(${(0.3 + done * 1.5).toFixed(2)})`} fill={BRASS_HI} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          ))}
        </svg>
      )}
    </>
  );
};

const Whistle: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg width={120} height={84} viewBox="0 0 120 84" style={{ position: 'absolute', left: x, top: y, overflow: 'visible' }}>
    <rect x={4} y={18} width={62} height={26} rx={6} fill={BRASS} stroke={INK} strokeWidth={5} />
    <circle cx={78} cy={44} r={30} fill={BRASS} stroke={INK} strokeWidth={5} />
    <circle cx={78} cy={44} r={11} fill={COAL} stroke={INK} strokeWidth={4} />
    <rect x={30} y={12} width={22} height={10} rx={3} fill={COAL} stroke={INK} strokeWidth={3} />
    <path d="M62 24 Q56 34 58 44" fill="none" stroke={BRASS_HI} strokeWidth={5} strokeLinecap="round" />
    <circle cx={106} cy={22} r={9} fill="none" stroke={INK} strokeWidth={5} />
  </svg>
);

const Ticket: React.FC<{ n: string; l1: string; l2: string; kind: 'vn' | 'jp'; x: number; y: number; rot: number; f: number; at: number; fps: number }> = ({
  n,
  l1,
  l2,
  kind,
  x,
  y,
  rot,
  f,
  at,
  fps,
}) => {
  const p = sp(f, at, fps, 240, 15);
  if (p <= 0) return null;
  const color = kind === 'vn' ? RED : INDIGO;
  const bob = Math.sin((f + (kind === 'vn' ? 9 : 0)) * 0.14) * 5;
  const text: React.CSSProperties = { position: 'absolute', fontFamily: FONT, fontWeight: 800, lineHeight: 1, whiteSpace: 'nowrap' };
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: 428,
        height: 296,
        transform: `translateY(${((1 - p) * 640 + bob).toFixed(1)}px) rotate(${lerp(p, rot * 5, rot).toFixed(2)}deg)`,
        filter: 'drop-shadow(7px 9px 0 rgba(18,16,14,0.45))',
      }}
    >
      <svg width={428} height={296} viewBox="0 0 428 296" style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={TICKET_BODY} fill="#F4E8C8" />
        <path d={TICKET_STUB} fill={color} />
        <path d={TICKET_BODY} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <line x1={118} y1={24} x2={118} y2={272} stroke={INK} strokeWidth={3} strokeDasharray="7 9" />
        <rect x={134} y={18} width={276} height={260} rx={9} fill="none" stroke={color} strokeWidth={3} />
        <circle cx={386} cy={246} r={15} fill={COAL} stroke={INK} strokeWidth={4} />
      </svg>
      <div style={{ ...text, left: 0, top: 26, width: 118, textAlign: 'center', fontSize: 30, color: CREAM, letterSpacing: 2 }}>PHE</div>
      <div style={{ ...text, left: 0, top: 70, width: 118, textAlign: 'center', fontSize: 168, color: CREAM }}>{n}</div>
      <Flag kind={kind} x={150} y={32} w={78} />
      <div style={{ ...text, left: 150, top: 104, fontSize: 46, color: INK }}>{l1}</div>
      <div style={{ ...text, left: 150, top: 156, fontSize: 46, color }}>{l2}</div>
      <div style={{ ...text, left: 150, top: 232, fontSize: 24, color: '#5B554C', letterSpacing: 1 }}>BÌNH LUẬN SỐ {n}</div>
    </div>
  );
};

const OutroPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, t }) => {
  const cLu = cue(scene, 'lu_whistle') ?? scene.from;
  const cT1 = cue(scene, 'ticket_jp') ?? scene.from + 14;
  const cT2 = cue(scene, 'ticket_vn') ?? scene.from + 41;
  const cPing = cue(scene, 'langoo_ping') ?? scene.from + 122;
  const luEnd = cLu + 34;
  const tCmt = Math.max(luEnd + 10, saidAt(scene.beats[0], 'bình luận') ?? cT2 + 24);
  const luIn = sp(f, cLu, fps, 320, 17);
  const luOut = interpolate(f, [luEnd - 8, luEnd], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });
  const tuyt = sp(f, cLu + 2, fps, 420, 12) * (1 - luOut);
  const hdr = sp(f, luEnd, fps, 300, 18);
  const ping = sp(f, cPing, fps, 300, 16);
  const tease = sp(f, cPing + 16, fps, 240, 18);
  const b2 = scene.beats.length > 1 ? scene.beats[1].from : cPing;
  const hop = Math.sin(clamp01((f - b2) / 10) * Math.PI) * 30 + Math.sin(clamp01((f - cPing) / 10) * Math.PI) * 22;
  const parts = String(scene.props?.teaser ?? '')
    .split('▸')
    .map((s) => s.trim())
    .filter(Boolean);
  return (
    <>
      <BoardArt grade={GRADE_OUTRO}>
        <AmbientCells t={t} />
      </BoardArt>
      {f >= cLu && f < luEnd && (
        <>
          <div style={{ position: 'absolute', left: lerp(luIn, -360, 30) - luOut * 400, top: 104, width: 300, height: 300, filter: STICKER }}>
            <LuSprite mood="point" k={f - cLu} fps={fps} style={FILL} />
            <Whistle x={214} y={96} />
            <svg width={90} height={120} viewBox="0 0 90 120" style={{ position: 'absolute', left: 338, top: 78, opacity: Math.floor((f - cLu) / 3) % 2 ? 1 : 0.45 }}>
              <path d="M6 30 L44 8 M10 60 L62 60 M6 90 L44 112" fill="none" stroke={BRASS_HI} strokeWidth={9} strokeLinecap="round" />
            </svg>
          </div>
          <div
            style={{
              position: 'absolute',
              left: 462,
              top: 166,
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 112,
              lineHeight: 1,
              color: DUSK,
              WebkitTextStroke: `14px ${INK}`,
              paintOrder: 'stroke fill',
              whiteSpace: 'nowrap',
              transform: `rotate(${(-7 + Math.sin(f * 1.9) * 2).toFixed(2)}deg) scale(${tuyt.toFixed(3)})`,
              transformOrigin: '10% 60%',
            }}
          >
            TUÝT!!
          </div>
        </>
      )}
      {hdr > 0 && (
        <BrassPanel x={52} y={176} w={888} h={132} style={{ transform: `scaleY(${hdr.toFixed(3)})` }}>
          {f >= tCmt ? (
            <FlapRow text="BÌNH LUẬN ĐI!" from="CHỌN PHE NÀO?" x={10} y={8} tw={60} th={100} gap={6} f={f} at={tCmt} roll={4} fs={68} seed={72} pins />
          ) : (
            <FlapRow text="CHỌN PHE NÀO?" x={10} y={8} tw={60} th={100} gap={6} f={f} at={luEnd + 2} roll={4} fs={68} seed={71} pins />
          )}
        </BrassPanel>
      )}
      <Ticket n="1" l1="ĐÚNG GIỜ" l2="KIỂU NHẬT" kind="jp" x={52} y={392} rot={-3} f={f} at={cT1} fps={fps} />
      <Ticket n="2" l1="THOẢI MÁI" l2="KIỂU VIỆT" kind="vn" x={512} y={392} rot={3} f={f} at={cT2} fps={fps} />
      {ping > 0 && (
        <BrassPanel x={83} y={726} w={826} h={196} glow="rgba(230,138,62,0.55)" style={{ transform: `scale(${ping.toFixed(3)})` }}>
          <Label x={0} y={10} w={810} size={30}>
            HỌC VĂN HÓA NHẬT TRÊN
          </Label>
          <FlapRow text="langoo.org" x={8} y={52} tw={74} th={118} gap={6} f={f} at={cPing} roll={3} bg={CREAM} fg={INDIGO} fs={84} seed={73} pins />
        </BrassPanel>
      )}
      {tease > 0 && parts.length > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 52,
            top: 934,
            width: 888,
            height: 64,
            boxSizing: 'border-box',
            transform: `translateX(${((1 - tease) * 1000).toFixed(1)}px)`,
            backgroundColor: COAL,
            border: `4px solid ${BRASS}`,
            borderRadius: 12,
            boxShadow: `0 0 0 3px ${INK}, 6px 7px 0 rgba(18,16,14,0.4)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 26,
            lineHeight: 1,
            whiteSpace: 'nowrap',
          }}
        >
          {parts.length > 1 && (
            <>
              <span style={{ backgroundColor: BRASS, color: INK, borderRadius: 8, padding: '7px 14px 2px' }}>{parts[0]}</span>
              <svg width={20} height={24} viewBox="0 0 20 24">
                <polygon points="2,2 18,12 2,22" fill={BRASS_HI} />
              </svg>
            </>
          )}
          <span style={{ color: CREAM, paddingTop: 5 }}>{parts.length > 1 ? parts.slice(1).join(' ') : parts[0]}</span>
        </div>
      )}
      <PoBox left={360} top={992} size={360} dy={-hop}>
        <PoSprite tl={tl} mood={beat.po} k={t} style={FILL} />
      </PoBox>
    </>
  );
};

const Vnjp02Flap: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const t = f - scene.from;
  const idx = tl.scenes.findIndex((s) => s.from === scene.from);
  const prev: SceneT | undefined = idx > 0 ? tl.scenes[idx - 1] : undefined;
  const next: SceneT | undefined = idx >= 0 && idx < tl.scenes.length - 1 ? tl.scenes[idx + 1] : undefined;
  const prevPhase: string | undefined = prev?.props?.phase;
  const nextPhase: string | undefined = next?.props?.phase;
  const hook: SceneT = tl.scenes.length > 0 ? tl.scenes[0] : scene;

  const inDir = PAN[phase] ?? 0;
  const outDir = nextPhase ? (PAN[nextPhase] ?? 0) : 0;
  const pIn = inDir !== 0 ? interpolate(f, [scene.from, scene.from + 7], [0, 1], EASE_OUT) : 1;
  const out = outDir !== 0 ? interpolate(f, [scene.to - 4, scene.to], [0, 1], CLAMP) : 0;
  const pOut = out * out;
  const panX = inDir * (1 - pIn) * (W - LEAD) - outDir * pOut * LEAD;
  const hits = (SHAKES[phase] ?? []).map((n) => cue(scene, n));

  const loopAt = scene.to - 15;
  const flipAt = scene.to - 9;
  const looping = phase === 'outro' && f >= loopAt;
  const showCover = looping && f >= flipAt;
  const shut =
    phase === 'save'
      ? interpolate(f, [scene.to - 5, scene.to - 1], [0, 1], CLAMP)
      : phase === 'outro'
        ? looping
          ? f < flipAt
            ? interpolate(f, [loopAt, flipAt], [0, 1], CLAMP)
            : interpolate(f, [flipAt, scene.to - 3], [1, 0], CLAMP)
          : interpolate(f, [scene.from, scene.from + 6], [1, 0], CLAMP)
        : 0;

  const nudge = beat.ytSubNudge;
  const hide = nudge === undefined ? 0 : interpolate(f, [nudge - 4, nudge, nudge + 78, nudge + 84], [0, 1, 1, 0], CLAMP);
  const score = scoreOf(phase, scene);
  const p: PhaseProps = { tl, scene, f, fps, beat, t };

  return (
    <AbsoluteFill style={{ backgroundColor: COAL, overflow: 'hidden' }}>
      {prev && prevPhase && inDir !== 0 && pIn < 1 && (
        <AbsoluteFill style={{ transform: `translateX(${(panX - inDir * W).toFixed(1)}px)` }}>
          <Backdrop phase={prevPhase} scene={prev} f={prev.to - 1} fps={fps} />
        </AbsoluteFill>
      )}
      {next && nextPhase && outDir !== 0 && pOut > 0 && (
        <AbsoluteFill style={{ transform: `translateX(${(panX + outDir * W).toFixed(1)}px)` }}>
          <Backdrop phase={nextPhase} scene={next} f={next.from} fps={fps} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ transform: `translate(${(panX + shake(f, hits, 9)).toFixed(1)}px, ${shake(f + 1, hits, 6).toFixed(1)}px)` }}>
        {showCover ? (
          <HookPhase tl={tl} scene={hook} f={hook.from} fps={fps} beat={hook.beats[0]} t={0} />
        ) : (
          <>
            {phase === 'hook' && <HookPhase {...p} />}
            {phase === 'jp1' && <Jp1Phase {...p} />}
            {phase === 'vn1' && <Vn1Phase {...p} />}
            {phase === 'jp2' && <Jp2Phase {...p} />}
            {phase === 'save' && <SavePhase {...p} />}
            {phase === 'outro' && <OutroPhase {...p} />}
          </>
        )}
      </AbsoluteFill>
      <Streaks amount={inDir !== 0 && pIn < 1 ? 1 - pIn : pOut} seed={idx + 3} />
      {score && !showCover && <ScoreBar f={f} vn={score.vn} jp={score.jp} active={score.active} hide={hide} enter={phase === 'jp1' ? sp(f, scene.from + 5, fps, 220, 16) : 1} />}
      {phase !== 'hook' && !showCover && <Subtitle beat={beat} f={f} fps={fps} />}
      <Slats p={shut} />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = { vnjp02_flap: Vnjp02Flap };
