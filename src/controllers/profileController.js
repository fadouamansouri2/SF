const User = require("../models/User");

// Obtenir les informations du profil connecté
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "Utilisateur non trouvé" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
// Mettre à jour les informations et préférences
exports.updateProfile = async (req, res) => {
  try {
    // ✅ Ajout de "gender" dans la récupération des données du corps de la requête
    const { 
      firstName, lastName, gender, height, weight, morphology, preferences, profileImage 
    } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      {
        $set: {
          firstName,lastName,gender, height,weight,morphology,preferences,profileImage
        }
      },
      { new: true, runValidators: true }
    ).select("-password");

    res.json({ message: "Profil mis à jour avec succès", user: updatedUser });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};