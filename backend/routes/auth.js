const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const Inventory = require("../models/Inventory");

// ✅ Helper: Generate JWT
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role, baseId: user.baseId || null },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
};

// ✅ REGISTER ROUTE
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role, baseId } = req.body;

    // Basic validation
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const allowedRoles = ["admin", "logistics", "commander"];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ message: "Invalid role." });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters." });
    }

    const emailNorm = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: emailNorm });
    if (existing) {
      return res.status(409).json({ message: "Email already registered." });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Validate baseId if provided
    let base = null;
    if (baseId) {
      if (!mongoose.Types.ObjectId.isValid(baseId)) {
        return res.status(400).json({ message: "Invalid baseId." });
      }
      base = baseId;
    }

    const user = await User.create({
      name: name.trim(),
      email: emailNorm,
      passwordHash,
      role,
      baseId: base,
    });

    const token = generateToken(user);

    res.status(201).json({
      message: "Registered successfully.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        baseId: user.baseId,
      },
    });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ message: "Email already registered." });
    }
    res.status(500).json({ message: "Registration error", error: err.message });
  }
});

// ✅ LOGIN ROUTE
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const emailTrimmed = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: emailTrimmed });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = generateToken(user);

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        baseId: user.baseId,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Login error", error: err.message });
  }
});

// ✅ SEED ADMIN
router.post("/seed-admin", async (req, res) => {
  try {
    const hash = await bcrypt.hash("admin123", 10);
    const user = await User.create({
      email: "admin@example.com",
      passwordHash: hash,
      role: "admin",
      baseId: "64edbe123abc4567890def12",
    });
    res.json({ message: "Admin user created", user });
  } catch (err) {
    res.status(500).json({ message: "Error creating admin user", error: err.message });
  }
});

// ✅ SEED LOGISTICS
router.post("/seed-logistics", async (req, res) => {
  try {
    const hash = await bcrypt.hash("admin123", 10);
    const user = await User.create({
      email: "logi@example.com",
      passwordHash: hash,
      role: "logistics",
      baseId: "64edbe123abc4567890def12",
    });
    res.json({ message: "Logistics user created", user });
  } catch (err) {
    res.status(500).json({ message: "Error creating logistics user", error: err.message });
  }
});

// ✅ SEED COMMANDER
router.post("/seed-commander", async (req, res) => {
  try {
    const hash = await bcrypt.hash("admin123", 10);
    const user = await User.create({
      email: "commander@example.com",
      passwordHash: hash,
      role: "commander",
      baseId: "64edbe123abc4567890def12",
    });
    res.json({ message: "Commander user created", user });
  } catch (err) {
    res.status(500).json({ message: "Error creating commander user", error: err.message });
  }
});

// ✅ SEED INVENTORY
router.post("/seed-inventory", async (req, res) => {
  try {
    const items = [
      {
        assetType: "Rifle",
        openingBalance: 100,
        purchases: 30,
        transferIn: 10,
        transferOut: 5,
        assigned: 25,
        expended: 2,
        closingBalance: 108,
        baseId: "64edbe123abc4567890def12",
      },
      {
        assetType: "Ammo",
        openingBalance: 200,
        purchases: 100,
        transferIn: 20,
        transferOut: 10,
        assigned: 80,
        expended: 15,
        closingBalance: 215,
        baseId: "64edbe123abc4567890def12",
      },
    ];

    await Inventory.insertMany(items);
    res.json({ message: "Seeded successfully!" });
  } catch (err) {
    res.status(500).json({ message: "Seeding error", error: err.message });
  }
});

module.exports = router;
