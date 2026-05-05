const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  brand: String,
  category: String,
  price: Number,
  description: String,
  composition: String,
  sizes: [String],
  colors: [String],
  images: [String],
  stock: { type: Number, default: 0 },
  
  // ✅ AJOUT : Compteur de ventes pour la gestion intelligente du stock
  soldCount: { 
    type: Number, 
    default: 0 
  },
  
  // ✅ Gestion des avis
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  reviews: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      userName: String,
      rating: Number,
      comment: String,
      createdAt: { type: Date, default: Date.now }
    }
  ],

  // ✅ Recommandation Morphologique
  morphology: { 
    type: String, 
    default: "Toutes" 
  },

  available: { type: Boolean, default: true },
  
  // ✅ AMÉLIORATION : Ajout de "shipped" dans les valeurs autorisées
  status: { 
    type: String, 
    enum: ["public", "private", "sold", "shipped"], 
    default: "public" 
  },
  
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema);