// Réglages du film. Tout ce qui est à vérifier ou à remplacer est ici.
window.WAFOU = {
  width: 1080,
  height: 1920,
  fps: 60,
  bpm: 120,           // grille de calage silencieuse : 1 temps = 0,5 s = 30 images
  duration: 25,       // secondes (1500 images)

  // Zones de sécurité TikTok (px). Aucun texte hors de ce cadre.
  safe: { top: 150, right: 140, bottom: 180, left: 60 },

  // Charte relevée sur les captures de lewafou.com (pipette, moyenne 5x5 px)
  colors: {
    brown: '#6A4B2E',   // cadres photo, bandeaux, carré du logo
    dark: '#342A25',    // fond « Bienvenue »
    pattern: '#604632', // motif du fond « Bienvenue »
    gold: '#F4AF14',    // boutons, bloc « Réservation », tour du logo
    white: '#FFFFFF',
    ochre: '#ECA74F',   // façades
  },

  // Textes : uniquement des formulations lues sur le site.
  cta: {
    label: 'Réservez sur lewafou.com', // CTA choisi par le client
    sub: "À 10 minutes de l'aéroport",
  },

  // Démo non commandée : mention « DÉMO » visible. Passer à false pour un film commandé.
  demoBadge: true,
};
