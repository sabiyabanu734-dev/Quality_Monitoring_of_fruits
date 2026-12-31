
const express = require("express");
const router = express.Router();

const { getFirestore, FieldValue } = require("firebase-admin/firestore");

// GET: Fetch sensor data
router.get("/sensor-data", async (req, res) => {
  try {
    const db = getFirestore();

    const snapshot = await db
      .collection("sensor-data")
      .orderBy("timestamp", "desc")
      .get();

    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.status(200).json({
      success: true,
      data: data,
    });

  } catch (error) {
    console.error("Error fetching sensor data:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch sensor data",
      error: error.message,
    });
  }
});

// POST: Upload sensor data
router.post("/sensor-data", async (req, res) => {
  try {
    const db = getFirestore();

    const sensorData = {
      ...req.body,
      timestamp: FieldValue.serverTimestamp(),
    };

    const docRef = await db
      .collection("sensor-data")
      .add(sensorData);

    res.status(201).json({
      success: true,
      message: "Sensor data uploaded successfully",
      id: docRef.id,
    });

  } catch (error) {
    console.error("Error uploading sensor data:", error);

    res.status(500).json({
      success: false,
      message: "Failed to upload sensor data",
      error: error.message,
    });
  }
});

module.exports = router;
