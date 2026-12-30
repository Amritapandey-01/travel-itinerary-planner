// models/Package.js - the shape of a guide's tour package in MongoDB

const mongoose = require("mongoose");

// Activities live inside the package document, the same way trips store theirs
const activitySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  dayNumber: { type: Number, required: true, min: 1 },
  time: { type: String, default: "" },
  location: { type: String, default: "", trim: true },
  cost: { type: Number, default: 0, min: 0 },
  notes: { type: String, default: "", trim: true }
});

const packageSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    guideName: { type: String, default: "Local guide" },
    title: { type: String, required: true, trim: true },
    destination: { type: String, required: true, trim: true },
    days: { type: Number, required: true, min: 1, max: 30 },
    price: { type: Number, required: true, min: 0 },
    published: { type: Boolean, default: false },
    activities: { type: [activitySchema], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Package", packageSchema);