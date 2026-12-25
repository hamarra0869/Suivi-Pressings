# DEKROU PRESSING — Suivi des dépôts

Application web (PWA) de gestion des dépôts de pressing avec envoi de reçus WhatsApp.
Chaque pressing saisit son nom, son téléphone et son adresse (⚙️ Réglages) : ils apparaissent sur ses reçus.
Les données restent sur l'appareil (localStorage) ; l'application fonctionne hors-ligne.
Une sauvegarde (⚙️ → Sauvegarder / Restaurer) permet de changer de téléphone sans rien perdre.

## Licence PRO

- Essai gratuit : 30 dépôts (constante `FREE_DEPOSITS` dans `app.js`).
- Le pressing envoie son **ID appareil** (`DKX-XXXX-XXXX`) depuis ⚙️ → 🔑 Licence.
- La clé PRO est une signature ECDSA P-256 de cet ID. L'application ne contient que la **clé publique** :
  elle peut vérifier une clé mais pas en fabriquer.
- `SUPPORT_WHATSAPP` (`app.js`) : numéro qui reçoit les demandes de licence et les avis.
- Les clés sont créées avec le générateur **privé** (fichier HTML contenant la clé privée),
  qui ne doit **jamais** être ajouté à ce dépôt (protégé par `.gitignore`).

## Saisie et tarifs

- **Réglages → Mes tarifs** : un article par ligne, au format `Chemise : 500`. Les prix d'exemple fournis au départ sont à adapter.
- Sur l'écran *Nouveau dépôt*, on touche + / − sur chaque article ; le total se calcule seul et reste modifiable (vider le champ remet le calcul automatique).
- Le reçu WhatsApp détaille chaque ligne. Les anciennes fiches (texte libre) restent lisibles et se renvoient comme avant.
- **Modifier** (sur chaque fiche) corrige le client, les articles, les montants ou la date, et annule une étape touchée par erreur (*Linge prêt*, encaissement, *Remis*). Une avance corrigée ici ne compte pas dans « Encaissé aujourd'hui ».
- Un brouillon est gardé 12 heures si la saisie est interrompue.
- Une fiche passe de *À traiter* à *Prêt* (client prévenu), puis *Remis* une fois le linge récupéré.

## Code secret

- Facultatif (Réglages) : 4 à 6 chiffres, demandé à l'ouverture et après 5 minutes en arrière-plan. Au-delà de 5 erreurs, l'attente s'allonge.
- Un code de secours est affiché une fois à la création. Il supprime le code secret en cas d'oubli.
- C'est un verrou d'écran : les fiches ne sont pas chiffrées dans le téléphone. Le verrouillage du téléphone reste nécessaire.

## Sauvegarde et exports

- Une carte sur l'accueil indique l'état de la sauvegarde : verte (à jour), orange (à faire, dès 17 h s'il y a eu des changements), rouge (aucune sauvegarde ou plus de 7 jours).
- **Sauvegarder** crée un fichier chiffré (format version 3 : AES-256-GCM, clé tirée du mot de passe par PBKDF2). Le mot de passe est choisi à la première sauvegarde. La clé reste sur le téléphone pour ne pas le redemander ; un autre téléphone le demande. Mot de passe perdu = fichier illisible.
- Les anciens fichiers non chiffrés (versions 1 et 2) restent acceptés. Le **Tableau Excel** n'est pas chiffré.
- **Restaurer** montre d'abord un aperçu (date, nombre de fiches, fiches qui seraient ajoutées), puis propose *Fusionner* (n'efface rien) ou *Remplacer toutes mes fiches*. L'état précédent est copié avant : **Annuler la dernière restauration** (Réglages) le remet.
- Un fichier abîmé ou modifié à la main est refusé.
- **Tableau Excel** exporte les fiches en CSV (séparateur `;`, lisible dans Excel et Google Sheets). **Récap du jour** prépare un message WhatsApp : dépôts reçus, encaissé, linge prêt, retards, reste à encaisser.
- Les encaissements faits à partir de cette version sont datés (`paidAt`, `settledAmount`) ; ceux d'avant ne figurent pas dans « Encaissé aujourd'hui ».

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Interface de l'application |
| `app.js` | Logique de l'application |
| `styles.css` | CSS Tailwind **précompilé** (généré, ne pas éditer à la main) |
| `sw.js` | Service worker (cache hors-ligne) |
| `manifest.webmanifest`, `icon.svg`, `icon-*.png` | Installation sur l'écran d'accueil |

## Régénérer `styles.css`

À faire après avoir ajouté ou modifié des classes Tailwind dans `index.html` :

```bash
npx tailwindcss@3 -c tailwind.config.js -i tailwind.input.css -o styles.css --minify
```

**À chaque mise en ligne, incrémenter `CACHE` dans `sw.js`** (ex. `dekrou-v10` → `dekrou-v11`) : sans cela, les téléphones gardent l'ancienne version. La nouvelle apparaît à l'ouverture suivante.

## Tests

```bash
npm install
npx playwright install chromium
npm test
```

Les deux premières commandes ne servent qu'une fois. Les tests ouvrent l'application dans un navigateur et vérifient les dépôts et encaissements, la sauvegarde et la restauration, et la limite d'essai avec la licence. Aucun message WhatsApp n'est envoyé.

## Mise en ligne (GitHub Pages)

1. GitHub → **Settings** → **Pages**.
2. *Source* : **Deploy from a branch** ; *Branch* : **main**, dossier **/ (root)** → **Save**.
3. Après 1 à 2 minutes, l'application est disponible sur `https://<utilisateur>.github.io/Suivi-Pressings/`.

Sécurité : une politique CSP n'autorise que les scripts du site lui-même, et tout texte saisi est échappé avant affichage.
