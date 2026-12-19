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

## Fichiers

```
wafou-tiktok/
├── package.json            dépendances déclarées : gsap, playwright, http-server
├── registre.md             fiche d'unicité du film
├── assets/
│   ├── photos/             photos et logo du site (créés par prepare_photos.py, hors git)
│   ├── voix/               voix off ElevenLabs voix-brute.mp3 (hors git)
│   ├── polices/            Allison, Inter (TTF, licence OFL.txt) + fonts.css
│   └── sons/               16 bruitages CC0 (WAV 48 kHz) + sons.json (points de synchro)
├── src/
│   ├── index.html          structure : hook, page cadrée, bloc Réservation
│   ├── styles.css          charte, mise en page, zones
│   ├── config.js           réglages : durée, zones TikTok, couleurs, CTA, offre, mention DÉMO
│   ├── voix.js             voix off : découpe des phrases, horodatage des mots, sous-titres et mots clés
│   ├── scenes.js           géométrie de l'arche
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
