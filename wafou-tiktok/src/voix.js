// Voix off et sous-titres mot à mot.
// Fichier audio : assets/voix/voix-brute.mp3 (ElevenLabs, voix « Aminata », modèle eleven_v4, 1 prise).
// Chaque phrase est découpée dans la prise brute ([cut0, cut1], silences mesurés avec ffmpeg silencedetect)
// puis posée dans le film à `at` (instant où la phrase commence). Les mots affichés suivent l'horodatage
// renvoyé par ElevenLabs (début de chaque mot dans la prise brute).
//
// tokens : [texte affiché, index du mot parlé où il apparaît, options]
//   hl : mot mis en exergue (pavé couleur Wafou) · br : nouvelle page de sous-titres avant ce mot
// Les nombres sont écrits en chiffres à l'écran (« Quatre » -> 4, « deux cent cinquante » -> 250).
window.WAFOU_VOIX = {
  file: '../assets/voix/voix-brute.mp3',
  lead: 0.06, // les mots apparaissent 60 ms avant d'être prononcés (lecture confortable)
  phrases: [
    {
      id: 'hook', at: 0.2, cut: [0.0, 1.8], show: false, // le tableau des arrivées dit déjà la phrase à l'écran
      words: [['À', 0], ['dix', 0.2], ['minutes', 0.32], ['de', 0.68], ["l'aéroport", 0.773]],
      tokens: [],
    },
    {
      id: 's2', at: 2.5, cut: [2.1, 5.8],
      words: [['Le', 2.16], ['Wafou', 2.32], ['Un', 3.16], ['lieu', 3.28], ['insolite', 3.64], ['et', 4.28], ['incontournable', 4.48], ["d'Abidjan", 5.24]],
      tokens: [['Le', 0], ['Wafou.', 1, { hl: true }], ['Un', 2, { br: true }], ['lieu', 3], ['insolite', 4], ['et', 5], ['incontournable', 6, { hl: true }], ["d'Abidjan.", 7]],
    },
    {
      id: 's3', at: 6.9, cut: [6.06, 8.2],
      words: [['Bain', 6.16], ['de', 6.32], ['soleil', 6.52], ['au', 7.12], ['bord', 7.253], ['de', 7.4], ['la', 7.52], ['piscine', 7.68]],
      tokens: [['Bain', 0], ['de', 1], ['soleil,', 2, { hl: true }], ['au', 3, { br: true }], ['bord', 4], ['de', 5], ['la', 6], ['piscine.', 7, { hl: true }]],
    },
    {
      id: 's4', at: 10.8, cut: [8.46, 11.8],
      words: [['Des', 8.56], ['ambiances', 8.72], ['et', 9.16], ['des', 9.24], ['standings', 9.44], ['différents', 9.96], ['petit-déjeuner', 10.64], ['inclus', 11.36]],
      tokens: [['Des', 0], ['ambiances', 1], ['et', 2], ['des', 3], ['standings', 4, { hl: true }], ['différents,', 5], ['petit-déjeuner', 6, { br: true, hl: true }], ['inclus.', 7]],
    },
    {
      id: 's5', at: 14.75, cut: [12.02, 15.55],
      words: [['Buffets', 12.24], ['menus', 12.92], ['express', 13.36], ['cocktails', 13.96], ['service', 14.76], ['traiteur', 15.0]],
      tokens: [['Buffets,', 0, { hl: true }], ['menus', 1], ['express,', 2], ['cocktails,', 3, { br: true, hl: true }], ['service', 4], ['traiteur.', 5]],
    },
    {
      id: 's6', at: 18.65, cut: [15.78, 18.65],
      words: [['Quatre', 15.8], ['salles', 16.16], ['de', 16.72], ['quatre', 16.88], ['à', 17.32], ['deux', 17.48], ['cent', 17.6], ['cinquante', 17.76], ['personnes', 18.08]],
      tokens: [['4', 0, { hl: true }], ['salles,', 1], ['de', 2, { br: true }], ['4', 3], ['à', 4], ['<b id="count">250</b>', 5, { hl: true, count: true }], ['personnes.', 8]],
    },
    {
      id: 'cta', at: 22.55, cut: [18.84, 22.5], hold: true,
      words: [['Réservez', 18.96], ['en', 19.4], ['direct', 19.68], ['sur', 20.0], ['lewafou', 20.24], ['point', 20.72], ['com', 20.88], ['au', 21.44], ['meilleur', 21.6], ['tarif', 22.0]],
      tokens: [['Réservez', 0], ['en direct', 1, { hl: true }], ['sur', 3, { br: true }], ['lewafou.com,', 4, { hl: true }], ['au', 7, { br: true }], ['meilleur tarif.', 8, { hl: true }]],
    },
  ],
};
