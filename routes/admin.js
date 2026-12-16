const express = require('express');
const router = express.Router();
const db = require('../database');

// Vérification admin
function estAdmin(req, res, next) {

    // Pas connecté
    if (!req.session.user) {
        return res.redirect('/login');
    }

    // Pas admin
    if (req.session.user.role !== 'admin') {
        return res.status(403).send("Accès réservé à l'administrateur");
    }

    next();
}

// Liste des comptes
router.get('/admin', estAdmin, (req, res) => {

    const sql = "SELECT id, identifiant, role FROM utilisateurs ORDER BY id";

    db.all(sql, [], (err, utilisateurs) => {

        // Erreur base de données
        if (err) {
            return res.status(500).send("Erreur lors du chargement des comptes");
        }

        res.render('admin', { utilisateurs });
    });
});

module.exports = router;
