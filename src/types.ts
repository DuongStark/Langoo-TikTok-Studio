export type PoEmotion =
  | '01_idle_drool'
  | '02_wave_hello'
  | '03_wake_up_hook'
  | '04_point_explain'
  | '05_thinking_confused'
  | '06_eureka_excited'
  | '07_happy_celebrate'
  | '08_cta_logo_outro';

export type EpisodeFormat = 'A_relatable_word' | 'B_trap_mistake' | 'C_kanji_hack' | 'D_po_meme';

export interface CaptionBeat {
  startSec: number;
  endSec: number;
  text: string;
  highlight?: string; // single punchword to emphasize in warm gold
}

export interface SeriesBumper {
  seriesName: string; // e.g. "1 TỪ TIẾNG NHẬT MỖI NGÀY"
  subtitle?: string; // e.g. "HỌC NHANH CÙNG MÈO PÔ"
  startSec: number; // right after the Hook
  endSec: number; // ~1.6-2.5s crisp bumper synced to voiceover
}

export interface PoPlacement {
  emotion: PoEmotion;
  position: 'bottom-left' | 'bottom-center' | 'bottom-right';
  size?: number;
  bubble?: string[]; // 1-3 short comic lines
  bubbleDelaySec?: number;
}

export interface BreakdownCardItem {
  kanji: string;
  reading: string;
  meaning: string;
  subtext: string;
  delaySec: number;
}

export type CanvasTheme =
  | 'midnight_snack'
  | 'peach_sunset'
  | 'warm_cream'
  | 'sage_matcha'
  | 'langoo_blue';

export interface EpisodeScene {
  id: string;
  kind: 'hook' | 'reveal_flashcard' | 'breakdown' | 'example' | 'stealth_cta';
  startSec: number;
  endSec: number;
  bgType: 'motion_canvas' | 'video' | 'image' | 'brand_gradient';
  canvasTheme?: CanvasTheme;
  bgSrc?: string; // relative to public/
  punchInAtSec?: number; // subtle pattern-interrupt punch-in zoom
  po: PoPlacement;

  // Kind-specific payload
  badge?: string;
  hookLines?: { text: string; accent?: boolean }[];
  leadText?: string;
  kanji?: string;
  furigana?: string;
  romaji?: string;
  meaning?: string;
  meaningSub?: string;
  flipAtSec?: number; // for 3D flashcard flip
  cards?: BreakdownCardItem[];
  exampleJp?: string[];
  exampleRomaji?: string;
  exampleVi?: string[];
  ctaHeadline?: string;
  ctaUrl?: string;
  ctaSub?: string;
}

export interface EpisodeSpec {
  id: string;
  template?: 'LangooEpisode' | 'LangooQuiz' | 'LangooCompare';
  format: EpisodeFormat;
  title: string;
  fps: number;
  totalDurationSec: number;
  masterAudioSrc: string; // relative to public/
  seriesBumper?: SeriesBumper;
  scenes: EpisodeScene[];
  captions?: CaptionBeat[];
}

export interface CompareSpec {
  id: string;
  template: 'LangooCompare';
  title: string;
  fps: number;
  totalDurationSec: number;
  masterAudioSrc: string;
  seriesBumper?: SeriesBumper;
  hookBadge: string;
  wrongLabel: string; // e.g. "SÁCH GIÁO KHOA / HAY NHẦM"
  wrongJp: string;
  wrongRomaji: string;
  wrongWarning: string;
  rightLabel: string; // e.g. "NGƯỜI NHẬT NÓI THẬT"
  rightJp: string;
  rightRomaji: string;
  rightMeaning: string;
  rightSub?: string;
  switchToRightSec: number; // when scene switches from Trap -> Real Japanese comparison
  ctaStartSec: number;
  poWrongBubble?: string[];
  poRightBubble?: string[];
  poCtaBubble?: string[];
  ctaUrl?: string;
  ctaSub?: string;
  captions?: CaptionBeat[];
}

export interface QuizOption {
  label: string; // "A", "B", "C"
  text: string;
  isCorrect: boolean;
}

export interface QuizSpec {
  id: string;
  template: 'LangooQuiz';
  title: string;
  fps: number;
  totalDurationSec: number;
  masterAudioSrc: string;
  seriesBumper?: SeriesBumper;
  canvasTheme?: CanvasTheme;
  badge: string;
  questionPrompt: string;
  kanji: string;
  kanjiHint?: string; // shown before reveal, e.g. "手 (Tay) + 紙 (Giấy)"
  furigana: string; // revealed AFTER countdown!
  romaji: string; // revealed AFTER countdown!
  meaningShort: string;
  options: QuizOption[];
  countdownStartSec: number; // when 3-2-1 timer starts
  countdownDurationSec: number; // e.g. 3.0
  ctaStartSec: number;
  poCountdownBubble?: string[];
  poRevealBubble?: string[];
  poCtaBubble?: string[];
  ctaUrl?: string;
  ctaSub?: string;
  captions?: CaptionBeat[];
}
