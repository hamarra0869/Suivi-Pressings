// Rendu déterministe image par image : node capture.mjs [still f1,f2,...] | [all]
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { mkdirSync, writeFileSync } from "fs";
import { fileURLToPath } from "url";
import path from "path";

const dir = path.dirname(fileURLToPath(import.meta.url));
const mode = process.argv[2] || "all";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto("file://" + path.join(dir, "index.html"));
await page.waitForFunction(() => window.READY === true);
const total = await page.evaluate(() => window.TOTAL);

const shoot = async (f, file) => {
  await page.evaluate((f) => window.seekFrame(f), f);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.screenshot({ path: file, type: "png" });
};

if (mode === "still") {
  mkdirSync(path.join(dir, "out/stills"), { recursive: true });
  for (const f of process.argv[3].split(",").map(Number)) await shoot(f, path.join(dir, `out/stills/f${String(f).padStart(3, "0")}.png`));
} else {
  mkdirSync(path.join(dir, "out/frames"), { recursive: true });
  const rects = [];
  // Flou de mouvement : 5 sous-images par image, obturateur 180° (±0,2 image), moyennées par ffmpeg (tmix).
  const SUB = 5; let n = 0;
  for (let f = 0; f < total; f++) {
    for (let k = 0; k < SUB; k++) {
      await shoot(Math.max(0, f + (k - 2) * 0.1), path.join(dir, `out/frames/${String(n++).padStart(5, "0")}.png`));
    }
    await page.evaluate((f) => window.seekFrame(f), f);
    rects.push({ f, r: await page.evaluate(() => window.qaRects()) });
  }
  writeFileSync(path.join(dir, "out/score.json"), JSON.stringify(await page.evaluate(() => window.SCORE), null, 1));
  writeFileSync(path.join(dir, "out/rects.json"), JSON.stringify(rects));
}
await browser.close();
