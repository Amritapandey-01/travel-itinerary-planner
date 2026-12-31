// models/GuideProfile.js - one profile per guide, stored in MongoDB

const mongoose = require("mongoose");

const guideProfileSchema = new mongoose.Schema(
  {
    // unique means each guide can have only one profile
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    name: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    languages: { type: [String], default: [] },
    phone: { type: String, default: "", trim: true },
    email: { type: String, required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("GuideProfile", guideProfileSchema);