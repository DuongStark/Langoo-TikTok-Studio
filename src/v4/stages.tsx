import React from 'react';
import { Img, Loop, OffthreadVideo, interpolate, staticFile } from 'remotion';
import { StageProps } from './types';
import { BLUE, Card, FONT, GREEN, HAND, INK, JP_SANS, JP_SERIF, L, Listening, ORANGE, PAPER, Pill, RED, YELLOW, fade, pop } from './ui';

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
  const { label, chars = [], kana, romaji, meaning, note } = scene.props;
  const glyphs = chars.reduce((n: number, c: any) => n + c.c.length, 0);
  const size = Math.min(176, Math.floor(790 / Math.max(glyphs, 2)));
  const struck = fade(f, els.strike, 8);
  const mLen = (meaning ?? '').length;
  return (
    <Box>
      {label && <Pill size={36}>{label}</Pill>}
      <Card style={{ width: W, padding: '22px 30px 20px', position: 'relative' }} shadow={11}>
        <div style={{ height: 70, display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 26, opacity: fade(f, els.kana, 5) }}>
          <span style={{ fontFamily: JP_SANS, fontWeight: 700, fontSize: 56, color: BLUE, letterSpacing: 8 }}>{kana}</span>
          {romaji && <span style={{ fontFamily: FONT, fontWeight: 600, fontSize: 40, color: '#6E5A4C' }}>{romaji}</span>}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: glyphs > 3 ? 34 : 70 }}>
          {chars.map((c: any, i: number) => {
            const g = pop(f, els.gloss === undefined ? undefined : els.gloss + i * 4, fps);
            return (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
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
                    opacity: g > 0 ? 1 : 0,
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
            <div style={{ position: 'relative', fontFamily: JP_SERIF, fontWeight: 700, fontSize: 132, lineHeight: 1.15, color: INK }}>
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

// ───────── photo: a real picture or short muted clip, taped into the notebook like a polaroid ─────────
export const Photo: React.FC<StageProps> = ({ f, fps, scene }) => {
  const { label, src, caption, video, durationSec } = scene.props;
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
          <div style={{ width: '100%', height: 440, borderRadius: 10, overflow: 'hidden', border: `4px solid ${INK}`, backgroundColor: '#E9E2D2' }}>
            {isVideo ? (
              <Loop durationInFrames={loopFrames}>
                <OffthreadVideo src={staticFile(src)} muted style={frame} />
              </Loop>
            ) : (
              // slow push-in so a still photo never reads as a frozen frame
              <Img src={staticFile(src)} style={{ ...frame, transform: `scale(${1 + 0.0012 * local})` }} />
            )}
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

// ───────── langoo: the 3-second ending — the word is already saved on the product ─────────
export const Langoo: React.FC<StageProps> = ({ f, fps, scene, tl }) => {
  const { teaser } = scene.props;
  const local = f - scene.from;
  const card = pop(local, 3, fps, 190, 14);
  const url = pop(local, 9, fps, 240, 11);
  const tz = pop(local, 22, fps, 200, 13);
  const w = tl.word;
  const [tA, tB] = (teaser ?? '').split('▸').map((s: string) => s.trim());
  return (
    <Box>
      <Card
        style={{
          width: W - 40,
          padding: '26px 30px 24px',
          textAlign: 'center',
          transform: `scale(${interpolate(card, [0, 1], [0.8, 1])}) rotate(-1.2deg)`,
        }}
        shadow={11}
      >
        <Pill bg="#DCFCE7" color="#15803D" size={34} style={{ boxShadow: 'none', borderWidth: 3 }}>
          ✓ Đã lưu vào thẻ ôn
        </Pill>
        <div style={{ fontFamily: JP_SERIF, fontWeight: 700, fontSize: Math.min(150, Math.floor(800 / w.jp.length)), lineHeight: 1.22, color: INK }}>{w.jp}</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 46, color: '#15803D' }}>
          <span style={{ fontFamily: JP_SANS, color: BLUE }}>{w.kana}</span>
          {'  ·  '}
          {w.meaning}
        </div>
      </Card>
      <div style={{ display: 'flex', alignItems: 'center', gap: 26, transform: `scale(${interpolate(url, [0, 1], [0.7, 1])})` }}>
        <Pill size={80} style={{ padding: '4px 48px 0', boxShadow: `8px 8px 0 ${INK}`, borderWidth: 5, lineHeight: 1.35 }}>
          {tl.url}
        </Pill>
        {tl.ctaHint && (
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 40, lineHeight: 1.15, color: '#DCE8FF' }}>
            {tl.ctaHint.split('\n').map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>
        )}
      </div>
      {teaser && (
        <div style={{ opacity: tz > 0 ? 1 : 0, transform: `translateY(${interpolate(tz, [0, 1], [30, 0])}px) rotate(1.2deg)` }}>
          <Pill bg={PAPER} size={38} style={{ padding: '4px 30px 0' }}>
            <span style={{ color: ORANGE }}>{tA}</span>
            <svg width="22" height="26" viewBox="0 0 22 26">
              <polygon points="2,2 20,13 2,24" fill={INK} />
            </svg>
            <span>{tB}</span>
          </Pill>
        </div>
      )}
    </Box>
  );
};

export const STAGES: Record<string, React.FC<StageProps>> = {
  statement: Statement,
  word: Word,
  versus: Versus,
  example: Example,
  list: List,
  photo: Photo,
  langoo: Langoo,
};
