// `ph07-nengajo` (Chuyện Của Pô): one New Year card's trip on a snowy day — into the red postbox, seen from inside the box,
// stamped "deliver now", read by a Japanese friend in mid-December. A 15→31 December strip shows the real 2027 posting window.
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { Headline, PoSprite, SetProps, TopBar, beatAt, shake } from '../kit';
import { FONT, HAND, JP_SANS, JP_SERIF } from '../ui';
import { CLAMP, Caption, CapTheme, TL, cueMap, easeOut, jaOn, lerp, sp } from './cap';

const ART = 'episodes/ph07-nengajo/art/';
const RED = '#C8372D';
const INK = '#221A16';
const CREAM = '#FBF5E8';
const GREEN = '#2E8B57';
const ORANGE = '#E08A2E';
const THEME: CapTheme = { bg: CREAM, ink: INK, hl: RED, jp: '#2C4F8C', border: INK, radius: 12 };
const POSTBOX = { x: 650, y: 560, w: 330 };
const SLOT = { x: POSTBOX.x + POSTBOX.w * 0.5, y: POSTBOX.y + 150 };

const keysOf = (tl: TL) => {
  const c = cueMap(tl);
  return {
    cardIn: c.at('card_in', 0),
    nextDay: c.at('next_day', 40),
    fall: c.at('fall'),
    normal: c.at('normal_stamp'),
    cardBig: c.at('card_big'),
    laugh: c.at('laugh'),
    msg: c.at('msg'),
    replyMean: c.at('reply_mean'),
    calIn: c.at('cal_in'),
    red: c.at('red_zone'),
    d20: c.at('day20'),
    green: c.at('green_zone'),
    jan1: c.at('jan1'),
    write: c.at('write'),
    phraseMean: c.at('phrase_mean'),
    wait: c.at('wait'),
    flip20: c.at('flip20'),
    sum: c.at('sum'),
    ping: c.at('langoo_ping'),
  };
};
type Keys = ReturnType<typeof keysOf>;

const Snow: React.FC<{ f: number; n?: number; speed?: number }> = ({ f, n = 60, speed = 1 }) => (
  <svg width="1080" height="1920" style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
    {Array.from({ length: n }, (_, i) => {
      const r = 2 + (i % 4) * 1.6;
      const x = (i * 197 + Math.sin(f * 0.03 + i) * 30) % 1080;
      const y = ((i * 331 + f * (1.6 + (i % 5) * 0.5) * speed) % 2000) - 40;
      return <circle key={i} cx={x} cy={y} r={r} fill="#FFFFFF" opacity={0.55 + 0.35 * ((i * 7) % 3) / 2} />;
    })}
  </svg>
);

const Street: React.FC<{ f: number; zoom: number; jx: number; jy: number; dim?: number }> = ({ f, zoom, jx, jy, dim = 0 }) => (
  <>
    <Img src={staticFile(ART + 'bg_snow_street.png')} style={{ position: 'absolute', left: -50 + jx, top: -40 + jy, width: 1180, height: 2000, objectFit: 'cover', transform: `scale(${zoom})`, transformOrigin: '50% 50%' }} />
    <Snow f={f} />
    {dim > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(18,16,30,${dim})` }} />}
  </>
);

const TearCal: React.FC<{ f: number; day: number; flipAt?: number; left?: number; top?: number }> = ({ f, day, flipAt, left = 60, top = 290 }) => {
  const flip = flipAt === undefined ? 0 : interpolate(f, [flipAt, flipAt + 10], [0, 1], CLAMP);
  const Page: React.FC<{ d: number; style?: React.CSSProperties }> = ({ d, style }) => (
    <div style={{ position: 'absolute', inset: 0, backgroundColor: CREAM, border: `4px solid ${INK}`, borderRadius: 10, overflow: 'hidden', ...style }}>
      <div style={{ backgroundColor: RED, color: '#FFFFFF', fontFamily: FONT, fontWeight: 800, fontSize: 34, textAlign: 'center', padding: '8px 0 2px' }}>THÁNG 12</div>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 130, color: d >= 20 ? GREEN : INK, textAlign: 'center', lineHeight: 1.2 }}>{d}</div>
    </div>
  );
  return (
    <div style={{ position: 'absolute', left, top, width: 220, height: 230, transform: `rotate(-4deg)`, boxShadow: '8px 10px 0 rgba(0,0,0,0.3)' }}>
      <Page d={flip > 0 ? day + 1 : day} />
      {flip > 0 && flip < 1 && <Page d={day} style={{ transformOrigin: '50% 0%', transform: `rotateX(${flip * 110}deg) translateY(${flip * 40}px)`, opacity: 1 - flip }} />}
    </div>
  );
};

const Stamp: React.FC<{ p: number; text: string; left: number; top: number; size?: number; color?: string; rot?: number }> = ({ p, text, left, top, size = 64, color = RED, rot = -8 }) =>
  p <= 0 ? null : (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        transform: `rotate(${rot}deg) scale(${lerp(p, 2.2, 1)})`,
        opacity: Math.min(1, p * 3),
        border: `9px solid ${color}`,
        borderRadius: 18,
        padding: '8px 26px 2px',
        backgroundColor: 'rgba(251,245,232,0.94)',
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: size,
        color,
        whiteSpace: 'nowrap',
        boxShadow: '6px 8px 0 rgba(0,0,0,0.25)',
      }}
    >
      {text}
    </div>
  );

const Card: React.FC<{ left: number; top: number; w: number; rot: number; lines?: string[]; mark?: number }> = ({ left, top, w, rot, lines, mark = 0 }) => {
  const h = (w * 766) / 1200;
  const fs = w * 0.045;
  return (
    <div style={{ position: 'absolute', left, top, width: w, height: h, transform: `rotate(${rot}deg)`, filter: 'drop-shadow(8px 12px 6px rgba(0,0,0,0.35))' }}>
      <Img src={staticFile(ART + 't/prop_nengajo.png')} style={{ width: '100%', height: '100%' }} />
      {lines && (
        <div style={{ position: 'absolute', left: w * 0.08, top: h * 0.1, height: h * 0.8, display: 'flex', flexDirection: 'row-reverse', gap: fs * 0.5 }}>
          {lines.map((l, i) => (
            <div key={i} style={{ writingMode: 'vertical-rl', fontFamily: JP_SERIF, fontWeight: 900, fontSize: fs, color: INK, lineHeight: 1 }}>
              {l}
            </div>
          ))}
        </div>
      )}
      {mark > 0 && (
        <div style={{ position: 'absolute', right: w * 0.04, top: -w * 0.05, width: w * 0.2, height: w * 0.2, borderRadius: '50%', border: `${w * 0.008}px solid ${RED}`, color: RED, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: w * 0.045, transform: `rotate(12deg) scale(${lerp(mark, 1.8, 1)})`, opacity: Math.min(1, mark * 3) * 0.9, lineHeight: 1 }}>
          <div>16.12</div>
          <div style={{ fontSize: w * 0.025, marginTop: 4 }}>BƯU ĐIỆN</div>
        </div>
      )}
    </div>
  );
};

const Hook: React.FC<{ tl: TL; f: number; fps: number; K: Keys; mood: string; scene: SetProps['scene'] }> = ({ tl, f, fps, K, mood, scene }) => {
  const local = f - scene.from;
  const zoom = interpolate(local, [0, 72], [1.5, 1.04], { ...CLAMP, easing: easeOut });
  const jx = shake(f, [K.nextDay], 9);
  const fly = easeOut(interpolate(f, [K.cardIn + 4, K.cardIn + 26], [0, 1], CLAMP));
  const cx = lerp(fly, 380, SLOT.x - 90);
  const cy = lerp(fly, 900, SLOT.y - 30) - Math.sin(fly * Math.PI) * 160;
  return (
    <>
      <Street f={f} zoom={zoom} jx={jx} jy={0} />
      <Img src={staticFile(ART + 't/prop_postbox.png')} style={{ position: 'absolute', left: POSTBOX.x + jx, top: POSTBOX.y, width: POSTBOX.w, filter: 'drop-shadow(10px 14px 6px rgba(0,0,0,0.35))', transform: `rotate(${Math.sin(Math.min(1, Math.max(0, f - K.nextDay) / 12) * Math.PI * 3) * 3}deg)` }} />
      {fly < 1 && <Card left={cx} top={cy} w={lerp(fly, 300, 180)} rot={lerp(fly, -14, 90)} />}
      <TearCal f={f} day={15} flipAt={K.nextDay - 4} left={70} top={400} />
      <div style={{ position: 'absolute', left: -20, top: 880, width: 680, height: 680 }}>
        <PoSprite tl={tl} mood={mood} k={f} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
      </div>
      <Stamp p={sp(f, K.nextDay, fps, 340, 12)} text="TỚI NGAY 16/12!" left={380} top={760} size={66} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 380, background: 'linear-gradient(180deg, rgba(14,16,40,0.75), rgba(14,16,40,0))' }}>
        <Headline scene={scene} f={f} fps={fps} top={70} size={130} accent="#FFD666" />
      </div>
    </>
  );
};

const Inside: React.FC<{ tl: TL; f: number; fps: number; K: Keys; beat: SetProps['scene']['beats'][number] }> = ({ tl, f, fps, K, beat }) => {
  if (beat.id === 'drop') {
    const t = interpolate(f, [K.fall, K.fall + 40], [0, 1], CLAMP);
    const y = lerp(t * t, 120, 1060);
    const x = 400 + Math.sin(t * 7) * 120;
    return (
      <>
        <Img src={staticFile(ART + 'bg_postbox_inside.png')} style={{ position: 'absolute', left: -50, top: -40, width: 1180, height: 2000, objectFit: 'cover', transform: `scale(${1.04 + (f - beat.from) * 0.0006})` }} />
        <Card left={x - 150} top={y} w={330} rot={t * 340 + Math.sin(t * 9) * 20} />
        <Stamp p={sp(f, K.normal, fps, 340, 12)} text="BƯU THIẾP THƯỜNG → GIAO LUÔN" left={80} top={560} size={50} />
        <div style={{ position: 'absolute', left: 520, top: 1000, width: 480, height: 480 }}>
          <PoSprite tl={tl} mood={beat.po} k={f} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
        </div>
      </>
    );
  }
  // friend / reply: the card arrives, read in mid-December
  const big = sp(f, K.cardBig, fps, 220, 16);
  const laugh = f >= K.laugh ? Math.sin((f - K.laugh) * 0.9) * 4 * Math.exp(-(f - K.laugh) / 20) : 0;
  const msg = sp(f, K.msg, fps, 300, 14);
  const mean = sp(f, K.replyMean, fps, 320, 14);
  const written = beat.id === 'reply' || (beat.ja && f >= beat.ja.from);
  return (
    <>
      <Street f={f} zoom={1.08} jx={0} jy={0} dim={0.35} />
      <Card left={lerp(big, 600, 90)} top={lerp(big, 1200, 300)} w={lerp(big, 300, 900)} rot={lerp(big, 20, -3) + laugh} lines={written ? ['あけまして', 'おめでとうございます'] : undefined} mark={sp(f, (K.cardBig ?? 0) + 10, fps, 340, 12)} />
      {beat.id === 'friend' && jaOn(beat, f) && (
        <div style={{ position: 'absolute', left: 120, top: 900, fontFamily: HAND, fontWeight: 800, fontSize: 64, color: '#FFFFFF', WebkitTextStroke: `3px ${INK}`, paintOrder: 'stroke fill', transform: `rotate(-6deg)` }}>
          …mới 16/12 mà?!
        </div>
      )}
      {msg > 0 && (
        <div style={{ position: 'absolute', left: 430, top: 920, transform: `scale(${lerp(msg, 0.5, 1)})`, transformOrigin: '100% 100%', opacity: Math.min(1, msg * 2) }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: 30, border: `5px solid ${INK}`, padding: '16px 28px 10px', boxShadow: '6px 8px 0 rgba(0,0,0,0.3)' }}>
            <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 70, color: INK, whiteSpace: 'nowrap' }}>まだ年末だよ</div>
            <div style={{ fontFamily: JP_SANS, fontSize: 30, color: '#6A6155' }}>まだ ねんまつだよ</div>
          </div>
          {mean > 0 && (
            <div style={{ marginTop: 16, display: 'inline-block', backgroundColor: '#FFE68A', padding: '10px 20px 4px', fontFamily: FONT, fontWeight: 800, fontSize: 40, color: INK, transform: `rotate(-2deg) scale(${lerp(mean, 0.6, 1)})`, whiteSpace: 'nowrap' }}>
              VẪN CÒN ĐANG CUỐI NĂM MÀ
            </div>
          )}
        </div>
      )}
      <div style={{ position: 'absolute', left: -30, top: 960, width: 520, height: 520 }}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
      </div>
    </>
  );
};

/** calendar strip 15 → 31 December + 1 January */
const Calendar: React.FC<{ f: number; fps: number; K: Keys }> = ({ f, fps, K }) => {
  const days = Array.from({ length: 17 }, (_, i) => 15 + i);
  const cw = 46;
  const x0 = 0;
  const red = sp(f, K.red, fps, 260, 15);
  const g = sp(f, K.green, fps, 260, 15);
  const d20 = sp(f, K.d20, fps, 340, 11);
  const j1 = sp(f, K.jan1, fps, 300, 12);
  const zone = (from: number, to: number, color: string, p: number, label: string, ly: number) => (
    <>
      <div style={{ position: 'absolute', left: x0 + (from - 15) * cw, top: 60, width: (to - from + 1) * cw * p, height: 100, backgroundColor: color, opacity: 0.85, borderRadius: 8 }} />
      {p > 0.5 && (
        <div style={{ position: 'absolute', left: x0 + (from - 15) * cw, top: ly, fontFamily: FONT, fontWeight: 800, fontSize: 40, color, whiteSpace: 'nowrap' }}>{label}</div>
      )}
    </>
  );
  return (
    <div style={{ position: 'absolute', left: 60, top: 560, width: 880, height: 240 }}>
      {zone(15, 19, RED, red, 'GIAO NGAY', 170)}
      {zone(20, 27, GREEN, g, 'GIỮ TỚI MÙNG 1', 170)}
      {zone(28, 31, ORANGE, g, 'CÓ THỂ TRỄ', 6)}
      {days.map((d, i) => (
        <div key={d} style={{ position: 'absolute', left: x0 + i * cw, top: 60, width: cw, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: d === 20 ? 44 : 34, color: (d < 20 && red > 0.5) || (d >= 20 && g > 0.5) ? '#FFFFFF' : INK, borderRight: '2px solid rgba(34,26,22,0.2)', transform: d === 20 ? `scale(${1 + 0.4 * d20})` : undefined }}>
          {d}
        </div>
      ))}
      <div style={{ position: 'absolute', left: x0 + 17 * cw + 20, top: 40, width: 120, height: 120, borderRadius: 16, backgroundColor: j1 > 0 ? '#FFD666' : CREAM, border: `5px solid ${INK}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.25 * j1 * Math.exp(-Math.max(0, f - K.jan1) / 10)})`, fontFamily: FONT, fontWeight: 800, color: INK, lineHeight: 1 }}>
        <div style={{ fontSize: 26 }}>THÁNG 1</div>
        <div style={{ fontSize: 60 }}>1</div>
      </div>
      {j1 > 0 && (
        <svg width="900" height="240" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <path d={`M${x0 + 8.5 * cw} 150 Q ${x0 + 14 * cw} ${230} ${x0 + 17 * cw + 80} ${165}`} fill="none" stroke={GREEN} strokeWidth={7} strokeDasharray="14 10" strokeDashoffset={-f * 2} />
        </svg>
      )}
    </div>
  );
};

const Rule: React.FC<{ tl: TL; f: number; fps: number; K: Keys; beat: SetProps['scene']['beats'][number] }> = ({ tl, f, fps, K, beat }) => {
  const p = sp(f, K.calIn, fps, 230, 16);
  const ja = jaOn(beat, f);
  const ph = beat.id === 'phrase';
  const w = sp(f, K.write, fps, 260, 15);
  const pm = sp(f, K.phraseMean, fps, 320, 14);
  return (
    <>
      <Street f={f} zoom={1.1} jx={0} jy={0} dim={0.5} />
      <div style={{ position: 'absolute', left: 50, top: 260, width: 900, height: 560, backgroundColor: CREAM, borderRadius: 22, border: `5px solid ${INK}`, boxShadow: '10px 14px 0 rgba(0,0,0,0.35)', opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * -80}px)` }}>
        <div style={{ position: 'absolute', left: 40, top: 30, display: 'flex', alignItems: 'baseline', gap: 22 }}>
          <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 120, color: INK, textShadow: ja && beat.id === 'rule' ? '0 0 24px rgba(200,55,45,0.6)' : 'none' }}>年賀状</div>
          <div>
            <div style={{ fontFamily: JP_SANS, fontSize: 36, color: '#6A6155' }}>ねんがじょう</div>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: RED }}>THIỆP TẾT</div>
          </div>
        </div>
      </div>
      {!ph && <Calendar f={f} fps={fps} K={K} />}
      {ph && (
        <>
          <div style={{ position: 'absolute', left: 90, top: 470, opacity: w, transform: `translateY(${(1 - w) * 40}px)` }}>
            <Card left={0} top={0} w={560} rot={-3} lines={['今年も', 'よろしくお願いします']} />
          </div>
          {pm > 0 && (
            <div style={{ position: 'absolute', left: 70, top: 870, backgroundColor: '#FFE68A', padding: '10px 22px 4px', fontFamily: FONT, fontWeight: 800, fontSize: 40, color: INK, transform: `rotate(-2deg) scale(${lerp(pm, 0.6, 1)})`, whiteSpace: 'nowrap', boxShadow: '4px 6px 0 rgba(0,0,0,0.25)' }}>
              NĂM NAY CŨNG MONG ĐƯỢC GIÚP ĐỠ NHA
            </div>
          )}
        </>
      )}
      <div style={{ position: 'absolute', left: -30, top: 960, width: 540, height: 540 }}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
      </div>
    </>
  );
};

const Payoff: React.FC<{ tl: TL; f: number; fps: number; K: Keys; beat: SetProps['scene']['beats'][number] }> = ({ tl, f, fps, K, beat }) => {
  const drop = interpolate(f, [K.flip20 + 14, K.flip20 + 30], [0, 1], CLAMP);
  return (
    <>
      <Street f={f} zoom={1.06 + (f - beat.from) * 0.0005} jx={0} jy={0} dim={0.25} />
      <Snow f={f} n={40} speed={1.6} />
      <Img src={staticFile(ART + 't/prop_postbox.png')} style={{ position: 'absolute', left: POSTBOX.x, top: POSTBOX.y, width: POSTBOX.w, filter: 'drop-shadow(10px 14px 6px rgba(0,0,0,0.35))' }} />
      <TearCal f={f} day={19} flipAt={K.flip20} left={80} top={380} />
      {drop > 0 && drop < 1 && <Card left={lerp(drop, 330, SLOT.x - 80)} top={lerp(drop, 820, SLOT.y - 20) - Math.sin(drop * Math.PI) * 120} w={lerp(drop, 260, 160)} rot={lerp(drop, -10, 90)} />}
      <Stamp p={sp(f, K.flip20 + 30, fps, 340, 12)} text="ĐÚNG HẠN!" left={420} top={330} size={70} color={GREEN} rot={-6} />
      <div style={{ position: 'absolute', left: 0, top: 900, width: 640, height: 640 }}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
      </div>
    </>
  );
};

const Outro: React.FC<{ tl: TL; f: number; fps: number; K: Keys; beat: SetProps['scene']['beats'][number] }> = ({ tl, f, fps, K, beat }) => {
  const p = sp(f, K.sum, fps, 230, 16);
  const ping = f >= K.ping ? 1 + 0.12 * Math.exp(-(f - K.ping) / 8) : 1;
  return (
    <>
      <Street f={f} zoom={1.08} jx={0} jy={0} dim={0.5} />
      <div style={{ position: 'absolute', left: 50, top: 270, width: 900, opacity: Math.min(1, p * 2), transform: `scale(${lerp(p, 0.85, 1)})` }}>
        <div style={{ backgroundColor: CREAM, borderRadius: 22, border: `5px solid ${INK}`, padding: '26px 34px 22px', boxShadow: '10px 14px 0 rgba(0,0,0,0.35)' }}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: RED }}>
            <span style={{ fontFamily: JP_SERIF, color: INK }}>年賀状</span> · gửi 20/12 → 27/12
          </div>
          {[
            ['あけましておめでとうございます', 'Chúc mừng năm mới'],
            ['今年もよろしくお願いします', 'Năm nay cũng mong được giúp đỡ'],
          ].map(([jp, vi], i) => (
            <div key={i} style={{ marginTop: 18 }}>
              <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 50, color: INK, whiteSpace: 'nowrap' }}>{jp}</div>
              <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 34, color: '#6A6155' }}>{vi}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 26, display: 'inline-block', backgroundColor: '#FFD666', border: `5px solid ${INK}`, borderRadius: 18, padding: '6px 28px 0', fontFamily: FONT, fontWeight: 800, fontSize: 66, color: INK, transform: `scale(${ping})` }}>{tl.url}</div>
      </div>
      <div style={{ position: 'absolute', left: 470, top: 940, width: 540, height: 540 }}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
      </div>
    </>
  );
};

const Ph07Post: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const K = keysOf(tl);
  return (
    <AbsoluteFill style={{ backgroundColor: '#1A1C33', overflow: 'hidden' }}>
      {phase === 'hook' && <Hook tl={tl} f={f} fps={fps} K={K} mood={beat.po} scene={scene} />}
      {phase === 'inside' && <Inside tl={tl} f={f} fps={fps} K={K} beat={beat} />}
      {phase === 'rule' && <Rule tl={tl} f={f} fps={fps} K={K} beat={beat} />}
      {phase === 'payoff' && <Payoff tl={tl} f={f} fps={fps} K={K} beat={beat} />}
      {phase === 'outro' && <Outro tl={tl} f={f} fps={fps} K={K} beat={beat} />}
      {phase !== 'hook' && <TopBar tl={tl} hideUrl={phase === 'outro'} />}
      {phase !== 'hook' && <Caption beat={beat} f={f} fps={fps} theme={THEME} />}
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = { ph07_post: Ph07Post };
