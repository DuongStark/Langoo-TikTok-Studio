// `ph03-kidoku-suru` (Chuyện Của Pô): a tiny observatory at night. Pô waits for a reply the way you wait for a shooting star —
// every 既読 flashes up into the sky as a star and fades out because nobody answers.
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { SetProps, beatAt, shake } from '../kit';
import { FONT, JP_SANS, JP_SERIF } from '../ui';
import { CLAMP, CapTheme, cueMap, jaOn, lerp, sp } from './cap';
import { Bg, Chrome, Note, Po, Summary, WordCard, hookZoom } from './storykit';

const ART = 'episodes/ph03-kidoku-suru/art/';
const INK = '#1A1830';
const CREAM = '#F7F4EC';
const STAR = '#FFE07A';
const THEME: CapTheme = { bg: CREAM, ink: INK, hl: '#7A5CD6', jp: '#2C4F8C', border: INK, radius: 22 };
const PHONE = { x: 600, y: 760, w: 330 };

const Ph03Observatory: React.FC<SetProps> = (p) => {
  const { tl, scene, f, fps } = p;
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const C = cueMap(tl);
  const local = f - scene.from;
  const ja = jaOn(beat, f);
  const seen = C.at('seen', 0);
  const days = C.at('days', 30);
  const dawn = C.at('dawn');
  const morning = phase === 'story' && (beat.id === 'reply' || beat.id === 'relief') ? interpolate(f, [dawn, dawn + 20], [0, 1], CLAMP) : 0;
  const jx = shake(f, [days], 5);
  // stars: each 既読 shoots up and fades
  const starAt = [C.at('star1'), C.at('star_out'), C.at('shoot')];
  const dayCount = phase === 'hook' ? 1 + Math.min(2, Math.floor(Math.max(0, f - days) / 10)) : 3;
  const showPhone = phase === 'hook' || beat.id === 'kidoku' || beat.id === 'reply' || beat.id === 'relief';
  const phoneH = (PHONE.w * 1200) / 678;

  return (
    <AbsoluteFill style={{ backgroundColor: '#140F2A', overflow: 'hidden' }}>
      <Bg src={ART + 'bg_observatory.png'} zoom={phase === 'hook' ? hookZoom(local, 2.4) : 1.04} dx={jx * 0.5 + (phase === 'hook' ? Math.sin(local * 0.3) * 50 * Math.max(0, 1 - local / 60) : 0)} filter={morning > 0 ? `brightness(${1 + morning * 0.35}) sepia(${morning * 0.3})` : phase === 'outro' ? 'brightness(0.55)' : undefined} />
      <svg width="1080" height="1920" style={{ position: 'absolute', left: 0, top: 0 }}>
        {Array.from({ length: 40 }, (_, i) => (
          <circle key={i} cx={(i * 211) % 1080} cy={(i * 97) % 600} r={1.5 + (i % 3)} fill="#FFFFFF" opacity={0.3 + 0.5 * Math.abs(Math.sin(f * 0.07 + i))} />
        ))}
        {starAt.map((at, i) => {
          if (f < at || f > at + 50) return null;
          const t = (f - at) / 50;
          return (
            <g key={i} opacity={1 - t}>
              <line x1={300 + i * 200} y1={700 - t * 500} x2={260 + i * 200} y2={740 - t * 500} stroke={STAR} strokeWidth={6} />
              <text x={300 + i * 200} y={690 - t * 500} fill={STAR} fontFamily={JP_SERIF} fontWeight={900} fontSize={56}>既読</text>
            </g>
          );
        })}
      </svg>
      {showPhone && phase !== 'outro' && (
        <div style={{ position: 'absolute', left: PHONE.x, top: PHONE.y, width: PHONE.w, height: phoneH, transform: `rotate(${Math.sin(f * 0.06) * 3}deg)` }}>
          <Img src={staticFile(ART + 't/prop_phone.png')} style={{ width: '100%', height: '100%' }} />
          <div style={{ position: 'absolute', left: 40, right: 40, top: 120, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ alignSelf: 'flex-end', backgroundColor: '#8DE08A', borderRadius: 20, padding: '10px 16px 4px', fontFamily: FONT, fontWeight: 800, fontSize: 30, color: INK, transform: `scale(${sp(f, seen, fps, 300, 14) || 1})` }}>Mai đi ăn ramen không?</div>
            <div style={{ alignSelf: 'flex-end', fontFamily: JP_SERIF, fontWeight: 900, fontSize: 24, color: '#666' }}>既読</div>
            {(beat.id === 'reply' || beat.id === 'relief') && f >= dawn && (
              <div style={{ alignSelf: 'flex-start', backgroundColor: '#FFFFFF', border: `3px solid ${INK}`, borderRadius: 20, padding: '10px 16px 4px', fontFamily: JP_SERIF, fontWeight: 900, fontSize: 34, color: INK, transform: `scale(${sp(f, dawn, fps, 300, 13)})` }}>ごめん、寝てた</div>
            )}
          </div>
        </div>
      )}
      {phase === 'hook' && f >= days && (
        <div style={{ position: 'absolute', left: 120, top: 880, fontFamily: FONT, fontWeight: 800, fontSize: 80, color: '#FFFFFF', WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill', transform: `scale(${sp(f, days, fps, 320, 12)})` }}>
          {dayCount} HÔM…
        </div>
      )}
      {phase === 'story' && beat.id === 'kidoku' && <WordCard p={sp(f, beat.ja?.from ?? beat.from, fps, 300, 14)} jp="既読" kana="きどく" vi="ĐÃ ĐỌC" glow={ja} color="#7A5CD6" ink={INK} bg={CREAM} size={130} />}
      {phase === 'story' && beat.id === 'suru' && <WordCard p={sp(f, beat.ja?.from ?? beat.from, fps, 300, 14)} jp="既読スルー" kana="きどくスルー" vi="ĐÃ ĐỌC RỒI BƠ" glow={ja} color="#7A5CD6" ink={INK} bg={CREAM} />}
      {phase === 'story' && beat.id === 'midoku' && <WordCard p={sp(f, beat.ja?.from ?? beat.from, fps, 300, 14)} jp="未読スルー" kana="みどくスルー" vi="CHƯA ĐỌC ĐÃ LỜ" glow={ja} color="#C8372D" ink={INK} bg={CREAM} />}
      {phase === 'story' && beat.id === 'ex' && <WordCard p={sp(f, C.at('ex_card'), fps, 300, 14)} jp="返事してね" kana="へんじしてね" vi="NHỚ TRẢ LỜI NHA" glow={ja} color="#2E8B57" ink={INK} bg={CREAM} />}
      {phase === 'story' && beat.id === 'relief' && <Note p={sp(f, C.at('relief_note'), fps, 300, 14)} text="KHÔNG BƠ, CHỈ NGỦ QUÊN!" left={150} top={360} />}
      {phase === 'story' && beat.id === 'watch' && <Note p={sp(f, C.at('shoot'), fps, 300, 14)} text="TIN NHẮN TỚI?!… À, SAO BĂNG" left={120} top={360} />}
      {phase === 'story' && beat.id === 'reply' && f >= C.at('reply_mean') && <Note p={sp(f, C.at('reply_mean'), fps, 300, 14)} text="XIN LỖI, TỚ NGỦ QUÊN" left={150} top={360} />}
      {phase === 'outro' && (
        <Summary tl={tl} f={f} fps={fps} sumAt={C.at('sum', scene.from)} pingAt={C.at('langoo_ping')} ink={INK} bg={CREAM} color="#7A5CD6"
          rows={[['既読', 'きどく · đã đọc'], ['既読スルー', 'đã đọc rồi bơ'], ['未読スルー', 'みどくスルー · chưa đọc đã lờ']]} />
      )}
      <Po tl={tl} mood={beat.po} f={f} left={phase === 'outro' ? 480 : -30} top={phase === 'outro' ? 960 : 920} size={580} />
      {phase === 'hook' && <div style={{ position: 'absolute', left: PHONE.x + 40, top: PHONE.y - 70, fontFamily: JP_SANS, fontSize: 40, color: STAR, fontWeight: 800, transform: `scale(${lerp(sp(f, seen + 6, fps, 300, 12), 0.5, 1)})` }}>既読</div>}
      <Chrome {...p} phase={phase} beat={beat} theme={THEME} accent={STAR} shade="rgba(10,8,30,0.8)" />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = { ph03_observatory: Ph03Observatory };
