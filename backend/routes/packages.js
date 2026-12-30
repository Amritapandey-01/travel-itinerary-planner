// routes/packages.js - guide packages: create, edit, publish, and the tourist browse list

const express = require("express");
const mongoose = require("mongoose");
const Package = require("../models/Package");
const User = require("../models/User");
const requireAuth = require("../middleware/auth");

const router = express.Router();

// Every route in this file needs a valid login token
router.use(requireAuth);

// Only guides can create and manage packages. Anyone else gets 403 Forbidden.
function requireGuide(req, res, next) {
  if (req.user.role !== "guide") {
    return res.status(403).json({ error: "Only guides can manage tour packages." });
  }
  next();
}

// Convert a saved package into the shape the front-end pages expect
function formatPackage(pkg) {
  return {
    id: pkg._id.toString(),
    guideName: pkg.guideName,
    title: pkg.title,
    destination: pkg.destination,
    days: pkg.days,
    price: pkg.price,
    published: pkg.published,
    activities: pkg.activities.map(activity => ({
      id: activity._id.toString(),
      title: activity.title,
      dayNumber: activity.dayNumber,
      time: activity.time,
      location: activity.location,
      cost: activity.cost,
      notes: activity.notes
    }))
  };
}

// Check the package fields. Returns an error message, or null if everything is valid.
function checkPackageFields(body) {
  const title = String(body.title || "").trim();
  const destination = String(body.destination || "").trim();
  const days = Number(body.days);
  const price = Number(body.price);

  if (!title || !destination) {
    return "Title and destination are required.";
  }
  if (!Number.isInteger(days) || days < 1 || days > 30) {
    return "Duration must be a whole number of days from 1 to 30.";
  }
  if (!Number.isFinite(price) || price < 0) {
    return "Price cannot be negative.";
  }
  return null;
}

// Clean one activity from the request. An existing id is kept; a new activity gets a new id.
function cleanActivity(activity) {
  const id = mongoose.isValidObjectId(activity.id) ? activity.id : new mongoose.Types.ObjectId();
  return {
    _id: id,
    title: String(activity.title || "").trim(),
    dayNumber: Number(activity.dayNumber),
    time: String(activity.time || ""),
    location: String(activity.location || "").trim(),
    cost: Number(activity.cost) || 0,
    notes: String(activity.notes || "").trim()
  };
}

// Find a package only if the logged-in guide owns it. Otherwise return null, which becomes a 404.
async function findOwnedPackage(packageId, userId) {
  if (!mongoose.isValidObjectId(packageId)) {
    return null;
  }
  return Package.findOne({ _id: packageId, ownerId: userId });
}

// Send a clear message for bad data, and a generic one for anything unexpected
function sendError(res, error, fallbackMessage) {
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ error: "Some package details are invalid." });
  }
  console.error(error);
  return res.status(500).json({ error: fallbackMessage });
}

// GET /api/packages/published - every published package, for tourists to browse.
// This route is declared before "/:id", so Express doesn't read "published" as an id.
router.get("/published", async (req, res) => {
  try {
    const packages = await Package.find({ published: true }).sort({ createdAt: -1 });
    res.json({ packages: packages.map(formatPackage) });
  } catch (error) {
    sendError(res, error, "Could not load itineraries.");
  }
});

// GET /api/packages/mine - the logged-in guide's packages, drafts included
router.get("/mine", requireGuide, async (req, res) => {
  try {
    const packages = await Package.find({ ownerId: req.user.id }).sort({ createdAt: -1 });
    res.json({ packages: packages.map(formatPackage) });
  } catch (error) {
    sendError(res, error, "Could not load your packages.");
  }
});

// GET /api/packages/:id - one package, if the guide owns it
router.get("/:id", requireGuide, async (req, res) => {
  try {
    const pkg = await findOwnedPackage(req.params.id, req.user.id);
    if (!pkg) {
      return res.status(404).json({ error: "Package not found." });
    }
    res.json({ package: formatPackage(pkg) });
  } catch (error) {
    sendError(res, error, "Could not load this package.");
  }
});

// POST /api/packages - create a draft package
router.post("/", requireGuide, async (req, res) => {
  try {
    const body = req.body || {};
    const error = checkPackageFields(body);
    if (error) {
      return res.status(400).json({ error });
    }

    // Store the guide's name on the package, so tourists can see who made it
    const guide = await User.findById(req.user.id);

    const pkg = await Package.create({
      ownerId: req.user.id,
      guideName: guide ? guide.name : "Local guide",
      title: String(body.title).trim(),
      destination: String(body.destination).trim(),
      days: Number(body.days),
      price: Number(body.price),
      published: false,
      activities: []
    });

    res.status(201).json({ package: formatPackage(pkg) });
  } catch (error) {
    sendError(res, error, "Could not create the package.");
  }
});

// PUT /api/packages/:id - save changes, including publishing. The request sends the whole package.
router.put("/:id", requireGuide, async (req, res) => {
  try {
    const pkg = await findOwnedPackage(req.params.id, req.user.id);
    if (!pkg) {
      return res.status(404).json({ error: "Package not found." });
    }

    const body = req.body || {};
    const error = checkPackageFields(body);
    if (error) {
      return res.status(400).json({ error });
    }

    const activities = (body.activities || []).map(cleanActivity);
    const publish = Boolean(body.published);

    // A package with no activities would show tourists nothing useful
    if (publish && activities.length === 0) {
      return res.status(400).json({ error: "Add at least one activity before publishing." });
    }

    pkg.title = String(body.title).trim();
    pkg.destination = String(body.destination).trim();
    pkg.days = Number(body.days);
    pkg.price = Number(body.price);
    pkg.published = publish;
    pkg.activities = activities;
    await pkg.save();

    res.json({ package: formatPackage(pkg) });
  } catch (error) {
    sendError(res, error, "Could not save the package.");
  }
});

module.exports = router;