// Géométrie partagée : arc plein cintre (motif des portes du Wafou et de l'arche du logo).
window.WAFOU_SCENES = {
  archD(cx, base, w, h) {
    const r = w / 2, top = base - Math.max(h - r, 0);
    return `M${cx - r} ${base} V${top} A${r} ${r} 0 0 1 ${cx + r} ${top} V${base} Z`;
  },
};
