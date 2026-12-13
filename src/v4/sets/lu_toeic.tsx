// Shared set for Cún Lu's English channel (TOEIC quiz series, 12/2026). One clean focal point at a time:
// question -> choices -> answer -> one tip line. No top bars, no badges, no decorative labels (owner, 13/12).
// Episode content lives in the first scene: props.q = { mode, ... } (see QData). Each scene sets props.phase:
//   hook | ask | reveal | why | outro   (+ optional props.note / props.note2 / props.mark / props.zoomMark / props.word)
// Named cues used: trap, reveal, note, note2, mark, flip, langoo_ping. English audio timing comes from beat.en[k];
// props.enChoice[k] = index of the choice read by the k-th {en} of that beat (-1 = the question itself).
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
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
type PronWord = { w: string; ipa: string; vi?: string; stress?: number; syl?: string[]; end?: string };
type QData = {
  mode: Mode;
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
type Fit = { src: string; w: number; h: number; rect: [number, number, number, number]; x: number; y: number; width: number };

const FITS: Record<Mode, Fit> = {
  p5: { src: 'bg_monitor.png', w: 1024, h: 1536, rect: [189, 272, 831, 707], x: 40, y: 300, width: 1000 },
  p2: { src: 'bg_phone.png', w: 992, h: 1586, rect: [0, 0, 992, 1586], x: -60, y: 0, width: 1201 },
  p1: { src: 'bg_phone.png', w: 992, h: 1586, rect: [0, 0, 992, 1586], x: -60, y: 0, width: 1201 },
  vocab: { src: 'bg_tiles.png', w: 992, h: 1586, rect: [0, 0, 992, 1586], x: -60, y: 0, width: 1201 },
  pron: { src: 'bg_mic.png', w: 1024, h: 1536, rect: [0, 0, 1024, 1536], x: -100, y: 0, width: 1280 },
};
const SCREEN = { x: 40, y: 300, w: 1000, h: 678 };

const Bg: React.FC<{ fit: Fit; zoom: number; dx: number; dy: number; blur?: number; dim?: number }> = ({ fit, zoom, dx, dy, blur = 0, dim = 0 }) => {
  const s = fit.width / (fit.rect[2] - fit.rect[0]);
  return (
    <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${zoom})`, transformOrigin: '540px 700px' }}>
      <Img src={staticFile(ART + fit.src)} style={{ position: 'absolute', left: fit.x - fit.rect[0] * s, top: fit.y - fit.rect[1] * s, width: fit.w * s, height: fit.h * s, filter: blur ? `blur(${blur}px)` : undefined }} />
      {dim > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(20,14,10,${dim})` }} />}
    </AbsoluteFill>
  );
};

const enAt = (beat: ReturnType<typeof beatAt>, f: number) => (beat.en ?? []).findIndex((e) => f >= e.from && f < e.to);

/** a word with a hand-drawn ellipse that draws itself on */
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

/** sentence with a blank; the blank fills with the answer (green) once revealed */
const Sentence: React.FC<{ text: string; fill?: string; fillP: number; clue?: string; clueP: number; size: number; color?: string; trapWords?: string[]; trapP?: number }> = ({ text, fill, fillP, clue, clueP, size, color = INK, trapWords = [], trapP = 0 }) => (
  <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.3, color, textAlign: 'center' }}>
    {text.split(' ').map((tok, i) => {
      const bare = tok.replace(/[^A-Za-z0-9']/g, '').toLowerCase();
      if (tok.includes(BLANK)) {
        const tail = tok.replace(BLANK, '');
        return (
          <span key={i}>
            <span style={{ display: 'inline-block', minWidth: size * 3.2, borderBottom: `${Math.round(size / 11)}px solid ${fillP > 0 ? GREEN : INK}`, textAlign: 'center', color: GREEN, fontWeight: 800 }}>
              <span style={{ display: 'inline-block', transform: `scale(${fillP > 0 ? lerp(Math.min(1, fillP), 0.4, 1) : 0})` }}>{fill ?? '\u00a0'}</span>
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

type ChoiceState = { lit: number; reveal: number; ans: number; trapX: number; trap?: number };
const Choice: React.FC<{ i: number; text: string; st: ChoiceState; size: number; w: number; h: number; f: number; dark?: boolean }> = ({ i, text, st, size, w, h, f, dark }) => {
  const right = i === st.ans;
  const rv = Math.min(1, st.reveal);
  const wrongFade = !right ? rv : 0;
  const lit = st.lit === i;
  const bg = right && rv > 0 ? GREEN : lit ? '#FFE9A8' : dark ? 'rgba(255,248,234,0.97)' : CREAM;
  const fg = right && rv > 0 ? '#FFFFFF' : INK;
  const xP = st.trap === i ? Math.min(1, st.trapX) : 0;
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
        boxShadow: `6px 7px 0 rgba(0,0,0,${0.28 * (1 - wrongFade)})`,
        opacity: 1 - 0.62 * wrongFade,
        transform: `translateY(${wrongFade * 14}px) scale(${right && rv > 0 ? lerp(rv, 1.12, 1.04) : lit ? 1.04 + 0.01 * Math.sin(f * 0.5) : 1})`,
      }}
    >
      <div style={{ flex: 'none', width: size * 1.15, height: size * 1.15, borderRadius: '50%', border: `4px solid ${fg}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: size * 0.7, color: fg, paddingTop: 4, boxSizing: 'border-box' }}>
        {right && rv > 0 ? '✓' : LETTERS[i]}
      </div>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.12, color: fg, paddingTop: 6, textDecoration: wrongFade > 0.5 ? `line-through 4px ${RED}` : 'none' }}>{text}</div>
      {xP > 0 && (
        <svg viewBox="0 0 100 100" style={{ position: 'absolute', right: 18, top: '50%', width: h * 0.8, height: h * 0.8, marginTop: -h * 0.4, overflow: 'visible' }}>
          <path d="M15 15 L85 85 M85 15 L15 85" stroke={RED} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - xP} fill="none" />
        </svg>
      )}
    </div>
  );
};

const Countdown: React.FC<{ beat: ReturnType<typeof beatAt>; f: number; fps: number; x: number; y: number; size?: number }> = ({ beat, f, fps, x, y, size = 170 }) => {
  const cd = beat.countdown;
  if (!cd) return null;
  const end = cd.from + cd.sec * fps;
  const inP = interpolate(f, [cd.from - 8, cd.from], [0, 1], CLAMP) * interpolate(f, [end, end + 8], [1, 0], CLAMP);
  if (inP <= 0) return null;
  const t = Math.max(0, f - cd.from);
  const left = Math.max(0, 1 - t / (cd.sec * fps));
  const n = Math.max(1, cd.sec - Math.floor(t / fps));
  const pulse = 1 + 0.14 * Math.exp(-((t % fps) / 4));
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: inP, transform: `scale(${pulse})`, zIndex: 30 }}>
      <svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0 }}>
        <circle cx={50} cy={50} r={46} fill={CREAM} stroke={INK} strokeWidth={6} />
        <circle cx={50} cy={50} r={38} fill="none" stroke={RED} strokeWidth={10} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - left} transform="rotate(-90 50 50)" />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: size * 0.5, color: INK, paddingTop: size * 0.06 }}>{n}</div>
    </div>
  );
};

/** single tip line: one banner, one idea */
const Note: React.FC<{ text?: string; p: number; y: number; color?: string }> = ({ text, p, y, color = AMBER }) =>
  !text || p <= 0 ? null : (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', zIndex: 25 }}>
      <div style={{ backgroundColor: color, border: `5px solid ${INK}`, borderRadius: 18, padding: '12px 34px 4px', fontFamily: FONT, fontWeight: 800, fontSize: 58, color: INK, boxShadow: '7px 8px 0 rgba(0,0,0,0.3)', opacity: Math.min(1, p * 2), transform: `rotate(-1.5deg) scale(${lerp(Math.min(1, p), 0.7, 1)})`, whiteSpace: 'nowrap' }}>
        {text}
      </div>
    </div>
  );

const HookTitle: React.FC<{ lines: { t: string; accent?: boolean }[]; y: number; f: number; out: number }> = ({ lines, y, f, out }) => (
  <div style={{ position: 'absolute', left: 30, right: 30, top: y, textAlign: 'center', opacity: out, zIndex: 26 }}>
    {lines.map((l, i) => (
      <div key={i} style={{ fontFamily: FONT, fontWeight: 800, fontSize: 92, lineHeight: 1.22, color: l.accent ? AMBER : '#FFFFFF', WebkitTextStroke: `9px ${INK}`, paintOrder: 'stroke fill', transform: `rotate(${i % 2 ? 1 : -1}deg) scale(${1 + (l.accent ? 0.025 * Math.sin(f * 0.3) : 0)})` }}>
        {l.t}
      </div>
    ))}
  </div>
);

const Waves: React.FC<{ x: number; y: number; on: boolean; f: number }> = ({ x, y, on, f }) =>
  !on ? null : (
    <svg width={260} height={260} style={{ position: 'absolute', left: x - 130, top: y - 130, overflow: 'visible', zIndex: 5 }}>
      {[0, 1, 2].map((k) => {
        const ph = ((f + k * 7) % 21) / 21;
        return <circle key={k} cx={130} cy={130} r={40 + ph * 90} fill="none" stroke={CREAM} strokeWidth={8} opacity={(1 - ph) * 0.9} />;
      })}
    </svg>
  );

const Tile: React.FC<{ c: string; x: number; y: number; s: number; hot: number; drop: number; f: number }> = ({ c, x, y, s, hot, drop, f }) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y - s - hot * 34 - (1 - Math.min(1, drop)) * 260,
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
      opacity: drop > 0 ? 1 : 0,
      transform: `rotate(${hot * Math.sin(f * 0.4) * 4}deg)`,
    }}
  >
    {c}
  </div>
);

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

  const tRev = C.at('reveal');
  const reveal = sp(f, tRev, fps, 240, 14);
  const trapX = sp(f, C.at('trap'), fps, 200, 16);
  const noteP = sp(f, scene.props?.note ? C.at('note', scene.from) : undefined, fps, 300, 14);
  const note2P = sp(f, scene.props?.note2 ? C.at('note2', 1e9) : undefined, fps, 300, 14);
  const markP = interpolate(f, [C.at('mark'), C.at('mark') + 14], [0, 1], CLAMP);
  const hits = [C.at('trap'), tRev, C.at('mark')];
  const jx = shake(f, hits, 12);

  const isOutro = phase === 'outro';
  const hookOut = phase === 'hook' ? 1 : 0;
  const push = phase === 'hook' ? interpolate(local, [0, 60], [1.0, 1.1], { ...CLAMP, easing: easeOut }) : 1.035;
  const cd = beat.countdown;
  const ticking = cd ? Math.floor(Math.max(0, f - cd.from) / fps) : -1;
  const litTick = cd && f >= cd.from && f < cd.from + cd.sec * fps ? ticking % (q.choices?.length ?? 1) : -1;
  const st: ChoiceState = { lit: phase === 'ask' ? litTick : litFromEn, reveal: f >= tRev ? reveal : 0, ans: q.answer ?? -1, trapX, trap: q.trap };

  const lu = (pos: { left: number; top: number; size: number; flip?: boolean }) => (
    <div style={{ position: 'absolute', left: pos.left, top: pos.top, width: pos.size, height: pos.size, transform: pos.flip ? 'scaleX(-1)' : undefined, zIndex: 20 }}>
      <LuSprite mood={(beat.po as LuMood) ?? 'point'} k={f} fps={fps} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
    </div>
  );

  // ─────────── outro: one summary card + where to practise ───────────
  if (isOutro) {
    const sm = scene.props?.summary ?? { title: '', rows: [] };
    const p = sp(f, scene.from, fps, 220, 16);
    const pingAt = C.at('langoo_ping');
    const ping = f >= pingAt ? 1 + 0.12 * Math.exp(-(f - pingAt) / 8) : 1;
    const pathP = sp(f, pingAt, fps, 260, 15);
    return (
      <AbsoluteFill style={{ backgroundColor: '#2A1C13', overflow: 'hidden' }}>
        <Bg fit={FITS[mode]} zoom={1.08} dx={0} dy={0} blur={7} dim={0.45} />
        <div style={{ position: 'absolute', left: 60, right: 60, top: 300, opacity: Math.min(1, p * 2), transform: `scale(${lerp(Math.min(1, p), 0.88, 1)})` }}>
          <div style={{ backgroundColor: CREAM, border: `6px solid ${INK}`, borderRadius: 26, padding: '34px 40px 30px', boxShadow: '10px 14px 0 rgba(0,0,0,0.4)' }}>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 56, lineHeight: 1.15, color: RED }}>{sm.title}</div>
            {(sm.rows ?? []).map((r: string, i: number) => (
              <div key={i} style={{ marginTop: 20, fontFamily: FONT, fontWeight: 700, fontSize: 50, lineHeight: 1.2, color: INK, opacity: sp(f, scene.from + 10 + i * 10, fps, 260, 15) }}>
                {r}
              </div>
            ))}
          </div>
          <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
            <div style={{ backgroundColor: '#FFD666', border: `6px solid ${INK}`, borderRadius: 20, padding: '8px 40px 0', fontFamily: FONT, fontWeight: 800, fontSize: 84, color: INK, transform: `scale(${ping})` }}>{tl.url}</div>
            {scene.props?.path && (
              <div style={{ opacity: Math.min(1, pathP * 2), transform: `translateY(${(1 - Math.min(1, pathP)) * 20}px)`, backgroundColor: 'rgba(255,248,234,0.95)', borderRadius: 14, padding: '8px 26px 2px', fontFamily: FONT, fontWeight: 800, fontSize: 46, color: BLUE }}>
                {scene.props.path}
              </div>
            )}
          </div>
        </div>
        {lu({ left: 500, top: 960, size: 600, flip: true })}
        <AbsoluteFill style={{ zIndex: 40 }}>
          <Caption beat={beat} f={f} fps={fps} bottom={1590} />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // ─────────── mode bodies ───────────
  let body: React.ReactNode = null;
  let luPos = { left: -90, top: 880, size: 700, flip: false };
  let cdPos = { x: 960, y: 300 };
  let noteY = 190;

  if (mode === 'p5') {
    const n = q.choices?.length ?? 4;
    const cw = 446;
    body = (
      <div style={{ position: 'absolute', left: SCREEN.x, top: SCREEN.y, width: SCREEN.w, height: SCREEN.h, padding: '46px 44px 0', boxSizing: 'border-box' }}>
        <div style={{ height: 270, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Sentence text={q.sentence ?? ''} fill={q.choices?.[q.answer ?? 0]} fillP={f >= tRev ? reveal : 0} clue={q.clue} clueP={markP} size={q.sentence && q.sentence.length > 42 ? 60 : 70} />
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '22px 20px', marginTop: 24 }}>
          {Array.from({ length: n }, (_, i) => (
            <Choice key={i} i={i} text={q.choices![i]} st={st} size={50} w={cw} h={118} f={f} />
          ))}
        </div>
      </div>
    );
    cdPos = { x: 985, y: 300 };
    noteY = 150;
  } else if (mode === 'p2' || mode === 'p1') {
    const n = q.choices?.length ?? 3;
    const qShow = mode === 'p2' && (phase !== 'hook' || enK >= 0 || (beat.en?.[0] && f >= beat.en[0].to));
    const listen = enK >= 0;
    const rowsTop = mode === 'p2' ? 600 : 960;
    const rowW = mode === 'p2' ? 900 : 670;
    const rowX = mode === 'p2' ? 90 : 380;
    const rowH = mode === 'p2' ? 132 : 112;
    const zm = scene.props?.zoomMark as number | undefined;
    const mk = zm !== undefined ? q.marks?.[zm] : undefined;
    const zP = mk ? easeOut(interpolate(f, [C.at('mark'), C.at('mark') + 18], [0, 1], CLAMP)) : 0;
    const ph = { x: 40, y: 230, w: 1000, h: 667 };
    body = (
      <>
        {mode === 'p2' && <Waves x={905} y={300} on={listen} f={f} />}
        {mode === 'p2' && (
          <div style={{ position: 'absolute', left: 50, top: 250, width: 690, minHeight: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: CREAM, border: `5px solid ${INK}`, borderRadius: 22, padding: '20px 30px 10px', boxSizing: 'border-box', boxShadow: '8px 10px 0 rgba(0,0,0,0.3)', opacity: qShow ? 1 : 0.0 }}>
            {qShow ? <Sentence text={q.question ?? ''} fillP={0} clueP={0} size={62} trapWords={q.trapWords} trapP={markP} /> : null}
          </div>
        )}
        {mode === 'p1' && q.photo && (
          <div style={{ position: 'absolute', left: ph.x, top: ph.y, width: ph.w, height: ph.h, border: `8px solid ${CREAM}`, borderRadius: 10, overflow: 'hidden', boxShadow: '10px 14px 0 rgba(0,0,0,0.35)', backgroundColor: CREAM }}>
            <div style={{ position: 'absolute', inset: 0, transform: mk ? `scale(${lerp(zP, 1, 1.6)})` : undefined, transformOrigin: mk ? `${mk.x * 100}% ${mk.y * 100}%` : undefined }}>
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
          </div>
        )}
        <div style={{ position: 'absolute', left: rowX, top: rowsTop, width: rowW, display: 'flex', flexDirection: 'column', gap: 22 }}>
          {Array.from({ length: n }, (_, i) => {
            const heard = (phase !== 'hook' && phase !== 'listen') || (beat.en ?? []).some((e, k) => enChoice[k] === i && f >= e.from);
            const inP = heard ? 1 : 0;
            return (
              <div key={i} style={{ opacity: inP ? 1 : 0.0, transform: `translateX(${inP ? 0 : -40}px) rotate(${mode === 'p2' ? (i - 1) * 0.8 : 0}deg)` }}>
                <Choice i={i} text={q.choices![i]} st={st} size={mode === 'p2' ? 50 : 44} w={rowW} h={rowH} f={f} />
              </div>
            );
          })}
        </div>
      </>
    );
    if (mode === 'p2') {
      cdPos = { x: 905, y: 520 };
      noteY = 140;
      luPos = { left: -80, top: 1000, size: 600, flip: false };
    } else {
      cdPos = { x: 960, y: 250 };
      noteY = 120;
      luPos = { left: -120, top: 1020, size: 520, flip: false };
    }
  } else if (mode === 'vocab') {
    const words = q.words ?? [];
    const s = 92;
    const racks = [670, 1010];
    const tiles = words.map((w, wi) => {
      const letters = [...w];
      const x0 = 540 - (letters.length * (s + 8)) / 2;
      return letters.map((c, i) => {
        const drop = 1;
        const hot = (q.diff ?? []).includes(i) && f >= C.at('flip') ? Math.min(1, sp(f, C.at('flip'), fps, 260, 12)) : 0;
        return <Tile key={`${wi}-${i}`} c={c} x={x0 + i * (s + 8)} y={racks[wi]} s={s} hot={hot} drop={drop} f={f} />;
      });
    });
    const pick = q.answer ?? 0;
    body = (
      <>
        <div style={{ position: 'absolute', left: 70, top: 300, width: 940, minHeight: 230, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: CREAM, border: `5px solid ${INK}`, borderRadius: 22, padding: '18px 26px 10px', boxSizing: 'border-box', boxShadow: '8px 10px 0 rgba(0,0,0,0.3)' }}>
          <Sentence text={q.sentence ?? ''} fill={words[pick]} fillP={f >= tRev ? reveal : 0} clue={q.clue} clueP={markP} size={60} />
        </div>
        {tiles}
        {words.map((w, wi) => {
          const right = wi === pick;
          const rv = f >= tRev ? Math.min(1, reveal) : 0;
          return rv > 0 ? (
            <div key={wi} style={{ position: 'absolute', left: 900, top: racks[wi] - 120, fontFamily: FONT, fontWeight: 800, fontSize: 90, color: right ? GREEN : RED, WebkitTextStroke: `6px ${CREAM}`, paintOrder: 'stroke fill', transform: `scale(${lerp(rv, 0.3, 1)})` }}>
              {right ? '✓' : '✗'}
            </div>
          ) : null;
        })}
      </>
    );
    cdPos = { x: 960, y: 300 };
    noteY = 730;
    luPos = { left: -100, top: phase === 'hook' ? 1150 : 1090, size: 560, flip: false };
  } else if (mode === 'pron') {
    const words = q.pron ?? [];
    const wi: number = scene.props?.word ?? 0;
    const w = words[wi] ?? { w: '', ipa: '' };
    const inP = sp(f, scene.from, fps, 260, 14);
    const syl = w.syl ?? [w.w];
    const stressOn = f >= C.at('mark');
    const listening = enK >= 0;
    const showList = scene.props?.list as boolean | undefined;
    body = (
      <>
        {showList ? (
          <div style={{ position: 'absolute', left: 60, right: 60, top: 190, display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
            {words.map((x, i) => {
              const p = phase === 'hook' ? 1 : sp(f, scene.from + i * 8, fps, 280, 14);
              const hot = (beat.en ?? []).some((e, k) => enChoice[k] === i && f >= e.from && f < e.to);
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'baseline', gap: 30, opacity: Math.min(1, p * 2), transform: `scale(${hot ? 1.08 : 1})` }}>
                  <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 104, color: hot ? AMBER : '#FFFFFF', WebkitTextStroke: `8px ${INK}`, paintOrder: 'stroke fill' }}>{x.w}</div>
                  <div style={{ fontFamily: '"Noto Sans", sans-serif', fontWeight: 700, fontSize: 52, color: CREAM }}>{x.ipa}</div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ position: 'absolute', left: 40, right: 40, top: 300, textAlign: 'center', opacity: Math.min(1, inP * 2), transform: `scale(${lerp(Math.min(1, inP), 0.8, 1)})` }}>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
              {syl.map((s, i) => {
                const big = stressOn && w.stress === i;
                return (
                  <div key={i} style={{ fontFamily: FONT, fontWeight: 800, fontSize: big ? 190 : 150, lineHeight: 1, color: big ? AMBER : '#FFFFFF', WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', transform: `translateY(${big ? -18 * Math.abs(Math.sin(f * 0.25)) : 0}px)` }}>
                    {s}
                    {i < syl.length - 1 && <span style={{ color: '#CDBFAF' }}>·</span>}
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 30, display: 'inline-block', backgroundColor: CREAM, border: `5px solid ${INK}`, borderRadius: 16, padding: '8px 34px 4px', fontFamily: '"Noto Sans", sans-serif', fontWeight: 700, fontSize: 66, color: BLUE }}>{w.ipa}</div>
            {w.vi && (
              <div style={{ marginTop: 34, fontFamily: FONT, fontWeight: 800, fontSize: 76, color: '#FFD9CF', opacity: sp(f, C.at('trap'), fps, 260, 14) }}>
                <span style={{ textDecoration: `line-through 7px ${RED}` }}>{w.vi}</span>
              </div>
            )}
          </div>
        )}
        <Waves x={760} y={1075} on={listening} f={f} />
      </>
    );
    cdPos = { x: 900, y: 300 };
    noteY = 860;
    luPos = { left: -90, top: 900, size: 680, flip: false };
  }

  const lines = tl.scenes[0].props?.lines ?? [];
  const hookY = mode === 'p5' ? 120 : mode === 'p1' ? 990 : mode === 'pron' ? 770 : mode === 'vocab' ? 1035 : 660;
  const showHookTitle = phase === 'hook' && lines.length > 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#2A1C13', overflow: 'hidden' }}>
      <Bg fit={FITS[mode]} zoom={push} dx={jx * 0.5} dy={0} blur={mode === 'p1' ? 6 : 0} dim={mode === 'p1' ? 0.35 : mode === 'pron' ? 0.1 : 0} />
      <AbsoluteFill style={{ transform: `translateX(${jx}px)` }}>{body}</AbsoluteFill>
      {showHookTitle && <HookTitle lines={lines} y={hookY} f={f} out={hookOut} />}
      <Countdown beat={beat} f={f} fps={fps} x={cdPos.x} y={cdPos.y} />
      {!showHookTitle && <Note text={note2P > 0 ? scene.props?.note2 : scene.props?.note} p={note2P > 0 ? note2P : noteP} y={noteY} />}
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
