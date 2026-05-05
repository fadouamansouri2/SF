const express = require("express");
const router = express.Router();
const { getProfile, updateProfile } = require("../controllers/profileController");
const auth = require("../middlewares/authMiddleware");

/**
 * @swagger
 * tags:
 *   - name: Profile
 *     description: Gestion du profil utilisateur
 */

/**
 * @swagger
 * /profile/me:
 *   get:
 *     summary: Récupérer mon profil
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Détails du profil
 */
router.get("/me", auth, getProfile);

/**
 * @swagger
 * /profile/update:
 *   put:
 *     summary: Mettre à jour le profil et les préférences
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               height:
 *                 type: number
 *               weight:
 *                 type: number
 *               morphology:
 *                 type: string
 *               preferences:
 *                 type: object
 *                 properties:
 *                   style:
 *                     type: array
 *                     items:
 *                       type: string
 *                   colors:
 *                     type: array
 *                     items:
 *                       type: string
 *     responses:
 *       200:
 *         description: Profil mis à jour
 */
router.put("/update", auth, updateProfile);

module.exports = router;