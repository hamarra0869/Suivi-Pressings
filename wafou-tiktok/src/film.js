// Le Wafou · film 9:16 · moteur d'animation.
// Tout est une fonction du temps t : seek(t) = timeline GSAP positionnée + update(t) pour les mouvements continus.
// Rendu image par image (scripts/render.mjs) => sortie identique à chaque export.
(function () {
  const W = window.WAFOU, SC = window.WAFOU_SCENES, C = W.colors;
  const FPS = W.fps, BEAT = 60 / W.bpm, DUR = W.duration;
  const $ = (q, r = document) => r.querySelector(q);
  const $$ = (q, r = document) => Array.from(r.querySelectorAll(q));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

  // ------------------------------------------------------------------
  // Courbes. Une seule famille : ressort amorti (dépassement ~4 %) pour les entrées,
  // courbes de Bézier « in-out » pour les transitions et sorties. Aucun linéaire.
  // ------------------------------------------------------------------
  function spring({ stiffness = 170, damping = 0.72, mass = 1 } = {}) {
    const k = stiffness, c = 2 * damping * Math.sqrt(k * mass), dt = 1 / 2000;
    const xs = [0]; let x = 0, v = 0, t = 0, still = 0;
    while (t < 10) {
      const a = (-k * (x - 1) - c * v) / mass; v += a * dt; x += v * dt; t += dt; xs.push(x);
      still = Math.abs(x - 1) < 5e-4 && Math.abs(v) < 5e-3 ? still + 1 : 0;
      if (still > 40) break;
    }
    const n = xs.length - 1;
    return (p) => {
      if (p <= 0) return 0; if (p >= 1) return 1;
      const f = p * n, i = Math.floor(f), r = f - i;
      return xs[i] + (xs[i + 1] - xs[i]) * r;
    };
  }
  const SP = spring();                                   // entrées
  const SPsoft = spring({ stiffness: 120, damping: 0.86 }); // masses lourdes (murs, assiette)
  const IO = gsap.parseEase('power3.inOut');             // transitions
  const OUT = 'power3.in';                               // sorties
  const sine = (p) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(p));

  // ------------------------------------------------------------------
  // Construction du DOM
  // ------------------------------------------------------------------
  $('#s2').innerHTML = SC.facade();
  $('#s3').innerHTML = SC.pool();
  $('#s4').innerHTML = SC.room();
  $('#s5').innerHTML = SC.plate();
  $('#s6').innerHTML = SC.stage();
  $("#mono").innerHTML = SC.monogram(300);
  $('#btn-label').textContent = W.cta.label.toUpperCase();
  $('#c-sub').textContent = W.cta.sub;
  if (!W.demoBadge) $('#demo').remove();

  // motif losangé du site (fond « Bienvenue »), reconstitué
  function pattern(svg, color, op) {
    let s = '';
    for (let y = -120; y < 2040; y += 240) for (let x = -120; x < 1200; x += 240) {
      const cx = x + ((y / 240) % 2 ? 120 : 0);
      for (let r = 1; r <= 3; r++) {
        const d = r * 34;
        s += `<path d="M${cx} ${y - d} L${cx + d} ${y} L${cx} ${y + d} L${cx - d} ${y}Z" fill="none" stroke="${color}" stroke-width="${r === 3 ? 10 : 6}" opacity="${op}"/>`;
      }
      s += `<path d="M${cx - 120} ${y + 120} L${cx} ${y} L${cx + 120} ${y + 120}" fill="none" stroke="${color}" stroke-width="4" opacity="${op * 0.7}"/>`;
    }
    svg.innerHTML = `<g class="pat">${s}</g>`;
  }
  pattern($('#hook .pattern'), C.pattern, 0.55);
  pattern($('#cta .pattern'), '#C98A0C', 0.35);

  // tableau des arrivées
  function tiles(row, text) {
    row.innerHTML = [...text].map((ch) =>
      ch === ' ' ? `<div class="tile blank"></div>` : `<div class="tile"><div class="ch">${ch}</div><div class="flap"></div></div>`).join('');
  }
  tiles($('#row1'), 'ABIDJAN');
  tiles($('#row2'), '10 MIN');

  // lignes de texte découpées en mots (révélation par mots, masque par ligne)
  function splitLines(el) {
    if (el.innerHTML.includes('|')) { // « | » = retour à la ligne choisi
      el.innerHTML = el.innerHTML.split('|').map((l) => `<span class="ln">${l.trim().split(/\s+(?![^<]*>)/).map((w) => `<span class="w">${w}</span>`).join(' ')}</span>`).join('');
      return;
    }
    const words = el.innerHTML.trim().split(/\s+(?![^<]*>)/); // garde les balises internes (ex. compteur)
    el.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(' ');
    const spans = $$(':scope > .w', el), lines = [];
    spans.forEach((s) => {
      const top = Math.round(s.offsetTop);
      if (!lines.length || lines[lines.length - 1].top !== top) lines.push({ top, words: [] });
      lines[lines.length - 1].words.push(s.innerHTML);
    });
    el.innerHTML = lines.map((l) => `<span class="ln">${l.words.map((w) => `<span class="w">${w}</span>`).join(' ')}</span>`).join('');
  }

  // ajuste une ligne unique pour tenir dans la largeur sûre (800 px)
  // (mesure en px de mise en page, insensible à l'échelle d'aperçu)
  function fit(el, max = 800, min = 120) {
    let fs = parseFloat(getComputedStyle(el).fontSize);
    el.innerHTML = `<span class="fitm" style="display:inline-block;white-space:nowrap">${el.textContent}</span>`;
    const m = el.firstChild;
    while (m.offsetWidth > max && fs > min) { fs -= 2; el.style.fontSize = fs + 'px'; }
  }

  // ------------------------------------------------------------------
  // Timeline
  // ------------------------------------------------------------------
  const counter = { n: 4 };
  const tl = gsap.timeline({ paused: true, defaults: { ease: SP } });
  const CUES = [];     // bruitages : {t: image clé en s, id, gain dB}
  const MARKERS = [];  // repères de calage pour le montage
  const cue = (t, id, gain = 0) => CUES.push({ t: +t.toFixed(4), id, gain });
  const mark = (t, label) => MARKERS.push({ t, frame: Math.round(t * FPS), beat: +(t / BEAT).toFixed(2), label });

  // révélation « écriture » d'un titre script : masque gauche -> droite
  function writeIn(el, at, dur = 0.75) {
    tl.fromTo(el, { clipPath: 'inset(-20% 100% -40% -4%)' },
      { clipPath: 'inset(-20% -4% -40% -4%)', duration: dur, ease: 'power2.inOut' }, at);
    tl.fromTo(el, { y: 18 }, { y: 0, duration: dur, ease: SP }, at);
  }
  function wordsIn(el, at, stagger = 0.05, dur = 0.75) {
    tl.fromTo($$('.w', el), { yPercent: 115 }, { yPercent: 0, duration: dur, stagger, ease: SP }, at);
  }
  function blockOut(blk, at) {
    tl.to(blk, { y: -40, opacity: 0, duration: 0.25, ease: OUT }, at);
  }
  function capIn(s, at) { tl.fromTo(`.cap[data-s="${s}"] span`, { y: 112 }, { y: 0, duration: 0.75, ease: SP }, at); }
  function capOut(s, at) { tl.to(`.cap[data-s="${s}"] span`, { y: -112, duration: 0.25, ease: OUT }, at); }

  function build() {
    // préparation des textes
    $$('.blk .sans').forEach(splitLines);
    $$('.blk .script, #h-script, #c-script').forEach((e) => fit(e));
    $$('.blk').forEach((b) => gsap.set(b, { visibility: 'visible', opacity: 1 }));
    gsap.set('.blk .script, #h-script, #c-script', { clipPath: 'inset(-20% 100% -40% -4%)' });
    gsap.set('.cap span', { y: 112 });
    gsap.set('.blk .w', { yPercent: 115 });

    // ---------------- S1 · HOOK (0 – 2,75 s) ----------------
    mark(0, 'S1 hook : tableau des arrivées');
    const flaps = $$('#row2 .tile:not(.blank)');
    flaps.forEach((_, i) => cue(0.4 + i * 0.1, 'mechanical-shutter-light', -9));
    tl.fromTo(flaps, { scale: 1 }, { keyframes: [{ scale: 1.07, duration: 0.12, ease: 'power2.out' }, { scale: 1, duration: 0.5, ease: SP }] }, 1.0);
    cue(1.0, 'mechanical-latch-light', -3);
    writeIn($('#h-script'), 1.0);
    cue(1.08, 'shimmer-short-soft', -4);
    tl.fromTo('#h-brand span', { yPercent: 120 }, { yPercent: 0, duration: 0.75 }, 1.5);
    cue(1.55, 'pop-small-in', -2);
    tl.fromTo('#hook-in', { scale: 1 }, { scale: 0.92, opacity: 0.55, duration: 0.75, ease: IO, transformOrigin: '50% 50%' }, 2.0);
    cue(2.375, 'whoosh-slow-medium', -2);
    mark(2.0, 'T1 arche : ouverture de la page');

    // ---------------- S2 · Façade (2,0 – 6,75 s) ----------------
    mark(2.5, 'S2 façade · Bienvenue');
    tl.fromTo('#f-palms', { y: 260 }, { y: 0, duration: 1.25, ease: SPsoft }, 2.0);
    tl.fromTo('#f-wall', { y: 320 }, { y: 0, duration: 1.0, ease: SPsoft }, 2.1);
    tl.fromTo('#f-towerL', { y: 520 }, { y: 0, duration: 1.0, ease: SPsoft }, 2.2);
    tl.fromTo('#f-towerR', { y: 560 }, { y: 0, duration: 1.0, ease: SPsoft }, 2.3);
    gsap.set('#f-sun', { svgOrigin: '470 210' });
    tl.fromTo('#f-sun', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 1.0 }, 2.2);
    tl.fromTo('#f-bush .bush', { scale: 0, transformOrigin: '50% 100%' }, { scale: 1, duration: 0.75, stagger: 0.05 }, 2.9);
    tl.fromTo('#s2 .toron.L', { scaleX: 0, transformOrigin: '100% 50%' }, { scaleX: 1, duration: 0.5, stagger: 0.02 }, 3.45);
    tl.fromTo('#s2 .toron.R', { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.5, stagger: 0.02 }, 3.5);
    tl.fromTo('#s2 .toron.F', { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, stagger: 0.01 }, 3.55);
    capIn(2, 2.6); cue(2.75, 'click-clap-soft', -2);
    writeIn($('.blk[data-s="2"] .script'), 2.9); cue(3.0, 'shimmer-short-soft', -3);
    wordsIn($('.blk[data-s="2"] .sans'), 3.45); cue(3.5, 'pop-small-in', 0);

    // ---------------- transitions internes (arche) ----------------
    function sceneSwap(from, to, at) {
      // at = milieu de la transition, posé sur un temps
      blockOut(`.blk[data-s="${from}"]`, at - 0.3);
      capOut(from, at - 0.25);
      capIn(to, at + 0.05);
      cue(at + 0.125, 'whoosh-medium-soft', -1);
      cue(at + 0.25, 'click-clap-soft', -4);
      mark(at - 0.25, `T arche : S${from} → S${to}`);
    }

    // ---------------- S3 · Piscine (6,25 – 10,75 s) ----------------
    sceneSwap(2, 3, 6.5);
    mark(6.5, 'S3 piscine · Bain de soleil');
    tl.fromTo('#p-bridge .lattice path', { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, stagger: 0.025, ease: 'power2.inOut' }, 6.8);
    tl.fromTo('#p-bridge .deck', { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.75, ease: SP }, 6.6);
    tl.fromTo('#p-loungers', { x: 420 }, { x: 0, duration: 1.0, ease: SPsoft }, 7.0);
    tl.fromTo('#p-hut', { y: 180 }, { y: 0, duration: 1.0, ease: SPsoft }, 6.5);
    writeIn($('.blk[data-s="3"] .script'), 6.9); cue(7.0, 'shimmer-short-soft', -3);
    wordsIn($('.blk[data-s="3"] .sans'), 7.45); cue(7.5, 'pop-small-in', 0);

    // ---------------- S4 · Chambres (10,25 – 14,75 s) ----------------
    sceneSwap(3, 4, 10.5);
    mark(10.5, 'S4 hébergement · ambiances');
    tl.fromTo('#r-pillows .pillow', { y: -320 }, { y: 0, duration: 0.75, stagger: 0.08 }, 10.75);
    tl.fromTo('#r-chair', { x: -300 }, { x: 0, duration: 1.0, ease: SPsoft }, 10.6);
    writeIn($('.blk[data-s="4"] .script'), 10.9); cue(11.0, 'shimmer-short-soft', -3);
    wordsIn($('.blk[data-s="4"] .sans'), 11.45, 0.04); cue(11.5, 'pop-small-in', 0);
    // trois ambiances relevées sur les photos du site : bois & rouge, bleu, vert
    const AMB = [
      { panel: '#8A5A3A', chair: '#9E1B1B', chair2: '#B42424', cushion: '#B9A58A', throw: '#DCCFBE', wall: '#F1E3CC', led: 0 },
      { panel: '#2B4FC9', chair: '#2347C5', chair2: '#2E58D6', cushion: '#9EA39A', throw: '#BFC4C8', wall: '#D9D8DB', led: 1 },
      { panel: '#5C3A24', chair: '#6CC417', chair2: '#7FD62A', cushion: '#E0D9B4', throw: '#D5E7B8', wall: '#F2E6B4', led: 0.7 },
      { panel: '#8A5A3A', chair: '#9E1B1B', chair2: '#B42424', cushion: '#B9A58A', throw: '#DCCFBE', wall: '#F1E3CC', led: 0 },
    ];
    [12.0, 13.0, 14.0].forEach((at, i) => {
      const a = AMB[i + 1], d = 0.5;
      tl.to('#s4 .amb-panel', { attr: { fill: a.panel }, duration: d, ease: IO }, at - d / 2);
      tl.to('#s4 .amb-chair', { attr: { fill: a.chair }, duration: d, ease: IO }, at - d / 2);
      tl.to('#s4 .amb-chair2', { attr: { fill: a.chair2 }, duration: d, ease: IO }, at - d / 2);
      tl.to('#s4 .amb-cushion', { attr: { fill: a.cushion }, duration: d, ease: IO }, at - d / 2);
      tl.to('#s4 .amb-throw', { attr: { fill: a.throw }, duration: d, ease: IO }, at - d / 2);
      tl.to('#r-wall', { attr: { fill: a.wall }, duration: d, ease: IO }, at - d / 2);
      tl.to('#r-led', { opacity: a.led, duration: d, ease: IO }, at - d / 2);
      tl.fromTo('#r-pillows', { y: 0 }, { keyframes: [{ y: -14, duration: 0.15, ease: 'power2.out' }, { y: 0, duration: 0.5, ease: SP }] }, at - 0.1);
      cue(at, 'click-clap-soft', -3);
    });

    // ---------------- S5 · Restauration (14,25 – 18,75 s) ----------------
    sceneSwap(4, 5, 14.5);
    mark(14.5, 'S5 restauration');
    tl.fromTo('#d-plate', { x: 760 }, { x: 0, duration: 1.0, ease: SPsoft }, 14.45);
    tl.fromTo('#d-glasses', { y: -420 }, { y: 0, duration: 1.0, ease: SPsoft }, 14.6);
    tl.fromTo('#d-mill', { y: -560 }, { y: 0, duration: 1.0, ease: SPsoft }, 14.7);
    tl.fromTo('#s5 .herb', { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, stagger: 0.02 }, 17.0);
    tl.fromTo('#d-sauce', { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.75, ease: 'power2.inOut' }, 17.1);
    const shr = $$('#d-shrimps .sh-in');
    const rot = $$('.blk[data-s="5"] .rot .script');
    const dots = $$('#r-dots i');
    gsap.set(rot, { clipPath: 'none' });
    rot.forEach((el, i) => {
      const at = 15.0 + i * 0.5;
      tl.fromTo(el, { yPercent: 45, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: SP }, at - 0.05);
      if (i < rot.length - 1) tl.to(el, { yPercent: -45, opacity: 0, duration: 0.2, ease: OUT }, at + 0.25);
      tl.to(dots[i], { backgroundColor: C.brown, scale: 1.25, duration: 0.25, ease: 'power2.out' }, at - 0.05);
      tl.to(dots[i], { scale: 1, duration: 0.5, ease: SP }, at + 0.2);
      if (shr[i]) tl.fromTo(shr[i], { y: -780 }, { y: 0, duration: 0.5, ease: SP }, at - 0.25);
      cue(at, `tone-step-${i + 1}`, 0);
    });
    tl.fromTo('#r-dots', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5 }, 14.8);
    tl.fromTo('#s5 .glint', { opacity: 0 }, { keyframes: [{ opacity: 0.9, duration: 0.25, ease: 'power2.out' }, { opacity: 0.25, duration: 0.75, ease: 'power2.inOut' }] }, 17.5);
    cue(17.55, 'shimmer-short-soft', -4);

    // ---------------- S6 · Évènementiel (18,25 – 21,75 s) ----------------
    sceneSwap(5, 6, 18.5);
    mark(18.5, 'S6 évènementiel');
    tl.fromTo('#e-fixtures circle', { opacity: 0 }, { opacity: 1, duration: 0.25, stagger: 0.125, ease: 'power2.out' }, 18.6);
    tl.fromTo('#e-beams .beam', { opacity: 0 }, { opacity: 0.55, duration: 0.5, stagger: 0.125, ease: 'power2.out' }, 18.6);
    writeIn($('.blk[data-s="6"] .script'), 18.9); cue(19.0, 'shimmer-short-soft', -3);
    wordsIn($('.blk[data-s="6"] .sans'), 19.45); cue(19.5, 'pop-small-in', 0);
    tl.fromTo(counter, { n: 4 }, { n: 250, duration: 1.0, ease: 'power2.inOut', }, 19.75);
    cue(19.75, 'data-countup-medium', -3);
    cue(20.75, 'data-number-land', -1);
    tl.fromTo('#count', { scale: 1 }, { keyframes: [{ scale: 1.18, duration: 0.12, ease: 'power2.out' }, { scale: 1, duration: 0.5, ease: SP }] }, 20.75);
    tl.fromTo('#e-pool', { opacity: 0.6 }, { keyframes: [{ opacity: 1, duration: 0.12 }, { opacity: 0.6, duration: 0.75, ease: 'power2.inOut' }] }, 20.75);

    // ---------------- S7 · CTA (21,25 – 25,0 s) ----------------
    blockOut('.blk[data-s="6"]', 21.2);
    capOut(6, 21.25);
    mark(21.25, 'T6 arche : ouverture du bloc Réservation');
    cue(21.625, 'whoosh-slow-medium', -2);
    mark(22.0, 'S7 logo + CTA');
    tl.fromTo('#mono svg', { scale: 0.6, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 0.75 }, 21.75);
    tl.fromTo('#mono .mono-tower', { y: 140, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75, ease: SP }, 21.85);
    tl.fromTo('#mono .mono-dot', { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, stagger: 0.015 }, 22.25);
    tl.fromTo('#wordmark .wafou span', { yPercent: 110 }, { yPercent: 0, duration: 0.75, stagger: 0.05 }, 21.9);
    tl.fromTo('#wordmark .le, #wordmark .hotel', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.75, stagger: 0.1 }, 22.1);
    cue(22.0, 'sting-warm-short', 0);
    writeIn($('#c-script'), 22.5); cue(22.6, 'shimmer-short-soft', -4);
    tl.fromTo('#btn', { scaleX: 0, transformOrigin: '50% 50%' }, { scaleX: 1, duration: 0.75, ease: SP }, 23.0);
    tl.fromTo('#btn-label', { yPercent: 140 }, { yPercent: 0, duration: 0.75 }, 23.15);
    cue(23.1, 'click-clap-soft', 0);
    tl.fromTo('#c-sub', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.75 }, 23.5);
    cue(23.55, 'pop-small-in', -2);
    tl.fromTo('#btn-shine', { left: -200 }, { left: 1000, duration: 0.75, ease: 'power2.inOut' }, 24.0);
    cue(24.3, 'shimmer-short-soft', -6);
    mark(25.0, 'fin');

    tl.set({}, {}, DUR); // durée exacte
  }

  // ------------------------------------------------------------------
  // Mouvements continus (fonctions pures de t)
  // ------------------------------------------------------------------
  const archLine = $('#archline');
  const archP = (t, a, b) => IO(clamp((t - a) / (b - a)));
  const R = (s) => { let x = Math.sin(s * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const GLYPHS = 'ABCDEFGHIJKLMNOPRSTUVWXYZ0123456789';
  const flapEls = $$('#row2 .tile:not(.blank)');
  const ROW2 = ['1', '0', 'M', 'I', 'N'];
  const palms = $$('.palm');
  const caust = $('#p-caustics');
  const sparkG = $('#p-sparkles');
  const sparks = [...Array(12)].map((_, i) => ({ x: 60 + R(i + 1) * 800, y: 680 + R(i + 7) * 260, ph: R(i + 3) * 6 }));
  sparkG.innerHTML = sparks.map(() => `<path d="M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3Z"/>`).join('');
  const sparkEls = $$('path', sparkG);
  caust.innerHTML = [...Array(9)].map(() => '<polyline/>').join('');
  const caustEls = $$('polyline', caust);

  const SCN = { s2: [2.0, 7.0], s3: [6.25, 11.0], s4: [10.25, 15.0], s5: [14.25, 19.0], s6: [18.25, 22.0] };
  const SWAPS = { s3: 6.5, s4: 10.5, s5: 14.5, s6: 18.5 };

  function setArch(el, p, cx, base, wmax, hmax) {
    if (p <= 0) { el.style.visibility = 'hidden'; el.style.clipPath = ''; return; }
    el.style.visibility = 'visible';
    el.style.clipPath = p >= 1 ? '' : `path('${SC.archD(cx, base, Math.max(wmax * p, 1), Math.max(hmax * p, 1))}')`;
  }
  function drawArchLine(p, inner, cx, base, wmax, hmax) {
    if (p <= 0 || p >= 1) return false;
    archLine.setAttribute('d', SC.archD(cx, base, wmax * p, hmax * p));
    archLine.setAttribute('stroke', C.gold);
    archLine.setAttribute('opacity', (1 - p) ** 0.6);
    archLine.setAttribute('transform', inner ? 'translate(82 202)' : '');
    archLine.setAttribute('clip-path', inner ? 'url(#ic)' : '');
    return true;
  }

  function update(t) {
    // --- S1 : volets du tableau ---
    flapEls.forEach((el, i) => {
      const land = 0.4 + i * 0.1, ch = $('.ch', el), flap = $('.flap', el);
      if (t < land) {
        const step = Math.floor(t * 20 + i * 3);
        ch.textContent = GLYPHS[Math.floor(R(step * 7 + i) * GLYPHS.length)];
        const ph = (t * 20 + i * 3) % 1; // un volet tombe par changement de lettre
        flap.style.transform = `scaleY(${Math.cos(ph * Math.PI) * 0.5 + 0.5})`;
        flap.style.opacity = 1;
      } else {
        ch.textContent = ROW2[i];
        const q = clamp((t - land) / 0.12);
        flap.style.transform = `scaleY(${1 - q})`;
        flap.style.opacity = 1 - q;
      }
    });
    // --- transition page (arche plein écran) ---
    const pPage = archP(t, 2.0, 2.75);
    setArch($('#page'), pPage, 540, 1930, 2700, 3400);
    $('#hook').style.visibility = pPage >= 1 ? 'hidden' : 'visible';
    let line = drawArchLine(pPage, false, 540, 1930, 2700, 3400);

    // --- scènes intérieures ---
    Object.entries(SCN).forEach(([id, [a, b]]) => {
      const el = $('#' + id);
      const inRange = t >= a - 0.01 && t <= b + 0.01;
      if (id === 's2') { el.style.visibility = inRange && pPage > 0 ? 'visible' : 'hidden'; }
      else {
        const sw = SWAPS[id], p = archP(t, sw - 0.25, sw + 0.5);
        if (!inRange) { el.style.visibility = 'hidden'; }
        else { setArch(el, p, 458, 976, 2100, 2500); if (!line) line = drawArchLine(p, true, 458, 976, 2100, 2500); }
      }
      // Ken Burns doux + dérive : jamais d'image figée
      const kb = $('.kb', el), u = sine((t - a) / (b - a));
      const pan = id === 's3' ? (u - 0.5) * -60 : id === 's5' ? (u - 0.5) * 30 : 0;
      kb.setAttribute('transform', `translate(458 483) scale(${1.0 + 0.06 * u}) translate(${-458 + pan} -483)`);
    });

    // --- palmiers : balancement lent ---
    palms.forEach((p, i) => {
      const cr = $('.crown', p), cx = +cr.dataset.cx, cy = +cr.dataset.cy;
      cr.setAttribute('transform', `rotate(${Math.sin(t * 1.4 + i * 1.7) * 3.2} ${cx} ${cy})`);
      p.setAttribute('transform', `rotate(${Math.sin(t * 0.9 + i) * 0.8} ${p.dataset.bx} ${p.dataset.by})`);
    });
    // --- soleil et nuages ---
    $('#f-sun circle').setAttribute('r', 220 + Math.sin(t * 2) * 12);
    $$('#p-clouds .cloud').forEach((c, i) => c.setAttribute('transform', `translate(${(t - 6) * (14 + i * 8)} 0)`));
    // --- eau : reflets et étincelles ---
    caustEls.forEach((pl, k) => {
      const y0 = 672 + k * 34; let pts = '';
      for (let x = -20; x <= 940; x += 28) pts += `${x},${(y0 + Math.sin(x * 0.03 + t * 2.4 + k) * 5 + Math.sin(x * 0.011 - t * 1.3 + k * 2) * 4).toFixed(2)} `;
      pl.setAttribute('points', pts);
    });
    sparkEls.forEach((el, i) => {
      const s = sparks[i], v = Math.max(0, Math.sin(t * 3 + s.ph)) ** 3;
      el.setAttribute('transform', `translate(${s.x} ${s.y}) scale(${(0.3 + v).toFixed(3)})`);
      el.setAttribute('opacity', (v * 0.9).toFixed(3));
    });
    $('#count').textContent = Math.round(counter.n);
    // --- chambre : lampe qui respire ---
    $('#r-glow').setAttribute('r', 150 + Math.sin(t * 2.2) * 10);
    // --- scène : faisceaux qui balaient sur la grille ---
    $$('#e-beams .beam').forEach((b) => {
      const x = +b.dataset.x, i = +b.dataset.i, sw = Math.sin(t * Math.PI * 0.5 + i * 1.3) * 150;
      b.setAttribute('points', `${x - 6},74 ${x + 6},74 ${x + sw + 60},840 ${x + sw - 60},840`);
    });
    $$('#e-haze .haze').forEach((h, i) => h.setAttribute('transform', `translate(${Math.sin(t * 0.5 + i) * 40} 0)`));

    // --- CTA plein écran (arche) + avancée lente vers la caméra ---
    const pCta = archP(t, 21.25, 22.0);
    setArch($('#cta'), pCta, 540, 1930, 2700, 3400);
    if (!line) line = drawArchLine(pCta, false, 540, 1930, 2700, 3400);
    $('#page').style.visibility = pCta >= 1 ? 'hidden' : $('#page').style.visibility;
    $('#cta-in').style.transform = `scale(${1 + 0.03 * sine((t - 21.5) / 3.5)})`;
    $$('#cta .pat, #hook .pat').forEach((p) => p.setAttribute('transform', `translate(0 ${-t * 6})`));
    archLine.style.visibility = line ? 'visible' : 'hidden';
  }

  // ------------------------------------------------------------------
  // API : seek(t) pour le rendu, lecture temps réel pour la prévisualisation
  // ------------------------------------------------------------------
  function seek(t) { tl.seek(t, false); update(t); }

  function guides() {
    const g = $('#guides'), s = W.safe;
    g.innerHTML = `<div style="left:0;top:0;width:1080px;height:${s.top}px"></div>
      <div style="left:0;bottom:0;width:1080px;height:${s.bottom}px"></div>
      <div style="right:0;top:0;width:${s.right}px;height:1920px"></div>
      <div style="left:0;top:0;width:${s.left}px;height:1920px"></div>`;
  }

  const ready = document.fonts.ready.then(() => {
    build();
    seek(0);
    window.__ready = true;
  });

  window.__film = { seek, ready, duration: () => tl.duration(), fps: FPS, cues: CUES, markers: MARKERS };

  // prévisualisation
  const params = new URLSearchParams(location.search);
  if (params.has('render')) { document.body.classList.add('render'); return; }
  guides();
  const stage = $('#stage');
  const fitStage = () => { const k = Math.min((innerHeight - 60) / 1920, innerWidth / 1080); stage.style.transform = `scale(${k})`; };
  addEventListener('resize', fitStage); fitStage();
  const play = $('#play'), scrub = $('#scrub'), time = $('#time'), safeBox = $('#showSafe');
  $('#guides').classList.toggle('on', safeBox.checked);
  safeBox.onchange = () => $('#guides').classList.toggle('on', safeBox.checked);
  let playing = false, t0 = 0, start = 0, cur = 0;
  function show(t) { cur = t; seek(t); scrub.value = Math.round(t * FPS); time.textContent = t.toFixed(2) + ' s · image ' + Math.round(t * FPS); }
  ready.then(() => {
    show(0);
    play.onclick = () => { playing = !playing; play.textContent = playing ? '❚❚' : '▶︎'; if (playing) { start = performance.now(); t0 = cur >= DUR ? 0 : cur; requestAnimationFrame(loop); } };
    scrub.oninput = () => { playing = false; play.textContent = '▶︎'; show(scrub.value / FPS); };
    addEventListener('keydown', (e) => { if (e.code === 'Space') play.onclick(); });
    function loop(now) { if (!playing) return; const t = t0 + (now - start) / 1000; if (t >= DUR) { show(DUR); playing = false; play.textContent = '▶︎'; return; } show(t); requestAnimationFrame(loop); }
  });
})();
