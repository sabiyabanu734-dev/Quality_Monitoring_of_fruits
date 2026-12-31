// ==========================================
// Banana Shelf Life Prediction
// ==========================================

function calculateBananaShelfLife(
    temperature,
    humidity,
    co2,
    tvoc
) {

    let days = 5;


    // ==========================================
    // Temperature effect
    // ==========================================

    if (temperature >= 30) {

        days -= 3;

    } else if (temperature >= 25) {

        days -= 2;

    } else if (temperature >= 20) {

        days -= 1;

    }


    // ==========================================
    // Humidity effect
    // ==========================================

    if (humidity >= 90) {

        days -= 1;

    } else if (humidity >= 85) {

        days -= 0.5;

    }


    // ==========================================
    // CO2 effect
    // ==========================================

    if (co2 >= 2000) {

        days -= 2;

    } else if (co2 >= 1500) {

        days -= 1;

    } else if (co2 >= 1000) {

        days -= 0.5;

    }


    // ==========================================
    // TVOC effect
    // ==========================================

    if (tvoc >= 500) {

        days -= 2;

    } else if (tvoc >= 300) {

        days -= 1;

    } else if (tvoc >= 150) {

        days -= 0.5;

    }


    // ==========================================
    // Prevent negative values
    // ==========================================

    if (days < 0) {

        days = 0;

    }


    // ==========================================
    // Round result
    // ==========================================

    days = Math.round(days * 10) / 10;


    return days;
}


module.exports = {
    calculateBananaShelfLife
};