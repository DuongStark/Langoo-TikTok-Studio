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
import { CrushBlock, LangooAudioLab, LetterDrop } from './sets/pretty_petty';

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
};

export const Hook: React.FC<SetProps> = (p) => {
  const Set = SETS[p.scene.props.set];
  if (!Set) throw new Error(`Chưa có set “${p.scene.props.set}” trong src/v4/hooks.tsx`);
  return <Set {...p} />;
};
