// Le Wafou · version courte « Buffet du dimanche » · 9:16, 15 s.
// Même grammaire que le film principal (cadre brun, bandeau, arche, bloc Réservation) en 3 plans.
// Tout est une fonction du temps t : seek(t) = timeline GSAP positionnée + update(t) pour les mouvements continus.
(function () {
  const W = window.WAFOU, B = W.buffet, SC = window.WAFOU_SCENES, C = W.colors, V = window.WAFOU_VOIX;
  const FPS = W.fps, BEAT = 60 / W.bpm, DUR = B.duration;
  const $ = (q, r = document) => r.querySelector(q);
  const $$ = (q, r = document) => Array.from(r.querySelectorAll(q));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const { spring, fit, tiles, pattern, buildCaptions, fitCaptions, animateCaptions } = window.WAFOU_COMMUN;

  // Courbes : ressort pour les entrées, Bézier in-out pour les transitions, power3.in pour les sorties.
  const SP = spring();
  const SPsoft = spring({ stiffness: 120, damping: 0.86 });
  const IO = gsap.parseEase('power3.inOut');
  const OUT = 'power3.in';
  const sine = (p) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(p));

  // ------------------------------------------------------------------
  // Plans : un par scène, zoom lent. Photos du site sans personne (scripts/prepare_photos.py).
  // ------------------------------------------------------------------
  const SCN = { s2: [2.0, 5.5], s3: [4.5, 7.75], s4: [6.5, 9.5] };
  const SWAPS = { s3: 4.75, s4: 6.75 };
  const SHOTS = { s2: 'assiette', s3: 'table-buffet', s4: 'diner' };
  const PAGE_A = 2.0, PAGE_B = 2.75, CTA_A = 8.75, CTA_B = 9.5;
  const IW = 916, IH = 966;

  const shots = Object.entries(SHOTS).map(([sid, img], i) => {
    const d = document.createElement('div');
    d.className = 'shot';
    d.innerHTML = `<img src="../assets/photos/${img}.jpg" alt="">`;
    $('#' + sid).appendChild(d);
    return { el: d, im: $('img', d), a: SCN[sid][0], b: SCN[sid][1], dir: i % 2 ? -1 : 1 };
  });

  $('#btn-label').textContent = B.cta.toUpperCase();
  $('#o-title').textContent = B.carte.titre;
  $('#o-detail').innerHTML = B.carte.detail + (B.carte.code ? ` · code <b>${B.carte.code}</b>` : '');
  if (!W.demoBadge) $('#demo').remove();
  pattern($('#cta .pattern'), '#C98A0C', 0.35);
  tiles($('#b-row'), 'DIMANCHE');

  const PAGES = buildCaptions(V, $('#subs'));

  // ------------------------------------------------------------------
  // Timeline
  // ------------------------------------------------------------------
  const tl = gsap.timeline({ paused: true, defaults: { ease: SP } });
  const CUES = [], MARKERS = [];
  const cue = (t, id, gain = 0) => CUES.push({ t: +t.toFixed(4), id, gain });
  const mark = (t, label) => MARKERS.push({ t, frame: Math.round(t * FPS), beat: +(t / BEAT).toFixed(2), label });

  function writeIn(el, at, dur = 0.75) {
    tl.fromTo(el, { clipPath: 'inset(-20% 100% -40% -4%)' }, { clipPath: 'inset(-20% -4% -40% -4%)', duration: dur, ease: 'power2.inOut' }, at);
    tl.fromTo(el, { y: 18 }, { y: 0, duration: dur, ease: SP }, at);
  }
  const blockOut = (blk, at) => tl.to(blk, { y: -40, opacity: 0, duration: 0.25, ease: OUT }, at);
  const capIn = (s, at) => tl.fromTo(`.cap[data-s="${s}"] span`, { y: 112 }, { y: 0, duration: 0.75, ease: SP }, at);
  const capOut = (s, at) => tl.to(`.cap[data-s="${s}"] span`, { y: -112, duration: 0.25, ease: OUT }, at);
  function sceneSwap(from, to, at) {
    blockOut(`.blk[data-s="${from}"]`, at - 0.3);
    capOut(from, at - 0.25);
    capIn(to, at + 0.05);
    cue(at + 0.125, 'whoosh-medium-soft', -1);
    cue(at + 0.25, 'click-clap-soft', -4);
    mark(at - 0.25, `T arche : S${from} → S${to}`);
  }

  const FLAP_LAND = (i) => 0.3 + i * 0.08; // la dernière lettre tombe à 0,86 s

  function build() {
    $$('.blk .script, #h-script, #c-script').forEach((e) => fit(e));
    fitCaptions(PAGES);
    $$('.blk').forEach((b) => gsap.set(b, { visibility: 'visible', opacity: 1 }));
    gsap.set('.blk .script, #h-script, #c-script', { clipPath: 'inset(-20% 100% -40% -4%)' });
    gsap.set('.cap span', { y: 112 });

    // ---------------- S1 · HOOK (0 – 2,75 s) ----------------
    mark(0, 'S1 hook : CHAQUE DIMANCHE');
    const flaps = $$('#b-row .tile');
    flaps.forEach((_, i) => cue(FLAP_LAND(i), 'mechanical-shutter-light', -9));
    tl.fromTo('#h-label', { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5 }, 0.05);
    tl.fromTo(flaps, { scale: 1 }, { keyframes: [{ scale: 1.07, duration: 0.12, ease: 'power2.out' }, { scale: 1, duration: 0.5, ease: SP }] }, 0.95);
    cue(0.95, 'mechanical-latch-light', -3);
    writeIn($('#h-script'), 1.0); cue(1.08, 'shimmer-short-soft', -4);
    tl.fromTo('#h-brand span', { yPercent: 120 }, { yPercent: 0, duration: 0.75 }, 1.45); cue(1.5, 'pop-small-in', -2);
    tl.fromTo('#hook-in', { scale: 1 }, { scale: 0.92, opacity: 0.55, duration: 0.75, ease: IO, transformOrigin: '50% 50%' }, PAGE_A);
    cue(PAGE_A + 0.375, 'whoosh-slow-medium', -2);
    mark(PAGE_A, 'T1 arche : ouverture sur l\'assiette');

    // ---------------- S2 · Gastronomie (2,0 – 5,5 s) ----------------
    capIn(2, 2.6); cue(2.75, 'click-clap-soft', -2);
    writeIn($('.blk[data-s="2"] .script'), 2.9); cue(3.0, 'shimmer-short-soft', -3);

    // ---------------- S3 · Thématiques (4,5 – 7,75 s) ----------------
    sceneSwap(2, 3, SWAPS.s3);
    writeIn($('.blk[data-s="3"] .script'), SWAPS.s3 + 0.4); cue(SWAPS.s3 + 0.5, 'shimmer-short-soft', -3);

    // ---------------- S4 · À volonté (6,5 – 9,5 s) ----------------
    sceneSwap(3, 4, SWAPS.s4);
    writeIn($('.blk[data-s="4"] .script'), SWAPS.s4 + 0.4); cue(SWAPS.s4 + 0.5, 'shimmer-short-soft', -3);

    // ---------------- S5 · CTA (8,75 – 15,0 s) ----------------
    blockOut('.blk[data-s="4"]', CTA_A - 0.05);
    capOut(4, CTA_A);
    mark(CTA_A, 'T arche : bloc Réservation');
    cue(CTA_A + 0.375, 'whoosh-slow-medium', -2);
    mark(CTA_B, 'S5 logo + CTA');
    tl.fromTo('#card', { scale: 0.7, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 0.75, ease: SP }, CTA_B - 0.25);
    tl.fromTo('#logo', { scale: 1.12, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 1.0, ease: SPsoft }, CTA_B - 0.1);
    cue(CTA_B, 'sting-warm-short', -2);
    writeIn($('#c-script'), 10.0); cue(10.1, 'shimmer-short-soft', -4);
    tl.fromTo('#btn', { scaleX: 0, transformOrigin: '50% 50%' }, { scaleX: 1, duration: 0.75, ease: SP }, 10.4);
    tl.fromTo('#btn-label', { yPercent: 140 }, { yPercent: 0, duration: 0.75 }, 10.55);
    cue(10.5, 'click-clap-soft', 0);
    tl.fromTo('#btn-shine', { left: -200 }, { left: 1000, duration: 0.75, ease: 'power2.inOut' }, 11.5);
    cue(11.8, 'shimmer-short-soft', -6);
    const pCard = 12.4;
    mark(pCard, 'Carte : chaque dimanche, buffet à volonté');
    tl.fromTo('#offer', { scaleX: 0, transformOrigin: '50% 50%' }, { scaleX: 1, duration: 0.75, ease: SP }, pCard);
    tl.fromTo('#o-title', { yPercent: 160, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.75 }, pCard + 0.15);
    tl.fromTo('#o-detail', { yPercent: 140, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.75 }, pCard + 0.3);
    cue(pCard + 0.1, 'data-number-land', -4);
    cue(pCard + 0.35, 'pop-small-in', -3);
    mark(DUR, 'fin');

    // ---------------- sous-titres ----------------
    animateCaptions(tl, PAGES, { SP, OUT, C, ctaId: 'cta' });
    tl.set({}, {}, DUR);
  }

  // ------------------------------------------------------------------
  // Mouvements continus (fonctions pures de t)
  // ------------------------------------------------------------------
  const archLine = $('#archline');
  const archP = (t, a, b) => IO(clamp((t - a) / (b - a)));
  const R = (s) => { const x = Math.sin(s * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const GLYPHS = 'ABCDEFGHIJKLMNOPRSTUVWXYZ';
  const WORD = 'DIMANCHE';
  const flapEls = $$('#b-row .tile');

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
    // S1 : volets qui défilent puis se figent lettre par lettre sur DIMANCHE
    flapEls.forEach((el, i) => {
      const land = FLAP_LAND(i), ch = $('.ch', el), flap = $('.flap', el);
      if (t < land) {
        ch.textContent = GLYPHS[Math.floor(R(Math.floor(t * 20 + i * 3) * 7 + i) * GLYPHS.length)];
        const ph = (t * 20 + i * 3) % 1;
        flap.style.transform = `scaleY(${Math.cos(ph * Math.PI) * 0.5 + 0.5})`;
        flap.style.opacity = 1;
      } else {
        ch.textContent = WORD[i];
        const q = clamp((t - land) / 0.12);
        flap.style.transform = `scaleY(${1 - q})`;
        flap.style.opacity = 1 - q;
      }
    });
    $('#hook-bg').style.transform = `scale(${1.04 + 0.04 * sine(t / 2.75)})`;

    // page : arche plein écran
    const pPage = archP(t, PAGE_A, PAGE_B);
    setArch($('#page'), pPage, 540, 1930, 2700, 3400);
    $('#hook').style.visibility = pPage >= 1 ? 'hidden' : 'visible';
    let line = drawArchLine(pPage, false, 540, 1930, 2700, 3400);

    // scènes : visibilité et arches internes
    Object.entries(SCN).forEach(([id, [a, b]]) => {
      const el = $('#' + id), inRange = t >= a - 0.01 && t <= b + 0.01;
      if (id === 's2') el.style.visibility = inRange && pPage > 0 ? 'visible' : 'hidden';
      else if (!inRange) el.style.visibility = 'hidden';
      else {
        const p = archP(t, SWAPS[id] - 0.25, SWAPS[id] + 0.5);
        setArch(el, p, 458, 976, 2100, 2500);
        if (!line) line = drawArchLine(p, true, 458, 976, 2100, 2500);
      }
    });

    // zoom lent sur chaque photo (Ken Burns), jamais d'image figée
    shots.forEach((s) => {
      const live = t >= s.a - 0.05 && t <= s.b + 0.05;
      s.el.style.display = live ? 'block' : 'none';
      if (!live) return;
      const u = sine((t - s.a) / (s.b - s.a));
      const w = s.im.naturalWidth, h = s.im.naturalHeight;
      const z = 0.88 + 0.06 * u;
      const dx = s.dir * 12 * (u - 0.5);
      s.im.style.transformOrigin = '0 0';
      s.im.style.transform = `translate(${(IW - w * z) / 2 + dx}px, ${(IH - h * z) / 2}px) scale(${z})`;
    });

    // CTA plein écran (arche) + avancée lente vers la caméra
    const pCta = archP(t, CTA_A, CTA_B);
    $('#subs').classList.toggle('oncta', t >= CTA_B);
    setArch($('#cta'), pCta, 540, 1930, 2700, 3400);
    if (!line) line = drawArchLine(pCta, false, 540, 1930, 2700, 3400);
    if (pCta >= 1) $('#page').style.visibility = 'hidden';
    $('#cta-in').style.transform = `scale(${1 + 0.03 * sine((t - CTA_B) / (DUR - CTA_B))})`;
    $$('#cta .pat').forEach((p) => p.setAttribute('transform', `translate(0 ${-t * 6})`));
    archLine.style.visibility = line ? 'visible' : 'hidden';
  }

  // ------------------------------------------------------------------
  // API (identique au film principal : utilisée par scripts/check, stills et render)
  // ------------------------------------------------------------------
  function seek(t) { tl.seek(t, false); update(t); }

  const imgs = $$('img');
  const ready = Promise.all([document.fonts.ready, ...imgs.map((i) => i.decode())]).then(() => {
    build();
    seek(0);
    window.__ready = true;
  });
  window.__film = { seek, ready, duration: () => tl.duration(), fps: FPS, cues: CUES, markers: MARKERS,
    voice: { file: V.file, segments: V.phrases.map((p) => ({ id: p.id, at: p.at, cut: p.cut })) } };

  // prévisualisation
  const params = new URLSearchParams(location.search);
  if (params.has('render')) { document.body.classList.add('render'); return; }
  const g = $('#guides'), sf = W.safe;
  g.innerHTML = `<div style="left:0;top:0;width:1080px;height:${sf.top}px"></div><div style="left:0;bottom:0;width:1080px;height:${sf.bottom}px"></div>
    <div style="right:0;top:0;width:${sf.right}px;height:1920px"></div><div style="left:0;top:0;width:${sf.left}px;height:1920px"></div>`;
  const stage = $('#stage');
  const fitStage = () => { const k = Math.min((innerHeight - 60) / 1920, innerWidth / 1080); stage.style.transform = `scale(${k})`; };
  addEventListener('resize', fitStage); fitStage();
  const play = $('#play'), scrub = $('#scrub'), time = $('#time'), safeBox = $('#showSafe');
  g.classList.toggle('on', safeBox.checked);
  safeBox.onchange = () => g.classList.toggle('on', safeBox.checked);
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
