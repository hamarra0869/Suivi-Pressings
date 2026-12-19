# Film démo DEKROU PRESSING (15 s, 9:16)

Rendu : `out/DEKROU-PRESSING_demo_9x16.mp4` (1080x1920, 30 i/s, H.264, bruitages seuls, aucune musique).

| Fichier | Rôle |
|---|---|
| `charte-de-style.md` | Palette, typo, espace, rythme, interdits |
| `index.html` | Décor et interface reconstruite (plat, sans appareil) |
| `film.js` | Timeline GSAP en frames + partition des sons (`cue`) |
| `capture.mjs` | Rendu déterministe : `node capture.mjs still 20,160` ou `node capture.mjs all` |
| `qa.py` | Mesure vitesse/accélération, chevauchements, marges |
| `mix.py` | Place chaque son sur son point de synchro, d'après `out/score.json` |

## Refaire le film
```bash
npm install
node capture.mjs all          # 2 250 sous-images (5 par image, flou de mouvement)
python3 qa.py && python3 mix.py
ffmpeg -framerate 150 -i out/frames/%05d.png -i out/mix_raw.wav \
 -filter_complex "[0:v]tmix=frames=5,select='eq(mod(n\,5)\,4)',setpts=N/30/TB,format=yuv420p[v];[1:a]loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[a]" \
 -map "[v]" -map "[a]" -r 30 -c:v libx264 -preset slow -crf 16 -tune animation -c:a aac -b:a 192k \
 -movflags +faststart -map_metadata -1 -shortest out/DEKROU-PRESSING_demo_9x16.mp4
```
Polices : OFL. Sons : CC0 (SFX Kit Wyzowl). Nom du client, numéro et montants : données de démonstration.
