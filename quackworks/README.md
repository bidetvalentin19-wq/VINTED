# Quackworks Tycoon (jeu HTML5 pour CrazyGames)

Idle tycoon : tu diriges une usine de canards en caoutchouc. Les machines fabriquent les canards, l'ascenseur les monte au quai,
le camion les vend. Améliore, embauche des managers pour tout automatiser, construis de nouveaux étages.

- **10 chaînes de canards** (classique, pirate, ninja, chef, astronaute, sorcier, robot, licorne, dragon, roi), chacune avec sa machine et son canard.
- **Paliers x2** de production (niveaux 10, 25, 50, 100…), achat x1 / x10 / MAX.
- **Managers** : l'usine tourne toute seule, et gagne même quand le jeu est fermé (jusqu'à 3 h, panneau « Bon retour »).
- **Objectifs** toujours affichés, avec une main qui montre quoi faire au début, et une récompense.
- **Nouvelle usine (prestige)** : plumes d'or (+10 % de production chacune), 5 décors (étang, plage, neige, bonbon, espace).
- **Boost** gratuit (x2 pendant 2 min, toutes les 10 min) et canard doré à attraper.
- Contrôles : clic / toucher sur les machines, l'ascenseur, le camion et les boutons ; glisser ou molette pour défiler ; W/S ou flèches, Espace pour la machine au centre.
- SDK CrazyGames v3 : gameplayStart/Stop, happytime, module Data pour la sauvegarde, sourdine, `ADS=false` pendant le Basic Launch (`js/core.js`).
- Tout est dessiné par le code, musique et sons générés (Web Audio). Police Fredoka (OFL, voir `OFL-Fredoka.txt`). Anglais par défaut, bouton FR.

## Économie (réglée avec un robot qui joue en accéléré)
Robot qui joue bien, 1re usine : chaîne 2 vers 3 min, chaîne 4 vers 11 min, chaîne 6 vers 45 min ; 1 plume vers 8 min, 5 plumes vers 20 min.
2e usine avec 6 plumes : environ 35 % plus rapide. Un vrai joueur met environ 1,5 fois plus de temps.

## Fichiers
- `index.html` + `js/` (`core.js` base/SDK/son, `art.js` dessins, `game.js` usine et économie, `ui.js` interface) + `fredoka.woff2`.
- `build/quackworks-crazygames.zip` : le fichier à envoyer à CrazyGames.
  Refaire : `cd quackworks && rm -f build/quackworks-crazygames.zip && zip -qr build/quackworks-crazygames.zip index.html js fredoka.woff2 OFL-Fredoka.txt`
- `promo/` : `cover.html` + `render-covers.cjs` (couvertures et logo), `record-video.cjs` + `make-video.sh` (vidéos), résultats dans `promo/crazygames/`.
