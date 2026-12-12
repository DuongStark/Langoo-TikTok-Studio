// `ph10-yoiotoshi` (Chuyện Của Pô): a Japanese office on the last working day, with a giant hourglass in the middle of the room.
// Sand still falling = still the old year → よいお年を; sand all down = new year → あけましておめでとう.
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { SetProps, beatAt, shake } from '../kit';
import { FONT, HAND, JP_SERIF } from '../ui';
import { CLAMP, CapTheme, cueMap, jaOn, lerp, sp } from './cap';
import { Bg, Chrome, Note, Po, Stamp, Summary, WordCard, hookZoom } from './storykit';

const ART = 'episodes/ph10-yoiotoshi/art/';
const INK = '#2A1E1A';
const CREAM = '#FBF4E8';
const RED = '#C8372D';
const GOLD = '#E7B24C';
const THEME: CapTheme = { bg: CREAM, ink: INK, hl: RED, jp: '#2C4F8C', border: INK, radius: 16 };
const HG = { x: 600, y: 520, w: 360 };

const Ph10Hourglass: React.FC<SetProps> = (p) => {
  const { tl, scene, f, fps } = p;
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const C = cueMap(tl);
  const local = f - scene.from;
  const ja = jaOn(beat, f);
  const laugh = C.at('laugh', 30);
  const flip = C.at('flip_glass');
  const newyear = C.at('newyear');
  const jx = shake(f, [laugh, flip], 6);
  // hourglass rotation: flips over during "wrong" to show the new-year side
  const rot = beat.id === 'wrong' ? interpolate(f, [flip, flip + 16], [0, 180], CLAMP) : beat.id === 'tip' && f >= newyear ? interpolate(f, [newyear, newyear + 14], [0, 180], CLAMP) : 0;
  const hgW = HG.w;
  const hgH = (hgW * 1200) / 685;
  // laughing colleagues as bouncing "ha ha" bubbles
  const ha = phase === 'hook' && f >= laugh;

  return (
    <AbsoluteFill style={{ backgroundColor: '#3A2A30', overflow: 'hidden' }}>
      <Bg src={ART + 'bg_office_yearend.png'} zoom={phase === 'hook' ? hookZoom(local, 1.55) : 1.04} dx={jx * 0.5} filter={phase === 'outro' ? 'brightness(0.6)' : undefined} />
      {phase !== 'outro' && (
        <div style={{ position: 'absolute', left: HG.x, top: HG.y, width: hgW, height: hgH, transform: `rotate(${rot}deg)`, transformOrigin: '50% 50%' }}>
          <Img src={staticFile(ART + 't/prop_hourglass.png')} style={{ width: '100%', height: '100%', filter: 'drop-shadow(10px 14px 8px rgba(0,0,0,0.35))' }} />
          {/* falling sand stream */}
          <div style={{ position: 'absolute', left: hgW / 2 - 3, top: hgH * 0.48, width: 6, height: hgH * 0.3, background: `repeating-linear-gradient(180deg, ${GOLD} 0 10px, transparent 10px 16px)`, backgroundPositionY: f * 4, opacity: 0.9 }} />
        </div>
      )}
      {phase !== 'outro' && (
        <>
          <div style={{ position: 'absolute', left: HG.x - 280, top: HG.y + 40, fontFamily: FONT, fontWeight: 800, fontSize: 38, color: '#FFFFFF', backgroundColor: 'rgba(42,30,26,0.8)', borderRadius: 12, padding: '6px 16px 0' }}>NĂM CŨ ↑</div>
          <div style={{ position: 'absolute', left: HG.x - 280, top: HG.y + hgH - 120, fontFamily: FONT, fontWeight: 800, fontSize: 38, color: '#FFFFFF', backgroundColor: RED, borderRadius: 12, padding: '6px 16px 0' }}>NĂM MỚI ↓</div>
        </>
      )}
      {ha &&
        [0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 80 + i * 230, top: 380 + Math.abs(Math.sin((f - laugh) * 0.4 + i)) * -40, fontFamily: HAND, fontWeight: 800, fontSize: 70, color: '#FFFFFF', WebkitTextStroke: `3px ${INK}`, paintOrder: 'stroke fill', transform: `rotate(${(i % 2 ? 8 : -8)}deg) scale(${sp(f, laugh + i * 3, fps, 320, 12)})` }}>
            ha ha
          </div>
        ))}
      {phase === 'story' && beat.id === 'setup' && beat.ja && f >= beat.ja.from && <WordCard p={sp(f, beat.ja.from, fps, 300, 14)} jp="あけましておめでとう！" glow={ja} color={RED} ink={INK} bg={CREAM} size={68} />}
      {phase === 'story' && beat.id === 'wrong' && <Stamp p={sp(f, flip, fps, 340, 12)} text="CHỈ TỪ MÙNG 1!" left={120} top={330} color={RED} />}
      {phase === 'story' && beat.id === 'right' && <WordCard p={sp(f, C.at('right_card'), fps, 300, 14)} jp="良いお年を" kana="よいおとしを" vi="CHÚC NĂM MỚI TỐT LÀNH" glow={ja} color="#2E8B57" ink={INK} bg={CREAM} />}
      {phase === 'story' && beat.id === 'full' && <WordCard p={sp(f, C.at('full_card'), fps, 300, 14)} jp="良いお年をお迎えください" kana="よいおとしを おむかえください" vi="CHÚC CẬU ĐÓN NĂM MỚI THẬT TỐT LÀNH" glow={ja} color="#2E8B57" ink={INK} bg={CREAM} size={58} />}
      {phase === 'story' && beat.id === 'tip' && (
        <>
          <Note p={sp(f, C.at('sand'), fps, 300, 14)} text="CÁT CÒN CHẢY → 良いお年を" left={60} top={330} />
          <Note p={sp(f, newyear, fps, 300, 14)} text="CHẢY HẾT → あけまして" left={60} top={430} bg="#FFD1C2" />
        </>
      )}
      {phase === 'outro' && (
        <Summary tl={tl} f={f} fps={fps} sumAt={C.at('sum', scene.from)} pingAt={C.at('langoo_ping')} ink={INK} bg={CREAM} color={RED}
          rows={[['良いお年を', 'trước Tết · chúc năm mới tốt lành'], ['良いお年をお迎えください', 'đầy đủ, lịch sự'], ['あけましておめでとう', 'từ mùng 1 trở đi']]} />
      )}
      <Po tl={tl} mood={beat.po} f={f} left={phase === 'outro' ? 480 : -30} top={phase === 'outro' ? 960 : 930} size={580} />
      {phase === 'hook' && <div style={{ position: 'absolute', left: 60, top: 860, fontFamily: JP_SERIF, fontWeight: 900, fontSize: 60, color: '#FFFFFF', WebkitTextStroke: `3px ${INK}`, paintOrder: 'stroke fill', transform: `rotate(-6deg) scale(${lerp(sp(f, scene.from + 4, fps, 300, 12), 0.5, 1)})` }}>あけまして…？</div>}
      <Chrome {...p} phase={phase} beat={beat} theme={THEME} accent={GOLD} />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = { ph10_hourglass: Ph10Hourglass };
