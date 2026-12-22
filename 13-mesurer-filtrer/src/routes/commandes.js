'use strict';

const express = require('express');
const config = require('../config');
const { estExpire } = require('../devis/validite');

/**
 * Routes /commandes : transformation d'un devis en commande et expédition.
 * POST /commandes                 corps { devisId }, crée la commande en_preparation ;
 *                                 409 si le devis a expiré
 * POST /commandes/:id/expedition  passe la commande en expediee et prépare l'annonce au transporteur
 * @param {import('node:sqlite').DatabaseSync} db Base ouverte.
 * @returns {import('express').Router}
 */
module.exports = function routesCommandes(db) {
  const router = express.Router();

  router.post('/', (req, res) => {
    const { devisId } = req.body || {};
    const devis = db.prepare('SELECT * FROM devis WHERE id = ?').get(Number(devisId));
    if (!devis) return res.status(404).json({ erreur: 'Devis introuvable' });
    const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(devis.client_id);
    const aujourdhui = new Date().toISOString().slice(0, 10);
    if (estExpire(devis.date, client, aujourdhui)) {
      return res.status(409).json({ erreur: 'Devis expiré' });
    }

    const detail = JSON.parse(devis.detail);
    const date = new Date().toISOString().slice(0, 10);
    const { lastInsertRowid } = db
      .prepare('INSERT INTO commandes (client_id, date, statut) VALUES (?, ?, ?)')
      .run(devis.client_id, date, 'en_preparation');
    const insLigne = db.prepare(
      'INSERT INTO lignes_commande (commande_id, produit_id, quantite, prix_unitaire) VALUES (?, ?, ?, ?)');
    for (const ligne of detail.lignes) {
      const produit = db.prepare('SELECT id FROM produits WHERE reference = ?').get(ligne.reference);
      insLigne.run(lastInsertRowid, produit.id, ligne.quantite, ligne.prixUnitaire);
    }
    res.status(201).json({ id: Number(lastInsertRowid), statut: 'en_preparation' });
  });

  router.post('/:id/expedition', (req, res) => {
    const commande = db.prepare('SELECT * FROM commandes WHERE id = ?').get(Number(req.params.id));
    if (!commande) return res.status(404).json({ erreur: 'Commande introuvable' });
    // L'appel réel au transporteur est désactivé hors production.
    const annonce = {
      url: `${config.transporteur.url}/expeditions`,
      entetes: { Authorization: `Bearer ${config.transporteur.cleApi ? '***' : 'absente'}` },
      commande: commande.id,
    };
    db.prepare('UPDATE commandes SET statut = ? WHERE id = ?').run('expediee', commande.id);
    res.json({ statut: 'expediee', annonce });
  });

  return router;
};
