const express = require("express");
const router = express.Router();
const auth = require("../middlewares/authMiddleware");
const { addToCart, removeFromCart, getCart } = require("../controllers/cartController");

/**
 * @swagger
 * tags:
 *   name: Cart
 *   description: Gestion du panier utilisateur
 */

/**
 * @swagger
 * /cart/add:
 *   post:
 *     summary: Ajouter un article au panier
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 */
router.post("/add", auth, addToCart);

/**
 * @swagger
 * /cart/remove/{productId}:
 *   delete:
 *     summary: Supprimer un article du panier
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 */
router.delete("/remove/:productId", auth, removeFromCart);

/**
 * @swagger
 * /cart:
 *   get:
 *     summary: Récupérer le contenu du panier
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 */
router.get("/", auth, getCart);

module.exports = router;