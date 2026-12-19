// Briques partagées par les films Le Wafou (film principal et version courte buffet) :
// courbe ressort, sous-titres mot à mot, titres ajustés, tableau à volets, motif du bloc Réservation.
window.WAFOU_COMMUN = (function () {
  const $ = (q, r = document) => r.querySelector(q);

  // Ressort amorti intégré numériquement (dépassement ≈ 4 % avec les valeurs par défaut)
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

  // Une ligne de titre tient dans la largeur sûre (800 px), mesure en px de mise en page
  function fit(el, max = 800, min = 120) {
    let fs = parseFloat(getComputedStyle(el).fontSize);
    el.innerHTML = `<span class="fitm" style="display:inline-block;white-space:nowrap">${el.textContent}</span>`;
    const m = el.firstChild;
    while (m.offsetWidth > max && fs > min) { fs -= 2; el.style.fontSize = fs + 'px'; }
  }

  // Tableau à volets : une tuile par lettre
  function tiles(row, text) {
    row.innerHTML = [...text].map((ch) =>
      ch === ' ' ? `<div class="tile blank"></div>` : `<div class="tile"><div class="ch">${ch}</div><div class="flap"></div></div>`).join('');
  }

  // Motif losangé du bloc Réservation du site
  function pattern(svg, color, op) {
    let s = '';
    for (let y = -120; y < 2040; y += 240) for (let x = -120; x < 1200; x += 240) {
      const cx = x + ((y / 240) % 2 ? 120 : 0);
      for (let r = 1; r <= 3; r++) {
        const d = r * 34;
        s += `<path d="M${cx} ${y - d} L${cx + d} ${y} L${cx} ${y + d} L${cx - d} ${y}Z" fill="none" stroke="${color}" stroke-width="${r === 3 ? 10 : 6}" opacity="${op}"/>`;
      }
    }
    svg.innerHTML = `<g class="pat">${s}</g>`;
  }

  // ------------------------------------------------------------------
  // Sous-titres mot à mot. V = { lead, phrases:[{ id, at, cut, words:[[mot, début]], tokens:[[texte, iMot, {hl, br, count}]], show, hold }] }
  // Une page = 1 ou 2 lignes ; chaque mot apparaît quand il est dit ; mots clés sur pavé couleur.
  // ------------------------------------------------------------------
  function buildCaptions(V, host) {
    const PAGES = [];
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
          host.appendChild(page.el);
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
    return PAGES;
  }

  // 2 lignes au plus dans 800 px (à appeler une fois les polices chargées)
  function fitCaptions(PAGES) {
    PAGES.forEach((p) => {
      let fs = 60;
      while (p.el.offsetHeight > 2 * 84 + 2 && fs > 44) { fs -= 2; p.el.style.fontSize = fs + 'px'; }
    });
  }

  // o = { SP, OUT, C, ctaId, onCount(k) }
  function animateCaptions(tl, PAGES, o) {
    gsap.set(PAGES.map((p) => p.el), { visibility: 'hidden' });
    PAGES.forEach((p) => {
      const onCta = p.ph.id === o.ctaId;
      tl.set(p.el, { visibility: 'visible' }, p.at - 0.02);
      p.tks.forEach((k) => {
        tl.fromTo(k.el, { opacity: 0 }, { opacity: 1, duration: 0.16, ease: 'power2.out' }, k.at);
        tl.fromTo(k.el, { y: 26, scale: 0.84 }, { y: 0, scale: 1, duration: 0.4, ease: o.SP }, k.at);
        if (k.hl) {
          tl.fromTo($('.bg', k.el), { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: 'power3.out' }, k.at + 0.06);
          if (onCta) tl.fromTo($('.tx', k.el), { color: o.C.dark }, { color: o.C.white, duration: 0.2, ease: 'power2.out' }, k.at + 0.1);
        }
        if (k.count && o.onCount) o.onCount(k);
      });
      if (p.end != null) {
        tl.to(p.el, { y: -18, opacity: 0, duration: 0.16, ease: o.OUT }, p.end);
        tl.set(p.el, { visibility: 'hidden' }, p.end + 0.17);
      }
    });
  }

  return { spring, fit, tiles, pattern, buildCaptions, fitCaptions, animateCaptions };
})();
