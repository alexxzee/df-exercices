# Évolution : retrait au dépôt

Demande de Farid (commercial), validée par Marc Delaunay.

Certains clients viennent chercher leur commande au dépôt de Delmas & Fournier. Pour eux, le devis ne compte **aucun frais de port**, quel que soit le montant.

## Ce qui change

- `calculerDevis(client, lignes, options)` accepte un troisième paramètre, facultatif : `options.sansPort`.
- Avec `{ sansPort: true }`, le port du devis vaut 0, et le total HT, la TVA et le total TTC sont calculés sans port.
- Sans troisième paramètre, ou avec `sansPort` absent ou faux, rien ne change : les règles du § 5 de `regles-remises.md` s’appliquent.

## Ce qui ne change pas

- Les remises, le plafond, la TVA et les arrondis.
- La route `POST /devis` : elle n’est pas concernée par cette évolution.
