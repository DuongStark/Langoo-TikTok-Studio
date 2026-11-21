#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const targetPath = process.argv[2];
if (!targetPath) {
  console.error('Usage: node scripts/lint-script.mjs <path-to-episode.json>');
  process.exit(1);
}

const fullPath = path.resolve(targetPath);
const ep = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
const studioRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const template = ep.template || 'LangooEpisode';

const BANNED_CLICHES = [
  'bạn có biết',
  'hôm nay hãy cùng',
  'cùng khám phá',
  'đẹp đến mức',
  'đừng quên like',
  'đăng ký kênh',
  'hãy truy cập ngay',
  'chào mừng các bạn',
  'ông nào',
  'các ông',
  'mấy ông',
];

const errors = [];
const warnings = [];

if (ep.totalDurationSec > 42) {
  errors.push(`Total duration ${ep.totalDurationSec}s exceeds 42s max.`);
} else if (ep.totalDurationSec > 36) {
  warnings.push(`Total duration ${ep.totalDurationSec}s is slightly over 36s.`);
}

if (template === 'LangooQuiz') {
  if (!ep.kanji || !ep.options?.length || ep.options.filter((o) => o.isCorrect).length !== 1) {
    errors.push('LangooQuiz must have kanji and options with exactly 1 isCorrect=true.');
  }
  if (!ep.countdownDurationSec || ep.countdownDurationSec < 2 || ep.countdownDurationSec > 6) {
    errors.push('LangooQuiz countdownDurationSec should be between 2 and 6 seconds.');
  }
  const ctaDur = +(ep.totalDurationSec - ep.ctaStartSec).toFixed(2);
  if (ctaDur > 7.0) {
    errors.push(`Stealth CTA is too long (${ctaDur}s > 7.0s).`);
  }
} else if (template === 'LangooCompare') {
  if (!ep.wrongJp || !ep.rightJp || !ep.hookBadge) {
    errors.push('LangooCompare must have hookBadge, wrongJp, and rightJp.');
  }
  const ctaDur = +(ep.totalDurationSec - ep.ctaStartSec).toFixed(2);
  if (ctaDur > 7.0) {
    errors.push(`Stealth CTA is too long (${ctaDur}s > 7.0s).`);
  }
} else {
  const firstScene = ep.scenes?.[0];
  if (!firstScene || firstScene.kind !== 'hook' || !firstScene.hookLines?.length) {
    errors.push('Frame-0 Hook violation: Scene 0 must be kind="hook" with non-empty hookLines.');
  }
  const ctaScene = ep.scenes?.find((s) => s.kind === 'stealth_cta');
  if (ctaScene) {
    const ctaDur = +(ctaScene.endSec - ctaScene.startSec).toFixed(2);
    if (ctaDur > 7.0) {
      errors.push(`Stealth CTA is too long (${ctaDur}s > 7.0s).`);
    } else if (ctaDur > 5.5) {
      warnings.push(`Stealth CTA is ${ctaDur}s (ideal is 3.5-5.5s).`);
    }
  }
  for (const sc of ep.scenes ?? []) {
    const poFile = path.join(studioRoot, 'public', 'po', `${sc.po?.emotion}.webm`);
    if (!fs.existsSync(poFile)) {
      errors.push(`Missing transparent Pô sticker: ${poFile}`);
    }
  }
}

const allText = JSON.stringify(ep).toLowerCase();
for (const phrase of BANNED_CLICHES) {
  if (allText.includes(phrase)) {
    errors.push(`Voice/Anti-Slop rule violation: "${phrase}". Rewrite naturally (use "bạn", no AI clichés)!`);
  }
}

const captionText = (ep.captions ?? []).map((c) => c.text).join(' ');
const poMentions = (captionText.match(/(^|[^\p{L}])pô(?=[^\p{L}]|$)/giu) ?? []).length;
if (poMentions > 3) {
  errors.push(`Spoken captions mention "Pô" ${poMentions} times (max 3 per episode).`);
}
if (!ep.seriesBumper) {
  warnings.push('Missing post-hook "seriesBumper" (recommended for brand recall & TikTok Playlist grouping, e.g. "1 TỪ TIẾNG NHẬT MỖI NGÀY").');
}

console.log(`\n=== Anti-AI-Slop Lint [${template}]: ${ep.id} (${ep.totalDurationSec}s) ===`);
if (warnings.length) {
  console.log('WARNINGS:');
  warnings.forEach((w) => console.log(`  ⚠ ${w}`));
}
if (errors.length) {
  console.error('ERRORS:');
  errors.forEach((e) => console.error(`  ✖ ${e}`));
  process.exit(1);
}
console.log('✓ PASS — Meets Langoo × Pô Anti-AI-Slop retention standards!\n');
