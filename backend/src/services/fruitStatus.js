const fruitThresholds = require("../config/fruitThresholds");


// =====================================================
// Get status of one parameter
// =====================================================

function getParameterStatus(value, thresholds) {

    if (
        value >= thresholds.fresh.min &&
        value <= thresholds.fresh.max
    ) {
        return "fresh";
    }

    if (
        value >= thresholds.spoiling.min &&
        value <= thresholds.spoiling.max
    ) {
        return "spoiling";
    }

    return "spoiled";
}


// =====================================================
// Calculate Banana Status + Prediction
// =====================================================

function calculateBananaStatus(
    temperature,
    humidity,
    co2,
    tvoc
) {

    const thresholds = fruitThresholds.banana;


    // -------------------------------------------------
    // Individual parameter status
    // -------------------------------------------------

    const temperatureStatus = getParameterStatus(
        temperature,
        thresholds.temperature
    );

    const humidityStatus = getParameterStatus(
        humidity,
        thresholds.humidity
    );

    const co2Status = getParameterStatus(
        co2,
        thresholds.co2
    );

    const tvocStatus = getParameterStatus(
        tvoc,
        thresholds.tvoc
    );


    // -------------------------------------------------
    // Score
    // -------------------------------------------------

    let score = 0;

    const statuses = [
        temperatureStatus,
        humidityStatus,
        co2Status,
        tvocStatus
    ];


    statuses.forEach(status => {

        if (status === "spoiling") {
            score += 1;
        }

        if (status === "spoiled") {
            score += 2;
        }

    });


    console.log("Banana sensor scores:");
    console.log("Temperature:", temperatureStatus);
    console.log("Humidity:", humidityStatus);
    console.log("CO2:", co2Status);
    console.log("TVOC:", tvocStatus);
    console.log("Total score:", score);


    // -------------------------------------------------
    // Current status
    // -------------------------------------------------

    let status = "fresh";

    if (score >= 4) {

        status = "spoiled";

    }
    else if (score >= 1) {

        status = "spoiling";

    }


    // -------------------------------------------------
    // Estimated remaining life
    // -------------------------------------------------

    let estimatedDays;

    let predictedStatus;

    let confidence;


    if (status === "fresh") {

        estimatedDays = 5;
        predictedStatus = "spoiling";
        confidence = 85;

    }
    else if (status === "spoiling") {

        estimatedDays = 2;
        predictedStatus = "spoiled";
        confidence = 80;

    }
    else {

        estimatedDays = 0;
        predictedStatus = "spoiled";
        confidence = 95;

    }


    console.log("Banana status:", status);
    console.log("Estimated days:", estimatedDays);
    console.log("Predicted status:", predictedStatus);
    console.log("Confidence:", confidence);


    // -------------------------------------------------
    // Return everything
    // -------------------------------------------------

    return {

        status: status,

        estimatedDays: estimatedDays,

        predictedStatus: predictedStatus,

        confidence: confidence,

        parameterStatus: {

            temperature: temperatureStatus,

            humidity: humidityStatus,

            co2: co2Status,

            tvoc: tvocStatus

        }

    };
}


// =====================================================
// Export
// =====================================================

module.exports = {

    calculateBananaStatus

};