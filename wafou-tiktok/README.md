# Le Wafou · film TikTok 9:16

Film vertical **1080 × 1920, 60 i/s, 27,000 s (1620 images)**, H.264 `yuv420p` + AAC.
HTML/SVG + GSAP, capture image par image dans Chromium, encodage FFmpeg.
Images : **photos et logo originaux de lewafou.com**, téléchargés et recadrés par `scripts/prepare_photos.py`. Seules les photos sans personne ni animal sont retenues (nature morte stricte) ; la chambre Prestiges est recadrée pour exclure un tableau représentant un visage, le panorama du jardin pour exclure de petites silhouettes.

## Direction artistique

| | |
|---|---|
| Palette (relevée à la pipette sur les captures du site) | brun `#6A4B2E` (cadres, bandeaux, logo) · or `#F4AF14` (boutons, bloc Réservation) · brun foncé `#342A25` (fond « Bienvenue ») · motif `#604632` · blanc `#FFFFFF` · ocre façade `#ECA74F` |
| Polices (OFL, fichiers locaux) | **Allison** : script proche de « Bienvenue / Réservation » · **Inter** : texte courant et boutons. Le mot « WAFOU » vient du logo original. |
| Mise en page | celle du site : photo dans un cadre brun de 22 px, bandeau brun en capitales blanches, texte brun sur blanc, bloc or « Réservation » |
| Geste signature | arche plein cintre (portes des façades, arche du logo) qui s'ouvre depuis le bas avec un liseré or |
| Courbes | ressort amorti (dépassement ≈ 4 %) pour les entrées, Bézier `power3.inOut` pour les transitions, `power3.in` pour les sorties. Aucun mouvement linéaire. |
| Voix off | française, voix ElevenLabs « Aminata » (accent ouest-africain), modèle `eleven_v4`, une prise découpée en 7 phrases posées sur les scènes (`src/voix.js`). Texte tiré du site uniquement. |
| Sous-titres | style TikTok, mot par mot au moment où il est dit (Inter 600, 60 px, brun foncé). Mots clés sur pavé or `#F4AF14` (texte `#342A25`, contraste 7,3:1) ; sur le bloc Réservation, pavé brun `#6A4B2E` texte blanc. |
| Son | voix + bruitages calés sur une grille muette à 120 BPM. Aucune musique. Bruitages atténués sous la voix (sidechain). −14,5 LUFS, crête −1,3 dBTP. |

## Storyboard

| Scène | Temps / images | Visuel et animation | Texte à l'écran |
|---|---|---|---|
| S1 Hook | 0,00–2,75 s · 0–165 | Fond « Fond-Marron » du site. Tableau des arrivées : « ABIDJAN » dès l'image 0, la 2e ligne défile en volets et se fige sur « 10 MIN » (0,4–1,0 s). Voix : « À dix minutes de l'aéroport… » (pas de sous-titre : le tableau l'écrit déjà). | ARRIVÉES · ABIDJAN · 10 MIN · *de l'aéroport* · LE WAFOU · HÔTEL |
| T1 | 2,00–2,75 s | Arche qui s'ouvre depuis le bas, liseré or. | — |
| S2 Façade | 2,00–7,00 s · 120–420 | Panoramique lent sur la façade ocre (photo d'accueil 1), coupe sur le temps à 5,0 s vers l'intérieur de la paillote (photo d'accueil 4). | HÔTEL MYTHIQUE · *Bienvenue* · sous-titres : Le **Wafou.** / Un lieu insolite et **incontournable** d'Abidjan. |
| S3 Piscine | 6,25–11,00 s · 375–660 | Panoramique sur la piscine et le pont blanc (photo d'accueil 2), coupe à 9,0 s vers le jardin. | PISCINE · *Bain de soleil* · sous-titres : Bain de **soleil,** / au bord de la **piscine.** |
| S4 Chambres | 10,25–15,00 s · 615–900 | Une catégorie par temps, avec étiquette : Clubs (10,25), Luxes (12,0), Suites (13,0), Prestiges (14,0). Zoom lent. | HÉBERGEMENT · *Ambiances* · sous-titres : Des ambiances et des **standings** différents, / **petit-déjeuner** inclus. |
| S5 Restauration | 14,25–19,00 s · 855–1140 | Assiette au bord de la piscine, coupe à 16,5 s vers la table du dîner de gala. | RESTAURATION · *Buffets → Menus express → À la carte → Cocktails → Service traiteur* (un mot par temps) · sous-titres : **Buffets,** menus express, / **cocktails,** service traiteur. |
| S6 Évènementiel | 18,25–22,00 s · 1095–1320 | Les 4 salles du site, une coupe toutes les 0,75 s : Paillote 350 m², Bandama 135 m², Comoé 64 m², Cavally 25 m². Compteur 4 → 250 dans le pavé or, lancé quand la voix dit « deux cent cinquante ». | ÉVÈNEMENTIEL · *4 salles* · sous-titres : **4** salles, / de 4 à **250** personnes. |
| T6 | 21,75–22,50 s | L'arche ouvre le bloc or « Réservation ». | — |
| S7 CTA + offre | 22,00–27,00 s | Logo original sur carte blanche, titre script, bouton qui s'ouvre sur « sur lewafou.com », reflet. Le bandeau offre s'ouvre sur « au meilleur tarif » (≈ 25,1 s). Avancée lente de 3 %. | *Réservation* · RÉSERVEZ SUR LEWAFOU.COM · MEILLEUR TARIF EN DIRECT / Petit-déjeuner inclus · sous-titres : Réservez **en direct** / sur **lewafou.com,** / au **meilleur tarif.** |

Chaque son et chaque début de scène est listé, avec son image, dans `out/reperes.csv` (écrit par l'export).

## Version courte « Buffet du dimanche » (15 s)

`src/buffet.html` · même charte, même arche, même voix. Source unique : page Restauration du site, « Buffet à volonté : Chaque dimanche un buffet gastronomique aux thématiques variées et à volonté », et son formulaire « Réservation ».

| Scène | Temps | Visuel | Voix et sous-titres |
|---|---|---|---|
| S1 Hook | 0–2,75 s | Tableau à volets qui se fige sur DIMANCHE (0,3–0,86 s), *Buffet à volonté*, LE WAFOU · ABIDJAN | « Chaque dimanche, au Wafou… » (pas de sous-titre) |
| S2 | 2,0–5,5 s | Assiette de crevettes au bord de la piscine · BUFFET À VOLONTÉ · *Gastronomie* | Un buffet **gastronomique.** |
| S3 | 4,5–7,75 s | Table dressée : fleurs, viennoiseries, fruits, jus · CHAQUE DIMANCHE · *Thématiques* | Des thématiques **variées.** |
| S4 | 6,5–9,5 s | Tables dressées sous la paillote · RESTAURATION · *À volonté* | Et tout, **à volonté.** |
| S5 CTA | 8,75–15 s | Bloc Réservation : logo, bouton RÉSERVEZ SUR LEWAFOU.COM, carte CHAQUE DIMANCHE / Buffet gastronomique à volonté | Réservez votre **table** / sur **lewafou.com.** |

Attention : **le site n'a aucune photo du buffet lui-même.** Les trois plans sont des photos réelles du restaurant du Wafou (assiette de la page d'accueil, table du petit-déjeuner recadrée sans convives, tables du dîner de gala) qui illustrent le buffet. Avant diffusion, les remplacer par des photos du vrai buffet du dimanche (sans personne). Ni prix ni horaires : le site n'en donne pas.

```bash
npm run preview:buffet   # aperçu
npm run check:buffet     # contrôle
npm run render:buffet    # -> out/le-wafou_buffet_9x16.mp4
```

## Film S10 « Le son d'abord » (15 s, 30 i/s, sans voix)

`src/s10.html` · prompt S10 du doc « 10 prompts TikTok motion design », idée « Trois sons, une arche ». Gros plans sonores enchaînés sans coupe ; chaque plan s'ouvre par une arche au liseré ocre, la couleur des portes en banco des façades. 3 mots au plus par écran. La dernière image est la première : la vidéo boucle sans couture, son compris.

| Temps | Image | Texte | Son |
|---|---|---|---|
| 0–3,5 s | Crevettes en très gros plan, déjà en recul à l'image 0 | LA CARTE · *Grésille* | grésillement dès l'image 0 |
| 3,25–6,75 s | Haut des cocktails (tranche d'orange, ombrelle) | LES COCKTAILS · *Tinte* | glaçons 0,45 s avant l'arche, verre qui tinte |
| 6,5–9,5 s | Piscine et pont blanc, depuis l'eau | LA PISCINE · *Clapote* | clapotis, petite éclaboussure |
| 9,25–10,9 s | Façade ocre, depuis une porte en arche | LE WAFOU · *Abidjan* | ambiance de jardin seule |
| 10,9–11,3 s | Arche vers le bloc or | — | **silence total 0,4 s** |
| 11,3–14,25 s | Logo, bouton | RÉSERVEZ SUR LEWAFOU.COM | impact, clic, reflet |
| 14,25–15 s | L'arche ramène les crevettes, état exact de l'image 0 | — | le grésillement revient (boucle) |

Sons : ambiance, grésillement, glaçons et clapotis générés avec ElevenLabs (`eleven_text_to_sound_v3`), dans `assets/sons-generes/` (hors git) ; verre, éclaboussure, impact et clic viennent de la bibliothèque CC0. Mixage −16,8 LUFS.

```bash
npm run preview:s10   # la lecture boucle comme sur TikTok
npm run check:s10
npm run render:s10    # -> out/le-wafou_s10_9x16.mp4
```

## Fichiers

```
wafou-tiktok/
├── package.json            dépendances déclarées : gsap, playwright, http-server
├── registre.md             fiche d'unicité du film
├── assets/
│   ├── photos/             photos et logo du site (créés par prepare_photos.py, hors git)
│   ├── voix/               voix off ElevenLabs voix-brute.mp3, voix-buffet.mp3 (hors git)
│   ├── sons-generes/       bruitages ElevenLabs du film S10 (hors git)
│   ├── polices/            Allison, Inter (TTF, licence OFL.txt) + fonts.css
│   └── sons/               16 bruitages CC0 (WAV 48 kHz) + sons.json (points de synchro)
├── src/
│   ├── index.html          structure : hook, page cadrée, bloc Réservation
│   ├── styles.css          charte, mise en page, zones
│   ├── config.js           réglages : durée, zones TikTok, couleurs, CTA, offre, mention DÉMO
│   ├── voix.js             voix off : découpe des phrases, horodatage des mots, sous-titres et mots clés
│   ├── scenes.js           géométrie de l'arche
│   ├── commun.js           partagé : ressort, sous-titres mot à mot, titres ajustés, volets, motif
│   ├── buffet.html/.css/.js version courte « Buffet du dimanche » (15 s)
│   ├── voix-buffet.js      voix et sous-titres de la version buffet
│   ├── s10.html/.css/.js   film S10 « Le son d'abord » (15 s, 30 i/s, boucle)
│   └── film.js             plans photo, timeline GSAP, sous-titres, courbes ressort, panoramiques, bruitages
└── scripts/
    ├── prepare_photos.py   téléchargement et recadrage des photos du site
    ├── lib.mjs             ouverture du film dans Chromium
    ├── check.mjs           contrôle : durée, polices, zones TikTok, fluidité
    ├── stills.mjs          images fixes pour vérification
    └── render.mjs          export MP4 (voix + bruitages, -14 LUFS) + reperes.csv
```

## Commandes

```bash
cd wafou-tiktok
npm install
pip install pillow && python3 scripts/prepare_photos.py   # photos et logo depuis lewafou.com
npx playwright install chromium    # seulement si Chromium n'est pas déjà installé

# Aperçu en temps réel (barre de lecture, curseur, zones TikTok en rouge, barre espace = lecture)
npm run preview                    # ouvre http://localhost:8080/src/index.html?preview

# Contrôle avant export (zones de sécurité, fluidité, durée, polices)
npm run check

# Export final -> out/le-wafou_tiktok_9x16.mp4 (environ 8 min)
npm run render
# Brouillon rapide -> out/le-wafou_tiktok_9x16_brouillon.mp4
npm run render:draft
# Refaire seulement le son (après un changement de voix ou de bruitage), sans recapturer les images
node scripts/render.mjs --audio-only
```

L'encodage utilisé par `render.mjs` équivaut à :

```bash
ffmpeg -f image2pipe -framerate 60 -c:v png -i - \
  -c:v libx264 -preset slow -crf 14 -tune animation -profile:v high -level:v 4.2 \
  -pix_fmt yuv420p -x264-params keyint=60:min-keyint=60 -r 60 video.mp4
ffmpeg -i video.mp4 -i audio.wav -c:v copy -c:a aac -b:a 192k -map_metadata -1 \
  -fflags +bitexact -movflags +faststart -t 27 le-wafou_tiktok_9x16.mp4
```

## Zones de sécurité

Texte limité à x 60–940 et y 150–1740 (140 px à droite, 180 px en bas, 150 px en haut pour la barre « Suivis / Pour toi »).
Tout le texte réel reste au-dessus de y 1700 (sous-titres : 2 lignes au plus à partir de y 1508). `npm run check` mesure chaque mot sur une image sur trois et échoue si l'un sort du cadre.

## À savoir

- **Droits** : les photos et le logo appartiennent au Wafou. Ils ne sont pas versionnés (dépôt public) ; à utiliser avec l'accord de l'hôtel.
- **Qualité** : les photos d'accueil (1734 px) et deux photos de salles (1024 px) sont agrandies de 1,5 à 1,6 fois, avec une accentuation légère. Les fichiers d'origine en pleine définition donneraient une image plus nette.
- **Mention « DÉMO »** : `demoBadge: true` dans `src/config.js`. La passer à `false` si le film est commandé par Le Wafou.
- **Voix off** : `assets/voix/voix-brute.mp3` n'est pas versionné. Pour la refaire : ElevenLabs, voix « Aminata – Silky and Persuasive » (`dE11Cb0sWlFkslWsDosW`), modèle `eleven_v4`, le texte des 7 phrases de `src/voix.js`. Une nouvelle prise change les durées : remesurer les découpes (`ffmpeg -af silencedetect=n=-38dB:d=0.05`) et l'horodatage des mots dans `src/voix.js`.
- **Offre** (`offre` dans `src/config.js`) : « Meilleur tarif en direct · Petit-déjeuner inclus » reprend deux phrases du site. **À faire valider par l'hôtel.** `code` est vide : il ne doit recevoir qu'un code de réduction réellement créé par l'hôtel dans son formulaire de réservation.
- **Lagune et prix** : absents. Le site ne parle pas de lagune ; les prix (site, Booking, Expedia) changent.
