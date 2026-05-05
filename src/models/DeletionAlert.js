const mongoose = require("mongoose");

/**
 * @model DeletionAlert
 * @description Stocke les notifications pour les vendeurs lorsqu'un de leurs produits est supprimé par l'admin
 */
const DeletionAlertSchema = new mongoose.Schema({
  // L'ID du vendeur (propriétaire du produit supprimé)
  sellerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  
  // Nom du produit qui a été supprimé (pour archive)
  productName: { 
    type: String, 
    required: true 
  },
  
  // Le motif choisi par l'admin lors de la suppression
  reason: { 
    type: String, 
    required: true 
  },
  
  // Statut de lecture de la notification par le vendeur
  isRead: { 
    type: Boolean, 
    default: false 
  },
  
  // Date de suppression
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

// Exportation du modèle pour utilisation dans les contrôleurs
module.exports = mongoose.model("DeletionAlert", DeletionAlertSchema);