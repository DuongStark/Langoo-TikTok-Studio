// `ph06-ikezu` (Chuyện Của Pô): a Kyoto machiya street at dusk. Each polite compliment is printed in blue on a washi card;
// sweeping a red-lens magnifier over it hides the blue and reveals the real meaning printed in red.
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { SetProps, beatAt, shake } from '../kit';
import { FONT, JP_SANS, JP_SERIF } from '../ui';
import { CLAMP, CapTheme, cueMap, jaOn, sp } from './cap';
import { Bg, Chrome, Note, Po, Summary, WordCard, hookZoom } from './storykit';

const ART = 'episodes/ph06-ikezu/art/';
const INK = '#2A1A14';
const CREAM = '#FBF3E6';
const BLUE = '#2C5F9E';
const RED = '#C8372D';
const THEME: CapTheme = { bg: CREAM, ink: INK, hl: RED, jp: BLUE, border: INK, radius: 10 };
const CARD = { x: 70, y: 300, w: 860 };

/** washi card with a blue surface line and a red hidden line; `lens` 0..1 sweeps the red magnifier across */
const DecoderCard: React.FC<{ f: number; inP: number; jp: string; kana: string; surface: string; real: string; lens: number }> = ({ f, inP, jp, kana, surface, real, lens }) => {
  const h = (CARD.w * 759) / 1200;
  const lx = CARD.x - 120 + lens * (CARD.w + 40);
  return (
    <>
      <div style={{ position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: h, transform: `scale(${inP}) rotate(${-1.5 + Math.sin(f * 0.3) * 2.5 * Math.max(0, 1 - f / 60)}deg) translateY(${Math.sin(f * 0.25) * 20 * Math.max(0, 1 - f / 60)}px)`, opacity: Math.min(1, inP * 2) }}>
        <Img src={staticFile(ART + 't/prop_card.png')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: h * 0.2, textAlign: 'center' }}>
          <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: jp.length > 10 ? 54 : 66, color: INK, whiteSpace: 'nowrap' }}>{jp}</div>
          <div style={{ fontFamily: JP_SANS, fontSize: 28, color: '#6A5845' }}>{kana}</div>
        </div>
        {/* two meaning layers: blue (surface) is clipped away where the lens has passed, red (real) shows there */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: h * 0.6, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 48, color: BLUE, clipPath: `inset(0 0 0 ${lens * 100}%)` }}>“{surface}”</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: h * 0.6, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 52, color: RED, clipPath: `inset(0 ${(1 - lens) * 100}% 0 0)` }}>→ {real}</div>
      </div>
      {lens > 0 && lens < 1.05 && <Img src={staticFile(ART + 't/prop_red_lens.png')} style={{ position: 'absolute', left: lx, top: CARD.y + h * 0.35, width: 220, transform: `rotate(${-20 + Math.sin(f * 0.2) * 4}deg)`, filter: 'drop-shadow(6px 10px 4px rgba(0,0,0,0.35))' }} />}
    </>
  );
};

const Ph06Kyoto: React.FC<SetProps> = (p) => {
  const { tl, scene, f, fps } = p;
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const C = cueMap(tl);
  const local = f - scene.from;
  const ja = jaOn(beat, f);
  const jx = shake(f, [C.at('decode', 40), C.at('real1'), C.at('real2')], 6);
  const sweep = (at: number) => interpolate(f, [at, at + 22], [0, 1.05], CLAMP);

  let card: React.ReactNode = null;
  if (phase === 'hook') card = <DecoderCard f={f} inP={1} jp="お上手にならはったなあ" kana="おじょうずに ならはったなあ" surface="Giỏi lên nhiều ghê" real="ỒN QUÁ ĐÓ" lens={sweep(C.at('decode', 40) - 10)} />;
  if (beat.id === 'praise') card = <DecoderCard f={f} inP={sp(f, C.at('card1'), fps, 260, 15)} jp="お上手にならはったなあ" kana="おじょうずに ならはったなあ" surface="Giỏi lên nhiều ghê" real="ỒN QUÁ ĐÓ" lens={0} />;
  if (beat.id === 'lens1') card = <DecoderCard f={f} inP={1} jp="お上手にならはったなあ" kana="おじょうずに ならはったなあ" surface="Giỏi lên nhiều ghê" real="ỒN QUÁ ĐÓ" lens={sweep(C.at('lens_go'))} />;
  if (beat.id === 'bubu') card = <DecoderCard f={f} inP={sp(f, C.at('card2'), fps, 260, 15)} jp="ぶぶ漬けでもどうどす" kana="ぶぶづけでも どうどす" surface="Ăn chút cơm chan trà nhé" real="VỀ ĐI THÔI" lens={sweep(C.at('real2') - 14)} />;

  return (
    <AbsoluteFill style={{ backgroundColor: '#2A1E24', overflow: 'hidden' }}>
      <Bg src={ART + 'bg_kyoto_street.png'} zoom={phase === 'hook' ? hookZoom(local, 2.4) : 1.04} dx={jx * 0.5 + (phase === 'hook' ? Math.sin(local * 0.3) * 50 * Math.max(0, 1 - local / 60) : 0)} filter={phase === 'outro' ? 'brightness(0.55)' : undefined} />
      {card}
      {phase === 'hook' && (
        <svg width="1080" height="1920" style={{ position: 'absolute', left: 0, top: 0 }}>
          {Array.from({ length: 6 }, (_, i) => {
            const t = ((local * 2 + i * 30) % 120) / 120;
            return <text key={i} x={380 + i * 70} y={1000 - t * 300} fill="#FFFFFF" opacity={1 - t} fontSize={60} fontFamily={FONT}>♪</text>;
          })}
        </svg>
      )}
      {beat.id === 'caveat' && <Note p={sp(f, C.at('ribbon'), fps, 300, 14)} text="CHỈ LÀ KIỂU NÓI ĐÙA NỔI TIẾNG" left={120} top={360} bg="#FFF0B3" />}
      {beat.id === 'answer' && <WordCard p={sp(f, C.at('answer_card'), fps, 300, 14)} jp="そろそろ失礼します" kana="そろそろ しつれいします" vi="TỚ XIN PHÉP VỀ ĐÂY" glow={ja} color="#2E8B57" ink={INK} bg={CREAM} size={70} />}
      {phase === 'outro' && (
        <Summary tl={tl} f={f} fps={fps} sumAt={C.at('sum', scene.from)} pingAt={C.at('langoo_ping')} ink={INK} bg={CREAM} color={RED}
          rows={[['お上手にならはったなあ', 'khen giỏi lên → ý: ồn quá'], ['ぶぶ漬けでもどうどす', 'mời cơm chan trà → ý: về đi'], ['そろそろ失礼します', 'đáp: tớ xin phép về đây']]} />
      )}
      <Po tl={tl} mood={beat.po} f={f} left={phase === 'outro' ? 480 : -30} top={phase === 'outro' ? 960 : 930} size={580} />
      <Chrome {...p} phase={phase} beat={beat} theme={THEME} accent="#FFC85C" shade="rgba(30,15,20,0.8)" />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = { ph06_kyoto: Ph06Kyoto };
