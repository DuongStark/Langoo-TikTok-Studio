// Timeline = output of `scripts/studio build` (episodes/<id>/timeline.json). All times are absolute frames.

export type StageKind = 'statement' | 'word' | 'versus' | 'example' | 'list' | 'photo' | 'langoo';
export type Tint = 'cream' | 'peach' | 'sage' | 'midnight' | 'blue';

export interface SaySeg {
  t: string;
  hl: boolean;
}

export interface Beat {
  id: string;
  from: number;
  to: number;
  po: string; // mood key in timeline.moods
  zoom: boolean;
  show: string[];
  say: { segs: SaySeg[]; marks: [number, number][]; doneAt: number };
  stamp?: { text: string; tone?: 'red' | 'green'; at: number };
  ja?: { from: number; to: number };
}

export interface Scene {
  stage: StageKind;
  tint: Tint;
  props: any;
  start: string[];
  from: number;
  to: number;
  beats: Beat[];
}

export interface Mood {
  emotion: string;
  a: number;
  b: number;
}

export interface Timeline {
  id: string;
  day: number;
  fps: number;
  durationInFrames: number;
  audioSrc: string;
  tag: string;
  url: string;
  ctaHint?: string; // small 2-line note next to the url on the end card (studio.config.json → brand.ctaHint)
  word: { jp: string; kana: string; romaji?: string; meaning: string };
  moods: Record<string, Mood>;
  scenes: Scene[];
}

/** element name -> absolute frame it appeared (undefined = still hidden) */
export type Els = Record<string, number | undefined>;

export interface StageProps {
  f: number; // absolute frame
  fps: number;
  scene: Scene;
  els: Els;
  jaOn: boolean; // native audio is playing right now
  tl: Timeline;
}
