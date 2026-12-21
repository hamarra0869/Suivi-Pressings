# Kokodjimono · « Le cahier d'enquête »

Film motion design vertical 9:16, 1080×1920, 30 i/s, 60 s. Il présente le **plan** de la monographie du village de Kokodjimono (Worodougou, près de Morondo) : 4 chapitres et ce qu'il reste à recueillir auprès des doyens.

Parti pris : un cahier d'écolier (réglure Seyès) s'ouvre ; chaque page garde des cases vides et des questions au crayon. Le film n'affirme rien de plus que le plan fourni : les fondateurs, les dates, les lignées (Koyaka ? Malinké ?), les danses (Kouroubi ? Dagbê ?) et le nom (Kokodjimono ou Korodjimono ?) sont posés comme **questions à vérifier**. Le schéma du chapitre 1 est un schéma d'emboîtement administratif, pas une carte.

Nature morte stricte : cahier, crayon, dessins au trait d'objets et de cultures, aucune personne, main ni animal. Aucune musique : voix off, bruitages de papier et de crayon.

## Commandes

```
npm install
npm run preview      # aperçu dans le navigateur (src/film.html)
npm run check        # zones TikTok, polices, fluidité
npm run stills -- 5 12 30   # images fixes dans out/stills
npm run render       # out/kokodjimono_cahier-enquete_9x16.mp4 (+ out/reperes.csv)
```

## Fichiers

- `src/film.html`, `src/film.css`, `src/film.js` : le film (GSAP, timeline en pause, `seek(t)`).
- `src/commun.js` : ressort amorti, ajustement des titres, sous-titres mot à mot.
- `src/voix.js` : découpe de la voix et horodatage des mots.
- `assets/polices/` : Bricolage Grotesque et Lexend (OFL). `assets/sons/` : bruitages CC0.
- `assets/voix/voix-recit.mp3` : voix off ElevenLabs (voix « Diba », eleven_v4), **hors git** ; à placer là avant le rendu.

## Avant diffusion

Faire relire par les doyens et vérifier auprès de sources officielles : rattachement administratif (Morondo, Worodougou, Woroba), climat, lignées, danses, orthographe du nom.
