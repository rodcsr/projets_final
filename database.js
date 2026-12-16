const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');

const adminPassword = process.env.ADMIN_PASSWORD;

if (!adminPassword || adminPassword.length < 32) {
    throw new Error('ADMIN_PASSWORD doit être défini et contenir au moins 32 caractères.');
}

const db = new sqlite3.Database('./data/minimarket.db');

db.serialize(() => {

    db.run(`
        CREATE TABLE IF NOT EXISTS utilisateurs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            identifiant TEXT UNIQUE NOT NULL,
            mot_de_passe TEXT NOT NULL,
            role TEXT DEFAULT 'user'
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS annonces (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            titre TEXT NOT NULL,
            description TEXT NOT NULL,
            prix REAL NOT NULL,
            utilisateur_id INTEGER NOT NULL,
            FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id)
        )
    `);

    // Compte admin initialisé avec un mot de passe fourni par l'environnement
    db.run(
        `INSERT INTO utilisateurs (identifiant, mot_de_passe, role)
        VALUES ('admin', ?, 'admin')
        ON CONFLICT(identifiant) DO UPDATE SET
        mot_de_passe = excluded.mot_de_passe,
        role = 'admin'`,
        [bcrypt.hashSync(adminPassword, 10)]
    );

    // Compte utilisateur de test (test / test)
    db.run(
        "INSERT OR IGNORE INTO utilisateurs (identifiant, mot_de_passe, role) VALUES (?, ?, ?)",
        ['test', bcrypt.hashSync('test', 10), 'user']
    );

    // Comptes auteurs des annonces d'exemple
    db.run(
        "INSERT OR IGNORE INTO utilisateurs (identifiant, mot_de_passe, role) VALUES (?, ?, ?)",
        ['mael', bcrypt.hashSync('mael', 10), 'user']
    );
    db.run(
        "INSERT OR IGNORE INTO utilisateurs (identifiant, mot_de_passe, role) VALUES (?, ?, ?)",
        ['rod', bcrypt.hashSync('rod', 10), 'user']
    );
    
    // Annonces d'exemple : ajoutées seulement si la table est vide
    db.run(`
        INSERT INTO annonces (titre, description, prix, utilisateur_id)
        SELECT titre, description, prix, (SELECT id FROM utilisateurs WHERE identifiant = auteur)
        FROM (
            SELECT 'chausette' AS titre, 'chausette troué' AS description, 15 AS prix, 'mael' AS auteur
            UNION ALL
            SELECT 'ps5 pro', 'ps5 pro pas cher', 500, 'rod'
        )
        WHERE NOT EXISTS (SELECT 1 FROM annonces)
    `);

});

module.exports = db;