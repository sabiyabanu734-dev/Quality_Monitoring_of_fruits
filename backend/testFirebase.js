const { db } = require("./src/config/firebase");

async function testFirebase() {
    try {
        console.log("Connecting to Firebase...");

        const snapshot = await db
            .collection("sensorData")
            .limit(1)
            .get();

        console.log("Firebase authentication successful!");
        console.log("Documents found:", snapshot.size);

    } catch (error) {
        console.error("Firebase authentication failed!");
        console.error("Error code:", error.code);
        console.error("Error message:", error.message);

    } finally {
        process.exit();
    }
}

testFirebase();