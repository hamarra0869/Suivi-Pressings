# Le Wafou · film TikTok 9:16

Film vertical **1080 × 1920, 60 i/s, 25,000 s (1500 images)**, H.264 `yuv420p` + AAC.
HTML/SVG + GSAP, capture image par image dans Chromium, encodage FFmpeg.
Toutes les images sont dessinées en code (aucune photo). Nature morte stricte : aucune personne ni animal.

## Direction artistique

| | |
|---|---|
| Palette (relevée à la pipette sur les captures du site) | brun `#6A4B2E` (cadres, bandeaux, logo) · or `#F4AF14` (boutons, bloc Réservation) · brun foncé `#342A25` (fond « Bienvenue ») · motif `#604632` · blanc `#FFFFFF` · ocre façade `#ECA74F` |
| Polices (OFL, fichiers locaux) | **Allison** : script proche de « Bienvenue / Réservation » · **Bodoni Moda** : proche du « WAFOU » du logo · **Inter** : texte courant et boutons |
| Mise en page | celle du site : photo dans un cadre brun de 22 px, bandeau brun en capitales blanches, texte brun sur blanc, bloc or « Réservation » |
| Geste signature | arche plein cintre (portes des façades, arche du logo) qui s'ouvre depuis le bas avec un liseré or |
| Courbes | ressort amorti (dépassement ≈ 4 %) pour les entrées, Bézier `power3.inOut` pour les transitions, `power3.in` pour les sorties. Aucun mouvement linéaire. |
| Son | bruitages seuls, calés sur une grille muette à 120 BPM (1 temps = 0,5 s = 30 images). Aucune musique. −22,5 LUFS, crête −1,6 dBTP. |

## Storyboard

| Scène | Temps / images | Visuel et animation | Texte à l'écran |
|---|---|---|---|
| S1 Hook | 0,00–2,75 s · 0–165 | Fond brun à motif losangé du site. Tableau des arrivées : « ABIDJAN » posé dès l'image 0, la 2e ligne défile en volets et se fige sur « 10 MIN » (0,4–1,0 s). Titre script écrit de gauche à droite. | ARRIVÉES · ABIDJAN · 10 MIN · *de l'aéroport* · LE WAFOU · HÔTEL |
| T1 | 2,00–2,75 s · 120–165 | L'arche s'ouvre depuis le bas et révèle la page. | — |
| S2 Façade | 2,00–7,00 s · 120–420 | Ocres à créneaux, tours à pinacles, palmiers qui se balancent. Mur et tours montent en ressort, torons qui sortent, massifs fleuris. Ken Burns de 6 %. | HÔTEL MYTHIQUE · *Bienvenue* · Un lieu insolite / et incontournable d'Abidjan |
| S3 Piscine | 6,25–11,00 s · 375–660 | Paillote, pont bleu dont le garde-corps se dessine, reflets d'eau animés, transats qui glissent, panoramique latéral. | PISCINE · *Bain de soleil* · au bord de la piscine |
| S4 Chambres | 10,25–15,00 s · 615–900 | Chambre : oreillers qui tombent, puis trois ambiances relevées sur les photos du site (bois et rouge, bleu, vert) qui changent sur les temps 12, 13 et 14 s. | HÉBERGEMENT · *Ambiances* · Différentes ambiances / et différents standings |
| S5 Restauration | 14,25–19,00 s · 855–1140 | Assiette au bord de la piscine : assiette qui glisse, une crevette qui tombe par temps, sauce qui se dessine, reflet sur les verres. | RESTAURATION · *Buffets → Menus express → À la carte → Cocktails → Service traiteur* (un mot par temps) |
| S6 Évènementiel | 18,25–22,00 s · 1095–1320 | Scène vide sous une arche ocre, projecteurs qui s'allument un par un et balaient. Compteur 4 → 250. | ÉVÈNEMENTIEL · *4 salles* · de 4 à 250 personnes |
| T6 | 21,25–22,00 s · 1275–1320 | L'arche ouvre le bloc or « Réservation ». | — |
| S7 CTA | 21,50–25,00 s · 1290–1500 | Logo reconstitué (carré brun et tour or, points qui s'allument), « LE WAFOU HOTEL » lettre à lettre, titre script, bouton qui s'ouvre, reflet. Avancée lente de 3 %. | LE WAFOU HOTEL · *Réservation* · RÉSERVEZ SUR LEWAFOU.COM · À 10 minutes de l'aéroport |

Chaque son et chaque début de scène est listé, avec son image, dans `out/reperes.csv` (écrit par l'export).

## Fichiers

```
wafou-tiktok/
├── package.json            dépendances déclarées : gsap, playwright, http-server
├── registre.md             fiche d'unicité du film
├── assets/
│   ├── polices/            Allison, Bodoni Moda, Inter (TTF, licence OFL.txt) + fonts.css
│   └── sons/               16 bruitages CC0 (WAV 48 kHz) + sons.json (points de synchro)
├── src/
│   ├── index.html          structure : hook, page cadrée, bloc Réservation
│   ├── styles.css          charte, mise en page, zones
│   ├── config.js           réglages : durée, zones TikTok, couleurs, CTA, mention DÉMO
│   ├── scenes.js           illustrations SVG (façade, piscine, chambre, assiette, scène, logo)
│   └── film.js             timeline GSAP, courbes ressort, mouvements continus, bruitages
└── scripts/
    ├── lib.mjs             ouverture du film dans Chromium
    ├── check.mjs           contrôle : durée, polices, zones TikTok, fluidité
    ├── stills.mjs          images fixes pour vérification
    └── render.mjs          export MP4 + reperes.csv
```

## Commandes

```bash
cd wafou-tiktok
npm install
npx playwright install chromium    # seulement si Chromium n'est pas déjà installé

# Aperçu en temps réel (barre de lecture, curseur, zones TikTok en rouge, barre espace = lecture)
npm run preview                    # ouvre http://localhost:8080/src/index.html?preview

# Contrôle avant export (zones de sécurité, fluidité, durée, polices)
npm run check

# Export final -> out/le-wafou_tiktok_9x16.mp4 (environ 4 à 5 min)
npm run render
# Brouillon rapide -> out/le-wafou_tiktok_9x16_brouillon.mp4
npm run render:draft
```

L'encodage utilisé par `render.mjs` équivaut à :

```bash
ffmpeg -f image2pipe -framerate 60 -c:v png -i - \
  -c:v libx264 -preset slow -crf 14 -tune animation -profile:v high -level:v 4.2 \
  -pix_fmt yuv420p -x264-params keyint=60:min-keyint=60 -r 60 video.mp4
ffmpeg -i video.mp4 -i audio.wav -c:v copy -c:a aac -b:a 192k -map_metadata -1 \
  -fflags +bitexact -movflags +faststart -t 25 le-wafou_tiktok_9x16.mp4
```

## Zones de sécurité

Texte limité à x 60–940 et y 150–1740 (140 px à droite, 180 px en bas, 150 px en haut pour la barre « Suivis / Pour toi »).
Tout le texte réel reste au-dessus de y 1610. `npm run check` mesure chaque mot sur une image sur trois et échoue si l'un sort du cadre.

## À remplacer ou à confirmer

- **Logo** : redessiné en code à partir de la capture. Fournir le fichier original (PNG transparent ou SVG) pour une version exacte.
- **Mention « DÉMO »** : `demoBadge: true` dans `src/config.js`. La passer à `false` si le film est commandé par Le Wafou.
- **Lagune** : le site ne la mentionne pas dans les captures fournies, donc le film n'en parle pas.
- **Prix** : volontairement absents (ceux du site sont des tarifs Booking et Expedia, susceptibles de changer).
