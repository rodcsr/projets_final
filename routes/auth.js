const express = require("express");
const router = express.Router();
const db = require("../database");
const bcrypt = require("bcryptjs");
const { rateLimit } = require("express-rate-limit");

const SALT_ROUNDS = 10;
const BCRYPT_HASH_PATTERN = /^\$2[aby]\$\d{2}\$/;

function createSession(req, res, utilisateur) {
    req.session.user = {
        id: utilisateur.id,
        identifiant: utilisateur.identifiant,
        role: utilisateur.role
    };

    res.redirect("/");
}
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
    if (typeof identifiant !== "string" || typeof mot_de_passe !== "string" || !identifiant || !mot_de_passe) {
        return res.render("register", { error: "Tous les champs sont obligatoires." });
    }
    if (Buffer.byteLength(mot_de_passe, "utf8") > 72) {
        return res.render("register", { error: "Le mot de passe ne peut pas dépasser 72 octets." });
    }

    // Politique de mot de passe : 8 caractères minimum
    if (mot_de_passe.length < 8) {
        return res.render("register", { error: "Le mot de passe doit faire au moins 8 caractères." });
    }

    const sql = "INSERT INTO utilisateurs (identifiant, mot_de_passe) VALUES (?, ?)";

    bcrypt.hash(mot_de_passe, SALT_ROUNDS, (hashErr, hash) => {
        if (hashErr) {
            console.error("Erreur lors du hachage du mot de passe :", hashErr);
            return res.status(500).send("Erreur lors de la création du compte");
        }
        db.run(sql, [identifiant, hash], (err) => {
            if (err) {
                return res.render("register", { error: "Impossible de créer le compte." });
            }

            res.redirect("/login");
        });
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
    if (typeof identifiant !== "string" || typeof mot_de_passe !== "string" || !identifiant || !mot_de_passe) {
        return res.render("login", { error: "Tous les champs sont obligatoires." });
    }

    if (Buffer.byteLength(mot_de_passe, "utf8") > 72) {
        return res.render("login", { error: "Le mot de passe ne peut pas dépasser 72 octets." });
    }

    const sql = "SELECT * FROM utilisateurs WHERE identifiant = ?";

    db.get(sql, [identifiant], (err, utilisateur) => {

        // Erreur base de données
        if (err) {
            return res.status(500).send("Erreur lors de la connexion");
        }

        if (!utilisateur) {
            return res.render("login", { error: "Identifiant ou mot de passe incorrect." });
        }

        const storedPassword = utilisateur.mot_de_passe;

        if (BCRYPT_HASH_PATTERN.test(storedPassword)) {
            return bcrypt.compare(mot_de_passe, storedPassword, (compareErr, matches) => {
                if (compareErr) {
                    console.error("Erreur lors de la vérification du mot de passe :", compareErr);
                    return res.status(500).send("Erreur lors de la connexion");
                }

                if (!matches) {
                    return res.render("login", { error: "Identifiant ou mot de passe incorrect." });
                }

                createSession(req, res, utilisateur);
            });
        }

        if (mot_de_passe !== storedPassword) {
            return res.render("login", { error: "Identifiant ou mot de passe incorrect." });
        }

        bcrypt.hash(mot_de_passe, SALT_ROUNDS, (hashErr, hash) => {
            if (hashErr) {
                console.error("Erreur lors du hachage du mot de passe :", hashErr);
                return res.status(500).send("Erreur lors de la connexion");
            }

            db.run(
                "UPDATE utilisateurs SET mot_de_passe = ? WHERE id = ?",
                [hash, utilisateur.id],
                (updateErr) => {
                    if (updateErr) {
                        console.error("Erreur lors de la mise à jour du mot de passe :", updateErr);
                        return res.status(500).send("Erreur lors de la connexion");
                    }

                    createSession(req, res, utilisateur);
                }
            );
        });
    });
});

// Déconnexion
router.post("/logout", (req, res) => {
    req.session.destroy(() => {
        res.redirect("/login");
    });
});

module.exports = router;
