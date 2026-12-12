// Shared set for the "Nghe Ra Không?" series from #2 on: the series signature is the accordion from ng02 (fast speech squeezes it,
// slow speech pulls it open). Everything episode-specific comes from scene.props:
//   props.rows[beatId] = { t, hl?, kana?, open?, stretchCue?, notes?: [{text, cue?, x, y, bg?, size?}], table?: [[who, jp, color]] }
//   props.extra = { img, x, y, w, motion: 'ring' | 'swing' | 'float' }   (the episode's own object, e.g. alarm clock, cup phone)
//   props.summary = { title, rows: [[rule, example]], foot }            (outro)
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { Headline, PoSprite, SetProps, TopBar, beatAt, shake } from '../kit';
import { FONT, JP_SANS, JP_SERIF } from '../ui';
import { CLAMP, Caption, CapTheme, cueMap, easeOut, jaOn, lerp, sp } from './cap';

const SER = 'episodes/ng02-chau/art/';
const INK = '#1F2422';
const CREAM = '#FBF6EA';
const RED = '#C8372D';
const TEAL = '#1F6F68';
const THEME: CapTheme = { bg: CREAM, ink: INK, hl: RED, jp: '#2C4F8C', border: INK, radius: 22 };
const ACC = { cx: 540, top: 560, h: 400 };
const IMG_W = 1200;
const IMG_H = 743;
const BELLOWS = [0.255, 0.765];

type Note = { text: string; cue?: string; x: number; y: number; bg?: string; size?: number };
type Row = { t?: string; hl?: [number, number]; kana?: string; open?: number | 'fast'; stretchCue?: string; notes?: Note[]; table?: [string, string, string][] };

const Accordion: React.FC<{ open: number; tilt: number; wave: number; f: number }> = ({ open, tilt, wave, f }) => {
  const scale = ACC.h / IMG_H;
  const sideL = IMG_W * BELLOWS[0] * scale;
  const sideR = IMG_W * (1 - BELLOWS[1]) * scale;
  const bw = IMG_W * (BELLOWS[1] - BELLOWS[0]) * scale * lerp(open, 0.18, 1.25);
  const x0 = ACC.cx - (sideL + bw + sideR) / 2;
  const slice = (from: number, to: number, x: number, w: number, key: string) => (
    <div key={key} style={{ position: 'absolute', left: x, top: 0, width: w, height: ACC.h, overflow: 'hidden' }}>
      <Img src={staticFile(SER + 't/prop_accordion.png')} style={{ position: 'absolute', top: 0, height: ACC.h, width: w / (to - from), left: (-from * w) / (to - from) }} />
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: 0, top: ACC.top, width: 1080, height: ACC.h, transform: `rotate(${tilt}deg)`, filter: 'drop-shadow(10px 14px 6px rgba(0,0,0,0.3))' }}>
      {slice(BELLOWS[0], BELLOWS[1], x0 + sideL, bw, 'b')}
      {slice(0, BELLOWS[0], x0, sideL, 'l')}
      {slice(BELLOWS[1], 1, x0 + sideL + bw, sideR, 'r')}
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
    </div>
  );
};

const Strip: React.FC<{ text: string; open: number; top: number; size: number; hl?: [number, number]; on: boolean }> = ({ text, open, top, size, hl, on }) => (
  <div style={{ position: 'absolute', left: 40, right: 40, top, display: 'flex', justifyContent: 'center', backgroundColor: 'rgba(251,246,234,0.94)', border: `5px solid ${INK}`, borderRadius: 22, padding: '14px 0 8px', boxShadow: '8px 10px 0 rgba(0,0,0,0.3)' }}>
    <div style={{ display: 'flex', filter: open < 0.3 ? `blur(${(0.3 - open) * 7}px)` : 'none' }}>
      {[...text].map((c, i) => (
        <span key={i} style={{ display: 'inline-block', marginRight: lerp(open, -size * 0.32, size * 0.08), fontFamily: JP_SERIF, fontWeight: 900, fontSize: size, lineHeight: 1, color: hl && i >= hl[0] && i < hl[1] ? RED : INK, borderBottom: on ? `6px solid ${RED}` : '6px solid transparent' }}>
          {c}
        </span>
      ))}
    </div>
  </div>
);

const NoteBox: React.FC<{ p: number; n: Note }> = ({ p, n }) =>
  p <= 0 ? null : (
    <div style={{ position: 'absolute', left: n.x, top: n.y, backgroundColor: n.bg ?? '#FFE68A', padding: '10px 22px 4px', fontFamily: FONT, fontWeight: 800, fontSize: n.size ?? 44, color: INK, transform: `rotate(-2deg) scale(${lerp(p, 0.6, 1)})`, opacity: Math.min(1, p * 2), whiteSpace: 'nowrap', boxShadow: '4px 6px 0 rgba(0,0,0,0.25)' }}>
      {n.text}
    </div>
  );

const NgSeries: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const beat = beatAt(scene, f);
  const phase: string = scene.props?.phase ?? 'hook';
  const C = cueMap(tl);
  const local = f - scene.from;
  const ja = jaOn(beat, f);
  const rows: Record<string, Row> = scene.props?.rows ?? {};
  const row: Row = rows[beat.id] ?? {};
  const hits = (beat.cues ?? []).map((c) => c.at);
  const jx = shake(f, hits.slice(0, 2), 5);

  let open = 0.6 + 0.05 * Math.sin(f * 0.08);
  if (row.open === 'fast' || phase === 'hook') open = 0.15 + 0.45 * Math.abs(Math.sin(f * 0.35));
  else if (typeof row.open === 'number') open = row.open + 0.03 * Math.sin(f * 0.1);
  if (row.stretchCue) open = lerp(easeOut(interpolate(f, [C.at(row.stretchCue), C.at(row.stretchCue) + 16], [0, 1], CLAMP)), 0.25, 0.95);
  const zoom = phase === 'hook' ? interpolate(local, [0, 72], [1.85, 1.04], { ...CLAMP, easing: easeOut }) : 1.04;
  const ex = scene.props?.extra ?? tl.scenes[0].props?.extra;
  const exMotion = ex?.motion === 'ring' ? Math.sin(f * 1.6) * 8 : ex?.motion === 'swing' ? Math.sin(f * 0.12) * 6 : Math.sin(f * 0.08) * 3;
  const cd = beat.countdown;

  return (
    <AbsoluteFill style={{ backgroundColor: '#22413D', overflow: 'hidden' }}>
      <Img src={staticFile(SER + 'bg_music_corner.png')} style={{ position: 'absolute', left: -50 + jx * 0.4, top: -40, width: 1180, height: 2000, objectFit: 'cover', transform: `scale(${zoom})` }} />
      {phase !== 'outro' && !row.table && <Accordion open={open} tilt={Math.sin(f * (phase === 'hook' ? 0.5 : 0.05)) * (phase === 'hook' ? 4 : 2)} wave={ja ? 1 : 0.35} f={f} />}
      {ex && phase !== 'outro' && !row.table && (
        <Img src={staticFile(ex.img)} style={{ position: 'absolute', left: ex.x, top: ex.y + (ex.motion === 'float' ? Math.sin(f * 0.1) * 10 : 0), width: ex.w, transform: `rotate(${exMotion}deg)`, filter: 'drop-shadow(6px 10px 4px rgba(0,0,0,0.3))' }} />
      )}
      {row.t && phase !== 'outro' && <Strip text={row.t} open={Math.min(1, open)} top={phase === 'hook' ? 400 : 330} size={[...row.t].length > 9 ? 80 : [...row.t].length > 6 ? 96 : 140} hl={row.hl} on={ja} />}
      {row.kana && <div style={{ position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center', fontFamily: JP_SANS, fontSize: 36, color: '#FFFFFF', textShadow: '2px 2px 0 #000' }}>{row.kana}</div>}
      {(row.notes ?? []).map((n, i) => <NoteBox key={i} n={n} p={sp(f, n.cue ? C.at(n.cue) : beat.from, fps, 300, 14)} />)}
      {row.table && (
        <div style={{ position: 'absolute', left: 80, top: 330, width: 840 }}>
          {row.table.map(([who, jp, col], i) => {
            const p = sp(f, beat.from + i * 24, fps, 280, 14);
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 26, opacity: p, transform: `translateX(${(1 - p) * -60}px)` }}>
                <div style={{ width: 200, backgroundColor: col, color: '#FFFFFF', borderRadius: 14, fontFamily: FONT, fontWeight: 800, fontSize: 44, textAlign: 'center', padding: '10px 0 4px' }}>{who}</div>
                <div style={{ backgroundColor: CREAM, borderRadius: 14, border: `4px solid ${INK}`, padding: '10px 24px 4px', fontFamily: JP_SERIF, fontWeight: 900, fontSize: 56, color: INK, whiteSpace: 'nowrap' }}>{jp}</div>
              </div>
            );
          })}
        </div>
      )}
      {cd && (() => {
        const end = cd.from + cd.sec * fps;
        const inP = interpolate(f, [cd.from - 8, cd.from], [0, 1], CLAMP) * interpolate(f, [end + 2, end + 10], [1, 0], CLAMP);
        if (inP <= 0) return null;
        const t = Math.max(0, f - cd.from);
        return (
          <>
            <div style={{ position: 'absolute', left: 720, top: 1000, width: 200, height: 200, borderRadius: '50%', backgroundColor: CREAM, border: `8px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: inP, transform: `scale(${1 + 0.15 * Math.exp(-((t % fps) / 5))})`, fontFamily: FONT, fontWeight: 800, fontSize: 120, color: RED }}>
              {Math.max(1, cd.sec - Math.floor(t / fps))}
            </div>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 960, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 90, color: '#FFFFFF', WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill', opacity: inP }}>= ？</div>
          </>
        );
      })()}
      {phase === 'outro' && (() => {
        const sm = scene.props?.summary ?? { title: '', rows: [], foot: '' };
        const p = sp(f, C.at('sum', scene.from), fps, 230, 16);
        const pingAt = C.at('langoo_ping');
        const ping = f >= pingAt ? 1 + 0.12 * Math.exp(-(f - pingAt) / 8) : 1;
        return (
          <div style={{ position: 'absolute', left: 50, top: 270, width: 900, opacity: Math.min(1, p * 2), transform: `scale(${lerp(p, 0.85, 1)})` }}>
            <div style={{ backgroundColor: CREAM, borderRadius: 22, border: `5px solid ${INK}`, padding: '26px 34px 22px', boxShadow: '10px 14px 0 rgba(0,0,0,0.35)' }}>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: RED }}>{sm.title}</div>
              {sm.rows.map(([rule, exm]: [string, string], i: number) => (
                <div key={i} style={{ marginTop: 18, display: 'flex', alignItems: 'baseline', gap: 24, flexWrap: 'wrap' }}>
                  <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 54, color: INK, whiteSpace: 'nowrap' }}>{rule}</div>
                  <div style={{ fontFamily: JP_SERIF, fontWeight: 700, fontSize: 40, color: TEAL, whiteSpace: 'nowrap' }}>{exm}</div>
                </div>
              ))}
              {sm.foot && <div style={{ marginTop: 14, fontFamily: FONT, fontWeight: 700, fontSize: 32, color: '#6A6155' }}>{sm.foot}</div>}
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

export const SETS: Record<string, React.FC<SetProps>> = { ng_series: NgSeries };
