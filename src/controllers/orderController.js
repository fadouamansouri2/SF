const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product"); // ✅ Import indispensable pour la synchronisation

/**
 * @desc    Créer une nouvelle commande à partir du panier
 * @route   POST /api/orders
 * @access  Private (Acheteur)
 */
exports.createOrder = async (req, res) => {
  try {
    // 1. Récupérer le panier avec les détails des produits
    const cart = await Cart.findOne({ user: req.user.id }).populate("items.product");
    
    if (!cart || !cart.items || cart.items.length === 0) {
      return res.status(400).json({ message: "Votre panier est vide." });
    }

    // 2. Vérifier la présence de l'adresse de livraison
    const { shippingAddress, paymentMethod } = req.body;
    if (!shippingAddress || !shippingAddress.address || !shippingAddress.phone) {
      return res.status(400).json({ message: "L'adresse et le téléphone de livraison sont obligatoires." });
    }

    // 3. Préparer les articles (On filtre d'abord les produits valides pour éviter le crash 'createdBy')
    const validItems = cart.items.filter(item => item.product != null);

    if (validItems.length === 0) {
      return res.status(400).json({ message: "Les produits du panier ne sont plus disponibles." });
    }

    const items = validItems.map(item => ({
      product: item.product._id,
      quantity: item.quantity,
      price: item.product.price
    }));

    // 4. Calcul du montant et identification du vendeur
    const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    
    // ✅ PROTECTION : On récupère le vendeur à partir du premier produit VALIDE
    const sellerId = validItems[0].product.createdBy;

    // 5. Création de la commande
    const order = new Order({
      user: req.user.id,
      seller: sellerId,
      items,
      totalAmount,
      shippingAddress,
      paymentMethod: paymentMethod || "card",
      status: "pending"
    });

    await order.save();

    // 6. Vider le panier
    await Cart.findOneAndDelete({ user: req.user.id });

    res.status(201).json({ success: true, message: "Commande passée avec succès", order });

  } catch (err) {
    console.error("Erreur commande:", err.message);
    res.status(500).json({ error: "Erreur lors de la création : " + err.message });
  }
};

/**
 * @desc    Interface Acheteur : Voir ses commandes
 */
exports.getBuyerOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate("items.product")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * @desc    Interface Vendeur : Voir ses ventes
 */
exports.getSellerOrders = async (req, res) => {
  try {
    const orders = await Order.find({ seller: req.user.id })
      .populate("items.product")
      .populate("user", "firstName lastName email")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * @desc    Mettre à jour le statut d'une commande et synchroniser le catalogue (Ventes & Stock)
 */
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["pending", "paid", "preparing", "shipped", "delivered", "cancelled"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Statut invalide." });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Commande non trouvée." });

    if (order.seller.toString() !== req.user.id) {
      return res.status(403).json({ message: "Accès interdit." });
    }

    // 1. Mise à jour de la commande
    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      { status: status },
      { new: true, runValidators: true }
    );

    // 2. ✅ SYNCHRONISATION AUTOMATIQUE AVEC LE CATALOGUE
    const orderItems = order.items;

    if (status === "shipped") {
      const productIds = orderItems.map(item => item.product);
      await Product.updateMany(
        { _id: { $in: productIds } },
        { $set: { status: "shipped" } }
      );
    } 
    else if (status === "delivered") {
      // ✅ Pour chaque article livré, on augmente le compteur de ventes (soldCount)
      for (const item of orderItems) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { soldCount: item.quantity }, // ✅ Augmente les ventes par la quantité achetée
          $set: { status: "sold", available: false }
        });
      }
    } 
    else if (status === "cancelled") {
      const productIds = orderItems.map(item => item.product);
      await Product.updateMany(
        { _id: { $in: productIds } },
        { $set: { status: "public", available: true } }
      );
    }

    res.json({ success: true, message: `Statut mis à jour : ${status}`, order: updatedOrder });

  } catch (err) {
    console.error("Erreur statut:", err.message);
    res.status(500).json({ error: "Erreur lors de la mise à jour : " + err.message });
  }
};
