const express = require("express");
const router = express.Router();
const { addFavorite, removeFavorite, getFavorites } = require("../controllers/favoriteController");
const authMiddleware = require("../middlewares/authMiddleware");

/**
 * @swagger
 * tags:
 *   name: Favorites
 *   description: Gestion des favoris des utilisateurs
 */

/**
 * @swagger
 * /favorites:
 *   get:
 *     summary: Récupérer les favoris de l'utilisateur connecté
 *     tags: [Favorites]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des favoris
 *       401:
 *         description: Non autorisé
 */
router.get("/", authMiddleware, getFavorites);

/**
 * @swagger
 * /favorites/{productId}:
 *   post:
 *     summary: Ajouter un produit aux favoris
 *     tags: [Favorites]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Produit ajouté aux favoris
 *       400:
 *         description: Produit déjà dans les favoris
 *       401:
 *         description: Non autorisé
 */
router.post("/:productId", authMiddleware, addFavorite);

/**
 * @swagger
 * /favorites/{productId}:
 *   delete:
 *     summary: Supprimer un produit des favoris
 *     tags: [Favorites]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Produit supprimé des favoris
 *       404:
 *         description: Produit non trouvé dans les favoris
 *       401:
 *         description: Non autorisé
 */
router.delete("/:productId", authMiddleware, removeFavorite);

module.exports = router;