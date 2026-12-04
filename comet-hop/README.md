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

Le jeu est en anglais par défaut. Le bouton FR/EN en haut à droite passe en français (le choix est gardé).

## Envoyer le jeu sur CrazyGames

Le fichier à envoyer est prêt : **`build/comet-hop-crazygames.zip`** (le jeu + la licence de la police).
Sur developer.crazygames.com : **Soumettre un jeu > HTML5**, puis envoie ce zip.

Liste « Avant de soumettre » :

| Exigence | État |
|---|---|
| Se charge en moins de 20 s sur Chrome, aucune erreur | Fait. Un seul fichier de 90 Ko, chargé en moins de 0,2 s, aucune erreur dans la console. Plus aucun site externe sauf le SDK CrazyGames. |
| Testé sur mobile | Fait. iPhone, Android, iPad, en portrait et en paysage, au toucher. |
| Langue par défaut : anglais | Fait. Anglais par défaut, bouton FR/EN en haut à droite pour passer en français. |
| La première minute dit quoi faire | Fait. « Tap anywhere to play », puis « Tap to jump to the next planet » et « Aim for the center » pendant les 2 premières parties, et une ligne de visée. Pas de cadeau ni de missions avant la 1re partie. |
| Testé par quelqu'un d'autre | **À faire par toi** : fais jouer un ami du début à la fin, sur ordinateur et sur téléphone. |
| Tu possèdes les droits | Code écrit pour ce projet, dessins faits par le code, sons générés par le code. Police Fredoka sous licence libre SIL OFL (usage commercial autorisé, licence incluse dans le zip). |

Pause : touche **P** (pas Échap, qui ferme le plein écran sur CrazyGames).

Règles complètes et dossier de dépôt : voir `../CRAZYGAMES.md`.

Pour refaire le zip après une modification : `cd comet-hop && zip -j build/comet-hop-crazygames.zip index.html OFL-Fredoka.txt`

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
- **Pubs** : coupées pour le Basic Launch (`const ADS=false;` en haut du script). Au Full Launch, passe-la à `true` : « Continuer », « Doubler les étoiles », cadeau du jour x2, et une pub entre deux parties toutes les 3 parties (jamais juste après une offre « Continuer »).
- **Classement en ligne** (record et défi du jour) : le bouton n'apparaît que si un serveur est réglé (`SERVER_URL`). Sans serveur, il est caché et tout le reste fonctionne.

## Mettre en ligne le serveur du classement (optionnel)

Le serveur est dans le dossier `server/` (Node.js). Le plus simple : **Render.com**.

1. Sur render.com : **New > Web Service**, choisis le dépôt GitHub.
2. **Root Directory** : `comet-hop/server`. **Build command** : `npm install`. **Start command** : `npm start`.
3. Render te donne une adresse comme `https://comet-hop-xxxx.onrender.com`.
4. Dans `index.html`, tout en haut du script : `const SERVER_URL='wss://comet-hop-xxxx.onrender.com';` (avec **wss://**).
5. Refais le zip et renvoie-le sur CrazyGames.

Sur l'offre gratuite, le serveur s'endort après 15 minutes et les scores sont effacés à chaque redémarrage. Vercel ne marche pas (pas de WebSocket).

## Images et vidéos pour CrazyGames

Tout est dans `promo/crazygames/`, numéroté dans l'ordre du formulaire :
1. `1-couverture-paysage-16x9-1920x1080.png` : Paysage 16:9
2. `2-couverture-portrait-2x3-800x1200.png` : Portrait 2:3
3. `3-couverture-carre-1x1-800x800.png` : Carré 1:1
4. `4-video-paysage-1920x1080.mp4` : Vidéo paysage (18 s, sans son)
5. `5-video-portrait-1080x1620.mp4` : Vidéo portrait 2:3 (18 s, sans son)
- `logo-transparent-1200x560.png` : logo, si on te le demande

Les images sont dessinées par `promo/cover.html` avec le style du jeu (`node promo/render-covers.cjs` les refait toutes). Vidéos : `node promo/record-video.cjs 1920 1080 /tmp/L 516` puis `promo/make-video.sh` (mode d'emploi dans ces fichiers). Les vidéos montrent une vraie partie à vitesse réelle
(un robot joue comme un bon joueur), commencent par l'image de couverture, sans son, sans curseur et sans texte publicitaire,
comme le demandent les règles CrazyGames.
