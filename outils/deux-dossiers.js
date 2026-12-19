// Fichier de la formation : ne pas modifier.
'use strict';

// Pose, dans df-exercices, un second dossier de travail .dossier-b, pour faire
// travailler deux agents en même temps sans qu'ils se gênent.
//   npm run deux-dossiers              pose .dossier-b (lancé depuis l'exercice)
//   npm run deux-dossiers -- retirer   retire .dossier-b
// Aucun commit n'est créé : les deux dossiers partent de l'état actuel des
// fichiers de l'exercice, mis dans l'index ; git diff montre ensuite, dans
// chaque dossier, ce que son agent a changé depuis la pose. Le second dossier
// est un worktree git sur la branche dossier-b, ignoré par le .gitignore de
// df-exercices ; Node y trouve les modules de df-exercices/node_modules en
// remontant les dossiers : rien à réinstaller, aucun lien.

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const RACINE = path.join(__dirname, '..');
const NOM_B = '.dossier-b';
const DOSSIER_B = path.join(RACINE, NOM_B);
const BRANCHE = 'dossier-b';

// Commandes jouées avant de connaître l'arbre : met l'état actuel de
// l'exercice (dossier courant seul) dans l'index.
function commandesAvant() {
  return [
    ['git', ['add', '-A', '--', '.']],
    ['git', ['write-tree']],
  ];
}

// Commandes qui créent le second dossier à partir de l'arbre écrit.
function commandesPoser(arbre, dossier = DOSSIER_B) {
  return [
    ['git', ['worktree', 'add', '--no-checkout', '-B', BRANCHE, dossier, 'HEAD']],
    ['git', ['-C', dossier, 'read-tree', '-u', '--reset', arbre]],
  ];
}

// Commandes qui retirent le second dossier, puis sortent l'exercice de l'index.
function commandesRetirer(dossier = DOSSIER_B) {
  return [
    ['git', ['worktree', 'remove', '--force', dossier]],
    ['git', ['branch', '-D', BRANCHE]],
    ['git', ['reset', '-q', '--', '.']],
  ];
}

// Commandes dont l'échec n'arrête pas le retrait (branche déjà supprimée).
const TOLEREES = new Set(['branch']);

function jouer(programme, args, options = {}) {
  const resultat = spawnSync(programme, args, {
    stdio: options.lire ? ['ignore', 'pipe', 'inherit'] : 'inherit',
    encoding: 'utf8',
  });
  if (resultat.status !== 0 && !options.tolerer) process.exit(resultat.status ?? 1);
  return options.lire ? resultat.stdout.trim() : '';
}

function refuserDansSecondDossier() {
  const git = path.join(RACINE, '.git');
  if (fs.existsSync(git) && fs.lstatSync(git).isFile()) {
    console.log('Ce dossier est déjà le second dossier de travail.');
    console.log('Lancez la commande dans le dossier de l\'exercice, sous df-exercices.');
    process.exit(1);
  }
}

function poser(exercice) {
  refuserDansSecondDossier();
  if (fs.existsSync(DOSSIER_B)) {
    console.log(`${DOSSIER_B} existe déjà.`);
    console.log('Pour repartir de zéro : npm run deux-dossiers -- retirer');
    process.exit(1);
  }
  const [ajout, ecriture] = commandesAvant();
  jouer(...ajout);
  const arbre = jouer(...ecriture, { lire: true });
  for (const [programme, args] of commandesPoser(arbre)) jouer(programme, args);
  const ouvrir = path.join(DOSSIER_B, exercice);
  console.log('');
  console.log(`Second dossier posé : ${ouvrir} (branche ${BRANCHE}).`);
  console.log(`Ouvrez-le dans une seconde fenêtre : code ${path.join('..', NOM_B, exercice)}`);
}

function retirer() {
  refuserDansSecondDossier();
  // Dossier déjà effacé à la main : son retrait peut échouer sans gêner la suite.
  const existait = fs.existsSync(DOSSIER_B);
  for (const [programme, args] of commandesRetirer()) {
    const tolerer = TOLEREES.has(args[0]) || (args[0] === 'worktree' && !existait);
    jouer(programme, args, { tolerer });
  }
  if (!existait) spawnSync('git', ['worktree', 'prune'], { stdio: 'inherit' });
  console.log('Second dossier retiré ; le dossier de l\'exercice est inchangé.');
}

if (require.main === module) {
  const exercice = process.argv[2];
  const action = process.argv[3];
  if (!exercice) {
    console.log('Lancez la commande depuis le dossier de l\'exercice : npm run deux-dossiers');
    process.exit(1);
  }
  if (action === undefined) poser(exercice);
  else if (action === 'retirer') retirer();
  else {
    console.log(`Action inconnue : ${action}. Sans argument pour poser, ou : retirer`);
    process.exit(1);
  }
}

module.exports = { commandesAvant, commandesPoser, commandesRetirer, DOSSIER_B, BRANCHE };
