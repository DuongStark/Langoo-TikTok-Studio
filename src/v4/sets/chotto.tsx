import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from 'remotion';
import { CLAMP, EXIT, Caption, Headline, PoSprite, SetProps, TopBar, beatAt, cue, outlined, shake } from '../kit';
import { BLUE, FONT, GREEN, HAND, INK, JP_SANS, JP_SERIF, ORANGE, PAPER, RED, YELLOW, pop } from '../ui';

// ───────── 1. chat_wait (Hook): Live Japanese chat UI + bouncing "..." + fast-forwarding clock ─────────
export const ChatWait: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const { bubble } = scene.props as { bubble: string[] };
  const [b1, b2, b3] = scene.beats;
  const local = f - scene.from;
  const t = (name: string) => cue(scene, name);
  const second = f >= b2.from;
  const third = f >= b3.from;
  const beat = beatAt(scene, f);

  const punch = interpolate(local, [0, 10], [1.1, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });
  const dx = shake(f, [scene.from + 2, t('hit'), t('clock')], 15);
  const bubblePop = pop(f, scene.from + 2, fps, 260, 11);
  const hitBurst = pop(f, t('hit'), fps, 280, 12);

  // Night falls while Pô waits from 18:00 to 23:00 on beat 2
  const waitT = second ? interpolate(f, [b2.from, b2.to - 6], [0, 1], CLAMP) : 0;
  const hour = Math.min(23, 18 + Math.floor(waitT * 5.2));
  const minuteHand = waitT * 360 * 5;
  const hourHand = 180 + waitT * 150;
  const clockPop = pop(f, t('clock'), fps, 220, 12);

  // Japanese highlight inside friend's reply bubble
  const jaOn = !!b1.ja && f >= b1.ja.from && f < b1.ja.to;
  const glyphs = [...bubble.join('')];
  const lit = b1.ja ? interpolate(f, [b1.ja.from, b1.ja.to - 4], [0, glyphs.length], CLAMP) : 0;

  // Textbook page corner slides in on beat 3
  const bookIn = pop(f, b3.from + 2, fps, 190, 13);
  const askPop = pop(f, t('ask'), fps, 240, 11);
  const poMood = third ? 'think' : second ? 'stare' : 'shock';

  let gi = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: '#CFE5FF', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dx * 0.4}px) scale(${punch * (1 + exit * 1.1)})`, transformOrigin: '50% 45%' }}>
        {/* Chat sky shifts from bright day to waiting night, with animated chat-wallpaper pattern */}
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, #B8DAFF 0%, #E0EFFF 65%, #CEE3FA 100%)' }} />
        <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(28,58,140,0.16) 4px, transparent 4px)', backgroundSize: '46px 46px', backgroundPosition: `${(f * 1.8) % 46}px ${(f * 1.2) % 46}px` }} />
        {!second &&
          [0, 1, 2, 3, 4, 5].map((i) => {
            const p = ((f * 2.4 + i * 24) % 100) / 100;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: 70 + i * 175 + Math.sin(f * 0.25 + i) * 24,
                  top: 1620 - p * 1450,
                  fontSize: 56 + (i % 2) * 18,
                  opacity: 0.32 * (1 - Math.abs(p - 0.5) * 1.8),
                  transform: `rotate(${Math.sin(f * 0.2 + i) * 16}deg)`,
                }}
              >
                {i % 2 ? '💬' : '🍜'}
              </div>
            );
          })}
        {second && (
          <AbsoluteFill style={{ background: 'linear-gradient(180deg, #1E254D 0%, #3E3B75 58%, #22284A 100%)', opacity: waitT * 0.88 }} />
        )}

        {/* Chat App Container */}
        <div
          style={{
            position: 'absolute',
            left: 56,
            right: 56,
            top: second ? 225 : 445,
            height: second ? 745 : 640,
            backgroundColor: second && waitT > 0.45 ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.48)',
            border: `7px solid ${INK}`,
            borderRadius: 40,
            overflow: 'hidden',
            boxShadow: '12px 14px 0 rgba(48,28,18,0.22)',
          }}
        >
          {/* App header */}
          <div style={{ height: 86, backgroundColor: '#FFFFFF', borderBottom: `5px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 52, height: 52, borderRadius: 999, backgroundColor: '#FFE4B5', border: `4px solid ${INK}`, textAlign: 'center', lineHeight: '44px', fontSize: 30 }}>🧑🏻</div>
              <div>
                <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: INK, lineHeight: 1.05 }}>Bạn cùng phòng 🇯🇵</div>
                <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 22, color: GREEN }}>● Đang hoạt động</div>
              </div>
            </div>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 32, color: '#64748B' }}>{String(hour).padStart(2, '0')}:00</div>
          </div>

          {/* Pô's green outgoing bubble */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '24px 28px 12px' }}>
            <div style={{ backgroundColor: '#8DE569', border: `5px solid ${INK}`, borderRadius: '30px 30px 8px 30px', padding: '14px 28px', fontFamily: FONT, fontWeight: 800, fontSize: 42, color: INK, boxShadow: `5px 6px 0 ${INK}` }}>
              🍜 Mai đi ăn ramen nha?
            </div>
          </div>

          {/* Friend's white incoming reply bubble — THE TROUBLEMAKER */}
          <div style={{ display: 'flex', justifyContent: 'flex-start', padding: '14px 28px', alignItems: 'flex-end', gap: 14 }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: `7px solid ${INK}`,
                borderRadius: '34px 34px 34px 8px',
                padding: '20px 34px',
                boxShadow: `8px 9px 0 ${INK}`,
                transform: `scale(${interpolate(bubblePop, [0, 1], [0.9, 1]) * (jaOn ? 1 + 0.03 * Math.sin(f * 0.8) : 1 + 0.015 * Math.sin(f * 0.5))}) rotate(${third ? Math.sin(f * 0.4) * 1.4 : hitBurst > 0 && !second ? Math.sin(f * 0.8) * 1.6 : 0}deg)`,
              }}
            >
              <div style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 82, lineHeight: 1.15, whiteSpace: 'nowrap' }}>
                {bubble.map((part, pi) => (
                  <span key={pi}>
                    {[...part].map((g, k) => {
                      const on = gi++ < lit;
                      const isDot = g === '…';
                      return (
                        <span
                          key={k}
                          style={{
                            color: on ? RED : INK,
                            display: 'inline-block',
                            transform: isDot ? `translateY(${Math.sin(f * 0.55) * 9}px)` : undefined,
                          }}
                        >
                          {g}
                        </span>
                      );
                    })}
                  </span>
                ))}
              </div>
              {/* Animated typing dots bar */}
              <div style={{ display: 'flex', gap: 10, marginTop: 8, alignItems: 'center' }}>
                {[0, 1, 2].map((d) => (
                  <div key={d} style={{ width: 16, height: 16, borderRadius: 999, backgroundColor: ORANGE, transform: `translateY(${Math.sin(f * 0.45 - d * 1.1) * 6}px)` }} />
                ))}
                <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 28, color: '#64748B', marginLeft: 8 }}>
                  {second ? `Đã chờ ${Math.max(1, hour - 18)} tiếng…` : 'bỏ lửng…'}
                </span>
              </div>
            </div>
          </div>

          {/* Waiting badge on beat 2 — left-aligned so it stays clear of the right-side clock */}
          {second && !third && (
            <div style={{ display: 'flex', justifyContent: 'flex-start', padding: '12px 28px' }}>
              <div style={{ backgroundColor: YELLOW, border: `5px solid ${INK}`, borderRadius: 24, padding: '8px 24px', fontFamily: HAND, fontWeight: 700, fontSize: 40, color: INK, transform: `rotate(-2deg)` }}>
                🍜 Đợi một chút… ({hour}:00!)
              </div>
            </div>
          )}
        </div>

        {/* Fast-forwarding clock on beat 2 */}
        {clockPop > 0.02 && !third && (
          <div style={{ position: 'absolute', right: 44, top: 695, width: 220, height: 220, transform: `scale(${clockPop}) rotate(${Math.sin(f * 0.8) * 4}deg)` }}>
            <svg width="220" height="220" viewBox="0 0 220 220">
              <circle cx="110" cy="110" r="98" fill={PAPER} stroke={INK} strokeWidth="10" />
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
                <line key={i} x1="110" y1="24" x2="110" y2="38" stroke={INK} strokeWidth="6" strokeLinecap="round" transform={`rotate(${i * 30} 110 110)`} />
              ))}
              <line x1="110" y1="110" x2="110" y2="54" stroke={INK} strokeWidth="10" strokeLinecap="round" transform={`rotate(${hourHand} 110 110)`} />
              <line x1="110" y1="110" x2="110" y2="36" stroke={RED} strokeWidth="7" strokeLinecap="round" transform={`rotate(${minuteHand} 110 110)`} />
              <circle cx="110" cy="110" r="10" fill={RED} />
            </svg>
          </div>
        )}

        {/* Textbook page sliding in on beat 3 */}
        {third && (
          <div
            style={{
              position: 'absolute',
              left: 72,
              top: 720,
              width: 580,
              transform: `translateX(${(1 - bookIn) * -420}px) rotate(-4deg)`,
              backgroundColor: '#FFFBEB',
              border: `7px solid ${INK}`,
              borderRadius: 24,
              padding: '14px 28px',
              boxShadow: `10px 10px 0 ${INK}`,
            }}
          >
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: BLUE }}>📖 TRONG SÁCH GHI</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 20 }}>
              <span style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 64, color: INK }}>ちょっと</span>
              <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 48, color: ORANGE }}>= một chút</span>
            </div>
          </div>
        )}

        {/* Question marks on beat 3 */}
        {askPop > 0.02 &&
          [[760, 740, 14, 185], [860, 910, -14, 130]].map(([qx, qy, qr, qs], i) => (
            <div key={i} style={{ position: 'absolute', left: qx, top: qy, ...outlined(16), fontSize: qs, color: YELLOW, transform: `scale(${askPop}) rotate(${qr + Math.sin(f * 0.35 + i) * 6}deg)` }}>
              ?
            </div>
          ))}

        {/* Pô peeking in */}
        <PoSprite
          tl={tl}
          mood={poMood}
          k={f}
          style={{
            left: second ? 220 : 250,
            top: second ? 885 : 960 + Math.sin(f * 0.35) * 8,
            width: second ? 620 : 660,
            height: second ? 620 : 660,
            filter: 'drop-shadow(0 16px 0 rgba(48,28,18,0.22))',
          }}
        />
      </AbsoluteFill>

      <Headline scene={scene} f={f} fps={fps} top={176} size={156} />
      {second && exit === 0 && <Caption beat={beat} f={f} fps={fps} bottom={1580} />}
    </AbsoluteFill>
  );
};

// ───────── 2. chat_flip (Body 1): Textbook meaning crossed out -> "..." stretches -> 3D flip to KHÔNG ĐI ĐÂU! ─────────
export const ChatFlip: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const b1 = scene.beats[0];
  const beat = beatAt(scene, f);
  const local = f - scene.from;
  const t = (name: string) => cue(scene, name);
  const stretchAt = t('stretch') ?? 1e6;
  const flipAt = t('flip') ?? 1e6;

  const enter = pop(local, 2, fps, 190, 14);
  const stretch = interpolate(f, [stretchAt, stretchAt + 14], [0, 1], CLAMP);
  const flipProgress = interpolate(f, [flipAt, flipAt + 12], [0, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const flipped = flipProgress >= 0.5;
  const stampPop = pop(f, flipAt + 4, fps, 300, 11);
  const jaOn = !!b1.ja && f >= b1.ja.from && f < b1.ja.to;
  const dx = shake(f, [flipAt], 16);
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });

  return (
    <AbsoluteFill style={{ backgroundColor: flipped ? '#FFE7E4' : '#FFF7E6', overflow: 'hidden' }}>
      <TopBar tl={tl} />
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dx * 0.4}px) scale(${1 + exit * 0.5})` }}>
        <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(130,74,48,0.13) 2.5px, transparent 2.5px)', backgroundSize: '34px 34px' }} />

        {/* Textbook card at top — gets crossed out when real meaning flips */}
        <div
          style={{
            position: 'absolute',
            left: 88,
            top: 270,
            width: 904,
            transform: `scale(${interpolate(enter, [0, 1], [0.86, 1])}) rotate(-0.8deg)`,
            backgroundColor: '#FFFDF7',
            border: `7px solid ${INK}`,
            borderRadius: 32,
            boxShadow: `10px 12px 0 ${INK}`,
            overflow: 'hidden',
          }}
        >
          <div style={{ height: 70, backgroundColor: '#FEF3C7', borderBottom: `5px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px' }}>
            <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: BLUE }}>📖 SÁCH GIÁO KHOA DẠY</span>
            <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, color: ORANGE }}>chotto</span>
          </div>
          <div style={{ padding: '14px 34px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 28 }}>
              <span style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 82, color: INK, lineHeight: 1.1, transform: `scale(${jaOn ? 1.05 : 1})` }}>ちょっと</span>
              <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 52, color: '#64748B', position: 'relative', display: 'inline-block' }}>
                = một chút
                {flipped && <div style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 10, backgroundColor: RED, borderRadius: 5, transform: 'rotate(-4deg)' }} />}
              </span>
            </div>
            <div style={{ width: 68, height: 68, borderRadius: 999, backgroundColor: jaOn ? YELLOW : '#EEF2F7', border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, transform: `scale(${jaOn ? 1 + 0.14 * Math.sin(f * 0.8) : 1})` }}>
              🔊
            </div>
          </div>
        </div>

        {/* Center 3D flipping chat bubble: 明日はちょっと…… -> = KHÔNG ĐI ĐÂU! */}
        <div
          style={{
            position: 'absolute',
            left: 88,
            top: 605,
            width: 904,
            height: 290,
            perspective: 1200,
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 36,
              border: `8px solid ${INK}`,
              boxShadow: `12px 14px 0 ${INK}`,
              backgroundColor: flipped ? RED : '#FFFFFF',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `rotateY(${flipped ? (1 - flipProgress) * 180 : flipProgress * 180}deg) scale(${flipped ? interpolate(stampPop, [0, 1], [1.12, 1]) : 1})`,
            }}
          >
            {!flipped ? (
              <>
                <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: BLUE }}>KHI ĐƯỢC RỦ MÀ NÓI BỎ LỬNG</div>
                <div style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 82, color: INK, letterSpacing: stretch * 14, whiteSpace: 'nowrap' }}>
                  ちょっと{stretch > 0.2 ? '………' : '…'}
                </div>
              </>
            ) : (
              <>
                <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 38, color: '#FFE4E6' }}>NGHĨA THẬT LÀ</div>
                <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 94, lineHeight: 1.15, color: '#FFFFFF', ...outlined(10) }}>
                  = KHÔNG ĐI ĐÂU!
                </div>
              </>
            )}
          </div>
        </div>

        {/* Red stamp */}
        {stampPop > 0.05 && (
          <div style={{ position: 'absolute', left: 74, top: 882, transform: `rotate(-9deg) scale(${interpolate(stampPop, [0, 1], [2.4, 1])})`, border: `8px solid ${RED}`, borderRadius: 20, padding: '4px 28px', backgroundColor: 'rgba(255,253,247,0.96)', fontFamily: HAND, fontWeight: 700, fontSize: 60, color: RED, boxShadow: `7px 7px 0 ${INK}`, zIndex: 5 }}>
            BỊ TỪ CHỐI!
          </div>
        )}

        {/* Pô shocked */}
        <PoSprite
          tl={tl}
          mood={flipped ? 'shock' : 'point'}
          k={f}
          style={{ left: 260, top: 910, width: 600, height: 600, filter: 'drop-shadow(0 14px 0 rgba(48,28,18,0.2))' }}
        />
      </AbsoluteFill>
      {exit === 0 && <Caption beat={beat} f={f} fps={fps} bottom={1580} />}
    </AbsoluteFill>
  );
};

// ───────── 3. chat_dodge (Body 2): Running invite -> live keyboard typing 今日はちょっと… -> cozy sleep! ─────────
export const ChatDodge: React.FC<SetProps> = ({ tl, scene, f, fps }) => {
  const [b1, b2, b3] = scene.beats;
  const local = f - scene.from;
  const beat = beatAt(scene, f);
  const t = (name: string) => cue(scene, name);
  const inviteAt = t('invite') ?? scene.from + 4;
  const typeAt = b1.ja?.from ?? t('type') ?? scene.from + 60;
  const sendAt = b1.ja ? b1.ja.to - 4 : typeAt + 36;
  const meanAt = t('mean') ?? b2.from + 20;
  const stampAt = t('stamp') ?? b3.from + 20;

  const second = f >= b2.from;
  const third = f >= b3.from;
  const invitePop = pop(f, inviteAt, fps, 240, 12);
  const sentPop = pop(f, sendAt, fps, 260, 12);
  const meanPop = pop(f, meanAt, fps, 240, 12);
  const stampPop = pop(f, stampAt, fps, 300, 11);
  const nightMode = third ? interpolate(f, [b3.from, b3.from + 14], [0, 1], CLAMP) : 0;
  const exit = interpolate(f, [scene.to - EXIT, scene.to], [0, 1], { ...CLAMP, easing: Easing.in(Easing.cubic) });

  const replyText = '今日はちょっと…';
  const typedCount = Math.floor(interpolate(f, [typeAt, sendAt], [0, [...replyText].length], CLAMP));
  const typedStr = [...replyText].slice(0, typedCount).join('');
  const poMood = third ? 'sleepy' : second ? 'cheer' : 'eureka';

  return (
    <AbsoluteFill style={{ backgroundColor: '#DCF3EA', overflow: 'hidden' }}>
      <TopBar tl={tl} />
      <AbsoluteFill style={{ transform: `scale(${1 + exit * 0.5})` }}>
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, #C7ECDC 0%, #E9F8F1 65%, #D5F0E3 100%)' }} />
        {nightMode > 0 && (
          <AbsoluteFill style={{ background: 'linear-gradient(180deg, #161E3D 0%, #242E59 65%, #161E3D 100%)', opacity: nightMode * 0.92 }} />
        )}

        {/* Chat window */}
        <div
          style={{
            position: 'absolute',
            left: 56,
            right: 56,
            top: 266,
            height: 660,
            backgroundColor: nightMode > 0.4 ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.62)',
            border: `7px solid ${INK}`,
            borderRadius: 36,
            overflow: 'hidden',
            boxShadow: '10px 12px 0 rgba(48,28,18,0.2)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ padding: '22px 26px 0' }}>
            {/* Incoming running invite */}
            <div style={{ display: 'flex', justifyContent: 'flex-start', opacity: invitePop > 0 ? 1 : 0, transform: `translateX(${(1 - invitePop) * -120}px)` }}>
              <div style={{ backgroundColor: '#FFFFFF', border: `5px solid ${INK}`, borderRadius: '28px 28px 28px 6px', padding: '14px 26px', fontFamily: FONT, fontWeight: 800, fontSize: 40, color: INK, boxShadow: `6px 6px 0 ${INK}` }}>
                🏃 Sáng nay đi chạy bộ không Pô?
              </div>
            </div>

            {/* Typing preview bubble while Pô is composing before hitting Send */}
            {!second && sentPop <= 0.02 && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 28 }}>
                <div style={{ backgroundColor: '#DCFCE7', border: `4px dashed ${GREEN}`, borderRadius: '26px 26px 6px 26px', padding: '12px 28px', fontFamily: FONT, fontWeight: 800, fontSize: 36, color: GREEN, display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span>Pô đang nhắn chiêu né</span>
                  {[0, 1, 2].map((d) => (
                    <span key={d} style={{ display: 'inline-block', width: 12, height: 12, borderRadius: 999, backgroundColor: GREEN, transform: `translateY(${Math.sin(f * 0.5 - d) * 5}px)` }} />
                  ))}
                </div>
              </div>
            )}

            {/* Pô's sent reply bubble */}
            {sentPop > 0.02 && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', marginTop: 22, transform: `translateY(${(1 - sentPop) * 140}px) scale(${interpolate(sentPop, [0, 1], [0.7, 1])})` }}>
                <div style={{ backgroundColor: '#8DE569', border: `6px solid ${INK}`, borderRadius: '32px 32px 6px 32px', padding: '16px 32px', boxShadow: `7px 8px 0 ${INK}`, textAlign: 'right' }}>
                  <div style={{ fontFamily: JP_SANS, fontWeight: 700, fontSize: 34, color: BLUE }}>きょうは、ちょっと…</div>
                  <div style={{ fontFamily: JP_SANS, fontWeight: 900, fontSize: 78, color: INK, lineHeight: 1.15 }}>今日はちょっと…</div>
                </div>
                {third && (
                  <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 28, color: '#93C5FD', marginTop: 6, marginRight: 8 }}>Đã xem ✓✓</div>
                )}
              </div>
            )}

            {/* Breakdown pills on beat 2 */}
            {second && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: 18, marginTop: 24 }}>
                <div style={{ backgroundColor: PAPER, border: `5px solid ${INK}`, borderRadius: 20, padding: '8px 24px', fontFamily: FONT, fontWeight: 800, fontSize: 38, color: INK }}>
                  <span style={{ fontFamily: JP_SANS, color: BLUE }}>今日は</span> = hôm nay thì
                </div>
                <div style={{ backgroundColor: PAPER, border: `5px solid ${INK}`, borderRadius: 20, padding: '8px 24px', fontFamily: FONT, fontWeight: 800, fontSize: 38, color: ORANGE }}>
                  <span style={{ fontFamily: JP_SANS }}>ちょっと…</span> = hơi<span style={{ opacity: 0.45 }}>…</span>
                </div>
              </div>
            )}

            {/* Clear Vietnamese meaning pill */}
            {meanPop > 0.02 && (
              <div style={{ textAlign: 'center', marginTop: 18, transform: `scale(${interpolate(meanPop, [0, 1], [0.5, 1])})` }}>
                <div style={{ display: 'inline-block', backgroundColor: GREEN, color: '#FFFFFF', border: `6px solid ${INK}`, borderRadius: 24, padding: '8px 36px', fontFamily: FONT, fontWeight: 800, fontSize: 50, boxShadow: `7px 7px 0 ${INK}` }}>
                  Hôm nay thì hơi kẹt rồi
                </div>
              </div>
            )}
          </div>

          {/* Live message typing bar at bottom of chat window (visible while typing) */}
          {!second && (
            <div style={{ height: 108, backgroundColor: '#FFFFFF', borderTop: `5px solid ${INK}`, display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px' }}>
              <div style={{ flex: 1, height: 72, borderRadius: 999, backgroundColor: '#F1F5F9', border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', padding: '0 26px', fontFamily: JP_SANS, fontWeight: 800, fontSize: 44, color: INK }}>
                {sentPop > 0.2 ? <span style={{ color: '#94A3B8', fontFamily: FONT, fontSize: 34 }}>Nhập tin nhắn…</span> : (
                  <>
                    {typedStr}
                    <span style={{ opacity: f % 12 < 6 ? 1 : 0, color: BLUE }}>|</span>
                  </>
                )}
              </div>
              <div style={{ width: 126, height: 72, borderRadius: 999, backgroundColor: sentPop > 0.05 ? GREEN : BLUE, border: `4px solid ${INK}`, color: '#FFFFFF', fontFamily: FONT, fontWeight: 800, fontSize: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${sentPop > 0 && sentPop < 0.7 ? 0.9 : 1})` }}>
                GỬI ▶
              </div>
            </div>
          )}
        </div>

        {/* Floating Z z z when sleeping */}
        {third &&
          [0, 1, 2].map((i) => {
            const p = ((f * 1.4 + i * 28) % 90) / 90;
            return (
              <div key={i} style={{ position: 'absolute', left: 680 + i * 52, top: 1080 - p * 180, ...outlined(10), fontSize: 54 + i * 16, color: YELLOW, opacity: (1 - p) * nightMode }}>
                Z
              </div>
            );
          })}

        {/* Green KHỎI CHẠY stamp */}
        {stampPop > 0.05 && (
          <div style={{ position: 'absolute', left: 74, top: 960, transform: `rotate(-8deg) scale(${interpolate(stampPop, [0, 1], [2.4, 1])})`, border: `8px solid ${GREEN}`, borderRadius: 22, padding: '4px 28px', backgroundColor: 'rgba(255,253,247,0.96)', fontFamily: HAND, fontWeight: 700, fontSize: 60, color: GREEN, boxShadow: `7px 7px 0 ${INK}`, zIndex: 5 }}>
            KHỎI CHẠY!
          </div>
        )}

        {/* Pô */}
        <PoSprite
          tl={tl}
          mood={poMood}
          k={f}
          style={{ left: 255, top: 925, width: 590, height: 590, filter: 'drop-shadow(0 14px 0 rgba(48,28,18,0.22))' }}
        />
      </AbsoluteFill>
      {exit === 0 && <Caption beat={beat} f={f} fps={fps} bottom={1580} />}
    </AbsoluteFill>
  );
};
