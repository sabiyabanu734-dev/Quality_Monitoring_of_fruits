const admin = require("firebase-admin");
const { db } = require("../config/firebase");


// =====================================================
// Send notification to all registered devices
// =====================================================

async function sendBananaNotification(data) {

    const {
        status,
        estimatedDays,
        confidence,
        temperature,
        humidity,
        co2,
        tvoc
    } = data;


    // -------------------------------------------------
    // Title & Body
    // -------------------------------------------------

    let title = "";
    let body = "";


    if (status === "spoiling") {

        title = "Banana Spoiling";

        body =
            `Temperature: ${temperature}°C\n` +
            `Humidity: ${humidity}%\n` +
            `Estimated freshness: ${estimatedDays} day(s)`;

    }

    else if (status === "spoiled") {

        title = "Banana Spoiled";

        body =
            `CO₂: ${co2} ppm\n` +
            `TVOC: ${tvoc} ppb\n` +
            `Discard the banana immediately.`;

    }

    else {

        title = "Banana Fresh";

        body =
            `Banana is fresh.\n` +
            `Estimated freshness: ${estimatedDays} day(s)`;

    }


    // -------------------------------------------------
    // Get all registered FCM tokens
    // -------------------------------------------------

    const tokenSnapshot = await db
        .collection("fcmTokens")
        .get();


    if (tokenSnapshot.empty) {

        console.log("No registered FCM devices.");

        return "No devices";

    }


    let sentCount = 0;


    // -------------------------------------------------
    // Send notification to every device
    // -------------------------------------------------

    for (const doc of tokenSnapshot.docs) {

        const token = doc.data().token;

        try {

            await admin.messaging().send({

                token: token,

                notification: {

                    title: title,

                    body: body

                },

                data: {

                    fruit: "banana",

                    status: status,

                    estimatedDays:
                        String(estimatedDays),

                    confidence:
                        String(confidence)

                }

            });


            sentCount++;

        }

        catch (error) {

            console.log(
                "Invalid token removed:",
                token
            );

            await db
                .collection("fcmTokens")
                .doc(doc.id)
                .delete();

        }

    }


    console.log(
        `Notifications sent: ${sentCount}`
    );

    return `${sentCount} notification(s) sent`;

}


module.exports = {
    sendBananaNotification
};