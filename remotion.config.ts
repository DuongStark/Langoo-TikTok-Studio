import { Config } from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setPixelFormat('yuv420p');
Config.setCodec('h264');
Config.setCrf(18);
Config.setConcurrency(4);
// Use Playwright Chromium — 5x faster and 100% immune to system Chrome ANGLE black-frame tile drops
Config.setBrowserExecutable(
  '/home/duongstark/.cache/ms-playwright/chromium-1148/chrome-linux/chrome'
);
