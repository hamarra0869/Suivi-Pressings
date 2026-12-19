// Le Wafou · film 9:16 · moteur d'animation.
// Tout est une fonction du temps t : seek(t) = timeline GSAP positionnée + update(t) pour les mouvements continus
// (panoramiques, zooms lents, arches). Rendu image par image => sortie identique à chaque export.
(function () {
  const W = window.WAFOU, SC = window.WAFOU_SCENES, C = W.colors;
  const FPS = W.fps, BEAT = 60 / W.bpm, DUR = W.duration;
  const $ = (q, r = document) => r.querySelector(q);
  const $$ = (q, r = document) => Array.from(r.querySelectorAll(q));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

  // ------------------------------------------------------------------
  // Courbes : ressort amorti (dépassement ~4 %) pour les entrées, Bézier in-out pour
  // les transitions, power3.in pour les sorties. Aucun mouvement linéaire.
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
  const SP = spring();
  const SPsoft = spring({ stiffness: 120, damping: 0.86 });
  const IO = gsap.parseEase('power3.inOut');
  const OUT = 'power3.in';
  const sine = (p) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(p));

  // ------------------------------------------------------------------
  // Plans photo (images du site lewafou.com, préparées par scripts/prepare_photos.py)
  // at = début du plan (posé sur la grille), pan = décalage horizontal début -> fin (panoramas)
  // ------------------------------------------------------------------
  const SHOTS = {
    s2: [
      { img: 'facade', at: 2.0, pan: [-260, -980] },
      { img: 'paillote', at: 5.0, pan: [-1100, -1500] },
    ],
    s3: [
      { img: 'piscine', at: 6.25, pan: [-380, -980] },
      { img: 'jardin', at: 9.0 },
    ],
    s4: [
      { img: 'clubs', at: 10.25, label: 'CLUBS' },
      { img: 'luxes', at: 12.0, label: 'LUXES' },
      { img: 'suites', at: 13.0, label: 'SUITES' },
      { img: 'prestiges', at: 14.0, label: 'PRESTIGES' },
    ],
    s5: [
      { img: 'assiette', at: 14.25 },
      { img: 'diner', at: 16.5 },
    ],
    s6: [
      { img: 's-paillote', at: 18.25, label: 'PAILLOTE · 350 m²' },
      { img: 's-bandama', at: 19.0, label: 'BANDAMA · 135 m²' },
      { img: 's-comoe', at: 19.75, label: 'COMOÉ · 64 m²' },
      { img: 's-cavally', at: 20.5, label: 'CAVALLY · 25 m²' },
    ],
  };
  const SCN = { s2: [2.0, 7.0], s3: [6.25, 11.0], s4: [10.25, 15.0], s5: [14.25, 19.0], s6: [18.25, 22.5] };
  const CTA_A = 21.75, CTA_B = 22.5; // arche d'ouverture du bloc Réservation
  const SWAPS = { s3: 6.5, s4: 10.5, s5: 14.5, s6: 18.5 };
  const IW = 916, IH = 966, PH = 1060; // fenêtre du cadre, hauteur des images préparées

  Object.entries(SHOTS).forEach(([sid, list]) => {
    const host = $('#' + sid);
    list.forEach((s, i) => {
      s.end = i < list.length - 1 ? list[i + 1].at + 0.4 : SCN[sid][1];
      const d = document.createElement('div');
      d.className = 'shot';
      d.innerHTML = `<img src="../assets/photos/${s.img}.jpg" alt="">` + (s.label ? `<div class="chip txt">${s.label}</div>` : '');
      host.appendChild(d);
      s.el = d; s.im = $('img', d); s.chip = $('.chip', d);
    });
  });
  const ALL_SHOTS = Object.values(SHOTS).flat();

  $('#btn-label').textContent = W.cta.label.toUpperCase();
  $('#o-title').textContent = W.offre.titre;
  $('#o-detail').innerHTML = W.offre.detail + (W.offre.code ? ` · code <b>${W.offre.code}</b>` : '');

  // ------------------------------------------------------------------
  // Sous-titres mot à mot (voix off) : une page = 1 à 2 lignes, chaque mot apparaît quand il est dit
  // ------------------------------------------------------------------
  const V = window.WAFOU_VOIX, PAGES = [];
  V.phrases.forEach((ph) => {
    const t0 = ph.words[0][1];
    ph.len = ph.cut[1] - ph.cut[0];
    if (ph.show === false) return;
    let page = null;
    ph.tokens.forEach(([txt, wi, o = {}]) => {
      const at = +(ph.at + (ph.words[wi][1] - t0) - V.lead).toFixed(3);
      if (!page || o.br) {
        page = { el: document.createElement('div'), tks: [], at, ph };
        page.el.className = 'pg';
        $('#subs').appendChild(page.el);
        PAGES.push(page);
      }
      const sp = document.createElement('span');
      sp.className = 'tk txt' + (o.hl ? ' hl' : '');
      sp.innerHTML = (o.hl ? '<i class="bg"></i>' : '') + `<span class="tx">${txt}</span>`;
      page.el.append(sp, ' ');
      page.tks.push({ el: sp, at, hl: !!o.hl, count: !!o.count });
    });
  });
  PAGES.forEach((p, i) => {
    const n = PAGES[i + 1];
    p.end = n && n.ph === p.ph ? n.at - 0.04 : p.ph.hold ? null : p.ph.at + p.ph.len + 0.15;
  });
  if (!W.demoBadge) $('#demo').remove();

  // motif losangé (fond du bloc Réservation)
  (function pattern(svg, color, op) {
    let s = '';
    for (let y = -120; y < 2040; y += 240) for (let x = -120; x < 1200; x += 240) {
      const cx = x + ((y / 240) % 2 ? 120 : 0);
      for (let r = 1; r <= 3; r++) {
        const d = r * 34;
        s += `<path d="M${cx} ${y - d} L${cx + d} ${y} L${cx} ${y + d} L${cx - d} ${y}Z" fill="none" stroke="${color}" stroke-width="${r === 3 ? 10 : 6}" opacity="${op}"/>`;
      }
    }
    svg.innerHTML = `<g class="pat">${s}</g>`;
  })($('#cta .pattern'), '#C98A0C', 0.35);

  // tableau des arrivées
  function tiles(row, text) {
    row.innerHTML = [...text].map((ch) =>
      ch === ' ' ? `<div class="tile blank"></div>` : `<div class="tile"><div class="ch">${ch}</div><div class="flap"></div></div>`).join('');
  }
  tiles($('#row1'), 'ABIDJAN');
  tiles($('#row2'), '10 MIN');

  // une ligne de titre tient dans la largeur sûre (800 px), mesure en px de mise en page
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

  function build() {
    $$('.blk .script, #h-script, #c-script').forEach((e) => fit(e));
    $$('.blk').forEach((b) => gsap.set(b, { visibility: 'visible', opacity: 1 }));
    gsap.set('.blk .script, #h-script, #c-script', { clipPath: 'inset(-20% 100% -40% -4%)' });
    gsap.set('.cap span', { y: 112 });
    // pages de sous-titres : 2 lignes au plus dans 800 px
    PAGES.forEach((p) => {
      let fs = 60;
      while (p.el.offsetHeight > 2 * 84 + 2 && fs > 44) { fs -= 2; p.el.style.fontSize = fs + 'px'; }
    });
    gsap.set('.pg', { visibility: 'hidden' });

    // ---------- coupes entre plans d'une même scène : volet qui monte, centré sur le temps ----------
    Object.values(SHOTS).forEach((list) => list.forEach((s, i) => {
      if (i > 0) {
        tl.fromTo(s.el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.375, ease: IO }, s.at - 0.19);
      }
      if (s.chip) tl.fromTo(s.chip, { xPercent: -115, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.5, ease: SP }, s.at + (i ? 0.1 : 0.45));
    }));

    // ---------------- S1 · HOOK (0 – 2,75 s) ----------------
    mark(0, 'S1 hook : tableau des arrivées');
    const flaps = $$('#row2 .tile:not(.blank)');
    flaps.forEach((_, i) => cue(0.4 + i * 0.1, 'mechanical-shutter-light', -9));
    tl.fromTo(flaps, { scale: 1 }, { keyframes: [{ scale: 1.07, duration: 0.12, ease: 'power2.out' }, { scale: 1, duration: 0.5, ease: SP }] }, 1.0);
    cue(1.0, 'mechanical-latch-light', -3);
    writeIn($('#h-script'), 1.0); cue(1.08, 'shimmer-short-soft', -4);
    tl.fromTo('#h-brand span', { yPercent: 120 }, { yPercent: 0, duration: 0.75 }, 1.5); cue(1.55, 'pop-small-in', -2);
    tl.fromTo('#hook-in', { scale: 1 }, { scale: 0.92, opacity: 0.55, duration: 0.75, ease: IO, transformOrigin: '50% 50%' }, 2.0);
    cue(2.375, 'whoosh-slow-medium', -2);
    mark(2.0, 'T1 arche : ouverture sur la façade');

    // ---------------- S2 · Façade (2,0 – 7,0 s) ----------------
    mark(2.5, 'S2 façade · Bienvenue');
    capIn(2, 2.6); cue(2.75, 'click-clap-soft', -2);
    writeIn($('.blk[data-s="2"] .script'), 2.9); cue(3.0, 'shimmer-short-soft', -3);
    cue(5.0, 'whoosh-medium-soft', -6); mark(5.0, 'coupe : paillote');

    function sceneSwap(from, to, at) {
      blockOut(`.blk[data-s="${from}"]`, at - 0.3);
      capOut(from, at - 0.25);
      capIn(to, at + 0.05);
      cue(at + 0.125, 'whoosh-medium-soft', -1);
      cue(at + 0.25, 'click-clap-soft', -4);
      mark(at - 0.25, `T arche : S${from} → S${to}`);
    }

    // ---------------- S3 · Piscine (6,25 – 11,0 s) ----------------
    sceneSwap(2, 3, 6.5);
    mark(6.5, 'S3 piscine · Bain de soleil');
    writeIn($('.blk[data-s="3"] .script'), 6.9); cue(7.0, 'shimmer-short-soft', -3);
    cue(9.0, 'whoosh-medium-soft', -6); mark(9.0, 'coupe : jardin');

    // ---------------- S4 · Chambres (10,25 – 15,0 s) ----------------
    sceneSwap(3, 4, 10.5);
    mark(10.5, 'S4 hébergement : Clubs, Luxes, Suites, Prestiges');
    writeIn($('.blk[data-s="4"] .script'), 10.9); cue(11.0, 'shimmer-short-soft', -3);
    [12.0, 13.0, 14.0].forEach((at) => cue(at, 'click-clap-soft', -3));

    // ---------------- S5 · Restauration (14,25 – 19,0 s) ----------------
    sceneSwap(4, 5, 14.5);
    mark(14.5, 'S5 restauration');
    const rot = $$('.blk[data-s="5"] .rot .script');
    gsap.set(rot, { clipPath: 'none' });
    rot.forEach((el, i) => {
      const at = 15.0 + i * 0.5;
      tl.fromTo(el, { yPercent: 45, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: SP }, at - 0.05);
      if (i < rot.length - 1) tl.to(el, { yPercent: -45, opacity: 0, duration: 0.2, ease: OUT }, at + 0.25);
      cue(at, `tone-step-${i + 1}`, 0);
    });
    mark(16.5, 'coupe : dîner');

    // ---------------- S6 · Évènementiel (18,25 – 22,0 s) ----------------
    sceneSwap(5, 6, 18.5);
    mark(18.5, 'S6 évènementiel : 4 salles');
    writeIn($('.blk[data-s="6"] .script'), 18.9); cue(19.0, 'shimmer-short-soft', -3);
    [19.75, 20.5].forEach((at) => cue(at, 'mechanical-latch-light', -7));

    // ---------------- S7 · CTA + offre (21,75 – 27,0 s) ----------------
    blockOut('.blk[data-s="6"]', CTA_A - 0.05);
    capOut(6, CTA_A);
    mark(CTA_A, 'T6 arche : bloc Réservation');
    cue(CTA_A + 0.375, 'whoosh-slow-medium', -2);
    mark(CTA_B, 'S7 logo + CTA');
    tl.fromTo('#card', { scale: 0.7, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 0.75, ease: SP }, 22.25);
    tl.fromTo('#logo', { scale: 1.12, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 1.0, ease: SPsoft }, 22.4);
    cue(22.5, 'sting-warm-short', -2);
    writeIn($('#c-script'), 23.0); cue(23.1, 'shimmer-short-soft', -4);
    tl.fromTo('#btn', { scaleX: 0, transformOrigin: '50% 50%' }, { scaleX: 1, duration: 0.75, ease: SP }, 23.5);
    tl.fromTo('#btn-label', { yPercent: 140 }, { yPercent: 0, duration: 0.75 }, 23.65);
    cue(23.6, 'click-clap-soft', 0);
    tl.fromTo('#btn-shine', { left: -200 }, { left: 1000, duration: 0.75, ease: 'power2.inOut' }, 24.5);
    cue(24.8, 'shimmer-short-soft', -6);
    // l'offre arrive sur « au meilleur tarif »
    const pOffer = PAGES[PAGES.length - 1].at;
    mark(pOffer, 'Offre : meilleur tarif en direct');
    tl.fromTo('#offer', { scaleX: 0, transformOrigin: '50% 50%' }, { scaleX: 1, duration: 0.75, ease: SP }, pOffer - 0.1);
    tl.fromTo('#o-title', { yPercent: 160, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.75 }, pOffer + 0.05);
    tl.fromTo('#o-detail', { yPercent: 140, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.75 }, pOffer + 0.2);
    cue(pOffer, 'data-number-land', -4);
    cue(pOffer + 0.25, 'pop-small-in', -3);
    mark(DUR, 'fin');

    // ---------------- sous-titres ----------------
    PAGES.forEach((p) => {
      const onCta = p.ph.id === 'cta';
      tl.set(p.el, { visibility: 'visible' }, p.at - 0.02);
      p.tks.forEach((k) => {
        tl.fromTo(k.el, { opacity: 0 }, { opacity: 1, duration: 0.16, ease: 'power2.out' }, k.at);
        tl.fromTo(k.el, { y: 26, scale: 0.84 }, { y: 0, scale: 1, duration: 0.4, ease: SP }, k.at);
        if (k.hl) {
          tl.fromTo($('.bg', k.el), { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: 'power3.out' }, k.at + 0.06);
          if (onCta) tl.fromTo($('.tx', k.el), { color: C.dark }, { color: C.white, duration: 0.2, ease: 'power2.out' }, k.at + 0.1);
        }
        if (k.count) {
          tl.fromTo(counter, { n: 4 }, { n: 250, duration: 0.6, ease: 'power2.inOut' }, k.at + 0.08);
          cue(k.at + 0.08, 'data-countup-medium', -8);
          cue(k.at + 0.68, 'data-number-land', -5);
          tl.fromTo('#count', { scale: 1 }, { keyframes: [{ scale: 1.16, duration: 0.12, ease: 'power2.out' }, { scale: 1, duration: 0.5, ease: SP }] }, k.at + 0.68);
        }
      });
      if (p.end != null) {
        tl.to(p.el, { y: -18, opacity: 0, duration: 0.16, ease: OUT }, p.end);
        tl.set(p.el, { visibility: 'hidden' }, p.end + 0.17);
      }
    });
    tl.set({}, {}, DUR);
  }

  // ------------------------------------------------------------------
  // Mouvements continus (fonctions pures de t)
  // ------------------------------------------------------------------
  const archLine = $('#archline');
  const archP = (t, a, b) => IO(clamp((t - a) / (b - a)));
  const R = (s) => { const x = Math.sin(s * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const GLYPHS = 'ABCDEFGHIJKLMNOPRSTUVWXYZ0123456789';
  const flapEls = $$('#row2 .tile:not(.blank)');
  const ROW2 = ['1', '0', 'M', 'I', 'N'];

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
    // S1 : volets
    flapEls.forEach((el, i) => {
      const land = 0.4 + i * 0.1, ch = $('.ch', el), flap = $('.flap', el);
      if (t < land) {
        ch.textContent = GLYPHS[Math.floor(R(Math.floor(t * 20 + i * 3) * 7 + i) * GLYPHS.length)];
        const ph = (t * 20 + i * 3) % 1;
        flap.style.transform = `scaleY(${Math.cos(ph * Math.PI) * 0.5 + 0.5})`;
        flap.style.opacity = 1;
      } else {
        ch.textContent = ROW2[i];
        const q = clamp((t - land) / 0.12);
        flap.style.transform = `scaleY(${1 - q})`;
        flap.style.opacity = 1 - q;
      }
    });
    $('#hook-bg').style.transform = `scale(${1.04 + 0.04 * sine(t / 2.75)})`;

    // page : arche plein écran
    const pPage = archP(t, 2.0, 2.75);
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

    // plans photo : panoramique lent ou zoom lent (Ken Burns), jamais d'image figée
    ALL_SHOTS.forEach((s, i) => {
      const live = t >= s.at - 0.3 && t <= s.end + 0.05;
      s.el.style.display = live ? 'block' : 'none';
      if (!live) return;
      const u = sine((t - s.at) / (s.end - s.at));
      const w = s.im.naturalWidth, h = s.im.naturalHeight;
      if (s.pan) {
        const x = s.pan[0] + (s.pan[1] - s.pan[0]) * u;
        s.im.style.transform = `translate(${x.toFixed(2)}px, ${(-(PH - IH) / 2).toFixed(2)}px) scale(${1 + 0.02 * u})`;
      } else {
        const z = 0.88 + 0.06 * u; // 1060 px affichés à 933 px puis zoom lent de 7 %
        const dx = (i % 2 ? -1 : 1) * 12 * (u - 0.5);
        s.im.style.transformOrigin = '0 0';
        s.im.style.transform = `translate(${(IW - w * z) / 2 + dx}px, ${(IH - h * z) / 2}px) scale(${z})`;
      }
    });

    $('#count').textContent = Math.round(counter.n);

    // CTA plein écran (arche) + avancée lente vers la caméra
    const pCta = archP(t, CTA_A, CTA_B);
    $('#subs').classList.toggle('oncta', t >= CTA_B);
    setArch($('#cta'), pCta, 540, 1930, 2700, 3400);
    if (!line) line = drawArchLine(pCta, false, 540, 1930, 2700, 3400);
    if (pCta >= 1) $('#page').style.visibility = 'hidden';
    $('#cta-in').style.transform = `scale(${1 + 0.03 * sine((t - 22.0) / (DUR - 22.0))})`;
    $$('#cta .pat').forEach((p) => p.setAttribute('transform', `translate(0 ${-t * 6})`));
    archLine.style.visibility = line ? 'visible' : 'hidden';
  }

  // ------------------------------------------------------------------
  // API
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
