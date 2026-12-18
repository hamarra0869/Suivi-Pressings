// Export final : node scripts/render.mjs [--draft]
// 1) capture des 1500 images (1080x1920, 60 i/s) dans Chromium, envoyées à FFmpeg (H.264, yuv420p)
// 2) bande-son : bruitages placés sur leur point de synchro (aucune musique), limiteur
// 3) assemblage MP4 sans métadonnées + repères de calage CSV
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { openFilm, ROOT } from './lib.mjs';

const DRAFT = process.argv.includes('--draft');
const OUT = path.join(ROOT, 'out');
mkdirSync(OUT, { recursive: true });
const NAME = DRAFT ? 'le-wafou_tiktok_9x16_brouillon.mp4' : 'le-wafou_tiktok_9x16.mp4';
const VIDEO = path.join(OUT, '_video.mp4'), AUDIO = path.join(OUT, '_audio.wav'), FINAL = path.join(OUT, NAME);

const { browser, page, seek, info, errors } = await openFilm();
const FPS = info.fps, N = Math.round(info.duration * FPS);
console.log(`Rendu ${N} images · ${FPS} i/s · ${info.duration} s ${DRAFT ? '(brouillon)' : ''}`);

// ---------- 1. images -> H.264 ----------
const enc = spawn('ffmpeg', ['-y', '-loglevel', 'error',
  '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
  '-c:v', 'libx264', '-preset', DRAFT ? 'veryfast' : 'slow', '-crf', DRAFT ? '23' : '14',
  '-tune', 'animation', '-profile:v', 'high', '-level:v', '4.2', '-pix_fmt', 'yuv420p',
  '-x264-params', 'keyint=60:min-keyint=60', '-r', String(FPS), '-an', VIDEO], { stdio: ['pipe', 'inherit', 'inherit'] });
const done = new Promise((res, rej) => enc.on('close', (c) => (c ? rej(new Error('ffmpeg ' + c)) : res())));
const t0 = Date.now();
for (let f = 0; f < N; f++) {
  await seek(f / FPS);
  const png = await page.screenshot({ type: 'png' });
  if (!enc.stdin.write(png)) await new Promise((r) => enc.stdin.once('drain', r));
  if (f % 60 === 0) process.stdout.write(`\r  image ${f}/${N} · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
enc.stdin.end();
await done;
await browser.close();
console.log(`\r  ${N} images encodées en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
if (errors.length) console.log('  avertissements page :', errors);

// ---------- 2. bande-son (bruitages seuls) ----------
const lib = JSON.parse(readFileSync(path.join(ROOT, 'assets/sons/sons.json'), 'utf8'));
const cues = info.cues.slice().sort((a, b) => a.t - b.t);
const inputs = [], filters = [];
cues.forEach((c, i) => {
  const meta = lib[c.id];
  if (!meta) throw new Error('son inconnu : ' + c.id);
  const start = Math.max(0, c.t - meta.sync.at);
  inputs.push('-i', path.join(ROOT, 'assets/sons', c.id + '.wav'));
  filters.push(`[${i}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${c.gain}dB,adelay=${Math.round(start * 1000)}:all=1[a${i}]`);
});
const mix = `${filters.join(';')};${cues.map((_, i) => `[a${i}]`).join('')}amix=inputs=${cues.length}:normalize=0:dropout_transition=0,volume=9dB,alimiter=limit=0.85:level=false,apad,atrim=0:${info.duration}[out]`;
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', mix, '-map', '[out]', '-ar', '48000', '-c:a', 'pcm_s16le', AUDIO]);

// ---------- 3. assemblage ----------
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', VIDEO, '-i', AUDIO,
  '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
  '-map_metadata', '-1', '-fflags', '+bitexact', '-movflags', '+faststart', '-t', String(info.duration), FINAL]);
rmSync(VIDEO); rmSync(AUDIO);

// repères de calage (pour caler un montage ou vérifier les bruitages)
const rows = [['temps_s', 'image', 'temps_musical', 'type', 'libelle']];
info.markers.forEach((m) => rows.push([m.t.toFixed(3), m.frame, m.beat, 'scene', m.label]));
cues.forEach((c) => rows.push([c.t.toFixed(3), Math.round(c.t * FPS), +(c.t / 0.5).toFixed(2), 'bruitage', c.id]));
rows.sort((a, b) => (a[0] === 'temps_s' ? -1 : b[0] === 'temps_s' ? 1 : a[0] - b[0]));
writeFileSync(path.join(OUT, 'reperes.csv'), rows.map((r) => r.join(';')).join('\n') + '\n');

const probe = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name,width,height,pix_fmt,r_frame_rate,nb_frames:format=duration,size,bit_rate', '-of', 'compact', FINAL]).toString();
console.log(probe.trim());
console.log('Fichier :', FINAL);
