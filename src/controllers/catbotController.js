const User = require("../models/User");

exports.incrementChatCount = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "Utilisateur non trouvé" });

    if (!user.isPremiumChat) {
      user.chatQuestionsUsed += 1;
      await user.save();
    }
    res.json({ success: true, chatQuestionsUsed: user.chatQuestionsUsed, isPremium: user.isPremiumChat });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};