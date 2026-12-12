import React from 'react';
import { Img, Loop, OffthreadVideo, interpolate, staticFile } from 'remotion';
import { StageProps } from './types';
import { BLUE, Card, FONT, GREEN, HAND, INK, JP_SANS, JP_SERIF, L, Listening, ORANGE, PAPER, Pill, RED, YELLOW, fade, pop } from './ui';
import { PassportStamp, YtActionSideBadges } from './fx';
import { WalletRoll } from './wallet';

const W = 1080 - L.stageLeft - L.stageRight;
const H = L.stageBottom - L.stageTop;

const Box: React.FC<{ children: React.ReactNode; justify?: 'center' | 'flex-start' }> = ({ children, justify = 'center' }) => (
  <div
    style={{
      position: 'absolute',
      left: L.stageLeft,
      top: L.stageTop,
      width: W,
      height: H,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: justify,
      gap: 22,
    }}
  >
    {children}
  </div>
);

/** Appear: springy scale + fade. Keeps its layout slot while hidden so nothing jumps. */
const Reveal: React.FC<{ f: number; fps: number; at?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  f,
  fps,
  at,
  children,
  style,
}) => {
  const p = pop(f, at, fps);
  return (
    <div style={{ opacity: fade(f, at, 4), transform: `scale(${interpolate(p, [0, 1], [0.6, 1])})`, ...style }}>{children}</div>
  );
};

// ───────── statement: the frame-0 hook ─────────
export const Statement: React.FC<StageProps> = ({ f, fps, scene, els }) => {
  const { kicker, lines = [], sub } = scene.props;
  const longest = Math.max(...lines.map((l: any) => l.t.length), 8);
  const size = Math.min(96, Math.floor(880 / (longest * 0.53)));
  const local = f - scene.from;
  return (
    <Box>
      {kicker && <Pill size={38}>{kicker}</Pill>}
      <Card style={{ width: W, padding: '38px 34px 30px', textAlign: 'center' }} shadow={11}>
        {lines.map((l: any, i: number) => {
          // full text is on screen at frame 0 (thumbnail); the punch line just "lands" a touch later
          const land = l.accent ? pop(local, 4, fps, 260, 11) : 1;
          return (
            <div
              key={i}
              style={{
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: l.accent ? size * 1.08 : size,
                lineHeight: 1.2,
                color: l.accent ? ORANGE : INK,
                transform: `scale(${l.accent ? interpolate(land, [0, 1], [1.16, 1]) : 1}) rotate(${l.accent ? -1.5 : 0}deg)`,
              }}
            >
              {l.t}
            </div>
          );
        })}
      </Card>
      {sub && (
        <Reveal f={f} fps={fps} at={els.sub}>
          <Pill bg={PAPER} size={40}>
            {sub}
          </Pill>
        </Reveal>
      )}
    </Box>
  );
};

// ───────── word: giant glyphs + per-part gloss + reading + meaning ─────────
export const Word: React.FC<StageProps> = ({ f, fps, scene, els, jaOn }) => {
  const { label, chars = [], kana, romaji, meaning, note, swapOnJapanese } = scene.props;
  const glyphs = chars.reduce((n: number, c: any) => n + c.c.length, 0);
  const size = Math.min(176, Math.floor(790 / Math.max(glyphs, 2)));
  const struck = fade(f, els.strike, 8);
  const mLen = (meaning ?? '').length;
  const swapAt = swapOnJapanese && chars.length === 2 ? scene.beats[0]?.ja?.from : undefined;
  const swap = Math.min(1, pop(f, swapAt, fps, 220, 16));
  const arc = Math.sin(Math.PI * swap);
  const glyphGap = glyphs > 3 ? 34 : 70;
  return (
    <Box>
      {label && <Pill size={36}>{label}</Pill>}
      <Card style={{ width: W, padding: '22px 30px 20px', position: 'relative' }} shadow={11}>
        <div style={{ height: 70, display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 26, opacity: swapOnJapanese ? swap ** 4 : fade(f, els.kana, 5) }}>
          <span style={{ fontFamily: JP_SANS, fontWeight: 700, fontSize: 56, color: BLUE, letterSpacing: 8 }}>{kana}</span>
          {romaji && <span style={{ fontFamily: FONT, fontWeight: 600, fontSize: 40, color: '#6E5A4C' }}>{romaji}</span>}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: glyphGap }}>
          {chars.map((c: any, i: number) => {
            const g = pop(f, els.gloss === undefined ? undefined : els.gloss + i * 4, fps);
            const direction = i === 0 ? 1 : -1;
            const transform = swapAt === undefined ? undefined
              : `translate(calc(${direction * swap * 100}% + ${direction * swap * glyphGap}px), ${direction * arc * 68}px) scale(${1 - arc * 0.33})`;
            return (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', transform }}>
                <div
                  style={{
                    fontFamily: JP_SERIF,
                    fontWeight: 700,
                    fontSize: size,
                    lineHeight: 1.08,
                    color: INK,
                    transform: `scale(${jaOn ? 1 + 0.025 * Math.sin(f * 0.6) : 1})`,
                  }}
                >
                  {c.c}
                </div>
                <div
                  style={{
                    height: 62,
                    marginTop: 0,
                    fontFamily: HAND,
                    fontWeight: 700,
                    fontSize: 46,
                    color: ORANGE,
                    position: 'relative',
                    opacity: g > 0 ? 1 - arc : 0,
                    transform: `translateY(${interpolate(g, [0, 1], [-26, 0])}px) rotate(${i % 2 ? 2 : -2}deg)`,
                  }}
                >
                  {c.gloss}
                  <div style={{ position: 'absolute', left: -6, top: '46%', height: 6, borderRadius: 3, backgroundColor: RED, width: `calc(${struck * 100}% + ${struck * 12}px)` }} />
                </div>
              </div>
            );
          })}
        </div>
        <Listening f={f} on={jaOn} style={{ right: -18, top: -24 }} />
      </Card>
      <Reveal f={f} fps={fps} at={els.meaning}>
        <Card bg={GREEN} radius={30} shadow={8} style={{ padding: '6px 46px 0', display: 'flex', alignItems: 'baseline', gap: 18 }}>
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 46, color: '#D8F5E1' }}>nghĩa là</span>
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: mLen > 14 ? 62 : 76, lineHeight: 1.35, color: '#FFFFFF' }}>{meaning}</span>
        </Card>
      </Reveal>
      {note && (
        <Reveal f={f} fps={fps} at={els.note} style={{ fontFamily: HAND, fontWeight: 700, fontSize: 40, color: INK }}>
          {note}
        </Reveal>
      )}
    </Box>
  );
};

// ───────── versus: what the book says vs what people say ─────────
export const Versus: React.FC<StageProps> = ({ f, fps, scene, els, jaOn }) => {
  const { top, bottom } = scene.props;
  const b = pop(f, els.bottom, fps, 170, 15);
  const struck = fade(f, els.strike, 7);
  const solo = 1 - b; // top card sits lower & bigger until the answer arrives
  return (
    <Box justify="flex-start">
      <div style={{ width: W, transform: `translateY(${solo * 120}px) scale(${1 + solo * 0.05})`, position: 'relative' }}>
        <Card bg="#FFE7E1" style={{ padding: '20px 34px 22px', opacity: 1 - 0.25 * b }} shadow={10}>
          <Pill bg={RED} color="#FFFFFF" size={34} style={{ boxShadow: 'none' }}>
            {top.label}
          </Pill>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 44, marginTop: 4 }}>
            <div style={{ position: 'relative', fontFamily: JP_SERIF, fontWeight: 700, fontSize: [...top.jp].length > 4 ? Math.floor(560 / [...top.jp].length) : 132, lineHeight: 1.15, color: INK, whiteSpace: 'nowrap' }}>
              {top.jp}
              <div
                style={{
                  position: 'absolute',
                  left: -14,
                  top: '52%',
                  height: 12,
                  borderRadius: 6,
                  backgroundColor: RED,
                  width: `calc(${struck * 100}% + ${struck * 28}px)`,
                  transform: 'rotate(-5deg)',
                }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontFamily: FONT, fontWeight: 600, fontSize: 42, color: '#7A5548' }}>{top.romaji}</span>
              <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 60, lineHeight: 1.1, color: INK }}>{top.vi}</span>
            </div>
          </div>
        </Card>
        <Listening f={f} on={jaOn && els.bottom === undefined} style={{ right: -16, top: -22 }} />
      </div>
      <div style={{ width: W, opacity: fade(f, els.bottom, 4), transform: `translateY(${interpolate(b, [0, 1], [70, 0])}px)`, position: 'relative' }}>
        <Card bg="#E1F6E7" style={{ padding: '20px 34px 18px' }} shadow={10}>
          <Pill bg={GREEN} color="#FFFFFF" size={34} style={{ boxShadow: 'none' }}>
            {bottom.label}
          </Pill>
          {bottom.rows.map((r: any, i: number) => {
            const at = i === 0 ? els.bottom : els[`row${i}`];
            const p = pop(f, at, fps);
            const len = [...r.jp].length;
            const stacked = len > 6; // long phrase: Japanese on its own line, meaning underneath
            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  flexDirection: stacked ? 'column' : 'row',
                  alignItems: stacked ? 'flex-start' : 'baseline',
                  gap: stacked ? 0 : 26,
                  marginTop: 8,
                  opacity: fade(f, at, 4),
                  transform: `translateX(${interpolate(p, [0, 1], [50, 0])}px)`,
                }}
              >
                <span style={{ fontFamily: JP_SANS, fontWeight: 800, fontSize: stacked ? Math.min(74, Math.floor(840 / len)) : 74, lineHeight: 1.25, color: INK, whiteSpace: 'nowrap' }}>{r.jp}</span>
                <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: stacked ? 44 : 40, color: '#2F6B45', whiteSpace: 'nowrap' }}>{r.vi}</span>
              </div>
            );
          })}
        </Card>
        <Listening f={f} on={jaOn && els.bottom !== undefined} style={{ right: -16, top: -22 }} />
      </div>
    </Box>
  );
};

// ───────── example: one real sentence ─────────
export const Example: React.FC<StageProps> = ({ f, fps, scene, els, jaOn }) => {
  const { label, jp, kana, romaji, vi } = scene.props;
  const size = Math.min(112, Math.floor(880 / jp.length));
  return (
    <Box>
      {label && <Pill bg={BLUE} color="#FFFFFF" size={36}>{label}</Pill>}
      <Card style={{ width: W, padding: '26px 30px 24px', textAlign: 'center', position: 'relative' }} shadow={11}>
        {kana && <div style={{ fontFamily: JP_SANS, fontWeight: 700, fontSize: 40, color: BLUE, letterSpacing: 4 }}>{kana}</div>}
        <div
          style={{
            fontFamily: JP_SERIF,
            fontWeight: 700,
            fontSize: size,
            lineHeight: 1.3,
            color: INK,
            transform: `scale(${jaOn ? 1 + 0.02 * Math.sin(f * 0.6) : 1})`,
          }}
        >
          {jp}
        </div>
        {romaji && <div style={{ fontFamily: FONT, fontWeight: 600, fontStyle: 'italic', fontSize: 42, color: '#6E5A4C' }}>{romaji}</div>}
        <Listening f={f} on={jaOn} style={{ right: -18, top: -24 }} />
      </Card>
      <Reveal f={f} fps={fps} at={els.vi}>
        <Card bg={BLUE} radius={30} shadow={8} style={{ padding: '8px 44px 2px' }}>
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 64, lineHeight: 1.4, color: '#FFFFFF' }}>{vi}</span>
        </Card>
      </Reveal>
    </Box>
  );
};

// ───────── list: Pô's own record — rows land one per beat ─────────
export const List: React.FC<StageProps> = ({ f, fps, scene, els }) => {
  const { label, rows = [] } = scene.props;
  return (
    <Box>
      {label && <Pill size={38}>{label}</Pill>}
      <Card style={{ width: W, padding: '18px 34px 14px' }} shadow={11}>
        {rows.map((r: any, i: number) => {
          const at = els[`row${i}`];
          const p = pop(f, at, fps, 230, 12);
          return (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                padding: '10px 0 4px',
                borderTop: i ? `4px dashed rgba(48,28,18,0.22)` : 'none',
                opacity: fade(f, at, 4),
                transform: `translateX(${interpolate(p, [0, 1], [-60, 0])}px)`,
              }}
            >
              <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 66, lineHeight: 1.3, color: INK }}>{r.l}</span>
              <span
                style={{
                  fontFamily: HAND,
                  fontWeight: 700,
                  fontSize: 70,
                  lineHeight: 1.3,
                  color: ORANGE,
                  transform: `rotate(-3deg) scale(${interpolate(p, [0, 1], [1.5, 1])})`,
                  transformOrigin: 'right center',
                }}
              >
                {r.r}
              </span>
            </div>
          );
        })}
      </Card>
    </Box>
  );
};

/** A spoken label drawn onto the photo: floors (two landings), steps (one tread per beat of the hand), climb (a dot walks up). */
const TREADS = [398, 352, 308, 266, 228, 194, 164];
const PhotoMark: React.FC<{ mark: { kind: string; t?: string }; at?: number; f: number; fps: number }> = ({ mark, at, f, fps }) => {
  if (at === undefined || f < at) return null;
  const p = pop(f, at, fps, 240, 12);
  const tag = (style: React.CSSProperties, bg: string) => (
    <div style={{ position: 'absolute', zIndex: 2, ...style, transform: `scale(${interpolate(p, [0, 1], [0.4, 1])})`, backgroundColor: bg, color: '#FFFFFF', border: `4px solid ${INK}`, borderRadius: 16, fontFamily: FONT, fontWeight: 800, fontSize: 50, lineHeight: 1.25, padding: '4px 22px 0', whiteSpace: 'nowrap' }}>{mark.t}</div>
  );
  const half = (y: number) => 150 + (y - 120) * 0.62;
  return (
    <>
      {mark.kind !== 'floors' && (
        <svg width="100%" height="100%" viewBox="0 0 820 440" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0 }}>
          {TREADS.map((y, i) => {
            const d = pop(f, at + i * (mark.kind === 'climb' ? 5 : 2), fps, 260, 14);
            return <line key={y} x1={410 - half(y) * d} x2={410 + half(y) * d} y1={y} y2={y} stroke={mark.kind === 'climb' ? YELLOW : '#FFFFFF'} strokeWidth={mark.kind === 'climb' ? 13 : 7} strokeLinecap="round" opacity={d > 0 ? 0.95 : 0} />;
          })}
        </svg>
      )}
      {mark.kind === 'floors' && <div style={{ position: 'absolute', left: 0, right: 0, top: 96, height: 9, backgroundColor: ORANGE, opacity: p }} />}
      {mark.kind === 'floors' && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 6, height: 9, backgroundColor: ORANGE, opacity: p }} />}
      {mark.kind === 'floors' && tag({ right: 16, top: 14 }, ORANGE)}
      {mark.kind === 'steps' && tag({ right: 16, top: 232 }, BLUE)}
    </>
  );
};

// ───────── photo: a real picture or short muted clip, taped into the notebook like a polaroid ─────────
export const Photo: React.FC<StageProps> = ({ f, fps, scene }) => {
  const { label, src, caption, video, durationSec, marks = [] } = scene.props;
  const markAt = (name: string) => scene.beats.flatMap((b) => b.cues ?? []).find((c) => c.do === name)?.at;
  const local = f - scene.from;
  const p = pop(local, 2, fps, 170, 13);
  const isVideo = video ?? /\.(mp4|webm|mov)$/i.test(src);
  const frame: React.CSSProperties = { width: '100%', height: '100%', objectFit: 'cover', display: 'block' };
  const loopFrames = Math.max(1, Math.floor((durationSec ?? 4) * fps));
  return (
    <Box>
      <div
        style={{
          position: 'relative',
          width: 860,
          transform: `rotate(-2deg) scale(${interpolate(p, [0, 1], [0.82, 1])})`,
          opacity: interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        <Card style={{ padding: '18px 18px 12px' }} shadow={12} radius={22}>
          <div style={{ width: '100%', height: 440, borderRadius: 10, overflow: 'hidden', border: `4px solid ${INK}`, backgroundColor: '#E9E2D2', position: 'relative' }}>
            {isVideo ? (
              <Loop durationInFrames={loopFrames}>
                <OffthreadVideo src={staticFile(src)} muted style={frame} />
              </Loop>
            ) : (
              // slow push-in so a still photo never reads as a frozen frame
              <Img src={staticFile(src)} style={{ ...frame, transform: `scale(${1 + 0.0012 * local})` }} />
            )}
            {marks.map((m: any) => <PhotoMark key={m.do} mark={m} at={markAt(m.do)} f={f} fps={fps} />)}
          </div>
          {caption && (
            <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 46, lineHeight: 1.35, color: INK, textAlign: 'center', paddingTop: 8 }}>{caption}</div>
          )}
        </Card>
        {/* strip of tape */}
        <div style={{ position: 'absolute', left: '50%', top: -22, width: 190, height: 46, marginLeft: -95, backgroundColor: 'rgba(255, 214, 102, 0.85)', border: `3px solid ${INK}`, transform: 'rotate(3deg)' }} />
        {label && (
          <div style={{ position: 'absolute', left: -14, top: 26, transform: 'rotate(-4deg)' }}>
            <Pill size={36}>{label}</Pill>
          </div>
        )}
      </div>
    </Box>
  );
};

// ───────── quiz: question card + A/B/C options, a ticking clock, then the answer flips green ─────────
const LETTERS = ['A', 'B', 'C', 'D'];

const Clock: React.FC<{ f: number; fps: number; from: number; sec: number; gone: number }> = ({ f, fps, from, sec, gone }) => {
  const t = (f - from) / fps;
  if (t < -0.2) return null;
  const n = Math.max(1, sec - Math.floor(Math.max(0, t)));
  const tickPop = t >= 0 ? pop(f, from + Math.floor(t) * fps, fps, 420, 10) : 0;
  const left = Math.min(1, Math.max(0, 1 - t / sec));
  const enter = pop(f, from - Math.round(0.2 * fps), fps, 260, 12);
  const R = 52, C = 2 * Math.PI * R;
  const hurry = n === 1 && t >= 0;
  return (
    <div
      style={{
        position: 'absolute',
        right: -22,
        top: -40,
        width: 136,
        height: 136,
        opacity: 1 - gone,
        transform: `scale(${interpolate(enter, [0, 1], [0.3, 1]) * (1 + 0.14 * (1 - tickPop)) * (1 - 0.5 * gone)}) rotate(${hurry ? Math.sin(f * 1.6) * 6 : 0}deg)`,
      }}
    >
      <svg width="136" height="136" viewBox="0 0 136 136">
        <circle cx="68" cy="68" r="62" fill={hurry ? RED : YELLOW} stroke={INK} strokeWidth="6" />
        <circle
          cx="68"
          cy="68"
          r={R}
          fill="none"
          stroke={INK}
          strokeWidth="10"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - left)}
          strokeLinecap="round"
          transform="rotate(-90 68 68)"
          opacity={0.85}
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 76,
          lineHeight: 1,
          paddingTop: 8,
          color: hurry ? '#FFFFFF' : INK,
        }}
      >
        {t < 0 ? sec : n}
      </div>
    </div>
  );
};

const Burst: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  const k = f - at;
  if (k < 0 || k > 22) return null;
  const colors = [YELLOW, ORANGE, '#7DD3A0', '#FFFFFF', BLUE];
  return (
    <>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2 + 0.3;
        const d = interpolate(k, [0, 22], [10, 120 + (i % 3) * 30], { extrapolateRight: 'clamp' });
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              right: 70 - Math.cos(a) * d,
              top: '50%',
              width: 18,
              height: 18,
              marginTop: -9 + Math.sin(a) * d,
              borderRadius: i % 2 ? 4 : 999,
              backgroundColor: colors[i % colors.length],
              border: `3px solid ${INK}`,
              opacity: interpolate(k, [12, 22], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
              transform: `rotate(${k * 12 + i * 30}deg)`,
            }}
          />
        );
      })}
    </>
  );
};

export const Quiz: React.FC<StageProps> = ({ f, fps, scene, els, jaOn }) => {
  const { label, kind, q = {}, options = [], answer = 0, receipts, roomy, kanaOnReveal } = scene.props;
  const local = f - scene.from;
  const cd = scene.beats.find((b) => b.countdown)?.countdown;
  const revealed = els.answer !== undefined;
  const flip = pop(f, els.answer, fps, 260, 11);
  const gone = revealed ? Math.min(1, (f - (els.answer as number)) / 6) : 0;
  const jpLen = [...(q.jp ?? '')].length;
  const jpSize = Math.min(112, Math.floor((roomy ? 750 : 700) / Math.max(jpLen, 2)));
  const rowH = roomy ? (q.hint ? 78 : 92) : 70;
  const optSize = roomy ? 47 : 42;
  const card = pop(local, 1, fps, 210, 13);
  return (
    // own column (not <Box>): tighter gaps so the 3rd option ends above Pô's hat
    <div style={{ position: 'absolute', left: L.stageLeft, top: L.stageTop, width: W, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        {label && <Pill size={36}>{label}</Pill>}
        {kind && (
          <Pill bg={PAPER} color={BLUE} size={30} style={{ padding: '2px 22px 0' }}>
            {kind}
          </Pill>
        )}
      </div>
      <div style={{ position: 'relative', width: W - 40, transform: `scale(${interpolate(card, [0, 1], [0.85, 1])}) rotate(${interpolate(card, [0, 1], [-3, -0.6])}deg)` }}>
        <Card style={{ padding: roomy ? '8px 108px 6px 20px' : '8px 120px 6px', textAlign: 'center' }} shadow={11}>
          {q.kana && <div style={{ fontFamily: JP_SANS, fontWeight: 700, fontSize: roomy ? 38 : 34, color: BLUE, letterSpacing: 4, lineHeight: 1.25, opacity: kanaOnReveal ? Math.min(1, flip) : 1, height: kanaOnReveal ? 48 * Math.min(1, flip) : undefined, overflow: 'hidden' }}>{q.kana}</div>}
          <div
            style={{
              fontFamily: JP_SERIF,
              fontWeight: 700,
              fontSize: jpSize,
              lineHeight: 1.15,
              color: INK,
              whiteSpace: 'nowrap',
              transform: `scale(${jaOn ? 1 + 0.03 * Math.sin(f * 0.6) : 1})`,
            }}
          >
            {q.jp}
          </div>
          {q.hint && <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 38, color: ORANGE, lineHeight: 1.3, whiteSpace: 'nowrap' }}>{q.hint}</div>}
        </Card>
        {cd && <Clock f={f} fps={fps} from={cd.from} sec={cd.sec} gone={gone} />}
        <Listening f={f} on={jaOn} style={{ left: -22, top: -26 }} />
      </div>
      <div style={{ width: W - 40, display: 'flex', flexDirection: 'column', gap: 10, position: 'relative' }}>
        {/* the two bills take the place of the wrong options, big enough to read on a phone */}
        {revealed && receipts && (
          <div style={{ position: 'absolute', left: 0, right: 0, top: rowH + 40, zIndex: 2, display: 'flex', justifyContent: 'center', gap: 34 }}>
            {receipts.map(({ name, items, total }: { name: string; items: string; total: string }, i: number) => {
              const r = pop(f, (els.answer as number) + 10 + i * 8, fps, 200, 12);
              return (
                <div key={name} style={{ width: 410, opacity: r > 0 ? 1 : 0, transform: `translateY(${(1 - r) * -120}px) rotate(${(i ? 3 : -3) * r}deg)`, backgroundColor: '#FFFFFF', border: `4px solid ${INK}`, borderTop: `12px dashed ${INK}`, boxShadow: `7px 8px 0 ${INK}`, textAlign: 'center', fontFamily: FONT, fontWeight: 800, padding: '8px 10px 2px', whiteSpace: 'nowrap' }}>
                  <div style={{ fontSize: Math.min(40, Math.floor(700 / (name.length + items.length + 3))), lineHeight: 1.15, color: INK }}>{name} · {items}</div>
                  <div style={{ fontSize: 88, lineHeight: 1.1, color: GREEN }}>{total}</div>
                </div>
              );
            })}
          </div>
        )}
        {options.map((o: string, i: number) => {
          const at = els.options === undefined ? undefined : els.options + 5 + i * 5;
          const p = pop(f, at, fps, 240, 12);
          const right = i === answer;
          const on = revealed && right;
          const off = revealed && !right;
          const shake = off ? Math.sin((f - (els.answer as number)) * 1.9) * interpolate(flip, [0, 1], [10, 0]) : 0;
          const thinking = cd && f >= cd.from && !revealed ? 1 + 0.012 * Math.sin((f + i * 9) * 0.35) : 1;
          return (
            <div
              key={i}
              style={{
                position: 'relative',
                opacity: fade(f, at, 4) * (off ? interpolate(flip, [0, 1], [1, receipts ? 0 : 0.42]) : 1),
                transform: `translateX(${interpolate(p, [0, 1], [i % 2 ? 70 : -70, 0]) + shake}px) scale(${(on ? interpolate(flip, [0, 1], [1, 1.045]) : 1) * thinking})`,
              }}
            >
              <Card
                bg={on ? GREEN : PAPER}
                radius={26}
                shadow={on ? 9 : 6}
                style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '4px 22px 2px 10px', minHeight: rowH }}
              >
                <div
                  style={{
                    width: 56,
                    height: 56,
                    flex: '0 0 56px',
                    borderRadius: 999,
                    border: `4px solid ${INK}`,
                    backgroundColor: on ? '#FFFFFF' : off ? '#E6DED0' : YELLOW,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: FONT,
                    fontWeight: 800,
                    fontSize: 40,
                    paddingTop: 6,
                    color: on ? GREEN : INK,
                  }}
                >
                  {on ? '✓' : LETTERS[i]}
                </div>
                <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: optSize, lineHeight: 1.25, color: on ? '#FFFFFF' : INK }}>{o}</span>
              </Card>
              {off && (
                <svg width="52" height="52" viewBox="0 0 60 60" style={{ position: 'absolute', right: 22, top: (rowH - 52) / 2, opacity: flip }}>
                  <path d="M10 10 L50 50 M50 10 L10 50" stroke={RED} strokeWidth="10" strokeLinecap="round" />
                </svg>
              )}
              {on && <Burst f={f} at={els.answer as number} />}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ───────── langoo: the 3-second ending — the word is already saved on the product ─────────
export const Langoo: React.FC<StageProps> = ({ f, fps, scene, tl }) => {
  const { teaser, words, passport, riddle, badge, ytCta, wallet } = scene.props;
  const local = f - scene.from;
  const card = pop(local, 3, fps, 190, 14);
  const url = pop(local, 9, fps, 240, 11);
  const tz = pop(local, 22, fps, 200, 13);
  const w = tl.word;
  const isEn = tl.lang === 'en';
  const [tA, tB] = (teaser ?? '').split('▸').map((s: string) => s.trim());
  const ctaCues = scene.beats.flatMap((b) => b.cues ?? []);
  const ytSubAt = ctaCues.find((c) => c.do === 'ytSub')?.at ?? scene.from + Math.round(4.5 * fps);
  const ytCommentAt = ctaCues.find((c) => c.do === 'ytComment')?.at ?? scene.from + Math.round(3.0 * fps);
  const compact = !!ytCta;
  return (
    <>
      <Box>
        <div style={{ position: 'relative' }}>
          <Card
            style={{
              width: W - 40,
              padding: compact ? '16px 26px 14px' : '26px 30px 24px',
              textAlign: 'center',
              transform: `scale(${interpolate(card, [0, 1], [0.8, 1])}) rotate(-1.2deg)`,
            }}
            shadow={11}
          >
            <Pill bg="#DCFCE7" color="#15803D" size={compact ? 30 : 34} style={{ boxShadow: 'none', borderWidth: 3 }}>
              {badge ?? '✓ Đã lưu vào thẻ ôn'}
            </Pill>
            {words ? (
              words.map((x: any, i: number) => {
                const p = pop(local, 6 + i * 5, fps, 240, 12);
                return (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'baseline',
                      justifyContent: 'center',
                      gap: 22,
                      paddingTop: 6,
                      borderTop: i ? `4px dashed rgba(48,28,18,0.2)` : 'none',
                      opacity: fade(local, 6 + i * 5, 4),
                      transform: `translateX(${interpolate(p, [0, 1], [-40, 0])}px)`,
                    }}
                  >
                    <span style={{ fontFamily: isEn ? FONT : JP_SERIF, fontWeight: 800, fontSize: Math.min(isEn ? 64 : 72, Math.floor((isEn ? 720 : 560) / [...x.jp].length)), lineHeight: 1.3, color: INK, whiteSpace: 'nowrap' }}>{x.jp}</span>
                    <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 40, color: '#15803D', whiteSpace: 'nowrap' }}>{x.meaning}</span>
                  </div>
                );
              })
            ) : (
              <>
                <div style={{ fontFamily: isEn ? FONT : JP_SERIF, fontWeight: isEn ? 800 : 700, fontSize: Math.min(isEn ? 104 : compact ? 116 : 150, Math.floor((isEn ? 1050 : compact ? 680 : 800) / w.jp.length)), lineHeight: 1.2, color: INK }}>{w.jp}</div>
                <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: isEn ? 40 : compact ? 42 : 46, color: '#15803D' }}>
                  <span style={{ fontFamily: isEn ? FONT : JP_SANS, color: BLUE }}>{w.kana}</span>
                  {'  ·  '}
                  {w.meaning}
                </div>
              </>
            )}
          </Card>
          {passport && (
            <PassportStamp
              f={local}
              fps={fps}
              at={12}
              num={passport.num ?? tl.day}
              total={passport.total ?? 100}
              jp={passport.jp ?? w.jp}
              title={passport.title ?? (isEn ? 'BẪY TỪ QUEN' : 'HỘ CHIẾU NHẬT')}
              latin={passport.latin ?? isEn}
              x={W - 148}
              y={compact ? 58 : 72}
            />
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, transform: `scale(${interpolate(url, [0, 1], [0.7, 1])})` }}>
          <Pill size={compact ? 62 : 80} style={{ padding: compact ? '2px 38px 0' : '4px 48px 0', boxShadow: `8px 8px 0 ${INK}`, borderWidth: 5, lineHeight: 1.35 }}>
            {tl.url}
          </Pill>
          {tl.ctaHint && (
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: compact ? 34 : 40, lineHeight: 1.15, color: '#DCE8FF' }}>
              {tl.ctaHint.split('\n').map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
          )}
        </div>
        {riddle ? (
          ytCta ? (
            <div style={{ width: W - 40, opacity: tz > 0 ? 1 : 0, transform: `translateY(${interpolate(tz, [0, 1], [26, 0])}px) rotate(-0.8deg)` }}>
              <Card bg={PAPER} radius={28} shadow={9} style={{ padding: '12px 24px 14px', textAlign: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
                  <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: RED }}>💬 ĐỐ TẬP SAU:</span>
                  <span style={{ fontFamily: isEn ? FONT : JP_SERIF, fontWeight: 900, fontSize: isEn ? 44 : 52, color: BLUE, lineHeight: 1.1 }}>{riddle.jp}</span>
                  {riddle.kana && <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 30, color: '#64748B' }}>({riddle.kana})</span>}
                </div>
                {riddle.choices ? (
                  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, marginTop: 8 }}>
                    {riddle.choices.map((ch: string, idx: number) => (
                      <div
                        key={idx}
                        style={{
                          backgroundColor: idx === 0 ? '#DCFCE7' : '#FFE4E6',
                          color: idx === 0 ? '#15803D' : RED,
                          border: `4px solid ${INK}`,
                          borderRadius: 16,
                          padding: '2px 22px',
                          fontFamily: FONT,
                          fontWeight: 800,
                          fontSize: 34,
                        }}
                      >
                        {ch}
                      </div>
                    ))}
                    <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 32, color: ORANGE }}>{riddle.prompt ?? 'Bình luận đi!'}</span>
                  </div>
                ) : (
                  <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: ORANGE, marginTop: 4 }}>
                    {riddle.prompt ?? '= ??? (bình luận đoán đi!)'}
                  </div>
                )}
              </Card>
            </div>
          ) : (
            <div style={{ opacity: tz > 0 ? 1 : 0, transform: `translateY(${interpolate(tz, [0, 1], [30, 0])}px) rotate(-1deg)` }}>
              <Pill bg={PAPER} size={34} style={{ padding: '4px 26px 0', gap: 14 }}>
                <span style={{ color: RED }}>ĐỐ TẬP SAU:</span>
                <span style={{ fontFamily: isEn ? FONT : JP_SERIF, fontSize: isEn ? 40 : 48, color: BLUE }}>{riddle.jp}</span>
                <span style={{ color: ORANGE }}>{riddle.prompt ?? '= ??? (comment đoán đi!)'}</span>
              </Pill>
            </div>
          )
        ) : (
          teaser && (
            <div style={{ opacity: tz > 0 ? 1 : 0, transform: `translateY(${interpolate(tz, [0, 1], [30, 0])}px) rotate(1.2deg)` }}>
              <Pill bg={PAPER} size={38} style={{ padding: '4px 30px 0' }}>
                <span style={{ color: ORANGE }}>{tA}</span>
                <svg width="22" height="26" viewBox="0 0 22 26">
                  <polygon points="2,2 20,13 2,24" fill={INK} />
                </svg>
                <span>{tB}</span>
              </Pill>
            </div>
          )
        )}
      </Box>
      {wallet && <WalletRoll from={wallet.from} to={wallet.to} f={f} fps={fps} at={ctaCues.find((c) => c.do === 'wallet')?.at ?? scene.from + 20} size={56} style={{ left: 'auto', right: 64, top: 905 }} />}
      {ytCta && (
        <YtActionSideBadges
          f={f}
          fps={fps}
          subAt={ytSubAt}
          commentAt={ytCommentAt}
          subLabel={ytCta.subLabel}
          subDone={ytCta.subDone}
          commentLabel={ytCta.commentLabel}
        />
      )}
    </>
  );
};

export const STAGES: Record<string, React.FC<StageProps>> = {
  hook: () => null, // full-bleed: drawn by PoDiary through hooks.tsx
  statement: Statement,
  word: Word,
  versus: Versus,
  example: Example,
  list: List,
  photo: Photo,
  quiz: Quiz,
  langoo: Langoo,
};
