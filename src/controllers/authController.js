const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const User = require("../models/User");
const Admin = require("../models/Admin");

/**
 * 1. INSCRIPTION (Utilisateurs standards)
 */
exports.register = async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;
    const normalizedEmail = email.toLowerCase();
    
    const existing = await User.findOne({ email: normalizedEmail }) || await Admin.findOne({ email: normalizedEmail });
    if (existing) return res.status(400).json({ message: "Cet email est déjà utilisé" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      ...req.body,
      email: normalizedEmail,
      password: hashedPassword,
      role: "user",
      // Initialisation des champs Chatbot
      chatQuestionsUsed: 0,
      isPremiumChat: false,
      premiumUntil: null
    });

    await newUser.save();
    res.status(201).json({ message: "Compte créé avec succès" });
  } catch (err) {
    res.status(500).json({ message: "Erreur lors de l'inscription", error: err.message });
  }
};

/**
 * 2. CONNEXION INTELLIGENTE (Améliorée avec données Chatbot)
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase();

    // Recherche dans Admin ou User
    let account = await Admin.findOne({ email: normalizedEmail });
    if (!account) {
      account = await User.findOne({ email: normalizedEmail });
    }
    
    if (!account) {
      return res.status(401).json({ message: "Email ou mot de passe incorrect" });
    }

    // Vérification si bloqué
    if (account.role === "blocked") {
      return res.status(403).json({ message: "Ce compte a été bloqué." });
    }

    // Vérification mot de passe
    const isMatch = await bcrypt.compare(password, account.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Email ou mot de passe incorrect" });
    }

    // Vérification automatique de l'expiration Premium lors du login
    if (account.isPremiumChat && account.premiumUntil && new Date(account.premiumUntil) < new Date()) {
        account.isPremiumChat = false;
        await account.save();
    }

    // Génération du Token
    const token = jwt.sign(
      { id: account._id, role: account.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Réponse complète incluant les infos Premium pour Flutter
    res.json({ 
      success: true,
      token, 
      user: {
        id: account._id,
        firstName: account.firstName,
        lastName: account.lastName,
        email: account.email,
        role: account.role,
        profileImage: account.profileImage,
        // ✅ NOUVEAU : Transmission des infos Chatbot à l'App
        chatQuestionsUsed: account.chatQuestionsUsed || 0,
        isPremiumChat: account.isPremiumChat || false,
        premiumUntil: account.premiumUntil || null
      }
    });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};

/**
 * 3. MOT DE PASSE OUBLIÉ (Génération Code à 4 chiffres)
 */
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const normalizedEmail = email.toLowerCase();
    
    const account = await User.findOne({ email: normalizedEmail }) || await Admin.findOne({ email: normalizedEmail });
    
    if (!account) return res.status(404).json({ message: "Aucun compte associé à cet email" });

    // GÉNÉRATION DU CODE À 4 CHIFFRES
    const otpCode = Math.floor(1000 + Math.random() * 9000).toString();
    
    account.resetPasswordToken = otpCode;
    account.resetPasswordExpire = Date.now() + 600000; // Valable 10 minutes
    await account.save();

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    });

    await transporter.sendMail({
      from: `"SmartFit Support" <${process.env.EMAIL_USER}>`,
      to: account.email,
      subject: "Code de récupération SmartFit",
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 400px; margin: auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px; text-align: center;">
          <h2 style="color: #3D2C8D; margin-bottom: 20px;">Récupération de compte</h2>
          <p style="color: #666;">Utilisez le code ci-dessous pour réinitialiser votre mot de passe. Ce code expire dans 10 minutes.</p>
          <div style="background: #f4f4f9; padding: 20px; margin: 20px 0; border-radius: 8px;">
            <span style="font-size: 32px; font-weight: bold; color: #E75480; letter-spacing: 10px;">${otpCode}</span>
          </div>
          <p style="font-size: 12px; color: #999;">Si vous n'avez pas demandé ce code, ignorez cet email.</p>
        </div>
      `
    });

    res.json({ message: "Code de vérification envoyé par email" });
  } catch (err) {
    res.status(500).json({ message: "Erreur lors de l'envoi du code", error: err.message });
  }
};

/**
 * 4. RÉINITIALISATION EFFECTIVE
 */
exports.resetPassword = async (req, res) => {
  try {
    const { otp, email, newPassword } = req.body;

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const filter = { 
      email: email.toLowerCase(),
      resetPasswordToken: otp, 
      resetPasswordExpire: { $gt: Date.now() } 
    };
    
    const update = { 
      $set: { password: hashedPassword },
      $unset: { resetPasswordToken: 1, resetPasswordExpire: 1 } 
    };

    let account = await User.findOneAndUpdate(filter, update, { new: true }) 
               || await Admin.findOneAndUpdate(filter, update, { new: true });

    if (!account) return res.status(400).json({ message: "Le code est incorrect ou a expiré" });

    res.json({ message: "Mot de passe réinitialisé avec succès !" });
  } catch (err) {
    res.status(500).json({ message: "Erreur lors de la réinitialisation", error: err.message });
  }
};

/**
 * 5. CHANGER LE MOT DE PASSE (Authentifié)
 */
exports.changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const { id, role } = req.user; 

    let account = (role === "admin") ? await Admin.findById(id) : await User.findById(id);
    if (!account) return res.status(404).json({ message: "Compte introuvable" });

    const isMatch = await bcrypt.compare(oldPassword, account.password);
    if (!isMatch) return res.status(400).json({ message: "L'ancien mot de passe est incorrect" });

    account.password = await bcrypt.hash(newPassword, 10);
    await account.save();

    res.json({ message: "Votre mot de passe a été mis à jour" });
  } catch (err) {
    res.status(500).json({ message: "Erreur technique", error: err.message });
  }
};