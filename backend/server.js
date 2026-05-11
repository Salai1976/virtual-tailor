const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const authRoutes      = require("./routes/auth");
const orderRoutes     = require("./routes/orders");
const tailorRoutes    = require("./routes/tailors");
const adminRoutes     = require("./routes/admin");
const portfolioRoutes = require("./routes/portfolio");


const app = express();

// ── Middleware ────────────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: "20mb" }));        // ← needed for base64 images
app.use(express.urlencoded({ extended: true, limit: "20mb" }));
app.use(express.static(path.join(__dirname, "../frontend")));
app.use("/portfolio", require("./routes/portfolio"));
// ── MongoDB ───────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/virtual_tailor";
mongoose.connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB error:", err));

// ── Routes ────────────────────────────────────────────────────────
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));

app.use("/api/auth",      authRoutes);
app.use("/api/orders",    orderRoutes);
app.use("/api/tailors",   tailorRoutes);
app.use("/api/admin",     adminRoutes);
app.use("/api/portfolio", portfolioRoutes);

// ── Admin dashboard shortcut ──────────────────────────────────────
const Order     = require("./models/Order");
const User      = require("./models/User");
const { protect, requireRole } = require("./middleware/auth");

app.get("/api/admin/dashboard", protect, requireRole("admin"), async (req, res) => {
  try {
    const [orders, customers, tailors] = await Promise.all([
      Order.find().populate("customer", "name").sort({ createdAt: -1 }),
      User.countDocuments({ role: "customer" }),
      User.countDocuments({ role: "tailor" }),
    ]);

    const counts = { pending:0, accepted:0, in_progress:0, completed:0 };
    orders.forEach(o => { if (counts[o.status] !== undefined) counts[o.status]++; });

    res.json({
      totalOrders:  orders.length,
      completed:    counts.completed,
      pending:      counts.pending,
      accepted:     counts.accepted,
      inProgress:   counts.in_progress,
      customers,
      tailors,
      recentOrders: orders.slice(0, 5),
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to load dashboard" });
  }
});

// ── Serve frontend for all non-API routes ─────────────────────────
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));