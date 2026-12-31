const express = require("express");

const router = express.Router();

const { db } = require("../config/firebase");


// =====================================================
// REGISTER FCM TOKEN
// =====================================================

router.post("/register-token", async (req, res) => {

    try {

        const { token } = req.body;


        if (!token) {

            return res.status(400).json({

                success: false,

                message: "FCM token is required"

            });
        }


        // Save token in Firestore
        const docRef = await db
            .collection("fcmTokens")
            .doc(token)
            .set({

                token: token,

                createdAt: new Date()

            });


        console.log(
            "FCM token registered:",
            token
        );


        res.status(200).json({

            success: true,

            message: "FCM token registered successfully"

        });

    }

    catch (error) {

        console.error(
            "FCM token error:",
            error
        );


        res.status(500).json({

            success: false,

            message: "Failed to register FCM token",

            error: error.message

        });

    }

});


module.exports = router;