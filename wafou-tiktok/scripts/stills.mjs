// Images fixes pour contrôle : node scripts/stills.mjs 0 1.2 3.5 ...  (secondes) -> out/stills/
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { openFilm, ROOT, FILM } from './lib.mjs';

const times = process.argv.slice(2).filter((a) => !a.startsWith('--')).map(Number);
const dir = path.join(ROOT, FILM === 'index' ? 'out/stills' : `out/stills-${FILM}`);
mkdirSync(dir, { recursive: true });
const { browser, page, seek, info, errors } = await openFilm();
console.log('durée', info.duration, 's · polices chargées :', info.fonts.join(', '));
for (const t of times) {
  await seek(t);
  const f = path.join(dir, `t${t.toFixed(2).padStart(5, '0')}.png`);
  await page.screenshot({ path: f });
  console.log(f);
}
if (errors.length) console.log('ERREURS :', errors);
await browser.close();
