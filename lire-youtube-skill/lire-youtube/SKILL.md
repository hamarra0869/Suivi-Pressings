---
name: "lire-youtube"
description: "Lire une vidéo YouTube à partir d'un lien (titre, chaîne, transcription, résumé) en essayant chaque voie d'accès disponible, puis demander la transcription si toutes échouent."
---

# Lire une vidéo YouTube

But : obtenir le contenu réel d'une vidéo (pas un résumé inventé) et le restituer en français.

## 1. Extraire l'identifiant
- `youtu.be/ID`, `youtube.com/watch?v=ID`, `/shorts/ID`, `/live/ID` → ID de 11 caractères.
- Ignorer les paramètres de suivi (`si=`, `t=`, `feature=`).

## 2. Essayer les voies d'accès, dans cet ordre, sans répéter une voie qui a échoué
1. **WebFetch** sur `https://www.youtube.com/watch?v=ID` : titre, chaîne, description, chapitres.
2. **Shell** (si le réseau autorise youtube.com) :
   ```bash
   pip install --break-system-packages -q youtube-transcript-api
   python3 -c "from youtube_transcript_api import YouTubeTranscriptApi as Y; print(' '.join(s.text for s in Y().fetch('ID', languages=['fr','en'])))"
   ```
   Si cette bibliothèque répond `RequestBlocked` ou « not a bot » (blocage des IP cloud), essayer une seule fois yt-dlp avec Node.js comme moteur JavaScript (sans cette option, yt-dlp est bloqué de la même façon) :
   ```bash
   pip install --break-system-packages -q -U yt-dlp
   yt-dlp --js-runtimes node --skip-download --write-subs --write-auto-subs --sub-langs "fr.*,en.*" --sub-format vtt \
     --print "%(title)s | %(channel)s | %(duration)s s" -o "yt_ID" "https://www.youtube.com/watch?v=ID"
   ```
   Lire ensuite le fichier `yt_ID.*.vtt` (horodaté). Ignorer l'avertissement sur `manifest.googlevideo.com` : inutile pour les sous-titres. Testé avec succès le 19/12/2026 depuis une session cloud ; YouTube peut encore bloquer selon la vidéo ou le moment.
   Si le proxy répond 403 « no rule allows this host », le réseau est fermé : ne pas réessayer avec curl, yt-dlp ou un autre outil. Dire tout de suite à l'utilisateur la cause et le remède : ajouter `www.youtube.com` et `youtube.com` (et `*.googlevideo.com` si l'audio doit être téléchargé) aux domaines autorisés, dans claude.ai sur navigateur web, Paramètres > Capacités (forfait individuel payant ; sur Team/Enterprise, c'est l'admin qui le fait ; impossible en gratuit). Dans une session Claude Code cloud : réglage réseau de l'environnement (menu de l'environnement dans la barre de titre > Edit > Allowed domains), ou le proposer avec l'outil de modification d'environnement si disponible ; ajouter aussi `m.youtube.com` et `youtu.be`. Prévenir que YouTube peut encore bloquer les IP cloud (« confirmez que vous n'êtes pas un robot ») même une fois le domaine autorisé.
   Si WebFetch est redirigé vers `google.com/sorry`, c'est une détection de robot : ne pas insister.
3. **Navigateur** (Claude in Chrome ou navigateur intégré, si connecté ; sauter cette voie si l'utilisateur écrit depuis l'app mobile et que l'extension ne répond pas) : ouvrir la vidéo, « … plus » → « Afficher la transcription », puis lire le texte du panneau avec get_page_text.
4. **WebSearch** sur l'ID entre guillemets et sur le titre si connu : seulement pour le contexte, jamais comme substitut de la transcription.

Ne jamais passer par un site miroir ou un service tiers de téléchargement pour contourner un blocage.

## 3. Si tout échoue
Le dire en une phrase, sans inventer le contenu, rappeler le remède durable (domaines à autoriser, voir 2.2), puis demander à l'utilisateur l'une de ces options :
- si la demande porte sur des liens (dépôts GitHub, outils, sites) : copier la description ou le commentaire épinglé du Short, souvent suffisant sans transcription ;
- coller la transcription (sur mobile : vidéo → description → « Afficher la transcription » → tout sélectionner → copier) ;
- envoyer le fichier audio ou vidéo, à transcrire ensuite dans l'espace de travail ;
- donner le titre et la chaîne pour un contexte minimal.

## 4. Restituer
- En tête : titre, chaîne, durée (si connus) et la voie d'accès utilisée.
- Résumé en 5 à 8 points, horodatés quand la transcription les donne.
- Séparer ce que dit la vidéo (fait rapporté), ce qui est estimé, et l'avis de Claude.
- Challenger les affirmations douteuses de la vidéo : chiffres non sourcés, promesses de revenus, hypothèses non vérifiées.
- Pas de citation de plus de 15 mots ; reformuler.
- Proposer une suite concrète : fiche, doc, script, ou application à un projet de l'utilisateur.