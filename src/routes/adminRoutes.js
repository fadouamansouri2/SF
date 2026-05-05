const express = require("express");
const router = express.Router();
const auth = require("../middlewares/authMiddleware");
const role = require("../middlewares/roleMiddleware");
const { 
  getDashboardStats, 
  getAllUsers, 
  toggleBlockUser, 
  deleteUser, 
  updateProductStock, 
  deleteProduct,
  updateUserPremium // ✅ Importation de la fonction d'activation Premium
} = require("../controllers/adminController");

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Supervision complète par l’administrateur (Utilisateurs, Stocks, Statistiques)
 */

// ==========================================
// 📊 STATISTIQUES & DASHBOARD
// ==========================================

/**
 * @swagger
 * /admin/dashboard:
 *   get:
 *     summary: Obtenir les statistiques globales (Commandes, Revenus, Users, Produits)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.get("/dashboard", auth, role(["admin"]), getDashboardStats);


// ==========================================
// 👥 GESTION DES UTILISATEURS & PREMIUM
// ==========================================

/**
 * @swagger
 * /admin/users:
 *   get:
 *     summary: Récupérer la liste de tous les utilisateurs inscrits
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.get("/users", auth, role(["admin"]), getAllUsers);

/**
 * @swagger
 * /admin/users/premium:
 *   post:
 *     summary: Activer ou prolonger le statut Premium d'un utilisateur
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId: { type: string }
 *               days: { type: number, example: 30 }
 */
router.post("/users/premium", auth, role(["admin"]), updateUserPremium);

/**
 * @swagger
 * /admin/users/{id}/toggle-block:
 *   patch:
 *     summary: Bloquer ou débloquer l'accès d'un utilisateur
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 */
router.patch("/users/:id/toggle-block", auth, role(["admin"]), toggleBlockUser);

/**
 * @swagger
 * /admin/users/{id}:
 *   delete:
 *     summary: Supprimer définitivement un compte utilisateur
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.delete("/users/:id", auth, role(["admin"]), deleteUser);


// ==========================================
// 📦 GESTION DU STOCK & PRODUITS
// ==========================================

/**
 * @swagger
 * /admin/products/{id}/stock:
 *   patch:
 *     summary: Modifier la quantité en stock d’un produit
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.patch("/products/:id/stock", auth, role(["admin"]), updateProductStock);

/**
 * @swagger
 * /admin/products/{id}:
 *   delete:
 *     summary: Supprimer un produit de la plateforme (Modération)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.delete("/products/:id", auth, role(["admin"]), deleteProduct);

module.exports = router;