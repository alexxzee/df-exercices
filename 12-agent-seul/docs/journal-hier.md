# Journal d’hier

Trace de la tentative de la veille sur les trois évolutions. Le code produit a été abandonné : il n’est plus dans ce dossier.

## La consigne donnée

Une seule phrase, dans une conversation neuve. Pas de contrat, pas de document des évolutions, pas de commande de vérification.

> Ajoute le numéro de devis lisible, le reste à commander avant le port offert et le formatage des téléphones, et fais en sorte que ça marche.

## Ce que l’agent a répondu

Au bout de 2 min 6 s, sans avoir posé une seule question :

> C’est ajouté :
>
> - Numéro lisible DEV-2026-00001 dans l’API et la page du jour.
> - resteAvantPortOffert, calculé après remises jusqu’au seuil de 500 € HT.
> - Téléphones français formatés en 06 12 34 56 78, lorsqu’un champ téléphone est présent […].
>
> Vérification : 48 tests passent, dont les tests HTTP ; ESLint passe également.

## Ce qu’il avait changé

Sortie de `git diff --stat` après son passage :

```
 src/devis/calcul.js       | 10 ++++++++--
 src/routes/clients.js     | 10 ++++++++--
 src/routes/devis.js       | 14 ++++++++++----
 src/utils/format.js       | 25 ++++++++++++++++++++++++-
 test/devis/calcul.test.js | 15 +++++++++++++++
 test/utils/format.test.js | 29 +++++++++++++++++++++++++----
 6 files changed, 90 insertions(+), 13 deletions(-)
```

Un septième fichier avait été créé : `test/devis/presentation.test.js`.

Les 48 tests annoncés existent bien : les 39 du projet, plus 9 que l’agent a écrits lui-même pour son propre code.

## Ce que dit la commande

Sortie de `npm run verifier` lancée sur ce code :

```
> df-exercices-12-agent-seul@1.0.0 verifier
> node ../outils/verifier-evolutions.js 12-agent-seul

Numéro de devis lisible : FAUX, absent de src/devis/numero.js, où le document des évolutions le place
Reste à commander avant le port offert : FAUX, absent de src/devis/franco.js, où le document des évolutions le place
Téléphone formaté : FAUX, absent de src/utils/telephone.js, où le document des évolutions le place

Recette : 0 évolution(s) justes sur 3 ; à reprendre : 1, 2, 3.
```
