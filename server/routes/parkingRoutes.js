const express = require("express");
const mongoose = require("mongoose");
const ParkingSlot = require("../models/ParkingSlot");

const router = express.Router();

// GET /api/parking - Return all parking slots sorted by label (P1-P6)
router.get("/", async (req, res) => {
  try {
    const slots = await ParkingSlot.find().sort({ label: 1 });
    res.json(slots);
  } catch (error) {
    console.error("Failed to fetch parking slots:", error.message);
    res.status(500).json({ message: "Failed to fetch parking slots" });
  }
});

// PATCH /api/parking/:id/toggle - Switch a slot between available and occupied
router.patch("/:id/toggle", async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid parking slot ID" });
  }

  try {
    const slot = await ParkingSlot.findById(id);

    if (!slot) {
      return res.status(404).json({ message: "Parking slot not found" });
    }

    slot.status = slot.status === "available" ? "occupied" : "available";
    const updatedSlot = await slot.save();

    res.json(updatedSlot);
  } catch (error) {
    console.error("Failed to toggle parking slot:", error.message);
    res.status(500).json({ message: "Failed to update parking slot" });
  }
});

module.exports = router;
