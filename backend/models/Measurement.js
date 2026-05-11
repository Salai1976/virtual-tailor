const mongoose = require("mongoose");

const measurementSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  chest: Number,
  waist: Number,
  shoulder: Number,
  hip: Number,
  inseam: Number
}, { timestamps: true });

module.exports = mongoose.model("Measurement", measurementSchema);