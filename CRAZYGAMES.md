# Faire des jeux pour CrazyGames : règles et dossier de dépôt

Objectif : créer des jeux HTML5 acceptés sur CrazyGames, qui gardent les joueurs et rapportent de l'argent.
Ce guide résume la documentation officielle (docs.crazygames.com, lue le 4 décembre 2026) et ce qu'on a appris en déposant **Comet Hop**.
À relire avant chaque nouveau jeu, et à vérifier sur docs.crazygames.com si une règle semble avoir changé.

## 1. Comment ça marche

1. **Dépôt** sur developer.crazygames.com : le jeu (zip), une liste de vérification (QA), puis la fiche (textes, images, vidéos).
2. **Revue manuelle** par l'équipe CrazyGames. Ils jugent surtout les premières minutes : objectif clair, jeu soigné, prise en main rapide.
3. **Basic Launch** (7 à 21 jours) : le jeu est en ligne pour une partie des joueurs, **sans pub et sans revenu**.
   Il se termine après au moins 7 jours et 500 parties (ou automatiquement après 21 jours).
   CrazyGames regarde : temps de jeu moyen, joueurs qui reviennent, joueurs qui passent du clic à la partie, taux de clic sur l'image (CTR).
4. **Full Launch** : si les chiffres sont bons, le jeu sort pour tout le monde, les pubs s'activent et **le revenu commence**.
   Il faut alors l'« implémentation complète » (voir section 6) et une deuxième revue.
5. **Paiement** : par Tipalti, à partir de 100 € gagnés, vers le 10 du mois suivant. Les infos de facturation doivent être remplies dans le portail avant le dépôt.

Conséquence : **ce qui fait gagner de l'argent, c'est de réussir le Basic Launch** → jeu immédiat, compréhensible en 5 secondes, envie de rejouer, belle image de couverture.

## 2. Règles obligatoires (le jeu est refusé sinon)

### Technique
- Téléchargement initial **≤ 50 Mo** (≤ 20 Mo idéalement pour l'accueil mobile), total ≤ 250 Mo, ≤ 1500 fichiers.
- **Chemins relatifs uniquement** dans le zip. Pas de dépendance à un autre site (police, images…) : tout dans le zip.
- Fonctionne sur **Chrome et Edge** (Safari conseillé, sinon le jeu est coupé sur Safari).
- Se charge et se lance en moins de 20 secondes, **aucune erreur** dans la console.
- Souris + clavier, et **tactile** si le jeu est marqué mobile. Ordinateur : jouable en paysage.
- Mobile : `user-select: none` sur le body ; doit marcher dans l'appli CrazyGames (plein écran, encoches).
- **Son sur iPhone** : reprendre l'AudioContext dans un vrai geste (`touchend` ou `click`).
- La physique doit être la même à 60, 144 ou 165 images/seconde (tout calculer avec le temps écoulé `dt`).
- Pour savoir si c'est un mobile : utiliser les infos du SDK, pas la détection du tactile.

### Jeu
- **Anglais obligatoire et par défaut.** Les autres langues doivent être correctes (idéal : langue donnée par le SDK, sinon anglais).
- Textes lisibles même sur petit écran (cadre 800×450 sur mobile) et dans toutes les tailles de fenêtre 16:9.
- **Contenu original** : nom, images, sons, code. Pas de copie d'un jeu existant. On doit posséder les droits de tout.
- **PEGI 12** maximum.
- **Pas de bouton plein écran** dans le jeu (CrazyGames le fournit).
- **Pas de pub pour autre chose** : pas de lien vers un autre site de jeux, pas de lien App Store/Google Play dans le jeu.
- **Pas de connexion externe** (Google, Facebook, e-mail).
- **Touche Échap interdite** pour une action du jeu (elle ferme le plein écran). Éviter Ctrl+W. Prévoir ZQSD si on utilise WASD.
- Le premier écran doit dire quoi faire, avec très peu de texte. Idéal : arriver directement dans le jeu, **1 clic maximum**.

### Publicités
- **Pendant le Basic Launch, les pubs sont coupées.** Un bouton « regarder une pub » qui ne donne rien = **refus**.
  → Dans nos jeux, une constante `ADS=false` cache tous les boutons pub. La passer à `true` seulement au Full Launch.
- Uniquement les pubs du SDK CrazyGames.
- **Pub entre deux parties (midgame)** : seulement à une pause logique (mort, fin de niveau), jamais pendant le jeu ni sur un bouton de menu.
  Jeu en pause et son coupé pendant la pub (couper le son au début réel de la pub). Si la pub échoue, le jeu continue.
  Le SDK limite à une toutes les 3 minutes.
- **Pub récompensée** : toujours facultative, icône vidéo (▶) sur le bouton, jamais pendant le jeu actif, pas à chaque mort.
  Récompense donnée seulement si la pub va au bout, et le dire au joueur. Si erreur : pas de récompense, et cacher le bouton.
  Le bouton « continuer sans pub » doit avoir la même taille, police et couleur.
- **Interdit** de proposer à la même pause une pub midgame ET « continuer avec une pub ».
- Bannières : jamais pendant le jeu, 2 maximum par écran.
- Full Launch : le jeu doit marcher avec un bloqueur de pub.

### Compte et sauvegarde
- Pas de compte maison obligatoire. Les invités jouent normalement.
- Sauvegarde : **module Data du SDK** (le mieux), sinon un serveur lié au compte CrazyGames, sinon LocalStorage.
- Si le jeu collecte des données personnelles en dehors du SDK : ajouter une mention de confidentialité.

## 2 bis. Revue qualité : ce qui a fait refuser Comet Hop la 1re fois (à vérifier sur chaque jeu)

Règles : docs.crazygames.com/requirements/quality. Le jeu marchait, mais il a été refusé pour la qualité. Corrections faites :
- **Le jeu doit être grand et lisible dans le cadre 16:9 sur ordinateur** (907×510, 800×450, 1366×768).
  Un jeu vertical réduit à la hauteur de l'écran devient minuscule : agrandir l'échelle en paysage (`S=min(CW/420, CH/600)`),
  et utiliser les côtés vides (ex. icône des contrôles à droite).
- **Taille de texte minimale** : aucun texte en dessous de 13-16 px, quelle que soit l'échelle (fonction `fpx(base,min)`).
- **Tutoriel visuel**, pas seulement du texte : icône souris + barre espace sur ordinateur, doigt sur tactile, qui pulse puis disparaît.
  Textes adaptés : « Click » sur ordinateur, « Tap » sur tactile.
- **Objectif clair pendant la partie** : record à battre affiché sous le score (« BEST 14 » → « NEW BEST! »).
- **Musique** : un jeu sans musique paraît pas fini. Musique d'ambiance douce générée (Web Audio), coupée par le bouton son et par le SDK.
- **Sons agréables** : pas de sons « carrés » agressifs.
- **Rien ne cache le jeu** : messages (missions) en bas pendant la partie, pas sur le score.
- Tous les écrans (titre, fin de partie, boutique) tiennent en entier à 800×450, sans bouton collé au bord.
- Avant de redéposer : captures Playwright aux 3 tailles 16:9 + téléphone, et regarder chaque capture.

## 2 ter. Deuxième refus de Comet Hop (5 décembre 2026) : le niveau attendu est plus haut que « propre et sans bug »

Message reçu : « The overall quality of the game does not yet meet the expectations of our platform ».
Le jeu était pourtant sans bug, lisible en 16:9, avec tutoriel visuel, musique, SDK, sauvegarde, missions, boutique…
Conclusion : un jeu « un seul clic » dessiné avec des formes simples (ronds, dégradés) a l'air d'un prototype à côté du catalogue CrazyGames.
Pour les prochains jeux, viser dès le départ :
- **Une vraie direction artistique** : décors en plusieurs couches, personnages et objets dessinés (sprites), animations, effets (« juice »).
  Des formes géométriques seules ne suffisent pas.
- **De la profondeur** : plusieurs mécaniques qui s'enchaînent, des niveaux ou des situations variées, une progression qui change la façon de jouer.
  Le but affiché par CrazyGames est plus de 10 minutes de jeu en moyenne : il faut du contenu pour ça.
- **Une idée qu'on ne confond pas** avec des jeux connus (le principe « sauter d'orbite en orbite » est très répandu).
- Le message de refus arrive dans **Notifications** sur la page du jeu (developer.crazygames.com), et il est souvent très général.
- Renvoyer le même jeu avec de petites retouches donne le même résultat : il faut un changement visible au premier coup d'œil.

Suite donnée : nouveau jeu **Wickwood** (`wickwood/`), conçu avec ces leçons : ambiance lumière/obscurité soignée, personnage animé,
10 nuits avec boss, 10 améliorations en cours de partie, atelier permanent, 8 flammes à débloquer.

## 3. SDK CrazyGames (HTML5, v3)

Script : `https://sdk.crazygames.com/crazygames-sdk-v3.js`, puis `await CrazyGames.SDK.init()`.
Le jeu doit marcher sans le SDK (en local, ou si le script ne charge pas).

| Fonction | Quand l'appeler |
|---|---|
| `game.gameplayStart()` | Début de partie, reprise après pause, après « continuer ». **Obligatoire.** Si le joueur commence avant que le SDK soit prêt, l'envoyer dès qu'il l'est. |
| `game.gameplayStop()` | Mort, pause, retour au menu, fin de niveau. Pas quand la fenêtre perd le focus. |
| `game.loadingStart()` / `loadingStop()` | Facultatif, pendant un chargement. |
| `game.happytime()` | Rarement : nouveau record, niveau gagné. |
| `game.settings.muteAudio` + `addSettingsChangeListener` | Couper le son quand CrazyGames le demande (prioritaire sur le bouton son du jeu). Test : `?muteAudio=true`. |
| `data.getItem` / `setItem` | Sauvegarde de la progression. |
| `user.getUser()` | Pseudo du joueur (null = invité). |
| `ad.requestAd('midgame' / 'rewarded', {adStarted, adFinished, adError})` | Pubs (Full Launch seulement). |

Modèle qui marche : voir `comet-hop/index.html` (objets `CG`, `cg`, `store`).

## 4. Dossier à préparer pour le dépôt

| Élément | Format | Outil |
|---|---|---|
| Le jeu | zip avec `index.html` à la racine, chemins relatifs | `zip -j build/jeu.zip index.html …` |
| Couverture paysage | 16:9, **1920×1080** PNG | `promo/cover.html` + `render-covers.cjs` |
| Couverture portrait | 2:3, **800×1200** | idem |
| Couverture carrée | 1:1, **800×800** | idem |
| Vidéo paysage | 16:9, 1080p (1920×1080), MP4 | `record-video.cjs` + `make-video.sh` |
| Vidéo portrait | 2:3, 1080p (**1080×1620**), MP4 | idem |
| Description | anglais, sans HTML | |
| Contrôles | anglais, sans HTML | |

**Règles des images** : pas de bordure, aucun texte à part le nom du jeu (pas de « New », « Play »…), pas de logo de boutique, pas de flou.
Laisser le coin haut-gauche sans élément important (CrazyGames y pose une étiquette, environ 40 % de large × 10-20 % de haut).

**Règles des vidéos** : 15 à 20 secondes (coupées à 20 s), 50 Mo maximum, **sans son**, commencer par l'image de couverture,
vraie partie à vitesse réelle (pas d'accéléré), pas de curseur de souris, pas de bandes noires, pas d'écran noir, pas de texte publicitaire.
Si un robot joue pour la vidéo, il doit jouer comme un bon humain, pas parfaitement (une vidéo trompeuse est refusée).

## 5. Réponses au formulaire (ce qu'on a mis pour Comet Hop)

- **Sauvegarde de la progression** : « Oui, en utilisant le module de données du SDK CrazyGames ».
- **Options** : mobile ✔ (si testé), multijoueur ✘ (sauf vrai multijoueur), sourdine via le SDK ✔ (si `muteAudio` est géré).
- **QA « Basic Launch requirements »** : First gameplay start = automatique (jouer une vraie partie dans l'aperçu pour qu'il le détecte),
  gameplay ✔, domaines ✔, navigateurs ✔ (tester l'aperçu dans un 2e navigateur), mobile ✔ (scanner le QR code), pas de pub externe ✔,
  pas de connexion externe ✔, conditions/confidentialité **N/A** si le jeu ne collecte rien.
- **Fiche** : catégorie, 5 tags maximum (dans leur liste), description et contrôles en anglais, outil utilisé (HTML5/JavaScript ;
  cocher aussi l'IA si l'option existe), liens de boutiques vides.
- Avant d'envoyer : **faire tester le jeu par quelqu'un d'autre**, du début à la fin, sur ordinateur et sur téléphone.

## 6. Pour le Full Launch (quand CrazyGames l'annonce)

- Passer `ADS=true`, vérifier les pubs dans l'aperçu (midgame + récompensées), et le jeu avec un bloqueur de pub.
- Afficher le pseudo (et l'avatar) CrazyGames, connexion automatique, progression liée au compte.
- Arriver directement dans le jeu (1 clic maximum).
- Langue selon le SDK (anglais par défaut).
- Bouton « sans pub » de même style que le bouton « avec pub ».

## 7. Ce qui marche sur CrazyGames (pour choisir et concevoir un jeu)

- Jouable en moins de 5 secondes, une seule action à comprendre.
- Parties courtes + « encore une » : record, combo, « presque ! ».
- Raisons de revenir : cadeau du jour, défi du jour, missions, niveaux, objets à débloquer.
- Une image de couverture claire et colorée qui montre le jeu (c'est le CTR, jugé au Basic Launch).
- Multijoueur : 2× plus de joueurs qui reviennent, mais beaucoup plus de travail (serveur, salons, règles en plus). À garder pour plus tard.
- **Regarder la page « Hot » de CrazyGames avant de choisir un genre.** Le 7 décembre 2026, elle était pleine de jeux idle / tycoon
  (Bid Boss, Potato Peeler Tycoon, Farm Ring Idle, Sunrise Mall Tycoon…). Wickwood (survie de nuit, genre déjà occupé) a été jugé « pas fou » :
  on est passé à **Quackworks Tycoon** (`quackworks/`), une usine de canards en caoutchouc en idle tycoon.
- Idle tycoon : régler l'économie avec un robot qui joue des heures en accéléré (temps pour chaque nouvelle chaîne, prestige qui vaut le coup),
  et toujours afficher un objectif suivant avec sa récompense.
- En 16:9 (iframe 907x510, 800x450) : mettre l'argent et l'objectif dans les colonnes à gauche, jamais par-dessus le jeu.

## 8. Vérifications avant chaque dépôt (ce que Claude fait)

Avec Playwright (Chromium) :
1. Chargement et 0 erreur sur ordinateur, iPhone, Android, iPad, en portrait **et** en paysage.
2. Aucun bouton ni texte coupé (surtout téléphone en paysage), pas de barre de défilement.
   Captures à 907×510, 800×450, 1366×768 : le jeu doit être grand et lisible (voir section 2 bis).
3. Faux SDK CrazyGames : `gameplayStart` envoyé même si le SDK charge lentement, ordre start/stop correct,
   sauvegarde dans le module Data, sourdine respectée, pubs : rien avec `ADS=false`, pas de récompense si la pub échoue.
4. Équilibrage avec des robots plus ou moins bons : le jeu devient plus dur mais reste faisable.
5. Couvertures et vidéos régénérées et vérifiées à l'œil (coin de l'étiquette, police bien chargée).
