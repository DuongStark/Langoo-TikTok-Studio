// `ph08-kamiza` (Chuyện Của Pô): the year-end party seen from above as a shogi board. Every colleague is a piece with a job title;
// the square farthest from the door is the king's square (上座). Pô hops straight onto it, the board freezes, then he is pushed back to the door.
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { Headline, PoSprite, SetProps, TopBar, beatAt, shake } from '../kit';
import { FONT, HAND, JP_SANS, JP_SERIF } from '../ui';
import { CLAMP, Caption, CapTheme, TL, cueMap, easeOut, jaOn, lerp, sp } from './cap';

const ART = 'episodes/ph08-kamiza/art/';
const INK = '#20170F';
const CREAM = '#FBF4E2';
const RED = '#B8322A';
const THEME: CapTheme = { bg: CREAM, ink: INK, hl: RED, jp: '#2C4F8C', border: INK, radius: 10 };
const BG = { left: -35, top: 100, w: 1150, h: 1725 };
const GRID = { x0: 17, y0: 454, cw: 116.9, ch: 113.5 };
const cell = (c: number, r: number) => ({ x: GRID.x0 + (c + 0.5) * GRID.cw, y: GRID.y0 + (r + 0.5) * GRID.ch });
const KING = { c: 4, r: 0 };
const DOOR = { c: 4, r: 7 };

type PieceT = { jp: string; vi: string; c: number; r: number; boss?: boolean };
const PIECES: PieceT[] = [
  { jp: '部長', vi: 'SẾP', c: 4, r: 0, boss: true },
  { jp: '課長', vi: 'PHÓ', c: 2, r: 1 },
  { jp: '先輩', vi: 'ĐÀN ANH', c: 6, r: 1 },
  { jp: '先輩', vi: 'ĐÀN CHỊ', c: 2, r: 3 },
  { jp: '同僚', vi: 'ĐỒNG NGHIỆP', c: 6, r: 3 },
  { jp: '同僚', vi: 'ĐỒNG NGHIỆP', c: 2, r: 5 },
];

const keysOf = (tl: TL) => {
  const c = cueMap(tl);
  return {
    plop: c.at('plop', 0),
    freeze: c.at('freeze', 40),
    rewind: c.at('rewind'),
    hop: c.at('hop'),
    kstamp: c.at('kamiza_stamp'),
    arrow: c.at('arrow'),
    order: c.at('order'),
    glasses: c.at('glasses_in'),
    clink: c.at('clink'),
    tea: c.at('tea_swap'),
    slide: c.at('slide_down'),
    orders: c.at('orders'),
    sum: c.at('sum'),
    ping: c.at('langoo_ping'),
  };
};
type Keys = ReturnType<typeof keysOf>;

const Board: React.FC<{ zoom?: number; dim?: number; gray?: number }> = ({ zoom = 1, dim = 0, gray = 0 }) => (
  <>
    <Img src={staticFile(ART + 'bg_shogi_room.png')} style={{ position: 'absolute', left: BG.left, top: BG.top, width: BG.w, height: BG.h, transform: `scale(${zoom})`, transformOrigin: '50% 30%', filter: gray > 0 ? `grayscale(${gray}) brightness(${1 - gray * 0.15})` : undefined }} />
    {dim > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(20,12,6,${dim})` }} />}
  </>
);

const Piece: React.FC<{ p: PieceT; x: number; y: number; rot: number; s?: number; glare?: number }> = ({ p, x, y, rot, s = 1.4, glare = 0 }) => {
  const w = 104 * s;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - w * 0.56, width: w, height: w * 1.08, transform: `rotate(${rot}deg)`, filter: 'drop-shadow(4px 6px 2px rgba(0,0,0,0.35))' }}>
      <Img src={staticFile(ART + 't/prop_shogi_piece.png')} style={{ width: '100%', height: '100%' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: w * 0.26, textAlign: 'center', fontFamily: JP_SERIF, fontWeight: 900, fontSize: w * 0.34, color: p.boss ? RED : INK, lineHeight: 1 }}>{p.jp}</div>
      <div style={{ position: 'absolute', left: -20, right: -20, top: w * 0.68, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: w * 0.16, color: INK, whiteSpace: 'nowrap' }}>{p.vi}</div>
      {glare > 0 && (
        <svg width={w} height={30} style={{ position: 'absolute', left: 0, top: -26, opacity: glare }}>
          <line x1={w * 0.3} y1={4} x2={w * 0.42} y2={22} stroke={RED} strokeWidth={5} strokeLinecap="round" />
          <line x1={w * 0.5} y1={2} x2={w * 0.5} y2={22} stroke={RED} strokeWidth={5} strokeLinecap="round" />
          <line x1={w * 0.7} y1={4} x2={w * 0.58} y2={22} stroke={RED} strokeWidth={5} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

/** pieces: when Pô is on the king square, the boss is pushed to the side and everyone turns to stare */
const Pieces: React.FC<{ f: number; stare: number; bossOut: number; shakeAmt: number }> = ({ f, stare, bossOut, shakeAmt }) => (
  <>
    {PIECES.map((p, i) => {
      let { x, y } = cell(p.c, p.r);
      if (p.boss) {
        x = lerp(bossOut, x, cell(5, 0).x + 40);
        y = lerp(bossOut, y, cell(5, 0).y + 20);
      }
      const k = cell(KING.c, KING.r);
      const face = (Math.atan2(k.y - y, k.x - x) * 180) / Math.PI + 90;
      const jitter = Math.sin(f * 1.7 + i) * shakeAmt;
      const rot = p.boss ? lerp(bossOut, 0, 28) + jitter : lerp(stare, 0, Math.max(-40, Math.min(40, face))) + jitter;
      return <Piece key={i} p={p} x={x} y={y} rot={rot} glare={stare} />;
    })}
  </>
);

const PoOnBoard: React.FC<{ tl: TL; mood: string; f: number; x: number; y: number; size: number; hopY?: number }> = ({ tl, mood, f, x, y, size, hopY = 0 }) => (
  <div style={{ position: 'absolute', left: x - size / 2, top: y - size * 0.62 - hopY, width: size, height: size }}>
    <PoSprite tl={tl} mood={mood} k={f} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
  </div>
);

const Label: React.FC<{ p: number; jp: string; kana: string; vi: string; left: number; top: number; color?: string; glow?: boolean }> = ({ p, jp, kana, vi, left, top, color = RED, glow }) =>
  p <= 0 ? null : (
    <div style={{ position: 'absolute', left, top, transform: `rotate(-3deg) scale(${lerp(p, 1.8, 1)})`, opacity: Math.min(1, p * 3), backgroundColor: CREAM, border: `6px solid ${color}`, borderRadius: 16, padding: '10px 26px 6px', boxShadow: glow ? `0 0 30px ${color}` : '6px 8px 0 rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', gap: 18 }}>
      <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 90, color: INK, lineHeight: 1 }}>{jp}</div>
      <div>
        <div style={{ fontFamily: JP_SANS, fontSize: 30, color: '#6A5845' }}>{kana}</div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color, whiteSpace: 'nowrap' }}>{vi}</div>
      </div>
    </div>
  );

const DoorMark: React.FC = () => (
  <div style={{ position: 'absolute', left: 30, top: cell(0, 7).y - 30, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: '#FFFFFF', backgroundColor: 'rgba(32,23,15,0.8)', borderRadius: 12, padding: '6px 16px 0' }}>↓ CỬA RA VÀO</div>
);

const Glasses: React.FC<{ f: number; fps: number; K: Keys; teaOnly: boolean }> = ({ f, fps, K, teaOnly }) => {
  const inP = sp(f, K.glasses, fps, 240, 15);
  const clinkT = interpolate(f, [K.clink - 8, K.clink, K.clink + 10], [0, 1, 0.6], CLAMP);
  const W = 760;
  const H = (W * 773) / 1120;
  const half = (side: 'l' | 'r', x: number, y: number, rot: number) => (
    <div style={{ position: 'absolute', left: x, top: y, width: W / 2, height: H, overflow: 'hidden', transform: `rotate(${rot}deg)`, transformOrigin: '50% 100%' }}>
      <Img src={staticFile(ART + 't/prop_glasses.png')} style={{ position: 'absolute', top: 0, left: side === 'l' ? 0 : -W / 2, width: W, height: H }} />
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1300, opacity: Math.min(1, inP * 2) }}>
      {half('l', lerp(clinkT, 90, 200), lerp(inP, 900, 330), lerp(clinkT, 0, 12))}
      {half('r', lerp(clinkT, 610, 470), lerp(inP, 900, 470), lerp(clinkT, 0, -12))}
      <div style={{ position: 'absolute', left: 150, top: 270, fontFamily: FONT, fontWeight: 800, fontSize: 44, color: '#FFFFFF', backgroundColor: RED, borderRadius: 12, padding: '4px 18px 0' }}>SẾP</div>
      <div style={{ position: 'absolute', left: 640, top: 410, fontFamily: FONT, fontWeight: 800, fontSize: 44, color: '#FFFFFF', backgroundColor: '#2C6E49', borderRadius: 12, padding: '4px 18px 0' }}>PÔ</div>
      {clinkT > 0.5 && (
        <svg width="1080" height="1300" style={{ position: 'absolute', left: 0, top: 0 }}>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <line key={i} x1={540 + Math.cos(a) * 60} y1={560 + Math.sin(a) * 60} x2={540 + Math.cos(a) * 110} y2={560 + Math.sin(a) * 110} stroke="#FFD666" strokeWidth={8} strokeLinecap="round" />;
          })}
        </svg>
      )}
      {f >= K.clink && (
        <div style={{ position: 'absolute', left: 560, top: 1010, fontFamily: FONT, fontWeight: 800, fontSize: 42, color: INK, backgroundColor: '#FFE68A', padding: '8px 18px 2px', transform: 'rotate(-3deg)', whiteSpace: 'nowrap' }}>LY MÌNH THẤP HƠN</div>
      )}
      {teaOnly && sp(f, K.tea, fps, 320, 13) > 0 && (
        <div style={{ position: 'absolute', left: 520, top: 300, transform: `rotate(6deg) scale(${sp(f, K.tea, fps, 320, 13)})`, border: `7px solid #2C6E49`, borderRadius: 16, padding: '6px 20px 0', backgroundColor: CREAM, fontFamily: FONT, fontWeight: 800, fontSize: 46, color: '#2C6E49', whiteSpace: 'nowrap' }}>
          TRÀ Ô LONG CŨNG ĐƯỢC
        </div>
      )}
    </div>
  );
};

const Ph08Shogi: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const K = keysOf(tl);
  const local = f - scene.from;
  const k = cell(KING.c, KING.r);
  const d = cell(DOOR.c, DOOR.r);
  const jx = shake(f, [K.plop, K.kstamp, K.slide], 7);
  const freeze = phase === 'hook' ? interpolate(f, [K.freeze, K.freeze + 6], [0, 1], CLAMP) : 0;

  let body: React.ReactNode = null;
  if (phase === 'hook') {
    const zoom = interpolate(local, [0, 72], [1.5, 1.05], { ...CLAMP, easing: easeOut });
    const drop = easeOut(interpolate(f, [K.plop, K.plop + 10], [0, 1], CLAMP));
    body = (
      <>
        <AbsoluteFill style={{ transform: `translateY(300px) scale(${zoom}) translateX(${jx}px)`, transformOrigin: `${k.x}px ${k.y}px` }}>
          <Board gray={freeze * 0.7} />
          <Pieces f={f} stare={freeze} bossOut={drop} shakeAmt={freeze > 0 ? 0 : 3} />
          <PoOnBoard tl={tl} mood={beat.po} f={f} x={k.x} y={k.y + 40} size={460} hopY={(1 - drop) * 90} />
        </AbsoluteFill>
        {freeze > 0 && (
          <div style={{ position: 'absolute', left: 560, top: 820, fontFamily: JP_SERIF, fontWeight: 900, fontSize: 120, color: '#FFFFFF', WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill', transform: `rotate(-8deg) scale(${lerp(freeze, 1.6, 1)})`, opacity: freeze }}>シーン…</div>
        )}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 360, background: 'linear-gradient(180deg, rgba(20,12,6,0.8), rgba(20,12,6,0))' }}>
          <Headline scene={scene} f={f} fps={fps} top={70} size={130} accent="#FFD666" />
        </div>
      </>
    );
  } else if (phase === 'story') {
    const hop = easeOut(interpolate(f, [K.hop, K.hop + 18], [0, 1], CLAMP));
    const onKing = f >= K.hop + 18;
    const px = lerp(hop, d.x, k.x);
    const py = lerp(hop, d.y, k.y);
    const arc = Math.sin(hop * Math.PI) * 160;
    const arrowP = interpolate(f, [K.arrow, K.arrow + 16], [0, 1], CLAMP);
    const ks = sp(f, K.kstamp, fps, 340, 12);
    body = (
      <>
        <Board />
        <Pieces f={f} stare={beat.id === 'kamiza' ? sp(f, K.kstamp, fps, 260, 15) : 0} bossOut={onKing ? 1 : 0} shakeAmt={0} />
        {arrowP > 0 && (
          <svg width="1080" height="1920" style={{ position: 'absolute', left: 0, top: 0 }}>
            <path d={`M${k.x + 70} ${k.y + 40} L${k.x + 70} ${lerp(arrowP, k.y + 40, d.y - 40)}`} stroke="#FFD666" strokeWidth={14} strokeLinecap="round" strokeDasharray="26 18" strokeDashoffset={-f * 3} />
            {arrowP >= 1 && <polygon points={`${k.x + 45},${d.y - 60} ${k.x + 95},${d.y - 60} ${k.x + 70},${d.y - 20}`} fill="#FFD666" />}
          </svg>
        )}
        <PoOnBoard tl={tl} mood={beat.po} f={f} x={beat.id === 'shimoza' ? d.x : px} y={(beat.id === 'shimoza' ? d.y : py) + 40} size={420} hopY={beat.id === 'shimoza' ? 0 : arc} />
        <DoorMark />
        {ks > 0 && beat.id === 'kamiza' && (
          <div style={{ position: 'absolute', left: k.x - 90, top: k.y + 50, transform: `rotate(-10deg) scale(${lerp(ks, 2, 1)})`, border: `7px solid ${RED}`, borderRadius: 12, padding: '0 14px', fontFamily: JP_SERIF, fontWeight: 900, fontSize: 60, color: RED, backgroundColor: 'rgba(251,244,226,0.9)' }}>上座</div>
        )}
        {beat.id === 'kamiza' && <Label p={ks} jp="上座" kana="かみざ" vi="GHẾ DÀNH CHO SẾP" left={180} top={780} glow={jaOn(beat, f)} />}
        {beat.id === 'shimoza' && <Label p={sp(f, beat.ja?.from ?? beat.from, fps, 300, 14)} jp="下座" kana="しもざ" vi="GẦN CỬA NHẤT" left={150} top={880} color="#2C6E49" glow={jaOn(beat, f)} />}
        {beat.id === 'shimoza' && f >= K.order && (
          <div style={{ position: 'absolute', left: d.x + 120, top: d.y - 110, fontFamily: HAND, fontWeight: 800, fontSize: 54, color: '#FFFFFF', WebkitTextStroke: `3px ${INK}`, paintOrder: 'stroke fill', transform: `rotate(-6deg) scale(${sp(f, K.order, fps, 320, 12)})` }}>すみませーん！</div>
        )}
        {beat.id === 'setup' && jaOn(beat, f) && <Label p={1} jp="忘年会" kana="ぼうねんかい" vi="TIỆC TẤT NIÊN" left={150} top={780} color="#B07A1E" />}
      </>
    );
  } else if (phase === 'kanpai') {
    body = (
      <>
        <Board zoom={1.2} dim={0.55} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', fontFamily: JP_SERIF, fontWeight: 900, fontSize: 120, color: '#FFFFFF', textShadow: jaOn(beat, f) ? '0 0 30px #FFD666' : '4px 4px 0 #000' }}>
          乾杯 <span style={{ fontFamily: JP_SANS, fontSize: 40 }}>かんぱい</span>
        </div>
        <Glasses f={f} fps={fps} K={K} teaOnly={beat.id === 'tea'} />
        <div style={{ position: 'absolute', left: -30, top: 950, width: 520, height: 520 }}>
          <PoSprite tl={tl} mood={beat.po} k={f} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
        </div>
      </>
    );
  } else if (phase === 'payoff') {
    const sl = easeOut(interpolate(f, [K.slide, K.slide + 16], [0, 1], CLAMP));
    const px = lerp(sl, k.x, d.x);
    const py = lerp(sl, k.y, d.y);
    const n = f >= K.orders ? Math.min(12, 1 + Math.floor((f - K.orders) / 4)) : 0;
    body = (
      <>
        <Board />
        <Pieces f={f} stare={0} bossOut={1 - sl} shakeAmt={0} />
        <PoOnBoard tl={tl} mood={beat.po} f={f} x={px} y={py + 40} size={440} />
        <DoorMark />
        {n > 0 && (
          <div style={{ position: 'absolute', left: d.x + 150, top: d.y - 140, transform: `rotate(-6deg)`, backgroundColor: CREAM, border: `5px solid ${INK}`, borderRadius: 14, padding: '6px 18px 0', fontFamily: FONT, fontWeight: 800, fontSize: 50, color: RED }}>GỌI MÓN ×{n}</div>
        )}
      </>
    );
  } else {
    const p = sp(f, K.sum, fps, 230, 16);
    const ping = f >= K.ping ? 1 + 0.12 * Math.exp(-(f - K.ping) / 8) : 1;
    const rows: [string, string, string][] = [
      ['忘年会', 'ぼうねんかい', 'tiệc tất niên'],
      ['上座', 'かみざ', 'xa cửa nhất · ghế sếp'],
      ['下座', 'しもざ', 'gần cửa · người mới'],
      ['乾杯', 'かんぱい', 'cụng ly, ly mình thấp hơn'],
    ];
    body = (
      <>
        <Board dim={0.55} />
        <div style={{ position: 'absolute', left: 50, top: 260, width: 900, opacity: Math.min(1, p * 2), transform: `scale(${lerp(p, 0.85, 1)})` }}>
          <div style={{ backgroundColor: CREAM, borderRadius: 18, border: `5px solid ${INK}`, padding: '22px 30px 16px', boxShadow: '10px 14px 0 rgba(0,0,0,0.35)' }}>
            {rows.map(([jp, kana, vi], i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: i ? 12 : 0 }}>
                <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 70, color: INK, width: 250 }}>{jp}</div>
                <div>
                  <div style={{ fontFamily: JP_SANS, fontSize: 28, color: '#6A5845' }}>{kana}</div>
                  <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: RED }}>{vi}</div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 24, display: 'inline-block', backgroundColor: '#FFD666', border: `5px solid ${INK}`, borderRadius: 18, padding: '6px 28px 0', fontFamily: FONT, fontWeight: 800, fontSize: 66, color: INK, transform: `scale(${ping})` }}>{tl.url}</div>
        </div>
        <div style={{ position: 'absolute', left: 480, top: 960, width: 540, height: 540 }}>
          <PoSprite tl={tl} mood={beat.po} k={f} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
        </div>
      </>
    );
  }
  return (
    <AbsoluteFill style={{ backgroundColor: '#3A2A1A', overflow: 'hidden' }}>
      {body}
      {phase !== 'hook' && <TopBar tl={tl} hideUrl={phase === 'outro'} />}
      {phase !== 'hook' && <Caption beat={beat} f={f} fps={fps} theme={THEME} />}
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = { ph08_shogi: Ph08Shogi };
