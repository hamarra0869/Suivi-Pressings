// Voix off et sous-titres de la version courte « Buffet du dimanche ».
// Fichier audio : assets/voix/voix-buffet.mp3 (ElevenLabs, voix « Aminata », modèle eleven_v4, 1 prise).
// Même principe que voix.js : découpe [cut0, cut1] mesurée avec silencedetect, phrase posée à `at`,
// horodatage des mots renvoyé par ElevenLabs.
// Texte tiré de la page Restauration de lewafou.com : « Buffet à volonté : Chaque dimanche un buffet
// gastronomique aux thématiques variées et à volonté » + formulaire « Réservation » de la même page.
window.WAFOU_VOIX = {
  file: '../assets/voix/voix-buffet.mp3',
  lead: 0.06,
  phrases: [
    {
      id: 'hook', at: 0.25, cut: [0.0, 1.72], show: false, // le tableau à volets écrit déjà DIMANCHE
      words: [['Chaque', 0], ['dimanche', 0.32], ['au', 1.04], ['Wafou', 1.16]],
      tokens: [],
    },
    {
      id: 's2', at: 2.7, cut: [2.08, 3.62],
      words: [['Un', 2.12], ['buffet', 2.24], ['gastronomique', 2.72]],
      tokens: [['Un', 0], ['buffet', 1], ['gastronomique.', 2, { hl: true }]],
    },
    {
      id: 's3', at: 5.05, cut: [3.84, 5.05],
      words: [['Des', 3.92], ['thématiques', 4.08], ['variées', 4.56]],
      tokens: [['Des', 0], ['thématiques', 1], ['variées.', 2, { hl: true }]],
    },
    {
      id: 's4', at: 6.95, cut: [5.27, 6.66],
      words: [['Et', 5.36], ['tout', 5.56], ['à', 5.96], ['volonté', 6.08]],
      tokens: [['Et', 0], ['tout,', 1], ['à volonté.', 2, { hl: true }]],
    },
    {
      id: 'cta', at: 9.55, cut: [6.92, 9.56], hold: true,
      words: [['Réservez', 7.04], ['votre', 7.44], ['table', 7.76], ['sur', 8.16], ['lewafou', 8.52], ['point', 9.04], ['com', 9.2]],
      tokens: [['Réservez', 0], ['votre', 1], ['table', 2, { hl: true }], ['sur', 3, { br: true }], ['lewafou.com.', 4, { hl: true }]],
    },
  ],
};
