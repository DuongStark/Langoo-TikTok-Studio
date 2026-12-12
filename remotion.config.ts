import fs from 'node:fs';
import os from 'node:os';
import { Config } from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setPixelFormat('yuv420p');
Config.setCodec('h264');
Config.setCrf(18);
Config.setConcurrency(Math.min(4, os.cpus().length));

// On the owner's laptop: Playwright Chromium (system Chrome drops GPU tiles -> black frames).
// Anywhere else (e.g. a Devin cloud VM): REMOTION_BROWSER if set, otherwise Remotion's own headless shell.
const LOCAL_PLAYWRIGHT = '/home/duongstark/.cache/ms-playwright/chromium-1148/chrome-linux/chrome';
const browser = process.env.REMOTION_BROWSER || (fs.existsSync(LOCAL_PLAYWRIGHT) ? LOCAL_PLAYWRIGHT : null);
if (browser) {
  Config.setBrowserExecutable(browser);
}
