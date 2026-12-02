# Radu Ichiro Serban Nakamura — Portefeuille long terme

**Site en ligne : https://radu-investments.vercel.app**

Vitrine publique de mon portefeuille d'investissement long terme chez Interactive Brokers : performance face au MSCI World, répartition, positions avec leurs thèses, et méthode. Une seule page, en anglais et en français, style « bureau d'analyste 1920 » repris de [mon portfolio](https://radu-portfolio-dusky.vercel.app).

**Aucun montant n'est publié** : seulement des pourcentages et des courbes en base 100. Ce n'est pas un conseil en investissement.

**Stack :** React 18 · TypeScript (strict, `noUncheckedIndexedAccess`) · Vite 5 · CSS Modules · polices auto-hébergées (Limelight, Josefin Sans, IBM Plex Mono). Graphiques en SVG faits main, sans bibliothèque.

## Fonctionnalités

- Chiffre clé : performance pondérée dans le temps depuis le début, face au MSCI World sur la même période
- Courbe du portefeuille et de l'indice en base 100, sur 1 mois, 3 mois ou depuis le début, avec info-bulle au survol
- Répartition par type, région et secteur (barres)
- Tableau des positions ; chaque ligne s'ouvre sur sa thèse (affichée seulement une fois validée)
- Bouton anglais / français, thème nuit / jour (préférences mémorisées)
- Animations discrètes (courbes qui se tracent, chiffres qui défilent, barres qui se remplissent), uniquement en `transform` et `opacity`, jouées une fois à l'arrivée sur la section ; aucune animation en boucle ; respecte « réduire les animations »
- Résumé texte et tableau de données pour les lecteurs d'écran ; tableau défilant dans son cadre sur téléphone

## Prérequis

- Node.js 22.12 ou plus récent
- npm
- Google Chrome (seulement pour les captures d'écran)

## Installation et développement

```bash
npm install
npm run dev        # serveur local sur http://localhost:5173
```

## Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run check-data` | Vérifie `src/data/portfolio.json` (poids = 100 % ± 0,5, traductions, aucun montant) |
| `npm run compute-data` | Recalcule `portfolio.json` à partir des exports IBKR placés dans `.ibkr/` (voir `UPDATE.md`) |
| `npm run typecheck` | Vérification TypeScript |
| `npm run build` | `check-data`, puis vérification des types, puis build de production dans `dist/` |
| `npm run preview` | Sert le build de production sur http://localhost:4173 |
| `npm run screenshots` | Captures en 1440×900 et 390×844, nuit et jour, anglais et français, dans `screenshots/` ; échoue s'il y a une erreur dans la console |
| `node scripts/og-image.mjs` | Redessine l'image d'aperçu `public/og-image.png` |

## Données

Tous les chiffres sont dans **`src/data/portfolio.json`**, typé par `src/data/types.ts` et vérifié par `src/data/validate.ts` (au build et au chargement de la page).

- Performance : série en base 100, issue de la performance pondérée dans le temps (TWR) calculée par IBKR PortfolioAnalyst ; les versements ne comptent pas comme des gains.
- Indice : iShares Core MSCI World UCITS ETF (IWDA, Euronext Amsterdam, en euros).
- Poids : valeur de marché de chaque ligne convertie en euros, divisée par le total.
- Évolution d'une ligne : cours actuel / prix d'achat moyen − 1, dans la devise de cotation.
- Thèses : rédigées en anglais et en français, séparant faits sourcés, calculs, opinions et règles. Le site n'affiche que celles où `"approved": true`.

La mise à jour mensuelle est décrite pas à pas dans **[UPDATE.md](UPDATE.md)**. Le site ne se connecte jamais à IBKR et le dépôt ne contient aucune clé ; les exports bruts (`.ibkr/`) ne sont jamais commités.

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
scripts/                    # check-data, compute-data, classification, captures, image d'aperçu
```

## Déploiement (Vercel)

Projet Vercel `radu-investments`, relié à ce dépôt et détecté comme projet **Vite** (build `npm run build`, sortie `dist`). Chaque commit sur `main` déclenche un nouveau déploiement de production. Si `portfolio.json` ne passe pas la vérification, le build échoue et l'ancienne version reste en ligne.
