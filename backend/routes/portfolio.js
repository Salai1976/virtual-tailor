const express = require("express");
const Portfolio = require("../models/Portfolio");
const { protect, requireRole } = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

// ── POST /api/portfolio  (tailor uploads a portfolio item) ────────
router.post("/", protect, upload.single("image"), async (req, res) => {
  try {
    const { image, category, caption } = req.body;

    if (!image) {
      return res.status(400).json({ message: "Image is required" });
    }

    // Basic size check — base64 of 10MB ≈ 13.3MB string
    if (image.length > 14_000_000) {
      return res.status(400).json({ message: "Image too large. Max 10MB." });
    }

    const item = await Portfolio.create({
      tailor: req.user.id,
      image,
      category: category || "Other",
      caption:  caption  || "",
    });

    const populated = await item.populate("tailor", "name specialty");
    res.status(201).json(populated);
  } catch (err) {
    console.error("Portfolio upload error:", err);
    res.status(500).json({ message: "Upload failed" });
  }
});

// ── GET /api/portfolio  (public — all items for gallery) ──────────
router.get("/", async (req, res) => {
  try {
    const items = await Portfolio.find()
      .populate("tailor", "name specialty city")
      .sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: "Failed to load portfolio" });
  }
});

// ── GET /api/portfolio/mine  (tailor sees only their items) ───────
router.get("/mine", protect, requireRole("tailor"), async (req, res) => {
  try {
    const items = await Portfolio.find({ tailor: req.user.id })
      .sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: "Failed to load your portfolio" });
  }
});

// ── DELETE /api/portfolio/:id  (tailor deletes own / admin deletes any) ──
router.delete("/:id", protect, async (req, res) => {
  try {
    const item = await Portfolio.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });

    const isOwner = String(item.tailor) === String(req.user.id);
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Not authorised to delete this item" });
    }

    await item.deleteOne();
    res.json({ message: "Item deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete item" });
  }
});

module.exports = router;