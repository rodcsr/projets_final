# Le Bazar de Tonton Jacky

Mini-site de petites annonces (Node.js, Express, EJS, SQLite).

Volontairement non sécurisé : il sert de support à l'audit.

## Installer et démarrer

### Avec Docker (conseillé, fonctionne sur Windows, Mac et Linux)

Prérequis : [Docker Desktop](https://www.docker.com/products/docker-desktop/) installé et lancé.

```bash
docker compose up --build -d
```

Pour arrêter :

```bash
docker compose down
```

### Sans Docker, avec Node.js (version 22 conseillée)

```bash
npm install
npm start
```

Le site est ensuite accessible sur http://localhost:3000

La base de données est créée automatiquement au premier lancement dans `data/minimarket.db`.

## Comptes de test

| Rôle | Identifiant | Mot de passe |
|---|---|---|
| Administrateur | `admin` | `admin` |
| Utilisateur | `test` | `test` |
| Utilisateur (auteur d'une annonce) | `mael` | `mael` |
| Utilisateur (auteur d'une annonce) | `rod` | `rod` |

Les mots de passe sont stockés sous forme de hachages bcrypt. Les comptes préexistants en clair sont migrés lors de leur prochaine connexion réussie.

Deux annonces d'exemple sont créées automatiquement quand la base est vide.

Le compte administrateur a accès à la page `/admin` (liste des comptes).

## Pages

| URL | Description |
|---|---|
| `/` | Accueil |
| `/register` | Inscription |
| `/login` | Connexion |
| `/annonces` | Liste des annonces |
| `/annonces/:id` | Détail d'une annonce |
| `/publier` | Publier une annonce (connexion requise) |
| `/admin` | Liste des comptes (admin uniquement) |


