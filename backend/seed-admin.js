const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

mongoose.connect("mongodb://localhost:27017/virtual_tailor").then(async () => {
  const hashed = await bcrypt.hash("admin123", 10);
  await User.findOneAndUpdate(
    { email: "admin@virtualtailor.com" },
    { name: "Admin", email: "admin@virtualtailor.com", password: hashed, role: "admin" },
    { upsert: true, new: true }
  );
  console.log("✅ Admin created: admin@virtualtailor.com / admin123");
  mongoose.disconnect();
});