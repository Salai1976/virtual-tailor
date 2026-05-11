const mongoose = require("mongoose");

const portfolioSchema = new mongoose.Schema({
  tailor:   { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  image:    { type: String, required: true },
  category: { type: String, default: "Other" },
  caption:  { type: String, default: "" },
}, { timestamps: true });

module.exports = mongoose.model("Portfolio", portfolioSchema);