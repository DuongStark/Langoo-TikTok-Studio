// Pure 2D antique sheet-music desk for `hn05-lech-1-phach`: oak, cream staff paper, sepia ink, vermilion, indigo and brass; Pô stays in full colour.
// Every mora is one note head struck by the metronome needle; a long vowel stretches into a red bar, a small っ becomes a red rest.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile } from 'remotion';
import { PoSprite, SetProps, beatAt, cue, shake, textOf } from '../kit';
import { FONT, HAND, JP_SANS, JP_SERIF, pop } from '../ui';

const OAK = '#8D5B34';
const OAK_DARK = '#5E3B20';
const OAK_LIGHT = '#B07D4E';
const CREAM = '#FAF3E3';
const SEPIA = '#221914';
const SON = '#C43728';
const INDIGO = '#224870';
const BRASS = '#C9952B';
const SKIN = '#F2D6B8';
const WASH = '#EFE2C4';
const GREY_HAIR = '#BDB6AA';
const SHADOW = 'rgba(34, 25, 20, 0.3)';
const FAINT = 'rgba(34, 25, 20, 0.3)';
const ART = 'episodes/hn05-lech-1-phach/art/';
const INK_FX = 'url(#hn05-ink)';
const W = 1080;
const H = 1920;
const CX0 = 124;
const CW = 812;
const BG_SCALE = 1.36;
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const EASE_OUT = { ...CLAMP, easing: Easing.out(Easing.cubic) };
const EASE_IO = { ...CLAMP, easing: Easing.inOut(Easing.cubic) };
const LINE = { stroke: SEPIA, strokeWidth: 5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const REST_D = 'M13 5 L30 29 Q17 41 27 55 L35 66 Q20 59 17 71 Q16 82 25 92 Q5 86 9 69 Q11 58 21 59 L8 41 Q22 30 10 11 Z';

const ROW_H = 196;
const ROW_W = 568;
const CLEF_W = 58;
const STAFF_Y = 121;
const STAFF_GAP = 13;
const MID_Y = STAFF_Y + 2 * STAFF_GAP;
const TIER_H = 290;
const TIER_A_TOP = 406;
const TIER_B_TOP = TIER_A_TOP + TIER_H + 12;
const PORT_W = 208;
const PORT_H = 266;
const TURN = 14;

type BeatT = SetProps['scene']['beats'][number];
type PhaseProps = SetProps & { beat: BeatT };
type CoverLine = { t: string; accent?: boolean };
type MoraKind = 'note' | 'long' | 'stop';
type Mora = { k: string; kind: MoraKind };
type Pass = { at: number; d: number; kinds: MoraKind[] };
type ArtKind = 'husbandBow' | 'husbandTie' | 'prisoner' | 'aunt' | 'grandma' | 'hand' | 'stamp';
type WordDef = { moras: Mora[]; meaning: string; art: ArtKind };
type PairDef = {
  no: number;
  title: string;
  a: WordDef;
  b: WordDef;
  ins: number;
  seal: [string, string];
  countWord: string;
  poLeft: boolean;
  cues: { staff: string; count?: string; revealA: string; stretch: string; revealB: string; extra?: string };
};

const N = (k: string): Mora => ({ k, kind: 'note' });
const LONG = (k: string): Mora => ({ k, kind: 'long' });
const STOP = (k: string): Mora => ({ k, kind: 'stop' });

const COVER: CoverLine[] = [{ t: 'ĐỌC LỆCH 1 PHÁCH,' }, { t: 'BIẾN CHỒNG THÀNH TÙ NHÂN!', accent: true }];

const PAIRS: Record<string, PairDef> = {
  pair1: {
    no: 1,
    title: 'Cặp 1 — siêu nguy hiểm',
    a: { moras: [N('しゅ'), N('じ'), N('ん')], meaning: 'CHỒNG CỦA MÌNH', art: 'husbandTie' },
    b: { moras: [N('しゅ'), LONG('う'), N('じ'), N('ん')], meaning: 'TÙ NHÂN!', art: 'prisoner' },
    ins: 1,
    seal: ['+1 PHÁCH', 'kéo dài chữ う'],
    countWord: 'ba phách',
    poLeft: false,
    cues: { staff: 'p1_staff', count: 'p1_three', revealA: 'p1_husband', stretch: 'p1_stretch', revealB: 'p1_prisoner' },
  },
  pair2: {
    no: 2,
    title: 'Cặp 2 — dễ ăn đòn nhất',
    a: { moras: [N('お'), N('ば'), N('さ'), N('ん')], meaning: 'CÔ / DÌ', art: 'aunt' },
    b: { moras: [N('お'), N('ば'), LONG('あ'), N('さ'), N('ん')], meaning: 'BÀ NGOẠI!', art: 'grandma' },
    ins: 2,
    seal: ['+1 PHÁCH', 'kéo dài chữ あ'],
    countWord: 'bốn phách',
    poLeft: true,
    cues: { staff: 'p2_staff', revealA: 'p2_aunt', stretch: 'p2_stretch', revealB: 'p2_grandma', extra: 'p2_glare' },
  },
  pair3: {
    no: 3,
    title: 'Cặp 3 — dính âm ngắt',
    a: { moras: [N('き'), N('て')], meaning: 'HÃY ĐẾN ĐÂY', art: 'hand' },
    b: { moras: [N('き'), STOP('っ'), N('て')], meaning: 'CON TEM THƯ!', art: 'stamp' },
    ins: 1,
    seal: ['KHỰNG 1 PHÁCH', 'âm ngắt っ'],
    countWord: 'liền mạch',
    poLeft: false,
    cues: { staff: 'p3_staff', revealA: 'p3_come', stretch: 'p3_stop', revealB: 'p3_stamp' },
  },
};
const PAIR_LIST = [PAIRS.pair1, PAIRS.pair2, PAIRS.pair3];

const STEP: Record<string, { step: number; label: string }> = {
  pair1: { step: 1, label: 'CẶP 1/3' },
  pair2: { step: 2, label: 'CẶP 2/3' },
  pair3: { step: 3, label: 'CẶP 3/3' },
  tip: { step: 4, label: 'MẸO NHỚ' },
  outro: { step: 4, label: 'TỔNG KẾT' },
};
const SHAKES: Record<string, string[]> = {
  hook: ['portrait_flip', 'bars_slam'],
  pair1: ['p1_staff', 'p1_prisoner'],
  pair2: ['p2_staff', 'p2_grandma', 'p2_glare'],
  pair3: ['p3_staff', 'p3_stamp'],
  tip: ['tip_done'],
  outro: ['langoo_ping'],
};

const LEAVES_TOP: [number, number, number, number][] = [
  [980, 300, 150, 150],
  [900, 330, 130, 200],
  [860, 420, 160, 120],
  [760, 400, 120, 185],
  [720, 480, 140, 140],
  [1010, 420, 150, 100],
  [640, 440, 100, 170],
];
const LEAVES_BOTTOM: [number, number, number, number][] = [
  [60, 1560, 170, -30],
  [150, 1500, 140, -70],
  [200, 1620, 160, -10],
  [300, 1560, 120, -50],
  [330, 1680, 150, 10],
  [90, 1700, 150, 30],
];

const lerp = (p: number, a: number, b: number) => a + (b - a) * p;
const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], CLAMP);
const smooth = (u: number) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, u)))) / 2;
const sp = (f: number, at: number, fps: number, stiffness = 240, damping = 15) =>
  f < at ? 0 : spring({ frame: f - at, fps, config: { stiffness, damping } });
const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const leafPath = (len: number) => `M0 0 Q${len * 0.5} ${-len * 0.32} ${len} 0 Q${len * 0.5} ${len * 0.32} 0 0 Z`;
const fitSize = (text: string, width: number, max: number) => Math.min(max, Math.floor(width / (text.length * 0.6)));
const moodOf = (tl: SetProps['tl'], mood: string) => (tl.moods[mood] ? mood : Object.keys(tl.moods)[0]);

const saidAt = (b: BeatT, phrase: string): number | undefined => {
  const i = textOf(b).toLowerCase().indexOf(phrase.toLowerCase());
  if (i < 0) return undefined;
  const mark = b.say.marks.find(([, ce]) => ce > i);
  return mark ? b.from + mark[0] : undefined;
};

const strikeOf = (passes: Pass[], i: number, f: number): number | undefined => {
  let last: number | undefined;
  for (const p of passes) {
    if (i >= p.kinds.length) continue;
    const t = p.at + i * p.d;
    if (t <= f && (last === undefined || t > last)) last = t;
  }
  return last;
};

const idleAngle = (f: number) => 13 * Math.sin((f * Math.PI) / 16);
const needleAngle = (f: number, passes: Pass[], swing = 30): number => {
  const lead = 7;
  const live = [...passes].sort((a, b) => b.at - a.at).find((p) => f >= p.at - lead && f < p.at + p.kinds.length * p.d);
  if (!live) return idleAngle(f);
  const n = live.kinds.length;
  const ext: number[] = [];
  let side = -1;
  live.kinds.forEach((k, i) => {
    if (i > 0 && k !== 'stop') side = -side;
    ext.push(side * swing);
  });
  if (f < live.at) return lerp(smooth((f - (live.at - lead)) / lead), idleAngle(f), ext[0]);
  const u = (f - live.at) / live.d;
  const i = Math.min(n - 1, Math.floor(u));
  const frac = u - i;
  return i === n - 1 ? lerp(smooth(frac), ext[i], idleAngle(f)) : lerp(smooth(frac), ext[i], ext[i + 1]);
};

const pageTurn = (f: number, to: number) => {
  const p = interpolate(f, [to - TURN, to - 2], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.quad) });
  if (p <= 0) return undefined;
  const x = lerp(p, 1180, -240);
  const xt = x + 70;
  const xb = x - 70;
  const flap = Math.min(210, (1180 - x) * 0.45);
  return {
    xt,
    xb,
    flap,
    old: `polygon(-40px -40px, ${xt.toFixed(1)}px -40px, ${xb.toFixed(1)}px 1960px, -40px 1960px)`,
    next: `polygon(${xt.toFixed(1)}px -40px, 1120px -40px, 1120px 1960px, ${xb.toFixed(1)}px 1960px)`,
  };
};

const InkDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: 'absolute' }}>
    <defs>
      <filter id="hn05-ink" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves={2} seed={11} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={3.2} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  </svg>
);

const Desk: React.FC<{ f: number; zoom?: number; panX?: number; panY?: number }> = ({ f, zoom = 1, panX = 0, panY = 0 }) => {
  const sway = Math.sin(f / 23);
  const sway2 = Math.sin(f / 31 + 1.3);
  return (
    <AbsoluteFill style={{ backgroundColor: OAK, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${panX.toFixed(2)}px, ${panY.toFixed(2)}px) scale(${zoom.toFixed(4)})`, transformOrigin: '50% 38%' }}>
        <Img
          src={staticFile(`${ART}bg_music_desk.png`)}
          style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${BG_SCALE})`, transformOrigin: '50% 100%' }}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `linear-gradient(${(118 + sway2 * 2).toFixed(2)}deg, rgba(255, 238, 196, 0) 26%, rgba(255, 238, 196, 0.2) 42%, rgba(255, 238, 196, 0) 58%)`,
          transform: `translateX(${(sway * 16).toFixed(2)}px) scale(1.1)`,
        }}
      />
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: 'absolute', left: 0, top: 0, mixBlendMode: 'multiply', filter: 'blur(5px)', pointerEvents: 'none' }}
      >
        <g transform={`rotate(${(sway * 2.4).toFixed(3)} 1100 240)`} fill="#6B4421" opacity={0.2}>
          <path d="M1100 240 L640 450" stroke="#6B4421" strokeWidth={10} fill="none" />
          {LEAVES_TOP.map(([x, y, len, rot], i) => (
            <path key={i} d={leafPath(len)} transform={`translate(${x} ${y}) rotate(${rot + Math.sin(f / 17 + i) * 3})`} />
          ))}
        </g>
        <g transform={`rotate(${(sway2 * 2).toFixed(3)} -20 1620)`} fill="#6B4421" opacity={0.18}>
          <path d="M-20 1620 L340 1600" stroke="#6B4421" strokeWidth={10} fill="none" />
          {LEAVES_BOTTOM.map(([x, y, len, rot], i) => (
            <path key={i} d={leafPath(len)} transform={`translate(${x} ${y}) rotate(${rot + Math.sin(f / 19 + i * 2) * 3})`} />
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const ManHead: React.FC<{ jailed?: boolean }> = ({ jailed = false }) => (
  <g {...LINE}>
    <path d="M84 148 L84 184 Q100 196 116 184 L116 148 Z" fill={SKIN} />
    <ellipse cx={54} cy={110} rx={7} ry={11} fill={SKIN} />
    <ellipse cx={146} cy={110} rx={7} ry={11} fill={SKIN} />
    <ellipse cx={100} cy={104} rx={45} ry={51} fill={SKIN} />
    {jailed ? (
      <>
        <path d="M57 92 Q58 54 100 52 Q142 54 143 92 Q124 72 100 72 Q76 72 57 92 Z" fill="#6B5A4E" />
        <path d="M70 100 L90 93" fill="none" strokeWidth={4.5} />
        <path d="M110 93 L130 100" fill="none" strokeWidth={4.5} />
        <circle cx={82} cy={111} r={5} fill={SEPIA} stroke="none" />
        <circle cx={118} cy={111} r={5} fill={SEPIA} stroke="none" />
        <path d="M84 135 Q92 127 100 135 Q108 143 116 135" fill="none" />
        <path d="M153 68 Q162 84 153 89 Q144 84 153 68 Z" fill="#A9CBE0" strokeWidth={3} />
      </>
    ) : (
      <>
        <path d="M55 98 Q48 50 100 46 Q152 48 146 98 Q138 74 114 70 Q88 82 64 72 Q57 82 55 98 Z" fill={SEPIA} />
        <path d="M72 95 Q82 89 92 93" fill="none" strokeWidth={4} />
        <path d="M108 93 Q118 89 128 95" fill="none" strokeWidth={4} />
        <path d="M74 111 Q82 102 90 111" fill="none" />
        <path d="M110 111 Q118 102 126 111" fill="none" />
        <circle cx={70} cy={124} r={8} fill={SON} opacity={0.22} stroke="none" />
        <circle cx={130} cy={124} r={8} fill={SON} opacity={0.22} stroke="none" />
        <path d="M84 129 Q100 145 116 129" fill="none" />
      </>
    )}
  </g>
);

const HusbandArt: React.FC<{ bow: boolean }> = ({ bow }) => (
  <>
    <ellipse cx={100} cy={128} rx={90} ry={104} fill="#DCE5EA" opacity={0.7} />
    <g {...LINE}>
      <path d="M20 258 Q24 198 70 184 L100 216 L130 184 Q176 198 180 258 Z" fill={INDIGO} />
      <path d="M70 184 L100 242 L130 184 L116 176 L84 176 Z" fill="#FFFDF6" />
      <path d="M70 184 L88 238" fill="none" strokeWidth={4} />
      <path d="M130 184 L112 238" fill="none" strokeWidth={4} />
    </g>
    <ManHead />
    <g {...LINE} strokeWidth={4}>
      {bow ? (
        <>
          <path d="M100 196 L72 180 L72 212 Z" fill={SON} />
          <path d="M100 196 L128 180 L128 212 Z" fill={SON} />
          <circle cx={100} cy={196} r={7} fill={SON} />
        </>
      ) : (
        <path d="M93 190 L107 190 L104 202 L111 238 L100 252 L89 238 L96 202 Z" fill={SON} />
      )}
    </g>
  </>
);

const PrisonerArt: React.FC = () => (
  <>
    <ellipse cx={100} cy={128} rx={90} ry={104} fill="#D9D2C6" opacity={0.75} />
    <g {...LINE}>
      <path d="M20 258 Q24 198 70 184 Q100 206 130 184 Q176 198 180 258 Z" fill="#FFFDF6" />
      <path d="M52 208 L148 208" fill="none" strokeWidth={10} strokeLinecap="butt" />
      <path d="M36 228 L164 228" fill="none" strokeWidth={10} strokeLinecap="butt" />
      <path d="M30 248 L170 248" fill="none" strokeWidth={10} strokeLinecap="butt" />
    </g>
    <ManHead jailed />
  </>
);

const AuntArt: React.FC = () => (
  <>
    <ellipse cx={100} cy={128} rx={90} ry={104} fill="#F6DCC2" opacity={0.75} />
    <g {...LINE}>
      <path d="M44 126 Q36 44 100 40 Q164 44 156 126 Q158 152 142 160 L58 160 Q42 152 44 126 Z" fill="#3B2A20" />
      <path d="M22 258 Q26 204 72 188 Q100 208 128 188 Q174 204 178 258 Z" fill="#E0A04C" />
      <path d="M80 188 L100 218 L120 188 Q100 202 80 188 Z" fill="#FFFDF6" strokeWidth={4} />
      <path d="M86 150 L86 186 Q100 196 114 186 L114 150 Z" fill={SKIN} />
      <ellipse cx={100} cy={106} rx={43} ry={49} fill={SKIN} />
      <path d="M57 100 Q60 58 100 58 Q140 58 143 100 Q128 80 106 82 Q102 90 96 82 Q74 80 57 100 Z" fill="#3B2A20" />
      <path d="M72 112 Q81 102 90 112" fill="none" />
      <path d="M110 112 Q119 102 128 112" fill="none" />
      <path d="M86 130 Q100 148 114 130 Z" fill={SON} strokeWidth={4} />
      <circle cx={57} cy={130} r={5} fill={BRASS} strokeWidth={3} />
      <circle cx={143} cy={130} r={5} fill={BRASS} strokeWidth={3} />
    </g>
    <circle cx={70} cy={126} r={8} fill={SON} opacity={0.25} />
    <circle cx={130} cy={126} r={8} fill={SON} opacity={0.25} />
    <path d="M166 40 Q169 56 184 60 Q169 64 166 80 Q163 64 148 60 Q163 56 166 40 Z" fill={BRASS} stroke={SEPIA} strokeWidth={3} strokeLinejoin="round" />
    <path d="M30 66 Q32 76 42 78 Q32 80 30 90 Q28 80 18 78 Q28 76 30 66 Z" fill={BRASS} stroke={SEPIA} strokeWidth={2.5} strokeLinejoin="round" />
  </>
);

const GrandmaArt: React.FC<{ f: number }> = ({ f }) => {
  const knit = Math.sin(f * 0.5) * 4;
  return (
    <>
      <ellipse cx={100} cy={128} rx={90} ry={104} fill="#E4DCCB" opacity={0.8} />
      <g {...LINE}>
        <circle cx={100} cy={36} r={21} fill={GREY_HAIR} />
        <path d="M18 258 Q24 206 72 190 Q100 212 128 190 Q176 206 182 258 Z" fill="#5B6E86" />
        <path d="M72 190 Q100 226 128 190" fill="none" stroke={CREAM} strokeWidth={4} />
        <path d="M86 150 L86 188 Q100 198 114 188 L114 150 Z" fill={SKIN} />
        <ellipse cx={100} cy={108} rx={44} ry={48} fill={SKIN} />
        <path d="M54 110 Q46 52 100 50 Q154 52 146 110 Q146 80 100 74 Q54 80 54 110 Z" fill={GREY_HAIR} />
        <path d="M84 84 Q100 80 116 84" fill="none" strokeWidth={3} />
        <path d="M64 90 L92 98" fill="none" strokeWidth={5.5} />
        <path d="M136 90 L108 98" fill="none" strokeWidth={5.5} />
        <circle cx={81} cy={112} r={17} fill="rgba(255, 255, 255, 0.45)" strokeWidth={4.5} />
        <circle cx={119} cy={112} r={17} fill="rgba(255, 255, 255, 0.45)" strokeWidth={4.5} />
        <path d="M98 110 L102 110" fill="none" strokeWidth={4.5} />
        <path d="M68 108 L92 108" fill="none" strokeWidth={4} />
        <path d="M106 108 L130 108" fill="none" strokeWidth={4} />
        <circle cx={75} cy={114} r={4.5} fill={SEPIA} stroke="none" />
        <circle cx={113} cy={114} r={4.5} fill={SEPIA} stroke="none" />
        <path d="M61 130 Q66 136 61 142" fill="none" strokeWidth={3} />
        <path d="M139 130 Q134 136 139 142" fill="none" strokeWidth={3} />
        <path d="M86 143 Q100 135 114 143" fill="none" />
      </g>
      <g transform={`rotate(${knit.toFixed(2)} 100 232)`}>
        <path d="M54 252 L122 200" stroke={SEPIA} strokeWidth={9} strokeLinecap="round" />
        <path d="M54 252 L122 200" stroke={BRASS} strokeWidth={4.5} strokeLinecap="round" />
      </g>
      <g transform={`rotate(${(-knit).toFixed(2)} 100 232)`}>
        <path d="M146 252 L80 200" stroke={SEPIA} strokeWidth={9} strokeLinecap="round" />
        <path d="M146 252 L80 200" stroke={BRASS} strokeWidth={4.5} strokeLinecap="round" />
      </g>
      <g {...LINE} strokeWidth={4}>
        <circle cx={162} cy={234} r={18} fill={SON} />
        <path d="M148 228 Q162 220 176 232" fill="none" strokeWidth={3} />
        <path d="M150 240 Q164 232 176 244" fill="none" strokeWidth={3} />
      </g>
    </>
  );
};

const HandArt: React.FC<{ f: number }> = ({ f }) => {
  const wave = Math.sin(f * 0.5) * 12;
  return (
    <>
      <ellipse cx={100} cy={128} rx={90} ry={104} fill="#E3EAD8" opacity={0.75} />
      <g {...LINE} strokeWidth={4} fill="none" opacity={0.75}>
        <path d="M34 70 Q22 96 30 124" />
        <path d="M18 84 Q12 98 16 112" />
        <path d="M166 70 Q178 96 170 124" />
        <path d="M182 84 Q188 98 184 112" />
      </g>
      <g {...LINE} transform={`rotate(${wave.toFixed(2)} 100 206)`}>
        <path d="M70 258 L74 204 L126 204 L130 258 Z" fill={INDIGO} />
        <rect x={66} y={190} width={68} height={22} rx={7} fill="#FFFDF6" />
        <rect x={62} y={60} width={18} height={76} rx={9} fill={SKIN} />
        <rect x={81} y={44} width={18} height={92} rx={9} fill={SKIN} />
        <rect x={100} y={40} width={18} height={96} rx={9} fill={SKIN} />
        <rect x={119} y={54} width={18} height={82} rx={9} fill={SKIN} />
        <path d="M134 152 Q164 132 172 106 Q176 92 166 90 Q157 90 153 103 Q147 122 134 130 Z" fill={SKIN} />
        <path d="M64 194 Q55 154 62 122 L138 122 Q145 154 136 194 Z" fill={SKIN} />
        <path d="M78 158 Q98 146 122 156" fill="none" strokeWidth={3} />
        <path d="M82 174 Q100 166 118 172" fill="none" strokeWidth={3} />
      </g>
    </>
  );
};

const StampArt: React.FC = () => (
  <>
    <defs>
      <mask id="hn05-perf">
        <rect x={20} y={24} width={160} height={208} fill="#FFFFFF" />
        <rect x={20} y={24} width={160} height={208} fill="none" stroke="#000000" strokeWidth={11} strokeDasharray="0.1 16" strokeLinecap="round" />
      </mask>
    </defs>
    <rect x={20} y={24} width={160} height={208} fill="rgba(34, 25, 20, 0.28)" mask="url(#hn05-perf)" transform="translate(6 7)" />
    <g mask="url(#hn05-perf)">
      <rect x={20} y={24} width={160} height={208} fill="#FFFBF0" />
    </g>
    <rect x={36} y={40} width={128} height={176} fill="#F4E3C2" stroke={SON} strokeWidth={3.5} />
    <circle cx={132} cy={84} r={20} fill={SON} />
    <path d="M42 196 L84 116 Q100 106 116 116 L158 196 Z" fill={INDIGO} stroke={SEPIA} strokeWidth={3.5} strokeLinejoin="round" />
    <path d="M84 116 Q100 106 116 116 L125 133 L113 126 L102 137 L92 126 L77 131 Z" fill="#FFFDF6" stroke={SEPIA} strokeWidth={3} strokeLinejoin="round" />
    <text x={46} y={70} fontFamily={FONT} fontWeight={800} fontSize={28} fill={SON}>
      84
    </text>
    <text x={100} y={211} fontFamily={JP_SERIF} fontWeight={700} fontSize={15} fill={SEPIA} textAnchor="middle" letterSpacing={3}>
      日本郵便
    </text>
  </>
);

const Art: React.FC<{ kind: ArtKind; w: number; f?: number; style?: React.CSSProperties }> = ({ kind, w, f = 0, style }) => (
  <svg width={w} height={w * 1.28} viewBox="0 0 200 256" style={{ display: 'block', ...style }}>
    <g filter={kind === 'stamp' ? undefined : INK_FX}>
      {kind === 'husbandBow' && <HusbandArt bow />}
      {kind === 'husbandTie' && <HusbandArt bow={false} />}
      {kind === 'prisoner' && <PrisonerArt />}
      {kind === 'aunt' && <AuntArt />}
      {kind === 'grandma' && <GrandmaArt f={f} />}
      {kind === 'hand' && <HandArt f={f} />}
      {kind === 'stamp' && <StampArt />}
    </g>
  </svg>
);

const Bars: React.FC<{ f: number; at: number; w: number; h: number }> = ({ f, at, w, h }) => {
  if (f < at - 4) return null;
  const drop = interpolate(f, [at - 4, at], [-1.05, 0], { ...CLAMP, easing: Easing.in(Easing.quad) });
  const bounce = f >= at ? -Math.abs(Math.sin((f - at) * 0.9)) * 0.045 * Math.exp(-(f - at) / 4) : 0;
  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 200 256"
      preserveAspectRatio="none"
      style={{ position: 'absolute', left: 0, top: 0, transform: `translateY(${((drop + bounce) * h).toFixed(1)}px)` }}
    >
      <rect x={0} y={0} width={200} height={16} fill={SEPIA} />
      <rect x={0} y={240} width={200} height={16} fill={SEPIA} />
      {[24, 62, 100, 138, 176].map((x) => (
        <g key={x}>
          <rect x={x - 8} y={0} width={16} height={256} fill={SEPIA} />
          <rect x={x - 5} y={20} width={4} height={216} fill="#74675E" />
        </g>
      ))}
    </svg>
  );
};

const Postmark: React.FC<{ f: number; fps: number; at: number }> = ({ f, fps, at }) => {
  if (f < at) return null;
  const p = sp(f, at, fps, 420, 20);
  return (
    <svg
      width={200}
      height={256}
      viewBox="0 0 200 256"
      style={{ position: 'absolute', left: 0, top: 0, transform: `scale(${lerp(p, 1.7, 1)}) rotate(-8deg)`, transformOrigin: '70% 28%' }}
    >
      <g fill="none" stroke={SEPIA} strokeWidth={4} strokeLinecap="round" opacity={0.72}>
        <circle cx={150} cy={64} r={34} />
        <circle cx={150} cy={64} r={24} strokeWidth={2.5} />
        <path d="M22 48 q12 -8 24 0 t24 0 t24 0 t24 0" />
        <path d="M22 64 q12 -8 24 0 t24 0 t24 0 t24 0" />
        <path d="M22 80 q12 -8 24 0 t24 0 t24 0 t24 0" />
      </g>
    </svg>
  );
};

const Metronome: React.FC<{ angle: number; w: number; weight?: number; ghosts?: number[] }> = ({ angle, w, weight = 0.62, ghosts = [] }) => {
  const wy = 216 - 186 * weight;
  return (
    <svg width={w} height={w * 1.5} viewBox="0 0 200 300" style={{ display: 'block', overflow: 'visible' }}>
      <ellipse cx={100} cy={286} rx={98} ry={10} fill="rgba(34, 25, 20, 0.26)" />
      <rect x={26} y={272} width={22} height={14} rx={4} fill={SEPIA} />
      <rect x={152} y={272} width={22} height={14} rx={4} fill={SEPIA} />
      <path d="M100 4 L130 30 L70 30 Z" fill={OAK_DARK} stroke={SEPIA} strokeWidth={5} strokeLinejoin="round" />
      <path d="M70 30 L130 30 L178 258 L22 258 Z" fill={OAK} stroke={SEPIA} strokeWidth={5} strokeLinejoin="round" />
      <path d="M72 33 L86 33 L46 255 L25 255 Z" fill={OAK_LIGHT} opacity={0.6} />
      <path d="M132 60 Q138 150 160 250 M146 120 Q152 190 168 250" fill="none" stroke={OAK_DARK} strokeWidth={2.5} opacity={0.55} strokeLinecap="round" />
      <path d="M86 46 L114 46 L142 226 L58 226 Z" fill="#2B1E17" stroke={SEPIA} strokeWidth={4} strokeLinejoin="round" />
      <rect x={93} y={56} width={14} height={150} rx={3} fill={CREAM} />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1={i % 3 === 0 ? 94 : 97} x2={106} y1={64 + i * 12} y2={64 + i * 12} stroke={SEPIA} strokeWidth={1.6} />
      ))}
      <path d="M164 178 L182 178" stroke={SEPIA} strokeWidth={5} strokeLinecap="round" />
      <ellipse cx={189} cy={169} rx={8} ry={10} fill={BRASS} stroke={SEPIA} strokeWidth={3.5} />
      <ellipse cx={189} cy={188} rx={8} ry={10} fill={BRASS} stroke={SEPIA} strokeWidth={3.5} />
      <rect x={12} y={252} width={176} height={24} rx={7} fill={OAK_DARK} stroke={SEPIA} strokeWidth={5} />
      <rect x={78} y={259} width={44} height={10} rx={3} fill={BRASS} stroke={SEPIA} strokeWidth={2} />
      {ghosts.map((g, i) => (
        <line
          key={i}
          x1={100}
          y1={216}
          x2={100}
          y2={28}
          stroke={SEPIA}
          strokeWidth={7}
          strokeLinecap="round"
          opacity={0.2 - i * 0.08}
          transform={`rotate(${g.toFixed(2)} 100 216)`}
        />
      ))}
      <g transform={`rotate(${angle.toFixed(2)} 100 216)`}>
        <line x1={100} y1={216} x2={100} y2={28} stroke={SEPIA} strokeWidth={9} strokeLinecap="round" />
        <line x1={100} y1={214} x2={100} y2={30} stroke="#E8E0CF" strokeWidth={4} strokeLinecap="round" />
        <path d={`M87 ${wy - 13} L113 ${wy - 13} L109 ${wy + 13} L91 ${wy + 13} Z`} fill={BRASS} stroke={SEPIA} strokeWidth={4} strokeLinejoin="round" />
      </g>
      <circle cx={100} cy={216} r={8} fill={BRASS} stroke={SEPIA} strokeWidth={4} />
    </svg>
  );
};

const DotLine: React.FC<{ kinds: MoraKind[]; r: number; gap: number; hot?: number; pulse?: number; lines?: boolean }> = ({
  kinds,
  r,
  gap,
  hot = -1,
  pulse = 0,
  lines = false,
}) => {
  const h = r * 2 + 20;
  const w = kinds.length * gap;
  const cy = h / 2;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block', overflow: 'visible' }}>
      {lines &&
        [-2, -1, 0, 1, 2].map((j) => (
          <line key={j} x1={-r} x2={w + r} y1={cy + j * r * 0.62} y2={cy + j * r * 0.62} stroke={SEPIA} strokeWidth={Math.max(1.5, r * 0.11)} opacity={0.6} />
        ))}
      {kinds.map((k, i) =>
        k === 'long' ? (
          <rect
            key={`bar${i}`}
            x={(i - 0.5) * gap}
            y={cy - r * 0.55}
            width={gap + r}
            height={r * 1.1}
            rx={r * 0.55}
            fill={SON}
            stroke={SEPIA}
            strokeWidth={Math.max(2, r * 0.16)}
          />
        ) : null,
      )}
      {kinds.map((k, i) => {
        const cx = (i + 0.5) * gap;
        const p = i === hot ? pulse : 0;
        if (k === 'long')
          return p > 0.03 ? <rect key={i} x={(i - 0.5) * gap} y={cy - r * 0.55} width={gap + r} height={r * 1.1} rx={r * 0.55} fill="#FFFFFF" opacity={p * 0.45} /> : null;
        if (k === 'stop')
          return (
            <g key={i} transform={`translate(${cx - r * 0.72} ${cy - r * 1.8}) scale(${(r * 3.6) / 100})`}>
              <path d={REST_D} fill={SON} stroke={SEPIA} strokeWidth={5} strokeLinejoin="round" />
            </g>
          );
        return <circle key={i} cx={cx} cy={cy} r={r + p * r * 0.35} fill={SEPIA} />;
      })}
    </svg>
  );
};

const MoraRow: React.FC<{
  moras: Mora[];
  grow?: number[];
  cellW: number;
  kana: number;
  f: number;
  fps: number;
  passes: Pass[];
  solid?: boolean;
  write?: number;
}> = ({ moras, grow, cellW, kana, f, fps, passes, solid = false, write }) => {
  const widths = moras.map((_, i) => cellW * (grow?.[i] ?? 1));
  const lefts: number[] = [];
  let x = CLEF_W;
  widths.forEach((w) => {
    lefts.push(x);
    x += w;
  });
  const endX = x + 8;
  const mid = (i: number) => lefts[i] + widths[i] / 2;
  const hit = (i: number) => {
    const st = strikeOf(passes, i, f);
    return { st, pulse: st === undefined ? 0 : Math.exp(-(f - st) / 3.5) };
  };
  return (
    <div style={{ position: 'relative', width: ROW_W, height: ROW_H }}>
      <svg width={ROW_W} height={ROW_H} viewBox={`0 0 ${ROW_W} ${ROW_H}`} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        {[0, 1, 2, 3, 4].map((j) => (
          <line key={j} x1={2} x2={endX + 10} y1={STAFF_Y + j * STAFF_GAP} y2={STAFF_Y + j * STAFF_GAP} stroke={SEPIA} strokeWidth={2.5} opacity={0.72} />
        ))}
        <line x1={3} x2={3} y1={STAFF_Y} y2={STAFF_Y + 4 * STAFF_GAP} stroke={SEPIA} strokeWidth={3.5} />
        <rect x={17} y={MID_Y - 15} width={8} height={30} fill={SEPIA} />
        <rect x={31} y={MID_Y - 15} width={8} height={30} fill={SEPIA} />
        <line x1={endX} x2={endX} y1={STAFF_Y} y2={STAFF_Y + 4 * STAFF_GAP} stroke={SEPIA} strokeWidth={2.5} />
        <line x1={endX + 9} x2={endX + 9} y1={STAFF_Y} y2={STAFF_Y + 4 * STAFF_GAP} stroke={SEPIA} strokeWidth={7} />
        {moras.map((m, i) => {
          const g = grow?.[i] ?? 1;
          if (m.kind !== 'long' || i === 0 || g < 0.03) return null;
          const x0 = mid(i - 1);
          const x1 = mid(i) + 17 * Math.min(1, g);
          const { pulse } = hit(i);
          return (
            <g key={`bar${i}`}>
              <rect x={x0} y={MID_Y - 10} width={Math.max(0, x1 - x0)} height={20} rx={10} fill={SON} stroke={SEPIA} strokeWidth={3.5} />
              {pulse > 0.03 && <rect x={x0} y={MID_Y - 10} width={Math.max(0, x1 - x0)} height={20} rx={10} fill="#FFFFFF" opacity={pulse * 0.45} />}
            </g>
          );
        })}
        {moras.map((m, i) => {
          const g = grow?.[i] ?? 1;
          const cx = mid(i);
          const { st, pulse } = hit(i);
          if (m.kind === 'long') return null;
          if (m.kind === 'stop') {
            if (g < 0.03) return null;
            const s = 0.86 * Math.min(1.15, g);
            const dx = st === undefined ? 0 : Math.sin((f - st) * 2.6) * 6 * pulse;
            return (
              <g key={i} transform={`translate(${(cx + dx - 20 * s).toFixed(1)} ${(MID_Y - 50 * s).toFixed(1)}) scale(${s.toFixed(3)})`}>
                <path d={REST_D} fill={SON} stroke={SEPIA} strokeWidth={3} strokeLinejoin="round" />
              </g>
            );
          }
          const inked = solid || st !== undefined;
          return (
            <g key={i}>
              {pulse > 0.03 && <circle cx={cx} cy={MID_Y} r={22 + (1 - pulse) * 26} fill="none" stroke={BRASS} strokeWidth={5 * pulse + 1} opacity={pulse} />}
              <circle cx={cx} cy={MID_Y} r={17 + pulse * 6} fill={inked ? SEPIA : CREAM} stroke={SEPIA} strokeWidth={5} />
              {inked && <circle cx={cx - 5} cy={MID_Y - 6} r={4} fill="#FFFFFF" opacity={0.26} />}
            </g>
          );
        })}
      </svg>
      {moras.map((m, i) => {
        const g = Math.min(1.15, grow?.[i] ?? 1);
        const { pulse } = hit(i);
        const wr = write === undefined ? 1 : pop(f, write + i * 3, fps, 300, 14);
        return (
          <div
            key={i}
            style={{ position: 'absolute', left: lefts[i], top: 0, width: widths[i], height: 108, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <span
              style={{
                fontFamily: JP_SANS,
                fontWeight: 900,
                fontSize: kana,
                lineHeight: 1,
                letterSpacing: m.k.length > 1 ? -kana * 0.1 : 0,
                color: m.kind === 'note' ? SEPIA : SON,
                whiteSpace: 'nowrap',
                display: 'inline-block',
                transform: `translateY(${(-pulse * 8).toFixed(1)}px) scale(${(g * wr * (1 + pulse * 0.16)).toFixed(3)})`,
              }}
            >
              {m.k}
            </span>
          </div>
        );
      })}
    </div>
  );
};

const Frame: React.FC<{ children: React.ReactNode; tone?: string }> = ({ children, tone = WASH }) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      top: 0,
      width: '100%',
      height: '100%',
      boxSizing: 'border-box',
      backgroundColor: tone,
      border: `4px solid ${SEPIA}`,
      borderRadius: 8,
      overflow: 'hidden',
    }}
  >
    {children}
  </div>
);

const Unknown: React.FC<{ kind?: ArtKind }> = ({ kind }) => (
  <>
    {kind && <Art kind={kind} w={200} style={{ opacity: 0.26 }} />}
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: HAND,
        fontWeight: 700,
        fontSize: 150,
        lineHeight: 1,
        color: kind ? SON : 'rgba(34, 25, 20, 0.22)',
      }}
    >
      ?
    </div>
  </>
);

const Flip: React.FC<{ p: number; front: React.ReactNode; back: React.ReactNode }> = ({ p, front, back }) => {
  const a = p * Math.PI;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: '100%',
        height: '100%',
        transform: `scaleX(${Math.max(0.03, Math.abs(Math.cos(a))).toFixed(3)}) skewY(${(Math.sin(a) * (p < 0.5 ? 6 : -6)).toFixed(2)}deg)`,
      }}
    >
      {p < 0.5 ? front : back}
    </div>
  );
};

const Tier: React.FC<{
  top: number;
  z: number;
  dy?: number;
  rot?: number;
  scale?: number;
  accent?: boolean;
  f: number;
  fps: number;
  word: WordDef;
  grow?: number[];
  cellW: number;
  kana: number;
  passes: Pass[];
  solid?: boolean;
  write?: number;
  count: number;
  countAt: number;
  countHot?: boolean;
  meaningAt: number;
  children: React.ReactNode;
}> = ({ top, z, dy = 0, rot = 0, scale = 1, accent = false, f, fps, word, grow, cellW, kana, passes, solid, write, count, countAt, countHot = false, meaningAt, children }) => {
  const cp = pop(f, countAt, fps, 320, 13);
  const mp = pop(f, meaningAt, fps, 300, 12);
  return (
    <div
      style={{
        position: 'absolute',
        left: CX0,
        top,
        width: CW,
        height: TIER_H,
        boxSizing: 'border-box',
        backgroundColor: CREAM,
        border: `4px solid ${SEPIA}`,
        borderRadius: 10,
        boxShadow: `5px 6px 0 ${SHADOW}`,
        transform: `translateY(${dy.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
        zIndex: z,
      }}
    >
      <div style={{ position: 'absolute', left: 8, top: 4 }}>
        <MoraRow moras={word.moras} grow={grow} cellW={cellW} kana={kana} f={f} fps={fps} passes={passes} solid={solid} write={write} />
      </div>
      <div style={{ position: 'absolute', left: 12, top: 208, width: ROW_W - 8, height: 66, display: 'flex', alignItems: 'center', gap: 12 }}>
        {f >= countAt && (
          <div
            style={{
              backgroundColor: countHot ? SON : SEPIA,
              color: CREAM,
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 32,
              lineHeight: 1,
              padding: '9px 14px 4px',
              borderRadius: 8,
              whiteSpace: 'nowrap',
              transform: `scale(${lerp(cp, 0.5, 1).toFixed(3)})`,
            }}
          >
            {count} PHÁCH
          </div>
        )}
        {f >= meaningAt && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, transform: `scale(${lerp(mp, 0.4, 1).toFixed(3)}) rotate(${lerp(mp, -5, 0).toFixed(2)}deg)`, transformOrigin: '0% 50%' }}>
            <svg width={30} height={30} viewBox="0 0 30 30" style={{ display: 'block' }}>
              <path d="M3 15 L24 15 M16 6 L26 15 L16 24" fill="none" stroke={accent ? SON : SEPIA} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: fitSize(word.meaning, 340, 48), lineHeight: 1, paddingTop: 6, color: accent ? SON : SEPIA, whiteSpace: 'nowrap' }}>
              {word.meaning}
            </div>
          </div>
        )}
      </div>
      <div style={{ position: 'absolute', right: 8, top: 8, width: PORT_W, height: PORT_H }}>{children}</div>
    </div>
  );
};

const Seal: React.FC<{
  f: number;
  fps: number;
  at: number;
  left: number;
  top: number;
  width: number;
  rot?: number;
  lines: { t: string; size: number; hand?: boolean }[];
}> = ({ f, fps, at, left, top, width, rot = -6, lines }) => {
  if (f < at) return null;
  const p = sp(f, at, fps, 420, 22);
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width,
        boxSizing: 'border-box',
        padding: '16px 12px 8px',
        backgroundColor: CREAM,
        border: `7px solid ${SON}`,
        borderRadius: 14,
        boxShadow: `inset 0 0 0 4px ${CREAM}, inset 0 0 0 7px ${SON}, 5px 6px 0 ${SHADOW}`,
        color: SON,
        textAlign: 'center',
        transform: `rotate(${rot}deg) scale(${lerp(p, 2, 1).toFixed(3)})`,
        zIndex: 34,
      }}
    >
      {lines.map((l, i) => (
        <div key={i} style={{ fontFamily: l.hand ? HAND : FONT, fontWeight: l.hand ? 700 : 800, fontSize: l.size, lineHeight: 1.1, whiteSpace: 'nowrap' }}>
          {l.t}
        </div>
      ))}
    </div>
  );
};

const Po: React.FC<{
  tl: SetProps['tl'];
  mood: string;
  k: number;
  left: number;
  top: number;
  size: number;
  flip?: boolean;
  rot?: number;
  dx?: number;
  dy?: number;
}> = ({ tl, mood, k, left, top, size, flip = false, rot = 0, dx = 0, dy = 0 }) => (
  <div
    style={{
      position: 'absolute',
      left,
      top,
      width: size,
      height: size,
      transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scaleX(${flip ? -1 : 1})`,
      transformOrigin: '50% 88%',
      filter: 'drop-shadow(5px 7px 0 rgba(34, 25, 20, 0.2))',
      zIndex: 30,
    }}
  >
    <PoSprite tl={tl} mood={moodOf(tl, mood)} k={Math.max(0, k)} style={{ left: 0, top: 0, width: size, height: size }} />
  </div>
);

const Measures: React.FC<{ step: number; label: string; hide: number }> = ({ step, label, hide }) =>
  hide >= 0.99 ? null : (
    <div
      style={{
        position: 'absolute',
        right: W - (CX0 + CW),
        top: 122,
        height: 56,
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'stretch',
        backgroundColor: CREAM,
        border: `4px solid ${SEPIA}`,
        borderRadius: 8,
        boxShadow: `4px 5px 0 ${SHADOW}`,
        overflow: 'hidden',
        transform: `scale(${(1 - hide).toFixed(3)})`,
        transformOrigin: '100% 50%',
        zIndex: 44,
      }}
    >
      <div
        style={{
          backgroundColor: SEPIA,
          color: CREAM,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 30,
          lineHeight: 1,
          letterSpacing: 1,
          padding: '5px 16px 0',
          display: 'flex',
          alignItems: 'center',
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </div>
      {[1, 2, 3].map((n) => {
        const cur = n === step;
        const done = n < step;
        return (
          <div
            key={n}
            style={{
              width: 54,
              borderLeft: `4px solid ${SEPIA}`,
              backgroundColor: cur ? SON : done ? BRASS : CREAM,
              color: cur ? CREAM : done ? SEPIA : FAINT,
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 32,
              lineHeight: 1,
              paddingTop: 5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {n}
          </div>
        );
      })}
    </div>
  );

const ScoreCaption: React.FC<{ beat: BeatT; f: number; fps: number; skipTo?: number }> = ({ beat, f, fps, skipTo = 0 }) => {
  const local = f - beat.from;
  const full = textOf(beat);
  const chunks = beat.say.chunks ?? [[0, full.length, 0] as [number, number, number]];
  const [k0, k1] = chunks.filter((c) => c[2] <= local).at(-1) ?? chunks[0];
  const now = beat.say.marks.filter(([mf]) => mf <= local).at(-1)?.[1] ?? 1;
  if (now <= skipTo) return null;
  const ends = [...full.matchAll(k1 - k0 > 30 ? /[.?!…,]\s/g : /[.?!…]\s/g)].map((m) => (m.index ?? 0) + 2);
  const c0 = Math.max(k0, skipTo, ...ends.filter((e) => e < now), 0);
  const c1 = Math.min(k1, ...ends.filter((e) => e >= now && e > c0));
  const words = [...full.matchAll(/\S+/g)].filter((m) => {
    const at0 = m.index ?? 0;
    return at0 >= c0 && at0 < c1 && norm(m[0]).length > 0;
  });
  if (!words.length) return null;

  const phraseLen = full.slice(c0, c1).trim().length;
  const fontSize = phraseLen <= 18 ? 62 : phraseLen <= 30 ? 56 : phraseLen <= 46 ? 50 : 44;
  const segAt = (pos: number) => {
    let cur = 0;
    for (const s of beat.say.segs) if (pos < (cur += s.t.length)) return s;
    return undefined;
  };

  return (
    <div style={{ position: 'absolute', left: 52, width: 888, bottom: H - 1535, display: 'flex', justifyContent: 'center', zIndex: 45, pointerEvents: 'none' }}>
      <div
        style={{
          boxSizing: 'border-box',
          maxWidth: 888,
          backgroundColor: CREAM,
          border: `4px solid ${SEPIA}`,
          borderLeft: `14px solid ${SON}`,
          borderRadius: 8,
          padding: '12px 22px 6px',
          boxShadow: `5px 6px 0 ${SHADOW}`,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: `2px ${Math.ceil(fontSize * 0.36)}px`,
        }}
      >
        {words.map((m, i) => {
          const at0 = m.index ?? 0;
          const mark = beat.say.marks.find(([, ce]) => ce > at0);
          const at = beat.from + (mark ? mark[0] : 0);
          const spoken = f >= at;
          const p = spoken ? pop(f, at, fps, 380, 15) : 0;
          const seg = segAt(at0);
          return (
            <span
              key={i}
              style={{
                fontFamily: seg?.jp ? JP_SANS : FONT,
                fontWeight: 800,
                fontSize,
                lineHeight: 1.16,
                whiteSpace: 'pre-wrap',
                color: seg?.jp ? INDIGO : seg?.hl ? SON : SEPIA,
                borderBottom: seg?.jp ? `6px solid ${SON}` : undefined,
                opacity: spoken ? 1 : 0.32,
                display: 'inline-block',
                transform: `scale(${(spoken ? lerp(p, 1.14, 1) : 1).toFixed(3)})`,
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

const Cover: React.FC<{ lines: CoverLine[]; beat: BeatT; f: number; fps: number }> = ({ lines, beat, f, fps }) => {
  const toks = [...textOf(beat).matchAll(/\S+/g)];
  let next = 0;
  const spokenAt = (w: string): number | undefined => {
    const i = toks.findIndex((t, k) => k >= next && norm(t[0]) === norm(w));
    if (i < 0) return undefined;
    next = i + 1;
    const mark = beat.say.marks.find(([, ce]) => ce > (toks[i].index ?? 0));
    return mark ? beat.from + mark[0] : undefined;
  };
  return (
    <div
      style={{
        position: 'absolute',
        left: 52,
        top: 120,
        width: 888,
        height: 232,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 14,
        zIndex: 40,
      }}
    >
      {lines.map((l, i) => {
        const fs = l.accent ? fitSize(l.t, 840, 60) : fitSize(l.t, 860, 86);
        const words = l.t.split(' ').map((w, j) => {
          const at = spokenAt(w);
          const p = at === undefined || f < at ? 1 : pop(f, at, fps, 330, 11);
          const hot = !l.accent && (/\d/.test(w) || norm(w) === 'phách');
          return (
            <span
              key={j}
              style={{
                display: 'inline-block',
                color: l.accent ? CREAM : hot ? SON : SEPIA,
                transform: `scale(${lerp(p, 1.22, 1).toFixed(3)}) rotate(${lerp(p, j % 2 ? 4 : -4, 0).toFixed(2)}deg)`,
              }}
            >
              {w}
            </span>
          );
        });
        return l.accent ? (
          <div
            key={i}
            style={{
              backgroundColor: SON,
              border: `5px solid ${SEPIA}`,
              borderRadius: 8,
              boxShadow: `6px 7px 0 ${SEPIA}`,
              padding: '10px 18px 2px',
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: fs,
              lineHeight: 1.1,
              whiteSpace: 'nowrap',
              display: 'flex',
              gap: fs * 0.26,
              transform: 'rotate(-1.2deg)',
            }}
          >
            {words}
          </div>
        ) : (
          <div
            key={i}
            style={{
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: fs,
              lineHeight: 1.05,
              whiteSpace: 'nowrap',
              display: 'flex',
              gap: fs * 0.26,
              WebkitTextStroke: `10px ${CREAM}`,
              paintOrder: 'stroke fill',
            }}
          >
            {words}
          </div>
        );
      })}
    </div>
  );
};

const HookFace: React.FC<{ jailed: boolean; t: number; hot: number; pulse: number; slamAt: number }> = ({ jailed, t, hot, pulse, slamAt }) => {
  const kinds: MoraKind[] = jailed ? ['note', 'long', 'note', 'note'] : ['note', 'note', 'note'];
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: '100%',
        height: '100%',
        boxSizing: 'border-box',
        backgroundColor: CREAM,
        border: `5px solid ${SEPIA}`,
        borderRadius: 12,
        boxShadow: `7px 8px 0 ${SHADOW}`,
      }}
    >
      <div style={{ position: 'absolute', left: 156, top: 12, width: 236, height: 302 }}>
        <Frame tone={jailed ? '#E9DFCB' : WASH}>
          <Art kind={jailed ? 'prisoner' : 'husbandBow'} w={228} />
          {jailed && <Bars f={t} at={slamAt} w={228} h={294} />}
        </Frame>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 318,
          width: '100%',
          height: 104,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: JP_SANS,
          fontWeight: 900,
          fontSize: 90,
          lineHeight: 1,
          color: SEPIA,
          whiteSpace: 'nowrap',
        }}
      >
        <span>しゅ</span>
        {jailed && <span style={{ color: SON }}>う</span>}
        <span>じん</span>
      </div>
      <div style={{ position: 'absolute', left: 0, top: 424, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <DotLine kinds={kinds} r={19} gap={108} hot={hot} pulse={pulse} lines />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 488,
          width: '100%',
          height: 84,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 68,
          lineHeight: 1,
          paddingTop: 8,
          boxSizing: 'border-box',
          color: jailed ? SON : SEPIA,
          whiteSpace: 'nowrap',
        }}
      >
        {jailed ? 'TÙ NHÂN!' : 'CHỒNG'}
      </div>
    </div>
  );
};

const HOOK_C0 = Math.cos(Math.PI / 8);
const HOOK_AMP = (34 * HOOK_C0) / Math.pow(HOOK_C0, 0.45);
const HOOK_TICKS = 8;
const hookSwing = (l: number) => {
  const c = Math.cos((Math.PI * (l - 1)) / 8);
  return l <= 0 ? 34 * c : Math.sign(c) * HOOK_AMP * Math.pow(Math.abs(c), 0.45);
};

const SUN_LEAVES: [number, number, number, number][] = [
  [150, 1500, 150, -18],
  [330, 1452, 120, 24],
  [520, 1470, 160, -8],
  [730, 1410, 130, 30],
  [900, 1424, 150, -22],
];

const SunSweep: React.FC<{ t: number }> = ({ t }) => {
  const on = ramp(t, 0, 12);
  if (on <= 0) return null;
  const sway = Math.sin(t / 9);
  const sway2 = Math.sin(t / 13 + 0.8);
  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      style={{ position: 'absolute', left: 0, top: 0, opacity: on, filter: 'blur(9px)', pointerEvents: 'none' }}
    >
      <g transform={`translate(${(sway * 54).toFixed(2)} ${(sway2 * 14).toFixed(2)})`}>
        <polygon points="-240,1452 1320,1318 1320,1496 -240,1650" fill="#FFDFA0" opacity={0.12} />
        <g fill="#6B4421" opacity={0.12}>
          {SUN_LEAVES.map(([x, y, len, rot], i) => (
            <path key={i} d={leafPath(len)} transform={`translate(${x} ${y}) rotate(${(rot + Math.sin(t / 7 + i * 1.7) * 7).toFixed(2)})`} />
          ))}
        </g>
      </g>
    </svg>
  );
};

const BeatMarks: React.FC<{ t: number }> = ({ t }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 22, pointerEvents: 'none' }}>
    {Array.from({ length: HOOK_TICKS }, (_, k) => {
      const age = t - (1 + k * 8);
      if (age < 0 || age >= 14) return null;
      const u = age / 14;
      const e = 1 - Math.pow(1 - u, 3);
      const side = k % 2 === 0 ? 1 : -1;
      const a = (side * HOOK_AMP * Math.PI) / 180;
      const tx = 211 + 273 * Math.sin(a);
      const ty = 765 - 273 * Math.cos(a);
      const dirDeg = side * HOOK_AMP * 0.35;
      const dir = (dirDeg * Math.PI) / 180;
      const fade = (1 - u * u) * 0.85;
      if (k % 4 < 2)
        return (
          <g key={k} transform={`translate(${tx.toFixed(1)} ${ty.toFixed(1)}) rotate(${dirDeg.toFixed(2)})`} opacity={fade} fill="none" stroke={SEPIA} strokeLinecap="round">
            {[0, 1].map((j) => {
              const r = 24 + j * 18 + e * (40 + j * 10);
              const s = r * 0.53;
              const c = r * 0.848;
              return <path key={j} d={`M${(-s).toFixed(1)} ${(-c).toFixed(1)} A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${s.toFixed(1)} ${(-c).toFixed(1)}`} strokeWidth={(5.5 - j * 1.5) * (1 - e * 0.4)} />;
            })}
          </g>
        );
      const d = 30 + e * 80;
      return (
        <g
          key={k}
          transform={`translate(${(tx + Math.sin(dir) * d).toFixed(1)} ${(ty - Math.cos(dir) * d).toFixed(1)}) rotate(${(side * (14 - 22 * e)).toFixed(2)}) scale(${(0.7 + 0.5 * Math.min(1, age / 3)).toFixed(3)})`}
          opacity={fade}
          stroke={SEPIA}
          strokeLinecap="round"
        >
          <ellipse cx={0} cy={0} rx={11} ry={8} fill={SEPIA} stroke="none" transform="rotate(-20)" />
          <path d="M10 -3 L10 -46" fill="none" strokeWidth={4.5} />
          <path d="M10 -46 Q28 -36 22 -17" fill="none" strokeWidth={4.5} />
        </g>
      );
    })}
  </svg>
);

const HookTableau: React.FC<{ tl: SetProps['tl']; scene: SetProps['scene']; f: number; fps: number }> = ({ tl, scene, f, fps }) => {
  const beat = scene.beats[0];
  const t = f - scene.from;
  const lines: CoverLine[] = scene.props?.lines ?? COVER;
  const flipAt = (cue(scene, 'portrait_flip') ?? scene.from + 36) - scene.from;
  const slamAt = (cue(scene, 'bars_slam') ?? scene.from + 45) - scene.from;
  const tailAt = (saidAt(beat, 'ba cặp') ?? scene.from + 64) - scene.from;

  const zoom = interpolate(t, [0, 84], [1, 1.15], EASE_OUT) + interpolate(t, [0, 60], [0, 0.1], EASE_OUT);
  const panY = interpolate(t, [0, 60], [0, -30], EASE_OUT);
  const fg = interpolate(t, [0, 84], [0.965, 1], EASE_OUT);
  const swing = hookSwing;
  const bob = t >= 1 && t < 1 + HOOK_TICKS * 8 ? 14 * Math.exp(-((t - 1) % 8) / 2.4) : 0;
  const flipP = interpolate(t, [flipAt, flipAt + 8], [0, 1], EASE_IO);
  const jailed = flipP >= 0.5;
  const k = t >= 1 ? Math.floor((t - 1) / 8) : -1;
  const hot = k < 0 ? -1 : k % (jailed ? 4 : 3);
  const pulse = k < 0 ? 0 : Math.exp(-(t - 1 - k * 8) / 3);

  const launch = flipAt - 9;
  const la = (swing(launch) * Math.PI) / 180;
  const u = ramp(t, launch, flipAt);
  const dotX = lerp(u, 211 + 273 * Math.sin(la), 597);
  const dotY = lerp(u, 765 - 273 * Math.cos(la), 842) - 150 * Math.sin(Math.PI * u);
  const slam = t >= slamAt ? Math.exp(-(t - slamAt) / 4) : 0;
  const tp = pop(t, tailAt, fps, 300, 12);

  return (
    <AbsoluteFill>
      <Desk f={t} zoom={zoom} panX={interpolate(t, [0, 84], [0, -16], EASE_OUT)} panY={panY} />
      <SunSweep t={t} />
      <AbsoluteFill style={{ transform: `scale(${fg.toFixed(4)})`, transformOrigin: '540px 700px' }}>
        <div style={{ position: 'absolute', left: 66, top: 452 }}>
          <Metronome angle={swing(t)} w={290} weight={0.42} ghosts={[swing(t - 1), swing(t - 2)]} />
        </div>
        <BeatMarks t={t} />
        <div style={{ position: 'absolute', left: 372, top: 384, width: 558, height: 584, transform: `rotate(1.2deg) scale(${(1 + slam * 0.025).toFixed(3)})`, zIndex: 20 }}>
          <Flip
            p={flipP}
            front={<HookFace jailed={false} t={t} hot={hot} pulse={pulse} slamAt={slamAt} />}
            back={<HookFace jailed t={t} hot={hot} pulse={pulse} slamAt={slamAt} />}
          />
        </div>
        {t >= launch && t < flipAt + 1 && (
          <div
            style={{
              position: 'absolute',
              left: dotX - 26,
              top: dotY - 26,
              width: 52,
              height: 52,
              boxSizing: 'border-box',
              borderRadius: 26,
              backgroundColor: SON,
              border: `4px solid ${SEPIA}`,
              color: CREAM,
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 26,
              lineHeight: 1,
              paddingTop: 4,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${(1 + 0.5 * Math.sin(Math.PI * u)).toFixed(3)})`,
              zIndex: 36,
            }}
          >
            +1
          </div>
        )}
        <Po
          tl={tl}
          mood={beat.po}
          k={t}
          left={62}
          top={968}
          size={400}
          dx={Math.sin(t * 2.3) * 4 + Math.sin((t - slamAt) * 2.6) * 12 * slam}
          dy={bob}
          rot={Math.sin(t * 1.1) * 1.5 - slam * 5}
        />
        <Seal
          f={t}
          fps={fps}
          at={flipAt + 2}
          left={506}
          top={1012}
          width={404}
          rot={-6}
          lines={[
            { t: '+1 PHÁCH', size: 72 },
            { t: 'là đổi nghĩa!', size: 38, hand: true },
          ]}
        />
        {t >= tailAt && (
          <div
            style={{
              position: 'absolute',
              left: 500,
              top: 1238,
              boxSizing: 'border-box',
              backgroundColor: CREAM,
              border: `4px solid ${SEPIA}`,
              borderBottom: `9px solid ${BRASS}`,
              borderRadius: 8,
              boxShadow: `5px 6px 0 ${SHADOW}`,
              padding: '12px 18px 4px',
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 42,
              lineHeight: 1,
              color: INDIGO,
              whiteSpace: 'nowrap',
              transform: `rotate(${lerp(tp, 12, 3).toFixed(2)}deg) scale(${lerp(tp, 0.4, 1).toFixed(3)})`,
              zIndex: 34,
            }}
          >
            3 CẶP CỰC DỄ LÚ
          </div>
        )}
      </AbsoluteFill>
      <Cover lines={lines} beat={beat} f={f} fps={fps} />
    </AbsoluteFill>
  );
};

const Glare: React.FC<{ f: number; at: number; eyes: [number, number][]; targets: [number, number][] }> = ({ f, at, eyes, targets }) => {
  if (f < at) return null;
  const q = interpolate(f, [at, at + 5], [0, 1], EASE_OUT);
  const flick = 0.8 + 0.2 * Math.sin(f * 1.7);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0, zIndex: 33, pointerEvents: 'none' }}>
      {eyes.map(([ex, ey], i) => {
        const [tx, ty] = targets[i] ?? targets[0];
        const x = lerp(q, ex, tx);
        const y = lerp(q, ey, ty);
        const len = Math.hypot(tx - ex, ty - ey) || 1;
        const nx = (-(ty - ey) / len) * 9 * flick;
        const ny = ((tx - ex) / len) * 9 * flick;
        return (
          <g key={i}>
            <polygon
              points={`${(ex + nx).toFixed(1)},${(ey + ny).toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)} ${(ex - nx).toFixed(1)},${(ey - ny).toFixed(1)}`}
              fill={SON}
              stroke={SEPIA}
              strokeWidth={2.5}
              strokeLinejoin="round"
            />
            {q >= 1 && (
              <path
                d="M0 -22 L5 -6 L20 -10 L9 2 L18 16 L2 9 L-8 22 L-7 6 L-22 2 L-8 -5 Z"
                transform={`translate(${tx} ${ty}) rotate(${f * 9 + i * 40}) scale(${flick})`}
                fill={SON}
                stroke={SEPIA}
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
};

const PairPhase: React.FC<PhaseProps & { def: PairDef }> = ({ tl, scene, f, fps, beat, def }) => {
  const bA = scene.beats[0];
  const bB = scene.beats[1] ?? bA;
  const staffAt = cue(scene, def.cues.staff) ?? scene.from;
  const countAt = (def.cues.count ? cue(scene, def.cues.count) : undefined) ?? saidAt(bA, def.countWord) ?? staffAt + 22;
  const revealA = cue(scene, def.cues.revealA) ?? bA.to - 20;
  const stretchAt = cue(scene, def.cues.stretch) ?? bB.from + 1;
  const revealB = cue(scene, def.cues.revealB) ?? bB.to - 24;
  const extraAt = def.cues.extra ? cue(scene, def.cues.extra) : undefined;

  const nA = def.a.moras.length;
  const nB = def.b.moras.length;
  const cellW = Math.min(136, Math.floor(488 / nB));
  const maxChars = Math.max(...def.b.moras.map((m) => m.k.length));
  const kana = Math.min(84, Math.floor(maxChars > 1 ? cellW / 1.9 : cellW - 22));
  const kindsA = def.a.moras.map((m) => m.kind);
  const kindsB = def.b.moras.map((m) => m.kind);
  const jaPass = (b: BeatT, kinds: MoraKind[]): Pass[] =>
    b.ja && b.ja.to > b.ja.from ? [{ at: b.ja.from + 2, d: Math.max(3, (b.ja.to - b.ja.from - 4) / kinds.length), kinds }] : [];

  const passesA: Pass[] = [...jaPass(bA, kindsA), { at: countAt, d: 5, kinds: kindsA }];
  const insAt = stretchAt + 6;
  const g = interpolate(f, [insAt, insAt + 12], [0, 1], { ...CLAMP, easing: Easing.out(Easing.back(1.6)) });
  const grow = def.b.moras.map((_, i) => (i === def.ins ? g : 1));
  const jaB = jaPass(bB, kindsB);
  const quickAt = insAt + 16;
  const quickOk = !bB.ja || quickAt + nB * 5 + 2 <= bB.ja.from;
  const passesB: Pass[] = f < stretchAt ? [] : [...jaB, ...(quickOk ? [{ at: quickAt, d: 5, kinds: kindsB }] : [])];
  const angle = needleAngle(f, [...passesA, ...passesB]);

  const inA = sp(f, staffAt, fps, 300, 18);
  const inB = interpolate(f, [stretchAt, stretchAt + 6], [0, 1], EASE_OUT);
  const flipP = interpolate(f, [revealB - 8, revealB], [0, 1], EASE_IO);
  const tp = pop(f, scene.from, fps, 260, 14);
  const np = pop(f, countAt, fps, 320, 12);
  const np2 = pop(f, insAt + 6, fps, 320, 11);
  const hop = beat.from > scene.from ? -24 * Math.exp(-(f - beat.from) / 4) : 0;
  const hitB = f >= revealB ? Math.exp(-(f - revealB) / 5) : 0;
  const poLeft = def.poLeft ? 140 : 548;
  const sealLeft = def.poLeft ? 536 : 136;
  const eyeY = TIER_B_TOP + 128;
  const side = Math.abs(angle) / 30;

  return (
    <AbsoluteFill>
      <Desk f={f} zoom={1 + 0.03 * ramp(f, scene.from, scene.to)} />
      <div style={{ position: 'absolute', left: 132, top: 138, zIndex: 10 }}>
        <Metronome angle={angle} w={176} />
      </div>
      {(['TÍCH', 'TẮC'] as const).map((w, i) => {
        const on = (i === 0 ? angle < 0 : angle > 0) ? Math.max(0, (side - 0.7) / 0.3) : 0;
        return (
          <div
            key={w}
            style={{
              position: 'absolute',
              left: i === 0 ? 126 : 252,
              top: 142,
              fontFamily: HAND,
              fontWeight: 700,
              fontSize: 27,
              lineHeight: 1,
              color: on > 0.4 ? SON : FAINT,
              transform: `scale(${(1 + on * 0.22).toFixed(3)}) rotate(${i === 0 ? -8 : 8}deg)`,
              zIndex: 11,
            }}
          >
            {w}
          </div>
        );
      })}

      <div style={{ position: 'absolute', left: 340, top: 196, width: 596, zIndex: 12 }}>
        <div
          style={{
            fontFamily: HAND,
            fontWeight: 700,
            fontSize: 42,
            lineHeight: 1.1,
            color: INDIGO,
            whiteSpace: 'nowrap',
            transform: `translateX(${lerp(tp, 60, 0).toFixed(1)}px)`,
            WebkitTextStroke: `8px ${CREAM}`,
            paintOrder: 'stroke fill',
          }}
        >
          {def.title}
        </div>
        <svg width={420} height={14} viewBox="0 0 420 14" style={{ display: 'block', marginTop: 2 }}>
          <path d="M4 8 Q110 0 210 7 T416 6" fill="none" stroke={BRASS} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tp} />
        </svg>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, height: 112, fontFamily: FONT, fontWeight: 800, lineHeight: 1, whiteSpace: 'nowrap' }}>
          {f >= countAt && (
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, color: SEPIA, transform: `scale(${lerp(np, 0.4, 1).toFixed(3)})`, transformOrigin: '0% 60%' }}>
              <span style={{ fontSize: 100, WebkitTextStroke: `8px ${CREAM}`, paintOrder: 'stroke fill' }}>{nA}</span>
              <span style={{ fontSize: 34, WebkitTextStroke: `6px ${CREAM}`, paintOrder: 'stroke fill' }}>PHÁCH</span>
            </div>
          )}
          {f >= insAt + 6 && (
            <>
              <svg width={54} height={40} viewBox="0 0 54 40" style={{ display: 'block', transform: `scale(${np2.toFixed(3)})` }}>
                <path d="M4 20 L40 20 M28 8 L42 20 L28 32" fill="none" stroke={SON} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, color: SON, transform: `scale(${lerp(np2, 0.4, 1).toFixed(3)}) rotate(${lerp(np2, 8, 0).toFixed(2)}deg)`, transformOrigin: '0% 60%' }}>
                <span style={{ fontSize: 100, WebkitTextStroke: `8px ${CREAM}`, paintOrder: 'stroke fill' }}>{nB}</span>
                <span style={{ fontSize: 34, WebkitTextStroke: `6px ${CREAM}`, paintOrder: 'stroke fill' }}>PHÁCH</span>
              </div>
            </>
          )}
        </div>
      </div>

      <Tier
        top={TIER_A_TOP}
        z={16}
        dy={lerp(inA, -46, 0)}
        rot={lerp(inA, -2.5, 0)}
        scale={lerp(inA, 1.05, 1)}
        f={f}
        fps={fps}
        word={def.a}
        cellW={cellW}
        kana={kana}
        passes={passesA}
        write={staffAt + 4}
        count={nA}
        countAt={countAt}
        meaningAt={revealA}
      >
        <Frame>
          {f < revealA ? (
            <Unknown />
          ) : (
            <div style={{ transform: `scale(${lerp(sp(f, revealA, fps, 320, 14), 0.5, 1).toFixed(3)})`, transformOrigin: '50% 70%' }}>
              <Art kind={def.a.art} w={200} f={f - revealA} />
            </div>
          )}
        </Frame>
      </Tier>

      {f >= stretchAt && (
        <Tier
          top={TIER_B_TOP}
          z={14}
          dy={lerp(inB, -(TIER_H + 12), 0) + Math.sin((f - revealB) * 2.4) * 7 * hitB}
          scale={1 + hitB * 0.025}
          accent
          f={f}
          fps={fps}
          word={def.b}
          grow={grow}
          cellW={cellW}
          kana={kana}
          passes={passesB}
          solid
          count={g > 0.5 ? nB : nA}
          countAt={stretchAt}
          countHot={g > 0.5}
          meaningAt={revealB}
        >
          <Flip
            p={flipP}
            front={
              <Frame>
                <Unknown kind={def.a.art} />
              </Frame>
            }
            back={
              <Frame tone="#F3E3C6">
                <Art kind={def.b.art} w={200} f={f - revealB} />
                {def.b.art === 'prisoner' && <Bars f={f} at={revealB} w={200} h={258} />}
                {def.b.art === 'stamp' && <Postmark f={f} fps={fps} at={revealB + 5} />}
              </Frame>
            }
          />
        </Tier>
      )}

      {extraAt !== undefined && (
        <Glare
          f={f}
          at={extraAt}
          eyes={[
            [796, eyeY],
            [834, eyeY],
          ]}
          targets={[
            [384, 1090],
            [318, 1146],
          ]}
        />
      )}

      <Po
        tl={tl}
        mood={beat.po}
        k={f - beat.from}
        left={poLeft}
        top={1012}
        size={352}
        flip={def.poLeft}
        dy={hop + lerp(sp(f, scene.from, fps, 260, 16), 60, 0)}
        dx={extraAt !== undefined && f >= extraAt ? Math.sin((f - extraAt) * 2.6) * 10 * Math.exp(-(f - extraAt) / 7) : 0}
        rot={def.poLeft ? 3 : -2}
      />
      <Seal
        f={f}
        fps={fps}
        at={insAt + 10}
        left={sealLeft}
        top={1066}
        width={380}
        rot={def.poLeft ? 5 : -6}
        lines={[
          { t: def.seal[0], size: fitSize(def.seal[0], 330, 68) },
          { t: def.seal[1], size: 38, hand: true },
        ]}
      />
    </AbsoluteFill>
  );
};

const Rule: React.FC<{ f: number; fps: number; at: number; top: number; kinds: MoraKind[]; children: React.ReactNode }> = ({ f, fps, at, top, kinds, children }) => {
  if (f < at) return null;
  const p = sp(f, at, fps, 300, 16);
  return (
    <div
      style={{
        position: 'absolute',
        left: CX0,
        top,
        width: CW,
        height: 98,
        boxSizing: 'border-box',
        backgroundColor: CREAM,
        border: `4px solid ${SEPIA}`,
        borderLeft: `14px solid ${BRASS}`,
        borderRadius: 10,
        boxShadow: `5px 6px 0 ${SHADOW}`,
        padding: '0 14px',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        transform: `translateX(${lerp(p, 120, 0).toFixed(1)}px) rotate(${lerp(p, 3, 0).toFixed(2)}deg)`,
        zIndex: 18,
      }}
    >
      <DotLine kinds={kinds} r={13} gap={42} lines />
      <div style={{ display: 'flex', alignItems: 'center', gap: 9, fontFamily: FONT, fontWeight: 800, fontSize: 38, lineHeight: 1, paddingTop: 6, color: SEPIA, whiteSpace: 'nowrap' }}>
        {children}
      </div>
    </div>
  );
};

const TipPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps }) => {
  const beat = scene.beats[0];
  const t0 = cue(scene, 'tip_metro') ?? scene.from;
  const beatCue = cue(scene, 'tip_beat') ?? scene.from + 85;
  const doneAt = cue(scene, 'tip_done') ?? scene.to - 22;
  const r1 = saidAt(beat, 'kéo dài') ?? beatCue + 24;
  const r2 = saidAt(beat, 'khựng') ?? r1 + 18;
  const PERIOD = 12;
  const u = (f - t0) / PERIOD;
  const angle = -30 * Math.cos(Math.PI * u);
  const k = Math.max(0, Math.floor(u));
  const pulse = f >= t0 ? Math.exp(-(f - (t0 + k * PERIOD)) / 3.5) : 0;
  const leftSide = k % 2 === 0;
  const enter = sp(f, scene.from, fps, 240, 15);
  const ring = f >= beatCue ? Math.exp(-(f - beatCue) / 7) : 0;
  const n1 = pop(f, scene.from + 16, fps, 280, 13);
  const n2 = pop(f, beatCue, fps, 300, 12);
  const done = f >= doneAt ? Math.exp(-(f - doneAt) / 6) : 0;

  return (
    <AbsoluteFill>
      <Desk f={f} zoom={1.03 - 0.03 * ramp(f, scene.from, scene.to)} />
      <div
        style={{
          position: 'absolute',
          left: CX0,
          top: 124,
          fontFamily: HAND,
          fontWeight: 700,
          fontSize: 44,
          lineHeight: 1.2,
          color: INDIGO,
          whiteSpace: 'nowrap',
          WebkitTextStroke: `8px ${CREAM}`,
          paintOrder: 'stroke fill',
          transform: `translateX(${lerp(enter, -50, 0).toFixed(1)}px)`,
        }}
      >
        Mẹo nhớ cực nhanh
      </div>

      {ring > 0.03 && (
        <div
          style={{
            position: 'absolute',
            left: 530 - 170 - (1 - ring) * 90,
            top: 420 - 170 - (1 - ring) * 90,
            width: 340 + (1 - ring) * 180,
            height: 340 + (1 - ring) * 180,
            boxSizing: 'border-box',
            borderRadius: '50%',
            border: `${(3 + ring * 9).toFixed(1)}px solid ${BRASS}`,
            opacity: ring,
          }}
        />
      )}
      <div style={{ position: 'absolute', left: 380, top: 200, transform: `scale(${lerp(enter, 0.6, 1).toFixed(3)})`, transformOrigin: '50% 100%', zIndex: 14 }}>
        <Metronome angle={angle} w={300} ghosts={[-30 * Math.cos(Math.PI * (u - 1 / PERIOD))]} />
      </div>
      {(['TÍCH', 'TẮC'] as const).map((w, i) => {
        const on = (i === 0) === leftSide ? pulse : 0;
        return (
          <div
            key={w}
            style={{
              position: 'absolute',
              left: i === 0 ? CX0 : 700,
              top: 300,
              width: 236,
              textAlign: 'center',
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 76,
              lineHeight: 1,
              color: (i === 0) === leftSide ? SON : FAINT,
              WebkitTextStroke: `8px ${CREAM}`,
              paintOrder: 'stroke fill',
              transform: `scale(${(1 + on * 0.26).toFixed(3)}) rotate(${i === 0 ? -6 : 6}deg)`,
              zIndex: 15,
            }}
          >
            {w}
          </div>
        );
      })}
      <div
        style={{
          position: 'absolute',
          left: CX0,
          top: 470,
          width: 236,
          textAlign: 'center',
          fontFamily: HAND,
          fontWeight: 700,
          fontSize: 38,
          lineHeight: 1.15,
          color: SEPIA,
          WebkitTextStroke: `7px ${CREAM}`,
          paintOrder: 'stroke fill',
          transform: `scale(${n1.toFixed(3)}) rotate(-3deg)`,
        }}
      >
        tiếng Nhật
        <br />
        đếm phách
      </div>
      {f >= beatCue && (
        <div
          style={{
            position: 'absolute',
            left: 706,
            top: 462,
            width: 224,
            boxSizing: 'border-box',
            backgroundColor: CREAM,
            border: `4px solid ${SEPIA}`,
            borderBottom: `9px solid ${BRASS}`,
            borderRadius: 8,
            boxShadow: `5px 6px 0 ${SHADOW}`,
            padding: '12px 8px 4px',
            textAlign: 'center',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 38,
            lineHeight: 1.08,
            color: INDIGO,
            transform: `scale(${lerp(n2, 0.4, 1).toFixed(3)}) rotate(${lerp(n2, 14, 3).toFixed(2)}deg)`,
            zIndex: 16,
          }}
        >
          ĐỀU TỪNG
          <br />
          PHÁCH
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          left: CX0,
          top: 668,
          width: CW,
          height: 88,
          boxSizing: 'border-box',
          backgroundColor: CREAM,
          border: `4px solid ${SEPIA}`,
          borderRadius: 10,
          boxShadow: `5px 6px 0 ${SHADOW}`,
          transform: `translateY(${lerp(enter, 40, 0).toFixed(1)}px)`,
          zIndex: 17,
        }}
      >
        <svg width={804} height={80} viewBox="0 0 804 80" style={{ display: 'block' }}>
          {[0, 1, 2, 3, 4].map((j) => (
            <line key={j} x1={10} x2={794} y1={14 + j * 13} y2={14 + j * 13} stroke={SEPIA} strokeWidth={2.5} opacity={0.7} />
          ))}
          <rect x={24} y={25} width={8} height={30} fill={SEPIA} />
          <rect x={38} y={25} width={8} height={30} fill={SEPIA} />
          <line x1={780} x2={780} y1={14} y2={66} stroke={SEPIA} strokeWidth={2.5} />
          <line x1={789} x2={789} y1={14} y2={66} stroke={SEPIA} strokeWidth={7} />
          {Array.from({ length: 8 }, (_, i) => {
            const cx = 104 + i * 88;
            const hot = f >= t0 && k % 8 === i;
            const inked = f >= t0 && (k >= 8 || k >= i);
            const p = hot ? pulse : 0;
            return (
              <g key={i}>
                {p > 0.03 && <circle cx={cx} cy={40} r={20 + (1 - p) * 20} fill="none" stroke={BRASS} strokeWidth={4 * p + 1} opacity={p} />}
                <circle cx={cx} cy={40} r={15 + p * 6} fill={inked ? (hot ? SON : SEPIA) : CREAM} stroke={SEPIA} strokeWidth={5} />
              </g>
            );
          })}
        </svg>
      </div>

      <Rule f={f} fps={fps} at={r1} top={772} kinds={['note', 'long']}>
        <span>TRƯỜNG ÂM (</span>
        <svg width={56} height={22} viewBox="0 0 56 22" style={{ display: 'block', marginBottom: 6 }}>
          <rect x={2} y={3} width={52} height={16} rx={8} fill={SON} stroke={SEPIA} strokeWidth={3} />
        </svg>
        <span>) =</span>
        <span style={{ color: SON }}>+1 PHÁCH</span>
      </Rule>
      <Rule f={f} fps={fps} at={r2} top={882} kinds={['note', 'stop', 'note']}>
        <span>ÂM NGẮT (</span>
        <span style={{ fontFamily: JP_SANS, fontWeight: 900, color: SON, marginBottom: 8 }}>っ</span>
        <span>) =</span>
        <span style={{ color: SON }}>KHỰNG 1 PHÁCH</span>
      </Rule>

      <Po
        tl={tl}
        mood={beat.po}
        k={f - beat.from}
        left={140}
        top={1006}
        size={356}
        dy={lerp(sp(f, scene.from, fps, 260, 16), 60, 0) - 26 * done}
        rot={-2 + Math.sin((f - doneAt) * 1.4) * 4 * done}
      />
      <Seal
        f={f}
        fps={fps}
        at={doneAt}
        left={520}
        top={1062}
        width={404}
        rot={-6}
        lines={[
          { t: 'ĐỔI NGHĨA', size: 62 },
          { t: 'LIỀN!', size: 78 },
        ]}
      />
    </AbsoluteFill>
  );
};

const Medal: React.FC<{ kind: ArtKind; scale: number }> = ({ kind, scale }) => {
  const whole = kind === 'hand' || kind === 'stamp';
  return (
    <div
      style={{
        position: 'relative',
        flex: '0 0 68px',
        width: 68,
        height: 68,
        boxSizing: 'border-box',
        borderRadius: 34,
        border: `3.5px solid ${SEPIA}`,
        backgroundColor: WASH,
        overflow: 'hidden',
        transform: `scale(${scale.toFixed(3)})`,
      }}
    >
      <Art kind={kind} w={whole ? 50 : 104} style={{ position: 'absolute', left: whole ? 5.5 : -21.5, top: whole ? -1.5 : -16 }} />
      {kind === 'prisoner' && <Bars f={100000} at={0} w={61} h={61} />}
    </div>
  );
};

const SummaryRow: React.FC<{ def: PairDef; i: number; f: number; fps: number; at: number; popAt: number }> = ({ def, i, f, fps, at, popAt }) => {
  const p = sp(f, at, fps, 280, 17);
  const bounce = (j: number) => {
    const t = f - popAt - (i * 2 + j) * 2;
    return t < 0 ? 1 : 1 + 0.3 * Math.exp(-t / 5) * Math.cos(t * 0.9);
  };
  const block = (word: WordDef, accent: boolean, j: number) => (
    <div style={{ flex: accent ? '1 1 auto' : '0 0 292px', display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 70 }}>
        <div style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 54, lineHeight: 1, whiteSpace: 'nowrap', color: SEPIA }}>
          {word.moras.map((m, n) => (
            <span key={n} style={{ color: m.kind === 'note' ? SEPIA : SON }}>
              {m.k}
            </span>
          ))}
        </div>
        <Medal kind={word.art} scale={bounce(j)} />
      </div>
      <DotLine kinds={word.moras.map((m) => m.kind)} r={9} gap={34} />
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, lineHeight: 1, paddingTop: 4, color: accent ? SON : SEPIA, whiteSpace: 'nowrap' }}>{word.meaning}</div>
    </div>
  );
  return (
    <div
      style={{
        position: 'absolute',
        left: CX0,
        top: 196 + i * 188,
        width: CW,
        height: 176,
        boxSizing: 'border-box',
        backgroundColor: CREAM,
        border: `4px solid ${SEPIA}`,
        borderRadius: 10,
        boxShadow: `5px 6px 0 ${SHADOW}`,
        padding: '6px 12px 0',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        transform: `translateX(${lerp(p, i % 2 ? -140 : 140, 0).toFixed(1)}px) rotate(${lerp(p, i % 2 ? -3 : 3, 0).toFixed(2)}deg)`,
        zIndex: 16,
      }}
    >
      <div
        style={{
          flex: '0 0 46px',
          height: 46,
          boxSizing: 'border-box',
          borderRadius: 23,
          backgroundColor: BRASS,
          border: `3.5px solid ${SEPIA}`,
          color: SEPIA,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 28,
          lineHeight: 1,
          paddingTop: 4,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {def.no}
      </div>
      {block(def.a, false, 0)}
      <svg width={30} height={120} viewBox="0 0 30 120" style={{ display: 'block', flex: '0 0 30px' }}>
        <path d="M24 6 L6 114" fill="none" stroke={SEPIA} strokeWidth={5} strokeLinecap="round" />
      </svg>
      {block(def.b, true, 1)}
    </div>
  );
};

const OutroPhase: React.FC<PhaseProps> = ({ tl, scene, f, fps, beat }) => {
  const popAt = cue(scene, 'gallery_pop') ?? scene.from + 77;
  const pingAt = cue(scene, 'langoo_ping') ?? scene.to - 44;
  const teaser: string = scene.props?.teaser ?? '';
  const [head, rest = ''] = teaser.split('▸').map((s) => s.trim());
  const cut = rest.indexOf(':');
  const teaserLines = cut > 0 ? [rest.slice(0, cut + 1), rest.slice(cut + 1).trim()] : [rest];
  const q = f >= pingAt ? Math.exp(-(f - pingAt) / 6) : 0;
  const bp = sp(f, scene.from + 16, fps, 280, 16);
  const tp = sp(f, scene.from + 22, fps, 280, 17);
  const cp = sp(f, scene.from + 12, fps, 280, 15);
  const hop = beat.from > scene.from ? -24 * Math.exp(-(f - beat.from) / 4) : 0;

  return (
    <AbsoluteFill>
      <Desk f={f} zoom={1.03} />
      {PAIR_LIST.map((def, i) => (
        <SummaryRow key={def.no} def={def} i={i} f={f} fps={fps} at={scene.from + 1 + i * 5} popAt={popAt} />
      ))}

      {q > 0.03 && (
        <div
          style={{
            position: 'absolute',
            left: 240 - (1 - q) * 46,
            top: 764 - (1 - q) * 30,
            width: 580 + (1 - q) * 92,
            height: 138 + (1 - q) * 60,
            boxSizing: 'border-box',
            border: `${(2 + q * 6).toFixed(1)}px solid ${BRASS}`,
            borderRadius: 22,
            opacity: q,
            zIndex: 19,
          }}
        />
      )}
      {f >= scene.from + 16 && (
        <div
          style={{
            position: 'absolute',
            left: 240,
            top: 764,
            width: 580,
            height: 138,
            boxSizing: 'border-box',
            backgroundColor: CREAM,
            border: `5px solid ${SEPIA}`,
            borderRadius: 14,
            boxShadow: `inset 0 0 0 4px ${CREAM}, inset 0 0 0 8px ${BRASS}, 6px 7px 0 ${SHADOW}`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${(lerp(bp, 0.5, 1) * (1 + 0.08 * q * Math.cos((f - pingAt) * 0.8))).toFixed(3)})`,
            zIndex: 20,
          }}
        >
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 25, lineHeight: 1, letterSpacing: 2, color: SEPIA, paddingTop: 8, whiteSpace: 'nowrap' }}>LUYỆN PHÁT ÂM MIỄN PHÍ</div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 84, lineHeight: 1, color: INDIGO, whiteSpace: 'nowrap' }}>{tl.url || 'langoo.org'}</div>
        </div>
      )}

      {rest.length > 0 && f >= scene.from + 22 && (
        <div
          style={{
            position: 'absolute',
            left: CX0,
            top: 916,
            width: CW,
            height: 84,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            transform: `translateY(${lerp(tp, 40, 0).toFixed(1)}px)`,
            zIndex: 20,
          }}
        >
          <div
            style={{
              backgroundColor: SEPIA,
              color: CREAM,
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 30,
              lineHeight: 1,
              padding: '11px 14px 5px',
              borderRadius: 8,
              whiteSpace: 'nowrap',
            }}
          >
            {head}
          </div>
          <svg width={22} height={26} viewBox="0 0 22 26" style={{ display: 'block' }}>
            <path d="M3 3 L19 13 L3 23 Z" fill={SON} stroke={SEPIA} strokeWidth={3} strokeLinejoin="round" />
          </svg>
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 34,
              lineHeight: 1.12,
              color: SEPIA,
              whiteSpace: 'nowrap',
              WebkitTextStroke: `7px ${CREAM}`,
              paintOrder: 'stroke fill',
            }}
          >
            {teaserLines.map((l, i) => (
              <div key={i} style={{ color: i === teaserLines.length - 1 && teaserLines.length > 1 ? SON : SEPIA }}>
                {l}
              </div>
            ))}
          </div>
        </div>
      )}

      <Po tl={tl} mood={beat.po} k={f - beat.from} left={132} top={1012} size={348} dy={hop + lerp(sp(f, scene.from, fps, 260, 16), 60, 0)} rot={-2} />
      {f >= scene.from + 12 && (
        <div
          style={{
            position: 'absolute',
            left: 506,
            top: 1050,
            width: 424,
            boxSizing: 'border-box',
            backgroundColor: CREAM,
            border: `4px solid ${SEPIA}`,
            borderRadius: 12,
            boxShadow: `5px 6px 0 ${SHADOW}`,
            padding: '12px 12px 14px',
            textAlign: 'center',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 36,
            lineHeight: 1.14,
            color: SEPIA,
            transform: `rotate(2deg) scale(${lerp(cp, 0.5, 1).toFixed(3)})`,
            transformOrigin: '0% 60%',
            zIndex: 22,
          }}
        >
          <div style={{ whiteSpace: 'nowrap' }}>TỪNG ĐỌC NHẦM</div>
          <div style={{ whiteSpace: 'nowrap' }}>
            <span style={{ color: INDIGO }}>CÔ</span> THÀNH <span style={{ color: SON }}>BÀ</span> CHƯA?
          </div>
          <div style={{ height: 78, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 14 }}>
            {f >= popAt && (
              <div
                style={{
                  backgroundColor: SON,
                  color: CREAM,
                  border: `4px solid ${SEPIA}`,
                  borderRadius: 8,
                  boxShadow: `4px 5px 0 ${SEPIA}`,
                  fontSize: 42,
                  lineHeight: 1,
                  padding: '12px 18px 4px',
                  whiteSpace: 'nowrap',
                  transform: `rotate(-4deg) scale(${lerp(sp(f, popAt, fps, 420, 20), 1.35, 1).toFixed(3)})`,
                }}
              >
                THÚ NHẬN ĐI!
              </div>
            )}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const Hn05Metronome: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const hits = (SHAKES[phase] ?? []).map((n) => cue(scene, n));
  const p: PhaseProps = { tl, scene, f, fps, beat };
  const pair = PAIRS[phase];
  const step = STEP[phase];
  const hide = tl.scenes
    .flatMap((s) => s.beats)
    .reduce((m, b) => (b.ytSubNudge === undefined ? m : Math.max(m, interpolate(f, [b.ytSubNudge - 4, b.ytSubNudge, b.ytSubNudge + 78, b.ytSubNudge + 84], [0, 1, 1, 0], CLAMP))), 0);
  const turn = phase === 'outro' ? pageTurn(f, scene.to) : undefined;
  const hookScene = tl.scenes[0];
  const dash = phase === 'hook' ? textOf(beat).indexOf('—') : -1;

  return (
    <AbsoluteFill style={{ backgroundColor: OAK, overflow: 'hidden' }}>
      <InkDefs />
      <AbsoluteFill style={{ clipPath: turn?.old }}>
        <AbsoluteFill style={{ transform: `translate(${shake(f, hits, 8).toFixed(2)}px, ${shake(f + 1, hits, 5).toFixed(2)}px)` }}>
          {phase === 'hook' && <HookTableau tl={tl} scene={scene} f={f} fps={fps} />}
          {pair && <PairPhase {...p} def={pair} />}
          {phase === 'tip' && <TipPhase {...p} />}
          {phase === 'outro' && <OutroPhase {...p} />}
        </AbsoluteFill>
        {step && <Measures step={step.step} label={step.label} hide={hide} />}
        <ScoreCaption beat={beat} f={f} fps={fps} skipTo={phase === 'hook' ? (dash >= 0 ? dash + 1 : textOf(beat).length) : 0} />
      </AbsoluteFill>
      {turn && hookScene && (
        <>
          <AbsoluteFill style={{ clipPath: turn.next }}>
            <HookTableau tl={tl} scene={hookScene} f={hookScene.from} fps={fps} />
          </AbsoluteFill>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0, zIndex: 70, pointerEvents: 'none' }}>
            <defs>
              <linearGradient id="hn05-flap" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#CDBB92" />
                <stop offset="0.45" stopColor={CREAM} />
                <stop offset="1" stopColor="#D9C9A2" />
              </linearGradient>
            </defs>
            <polygon
              points={`${(turn.xt - turn.flap).toFixed(1)},-40 ${turn.xt.toFixed(1)},-40 ${turn.xb.toFixed(1)},1960 ${(turn.xb - turn.flap).toFixed(1)},1960`}
              fill="url(#hn05-flap)"
              stroke={SEPIA}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            {[0.22, 0.4, 0.58, 0.76].map((u) => (
              <line
                key={u}
                x1={turn.xt - turn.flap * u}
                y1={-40}
                x2={turn.xb - turn.flap * u}
                y2={1960}
                stroke={SEPIA}
                strokeWidth={2}
                opacity={0.28}
              />
            ))}
            <line x1={turn.xt} y1={-40} x2={turn.xb} y2={1960} stroke={SEPIA} strokeWidth={8} />
          </svg>
        </>
      )}
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = {
  hn05_metronome: Hn05Metronome,
};
