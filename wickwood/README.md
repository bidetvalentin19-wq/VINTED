# Wickwood (jeu HTML5 pour CrazyGames)

Tu es Wick, une petite bougie vivante. La nuit, des ombres envahissent la forêt : ta flamme les brûle.
Garde les lanternes allumées jusqu'à l'aube. Ta cire fond peu à peu, et elle se recharge près des lanternes.

- **10 nuits** de plus en plus dures (2 min 30 à 5 min), avec une Grande Ombre au milieu de la nuit et le Roi Creux (boss) aux nuits 5 et 10.
- **Montée de niveau** pendant la nuit : 3 cartes au choix parmi 10 améliorations (étincelles, lucioles, traînée de feu…).
- **Atelier** : améliorations permanentes et 8 flammes à débloquer avec les pierres de lune ; cadeau du jour.
- Contrôles : ZQSD / WASD / flèches (ou clic maintenu), Espace pour l'éclat, P pour la pause. Tactile : joystick + bouton éclat.
- SDK CrazyGames v3 : gameplayStart/Stop, module Data pour la sauvegarde, sourdine, `ADS=false` pendant le Basic Launch (`js/core.js`).
- Tout est dessiné par le code (pas d'image), musique et sons générés (Web Audio). Police Fredoka (OFL, voir `OFL-Fredoka.txt`).

## Fichiers
- `index.html` + `js/` (`core.js` base/SDK/son, `art.js` dessins, `game.js` jeu, `ui.js` menus) + `fredoka.woff2`.
- `build/wickwood-crazygames.zip` : le fichier à envoyer à CrazyGames.
  Refaire : `cd wickwood && rm -f build/wickwood-crazygames.zip && zip -qr build/wickwood-crazygames.zip index.html js fredoka.woff2 OFL-Fredoka.txt`
- `promo/` : `cover.html` + `render-covers.cjs` (couvertures et logo), `record-video.cjs` + `make-video.sh` (vidéos), résultats dans `promo/crazygames/`.
