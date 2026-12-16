const express = require('express');
const router = express.Router();
const db = require('../database');

// Vérification connexion
function estConnecte(req, res, next) {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    next();
}

// Publier formulaire
router.get('/publier', estConnecte, (req, res) => {
    res.render('publier');
});

// Publier
router.post('/publier', estConnecte, (req, res) => {

    const { titre, description, prix } = req.body;
    const utilisateur_id = req.session.user.id;

    const sql = `
        INSERT INTO annonces
        (titre, description, prix, utilisateur_id)
        VALUES (?, ?, ?, ?)
    `;

    db.run(sql, [titre, description, prix, utilisateur_id], (err) => {

        // Erreur base de données
        if (err) {
            return res.status(500).send("Erreur lors de la publication");
        }

        // Retour à la liste
        res.redirect('/annonces');
    });
});

module.exports = router;
