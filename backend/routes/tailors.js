const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Portfolio = require("../models/Portfolio");
const { protect } = require("../middleware/auth");

// GET /api/tailors — list all tailors (public)
router.get("/", async (req, res) => {
  try {
    const tailors = await User.find({ role: "tailor" }).select("-password");
    res.json(tailors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/tailors/:id/portfolio — get a tailor's portfolio
router.get("/:id/portfolio", async (req, res) => {
  try {
    const items = await Portfolio.find({ tailor: req.params.id });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/tailors/portfolio — tailor uploads a portfolio item
router.post("/portfolio", protect, async (req, res) => {
  try {
    const { imageUrl, caption, garmentType } = req.body;
    const item = await Portfolio.create({
      tailor: req.user.id,
      imageUrl,
      caption,
      garmentType,
    });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/tailors/profile — tailor updates their profile
router.patch("/profile", protect, async (req, res) => {
  try {
    const { name, specialty, city, experience, bio } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, specialty, city, experience, bio },
      { new: true }
    ).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;