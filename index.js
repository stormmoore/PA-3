import "dotenv/config";

import express from "express";
import mysql from "mysql2";
import { sendTextMessage } from "./app.js";

const TEMPERATURE_LIMIT = 23;

const app = express();

app.use(express.json());

const db = mysql.createPool({
    host: "arduino-sensor-data.cdki4ei6mh95.us-west-2.rds.amazonaws.com",
    user: "admin",
    password: "Greggs704#",
    database: "pa_3",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

db.query("SELECT 1", (err) => {
    if (err) {
        console.error("MySQL connection failed:", err);
        return;
    }

    console.log("Connected to MySQL database.");
});

app.post("/api/sensor", (req, res) => {

    console.log("Received sensor data:", req.body);

    const {
        temperature_f,
        temperature_c,
        humidity,
        light_level
    } = req.body;

    const sql = `
        INSERT INTO sensor_readings
        (temperature_f, temperature_c, humidity, light_level)
        VALUES (?, ?, ?, ?)
    `;

    const values = [
        temperature_f,
        temperature_c,
        humidity,
        light_level
    ];
//sensor data endpoint
    db.query(sql, values, (err, result) => {

        if (err) {
            console.error("Error inserting sensor data:", err);

            return res.status(500).json({
                message: "Failed to insert sensor data"
            });
        }

        console.log("Sensor data inserted successfully.");

        res.json({
            message: "Sensor data received and inserted",
            id: result.insertId
        });
    });
});

//text message endpoint
app.post("/api/send-sms", async (req, res) => {

    try {

        const message = req.body.message || "sms_internal_alerts";

        const messageSid = await sendTextMessage(message);

        res.json({
            success: true,
            message: "SMS submitted successfully.",
            sid: messageSid
        });

    } catch (error) {

        console.error("SMS error:", error.message);

        res.status(500).json({
            success: false,
            message: "SMS submission failed."
        });
    }
});


// Temperature notification endpoint
app.post("/sensor-data", async (req, res) => {

    const temperature = req.body.temperature;

    if (
        typeof temperature !== "number" ||
        !Number.isFinite(temperature)
    ) {
        return res.status(400).json({
            error: "Invalid temperature"
        });
    }

    console.log("Temperature:", temperature);

    if (temperature > TEMPERATURE_LIMIT) {
        try {
            await sendTextMessage();
        } catch (error) {
            console.error("SMS error:", error.message);
        }
    }

    res.json({
        success: true,
        temperature: temperature
    });
});


app.listen(3000, () => {
    console.log("Server running on port 3000");
});