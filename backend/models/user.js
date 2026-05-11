const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  name:       { type: String, required: true, trim: true },
  email:      { type: String, required: true, unique: true, lowercase: true },
  password:   { type: String, required: true },
  role:       { type: String, enum: ["customer", "tailor", "admin"], default: "customer" },
  specialty:  { type: String, default: "" },
  city:       { type: String, default: "" },
  experience: { type: Number, default: 0 },
  bio:        { type: String, default: "" },
  approved:   { type: Boolean, default: true },
}, { timestamps: true });

// ✅ Hash password automatically — only when it has been changed
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

module.exports = mongoose.model("User", userSchema);