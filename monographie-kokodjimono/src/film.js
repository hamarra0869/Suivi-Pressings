// Kokodjimono · « Le cahier d'enquête » · 9:16, 60 s, 30 i/s.
// Un cahier d'écolier s'ouvre sur le plan de la monographie en 4 chapitres. Chaque page garde ses cases vides
// et ses questions au crayon : rien n'est affirmé que le plan ne dise déjà, le reste est à demander aux doyens.
// Tout est une fonction du temps t : seek(t) = timeline GSAP positionnée + update(t) pour le crayon.
(function () {
  const K = window.KOKO_COMMUN, V = window.KOKO_VOIX;
  const FPS = 30, DUR = 60;
  const SAFE = { left: 60, top: 150, right: 140, bottom: 180 }; // zones TikTok (texte important interdit au-delà)
  window.KOKO = { safe: SAFE, fps: FPS, duration: DUR };
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];

  const SP = K.spring();                    // ressort amorti (dépassement ≈ 4 %)
  const SPS = K.spring({ stiffness: 120, damping: 0.85 });
  const OUT = 'power2.in';
  const CUES = [], MARKERS = [];
  const cue = (t, id, gain = 0) => CUES.push({ t: +t.toFixed(3), id, gain });
  const mark = (t, label) => MARKERS.push({ t, frame: Math.round(t * FPS), beat: +(t / 0.5).toFixed(2), label });

  let tl, PAGES;
  const WRITES = [];                        // passages du crayon : { t0, dur, x0, x1, y }
  let REST = null;                          // crayon posé à la fin

  // géométrie d'un texte (px de la scène, hors mise à l'échelle de l'aperçu)
  function textBox(el) {
    const st = $('#stage').getBoundingClientRect(), k = st.width / 1080;
    const r = document.createRange(); r.selectNodeContents(el);
    const q = r.getBoundingClientRect(), b = el.getBoundingClientRect();
    return { x0: (q.left - st.left) / k, x1: (q.right - st.left) / k, y: (q.bottom - st.top) / k - 0.18 * q.height / k,
      w: q.width / k, elW: b.width / k, left: (q.left - b.left) / k, yc: (q.top + q.height / 2 - st.top) / k };
  }

  // écriture : le texte se découvre de gauche à droite, le crayon suit le bord
  function write(el, t0, dur, sound = 'writing-pencil-write', gain = 0) {
    const g = textBox(el);
    const clip = (p) => `inset(-30px ${Math.max(0, g.elW - g.left - p * g.w).toFixed(1)}px -30px -30px)`;
    const o = { p: 0 };
    tl.set(el, { clipPath: clip(0) }, 0);
    tl.to(o, { p: 1, duration: dur, ease: 'none', onUpdate: () => { el.style.clipPath = clip(o.p); } }, t0);
    WRITES.push({ t0, dur, x0: g.x0, x1: g.x1, y: g.y });
    if (sound) cue(t0, sound, gain);
  }

  // dessin au trait puis lavis
  function draw(svg, t0, dur, sound = 'writing-pencil-draw') {
    const els = $$('path,rect,circle,ellipse', svg);
    els.forEach((e) => { e.setAttribute('pathLength', '1'); e.style.strokeDasharray = '1 1'; });
    tl.fromTo(els, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: dur * 0.7, ease: 'power1.inOut', stagger: (dur * 0.3) / Math.max(1, els.length) }, t0);
    tl.fromTo(svg, { '--fill': 0 }, { '--fill': 1, duration: 0.5, ease: 'power2.out' }, t0 + dur * 0.6);
    if (sound) cue(t0, sound);
  }

  const pop = (el, t, sound, gain = 0) => {
    tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power2.out' }, t);
    tl.fromTo(el, { y: 26 }, { y: 0, duration: 0.55, ease: SP }, t);
    if (sound) cue(t, sound, gain);
  };

  // tourner une page : rotation autour de la reliure, puis la page disparaît
  function turn(page, t, dur = 0.85) {
    tl.fromTo(page, { rotationY: 0 }, { rotationY: -178, duration: dur, ease: 'power2.inOut' }, t);
    tl.set(page, { attr: { 'data-tourne': 1 } }, t + 0.01);   // texte en mouvement de page : ignoré par le contrôle des zones
    tl.set(page, { visibility: 'hidden' }, t + dur);
    cue(t, 'props-page-turn', 1);
  }
  const tab = (i, t0, t1) => {
    const el = $(`.tab.t${i}`);
    tl.fromTo(el, { x: 0 }, { x: 22, duration: 0.6, ease: SP }, t0);
    if (t1) tl.to(el, { x: 0, duration: 0.5, ease: 'power2.inOut' }, t1);
  };

  function build() {
    // titres ajustés à la largeur utile
    ['#t0', '#t1', '#t2', '#t3', '#t4', '#fin-title', '#fin-title2'].forEach((q) => K.fit($(q), 770, 70));
    K.fit($('#cover-title'), 680, 90);

    PAGES = K.buildCaptions(V, $('#subs'));
    K.fitCaptions(PAGES);
    tl = gsap.timeline({ paused: true });

    // ---------- 0 · couverture (0 – 4,7 s) ----------
    mark(0, 'couverture');
    cue(0, 'foley-paper-slide');
    write($('#cover-title'), 0.22, 1.05);

    // ---------- 1 · sommaire (4,7 – 11,2 s) ----------
    turn($('#cover'), 4.7, 0.95);
    mark(4.7, 'sommaire');
    write($('#t0'), 5.55, 0.8);
    $$('#toc li').forEach((li, i) => pop(li, 7.6 + i * 0.4, 'writing-pencil-tick', -2));
    pop($('#defn'), 9.5);

    // ---------- 2 · chapitre 1, le pays (10,3 – 20,3 s) ----------
    turn($('#p0'), 10.3);
    mark(10.3, 'chapitre 1');
    tab(1, 10.6, 20.3);
    write($('#t1'), 11.2, 0.7);
    draw($('#schema'), 12.2, 1.6);
    pop($('#sch-1'), 12.6); pop($('#sch-2'), 13.0); pop($('#sch-3'), 13.4);
    pop($('#sch-4'), 13.9, 'foley-card-touch', 2);
    tl.fromTo('#schema circle:last-of-type', { scale: 1, transformOrigin: '50% 50%' }, { scale: 1.35, duration: 0.6, ease: 'sine.inOut', yoyo: true, repeat: 3 }, 14.0);
    const l1 = $$('#l1 li');
    pop(l1[0], 14.45); pop(l1[1], 15.6); pop(l1[2], 16.2);
    write($('#sch-5'), 17.3, 0.8);
    write($('#l1 li:nth-child(2) .pencil'), 18.5, 0.8);

    // ---------- 3 · chapitre 2, les origines (20,3 – 30,3 s) ----------
    turn($('#p1'), 20.3);
    mark(20.3, 'chapitre 2');
    tab(2, 20.6, 30.3);
    write($('#t2'), 21.4, 0.9);
    draw($('#arbre'), 22.6, 1.3);
    pop($('#arbre-root'), 23.2);
    $$('#p2 .arbre-q').forEach((q, i) => pop(q, 23.9 + i * 0.22, i ? null : 'writing-pencil-tick'));
    const q2 = $$('#q2 li');
    pop(q2[0], 24.5); pop(q2[1], 24.9); pop(q2[2], 26.2);
    // entourer la question du nom
    const nq = textBox($('#nom-q')), rond = $('#rond'), pg = $('#p2').getBoundingClientRect(), st = $('#stage').getBoundingClientRect();
    const k = st.width / 1080, px = (pg.left - st.left) / k, py = (pg.top - st.top) / k;
    gsap.set(rond, { left: nq.x0 - px - 34, top: nq.yc - py - 55, width: nq.w + 68 });
    const rp = $('path', rond); rp.setAttribute('pathLength', '1'); rp.style.strokeDasharray = '1 1';
    tl.fromTo(rp, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, ease: 'power1.inOut' }, 26.9);
    cue(26.9, 'writing-pencil-draw', -2);
    pop(q2[3], 27.8);
    write($('#q2 li:nth-child(4) .pencil'), 28.1, 0.9);
    tl.fromTo('#verif', { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: 0.45, ease: SP }, 29.2);
    cue(29.2, 'props-book-close', -3);

    // ---------- 4 · chapitre 3, la vie du village (30,3 – 41,3 s) ----------
    turn($('#p2'), 30.3);
    mark(30.3, 'chapitre 3');
    tab(3, 30.6, 41.3);
    write($('#t3'), 31.35, 1.1);
    [['#c-a', 33.3], ['#c-b', 35.1], ['#c-c', 36.45], ['#c-d', 37.2]].forEach(([q, t], i) => {
      const c = $(q);
      tl.fromTo(c, { opacity: 0 }, { opacity: 1, duration: 0.15, ease: 'power2.out' }, t);
      tl.fromTo(c, { y: -60, rotation: i % 2 ? 4 : -4 }, { y: 0, rotation: i % 2 ? 1 : -1, duration: 0.6, ease: SP }, t);
      cue(t + 0.22, i ? 'foley-card-touch' : 'props-tape', i ? 2 : -2);
      draw($('svg', c), t + 0.3, 0.9, null);
      write($('.cq', c), t + 0.9, 0.7, i === 0 ? 'writing-pencil-write' : null);
    });

    // ---------- 5 · chapitre 4, l'économie (41,3 – 50,6 s) ----------
    turn($('#p3'), 41.3);
    mark(41.3, 'chapitre 4');
    tab(4, 41.6, 50.6);
    write($('#t4'), 42.35, 0.9);
    pop($('#lab-viv'), 43.4);
    const f1 = $$('#crops1 figure'), f2 = $$('#crops2 figure');
    [[f1[0], 43.75], [f1[1], 44.5], [f1[2], 45.2], [f2[0], 45.85], [f2[1], 46.6]].forEach(([f, t]) => {
      draw($('svg', f), t, 0.8, 'writing-pencil-draw');
      pop($('figcaption', f), t + 0.15);
    });
    pop($('#lab-rente'), 45.5);
    const el = $$('#eco-list li');
    pop(el[0], 47.45); pop(el[1], 47.95); pop(el[2], 48.8);
    write($('#eco-list .pencil'), 49.5, 0.6);

    // ---------- 6 · à compléter ensemble (50,6 – 60 s) ----------
    turn($('#p4'), 50.6);
    mark(50.6, 'fin');
    write($('#fin-title'), 51.25, 0.8);
    write($('#fin-title2'), 52.1, 0.65, null);
    pop($('#fin-sub'), 52.9);
    $$('#fin-list li').forEach((li, i) => pop(li, 53.4 + i * 0.4, 'writing-pencil-tick', -2));
    pop($('#fin-sign'), 55.3);
    // les 4 onglets ressortent ensemble sur « ensemble »
    [1, 2, 3, 4].forEach((i) => tl.fromTo(`.tab.t${i}`, { x: 0 }, { x: 22, duration: 0.6, ease: SP }, 58.9 + (i - 1) * 0.08));
    cue(58.95, 'sting-warm-short', -5);
    // crayon posé sur la ligne « Rédigé par » : la suite est à écrire
    const b = $('#fin-sign .blank').getBoundingClientRect();
    REST = { t0: 56.9, dur: 1.1, x: (b.left - st.left) / k + 8, y: (b.bottom - st.top) / k - 8 };
    cue(57.85, 'foley-card-touch', -1);

    // le cahier se pose (après toutes les mesures, faites cahier immobile)
    tl.fromTo('#book', { y: 70, rotation: -1.2 }, { y: 0, rotation: 0, duration: 1.0, ease: SPS }, 0);

    // sous-titres mot à mot
    K.animateCaptions(tl, PAGES, { SP, OUT, C: {}, ctaId: null });
    tl.set({}, {}, DUR);
  }

  // crayon : entre, suit l'écriture avec un léger tremblé, ressort ; à la fin se pose
  const pencil = $('#pencil');
  const ease = (p) => 1 - Math.pow(1 - p, 3), easeIn = (p) => p * p * p;
  function placePencil(x, y, a) {
    pencil.style.transform = `translate(${x.toFixed(1)}px, ${(y - 30).toFixed(1)}px) rotate(${a.toFixed(2)}deg)`;
    pencil.style.transformOrigin = '0 30px';
  }
  function update(t) {
    let shown = false;
    for (const w of WRITES) {
      const a = w.t0 - 0.35, b = w.t0 + w.dur + 0.4;
      if (t < a || t > b) continue;
      shown = true;
      if (t < w.t0) { const p = ease((t - a) / 0.35); placePencil(w.x0 + 260 * (1 - p), w.y + 420 * (1 - p), -38); }
      else if (t <= w.t0 + w.dur) {
        const p = (t - w.t0) / w.dur;
        placePencil(w.x0 + p * (w.x1 - w.x0), w.y + 7 * Math.sin(p * 38) - 5, -38 + 3 * Math.sin(p * 21));
      } else { const p = easeIn((t - w.t0 - w.dur) / 0.4); placePencil(w.x1 + 300 * p, w.y + 460 * p, -38); }
      break;
    }
    if (!shown && REST && t >= REST.t0) {
      const p = Math.min(1, (t - REST.t0) / REST.dur), e = SPS(p);
      placePencil(REST.x + 380 * (1 - e), REST.y + 520 * (1 - e), -24 - 14 * (1 - e));
      shown = true;
    }
    pencil.style.visibility = shown ? 'visible' : 'hidden';
  }

  function seek(t) { tl.seek(t, false); update(t); }

  const ready = document.fonts.ready.then(() => { build(); seek(0); window.__ready = true; });
  window.__film = { seek, ready, duration: () => tl.duration(), fps: FPS, cues: CUES, markers: MARKERS,
    voice: { file: V.file, segments: V.phrases.map((p) => ({ id: p.id, at: p.at, cut: p.cut })) } };

  // prévisualisation
  const params = new URLSearchParams(location.search);
  if (params.has('render')) { document.body.classList.add('render'); return; }
  const g = $('#guides'), sf = SAFE;
  g.innerHTML = `<div class="g" style="left:${sf.left}px;top:${sf.top}px;width:${1080 - sf.left - sf.right}px;height:${1920 - sf.top - sf.bottom}px"></div>`;
  const stage = $('#stage');
  const fitStage = () => { const k = Math.min((innerHeight - 60) / 1920, innerWidth / 1080); stage.style.transform = `scale(${k})`; };
  addEventListener('resize', fitStage); fitStage();
  const play = $('#play'), scrub = $('#scrub'), time = $('#time'), safeBox = $('#showSafe');
  scrub.max = DUR * FPS; scrub.step = 1;
  safeBox.onchange = () => g.classList.toggle('on', safeBox.checked);
  let playing = false, t0 = 0, start = 0, cur = 0;
  function show(t) { cur = t; seek(t); scrub.value = Math.round(t * FPS); time.textContent = t.toFixed(2) + ' s'; }
  ready.then(() => {
    show(0);
    play.onclick = () => { playing = !playing; play.textContent = playing ? '❚❚' : '▶'; if (playing) { start = performance.now(); t0 = cur >= DUR ? 0 : cur; requestAnimationFrame(loop); } };
    scrub.oninput = () => { playing = false; play.textContent = '▶'; show(scrub.value / FPS); };
    function loop(now) { if (!playing) return; const t = t0 + (now - start) / 1000; if (t >= DUR) { show(DUR); playing = false; return; } show(t); requestAnimationFrame(loop); }
  });
})();
