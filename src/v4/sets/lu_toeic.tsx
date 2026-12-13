// Shared set for Cún Lu's English channel (TOEIC quiz series, 12/2026).
// Each episode brings its own painted world (q.bg) and props (q.props) that react to Lu's words; the quiz card stays
// clean and readable on top. No status bars, badges or decorative labels (owner, 13/12).
// Episode content lives in the first scene: props.q = { mode, bg?, props?, fx?, needle?, ... }. Each scene sets props.phase:
//   hook | listen | ask | reveal | why | outro   (+ optional props.note / props.note2 / props.mark / props.zoomMark / props.word)
// Named cues used: trap, reveal, note, note2, mark, flip, langoo_ping. English audio timing comes from beat.en[k];
// props.enChoice[k] = index of the choice read by the k-th {en} of that beat (-1 = the question itself).
import React from 'react';
import { AbsoluteFill, Img, interpolate, random, staticFile } from 'remotion';
import { ConfettiBurst, ImpactFlash } from '../fx';
import { Caption, LuMood, LuSprite, SetProps, beatAt, shake } from '../kit';
import { FONT } from '../ui';
import { CLAMP, cueMap, easeOut, lerp, sp } from './cap';

const ART = 'episodes/lu-toeic/art/';
const INK = '#2A1C13';
const CREAM = '#FFF8EA';
const GREEN = '#2E8B57';
const RED = '#C8372D';
const AMBER = '#F2B53A';
const BLUE = '#1F4E8C';
const LETTERS = ['A', 'B', 'C', 'D'];
const BLANK = '____';

type Mode = 'p5' | 'p2' | 'p1' | 'vocab' | 'pron';
type Mark = { x: number; y: number; r: number };
type PronWord = { w: string; ipa: string; vi?: string; stress?: number; syl?: string[] };
type PropT = {
  img: string;
  x: number;
  y: number;
  w: number;
  when?: string; // '@phase' | cue name | beat id ; missing = from frame 0
  until?: string;
  motion?: 'drop' | 'pop' | 'slideL' | 'slideR' | 'rise' | 'fly';
  idle?: 'float' | 'shake' | 'swing' | 'ring' | 'none';
  rot?: number;
  label?: string;
  labelY?: number;
  front?: boolean;
  flip?: boolean;
};
type QData = {
  mode: Mode;
  bg?: string;
  props?: PropT[];
  fx?: string[];
  needle?: { x: number; y: number; len: number; from: number; to: number; at: string };
  sentence?: string;
  question?: string;
  choices?: string[];
  answer?: number;
  clue?: string;
  trap?: number;
  trapWords?: string[];
  photo?: string;
  marks?: Mark[];
  words?: string[];
  diff?: number[];
  pron?: PronWord[];
};
type BeatT = ReturnType<typeof beatAt>;

const CARD = { x: 50, y: 250, w: 980, h: 640 };

/** painted background, cover-fit, with a slow drift so the frame never sits still */
const Bg: React.FC<{ src: string; f: number; zoom: number; dx: number; blur?: number; dim?: number }> = ({ src, f, zoom, dx, blur = 0, dim = 0 }) => (
  <AbsoluteFill style={{ transform: `translateX(${dx + Math.sin(f / 90) * 10}px) scale(${zoom + 0.02 * Math.sin(f / 140)})`, transformOrigin: '540px 760px' }}>
    <Img src={staticFile(src)} style={{ position: 'absolute', left: -40, top: -40, width: 1160, height: 2000, objectFit: 'cover', filter: blur ? `blur(${blur}px)` : undefined }} />
    {dim > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(20,14,10,${dim})` }} />}
  </AbsoluteFill>
);

const enAt = (beat: BeatT, f: number) => (beat.en ?? []).findIndex((e) => f >= e.from && f < e.to);

const Circled: React.FC<{ p: number; color?: string; children: React.ReactNode }> = ({ p, color = RED, children }) => (
  <span style={{ position: 'relative', display: 'inline-block' }}>
    {children}
    {p > 0 && (
      <svg viewBox="0 0 100 50" preserveAspectRatio="none" style={{ position: 'absolute', left: '-14%', top: '-22%', width: '128%', height: '144%', overflow: 'visible' }}>
        <path d="M8 26 C 6 6, 92 2, 95 24 C 97 46, 10 50, 6 28 C 5 18, 30 6, 52 7" fill="none" stroke={color} strokeWidth={4.5} strokeLinecap="round" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, p)} />
      </svg>
    )}
  </span>
);

const Sentence: React.FC<{ text: string; fill?: string; fillP: number; clue?: string; clueP: number; size: number; trapWords?: string[]; trapP?: number }> = ({ text, fill, fillP, clue, clueP, size, trapWords = [], trapP = 0 }) => (
  <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.3, color: INK, textAlign: 'center' }}>
    {text.split(' ').map((tok, i) => {
      const bare = tok.replace(/[^A-Za-z0-9']/g, '').toLowerCase();
      if (tok.includes(BLANK)) {
        const tail = tok.replace(BLANK, '');
        return (
          <span key={i}>
            <span style={{ display: 'inline-block', minWidth: size * 3.2, borderBottom: `${Math.round(size / 11)}px solid ${fillP > 0 ? GREEN : INK}`, textAlign: 'center', color: GREEN, fontWeight: 800 }}>
              <span style={{ display: 'inline-block', transform: `scale(${fillP > 0 ? lerp(Math.min(1.2, fillP), 0.3, 1) : 0})` }}>{fill ?? '\u00a0'}</span>
            </span>
            {tail}{' '}
          </span>
        );
      }
      const isClue = clue && bare === clue.toLowerCase();
      const isTrap = trapWords.some((w) => bare.startsWith(w.toLowerCase()));
      const word = isTrap && trapP > 0 ? <span style={{ color: RED, borderBottom: `5px solid ${RED}` }}>{tok}</span> : tok;
      return (
        <span key={i}>
          {isClue ? <Circled p={clueP}>{word}</Circled> : word}{' '}
        </span>
      );
    })}
  </div>
);

type ChoiceState = { lit: number; reveal: number; revealAt: number; ans: number; trapX: number; trap?: number };
const Choice: React.FC<{ i: number; text: string; st: ChoiceState; size: number; w: number; h: number; f: number }> = ({ i, text, st, size, w, h, f }) => {
  const right = i === st.ans;
  const rv = Math.min(1, st.reveal);
  const wrong = !right ? rv : 0;
  const lit = st.lit === i;
  const bg = right && rv > 0 ? GREEN : lit ? '#FFE9A8' : CREAM;
  const fg = right && rv > 0 ? '#FFFFFF' : INK;
  const xP = st.trap === i ? Math.min(1, st.trapX) : 0;
  const k = f - st.revealAt;
  const knock = wrong > 0 ? Math.exp(-k / 6) * Math.sin(k * 1.3) * 6 : 0;
  return (
    <div
      style={{
        position: 'relative',
        width: w,
        height: h,
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        padding: '0 22px',
        boxSizing: 'border-box',
        backgroundColor: bg,
        border: `5px solid ${INK}`,
        borderRadius: 20,
        boxShadow: `6px 7px 0 rgba(0,0,0,${0.28 * (1 - wrong)})`,
        opacity: 1 - 0.6 * wrong,
        transform: `translateY(${wrong * 16}px) rotate(${knock + wrong * (i % 2 ? 2 : -2)}deg) scale(${right && rv > 0 ? lerp(rv, 1.16, 1.04) : lit ? 1.05 + 0.012 * Math.sin(f * 0.5) : 1})`,
      }}
    >
      <div style={{ flex: 'none', width: size * 1.15, height: size * 1.15, borderRadius: '50%', border: `4px solid ${fg}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: size * 0.7, color: fg, paddingTop: 4, boxSizing: 'border-box' }}>
        {right && rv > 0 ? '✓' : LETTERS[i]}
      </div>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.12, color: fg, paddingTop: 6, textDecoration: wrong > 0.5 ? `line-through 4px ${RED}` : 'none' }}>{text}</div>
      {xP > 0 && (
        <svg viewBox="0 0 100 100" style={{ position: 'absolute', right: 18, top: '50%', width: h * 0.8, height: h * 0.8, marginTop: -h * 0.4, overflow: 'visible' }}>
          <path d="M15 15 L85 85 M85 15 L15 85" stroke={RED} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - xP} fill="none" />
        </svg>
      )}
    </div>
  );
};

const Countdown: React.FC<{ beat: BeatT; f: number; fps: number; x: number; y: number; size?: number }> = ({ beat, f, fps, x, y, size = 180 }) => {
  const cd = beat.countdown;
  if (!cd) return null;
  const end = cd.from + cd.sec * fps;
  const inP = interpolate(f, [cd.from - 8, cd.from], [0, 1], CLAMP) * interpolate(f, [end, end + 8], [1, 0], CLAMP);
  if (inP <= 0) return null;
  const t = Math.max(0, f - cd.from);
  const left = Math.max(0, 1 - t / (cd.sec * fps));
  const n = Math.max(1, cd.sec - Math.floor(t / fps));
  const pulse = 1 + 0.16 * Math.exp(-((t % fps) / 4));
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: inP, transform: `scale(${pulse}) rotate(${Math.sin(t * 0.9) * 3}deg)`, zIndex: 30 }}>
      <svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0 }}>
        <circle cx={50} cy={50} r={46} fill={CREAM} stroke={INK} strokeWidth={6} />
        <circle cx={50} cy={50} r={38} fill="none" stroke={RED} strokeWidth={10} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - left} transform="rotate(-90 50 50)" />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: size * 0.5, color: INK, paddingTop: size * 0.06 }}>{n}</div>
    </div>
  );
};

const Note: React.FC<{ text?: string; p: number; y: number; f: number; at: number }> = ({ text, p, y, f, at }) => {
  if (!text || p <= 0) return null;
  const k = f - at;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', zIndex: 25 }}>
      <div style={{ backgroundColor: AMBER, border: `5px solid ${INK}`, borderRadius: 18, padding: '12px 34px 4px', fontFamily: FONT, fontWeight: 800, fontSize: 58, color: INK, boxShadow: '7px 8px 0 rgba(0,0,0,0.3)', opacity: Math.min(1, p * 2), transform: `rotate(${-1.5 + Math.exp(-k / 5) * Math.sin(k) * 4}deg) scale(${lerp(Math.min(1.15, p), 0.4, 1)})`, whiteSpace: 'nowrap' }}>
        {text}
      </div>
    </div>
  );
};

const HookTitle: React.FC<{ lines: { t: string; accent?: boolean }[]; y: number; f: number }> = ({ lines, y, f }) => (
  <div style={{ position: 'absolute', left: 30, right: 30, top: y, textAlign: 'center', zIndex: 26 }}>
    {lines.map((l, i) => (
      <div key={i} style={{ fontFamily: FONT, fontWeight: 800, fontSize: 94, lineHeight: 1.22, color: l.accent ? AMBER : '#FFFFFF', WebkitTextStroke: `9px ${INK}`, paintOrder: 'stroke fill', transform: `rotate(${i % 2 ? 1.5 : -1.5}deg) scale(${1 + (l.accent ? 0.035 * Math.sin(f * 0.3) : 0)})` }}>
        {l.t}
      </div>
    ))}
  </div>
);

const Waves: React.FC<{ x: number; y: number; on: boolean; f: number }> = ({ x, y, on, f }) =>
  !on ? null : (
    <svg width={300} height={300} style={{ position: 'absolute', left: x - 150, top: y - 150, overflow: 'visible', zIndex: 5 }}>
      {[0, 1, 2].map((k) => {
        const ph = ((f + k * 7) % 21) / 21;
        return <circle key={k} cx={150} cy={150} r={40 + ph * 100} fill="none" stroke={CREAM} strokeWidth={9} opacity={(1 - ph) * 0.95} />;
      })}
    </svg>
  );

/** painted rain over the whole frame (lu05 "heavy rain") */
const Rain: React.FC<{ f: number; heavy: number }> = ({ f, heavy }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 6, opacity: 0.55 }}>
    {Array.from({ length: Math.round(70 * heavy) }, (_, i) => {
      const x0 = random(`rx${i}`) * 1240 - 80;
      const sp0 = 38 + random(`rs${i}`) * 24;
      const y = ((random(`ry${i}`) * 2100 + f * sp0) % 2100) - 120;
      const x = x0 - ((y + 120) * 0.18);
      return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 54} stroke="#DCE9F5" strokeWidth={3.5} strokeLinecap="round" />;
    })}
  </svg>
);

const Tile: React.FC<{ c: string; x: number; y: number; s: number; hot: number; f: number }> = ({ c, x, y, s, hot, f }) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y - s - hot * 34,
      width: s,
      height: s,
      borderRadius: s * 0.12,
      backgroundColor: hot > 0 ? '#FFD36B' : '#F3E3C2',
      border: `4px solid ${INK}`,
      boxShadow: `0 ${6 + hot * 10}px 0 rgba(0,0,0,0.32)`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: FONT,
      fontWeight: 800,
      fontSize: s * 0.66,
      color: hot > 0 ? RED : INK,
      paddingTop: s * 0.08,
      boxSizing: 'border-box',
      transform: `rotateY(${hot > 0 && hot < 1 ? (1 - hot) * 180 : 0}deg) rotate(${hot * Math.sin(f * 0.4) * 4}deg)`,
    }}
  >
    {c}
  </div>
);

const Rack: React.FC<{ y: number }> = ({ y }) => (
  <div style={{ position: 'absolute', left: 70, width: 940, top: y - 6, height: 34, borderRadius: 8, background: 'linear-gradient(180deg,#B9773F,#8A5025)', border: `4px solid ${INK}`, boxShadow: '0 10px 0 rgba(0,0,0,0.3)' }} />
);

/** one painted prop that enters on a cue and keeps a small idle motion */
const Prop: React.FC<{ p: PropT; at: number; end: number; f: number; fps: number }> = ({ p, at, end, f, fps }) => {
  const inP = at <= 0 ? 1 : sp(f, at, fps, 220, 13);
  if (inP <= 0) return null;
  const outP = end < 1e8 ? interpolate(f, [end, end + 8], [1, 0], CLAMP) : 1;
  if (outP <= 0) return null;
  const k = f - Math.max(0, at);
  let dx = 0;
  let dy = 0;
  let sc = 1;
  let rot = p.rot ?? 0;
  const q = Math.min(1, inP);
  if (p.motion === 'drop') dy = (1 - q) * -900;
  if (p.motion === 'rise') dy = (1 - q) * 700;
  if (p.motion === 'slideL') dx = (1 - q) * -900;
  if (p.motion === 'slideR') dx = (1 - q) * 900;
  if (p.motion === 'pop') sc = lerp(inP, 0.2, 1);
  if (p.motion === 'fly') {
    dx = (1 - q) * -700;
    dy = (1 - q) * 300;
    rot += (1 - q) * -40;
  }
  if (p.idle === 'float') dy += Math.sin(f / 18 + p.x) * 10;
  if (p.idle === 'shake') rot += Math.sin(f * 1.7) * 3 * Math.exp(-k / 40);
  if (p.idle === 'swing') rot += Math.sin(f / 14) * 5;
  if (p.idle === 'ring') rot += Math.sin(f * 2.2) * 7;
  return (
    <div style={{ position: 'absolute', left: p.x, top: p.y, width: p.w, opacity: outP, transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${sc})`, zIndex: p.front ? 22 : 4 }}>
      <Img src={staticFile(ART + 't/' + p.img + '.png')} style={{ width: '100%', transform: p.flip ? 'scaleX(-1)' : undefined, filter: 'drop-shadow(8px 12px 6px rgba(0,0,0,0.35))' }} />
      {p.label && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: `${p.labelY ?? 45}%`, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: p.w * 0.17, color: RED }}>{p.label}</div>
      )}
    </div>
  );
};

const LuToeic: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const q: QData = tl.scenes[0].props?.q ?? { mode: 'p5' };
  const mode = q.mode;
  const C = cueMap(tl);
  const local = f - scene.from;
  const enK = enAt(beat, f);
  const enChoice: number[] = scene.props?.enChoice ?? [];
  const litFromEn = enK >= 0 ? enChoice[enK] ?? -2 : -2;
  const allBeats = tl.scenes.flatMap((s) => s.beats);
  const whenAt = (w?: string) => {
    if (!w) return 0;
    if (w.startsWith('@')) return tl.scenes.find((s) => s.props?.phase === w.slice(1))?.from ?? 1e9;
    const b = allBeats.find((x) => x.id === w);
    return b ? b.from : C.at(w);
  };

  const tRev = C.at('reveal');
  const reveal = sp(f, tRev, fps, 240, 12);
  const trapAt = C.at('trap');
  const trapX = sp(f, trapAt, fps, 200, 16);
  const noteAt = scene.props?.note ? C.at('note', scene.from) : 1e9;
  const note2At = scene.props?.note2 ? C.at('note2', 1e9) : 1e9;
  const noteP = sp(f, noteAt < 1e8 ? noteAt : undefined, fps, 300, 12);
  const note2P = sp(f, note2At < 1e8 ? note2At : undefined, fps, 300, 12);
  const markAt = C.at('mark');
  const markP = interpolate(f, [markAt, markAt + 14], [0, 1], CLAMP);
  const jx = shake(f, [trapAt, tRev, markAt, noteAt < 1e8 ? noteAt : undefined], 12);

  const isOutro = phase === 'outro';
  // camera: hook pulls back from a close shot; the reveal and the tip punch in for a beat
  const hookPull = phase === 'hook' ? interpolate(local, [0, 45], [1.08, 1.0], { ...CLAMP, easing: easeOut }) : 1;
  const punch = (at: number) => (f >= at ? 0.05 * Math.exp(-(f - at) / 10) : 0);
  const cam = hookPull + punch(tRev) + punch(markAt) + punch(trapAt);
  const cd = beat.countdown;
  const ticking = cd ? Math.floor(Math.max(0, f - cd.from) / fps) : -1;
  const litTick = cd && f >= cd.from && f < cd.from + cd.sec * fps ? ticking % (q.choices?.length ?? 1) : -1;
  const st: ChoiceState = { lit: phase === 'ask' ? litTick : litFromEn, reveal: f >= tRev ? reveal : 0, revealAt: tRev, ans: q.answer ?? -1, trapX, trap: q.trap };

  // Lu acts: slides in on each new scene, jumps on the reveal, flinches on the trap
  const enter = phase === 'hook' ? 1 : sp(f, scene.from, fps, 200, 14);
  const jump = f >= tRev ? -80 * Math.abs(Math.sin(Math.min(Math.PI, (f - tRev) / 6))) * (f - tRev < 19 ? 1 : 0) : 0;
  const flinch = shake(f, [trapAt], 10);
  const lu = (pos: { left: number; top: number; size: number; flip?: boolean }) => (
    <div style={{ position: 'absolute', left: pos.left + lerp(Math.min(1, enter), -260, 0) + flinch, top: pos.top + jump, width: pos.size, height: pos.size, transform: pos.flip ? 'scaleX(-1)' : undefined, zIndex: 20 }}>
      <LuSprite mood={(beat.po as LuMood) ?? 'point'} k={f} fps={fps} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
    </div>
  );
  const bgSrc = q.bg ?? ART + 'bg_monitor.png';
  const props = (front: boolean) =>
    (q.props ?? []).filter((p) => !!p.front === front).map((p, i) => <Prop key={i} p={p} at={whenAt(p.when)} end={p.until ? whenAt(p.until) : 1e9} f={f} fps={fps} />);

  // ─────────── outro: one summary card + where to practise ───────────
  if (isOutro) {
    const sm = scene.props?.summary ?? { title: '', rows: [] };
    const p = sp(f, scene.from, fps, 220, 14);
    const pingAt = C.at('langoo_ping');
    const ping = f >= pingAt ? 1 + 0.14 * Math.exp(-(f - pingAt) / 8) : 1;
    const pathP = sp(f, pingAt, fps, 260, 15);
    return (
      <AbsoluteFill style={{ backgroundColor: INK, overflow: 'hidden' }}>
        <Bg src={bgSrc} f={f} zoom={1.1} dx={0} blur={6} dim={0.45} />
        <div style={{ position: 'absolute', left: 60, right: 60, top: 300, opacity: Math.min(1, p * 2), transform: `scale(${lerp(Math.min(1.1, p), 0.8, 1)}) rotate(${(1 - Math.min(1, p)) * -4}deg)` }}>
          <div style={{ backgroundColor: CREAM, border: `6px solid ${INK}`, borderRadius: 26, padding: '34px 40px 30px', boxShadow: '10px 14px 0 rgba(0,0,0,0.4)' }}>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 58, lineHeight: 1.15, color: RED }}>{sm.title}</div>
            {(sm.rows ?? []).map((r: string, i: number) => (
              <div key={i} style={{ marginTop: 20, fontFamily: FONT, fontWeight: 700, fontSize: 50, lineHeight: 1.2, color: INK, opacity: sp(f, scene.from + 10 + i * 10, fps, 260, 15) }}>
                {r}
              </div>
            ))}
          </div>
          <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
            <div style={{ backgroundColor: '#FFD666', border: `6px solid ${INK}`, borderRadius: 20, padding: '8px 40px 0', fontFamily: FONT, fontWeight: 800, fontSize: 86, color: INK, transform: `scale(${ping})` }}>{tl.url}</div>
            {scene.props?.path && (
              <div style={{ opacity: Math.min(1, pathP * 2), transform: `translateY(${(1 - Math.min(1, pathP)) * 20}px)`, backgroundColor: 'rgba(255,248,234,0.95)', borderRadius: 14, padding: '8px 26px 2px', fontFamily: FONT, fontWeight: 800, fontSize: 46, color: BLUE }}>
                {scene.props.path}
              </div>
            )}
          </div>
        </div>
        <ImpactFlash f={f} at={pingAt} cx={540} cy={780} />
        {lu({ left: 500, top: 960, size: 600, flip: true })}
        <AbsoluteFill style={{ zIndex: 40 }}>
          <Caption beat={beat} f={f} fps={fps} bottom={1590} />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // ─────────── mode bodies ───────────
  let body: React.ReactNode = null;
  let luPos = { left: -90, top: 900, size: 680, flip: false };
  let cdPos = { x: 980, y: 260 };
  let noteY = 150;
  let flashAt = { x: 540, y: 600 };

  if (mode === 'p5') {
    const n = q.choices?.length ?? 4;
    body = (
      <div style={{ position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, padding: '40px 34px 0', boxSizing: 'border-box', backgroundColor: 'rgba(255,248,234,0.97)', border: `6px solid ${INK}`, borderRadius: 28, boxShadow: '12px 16px 0 rgba(0,0,0,0.35)' }}>
        <div style={{ height: 270, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Sentence text={q.sentence ?? ''} fill={q.choices?.[q.answer ?? 0]} fillP={f >= tRev ? reveal : 0} clue={q.clue} clueP={markP} size={q.sentence && q.sentence.length > 42 ? 62 : 72} />
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '22px 20px', marginTop: 14 }}>
          {Array.from({ length: n }, (_, i) => (
            <Choice key={i} i={i} text={q.choices![i]} st={st} size={50} w={428} h={118} f={f} />
          ))}
        </div>
      </div>
    );
    noteY = 920;
    flashAt = { x: 540, y: 400 };
  } else if (mode === 'p2' || mode === 'p1') {
    const n = q.choices?.length ?? 3;
    const qShow = mode === 'p2' && (phase !== 'hook' || enK >= 0 || (beat.en?.[0] && f >= beat.en[0].to));
    const qIn = mode === 'p2' ? (phase === 'hook' && beat.en?.[0] ? sp(f, beat.en[0].from, fps, 240, 14) : 1) : 1;
    const listen = enK >= 0;
    const rowsTop = mode === 'p2' ? 620 : 960;
    const rowW = mode === 'p2' ? 900 : 670;
    const rowX = mode === 'p2' ? 90 : 380;
    const rowH = mode === 'p2' ? 132 : 112;
    const zm = scene.props?.zoomMark as number | undefined;
    const mk = zm !== undefined ? q.marks?.[zm] : undefined;
    const zP = mk ? easeOut(interpolate(f, [markAt, markAt + 18], [0, 1], CLAMP)) : 0;
    const ph = { x: 40, y: 230, w: 1000, h: 667 };
    const flash = mode === 'p1' && phase === 'hook' ? interpolate(local, [0, 6], [0.85, 0], CLAMP) : 0;
    body = (
      <>
        {mode === 'p2' && <Waves x={905} y={330} on={listen} f={f} />}
        {mode === 'p2' && qShow && (
          <div style={{ position: 'absolute', left: 50, top: 260, width: 690, minHeight: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: CREAM, border: `5px solid ${INK}`, borderRadius: 22, padding: '20px 30px 10px', boxSizing: 'border-box', boxShadow: '8px 10px 0 rgba(0,0,0,0.3)', transform: `scale(${lerp(Math.min(1, qIn), 0.6, 1)}) rotate(${(1 - Math.min(1, qIn)) * -6}deg)`, opacity: Math.min(1, qIn * 2) }}>
            <Sentence text={q.question ?? ''} fillP={0} clueP={0} size={62} trapWords={q.trapWords} trapP={markP} />
          </div>
        )}
        {mode === 'p1' && q.photo && (
          <div style={{ position: 'absolute', left: ph.x, top: ph.y, width: ph.w, height: ph.h, border: `10px solid ${CREAM}`, borderRadius: 10, overflow: 'hidden', boxShadow: '12px 16px 0 rgba(0,0,0,0.35)', backgroundColor: CREAM, transform: `rotate(${phase === 'hook' ? interpolate(local, [0, 20], [-4, -1], CLAMP) : -1}deg)` }}>
            <div style={{ position: 'absolute', inset: 0, transform: mk ? `scale(${lerp(zP, 1, 1.7)})` : undefined, transformOrigin: mk ? `${mk.x * 100}% ${mk.y * 100}%` : undefined }}>
              <Img src={staticFile(q.photo)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              {(q.marks ?? []).map((m, i) => {
                const show = scene.props?.mark === i || zm === i;
                if (!show || markP <= 0) return null;
                return (
                  <svg key={i} viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', left: `${(m.x - m.r) * 100}%`, top: `${(m.y - m.r * 1.5) * 100}%`, width: `${m.r * 200}%`, height: `${m.r * 300}%`, overflow: 'visible' }}>
                    <path d="M10 52 C 6 10, 92 4, 95 48 C 98 92, 8 96, 6 56 C 5 36, 30 12, 55 10" fill="none" stroke={RED} strokeWidth={5} vectorEffect="non-scaling-stroke" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - markP} />
                  </svg>
                );
              })}
            </div>
            {flash > 0 && <AbsoluteFill style={{ backgroundColor: '#FFFFFF', opacity: flash }} />}
          </div>
        )}
        <div style={{ position: 'absolute', left: rowX, top: rowsTop, width: rowW, display: 'flex', flexDirection: 'column', gap: 22 }}>
          {Array.from({ length: n }, (_, i) => {
            const k = (beat.en ?? []).findIndex((e, j) => enChoice[j] === i);
            const heardAt = k >= 0 && beat.en ? beat.en[k].from : -1;
            const live = phase === 'hook' || phase === 'listen';
            const inP = !live ? 1 : heardAt >= 0 && f >= heardAt ? sp(f, heardAt, fps, 260, 14) : 0;
            return (
              <div key={i} style={{ opacity: Math.min(1, inP * 2), transform: `translateX(${(1 - Math.min(1, inP)) * -120}px) rotate(${mode === 'p2' ? (i - 1) * 0.8 : 0}deg)` }}>
                <Choice i={i} text={q.choices![i]} st={st} size={mode === 'p2' ? 50 : 44} w={rowW} h={rowH} f={f} />
              </div>
            );
          })}
        </div>
      </>
    );
    if (mode === 'p2') {
      cdPos = { x: 905, y: 560 };
      noteY = 140;
      luPos = { left: -80, top: 1000, size: 600, flip: false };
      flashAt = { x: 540, y: 800 };
    } else {
      cdPos = { x: 975, y: 240 };
      noteY = 110;
      luPos = { left: -120, top: 1020, size: 520, flip: false };
      flashAt = { x: 700, y: 1100 };
    }
  } else if (mode === 'vocab') {
    const words = q.words ?? [];
    const s = 92;
    const racks = [700, 1010];
    const flipAt = C.at('flip');
    const tiles = words.map((w, wi) => {
      const letters = [...w];
      const x0 = 540 - (letters.length * (s + 8)) / 2;
      return letters.map((c, i) => {
        const hot = (q.diff ?? []).includes(i) && f >= flipAt ? Math.min(1, sp(f, flipAt + i, fps, 200, 12)) : 0;
        const bob = phase === 'hook' ? Math.max(0, Math.sin((local - i * 3 - wi * 8) / 4)) * 12 * Math.exp(-local / 30) : 0;
        return <Tile key={`${wi}-${i}`} c={c} x={x0 + i * (s + 8)} y={racks[wi] - bob} s={s} hot={hot} f={f} />;
      });
    });
    const pick = q.answer ?? 0;
    body = (
      <>
        <div style={{ position: 'absolute', left: 70, top: 280, width: 940, minHeight: 230, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: CREAM, border: `5px solid ${INK}`, borderRadius: 22, padding: '18px 26px 10px', boxSizing: 'border-box', boxShadow: '8px 10px 0 rgba(0,0,0,0.3)' }}>
          <Sentence text={q.sentence ?? ''} fill={words[pick]} fillP={f >= tRev ? reveal : 0} clue={q.clue} clueP={markP} size={60} />
        </div>
        {racks.map((y, i) => <Rack key={i} y={y} />)}
        {tiles}
        {words.map((w, wi) => {
          const right = wi === pick;
          const rv = f >= tRev ? Math.min(1, reveal) : 0;
          return rv > 0 ? (
            <div key={wi} style={{ position: 'absolute', left: 905, top: racks[wi] - 125, fontFamily: FONT, fontWeight: 800, fontSize: 96, color: right ? GREEN : RED, WebkitTextStroke: `6px ${CREAM}`, paintOrder: 'stroke fill', transform: `scale(${lerp(rv, 0.3, 1)})` }}>
              {right ? '✓' : '✗'}
            </div>
          ) : null;
        })}
      </>
    );
    noteY = 760;
    luPos = { left: -100, top: phase === 'hook' ? 1150 : 1090, size: 560, flip: false };
    flashAt = { x: 540, y: 400 };
  } else if (mode === 'pron') {
    const words = q.pron ?? [];
    const wi: number = scene.props?.word ?? 0;
    const w = words[wi] ?? { w: '', ipa: '' };
    const inP = sp(f, scene.from, fps, 240, 12);
    const syl = w.syl ?? [w.w];
    const stressOn = f >= markAt;
    const listening = enK >= 0;
    const showList = scene.props?.list as boolean | undefined;
    const bars = Array.from({ length: 24 }, (_, i) => (listening ? 0.25 + 0.75 * Math.abs(Math.sin(f * 0.6 + i * 1.7) * Math.sin(f * 0.23 + i)) : 0.08));
    body = (
      <>
        {showList ? (
          <div style={{ position: 'absolute', left: 60, right: 60, top: 190, display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
            {words.map((x, i) => {
              const p = phase === 'hook' ? 1 : sp(f, scene.from + i * 8, fps, 280, 14);
              const hot = (beat.en ?? []).some((e, k) => enChoice[k] === i && f >= e.from && f < e.to);
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'baseline', gap: 30, opacity: Math.min(1, p * 2), transform: `scale(${hot ? 1.12 : 1}) rotate(${hot ? Math.sin(f * 0.8) * 2 : 0}deg)` }}>
                  <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 104, color: hot ? AMBER : '#FFFFFF', WebkitTextStroke: `8px ${INK}`, paintOrder: 'stroke fill' }}>{x.w}</div>
                  <div style={{ fontFamily: '"Noto Sans", sans-serif', fontWeight: 700, fontSize: 52, color: CREAM, textShadow: `3px 3px 0 ${INK}` }}>{x.ipa}</div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ position: 'absolute', left: 40, right: 40, top: 280, textAlign: 'center', opacity: Math.min(1, inP * 2), transform: `scale(${lerp(Math.min(1.1, inP), 0.6, 1)})` }}>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
              {syl.map((s0, i) => {
                const big = stressOn && w.stress === i;
                return (
                  <div key={i} style={{ fontFamily: FONT, fontWeight: 800, fontSize: big ? 200 : 150, lineHeight: 1, color: big ? AMBER : '#FFFFFF', WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', transform: `translateY(${big ? -20 * Math.abs(Math.sin(f * 0.25)) : 0}px)` }}>
                    {s0}
                    {i < syl.length - 1 && <span style={{ color: '#CDBFAF' }}>·</span>}
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 30, display: 'inline-block', backgroundColor: CREAM, border: `5px solid ${INK}`, borderRadius: 16, padding: '8px 34px 4px', fontFamily: '"Noto Sans", sans-serif', fontWeight: 700, fontSize: 66, color: BLUE }}>{w.ipa}</div>
            {w.vi && (
              <div style={{ marginTop: 30, fontFamily: FONT, fontWeight: 800, fontSize: 76, color: '#FFD9CF', textShadow: `3px 3px 0 ${INK}`, opacity: sp(f, trapAt, fps, 260, 14) }}>
                <span style={{ textDecoration: `line-through 7px ${RED}` }}>{w.vi}</span>
              </div>
            )}
          </div>
        )}
        <div style={{ position: 'absolute', left: 300, right: 60, top: 1300, height: 120, display: 'flex', alignItems: 'center', gap: 8, zIndex: 8 }}>
          {bars.map((b, i) => (
            <div key={i} style={{ flex: 1, height: `${b * 100}%`, borderRadius: 6, backgroundColor: listening ? AMBER : 'rgba(255,248,234,0.35)', border: `3px solid ${INK}` }} />
          ))}
        </div>
      </>
    );
    cdPos = { x: 900, y: 260 };
    noteY = 860;
    luPos = { left: -110, top: 900, size: 640, flip: false };
    flashAt = { x: 540, y: 420 };
  }

  const lines = tl.scenes[0].props?.lines ?? [];
  const hookY = mode === 'p5' ? 940 : mode === 'p1' ? 990 : mode === 'pron' ? 770 : mode === 'vocab' ? 1075 : 660;
  const showHookTitle = phase === 'hook' && lines.length > 0;
  const fx = q.fx ?? [];
  const nd = q.needle;
  const ndAng = nd ? lerp(easeOut(Math.min(1, sp(f, whenAt(nd.at), fps, 120, 9))), nd.from, nd.to) + Math.sin(f * 0.9) * 1.5 : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: INK, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: `${flashAt.x}px ${flashAt.y}px` }}>
        <Bg src={bgSrc} f={f} zoom={1.04} dx={jx * 0.5} blur={mode === 'p1' ? 5 : 0} dim={mode === 'p1' ? 0.3 : 0.06} />
        {fx.includes('rain') && <Rain f={f} heavy={f >= tRev ? 0.6 : 1} />}
        {props(false)}
        {nd && (
          <div style={{ position: 'absolute', left: nd.x, top: nd.y, width: 0, height: 0, zIndex: 5 }}>
            <div style={{ position: 'absolute', left: -7, top: -nd.len, width: 14, height: nd.len, borderRadius: 7, backgroundColor: RED, border: `3px solid ${INK}`, transformOrigin: '50% 100%', transform: `rotate(${ndAng}deg)` }} />
            <div style={{ position: 'absolute', left: -18, top: -18, width: 36, height: 36, borderRadius: '50%', backgroundColor: INK }} />
          </div>
        )}
        <AbsoluteFill style={{ transform: `translateX(${jx}px)` }}>{body}</AbsoluteFill>
        {props(true)}
      </AbsoluteFill>
      <ImpactFlash f={f} at={tRev < 1e8 ? tRev : undefined} cx={flashAt.x} cy={flashAt.y} />
      <ConfettiBurst f={f} at={tRev < 1e8 ? tRev : undefined} cx={flashAt.x} cy={flashAt.y} count={22} duration={34} />
      {showHookTitle && <HookTitle lines={lines} y={hookY} f={f} />}
      <Countdown beat={beat} f={f} fps={fps} x={cdPos.x} y={cdPos.y} />
      {!showHookTitle && <Note text={note2P > 0 ? scene.props?.note2 : scene.props?.note} p={note2P > 0 ? note2P : noteP} y={noteY} f={f} at={note2P > 0 ? note2At : noteAt} />}
      {lu(luPos)}
      {phase !== 'hook' && !scene.props?.hideCap && (
        <AbsoluteFill style={{ zIndex: 40 }}>
          <Caption beat={beat} f={f} fps={fps} bottom={1590} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = { lu_toeic: LuToeic };
