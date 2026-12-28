// server.js - starts the Express API and connects it to MongoDB

const path = require("path");
// Load settings from backend/.env, wherever the command is run from
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());        // allow the front-end pages to call this server
app.use(express.json()); // read JSON sent in request bodies

// A simple route to check that the server and database are working
app.get("/api/health", (req, res) => {
  res.json({
    server: "running",
    database: mongoose.connection.readyState === 1 ? "connected" : "not connected"
  });
});

async function start() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Could not connect to MongoDB:", error.message);
    process.exit(1); // stop the program if the database isn't reachable
  }
}

start();