const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const JWT_SECRET = process.env.JWT_SECRET || "virtualtailor_secret";

function signToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

function userPayload(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    specialty: user.specialty || ""
  };
}

// ── GET /api/auth/create-admin ────────────────────────────────────
router.get("/create-admin", async (req, res) => {
  try {
    const existing = await User.findOne({ email: "admin@virtualtailor.com" });
    if (existing) return res.json({ message: "Admin already exists" });

    // ✅ Don't pre-hash here — let the User model's pre-save hook handle it
    const admin = new User({
      name: "Admin",
      email: "admin@virtualtailor.com",
      password: "admin123",
      role: "admin"
    });
    await admin.save();
    res.json({ message: "Admin created", email: "admin@virtualtailor.com", password: "admin123" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST /api/auth/register ───────────────────────────────────────
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role, specialty } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: "Name, email and password are required" });

    if (password.length < 6)
      return res.status(400).json({ message: "Password must be at least 6 characters" });

    const existing = await User.findOne({ email });
    if (existing)
      return res.status(400).json({ message: "Email already registered" });

    const allowedRoles = ["customer", "tailor"];
    const userRole = allowedRoles.includes(role) ? role : "customer";

    // ✅ Don't pre-hash — User model pre-save hook hashes automatically
    const user = await User.create({
      name,
      email,
      password,          // plain text — model will hash it
      role: userRole,
      specialty: specialty || ""
    });

    // ✅ Return token immediately so user is logged in after register
    const token = signToken(user);
    res.status(201).json({ token, user: userPayload(user) });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST /api/auth/login ──────────────────────────────────────────
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: "Email and password are required" });

    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ message: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.status(400).json({ message: "Invalid credentials" });

    const token = signToken(user);
    res.json({ token, user: userPayload(user) });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/auth/me ──────────────────────────────────────────────
router.get("/me", async (req, res) => {
  try {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith("Bearer "))
      return res.status(401).json({ message: "No token" });

    const decoded = jwt.verify(auth.split(" ")[1], JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json(userPayload(user));
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
});

module.exports = router;