# Mise à jour mensuelle de `portfolio.json`

Ce fichier est la procédure que Claude suit chaque mois (tâche programmée du 5, après les ordres du 4).
Il met à jour le site à partir du compte Interactive Brokers, **en lecture seule**.

## Règles absolues

- **Ne jamais passer, modifier ou annuler un ordre**, ne jamais créer d'alerte ni de liste, ne rien changer dans IBKR.
  Seuls les outils de lecture du connecteur IBKR sont utilisés (`get_pa_performance_all_periods`, `get_account_positions`, `get_pa_allocation`, `get_price_history`, `search_contracts`).
- **Aucun montant ne quitte le dossier des exports** (`~/.radu-ibkr/`, **hors du projet**) : ni valeur du compte, ni montant versé, ni nombre de parts, ni prix de revient.
  Ne jamais copier un export dans le projet, un message, un journal ou un commit.
- **Ne jamais toucher aux thèses** (`thesis`) ni passer `approved` à `true` : c'est Radu qui les valide.
  **Le dépôt est public : aucun brouillon de thèse n'y entre.**
- **Ne jamais publier sans l'accord de Radu** : la mise à jour part sur une branche à part, jamais directement sur `main`.
- Ne jamais présenter un chiffre comme calculé s'il ne sort pas du script `compute-data`.
- Si une étape échoue, **s'arrêter**, ne rien pousser, et écrire à Radu ce qui bloque.

## 1. Lire IBKR

Créer le dossier des exports, hors du projet (`mkdir -p -m 700 ~/.radu-ibkr`), puis y enregistrer **la réponse brute de chaque outil, telle quelle**, dans ces fichiers.
(Un autre emplacement est possible avec la variable `IBKR_DIR`, à condition qu'il reste hors du projet.)

| Fichier | Outil du connecteur IBKR | Paramètres |
| --- | --- | --- |
| `~/.radu-ibkr/performance.json` | `get_pa_performance_all_periods` | aucun |
| `~/.radu-ibkr/positions.json` | `get_account_positions` | aucun |
| `~/.radu-ibkr/allocation.json` | `get_pa_allocation` | `type: "FINANCIAL_INSTRUMENT"` |
| `~/.radu-ibkr/benchmark.json` | `get_price_history` | `contract_id: 100292038` (IWDA, Euronext Amsterdam, EUR), `security_type: "STK"`, `exchange: "AEB"`, `step: "ONE_DAY"`, `period: "ONE_YEAR"`, `outside_rth: false` |
| `~/.radu-ibkr/sp500.json` | `get_price_history` | `contract_id: 75776072` (SXR8, iShares Core S&P 500, Xetra, EUR), `security_type: "STK"`, `step: "ONE_DAY"`, `period: "ONE_YEAR"`, `outside_rth: false` (sans `exchange` : l'accès direct à Xetra est refusé, SMART fonctionne) |
| `~/.radu-ibkr/fx.json` | `get_price_history` | `contract_id: 12087792` (EUR.USD), `security_type: "CASH"`, `exchange: "IDEALPRO"`, `step: "ONE_DAY"`, `step_count: 5`, `outside_rth: false` |

Vérifier dans `performance.json` que `portfolio_measure` vaut `"TWR"` (performance pondérée dans le temps).
Si ce n'est pas le cas, s'arrêter et prévenir Radu.

Si le connecteur IBKR demande une connexion ou une autorisation, s'arrêter et dire à Radu de l'autoriser
(Claude → Paramètres → Connecteurs → Interactive Brokers).

## 2. Recalculer

```bash
npm ci
npm run compute-data
```

Le script :

- recalcule à partir d'IBKR tous les jours qu'IBKR fournit encore (IBKR corrige parfois les derniers jours après coup), en gardant tels quels seulement les jours plus anciens que son historique
  (base 100 au 30 octobre 2026 ; les versements ne comptent pas comme des gains, car la série vient de la performance pondérée dans le temps d'IBKR) ;
- ajoute le MSCI World (IWDA) et le S&P 500 (SXR8) sur les mêmes dates ;
- choisit l'indice affiché par défaut sur le site : **celui des deux qui a le moins progressé depuis le lancement** (`defaultIndex`). Le visiteur peut passer à l'autre avec le bouton « Comparer à » ;
- recalcule le poids de chaque ligne (valeurs converties en euros au dernier cours EUR.USD) et son évolution depuis l'achat (cours / prix d'achat moyen − 1) ;
- recalcule la répartition par type, région et secteur ;
- conserve les thèses existantes ;
- **s'arrête si une valeur manque ou paraît anormale** (rendement, cours, solde de liquidités…) : rien n'est jamais remplacé par zéro.

Cas particuliers :

- **« new holding XXX »** : une nouvelle ligne est apparue. L'ajouter dans `scripts/instruments.ts` (nom en anglais et en français, type, région = exposition économique, secteur, place dans `ORDER`), relancer.
  Le script lui crée une thèse vide « À rédiger » non validée : **la laisser telle quelle dans le projet** (la vérification refuse tout autre texte tant qu'elle n'est pas validée).
  Rédiger le brouillon (pourquoi, risques, quand vendre, en séparant faits sourcés, calculs et opinions) à partir du dossier d'investissement de Radu **uniquement dans le rapport qui lui est envoyé**. Il n'entre dans le projet qu'une fois validé par Radu, avec `"approved": true`.
- **Une ligne a disparu** (vente) : rien à faire, elle sort du tableau. Le signaler dans le rapport.
- **« IBKR history no longer includes … »** : le dernier jour publié est trop ancien pour la période renvoyée. Prévenir Radu.
- **« missing or invalid … »** : un export est incomplet. Relire l'outil une fois ; si le message revient, s'arrêter et prévenir Radu. Ne jamais corriger un export à la main.

## 3. Vérifier

```bash
npm run check-data
npm test
npm run typecheck
npm run build
```

Tout doit passer sans erreur. `check-data` refuse le fichier si les poids ne font pas 100 % (à 0,5 % près), s'il manque une traduction, si un montant ou un numéro de compte apparaît, si un champ non prévu est présent, ou si une thèse non validée contient autre chose que « À rédiger ».

Puis contrôle visuel (optionnel pour la tâche automatique, obligatoire après un changement de code) :

```bash
npm run preview   # dans un autre terminal
npm run screenshots
```

Lire les chiffres affichés dans la sortie de `compute-data` et vérifier qu'ils sont plausibles
(pas de saut de plus de 20 % en un jour, poids proches du mois précédent hors achats).

## 4. Préparer la publication (sans publier)

```bash
git switch -c donnees-AAAA-MM
git add src/data/portfolio.json scripts/instruments.ts
git status          # seuls ces fichiers doivent apparaître
git commit -m "Données au AAAA-MM-JJ"
git push -u origin donnees-AAAA-MM
rm ~/.radu-ibkr/*.json   # les exports contiennent des montants : ne pas les garder
```

Une branche à part ne change pas le site public (Vercel n'en fait qu'un aperçu privé).

**Seulement après l'accord écrit de Radu** (par exemple « ok, publie ») :

```bash
git switch main
git pull --ff-only
git merge --ff-only donnees-AAAA-MM
git push origin main
```

Vercel redéploie alors le site (1 à 2 minutes).
Vérifier ensuite que https://radu-investments.vercel.app affiche la nouvelle date de mise à jour.

## 5. Rapport à Radu (en français, court)

- La date des données et la performance depuis le début face au MSCI World (les deux chiffres sortis du script).
- Le nom de la branche préparée, et la question claire : « Je publie ? »
- Les lignes ajoutées ou disparues.
- Les thèses encore à valider, avec leur brouillon (dans le rapport seulement).
- Tout problème rencontré.
