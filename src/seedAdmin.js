// seedAdmin.js
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const Admin = require("./src/models/Admin");

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const hashedPassword = await bcrypt.hash("admin123", 10);
  await Admin.create({
    email: "admin@smartfit.com",
    password: hashedPassworda
  });
  console.log("✅ Admin créé !");
  process.exit();
}).catch(err => console.log(err));