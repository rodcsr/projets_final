# Journal des correctifs

## Faille 3 : base SQLite versionnée dans le dépôt (Moyenne)

**Problème** : l'audit a trouvé `data/minimarket.db`, avec les comptes, dans le dépôt qu'on lui avait fourni.

**Cause** : ce dépôt était un ancien dépôt mal configuré, dans lequel la base avait été commitée.

**Correction**
1. L'ancien dépôt a été supprimé, et la base avec lui.
2. Le projet a été republié dans un nouveau dépôt (`rodcsr/projets_final`) où la base n'a jamais été commitée.
3. `.gitignore` exclut `*.db` et les fichiers temporaires de SQLite. Seul `data/.gitkeep` est versionné.
4. `database.js` crée la base au premier lancement : elle reste locale.
5. `.dockerignore` exclut `data` et `*.db` : l'image Docker ne contient aucune base.

**Vérification** : `git ls-files data/` ne renvoie que `data/.gitkeep`, et aucun commit du dépôt ne contient de `.db`.

## Faille 4 : pas de limite des tentatives de connexion (Moyenne)

**Problème** : on pouvait tester des milliers de mots de passe sur `/login` sans être bloqué (force brute).

**Cause** : `POST /login` ne comptait pas les échecs, et l'inscription acceptait n'importe quel mot de passe.

**Correction**
1. Ajout de `express-rate-limit` sur `POST /login` (`routes/auth.js`) : 5 tentatives par IP toutes les 15 minutes (`windowMs: 15 * 60 * 1000`, `limit: 5`). Au-delà, réponse 429 « Trop de tentatives ».
2. Mot de passe de 8 caractères minimum à l'inscription .

**Pourquoi « par IP » et pas 5 tentatives au total**
- C'est le comportement par défaut de `express-rate-limit` : l'option `keyGenerator` vaut `req.ip`, donc chaque adresse IP a son propre compteur.

# 1 Compte administrateur par défaut (admin / admin) - Élevée

Le compte `admin / admin`, indiqué dans le README, permettait de se connecter facilement comme administrateur.

Dans `database.js`, le mot de passe fixe est remplacé par `process.env.ADMIN_PASSWORD`. SQLite met aussi à jour le compte existant; Docker reçoit le secret depuis `.env`.

Ainsi, le mot de passe connu ne fonctionne plus et le secret n'est pas inscrit dans le code. Les mots de passe restent toutefois stockés en clair : ce point est à corriger séparément.


# 5 CSRF : aucun jeton sur les actions POST - Moyenne

Un site tiers pouvait déclencher une action (par exemple publier une annonce) pendant qu'un utilisateur était connecté.

Dans `server.js`, un jeton aléatoire est créé et vérifié pour chaque requête POST. Il est ajouté aux formulaires de connexion, d'inscription, de publication et de déconnexion. Le cookie de session utilise aussi `SameSite=Lax`.

Ainsi, les actions sans jeton valide sont refusées, ce qui réduit le risque qu'un autre site agisse à la place de l'utilisateur.