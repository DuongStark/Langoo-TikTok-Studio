// `ph02-kusa` (Chuyện Của Pô): a giant laptop keyboard seen from above. Every "w" Pô types sprouts a tuft of grass between the keys;
// the more he laughs the thicker the lawn, until he has to push a lawn mower across it.
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { SetProps, beatAt, shake } from '../kit';
import { FONT, HAND } from '../ui';
import { CLAMP, CapTheme, cueMap, jaOn, sp } from './cap';
import { Bg, Chrome, Note, Po, Summary, WordCard, hookZoom } from './storykit';

const ART = 'episodes/ph02-kusa/art/';
const INK = '#1E2A1A';
const CREAM = '#F8F6EC';
const GREEN = '#3E9A3A';
const THEME: CapTheme = { bg: CREAM, ink: INK, hl: GREEN, jp: '#2C4F8C', border: INK, radius: 16 };
// pseudo-random tuft positions over the keyboard
const TUFTS = Array.from({ length: 46 }, (_, i) => ({ x: 40 + ((i * 197) % 940), y: 420 + ((i * 331) % 900), s: 0.6 + ((i * 7) % 5) * 0.12 }));

const Ph02Keyboard: React.FC<SetProps> = (p) => {
  const { tl, scene, f, fps } = p;
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const C = cueMap(tl);
  const local = f - scene.from;
  const ja = jaOn(beat, f);
  const sproutAt = C.at('sprout', 40);
  const grow = C.at('grow');
  const mowAt = C.at('mow');
  // how many tufts are up, and how tall
  let n = 0;
  if (phase === 'hook') n = Math.floor(interpolate(f, [sproutAt - 20, sproutAt + 20], [3, 46], CLAMP));
  else if (phase === 'story') n = beat.id === 'lesson' || beat.id === 'polite' ? 0 : 46;
  let tall = 1;
  if (f >= grow) tall = 1 + 0.8 * sp(f, grow, fps, 200, 10);
  const mowX = beat.id === 'mower' ? interpolate(f, [mowAt, mowAt + 60], [-300, 1200], CLAMP) : -999;
  const jx = shake(f, [sproutAt, grow], 5);
  const typing = phase === 'hook' && local < 40;
  const wTokens = Array.from({ length: Math.min(12, Math.floor(local / 3)) }, (_, i) => i);

  return (
    <AbsoluteFill style={{ backgroundColor: '#3A3A3A', overflow: 'hidden' }}>
      <Bg src={ART + 'bg_keyboard.png'} zoom={phase === 'hook' ? hookZoom(local, 1.6) : 1.04} dx={jx * 0.5} />
      {/* typed w's floating up from the keys */}
      {typing &&
        wTokens.map((i) => (
          <div key={i} style={{ position: 'absolute', left: 120 + ((i * 173) % 800), top: 900 - (local - i * 3) * 9, fontFamily: FONT, fontWeight: 800, fontSize: 90, color: '#FFFFFF', WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill', opacity: 1 - (local - i * 3) / 40 }}>
            w
          </div>
        ))}
      {TUFTS.slice(0, n).map((t, i) => {
        if (mowX > t.x - 60) return null;
        const pop = phase === 'hook' ? sp(f, sproutAt - 20 + i, fps, 300, 11) : 1;
        return <Img key={i} src={staticFile(ART + 't/prop_grass.png')} style={{ position: 'absolute', left: t.x - 70, top: t.y - 100 * tall, width: 150 * t.s, transformOrigin: '50% 100%', transform: `scale(${pop}, ${pop * tall}) rotate(${Math.sin(f * 0.1 + i) * 5}deg)` }} />;
      })}
      {beat.id === 'mower' && (
        <>
          <Img src={staticFile(ART + 't/prop_mower.png')} style={{ position: 'absolute', left: mowX, top: 760, width: 360 }} />
          {f >= mowAt &&
            Array.from({ length: 16 }, (_, i) => (
              <div key={i} style={{ position: 'absolute', left: mowX + 40 + ((i * 37) % 120), top: 760 - ((f - mowAt + i * 5) % 40) * 8, width: 16, height: 40, backgroundColor: GREEN, borderRadius: 8, transform: `rotate(${i * 40 + f * 12}deg)`, opacity: 0.8 }} />
            ))}
        </>
      )}
      {phase === 'story' && beat.id === 'w' && <WordCard p={sp(f, C.at('w_card'), fps, 300, 14)} jp="w = 笑う" kana="わらう" vi="CƯỜI" glow={ja} color={GREEN} ink={INK} bg={CREAM} />}
      {phase === 'story' && beat.id === 'grass' && (
        <>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 130, color: '#FFFFFF', WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill', letterSpacing: -6 }}>wwwwww</div>
          <WordCard p={sp(f, C.at('kusa_card'), fps, 300, 14)} jp="草" kana="くさ" vi="CỎ = CƯỜI" glow={ja} color={GREEN} ink={INK} bg={CREAM} size={140} />
        </>
      )}
      {phase === 'story' && beat.id === 'haeru' && <WordCard p={sp(f, beat.ja?.from ?? beat.from, fps, 300, 14)} jp="草生える" kana="くさはえる" vi="CỎ MỌC RỒI = BUỒN CƯỜI QUÁ" glow={ja} color={GREEN} ink={INK} bg={CREAM} />}
      {phase === 'story' && beat.id === 'ex' && <WordCard p={sp(f, C.at('ex_card'), fps, 300, 14)} jp="マジで草" kana="まじでくさ" vi="BUỒN CƯỜI THẬT SỰ LUÔN" glow={ja} color={GREEN} ink={INK} bg={CREAM} />}
      {phase === 'story' && beat.id === 'lesson' && <Note p={sp(f, C.at('lesson_note'), fps, 320, 13)} text="CƯỜI ÍT THÔI, ĐỠ CẮT CỎ" left={160} top={360} />}
      {phase === 'story' && beat.id === 'polite' && <Note p={sp(f, C.at('warn'), fps, 320, 13)} text="TIẾNG LÓNG MẠNG · KHÔNG NHẮN SẾP" left={110} top={340} bg="#FFD1C2" />}
      {phase === 'hook' && f >= sproutAt && <div style={{ position: 'absolute', left: 560, top: 820, fontFamily: HAND, fontWeight: 800, fontSize: 90, color: '#FFFFFF', WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill', transform: `rotate(-8deg) scale(${sp(f, sproutAt, fps, 320, 12)})` }}>MỌC!</div>}
      {phase === 'outro' && (
        <Summary tl={tl} f={f} fps={fps} sumAt={C.at('sum', scene.from)} pingAt={C.at('langoo_ping')} ink={INK} bg={CREAM} color={GREEN}
          rows={[['w = 笑う', 'cười (わらう)'], ['草', 'くさ · cỏ = cười'], ['草生える', 'くさはえる · buồn cười quá']]} />
      )}
      <Po tl={tl} mood={beat.po} f={f} left={phase === 'outro' ? 480 : beat.id === 'mower' ? mowX - 200 : -30} top={phase === 'outro' ? 960 : 930} size={560} />
      <Chrome {...p} phase={phase} beat={beat} theme={THEME} accent="#B6F09C" shade="rgba(20,30,15,0.75)" />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = { ph02_keyboard: Ph02Keyboard };
