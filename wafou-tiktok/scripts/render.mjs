// Export final : node scripts/render.mjs [--film=buffet] [--draft] [--audio-only]
// 1) capture des images (1080x1920, 60 i/s) dans Chromium, envoyées à FFmpeg (H.264, yuv420p)
// 2) bande-son : voix off découpée phrase par phrase + bruitages sur leur point de synchro (aucune musique),
//    bruitages atténués sous la voix (compression en sidechain), normalisation -14 LUFS, limiteur
// 3) assemblage MP4 sans métadonnées + repères de calage CSV
// --audio-only : refait seulement la bande-son sur la vidéo déjà capturée (out/_video_<film>.mp4)
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import path from 'node:path';
import { openFilm, ROOT, FILM } from './lib.mjs';

const DRAFT = process.argv.includes('--draft');
const AUDIO_ONLY = process.argv.includes('--audio-only');
const OUT = path.join(ROOT, 'out');
mkdirSync(OUT, { recursive: true });
const BASE = FILM === 'index' ? 'le-wafou_tiktok_9x16' : `le-wafou_${FILM}_9x16`;
const NAME = DRAFT ? BASE + '_brouillon.mp4' : BASE + '.mp4';
const VIDEO = path.join(OUT, `_video_${FILM}.mp4`), AUDIO = path.join(OUT, `_audio_${FILM}.wav`), FINAL = path.join(OUT, NAME);

const { browser, page, seek, info, errors } = await openFilm();
const FPS = info.fps, N = Math.round(info.duration * FPS);
console.log(`Rendu ${N} images · ${FPS} i/s · ${info.duration} s ${DRAFT ? '(brouillon)' : ''}`);

// ---------- 1. images -> H.264 ----------
if (!AUDIO_ONLY) {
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
} else await browser.close();

// ---------- 2. bande-son : voix off + bruitages ----------
const lib = JSON.parse(readFileSync(path.join(ROOT, 'assets/sons/sons.json'), 'utf8'));
const cues = info.cues.slice().sort((a, b) => a.t - b.t);
const inputs = [], filters = [];
// bruitage ponctuel : bibliothèque CC0 (assets/sons, point de synchro dans sons.json)
// ou son généré pour ce film (assets/sons-generes, hors git, synchro au début du fichier)
const GEN = path.join(ROOT, 'assets/sons-generes');
cues.forEach((c, i) => {
  const meta = lib[c.id];
  const file = meta ? path.join(ROOT, 'assets/sons', c.id + '.wav') : path.join(GEN, c.id + '.wav');
  if (!meta && !existsSync(file)) throw new Error('son inconnu : ' + c.id);
  const start = Math.max(0, c.t - (meta ? meta.sync.at : 0));
  inputs.push('-i', file);
  filters.push(`[${i}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${c.gain}dB,adelay=${Math.round(start * 1000)}:all=1[a${i}]`);
});
// nappes (ambiance, gros plans sonores) : extrait [from, from + dur] posé à t, fondus d'entrée et de sortie
const beds = info.beds;
beds.forEach((b, k) => {
  const i = cues.length + k;
  inputs.push('-i', path.join(GEN, b.file + '.wav'));
  const fades = [b.fadeIn ? `afade=t=in:d=${b.fadeIn}` : '', b.fadeOut ? `afade=t=out:st=${(b.dur - b.fadeOut).toFixed(3)}:d=${b.fadeOut}` : ''].filter(Boolean).join(',');
  filters.push(`[${i}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=start=${b.from}:duration=${b.dur},asetpts=PTS-STARTPTS${fades ? ',' + fades : ''},volume=${b.gain}dB,adelay=${Math.round(b.t * 1000)}:all=1[b${k}]`);
});
const bus = [...cues.map((_, i) => `[a${i}]`), ...beds.map((_, k) => `[b${k}]`)];
const sfxBus = `${bus.join('')}amix=inputs=${bus.length}:normalize=0:dropout_transition=0,volume=5dB[sfx]`;
// silences volontaires : tout coupe (fondu de 40 ms pour éviter un clic)
const mute = info.mute.map(([a, b]) => `volume=enable='between(t,${a},${b})':volume=0`).join(',');
const tail = `${mute ? mute + ',' : ''}alimiter=limit=0.89:level=false,apad,atrim=0:${info.duration}[out]`;
const segs = info.voice ? info.voice.segments : [];
let mix;
if (info.voice) {
  // voix : une seule prise, découpée en phrases et posée aux instants du film
  const vi = cues.length + beds.length;
  inputs.push('-i', path.join(ROOT, 'src', info.voice.file));
  const vf = [`[${vi}:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=${segs.length}${segs.map((_, k) => `[vs${k}]`).join('')}`];
  segs.forEach((g, k) => {
    const len = g.cut[1] - g.cut[0];
    vf.push(`[vs${k}]atrim=start=${g.cut[0]}:end=${g.cut[1]},asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st=${(len - 0.06).toFixed(3)}:d=0.06,adelay=${Math.round(g.at * 1000)}:all=1[v${k}]`);
  });
  vf.push(`${segs.map((_, k) => `[v${k}]`).join('')}amix=inputs=${segs.length}:normalize=0:dropout_transition=0,highpass=f=80,acompressor=threshold=0.12:ratio=2.5:attack=8:release=120:makeup=1.5,asplit[vo][vsc]`);
  mix = [...filters, sfxBus, ...vf,
    `[sfx][vsc]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=320[sfxd]`,
    `[vo][sfxd]amix=inputs=2:normalize=0:dropout_transition=0,loudnorm=I=-14:TP=-1.5:LRA=11,${tail}`,
  ].join(';');
} else {
  // sans voix : bruitages et nappes seuls, même cible de -14 LUFS
  mix = [...filters, sfxBus, `[sfx]loudnorm=I=-14:TP=-1.5:LRA=11,${tail}`].join(';');
}
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', mix, '-map', '[out]', '-ar', '48000', '-c:a', 'pcm_s16le', AUDIO]);

// ---------- 3. assemblage ----------
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', VIDEO, '-i', AUDIO,
  '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
  '-map_metadata', '-1', '-fflags', '+bitexact', '-movflags', '+faststart', '-t', String(info.duration), FINAL]);
rmSync(AUDIO);

// repères de calage (pour caler un montage ou vérifier les bruitages)
const rows = [['temps_s', 'image', 'temps_musical', 'type', 'libelle']];
info.markers.forEach((m) => rows.push([m.t.toFixed(3), m.frame, m.beat, 'scene', m.label]));
cues.forEach((c) => rows.push([c.t.toFixed(3), Math.round(c.t * FPS), +(c.t / 0.5).toFixed(2), 'bruitage', c.id]));
segs.forEach((g) => rows.push([g.at.toFixed(3), Math.round(g.at * FPS), +(g.at / 0.5).toFixed(2), 'voix', g.id]));
beds.forEach((b) => rows.push([b.t.toFixed(3), Math.round(b.t * FPS), +(b.t / 0.5).toFixed(2), 'nappe', b.file]));
rows.sort((a, b) => (a[0] === 'temps_s' ? -1 : b[0] === 'temps_s' ? 1 : a[0] - b[0]));
writeFileSync(path.join(OUT, FILM === 'index' ? 'reperes.csv' : `reperes_${FILM}.csv`), rows.map((r) => r.join(';')).join('\n') + '\n');

const probe = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name,width,height,pix_fmt,r_frame_rate,nb_frames:format=duration,size,bit_rate', '-of', 'compact', FINAL]).toString();
console.log(probe.trim());
console.log('Fichier :', FINAL);
