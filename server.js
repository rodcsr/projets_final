const express = require('express');
const session = require('express-session');

// Routes
const authRoutes = require('./routes/auth');
const publierRoutes = require('./routes/publier');
const annoncesRoutes = require('./routes/annonces');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = 3000;

// Configuration
app.set('view engine', 'ejs');

app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Session
app.use(session({
    secret: 'minimarket-demo-local',
    resave: false,
    saveUninitialized: false
}));

// Utilisateur connecté disponible dans les vues
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
});

// Routes
app.use('/', authRoutes);
app.use('/', publierRoutes);
app.use('/', annoncesRoutes);
app.use('/', adminRoutes);

// Accueil
app.get('/', (req, res) => {
    res.render('index');
});

// Démarrage du serveur
app.listen(PORT, () => {
    console.log(`Serveur lancé sur http://localhost:${PORT}`);
});
