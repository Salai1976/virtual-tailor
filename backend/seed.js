const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Order = require("./models/Order");
const Portfolio = require("./models/Portfolio");

const MONGO_URI = "mongodb://localhost:27017/virtual_tailor";

// ── Small real placeholder images as base64 data URLs ──────────────
// These are tiny 1x1 colored PNGs encoded as base64 — they display
// as colored boxes in the portfolio grid and prove the image pipeline works.
// Replace with real base64 images later.

function colorPng(hex) {
  // Returns a data URL for a 300x400 solid-color PNG using Canvas-free base64
  // We use a real minimal PNG binary for a 1x1 pixel, scaled by CSS
  const colors = {
    red:    "data:image/svg+xml;base64," + Buffer.from(`<svg xmlns='http://www.w3.org/2000/svg' width='300' height='400'><rect width='300' height='400' fill='${hex}'/><text x='150' y='200' font-size='22' fill='white' text-anchor='middle' dominant-baseline='middle' font-family='sans-serif'>${hex}</text></svg>`).toString("base64"),
  };
  return "data:image/svg+xml;base64," + Buffer.from(
    `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='400'><rect width='300' height='400' fill='${hex}'/><text x='150' y='200' font-size='18' fill='white' text-anchor='middle' dominant-baseline='middle' font-family='sans-serif'>Sample</text></svg>`
  ).toString("base64");
}

const SAMPLE_IMAGES = {
  bridal:   colorPng("#8B1A1A"),   // deep red
  saree:    colorPng("#4A235A"),   // purple
  lehenga:  colorPng("#C0392B"),   // crimson
  anarkali: colorPng("#1A5276"),   // navy
  suit:     colorPng("#1C2833"),   // dark
  sherwani: colorPng("#7D6608"),   // gold
};

const seed = async () => {
  await mongoose.connect(MONGO_URI);
  console.log("✅ Connected to MongoDB");

  await User.deleteMany({});
  await Order.deleteMany({});
  await Portfolio.deleteMany({});
  console.log("🗑️  Cleared existing data");

  const hashed = await bcrypt.hash("password123", 10);

  // ── ADMIN ──────────────────────────────────────────────────────────
  await User.create({
    name: "Admin",
    email: "admin@virtualtailor.com",
    password: hashed,
    role: "admin",
  });

  // ── TAILORS ────────────────────────────────────────────────────────
  const [rajan, meena, arjun] = await User.insertMany([
    {
      name: "Rajan K.",
      email: "rajan@tailor.com",
      password: hashed,
      role: "tailor",
      specialty: "Bridal, Ethnic",
      city: "Chennai, Tamil Nadu",
      experience: 5,
      bio: "Specialist in bridal and ethnic wear with 5 years of experience.",
    },
    {
      name: "Meena S.",
      email: "meena@tailor.com",
      password: hashed,
      role: "tailor",
      specialty: "Lehenga, Saree Blouse",
      city: "Coimbatore, Tamil Nadu",
      experience: 8,
      bio: "Expert in South Indian traditional garments and modern fusion styles.",
    },
    {
      name: "Arjun P.",
      email: "arjun@tailor.com",
      password: hashed,
      role: "tailor",
      specialty: "Formal Suits, Sherwanis",
      city: "Bangalore, Karnataka",
      experience: 6,
      bio: "Crafting sharp formal suits and elegant sherwanis for over 6 years.",
    },
  ]);

  // ── CUSTOMERS ──────────────────────────────────────────────────────
  const [priya, aisha, kavya, divya] = await User.insertMany([
    { name: "Priya M.",  email: "priya@customer.com",  password: hashed, role: "customer" },
    { name: "Aisha R.",  email: "aisha@customer.com",  password: hashed, role: "customer" },
    { name: "Kavya S.",  email: "kavya@customer.com",  password: hashed, role: "customer" },
    { name: "Divya N.",  email: "divya@customer.com",  password: hashed, role: "customer" },
  ]);

  console.log("👥 Users created");

  // ── ORDERS ─────────────────────────────────────────────────────────
  await Order.insertMany([
    {
      customer: priya._id,
      tailor: rajan._id,
      garmentType: "Lehenga",
      measurements: { chest: 34, waist: 28, hip: 36, inseam: 42, shoulder: 14 },
      description: "Dark red with gold embroidery, for wedding reception.",
      status: "pending",
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    },
    {
      customer: aisha._id,
      tailor: meena._id,
      garmentType: "Salwar Kameez",
      measurements: { chest: 36, waist: 30, hip: 38, inseam: 44, shoulder: 15 },
      description: "Light blue fabric, simple embroidery on neckline.",
      status: "in_progress",
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
    {
      customer: kavya._id,
      tailor: rajan._id,
      garmentType: "Saree Blouse",
      measurements: { chest: 32, waist: 26, hip: 34, inseam: 18, shoulder: 13 },
      description: "Silk blouse, deep neck, matching with Kanjeevaram saree.",
      status: "completed",
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    },
    {
      customer: divya._id,
      tailor: arjun._id,
      garmentType: "Sherwani",
      measurements: { chest: 40, waist: 34, hip: 40, inseam: 48, shoulder: 17 },
      description: "Cream sherwani with gold buttons for groom.",
      status: "accepted",
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
    {
      customer: priya._id,
      tailor: meena._id,
      garmentType: "Anarkali Suit",
      measurements: { chest: 34, waist: 28, hip: 36, inseam: 52, shoulder: 14 },
      description: "Floral print, floor length, for Diwali party.",
      status: "completed",
      createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    },
    {
      customer: aisha._id,
      tailor: arjun._id,
      garmentType: "Formal Suit",
      measurements: { chest: 38, waist: 32, hip: 38, inseam: 46, shoulder: 16 },
      description: "Navy blue 2-piece suit for office presentation.",
      status: "completed",
      createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    },
    {
      customer: kavya._id,
      tailor: meena._id,
      garmentType: "Lehenga",
      measurements: { chest: 32, waist: 26, hip: 34, inseam: 40, shoulder: 13 },
      description: "Pink and silver lehenga for engagement ceremony.",
      status: "pending",
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    },
    {
      customer: divya._id,
      tailor: rajan._id,
      garmentType: "Churidar",
      measurements: { chest: 36, waist: 30, hip: 38, inseam: 54, shoulder: 15 },
      description: "Cotton churidar, casual daily wear, light green.",
      status: "in_progress",
      createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    },
  ]);

  console.log("📦 Orders created");

  // ── PORTFOLIO ──────────────────────────────────────────────────────
  // ✅ FIX: field names match the Portfolio model exactly:
  //    "image"    (not imageUrl)
  //    "category" (not garmentType)
  await Portfolio.insertMany([
    {
      tailor:   rajan._id,
      image:    SAMPLE_IMAGES.bridal,          // ✅ correct field name
      category: "Bridal Wear",                 // ✅ correct field name
      caption:  "Hand-embroidered bridal lehenga in deep red silk",
    },
    {
      tailor:   rajan._id,
      image:    SAMPLE_IMAGES.saree,
      category: "Saree Blouse",
      caption:  "Custom silk saree blouse with zardosi work",
    },
    {
      tailor:   meena._id,
      image:    SAMPLE_IMAGES.lehenga,
      category: "Lehenga",
      caption:  "Pink and gold Lehenga Choli for wedding season",
    },
    {
      tailor:   meena._id,
      image:    SAMPLE_IMAGES.anarkali,
      category: "Kurta / Ethnic",
      caption:  "Floral Anarkali suit with mirror work",
    },
    {
      tailor:   arjun._id,
      image:    SAMPLE_IMAGES.suit,
      category: "Formal Suit",
      caption:  "Tailored navy formal suit for corporate events",
    },
    {
      tailor:   arjun._id,
      image:    SAMPLE_IMAGES.sherwani,
      category: "Other",
      caption:  "Ivory sherwani with gold thread embroidery",
    },
  ]);

  console.log("🖼️  Portfolio items created");

  console.log("\n🎉 Seed complete! Login credentials (all use password123):");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("👑 Admin   → admin@virtualtailor.com");
  console.log("🪡 Tailor  → rajan@tailor.com");
  console.log("🪡 Tailor  → meena@tailor.com");
  console.log("🪡 Tailor  → arjun@tailor.com");
  console.log("👗 Customer→ priya@customer.com");
  console.log("👗 Customer→ aisha@customer.com");
  console.log("👗 Customer→ kavya@customer.com");
  console.log("👗 Customer→ divya@customer.com");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  mongoose.disconnect();
});