const express = require("express");
const cors = require("cors");

const sensorRoutes = require("./routes/sensorRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const app = express();

const PORT = 5000;


// Middleware
app.use(cors());

app.use(express.json());


// Routes
app.use("/api", sensorRoutes);
app.use("/api/notifications", notificationRoutes);

// Test route
app.get("/", (req, res) => {

    res.json({
        success: true,
        message: "Fruit Quality Monitoring Backend is running"
    });

});


app.listen(PORT, () => {

    console.log("================================");
    console.log("Backend is running!");
    console.log(`http://localhost:${PORT}`);
    console.log("================================");

});