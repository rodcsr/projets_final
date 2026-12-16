const express = require('express');
const session = require('express-session');

// Routes
const authRoutes = require('./routes/auth');
const publierRoutes = require('./routes/publier');
const annoncesRoutes = require('./routes/annonces');
const adminRoutes = require('./routes/admin');
const crypto = require('crypto');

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
    saveUninitialized: false,
    cookie: { sameSite: 'lax' }
}));

// Utilisateur connecté disponible dans les vues
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
});

const csrfFormPaths = ['/login', '/register', '/publier'];

app.use((req, res, next) => {
    if (req.method === 'GET' && csrfFormPaths.includes(req.path) && !req.session.csrfToken) {
        req.session.csrfToken = crypto.randomBytes(32).toString('hex');
    }

    res.locals.csrfToken = req.session.csrfToken;

    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
        return next();
    }

    const submittedToken = req.body && req.body._csrf;
    const sessionToken = req.session.csrfToken;

    if (typeof submittedToken !== 'string' || typeof sessionToken !== 'string') {
        return res.status(403).send('Jeton CSRF manquant ou invalide.');
    }

    const submittedBuffer = Buffer.from(submittedToken);
    const sessionBuffer = Buffer.from(sessionToken);

    if (
        submittedBuffer.length !== sessionBuffer.length ||
        !crypto.timingSafeEqual(submittedBuffer, sessionBuffer)
    ) {
        return res.status(403).send('Jeton CSRF manquant ou invalide.');
    }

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

