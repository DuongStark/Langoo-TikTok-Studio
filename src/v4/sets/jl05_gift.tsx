// `jl05-kureru` (Bẫy Đề JLPT #3): the series' exam desk plus a red gift box that flies along three arrows:
// toward Pô = くれる, away from Pô = あげる, hugged by Pô = もらう. Ends with a New Year money envelope (お年玉) for 1/1.
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { SetProps, beatAt, shake } from '../kit';
import { FONT, HAND, JP_SERIF } from '../ui';
import { CLAMP, CapTheme, cueMap, easeOut, jaOn, lerp, sp } from './cap';
import { Bg, Chrome, Note, Po, hookZoom } from './storykit';

const DESK = 'episodes/jl01-ga-wa/art/';
const ART = 'episodes/jl05-kureru/art/';
const INK = '#2A1E16';
const PAPER = '#FBF6EA';
const RED = '#C8372D';
const NAVY = '#1F3F72';
const GA = '#B5481B';
const THEME: CapTheme = { bg: PAPER, ink: INK, hl: GA, jp: NAVY, border: INK, radius: 14 };
const PO_PT = { x: 260, y: 1150 };
const FRIEND = { x: 860, y: 1000 };

const Jl05Gift: React.FC<SetProps> = (p) => {
  const { tl, scene, f, fps } = p;
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const C = cueMap(tl);
  const local = f - scene.from;
  const ja = jaOn(beat, f);
  const fill = C.at('fill');
  const minus = C.at('minus_point', 40);
  const jx = shake(f, [minus, fill], 6);
  const filled = phase !== 'hook' && phase !== 'ask' && f >= fill + 8;

  // gift flight: from friend to Pô (くれる), from Pô to friend (あげる)
  let gift: { x: number; y: number; s: number } | null = null;
  const fly = (at: number, a: { x: number; y: number }, b: { x: number; y: number }) => {
    const t = easeOut(interpolate(f, [at, at + 22], [0, 1], CLAMP));
    return { x: lerp(t, a.x, b.x), y: lerp(t, a.y, b.y) - Math.sin(t * Math.PI) * 180, s: 1 };
  };
  if (phase === 'hook') gift = fly(C.at('gift_fly', 0), FRIEND, PO_PT);
  if (beat.id === 'reveal') gift = fly(C.at('toward'), FRIEND, PO_PT);
  if (beat.id === 'rule') gift = f < C.at('arrow_out') ? fly(C.at('arrow_in'), FRIEND, PO_PT) : fly(C.at('arrow_out'), PO_PT, FRIEND);
  if (beat.id === 'morau') gift = { x: PO_PT.x + 40, y: PO_PT.y - 60 + Math.sin(f * 0.2) * 6, s: 1.1 };
  const arrowIn = beat.id === 'reveal' || beat.id === 'rule' || phase === 'hook';
  const arrowOut = beat.id === 'rule' && f >= C.at('arrow_out');

  return (
    <AbsoluteFill style={{ backgroundColor: '#C99A5B', overflow: 'hidden' }}>
      <Bg src={DESK + 'bg_exam_desk.png'} zoom={phase === 'hook' ? hookZoom(local, 2.4) : 1.04} dx={jx * 0.5 + (phase === 'hook' ? Math.sin(local * 0.3) * 50 * Math.max(0, 1 - local / 60) : 0)} top={-60} />
      {phase !== 'outro' && (
        <div style={{ position: 'absolute', left: 40, top: 290, width: 900, height: 330, backgroundColor: PAPER, borderRadius: 8, boxShadow: '10px 14px 0 rgba(42,30,22,0.22)', transform: phase === 'hook' ? `rotate(${-1 + Math.sin(local * 0.35) * 3}deg) translateY(${Math.sin(local * 0.27) * 24}px) scale(${interpolate(local, [0, 20], [1.15, 1], CLAMP)})` : 'rotate(-1deg)' }}>
          <div style={{ position: 'absolute', left: 28, top: 18, display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ border: `3px solid ${INK}`, padding: '2px 12px 0', fontFamily: JP_SERIF, fontWeight: 700, fontSize: 30, color: INK }}>もんだい３</div>
            <div style={{ fontFamily: JP_SERIF, fontSize: 28, color: INK }}>（　）に 何を 入れますか。</div>
            <div style={{ backgroundColor: NAVY, color: '#FFFFFF', borderRadius: 999, padding: '2px 16px 0', fontFamily: FONT, fontWeight: 800, fontSize: 26 }}>N4</div>
          </div>
          <div style={{ position: 'absolute', left: 30, top: 84, display: 'flex', alignItems: 'center', fontFamily: JP_SERIF, fontWeight: 700, fontSize: 52, color: INK, whiteSpace: 'nowrap' }}>
            友だちが私にプレゼントを
            <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 220, height: 70, margin: '0 6px', border: `4px solid ${ja ? '#F2B632' : INK}`, borderRadius: 8, fontFamily: HAND, color: '#3B3936', fontSize: 46 }}>{filled ? 'くれました' : '？'}</span>。
          </div>
          {[['1', 'あげました', 60, false], ['2', 'くれました', 470, true]].map(([n, jp, x, good]) => {
            const fl = good && phase !== 'hook' && phase !== 'ask' ? interpolate(f, [fill + 2, fill + 12], [0, 1], CLAMP) : 0;
            const cross = !good && phase !== 'hook' && phase !== 'ask' ? interpolate(f, [fill + 6, fill + 16], [0, 1], CLAMP) : 0;
            const st = !good && phase === 'hook' ? sp(f, minus, fps, 340, 12) : 0;
            return (
              <div key={n as string} style={{ position: 'absolute', left: x as number, top: 190, display: 'flex', alignItems: 'center', gap: 18 }}>
                <svg width="86" height="86">
                  <ellipse cx="43" cy="43" rx="36" ry="40" fill="none" stroke={NAVY} strokeWidth="5" />
                  <text x="43" y="57" textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize="36" fill={NAVY} opacity={1 - fl}>{n}</text>
                  {fl > 0 && <ellipse cx="43" cy="43" rx={32 * fl} ry={36 * fl} fill="#3B3936" />}
                </svg>
                <div style={{ fontFamily: JP_SERIF, fontWeight: 700, fontSize: 64, color: INK }}>{jp}</div>
                {cross > 0 && <svg width="340" height="100" style={{ position: 'absolute', left: -10, top: -5 }}><path d={`M10 15 L${10 + 310 * cross} ${15 + 70 * cross}`} stroke={RED} strokeWidth="12" strokeLinecap="round" /></svg>}
                {st > 0 && <div style={{ position: 'absolute', left: 120, top: 70, transform: `rotate(-10deg) scale(${lerp(st, 2.2, 1)})`, border: `7px solid ${RED}`, borderRadius: 16, padding: '0 16px', fontFamily: HAND, fontWeight: 800, fontSize: 46, color: RED, backgroundColor: 'rgba(251,246,234,0.9)', whiteSpace: 'nowrap' }}>−1 ĐIỂM</div>}
              </div>
            );
          })}
        </div>
      )}
      {phase !== 'outro' && (
        <svg width="1080" height="1920" style={{ position: 'absolute', left: 0, top: 0 }}>
          {arrowIn && <path d={`M${FRIEND.x - 40} ${FRIEND.y - 60} Q 560 760 ${PO_PT.x + 120} ${PO_PT.y - 140}`} fill="none" stroke={GA} strokeWidth={10} strokeDasharray="22 14" strokeDashoffset={f * 2} />}
          {arrowOut && <path d={`M${PO_PT.x + 120} ${PO_PT.y - 40} Q 560 1250 ${FRIEND.x - 40} ${FRIEND.y + 40}`} fill="none" stroke={NAVY} strokeWidth={10} strokeDasharray="22 14" strokeDashoffset={-f * 2} />}
        </svg>
      )}
      {(beat.id === 'reveal' || beat.id === 'rule') && <Note p={sp(f, beat.id === 'rule' ? C.at('arrow_in') : C.at('toward'), fps, 300, 14)} text="→ MÌNH: くれる" left={420} top={700} bg="#FFE1C9" size={50} />}
      {beat.id === 'rule' && <Note p={sp(f, C.at('arrow_out'), fps, 300, 14)} text="MÌNH →: あげる" left={420} top={1240} bg="#D6E4FF" size={50} />}
      {beat.id === 'morau' && <Note p={sp(f, C.at('hug'), fps, 300, 14)} text="MÌNH NHẬN: もらう" left={420} top={720} bg="#E2F2D6" size={50} />}
      {gift && phase !== 'outro' && <Img src={staticFile(ART + 't/prop_gift.png')} style={{ position: 'absolute', left: gift.x - 80, top: gift.y - 80, width: 160 * gift.s, filter: 'drop-shadow(6px 10px 4px rgba(0,0,0,0.3))' }} />}
      {phase !== 'outro' && beat.id !== 'otoshidama' && <div style={{ position: 'absolute', left: FRIEND.x - 80, top: FRIEND.y - 40, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: '#FFFFFF', backgroundColor: NAVY, borderRadius: 14, padding: '6px 16px 0' }}>BẠN</div>}
      {beat.id === 'otoshidama' && (
        <>
          <Img src={staticFile(ART + 't/prop_pochi.png')} style={{ position: 'absolute', left: 600, top: lerp(easeOut(interpolate(f, [C.at('pochi'), C.at('pochi') + 20], [0, 1], CLAMP)), 700, 960), width: 240, transform: `rotate(${Math.sin(f * 0.15) * 8}deg)` }} />
          <div style={{ position: 'absolute', left: 60, top: 680, backgroundColor: PAPER, border: `5px solid ${INK}`, borderRadius: 16, padding: '10px 22px 4px', boxShadow: ja ? '0 0 24px #F2B632' : '6px 8px 0 rgba(0,0,0,0.3)' }}>
            <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 48, color: INK, whiteSpace: 'nowrap' }}>おばあちゃんがお年玉を<b style={{ color: GA }}>くれた</b></div>
          </div>
          <Note p={sp(f, C.at('pochi_mean'), fps, 300, 14)} text="BÀ CHO TỚ TIỀN LÌ XÌ" left={80} top={820} />
        </>
      )}
      {phase === 'ask' && beat.countdown && (() => {
        const cd = beat.countdown!;
        const end = cd.from + cd.sec * fps;
        const inP = interpolate(f, [cd.from - 8, cd.from], [0, 1], CLAMP) * interpolate(f, [end + 2, end + 10], [1, 0], CLAMP);
        if (inP <= 0) return null;
        const t = Math.max(0, f - cd.from);
        return <div style={{ position: 'absolute', left: 440, top: 720, width: 200, height: 200, borderRadius: '50%', backgroundColor: PAPER, border: `8px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: inP, transform: `scale(${1 + 0.15 * Math.exp(-((t % fps) / 5))})`, fontFamily: FONT, fontWeight: 800, fontSize: 120, color: RED }}>{Math.max(1, cd.sec - Math.floor(t / fps))}</div>;
      })()}
      {phase === 'outro' && (() => {
        const pp = sp(f, C.at('sum', scene.from), fps, 230, 16);
        const pingAt = C.at('langoo_ping');
        const ping = f >= pingAt ? 1 + 0.12 * Math.exp(-(f - pingAt) / 8) : 1;
        return (
          <div style={{ position: 'absolute', left: 50, top: 270, width: 900, opacity: Math.min(1, pp * 2), transform: `scale(${lerp(pp, 0.85, 1)})` }}>
            <div style={{ backgroundColor: PAPER, borderRadius: 12, borderTop: '18px solid #F2B632', padding: '24px 32px 18px', boxShadow: '10px 14px 0 rgba(42,30,22,0.25)' }}>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: INK }}>MẸO HƯỚNG MÓN QUÀ</div>
              {[['くれる', '→ mình (người khác cho mình)', GA], ['あげる', 'mình → người khác', NAVY], ['もらう', 'mình nhận', '#2E8B57']].map(([jp, vi, col]) => (
                <div key={jp} style={{ marginTop: 12, display: 'flex', alignItems: 'baseline', gap: 20 }}>
                  <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 64, color: col }}>{jp}</div>
                  <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 34, color: '#6B5A48' }}>{vi}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 24, display: 'flex', alignItems: 'center', gap: 18 }}>
              <div style={{ backgroundColor: '#FFD666', border: `5px solid ${INK}`, borderRadius: 18, padding: '6px 28px 0', fontFamily: FONT, fontWeight: 800, fontSize: 64, color: INK, transform: `scale(${ping})` }}>{tl.url}</div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: '#FFFFFF', backgroundColor: NAVY, borderRadius: 14, padding: '8px 18px 2px', opacity: f >= pingAt ? 1 : 0 }}>› Luyện thi · N4</div>
            </div>
          </div>
        );
      })()}
      <Po tl={tl} mood={beat.po} f={f} left={phase === 'outro' ? 480 : -30} top={phase === 'outro' ? 940 : 930} size={560} />
      <Chrome {...p} phase={phase} beat={beat} theme={THEME} accent="#FFD666" shade="rgba(30,20,12,0.6)" headSize={130} />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = { jl05_gift: Jl05Gift };
