const mongoose = require("mongoose");

const measurementSchema = new mongoose.Schema({
  chest:   Number,
  waist:   Number,
  hips:    Number,
  length:  Number,
  sleeve:  Number,
}, { _id: false });

const orderSchema = new mongoose.Schema({
  customer:     { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  tailor:       { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  garmentType:  { type: String, required: true },
  measurements: { type: measurementSchema },
  notes:        { type: String },
  status: {
    type: String,
    enum: ["pending", "accepted", "in_progress", "completed", "cancelled"],
    default: "pending"
  },
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);