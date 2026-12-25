# Dekrou Pressing : règles du projet

PWA de suivi des dépôts de pressing en Côte d'Ivoire. HTML + JavaScript sans framework ni compilation, données dans le `localStorage` du téléphone, aucun serveur. Fonctionnement détaillé : `README.md`.

## Avant de dire que c'est fini

- Lancer `npm test` (tests dans un vrai navigateur). Ne jamais retirer ou affaiblir un test pour le faire passer.
- Tout changement sur l'argent, la sauvegarde ou la licence s'accompagne d'un test.
- Pour un changement visible, ouvrir l'application en largeur 390 px et regarder l'écran.

## À ne pas casser

- **Clé privée** : le générateur de licences et sa clé privée n'entrent jamais dans ce dépôt. `app.js` ne contient que la clé publique ; la changer invalide toutes les licences vendues.
- **Clés `localStorage`** (constantes en haut de `app.js`, dont les anciennes `vdi_pressing_*`) : ne pas les renommer, les pressings perdraient leurs fiches.
- **Sauvegardes** : les formats 1, 2 (non chiffrés) et 3 (chiffré) doivent rester lisibles. Un nouveau champ de fiche doit être ajouté à `cleanDeposit`, sinon il disparaît à la restauration.
- **Écriture des fiches** : passer par `change()`, ou par `persist()` avec retour en arrière si l'enregistrement échoue (téléphone plein).
- **Argent** : montants entiers en FCFA, `balance = total - advance`. `paidAt` et `settledAmount` servent à « Encaissé aujourd'hui ».
- **Sécurité** : `escapeHtml` sur tout texte saisi placé dans du HTML. La CSP interdit les scripts et styles en ligne, ainsi que toute ressource externe.

## À chaque mise en ligne

- La branche `main` est publiée par GitHub Pages.
- Si un fichier de l'application a changé, augmenter `CACHE` dans `sw.js` (`dekrou-vN`), sinon les téléphones gardent l'ancienne version. Mettre aussi à jour la liste `ASSETS` si un fichier s'ajoute.
- Après un changement de classes Tailwind dans `index.html` ou `app.js`, régénérer `styles.css` (commande dans le `README.md`). Ne pas l'éditer à la main.

## Style

- Textes de l'application en français simple et court, compréhensibles sans connaissances techniques.
- Commentaires de code en français.
- Pas de dépendance dans l'application ; Playwright sert uniquement aux tests.
- Visuels en nature morte stricte : ni personne, ni main, ni animal.
