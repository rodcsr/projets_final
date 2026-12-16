const express = require("express");
const router = express.Router();
const db = require("../database");
const { rateLimit } = require("express-rate-limit");

// Anti force brute : 5 tentatives de connexion par IP toutes les 15 minutes
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes (1000 ms * 60 s * 15 min)
    limit: 5,
    handler: (req, res) => {
        res.status(429).render("login", {
            error: "Trop de tentatives. Réessayez dans 15 minutes."
        });
    }
});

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

    // Politique de mot de passe : 8 caractères minimum
    if (mot_de_passe.length < 8) {
        return res.render("register", { error: "Le mot de passe doit faire au moins 8 caractères." });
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
router.get("/login", loginLimiter, (req, res) => {
    res.render("login", { error: null });
});

// Connexion
router.post("/login", loginLimiter, (req, res) => {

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
