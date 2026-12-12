// `ph05-kotatsumuri` (Chuyện Của Pô): a cold tatami room on a snowy night, one glowing kotatsu. Pô dives in and turns into a snail:
// the kotatsu quilt rolls into a shell on his back and he drags it to the mikan basket.
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { Headline, PoSprite, SetProps, TopBar, beatAt, shake } from '../kit';
import { FONT, HAND, JP_SANS, JP_SERIF } from '../ui';
import { CLAMP, Caption, CapTheme, TL, cueMap, easeOut, jaOn, lerp, sp } from './cap';

const ART = 'episodes/ph05-kotatsumuri/art/';
const INK = '#2A1A12';
const CREAM = '#FBF3E6';
const ORANGE = '#E2702E';
const THEME: CapTheme = { bg: CREAM, ink: INK, hl: ORANGE, jp: '#2C4F8C', border: INK, radius: 20 };
const BG_TOP = -320;

const keysOf = (tl: TL) => {
  const c = cueMap(tl);
  return {
    dive: c.at('dive', 0),
    shell: c.at('shell', 40),
    glow: c.at('glow'),
    warm: c.at('warm'),
    crawl: c.at('crawl_go'),
    drag: c.at('shell_drag'),
    wordCard: c.at('word_card'),
    plus: c.at('plus'),
    snailMean: c.at('snail_mean'),
    basket: c.at('basket'),
    tease: c.at('tease_bubble'),
    snow: c.at('snow_heavy'),
    retreat: c.at('retreat'),
    sum: c.at('sum'),
    ping: c.at('langoo_ping'),
    crawlBeat: c.beat('crawl'),
  };
};
type Keys = ReturnType<typeof keysOf>;

const Room: React.FC<{ f: number; zoom: number; jx: number; night?: number }> = ({ f, zoom, jx, night = 0 }) => (
  <>
    <Img src={staticFile(ART + 'bg_kotatsu_room.png')} style={{ position: 'absolute', left: -50 + jx, top: BG_TOP, width: 1180, height: 2000, objectFit: 'cover', transform: `scale(${zoom})`, transformOrigin: '50% 60%' }} />
    {/* the heater glow breathing under the quilt */}
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 600px 260px at 540px 1300px, rgba(255,120,40,${0.28 + 0.08 * Math.sin(f * 0.15)}), transparent 70%)` }} />
    {/* snow outside the window */}
    <svg width="1080" height="1920" style={{ position: 'absolute', left: 0, top: 0 }}>
      {Array.from({ length: 30 + night * 40 }, (_, i) => {
        const x = 280 + ((i * 97) % 520);
        const y = 120 + ((i * 131 + f * (1.4 + (i % 3) * 0.5) * (1 + night)) % 330);
        return <circle key={i} cx={x} cy={y} r={2 + (i % 3)} fill="#FFFFFF" opacity={0.75} />;
      })}
    </svg>
    {night > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(14,16,40,${0.35 * night})` }} />}
  </>
);

const Shell: React.FC<{ x: number; y: number; size: number; grow: number; rot: number }> = ({ x, y, size, grow, rot }) =>
  grow <= 0 ? null : (
    <Img src={staticFile(ART + 't/prop_shell.png')} style={{ position: 'absolute', left: x - (size * grow) / 2, top: y - (size * grow) / 2, width: size * grow, transform: `rotate(${rot}deg)`, filter: 'drop-shadow(8px 10px 4px rgba(0,0,0,0.3))' }} />
  );

const Antennae: React.FC<{ x: number; y: number; p: number; f: number }> = ({ x, y, p, f }) =>
  p <= 0 ? null : (
    <svg width="260" height="200" style={{ position: 'absolute', left: x - 130, top: y - 170, overflow: 'visible' }}>
      {[-1, 1].map((s) => {
        const tipX = 130 + s * 60 + Math.sin(f * 0.2 + s) * 10;
        const tipY = 170 - 150 * p;
        return (
          <g key={s}>
            <path d={`M${130 + s * 22} 170 Q ${130 + s * 40} ${170 - 80 * p} ${tipX} ${tipY}`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
            <circle cx={tipX} cy={tipY} r={16 * p} fill="#F6C27A" stroke={INK} strokeWidth={5} />
          </g>
        );
      })}
    </svg>
  );

const Card: React.FC<{ p: number; left: number; top: number; children: React.ReactNode; glow?: boolean }> = ({ p, left, top, children, glow }) =>
  p <= 0 ? null : (
    <div style={{ position: 'absolute', left, top, transform: `scale(${lerp(p, 0.6, 1)})`, opacity: Math.min(1, p * 2), backgroundColor: CREAM, border: `5px solid ${INK}`, borderRadius: 22, padding: '14px 28px 8px', boxShadow: glow ? `0 0 30px rgba(226,112,46,0.8)` : '8px 10px 0 rgba(0,0,0,0.3)' }}>{children}</div>
  );

const Note: React.FC<{ p: number; text: string; left: number; top: number }> = ({ p, text, left, top }) =>
  p <= 0 ? null : (
    <div style={{ position: 'absolute', left, top, backgroundColor: '#FFE68A', padding: '10px 22px 4px', fontFamily: FONT, fontWeight: 800, fontSize: 42, color: INK, transform: `rotate(-2deg) scale(${lerp(p, 0.6, 1)})`, opacity: Math.min(1, p * 2), whiteSpace: 'nowrap', boxShadow: '4px 6px 0 rgba(0,0,0,0.25)' }}>{text}</div>
  );

const Ph05Kotatsu: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const K = keysOf(tl);
  const local = f - scene.from;
  const jx = shake(f, [K.shell, K.drag], 6);
  const ja = jaOn(beat, f);
  const zoom = phase === 'hook' ? interpolate(local, [0, 72], [1.75, 1.05], { ...CLAMP, easing: easeOut }) : 1.05;

  // Pô position: on the kotatsu by default; crawls right toward the mikan during "crawl"
  let po = { x: 520, y: 1000, size: 600 };
  let shellGrow = 1;
  let shellRot = Math.sin(f * 0.08) * 4;
  if (phase === 'hook') {
    const d = easeOut(interpolate(f, [K.dive, K.dive + 12], [0, 1], CLAMP));
    po = { x: 520, y: lerp(d, 900, 1000), size: 620 };
    shellGrow = sp(f, K.shell, fps, 220, 12);
    shellRot = lerp(shellGrow, -200, 0) + Math.sin(f * 0.08) * 4;
  }
  if (phase === 'story' && beat.id === 'kotatsu') shellGrow = 0;
  if (phase === 'story' && (beat.id === 'crawl' || beat.id === 'word' || beat.id === 'snail')) {
    const c = easeOut(interpolate(f, [K.crawl, K.crawl + 50], [0, 1], CLAMP));
    po = { x: lerp(c, 520, 380), y: 1000, size: 560 };
    shellGrow = beat.id === 'crawl' ? sp(f, K.drag, fps, 240, 12) || (f < K.drag ? 0 : 1) : 1;
  }
  if (phase === 'mikan') po = { x: 360, y: 1010, size: 560 };
  if (phase === 'payoff') {
    const r = easeOut(interpolate(f, [K.retreat, K.retreat + 20], [0, 1], CLAMP));
    po = { x: 520, y: lerp(r, 1000, 1080), size: lerp(r, 600, 380) };
    shellGrow = lerp(r, 1, 1.5);
  }
  if (phase === 'outro') {
    po = { x: 760, y: 1030, size: 520 };
    shellGrow = 0.8;
  }
  const shellX = po.x + po.size * 0.28;
  const shellY = po.y + po.size * 0.02;
  const showAnt = phase !== 'outro' && !(phase === 'story' && beat.id === 'kotatsu') && shellGrow > 0.3;

  return (
    <AbsoluteFill style={{ backgroundColor: '#2B2340', overflow: 'hidden' }}>
      <Room f={f} zoom={zoom} jx={jx * 0.4} night={phase === 'payoff' ? 1 : 0} />
      {phase === 'mikan' && <Img src={staticFile(ART + 't/prop_mikan.png')} style={{ position: 'absolute', left: 600, top: 960, width: lerp(sp(f, K.basket, fps, 260, 13), 120, 360), transform: `rotate(${Math.sin(f * 0.1) * 3}deg)` }} />}
      {phase === 'story' && beat.id !== 'kotatsu' && <Img src={staticFile(ART + 't/prop_mikan.png')} style={{ position: 'absolute', left: 720, top: 1110, width: 230 }} />}
      {/* trail of the snail */}
      {phase === 'story' && beat.id !== 'kotatsu' && <div style={{ position: 'absolute', left: po.x, top: po.y + po.size * 0.3, width: Math.max(0, 520 - po.x) + 40, height: 14, borderRadius: 8, background: 'linear-gradient(90deg, rgba(255,230,170,0.7), rgba(255,230,170,0))' }} />}
      <Shell x={shellX + jx} y={shellY} size={po.size * 0.62} grow={shellGrow} rot={shellRot} />
      <div style={{ position: 'absolute', left: po.x - po.size / 2 + jx, top: po.y - po.size * 0.62, width: po.size, height: po.size }}>
        <PoSprite tl={tl} mood={beat.po} k={f} style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
      </div>
      {showAnt && <Antennae x={po.x} y={po.y - po.size * 0.5} p={phase === 'hook' ? sp(f, K.shell + 4, fps, 260, 12) : 1} f={f} />}

      {phase === 'story' && beat.id === 'kotatsu' && (
        <>
          <Card p={sp(f, beat.ja?.from ?? beat.from, fps, 300, 14)} left={120} top={300} glow={ja}>
            <span style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 110, color: INK }}>こたつ</span>
            <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: ORANGE, marginLeft: 18 }}>BÀN SƯỞI</span>
          </Card>
          {f >= K.glow && (
            <svg width="1080" height="400" style={{ position: 'absolute', left: 0, top: 1150 }}>
              {[0, 1, 2, 3].map((i) => (
                <path key={i} d={`M${330 + i * 140} 260 q 20 -40 0 -80 q -20 -40 0 -80`} fill="none" stroke="#FFB070" strokeWidth={8} strokeLinecap="round" opacity={0.5 + 0.4 * Math.sin(f * 0.3 + i)} transform={`translate(0 ${-((f * 2 + i * 30) % 60)})`} />
              ))}
            </svg>
          )}
          <Note p={sp(f, K.warm, fps, 320, 14)} text="ẤM SỰC!" left={620} top={500} />
        </>
      )}
      {phase === 'story' && (beat.id === 'word' || beat.id === 'snail') && (
        <Card p={sp(f, K.wordCard, fps, 280, 14)} left={70} top={290} glow={ja}>
          <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 120, color: INK, lineHeight: 1 }}>こたつむり</div>
          {beat.id === 'word' && <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: ORANGE, marginTop: 8 }}>NGƯỜI CHUI KOTATSU KHÔNG CHỊU RA</div>}
          {beat.id === 'snail' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 10, fontFamily: JP_SERIF, fontWeight: 900, fontSize: 60, color: INK, transform: `scale(${lerp(sp(f, K.plus, fps, 300, 14), 0.7, 1)})` }}>
              こたつ <span style={{ fontFamily: FONT }}>+</span> <span style={{ color: ORANGE }}>かたつむり</span>
            </div>
          )}
        </Card>
      )}
      {phase === 'story' && beat.id === 'snail' && <Note p={sp(f, K.snailMean, fps, 320, 14)} text="かたつむり = CON ỐC SÊN" left={300} top={640} />}
      {phase === 'mikan' && beat.id === 'mikan' && (
        <Card p={sp(f, K.basket, fps, 300, 14)} left={120} top={300} glow={ja}>
          <span style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 110, color: INK }}>みかん</span>
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: ORANGE, marginLeft: 18 }}>QUÝT NHẬT</span>
        </Card>
      )}
      {phase === 'mikan' && beat.id === 'tease' && (
        <>
          <Card p={sp(f, K.tease, fps, 300, 14)} left={70} top={300} glow={ja}>
            <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 68, color: INK, whiteSpace: 'nowrap' }}>またこたつむりになってる</div>
          </Card>
          {beat.ja && f >= beat.ja.to && <Note p={sp(f, beat.ja.to, fps, 320, 14)} text="LẠI THÀNH ỐC SÊN KOTATSU RỒI" left={120} top={470} />}
        </>
      )}
      {phase === 'payoff' && f >= K.retreat && (
        <div style={{ position: 'absolute', left: 600, top: 780, fontFamily: HAND, fontWeight: 800, fontSize: 80, color: '#FFFFFF', opacity: 0.6 + 0.4 * Math.sin(f * 0.2), transform: `translateY(${-((f - K.retreat) % 40)}px)` }}>Zzz…</div>
      )}
      {phase === 'payoff' && (
        <Note p={sp(f, K.retreat, fps, 320, 14)} text="HẸN GẶP LẠI VÀO MÙA XUÂN" left={140} top={330} />
      )}
      {phase === 'outro' && (() => {
        const p = sp(f, K.sum, fps, 230, 16);
        const ping = f >= K.ping ? 1 + 0.12 * Math.exp(-(f - K.ping) / 8) : 1;
        const rows: [string, string][] = [
          ['こたつ', 'bàn sưởi có chăn trùm'],
          ['こたつむり', 'người chui kotatsu không chịu ra'],
          ['みかん', 'quýt Nhật'],
        ];
        return (
          <div style={{ position: 'absolute', left: 50, top: 270, width: 900, opacity: Math.min(1, p * 2), transform: `scale(${lerp(p, 0.85, 1)})` }}>
            <div style={{ backgroundColor: CREAM, borderRadius: 22, border: `5px solid ${INK}`, padding: '22px 30px 18px', boxShadow: '10px 14px 0 rgba(0,0,0,0.35)' }}>
              {rows.map(([jp, vi], i) => (
                <div key={i} style={{ marginTop: i ? 14 : 0 }}>
                  <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 70, color: INK, lineHeight: 1.05 }}>{jp}</div>
                  <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: ORANGE }}>{vi}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 24, display: 'inline-block', backgroundColor: '#FFD666', border: `5px solid ${INK}`, borderRadius: 18, padding: '6px 28px 0', fontFamily: FONT, fontWeight: 800, fontSize: 66, color: INK, transform: `scale(${ping})` }}>{tl.url}</div>
            <div style={{ marginTop: 10, fontFamily: JP_SANS, fontSize: 30, color: '#FFFFFF' }}>こたつ + かたつむり</div>
          </div>
        );
      })()}
      {phase === 'hook' ? (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 360, background: 'linear-gradient(180deg, rgba(20,12,30,0.75), rgba(20,12,30,0))' }}>
          <Headline scene={scene} f={f} fps={fps} top={70} size={140} accent="#FFD666" />
        </div>
      ) : (
        <TopBar tl={tl} hideUrl={phase === 'outro'} />
      )}
      {phase !== 'hook' && <Caption beat={beat} f={f} fps={fps} theme={THEME} />}
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = { ph05_kotatsu: Ph05Kotatsu };
