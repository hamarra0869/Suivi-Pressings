// Ouvre le film dans Chromium (sans interface) à 1080x1920, prêt à être positionné image par image.
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Film à ouvrir : --film=buffet -> src/buffet.html ; par défaut le film principal src/index.html
export const FILM = (process.argv.find((a) => a.startsWith('--film=')) || '--film=index').slice(7);
if (!/^[a-z0-9-]+$/.test(FILM)) throw new Error('nom de film invalide : ' + FILM);

export async function openFilm() {
  const opts = {};
  // Chromium préinstallé (bac à sable) : sinon Playwright utilise le sien (npx playwright install chromium)
  if (process.env.CHROMIUM_PATH && existsSync(process.env.CHROMIUM_PATH)) opts.executablePath = process.env.CHROMIUM_PATH;
  const browser = await chromium.launch(opts);
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(pathToFileURL(path.join(ROOT, 'src', FILM + '.html')).href + '?render');
  try {
    await page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 });
  } catch (e) {
    console.error('Le film ne démarre pas :', errors.join('\n') || e.message);
    await browser.close();
    process.exit(1);
  }
  const info = await page.evaluate(() => ({
    duration: window.__film.duration(), fps: window.__film.fps,
    cues: window.__film.cues, markers: window.__film.markers, voice: window.__film.voice,
    beds: window.__film.beds || [], mute: window.__film.mute || [],
    fonts: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight}`),
  }));
  const seek = (t) => page.evaluate((t) => window.__film.seek(t), t);
  return { browser, page, seek, info, errors };
}
