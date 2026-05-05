const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: { type: String, unique: true, required: true },  password: { type: String, required: true },
  gender: String,
  height: Number,
  weight: Number,
  morphology: String,
  preferences: {
    style: [String],
    colors: [String],
    budget: Number,
    brands: [String]
  },
  profileImage: String,
  // MODIFICATION ICI : Ajout de "blocked" dans l'enum
  role: { 
    type: String, 
    enum: ["user", "admin", "blocked"], 
    default: "user" 
  },
  resetPasswordToken: String,
  resetPasswordExpire: Date
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);