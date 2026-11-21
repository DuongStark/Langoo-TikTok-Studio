import React from 'react';
import { Composition } from 'remotion';
import { LangooEpisode } from './templates/LangooEpisode';
import { LangooQuiz } from './templates/LangooQuiz';
import { LangooCompare } from './templates/LangooCompare';
import { CompareSpec, EpisodeSpec, QuizSpec } from './types';
import defaultEpisode from '../episodes/ep01-kuchisabishii/episode.json';
import { PoDiary } from './v4/PoDiary';
import { Timeline } from './v4/types';
import defaultTimeline from '../episodes/d01-benkyou/timeline.json';

const sampleQuiz: QuizSpec = {
  id: 'ep02-quiz-tegami',
  template: 'LangooQuiz',
  title: 'Quiz JLPT N5/N4 — 手紙 nghĩa là gì?',
  fps: 30,
  totalDurationSec: 25,
  masterAudioSrc: '',
  canvasTheme: 'warm_cream',
  badge: 'ĐỐ NHANH TIẾNG NHẬT • 3 GIÂY',
  questionPrompt: 'Từ này trong tiếng Nhật nghĩa là gì?',
  kanji: '手紙',
  kanjiHint: '手 (Tay)  +  紙 (Giấy)',
  furigana: 'て が み',
  romaji: 'Tegami',
  meaningShort: 'Bức thư',
  options: [
    { label: 'A', text: 'Giấy vệ sinh', isCorrect: false },
    { label: 'B', text: 'Bức thư', isCorrect: true },
    { label: 'C', text: 'Khăn giấy lau tay', isCorrect: false },
  ],
  countdownStartSec: 8,
  countdownDurationSec: 3,
  ctaStartSec: 20,
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* v4 — "Nhật ký Pô": the only composition for new episodes (props = episodes/<id>/timeline.json) */}
      <Composition
        id="PoDiary"
        component={PoDiary as unknown as React.FC<Record<string, unknown>>}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={(defaultTimeline as unknown as Timeline).durationInFrames}
        defaultProps={defaultTimeline as unknown as Record<string, unknown>}
        calculateMetadata={({ props }) => {
          const tl = props as unknown as Timeline;
          return { fps: tl.fps, durationInFrames: tl.durationInFrames };
        }}
      />
      {/* legacy v3 templates — kept only so ep01–ep03 still render */}
      <Composition
        id="LangooEpisode"
        component={LangooEpisode}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={Math.ceil((defaultEpisode as EpisodeSpec).totalDurationSec * 30)}
        defaultProps={{ episode: defaultEpisode as EpisodeSpec }}
        calculateMetadata={({ props }) => {
          const ep = props.episode as EpisodeSpec;
          const fps = ep.fps || 30;
          return { fps, durationInFrames: Math.ceil(ep.totalDurationSec * fps) };
        }}
      />
      <Composition
        id="LangooQuiz"
        component={LangooQuiz}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={Math.ceil(sampleQuiz.totalDurationSec * 30)}
        defaultProps={{ quiz: sampleQuiz }}
        calculateMetadata={({ props }) => {
          const q = props.quiz as QuizSpec;
          const fps = q.fps || 30;
          return { fps, durationInFrames: Math.ceil(q.totalDurationSec * fps) };
        }}
      />
      <Composition
        id="LangooCompare"
        component={LangooCompare}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={25 * 30}
        defaultProps={{
          compare: {
            id: 'ep03-compare-sayonara',
            template: 'LangooCompare',
            title: 'Đừng nói Sayonara với bạn Nhật',
            fps: 30,
            totalDurationSec: 25,
            masterAudioSrc: '',
            hookBadge: 'ĐỪNG NÓI CÂU NÀY VỚI BẠN NHẬT!',
            wrongLabel: 'SÁCH GIÁO KHOA HAY DẠY',
            wrongJp: 'さようなら',
            wrongRomaji: 'Sayonara',
            wrongWarning: 'Người Nhật chỉ nói câu này khi chia tay… rất lâu hoặc vĩnh viễn!',
            rightLabel: 'NGƯỜI NHẬT NÓI THẬT',
            rightJp: 'またね！ / じゃあね！',
            rightRomaji: 'Mata ne!  •  Ja ne!',
            rightMeaning: 'Gặp lại sau nha!',
            rightSub: 'Thân thiện, tự nhiên chuẩn giao tiếp hằng ngày',
            switchToRightSec: 9,
            ctaStartSec: 20,
          } as CompareSpec,
        }}
        calculateMetadata={({ props }) => {
          const c = props.compare as CompareSpec;
          const fps = c.fps || 30;
          return { fps, durationInFrames: Math.ceil(c.totalDurationSec * fps) };
        }}
      />
    </>
  );
};
