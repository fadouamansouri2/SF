const mongoose = require("mongoose");

/**
 * Schéma de commande (Order Model)
 * Gère les transactions entre acheteurs et vendeurs
 */
const orderSchema = new mongoose.Schema({
  // L'utilisateur qui effectue l'achat (Acheteur)
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: [true, "L'acheteur est obligatoire"],
    index: true // Pour accélérer l'affichage de "Mes Commandes"
  },
  
  // Le créateur du produit (Vendeur)
  seller: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: [true, "Le vendeur est obligatoire"],
    index: true // Pour accélérer l'affichage de "Mes Ventes"
  },
  
  // Liste des articles achetés
  items: [
    {
      product: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "Product", 
        required: true 
      },
      quantity: { 
        type: Number, 
        required: true, 
        default: 1,
        min: [1, "La quantité ne peut pas être inférieure à 1"]
      },
      price: { 
        type: Number, 
        required: true 
      } // Stocke le prix au moment de l'achat
    }
  ],
  
  // Montant total de la commande
  totalAmount: { 
    type: Number, 
    required: true 
  },

  // ✅ INFORMATIONS DE LIVRAISON (Reçues depuis Flutter)
  shippingAddress: {
    address: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    zipCode: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true }
  },

  // État d'avancement de la commande
  status: { 
    type: String, 
    enum: {
      values: ["pending", "paid", "preparing", "shipped", "delivered", "cancelled"],
      message: "{VALUE} n'est pas un statut valide"
    },
    default: "pending" 
  },

  // Moyen de paiement
  paymentMethod: { 
    type: String, 
    enum: ["card", "paypal"], 
    default: "card" 
  }

}, { 
  timestamps: true // Crée automatiquement les champs createdAt et updatedAt
});

// Index pour optimiser les requêtes filtrées par statut pour un vendeur
orderSchema.index({ seller: 1, status: 1 });
orderSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Order", orderSchema);
