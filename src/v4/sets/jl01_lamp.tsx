// `jl01-ga-wa` (Bẫy Đề JLPT #1): a study desk seen from above, one exam sheet, and a real desk lamp that teaches が —
// the lamp shines on what we do not know yet (だれ), slides to the answer (田中さん) and dims when the subject is already known (は).
import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile } from 'remotion';
import { Headline, PoSprite, SetProps, TopBar, beatAt, shake, textOf } from '../kit';
import { FONT, HAND, JP_SANS, JP_SERIF } from '../ui';

const ART = 'episodes/jl01-ga-wa/art/';
const INK = '#2A1E16';
const GRAPHITE = '#3B3936';
const RED = '#C8372D';
const LAMP = '#F2B632';
const NAVY = '#1F3F72';
const PAPER = '#FBF6EA';
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

type BeatT = SetProps['scene']['beats'][number];
type TL = SetProps['tl'];

// layout (absolute px)
const SHEET = { left: 40, top: 300, w: 900, h: 640 };
const QFS = 92; // question line font size
const Q = { x: 40, y: 104 }; // question line, relative to the sheet
const BLANK_W = QFS * 1.6;
const OPT_Y = 286;
const OPTS = [
  { n: '1', jp: 'は', x: 110 },
  { n: '2', jp: 'が', x: 480 },
];
const EX = { x: 40, y: 448, fs: 76 };
const PO = { left: -30, top: 880, size: 610 };
const LAMP_ORIGIN = { x: 826, y: 175 };

const sp = (f: number, at: number | undefined, fps: number, stiffness = 260, damping = 15) =>
  at === undefined || f < at ? 0 : spring({ frame: f - at, fps, config: { stiffness, damping, mass: 0.7 } });
const lerp = (p: number, a: number, b: number) => a + (b - a) * p;

const keysOf = (tl: TL) => {
  const beats = tl.scenes.flatMap((s) => s.beats);
  const all = beats.flatMap((b) => b.cues ?? []);
  const c = (name: string, fb: number) => all.find((q) => q.do === name)?.at ?? fb;
  const ask = beats.find((b) => b.id === 'ask');
  return {
    slam: c('sheet_slam', 0),
    minus: c('minus_point', 40),
    choose: c('choose', 70),
    askMean: c('ask_mean', 120),
    cd: ask?.countdown,
    fill: c('fill_ga', 260),
    trap: c('trap', 320),
    lampOn: c('lamp_on', 400),
    lampDare: c('lamp_dare', 430),
    dareGa: c('dare_ga', 480),
    doreIn: c('dore_in', 540),
    doreMean: c('dore_mean', 600),
    lampTanaka: c('lamp_tanaka', 680),
    tanakaMean: c('tanaka_mean', 720),
    lampDim: c('lamp_dim', 800),
    topicTag: c('topic_tag', 830),
    contrastMean: c('contrast_mean', 880),
    fold: c('card_fold', 950),
    ping: c('langoo_ping', 1000),
    answerFrom: beats.find((b) => b.id === 'answer')?.from ?? 660,
    outroFrom: beats.find((b) => b.id === 'cta1')?.from ?? 950,
  };
};
type Keys = ReturnType<typeof keysOf>;

const EXAMPLES: Record<string, { toks: string[]; kana?: string; mean: string; meanAt: keyof Keys }> = {
  doreg: { toks: ['どれ', 'が', 'おいしいですか'], mean: 'MÓN NÀO NGON?', meanAt: 'doreMean' },
  answer: { toks: ['田中さん', 'が', '来ました'], kana: 'たなかさん が きました', mean: 'TANAKA ĐẾN RỒI', meanAt: 'tanakaMean' },
  contrast: { toks: ['田中さん', 'は', '来ましたか'], kana: 'たなかさん は きましたか', mean: 'TANAKA CÓ ĐẾN KHÔNG?', meanAt: 'contrastMean' },
};

// absolute centre of the first token of the example line and of だれ
const DARE_PT = { x: SHEET.left + Q.x + QFS, y: SHEET.top + Q.y + QFS * 0.55 };
const exTok0 = (len: number) => ({ x: SHEET.left + EX.x + (EX.fs * len) / 2, y: SHEET.top + EX.y + EX.fs * 0.55 });

/** where the lamp points and how bright it is, as a pure function of the frame */
const lampState = (f: number, K: Keys, beatId: string) => {
  const on = interpolate(f, [K.lampOn, K.lampOn + 4], [0, 1], CLAMP) * interpolate(f, [K.outroFrom - 6, K.outroFrom], [1, 0], CLAMP);
  const dim = interpolate(f, [K.lampDim, K.lampDim + 8], [1, 0.32], CLAMP);
  const centre = { x: SHEET.left + SHEET.w * 0.45, y: SHEET.top + 200 };
  let pt = centre;
  const toward = (a: { x: number; y: number }, b: { x: number; y: number }, at: number, len = 12) => {
    const p = interpolate(f, [at, at + len], [0, 1], { ...CLAMP, easing: (t) => 1 - Math.pow(1 - t, 3) });
    return { x: lerp(p, a.x, b.x), y: lerp(p, a.y, b.y) };
  };
  pt = toward(centre, DARE_PT, K.lampDare);
  if (beatId === 'doreg') pt = toward(DARE_PT, exTok0(2), K.doreIn);
  if (beatId === 'answer' || beatId === 'contrast') pt = toward(DARE_PT, exTok0(4), K.lampTanaka);
  const flicker = f - K.lampOn < 8 && f >= K.lampOn ? (Math.floor((f - K.lampOn) / 2) % 2 ? 0.4 : 1) : 1;
  return { on: on * flicker * dim, pt };
};

const Desk: React.FC<{ f: number; jx: number; jy: number }> = ({ f, jx, jy }) => {
  const intro = interpolate(f, [0, 66], [1.22, 1.04], { ...CLAMP, easing: (t) => 1 - Math.pow(1 - t, 2) });
  const push = intro + Math.min(f, 900) * 0.00006;
  const swing = interpolate(f, [0, 66], [-5, 0], CLAMP);
  return (
    <Img
      src={staticFile(ART + 'bg_exam_desk.png')}
      style={{ position: 'absolute', left: -40 + jx, top: -60 + jy, width: 1160, height: 2040, objectFit: 'cover', transform: `scale(${push}) rotate(${swing}deg)`, transformOrigin: '50% 40%' }}
    />
  );
};

/** OMR bubble with its number and option */
const Bubble: React.FC<{ x: number; n: string; jp: string; fill: number; cross: number; stamp: number; glow: number }> = ({ x, n, jp, fill, cross, stamp, glow }) => (
  <div style={{ position: 'absolute', left: x, top: OPT_Y, height: 110, display: 'flex', alignItems: 'center', gap: 22 }}>
    <div style={{ position: 'relative', width: 96, height: 96 }}>
      <svg width="96" height="96" style={{ position: 'absolute', left: 0, top: 0 }}>
        <ellipse cx="48" cy="48" rx="40" ry="44" fill="none" stroke={NAVY} strokeWidth="5" />
        <text x="48" y="62" textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize="40" fill={NAVY} opacity={1 - fill}>
          {n}
        </text>
        {fill > 0 && (
          <ellipse cx="48" cy="48" rx={36 * fill} ry={40 * fill} fill={GRAPHITE} opacity={0.92} style={{ filter: 'url(#graphite)' }} />
        )}
      </svg>
      {glow > 0 && <div style={{ position: 'absolute', inset: -18, borderRadius: '50%', boxShadow: `0 0 ${40 * glow}px ${16 * glow}px rgba(242,182,50,${0.55 * glow})` }} />}
    </div>
    <div style={{ fontFamily: JP_SERIF, fontWeight: 700, fontSize: 110, color: INK, lineHeight: 1 }}>{jp}</div>
    {cross > 0 && (
      <svg width="250" height="140" style={{ position: 'absolute', left: -30, top: -14 }}>
        <path d={`M20 20 L${20 + 200 * Math.min(1, cross * 2)} ${20 + 100 * Math.min(1, cross * 2)}`} stroke={RED} strokeWidth="13" strokeLinecap="round" />
        {cross > 0.5 && <path d={`M220 20 L${220 - 200 * (cross - 0.5) * 2} ${20 + 100 * (cross - 0.5) * 2}`} stroke={RED} strokeWidth="13" strokeLinecap="round" />}
      </svg>
    )}
    {stamp > 0 && (
      <div
        style={{
          position: 'absolute',
          left: 60,
          top: 104,
          transform: `rotate(-10deg) scale(${lerp(stamp, 2.4, 1)})`,
          opacity: Math.min(1, stamp * 3),
          border: `7px solid ${RED}`,
          borderRadius: 18,
          padding: '2px 18px',
          fontFamily: HAND,
          fontWeight: 800,
          fontSize: 50,
          color: RED,
          backgroundColor: 'rgba(251,246,234,0.9)',
          whiteSpace: 'nowrap',
        }}
      >
        −1 ĐIỂM
      </div>
    )}
  </div>
);

const ExampleLine: React.FC<{ id: string; f: number; fps: number; beat: BeatT; K: Keys }> = ({ id, f, fps, beat, K }) => {
  const ex = EXAMPLES[id];
  if (!ex) return null;
  const inP = sp(f, beat.from, fps, 300, 16);
  const jaOn = !!beat.ja && f >= beat.ja.from && f < beat.ja.to;
  const meanP = sp(f, K[ex.meanAt] as number, fps, 320, 14);
  const tagP = id === 'contrast' ? sp(f, K.topicTag, fps, 280, 13) : 0;
  return (
    <div style={{ position: 'absolute', left: EX.x, top: EX.y, opacity: Math.min(1, inP * 2), transform: `translateY(${(1 - inP) * 30}px)` }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', fontFamily: JP_SERIF, fontWeight: 700, fontSize: EX.fs, lineHeight: 1, color: INK, whiteSpace: 'nowrap' }}>
        {ex.toks.map((t, i) => {
          const particle = i === 1;
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                color: particle ? (t === 'が' ? '#B5481B' : NAVY) : INK,
                borderBottom: jaOn ? `6px solid ${LAMP}` : '6px solid transparent',
                transform: particle ? `scale(${1 + 0.18 * Math.sin(Math.min(1, (f - beat.from) / 10) * Math.PI)})` : undefined,
              }}
            >
              {t}
            </span>
          );
        })}
      </div>
      {ex.kana && <div style={{ fontFamily: JP_SANS, fontSize: 30, color: '#6B5A48', marginTop: 10, letterSpacing: 2 }}>{ex.kana}</div>}
      {meanP > 0 && (
        <div
          style={{
            position: 'absolute',
            left: ex.kana ? 470 : 300,
            top: ex.kana ? 128 : 96,
            transform: `rotate(3deg) scale(${lerp(meanP, 0.6, 1)})`,
            opacity: Math.min(1, meanP * 2),
            backgroundColor: '#FFE68A',
            boxShadow: '4px 6px 0 rgba(42,30,22,0.18)',
            padding: '10px 20px 6px',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 46,
            color: INK,
            whiteSpace: 'nowrap',
          }}
        >
          {ex.mean}
        </div>
      )}
      {tagP > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 128,
            transform: `rotate(-6deg) translateY(${(1 - tagP) * -60}px)`,
            opacity: Math.min(1, tagP * 2),
            backgroundColor: NAVY,
            color: '#FFFFFF',
            borderRadius: 10,
            padding: '6px 18px 2px',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 34,
            whiteSpace: 'nowrap',
          }}
        >
          は · CHỦ ĐỀ ĐÃ BIẾT
        </div>
      )}
    </div>
  );
};

const Sheet: React.FC<{ f: number; fps: number; beat: BeatT; K: Keys; phase: string; jx: number; jy: number }> = ({ f, fps, beat, K, phase, jx, jy }) => {
  const slam = phase === 'hook' ? sp(f, K.slam, fps, 340, 14) : 1;
  const fill = interpolate(f, [K.fill + 4, K.fill + 14], [0, 1], CLAMP);
  const cross = interpolate(f, [K.fill + 8, K.fill + 18], [0, 1], CLAMP);
  const stamp = f >= K.minus && f < K.fill ? sp(f, K.minus, fps, 340, 12) : 0;
  const ga = f >= K.fill + 10;
  const jaOn = beat.id === 'reveal' && !!beat.ja && f >= beat.ja.from && f < beat.ja.to;
  const dareGa = sp(f, K.dareGa, fps, 260, 14);
  const choose = f >= K.choose && f < K.fill ? 0.5 + 0.5 * Math.sin((f - K.choose) * 0.35) : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: SHEET.left + jx,
        top: SHEET.top + jy,
        width: SHEET.w,
        height: SHEET.h,
        backgroundColor: PAPER,
        borderRadius: 8,
        boxShadow: '10px 14px 0 rgba(42,30,22,0.22)',
        transform: `rotate(${-1.2 + (1 - slam) * -3 + (phase === 'hook' ? Math.sin(f * 0.3) * 2.2 : 0)}deg) scale(${lerp(slam, 1.07, 1)}) translateY(${phase === 'hook' ? Math.sin(f * 0.22) * 14 : 0}px)`,
        transformOrigin: '50% 50%',
        backgroundImage: 'repeating-linear-gradient(0deg, transparent 0 63px, rgba(31,63,114,0.08) 63px 65px)',
      }}
    >
      <svg width="0" height="0">
        <filter id="graphite">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
          <feDisplacementMap in="SourceGraphic" scale="5" />
        </filter>
      </svg>
      <div style={{ position: 'absolute', left: 30, top: 22, display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ border: `3px solid ${INK}`, padding: '2px 12px 0', fontFamily: JP_SERIF, fontWeight: 700, fontSize: 32, color: INK }}>もんだい１</div>
        <div style={{ fontFamily: JP_SERIF, fontSize: 30, color: INK }}>（　）に 何を 入れますか。</div>
        <div style={{ marginLeft: 6, backgroundColor: NAVY, color: '#FFFFFF', borderRadius: 999, padding: '2px 16px 0', fontFamily: FONT, fontWeight: 800, fontSize: 28 }}>N5</div>
      </div>
      {/* question line */}
      <div style={{ position: 'absolute', left: Q.x, top: Q.y, display: 'flex', alignItems: 'center', fontFamily: JP_SERIF, fontWeight: 700, fontSize: QFS, lineHeight: 1, color: INK, whiteSpace: 'nowrap' }}>
        <span style={{ position: 'relative', display: 'inline-block' }}>
          だれ
          {dareGa > 0 && (
            <svg width="260" height="120" style={{ position: 'absolute', left: QFS * 1.2, top: -78, overflow: 'visible' }}>
              <path d={`M10 70 Q 70 ${10 - 20 * dareGa} ${130 * dareGa + 10} 70`} fill="none" stroke="#B5481B" strokeWidth="6" strokeLinecap="round" strokeDasharray="10 9" />
            </svg>
          )}
        </span>
        <span
          style={{
            display: 'inline-flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: BLANK_W,
            height: QFS * 1.12,
            margin: '0 6px',
            border: `4px solid ${jaOn ? LAMP : INK}`,
            borderRadius: 6,
            backgroundColor: jaOn ? 'rgba(242,182,50,0.18)' : 'transparent',
          }}
        >
          {ga ? <span style={{ fontFamily: HAND, color: GRAPHITE, transform: `scale(${lerp(sp(f, K.fill + 10, fps, 360, 12), 1.6, 1)})` }}>が</span> : <span style={{ opacity: 0.25 + 0.6 * choose }}>？</span>}
        </span>
        来ましたか。
      </div>
      <div style={{ position: 'absolute', left: Q.x + 4, top: Q.y + QFS + 22, fontFamily: JP_SANS, fontSize: 30, color: '#6B5A48', letterSpacing: 2 }}>だれ（　）きましたか</div>
      {OPTS.map((o, i) => (
        <Bubble
          key={o.n}
          x={o.x}
          n={o.n}
          jp={o.jp}
          fill={i === 1 ? fill : 0}
          cross={i === 0 ? cross : 0}
          stamp={i === 0 ? stamp : 0}
          glow={i === 1 && phase === 'reveal' ? interpolate(f, [K.fill + 10, K.fill + 16, K.fill + 50], [0, 1, 0.4], CLAMP) : 0}
        />
      ))}
      <ExampleLine id={beat.id} f={f} fps={fps} beat={beat} K={K} />
    </div>
  );
};

/** the lamp itself (top-right) and its cone of light toward `pt` */
const Lamp: React.FC<{ f: number; on: number; pt: { x: number; y: number } }> = ({ f, on, pt }) => {
  const dx = pt.x - LAMP_ORIGIN.x;
  const dy = pt.y - LAMP_ORIGIN.y;
  const ang = Math.atan2(dy, dx);
  const nx = -Math.sin(ang);
  const ny = Math.cos(ang);
  const r = 150;
  const o = LAMP_ORIGIN;
  const tilt = (ang * 180) / Math.PI - 135;
  return (
    <>
      {on > 0 && (
        <svg width="1080" height="1920" style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', mixBlendMode: 'screen' }}>
          <defs>
            <radialGradient id="cone" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform={`translate(${o.x} ${o.y}) scale(${Math.hypot(dx, dy) + r})`}>
              <stop offset="0" stopColor="#FFF3C4" stopOpacity={0.55 * on} />
              <stop offset="1" stopColor="#FFD86B" stopOpacity={0.18 * on} />
            </radialGradient>
          </defs>
          <polygon
            points={`${o.x + nx * 26},${o.y + ny * 26} ${o.x - nx * 26},${o.y - ny * 26} ${pt.x - nx * r},${pt.y - ny * r} ${pt.x + nx * r},${pt.y + ny * r}`}
            fill="url(#cone)"
          />
          <ellipse cx={pt.x} cy={pt.y} rx={r * 1.08} ry={r * 0.78} fill="#FFE9A6" opacity={0.35 * on} />
        </svg>
      )}
      <Img
        src={staticFile(ART + 't/prop_desk_lamp.png')}
        style={{ position: 'absolute', left: 760, top: 40, width: 330, transformOrigin: '30% 30%', transform: `rotate(${tilt * 0.15 + Math.sin(f * 0.05) * 1.2}deg)`, filter: on > 0 ? 'brightness(1.08)' : 'brightness(0.88)' }}
      />
    </>
  );
};

/** dims everything except the lit spot */
const Dimmer: React.FC<{ on: number; pt: { x: number; y: number } }> = ({ on, pt }) =>
  on <= 0 ? null : (
    <AbsoluteFill
      style={{
        backgroundColor: `rgba(24,16,10,${0.24 * on})`,
        WebkitMaskImage: `radial-gradient(ellipse 330px 240px at ${pt.x}px ${pt.y}px, transparent 50%, black 100%)`,
        maskImage: `radial-gradient(ellipse 330px 240px at ${pt.x}px ${pt.y}px, transparent 50%, black 100%)`,
        pointerEvents: 'none',
      }}
    />
  );

const Pencil: React.FC<{ f: number; K: Keys; phase: string }> = ({ f, K, phase }) => {
  const bub = (i: number) => ({ x: SHEET.left + OPTS[i].x + 48, y: SHEET.top + OPT_Y + 48 });
  let tip = { x: SHEET.left + 700, y: SHEET.top + OPT_Y + 60 + Math.sin(f * 0.18) * 14 };
  if (f >= K.choose && f < K.fill) {
    const s = (Math.sin((f - K.choose) * 0.32) + 1) / 2;
    tip = { x: lerp(s, bub(0).x + 10, bub(1).x + 10), y: bub(0).y + 10 - Math.abs(Math.sin((f - K.choose) * 0.32)) * 30 };
  }
  if (f >= K.fill) {
    const d = interpolate(f, [K.fill, K.fill + 5], [0, 1], CLAMP);
    const scrib = f < K.fill + 16 ? Math.sin(f * 2.1) * 10 : 0;
    tip = { x: lerp(d, tip.x, bub(1).x) + scrib, y: lerp(d, tip.y, bub(1).y) + scrib * 0.4 };
    const away = interpolate(f, [K.fill + 24, K.fill + 36], [0, 1], CLAMP);
    tip = { x: lerp(away, tip.x, 880), y: lerp(away, tip.y, 1250) };
  }
  if (phase === 'outro') tip = { x: 880, y: 1250 };
  return (
    <Img
      src={staticFile(ART + 't/prop_pencil.png')}
      style={{ position: 'absolute', left: tip.x, top: tip.y - 30, width: 420, transformOrigin: '0% 50%', transform: 'rotate(-14deg)', filter: 'drop-shadow(8px 14px 4px rgba(30,20,10,0.28))' }}
    />
  );
};

const Stopwatch: React.FC<{ f: number; fps: number; cd?: { from: number; sec: number } }> = ({ f, fps, cd }) => {
  if (!cd) return null;
  const end = cd.from + cd.sec * fps;
  const inP = interpolate(f, [cd.from - 10, cd.from], [0, 1], CLAMP) * interpolate(f, [end + 4, end + 12], [1, 0], CLAMP);
  if (inP <= 0) return null;
  const t = Math.max(0, f - cd.from);
  const left = Math.max(1, cd.sec - Math.floor(t / fps));
  const frac = f < cd.from ? 0 : Math.min(1, t / (cd.sec * fps));
  const beatPop = f >= cd.from ? 1 + 0.12 * Math.exp(-((t % fps) / 5)) : 1;
  const R = 104;
  const a = frac * Math.PI * 2;
  return (
    <div style={{ position: 'absolute', left: 620, top: 1010, width: 280, height: 300, opacity: inP, transform: `scale(${lerp(inP, 0.6, 1) * beatPop})` }}>
      <svg width="280" height="300">
        <rect x="118" y="6" width="44" height="26" rx="6" fill={INK} />
        <circle cx="140" cy="160" r={R + 18} fill={PAPER} stroke={INK} strokeWidth="8" />
        <path d={`M140 160 L140 ${160 - R} A${R} ${R} 0 ${a > Math.PI ? 1 : 0} 1 ${140 + Math.sin(a) * R} ${160 - Math.cos(a) * R} Z`} fill={RED} opacity={0.85} />
        <text x="140" y="196" textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize="110" fill={INK}>
          {left}
        </text>
      </svg>
    </div>
  );
};

const RuleBanner: React.FC<{ f: number; fps: number; K: Keys }> = ({ f, fps, K }) => {
  const p = sp(f, K.lampDare, fps, 280, 14);
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: SHEET.left + 40,
        top: SHEET.top + 452,
        transform: `rotate(-2deg) scale(${lerp(p, 0.7, 1)})`,
        opacity: Math.min(1, p * 2),
        backgroundColor: '#FFF3C4',
        border: `4px solid ${INK}`,
        boxShadow: '6px 8px 0 rgba(42,30,22,0.2)',
        padding: '14px 26px 8px',
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: 44,
        color: INK,
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ fontFamily: JP_SERIF, color: '#B5481B', fontSize: 54 }}>が</span> = ĐÈN RỌI VÀO THỨ <span style={{ color: '#B5481B' }}>CHƯA BIẾT</span>
    </div>
  );
};

const AskNote: React.FC<{ f: number; fps: number; K: Keys }> = ({ f, fps, K }) => {
  const p = sp(f, K.askMean, fps, 320, 14);
  const out = interpolate(f, [K.fill - 4, K.fill + 4], [1, 0], CLAMP);
  if (p <= 0 || out <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: SHEET.left + 470,
        top: SHEET.top + 470,
        transform: `rotate(4deg) scale(${lerp(p, 0.6, 1)})`,
        opacity: Math.min(1, p * 2) * out,
        backgroundColor: '#FFE68A',
        boxShadow: '4px 6px 0 rgba(42,30,22,0.18)',
        padding: '12px 24px 6px',
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: 46,
        color: INK,
      }}
    >
      AI ĐÃ ĐẾN?
    </div>
  );
};

const TrapNote: React.FC<{ f: number; fps: number; K: Keys }> = ({ f, fps, K }) => {
  const p = sp(f, K.trap, fps, 340, 12);
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: SHEET.left + 70,
        top: SHEET.top + 470,
        transform: `rotate(-5deg) scale(${lerp(p, 1.8, 1)})`,
        opacity: Math.min(1, p * 3),
        border: `7px solid ${RED}`,
        borderRadius: 16,
        padding: '4px 22px 0',
        fontFamily: HAND,
        fontWeight: 800,
        fontSize: 54,
        color: RED,
        backgroundColor: 'rgba(251,246,234,0.92)',
        whiteSpace: 'nowrap',
      }}
    >
      だれは… = SAI NGỮ PHÁP
    </div>
  );
};

/** spoken caption on a strip of exam paper; words light up as Pô says them */
const Caption: React.FC<{ beat: BeatT; f: number; fps: number }> = ({ beat, f, fps }) => {
  const local = f - beat.from;
  const full = textOf(beat);
  const chunks = beat.say.chunks ?? [[0, full.length, 0] as [number, number, number]];
  const [c0, c1] = chunks.filter((c) => c[2] <= local).at(-1) ?? chunks[0];
  const words = [...full.matchAll(/\S+/g)].filter((m) => (m.index ?? 0) >= c0 && (m.index ?? 0) < c1);
  if (!words.length) return null;
  const weight = [...full.slice(c0, c1).trim()].reduce((s, ch) => s + (/[\u3040-\u30ff\u4e00-\u9fff]/.test(ch) ? 2 : 1), 0);
  const size = weight <= 22 ? 78 : weight <= 34 ? 68 : weight <= 48 ? 60 : 54;
  const segAt = (pos: number) => {
    let cur = 0;
    for (const s of beat.say.segs) if (pos < (cur += s.t.length)) return s;
    return undefined;
  };
  return (
    <div style={{ position: 'absolute', left: 40, top: 1400, width: 900, height: 190, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
      <div
        style={{
          backgroundColor: PAPER,
          border: `4px solid ${INK}`,
          borderRadius: 14,
          boxShadow: '7px 8px 0 rgba(42,30,22,0.25)',
          padding: '10px 24px 4px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          columnGap: Math.ceil(size * 0.34),
        }}
      >
        {words.map((m, i) => {
          const at0 = m.index ?? 0;
          const mark = beat.say.marks.find(([, ce]) => ce > at0);
          const when = beat.from + (mark ? mark[0] : 0);
          const spoken = f >= when;
          const seg = segAt(at0);
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                fontFamily: seg?.jp ? JP_SANS : FONT,
                fontWeight: 800,
                fontSize: size,
                lineHeight: 1.18,
                color: seg?.hl ? '#B5481B' : seg?.jp ? NAVY : INK,
                opacity: spoken ? 1 : 0.28,
                transform: `scale(${spoken ? lerp(sp(f, when, fps, 380, 15), 1.14, 1) : 1})`,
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

const Memo: React.FC<{ tl: TL; f: number; fps: number; K: Keys; teaser?: string }> = ({ tl, f, fps, K, teaser }) => {
  const p = sp(f, K.fold, fps, 240, 15);
  const ping = sp(f, K.ping, fps, 300, 12);
  const row = (i: number) => sp(f, K.fold + 6 + i * 6, fps, 300, 15);
  const rows: [React.ReactNode, string][] = [
    [<>だれ・なに・どれ ＋ <b style={{ color: '#B5481B' }}>が</b></>, 'Từ để hỏi làm chủ ngữ'],
    [<>田中さん <b style={{ color: '#B5481B' }}>が</b> 来ました</>, 'Trả lời: vẫn が'],
    [<>田中さん <b style={{ color: NAVY }}>は</b> 来ましたか</>, 'Đã biết là ai: は'],
  ];
  return (
    <div style={{ position: 'absolute', left: SHEET.left, top: SHEET.top - 20, width: SHEET.w, opacity: Math.min(1, p * 2), transform: `rotate(${lerp(p, -8, -1)}deg) scale(${lerp(p, 0.8, 1)})` }}>
      <div style={{ backgroundColor: PAPER, borderRadius: 10, boxShadow: '10px 14px 0 rgba(42,30,22,0.22)', padding: '26px 34px 22px', borderTop: `18px solid ${LAMP}` }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 46, color: INK }}>MẸO ĐÈN BÀN</div>
        {rows.map(([jp, vi], i) => (
          <div key={i} style={{ marginTop: 14, opacity: row(i), transform: `translateX(${(1 - row(i)) * -40}px)` }}>
            <div style={{ fontFamily: JP_SERIF, fontWeight: 700, fontSize: 56, color: INK, lineHeight: 1.1 }}>{jp}</div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 32, color: '#6B5A48' }}>{vi}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 26, display: 'flex', alignItems: 'center', gap: 18 }}>
        <div
          style={{
            backgroundColor: '#FFD666',
            border: `5px solid ${INK}`,
            borderRadius: 18,
            padding: '6px 28px 0',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 64,
            color: INK,
            transform: `scale(${1 + 0.1 * ping * Math.exp(-Math.max(0, f - K.ping) / 8)})`,
            boxShadow: '6px 8px 0 rgba(42,30,22,0.25)',
          }}
        >
          {tl.url}
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 38, color: '#FFFFFF', backgroundColor: NAVY, borderRadius: 14, padding: '8px 18px 2px', opacity: ping }}>
          › Luyện thi · N5
        </div>
      </div>
      {teaser && (
        <div style={{ marginTop: 18, maxWidth: 380, fontFamily: FONT, fontWeight: 800, fontSize: 36, lineHeight: 1.2, color: '#FFFFFF', backgroundColor: 'rgba(42,30,22,0.82)', borderRadius: 12, padding: '10px 18px 4px' }}>
          {teaser}
        </div>
      )}
    </div>
  );
};

const Jl01Lamp: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const K = keysOf(tl);
  const hits = [K.slam, K.minus, K.fill, K.trap];
  const jx = shake(f, hits, phase === 'hook' ? 9 : 5);
  const jy = shake(f + 1, hits, phase === 'hook' ? 6 : 3);
  const L = lampState(f, K, beat.id);
  const poJump = phase === 'hook' ? Math.max(0, Math.sin(Math.min(1, (f - K.minus) / 8) * Math.PI)) * (f >= K.minus ? 40 : 0) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: '#C99A5B', overflow: 'hidden' }}>
      <Desk f={f} jx={jx * 0.5} jy={jy * 0.5} />
      {phase === 'outro' ? <Memo tl={tl} f={f} fps={fps} K={K} teaser={scene.props?.teaser} /> : <Sheet f={f} fps={fps} beat={beat} K={K} phase={phase} jx={jx} jy={jy} />}
      {phase === 'ask' && <AskNote f={f} fps={fps} K={K} />}
      {phase === 'reveal' && <TrapNote f={f} fps={fps} K={K} />}
      {phase === 'rule' && beat.id === 'rule' && <RuleBanner f={f} fps={fps} K={K} />}
      <Dimmer on={L.on} pt={L.pt} />
      <Pencil f={f} K={K} phase={phase} />
      <Lamp f={f} on={L.on} pt={L.pt} />
      <div style={{ position: 'absolute', left: phase === 'outro' ? 440 : PO.left, top: (phase === 'outro' ? 900 : PO.top) - poJump, width: phase === 'outro' ? 560 : PO.size, height: phase === 'outro' ? 560 : PO.size }}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
      </div>
      <Stopwatch f={f} fps={fps} cd={phase === 'ask' ? K.cd : undefined} />
      {phase === 'hook' ? (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 340, background: 'linear-gradient(180deg, rgba(30,20,12,0.55), rgba(30,20,12,0))' }}>
          <Headline scene={scene} f={f} fps={fps} top={70} size={150} accent="#FFD666" />
        </div>
      ) : (
        <TopBar tl={tl} hideUrl={phase === 'outro'} />
      )}
      {phase !== 'hook' && <Caption beat={beat} f={f} fps={fps} />}
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = { jl01_lamp: Jl01Lamp };
