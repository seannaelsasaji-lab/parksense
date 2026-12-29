require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const ParkingSlot = require("./models/ParkingSlot");
const parkingRoutes = require("./routes/parkingRoutes");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

app.use(cors());
app.use(express.json());

// Basic health endpoint for verification and Docker health checks
app.get("/api/health", (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.status(dbConnected ? 200 : 503).json({
    status: dbConnected ? "ok" : "degraded",
    database: dbConnected ? "connected" : "disconnected",
  });
});

app.use("/api/parking", parkingRoutes);

// Insert initial parking slots only when the collection is empty
async function seedParkingSlots() {
  const count = await ParkingSlot.countDocuments();

  if (count > 0) {
    console.log(`Database already has ${count} parking slots; skipping seed.`);
    return;
  }

  const initialSlots = [
    { label: "P1", status: "available" },
    { label: "P2", status: "occupied" },
    { label: "P3", status: "available" },
    { label: "P4", status: "available" },
    { label: "P5", status: "occupied" },
    { label: "P6", status: "available" },
  ];

  await ParkingSlot.insertMany(initialSlots);
  console.log("Seeded 6 initial parking slots (P1-P6).");
}

async function startServer() {
  if (!MONGO_URI) {
    console.error("Startup error: MONGO_URI environment variable is not set.");
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB.");

    await seedParkingSlots();

    app.listen(PORT, () => {
      console.log(`ParkSense backend listening on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();
