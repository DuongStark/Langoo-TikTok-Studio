// Pure 2D drafting-table set for `hn07-xin-loi-5-cap`: grid paper, indigo line work, a wooden 0°→90° protractor and one vermilion accent.
// One needle carries the whole episode (0° → 15° → 30° → 45° → 90°); the last frames sweep a straightedge back to the cover so the video loops.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile } from 'remotion';
import { PoSprite, SetProps, beatAt, cue, shake, textOf } from '../kit';
import { FONT, HAND, JP_SANS } from '../ui';

const INDIGO = '#1E436E';
const PAPER = '#F8F4EA';
const SON = '#C63A2B';
const BRASS = '#C8942A';
const INK = '#1B1917';
const WOOD = '#E4C792';
const GRAIN = '#A9792F';
const SHADE = 'rgba(27, 25, 23, 0.2)';
const HARD = `7px 8px 0 ${SHADE}`;
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const BG = 'episodes/hn07-xin-loi-5-cap/art/bg_drafting_table.png';
const FILL: React.CSSProperties = { width: '100%', height: '100%', left: 0, top: 0 };
const SVG_FULL: React.CSSProperties = { position: 'absolute', left: 0, top: 0, pointerEvents: 'none' };

type BeatT = SetProps['scene']['beats'][number];
type TL = SetProps['tl'];
type Pt = readonly [number, number];
type Geo = { px: number; py: number; R: number };
type CoverLine = { t: string; accent?: boolean };
type Level = { deg: number; jp: string; read: string; kana: boolean; mean: string; who: string; short: string };

const COVER: CoverLine[] = [{ t: '5 CẤP XIN LỖI Ở NHẬT:' }, { t: 'CÚI SAI GÓC LÀ TOANG!', accent: true }];
const TEASER = 'TẬP SAU ▸ ĐI NHÀ HÀNG NHẬT GỌI MÓN KHÔNG CẦN SỢ!';
const MARKS = [0, 15, 30, 45, 90];
const LEVELS: Level[] = [
  { deg: 0, jp: 'ごめん', read: 'gomen', kana: false, mean: 'XIN LỖI NHA', who: 'BẠN THÂN', short: 'bạn thân' },
  { deg: 15, jp: 'すみません', read: 'sumimasen', kana: false, mean: 'XIN LỖI · CẢM ƠN', who: '会釈 · VA NHẸ', short: 'va nhẹ ngoài đường' },
  { deg: 30, jp: 'ごめんなさい', read: 'gomennasai', kana: false, mean: 'TỚ THẬT LÒNG XIN LỖI', who: '敬礼 · LÀM SAI RÕ', short: 'làm sai rõ ràng' },
  { deg: 45, jp: '申し訳ありません', read: 'もうしわけありません', kana: true, mean: 'VÔ CÙNG XIN LỖI', who: '最敬礼 · SẾP / VIỆC LỚN', short: 'việc lớn với sếp' },
  { deg: 90, jp: '土下座', read: 'どげざ', kana: true, mean: 'QUỲ RẠP CHẠM TRÁN 90°', who: 'KỊCH KHUNG TRÊN PHIM', short: 'chỉ thấy trên phim' },
];
const LV: Record<string, number> = { lv1: 0, lv2: 1, lv3: 2, lv4: 3, lv5: 4 };

// camera: the table art is pushed 1.0 → 1.14 during the hook and stays there; the hook drawing rides the same push
const CAM_ORIGIN = { x: 432, y: 1152 };
const CAM_END = 1.14;
const HOOK_GEO: Geo = { px: 150, py: 1300, R: 690 };
const BODY_GEO: Geo = { px: 510, py: 990, R: 360 };
const LEG = 262;
const KNEEL_HIP = 66;
const HX = BODY_GEO.px;
const GY = BODY_GEO.py + LEG;
const PO_HOOK = { left: 230, top: 830, size: 460 };
const PO_BODY = { left: 52, top: 940, size: 390 };
const PO_OUTRO = { left: 52, top: 968, size: 352 };
const CARD = { left: 52, top: 204, width: 692, height: 302 };
const RAIL = { left: 52, top: 120, width: 692, height: 64, cap: 132 };
const FAN = { px: 98, py: 516, torso: 132, head: 160, arc: 186, ground: 592 };
const ROW_H = 108;
const WIPE = 14;
const BAR = 66;
const FULL_ARC: [number, number] = [0, 360];

const rnd = (i: number, salt = 0) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const lerp = (p: number, a: number, b: number) => a + (b - a) * p;
const rad = (deg: number) => (deg * Math.PI) / 180;
const sp = (f: number, at: number | undefined, fps: number, stiffness = 240, damping = 15, mass = 0.7) =>
  at === undefined || f < at ? 0 : spring({ frame: f - at, fps, config: { stiffness, damping, mass } });
const hopOf = (f: number, at: number, len: number, h: number) => (f >= at && f < at + len ? Math.sin(((f - at) / len) * Math.PI) * h : 0);
/** bow-angle convention: 0° points straight up, 90° points forward (screen right) */
const polar = (cx: number, cy: number, r: number, a: number): Pt => [cx + Math.sin(rad(a)) * r, cy - Math.cos(rad(a)) * r];
const from = (o: Pt, r: number, a: number): Pt => polar(o[0], o[1], r, a);
const mix = (p: number, a: Pt, b: Pt): Pt => [lerp(p, a[0], b[0]), lerp(p, a[1], b[1])];
const pts = (arr: Pt[]) => arr.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const bandOf = (R: number) => Math.max(46, Math.min(84, R * 0.13));
const armOf = (R: number) => Math.max(24, Math.min(44, R * 0.07));
const arcPath = (g: Geo, r: number, a0: number, a1: number) => {
  const p0 = polar(g.px, g.py, r, a0);
  const p1 = polar(g.px, g.py, r, a1);
  return `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`;
};
const wedge = (g: Geo, r: number, a0: number, a1: number) => {
  const p0 = polar(g.px, g.py, r, a0);
  const p1 = polar(g.px, g.py, r, a1);
  return `M${g.px.toFixed(1)} ${g.py.toFixed(1)} L${p0[0].toFixed(1)} ${p0[1].toFixed(1)} A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${p1[0].toFixed(1)} ${p1[1].toFixed(1)} Z`;
};
const absFrame = (b: BeatT, v: number | undefined) => (v === undefined ? undefined : v < b.from ? b.from + v : v);
const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const saidAt = (beat: BeatT, phrase: string) => {
  const i = textOf(beat).toLowerCase().indexOf(phrase.toLowerCase());
  if (i < 0) return undefined;
  const mark = beat.say.marks.find(([, ce]) => ce > i);
  return mark ? beat.from + mark[0] : undefined;
};
const hlAt = (beat: BeatT) => {
  let n = 0;
  for (const s of beat.say.segs) {
    if (s.hl) {
      const pos = n;
      const mark = beat.say.marks.find(([, ce]) => ce > pos);
      return mark ? beat.from + mark[0] : undefined;
    }
    n += s.t.length;
  }
  return undefined;
};
const splitTeaser = (s: string): [string, string] => {
  const i = s.indexOf('▸');
  return i < 0 ? ['TẬP SAU', s] : [s.slice(0, i).trim(), s.slice(i + 1).trim()];
};

const keysOf = (tl: TL) => {
  const all = tl.scenes.flatMap((s) => s.beats).flatMap((b) => b.cues ?? []);
  const c = (name: string, fallback: number) => all.find((q) => q.do === name)?.at ?? fallback;
  return {
    drop: c('ruler_drop', 1),
    wrong: c('wrong_angle', 5),
    sweep: c('sweep_90', 74),
    a1: c('lv1_angle', 109),
    hand: c('lv1_hand', 146),
    bump: c('lv2_bump', 261),
    a2: c('lv2_angle', 297),
    dbl: c('lv2_double', 375),
    mistake: c('lv3_mistake', 405),
    a3: c('lv3_angle', 466),
    tear: c('lv3_tear', 538),
    boss: c('lv4_boss', 586),
    a4: c('lv4_angle', 646),
    seal: c('lv4_stamp', 726),
    wind: c('lv5_wind', 752),
    a5: c('lv5_angle', 827),
    rare: c('lv5_rare', 905),
    fan: c('fan_pop', 971),
    ping: c('langoo_ping', 1079),
  };
};
type Keys = ReturnType<typeof keysOf>;
type PhaseProps = SetProps & { beat: BeatT; K: Keys; jx: number; jy: number };

const HITS: Record<string, (keyof Keys)[]> = {
  hook: ['drop', 'wrong', 'sweep'],
  lv12: ['bump', 'a2', 'dbl'],
  lv3: ['a3'],
  lv4: ['boss', 'a4', 'seal'],
  lv5: ['a5', 'rare'],
  outro: ['ping'],
};

/** the needle through the five levels: snaps back to 0°, steps 15° at each cue, winds up and slams to 90° */
const bowAngle = (f: number, fps: number, K: Keys) => {
  if (f >= K.a5) return 59 + 31 * sp(f, K.a5, fps, 420, 11, 0.6);
  const w = interpolate(f, [K.wind, K.a5], [0, 1], CLAMP);
  const wind = f >= K.wind ? w * w * 14 + Math.sin((f - K.wind) * 1.7) * 2.4 * w : 0;
  return 90 - 90 * sp(f, K.a1, fps, 170, 16) + 15 * (sp(f, K.a2, fps, 210, 13) + sp(f, K.a3, fps, 210, 13) + sp(f, K.a4, fps, 210, 13)) + wind;
};

/** hook: cover pose 30°, hunt through wrong angles (72° → 12° → 82°), snap to 0°, light 15° / 30° / 45°, then slam to 90° */
const hookAngle = (f: number, fps: number, K: Keys, toang: number) => {
  const b0 = toang + 3;
  const d = Math.max(4, (K.sweep - b0) / 4.4);
  const s = [1.2, 2.2, 3.2].map((n) => Math.round(b0 + d * n));
  const step = s.map((q) => sp(f, q, fps, 380, 11));
  const span = b0 - K.wrong;
  const wide = span >= 9 ? 1 : 0;
  const m1 = K.wrong + Math.round(span / 3);
  const m2 = K.wrong + Math.round((span * 2) / 3);
  const jerks: [number, number, number][] = wide
    ? [
        [K.wrong, 30, 72],
        [m1, 72, 12],
        [m2, 12, 82],
      ]
    : [[K.wrong, 30, 68]];
  return {
    theta:
      30 +
      (38 + 4 * wide) * sp(f, K.wrong, fps, 420, 13) +
      wide * (70 * sp(f, m2, fps, 420, 20) - 60 * sp(f, m1, fps, 420, 17)) -
      (68 + 14 * wide) * sp(f, b0, fps, 300, 20) +
      15 * (step[0] + step[1] + step[2]) +
      45 * sp(f, K.sweep, fps, 420, 10),
    lit: [sp(f, b0 + 4, fps, 380, 12), sp(f, s[0], fps, 380, 12), sp(f, s[1], fps, 380, 12), sp(f, s[2], fps, 380, 12), sp(f, K.sweep, fps, 380, 12)],
    jerks,
    nods: wide ? [m1, m2, ...s] : s,
  };
};

const rulerWipe = (f: number, to: number) => {
  const p = interpolate(f, [to - WIPE, to - 1], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.quad) });
  const x = lerp(p, -150, 1290);
  const xt = x + 74;
  const xb = x - 74;
  return { p, xt, xb, clip: `polygon(-40px -40px, ${xt.toFixed(1)}px -40px, ${xb.toFixed(1)}px 1960px, -40px 1960px)` };
};

const pose = (hx: number, gy: number, theta: number, kneel: number, wave: number, swing: number) => {
  const k = Math.max(0, Math.min(1, kneel));
  const hip: Pt = [hx, gy - lerp(kneel, LEG, KNEEL_HIP)];
  const lean = Math.sin(rad(theta)) * 24;
  const knee = mix(k, [hx + lean * 0.4 + 5, gy - LEG * 0.5], [hx + 122, gy - 20]);
  const ankle = mix(k, [hx + lean, gy - 13], [hx - 30, gy - 15]);
  const toe = mix(k, [hx + lean + 50, gy - 10], [hx - 82, gy - 11]);
  const ta = lerp(k, theta, 90);
  const shoulder = from(hip, 178, ta);
  const head = mix(k, from(hip, 248, ta), [hx + 242, gy - 41]);
  const hang = 180 + theta * 0.42;
  const elbowHang = from(shoulder, 74, hang + 5);
  const elbowWave = from(shoulder, 74, 100);
  const elbow = mix(k, mix(wave, elbowHang, elbowWave), [hx + 256, gy - 24]);
  const hand = mix(k, mix(wave, from(elbowHang, 78, hang - 6), from(elbowWave, 80, 14 + swing * 20)), [hx + 326, gy - 12]);
  return { hip, knee, ankle, toe, shoulder, head, elbow, hand, ta };
};
type Pose = ReturnType<typeof pose>;

const Table: React.FC<{ cam: number; dy?: number; rot?: number }> = ({ cam, dy = 0, rot = 0 }) => (
  <Img
    src={staticFile(BG)}
    style={{
      position: 'absolute',
      left: 0,
      top: 0,
      width: 1080,
      height: 1920,
      transform: `${dy || rot ? `translateY(${dy.toFixed(2)}px) rotate(${rot.toFixed(3)}deg) ` : ''}scale(${cam})`,
      transformOrigin: `${CAM_ORIGIN.x}px ${CAM_ORIGIN.y}px`,
    }}
  />
);

/** faint T-square gliding across the grid paper behind the drawing: head rides the top edge, blade hangs down the sheet */
const TSquare: React.FC<{ x: number }> = ({ x }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={SVG_FULL}>
    <g transform={`translate(${x.toFixed(1)} 0) rotate(1.4 0 60)`} opacity={0.18}>
      <rect x={-22} y={36} width={44} height={1960} fill={WOOD} stroke={INK} strokeWidth={4} />
      <rect x={-150} y={20} width={300} height={54} fill={WOOD} stroke={INK} strokeWidth={4} />
      <line x1={-9} y1={74} x2={-9} y2={1996} stroke={GRAIN} strokeWidth={2} strokeDasharray="220 26" />
      {Array.from({ length: 48 }, (_, i) => (
        <line key={i} x1={22} y1={110 + i * 40} x2={i % 5 === 0 ? -2 : 8} y2={110 + i * 40} stroke={INK} strokeWidth={i % 5 === 0 ? 3 : 2} />
      ))}
      <circle cx={0} cy={47} r={7} fill={BRASS} stroke={INK} strokeWidth={3} />
    </g>
  </svg>
);

/** dashed dimension arc thrown outside the protractor rim by a needle jerk: inks from a0 to a1, drifts outward, fades */
const MeasureArc: React.FC<{ geo: Geo; t: number; a0: number; a1: number; r: number; color: string; dur?: number }> = ({ geo, t, a0, a1, r, color, dur = 15 }) => {
  if (t < 0 || t >= dur) return null;
  const p = t / dur;
  const draw = 1 - Math.pow(1 - Math.min(1, (t + 1) / 5), 2);
  const cur = lerp(draw, a0, a1);
  const lo = Math.min(a0, cur);
  const hi = Math.max(a0, cur);
  if (hi - lo < 0.5) return null;
  const rr = r + p * 20;
  return (
    <g fill="none" stroke={color} strokeLinecap="round" opacity={1 - p * p}>
      <path d={arcPath(geo, rr, lo, hi)} strokeWidth={5} strokeDasharray="22 13" strokeDashoffset={(-t * 5).toFixed(1)} />
      {[a0, cur].map((a, i) => {
        const q0 = polar(geo.px, geo.py, rr - 13, a);
        const q1 = polar(geo.px, geo.py, rr + 13, a);
        return <line key={i} x1={q0[0]} y1={q0[1]} x2={q1[0]} y2={q1[1]} strokeWidth={i ? 5 : 3.5} />;
      })}
    </g>
  );
};

const ProtractorBase: React.FC<{ geo: Geo; angle: number; lit: number[]; uid: string; ghosts?: number[]; lift?: number; heat?: number }> = ({
  geo,
  angle,
  lit,
  uid,
  ghosts = [],
  lift = 0,
  heat = 0,
}) => {
  const { px, py, R } = geo;
  const band = bandOf(R);
  const aw = armOf(R);
  const rs = R - band - 8;
  const a = Math.max(0, Math.min(90, angle));
  const fs = Math.max(30, Math.min(46, R * 0.07));
  const off = Math.max(38, Math.min(52, R * 0.075));
  const notch = fs * 0.3;
  const big = R > 500;
  const hatch = `hn07-hatch-${uid}`;
  const o = polar(px, py, R, 0);
  const e = polar(px, py, R, 90);
  const ei = polar(px, py, R - band, 90);
  const oi = polar(px, py, R - band, 0);
  const ri = (R - band).toFixed(1);
  const bandD = `M${o[0].toFixed(1)} ${o[1].toFixed(1)} A${R.toFixed(1)} ${R.toFixed(1)} 0 0 1 ${e[0].toFixed(1)} ${e[1].toFixed(1)} L${ei[0].toFixed(1)} ${ei[1].toFixed(1)} A${ri} ${ri} 0 0 0 ${oi[0].toFixed(1)} ${oi[1].toFixed(1)} Z`;
  const shapes = (
    <>
      <path d={bandD} />
      <rect x={px - aw / 2} y={py - R} width={aw} height={R + aw / 2} />
      <rect x={px - aw / 2} y={py - aw / 2} width={R + aw / 2} height={aw} />
    </>
  );
  const al = R * 0.05;
  const ab = a - (al / rs) * 57.3;
  const tip = polar(px, py, rs - 3, a);
  const b1 = polar(px, py, rs - 3 + al * 0.55, ab);
  const b2 = polar(px, py, rs - 3 - al * 0.55, ab);
  return (
    <g>
      <defs>
        <pattern id={hatch} width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={6} height={16} fill={SON} />
        </pattern>
      </defs>
      <g transform={`translate(${(7 + lift * 16).toFixed(1)} ${(9 + lift * 30).toFixed(1)})`} fill={SHADE}>
        {shapes}
      </g>
      {a > 0.5 && (
        <g>
          <path d={wedge(geo, rs, 0, a)} fill={SON} opacity={0.15 + heat * 0.2} />
          <path d={wedge(geo, rs, 0, a)} fill={`url(#${hatch})`} opacity={0.42 + heat * 0.3} />
          <path d={arcPath(geo, rs - 3, 0, Math.max(0.5, ab))} fill="none" stroke={SON} strokeWidth={big ? 8 : 5} strokeLinecap="round" />
          {a > 5 && <polygon points={pts([tip, b1, b2])} fill={SON} />}
        </g>
      )}
      {ghosts.map((g) => {
        const q0 = polar(px, py, aw, g);
        const q1 = polar(px, py, rs - 6, g);
        return <line key={g} x1={q0[0]} y1={q0[1]} x2={q1[0]} y2={q1[1]} stroke={INDIGO} strokeWidth={2.6} strokeDasharray="12 9" opacity={0.6} />;
      })}
      <g fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round">
        {shapes}
      </g>
      <g fill={WOOD}>{shapes}</g>
      <g fill="none" stroke={GRAIN} strokeWidth={big ? 2.2 : 1.4} opacity={0.5}>
        <path d={arcPath(geo, R - band * 0.78, 2, 88)} strokeDasharray={`${(R * 0.42).toFixed(1)} ${(R * 0.05).toFixed(1)}`} />
        <path d={arcPath(geo, R - band * 0.9, 4, 86)} strokeDasharray={`${(R * 0.2).toFixed(1)} ${(R * 0.08).toFixed(1)}`} />
        <line x1={px - aw * 0.2} y1={py - R + 8} x2={px - aw * 0.2} y2={py - aw} strokeDasharray={`${(R * 0.3).toFixed(1)} ${(R * 0.04).toFixed(1)}`} />
        <line x1={px + aw} y1={py + aw * 0.2} x2={px + R - 8} y2={py + aw * 0.2} strokeDasharray={`${(R * 0.24).toFixed(1)} ${(R * 0.05).toFixed(1)}`} />
      </g>
      {Array.from({ length: 91 }, (_, d) => {
        const major = d % 15 === 0;
        const mid = d % 5 === 0;
        const len = band * (major ? 0.62 : mid ? 0.42 : 0.22);
        const t0 = polar(px, py, R - 3, d);
        const t1 = polar(px, py, R - 3 - len, d);
        return <line key={d} x1={t0[0]} y1={t0[1]} x2={t1[0]} y2={t1[1]} stroke={INK} strokeWidth={major ? 3.4 : mid ? 2.2 : 1.3} />;
      })}
      {big &&
        [60, 75].map((d) => {
          const q = polar(px, py, R - band * 0.8, d);
          return (
            <text key={d} x={q[0]} y={q[1]} textAnchor="middle" dominantBaseline="central" fill={INK} opacity={0.75} style={{ fontFamily: FONT, fontWeight: 800, fontSize: fs * 0.52 }}>
              {d}
            </text>
          );
        })}
      {MARKS.map((d, i) => {
        const p = lit[i] ?? 0;
        const on = p > 0.01;
        const spread = ((notch * 0.55) / R) * 57.3;
        const n0 = polar(px, py, R + 2, d);
        const n1 = polar(px, py, R + 2 + notch, d - spread);
        const n2 = polar(px, py, R + 2 + notch, d + spread);
        const c = polar(px, py, R + off, d);
        const w = fs * (d === 0 ? 1.5 : 2.05);
        const h = fs * 1.28;
        return (
          <g key={d}>
            <polygon points={pts([n0, n1, n2])} fill={on ? SON : INDIGO} />
            <g transform={`translate(${c[0].toFixed(1)} ${c[1].toFixed(1)}) scale(${(on ? lerp(p, 1.5, 1) : 1).toFixed(3)})`}>
              <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill={on ? SON : PAPER} stroke={on ? INK : INDIGO} strokeWidth={big ? 4 : 3} />
              <text x={0} y={fs * 0.07} textAnchor="middle" dominantBaseline="central" fill={on ? PAPER : INDIGO} style={{ fontFamily: FONT, fontWeight: 900, fontSize: fs }}>
                {d}°
              </text>
            </g>
          </g>
        );
      })}
    </g>
  );
};

const Needle: React.FC<{ geo: Geo; angle: number }> = ({ geo, angle }) => {
  const { px, py, R } = geo;
  const nw = Math.max(14, Math.min(30, R * 0.042));
  const aw = armOf(R);
  const tipY = py - R - 3 - nw * 0.45;
  const neck = py - R + nw * 0.5;
  const blade = `${px - nw / 2},${py + nw * 1.5} ${px + nw / 2},${py + nw * 1.5} ${px + nw * 0.24},${neck} ${px},${tipY} ${px - nw * 0.24},${neck}`;
  const turn = `rotate(${angle.toFixed(2)} ${px.toFixed(1)} ${py.toFixed(1)})`;
  return (
    <g>
      <g transform={`translate(6 8) ${turn}`}>
        <polygon points={blade} fill={SHADE} />
      </g>
      <g transform={turn}>
        <polygon points={blade} fill={BRASS} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <line x1={px} y1={py - aw} x2={px} y2={neck} stroke={SON} strokeWidth={Math.max(2.5, nw * 0.16)} />
        <rect x={px - nw * 0.62} y={py - R * 0.3} width={nw * 1.24} height={nw * 0.9} fill={PAPER} stroke={INK} strokeWidth={2.5} />
        <polygon points={`${px},${tipY} ${px - nw * 0.32},${neck + 2} ${px + nw * 0.32},${neck + 2}`} fill={SON} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      </g>
      <circle cx={px} cy={py} r={aw * 0.62} fill={BRASS} stroke={INK} strokeWidth={3.5} />
      <circle cx={px} cy={py} r={aw * 0.2} fill={INK} />
    </g>
  );
};

/** slim technical mannequin in side view: the hip sits on the protractor pivot, the torso follows the bow angle, `kneel` folds it into dogeza */
const Figure: React.FC<{ P: Pose; hx: number; gy: number; grow: number; dx: number }> = ({ P, hx, gy, grow, dx }) => {
  if (grow <= 0) return null;
  const nose: Pt = [P.head[0] + Math.cos(rad(P.ta)) * 36, P.head[1] + Math.sin(rad(P.ta)) * 36];
  const arm = pts([P.shoulder, P.elbow, P.hand]);
  const backLeg: Pt[] = [
    [P.hip[0] - 13, P.hip[1] + 4],
    [P.knee[0] - 15, P.knee[1]],
    [P.ankle[0] - 17, P.ankle[1]],
  ];
  return (
    <g transform={`translate(${(hx + dx).toFixed(1)} ${gy}) scale(${grow.toFixed(3)}) translate(${-hx} ${-gy})`} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <polyline points={pts(backLeg)} stroke={INDIGO} strokeOpacity={0.5} strokeWidth={28} />
      <polyline points={pts([P.hip, P.knee, P.ankle])} stroke={INDIGO} strokeWidth={30} />
      <line x1={P.ankle[0]} y1={P.ankle[1]} x2={P.toe[0]} y2={P.toe[1]} stroke={INDIGO} strokeWidth={20} />
      <line x1={P.hip[0]} y1={P.hip[1]} x2={P.shoulder[0]} y2={P.shoulder[1]} stroke={INDIGO} strokeWidth={48} />
      <line x1={P.shoulder[0]} y1={P.shoulder[1]} x2={P.head[0]} y2={P.head[1]} stroke={INDIGO} strokeWidth={22} />
      <polyline points={arm} stroke={PAPER} strokeWidth={27} />
      <polyline points={arm} stroke={INDIGO} strokeWidth={19} />
      <circle cx={P.hand[0]} cy={P.hand[1]} r={12} fill={INDIGO} stroke={PAPER} strokeWidth={3} />
      <circle cx={P.head[0]} cy={P.head[1]} r={38} fill={INDIGO} />
      <circle cx={nose[0]} cy={nose[1]} r={9} fill={INDIGO} />
      <line x1={P.hip[0]} y1={P.hip[1]} x2={P.head[0]} y2={P.head[1]} stroke={PAPER} strokeWidth={2.6} strokeDasharray="14 6 3 6" opacity={0.9} />
      <circle cx={P.shoulder[0]} cy={P.shoulder[1]} r={5} fill={PAPER} />
      <circle cx={P.knee[0]} cy={P.knee[1]} r={5} fill={PAPER} />
      <circle cx={P.elbow[0]} cy={P.elbow[1]} r={4} fill={PAPER} />
    </g>
  );
};

const Ground: React.FC<{ x0: number; x1: number; y: number }> = ({ x0, x1, y }) => (
  <g stroke={INK} strokeLinecap="round">
    <line x1={x0} y1={y} x2={x1} y2={y} strokeWidth={5} />
    {Array.from({ length: Math.max(0, Math.floor((x1 - x0) / 20)) }, (_, i) => (
      <line key={i} x1={x0 + 16 + i * 20} y1={y + 5} x2={x0 + 4 + i * 20} y2={y + 18} strokeWidth={2} opacity={0.65} />
    ))}
    <polygon points={`${x0 - 4},${y - 23} ${x0 + 18},${y - 23} ${x0 + 7},${y - 5}`} fill={PAPER} strokeWidth={2.5} strokeLinejoin="round" />
  </g>
);

/** short ink dashes thrown out by an impact */
const Burst: React.FC<{ cx: number; cy: number; t: number; n?: number; r0?: number; len?: number; dur?: number; color?: string; w?: number; seed?: number; arc?: [number, number] }> = ({
  cx,
  cy,
  t,
  n = 9,
  r0 = 20,
  len = 34,
  dur = 9,
  color = INK,
  w = 5,
  seed = 1,
  arc = FULL_ARC,
}) => {
  if (t < 0 || t >= dur) return null;
  const p = t / dur;
  const e = 1 - (1 - p) * (1 - p);
  return (
    <g opacity={1 - p * p}>
      {Array.from({ length: n }, (_, i) => {
        const a = rad(arc[0] + ((arc[1] - arc[0]) * (i + rnd(i, seed) * 0.6)) / n);
        const ra = r0 + e * len * (0.8 + rnd(i, seed + 3) * 0.9);
        const rb = ra + len * (0.5 + rnd(i, seed + 5) * 0.5) * (1 - p * 0.6);
        return <line key={i} x1={cx + Math.cos(a) * ra} y1={cy + Math.sin(a) * ra} x2={cx + Math.cos(a) * rb} y2={cy + Math.sin(a) * rb} stroke={color} strokeWidth={w} strokeLinecap="round" />;
      })}
    </g>
  );
};

const Tear: React.FC<{ start: Pt; floor: number; t: number }> = ({ start, floor, t }) => {
  if (t < 0) return null;
  const c = t % 22;
  const fall = interpolate(c, [0, 15], [0, 1], { ...CLAMP, easing: Easing.in(Easing.quad) });
  const y = lerp(fall, start[1], floor - 16);
  const rip = interpolate(c, [14, 22], [0, 1], CLAMP);
  return (
    <g>
      {c < 16 && (
        <g transform={`translate(${start[0].toFixed(1)} ${y.toFixed(1)}) scale(${(1.25 + (c < 4 ? (4 - c) * 0.12 : 0)).toFixed(2)})`}>
          <path d="M0 -17 C9 -5 12 3 0 11 C-12 3 -9 -5 0 -17 Z" fill={PAPER} stroke={INDIGO} strokeWidth={3.4} strokeLinejoin="round" />
          <path d="M-4 0 Q-4 5 0 6" fill="none" stroke={INDIGO} strokeWidth={2} strokeLinecap="round" />
        </g>
      )}
      {rip > 0 && rip < 1 && <ellipse cx={start[0]} cy={floor - 4} rx={10 + rip * 34} ry={3 + rip * 7} fill="none" stroke={INDIGO} strokeWidth={3} opacity={1 - rip} />}
    </g>
  );
};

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
      filter: `drop-shadow(5px 6px 0 ${SHADE})`,
      zIndex: 32,
    }}
  >
    {children}
  </div>
);

/** rubber stamp: slams down from oversize, double ink line, no glow */
const Seal: React.FC<{ left: number; top: number; lines: string[]; size: number; color: string; rot: number; p: number }> = ({ left, top, lines, size, color, rot, p }) =>
  p <= 0 ? null : (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        zIndex: 36,
        transform: `rotate(${rot}deg) scale(${lerp(Math.min(p, 1.2), 2.2, 1).toFixed(3)})`,
        transformOrigin: '50% 50%',
        border: `${Math.max(5, Math.round(size * 0.09))}px solid ${color}`,
        borderRadius: 8,
        boxShadow: `inset 0 0 0 3px ${PAPER}, inset 0 0 0 6px ${color}`,
        backgroundColor: 'rgba(248, 244, 234, 0.88)',
        padding: `${Math.round(size * 0.2)}px ${Math.round(size * 0.38)}px ${Math.round(size * 0.06)}px`,
        color,
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.06,
        letterSpacing: 1,
        textAlign: 'center',
        whiteSpace: 'nowrap',
      }}
    >
      {lines.map((l, i) => (
        <div key={i}>{l}</div>
      ))}
    </div>
  );

/** red pencil margin note */
const Note: React.FC<{ left: number; top: number; text: string; size: number; rot: number; p: number }> = ({ left, top, text, size, rot, p }) =>
  p <= 0 ? null : (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        zIndex: 30,
        fontFamily: HAND,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1,
        color: SON,
        whiteSpace: 'nowrap',
        transform: `rotate(${rot}deg) scale(${p.toFixed(3)})`,
        transformOrigin: '10% 80%',
      }}
    >
      {text}
    </div>
  );

/** live read-out of the needle, written like a dimension on the drawing */
const Readout: React.FC<{ left: number; top: number; size: number; value: number; kick: number }> = ({ left, top, size, value, kick }) =>
  kick <= 0 ? null : (
    <div style={{ position: 'absolute', left, top, zIndex: 30, transform: `scale(${kick.toFixed(3)})`, transformOrigin: '0% 100%' }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 24, lineHeight: 1, letterSpacing: 3, color: INDIGO, whiteSpace: 'nowrap' }}>GÓC CÚI</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1, color: SON, whiteSpace: 'nowrap' }}>{value}°</div>
      <div style={{ position: 'relative', width: size * 1.55, height: 12, boxSizing: 'border-box', borderLeft: `4px solid ${INK}`, borderRight: `4px solid ${INK}` }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 4, height: 4, backgroundColor: INK }} />
      </div>
    </div>
  );

/** drawing note for the current level: title-block header, the Japanese line inks in when the native voice speaks, the meaning lands when Pô says it */
const WordCard: React.FC<{ lv: number; beat: BeatT; f: number; fps: number; meanAt: number | undefined }> = ({ lv, beat, f, fps, meanAt }) => {
  const info = LEVELS[lv];
  const enter = sp(f, beat.from - 2, fps, 250, 18);
  const jaFrom = absFrame(beat, beat.ja?.from) ?? beat.from + 45;
  const jaTo = absFrame(beat, beat.ja?.to) ?? jaFrom + 24;
  const ink = sp(f, jaFrom, fps, 320, 13);
  const inked = f >= jaFrom;
  const speaking = inked && f < jaTo;
  const mean = sp(f, meanAt, fps, 300, 14);
  const formal = lv >= 3;
  const edge = lv === 4 ? SON : INK;
  const n = info.jp.length;
  const jpSize = n <= 3 ? (formal ? 106 : 124) : n <= 5 ? 110 : n <= 6 ? 100 : 78;
  return (
    <div
      style={{
        position: 'absolute',
        left: CARD.left,
        top: CARD.top,
        width: CARD.width,
        height: CARD.height,
        boxSizing: 'border-box',
        backgroundColor: PAPER,
        border: `5px solid ${edge}`,
        padding: formal ? 9 : 0,
        boxShadow: formal ? `inset 0 0 0 4px ${PAPER}, inset 0 0 0 7px ${edge}, ${HARD}` : HARD,
        transform: `perspective(1100px) rotateX(${((1 - enter) * -78).toFixed(2)}deg)`,
        transformOrigin: '50% 0%',
        zIndex: 34,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ height: 54, flexShrink: 0, boxSizing: 'border-box', display: 'flex', borderBottom: `4px solid ${edge}`, fontFamily: FONT, fontWeight: 900, lineHeight: 1, whiteSpace: 'nowrap' }}>
        <div style={{ width: 146, backgroundColor: lv === 4 ? SON : INDIGO, color: PAPER, fontSize: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 4 }}>CẤP {lv + 1}</div>
        <div style={{ flex: 1, color: INDIGO, fontSize: 26, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 3 }}>{info.who}</div>
        <div style={{ width: 112, borderLeft: `4px solid ${edge}`, color: SON, fontSize: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 4 }}>{info.deg}°</div>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div
          style={{
            fontFamily: JP_SANS,
            fontWeight: 900,
            fontSize: jpSize,
            lineHeight: 1,
            color: inked ? INK : INDIGO,
            opacity: inked ? 1 : 0.3,
            whiteSpace: 'nowrap',
            transform: `scale(${(inked ? lerp(ink, 1.2, 1) : 1).toFixed(3)})`,
          }}
        >
          {info.jp}
        </div>
        <div style={{ width: `${(Math.min(1, ink) * 72).toFixed(1)}%`, height: speaking ? 8 + Math.abs(Math.sin(f * 0.9)) * 5 : 8, backgroundColor: SON, marginTop: 4 }} />
      </div>
      <div
        style={{
          height: 36,
          flexShrink: 0,
          fontFamily: info.kana ? JP_SANS : FONT,
          fontWeight: 700,
          fontSize: info.kana ? 28 : 31,
          lineHeight: '36px',
          letterSpacing: 1.5,
          color: INDIGO,
          textAlign: 'center',
          opacity: inked ? 1 : 0.35,
          whiteSpace: 'nowrap',
        }}
      >
        {info.read}
      </div>
      <div style={{ height: 56, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {mean > 0 ? (
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: info.mean.length > 16 ? 40 : 46, lineHeight: 1, paddingTop: 5, color: SON, whiteSpace: 'nowrap', transform: `scale(${lerp(mean, 1.35, 1).toFixed(3)})` }}>
            {info.mean}
          </div>
        ) : (
          <div style={{ width: '46%', borderBottom: `3px dashed ${INDIGO}`, opacity: 0.4 }} />
        )}
      </div>
    </div>
  );
};

const stationX = (i: number) => RAIL.cap + ((RAIL.width - RAIL.cap) * (i + 0.5)) / 5;

/** five-notch progress scale 0° · 15° · 30° · 45° · 90°; a vermilion rider slides to the current level */
const AngleRail: React.FC<{ level: number; since: number; f: number; fps: number; hide: number; done: boolean }> = ({ level, since, f, fps, hide, done }) => {
  const sx = lerp(sp(f, since, fps, 260, 17), stationX(Math.max(0, level - 1)), stationX(level));
  const scaleW = RAIL.width - RAIL.cap - 8;
  if (hide >= 1) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: RAIL.left,
        top: RAIL.top,
        width: RAIL.width,
        height: RAIL.height,
        boxSizing: 'border-box',
        border: `4px solid ${INK}`,
        backgroundColor: WOOD,
        boxShadow: HARD,
        transform: `translateY(${(-hide * 130).toFixed(1)}px)`,
        zIndex: 40,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: RAIL.cap - 4,
          height: '100%',
          boxSizing: 'border-box',
          backgroundColor: INDIGO,
          borderRight: `4px solid ${INK}`,
          color: PAPER,
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: done ? 24 : 27,
          lineHeight: 1,
          paddingTop: 4,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          whiteSpace: 'nowrap',
        }}
      >
        {done ? 'ĐỦ 5 CẤP' : `CẤP ${level + 1}/5`}
      </div>
      <svg width={scaleW} height={12} viewBox={`0 0 ${scaleW} 12`} style={{ position: 'absolute', left: RAIL.cap - 4, bottom: 0 }}>
        {Array.from({ length: 51 }, (_, i) => (
          <line key={i} x1={(i * scaleW) / 50} y1={12} x2={(i * scaleW) / 50} y2={i % 5 === 0 ? 0 : 6} stroke={INK} strokeWidth={i % 5 === 0 ? 2.4 : 1.4} />
        ))}
      </svg>
      {!done && <div style={{ position: 'absolute', left: sx - 4 - 46, top: 3, width: 92, height: 42, boxSizing: 'border-box', backgroundColor: SON, border: `3px solid ${INK}`, borderRadius: 6 }} />}
      {MARKS.map((a, i) => {
        const cur = !done && Math.abs(stationX(i) - sx) < 30;
        const past = done || i < level;
        return (
          <div
            key={a}
            style={{
              position: 'absolute',
              left: stationX(i) - 4 - 50,
              top: 3,
              width: 100,
              height: 42,
              boxSizing: 'border-box',
              paddingTop: 4,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 32,
              lineHeight: 1,
              color: cur ? PAPER : INK,
              opacity: cur || past ? 1 : 0.42,
            }}
          >
            {a}°
          </div>
        );
      })}
    </div>
  );
};

/** TV-size spoken caption in y 1365..1535: one phrase at a time, every word lands on its mark */
const SubCaption: React.FC<{ beat: BeatT; f: number; fps: number }> = ({ beat, f, fps }) => {
  const local = f - beat.from;
  const full = textOf(beat);
  const chunks = beat.say.chunks ?? [[0, full.length, 0] as [number, number, number]];
  const [k0, k1] = chunks.filter((c) => c[2] <= local).at(-1) ?? chunks[0];
  const now = beat.say.marks.filter(([mf]) => mf <= local).at(-1)?.[1] ?? 1;
  const ends = [...full.matchAll(k1 - k0 > 30 ? /[.?!…,]\s/g : /[.?!…]\s/g)].map((m) => (m.index ?? 0) + 2);
  const c0 = Math.max(k0, ...ends.filter((e) => e < now), 0);
  const c1 = Math.min(k1, ...ends.filter((e) => e >= now && e > c0));
  const words = [...full.matchAll(/\S+/g)].filter((m) => (m.index ?? 0) >= c0 && (m.index ?? 0) < c1);
  if (!words.length) return null;

  const weight = [...full.slice(c0, c1).trim()].reduce((s, ch) => s + (/[\u3040-\u30ff\u4e00-\u9fff]/.test(ch) ? 2 : 1), 0);
  const size = weight <= 20 ? 66 : weight <= 32 ? 58 : weight <= 46 ? 52 : 46;
  const segAt = (pos: number) => {
    let cur = 0;
    for (const s of beat.say.segs) if (pos < (cur += s.t.length)) return s;
    return undefined;
  };
  return (
    <div style={{ position: 'absolute', left: 52, top: 1365, width: 888, height: 170, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, pointerEvents: 'none' }}>
      <div
        style={{
          boxSizing: 'border-box',
          maxWidth: 888,
          backgroundColor: PAPER,
          border: `4px solid ${INK}`,
          borderLeft: `14px solid ${SON}`,
          boxShadow: HARD,
          padding: '8px 22px 4px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          columnGap: Math.ceil(size * 0.36),
          rowGap: 0,
          whiteSpace: 'pre-wrap',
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
                whiteSpace: 'pre-wrap',
                fontFamily: seg?.jp ? JP_SANS : FONT,
                fontWeight: 900,
                fontSize: size,
                lineHeight: 1.16,
                color: seg?.hl ? SON : seg?.jp ? INDIGO : INK,
                borderBottom: seg?.jp ? `6px solid ${SON}` : undefined,
                opacity: spoken ? 1 : 0.3,
                transform: `scale(${(spoken ? lerp(sp(f, when, fps, 380, 15), 1.16, 1) : 1).toFixed(3)})`,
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

/** cover lines as an architect's title block: complete at frame 0, every word kicks when Pô says it */
const TitleBlock: React.FC<{ beat: BeatT; lines: CoverLine[]; f: number; fps: number }> = ({ beat, lines, f, fps }) => {
  const toks = [...textOf(beat).matchAll(/\S+/g)];
  const used = new Set<number>();
  const spoken = lines.map((l) =>
    l.t.split(' ').map((w) => {
      const want = norm(w) === '5' ? 'năm' : norm(w);
      const i = toks.findIndex((t, k) => !used.has(k) && norm(t[0]) === want);
      if (i < 0) return undefined;
      used.add(i);
      const mark = beat.say.marks.find(([, ce]) => ce > (toks[i].index ?? 0));
      return mark ? beat.from + mark[0] : undefined;
    }),
  );
  const out = interpolate(f, [beat.to - 6, beat.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.quad) });
  return (
    <div
      style={{
        position: 'absolute',
        left: 52,
        top: 115,
        width: 888,
        height: 240,
        boxSizing: 'border-box',
        backgroundColor: PAPER,
        border: `5px solid ${INK}`,
        boxShadow: HARD,
        display: 'flex',
        flexDirection: 'column',
        transform: `translateY(${(-out * 330).toFixed(1)}px)`,
        zIndex: 30,
      }}
    >
      <div style={{ height: 44, flexShrink: 0, boxSizing: 'border-box', display: 'flex', borderBottom: `4px solid ${INK}`, fontFamily: FONT, fontWeight: 800, fontSize: 23, lineHeight: 1, letterSpacing: 1.5, whiteSpace: 'nowrap' }}>
        <div style={{ backgroundColor: INDIGO, color: PAPER, padding: '3px 18px 0', display: 'flex', alignItems: 'center' }}>BẢN VẼ KỸ THUẬT</div>
        <div style={{ flex: 1, color: INDIGO, padding: '3px 18px 0', display: 'flex', alignItems: 'center', borderRight: `4px solid ${INK}` }}>HẠNG MỤC: GÓC CÚI ĐẦU</div>
        <div style={{ color: SON, fontWeight: 900, padding: '3px 20px 0', display: 'flex', alignItems: 'center' }}>0° – 90°</div>
      </div>
      {lines.map((l, i) => {
        const size = Math.min(l.accent ? 76 : 62, Math.floor(820 / (l.t.length * (l.accent ? 0.5 : 0.52))));
        return (
          <div
            key={i}
            style={{
              flex: l.accent ? 1.28 : 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: size * 0.26,
              backgroundColor: l.accent ? SON : PAPER,
              color: l.accent ? PAPER : INDIGO,
              borderTop: i ? `4px solid ${INK}` : undefined,
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: size,
              lineHeight: 1,
              paddingTop: size * 0.1,
              whiteSpace: 'nowrap',
            }}
          >
            {l.t.split(' ').map((w, j) => {
              const when = spoken[i][j];
              const p = when === undefined || f < when ? 1 : sp(f, when, fps, 340, 11);
              return (
                <span key={j} style={{ display: 'inline-block', transform: `scale(${lerp(p, 1.24, 1).toFixed(3)}) rotate(${lerp(p, j % 2 ? 4 : -4, 0).toFixed(2)}deg)` }}>
                  {w}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

/** level 3: a small plan drawn wrong, struck out in red pencil */
const MistakeSheet: React.FC<{ t: number; p: number }> = ({ t, p }) => {
  if (p <= 0) return null;
  const d1 = interpolate(t, [4, 9], [0, 1], CLAMP);
  const d2 = interpolate(t, [9, 14], [0, 1], CLAMP);
  return (
    <div
      style={{
        position: 'absolute',
        left: 652,
        top: 1190,
        width: 150,
        height: 136,
        boxSizing: 'border-box',
        backgroundColor: PAPER,
        border: `4px solid ${INK}`,
        boxShadow: HARD,
        transform: `rotate(-4deg) scale(${p.toFixed(3)})`,
        transformOrigin: '50% 100%',
        zIndex: 30,
      }}
    >
      <svg width={142} height={128} viewBox="0 0 142 128">
        <rect x={16} y={14} width={110} height={70} fill="none" stroke={INDIGO} strokeWidth={3} />
        <path d="M16 50 L70 50 L92 84" fill="none" stroke={INDIGO} strokeWidth={3} />
        <line x1={16} y1={102} x2={126} y2={102} stroke={INDIGO} strokeWidth={3} strokeDasharray="8 6" />
        <line x1={16} y1={116} x2={90} y2={116} stroke={INDIGO} strokeWidth={3} strokeDasharray="8 6" />
        {d1 > 0 && <line x1={20} y1={12} x2={20 + 102 * d1} y2={12 + 104 * d1} stroke={SON} strokeWidth={10} strokeLinecap="round" />}
        {d2 > 0 && <line x1={122} y1={12} x2={122 - 102 * d2} y2={12 + 104 * d2} stroke={SON} strokeWidth={10} strokeLinecap="round" />}
      </svg>
    </div>
  );
};

/** level 4: detail call-out of the boss, slammed onto the sheet */
const BossCallout: React.FC<{ p: number }> = ({ p }) => {
  if (p <= 0) return null;
  const s = lerp(Math.min(p, 1.2), 1.7, 1).toFixed(3);
  return (
    <>
      <div style={{ position: 'absolute', left: 644, top: 1190, width: 144, height: 144, transform: `scale(${s})`, zIndex: 30 }}>
        <svg width={144} height={144} viewBox="0 0 144 144">
          <defs>
            <clipPath id="hn07-boss">
              <circle cx={72} cy={72} r={64} />
            </clipPath>
          </defs>
          <circle cx={72} cy={72} r={68} fill={PAPER} stroke={INK} strokeWidth={5} />
          <g clipPath="url(#hn07-boss)">
            <path d="M14 140 Q20 92 50 86 L94 86 Q124 92 130 140 Z" fill={INDIGO} />
            <circle cx={72} cy={56} r={27} fill={INDIGO} />
            <polygon points="72,88 62,99 72,132 82,99" fill={SON} />
            <polyline points="55,86 72,101 89,86" fill="none" stroke={PAPER} strokeWidth={4} strokeLinejoin="round" />
            <line x1={54} y1={45} x2={68} y2={53} stroke={PAPER} strokeWidth={5} strokeLinecap="round" />
            <line x1={90} y1={45} x2={76} y2={53} stroke={PAPER} strokeWidth={5} strokeLinecap="round" />
            <circle cx={61} cy={60} r={3.2} fill={PAPER} />
            <circle cx={83} cy={60} r={3.2} fill={PAPER} />
            <path d="M62 73 Q72 66 82 73" fill="none" stroke={PAPER} strokeWidth={3.5} strokeLinecap="round" />
          </g>
          <circle cx={72} cy={72} r={59} fill="none" stroke={INK} strokeWidth={1.5} strokeDasharray="4 5" />
        </svg>
      </div>
      <div style={{ position: 'absolute', left: 802, top: 1200, zIndex: 30, fontFamily: FONT, fontWeight: 900, lineHeight: 1, whiteSpace: 'nowrap', transform: `scale(${s})`, transformOrigin: '0% 50%' }}>
        <div style={{ fontSize: 60, color: INK }}>SẾP</div>
        <div style={{ fontSize: 28, color: SON, marginTop: 8 }}>VIỆC LỚN</div>
      </div>
    </>
  );
};

/** the cover and the whole hook as a pure function of the frame, so the outro can sweep back to exactly frame 0 */
const HookScene: React.FC<{ tl: TL; f: number; fps: number; jx?: number; jy?: number }> = ({ tl, f, fps, jx = 0, jy = 0 }) => {
  const scene = tl.scenes[0];
  const beat = scene.beats[0];
  const K = keysOf(tl);
  const lines: CoverLine[] = scene.props?.lines ?? COVER;
  const cam = interpolate(f, [scene.from, scene.to], [1, CAM_END], { ...CLAMP, easing: Easing.out(Easing.quad) });
  const toang = saidAt(beat, 'toang') ?? K.wrong + 18;
  const { theta, lit, jerks, nods } = hookAngle(f, fps, K, toang);
  const lift = 1 - sp(f, K.drop, fps, 320, 15);
  const { px, py, R } = HOOK_GEO;
  const end = polar(px, py, R, 90);
  const hop = hopOf(f, K.wrong, 10, 26) + hopOf(f, K.sweep, 12, 46) + nods.reduce((n, at) => n + hopOf(f, at, 8, 16), 0);
  const tilt = f >= K.sweep ? Math.sin((f - K.sweep) * 0.9) * 7 * Math.exp(-(f - K.sweep) / 9) : 0;
  // extra table-camera life for the first two seconds: zero at the cover frame, back to zero before the body takes over
  const t = f - scene.from;
  const push =
    interpolate(t, [0, 36], [0, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) }) *
    (1 - interpolate(f, [scene.to - 34, scene.to - 2], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.quad) }));
  const tsq = interpolate(t, [0, 60], [-170, 1250], { ...CLAMP, easing: Easing.inOut(Easing.sin) });
  return (
    <AbsoluteFill>
      <Table cam={cam + 0.1 * push} dy={-36 * push} rot={0.8 * Math.sin(t * 0.2) * push} />
      <AbsoluteFill style={{ transform: `translate(${jx.toFixed(1)}px, ${jy.toFixed(1)}px)` }}>
        {t > 0 && t < 60 && <TSquare x={tsq} />}
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${(cam / CAM_END).toFixed(4)})`, transformOrigin: `${CAM_ORIGIN.x}px ${CAM_ORIGIN.y}px` }}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={SVG_FULL}>
            <g transform={`translate(0 ${(-lift * 28).toFixed(1)}) rotate(${(-lift * 2.5).toFixed(2)} ${px} ${py})`}>
              <ProtractorBase geo={HOOK_GEO} angle={theta} lit={lit} uid="hook" lift={lift} heat={sp(f, K.sweep, fps, 300, 16)} />
              <Needle geo={HOOK_GEO} angle={theta} />
            </g>
            {jerks.flatMap(([at, a0, a1], i) =>
              [0, 1].map((k) => <MeasureArc key={`${i}-${k}`} geo={HOOK_GEO} t={f - at - k * 2} a0={a0} a1={a1} r={R + 98 + k * 34} color={(i + k) % 2 ? INDIGO : SON} />),
            )}
            <Burst cx={px} cy={py} t={f - K.drop - 3} n={10} r0={52} len={40} dur={9} seed={2} />
            <Burst cx={px} cy={py - R} t={f - K.drop - 3} n={7} r0={36} len={30} dur={9} seed={4} arc={[180, 360]} />
            <Burst cx={end[0]} cy={end[1]} t={f - K.drop - 3} n={7} r0={36} len={30} dur={9} seed={6} arc={[-90, 90]} />
            <Burst cx={end[0] - 30} cy={end[1]} t={f - K.sweep - 2} n={11} r0={30} len={54} dur={11} color={SON} w={7} seed={8} />
          </svg>
          <PoBox left={PO_HOOK.left} top={PO_HOOK.top} size={PO_HOOK.size} dx={Math.sin(f * 2.3) * 3.5} dy={Math.cos(f * 2.9) * 3 - hop} rot={tilt}>
            <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
          </PoBox>
        </div>
        <TitleBlock beat={beat} lines={lines} f={f} fps={fps} />
        <Seal left={250} top={388} lines={['TOANG!']} size={90} color={SON} rot={-6} p={sp(f, toang, fps, 420, 13)} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** levels 1–5 on one persistent protractor: card on top, mannequin on the pivot, Pô beside it */
const LevelPhase: React.FC<PhaseProps> = ({ tl, f, fps, beat, K, jx, jy }) => {
  const lv = LV[beat.id] ?? 0;
  const bodyFrom = tl.scenes[1]?.from ?? K.a1;
  const morph = sp(f, bodyFrom - 1, fps, 210, 21);
  const theta = bowAngle(f, fps, K);
  const tc = Math.max(0, Math.min(90, theta));
  const k5 = Math.min(1.03, sp(f, K.a5, fps, 300, 15));
  const k5c = Math.min(1, k5);
  const winding = lv === 4 && f < K.a5 ? interpolate(f, [K.wind, K.a5], [0, 1], CLAMP) : 0;
  const geo: Geo = {
    px: lerp(morph, HOOK_GEO.px, BODY_GEO.px) + Math.sin(f * 2.9) * 3.5 * winding,
    py: lerp(morph, HOOK_GEO.py, BODY_GEO.py) + k5 * (LEG - KNEEL_HIP),
    R: lerp(morph, HOOK_GEO.R, BODY_GEO.R),
  };
  const angleAt = [K.a1 + 7, K.a2, K.a3, K.a4, K.a5][lv];
  const lit = MARKS.map((_, i) => (i < lv ? 1 : i === lv ? sp(f, angleAt, fps, 380, 12) : 0));
  const ghosts = MARKS.filter((_, i) => i > 0 && i < lv);

  const wave = lv === 0 ? sp(f, K.hand, fps, 260, 12) : 0;
  const swing = Math.sin((f - K.hand) * 0.6);
  const jolt = lv === 1 && f >= K.bump ? -16 * Math.exp(-(f - K.bump) / 5) * Math.cos((f - K.bump) * 0.9) : 0;
  const P = pose(HX, GY, tc, k5, wave, swing);
  const eye: Pt = [P.head[0] + Math.cos(rad(P.ta)) * 30, P.head[1] + Math.sin(rad(P.ta)) * 30 + 6];
  const tipOut = polar(geo.px, geo.py, geo.R + 30, theta);
  const end = polar(geo.px, geo.py, geo.R, 90);

  const meanAt = lv === 4 ? K.a5 : hlAt(beat) ?? angleAt;
  const noBowAt = saidAt(beat, 'không cần') ?? beat.to - 34;
  const sorryAt = hlAt(beat) ?? K.dbl - 10;
  const kick = (f >= angleAt ? 1 + 0.28 * Math.exp(-(f - angleAt) / 4) : 1) * Math.min(1, sp(f, bodyFrom + 8, fps, 300, 16));

  const talking = f < beat.from + beat.say.doneAt ? Math.abs(Math.sin(f * 0.32)) * 5 : 0;
  const quake = f >= K.a5 ? Math.exp(-(f - K.a5) / 14) : 0;
  const poRot = lv === 4 ? -11 * k5c + Math.sin(f * 0.8) * 3 * quake : 0;
  const poDx = lv === 4 ? Math.sin(f * 3.1) * 4 * winding : 0;
  const poHop = hopOf(f, angleAt, 12, lv === 4 ? 52 : 26) + (lv === 3 ? hopOf(f, K.boss, 10, 22) : 0);

  return (
    <AbsoluteFill>
      <Table cam={CAM_END} />
      <AbsoluteFill style={{ transform: `translate(${jx.toFixed(1)}px, ${jy.toFixed(1)}px)` }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={SVG_FULL}>
          {morph > 0.6 && <Ground x0={HX - 62} x1={HX + lerp(k5c, 120, 350)} y={GY} />}
          <ProtractorBase geo={geo} angle={theta} lit={lit} ghosts={ghosts} uid="body" heat={lv >= 3 ? sp(f, lv === 3 ? K.a4 : bodyFrom, fps, 240, 16) : 0} />
          <Figure P={P} hx={HX} gy={GY} grow={sp(f, bodyFrom + 5, fps, 260, 16)} dx={jolt} />
          <Needle geo={geo} angle={theta} />
          {lv === 0 && wave > 0.4 && (
            <g fill="none" stroke={SON} strokeLinecap="round">
              <path d={`M${(P.hand[0] + 22).toFixed(1)} ${(P.hand[1] - 18).toFixed(1)} q14 18 0 36`} strokeWidth={4.5} opacity={0.55 + 0.45 * swing} />
              <path d={`M${(P.hand[0] + 38).toFixed(1)} ${(P.hand[1] - 28).toFixed(1)} q20 28 0 56`} strokeWidth={4.5} opacity={0.55 - 0.45 * swing} />
              <path d="M654 856 Q668 808 634 780" strokeWidth={3.5} />
              <polygon points="628,772 650,778 636,796" fill={SON} stroke="none" />
            </g>
          )}
          {lv === 1 && <Burst cx={HX - 44} cy={GY - LEG - 160} t={f - K.bump} n={8} r0={14} len={30} dur={10} color={SON} seed={11} />}
          {lv === 2 && <Tear start={eye} floor={geo.py - armOf(geo.R) / 2} t={f - K.tear} />}
          {lv === 3 && <Burst cx={P.head[0]} cy={P.head[1]} t={f - K.a4 - 3} n={9} r0={48} len={26} dur={10} seed={13} arc={[-150, 30]} />}
          {lv === 4 && winding > 0 && <Burst cx={tipOut[0]} cy={tipOut[1]} t={(f - K.wind) % 7} n={5} r0={6} len={16 + winding * 16} dur={7} color={SON} w={4} seed={Math.floor((f - K.wind) / 7)} />}
          {lv === 4 && (
            <>
              <Burst cx={end[0] - 14} cy={end[1]} t={f - K.a5 - 2} n={12} r0={24} len={56} dur={12} color={SON} w={7} seed={17} />
              <Burst cx={HX + 240} cy={GY - 4} t={f - K.a5 - 4} n={9} r0={50} len={34} dur={11} seed={19} arc={[190, 350]} />
            </>
          )}
        </svg>

        <Readout left={lerp(k5c, 646, 70)} top={lerp(k5c, 1030, 548)} size={lerp(k5c, 104, 150)} value={Math.round(tc)} kick={kick} />

        {lv === 0 && (
          <>
            <Note left={596} top={858} text="giơ tay!" size={42} rot={-5} p={sp(f, K.hand + 3, fps, 300, 13)} />
            <Seal left={646} top={1204} lines={['KHÔNG CẦN', 'CÚI']} size={40} color={INDIGO} rot={-4} p={sp(f, noBowAt, fps, 400, 13)} />
          </>
        )}
        {lv === 1 && (
          <>
            <Note left={318} top={770} text="va nhẹ!" size={42} rot={-7} p={sp(f, K.bump + 2, fps, 300, 13)} />
            <Seal left={648} top={1186} lines={['XIN LỖI']} size={42} color={SON} rot={-5} p={sp(f, sorryAt, fps, 400, 13)} />
            <Seal left={700} top={1262} lines={['CẢM ƠN']} size={42} color={INDIGO} rot={4} p={sp(f, K.dbl, fps, 400, 13)} />
          </>
        )}
        {lv === 2 && (
          <>
            <MistakeSheet t={f - K.mistake} p={sp(f, K.mistake + 1, fps, 300, 15)} />
            <Note left={806} top={1236} text="làm sai!" size={32} rot={6} p={sp(f, K.mistake + 12, fps, 300, 13)} />
          </>
        )}
        {lv === 3 && (
          <>
            <BossCallout p={sp(f, K.boss, fps, 400, 14)} />
            <Seal left={758} top={538} lines={['CÔNG SỞ', 'CHUẨN']} size={32} color={SON} rot={-7} p={sp(f, K.seal, fps, 420, 13)} />
          </>
        )}
        {lv === 4 && <Seal left={372} top={574} lines={['NGOÀI ĐỜI', 'CỰC HIẾM DÙNG!']} size={50} color={SON} rot={-4} p={sp(f, K.rare, fps, 420, 13)} />}

        <PoBox
          left={lerp(morph, PO_HOOK.left, PO_BODY.left)}
          top={lerp(morph, PO_HOOK.top, PO_BODY.top)}
          size={lerp(morph, PO_HOOK.size, PO_BODY.size)}
          dx={poDx}
          dy={-talking - poHop}
          rot={poRot}
        >
          <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
        </PoBox>

        <WordCard lv={lv} beat={beat} f={f} fps={fps} meanAt={meanAt} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const rowTop = (i: number) => 66 + i * ROW_H;

/** save-worthy board: one mannequin fanned through all five bows, a leader line from each head to its phrase */
const SummarySheet: React.FC<{ f: number; fps: number; start: number }> = ({ f, fps, start }) => {
  const lay = sp(f, start - 2, fps, 230, 20);
  const rowP = LEVELS.map((_, i) => sp(f, start + 5 + i * 4, fps, 300, 16));
  const fanA = LEVELS.reduce((acc, l, i) => acc + (l.deg - (i ? LEVELS[i - 1].deg : 0)) * Math.min(1, rowP[i]), 0);
  const geo: Geo = { px: FAN.px, py: FAN.py, R: FAN.arc };
  const inner: Geo = { px: FAN.px, py: FAN.py, R: FAN.torso + 14 };
  return (
    <div
      style={{
        position: 'absolute',
        left: 52,
        top: 200,
        width: 888,
        height: 616,
        boxSizing: 'border-box',
        backgroundColor: PAPER,
        border: `5px solid ${INK}`,
        boxShadow: HARD,
        transform: `translateY(${((1 - lay) * -840).toFixed(1)}px)`,
        zIndex: 20,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          right: 0,
          height: 56,
          boxSizing: 'border-box',
          backgroundColor: INDIGO,
          borderBottom: `4px solid ${INK}`,
          padding: '0 10px 0 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontFamily: FONT,
          fontWeight: 900,
          lineHeight: 1,
          whiteSpace: 'nowrap',
        }}
      >
        <div style={{ color: PAPER, fontSize: 30, letterSpacing: 1, paddingTop: 4 }}>BẢNG TỔNG HỢP · 5 CẤP XIN LỖI</div>
        <div style={{ backgroundColor: SON, color: PAPER, border: `3px solid ${INK}`, fontSize: 24, letterSpacing: 1, padding: '7px 14px 3px' }}>LƯU TRỌN BỘ</div>
      </div>

      <div style={{ position: 'absolute', left: 18, top: 78, fontFamily: FONT, fontWeight: 900, lineHeight: 1, whiteSpace: 'nowrap' }}>
        <div style={{ fontSize: 24, letterSpacing: 2, color: INDIGO }}>GÓC CÚI ĐẦU</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8, fontSize: 44, color: SON }}>
          0°
          <svg width={58} height={22} viewBox="0 0 58 22" style={{ marginBottom: 6 }}>
            <line x1={2} y1={11} x2={44} y2={11} stroke={INK} strokeWidth={4} strokeLinecap="round" />
            <polygon points="40,2 56,11 40,20" fill={INK} />
          </svg>
          90°
        </div>
      </div>

      <svg width={878} height={606} viewBox="0 0 878 606" style={SVG_FULL}>
        <g stroke={INK} strokeLinecap="round">
          <line x1={FAN.px - 48} y1={FAN.ground} x2={FAN.px + 168} y2={FAN.ground} strokeWidth={4} />
          {Array.from({ length: 10 }, (_, i) => (
            <line key={i} x1={FAN.px - 34 + i * 20} y1={FAN.ground + 4} x2={FAN.px - 44 + i * 20} y2={FAN.ground + 13} strokeWidth={1.8} opacity={0.65} />
          ))}
        </g>
        {fanA > 0.5 && (
          <>
            <path d={wedge(inner, inner.R, 0, fanA)} fill={SON} opacity={0.17} />
            <path d={arcPath(inner, inner.R, 0, fanA)} fill="none" stroke={SON} strokeWidth={4} strokeLinecap="round" />
          </>
        )}
        <path d={arcPath(geo, FAN.arc, 0, 90)} fill="none" stroke={INK} strokeWidth={2.6} />
        {Array.from({ length: 19 }, (_, i) => {
          const d = i * 5;
          const key = MARKS.includes(d);
          const t0 = polar(FAN.px, FAN.py, FAN.arc, d);
          const t1 = polar(FAN.px, FAN.py, FAN.arc - (key ? 17 : 8), d);
          return <line key={d} x1={t0[0]} y1={t0[1]} x2={t1[0]} y2={t1[1]} stroke={key ? SON : INK} strokeWidth={key ? 4 : 1.6} />;
        })}
        <g stroke={INDIGO} strokeLinecap="round">
          <line x1={FAN.px} y1={FAN.py} x2={FAN.px + 4} y2={FAN.ground - 9} strokeWidth={16} />
          <line x1={FAN.px + 4} y1={FAN.ground - 8} x2={FAN.px + 30} y2={FAN.ground - 7} strokeWidth={11} />
        </g>
        {LEVELS.map((l, i) => {
          if (rowP[i] <= 0) return null;
          const tone = 0.42 + i * 0.145;
          const s = polar(FAN.px, FAN.py, FAN.torso, l.deg);
          const h = polar(FAN.px, FAN.py, FAN.head, l.deg);
          const lead = polar(FAN.px, FAN.py, FAN.head + 20, l.deg);
          const y = rowTop(i) + 50;
          return (
            <g key={l.deg}>
              <line x1={FAN.px} y1={FAN.py} x2={s[0]} y2={s[1]} stroke={INDIGO} strokeOpacity={tone} strokeWidth={19} strokeLinecap="round" />
              <circle cx={h[0]} cy={h[1]} r={17} fill={INDIGO} fillOpacity={tone} stroke={PAPER} strokeWidth={2.5} />
              <line x1={lead[0]} y1={lead[1]} x2={288} y2={y} stroke={INK} strokeWidth={2.2} />
              <circle cx={288} cy={y} r={5} fill={SON} />
            </g>
          );
        })}
        <circle cx={FAN.px} cy={FAN.py} r={10} fill={BRASS} stroke={INK} strokeWidth={3} />
      </svg>

      {LEVELS.map((l, i) => (
        <div
          key={l.deg}
          style={{
            position: 'absolute',
            left: 296,
            top: rowTop(i),
            width: 574,
            height: ROW_H - 8,
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            borderBottom: i < LEVELS.length - 1 ? '2px dashed rgba(30, 67, 110, 0.4)' : undefined,
            transform: `translateX(${((1 - Math.min(1.04, rowP[i])) * 90).toFixed(1)}px)`,
            visibility: rowP[i] > 0 ? 'visible' : 'hidden',
          }}
        >
          <div
            style={{
              width: 104,
              height: 64,
              flexShrink: 0,
              boxSizing: 'border-box',
              backgroundColor: SON,
              border: `3px solid ${INK}`,
              color: PAPER,
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 40,
              lineHeight: 1,
              paddingTop: 5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {l.deg}°
          </div>
          <div>
            <div style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: l.jp.length >= 8 ? 50 : 56, lineHeight: 1.12, color: INK, whiteSpace: 'nowrap' }}>{l.jp}</div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 23, lineHeight: 1.2, color: INDIGO, whiteSpace: 'nowrap' }}>
              {l.read} · {l.short}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

/** the comment question as a revision strip; five numbered boxes take turns lighting up */
const AskStrip: React.FC<{ f: number; fps: number; start: number; popAt: number }> = ({ f, fps, start, popAt }) => {
  const p = sp(f, start + 8, fps, 260, 18);
  const turn = f >= popAt + 16 ? Math.floor((f - popAt - 16) / 9) % 5 : -1;
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 52,
        top: 832,
        width: 888,
        height: 112,
        boxSizing: 'border-box',
        backgroundColor: PAPER,
        border: `5px solid ${INK}`,
        borderLeft: `16px solid ${INDIGO}`,
        boxShadow: HARD,
        padding: '0 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        transform: `translateX(${((1 - p) * 1000).toFixed(1)}px)`,
        zIndex: 21,
      }}
    >
      <div style={{ fontFamily: FONT, fontWeight: 900, lineHeight: 1.12, whiteSpace: 'nowrap', paddingTop: 4 }}>
        <div style={{ fontSize: 26, letterSpacing: 1.5, color: SON }}>BÌNH LUẬN CHO TỚ BIẾT</div>
        <div style={{ fontSize: 34, color: INK }}>CẬU HAY DÙNG CẤP MẤY?</div>
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        {[1, 2, 3, 4, 5].map((n, i) => {
          const hot = turn === i;
          return (
            <div
              key={n}
              style={{
                width: 56,
                height: 66,
                boxSizing: 'border-box',
                border: `4px solid ${INK}`,
                backgroundColor: hot ? SON : PAPER,
                color: hot ? PAPER : INDIGO,
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 42,
                lineHeight: 1,
                paddingTop: 5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${sp(f, popAt + i * 3, fps, 340, 12).toFixed(3)}) rotate(${hot ? -4 : 0}deg)`,
              }}
            >
              {n}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** langoo.org as the drawing's title block: fully inked from the start, underlined in red at the ping */
const LangooBlock: React.FC<{ url: string; f: number; fps: number; start: number; pingAt: number }> = ({ url, f, fps, start, pingAt }) => {
  const p = sp(f, start + 11, fps, 260, 18);
  const ping = sp(f, pingAt, fps, 320, 10);
  const on = f >= pingAt;
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 430,
        top: 966,
        width: 510,
        height: 204,
        boxSizing: 'border-box',
        backgroundColor: PAPER,
        border: `5px solid ${INK}`,
        boxShadow: on ? `9px 10px 0 ${SON}` : HARD,
        transform: `translateX(${((1 - p) * 700).toFixed(1)}px) scale(${(on ? lerp(ping, 1.1, 1) : 1).toFixed(3)})`,
        transformOrigin: '50% 50%',
        zIndex: 22,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          height: 46,
          flexShrink: 0,
          boxSizing: 'border-box',
          backgroundColor: INDIGO,
          borderBottom: `4px solid ${INK}`,
          color: PAPER,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 25,
          lineHeight: 1,
          letterSpacing: 1.2,
          paddingTop: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          whiteSpace: 'nowrap',
        }}
      >
        LƯU TRỌN BỘ 5 CẤP · MIỄN PHÍ
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 86, lineHeight: 1, paddingTop: 8, color: INK, whiteSpace: 'nowrap' }}>{url}</div>
        <div style={{ width: `${(Math.min(1, ping) * 84).toFixed(1)}%`, height: 8, backgroundColor: SON, marginTop: 2 }} />
      </div>
    </div>
  );
};

const TeaserStrip: React.FC<{ text: string; f: number; fps: number; start: number }> = ({ text, f, fps, start }) => {
  const p = sp(f, start + 14, fps, 260, 18);
  const [head, body] = splitTeaser(text);
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 430,
        top: 1186,
        width: 510,
        height: 132,
        boxSizing: 'border-box',
        backgroundColor: INDIGO,
        border: `5px solid ${INK}`,
        boxShadow: HARD,
        padding: '10px 16px 6px',
        transform: `translateX(${((1 - p) * 700).toFixed(1)}px)`,
        zIndex: 22,
      }}
    >
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, backgroundColor: BRASS, color: INK, fontFamily: FONT, fontWeight: 900, fontSize: 24, lineHeight: 1, letterSpacing: 1.5, padding: '6px 12px 2px', whiteSpace: 'nowrap' }}>
        {head}
        <svg width={14} height={16} viewBox="0 0 14 16" style={{ marginBottom: 4 }}>
          <polygon points="0,0 14,8 0,16" fill={INK} />
        </svg>
      </div>
      <div style={{ marginTop: 6, color: PAPER, fontFamily: FONT, fontWeight: 800, fontSize: 29, lineHeight: 1.14 }}>{body}</div>
    </div>
  );
};

const OutroPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat, K, jx, jy }) => {
  const start = scene.from;
  const teaser: string = scene.props?.teaser ?? TEASER;
  const enter = sp(f, start + 6, fps, 240, 18);
  const talking = f < beat.from + beat.say.doneAt ? Math.abs(Math.sin(f * 0.32)) * 5 : 0;
  const hop = hopOf(f, K.fan, 10, 24) + hopOf(f, K.ping, 12, 30);
  return (
    <AbsoluteFill>
      <Table cam={CAM_END} />
      <AbsoluteFill style={{ transform: `translate(${jx.toFixed(1)}px, ${jy.toFixed(1)}px)` }}>
        <SummarySheet f={f} fps={fps} start={start} />
        <AskStrip f={f} fps={fps} start={start} popAt={K.fan} />
        <LangooBlock url={tl.url} f={f} fps={fps} start={start} pingAt={K.ping} />
        <TeaserStrip text={teaser} f={f} fps={fps} start={start} />
        <PoBox left={PO_OUTRO.left} top={PO_OUTRO.top} size={PO_OUTRO.size} dx={(1 - enter) * -440} dy={-talking - hop}>
          <PoSprite tl={tl} mood={beat.po} k={f} style={FILL} />
        </PoBox>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** wooden straightedge that carries the loop wipe: hard edge, no dissolve */
const WipeRuler: React.FC<{ xt: number; xb: number }> = ({ xt, xb }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ ...SVG_FULL, zIndex: 90 }}>
    <polygon points={`${xt + 10},-40 ${xt + BAR + 10},-40 ${xb + BAR + 10},1960 ${xb + 10},1960`} fill={SHADE} />
    <polygon points={`${xt},-40 ${xt + BAR},-40 ${xb + BAR},1960 ${xb},1960`} fill={WOOD} stroke={INK} strokeWidth={5} />
    {Array.from({ length: 51 }, (_, i) => {
      const x = lerp(i / 50, xt, xb) + BAR;
      const y = lerp(i / 50, -40, 1960);
      return <line key={i} x1={x} y1={y} x2={x - (i % 5 === 0 ? 30 : 16)} y2={y} stroke={INK} strokeWidth={i % 5 === 0 ? 3.5 : 2} />;
    })}
    <line x1={xt + BAR * 0.3} y1={-40} x2={xb + BAR * 0.3} y2={1960} stroke={SON} strokeWidth={3} />
  </svg>
);

const Hn07BowAngle: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const K = keysOf(tl);
  const hits: (number | undefined)[] = (HITS[phase] ?? []).map((n) => K[n]);
  if (phase === 'hook') hits.push(saidAt(beat, 'toang'));
  const amp = phase === 'lv5' ? 13 : phase === 'hook' || phase === 'lv4' ? 9 : 5;
  const p: PhaseProps = { tl, scene, f, fps, beat, K, jx: shake(f, hits, amp), jy: shake(f + 1, hits, amp * 0.7) };

  // the 5-notch rail steps aside for 2.6 s while the YouTube subscribe toast is up
  const nudge = beat.ytSubNudge ?? (phase === 'lv4' ? cue(scene, 'lv4_angle') : undefined);
  const hide = nudge === undefined ? 0 : interpolate(f, [nudge - 4, nudge, nudge + 78, nudge + 84], [0, 1, 1, 0], CLAMP);
  const wipe = phase === 'outro' ? rulerWipe(f, scene.to) : undefined;

  return (
    <AbsoluteFill style={{ backgroundColor: PAPER, overflow: 'hidden' }}>
      {phase === 'hook' ? <HookScene tl={tl} f={f} fps={fps} jx={p.jx} jy={p.jy} /> : phase === 'outro' ? <OutroPhase {...p} /> : <LevelPhase {...p} />}
      {phase !== 'hook' && <AngleRail level={phase === 'outro' ? 4 : LV[beat.id] ?? 0} since={beat.from} f={f} fps={fps} hide={hide} done={phase === 'outro'} />}
      {!(phase === 'hook' && f - scene.from < 4) && <SubCaption beat={beat} f={f} fps={fps} />}
      {wipe && wipe.p > 0 && (
        <>
          <AbsoluteFill style={{ clipPath: wipe.clip, zIndex: 80 }}>
            <HookScene tl={tl} f={0} fps={fps} />
          </AbsoluteFill>
          <WipeRuler xt={wipe.xt} xb={wipe.xb} />
        </>
      )}
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = { hn07_bow_angle: Hn07BowAngle };
