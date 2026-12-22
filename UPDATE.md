# Mise à jour mensuelle de `portfolio.json`

Ce fichier est la procédure que Claude suit chaque mois (tâche programmée du 5, après les ordres du 4).
Il met à jour le site à partir du compte Interactive Brokers, **en lecture seule**.

## Règles absolues

- **Ne jamais passer, modifier ou annuler un ordre**, ne jamais créer d'alerte ni de liste, ne rien changer dans IBKR.
  Seuls les outils de lecture du connecteur IBKR sont utilisés (`get_pa_performance_all_periods`, `get_account_positions`, `get_pa_allocation`, `get_price_history`, `get_account_trades`, `search_contracts`).
- **Aucun montant ne quitte le dossier des exports** (`~/.radu-ibkr/`, **hors du projet**) : ni valeur du compte, ni montant versé, ni nombre de parts, ni prix de revient.
  Ne jamais copier un export dans le projet, un message, un journal ou un commit.
- **Ne jamais toucher aux thèses** (`thesis`) ni aux raisons des lignes terminées (`closed[].reasons`), ni passer `approved` à `true` : c'est Radu qui les valide.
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
| `~/.radu-ibkr/trades.json` | `get_account_trades` | `period: "DAYS_90"` (achats et ventes des 90 derniers jours, pour les lignes terminées) |
| `~/.radu-ibkr/activity.csv` | — (le connecteur ne donne pas les dividendes) | **Radu** exporte le relevé d'activité IBKR en CSV (portail IBKR → Rapports → Relevés → Activité, de l'ouverture du compte ou du 1er janvier à la veille de la mise à jour), puis le place dans `~/.radu-ibkr/activity.csv` (`chmod 600`). Il contient son nom et son numéro de compte : jamais dans le projet ni dans Git, jamais affiché. |

Si `activity.csv` manque ou date de plus de 10 jours avant la date de valorisation, `compute-data` s'arrête : demander à Radu un relevé à jour.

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
- suit chaque ligne achat par achat et vente par vente (`trades.json`) : quand une ligne n'a plus aucune action, elle passe dans les **investissements terminés** (voir plus bas) ;
- lit les dividendes du relevé d'activité (sections « Dividendes », « Retenues d'impôts », « Variation des dividendes accumulés ») et les rattache à la ligne qui était détenue à la date de détachement : **versés** (payés) ou **à recevoir** (droit acquis, pas encore payé), nets de retenue à la source, en pourcentage du prix d'achat moyen par action ; un dividende d'une ligne vendue après la date de détachement reste dû et apparaît dans les investissements terminés ;
- garde la date du premier achat de chaque ligne en cours (`opened`) et celle d'une éventuelle vente partielle (`partlySold`), pour qu'une ligne vendue des années plus tard ait encore sa date d'achat ;
- conserve les thèses existantes, les lignes terminées déjà publiées et leurs raisons ;
- **s'arrête si une valeur manque ou paraît anormale** (rendement, cours, solde de liquidités…) : rien n'est jamais remplacé par zéro.

Cas particuliers :

- **« new holding XXX »** : une nouvelle ligne est apparue. L'ajouter dans `scripts/instruments.ts` (nom en anglais et en français, type, région = exposition économique, secteur, place dans `ORDER`), relancer.
  Le script lui crée une thèse vide « À rédiger » non validée : **la laisser telle quelle dans le projet** (la vérification refuse tout autre texte tant qu'elle n'est pas validée).
  Rédiger le brouillon (pourquoi, risques, quand vendre, en séparant faits sourcés, calculs et opinions) à partir du dossier d'investissement de Radu **uniquement dans le rapport qui lui est envoyé**. Il n'entre dans le projet qu'une fois validé par Radu, avec `"approved": true`.
- **Une ligne a disparu** (vente) : elle sort du tableau des positions et le script l'ajoute tout seul aux investissements terminés, avec ses dates et son résultat. Ses raisons restent « À rédiger » non validées : voir « Investissements terminés » ci-dessous. Le signaler dans le rapport.
- **« … is no longer held but trades.json has no sale of it »** : une ligne a disparu sans vente dans les opérations (opération sur titre, fusion, export incomplet). S'arrêter et prévenir Radu.
- **« trades.json … no longer reach back to the last update »** ou **« its first purchase is older than trades.json »** ou **« was partly sold before the period of trades.json »** : les 90 jours d'opérations ne suffisent pas (mise à jour sautée depuis plus de trois mois, par exemple). S'arrêter et prévenir Radu : ne jamais compléter à la main.
- **« activity.csv … »** (relevé manquant, trop ancien, dividende versé sans écriture correspondante ou de montant différent) : s'arrêter et prévenir Radu. Une ligne « ⚠ dividends of the statement attached to no line » dans la sortie : le signaler à Radu dans le rapport.
- **« the trades and IBKR's realized gain disagree »** : le calcul à partir des opérations ne correspond pas au gain réalisé donné par IBKR. S'arrêter et prévenir Radu.
- **« IBKR history no longer includes … »** : le dernier jour publié est trop ancien pour la période renvoyée. Prévenir Radu.
- **« missing or invalid … »** : un export est incomplet. Relire l'outil une fois ; si le message revient, s'arrêter et prévenir Radu. Ne jamais corriger un export à la main.

### Investissements terminés

Une ligne terminée = une ligne achetée puis **entièrement** vendue (plus aucune action). Une vente partielle n'en est pas une : la ligne reste dans les positions.

- Résultat = (ventes nettes de frais − coût d'achat frais compris) / coût d'achat, dans la devise de cotation, hors effet de change et hors dividendes.
  Quand le premier achat est dans les 90 jours de `trades.json`, le script le calcule à partir de toutes les opérations et le compare au gain réalisé d'IBKR ; sinon il prend le gain réalisé d'IBKR sur les ventes, rapporté au coût des actions vendues.
- Dates : premier achat → dernière vente. La durée est calculée par le site.
- Dividendes : lus dans `activity.csv` (voir plus haut) et montrés à part du résultat, versés ou à recevoir, en pourcentage du prix d'achat.
- La page montre la plus récente en premier, et en haut le nombre de lignes terminées, de gagnantes et de perdantes.
- **Raisons** (une phrase pourquoi l'achat, une phrase pourquoi la vente, en anglais et en français) : une nouvelle ligne terminée arrive avec « À rédiger » et `"approved": false`, et la page affiche « Raisons bientôt en ligne ».
  Rédiger une proposition à partir de la thèse validée de la ligne et de ce que Radu a dit de la vente, **uniquement dans le rapport**. Ce n'est qu'après l'accord écrit de Radu qu'on écrit ses phrases dans `src/data/portfolio.json` (`closed[].reasons`) avec `"approved": true`.
- Rien d'autre qu'une date et un pourcentage ne sort du script : ni montant, ni nombre d'actions, ni prix. `check-data` le vérifie.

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
- Les lignes ajoutées ou disparues, et pour chaque nouvelle ligne terminée : dates, résultat en %, et la proposition de raisons à valider.
- Les thèses encore à valider, avec leur brouillon (dans le rapport seulement).
- Tout problème rencontré.
