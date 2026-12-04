# HANDOFF — Refonte « Awards » du site MLC Services Immobiliers

> **À LIRE EN PREMIER par toute IA / tout développeur qui reprend ce projet.**
> Ce document est la source de vérité. Il est mis à jour EN CONTINU pendant le travail.
> Si l'agent précédent s'est arrêté, reprends à la section **« 6. État d'avancement »** :
> la première case non cochée `[ ]` est la prochaine tâche. Respecte les décisions de la section 3.

Dernière mise à jour : 2026-12-01 22:14 (heure locale) — par l'agent (session 4, refonte v4)

---

## 1. Contexte client

- **Client** : MLC Services Immobiliers — agence immobilière à **Port-Gentil (Gabon)**, île Mandji.
- **Métiers (slogan logo)** : GESTION – LOCATION – VENTE – EXPERTISE – SUIVI(E).
- **Contacts réels** : +241 077 43 16 69 (WhatsApp, `wa.me/241077431669`) · +241 065 41 03 14.
- **Facebook** : https://www.facebook.com/p/MLC-services-immobiliers-100070032847761/ (non scrappable sans login).
- **Zones citées par l'agence** : Centre-ville, Litoral, Ntchengué (Tchengué), Zone bilingue. Autres quartiers connus : Bord de Mer, Quartier Chic, La Balise, Cap Lopez, Matanda, Grand Village, Château, Sogara.
- **Demande** : site « digne des Awwwards », luxe + culture africaine / gabonaise / port-gentillaise, animations entrantes/sortantes, effets de mouvement, image principale = arche de Port-Gentil (`Img/pog.jpg`).
- **Retour client v2 (session 3)** : « pas assez beau, pas assez innovant, pas assez wow ». Exigences :
  1. **Mobile d'abord** (la majorité ouvrira sur téléphone) — responsive irréprochable.
  2. **Desktop avec plus de cachet** (effets avancés réservés au desktop).
  3. Nouvelle DA (palette ci-dessous) + logos monochromes (pas le logo multicolore).
  4. Références navigation/ambiance : https://www.luxury-places.ch/ et https://belgradearbor.rs/en

## 2. Arborescence

```
d:\Project\MLC\
├── HANDOFF.md            ← CE FICHIER (source de vérité)
├── AGENTS.md / CLAUDE.md / GEMINI.md  ← pointeurs vers HANDOFF.md
├── Img/pog.jpg           ← image principale fournie (arche Port-Gentil, © Universcreatif)
├── Logo/Asset 1..3@300x-8.png  ← logos fournis (1 = gris/blanc, 2 = blanc/gris, 3 = couleur)
├── MLC.ai                ← fichier Illustrator source du logo
└── site\                 ← LE SITE (statique, aucun build)
    ├── index.html
    ├── css/style.css
    ├── js/data.js        ← catalogue des annonces (éditable par le client)
    ├── js/main.js        ← toutes les interactions (GSAP + ScrollTrigger + Lenis via CDN)
    └── assets/
        ├── img/          ← photos (voir §5)
        ├── logo/         ← mlc-white.png, mlc-mono.png, mlc-color.png, mlc-forest.png, mlc-bronze.png, mlc-mask.png, favicon.png
        └── video/        ← déposer mlc.mp4 ici si le client fournit sa vidéo (aucune vidéo trouvée)
```

Serveur local de test : `python -m http.server 8080 --directory "D:\Project\MLC\site"` → http://localhost:8080

## 3. Direction artistique (DÉCISIONS FIGÉES)

### Palette client (extraite au pixel de l'image fournie)
| Rôle | Hex |
|---|---|
| Vert forêt (dominante) | `#2f3e25` |
| Bronze / camel doré (accent) | `#a48150` |
| Blanc | `#ffffff` |
| Gris argent (logo Asset 1) | `#a9a9aa` |

Dérivés autorisés : vert nuit `#141b10` / `#1b2416`, vert clair `#3e5232`, bronze clair `#c4a172`, crème/ivoire chaud `#f4f1ea` (fonds clairs), sable `#e9e3d6`.
**Interdit** : bleu/vert/rouge saturés du logo couleur comme couleurs d'interface. Les couleurs du drapeau gabonais (vert `#009e60`, jaune `#fcd116`, bleu `#3a75c4`) ne sont utilisées qu'en **micro-accent** (petit drapeau, liseré de l'arche).

### Logos
- Fond sombre → `assets/logo/mlc-white.png` (Asset 2 recadré).
- Fond clair → `assets/logo/mlc-forest.png` (silhouette teintée #2f3e25) ou `mlc-mono.png`.
- Ne PAS utiliser `mlc-color.png` dans l'interface.

### Typographies (Google Fonts)
- Titres : **Cormorant Garamond** (300/400/500, italiques) — éditorial luxe.
- Texte/UI : **Plus Jakarta Sans** (300→700).

### Principes « awards »
- Typo géante éditoriale, masques de lignes, grands blancs, grain subtil.
- Mouvement : entrées ET sorties (toggleActions reverse / scrub), parallaxes, clip-path reveals.
- Culture : arche de Port-Gentil (forme d'arche = motif récurrent des cadres d'images), reliquaire Kota (SVG tracé), okoumé, Ogooué, Cap Lopez.
- Navigation : capsule flottante (Belgrade Arbor), se compacte au scroll, se cache en descendant / réapparaît en remontant. Menu plein écran.

### Règles anti-AI-slop (v5)
- **Verre dépoli (`backdrop-filter`)** : strictement limité à la capsule de navigation (`.nav__bar`). Fonds opaques partout ailleurs (boutons, badges, dock, scrims, contact).
- **Eyebrows & pastilles** : pas de préfixe `—`, pas de pastilles translucides à bordure (`.hero__kicker`, `.contact__live`, `.concierge-card__tag`, `.chapter__tag` supprimés ou remplacés par du texte simple).
- **Texte en dégradé (`background-clip: text`)** : interdit (filigrane `M.L.C` en aplat `rgba(196,161,114,0.14)`).
- **Tiret cadratin (`—`)** : interdit dans tout le texte visible (utiliser `:`, `,`, `·` ou `|`).
- **Preuves sociales** : pas de faux témoignages (`.quotes` retiré) ni de faux chiffres (`.stats` retiré) tant que le client n'a pas fourni de données réelles.
- **Séparateurs & micro-effets** : pas de symboles décoratifs (`◆`, `✦`), remplacés par un carré bronze sobre (`.sep`) ; pas de curseur personnalisé (`.cursor`) ni de boutons magnétiques.
- **Copywriting** : formules concrètes et ancrées dans le terrain port-gentillais (pas de slogans génériques creux).
- **Photographies** : uniquement des photographies réelles de biens ou paysages du Gabon (aucune image IA, aucun objet de musée).
- **Cartographie** : vraie carte Leaflet + tuiles OpenStreetMap (`https://tile.openstreetmap.org/{z}/{x}/{y}.png`) avec attribution OpenStreetMap obligatoire et visible.

## 4. Analyse du rendu v2 (problèmes constatés) — à corriger dans la v3

Captures : `C:\Users\chris\.gemini\antigravity\brain\fed93648-d093-4271-84dc-ae2e31314b2c\scratch\shots\v2m_sheet.jpg` (mobile) et `v2d_sheet.jpg` (desktop).
Outil de capture réutilisable : `...\scratch\pw\capture.js` (playwright-core + Edge installé) :
`node capture.js <label> 390 844 12 mobile` ou `node capture.js <label> 1440 900 12` → screenshots + rapport overflow/erreurs console.

### Bugs bloquants MOBILE (390px)
1. **Débordement horizontal** (scrollWidth 395 > 390) : le CTA « Estimer un bien » dans la capsule pousse le **bouton burger hors écran → aucun menu accessible sur mobile**.
2. Logo de la nav = logo complet minuscule + texte « M.L.C Services immobiliers » dupliqué → illisible/redondant.
3. Hero : titre trop petit (≈40px), badge et paragraphe coupés à droite, 2 gros boutons empilés.
4. Section Port-Gentil : la colonne d'images sticky est masquée → **chapitres sans aucune image** sur mobile.
5. Services : icônes qui débordent, longs pavés de texte, aucune image.
6. Aucune barre d'action rapide (appel / WhatsApp) alors que c'est l'usage n°1 sur téléphone.
7. `.srv-hover-img-wrap` positionné hors écran (inutile sur tactile).

### Défauts DESKTOP
1. Capsule surchargée : 6 liens + horloge + CTA ; « PORT-GENTIL » passe sur 2 lignes ; logo illisible.
2. Hero banal : simple image + dégradé boueux ; l'effet « arche » de la v1 a disparu ; aucune transition signature.
3. Manifeste sans animation de lecture ; compteur affiche « 99% » (arrondi en cours d'anim).
4. Catalogue = grille de cartes blanches génériques type template ; beaucoup de vide.
5. Services = simple liste ; chapitres = simple fondu ; témoignages, film et motif de l'arche supprimés.
6. Footer faible (filigrane M.L.C quasi invisible). Pas de « moment wow » identifiable.
7. Les images Wikimedia ne sont pas gabonaises (immeuble jaune florentin pour « Résidence Balise ») → à remplacer quand possible.

## 5. Images disponibles (`site/assets/img/` + versions 900px `m/`)
| Fichier | Source | Usage |
|---|---|---|
| hero-port-gentil.jpg | client (`pog.jpg`) © Universcreatif | Hero, chapitre I « La Porte » |
| pog-littoral-sunset.jpg | Gabonova (Ogooué-Maritime, réel Port-Gentil) | chapitre II « L'Océan » / Bord de Mer |
| ogooue-delta.jpg | Wikimedia Commons (Ogooué River, CC) | chapitre III « Le Delta » |
| pog-maison-veranda.jpg | notaires-portgentil.net (réel Port-Gentil, véranda à colonnes) | chapitre IV « L'Héritage » |
| gabon-villa-atlantique.jpg | gabonova.com (villa blanche à étage avec piscine, Gabon) | Villa Atlantique (cover), Menu |
| gabon-terrasse-vue-mer.jpg | immobiliergabon.com (terrasse couverte avec vue océan, Gabon) | Film « L'art de recevoir », galerie Villa Atlantique |
| gabon-vue-jardin.jpg | immobiliergabon.com (vue depuis balcon sur palmiers, Gabon) | Galerie Villa Atlantique |
| pog-residence-balcons.jpg | notaires-portgentil.net (immeuble blanc à balcons, Port-Gentil) | Résidence Okoumé (cover), service Location |
| pog-terrain-vue-mer.jpg | notaires-portgentil.net (parcelle herbeuse arborée, Port-Gentil) | Galerie Parcelle Littoral |
| duplex-quartier-chic.jpg | notaires-portgentil.net (réel Port-Gentil, résidence avec piscine) | Domaine Les Palmiers |
| pog-villa-sogara.jpg | notaires-portgentil.net (réel Port-Gentil, villa blanche à arches) | Villa Véranda Sogara |
| pog-maison-corail.jpg | notaires-portgentil.net (réel Port-Gentil, villa à véranda & arches) | Villa Les Arches de l'Aviation / Services |
| pog-maison-palmiers.jpg | notaires-portgentil.net (réel Port-Gentil, villa parement pierre) | Galerie Aviation |
| pog-terrain-littoral.jpg | notaires-portgentil.net (réel Port-Gentil, parcelle bord de mer) | Parcelle Littoral |
| gabon-villa-arches.jpg | immobiliergabon.com (IMP Conseil, villa d'exception Gabon) | Villa Les Arcades de la SBOM (cover) |
| gabon-villa-piscine.jpg | immobiliergabon.com (IMP Conseil, villa piscine & jardin) | Galerie La SBOM |
| gabon-salon-arches.jpg | immobiliergabon.com (IMP Conseil, grand séjour cathédrale) | Contact éditorial, galerie La SBOM |
| gabon-salle-manger.jpg | immobiliergabon.com (IMP Conseil, salle à manger lumineuse) | Galeries |
| gabon-jardin-tropical.jpg | immobiliergabon.com (IMP Conseil, jardin & paillote) | Galeries |
| gabon-residence-salsa.jpg | maisongabon.com (résidence moderne à arcades au Gabon) | Résidence Salsa Suites |
| studio-centre-ville.jpg | immobiliergabon.com (salon meublé réel au Gabon) | Studio Signature Centre-ville |
| chambre-suite.jpg | immobiliergabon.com (suite meublée réelle au Gabon) | Galeries |
| cuisine-moderne.jpg | immobiliergabon.com (cuisine équipée réelle au Gabon) | Galeries |

⚠️ Les annonces / prix / témoignages sont **fictifs (démo)** → à remplacer par les vrais biens du client (éditer `js/data.js`). Quota de génération d'images IA épuisé jusqu'à ~16h05 le 21/10.

## 6. État d'avancement (checklist v3)

- [x] Lire tout le code v2 et capturer le rendu (desktop 1440×900, mobile 390×844)
- [x] Écrire l'analyse détaillée des défauts (§4)
- [x] Écrire le plan de refonte v3 détaillé (§8)
- [x] Générer les images mobiles allégées `assets/img/m/` (+ régénérer residence-balise, villa-bord-de-mer, salon-okoume en IA v3)
- [x] Réécrire `index.html` v3
- [x] Réécrire `css/style.css` v3 (mobile-first)
- [x] Réécrire `js/main.js` v3
- [x] Vérifier syntaxe JS (`node -c`) + captures desktop/mobile + corrections
- [x] Mettre à jour ce document (statut final + reste à faire client)

### Reste à faire côté client (post-livraison)
- Remplacer les biens de démonstration dans `site/js/data.js` par les véritables annonces et photos de l'agence (et déposer les photos dans `site/assets/img/` + versions 900px dans `site/assets/img/m/`).
- Si l'agence dispose d'une vidéo de présentation, la déposer sous `site/assets/video/mlc.mp4`.
- Remplacer les témoignages de démonstration dans `site/index.html` (section `.quotes`) par des avis clients réels.

## 7. Journal (append-only)

- 2026-10-21 11:00 — v1 créée (GSAP/Lenis, palette ivoire/or). Images IA partiellement générées (quota).
- 2026-10-21 12:30 — v2 : nouvelle palette client, capsule nav, logos monochromes. Retour client : pas assez wow, responsive insuffisant.
- 2026-10-21 16:10 — Session 3 démarrée : création de ce HANDOFF, analyse du rendu v2.
- 2026-10-21 16:15 — Images mobiles `assets/img/m/` générées + 3 nouvelles photos IA v3 (`residence-balise.jpg`, `villa-bord-de-mer.jpg`, `salon-okoume.jpg`) installées. `index.html` v3 réécrit.
- 2026-10-21 20:49 — `css/style.css` v3 réécrit (mobile-first, zéro débordement horizontal, capsule nav, dock mobile, cartes arche, chapitres sticky mobile/desktop).
- 2026-10-21 20:52 — `js/main.js` v3 réécrit (préchargeur double porte, capsule nav + pastille glissante, menu plein écran arche, hero arche au scroll, manifeste mot à mot + Kota SVG, collection pin/snap, modale galerie, accordéon services + image flottante, chapitres sticky, formulaire WhatsApp).
- 2026-10-21 20:56 — Captures Playwright mobile (`390×844`, `sw=390`, `logs=[]`) et desktop (`1440×900`, `sw=1440`, `logs=[]`) validées + finitions CSS appliquées. Refonte v3 terminée.
- 2026-10-21 21:18 — Préchargeur mis à jour selon retour client : suppression du trait vertical central entre les deux battants et reconstruction vectorielle intégrale du logo officiel (extrait de `MLC.ai` : toit + face gauche de cheminée + 4 fenêtres + `M.L.C` + `SERVICES` + `IMMOBILIERS` + filet + `GESTION - LOCATION - VENTE - EXPERTISE - SUIVIE`).
- 2026-10-21 21:22 — Taille du logo de chargement réduite de moitié (`clamp(125px, 24vw, 215px)`) et courbes/durées d'animation ralenties et assouplies (`sine.inOut` / `expo.inOut` / `expo.out`) pour une transition d'ouverture lente, fluide et premium.
- 2026-10-21 21:26 — Préchargeur ajusté selon retour client : le logo complet reste intégralement dessiné au trait bronze fin (`fill: transparent` sans remplissage plein) avant la transition d'ouverture des portes.
- 2026-10-21 21:58 — Navbar : remplacement de l'icône SVG et du texte de marque par le logo officiel `Asset 4@300x-8.png` (et déclinaison sombre `Asset 5@300x-8.png` sur fond clair). Hero : suppression du sceau/logo circulaire tournant.
- 2026-12-01 21:48 — Démarrage refonte v4 : collecte, curation visuelle et intégration de 15 vraies photographies immobilières du Gabon et de Port-Gentil (`notaires-portgentil.net`, `immobiliergabon.com`, `maisongabon.com`, `gabonova.com`) dans `site/assets/img/` et `m/` (remplacement des anciens clichés Wikimedia non gabonais).

### Checklist v4 (en cours)
- [x] Collecter, inspecter visuellement et installer les vraies photos immobilières du Gabon / Port-Gentil
- [x] Enrichir `site/js/data.js` (9 biens Port-Gentil + `MLC_ZONES`)
- [x] Refondre `site/index.html` (copywriting gabonais, Atelier Boussole Mandji, Carnet de Visite, suppression totale du formulaire)
- [x] Mettre à jour `site/css/style.css` (mobile-first, styles Boussole Mandji, comparateur, conciergerie sans formulaire)
- [x] Mettre à jour `site/js/main.js` (moteur affinité, carte SVG, favoris `localStorage`, raccourcis quartiers)
- [x] Tests Playwright mobile (`390×844`, `360×800`) + desktop (`1440×900`) + inspection visuelle + mise à jour finale `HANDOFF.md`

### Historique v4
- 2026-12-01 22:14 — Refonte v4 validée par Playwright (`desktop_1440`, `mobile_390`, `mobile_360` : `0` débordement horizontal, `0` erreur console, `0` image cassée, `forms: 0`, `heroBadge: 0`, `doorBorder: 0px`, `navLogo: Asset 4@300x-8.png`, tous les tests interactifs Boussole Mandji / Carnet de Visite / Modale / Marquee quartiers validés). Serveur actif sur `http://localhost:8080/` (`task-466`).
- 2026-12-02 06:24 — Correctif Chrome v4.1 : ajout du serveur local sans cache `serve.py` (`Cache-Control: no-store`), cache-busting `?v=4.1` sur CSS/JS/images (`index.html` et `js/main.js`), attributs `width`/`height` explicites sur toutes les icônes SVG, règle CSS par défaut `.cv:not(:first-child)` et fonction idempotente `syncChapter()` dans `initChapters()`. Vérifié par `test_v4_1.js` (contexte persistant rechargé deux fois : 9 biens, icônes SVG ≤ 18 px, chapitres 1 → 4 → 1 exacts) et `test_v4.js` (`1440`, `390`, `360` : `0` débordement, `0` erreur console, `0` image cassée).
- 2026-12-02 07:05 — Refonte v5 anti-AI-slop (`?v=5.0`) : remplacement intégral des 7 visuels IA/musée par 6 nouvelles photos réelles du Gabon/Port-Gentil (archivées dans `scratch/removed_assets/`), Hero sans bulle ni drapeau et nouveau copywriting concret, bandeau « Bienvenue à Port-Gentil » en défilement continu (`beamMove`), vraie carte Leaflet + OpenStreetMap de Port-Gentil avec 7 marqueurs calibrés sur la terre ferme, séquence « Quatre visages d'une terre d'horizons » plein cadre épinglée avec révélation en arche au scroll, nouveau visuel « L'art de recevoir à Port-Gentil », contact éditorial sans bulles ni verre, footer sans logo et `M.L.C` en aplat, suppression du verre dépoli hors nav, des tirets cadratins, des faux chiffres/témoignages et du curseur custom. Validé par `test_v5.js` (`1440`, `390`, `360` : `0` débordement, `0` image cassée, `0` erreur console, toutes assertions anti-slop vertes + captures visuelles des 7 quartiers sur OSM).
- 2026-12-02 07:20 — Initialisation Git (`main`, commit `b92c09a`), ajout de `.gitignore` et `vercel.json` (`outputDirectory: "site"`), création du dépôt GitHub privé `https://github.com/ogoulajesse/mlc-services-immobiliers` et push complet des 78 fichiers. Vercel CLI non encore authentifié (flux OAuth en attente sur `ZCLL-WVLD`).
- 2026-12-02 08:11 — Migration vers le compte GitHub principal connecté à Vercel : fork vers `https://github.com/JesseOgoula/mlc-services-immobiliers`, suppression de `ogoulajesse/mlc-services-immobiliers`, mise à jour du remote local `origin`, création et liaison du projet Vercel `mlc-services-immobiliers` (`prj_IROPS3JFwGbO1mDS64XVi7kO4P4N`, équipe `team_JW4LP6fX8D8up6dcUQG5cnNO`), déploiement production `READY` sur `https://mlc-services-immobiliers.vercel.app`.
- 2026-12-04 05:52 — Refonte v6 (`?v=6.0`) :
  - **Performances 60fps** : animations `initLoaderAndHero` et `initChapters` en GPU pur (`force3D: true`, `opacity` au lieu de `filter` animé), `lastPct` guard sur le compteur, `requestAnimationFrame` throttling sur `initReadbar` et `initNavAndDock`, `decoding="async"` sur les images, `.grain` masqué sur mobile, `content-visibility: auto` sur `.services/.districts/.film/.contact/.footer`.
  - **Hero** : contraste renforcé (voile `.hero__shade` + `text-shadow` subtil), nouveau copywriting (*« Votre adresse à Port-Gentil »* + CTA vers la collection + lien *« Parler à un conseiller »*).
  - **Menu hamburger** : 5 liens proportionnés et centrés sous la navbar (`clamp(1.55rem, 3.1vw, 2.65rem)`), flèche bronze au survol, atténuation des autres liens, préchargement et fondu croisé fluide à 2 calques (`.menu__img`).
  - **Nettoyage** : suppression complète de la section Recherche (`#annonces`, Leaflet, `.finder`), ajout du bouton favori `.ccard__fav` dans `.ccard__overlay` pour conserver le Carnet de Visite, suppression du drapeau gabonais `.flag` du footer. Validé par `test_v6.js` (`1440`, `390`, `360` : `0` débordement, `0` erreur console, `0` image cassée, géométrie menu et chapitres 01→04 OK).

## 8. Plan de refonte v3 (SPÉCIFICATION À SUIVRE À LA LETTRE)

### Concept narratif : « La Porte de l'Océan »
L'arche d'entrée de Port-Gentil est une **porte**. Tout le site raconte l'ouverture de cette porte :
le préchargeur s'ouvre comme deux battants, les images sont cadrées dans des **arches**, les sections
se dévoilent par des « portes » (clip-path). Motif secondaire : les **créneaux en escalier** de l'arche
(blocs pixel) rejoués ton sur ton (bronze / vert / argent), et le **reliquaire Kota** en trait bronze.

### Breakpoints (CSS mobile-first)
- Base = mobile (≤ 599px) · `@media (min-width:600px)` tablette · `(min-width:1024px)` desktop · `(min-width:1440px)` grand écran.
- Effets réservés au desktop (`gsap.matchMedia('(min-width:1024px) and (pointer:fine)')`) : curseur custom, boutons magnétiques, pin horizontal, image flottante des services, parallaxe souris, split du titre hero.
- Mobile : Lenis désactivé au toucher (natif), animations légères (reveal en entrée/sortie, pas de pin lourd sauf hero court).
- `prefers-reduced-motion` → tout visible sans animation. Si GSAP ne charge pas → classe `no-js-anim`, tout reste visible.

### Composants & sections (ordre de la page) — classes à utiliser
0. **Préchargeur `.loader`** : marque SVG (toit du logo, géométrie exacte, viewBox `0 0 2480 1000`) tracée en bronze → remplissage blanc/argent ; compteur 0→100 ; puis **deux battants `.loader__door--l/r` (vert forêt) s'ouvrent** vers l'extérieur ⇒ révèle le hero. Durée totale ≤ 2,6 s.
1. **Nav capsule `.nav`** (inspirée Belgrade Arbor) : fixe, centrée, verre dépoli vert `rgba(20,27,16,.72)` + blur, bordure bronze fine.
   - Gauche : marque SVG + « M.L.C » (serif) + « Services Immobiliers » (petit, bronze ; masqué < 380px).
   - Centre (≥1024) : 4 liens Collection · Annonces · Services · Port-Gentil + **pastille active glissante** `.nav__pill` (GSAP déplace la pastille sous le lien de la section active).
   - Droite : CTA « Contact » (≥600) + bouton menu rond (toujours visible).
   - Scroll : `>40px` → `.is-compact` ; descente rapide → `.is-hidden` ; remontée → visible. Sur sections `[data-theme=light]` → `.is-light` (capsule crème, texte vert).
2. **Menu plein écran `.menu`** : ouverture en arche (clip-path `inset(... round 50vw 50vw 0 0)` qui monte), liens serif géants numérotés en cascade, aperçu image (desktop), horloge Port-Gentil, téléphones, Facebook.
3. **Barre d'action mobile `.dock`** (< 1024px, fixe en bas, safe-area) : [Annonces] [Appeler] [WhatsApp]. Apparaît après le hero, se cache quand le footer/contact est visible.
4. **Hero `.hero`** : image `hero-port-gentil.jpg` plein cadre.
   - Entrée : l'image se dévoile dans une arche qui s'agrandit jusqu'au plein écran + zoom 1.3→1 ; titre en lignes masquées.
   - Desktop scroll (pin 120%) : l'image se resserre en **arche** (clip-path inset round), les deux mots du titre s'écartent (« Port » ← / → « Gentil »), apparition de « Bienvenue » / « chez vous » sur les côtés.
   - Mobile : image plein écran (svh), titre 2 lignes très grand (`clamp(3.4rem, 15vw, ...)`), 1 seul CTA + lien texte ; léger zoom au scroll.
   - Méta : coordonnées 0°43′S 8°47′E, crédit photo © Universcreatif, indicateur de scroll.
5. **Manifeste `.manifesto`** (fond vert nuit) : grand texte serif dont les mots passent d'argent 20 % à blanc au scroll (scrub) ; Kota SVG tracé au scroll ; 3 chiffres (5 métiers, 12 quartiers, 7j/7) — compteurs entiers sans « 99 % ».
6. **Créneaux `.crenel`** : rangée de blocs en escalier (3 pyramides comme l'arche) en bronze / vert clair / argent qui se construisent au scroll + poutre « BIENVENUE À PORT-GENTIL ».
7. **Collection `.collection`** (biens `featured`) :
   - Desktop : pin + défilement horizontal ; cartes en **arche** dont le clip-path s'ouvre en approchant du centre ; grand numéro outline ; barre de progression.
   - Mobile : carrousel natif scroll-snap plein largeur (cartes 84vw, arche), effet d'échelle sur la carte centrale (JS léger sur `scroll`), points de pagination.
8. **Annonces `.listings`** (fond crème) : puces de filtre défilables (sticky sous la nav sur mobile) ; cartes image dominante (ratio 4/5 mobile, 4/3 desktop) avec prix en surimpression, badge type, specs ; grille 1 col → 2 col (600) → 3 col (1024). Animation d'entrée/sortie par lot ; filtrage animé. Modale détail.
9. **Services `.services`** : 5 métiers.
   - Desktop : lignes géantes, image flottante qui suit le curseur (arche).
   - Mobile : **accordéon** (tap = ouvre, image en arche + texte), un seul ouvert à la fois.
10. **Port-Gentil `.chapters`** : 4 chapitres (La Porte, L'Océan, Le Delta, L'Héritage).
    - Desktop : cadre sticky en arche à gauche, images qui se remplacent par volet montant + zoom ; texte à droite.
    - Mobile : **cartes empilées sticky** (stacking cards) : chaque chapitre = carte plein écran image + texte en surimpression, `position:sticky; top: calc(nav + i*12px)`, la carte précédente rétrécit/s'assombrit.
11. **Quartiers `.districts`** : 2 bandeaux marquee (sens opposés, vitesse liée à la vitesse de scroll).
12. **Film `.film`** : cadre qui s'agrandit au scroll (desktop) ; image `villa-piscine-nuit.jpg` Ken Burns ; lit `assets/video/mlc.mp4` si présent (HEAD check).
13. **Témoignages `.quotes`** (fond crème) : slider (mots masqués), swipe tactile, auto 7 s. ⚠️ fictifs → à remplacer.
14. **Contact `.contact`** : titre géant, 2 gros boutons WhatsApp/Appel, formulaire → message WhatsApp pré-rempli.
15. **Footer `.footer`** : créneaux, logo `mlc-white.png`, liens, horloge, « M.L.C » géant en dégradé bronze révélé au scroll, drapeau micro.
16. **Modale annonce `.modal`** : plein écran mobile (glisse du bas, fermable), panneau 2 colonnes desktop ; galerie swipe + vignettes ; specs ; boutons WhatsApp/Appel.

### Fichiers à produire
- `site/index.html` (structure ci-dessus, sémantique, aria).
- `site/css/style.css` (mobile-first, variables §3, sections dans l'ordre ci-dessus).
- `site/js/main.js` (modules : utils, render, nav, menu, dock, loader+hero, reveals, collection, listings+modal, services, chapters, districts, film, quotes, form, cursor/magnetic). `js/data.js` conservé (format inchangé).
- Images mobiles allégées : `assets/img/m/<nom>.jpg` (900px de large) via `srcset`/`sizes`.

### Critères d'acceptation
- 390×844 : aucun débordement horizontal (rapport capture.js `sw == vw`), menu accessible, dock visible, aucune erreur console.
- 1440×900 : nav sur une ligne, pin hero + collection fluides, aucune erreur console.
- Lighthouse visuel : textes ≥ 14px sur mobile, cibles tactiles ≥ 44px.
