// Registry of full-bleed sets (stage "hook", at the opening or anywhere in the episode).
// A set is drawn for ONE story: add src/v4/sets/<name>.tsx and register it here. Shared pieces live in kit.tsx.
import React from 'react';
import { SetProps } from './kit';
import { Izakaya } from './sets/izakaya';
import { Station } from './sets/station';
import { ApologyDoor, DoorLangooScan, DoorNote, SpamInbox } from './sets/meiwaku';
import { ChatDodge, ChatFlip, ChatWait } from './sets/chotto';
import { BellyXray, DessertCard, XraySplit } from './sets/betsubara';
import { BillFlip, BrushScroll, IntercomVip } from './sets/ooya';
import { HvChallenge, HvRain, HvSecret, HvStreet, HvTrap } from './sets/hanviet';
import { CrushBlock, LangooAudioLab, LetterDrop } from './sets/pretty_petty';
import { DangoQuiz, DangoScore, SalonMixup } from './sets/dango';
import {
  FmBlanket,
  FmCounter,
  FmEmpty,
  FmFlashback,
  FmHide,
  FmHook,
  FmKnock,
  FmPayoff,
  FmTrap,
} from './sets/future_msg';

import { SETS as sy01 } from './sets/sy01_otoshi';
import { SETS as sy02 } from './sets/sy02_anzan';
import { SETS as sy03 } from './sets/sy03_hangaku';
import { SETS as sy04 } from './sets/sy04_zeikomi';
import { SETS as sy05 } from './sets/sy05_gaman';
import { SETS as sy06 } from './sets/sy06_ogori';
import { SETS as d06 } from './sets/d06_kekkou';
import { SETS as d30 } from './sets/d30_naruhodo';
import { SETS as d32 } from './sets/d32_bimyou';
import { SETS as d34 } from './sets/d34_sayonara';
import { SETS as tn01 } from './sets/tn01_konbini';
import { SETS as sn01 } from './sets/sn01_boncau';
import { SETS as sn02 } from './sets/sn02_capsule';
import { SETS as vnjp01 } from './sets/vnjp01_warikan';
import { SETS as vnjp02 } from './sets/vnjp02_gio_cao_su';
import { SETS as stjp01 } from './sets/stjp01_taudien';
import { SETS as stjp02 } from './sets/stjp02_tat_thung';
import { SETS as hn06 } from './sets/hn06_kanji_mieng';
import { SETS as hn07 } from './sets/hn07_xin_loi_5_cap';
import { SETS as hn03 } from './sets/hn03_kanji_moc';
import { SETS as hn04 } from './sets/hn04_cap_chu_cua';
import { SETS as hn05 } from './sets/hn05_lech_1_phach';
import { SETS as hn02 } from './sets/hn02_nghe_that';
import { SETS as hn01 } from './sets/hn01_ngon_5_cap';
import { SETS as jl01 } from './sets/jl01_lamp';
import { SETS as ph01 } from './sets/ph01_noh';
import { SETS as da01 } from './sets/da01_prism';
import { SETS as ph07 } from './sets/ph07_post';
import { SETS as ng02 } from './sets/ng02_accordion';
import { SETS as ph08 } from './sets/ph08_shogi';
import { SETS as bo01 } from './sets/bo01_rain';
import { SETS as ph05 } from './sets/ph05_kotatsu';
import { SETS as jl03 } from './sets/jl03_door';
import { SETS as ph04 } from './sets/ph04_globe';
import { SETS as ngs } from './sets/ng_series';
import { SETS as dap } from './sets/da_prism';
import { SETS as ph02 } from './sets/ph02_keyboard';
import { SETS as ph10 } from './sets/ph10_hourglass';
import { SETS as bo05 } from './sets/bo05_pulse';
import { SETS as ph03 } from './sets/ph03_observatory';
import { SETS as ph06 } from './sets/ph06_kyoto';
import { SETS as jl05 } from './sets/jl05_gift';
import { SETS as ph09 } from './sets/ph09_concert';
import { SETS as luToeic } from './sets/lu_toeic';

const SETS: Record<string, React.FC<SetProps>> = {
  station: Station,
  izakaya: Izakaya,
  door_note: DoorNote,
  door_langoo_scan: DoorLangooScan,
  spam_inbox: SpamInbox,
  apology_door: ApologyDoor,
  chat_wait: ChatWait,
  chat_flip: ChatFlip,
  chat_dodge: ChatDodge,
  belly_xray: BellyXray,
  xray_split: XraySplit,
  dessert_card: DessertCard,
  intercom_vip: IntercomVip,
  bill_flip: BillFlip,
  brush_scroll: BrushScroll,
  crush_block: CrushBlock,
  letter_drop: LetterDrop,
  langoo_audio_lab: LangooAudioLab,
  fm_hook: FmHook,
  fm_knock: FmKnock,
  fm_trap: FmTrap,
  fm_hide: FmHide,
  fm_blanket: FmBlanket,
  fm_empty: FmEmpty,
  fm_flashback: FmFlashback,
  fm_counter: FmCounter,
  fm_payoff: FmPayoff,
  hv_rain: HvRain,
  hv_secret: HvSecret,
  hv_street: HvStreet,
  hv_trap: HvTrap,
  hv_challenge: HvChallenge,
  salon_mixup: SalonMixup,
  dango_quiz: DangoQuiz,
  dango_score: DangoScore,
  ...sy01,
  ...sy02,
  ...sy03,
  ...sy04,
  ...sy05,
  ...sy06,
  ...d06,
  ...d30,
  ...d32,
  ...d34,
  ...tn01,
  ...sn01,
  ...sn02,
  ...vnjp01,
  ...vnjp02,
  ...stjp01,
  ...stjp02,
  ...hn06,
  ...hn07,
  ...hn03,
  ...hn04,
  ...hn05,
  ...hn02,
  ...hn01,
  ...jl01,
  ...ph01,
  ...da01,
  ...ph07,
  ...ng02,
  ...ph08,
  ...bo01,
  ...ph05,
  ...jl03,
  ...ph04,
  ...ngs,
  ...dap,
  ...ph02,
  ...ph10,
  ...bo05,
  ...ph03,
  ...ph06,
  ...jl05,
  ...ph09,
  ...luToeic,
};

export const Hook: React.FC<SetProps> = (p) => {
  const Set = SETS[p.scene.props.set];
  if (!Set) throw new Error(`Chưa có set “${p.scene.props.set}” trong src/v4/hooks.tsx`);
  return <Set {...p} />;
};
