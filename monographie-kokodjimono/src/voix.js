// Voix off et sous-titres mot à mot du film « Le cahier d'enquête ».
// Fichier audio : assets/voix/voix-recit.mp3 (ElevenLabs, voix « Diba », modèle eleven_v4, 1 prise, hors git).
// Découpe [cut0, cut1] mesurée avec silencedetect (-38 dB), phrase posée à `at` (secondes du film),
// horodatage des mots renvoyé par ElevenLabs. « Igname » a été dicté en phonétique /iɲam/ ; le sous-titre garde l'orthographe.
window.KOKO_VOIX = {
  file: '../assets/voix/voix-recit.mp3',
  lead: 0.06,
  phrases: [
    {
      id: 'titre', at: 0.3, cut: [0.0, 4.36],
      words: [['Kokodjimono', 0.08], ['Un', 1.52], ['village', 1.68], ['du', 2.08], ['Worodougou', 2.2], ['tout', 3.2], ['près', 3.32], ['de', 3.48], ['Morondo', 3.6]],
      tokens: [['Un', 1], ['village', 2], ['du', 3], ['Worodougou,', 4, { hl: true }], ['tout', 5, { br: true }], ['près', 6], ['de', 7], ['Morondo.', 8, { hl: true }]],
    },
    {
      id: 'projet', at: 5.2, cut: [4.64, 9.43],
      words: [['Son', 4.72], ['histoire', 4.88], ['mérite', 5.44], ["d'être", 5.84], ['écrite', 6.08], ['Une', 6.96], ['monographie', 7.12], ['en', 8.2], ['quatre', 8.36], ['chapitres', 8.64]],
      tokens: [['Son', 0], ['histoire', 1], ['mérite', 2], ["d'être", 3], ['écrite…', 4, { hl: true }], ['Une', 5, { br: true }], ['monographie,', 6, { hl: true }], ['en', 7], ['quatre', 8], ['chapitres.', 9]],
    },
    {
      id: 'ch1', at: 11.3, cut: [9.66, 15.15],
      words: [['Un', 9.8], ['Le', 10.36], ['pays', 10.56], ['Où', 11.36], ['se', 11.52], ['trouve', 11.64], ['le', 11.92], ['village', 12.0], ['sa', 12.72], ['savane', 12.88], ['ses', 13.6], ['cours', 13.76], ["d'eau", 14.0], ['son', 14.44], ['climat', 14.64]],
      tokens: [['Un.', 0], ['Le', 1], ['pays.', 2, { hl: true }], ['Où', 3, { br: true }], ['se', 4], ['trouve', 5], ['le', 6], ['village,', 7],
        ['sa', 8, { br: true }], ['savane,', 9, { hl: true }], ['ses', 10], ['cours', 11], ["d'eau,", 12, { hl: true }], ['son', 13], ['climat.', 14, { hl: true }]],
    },
    {
      id: 'ch2', at: 21.2, cut: [15.33, 21.12],
      words: [['Deux', 15.48], ['Les', 16.08], ['origines', 16.24], ['Qui', 17.2], ['a', 17.36], ['fondé', 17.52], ['Kokodjimono', 17.84], ["D'où", 18.933], ['venaient-ils', 19.12], ['Et', 20.08], ["d'où", 20.32], ['vient', 20.48], ['le', 20.68], ['nom', 20.8]],
      tokens: [['Deux.', 0], ['Les', 1], ['origines.', 2, { hl: true }], ['Qui', 3, { br: true }], ['a', 4], ['fondé', 5, { hl: true }], ['Kokodjimono ?', 6],
        ["D'où", 7, { br: true }], ['venaient-ils ?', 8], ['Et', 9, { br: true }], ["d'où", 10], ['vient', 11], ['le', 12], ['nom ?', 13, { hl: true }]],
    },
    {
      id: 'ch3', at: 31.2, cut: [21.26, 28.39],
      words: [['Trois', 21.387], ['La', 22.0], ['vie', 22.16], ['du', 22.4], ['village', 22.48], ['La', 23.4], ['chefferie', 23.52], ['les', 24.28], ['notables', 24.4], ['les', 25.16], ['jeunes', 25.36], ['et', 25.64], ['les', 25.72], ['femmes', 25.84], ['les', 26.56], ['danses', 26.68], ['les', 27.32], ['lieux', 27.44], ['de', 27.6], ['prière', 27.72]],
      tokens: [['Trois.', 0], ['La', 1], ['vie', 2, { hl: true }], ['du', 3], ['village.', 4], ['La', 5, { br: true }], ['chefferie,', 6, { hl: true }], ['les', 7], ['notables,', 8],
        ['les', 9, { br: true }], ['jeunes', 10], ['et', 11], ['les', 12], ['femmes,', 13], ['les', 14, { br: true }], ['danses,', 15, { hl: true }], ['les', 16], ['lieux', 17], ['de', 18], ['prière.', 19]],
    },
    {
      id: 'ch4', at: 42.2, cut: [28.53, 35.81],
      words: [['Quatre', 28.6], ["L'économie", 29.253], ['Igname', 30.24], ['maïs', 30.96], ['riz', 31.68], ['anacarde', 32.24], ['coton', 33.08], ["L'eau", 33.88], ["l'école", 34.36], ['les', 35.08], ['pistes', 35.2]],
      tokens: [['Quatre.', 0], ["L'économie.", 1, { hl: true }], ['Igname,', 2, { br: true }], ['maïs,', 3], ['riz,', 4], ['anacarde,', 5, { br: true }], ['coton.', 6],
        ["L'eau,", 7, { br: true, hl: true }], ["l'école,", 8, { hl: true }], ['les', 9], ['pistes.', 10, { hl: true }]],
    },
    {
      id: 'doyens', at: 51.6, cut: [35.96, 40.14],
      words: [['Les', 36.08], ['noms', 36.24], ['les', 36.76], ['dates', 36.88], ['les', 37.48], ['récits', 37.56], ['ce', 38.44], ['sont', 38.56], ['les', 38.72], ['doyens', 38.84], ['qui', 39.32], ['les', 39.44], ['gardent', 39.6]],
      tokens: [['Les', 0], ['noms,', 1], ['les', 2], ['dates,', 3], ['les', 4], ['récits…', 5], ['ce', 6, { br: true }], ['sont', 7], ['les', 8], ['doyens', 9, { hl: true }], ['qui', 10], ['les', 11], ['gardent.', 12]],
    },
    {
      id: 'fin', at: 56.0, cut: [40.3, 43.92], hold: true,
      words: [['Le', 40.36], ['cahier', 40.48], ['est', 40.88], ['ouvert', 41.04], ['Il', 41.84], ['reste', 42.0], ['à', 42.24], ["l'écrire", 42.293], ['ensemble', 43.4]],
      tokens: [['Le', 0], ['cahier', 1], ['est', 2], ['ouvert.', 3], ['Il', 4, { br: true }], ['reste', 5], ['à', 6], ["l'écrire,", 7], ['ensemble.', 8, { hl: true }]],
    },
  ],
};
