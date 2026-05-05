const Favorite = require("../models/Favorite");

/**
 * @desc    Ajouter un produit aux favoris
 * @route   POST /api/favorites/:productId
 */
exports.addFavorite = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!productId) {
      return res.status(400).json({ message: "ID du produit manquant" });
    }

    // ✅ Utilisation de findOneAndUpdate avec $addToSet
    // $addToSet ajoute l'ID uniquement s'il n'existe pas déjà (évite les doublons)
    const favorite = await Favorite.findOneAndUpdate(
      { user: req.user.id },
      { $addToSet: { products: productId } },
      { new: true, upsert: true } // Upsert crée le document s'il n'existe pas
    ).populate("products");

    res.status(201).json({ 
      success: true,
      message: "Produit ajouté aux favoris", 
      favorite 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * @desc    Supprimer un produit des favoris
 * @route   DELETE /api/favorites/:productId
 */
exports.removeFavorite = async (req, res) => {
  try {
    const { productId } = req.params;

    // ✅ SOLUTION : Utiliser $pull pour retirer l'ID directement dans MongoDB
    // Cela évite de boucler en JS et de crasher si un produit est null
    const favorite = await Favorite.findOneAndUpdate(
      { user: req.user.id },
      { $pull: { products: productId } },
      { new: true }
    ).populate("products");

    if (!favorite) {
      return res.status(404).json({ message: "Favoris introuvables" });
    }

    // On nettoie la liste au cas où il resterait des produits supprimés (null)
    const cleanProducts = favorite.products.filter(p => p !== null);

    res.json({ 
      success: true,
      message: "Produit supprimé des favoris", 
      products: cleanProducts 
    });
  } catch (err) {
    // ✅ L'erreur "Cannot read properties of null" est maintenant évitée
    res.status(500).json({ error: err.message });
  }
};

/**
 * @desc    Récupérer tous les favoris
 * @route   GET /api/favorites
 */
exports.getFavorites = async (req, res) => {
  try {
    const favorite = await Favorite.findOne({ user: req.user.id }).populate("products");

    if (!favorite) {
      return res.json({ products: [] });
    }

    // ✅ Nettoyage des produits null (ceux supprimés de la base de données)
    const cleanProducts = favorite.products.filter(p => p !== null);

    res.json({ products: cleanProducts });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};