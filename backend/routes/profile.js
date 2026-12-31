// routes/profile.js - the logged-in guide's profile, saved in MongoDB

const express = require("express");
const GuideProfile = require("../models/GuideProfile");
const User = require("../models/User");
const requireAuth = require("../middleware/auth");

const router = express.Router();

// Every route in this file needs a valid login token
router.use(requireAuth);

// Only guides have a profile. Tourists get 403 Forbidden.
function requireGuide(req, res, next) {
  if (req.user.role !== "guide") {
    return res.status(403).json({ error: "Only guides have a profile." });
  }
  next();
}

function formatProfile(profile) {
  return {
    name: profile.name,
    city: profile.city,
    languages: profile.languages,
    phone: profile.phone,
    email: profile.email
  };
}

// GET /api/profile - returns null if the guide hasn't saved a profile yet
router.get("/", requireGuide, async (req, res) => {
  try {
    const profile = await GuideProfile.findOne({ ownerId: req.user.id });
    res.json({ profile: profile ? formatProfile(profile) : null });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not load your profile." });
  }
});

// PUT /api/profile - create the profile the first time, update it after that
router.put("/", requireGuide, async (req, res) => {
  try {
    const body = req.body || {};
    const name = String(body.name || "").trim();
    const city = String(body.city || "").trim();
    const phone = String(body.phone || "").trim();
    const languages = Array.isArray(body.languages)
      ? body.languages.map(language => String(language).trim()).filter(Boolean)
      : [];

    if (!name || !city || languages.length === 0) {
      return res.status(400).json({ error: "Name, city, and at least one language are required." });
    }

    // The email comes from the account, not from the form, so it can't be changed here
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: "Account not found." });
    }

    const profile = await GuideProfile.findOneAndUpdate(
      { ownerId: req.user.id },
      { ownerId: req.user.id, name, city, languages, phone, email: user.email },
      { upsert: true, new: true, runValidators: true }
    );

    res.json({ profile: formatProfile(profile) });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ error: "Some profile details are invalid." });
    }
    console.error(error);
    res.status(500).json({ error: "Could not save your profile." });
  }
});

module.exports = router;