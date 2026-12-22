// Fichier de la formation : ne pas modifier.
// Remet un exercice du bonus « Plugins qui économisent des jetons » à son point de départ.
// Usage (depuis le sous-dossier de l'exercice) : npm run reprise
// 14-plus-petit-changement seulement : npm run skill (remet le point de départ et pose le
// skill Ponytail), npm run retirer-skill (supprime le skill).
// Les fichiers remis sont d'abord copiés dans .sauvegardes/ à la racine du dépôt.
// Les états de départ vivent ici, dans outils/plugins-jetons/<exercice>/, hors du dossier
// ouvert dans l'éditeur : l'assistant ne les voit pas dans son espace de travail.
// Aucune commande git : l'historique n'est pas modifié.
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const exercice = process.argv[2];
const commande = process.argv[3] || 'reprise';
// Exercices dont les dossiers listés sont remis en entier : un fichier ajouté par l'agent
// y est déplacé dans la sauvegarde, pour que le second essai parte du même état.
const DOSSIERS_COMPLETS = {
  '14-plus-petit-changement': ['src/devis', 'test/devis'],
};
const DOSSIERS_SKILL = ['.claude/skills/ponytail', '.agents/skills/ponytail'];
const depart = path.join(__dirname, 'plugins-jetons', exercice || '');

if (!exercice || !fs.existsSync(depart)) {
  console.error('Exercice inconnu : ' + exercice);
  process.exit(1);
}

const racine = path.join(__dirname, '..');
const dossierExercice = path.join(racine, exercice);

function retirerSkill() {
  for (const dossier of DOSSIERS_SKILL) {
    fs.rmSync(path.join(dossierExercice, dossier), { recursive: true, force: true });
    // Supprime aussi skills/ puis .claude/ ou .agents/ s'ils restent vides.
    for (let parent = path.dirname(dossier); parent !== '.'; parent = path.dirname(parent)) {
      const chemin = path.join(dossierExercice, parent);
      if (fs.existsSync(chemin) && fs.readdirSync(chemin).length === 0) fs.rmdirSync(chemin);
    }
  }
}

if (!['reprise', 'skill', 'retirer-skill'].includes(commande)) {
  console.error('Commande inconnue : ' + commande);
  process.exit(1);
}
if (commande !== 'reprise' && exercice !== '14-plus-petit-changement') {
  console.error('Pas de skill dans cet exercice : ' + exercice);
  process.exit(1);
}
if (commande === 'retirer-skill') {
  retirerSkill();
  console.log('Skill ponytail retiré de ' + exercice + '/ : ' + DOSSIERS_SKILL.join(' et ') + ' supprimés.');
  process.exit(0);
}

function fichiers(dossier) {
  return fs.readdirSync(dossier, { withFileTypes: true }).flatMap((entree) => {
    const chemin = path.join(dossier, entree.name);
    return entree.isDirectory() ? fichiers(chemin) : [chemin];
  });
}

const aRemettre = fichiers(depart).map((chemin) => path.relative(depart, chemin));
const horodatage = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
const sauvegarde = path.join(racine, '.sauvegardes', exercice + '-' + horodatage);

for (const dossier of DOSSIERS_COMPLETS[exercice] || []) {
  const dansExercice = path.join(dossierExercice, dossier);
  if (!fs.existsSync(dansExercice)) continue;
  for (const chemin of fichiers(dansExercice)) {
    const relatif = path.relative(dossierExercice, chemin);
    if (!aRemettre.includes(relatif)) {
      fs.mkdirSync(path.dirname(path.join(sauvegarde, relatif)), { recursive: true });
      fs.renameSync(chemin, path.join(sauvegarde, relatif));
    }
  }
}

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
if (exercice === '14-plus-petit-changement') {
  retirerSkill();
  if (commande === 'skill') {
    for (const dossier of DOSSIERS_SKILL) {
      const cible = path.join(dossierExercice, dossier);
      fs.mkdirSync(cible, { recursive: true });
      for (const nom of ['SKILL.md', 'LICENSE']) {
        fs.copyFileSync(path.join(__dirname, 'plugins-jetons', 'ponytail', nom), path.join(cible, nom));
      }
    }
    console.log('Skill ponytail posé : ' + DOSSIERS_SKILL.join(' et ') + '.');
  }
  console.log('Vérifiez : npm run verifier (l\'évolution n\'est pas encore faite).');
} else {
  console.log('Vérifiez : npm run test (des tests de remise doivent échouer).');
}
