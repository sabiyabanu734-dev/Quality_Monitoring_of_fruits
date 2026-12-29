const fruitThresholds = {

    banana: {

        temperature: {
            fresh: {
                min: 13,
                max: 18
            },

            spoiling: {
                min: 18.1,
                max: 25
            },

            spoiled: {
                min: 25.1,
                max: 40
            }
        },


        humidity: {
            fresh: {
                min: 85,
                max: 95
            },

            spoiling: {
                min: 75,
                max: 84.9
            },

            spoiled: {
                min: 0,
                max: 74.9
            }
        },


        co2: {
            fresh: {
                min: 400,
                max: 1000
            },

            spoiling: {
                min: 1000.1,
                max: 2000
            },

            spoiled: {
                min: 2000.1,
                max: 10000
            }
        },


        tvoc: {
            fresh: {
                min: 0,
                max: 150
            },

            spoiling: {
                min: 150.1,
                max: 500
            },

            spoiled: {
                min: 500.1,
                max: 5000
            }
        }

    }

};


module.exports = fruitThresholds;