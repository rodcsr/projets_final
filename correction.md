# Journal des correctifs

Ce fichier liste les correctifs apportés au projet, du plus récent au plus ancien.

Pour chaque correctif : la date, le problème constaté, sa cause, ce qui a été modifié et comment le vérifier.

---

## 16/12/2026 : base de données vide après un clone

**Problème**

Une personne qui récupère le projet depuis GitHub obtient une base de données vide : aucune annonce ne s'affiche, alors que notre base locale en contenait deux.

**Cause**

Le fichier `.gitignore` exclut `*.db`. Le fichier `data/minimarket.db` n'est donc jamais envoyé sur GitHub. Au premier lancement, `database.js` crée une base neuve qui ne contient que les comptes `admin` et `test`.

**Correctif**

- `database.js` :
  - ajout des comptes `mael` / `mael` et `rod` / `rod`, auteurs des annonces ;
  - ajout des deux annonces d'exemple :

    | Titre | Description | Prix | Auteur |
    |---|---|---|---|
    | chausette | chausette troué | 15 € | mael |
    | ps5 pro | ps5 pro pas cher | 500 € | rod |

  - les annonces ne sont insérées que si la table `annonces` est vide, ce qui évite les doublons à chaque redémarrage.
- `README.md` : ajout des comptes `mael` et `rod` dans le tableau des comptes de test.

Le fichier `.db` reste exclu de Git : un fichier binaire provoque des conflits et Docker l'ignore de toute façon (`.dockerignore`).

**Vérification**

1. Supprimer `data/minimarket.db` s'il existe.
2. Lancer le site (`npm start` ou `docker compose up --build -d`).
3. Ouvrir http://localhost:3000/annonces : les deux annonces s'affichent.
4. Relancer le site : elles ne sont pas ajoutées une seconde fois.

---

<!-- Modèle pour un nouveau correctif (à copier en haut de la liste)

## JJ/MM/AAAA : titre court

**Problème**

**Cause**

**Correctif**

**Vérification**

-->
