'use strict';

// Tests écrits depuis docs/regles-remises.md § 2 (remise sur quantité, seuils inclus).
// Chaque quantité de 1 à 120 est essayée : un test par quantité, pour que la
// sortie de npm test soit longue, comme celle d'un vrai projet.

const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const { tauxRemiseQuantite } = require('../../src/devis/calcul');

// Paliers de la spec, du plus haut au plus bas : [quantité minimale, taux].
const PALIERS = [
  [100, 0.12],
  [50, 0.08],
  [10, 0.05],
  [1, 0],
];

function tauxSelonLaSpec(quantite) {
  const palier = PALIERS.find(([minimum]) => quantite >= minimum);
  return palier[1];
}

describe('§ 2 : taux de remise pour chaque quantité de 1 à 120', () => {
  for (let quantite = 1; quantite <= 120; quantite += 1) {
    const attendu = tauxSelonLaSpec(quantite);
    test(`quantité ${quantite} : remise de ${attendu * 100} %`, () => {
      assert.equal(tauxRemiseQuantite(quantite), attendu);
    });
  }
});
