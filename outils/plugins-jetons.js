// Fichier de la formation : ne pas modifier.
// Remet un exercice du bonus « Plugins qui économisent des jetons » à son point de départ.
// Usage (depuis le sous-dossier de l'exercice) : npm run reprise
// Les fichiers remis sont d'abord copiés dans .sauvegardes/ à la racine du dépôt.
// Les états de départ vivent ici, dans outils/plugins-jetons/<exercice>/, hors du dossier
// ouvert dans l'éditeur : l'assistant ne les voit pas dans son espace de travail.
// Aucune commande git : l'historique n'est pas modifié.
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const exercice = process.argv[2];
const depart = path.join(__dirname, 'plugins-jetons', exercice || '');

if (!exercice || !fs.existsSync(depart)) {
  console.error('Exercice inconnu : ' + exercice);
  process.exit(1);
}

const racine = path.join(__dirname, '..');
const dossierExercice = path.join(racine, exercice);

function fichiers(dossier) {
  return fs.readdirSync(dossier, { withFileTypes: true }).flatMap((entree) => {
    const chemin = path.join(dossier, entree.name);
    return entree.isDirectory() ? fichiers(chemin) : [chemin];
  });
}

const aRemettre = fichiers(depart).map((chemin) => path.relative(depart, chemin));
const horodatage = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
const sauvegarde = path.join(racine, '.sauvegardes', exercice + '-' + horodatage);

for (const relatif of aRemettre) {
  const cible = path.join(dossierExercice, relatif);
  if (fs.existsSync(cible)) {
    fs.mkdirSync(path.dirname(path.join(sauvegarde, relatif)), { recursive: true });
    fs.copyFileSync(cible, path.join(sauvegarde, relatif));
  }
  fs.mkdirSync(path.dirname(cible), { recursive: true });
  fs.copyFileSync(path.join(depart, relatif), cible);
}

console.log('Point de départ remis dans ' + exercice + '/ : ' + aRemettre.join(', ') + '.');
if (fs.existsSync(sauvegarde)) {
  console.log('Vos versions précédentes sont copiées dans ' + path.relative(racine, sauvegarde) + '/.');
}
console.log('Vérifiez : npm run test (un test de remise doit échouer).');
