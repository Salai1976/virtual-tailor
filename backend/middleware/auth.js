const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET || "virtualtailor_secret";

// ── Protect: verify JWT and attach user to req ────────────────────
const protect = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};

// ── requireRole: allow one or more roles ─────────────────────────
// Usage: requireRole("tailor")  or  requireRole("tailor", "admin")
const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({
      message: `Access denied. Required role: ${roles.join(" or ")}`,
    });
  }
  next();
};

// ── adminOnly: shorthand for requireRole("admin") ─────────────────
const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access only" });
  }
  next();
};

module.exports = { protect, requireRole, adminOnly };