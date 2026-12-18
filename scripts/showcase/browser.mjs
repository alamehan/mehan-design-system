/**
 * Launches Chromium the way playwright.config.ts does: the bundled browser when it
 * is installed, otherwise the newest cached ms-playwright Chromium, or
 * PLAYWRIGHT_EXECUTABLE_PATH when set.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {chromium} from '@playwright/test';

function executablePath() {
  if (process.env.PLAYWRIGHT_EXECUTABLE_PATH) return process.env.PLAYWRIGHT_EXECUTABLE_PATH;
  try {
    if (fs.existsSync(chromium.executablePath())) return undefined;
  } catch {
    // fall through to the cache
  }
  const cache =
    process.platform === 'win32'
      ? path.join(os.homedir(), 'AppData', 'Local', 'ms-playwright')
      : process.platform === 'darwin'
        ? path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright')
        : path.join(os.homedir(), '.cache', 'ms-playwright');
  if (!fs.existsSync(cache)) return undefined;
  const dirs = fs.readdirSync(cache).filter(d => d.startsWith('chromium-')).sort().reverse();
  for (const dir of dirs) {
    for (const sub of [['chrome-win64', 'chrome.exe'], ['chrome-win', 'chrome.exe'], ['chrome-linux', 'chrome'], ['chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium']]) {
      const candidate = path.join(cache, dir, ...sub);
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  return undefined;
}

export function launchChromium() {
  const exe = executablePath();
  return chromium.launch(exe ? {executablePath: exe} : {});
}
