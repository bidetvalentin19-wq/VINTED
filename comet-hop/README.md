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

## Nouveautés

- **Missions** : 3 objectifs à la fois (score, PARFAIT, étoiles, combo, sauts doubles, parties, zones). Chaque mission réussie donne des étoiles, puis elle est remplacée par une plus dure.
- **Zones** : tous les 25 points, le ciel change de couleur (Aurore, Nébuleuse rose, Soleil rouge, Trou noir…).
- **« Presque ! »** : si tu rates une planète de peu, le jeu te dit de combien de pixels.
- **PARFAIT** : vise le centre de la planète. Les PARFAIT d'affilée font monter le combo (bonus jusqu'à +5).
- **Défi du jour** : le même parcours pour tout le monde, chaque jour.
- **Classement** : record de tous les temps, défi du jour, et coop. Ton pseudo est modifiable dans l'écran Classement.
- **Coop** : crée un salon, donne le code de 4 lettres à tes amis (4 joueurs max). Tout le monde joue le même parcours et voit les autres comètes. Si tu tombes, un coéquipier te sauve en réussissant un PARFAIT dans les 10 secondes. La partie finit quand toute l'équipe est éliminée.

## Mettre en ligne le serveur (classement + coop)

Sans serveur, le jeu marche quand même : solo, défi du jour et missions fonctionnent, et le classement affiche « Hors ligne ».

Le serveur est dans le dossier `server/` (Node.js). Le plus simple : **Render.com** (gratuit pour commencer).

1. Mets ce dépôt sur GitHub (c'est déjà le cas).
2. Sur render.com : **New > Web Service**, choisis le dépôt.
3. **Root Directory** : `comet-hop/server`. **Build command** : `npm install`. **Start command** : `npm start`.
4. Render te donne une adresse comme `https://comet-hop-xxxx.onrender.com`.
5. Dans `index.html`, tout en haut du script, mets :
   `const SERVER_URL='wss://comet-hop-xxxx.onrender.com';` (avec **wss://**, pas https://).
6. Refais le zip et renvoie-le sur CrazyGames.

À savoir :
- Sur l'offre gratuite de Render, le serveur s'endort après 15 minutes sans joueur et les scores sont effacés à chaque redémarrage. Pour garder les scores, prends l'offre payante avec un disque (variable `DATA_FILE`, par exemple `/data/scores.json`).
- Vercel ne marche pas pour ce serveur (pas de WebSocket). Railway ou Fly.io marchent aussi.

Pour tester sur ton ordinateur : `cd server && npm install && npm start`, puis ouvre `index.html?server=ws://localhost:8080` dans deux onglets.
