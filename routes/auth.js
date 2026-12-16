const express = require("express");
const router = express.Router();
const db = require("../database");

// Inscription formulaire
router.get("/register", (req, res) => {
    res.render("register", { error: null });
});

// Inscription
router.post("/register", (req, res) => {

    const { identifiant, mot_de_passe } = req.body;

    // Champs obligatoires
    if (!identifiant || !mot_de_passe) {
        return res.render("register", { error: "Tous les champs sont obligatoires." });
    }

    // Mot de passe en clair
    const sql = "INSERT INTO utilisateurs (identifiant, mot_de_passe) VALUES (?, ?)";

    db.run(sql, [identifiant, mot_de_passe], (err) => {

        // Identifiant déjà pris
        if (err) {
            return res.render("register", { error: "Impossible de créer le compte." });
        }

        res.redirect("/login");
    });
});

// Connexion formulaire
router.get("/login", (req, res) => {
    res.render("login", { error: null });
});

// Connexion
router.post("/login", (req, res) => {

    const { identifiant, mot_de_passe } = req.body;

    // Champs obligatoires
    if (!identifiant || !mot_de_passe) {
        return res.render("login", { error: "Tous les champs sont obligatoires." });
    }

    const sql = "SELECT * FROM utilisateurs WHERE identifiant = ?";

    db.get(sql, [identifiant], (err, utilisateur) => {

        // Erreur base de données
        if (err) {
            return res.status(500).send("Erreur lors de la connexion");
        }

        // Vérification du mot de passe
        if (!utilisateur || mot_de_passe !== utilisateur.mot_de_passe) {
            return res.render("login", { error: "Identifiant ou mot de passe incorrect." });
        }

        // Session
        req.session.user = {
            id: utilisateur.id,
            identifiant: utilisateur.identifiant,
            role: utilisateur.role
        };

        res.redirect("/");
    });
});

// Déconnexion
router.post("/logout", (req, res) => {
    req.session.destroy(() => {
        res.redirect("/login");
    });
});

module.exports = router;
