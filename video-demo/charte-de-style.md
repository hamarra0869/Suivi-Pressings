# Charte de style : film démo DEKROU PRESSING (15 s, 9:16)

Message unique : « Le dépôt, le reçu et le « linge prêt » tiennent dans le téléphone. »
Ton : calme, précis, de quartier. Mouvement posé (famille « ease-out expo doux »), aucun rebond.

## Palette (charte réelle de l'application : manifest + icon.svg)
| Rôle | HEX | Contraste sur fond #f5f5f4 |
|---|---|---|
| Fond | #f5f5f4 | — |
| Encre | #0f172a | 16,6:1 |
| Encre secondaire | #475569 | 7,0:1 |
| Marine (marque, en-têtes) | #1e3a8a | 9,6:1 ; texte blanc dessus 10,4:1 |
| Accent vert (coche, état « Prêt » en aplat seulement) | #10b981 | aplat, jamais du texte |

## Typographie (bibliothèque locale, OFL)
- Titres : Bricolage Grotesque 800, interlettrage −3 %, interligne 1.0
- Texte et interface : DM Sans 600/700, chiffres tabulaires
- Tailles (1080 de large) : légende 72 px · interface 44 à 52 px · secondaire 40 px minimum

## Espace
Grille de 8 px. Marges 64 px. Zone légende : y 240 à 560. Zone téléphone : y 620 à 1500.
Rien d'important sous y 1500 (zone des boutons TikTok/Reels, estimation).

## Rythme
30 i/s, grille silencieuse à 120 BPM : 1 temps = 15 images. Entrées : 15 à 24 images. Sorties : 9 à 12 images.

## Règles
- Nature morte stricte : objets, papier, interface. Aucune personne, main, visage ni animal. Les appuis sont des ondes, pas des doigts.
- Zéro musique : bruitages seulement (bibliothèque CC0).
- Vérité : textes du reçu et du message repris du code de l'application (`app.js`). Nom du client, numéro et montants : données de démonstration, mention à l'écran.
- Interdits : dégradés, glow, ombres floues > 24 px, mockup 3D penché, easing linéaire, rebond.
