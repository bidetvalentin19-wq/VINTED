# Comet Hop

Jeu HTML5 à une touche pour CrazyGames. Un seul fichier, aucune dépendance, il charge en moins d'une seconde.

## Jouer
Touche l'écran (ou Espace) pour lancer la comète. Elle part tout droit dans la direction où elle tourne.
Entre dans le cercle pointillé d'une planète pour t'y accrocher. Passe près de la surface pour un PARFAIT (combo).
Ramasse les étoiles pour débloquer des comètes.

## Publier sur CrazyGames
1. Compresse ce dossier (`index.html`) en zip.
2. Sur developer.crazygames.com : Submit game > HTML5 > envoie le zip.
3. Le SDK CrazyGames v3 est déjà branché : début et fin de partie, pub entre les parties (toutes les 3),
   pub récompensée pour continuer, « happy time » sur un nouveau record, et sauvegarde sur le compte du joueur.
   Hors de CrazyGames, le jeu marche normalement sans pub.

Le texte du jeu s'affiche en français ou en anglais selon la langue du navigateur.

## Fonctionnalités

- **Touche l'écran pour jouer** : sur l'écran titre, un toucher n'importe où lance la partie.
- **PARFAIT** : vise le centre de la planète. Les PARFAIT d'affilée font monter le combo (bonus jusqu'à +5).
- **Difficulté progressive** : planètes plus petites, plus loin, plus mobiles, et comète plus rapide au fil de la partie.
- **Zones** : tous les 25 points, le ciel change de couleur (Aurore, Nébuleuse rose, Soleil rouge, Trou noir…).
- **« Presque ! »** : si tu rates une planète de peu, le jeu te dit de combien de pixels.
- **Missions** : 3 objectifs à la fois qui rapportent des étoiles, de plus en plus durs.
- **Niveaux** : chaque partie donne de l'XP (score + étoiles). Chaque niveau donne des étoiles ; certains débloquent une comète (niv. 5, 10, 15, 20) ou un effet (niv. 3, 7, 12).
- **Cadeau du jour** : une récompense à chaque visite, qui grandit sur 7 jours d'affilée (10 → 80 étoiles). Sur CrazyGames : « x2 avec une pub ».
- **Défi du jour** : le même parcours pour tout le monde. Une série de jours (🔥) donne un bonus d'étoiles, et ton meilleur essai du jour devient un **fantôme** à battre.
- **Boutique** : comètes, effets d'explosion (Confettis, Étincelles, Étoiles) et bonus à améliorer :
  - Aimant à étoiles (5 niveaux) ;
  - Bouclier : te sauve d'une chute par partie, jusqu'à 3 (pas dans le défi du jour) ;
  - Étoile chanceuse : jusqu'à 50 % de chance qu'une étoile compte double.
- **Pubs récompensées** (seulement sur CrazyGames) : « Continuer », « Doubler les étoiles » en fin de partie, et cadeau du jour x2. Pub entre deux parties toutes les 3 parties.
- **Classement en ligne** (record et défi du jour) : marche quand le serveur est en ligne, sinon il affiche « hors ligne » et tout le reste fonctionne.

## Mettre en ligne le serveur du classement (optionnel)

Le serveur est dans le dossier `server/` (Node.js). Le plus simple : **Render.com**.

1. Sur render.com : **New > Web Service**, choisis le dépôt GitHub.
2. **Root Directory** : `comet-hop/server`. **Build command** : `npm install`. **Start command** : `npm start`.
3. Render te donne une adresse comme `https://comet-hop-xxxx.onrender.com`.
4. Dans `index.html`, tout en haut du script : `const SERVER_URL='wss://comet-hop-xxxx.onrender.com';` (avec **wss://**).
5. Refais le zip et renvoie-le sur CrazyGames.

Sur l'offre gratuite, le serveur s'endort après 15 minutes et les scores sont effacés à chaque redémarrage. Vercel ne marche pas (pas de WebSocket).
