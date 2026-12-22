# Radu Ichiro — Portefeuille long terme

🇬🇧 [Read in English](README.md)

**Site en ligne : https://radu-investments.vercel.app**

Vitrine publique de mon portefeuille d'investissement long terme chez Interactive Brokers : performance face au MSCI World, répartition, positions avec leurs thèses, et méthode. Une seule page, en anglais et en français, au style « bureau du trader » : un écran d'ordinateur clair (barre de menu, dossiers, dock, fenêtres, texte sélectionné) avec des objets en papier posés dessus (ticket de caisse, post-it, surligneurs). Lien retour vers [mon portfolio](https://radu-portfolio-dusky.vercel.app).

**Aucun montant n'est publié** : seulement des pourcentages et des courbes en base 100. Ce n'est pas un conseil en investissement.

**Stack :** React 18 · TypeScript (strict, `noUncheckedIndexedAccess`) · Vite 6 · CSS Modules · police National Park (`src/fonts`, licence OFL), chiffres tabulaires. Graphiques en SVG faits main, sans bibliothèque.

## Fonctionnalités

- Accueil façon bureau : titre « sélectionné », widget du chiffre clé (performance pondérée dans le temps face au MSCI World), menu clic droit de raccourcis, dossiers vers chaque section
- Navigation par un dock en bas de l'écran (un point indique la section affichée) et barre de menu avec langue, thème et heure de Nagoya
- Sommaire en quatre objets dessinés en SVG (calculatrice, graphique, ticket, bloc-notes)
- Chaque section est une fenêtre : courbe en base 100 (1 mois, 3 mois, depuis le début), répartition en barres de « stockage », positions sur un ticket de caisse qui s'imprime ligne par ligne, avec pour chaque ligne un trait de surligneur aussi long que son poids (bleu ETF, jaune actions, vert monétaire), un tampon « 100 % ✓ » sur le total quand les poids font bien 100 %, et la thèse qui sort en post-it quand on ouvre une ligne, méthode en post-it
- Bouton anglais / français, thème nuit / jour (nuit par défaut, préférences mémorisées)
- Animations d'entrée (sélection qui s'étend, courbes qui se tracent, chiffres qui défilent, barres qui se remplissent, ticket qui s'imprime) et petites animations en boucle (souris qui fait le tour du bureau en boucle (dossiers, titre, chiffre clé, menu clic droit) avec de petits clics, accompagnée d'une deuxième souris orange étiquetée « Claude » comme un curseur de collaborateur (elle sélectionne un dossier, entoure le chiffre clé d'un trait de stylo, puis la souris noire clique dans le cercle pour le copier et Claude fait un petit saut ; elle suit ensuite la souris noire un moment et remet à sa place le dossier déplacé). Un clic sur la souris Claude la fait saluer (« Bonjour 👋 »). Tout ce que Claude modifie s'entoure d'un halo lumineux aux couleurs chatoyantes, et une fois par boucle Claude réécrit la phrase sous le titre dans l'autre langue, lettre par lettre, avant de l'annuler (⌘Z) ; les deux textes sont ceux du site (`content.ts`), titre resélectionné, dossiers et objets qui flottent, calculatrice qui compte, point de la courbe qui pulse, reflet sur les barres, voyant de l'imprimante, post-it qui ondulent, icône du dock qui rebondit) ; uniquement `transform` et `opacity`, 60 images/s ; les boucles s'arrêtent hors de l'écran, avec le bouton pause de la barre de menu, et avec « réduire les animations »
- Mouvements « à ressort » comme sur les appareils Apple (courbes CSS `linear()`, sans bibliothèque) : les boutons, les périodes du graphique, les icônes du dock et les dossiers réagissent dès qu'on appuie et rebondissent légèrement au relâchement ; les lignes du ticket s'allument à l'appui
- Réglages d'accessibilité respectés : « réduire les animations » garde seulement des fondus doux, « réduire la transparence » rend la barre de menu, le dock et le menu opaques et sans flou
- Curseur guide « Radu » (comme un collègue sur un outil de design partagé) : il va pointer les trois commandes peu visibles (bouton pause, survol de la courbe, lignes du ticket qui s'ouvrent) avec une bulle d'explication de 4 secondes et un bouton pour essayer ; une seule bulle à la fois, chacune une seule fois par visiteur
- Résumé texte et tableau de données pour les lecteurs d'écran ; le ticket tient sur un écran de téléphone sans défilement horizontal

## Prérequis

- Node.js 22.12 ou plus récent
- npm
- Google Chrome (seulement pour les captures d'écran)

## Installation et développement

```bash
npm ci             # installe exactement les versions du fichier de verrouillage
npm run dev        # serveur local sur http://localhost:5173
```

## Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run check-data` | Vérifie `src/data/portfolio.json` (champs autorisés seulement, poids = 100 % ± 0,5, traductions, aucun montant ni numéro de compte, aucun brouillon) |
| `npm run compute-data` | Recalcule `portfolio.json` à partir des exports IBKR placés dans `~/.radu-ibkr/`, hors du projet (voir `UPDATE.md`) |
| `npm test` | Tests de sécurité des données (données fictives) |
| `npm run typecheck` | Vérification TypeScript |
| `npm run build` | `check-data`, tests, vérification des types, puis build de production dans `dist/` |
| `npm run preview` | Sert le build de production sur http://localhost:4173 |
| `npm run screenshots` | Captures en 1440×900 et 390×844, nuit et jour, anglais et français, dans `screenshots/` ; échoue s'il y a une erreur dans la console |
| `node scripts/og-image.mjs` | Redessine l'image d'aperçu `public/og-image.png` |

## Données

Tous les chiffres sont dans **`src/data/portfolio.json`**, typé par `src/data/types.ts` et vérifié par `src/data/validate.ts` (au build et au chargement de la page).

- Performance : série en base 100, issue de la performance pondérée dans le temps (TWR) calculée par IBKR PortfolioAnalyst ; les versements ne comptent pas comme des gains.
- Indice : iShares Core MSCI World UCITS ETF (IWDA, Euronext Amsterdam, en euros).
- Poids : valeur de marché de chaque ligne convertie en euros, divisée par le total.
- Évolution d'une ligne : cours actuel / prix d'achat moyen − 1, dans la devise de cotation.
- Thèses : rédigées en anglais et en français, séparant faits sourcés, calculs, opinions et règles. Le site n'affiche que celles où `"approved": true`. Le dépôt étant public, une thèse non validée ne peut contenir que « À rédiger » : les brouillons restent en dehors.

La mise à jour mensuelle est décrite pas à pas dans **[UPDATE.md](UPDATE.md)**. Le site ne se connecte jamais à IBKR et le dépôt ne contient aucune clé ; les exports bruts restent hors du projet (`~/.radu-ibkr/`) et ne sont jamais commités.

## Modifier les textes

Tous les textes de l'interface sont dans **`src/content.ts`** (`COPY.en` / `COPY.fr`). Les noms et la classification des lignes sont dans `scripts/instruments.ts`.

## Structure

```
src/
├── App.tsx                 # assemblage des sections
├── main.tsx                # point d'entrée, polices et styles globaux
├── content.ts              # tous les textes, en anglais et en français
├── data/                   # portfolio.json, ses types, sa validation
├── components/             # une section ou un élément par fichier, chacun avec son CSS Module
├── hooks/                  # préférences, visibilité, media queries, compteur, largeur
├── lib/                    # formatage des nombres et des dates, calculs du graphique
└── styles/global.css       # variables de thème, base
scripts/                    # check-data, tests, compute-data, classification, captures, image d'aperçu
```

## Déploiement (Vercel)

Projet Vercel `radu-investments`, relié à ce dépôt et détecté comme projet **Vite** (build `npm run build`, sortie `dist`). Chaque commit sur `main` déclenche un nouveau déploiement de production. Si `portfolio.json` ne passe pas la vérification ou si un test échoue, le build échoue et l'ancienne version reste en ligne.

## Sécurité

`vercel.json` ajoute les en-têtes de protection (dont une politique de contenu stricte : seuls les fichiers du site sont chargés, aucun script écrit dans la page) et installe avec `npm ci`. Le thème est appliqué par `public/theme.js`. Ajouter un service externe (police, statistiques, vidéo…) demande d'abord de l'autoriser dans `vercel.json`.
