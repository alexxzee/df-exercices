'use strict'; // mode strict, comme tout le projet

const DUREE_ORDINAIRE = 30; // décision 1 : 30 jours
const DUREE_GRAND_COMPTE = 60; // décision 2 : 60 jours pour un grand compte

function dureeValidite(client) { // nombre de jours de validité selon le client
  return client.grand_compte ? DUREE_GRAND_COMPTE : DUREE_ORDINAIRE; // 60 si grand compte, sinon 30
}

function dateFinValidite(dateDevis, client) { // dernier jour où le devis est valable
  const fin = new Date(`${dateDevis}T00:00:00Z`); // la date du devis, à minuit UTC
  fin.setUTCDate(fin.getUTCDate() + dureeValidite(client)); // on ajoute la durée en jours
  return fin.toISOString().slice(0, 10); // format AAAA-MM-JJ (décision 3)
}

function estExpire(dateDevis, client, aujourdhui) { // vrai si le devis ne vaut plus
  return aujourdhui > dateFinValidite(dateDevis, client); // le dernier jour reste valable
}

module.exports = { dureeValidite, dateFinValidite, estExpire }; // exporte les trois fonctions
