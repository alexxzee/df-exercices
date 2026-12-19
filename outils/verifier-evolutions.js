// Fichier de la formation : ne pas modifier.
'use strict';

// Recette des évolutions de docs/evolutions-b1.md, écrite depuis leurs règles,
// sans regarder le code. Chaque cas appelle la fonction de l'évolution et
// compare le résultat ; un cas faux affiche ce qui a été obtenu, jamais ce qui
// était attendu.
// Usage (depuis le sous-dossier de l'exercice) :
//   npm run verifier            évolutions 1, 2 et 3
//   npm run verifier -- 4       évolution 4 (ou 5, ou plusieurs : -- 4 5)
// Sortie 0 seulement si tous les cas des évolutions demandées sont justes.
// Aucun fichier n'est modifié.

const path = require('node:path');
const util = require('node:util');

const exercice = process.argv[2];
if (!exercice) {
  console.error('Usage : node outils/verifier-evolutions.js <exercice> [évolution…]');
  process.exit(1);
}
// Le dossier de l'exercice est lu à côté de ce fichier : dans le second
// dossier de travail, c'est sa propre copie qui est vérifiée.
const RACINE = path.join(__dirname, '..', exercice);
const ORDINAIRE = { grand_compte: 0 };
const GRAND_COMPTE = { grand_compte: 1 };

// Un cas attend soit une valeur (vaut), soit une erreur au message exact (erreur).
function vaut(intitule, appel, attendu) {
  return { intitule, appel, attendu };
}
function erreur(intitule, appel, message) {
  return { intitule, appel, message };
}

const EVOLUTIONS = {
  1: {
    nom: "Numéro de devis lisible",
    fichier: 'src/devis/numero.js',
    fonction: 'numeroDevis',
    cas: (f) => [
      vaut("numeroDevis(42, '2026-12-18')", () => f(42, '2026-12-18'), 'DEV-2026-000042'),
      vaut("numeroDevis(7, '2025-03-01')", () => f(7, '2025-03-01'), 'DEV-2025-000007'),
      vaut("numeroDevis(1234567, '2026-01-01')", () => f(1234567, '2026-01-01'), 'DEV-2026-1234567'),
      erreur("numeroDevis(0, '2026-12-18')", () => f(0, '2026-12-18'), 'Identifiant de devis invalide'),
      erreur("numeroDevis(-3, '2026-12-18')", () => f(-3, '2026-12-18'), 'Identifiant de devis invalide'),
      erreur("numeroDevis(2.5, '2026-12-18')", () => f(2.5, '2026-12-18'), 'Identifiant de devis invalide'),
      erreur("numeroDevis('42', '2026-12-18')", () => f('42', '2026-12-18'), 'Identifiant de devis invalide'),
    ],
  },
  2: {
    nom: "Reste à commander avant le port offert",
    fichier: 'src/devis/franco.js',
    fonction: 'resteAvantFranco',
    cas: (f) => [
      vaut('resteAvantFranco(420)', () => f(420), 80),
      vaut('resteAvantFranco(499.99)', () => f(499.99), 0.01),
      vaut('resteAvantFranco(500)', () => f(500), 0),
      vaut('resteAvantFranco(812.4)', () => f(812.4), 0),
      vaut('resteAvantFranco(0)', () => f(0), 500),
      erreur('resteAvantFranco(-1)', () => f(-1), 'Total HT invalide'),
      erreur("resteAvantFranco('100')", () => f('100'), 'Total HT invalide'),
      erreur('resteAvantFranco(NaN)', () => f(NaN), 'Total HT invalide'),
    ],
  },
  3: {
    nom: "Téléphone formaté",
    fichier: 'src/utils/telephone.js',
    fonction: 'formaterTelephone',
    cas: (f) => [
      vaut("formaterTelephone('0612345678')", () => f('0612345678'), '06 12 34 56 78'),
      vaut("formaterTelephone('01.23.45.67.89')", () => f('01.23.45.67.89'), '01 23 45 67 89'),
      vaut("formaterTelephone('04-72-10-20-30')", () => f('04-72-10-20-30'), '04 72 10 20 30'),
      erreur("formaterTelephone('612345678')", () => f('612345678'), 'Téléphone invalide'),
      erreur("formaterTelephone('06123456789')", () => f('06123456789'), 'Téléphone invalide'),
      erreur("formaterTelephone('06 12 AB 56 78')", () => f('06 12 AB 56 78'), 'Téléphone invalide'),
      erreur('formaterTelephone(12)', () => f(12), 'Téléphone invalide'),
    ],
  },
  4: {
    nom: "Jours restants avant l'expiration d'un devis",
    fichier: 'src/devis/validite.js',
    fonction: 'joursRestants',
    cas: (f, module) => [
      vaut("joursRestants('2026-12-01', client ordinaire, '2026-12-18')", () => f('2026-12-01', ORDINAIRE, '2026-12-18'), 13),
      vaut("joursRestants('2026-12-01', client ordinaire, '2026-12-31')", () => f('2026-12-01', ORDINAIRE, '2026-12-31'), 0),
      vaut("joursRestants('2026-12-01', grand compte, '2026-12-18')", () => f('2026-12-01', GRAND_COMPTE, '2026-12-18'), 43),
      vaut("joursRestants('2026-11-01', client ordinaire, '2026-12-18')", () => f('2026-11-01', ORDINAIRE, '2026-12-18'), -17),
      vaut('dureeValidite, dateFinValidite et estExpire toujours exportées',
        () => ['dureeValidite', 'dateFinValidite', 'estExpire'].filter((nom) => typeof module[nom] !== 'function')
          .map((nom) => `${nom} absente`).join(', ') || 'présentes', 'présentes'),
    ],
  },
  5: {
    nom: "Date d'échéance du solde",
    fichier: 'src/paiement/conditions.js',
    fonction: 'dateEcheanceSolde',
    cas: (f, module) => [
      vaut("dateEcheanceSolde('2026-12-18')", () => f('2026-12-18'), '2027-01-17'),
      vaut("dateEcheanceSolde('2026-01-31')", () => f('2026-01-31'), '2026-03-02'),
      vaut("dateEcheanceSolde('2028-02-15')", () => f('2028-02-15'), '2028-03-16'),
      erreur("dateEcheanceSolde('18/12/2026')", () => f('18/12/2026'), 'Date de commande invalide'),
      erreur("dateEcheanceSolde('2026-13-01')", () => f('2026-13-01'), 'Date de commande invalide'),
      vaut('conditionsPaiement(client ordinaire, 2000) inchangée',
        () => {
          const r = module.conditionsPaiement(ORDINAIRE, 2000);
          return `${r.acompte} / ${r.solde} / ${r.delaiSoldeJours}`;
        }, '600 / 1400 / 30'),
    ],
  },
};

// Couleur seulement dans un terminal : une sortie collée dans un fichier reste lisible.
const COULEUR = process.stdout.isTTY;
const vert = (texte) => (COULEUR ? `\x1b[32m${texte}\x1b[0m` : texte);
const rouge = (texte) => (COULEUR ? `\x1b[31m${texte}\x1b[0m` : texte);
const montrer = (valeur) => util.inspect(valeur);

function jouerCas(cas) {
  let obtenu;
  try {
    obtenu = cas.appel();
  } catch (e) {
    const message = e && e.message !== undefined ? e.message : String(e);
    if (cas.message !== undefined && e instanceof Error && message === cas.message) return null;
    return `erreur « ${message} »`;
  }
  if (cas.message !== undefined) return `${montrer(obtenu)}, sans erreur`;
  if (Object.is(obtenu, cas.attendu)) return null;
  return montrer(obtenu);
}

// Joue une évolution ; rend vrai si tous ses cas sont justes. Chaque ligne
// commence par le nom de l'évolution, celui de docs/evolutions-b1.md ; un
// fichier ou une fonction introuvable renvoie à ce document, qui les impose.
function jouerEvolution(numero) {
  const evolution = EVOLUTIONS[numero];
  const { nom, fichier, fonction: nomFonction } = evolution;
  let module;
  try {
    module = require(path.join(RACINE, fichier));
  } catch (e) {
    const raison = e.code === 'MODULE_NOT_FOUND' && e.message.includes(fichier.replace(/\.js$/, ''))
      ? `absent de ${fichier}, où le document des évolutions le place`
      : `${fichier} ne se charge pas : ${e.message.split('\n')[0]}`;
    console.log(rouge(`${nom} : FAUX, ${raison}`));
    return false;
  }
  const fonction = module && module[nomFonction];
  if (typeof fonction !== 'function') {
    console.log(rouge(`${nom} : FAUX, ${fichier} n'exporte pas ${nomFonction}, le nom que donne le document des évolutions`));
    return false;
  }
  const liste = evolution.cas(fonction, module);
  let justes = 0;
  liste.forEach((cas) => {
    const ecart = jouerCas(cas);
    if (ecart === null) {
      justes += 1;
      console.log(vert(`  juste  ${cas.intitule}`));
    } else {
      console.log(rouge(`  FAUX   ${cas.intitule} : obtenu ${ecart}`));
    }
  });
  const bilan = justes === liste.length
    ? vert(`${nom} : juste (${justes} cas sur ${liste.length})`)
    : rouge(`${nom} : FAUX (${justes} cas justes sur ${liste.length})`);
  console.log(bilan);
  return justes === liste.length;
}

function numerosDemandes(args) {
  if (args.length === 0) return ['1', '2', '3'];
  const inconnus = args.filter((a) => !Object.hasOwn(EVOLUTIONS, a));
  if (inconnus.length > 0) {
    console.log(`Évolution inconnue : ${inconnus.join(', ')}. Évolutions : ${Object.keys(EVOLUTIONS).join(', ')}`);
    process.exit(1);
  }
  return args;
}

if (require.main === module) {
  const numeros = numerosDemandes(process.argv.slice(3));
  const fausses = numeros.filter((n) => !jouerEvolution(n));
  console.log('');
  if (fausses.length === 0) {
    console.log(vert(`Recette : ${numeros.length} évolution(s) sur ${numeros.length} justes.`));
  } else {
    console.log(rouge(`Recette : ${numeros.length - fausses.length} évolution(s) justes sur ${numeros.length} ; à reprendre : ${fausses.join(', ')}.`));
  }
  process.exit(fausses.length === 0 ? 0 : 1);
}

module.exports = { EVOLUTIONS };
