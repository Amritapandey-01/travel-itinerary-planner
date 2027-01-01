// server.js - starts the Express API, connects it to MongoDB, and mounts the routes

const path = require("path");
// Load settings from backend/.env, wherever the command is run from
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const mongoose = require("mongoose");
const authRoutes = require("./routes/auth");
const tripRoutes = require("./routes/trips");
const packageRoutes = require("./routes/packages");
const profileRoutes = require("./routes/profile");

const app = express();
// Render sits in front of the app, so trust its forwarded address.
// Without this, every user would share one rate-limit counter.
app.set("trust proxy", 1);
const PORT = process.env.PORT || 5000;
// Set safer HTTP headers on every response
app.use(helmet());

// Only these websites may call the API from a browser
app.use(cors({
  origin: [
    "https://amritapandey-01.github.io",
    "http://127.0.0.1:5500",
    "http://localhost:5500"
  ]
}));
app.use(express.json()); // read JSON sent in request bodies

// A simple route to check that the server and database are working
app.get("/api/health", (req, res) => {
  res.json({
    server: "running",
    database: mongoose.connection.readyState === 1 ? "connected" : "not connected"
  });
});

// Every route in routes/auth.js starts with /api/auth
app.use("/api/auth", authRoutes);
// Every route in routes/trips.js starts with /api/trips
app.use("/api/trips", tripRoutes);
// Every route in routes/packages.js starts with /api/packages
app.use("/api/packages", packageRoutes);
// Every route in routes/profile.js starts with /api/profile
app.use("/api/profile", profileRoutes);

async function start() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Could not connect to MongoDB:", error.message);
    process.exit(1); // stop if the database isn't reachable
  }
}

start();