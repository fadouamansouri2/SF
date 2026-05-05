const express = require("express");
const router = express.Router();
const auth = require("../middlewares/authMiddleware");
const {
  createOrder,
  getBuyerOrders,
  getSellerOrders,
  updateOrderStatus
} = require("../controllers/orderController");

/**
 * @swagger
 * tags:
 *   name: Orders
 *   description: Gestion des commandes acheteur et vendeur
 */

/**
 * @swagger
 * /orders:
 *   post:
 *     summary: Créer une commande à partir du panier (acheteur)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Commande créée avec succès
 *       400:
 *         description: Panier vide
 */
router.post("/", auth, createOrder);

/**
 * @swagger
 * /orders/buyer:
 *   get:
 *     summary: Récupérer toutes mes commandes (acheteur)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des commandes de l'acheteur
 */
router.get("/buyer", auth, getBuyerOrders);

/**
 * @swagger
 * /orders/seller:
 *   get:
 *     summary: Récupérer toutes mes ventes (vendeur)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des commandes du vendeur
 */
router.get("/seller", auth, getSellerOrders);

/**
 * @swagger
 * /orders/{id}/status:
 *   patch:
 *     summary: Mettre à jour le statut d’une commande (vendeur uniquement)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, paid, shipped, delivered, cancelled]
 *                 example: shipped
 *     responses:
 *       200:
 *         description: Statut mis à jour
 *       403:
 *         description: Accès interdit (pas le vendeur)
 *       404:
 *         description: Commande non trouvée
 */
router.patch("/:id/status", auth, updateOrderStatus);

module.exports = router;