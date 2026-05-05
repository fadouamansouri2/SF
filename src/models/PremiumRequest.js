const mongoose = require("mongoose");

const PremiumRequestSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  userName: {
    type: String,
    required: true
  },
  plan: {
    type: String,
    required: true // Exemple: "1 SEMAINE" ou "1 MOIS"
  },
  phone: {
    type: String,
    required: true // Le numéro D17 de l'utilisateur
  },
  amount: {
    type: Number,
    required: true // Le montant envoyé
  },
  // ✅ NOUVEAU CHAMP : Stocke la capture d'écran du reçu (Base64)
  receiptImage: {
    type: String,
    required: true 
  },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending"
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("PremiumRequest", PremiumRequestSchema);