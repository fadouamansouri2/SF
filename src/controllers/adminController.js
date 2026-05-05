const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");
const DeletionAlert = require("../models/DeletionAlert");

// 📊 1. Statistiques globales (Commission 2% sur ventes réelles)
exports.getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();

    // ✅ CHIFFRE D'AFFAIRE RÉEL (Commission 2%)
    const soldProducts = await Product.find({ 
      status: { $in: ["sold", "shipped", "vendu", "livré"] } 
    });

    const totalRevenue = soldProducts.reduce((acc, p) => {
      const soldCount = p.soldCount || 0;
      const price = p.price || 0;
      return acc + (price * soldCount * 0.02);
    }, 0);

    // --- ACTIVITÉ RÉCENTE ---
    const recentUser = await User.findOne()
      .sort({ createdAt: -1 })
      .select("firstName lastName createdAt email");

    const recentOrder = await Order.findOne({ status: { $in: ["delivered", "livré"] } })
      .sort({ updatedAt: -1 });

    const lowStockCount = await Product.countDocuments({ stock: { $lte: 5 } });

    res.json({ 
      totalUsers, 
      totalProducts, 
      totalOrders, 
      totalRevenue: parseFloat(totalRevenue.toFixed(2)),
      recentUser,
      recentOrder,
      lowStockCount
    });
  } catch (err) {
    res.status(500).json({ error: "Erreur Statistiques: " + err.message });
  }
};

// 👥 2. Liste de tous les utilisateurs
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✨ 3. Gérer l'abonnement Chatbot Premium
exports.updateUserPremium = async (req, res) => {
  try {
    const { userId, days } = req.body; 
    const expirationDate = new Date();
    expirationDate.setDate(expirationDate.getDate() + parseInt(days));

    const user = await User.findByIdAndUpdate(
      userId,
      { 
        isPremiumChat: true, 
        premiumUntil: expirationDate,
        chatQuestionsUsed: 0 
      },
      { new: true }
    ).select("-password");

    if (!user) return res.status(404).json({ message: "Utilisateur non trouvé" });

    res.json({ 
      success: true, 
      message: `Abonnement Premium activé jusqu'au ${expirationDate.toLocaleDateString()}`, 
      user 
    });
  } catch (err) {
    res.status(500).json({ error: "Erreur lors de l'activation Premium : " + err.message });
  }
};

// 🚫 4. Bloquer / Débloquer un compte
exports.toggleBlockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "Utilisateur non trouvé" });

    user.role = (user.role === "blocked") ? "user" : "blocked";
    await user.save();

    res.json({ 
      success: true,
      message: user.role === "blocked" ? "Utilisateur bloqué" : "Utilisateur débloqué", 
      user 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 🗑️ 5. Supprimer un utilisateur
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "Utilisateur non trouvé" });
    
    await Product.deleteMany({ createdBy: req.params.id });
    
    res.json({ success: true, message: "Utilisateur et ses produits supprimés" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 📦 6. Modifier le stock
exports.updateProductStock = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id, 
      { stock: req.body.stock },
      { new: true }
    );
    if (!product) return res.status(404).json({ message: "Produit non trouvé" });
    res.json({ success: true, message: "Stock mis à jour", product });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 🗑️ 7. Supprimer un produit avec Alerte au Vendeur
exports.deleteProduct = async (req, res) => {
  try {
    const { reason } = req.body;
    const product = await Product.findById(req.params.id);
    
    if (!product) return res.status(404).json({ message: "Produit non trouvé" });

    // ✅ Créer l'alerte pour le vendeur avant la suppression
    try {
      await DeletionAlert.create({
        sellerId: product.createdBy, 
        productName: product.name,
        reason: reason || "Non respect des standards de la plateforme",
        createdAt: new Date()
      });
    } catch (alertErr) {
      console.error("⚠️ Erreur création alerte:", alertErr.message);
    }

    // Supprimer le produit
    await Product.findByIdAndDelete(req.params.id);

    res.json({ 
      success: true, 
      message: "Produit supprimé et vendeur notifié." 
    });
  } catch (err) {
    res.status(500).json({ error: "Erreur suppression: " + err.message });
  }
};