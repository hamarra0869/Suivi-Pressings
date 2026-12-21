// Le Wafou · film S10 « Le son d'abord » · 9:16, 15 s, 30 i/s.
// Trois gros plans sonores (grésillement, glaçons, clapotis) qui s'ouvrent l'un sur l'autre par une arche
// de banco, recul sur la façade, silence, bloc Réservation, puis l'arche ramène le premier plan :
// la dernière image est la première, la vidéo boucle sans couture.
// Tout est une fonction du temps t : seek(t) = timeline GSAP positionnée + update(t).
(function () {
  const W = window.WAFOU, F = W.s10, SC = window.WAFOU_SCENES, C = W.colors;
  const FPS = F.fps, BEAT = 60 / W.bpm, DUR = F.duration;
  const $ = (q, r = document) => r.querySelector(q);
  const $$ = (q, r = document) => Array.from(r.querySelectorAll(q));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, u) => a + (b - a) * u;
  const { spring, fit, pattern } = window.WAFOU_COMMUN;

  const SP = spring();
  const SPsoft = spring({ stiffness: 120, damping: 0.86 });
  const IO = gsap.parseEase('power3.inOut');
  const OUT = 'power3.in';
  const easeOut2 = (u) => 1 - (1 - clamp(u)) ** 2; // vitesse maximale au départ : l'image 0 bouge déjà

  // ------------------------------------------------------------------
  // Plans : zoom arrière depuis un très gros plan (point focal f0) vers le plan large (point focal f1).
  // a0 = début du mouvement (peut précéder 0 : le plan 1 est déjà lancé à l'image 0), b = fin.
  // ------------------------------------------------------------------
  const SHOTS = [
    { id: 's1', img: 'assiette', a0: -0.75, b: 4.0, z0: 1.7, z1: 1.0, f0: [0.5, 0.58], f1: [0.5, 0.5] },
    { id: 's2', img: 'cocktails', a0: 3.25, b: 7.25, z0: 1.6, z1: 1.0, f0: [0.73, 0.4], f1: [0.6, 0.55] },
    { id: 's3', img: 'piscine', a0: 6.5, b: 10.25, z0: 1.45, z1: 1.0, f0: [0.42, 0.8], f1: [0.36, 0.6] },
    { id: 's4', img: 'facade', a0: 9.25, b: 11.35, z0: 1.3, z1: 1.0, f0: [0.19, 0.85], f1: [0.3, 0.6] },
  ];
  const SWAPS = { s2: 3.5, s3: 6.75, s4: 9.5 };          // milieu de chaque arche interne
  const CTA_A = 10.55, CTA_B = 11.3;                      // arche plein écran vers le bloc Réservation
  const LOOP_A = 14.25, LOOP_B = DUR;                     // arche plein écran qui ramène le plan 1
  const SILENCE = [10.9, 11.3];                           // silence volontaire avant l'impact
  const IW = 916, IH = 966;

  SHOTS.forEach((s) => {
    const d = document.createElement('div');
    d.className = 'shot';
    d.innerHTML = `<img src="../assets/photos/${s.img}.jpg" alt="">`;
    $('#' + s.id).appendChild(d);
    s.el = d; s.im = $('img', d);
  });

  $('#btn-label').textContent = F.cta.toUpperCase();
  if (!W.demoBadge) $('#demo').remove();
  pattern($('#cta .pattern'), '#C98A0C', 0.35);

  // ------------------------------------------------------------------
  // Timeline (texte, bloc Réservation) et partition sonore
  // ------------------------------------------------------------------
  const tl = gsap.timeline({ paused: true, defaults: { ease: SP } });
  const CUES = [], MARKERS = [], BEDS = [];
  const cue = (t, id, gain = 0) => CUES.push({ t: +t.toFixed(4), id, gain });
  // nappe : fichier de assets/sons-generes, joué de `from` pendant `dur` à partir de t, avec fondus
  const bed = (t, file, from, dur, gain, fadeIn, fadeOut) => BEDS.push({ t, file, from, dur, gain, fadeIn, fadeOut });
  const mark = (t, label) => MARKERS.push({ t, frame: Math.round(t * FPS), beat: +(t / BEAT).toFixed(2), label });

  function writeIn(el, at, dur = 0.75) {
    tl.fromTo(el, { clipPath: 'inset(-20% 100% -40% -4%)' }, { clipPath: 'inset(-20% -4% -40% -4%)', duration: dur, ease: 'power2.inOut' }, at);
    tl.fromTo(el, { y: 18 }, { y: 0, duration: dur, ease: SP }, at);
  }
  const blockOut = (blk, at) => tl.to(blk, { y: -40, opacity: 0, duration: 0.25, ease: OUT }, at);
  const capIn = (s, at) => tl.fromTo(`.cap[data-s="${s}"] span`, { y: 112 }, { y: 0, duration: 0.75, ease: SP }, at);
  const capOut = (s, at) => tl.to(`.cap[data-s="${s}"] span`, { y: -112, duration: 0.25, ease: OUT }, at);
  function swap(from, to, at) {
    blockOut(`.blk[data-s="${from}"]`, at - 0.3);
    capOut(from, at - 0.25);
    capIn(to, at + 0.05);
    writeIn($(`.blk[data-s="${to}"] .script`), at + 0.4);
    mark(at - 0.25, `arche : plan ${from} → plan ${to}`);
  }

  function build() {
    $$('.blk .script').forEach((e) => fit(e));
    $$('.blk').forEach((b) => gsap.set(b, { visibility: 'visible', opacity: 1 }));
    gsap.set('.blk .script', { clipPath: 'inset(-20% 100% -40% -4%)' });
    gsap.set('.cap span', { y: 112 });

    // Plan 1 · grésillement (déjà lancé à l'image 0)
    mark(0, 'Plan 1 : crevettes qui grésillent');
    capIn(1, 0.2);
    writeIn($('.blk[data-s="1"] .script'), 0.45);

    // Plan 2 · glaçons : le son arrive 0,5 s avant l'image (pont sonore)
    swap(1, 2, SWAPS.s2);
    mark(SWAPS.s2, 'Plan 2 : cocktails qui tintent');
    cue(SWAPS.s2 - 0.45, 'asmr-glacons', 0);
    cue(SWAPS.s2 + 0.45, 'foley-glass-touch', -6);

    // Plan 3 · clapotis
    swap(2, 3, SWAPS.s3);
    mark(SWAPS.s3, 'Plan 3 : piscine qui clapote');
    cue(SWAPS.s3 + 0.1, 'props-splash', -8);

    // Plan 4 · façade : le jardin prend le dessus
    swap(3, 4, SWAPS.s4);
    mark(SWAPS.s4, 'Plan 4 : façade, recul');

    // Silence puis impact : bloc Réservation
    blockOut('.blk[data-s="4"]', CTA_A - 0.05);
    capOut(4, CTA_A);
    mark(SILENCE[0], 'silence volontaire');
    mark(CTA_B, 'impact : logo');
    tl.fromTo('#card', { scale: 0.7, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 0.75, ease: SP }, CTA_B - 0.2);
    tl.fromTo('#logo', { scale: 1.12, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 1.0, ease: SPsoft }, CTA_B - 0.05);
    cue(CTA_B, 'sting-warm-short', 4);
    tl.fromTo('#btn', { scaleX: 0, transformOrigin: '50% 50%' }, { scaleX: 1, duration: 0.75, ease: SP }, 11.9);
    tl.fromTo('#btn-label', { yPercent: 140 }, { yPercent: 0, duration: 0.75 }, 12.05);
    cue(12.0, 'click-clap-soft', -2);
    tl.fromTo('#btn-shine', { left: -200 }, { left: 1000, duration: 0.75, ease: 'power2.inOut' }, 13.0);
    cue(13.3, 'shimmer-short-soft', -8);
    mark(LOOP_A, 'arche : retour au plan 1 (boucle)');

    // Nappes : ambiance continue + les trois gros plans sonores, qui se chevauchent sous les arches.
    // Le grésillement de la fin (14,35 – 15 s) est la portion du fichier qui précède celle de l'image 0 :
    // en boucle, le son continue sans raccord audible.
    const G0 = 0.65;
    bed(0, 'asmr-ambiance', 0, DUR, -2, 0, 0);
    bed(0, 'asmr-gresillement', G0, 3.95, 0, 0, 0.5);
    bed(DUR - G0, 'asmr-gresillement', 0, G0, -2.5, 0.12, 0);
    bed(SWAPS.s3 - 0.6, 'asmr-clapotis', 2.0, 3.9, -1, 0.35, 0.5);
    tl.set({}, {}, DUR);
  }

  // ------------------------------------------------------------------
  // Mouvements continus (fonctions pures de t)
  // ------------------------------------------------------------------
  const archLine = $('#archline');
  const archP = (t, a, b) => IO(clamp((t - a) / (b - a)));

  function setArch(el, p, cx, base, wmax, hmax) {
    if (p <= 0) { el.style.visibility = 'hidden'; el.style.clipPath = ''; return; }
    el.style.visibility = 'visible';
    el.style.clipPath = p >= 1 ? '' : `path('${SC.archD(cx, base, Math.max(wmax * p, 1), Math.max(hmax * p, 1))}')`;
  }
  // liseré ocre : la couleur des portes en arche des façades du Wafou
  function drawArchLine(p, inner, cx, base, wmax, hmax) {
    if (p <= 0 || p >= 1) return false;
    archLine.setAttribute('d', SC.archD(cx, base, wmax * p, hmax * p));
    archLine.setAttribute('stroke', C.ochre);
    archLine.setAttribute('opacity', (1 - p) ** 0.6);
    archLine.setAttribute('transform', inner ? 'translate(82 202)' : '');
    archLine.setAttribute('clip-path', inner ? 'url(#ic)' : '');
    return true;
  }

  // image couvrant le cadre, zoom z autour du point focal (fx, fy), sans jamais découvrir de bord
  function place(s, z, fx, fy) {
    const w = s.im.naturalWidth, h = s.im.naturalHeight;
    const k = Math.max(IW / w, IH / h) * z;
    let x = IW / 2 - fx * w * k, y = IH / 2 - fy * h * k;
    x = clamp(x, IW - w * k, 0); y = clamp(y, IH - h * k, 0);
    s.im.style.transformOrigin = '0 0';
    s.im.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${k.toFixed(5)})`;
  }
  function shotAt(s, tau) {
    const u = easeOut2((tau - s.a0) / (s.b - s.a0));
    place(s, lerp(s.z0, s.z1, u), lerp(s.f0[0], s.f1[0], u), lerp(s.f0[1], s.f1[1], u));
  }

  function update(t) {
    const loop = t >= LOOP_A;
    // scènes : plan 1 au début et pendant le retour de boucle, puis arches internes
    SHOTS.forEach((s, i) => {
      const el = $('#' + s.id);
      if (i === 0) {
        const on = t <= SWAPS.s2 + 0.55 || loop;
        el.style.visibility = on ? 'visible' : 'hidden';
        s.el.style.display = on ? 'block' : 'none';
        if (on) shotAt(s, loop ? t - DUR : t);
        return;
      }
      const sw = SWAPS[s.id], next = SHOTS[i + 1];
      const end = next ? SWAPS[next.id] + 0.55 : CTA_B + 0.05;
      const on = !loop && t >= sw - 0.26 && t <= end;
      s.el.style.display = on ? 'block' : 'none';
      if (!on) { el.style.visibility = 'hidden'; return; }
      setArch(el, archP(t, sw - 0.25, sw + 0.5), 458, 976, 2100, 2500);
      shotAt(s, t);
    });
    let line = false;
    for (const s of SHOTS.slice(1)) {
      const sw = SWAPS[s.id];
      if (!line && t > sw - 0.25 && t < sw + 0.5) line = drawArchLine(archP(t, sw - 0.25, sw + 0.5), true, 458, 976, 2100, 2500);
    }

    // bloc Réservation (arche plein écran) puis retour de la page par-dessus pour boucler
    const pCta = archP(t, CTA_A, CTA_B);
    setArch($('#cta'), pCta, 540, 1930, 2700, 3400);
    if (!line) line = drawArchLine(pCta, false, 540, 1930, 2700, 3400);
    const page = $('#page');
    page.classList.toggle('loop', loop);
    if (loop) {
      const pL = archP(t, LOOP_A, LOOP_B);
      setArch(page, pL, 540, 1930, 2700, 3400);
      if (!line) line = drawArchLine(pL, false, 540, 1930, 2700, 3400);
    } else {
      page.style.clipPath = '';
      page.style.visibility = pCta >= 1 ? 'hidden' : 'visible';
    }
    $('#cta-in').style.transform = `scale(${1 + 0.03 * IO(clamp((t - CTA_B) / (DUR - CTA_B)))})`;
    $$('#cta .pat').forEach((p) => p.setAttribute('transform', `translate(0 ${-t * 6})`));
    archLine.style.visibility = line ? 'visible' : 'hidden';
  }

  // ------------------------------------------------------------------
  // API (scripts/check, stills, render)
  // ------------------------------------------------------------------
  function seek(t) { tl.seek(Math.min(t, DUR), false); update(t); }

  const imgs = $$('img');
  const ready = Promise.all([document.fonts.ready, ...imgs.map((i) => i.decode())]).then(() => {
    build();
    seek(0);
    window.__ready = true;
  });
  window.__film = { seek, ready, duration: () => tl.duration(), fps: FPS, cues: CUES, markers: MARKERS,
    beds: BEDS, mute: [SILENCE] };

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
    // en aperçu, la lecture boucle comme sur TikTok
    play.onclick = () => { playing = !playing; play.textContent = playing ? '❚❚' : '▶︎'; if (playing) { start = performance.now(); t0 = cur; requestAnimationFrame(loop); } };
    scrub.oninput = () => { playing = false; play.textContent = '▶︎'; show(scrub.value / FPS); };
    addEventListener('keydown', (e) => { if (e.code === 'Space') play.onclick(); });
    function loop(now) { if (!playing) return; show((t0 + (now - start) / 1000) % DUR); requestAnimationFrame(loop); }
  });
})();
