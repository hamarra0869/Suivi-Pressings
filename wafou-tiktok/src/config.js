// Réglages du film. Tout ce qui est à vérifier ou à remplacer est ici.
window.WAFOU = {
  width: 1080,
  height: 1920,
  fps: 60,
  bpm: 120,           // grille de calage silencieuse : 1 temps = 0,5 s = 30 images
  duration: 27,       // secondes (1620 images)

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
  },

  // OFFRE affichée sur le bloc Réservation, au moment où la voix dit « au meilleur tarif ».
  // Base vérifiée sur lewafou.com (relevé du 18/12/2026) :
  //   « Réservez, en ligne, par email, téléphone et whatsapp pour bénéficier des meilleurs tarifs »
  //   « Petit déjeuner inclu » (fiches Clubs, Luxes, Suites, Prestiges)
  // À FAIRE VALIDER PAR L'HÔTEL avant diffusion.
  offre: {
    titre: 'Meilleur tarif en direct',
    detail: 'Petit-déjeuner inclus',
    // Code TikTok à créer par l'hôtel dans le champ « Code de réduction » de son formulaire.
    // null = pas de code affiché. Exemple une fois créé : 'WAFOUTIKTOK'. Ne jamais mettre un code qui n'existe pas.
    code: null,
  },

  // Version courte « Buffet du dimanche » (src/buffet.html)
  // Source : page Restauration de lewafou.com, « Buffet à volonté : Chaque dimanche un buffet gastronomique
  // aux thématiques variées et à volonté », et son formulaire « Réservation » (date, matin/midi/soir, couverts).
  // Ni prix ni horaires du buffet sur le site : rien de tel n'est affiché. À compléter seulement avec l'hôtel.
  buffet: {
    duration: 15,
    cta: 'Réservez sur lewafou.com',
    carte: {
      titre: 'Chaque dimanche',
      detail: 'Buffet gastronomique à volonté',
      code: null, // code de réduction créé par l'hôtel, sinon null
    },
  },

  // Film S10 « Le son d'abord » (src/s10.html), d'après le prompt S10 du doc « 10 prompts TikTok motion design » :
  // gros plans sonores enchaînés sans coupe, 3 mots au plus par écran, aucune voix, dernière image = première image.
  s10: {
    fps: 30,
    duration: 15,
    cta: 'Réservez sur lewafou.com',
  },

  // Démo non commandée : mention « DÉMO » visible. Passer à false pour un film commandé.
  demoBadge: true,
};
