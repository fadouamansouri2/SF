const express = require("express");
const router = express.Router();
const {
  getProducts,
  getProductById,
  addProduct,
  updateProduct,
  markProductSold,
  markProductPrivate,
  addProductReview,
  getDeletionAlerts,    
  markAlertAsRead,      
  deleteProductByAdmin  
} = require("../controllers/productController");

const auth = require("../middlewares/authMiddleware");
const role = require("../middlewares/roleMiddleware");

// 1. Routes spécifiques (SANS :id ou avec préfixe spécifique)
router.get("/deletion-alerts", auth, getDeletionAlerts);
router.post("/deletion-alerts/:id/read", auth, markAlertAsRead);

// 2. Routes générales
router.get("/", getProducts);
router.post("/", auth, role(["user"]), addProduct);

// 3. Routes avec :id (Toujours à la fin)
router.get("/:id", getProductById);
router.post("/:id/reviews", auth, role(["user"]), addProductReview);
router.put("/:id", auth, role(["user"]), updateProduct);
router.delete("/:id", auth, role(["admin"]), deleteProductByAdmin);
router.patch("/:id/sold", auth, role(["user"]), markProductSold);
router.patch("/:id/private", auth, role(["user"]), markProductPrivate);

module.exports = router;


/**
 * @swagger
 * tags:
 *   name: Products
 *   description: Gestion du catalogue des produits
 */

/**
 * @swagger
 * /products:
 *   get:
 *     summary: Récupérer tous les produits avec filtres
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Liste des produits
 */
router.get("/", getProducts);

/**
 * @swagger
 * /products/{id}:
 *   get:
 *     summary: Récupérer les détails d’un produit
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Détails du produit
 *       404:
 *         description: Produit non trouvé
 */
router.get("/:id", getProductById);

/**
 * @swagger
 * /products:
 *   post:
 *     summary: Ajouter un nouveau produit (vendeur)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string }
 *               price: { type: number }
 *               category: { type: string }
 *     responses:
 *       201:
 *         description: Produit ajouté avec succès
 */
router.post("/", auth, role(["user"]), addProduct);

/**
 * @swagger
 * /products/{id}/reviews:
 *   post:
 *     summary: Ajouter un avis sur un produit
 *     tags: [Products]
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
 *               rating: { type: number, example: 5 }
 *               comment: { type: string, example: "Super produit !" }
 *     responses:
 *       201:
 *         description: Avis ajouté avec succès
 *       404:
 *         description: Produit non trouvé
 */
// ✅ AJOUT DE LA ROUTE POUR LES AVIS
router.post("/:id/reviews", auth, role(["user"]), addProductReview);

/**
 * @swagger
 * /products/{id}:
 *   put:
 *     summary: Mettre à jour un produit (vendeur)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 */
router.put("/:id", auth, role(["user"]), updateProduct);

/**
 * @swagger
 * /products/{id}/sold:
 *   patch:
 *     summary: Marquer un produit comme vendu
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 */
router.patch("/:id/sold", auth, role(["user"]), markProductSold);

/**
 * @swagger
 * /products/{id}/private:
 *   patch:
 *     summary: Marquer un produit comme privé
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 */
router.patch("/:id/private", auth, role(["user"]), markProductPrivate);

module.exports = router;