# Utilisation de l'IA


**Outil utilisé pour toutes les utilisations ci-dessous :**
- Fournisseur : Anthropic
- Modèle : Claude Opus 5.5 (`claude-opus-5-5`)
- Interface : Claude Code, extension VS Code


---

## n°1 : relecture de la partie publication

**Prompt :**
> fais une petite verification de ce que j'ai fait sans te soucier de la securite mais regarde si il y a  des choses non relier

**Réponse (résumé) :** le code de publication était correct mais isolé : la route `/login` vers laquelle il redirigeait n'existait pas, rien ne remplissait la session, aucun lien ne menait à `/publier` et les annonces ne s'affichaient nulle part.

**Pourquoi l'IA :** il fallait vérifier les liens entre plusieurs fichiers du projet. Une recherche classique ne connaît pas notre code.

**Modification :** aucune sur ce point, la liste a servi à savoir quoi corriger.


---

## n°2 : explication d'EJS

**Prompt :**
>  c'est quoi  le ejs et ensuite expliquer les <% {%>

**Réponse :** l'explication ci-dessous.

**Pourquoi l'IA :** nous ne connaissions pas EJS. L'IA l'a expliqué avec les exemples de nos propres pages, ce que la documentation ne fait pas.

**Modification :** nous avons gardé les exemples tirés de nos fichiers.

### EJS : les balises `<% %>`

EJS permet d'écrire des pages HTML contenant du JavaScript. Le serveur exécute ce JavaScript et envoie au navigateur une page HTML normale. Les données sont envoyées à la page avec `res.render` :

```js
res.render('annonces', { annonces });
```

**`<% %>` exécute du code sans rien afficher.** Sert pour les conditions et les boucles. Les accolades `{ }` sont coupées entre plusieurs balises, le HTML entre les deux est affiché ou répété :

```ejs
<% if (annonces.length === 0) { %>
    <p>Aucune annonce pour le moment.</p>
<% } %>

<% annonces.forEach((annonce) => { %>
    <li><%= annonce.titre %></li>
<% }) %>
```

**`<%= %>` affiche une valeur**, en échappant le HTML : un `<script>` écrit dans un titre s'affiche comme du texte.

**`<%- %>` affiche du HTML tel quel**, sans échappement. Nous l'utilisons seulement pour inclure le menu : `<%- include('partials/menu') %>`. Il ne faut pas l'utiliser avec des données écrites par les utilisateurs.

| Balise | Rôle |
|---|---|
| `<% %>` | Exécute du code (if, else, boucles), n'affiche rien |
| `<%= %>` | Affiche une valeur, HTML échappé |
| `<%- %>` | Affiche du HTML tel quel |

---

## n°3 : vérification du projet dans l'ensemble

**Prompt :**
>  verification du projet dans l'ensemble

**Réponse (résumé) :** l'IA a testé tout le site lancé avec Docker, en envoyant des requêtes sur chaque page :

| Vérification | Résultat |
|---|---|
| Pages publiques (`/`, `/login`, `/register`, `/annonces`, `/annonces/:id`) | OK |
| Annonce inexistante | Erreur 404 |
| `/publier` et `/admin` sans être connecté | Redirection vers `/login` |
| Inscription, identifiant déjà pris, champs vides | OK, messages d'erreur affichés |
| Connexion, mauvais mot de passe | OK, message d'erreur affiché |
| Publication d'une annonce | Enregistrée et rattachée au compte connecté |
| `/admin` avec un compte utilisateur | Accès refusé (403) |
| `/admin` avec le compte admin | Liste des comptes affichée |
| Comptes de test du README (`admin` / `admin`, `test` / `test`) | Fonctionnent |
| Déconnexion | `/publier` redirige de nouveau vers `/login` |
| Logs du serveur | Aucune erreur |

Les points du cahier des charges (inscription / connexion, publication rattachée au compte, compte administrateur avec page réservée) sont couverts.

**Pourquoi l'IA :** tester tous les cas un par un à la main dans le navigateur aurait été long. L'IA a pu enchaîner les requêtes et vérifier chaque réponse.

**Modification :** aucune, les données créées pour le test ont été supprimées de la base.
