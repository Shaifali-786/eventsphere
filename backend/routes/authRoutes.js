const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { protect } = require("../middleware/auth");
const { signToken } = require("../utils/tokens");

const router = express.Router();

const safeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  interests: user.interests,
  savedEvents: user.savedEvents
});

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role = "attendee", interests = [] } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }

    if (!["attendee", "organiser", "admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: "Email is already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash, role, interests });

    res.status(201).json({ token: signToken(user), user: safeUser(user) });
  } catch (error) {
    res.status(500).json({ message: "Registration failed", error: error.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({ token: signToken(user), user: safeUser(user) });
  } catch (error) {
    res.status(500).json({ message: "Login failed", error: error.message });
  }
});

router.get("/me", protect, async (req, res) => {
  res.json({ user: safeUser(req.user) });
});

router.patch("/me", protect, async (req, res) => {
  const { interests = [], savedEvents } = req.body;
  req.user.interests = interests;
  if (Array.isArray(savedEvents)) {
    req.user.savedEvents = savedEvents;
  }
  await req.user.save();
  res.json({ user: safeUser(req.user) });
});

module.exports = router;
