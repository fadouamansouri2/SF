const Product = require("../models/Product");
const DeletionAlert = require("../models/DeletionAlert"); // ✅ Vérifiez bien que le fichier existe dans ../models/

/**
 * @desc    Récupérer les produits (Catalogue Public ou Inventaire Personnel)
 */
exports.getProducts = async (req, res) => {
  try {
    const filters = {};
    if (req.query.createdBy) {
      filters.createdBy = req.query.createdBy;
      if (req.query.status) filters.status = req.query.status;
    } else {
      filters.status = { $nin: ["private", "Private", "PRIVATE"] };
      if (req.query.status) {
        if (req.query.status.toLowerCase() === "private") {
          return res.status(403).json({ message: "Accès aux produits privés interdit." });
        }
        filters.status = req.query.status;
      }
    }
    if (req.query.category) filters.category = req.query.category;
    if (req.query.brand) filters.brand = req.query.brand;

    const products = await Product.find(filters).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur : " + err.message });
  }
};

/**
 * @desc    Détails d'un produit par ID
 */
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Produit non trouvé" });
    
    if (product.status && product.status.toLowerCase() === "private") {
       if (!req.user || product.createdBy.toString() !== (req.user.id || req.user._id).toString()) {
         return res.status(403).json({ message: "Ce produit est privé et inaccessible." });
       }
    }
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * @desc    Ajouter un avis
 */
exports.addProductReview = async (req, res) => {
  const { rating, comment } = req.body;
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Produit non trouvé" });

    const review = {
      user: req.user.id || req.user._id,
      userName: req.user.firstName || "Utilisateur",
      rating: Number(rating),
      comment,
      createdAt: new Date(),
    };

    if (!product.reviews) product.reviews = [];
    product.reviews.unshift(review);
    product.numReviews = product.reviews.length;
    product.rating = product.reviews.reduce((acc, item) => item.rating + acc, 0) / product.reviews.length;

    await product.save();
    res.status(201).json({ success: true, reviews: product.reviews });
  } catch (err) {
    res.status(500).json({ error: "Échec de l'avis : " + err.message });
  }
};

/**
 * @desc    Ajouter un produit
 */
exports.addProduct = async (req, res) => {
  try {
    const status = req.body.status || "public";
    const newProduct = new Product({
      ...req.body,
      status: status,
      available: status.toLowerCase() !== "private",
      createdBy: req.user.id || req.user._id,
      reviews: [],
      rating: 0,
      numReviews: 0
    });
    await newProduct.save();
    res.status(201).json({ success: true, product: newProduct });
  } catch (err) {
    res.status(500).json({ error: "Erreur publication : " + err.message });
  }
};

/**
 * @desc    Mettre à jour un produit
 */
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Produit non trouvé" });

    if (product.createdBy.toString() !== (req.user.id || req.user._id).toString()) {
      return res.status(403).json({ message: "Accès interdit" });
    }

    if (req.body.status) {
      req.body.available = req.body.status.toLowerCase() !== "private";
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    res.json({ message: "Produit mis à jour", product: updatedProduct });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ NOUVELLES FONCTIONS D'ALERTE AMÉLIORÉES
exports.getDeletionAlerts = async (req, res) => {
  try {
    // Debug: Voir si l'user est bien passé par le middleware auth
    if (!req.user) {
      return res.status(401).json({ error: "Utilisateur non authentifié" });
    }

    const alerts = await DeletionAlert.find({ 
      sellerId: req.user.id || req.user._id, 
      isRead: false 
    }).sort({ createdAt: -1 });
    
    res.json(alerts);
  } catch (err) {
    console.error("Erreur getDeletionAlerts:", err);
    res.status(500).json({ error: "Erreur serveur : " + err.message });
  }
};

exports.markAlertAsRead = async (req, res) => {
  try {
    const alert = await DeletionAlert.findOneAndUpdate(
      { _id: req.params.id, sellerId: req.user.id || req.user._id },
      { $set: { isRead: true } },
      { new: true }
    );
    if (!alert) return res.status(404).json({ message: "Alerte non trouvée" });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteProductByAdmin = async (req, res) => {
  const { reason } = req.body;
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Produit non trouvé" });

    const alert = new DeletionAlert({
      sellerId: product.createdBy,
      productName: product.name,
      reason: reason || "Non respect des conditions",
    });
    await alert.save();
    await Product.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Supprimé avec alerte" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Garder vos fonctions markProductSold et markProductPrivate inchangées...
exports.markProductSold = async (req, res) => { /* ... */ };
exports.markProductPrivate = async (req, res) => { /* ... */ };
