// `ph09-oshi` (Chuyện Của Pô): a concert hall full of glowing penlights. Pô waves his uchiwa fan — and the star in the middle of the
// stage is a golden taiyaki. Every bite of his "oshi" pops confetti and stamps 尊い.
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { SetProps, beatAt, shake } from '../kit';
import { FONT, HAND, JP_SERIF } from '../ui';
import { CLAMP, CapTheme, cueMap, jaOn, lerp, sp } from './cap';
import { Bg, Chrome, Note, Po, Stamp, Summary, WordCard, hookZoom } from './storykit';

const ART = 'episodes/ph09-oshi/art/';
const INK = '#1E1430';
const CREAM = '#FBF4EC';
const PINK = '#FF5FA2';
const GOLD = '#FFD14A';
const THEME: CapTheme = { bg: CREAM, ink: INK, hl: PINK, jp: '#2C4F8C', border: INK, radius: 24 };

const Ph09Concert: React.FC<SetProps> = (p) => {
  const { tl, scene, f, fps } = p;
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const C = cueMap(tl);
  const local = f - scene.from;
  const ja = jaOn(beat, f);
  const reveal = C.at('reveal_star', 40);
  const bite = C.at('bite');
  const jx = shake(f, [reveal, bite], 6);
  const starP = phase === 'hook' ? Math.max(0.85, sp(f, reveal - 6, fps, 220, 12)) : 1;
  const bites = phase === 'story' && (beat.id === 'toutoi' || beat.id === 'payoff' || beat.id === 'happy') && f >= bite ? 1 : 0;
  const confettiAt = C.at('toutoi_stamp');

  return (
    <AbsoluteFill style={{ backgroundColor: '#0E0A1E', overflow: 'hidden' }}>
      <Bg src={ART + 'bg_concert.png'} zoom={phase === 'hook' ? hookZoom(local, 2.2) : 1.04} dx={jx * 0.5 + (phase === 'hook' ? Math.sin(local * 0.3) * 40 * Math.max(0, 1 - local / 60) : 0)} filter={phase === 'outro' ? 'brightness(0.55)' : undefined} />
      {/* sweeping spotlights */}
      <svg width="1080" height="1920" style={{ position: 'absolute', left: 0, top: 0, mixBlendMode: 'screen' }}>
        {[0, 1, 2].map((i) => {
          const a = Math.sin(f * 0.04 + i * 2) * 25;
          return <polygon key={i} points={`${200 + i * 340},0 ${150 + i * 340},0 ${300 + i * 200 + a * 8},900 ${420 + i * 200 + a * 8},900`} fill={[PINK, GOLD, '#7FD0FF'][i]} opacity={0.18} />;
        })}
      </svg>
      {/* the star of the show */}
      {phase !== 'outro' && (
        <div style={{ position: 'absolute', left: 300, top: 470, width: 480, transform: `scale(${starP}) rotate(${Math.sin(f * 0.08) * 4}deg)`, opacity: Math.min(1, starP * 2) }}>
          <div style={{ position: 'absolute', inset: -60, borderRadius: '50%', background: `radial-gradient(circle, ${GOLD}88, transparent 65%)` }} />
          <Img src={staticFile(ART + 't/prop_taiyaki.png')} style={{ position: 'relative', width: '100%', clipPath: bites ? 'polygon(0 0, 82% 0, 74% 22%, 86% 40%, 76% 58%, 100% 70%, 100% 100%, 0 100%)' : undefined }} />
        </div>
      )}
      {f >= confettiAt &&
        Array.from({ length: 30 }, (_, i) => {
          const t = f - confettiAt;
          return <div key={i} style={{ position: 'absolute', left: 540 + Math.cos(i) * (t * (6 + (i % 5))), top: 700 + Math.sin(i * 1.3) * t * 5 + t * t * 0.25, width: 14, height: 22, backgroundColor: [PINK, GOLD, '#7FD0FF', '#FFFFFF'][i % 4], transform: `rotate(${i * 30 + t * 10}deg)`, opacity: Math.max(0, 1 - t / 60) }} />;
        })}
      {phase === 'hook' && f >= reveal && <div style={{ position: 'absolute', left: 380, top: 400, fontFamily: HAND, fontWeight: 800, fontSize: 80, color: GOLD, WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill', transform: `rotate(-6deg) scale(${sp(f, reveal, fps, 320, 12)})` }}>IDOL?!</div>}
      {beat.id === 'oshi' && <WordCard p={sp(f, beat.ja?.from ?? beat.from, fps, 300, 14)} jp="推し" kana="おし" vi="NGƯỜI MÌNH MÊ NHẤT" glow={ja} color={PINK} ink={INK} bg={CREAM} size={130} />}
      {beat.id === 'katsu' && <WordCard p={sp(f, beat.ja?.from ?? beat.from, fps, 300, 14)} jp="推し活" kana="おしかつ" vi="ĐU IDOL" glow={ja} color={PINK} ink={INK} bg={CREAM} size={120} />}
      {beat.id === 'fan' && <WordCard p={sp(f, C.at('fan_card'), fps, 300, 14)} jp="うちわ" vi="QUẠT CỔ VŨ" glow={ja} color={PINK} ink={INK} bg={CREAM} size={120} />}
      {beat.id === 'happy' && <Note p={sp(f, C.at('happy_note'), fps, 300, 14)} text="HẾT TIỀN NHƯNG HẠNH PHÚC" left={160} top={340} />}
      {beat.id === 'taiyaki' && <Note p={sp(f, C.at('star_close'), fps, 300, 14)} text="たい焼き · BÁNH CÁ NƯỚNG" left={200} top={340} />}
      {beat.id === 'toutoi' && <Stamp p={sp(f, confettiAt, fps, 340, 11)} text="尊い！" left={360} top={330} color={PINK} size={96} />}
      {beat.id === 'toutoi' && f >= confettiAt + 10 && <Note p={sp(f, confettiAt + 10, fps, 300, 14)} text="QUÁ ĐỈNH, XÚC ĐỘNG MUỐN KHÓC" left={120} top={1020} />}
      {beat.id === 'payoff' && <Note p={sp(f, C.at('wallet'), fps, 300, 14)} text="VÍ: ¥0" left={640} top={1060} bg="#FFD1C2" size={56} />}
      {phase !== 'outro' && (beat.id === 'katsu' || beat.id === 'fan' || beat.id === 'payoff' || beat.id === 'happy' || phase === 'hook') && (
        <Img src={staticFile(ART + 't/prop_uchiwa.png')} style={{ position: 'absolute', left: 360, top: 900, width: 220, transformOrigin: '50% 100%', transform: `rotate(${Math.sin(f * 0.5) * 18}deg)` }} />
      )}
      {phase !== 'outro' && (beat.id === 'katsu' || beat.id === 'fan' || beat.id === 'payoff' || beat.id === 'happy' || phase === 'hook') && (
        <div style={{ position: 'absolute', left: 395, top: 960, width: 150, textAlign: 'center', fontFamily: JP_SERIF, fontWeight: 900, fontSize: 50, color: PINK, transformOrigin: '50% 160%', transform: `rotate(${Math.sin(f * 0.5) * 18}deg)` }}>推し</div>
      )}
      {phase === 'outro' && (
        <Summary tl={tl} f={f} fps={fps} sumAt={C.at('sum', scene.from)} pingAt={C.at('langoo_ping')} ink={INK} bg={CREAM} color={PINK}
          rows={[['推し', 'おし · người mình mê nhất'], ['推し活', 'おしかつ · đu idol'], ['尊い', 'とうとい · quá đỉnh, xúc động']]} />
      )}
      <Po tl={tl} mood={beat.po} f={f} left={phase === 'outro' ? 480 : -40} top={phase === 'outro' ? 960 : 940} size={560} />
      <Chrome {...p} phase={phase} beat={beat} theme={THEME} accent={GOLD} shade="rgba(10,5,25,0.8)" />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = { ph09_concert: Ph09Concert };
