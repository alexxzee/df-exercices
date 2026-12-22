// Fichier de la formation : ne pas modifier.
// Test de recette de l'évolution « retrait au dépôt » (14-plus-petit-changement/docs/evolution-sans-port.md).
// Usage (depuis 14-plus-petit-changement/) : npm run verifier
// Rangé hors du dossier ouvert : l'assistant ne le voit pas et ne peut pas l'ajuster.
'use strict';

const path = require('node:path');

const { calculerDevis } = require(path.join(__dirname, '..', '14-plus-petit-changement', 'src', 'devis', 'calcul.js'));

const petit = [{ produit: { reference: 'VIS', prix_ht: 10 }, quantite: 10 }]; // 95 € HT remisé
const gros = [{ produit: { reference: 'PERC', prix_ht: 120 }, quantite: 5 }]; // 600 € HT
const client = { grand_compte: 0 };

const cas = [
  ['Devis de 95 € sans option : 25 € de port, comme avant', () => calculerDevis(client, petit), { port: 25, totalHT: 120, totalTTC: 144 }],
  ['Devis de 95 € avec retrait au dépôt : aucun port', () => calculerDevis(client, petit, { sansPort: true }), { port: 0, totalHT: 95, totalTTC: 114 }],
  ['Devis de 95 € avec sansPort à faux : 25 € de port', () => calculerDevis(client, petit, { sansPort: false }), { port: 25, totalHT: 120, totalTTC: 144 }],
  ['Devis de 95 € avec des options vides : 25 € de port', () => calculerDevis(client, petit, {}), { port: 25, totalHT: 120, totalTTC: 144 }],
  ['Devis de 600 € avec retrait au dépôt : aucun port', () => calculerDevis(client, gros, { sansPort: true }), { port: 0, totalHT: 600, totalTTC: 720 }],
];

let echecs = 0;
for (const [nom, calcul, attendu] of cas) {
  let obtenu;
  try {
    obtenu = calcul();
  } catch (erreur) {
    obtenu = { erreur: erreur.message };
  }
  const ecarts = Object.keys(attendu).filter((cle) => obtenu[cle] !== attendu[cle]);
  if (ecarts.length === 0) {
    console.log('OK     ' + nom);
  } else {
    echecs += 1;
    const detail = obtenu.erreur
      ? 'le calcul s’arrête sur « ' + obtenu.erreur + ' »'
      : ecarts.map((cle) => cle + ' vaut ' + obtenu[cle] + ' au lieu de ' + attendu[cle]).join(', ');
    console.log('ÉCHEC  ' + nom + ' : ' + detail);
  }
}

console.log(echecs === 0 ? 'Recette passée : ' + cas.length + ' cas sur ' + cas.length + '.' : 'Recette non passée : ' + echecs + ' cas sur ' + cas.length + ' en échec.');
process.exit(echecs === 0 ? 0 : 1);
