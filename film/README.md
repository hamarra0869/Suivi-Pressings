# Film DEKROU PRESSING (24 s, 1080 × 1920, 30 i/s)

Film vertical entièrement dessiné en code. Il montre la vraie interface de l'application (`../styles.css`), avec des données de démonstration.

## Techniques

Relevées image par image sur la vidéo TikTok de @tonytuyisenge (7692477698614119713), puis traduites en objets de pressing.

| Technique observée | Version de ce film | Où |
|---|---|---|
| Logo traversé par la caméra pour entrer dans la scène | L'étiquette « N° ? » se retourne et devient l'écran | `film.js`, « étiquette qui se retourne » |
| Interface inclinée jusqu'à 30°, caméra jamais fixe | `kf()` (images clés) et `cam()` (point visé, inclinaison, échelle) | scènes 2, 3, 4 |
| Flou de profondeur sur les lignes hors sujet | Flou calculé selon la distance au point visé | `.r` dans `seek()` |
| Mots qui arrivent flous, l'un après l'autre | `title()` | toutes |
| Vrai flou de vitesse | 2 à 14 sous-images par image, mélangées en lumière linéaire | `rendu.py`, `frame()` |
| Onde de choc au toucher | Anneau qui déforme l'image | `rendu.py`, `post()` |
| Transition en spirale | Torsion à la sortie, détorsion à l'entrée | `fx().swirl` |
| Panoramique fouetté | Sortie et entrée latérales rapides | 11,8 à 12,7 s |
| Franges de couleur dans les moments rapides | Aberration chromatique passagère | `fx().ca` |
| Bulles, points de saisie, compteurs | Reçu qui s'imprime, total qui défile, pastille qui bascule | scènes 2 à 4 |
| Traits lumineux qui dessinent le final | Deux fils tirés par des aiguilles, puis le contour de la chemise | `thread()` |
| Éclair | Vapeur de fer | `steam()` |

## Refaire le film

```bash
pip install playwright opencv-python-headless numpy     # ffmpeg et Chromium requis
python3 rendu.py planche planche.png 0 2.5 7.3 20.8     # vérifier des instants
python3 rendu.py film film.mp4 dossier_sons             # film complet
```

- `CHROMIUM` indique le chemin du navigateur s'il n'est pas dans `/opt/pw-browsers/chromium`.
- `dossier_sons` contient un WAV par bruitage nommé dans `window.sfx` (`film.js`) et `synchro.json` (nom du son → instant de l'impact, en secondes). Sons utilisés : SFX Kit de Wyzowl, CC0. Sans ce dossier, le film est muet.
- Textes : `film.html`. Rythme : `film.js`. Aucune musique, aucune personne, main ni animal.
- Polices : Bricolage Grotesque, Inter, JetBrains Mono (licence OFL 1.1).
