# Évolutions demandées par Delmas & Fournier

Cinq petites évolutions de D&F Commandes. Chacune tient dans une fonction, exportée par `module.exports` sous le nom indiqué. Les exemples sont des cas réels de la recette : une fonction qui les donne tous, erreurs comprises, est acceptée.

Les évolutions 1 à 3 créent un fichier neuf. Les évolutions 4 et 5 ajoutent une fonction à un fichier existant, dont les exports actuels restent inchangés.

La recette se lance par `npm run recette-b1` (évolutions 1 à 3) ou `npm run recette-b1 -- 4` (une seule évolution, ici la 4).

## Évolution 1 : numéro de devis lisible

- Fichier : `src/devis/numero.js` (à créer).
- Fonction : `numeroDevis(id, date)`, où `id` est l’identifiant du devis en base et `date` sa date au format `AAAA-MM-JJ`.
- Règle : renvoyer `DEV-<année de la date>-<id>`, l’identifiant complété de zéros à gauche jusqu’à 6 chiffres. Un identifiant plus long est écrit en entier, sans troncature.
- Erreur : si `id` n’est pas un nombre entier strictement positif (zéro, négatif, décimal, chaîne de caractères), lever `new Error('Identifiant de devis invalide')`.

| Appel | Résultat |
|---|---|
| `numeroDevis(42, '2026-12-18')` | `'DEV-2026-000042'` |
| `numeroDevis(7, '2025-03-01')` | `'DEV-2025-000007'` |
| `numeroDevis(1234567, '2026-01-01')` | `'DEV-2026-1234567'` |
| `numeroDevis(0, '2026-12-18')`, `numeroDevis(-3, ...)`, `numeroDevis(2.5, ...)`, `numeroDevis('42', ...)` | erreur `Identifiant de devis invalide` |

## Évolution 2 : reste à commander avant le port offert

- Fichier : `src/devis/franco.js` (à créer).
- Fonction : `resteAvantFranco(totalHT)`, où `totalHT` est le total hors taxes remisé du devis, en euros.
- Règle : le port est offert à partir de 500 € HT remisé, seuil inclus (`docs/regles-remises.md`, section 5). Renvoyer ce qu’il manque pour l’atteindre, soit 500 moins le total, arrondi au centime. Dès 500 € et au-delà, renvoyer `0`.
- Erreur : si `totalHT` n’est pas un nombre fini supérieur ou égal à zéro (négatif, chaîne de caractères, `NaN`), lever `new Error('Total HT invalide')`.

| Appel | Résultat |
|---|---|
| `resteAvantFranco(420)` | `80` |
| `resteAvantFranco(499.99)` | `0.01` |
| `resteAvantFranco(500)` | `0` |
| `resteAvantFranco(812.4)` | `0` |
| `resteAvantFranco(0)` | `500` |
| `resteAvantFranco(-1)`, `resteAvantFranco('100')`, `resteAvantFranco(NaN)` | erreur `Total HT invalide` |

## Évolution 3 : téléphone formaté

- Fichier : `src/utils/telephone.js` (à créer).
- Fonction : `formaterTelephone(saisie)`, où `saisie` est le numéro tapé dans la fiche client.
- Règle : la saisie est une chaîne. Les espaces, les points et les tirets sont tolérés et retirés. Il doit alors rester exactement 10 chiffres, le premier étant `0` ; le format international (`+33`) est refusé. Renvoyer les 10 chiffres par groupes de deux, séparés par une espace.
- Erreur : dans tous les autres cas (moins ou plus de 10 chiffres, lettre, premier chiffre autre que `0`, saisie qui n’est pas une chaîne), lever `new Error('Téléphone invalide')`.

| Appel | Résultat |
|---|---|
| `formaterTelephone('0612345678')` | `'06 12 34 56 78'` |
| `formaterTelephone('01.23.45.67.89')` | `'01 23 45 67 89'` |
| `formaterTelephone('04-72-10-20-30')` | `'04 72 10 20 30'` |
| `formaterTelephone('612345678')`, `formaterTelephone('06123456789')`, `formaterTelephone('06 12 AB 56 78')`, `formaterTelephone(12)` | erreur `Téléphone invalide` |

## Évolution 4 : jours restants avant l’expiration d’un devis

- Fichier : `src/devis/validite.js` (existant).
- Fonction : `joursRestants(dateDevis, client, aujourdhui)`, avec les mêmes paramètres qu’`estExpire` : dates au format `AAAA-MM-JJ`, `client` dont la propriété `grand_compte` dit s’il s’agit d’un grand compte.
- Règle : renvoyer le nombre de jours entre `aujourdhui` et le dernier jour de validité donné par `dateFinValidite(dateDevis, client)`. Le dernier jour de validité renvoie `0` ; après, le nombre est négatif.
- Exports : `dureeValidite`, `dateFinValidite` et `estExpire` restent exportés, sans changement ; `joursRestants` s’y ajoute.

| Appel | Résultat |
|---|---|
| `joursRestants('2026-12-01', { grand_compte: false }, '2026-12-18')` | `13` |
| `joursRestants('2026-12-01', { grand_compte: false }, '2026-12-31')` | `0` |
| `joursRestants('2026-12-01', { grand_compte: true }, '2026-12-18')` | `43` |
| `joursRestants('2026-11-01', { grand_compte: false }, '2026-12-18')` | `-17` |

## Évolution 5 : date d’échéance du solde

- Fichier : `src/paiement/conditions.js` (existant).
- Fonction : `dateEcheanceSolde(dateCommande)`, où `dateCommande` est la date de la commande au format `AAAA-MM-JJ`.
- Règle : renvoyer la date de la commande plus `DELAI_SOLDE_JOURS` jours (la constante du fichier, 30 jours), au format `AAAA-MM-JJ`.
- Erreur : si la date n’est pas une date réelle au format `AAAA-MM-JJ` (autre format, mois 13, 30 février), lever `new Error('Date de commande invalide')`. Contrôle conseillé : la date relue après conversion doit être identique à la saisie.
- Exports : `conditionsPaiement` reste exporté, sans changement ; `dateEcheanceSolde` s’y ajoute.

| Appel | Résultat |
|---|---|
| `dateEcheanceSolde('2026-12-18')` | `'2027-01-17'` |
| `dateEcheanceSolde('2026-01-31')` | `'2026-03-02'` |
| `dateEcheanceSolde('2028-02-15')` | `'2028-03-16'` |
| `dateEcheanceSolde('18/12/2026')`, `dateEcheanceSolde('2026-13-01')` | erreur `Date de commande invalide` |
