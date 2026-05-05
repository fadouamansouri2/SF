const express = require("express");
const router = express.Router();
const PremiumRequest = require("../models/PremiumRequest");
const User = require("../models/User");
const auth = require("../middlewares/authMiddleware");
const role = require("../middlewares/roleMiddleware");

/**
 * @desc    Envoyer une demande (Utilisateur)
 * @route   POST /api/premium/request
 */
router.post("/request", auth, async (req, res) => {
  try {
    const { plan, phone, amount, receiptImage } = req.body;
    const user = await User.findById(req.user.id);

    // On autorise une nouvelle demande si la précédente a été rejetée
    const existingRequest = await PremiumRequest.findOne({ 
      userId: user._id, 
      status: "pending" 
    });

    if (existingRequest) {
      return res.status(400).json({ message: "Vous avez déjà une demande en attente." });
    }

    const newRequest = new PremiumRequest({
      userId: user._id,
      userName: `${user.firstName} ${user.lastName}`,
      plan, phone, amount, receiptImage,
      status: "pending"
    });

    await newRequest.save();
    res.status(201).json({ success: true, message: "Demande envoyée." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @desc    Vérifier le statut de MA dernière demande (Utilisateur)
 * @route   GET /api/premium/my-request
 */
router.get("/my-request", auth, async (req, res) => {
  try {
    const request = await PremiumRequest.findOne({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(request);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @desc    Récupérer toutes les demandes (Admin)
 * @route   GET /api/admin/premium-requests
 */
router.get("/premium-requests", auth, role(["admin"]), async (req, res) => {
  try {
    const requests = await PremiumRequest.find().sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @desc    Changer le statut d'une demande (Approuver ou Rejeter)
 * @route   PATCH /api/admin/premium-requests/:id/status
 */
router.patch("/premium-requests/:id/status", auth, role(["admin"]), async (req, res) => {
  try {
    const { status } = req.body; // 'approved' ou 'rejected'
    const request = await PremiumRequest.findByIdAndUpdate(
      req.params.id, 
      { status }, 
      { new: true }
    );
    
    if (!request) return res.status(404).json({ message: "Demande introuvable" });
    
    res.json({ success: true, message: `Demande mise à jour : ${status}`, request });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;