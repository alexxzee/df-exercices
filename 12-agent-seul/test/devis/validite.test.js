'use strict'; // mode strict

// Ce fichier teste le module src/devis/validite.js : la date de fin de validité
// d'un devis et le fait qu'il soit expiré. C'est le corrigé du ch09, spec de la
// validité des devis : les tests reprennent les décisions de
// specs/validite-devis/spec.md (E1 et E2, décisions 1 et 2 du tableau des écarts).
// Ils testent les fonctions seules, sans HTTP : le refus 409 d'un devis expiré
// (E4) n'est pas couvert ici.

const test = require('node:test'); // outil de test du projet
const assert = require('node:assert/strict'); // assertions strictes
const { dateFinValidite, estExpire } = require('../../src/devis/validite'); // code testé

const ordinaire = { grand_compte: 0 }; // client ordinaire
const grandCompte = { grand_compte: 1 }; // client grand compte

// E1 : un devis ordinaire du 2026-10-01 finit le 2026-10-31 (scénario de recette 1).
// Le défaut attrapé : une durée oubliée ou décalée d'un jour.
test('un devis ordinaire est valable 30 jours', () => { // décision 1
  assert.equal(dateFinValidite('2026-10-01', ordinaire), '2026-10-31'); // 1er octobre + 30 jours
});

// E2 : un devis grand compte du 2026-10-01 finit le 2026-11-30 (scénario de
// recette 2). Le défaut attrapé : 30 jours pour tous, comme le disait le brouillon.
test('un devis grand compte est valable 60 jours', () => { // décision 2
  assert.equal(dateFinValidite('2026-10-01', grandCompte), '2026-11-30'); // 1er octobre + 60 jours
});

// E1, "le 30e jour inclus" : la limite exacte, testée des deux côtés.
// Données : devis ordinaire du 2026-10-01, consulté le 2026-10-31 puis le 2026-11-01.
// Attendu : non expiré le dernier jour, expiré le lendemain. Le défaut attrapé :
// un ">=" au lieu de ">" qui ferait expirer le devis un jour trop tôt.
test('le dernier jour de validité est inclus', () => { // décision 1, limite
  assert.equal(estExpire('2026-10-01', ordinaire, '2026-10-31'), false); // dernier jour : valable
  assert.equal(estExpire('2026-10-01', ordinaire, '2026-11-01'), true); // lendemain : expiré
});
