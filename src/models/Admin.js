const mongoose = require("mongoose");

const adminSchema = new mongoose.Schema({
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true 
  },
  password: { 
    type: String, 
    required: true 
  },
  role: { 
    type: String, 
    default: "admin" 
  },
  // ✅ CHAMPS AJOUTÉS POUR LE MOT DE PASSE OUBLIÉ
  resetPasswordToken: String,
  resetPasswordExpire: Date
}, { timestamps: true });

module.exports = mongoose.model("Admin", adminSchema);