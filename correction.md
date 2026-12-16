# 1 Compte administrateur par défaut (admin / admin) - Élevée

Le compte `admin / admin`, indiqué dans le README, permettait de se connecter facilement comme administrateur.

Dans `database.js`, le mot de passe fixe est remplacé par `process.env.ADMIN_PASSWORD`. SQLite met aussi à jour le compte existant; Docker reçoit le secret depuis `.env`.

Ainsi, le mot de passe connu ne fonctionne plus et le secret n'est pas inscrit dans le code. Les mots de passe restent toutefois stockés en clair : ce point est à corriger séparément.


# 5 CSRF : aucun jeton sur les actions POST - Moyenne

Un site tiers pouvait déclencher une action (par exemple publier une annonce) pendant qu'un utilisateur était connecté.

Dans `server.js`, un jeton aléatoire est créé et vérifié pour chaque requête POST. Il est ajouté aux formulaires de connexion, d'inscription, de publication et de déconnexion. Le cookie de session utilise aussi `SameSite=Lax`.

Ainsi, les actions sans jeton valide sont refusées, ce qui réduit le risque qu'un autre site agisse à la place de l'utilisateur.