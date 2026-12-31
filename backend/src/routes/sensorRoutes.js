const express = require("express");

const router = express.Router();

const { db } = require("../config/firebase");

const {
    calculateBananaStatus
} = require("../services/fruitStatus");

const {
    sendBananaNotification
} = require("../services/notificationService");


// =====================================================
// POST SENSOR DATA
// =====================================================

router.get("/sensor-data", async (req, res) => {
    try {
        const snapshot = await db
            .collection("sensorData")
            .orderBy("timestamp", "desc")
            .get();

        const data = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data()
        }));

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        console.error("Error fetching sensor data:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch sensor data",
            error: error.message
        });
    }
});

router.post("/sensor-data", async (req, res) => {

    try {

        console.log();
        console.log("================================");
        console.log("RECEIVED SENSOR DATA");
        console.log("================================");

        console.log(req.body);


        // =================================================
        // Get sensor values
        // =================================================

        const {
            temperature,
            humidity,
            co2,
            tvoc
        } = req.body;


        // =================================================
        // Validate sensor data
        // =================================================

        if (
            temperature === undefined ||
            humidity === undefined ||
            co2 === undefined ||
            tvoc === undefined
        ) {

            return res.status(400).json({

                success: false,

                message: "Missing sensor data"

            });

        }


        // =================================================
        // Convert values to numbers
        // =================================================

        const temp = Number(temperature);

        const hum = Number(humidity);

        const carbonDioxide = Number(co2);

        const totalVoc = Number(tvoc);


        // =================================================
        // Validate numbers
        // =================================================

        if (
            Number.isNaN(temp) ||
            Number.isNaN(hum) ||
            Number.isNaN(carbonDioxide) ||
            Number.isNaN(totalVoc)
        ) {

            return res.status(400).json({

                success: false,

                message: "Sensor values must be numbers"

            });

        }


        // =================================================
        // Calculate banana status
        // =================================================

        const bananaResult = calculateBananaStatus(
            temp,
            hum,
            carbonDioxide,
            totalVoc
        );


        // =================================================
        // Extract result
        // =================================================

        const status =
            bananaResult.status || "unknown";

        const estimatedDays =
            bananaResult.estimatedDays ?? null;

        const predictedStatus =
            bananaResult.predictedStatus || "unknown";

        const confidence =
            bananaResult.confidence ?? 0;

        const parameterStatus =
            bananaResult.parameterStatus || {};


        // =================================================
        // Get previous sensor reading
        // =================================================

        let previousStatus = null;

        let previousPredictedStatus = null;


        const latestSnapshot = await db
            .collection("sensorData")
            .orderBy("timestamp", "desc")
            .limit(1)
            .get();


        if (!latestSnapshot.empty) {

            const previousData =
                latestSnapshot.docs[0].data();

            previousStatus =
                previousData.status || null;

            previousPredictedStatus =
                previousData.predictedStatus || null;

        }


        console.log();
        console.log("--------------------------------");
        console.log("STATUS INFORMATION");
        console.log("--------------------------------");

        console.log(
            "Previous status:",
            previousStatus
        );

        console.log(
            "Current status:",
            status
        );

        console.log(
            "Predicted status:",
            predictedStatus
        );


        // =================================================
        // Display actual sensor values
        // =================================================

        console.log();
        console.log("--------------------------------");
        console.log("BANANA SENSOR READINGS");
        console.log("--------------------------------");

        console.log(
            "Temperature:",
            temp,
            "°C"
        );

        console.log(
            "Humidity:",
            hum,
            "%"
        );

        console.log(
            "CO2:",
            carbonDioxide,
            "ppm"
        );

        console.log(
            "TVOC:",
            totalVoc,
            "ppb"
        );


        // =================================================
        // Display parameter conditions
        // =================================================

        console.log();
        console.log("--------------------------------");
        console.log("PARAMETER CONDITIONS");
        console.log("--------------------------------");

        console.log(
            "Temperature condition:",
            parameterStatus.temperature || "unknown"
        );

        console.log(
            "Humidity condition:",
            parameterStatus.humidity || "unknown"
        );

        console.log(
            "CO2 condition:",
            parameterStatus.co2 || "unknown"
        );

        console.log(
            "TVOC condition:",
            parameterStatus.tvoc || "unknown"
        );


        // =================================================
        // Display prediction
        // =================================================

        console.log();
        console.log("--------------------------------");
        console.log("BANANA PREDICTION");
        console.log("--------------------------------");

        console.log(
            "Current status:",
            status
        );

        console.log(
            "Estimated remaining days:",
            estimatedDays
        );

        console.log(
            "Predicted status:",
            predictedStatus
        );

        console.log(
            "Confidence:",
            confidence + "%"
        );

        console.log("--------------------------------");


        // =================================================
        // Decide whether notification is required
        // =================================================

        let shouldNotify = false;


        // Notify when current status changes
        if (
            previousStatus !== null &&
            previousStatus !== status
        ) {

            shouldNotify = true;

        }


        // Notify when prediction changes
        if (
            previousPredictedStatus !== null &&
            previousPredictedStatus !== predictedStatus
        ) {

            shouldNotify = true;

        }


        // First reading:
        // Notify if already spoiling/spoiled
        if (
            previousStatus === null &&
            (
                status === "spoiling" ||
                status === "spoiled"
            )
        ) {

            shouldNotify = true;

        }


        console.log(
            "Notification required:",
            shouldNotify
        );


        // =================================================
        // Save data to Firestore
        // =================================================

        const sensorData = {

            fruit: "banana",


            // ---------------------------------------------
            // Actual sensor values
            // ---------------------------------------------

            temperature: temp,

            humidity: hum,

            co2: carbonDioxide,

            tvoc: totalVoc,


            // ---------------------------------------------
            // Current status
            // ---------------------------------------------

            status: status,


            // ---------------------------------------------
            // Prediction
            // ---------------------------------------------

            estimatedDays: estimatedDays,

            predictedStatus: predictedStatus,

            confidence: confidence,


            // ---------------------------------------------
            // Parameter conditions
            // ---------------------------------------------

            parameterStatus: {

                temperature:
                    parameterStatus.temperature || "unknown",

                humidity:
                    parameterStatus.humidity || "unknown",

                co2:
                    parameterStatus.co2 || "unknown",

                tvoc:
                    parameterStatus.tvoc || "unknown"

            },


            // ---------------------------------------------
            // Notification information
            // ---------------------------------------------

            notificationSent: false,


            // ---------------------------------------------
            // Timestamp
            // ---------------------------------------------

            timestamp: new Date()

        };


        // =================================================
        // Save sensor data
        // =================================================

        const docRef = await db
            .collection("sensorData")
            .add(sensorData);
        const savedDoc = await docRef.get();

        console.log("================================");
        console.log("FIRESTORE VERIFICATION");
        console.log("================================");
        console.log("Document ID:", docRef.id);
        console.log("Saved data:", savedDoc.data());
        console.log("================================");

        console.log(
            "Sensor data saved:",
            docRef.id
        );


        // =================================================
        // Send FCM notification
        // =================================================

        let notificationResult = null;
        let notificationSent = false;


        if (shouldNotify) {

            console.log();
            console.log("--------------------------------");
            console.log("SENDING FCM NOTIFICATION");
            console.log("--------------------------------");


            try {

                notificationResult =
                    await sendBananaNotification({

                        status: status,

                        predictedStatus:
                            predictedStatus,

                        estimatedDays:
                            estimatedDays,

                        confidence:
                            confidence,

                        temperature:
                            temp,

                        humidity:
                            hum,

                        co2:
                            carbonDioxide,

                        tvoc:
                            totalVoc

                    });
                notificationSent =
                    notificationResult &&
                    notificationResult.success === true;

                console.log(
                    "FCM notification result:",
                    notificationResult
                );


                // Update Firestore
                await docRef.update({

                    notificationSent: notificationSent,

                    notificationResult:
                        notificationResult || null

                });


            } catch (notificationError) {

                console.error(
                    "FCM notification failed:",
                    notificationError
                );

            }

        }


        // =================================================
        // API Response
        // =================================================

        res.status(201).json({

            success: true,

            message:
                "Sensor data saved successfully",

            id:
                docRef.id,

            fruit:
                "banana",


            // ---------------------------------------------
            // Actual sensor readings
            // ---------------------------------------------

            temperature:
                temp,

            humidity:
                hum,

            co2:
                carbonDioxide,

            tvoc:
                totalVoc,


            // ---------------------------------------------
            // Current status
            // ---------------------------------------------

            status:
                status,


            // ---------------------------------------------
            // Prediction
            // ---------------------------------------------

            estimatedDays:
                estimatedDays,

            predictedStatus:
                predictedStatus,

            confidence:
                confidence,


            // ---------------------------------------------
            // Parameter status
            // ---------------------------------------------

            parameterStatus: {

                temperature:
                    parameterStatus.temperature || "unknown",

                humidity:
                    parameterStatus.humidity || "unknown",

                co2:
                    parameterStatus.co2 || "unknown",

                tvoc:
                    parameterStatus.tvoc || "unknown"

            },


            // ---------------------------------------------
            // Notification
            // ---------------------------------------------

            notificationSent: notificationSent

        });


    } catch (error) {

        console.error();
        console.error(
            "Firebase/API error:",
            error
        );


        res.status(500).json({

            success: false,

            message:
                "Failed to save sensor data",

            error:
                error.message

        });

    }

});


// =====================================================
// EXPORT ROUTER
// =====================================================

module.exports = router;