// Contrôle avant export : erreurs, durée, polices, zones de sécurité TikTok, fluidité.
// node scripts/check.mjs   (code de sortie 1 si un point bloque)
import { openFilm } from './lib.mjs';

const { browser, page, seek, info, errors } = await openFilm();
const S = await page.evaluate(() => window.KOKO.safe);
const FPS = info.fps, N = Math.round(info.duration * FPS);
let bad = 0;
const fail = (m) => { bad++; console.log('  ✗', m); };

console.log(`Durée ${info.duration} s = ${N} images à ${FPS} i/s`);
if (info.duration < 15 || info.duration > 60) fail('durée hors de la plage visée 15-60 s');
const need = ['bricolage-grotesque 800', 'lexend 400', 'lexend 600'];
need.forEach((f) => { if (!info.fonts.includes(f)) fail('police non chargée : ' + f); });

// 1) Zones de sécurité : chaque texte visible doit tenir dans le cadre sûr.
const box = { l: S.left, t: S.top, r: 1080 - S.right, b: 1920 - S.bottom };
const seen = new Map();
for (let f = 0; f <= N; f += 3) {
  await seek(f / FPS);
  const out = await page.evaluate((box) => {
    const res = [];
    const vis = (el) => {
      for (let e = el; e && e.id !== 'stage'; e = e.parentElement) {
        if (e.hasAttribute('data-tourne')) return false; // page en train de tourner (transition)
        const cs = getComputedStyle(e);
        if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < 0.02) return false;
      }
      return true;
    };
    document.querySelectorAll('#stage .txt').forEach((el) => {
      if (!vis(el)) return;
      // rectangles réels des glyphes visibles (mots), coupés par les masques des parents
      const r = document.createRange(); r.selectNodeContents(el);
      let clip = { l: 0, t: 0, r: 1080, b: 1920 };
      for (let e = el.parentElement; e && e.id !== 'stage'; e = e.parentElement) {
        const cs = getComputedStyle(e);
        if (cs.overflow !== 'visible' || cs.clipPath !== 'none') {
          const b = e.getBoundingClientRect();
          clip = { l: Math.max(clip.l, b.left), t: Math.max(clip.t, b.top), r: Math.min(clip.r, b.right), b: Math.min(clip.b, b.bottom) };
        }
      }
      for (const q of r.getClientRects()) {
        const x0 = Math.max(q.left, clip.l), y0 = Math.max(q.top, clip.t), x1 = Math.min(q.right, clip.r), y1 = Math.min(q.bottom, clip.b);
        if (x1 - x0 < 2 || y1 - y0 < 2) continue;
        if (x0 < box.l - 0.5 || y0 < box.t - 0.5 || x1 > box.r + 0.5 || y1 > box.b + 0.5)
          res.push({ txt: el.textContent.trim().slice(0, 30), x0: Math.round(x0), y0: Math.round(y0), x1: Math.round(x1), y1: Math.round(y1) });
      }
    });
    return res;
  }, box);
  for (const o of out) { const k = o.txt; if (!seen.has(k)) seen.set(k, { f, ...o }); }
}
console.log(`Zones de sécurité (gauche ${S.left}, haut ${S.top}, droite ${S.right}, bas ${S.bottom}) :`);
if (!seen.size) console.log('  ✓ aucun texte hors cadre sur les', Math.floor(N / 3) + 1, 'images testées');
for (const [k, o] of seen) fail(`« ${k} » hors cadre à l'image ${o.f} : [${o.x0},${o.y0}]–[${o.x1},${o.y1}]`);

// 2) Fluidité : trajectoires de tous les éléments animés par GSAP (centre à l'écran, image par image).
const tracks = await page.evaluate(() => {
  const els = new Set();
  document.querySelectorAll('#stage *').forEach((e) => { if (e._gsap) els.add(e); });
  // on ne suit que les « feuilles » : un groupe qui contient d'autres éléments animés a une boîte qui varie avec eux
  window.__trk = [...els].filter((e) => ![...els].some((o) => o !== e && e.contains(o)));
  return window.__trk.length;
});
const pos = [];
for (let f = 0; f <= N; f++) {
  await seek(f / FPS);
  pos.push(await page.evaluate(() => window.__trk.map((e) => {
    const b = e.getBoundingClientRect();
    // visible = opacité non nulle et au moins un pixel dans les masques des parents
    let op = 1, l = b.left, t = b.top, r = b.right, btm = b.bottom;
    for (let p = e; p && p.id !== 'stage'; p = p.parentElement) {
      const cs = getComputedStyle(p); op *= +cs.opacity;
      if (cs.visibility === 'hidden') op = 0;
      if (p !== e && (cs.overflow !== 'visible' || cs.clipPath !== 'none')) {
        const q = p.getBoundingClientRect(); l = Math.max(l, q.left); t = Math.max(t, q.top); r = Math.min(r, q.right); btm = Math.min(btm, q.bottom);
      }
    }
    return [b.left + b.width / 2, b.top + b.height / 2, op > 0.02 && r - l > 1 && btm - t > 1];
  })));
}
let jumps = 0, stops = 0; const stopList = [];
const names = await page.evaluate(() => window.__trk.map((e) => (e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + (e.getAttribute('class') || '')) + ' < ' + (e.closest('[id]') || {}).id));
for (let i = 0; i < tracks; i++) {
  for (let f = 2; f <= N; f++) {
    const v1 = Math.hypot(pos[f - 1][i][0] - pos[f - 2][i][0], pos[f - 1][i][1] - pos[f - 2][i][1]);
    const v2 = Math.hypot(pos[f][i][0] - pos[f - 1][i][0], pos[f][i][1] - pos[f - 1][i][1]);
    // arrêt net : rapide puis immobile d'une image à l'autre ; saut : vitesse qui triple soudainement
    if (v1 > 12 && v2 < 0.5 && pos[f][i][2] && pos[f - 1][i][2] && pos[f - 2][i][2]) { stops++; stopList.push(`${names[i]} image ${f}`); }
    if (v2 > 60 && v2 > 3 * v1 + 20 && pos[f][i][2] && pos[f - 1][i][2]) jumps++;
  }
}
console.log(`Fluidité : ${tracks} éléments suivis sur ${N + 1} images`);
if (stops) fail(`${stops} arrêt(s) net(s) sans décélération : ` + stopList.join(' ; ')); else console.log('  ✓ aucun arrêt net');
if (jumps) fail(`${jumps} saut(s) de vitesse`); else console.log('  ✓ aucun saut de vitesse');

if (errors.length) fail('erreurs JavaScript : ' + errors.join(' | '));
console.log(bad ? `\n${bad} point(s) à corriger.` : '\nTout est conforme.');
await browser.close();
process.exit(bad ? 1 : 0);
