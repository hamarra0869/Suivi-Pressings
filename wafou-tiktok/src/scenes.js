// Illustrations en SVG, dessinées en code (aucune photo).
// Chaque scène intérieure tient dans la fenêtre du cadre : 916 x 966.
// Nature morte stricte : architecture, eau, mobilier, assiette, lumière. Aucune personne ni animal.
(function () {
  const C = window.WAFOU.colors;
  const IW = 916, IH = 966;

  // ---------- utilitaires ----------
  function rng(seed) {
    let s = seed >>> 0;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }

  // Palmier : tronc courbe + couronne. La couronne (.crown) oscille dans update().
  function palm(x, baseY, h, lean, k = 1, tone = 0) {
    const tx = x + lean, ty = baseY - h;
    const trunk = tone ? '#5E4630' : '#7A5C3E';
    const leaf = tone ? ['#2C5A2A', '#3B7334'] : ['#2F6B2C', '#46883C'];
    let s = `<g class="palm" data-bx="${x}" data-by="${baseY}">`;
    s += `<path d="M${x - 10 * k} ${baseY} Q${x + lean * 0.15 - 7 * k} ${baseY - h * 0.55} ${tx - 5 * k} ${ty} L${tx + 5 * k} ${ty} Q${x + lean * 0.15 + 7 * k} ${baseY - h * 0.55} ${x + 10 * k} ${baseY}Z" fill="${trunk}"/>`;
    for (let i = 1; i < 9; i++) {
      const yy = baseY - (h * i) / 9;
      const xx = x + (lean * i) / 9 * (0.15 + 0.85 * (i / 9));
      s += `<path d="M${xx - 8 * k} ${yy} q${8 * k} 4 ${16 * k} 0" stroke="#5A4229" stroke-width="2" fill="none" opacity=".5"/>`;
    }
    s += `<g class="crown" data-cx="${tx}" data-cy="${ty}">`;
    const angles = [-172, -145, -118, -90, -62, -35, -8, 160, 20];
    angles.forEach((a, i) => {
      const r = (a * Math.PI) / 180, L = (150 + (i % 3) * 18) * k;
      const ex = tx + Math.cos(r) * L, ey = ty + Math.sin(r) * L * 0.55 + 70 * k;
      const cx = tx + Math.cos(r) * L * 0.55, cy = ty + Math.sin(r) * L * 0.55 - 26 * k;
      const w = 17 * k;
      s += `<path d="M${tx} ${ty} Q${cx} ${cy - w} ${ex} ${ey} Q${cx} ${cy + w} ${tx} ${ty}Z" fill="${leaf[i % 2]}"/>`;
      s += `<path d="M${tx} ${ty} Q${cx} ${cy} ${ex} ${ey}" stroke="#244E22" stroke-width="${2 * k}" fill="none"/>`;
    });
    s += `<circle cx="${tx}" cy="${ty + 6 * k}" r="${11 * k}" fill="#6B4A23"/></g></g>`;
    return s;
  }

  // Arc plein cintre (motif signature : arche des façades et du logo)
  function archD(cx, base, w, h) {
    const r = w / 2, top = base - Math.max(h - r, 0);
    return `M${cx - r} ${base} V${top} A${r} ${r} 0 0 1 ${cx + r} ${top} V${base} Z`;
  }

  // Pinacle conique des façades soudano-sahéliennes
  function pinnacle(px, top, w, h, fill) {
    return `<path d="M${px - w / 2} ${top} Q${px - w * 0.2} ${top - h * 0.6} ${px} ${top - h} Q${px + w * 0.2} ${top - h * 0.6} ${px + w / 2} ${top} Z" fill="${fill}"/>`;
  }

  // ---------- S2 : façade (« Bienvenue ») ----------
  function facade() {
    let s = `<svg viewBox="0 0 ${IW} ${IH}" width="${IW}" height="${IH}">
    <defs>
      <linearGradient id="f-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#5E8FC4"/><stop offset=".55" stop-color="#9CC3E2"/><stop offset="1" stop-color="#E9DCC0"/>
      </linearGradient>
      <linearGradient id="f-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#F2B661"/><stop offset="1" stop-color="#D88E3E"/>
      </linearGradient>
      <linearGradient id="f-tower" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#E9A24C"/><stop offset=".6" stop-color="#F3BA68"/><stop offset="1" stop-color="#C97E35"/>
      </linearGradient>
      <radialGradient id="f-sun"><stop offset="0" stop-color="#FFF6DC" stop-opacity=".95"/><stop offset="1" stop-color="#FFF6DC" stop-opacity="0"/></radialGradient>
    </defs>
    <g class="kb">
    <rect width="${IW}" height="${IH}" fill="url(#f-sky)"/>
    <g id="f-sun"><circle cx="470" cy="210" r="220" fill="url(#f-sun)"/><circle cx="470" cy="210" r="54" fill="#FFF3D1"/></g>
    <g id="f-palms">${palm(330, 640, 380, -30, 1.05)}${palm(470, 640, 440, 18, 1.15)}${palm(600, 640, 360, 40, 1)}</g>`;

    // mur à créneaux arrondis
    let d = `M-40 ${IH} L-40 600`;
    for (let x = -40; x < IW + 40; x += 64) d += ` Q${x + 32} 562 ${x + 64} 600`;
    d += ` L${IW + 40} ${IH} Z`;
    s += `<g id="f-wall"><path d="${d}" fill="url(#f-wall)"/>`;
    // pilastres à pinacle
    [262, 418, 574].forEach((px) => {
      s += `<rect x="${px - 13}" y="560" width="26" height="380" fill="#E19A48"/>`;
      s += pinnacle(px, 562, 30, 70, '#E9A650');
    });
    // portes en arc
    [340, 496].forEach((cx) => {
      s += `<path d="${archD(cx, 932, 104, 190)}" fill="#5A381F"/>`;
      s += `<path d="${archD(cx, 932, 80, 166)}" fill="#8B5A33"/>`;
      for (let i = -2; i <= 2; i++) s += `<line x1="${cx + i * 14}" y1="${790}" x2="${cx + i * 14}" y2="932" stroke="#6E4527" stroke-width="3"/>`;
    });
    // fenêtres
    [[300, 650], [380, 650], [456, 650], [536, 650], [640, 690]].forEach(([x, y]) => {
      s += `<path d="${archD(x, y + 44, 30, 44)}" fill="#5A381F"/>`;
    });
    s += `<rect x="-40" y="930" width="${IW + 80}" height="40" fill="#D8B47E"/></g>`;

    // tours gauche et droite avec torons
    function tower(id, x0, x1, top) {
      const w = x1 - x0;
      let t = `<g id="${id}"><path d="M${x0} ${IH} V${top + 30} Q${x0 + w / 2} ${top - 18} ${x1} ${top + 30} V${IH} Z" fill="url(#f-tower)"/>`;
      [x0 + w * 0.18, x0 + w * 0.5, x0 + w * 0.82].forEach((px, i) => (t += pinnacle(px, top + 14 + (i === 1 ? -14 : 0), 34, i === 1 ? 110 : 80, '#EDAE5A')));
      t += `<path d="${archD(x0 + w / 2, top + 170, 40, 70)}" fill="#5A381F"/>`;
      t += `<g class="torons">`;
      for (let r = 0; r < 5; r++) {
        const y = top + 90 + r * 70;
        t += `<rect class="toron L" x="${x0 - 30}" y="${y}" width="34" height="9" rx="3" fill="#5A3B22"/>`;
        t += `<rect class="toron R" x="${x1 - 4}" y="${y}" width="34" height="9" rx="3" fill="#5A3B22"/>`;
        for (let c = 1; c < 4; c++) t += `<rect class="toron F" x="${x0 + (w * c) / 4 - 6}" y="${y + 30}" width="12" height="7" rx="2" fill="#6B4527"/>`;
      }
      t += `</g></g>`;
      return t;
    }
    s += tower('f-towerL', 20, 200, 330) + tower('f-towerR', 716, 896, 300);

    // massifs fleuris
    const R = rng(7);
    s += `<g id="f-bush">`;
    [[230, 930], [420, 935], [612, 930], [690, 925]].forEach(([bx, by]) => {
      s += `<g class="bush" data-x="${bx}" data-y="${by}">`;
      for (let i = 0; i < 9; i++) s += `<circle cx="${bx + (R() - 0.5) * 90}" cy="${by - R() * 46}" r="${16 + R() * 14}" fill="${i % 2 ? '#2F6B2C' : '#3E7F35'}"/>`;
      for (let i = 0; i < 7; i++) s += `<circle cx="${bx + (R() - 0.5) * 80}" cy="${by - 10 - R() * 50}" r="${5 + R() * 4}" fill="${i % 2 ? '#D63C7A' : '#E8578E'}"/>`;
      s += `</g>`;
    });
    s += `</g></g></svg>`;
    return s;
  }

  // ---------- S3 : piscine, pont bleu, paillote ----------
  function pool() {
    let s = `<svg viewBox="0 0 ${IW} ${IH}" width="${IW}" height="${IH}">
    <defs>
      <linearGradient id="p-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6F9FD0"/><stop offset="1" stop-color="#CFE3F0"/></linearGradient>
      <linearGradient id="p-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#72D6EC"/><stop offset="1" stop-color="#1D96C2"/></linearGradient>
      <linearGradient id="p-roof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B39062"/><stop offset="1" stop-color="#7E6040"/></linearGradient>
    </defs>
    <g class="kb">
    <rect width="${IW}" height="${IH}" fill="url(#p-sky)"/>
    <g id="p-clouds">
      <g class="cloud" data-x0="120"><ellipse cx="120" cy="120" rx="90" ry="26" fill="#fff" opacity=".85"/><ellipse cx="160" cy="104" rx="54" ry="26" fill="#fff" opacity=".85"/></g>
      <g class="cloud" data-x0="560"><ellipse cx="560" cy="180" rx="120" ry="24" fill="#fff" opacity=".75"/><ellipse cx="610" cy="164" rx="60" ry="24" fill="#fff" opacity=".75"/></g>
    </g>
    <g id="p-back">
      <path d="M-20 600 Q40 430 140 470 Q200 380 300 440 Q380 360 470 430 Q560 370 650 440 Q740 380 820 450 Q900 420 940 470 V600Z" fill="#2E6430"/>
      <path d="M-20 600 Q80 500 180 520 Q300 470 420 520 Q560 480 700 520 Q820 490 940 530 V600Z" fill="#3F7E3A"/>
      ${palm(70, 600, 430, 20, 1.05, 1)}${palm(780, 600, 470, -40, 1.1, 1)}${palm(880, 600, 380, 10, 0.95, 1)}
    </g>
    <g id="p-hut">
      <rect x="70" y="545" width="460" height="60" fill="#3A2A1E" opacity=".55"/>
      ${[90, 200, 400, 510].map((x) => `<rect x="${x - 6}" y="540" width="12" height="66" fill="#5A3B22"/>`).join('')}
      ${[150, 250, 350, 450].map((x) => `<rect x="${x - 14}" y="580" width="28" height="22" rx="4" fill="#F4F4F0"/>`).join('')}
      <path d="M30 548 L300 300 L570 548 Q300 584 30 548Z" fill="url(#p-roof)"/>`;
    for (let i = 0; i <= 18; i++) {
      const bx = 30 + (540 * i) / 18, by = 548 + Math.sin((i / 18) * Math.PI) * 18;
      s += `<line x1="300" y1="300" x2="${bx}" y2="${by}" stroke="#6E5234" stroke-width="2" opacity=".45"/>`;
    }
    let fr = 'M30 548';
    for (let i = 1; i <= 36; i++) {
      const x = 30 + (540 * i) / 36, y = 548 + Math.sin((i / 36) * Math.PI) * 18 + (i % 2 ? 12 : 0);
      fr += ` L${x} ${y}`;
    }
    s += `<path d="${fr}" stroke="#6E5234" stroke-width="3" fill="none"/></g>
    <path d="M-20 600 H940 V650 H-20Z" fill="#E09A45"/>
    <path d="M-20 640 Q300 628 940 644 V${IH + 10} H-20Z" fill="url(#p-water)"/>
    <g id="p-caustics" stroke="#FFFFFF" stroke-width="3" fill="none" opacity=".38"></g>
    <ellipse cx="545" cy="690" rx="200" ry="26" fill="#1F5FB3" opacity=".25"/>
    <g id="p-bridge">
      <path class="deck" d="M320 676 Q545 470 770 676 L748 676 Q545 504 342 676Z" fill="#2457C5"/>
      <g class="lattice" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" fill="none">`;
    // garde-corps en croisillons : entre la courbe du tablier et la main courante
    const qp = (t, y0, yc) => {
      const x = (1 - t) * (1 - t) * 320 + 2 * (1 - t) * t * 545 + t * t * 770;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * yc + t * t * y0;
      return [x, y];
    };
    const N = 14;
    s += `<path pathLength="1" d="M320 620 Q545 414 770 620"/>`;
    for (let i = 0; i < N; i++) {
      const a = qp(i / N, 672, 470), b = qp((i + 1) / N, 672, 470);
      const c = qp(i / N, 620, 414), d2 = qp((i + 1) / N, 620, 414);
      s += `<path pathLength="1" d="M${a[0]} ${a[1]} L${d2[0]} ${d2[1]}"/><path pathLength="1" d="M${c[0]} ${c[1]} L${b[0]} ${b[1]}"/>`;
    }
    s += `</g></g>
    <g id="p-sparkles" fill="#FFFFFF"></g>
    <g id="p-loungers">
      <g transform="translate(560 860) rotate(-8)"><path d="M0 40 L210 40 L250 0 L262 8 L222 56 L0 56Z" fill="#F6F6F2"/><rect x="10" y="56" width="8" height="26" fill="#DADAD4"/><rect x="200" y="56" width="8" height="26" fill="#DADAD4"/></g>
      <g transform="translate(640 920) rotate(-8)"><path d="M0 40 L210 40 L250 0 L262 8 L222 56 L0 56Z" fill="#FFFFFF"/><rect x="10" y="56" width="8" height="26" fill="#DADAD4"/></g>
    </g>
    </g></svg>`;
    return s;
  }

  // ---------- S4 : chambre, trois ambiances ----------
  function room() {
    let s = `<svg viewBox="0 0 ${IW} ${IH}" width="${IW}" height="${IH}">
    <defs>
      <radialGradient id="r-lamp"><stop offset="0" stop-color="#FFE7B0" stop-opacity=".95"/><stop offset="1" stop-color="#FFE7B0" stop-opacity="0"/></radialGradient>
      <linearGradient id="r-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6D6BC"/><stop offset="1" stop-color="#F3E9D8"/></linearGradient>
      <linearGradient id="r-led" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7B6CFF" stop-opacity=".0"/><stop offset="1" stop-color="#7B6CFF" stop-opacity=".55"/></linearGradient>
    </defs>
    <g class="kb">
    <rect id="r-wall" width="${IW}" height="780" fill="#F1E3CC"/>
    <rect width="${IW}" height="46" fill="#FBF4E8"/>
    ${[160, 380, 600, 820].map((x) => `<ellipse cx="${x}" cy="44" rx="16" ry="5" fill="#FFF8E6"/><ellipse class="spot" cx="${x}" cy="70" rx="80" ry="40" fill="#FFF3D0" opacity=".35"/>`).join('')}
    <rect x="30" y="150" width="170" height="560" fill="#E8D2B0"/>
    ${[50, 90, 130, 170].map((x) => `<line x1="${x}" y1="150" x2="${x}" y2="710" stroke="#D8BE98" stroke-width="6"/>`).join('')}
    <rect id="r-led" x="420" y="200" width="470" height="80" fill="url(#r-led)" opacity="0"/>
    <g id="r-panel"><rect class="amb-panel" x="420" y="270" width="470" height="440" fill="#8A5A3A"/>`;
    for (let x = 436; x < 890; x += 22) s += `<line x1="${x}" y1="270" x2="${x}" y2="710" stroke="#000" stroke-opacity=".16" stroke-width="5"/>`;
    s += `</g>
    <rect y="760" width="${IW}" height="${IH - 760}" fill="url(#r-floor)"/>
    <ellipse cx="560" cy="860" rx="330" ry="70" fill="#EFE7DA"/>
    <ellipse cx="560" cy="860" rx="300" ry="58" fill="none" stroke="#D9CBB5" stroke-width="4" stroke-dasharray="14 10"/>
    <g id="r-stand"><rect x="250" y="640" width="130" height="120" rx="6" fill="#7A5236"/><line x1="250" y1="700" x2="380" y2="700" stroke="#5C3C26" stroke-width="4"/>
      <circle id="r-glow" cx="315" cy="560" r="150" fill="url(#r-lamp)"/>
      <rect x="310" y="560" width="10" height="80" fill="#3A2A1E"/><path d="M270 560 L360 560 L344 500 L286 500Z" fill="#F6E7C8"/></g>
    <g id="r-bed">
      <rect x="400" y="660" width="500" height="110" rx="10" fill="#C9AC80"/>
      <path d="M380 590 Q640 560 910 590 L910 730 Q640 760 380 730Z" fill="#FFFFFF"/>
      <path d="M380 650 Q640 625 910 650 L910 700 Q640 724 380 700Z" class="amb-throw" fill="#DCCFBE"/>
      <path d="M520 600 q30 60 0 120 M700 596 q24 60 0 124" stroke="#E9E4DC" stroke-width="5" fill="none"/>
    </g>
    <g id="r-pillows">
      <rect class="pillow" x="560" y="510" width="150" height="90" rx="30" fill="#FFFFFF" stroke="#ECE6DC" stroke-width="4"/>
      <rect class="pillow" x="720" y="510" width="150" height="90" rx="30" fill="#FFFFFF" stroke="#ECE6DC" stroke-width="4"/>
      <rect class="pillow amb-cushion" x="650" y="540" width="120" height="70" rx="24" fill="#B9A58A"/>
    </g>
    <g id="r-chair">
      <path class="amb-chair" d="M40 640 Q40 600 80 600 L210 600 Q250 600 250 640 L250 800 L40 800Z" fill="#9E1B1B"/>
      <path class="amb-chair2" d="M60 720 L230 720 L240 820 L50 820Z" fill="#B42424"/>
      <rect x="56" y="820" width="10" height="70" fill="#C8B8A0"/><rect x="224" y="820" width="10" height="70" fill="#C8B8A0"/>
    </g>
    </g></svg>`;
    return s;
  }

  // ---------- S5 : assiette au bord de la piscine ----------
  function plate() {
    const R = rng(11);
    let s = `<svg viewBox="0 0 ${IW} ${IH}" width="${IW}" height="${IH}">
    <defs>
      <linearGradient id="d-pool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2D9FC6"/><stop offset="1" stop-color="#5CCBE3"/></linearGradient>
      <radialGradient id="d-plate" cx=".5" cy=".45"><stop offset=".7" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E4E2DC"/></radialGradient>
    </defs>
    <g class="kb">
    <rect width="${IW}" height="500" fill="url(#d-pool)"/>
    <g opacity=".55" stroke="#FFFFFF" stroke-width="10" fill="none"><path d="M120 300 Q460 80 820 300"/><path d="M120 250 Q460 30 820 250"/></g>
    <path d="M120 300 Q460 80 820 300" stroke="#3F72C8" stroke-width="26" fill="none" opacity=".55"/>
    <circle cx="840" cy="120" r="110" fill="#3E7F35" opacity=".7"/><circle cx="60" cy="90" r="90" fill="#2F6B2C" opacity=".6"/>
    <rect y="430" width="${IW}" height="60" fill="#C98A5A" opacity=".85"/>
    <path d="M0 490 H${IW} V${IH} H0Z" fill="#F7F5F0"/>
    <path d="M330 490 L590 490 L760 ${IH} L180 ${IH}Z" fill="#7A5A3C" opacity=".85"/>
    <g id="d-mill"><path d="M70 520 Q60 360 90 300 Q80 250 110 230 Q140 250 130 300 Q160 360 150 520Z" fill="#5E3A1F"/><rect x="62" y="510" width="96" height="22" rx="6" fill="#4A2D18"/></g>
    <g id="d-glasses">`;
    [[600, 180], [760, 200]].forEach(([gx, gy]) => {
      s += `<g class="glass"><path d="M${gx - 60} ${gy} Q${gx - 64} ${gy + 140} ${gx} ${gy + 160} Q${gx + 64} ${gy + 140} ${gx + 60} ${gy} Z" fill="#DFF4F8" fill-opacity=".45" stroke="#FFFFFF" stroke-width="4"/>
        <path d="M${gx - 58} ${gy + 70} Q${gx} ${gy + 84} ${gx + 58} ${gy + 70} Q${gx + 50} ${gy + 148} ${gx} ${gy + 156} Q${gx - 50} ${gy + 148} ${gx - 58} ${gy + 70}Z" fill="#8FDDEE" opacity=".7"/>
        <rect x="${gx - 3}" y="${gy + 160}" width="6" height="150" fill="#FFFFFF" opacity=".9"/>
        <ellipse cx="${gx}" cy="${gy + 312}" rx="48" ry="10" fill="#FFFFFF" opacity=".9"/>
        <path class="glint" d="M${gx - 40} ${gy + 20} Q${gx - 44} ${gy + 80} ${gx - 26} ${gy + 120}" stroke="#FFFFFF" stroke-width="6" fill="none" opacity=".0"/></g>`;
    });
    s += `</g>
    <g id="d-plate">
      <ellipse cx="458" cy="742" rx="420" ry="176" fill="#000" opacity=".08"/>
      <ellipse cx="458" cy="724" rx="410" ry="172" fill="url(#d-plate)"/>
      <ellipse cx="458" cy="724" rx="300" ry="122" fill="none" stroke="#ECEAE4" stroke-width="5"/>
      <path id="d-sauce" pathLength="1" d="M200 790 Q330 830 460 800 Q590 770 720 800" stroke="#E8913A" stroke-width="12" stroke-linecap="round" fill="none"/>
      <path d="M250 720 Q280 610 380 600 Q460 570 540 600 Q650 610 670 720 Q560 760 460 752 Q350 760 250 720Z" fill="#3B2418"/>
      <path d="M290 700 Q340 640 420 640 M470 620 Q560 630 620 690" stroke="#5A3622" stroke-width="10" fill="none" stroke-linecap="round"/>`;
    for (let i = 0; i < 16; i++) {
      const x = 220 + R() * 480, y = 700 + R() * 110;
      s += `<circle class="herb" cx="${x}" cy="${y}" r="${3 + R() * 3}" fill="${i % 3 ? '#4F9A3A' : '#D8352A'}"/>`;
    }
    s += `<g id="d-shrimps">`;
    [[330, 592, -14], [420, 572, -4], [510, 574, 6], [596, 596, 16]].forEach(([x, y, r]) => {
      s += `<g class="shrimp" transform="translate(${x} ${y}) rotate(${r})"><g class="sh-in">
        <path d="M-46 10 Q-50 -40 0 -44 Q50 -42 50 6 Q36 -6 26 6 Q30 -24 0 -24 Q-26 -24 -24 12Z" fill="#E0853A"/>
        <path d="M-40 -6 Q-36 -34 0 -36 Q32 -34 40 -6" stroke="#F6B56A" stroke-width="6" fill="none" stroke-linecap="round"/>
        ${[-28, -12, 4, 20].map((dx) => `<line x1="${dx}" y1="-40" x2="${dx + 4}" y2="-22" stroke="#B85F24" stroke-width="3"/>`).join('')}
        <path d="M-46 10 L-60 18 L-50 26 Z" fill="#C9692B"/></g></g>`;
    });
    s += `</g></g></g></svg>`;
    return s;
  }

  // ---------- S6 : scène et projecteurs (salle vide) ----------
  function stage() {
    let s = `<svg viewBox="0 0 ${IW} ${IH}" width="${IW}" height="${IH}">
    <defs>
      <linearGradient id="e-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E0A08"/><stop offset="1" stop-color="#2A1A10"/></linearGradient>
      <radialGradient id="e-floor" cx=".5" cy=".3"><stop offset="0" stop-color="#3A4A66"/><stop offset="1" stop-color="#121722"/></radialGradient>
      ${['#FFD27A', '#FFFFFF', '#F4AF14', '#86B6FF'].map((c, i) => `<linearGradient id="e-b${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".9"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`).join('')}
      <radialGradient id="e-pool"><stop offset="0" stop-color="#FFE3A0" stop-opacity=".7"/><stop offset="1" stop-color="#FFE3A0" stop-opacity="0"/></radialGradient>
    </defs>
    <g class="kb">
    <rect width="${IW}" height="${IH}" fill="url(#e-bg)"/>
    <g id="e-arch">
      <path d="${archD(458, 800, 520, 640)}" fill="#7A4A22"/>
      <path d="${archD(458, 800, 400, 540)}" fill="#1A100A"/>
      ${pinnacle(198, 300, 40, 90, '#8A5528')}${pinnacle(718, 300, 40, 90, '#8A5528')}
      <rect x="178" y="300" width="40" height="500" fill="#8A5528"/><rect x="698" y="300" width="40" height="500" fill="#8A5528"/>
      ${[0, 1, 2, 3, 4].map((r) => `<rect x="168" y="${360 + r * 80}" width="60" height="8" rx="3" fill="#4A2D18"/><rect x="688" y="${360 + r * 80}" width="60" height="8" rx="3" fill="#4A2D18"/>`).join('')}
    </g>
    <ellipse cx="458" cy="850" rx="540" ry="130" fill="url(#e-floor)"/>
    <ellipse id="e-pool" cx="458" cy="840" rx="300" ry="70" fill="url(#e-pool)"/>
    <g id="e-beams" style="mix-blend-mode:screen">
      ${[120, 330, 590, 800].map((x, i) => `<polygon class="beam" data-x="${x}" data-i="${i}" points="${x},70 ${x - 30},840 ${x + 30},840" fill="url(#e-b${i})" opacity=".55"/>`).join('')}
    </g>
    <g id="e-fixtures">${[120, 330, 590, 800].map((x) => `<rect x="${x - 22}" y="40" width="44" height="34" rx="6" fill="#222"/><circle cx="${x}" cy="74" r="10" fill="#FFF6DD"/>`).join('')}</g>
    <g id="e-haze" opacity=".18">${[0, 1, 2].map((i) => `<ellipse class="haze" cx="${200 + i * 260}" cy="${520 + i * 60}" rx="260" ry="90" fill="#FFFFFF"/>`).join('')}</g>
    </g></svg>`;
    return s;
  }

  // ---------- Logo (reconstitution en code : à remplacer par le fichier original) ----------
  function monogram(size) {
    const g = C.gold, b = C.brown;
    let s = `<svg viewBox="0 0 220 260" width="${size}" height="${(size * 260) / 220}">
      <rect x="20" y="10" width="180" height="180" fill="${b}"/>
      <rect x="26" y="16" width="168" height="168" fill="none" stroke="#D9C9B4" stroke-width="2"/>
      ${[40, 80, 140, 180].map((x) => `<rect x="${x - 6}" y="6" width="12" height="8" fill="${b}"/>`).join('')}
      <g class="mono-tower">
        <path d="M110 22 L118 70 L128 70 L140 56 L150 104 L190 250 L148 250 Q140 170 110 166 Q80 170 72 250 L30 250 L70 104 L80 56 L92 70 L102 70Z" fill="${g}"/>
        <path d="M92 104 L92 86 Q101 74 110 70 Q119 74 128 86 L128 104Z" fill="#C88A0E"/>
        <path d="M98 104 L98 92 Q102 86 104 92 L104 104Z M116 104 L116 92 Q118 86 122 92 L122 104Z" fill="${b}"/>
        ${[0, 1, 2].map((r) => [...Array(r === 0 ? 5 : 8)].map((_, i) => {
          const n = r === 0 ? 5 : 8, w = r === 0 ? 50 : 90 + r * 6, y = 116 + r * 20;
          return `<circle class="mono-dot" cx="${110 - w / 2 + (w * i) / (n - 1)}" cy="${y}" r="2.2" fill="#FFFFFF"/>`;
        }).join('')).join('')}
      </g>
    </svg>`;
    return s;
  }

  window.WAFOU_SCENES = { facade, pool, room, plate, stage, monogram, archD, IW, IH };
})();
