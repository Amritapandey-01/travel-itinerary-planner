// models/Trip.js - the shape of a trip and its activities in MongoDB

const mongoose = require("mongoose");

// Activities live inside the trip document, so one read returns the whole itinerary
const activitySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  dayNumber: { type: Number, required: true, min: 1 },
  time: { type: String, default: "" },
  location: { type: String, default: "", trim: true },
  cost: { type: Number, default: 0, min: 0 },
  notes: { type: String, default: "", trim: true }
});

const tripSchema = new mongoose.Schema(
  {
    // Links the trip to the user who owns it
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    destination: { type: String, required: true, trim: true },
    startDate: { type: String, required: true }, // YYYY-MM-DD, the same format as the date inputs
    endDate: { type: String, required: true },
    activities: { type: [activitySchema], default: [] }
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

module.exports = mongoose.model("Trip", tripSchema);