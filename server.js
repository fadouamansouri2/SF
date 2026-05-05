require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const connectDB = require("./src/config/db");
const { swaggerUi, specs } = require("./src/config/swagger");

// Import des routes
const authRoutes = require("./src/routes/authRoutes");
const profileRoutes = require("./src/routes/profileRoutes");
const productRoutes = require("./src/routes/productRoutes");
const cartRoutes = require("./src/routes/cartRoutes");
const orderRoutes = require("./src/routes/orderRoutes");
const favoriteRoutes = require("./src/routes/favoriteRoutes");
const adminRoutes = require("./src/routes/adminRoutes");
const premiumRoutes = require('./src/routes/premiumRoutes');

const app = express();

// ==========================================
// 🛡️ MIDDLEWARES DE BASE & SÉCURITÉ
// ==========================================
app.use(helmet()); 
app.use(cors());   
app.use(morgan("dev")); 

// ✅ CONFIGURATION BODY-PARSER (Indispensable avant les routes)
// On définit une limite à 50 Mo pour accepter les captures d'écran Base64 de Flutter
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// ==========================================
// 📦 CONNEXION BASE DE DONNÉES
// ==========================================
connectDB();

// Vérification stricte des variables d'environnement
const requiredEnv = ["MONGO_URI", "JWT_SECRET", "EMAIL_USER", "EMAIL_PASS"];
const missingEnv = requiredEnv.filter(param => !process.env[param]);

if (missingEnv.length > 0) {
    console.error(`❌ ERREUR CRITIQUE : Variables manquantes [ ${missingEnv.join(", ")} ]`);
    process.exit(1);
}

// ==========================================
// 🛣️ ROUTES API
// ==========================================

// Route de test (Health Check)
app.get("/api/health", (req, res) => {
    res.json({ status: "OK", message: "Le serveur SmartFit fonctionne parfaitement 🚀" });
});

// Documentation Swagger
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(specs));

// Routes Utilisateurs
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/favorites", favoriteRoutes);

// ✅ ROUTES PREMIUM (Utilisées par le client Flutter pour POST /api/premium/request)
app.use('/api/premium', premiumRoutes);

// ✅ ROUTES ADMIN (Relier premiumRoutes ici pour que l'admin reçoive /api/admin/premium-requests)
app.use("/api/admin", adminRoutes);
app.use("/api/admin", premiumRoutes); 

// ==========================================
// 🚨 GESTION DES ERREURS
// ==========================================

// Erreur 404
app.use((req, res) => {
    res.status(404).json({ success: false, message: "Route introuvable sur le serveur" });
});

// Erreur 500 globale
app.use((err, req, res, next) => {
    const statusCode = err.status || 500;
    console.error(`🔥 ERREUR [${statusCode}] :`, err.message);

    res.status(statusCode).json({
        success: false,
        message: err.message || "Une erreur interne est survenue",
        error: process.env.NODE_ENV === 'development' ? err.stack : {}
    });
});

// ==========================================
// 🚀 DÉMARRAGE DU SERVEUR
// ==========================================
const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`
    🚀 ==========================================
    ✅ SERVEUR SMARTFIT LANCÉ AVEC SUCCÈS
    📡 Port : ${PORT}
    🏠 URL Locale : http://localhost:${PORT}
    📱 Accessible sur le réseau local
    ==========================================
    `);
});