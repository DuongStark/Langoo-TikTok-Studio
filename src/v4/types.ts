// Timeline = output of `scripts/studio build` (episodes/<id>/timeline.json). All times are absolute frames.

export type StageKind = 'hook' | 'statement' | 'word' | 'versus' | 'example' | 'list' | 'photo' | 'quiz' | 'langoo';
export type Tint = 'cream' | 'peach' | 'sage' | 'midnight' | 'blue';

export interface SaySeg {
  t: string;
  hl: boolean;
  jp?: boolean; // Japanese written inside the line (plays as native audio)
  en?: boolean; // English written inside the line (plays as native audio)
}

export interface PhotoEdit {
  at: number;
  photo?: string;
  motion?: 'slide' | 'flip';
  slash?: 'reveal' | 'hit';
  meme?: 'peek' | 'close';
  tick?: boolean;
}

export interface Beat {
  id: string;
  from: number;
  to: number;
  po: string; // mood key in timeline.moods
  voice?: string; // optional speaker override (e.g. 'lu')
  zoom: boolean;
  show: string[];
  say: { segs: SaySeg[]; marks: [number, number][]; chunks?: [number, number, number][]; doneAt: number }; // chunks: [charStart, charEnd, frame] — phrase shown alone in the dialog box
  stamp?: { text: string; tone?: 'red' | 'green'; at: number };
  ja?: { from: number; to: number };
  en?: { from: number; to: number }[];
  countdown?: { from: number; sec: number }; // quiz: clock ticks down after the question
  edits?: PhotoEdit[];
  cues?: { do: string; at: number }[]; // named moments tied to a spoken phrase (absolute frames)
  ytSubNudge?: number; // optional YouTube Shorts mid-video subscribe toast trigger frame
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
  host?: 'po' | 'lu';
  lang?: 'ja' | 'en';
  mode?: 'story';
  ctaHint?: string; // small 2-line note next to the url on the end card (studio.config.json → brand.ctaHint)
  word: { jp: string; kana: string; romaji?: string; meaning: string };
  moods: Record<string, Mood>;
  scenes: Scene[];
  photoMeme?: { revealFrames: number; hitFrames: number };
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
