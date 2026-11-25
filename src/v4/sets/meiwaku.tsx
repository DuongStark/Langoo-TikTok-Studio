import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from 'remotion';
import { CLAMP, EXIT, Caption, Headline, PoSprite, SetProps, TopBar, beatAt, cue, outlined, shake } from '../kit';
import { BLUE, FONT, GREEN, HAND, INK, JP_SANS, JP_SERIF, ORANGE, PAPER, RED, YELLOW, pop } from '../ui';

// ───────── 1. door_note (Hook): vibrating apartment door + karaoke mic + yellow 迷惑 note slaps on ─────────
export const DoorNote: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const { sign, gloss } = scene.props as { sign: string[]; gloss: string[] };
  const [b1, b2, b3] = scene.beats;
  const local = f - scene.from;
  const t = (name: string) => cue(scene, name);
  const second = f >= b2.from;
  const third = f >= b3.from;
  const beat = beatAt(scene, f);

  const punch = interpolate(local, [0, 10], [1.08, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });
  const creep = third ? interpolate(f, [b3.from, scene.to], [0, 0.07], CLAMP) : 0;
  const dx = shake(f, [scene.from + 3, t('hit'), t('gloss0'), t('gloss1')], 14);

  // Karaoke bass vibration in beat 0 and early beat 1
  const karaOn = !second ? 1 : interpolate(f, [b2.from, b2.from + 24, b2.from + 40], [1, 1, 0], CLAMP);
  const doorVib = karaOn * Math.sin(f * 1.9) * 5;

  // Yellow note lands cleanly inside frame 0 (thumbnail-ready) with a quick slap bounce
  const slap = pop(f, scene.from, fps, 300, 12);
  const noteY = second ? interpolate(pop(f, b2.from, fps, 170, 14), [0, 1], [520, 390]) : 520;
  const noteScale = interpolate(slap, [0, 1], [1.08, 1]) * (third ? 1.06 : 1);
  const circ = interpolate(f, [t('circle') ?? 1e6, (t('circle') ?? 1e6) + 11], [1, 0], { ...CLAMP, easing: Easing.out(Easing.cubic) });

  const g0 = pop(f, t('gloss0'), fps, 300, 12);
  const g1 = pop(f, t('gloss1'), fps, 300, 12);
  const ask = pop(f, t('ask'), fps, 240, 11);
  const poMood = third ? 'think' : second ? 'proud' : 'cheer';

  return (
    <AbsoluteFill style={{ backgroundColor: '#E5EFE9', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dx * 0.45}px) scale(${punch * (1 + creep) * (1 + exit * 1.15)})`, transformOrigin: '50% 42%' }}>
        {/* Morning hallway wall with subtle tile lines */}
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, #D5E5DE 0%, #EEF4F0 58%, #CFD9D4 100%)' }} />
        <AbsoluteFill style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 134px, rgba(48,28,18,0.06) 134px 138px), repeating-linear-gradient(0deg, transparent 0 134px, rgba(48,28,18,0.05) 134px 138px)' }} />

        {/* Flash of purple-pink karaoke disco lights during flashback */}
        {karaOn > 0.02 && (
          <AbsoluteFill
            style={{
              background: 'radial-gradient(circle at 50% 55%, rgba(168,85,247,0.34) 0%, rgba(236,72,153,0.18) 55%, transparent 80%)',
              opacity: karaOn * (0.65 + 0.35 * Math.sin(f * 0.7)),
            }}
          />
        )}

        {/* Apartment steel door */}
        <div
          style={{
            position: 'absolute',
            left: 115 + doorVib,
            top: 230,
            width: 850,
            height: 1520,
            backgroundColor: '#4A6572',
            border: `10px solid ${INK}`,
            borderRadius: '26px 26px 0 0',
            boxShadow: '18px 0 0 rgba(48,28,18,0.18)',
          }}
        >
          {/* Inner door panels */}
          <div style={{ position: 'absolute', left: 56, right: 56, top: 68, height: 640, borderRadius: 16, border: `6px solid rgba(255,255,255,0.16)`, backgroundColor: '#547382' }} />
          <div style={{ position: 'absolute', left: 56, right: 56, top: 760, height: 580, borderRadius: 16, border: `6px solid rgba(255,255,255,0.16)`, backgroundColor: '#547382' }} />
          {/* Room number 204 — shown once headline clears so beat 0 stays crisp */}
          {second && (
            <div style={{ position: 'absolute', left: 325, top: 24, width: 200, height: 68, borderRadius: 12, backgroundColor: PAPER, border: `5px solid ${INK}`, fontFamily: FONT, fontWeight: 800, fontSize: 44, lineHeight: '62px', textAlign: 'center', color: INK }}>
              204 · PÔ
            </div>
          )}
          {/* Door handle */}
          <div style={{ position: 'absolute', right: 34, top: 710, width: 120, height: 32, borderRadius: 16, backgroundColor: '#D8DEE6', border: `5px solid ${INK}` }} />
        </div>

        {/* Floating musical notes during karaoke */}
        {karaOn > 0.05 &&
          [0, 1, 2, 3, 4, 5].map((i) => {
            const p = ((f * 2.2 + i * 26) % 120) / 120;
            const nx = 140 + i * 165 + Math.sin(f * 0.25 + i) * 35;
            const ny = 1220 - p * 680;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: nx,
                  top: ny,
                  fontFamily: FONT,
                  fontWeight: 800,
                  fontSize: 78 + (i % 2) * 26,
                  color: i % 2 ? '#FF6B9D' : YELLOW,
                  ...outlined(10),
                  opacity: karaOn * (1 - p),
                  transform: `rotate(${Math.sin(f * 0.2 + i) * 18}deg)`,
                }}
              >
                {i % 2 ? '♪' : '♫'}
              </div>
            );
          })}

        {/* Pô holding mic */}
        <PoSprite
          tl={tl}
          mood={poMood}
          k={f}
          style={{
            left: second ? 225 : 210,
            top: second ? 835 : 950 + Math.sin(f * 0.5) * 10,
            width: second ? 640 : 660,
            height: second ? 640 : 660,
            filter: 'drop-shadow(0 16px 0 rgba(48,28,18,0.22))',
          }}
        />
        {/* Comic karaoke microphone on beat 0 & early beat 1 */}
        {karaOn > 0.05 && (
          <div style={{ position: 'absolute', left: 745, top: 1080 + Math.sin(f * 0.5) * 12, transform: `rotate(${22 + Math.sin(f * 0.6) * 8}deg)`, opacity: karaOn }}>
            <div style={{ width: 74, height: 74, borderRadius: 999, backgroundColor: '#CBD5E1', border: `6px solid ${INK}`, backgroundImage: 'repeating-linear-gradient(45deg, transparent 0 8px, rgba(48,28,18,0.25) 8px 11px)' }} />
            <div style={{ width: 28, height: 130, margin: '-6px auto 0', borderRadius: '0 0 14px 14px', backgroundColor: '#1E293B', border: `6px solid ${INK}` }} />
          </div>
        )}

        {/* THE OBJECT: giant yellow handwritten note slapped onto the door */}
        <div
          style={{
            position: 'absolute',
            left: 170,
            top: noteY,
            width: 740,
            height: 390,
            transform: `rotate(${-2.5 + Math.sin(f * 0.14) * 0.9}deg) scale(${noteScale})`,
            backgroundColor: '#FFE566',
            border: `8px solid ${INK}`,
            borderRadius: 16,
            boxShadow: '14px 18px 0 rgba(48,28,18,0.32)',
          }}
        >
          {/* Red masking tape on top */}
          <div style={{ position: 'absolute', left: 265, top: -28, width: 210, height: 52, backgroundColor: '#FF6B5A', border: `5px solid ${INK}`, transform: 'rotate(2deg)', opacity: 0.95 }} />
          {/* Two big kanji */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 58, paddingTop: 22 }}>
            {sign.map((c, i) => {
              const gp = i === 0 ? g0 : g1;
              return (
                <div key={i} style={{ textAlign: 'center', width: 280 }}>
                  <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 224, lineHeight: '248px', color: INK }}>{c}</div>
                  <div
                    style={{
                      display: 'inline-block',
                      marginTop: -4,
                      opacity: gp > 0 ? 1 : 0,
                      transform: `scale(${interpolate(gp, [0, 1], [2.2, 1])}) rotate(${i ? 4 : -4}deg)`,
                      backgroundColor: ORANGE,
                      color: '#FFFFFF',
                      border: `6px solid ${INK}`,
                      borderRadius: 16,
                      fontFamily: HAND,
                      fontWeight: 700,
                      fontSize: 66,
                      lineHeight: 1.2,
                      padding: '2px 26px',
                    }}
                  >
                    {gloss[i]}
                  </div>
                </div>
              );
            })}
          </div>
          {/* Golden sparkles when Pô thinks it means "mê hoặc" */}
          {g0 > 0.2 && !third &&
            [[-36, 40], [720, 30], [-20, 290], [710, 270]].map(([sx, sy], i) => (
              <div key={i} style={{ position: 'absolute', left: sx, top: sy, fontSize: 64, color: YELLOW, ...outlined(8), transform: `scale(${0.8 + 0.35 * Math.sin(f * 0.4 + i * 1.4)})` }}>
                ✦
              </div>
            ))}
          {/* Red brush circle on "hai chữ" */}
          {!second && t('circle') !== undefined && f >= (t('circle') as number) && (
            <svg width="740" height="360" viewBox="0 0 740 360" style={{ position: 'absolute', left: 0, top: 8 }}>
              <path d="M370 18 C110 8 20 88 26 184 C32 308 260 342 400 334 C620 322 718 240 710 156 C700 62 530 12 300 28" fill="none" stroke={RED} strokeWidth="16" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={circ} />
            </svg>
          )}
        </div>

        {/* Question marks on beat 3 */}
        {ask > 0 &&
          [[88, 690, -16, 175], [840, 670, 18, 200], [115, 950, -24, 130]].map(([qx, qy, qr, qs], i) => {
            const qp = pop(f, (t('ask') as number) + i * 4, fps, 240, 10);
            return (
              <div key={i} style={{ position: 'absolute', left: qx, top: qy, ...outlined(16), fontSize: qs, lineHeight: 1, color: YELLOW, opacity: qp > 0 ? 1 : 0, transform: `scale(${qp}) rotate(${qr + Math.sin(f * 0.3 + i) * 7}deg)` }}>
                ?
              </div>
            );
          })}
      </AbsoluteFill>

      <Headline scene={scene} f={f} fps={fps} top={182} size={156} />
      {second && exit === 0 && <Caption beat={beat} f={f} fps={fps} bottom={1580} />}
    </AbsoluteFill>
  );
};

// ───────── 2. door_langoo_scan (Body 1): Real langoo.org OCR scan -> card opens -> MÊ HOẶC rips -> PHIỀN + 110dB! ─────────
export const DoorLangooScan: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const b1 = scene.beats[0];
  const beat = beatAt(scene, f);
  const t = (name: string) => cue(scene, name);
  const scanAt = t('scan') ?? scene.from + 4;
  const ripAt = t('rip') ?? 1e6;
  const meanAt = t('mean') ?? 1e6;

  const phoneIn = pop(f, scene.from + 2, fps, 190, 14);
  const cardIn = pop(f, b1.ja?.from ?? scanAt + 20, fps, 220, 13);
  const ripped = pop(f, ripAt, fps, 240, 13);
  const meanPop = pop(f, meanAt, fps, 280, 11);
  const jaOn = !!b1.ja && f >= b1.ja.from && f < b1.ja.to;
  const dx = shake(f, [ripAt, meanAt], 15);
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });

  // Laser scan bar sweeps down over 迷惑 before the card opens
  const scanProgress = interpolate(f, [scanAt, scanAt + 24], [0, 1], CLAMP);
  const scanning = f >= scanAt && f < (b1.ja?.from ?? scanAt + 28);

  // Noise meter (dB) shoots into the red on "phiền"
  const dbPct = interpolate(meanPop, [0, 1], [0.18, 0.96]) + (meanPop > 0.5 ? 0.03 * Math.sin(f * 1.4) : 0);

  return (
    <AbsoluteFill style={{ backgroundColor: '#E5EFE9', overflow: 'hidden' }}>
      <TopBar tl={tl} hideUrl />
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dx * 0.45}px) scale(${1 + exit * 0.5})` }}>
        {/* Soft apartment hallway backdrop */}
        <AbsoluteFill style={{ background: meanPop > 0.1 ? 'linear-gradient(180deg, #FDE2E2 0%, #FFF1F0 60%, #F5D0D0 100%)' : 'linear-gradient(180deg, #DCE7F5 0%, #F3F7FC 60%, #E2EBF5 100%)' }} />

        {/* Phone showing REAL langoo.org UI (#F5F7FB dot grid, white top bar, LanGOO logo, JA pill, word card) */}
        <div
          style={{
            position: 'absolute',
            left: 118,
            top: 268,
            width: 844,
            height: 740,
            transform: `translateY(${(1 - phoneIn) * 140}px) scale(${interpolate(phoneIn, [0, 1], [0.88, 1])})`,
            backgroundColor: '#F5F7FB',
            backgroundImage: 'radial-gradient(#CBD5E1 2px, transparent 2px)',
            backgroundSize: '28px 28px',
            border: `10px solid ${INK}`,
            borderRadius: 46,
            boxShadow: `14px 16px 0 ${INK}`,
            overflow: 'hidden',
          }}
        >
          {/* Langoo.org mobile navbar */}
          <div style={{ height: 92, backgroundColor: '#FFFFFF', borderBottom: '4px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <Img src={staticFile('brand/langoo_logo.png')} style={{ width: 54, height: 54, borderRadius: 12 }} />
              <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: '#1E3A8A' }}>langoo.org</span>
            </div>
            <div style={{ backgroundColor: '#1E3A8A', color: '#FFFFFF', fontFamily: FONT, fontWeight: 700, fontSize: 28, padding: '8px 22px', borderRadius: 999 }}>
              📷 Quét ảnh · Miễn phí
            </div>
          </div>

          {/* Scan target preview -> expands into Langoo Word Detail Card */}
          <div style={{ position: 'relative', padding: '24px 32px' }}>
            {/* Word detail card matching langoo.org */}
            <div style={{ backgroundColor: '#FFFFFF', border: '4px solid #E2E8F0', borderRadius: 28, padding: '24px 30px', boxShadow: '0 8px 24px rgba(15,23,42,0.06)', position: 'relative', overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 32, color: '#64748B' }}>Chi tiết từ</span>
                  <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, color: '#DC2626', border: '3px solid #DC2626', borderRadius: 999, padding: '2px 16px' }}>JA</span>
                </div>
                <div style={{ width: 64, height: 64, borderRadius: 999, backgroundColor: jaOn ? YELLOW : '#EEF2F7', border: `4px solid ${jaOn ? INK : '#CBD5E1'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${jaOn ? 1 + 0.14 * Math.sin(f * 0.8) : 1})`, fontSize: 34 }}>
                  🔊
                </div>
              </div>

              {/* Kanji + Kana + Hán Việt */}
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 28, marginTop: 8 }}>
                <span style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 132, lineHeight: 1.08, color: '#0F172A', transform: `scale(${jaOn ? 1.03 : 1})` }}>迷惑</span>
                <div>
                  <div style={{ fontFamily: JP_SANS, fontWeight: 800, fontSize: 50, color: '#1E3A8A', opacity: cardIn > 0.1 ? 1 : 0.2 }}>めいわく</div>
                  {/* Hán Việt tag rips away when Pô says "không phải mê hoặc" */}
                  <div
                    style={{
                      display: 'inline-block',
                      marginTop: 6,
                      backgroundColor: '#FFF3E0',
                      border: `3px solid ${ORANGE}`,
                      borderRadius: 12,
                      padding: '2px 16px',
                      fontFamily: FONT,
                      fontWeight: 800,
                      fontSize: 34,
                      color: ORANGE,
                      position: 'relative',
                      transform: `translate(${ripped * 90}px, ${ripped * 130}px) rotate(${ripped * 24}deg)`,
                      opacity: Math.max(0, 1 - ripped * 0.9),
                    }}
                  >
                    「MÊ, HOẶC」
                  </div>
                </div>
              </div>

              {/* NGHĨA · VI */}
              <div style={{ marginTop: 22, borderTop: '3px solid #E2E8F0', paddingTop: 18 }}>
                <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 26, color: '#64748B', letterSpacing: 1 }}>NGHĨA · TIẾNG VIỆT</div>
                <div
                  style={{
                    marginTop: 10,
                    backgroundColor: meanPop > 0 ? RED : '#EEF2F7',
                    color: meanPop > 0 ? '#FFFFFF' : '#94A3B8',
                    borderRadius: 20,
                    border: meanPop > 0 ? `5px solid ${INK}` : '3px dashed #CBD5E1',
                    padding: '14px 26px',
                    fontFamily: FONT,
                    fontWeight: 800,
                    fontSize: meanPop > 0 ? 58 : 40,
                    lineHeight: 1.2,
                    transform: `scale(${meanPop > 0 ? interpolate(meanPop, [0, 1], [1.18, 1]) : 1})`,
                  }}
                >
                  {meanPop > 0 ? '1. PHIỀN, LÀM PHIỀN' : 'Đang quét nghĩa…'}
                </div>
              </div>

              {/* Blue OCR scan laser */}
              {scanning && (
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: `${scanProgress * 92}%`,
                    height: 10,
                    backgroundColor: '#2563EB',
                    boxShadow: '0 0 28px 10px rgba(37,99,235,0.6)',
                  }}
                />
              )}
            </div>
          </div>
        </div>

        {/* Left dB Noise Meter shooting into red on "phiền" (below phone frame so nothing overlaps) */}
        {meanPop > 0.05 && (
          <div style={{ position: 'absolute', left: 46, top: 1055, width: 84, height: 320, backgroundColor: '#1E293B', border: `6px solid ${INK}`, borderRadius: 24, padding: 10, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', transform: `scale(${meanPop})` }}>
            <div style={{ width: '100%', height: `${dbPct * 100}%`, borderRadius: 12, background: 'linear-gradient(0deg, #22C55E 0%, #FACC15 45%, #EF4444 85%)' }} />
            <div style={{ position: 'absolute', left: -16, right: -16, top: -52, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 34, color: RED, ...outlined(7) }}>110dB</div>
          </div>
        )}

        {/* Neighbor wall knock comic bubbles on right (clear of phone frame) */}
        {meanPop > 0.1 && (
          <div style={{ position: 'absolute', right: 32, top: 1045, transform: `rotate(${8 + Math.sin(f * 1.4) * 6}deg) scale(${meanPop})`, backgroundColor: YELLOW, border: `6px solid ${INK}`, borderRadius: 24, padding: '8px 20px', fontFamily: HAND, fontWeight: 700, fontSize: 44, color: RED, boxShadow: `6px 6px 0 ${INK}` }}>
            CỘC CỘC!
          </div>
        )}

        {/* Pô reacts */}
        <PoSprite
          tl={tl}
          mood={meanPop > 0.05 ? 'shock' : 'point'}
          k={f}
          style={{
            left: 255,
            top: 985 + (meanPop > 0.05 ? Math.sin(f * 1.1) * 8 : 0),
            width: 530,
            height: 530,
            filter: 'drop-shadow(0 14px 0 rgba(48,28,18,0.2))',
          }}
        />

        {/* Red BỊ CHÊ stamp */}
        {meanPop > 0.05 && (
          <div style={{ position: 'absolute', left: 146, top: 960, transform: `rotate(-8deg) scale(${interpolate(meanPop, [0, 1], [2.4, 1])})`, border: `7px solid ${RED}`, borderRadius: 20, padding: '2px 24px', backgroundColor: 'rgba(255,253,247,0.96)', fontFamily: HAND, fontWeight: 700, fontSize: 56, color: RED, boxShadow: `6px 6px 0 ${INK}` }}>
            BỊ CHÊ!
          </div>
        )}
      </AbsoluteFill>
      {exit === 0 && <Caption beat={beat} f={f} fps={fps} bottom={1580} />}
    </AbsoluteFill>
  );
};

// ───────── 3. spam_inbox (Body 2): Japanese phone inbox -> 迷惑メール tumbles into trash bin! ─────────
export const SpamInbox: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const b = scene.beats[0];
  const local = f - scene.from;
  const t = (name: string) => cue(scene, name);
  const trashAt = t('trash') ?? 1e6;

  const enter = pop(local, 2, fps, 190, 14);
  const trashPop = pop(f, trashAt, fps, 240, 12);
  const jaOn = !!b.ja && f >= b.ja.from && f < b.ja.to;
  const glyphs = [...'迷惑メール'];
  const lit = b.ja ? interpolate(f, [b.ja.from, b.ja.to - 4], [0, glyphs.length], CLAMP) : 0;
  const dx = shake(f, [trashAt], 12);
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });

  return (
    <AbsoluteFill style={{ backgroundColor: '#EAF0F6', overflow: 'hidden' }}>
      <TopBar tl={tl} />
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dx * 0.4}px) scale(${1 + exit * 0.5})` }}>
        <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(30,58,138,0.12) 2.5px, transparent 2.5px)', backgroundSize: '36px 36px' }} />

        {/* Mail app window */}
        <div
          style={{
            position: 'absolute',
            left: 86,
            top: 280,
            width: 908,
            height: 620,
            transform: `scale(${interpolate(enter, [0, 1], [0.85, 1])})`,
            backgroundColor: '#FFFFFF',
            border: `8px solid ${INK}`,
            borderRadius: 34,
            boxShadow: `12px 14px 0 ${INK}`,
            overflow: 'hidden',
          }}
        >
          {/* Red mail header */}
          <div style={{ height: 92, backgroundColor: RED, borderBottom: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 32px', color: '#FFFFFF', fontFamily: FONT, fontWeight: 800, fontSize: 40 }}>
            <span>✉ HỘP THƯ ĐIỆN THOẠI</span>
            <span style={{ backgroundColor: YELLOW, color: INK, borderRadius: 999, padding: '2px 20px', fontSize: 32, border: `4px solid ${INK}` }}>99+</span>
          </div>

          {/* Highlighted 迷惑メール row */}
          <div style={{ margin: '26px 28px 18px', backgroundColor: '#FFF1F0', border: `6px solid ${RED}`, borderRadius: 26, padding: '18px 26px', textAlign: 'center', transform: `scale(${jaOn ? 1 + 0.03 * Math.sin(f * 0.7) : 1})` }}>
            <div style={{ fontFamily: JP_SANS, fontWeight: 700, fontSize: 38, color: BLUE, letterSpacing: 4 }}>めいわくメール</div>
            <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 118, lineHeight: 1.15, whiteSpace: 'nowrap' }}>
              {glyphs.map((g, i) => (
                <span key={i} style={{ color: i < lit ? RED : INK }}>{g}</span>
              ))}
            </div>
          </div>

          {/* Spam rows that fly into the bin */}
          {['🎁 Trúng thưởng 100 triệu yên!!', '💰 Vay siêu tốc không cần...', '📢 Quảng cáo siêu giảm giá 99%'].map((txt, i) => {
            const fly = trashAt < 1e5 ? interpolate(f, [trashAt + i * 3, trashAt + 16 + i * 3], [0, 1], { ...CLAMP, easing: Easing.in(Easing.quad) }) : 0;
            return (
              <div
                key={i}
                style={{
                  margin: '10px 28px',
                  padding: '10px 22px',
                  backgroundColor: '#F8FAFC',
                  border: '4px solid #CBD5E1',
                  borderRadius: 16,
                  fontFamily: FONT,
                  fontWeight: 700,
                  fontSize: 34,
                  color: '#475569',
                  transform: `translate(${fly * 220}px, ${fly * 360}px) rotate(${fly * (i % 2 ? 32 : -26)}deg) scale(${1 - fly * 0.55})`,
                  opacity: 1 - fly * 0.9,
                }}
              >
                {txt}
              </div>
            );
          })}
        </div>

        {/* Big THƯ RÁC pill centered cleanly inside mail area once spam rows clear */}
        {trashPop > 0.02 && (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 735, textAlign: 'center', transform: `scale(${interpolate(trashPop, [0, 1], [0.4, 1])}) rotate(-2deg)`, zIndex: 10 }}>
            <div style={{ display: 'inline-block', backgroundColor: RED, color: '#FFFFFF', border: `6px solid ${INK}`, borderRadius: 24, padding: '8px 40px', fontFamily: FONT, fontWeight: 800, fontSize: 68, boxShadow: `8px 8px 0 ${INK}`, whiteSpace: 'nowrap' }}>
              = THƯ RÁC
            </div>
          </div>
        )}

        {/* Trash bin on right (clear of badge) */}
        <div style={{ position: 'absolute', left: 660, top: 1125, width: 240, height: 260 }}>
          {/* Lid flips open on trash cue */}
          <div style={{ width: 276, height: 42, marginLeft: -13, backgroundColor: '#64748B', border: `6px solid ${INK}`, borderRadius: 14, transformOrigin: '100% 100%', transform: `rotate(${trashPop * 42}deg) translateY(${-trashPop * 26}px)` }} />
          <div style={{ width: 230, height: 230, margin: '4px auto 0', backgroundColor: '#94A3B8', border: `6px solid ${INK}`, borderRadius: '8px 8px 28px 28px', display: 'flex', justifyContent: 'space-around', alignItems: 'center', padding: '0 24px', boxSizing: 'border-box' }}>
            {[0, 1, 2].map((k) => <div key={k} style={{ width: 16, height: 150, borderRadius: 8, backgroundColor: '#475569' }} />)}
          </div>
        </div>

        {/* Deadpan Pô on left */}
        <PoSprite
          tl={tl}
          mood={trashPop > 0.1 ? 'stare' : 'think'}
          k={f}
          style={{ left: 95, top: 930, width: 570, height: 570, filter: 'drop-shadow(0 14px 0 rgba(48,28,18,0.2))' }}
        />
      </AbsoluteFill>
      {exit === 0 && <Caption beat={b} f={f} fps={fps} bottom={1580} />}
    </AbsoluteFill>
  );
};

// ───────── 4. apology_door (Body 3): Peaceful hallway + unplugged mic + neat apology note ─────────
export const ApologyDoor: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const b = scene.beats[0];
  const local = f - scene.from;
  const t = (name: string) => cue(scene, name);
  const meanAt = t('meaning') ?? 1e6;

  const sheetIn = pop(local, 2, fps, 190, 14);
  const meanPop = pop(f, meanAt, fps, 240, 12);
  const jaOn = !!b.ja && f >= b.ja.from && f < b.ja.to;
  const text = 'ご迷惑をおかけしました。';
  const glyphs = [...text];
  const lit = b.ja ? interpolate(f, [b.ja.from, b.ja.to - 4], [0, glyphs.length], CLAMP) : 0;
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });

  return (
    <AbsoluteFill style={{ backgroundColor: '#E3F2E8', overflow: 'hidden' }}>
      <TopBar tl={tl} />
      <AbsoluteFill style={{ transform: `scale(${1 + exit * 0.45})` }}>
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, #D2EBDC 0%, #EFF8F2 65%, #D9E8DE 100%)' }} />

        {/* Quiet door background */}
        <div style={{ position: 'absolute', left: 115, top: 245, width: 850, height: 1500, backgroundColor: '#5B7C8A', border: `9px solid ${INK}`, borderRadius: '26px 26px 0 0' }} />

        {/* Neat white apology sheet taped onto the door */}
        <div
          style={{
            position: 'absolute',
            left: 88,
            top: 300,
            width: 904,
            transform: `scale(${interpolate(sheetIn, [0, 1], [0.82, 1])}) rotate(-1deg)`,
            backgroundColor: PAPER,
            border: `8px solid ${INK}`,
            borderRadius: 28,
            boxShadow: `12px 14px 0 rgba(48,28,18,0.28)`,
            padding: '28px 26px 32px',
            textAlign: 'center',
          }}
        >
          {/* Green tape strip */}
          <div style={{ position: 'absolute', left: 342, top: -24, width: 220, height: 46, backgroundColor: '#86EFAC', border: `4px solid ${INK}`, transform: 'rotate(1.5deg)' }} />
          <div style={{ display: 'inline-block', backgroundColor: '#DCFCE7', color: GREEN, border: `3px solid ${GREEN}`, borderRadius: 999, padding: '4px 24px', fontFamily: FONT, fontWeight: 800, fontSize: 34, marginBottom: 12 }}>
            CÂU XIN LỖI DÙNG NGAY
          </div>
          <div style={{ fontFamily: JP_SANS, fontWeight: 700, fontSize: 38, color: BLUE, letterSpacing: 2 }}>
            ごめいわくをおかけしました
          </div>
          <div style={{ fontFamily: JP_SERIF, fontWeight: 900, fontSize: 72, lineHeight: 1.3, whiteSpace: 'nowrap', marginTop: 4, transform: `scale(${jaOn ? 1.025 : 1})` }}>
            {glyphs.map((g, i) => (
              <span key={i} style={{ color: i < lit ? ORANGE : INK }}>{g}</span>
            ))}
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 600, fontStyle: 'italic', fontSize: 36, color: '#64748B', marginTop: 4 }}>
            Go-meiwaku o okake shimashita.
          </div>
        </div>

        {/* Green meaning ribbon */}
        {meanPop > 0.02 && (
          <div style={{ position: 'absolute', left: 100, right: 100, top: 745, textAlign: 'center', transform: `scale(${interpolate(meanPop, [0, 1], [0.5, 1])})` }}>
            <div style={{ display: 'inline-block', backgroundColor: GREEN, color: '#FFFFFF', border: `6px solid ${INK}`, borderRadius: 28, padding: '10px 44px', fontFamily: FONT, fontWeight: 800, fontSize: 58, boxShadow: `8px 8px 0 ${INK}` }}>
              Xin lỗi đã làm phiền
            </div>
          </div>
        )}

        {/* Unplugged quiet mic lying on bottom-left */}
        <div style={{ position: 'absolute', left: 95, top: 1215, transform: 'rotate(-68deg)', opacity: 0.9 }}>
          <div style={{ width: 64, height: 64, borderRadius: 999, backgroundColor: '#CBD5E1', border: `5px solid ${INK}` }} />
          <div style={{ width: 24, height: 110, margin: '-4px auto 0', backgroundColor: '#334155', border: `5px solid ${INK}`, borderRadius: '0 0 12px 12px' }} />
        </div>
        <div style={{ position: 'absolute', left: 82, top: 1130, backgroundColor: PAPER, border: `4px solid ${INK}`, borderRadius: 999, padding: '2px 18px', fontFamily: FONT, fontWeight: 800, fontSize: 30, color: '#64748B' }}>
          🔇 Tắt mic
        </div>

        {/* Pô polite & happy */}
        <PoSprite
          tl={tl}
          mood={meanPop > 0.1 ? 'eureka' : 'wave'}
          k={f}
          style={{ left: 260, top: 905, width: 610, height: 610, filter: 'drop-shadow(0 14px 0 rgba(48,28,18,0.2))' }}
        />
      </AbsoluteFill>
      {exit === 0 && <Caption beat={b} f={f} fps={fps} bottom={1580} />}
    </AbsoluteFill>
  );
};
