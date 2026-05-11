const express = require("express");
const router = express.Router();

const Order = require("../models/Order");
const User = require("../models/User");

// GET /admin/dashboard
router.get("/dashboard", async (req, res) => {
  try {
    const orders = await Order.find().populate("customer").populate("tailor");

    const totalOrders = orders.length;

    const completed = orders.filter(o => o.status === "completed").length;
    const pending = orders.filter(o => o.status === "pending").length;
    const accepted = orders.filter(o => o.status === "accepted").length;
    const inProgress = orders.filter(o => o.status === "in_progress").length;

    const customers = await User.countDocuments({ role: "customer" });
    const tailors = await User.countDocuments({ role: "tailor" });

    // ✅ THIS IS WHAT I WAS TALKING ABOUT
    res.json({
      totalOrders,
      completed,
      pending,
      accepted,
      inProgress,
      customers,
      tailors,
      recentOrders: orders.slice(-5)
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;