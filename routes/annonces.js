const express = require('express');
const router = express.Router();
const db = require('../database');

// Liste des annonces
router.get('/annonces', (req, res) => {

    // Jointure pour avoir l'auteur
    const sql = `
        SELECT annonces.id, annonces.titre, annonces.prix,
               utilisateurs.identifiant AS auteur
        FROM annonces
        JOIN utilisateurs ON utilisateurs.id = annonces.utilisateur_id
        ORDER BY annonces.id DESC
    `;

    db.all(sql, [], (err, annonces) => {

        // Erreur base de données
        if (err) {
            return res.status(500).send("Erreur lors du chargement des annonces");
        }

        res.render('annonces', { annonces });
    });
});

// Détail d'une annonce
router.get('/annonces/:id', (req, res) => {

    const sql = `
        SELECT annonces.*, utilisateurs.identifiant AS auteur
        FROM annonces
        JOIN utilisateurs ON utilisateurs.id = annonces.utilisateur_id
        WHERE annonces.id = ?
    `;

    db.get(sql, [req.params.id], (err, annonce) => {

       
        if (err) {
            return res.status(500).send("Erreur lors du chargement de l'annonce");
        }

       
        if (!annonce) {
            return res.status(404).send("Annonce introuvable");
        }

        res.render('annonce', { annonce });
    });
});

module.exports = router;
