// `ng02-chau` (Nghe Ra Không? #1): a contracted phrase is an accordion. Fast speech squeezes the bellows (て・しま・う jam into ちゃう),
// slow speech pulls them open and every kana stands apart again.
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { Headline, PoSprite, SetProps, TopBar, beatAt, shake } from '../kit';
import { FONT, JP_SANS, JP_SERIF } from '../ui';
import { CLAMP, Caption, CapTheme, TL, cueMap, easeOut, jaOn, lerp, sp } from './cap';

const ART = 'episodes/ng02-chau/art/';
const INK = '#1F2422';
const CREAM = '#FBF6EA';
const RED = '#C8372D';
const TEAL = '#1F6F68';
const THEME: CapTheme = { bg: CREAM, ink: INK, hl: RED, jp: '#2C4F8C', border: INK, radius: 22 };
const ACC = { cx: 540, top: 560, h: 400 }; // accordion centre / top / height
const IMG_W = 1200;
const IMG_H = 743;
const BELLOWS = [0.255, 0.765]; // fraction of image width that is bellows

const keysOf = (tl: TL) => {
  const c = cueMap(tl);
  const ask = c.beat('ask');
  return {
    squeeze: c.at('squeeze', 0),
    lost: c.at('lost', 30),
    askMark: c.at('ask_mark'),
    cd: ask?.countdown,
    stretch: c.at('stretch'),
    press: c.at('press'),
    slowIn: c.at('slow_in'),
    slowMean: c.at('slow_mean'),
    fullIn: c.at('full_in'),
    deIn: c.at('de_in'),
    deMean: c.at('de_mean'),
    boss: c.at('boss_card'),
    sum: c.at('sum'),
    ping: c.at('langoo_ping'),
  };
};
type Keys = ReturnType<typeof keysOf>;

/** accordion drawn from three slices of one painting; `open` 0 = squeezed, 1 = wide open */
const Accordion: React.FC<{ open: number; tilt: number; wave?: number; f: number }> = ({ open, tilt, wave = 0, f }) => {
  const scale = ACC.h / IMG_H;
  const sideL = IMG_W * BELLOWS[0] * scale;
  const sideR = IMG_W * (1 - BELLOWS[1]) * scale;
  const bellowsFull = IMG_W * (BELLOWS[1] - BELLOWS[0]) * scale;
  const bw = bellowsFull * lerp(open, 0.18, 1.25);
  const total = sideL + bw + sideR;
  const x0 = ACC.cx - total / 2;
  const slice = (from: number, to: number, x: number, w: number, key: string) => (
    <div key={key} style={{ position: 'absolute', left: x, top: 0, width: w, height: ACC.h, overflow: 'hidden' }}>
      <Img
        src={staticFile(ART + 't/prop_accordion.png')}
        style={{ position: 'absolute', top: 0, height: ACC.h, width: (IMG_W * scale * w) / ((to - from) * IMG_W * scale), left: -(from * IMG_W * scale * w) / ((to - from) * IMG_W * scale) }}
      />
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: 0, top: ACC.top, width: 1080, height: ACC.h, transform: `rotate(${tilt}deg)`, filter: 'drop-shadow(10px 14px 6px rgba(0,0,0,0.3))' }}>
      {slice(BELLOWS[0], BELLOWS[1], x0 + sideL, bw, 'b')}
      {slice(0, BELLOWS[0], x0, sideL, 'l')}
      {slice(BELLOWS[1], 1, x0 + sideL + bw, sideR, 'r')}
      {wave > 0 && (
        <svg width={bw} height={ACC.h} style={{ position: 'absolute', left: x0 + sideL, top: 0 }}>
          <path
            d={Array.from({ length: 60 }, (_, i) => {
              const x = (i / 59) * bw;
              const y = ACC.h / 2 + Math.sin(i * (1.6 / Math.max(0.2, open)) + f * 0.6) * 60 * wave * Math.sin((i / 59) * Math.PI);
              return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
            }).join(' ')}
            fill="none"
            stroke={RED}
            strokeWidth={8}
            strokeLinecap="round"
            opacity={0.85}
          />
        </svg>
      )}
    </div>
  );
};

/** a line of kana whose spacing follows the accordion */
const Squeezed: React.FC<{ text: string; open: number; top: number; size: number; hl?: [number, number]; on?: boolean }> = ({ text, open, top, size, hl, on }) => {
  const chars = [...text];
  const gap = lerp(open, -size * 0.32, size * 0.08);
  return (
    <div style={{ position: 'absolute', left: 40, right: 40, top, display: 'flex', justifyContent: 'center', backgroundColor: 'rgba(251,246,234,0.94)', border: `5px solid ${INK}`, borderRadius: 22, padding: '14px 0 8px', boxShadow: '8px 10px 0 rgba(0,0,0,0.3)' }}>
      <div style={{ display: 'flex', filter: open < 0.3 ? `blur(${(0.3 - open) * 7}px)` : 'none' }}>
      {chars.map((c, i) => (
        <span
          key={i}
          style={{
            display: 'inline-block',
            marginRight: gap,
            fontFamily: JP_SERIF,
            fontWeight: 900,
            fontSize: size,
            lineHeight: 1,
            color: hl && i >= hl[0] && i < hl[1] ? RED : INK,
            
            borderBottom: on ? `6px solid ${RED}` : '6px solid transparent',
          }}
        >
          {c}
        </span>
      ))}
      </div>
    </div>
  );
};

const Note: React.FC<{ p: number; text: string; left: number; top: number; bg?: string; size?: number }> = ({ p, text, left, top, bg = '#FFE68A', size = 44 }) =>
  p <= 0 ? null : (
    <div style={{ position: 'absolute', left, top, backgroundColor: bg, padding: '10px 22px 4px', fontFamily: FONT, fontWeight: 800, fontSize: size, color: INK, transform: `rotate(-2deg) scale(${lerp(p, 0.6, 1)})`, opacity: Math.min(1, p * 2), whiteSpace: 'nowrap', boxShadow: '4px 6px 0 rgba(0,0,0,0.25)' }}>
      {text}
    </div>
  );

const Stopwatch: React.FC<{ f: number; fps: number; cd?: { from: number; sec: number } }> = ({ f, fps, cd }) => {
  if (!cd) return null;
  const end = cd.from + cd.sec * fps;
  const inP = interpolate(f, [cd.from - 8, cd.from], [0, 1], CLAMP) * interpolate(f, [end + 2, end + 10], [1, 0], CLAMP);
  if (inP <= 0) return null;
  const t = Math.max(0, f - cd.from);
  const left = Math.max(1, cd.sec - Math.floor(t / fps));
  const kick = 1 + 0.15 * Math.exp(-((t % fps) / 5));
  return (
    <div style={{ position: 'absolute', left: 720, top: 1000, width: 200, height: 200, borderRadius: '50%', backgroundColor: CREAM, border: `8px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: inP, transform: `scale(${kick})`, fontFamily: FONT, fontWeight: 800, fontSize: 120, color: RED }}>
      {left}
    </div>
  );
};

const Ng02Accordion: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const K = keysOf(tl);
  const local = f - scene.from;
  const jx = shake(f, [K.lost, K.press, K.deIn], 7);
  const ja = jaOn(beat, f);

  // how open the bellows are
  let open = 0.55 + 0.05 * Math.sin(f * 0.08);
  if (phase === 'hook') open = 0.15 + 0.45 * Math.abs(Math.sin(f * 0.35));
  if (phase === 'ask') open = 0.25 + 0.04 * Math.sin(f * 0.3);
  if (phase === 'reveal') {
    if (beat.id === 'reveal') open = lerp(easeOut(interpolate(f, [K.stretch, K.stretch + 16], [0, 1], CLAMP)), 0.25, 0.95) - 0.5 * interpolate(f, [K.press, K.press + 6, K.press + 20], [0, 1, 0], CLAMP);
    else if (beat.id === 'slow') open = 0.95 + 0.04 * Math.sin(f * 0.1);
    else if (beat.id === 'full') open = 1;
    else if (beat.id === 'de') open = f >= K.deIn ? lerp(easeOut(interpolate(f, [K.deIn, K.deIn + 10], [0, 1], CLAMP)), 0.9, 0.35) : 0.9;
    else open = 0.6;
  }
  const zoom = phase === 'hook' ? interpolate(local, [0, 72], [1.6, 1.04], { ...CLAMP, easing: easeOut }) : 1.04;

  const line = (() => {
    if (phase === 'hook') return { t: '宿題、忘れちゃった', size: 96, hl: [5, 9] as [number, number] };
    if (phase === 'ask') return { t: 'ちゃった', size: 150, hl: [0, 4] as [number, number] };
    if (beat.id === 'reveal') return f >= K.stretch + 8 ? { t: 'てしまった', size: 130, hl: [0, 5] as [number, number] } : { t: 'ちゃった', size: 140, hl: [0, 4] as [number, number] };
    if (beat.id === 'slow') return { t: '宿題、忘れちゃった', size: 92, hl: [5, 9] as [number, number] };
    if (beat.id === 'full') return { t: '宿題を忘れてしまった', size: 82, hl: [5, 10] as [number, number] };
    if (beat.id === 'de') return { t: '全部飲んじゃった', size: 96, hl: [4, 8] as [number, number] };
    return null;
  })();

  return (
    <AbsoluteFill style={{ backgroundColor: '#22413D', overflow: 'hidden' }}>
      <Img src={staticFile(ART + 'bg_music_corner.png')} style={{ position: 'absolute', left: -50 + jx * 0.4, top: -40, width: 1180, height: 2000, objectFit: 'cover', transform: `scale(${zoom})` }} />
      {phase !== 'outro' && phase !== 'hook' && beat.id !== 'polite' && <Accordion open={open} tilt={Math.sin(f * 0.05) * 2 + jx * 0.2} wave={ja ? 1 : 0.35} f={f} />}
      {phase === 'hook' && <Accordion open={open} tilt={Math.sin(f * 0.5) * 4 + jx * 0.3} wave={1} f={f} />}
      {line && phase !== 'outro' && <Squeezed text={line.t} open={phase === 'hook' ? open * 0.9 : Math.min(1, open)} top={phase === 'hook' ? 400 : 330} size={line.size} hl={line.hl} on={ja} />}
      {/* kana readings + lesson notes */}
      {phase === 'reveal' && beat.id === 'reveal' && <Note p={sp(f, K.stretch + 10, fps, 300, 14)} text="ちゃった = てしまった" left={430} top={1030} bg={CREAM} size={58} />}
      {phase === 'reveal' && beat.id === 'slow' && (
        <>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center', fontFamily: JP_SANS, fontSize: 36, color: '#FFFFFF', textShadow: '2px 2px 0 #000' }}>しゅくだい、わすれちゃった</div>
          <Note p={sp(f, K.slowMean, fps, 320, 14)} text="LỠ QUÊN BÀI TẬP MẤT RỒI" left={300} top={1010} />
          {sp(f, K.slowIn, fps, 260, 15) > 0 && (
            <Img src={staticFile(ART + 't/prop_notebook.png')} style={{ position: 'absolute', left: 660, top: 1110, width: 300, transform: `rotate(${8 + Math.sin(f * 0.1) * 3}deg) scale(${sp(f, K.slowIn, fps, 260, 15)})` }} />
          )}
        </>
      )}
      {phase === 'reveal' && beat.id === 'full' && <Note p={sp(f, K.fullIn, fps, 300, 14)} text="ĐẦY ĐỦ · TRANG TRỌNG HƠN" left={340} top={1030} bg={CREAM} />}
      {phase === 'reveal' && beat.id === 'de' && (
        <>
          <Note p={sp(f, K.deIn, fps, 300, 14)} text="で しまう → じゃう" left={430} top={1010} bg={CREAM} size={54} />
          <Note p={sp(f, K.deMean, fps, 320, 14)} text="LỠ UỐNG HẾT RỒI" left={460} top={1130} />
        </>
      )}
      {phase === 'reveal' && beat.id === 'polite' && (
        <div style={{ position: 'absolute', left: 80, top: 330, width: 840 }}>
          {[
            ['BẠN BÈ', '忘れちゃった', TEAL],
            ['SẾP', '忘れてしまいました', RED],
          ].map(([who, jp, col], i) => {
            const p = sp(f, i === 0 ? beat.from : K.boss, fps, 280, 14);
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 26, opacity: p, transform: `translateX(${(1 - p) * -60}px)` }}>
                <div style={{ width: 200, backgroundColor: col, color: '#FFFFFF', borderRadius: 14, fontFamily: FONT, fontWeight: 800, fontSize: 44, textAlign: 'center', padding: '10px 0 4px' }}>{who}</div>
                <div style={{ backgroundColor: CREAM, borderRadius: 14, border: `4px solid ${INK}`, padding: '10px 24px 4px', fontFamily: JP_SERIF, fontWeight: 900, fontSize: 64, color: INK, whiteSpace: 'nowrap' }}>{jp}</div>
              </div>
            );
          })}
        </div>
      )}
      {phase === 'ask' && <Stopwatch f={f} fps={fps} cd={K.cd} />}
      {phase === 'ask' && sp(f, K.askMark, fps, 300, 14) > 0 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 930, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 90, color: '#FFFFFF', WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill', transform: `scale(${sp(f, K.askMark, fps, 300, 14)})` }}>
          = ？
        </div>
      )}
      {phase === 'outro' && (() => {
        const p = sp(f, K.sum, fps, 230, 16);
        const ping = f >= K.ping ? 1 + 0.12 * Math.exp(-(f - K.ping) / 8) : 1;
        return (
          <div style={{ position: 'absolute', left: 50, top: 270, width: 900, opacity: Math.min(1, p * 2), transform: `scale(${lerp(p, 0.85, 1)})` }}>
            <div style={{ backgroundColor: CREAM, borderRadius: 22, border: `5px solid ${INK}`, padding: '26px 34px 22px', boxShadow: '10px 14px 0 rgba(0,0,0,0.35)' }}>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: RED }}>NÓI TẮT = “LỠ… MẤT RỒI”</div>
              {[
                ['てしまう → ちゃう', '忘れちゃった'],
                ['でしまう → じゃう', '飲んじゃった'],
              ].map(([rule, ex], i) => (
                <div key={i} style={{ marginTop: 18, display: 'flex', alignItems: 'baseline', gap: 24 }}>
                  <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 58, color: INK, whiteSpace: 'nowrap' }}>{rule}</div>
                  <div style={{ fontFamily: JP_SERIF, fontWeight: 700, fontSize: 40, color: TEAL, whiteSpace: 'nowrap' }}>{ex}</div>
                </div>
              ))}
              <div style={{ marginTop: 14, fontFamily: FONT, fontWeight: 700, fontSize: 32, color: '#6A6155' }}>Chỉ dùng với bạn bè</div>
            </div>
            <div style={{ marginTop: 26, display: 'inline-block', backgroundColor: '#FFD666', border: `5px solid ${INK}`, borderRadius: 18, padding: '6px 28px 0', fontFamily: FONT, fontWeight: 800, fontSize: 66, color: INK, transform: `scale(${ping})` }}>{tl.url}</div>
            {scene.props?.teaser && <div style={{ marginTop: 18, maxWidth: 400, fontFamily: FONT, fontWeight: 800, fontSize: 36, lineHeight: 1.2, color: '#FFFFFF', backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 12, padding: '10px 18px 4px' }}>{scene.props.teaser}</div>}
          </div>
        );
      })()}
      <div style={{ position: 'absolute', left: phase === 'outro' ? 480 : -30, top: phase === 'outro' ? 960 : 930, width: 560, height: 560 }}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
      </div>
      {phase === 'hook' ? (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 360, background: 'linear-gradient(180deg, rgba(10,24,22,0.75), rgba(10,24,22,0))' }}>
          <Headline scene={scene} f={f} fps={fps} top={70} size={150} accent="#FFD666" />
        </div>
      ) : (
        <TopBar tl={tl} hideUrl={phase === 'outro'} />
      )}
      {phase !== 'hook' && <Caption beat={beat} f={f} fps={fps} theme={THEME} />}
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = { ng02_accordion: Ng02Accordion };
