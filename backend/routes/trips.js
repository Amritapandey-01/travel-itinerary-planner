// routes/trips.js - create, read, update, and delete the logged-in user's trips

const express = require("express");
const mongoose = require("mongoose");
const Trip = require("../models/Trip");
const requireAuth = require("../middleware/auth");

const router = express.Router();

// Every route in this file needs a valid login token
router.use(requireAuth);

// Convert a saved trip into the shape the front-end pages expect: "id" instead of "_id"
function formatTrip(trip) {
  return {
    id: trip._id.toString(),
    name: trip.name,
    destination: trip.destination,
    startDate: trip.startDate,
    endDate: trip.endDate,
    activities: trip.activities.map(activity => ({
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

// Check that dates are YYYY-MM-DD and the end is not before the start.
// Text in this format sorts in date order, so comparing the strings works.
function checkDates(startDate, endDate) {
  const pattern = /^\d{4}-\d{2}-\d{2}$/;
  if (!pattern.test(startDate) || !pattern.test(endDate)) {
    return "Dates must use the format YYYY-MM-DD.";
  }
  if (endDate < startDate) {
    return "End date cannot be before the start date.";
  }
  return null;
}

// Check the required fields. Returns an error message, or null if everything is valid.
function checkTripFields(body) {
  const { name, destination, startDate, endDate } = body;
  if (!name || !destination || !startDate || !endDate) {
    return "Name, destination, start date, and end date are required.";
  }
  return checkDates(String(startDate), String(endDate));
}

// Clean one activity from the request. An existing id is kept, so the front end
// can still find the activity after a save. A new activity gets a new id.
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

// Find a trip only if the logged-in user owns it. A bad id, a missing trip, and someone
// else's trip all return null, so the response doesn't reveal which trips exist.
async function findOwnedTrip(tripId, userId) {
  if (!mongoose.isValidObjectId(tripId)) {
    return null;
  }
  return Trip.findOne({ _id: tripId, ownerId: userId });
}

// Send a clear message for bad data, and a generic one for anything unexpected
function sendError(res, error, fallbackMessage) {
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ error: "Some trip details are invalid." });
  }
  console.error(error);
  return res.status(500).json({ error: fallbackMessage });
}

// GET /api/trips - the logged-in user's trips, earliest first
router.get("/", async (req, res) => {
  try {
    const trips = await Trip.find({ ownerId: req.user.id }).sort({ startDate: 1 });
    res.json({ trips: trips.map(formatTrip) });
  } catch (error) {
    sendError(res, error, "Could not load your trips.");
  }
});

// GET /api/trips/:id - one trip, if the user owns it
router.get("/:id", async (req, res) => {
  try {
    const trip = await findOwnedTrip(req.params.id, req.user.id);
    if (!trip) {
      return res.status(404).json({ error: "Trip not found." });
    }
    res.json({ trip: formatTrip(trip) });
  } catch (error) {
    sendError(res, error, "Could not load this trip.");
  }
});

// POST /api/trips - create a trip, with its activities if there are any
router.post("/", async (req, res) => {
  try {
    const body = req.body || {};
    const error = checkTripFields(body);
    if (error) {
      return res.status(400).json({ error });
    }

    const trip = await Trip.create({
      ownerId: req.user.id,
      name: String(body.name).trim(),
      destination: String(body.destination).trim(),
      startDate: body.startDate,
      endDate: body.endDate,
      activities: (body.activities || []).map(cleanActivity)
    });

    res.status(201).json({ trip: formatTrip(trip) });
  } catch (error) {
    sendError(res, error, "Could not create the trip.");
  }
});

// PUT /api/trips/:id - save changes. The request sends the whole trip, including all its activities.
router.put("/:id", async (req, res) => {
  try {
    const trip = await findOwnedTrip(req.params.id, req.user.id);
    if (!trip) {
      return res.status(404).json({ error: "Trip not found." });
    }

    const body = req.body || {};
    const error = checkTripFields(body);
    if (error) {
      return res.status(400).json({ error });
    }

    trip.name = String(body.name).trim();
    trip.destination = String(body.destination).trim();
    trip.startDate = body.startDate;
    trip.endDate = body.endDate;
    trip.activities = (body.activities || []).map(cleanActivity);
    await trip.save();

    res.json({ trip: formatTrip(trip) });
  } catch (error) {
    sendError(res, error, "Could not save the trip.");
  }
});

// DELETE /api/trips/:id - delete a trip the user owns
router.delete("/:id", async (req, res) => {
  try {
    const trip = await findOwnedTrip(req.params.id, req.user.id);
    if (!trip) {
      return res.status(404).json({ error: "Trip not found." });
    }
    await Trip.deleteOne({ _id: trip._id });
    res.json({ message: "Trip deleted." });
  } catch (error) {
    sendError(res, error, "Could not delete the trip.");
  }
});

module.exports = router;