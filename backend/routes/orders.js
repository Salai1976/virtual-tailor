const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const { protect } = require("../middleware/auth");

// POST /api/orders — customer places order
router.post("/", protect, async (req, res) => {
  try {
    const { tailorId, garmentType, measurements, notes } = req.body;
    const order = await Order.create({
      customer: req.user.id,
      tailor: tailorId,
      garmentType,
      measurements,
      notes,
    });
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/orders/my — get current user's orders
router.get("/my", protect, async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user.id }).populate("tailor", "name");
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/orders/tailor — tailor sees their assigned orders
router.get("/tailor", protect, async (req, res) => {
  try {
    const orders = await Order.find({ tailor: req.user.id }).populate("customer", "name email");
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/orders/:id/status — tailor updates order status
router.patch("/:id/status", protect, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;