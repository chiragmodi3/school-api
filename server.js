const swaggerUi = require("swagger-ui-express");
const swaggerJsDoc = require("swagger-jsdoc");
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "School API",
            version: "1.0.0",
            description: "API for managing schools with location-based sorting",
        },
        servers: [
            {
                url: "https://school-api-ilbk.onrender.com",
            },
        ],
    },
    apis: ["./server.js"],
};

const swaggerSpec = swaggerJsDoc(options);

function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;

    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
}

/**
 * @swagger
 * /addSchool:
 *   post:
 *     summary: Add a new school
 *     description: Adds a school with name, address, latitude, and longitude
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - address
 *               - latitude
 *               - longitude
 *             properties:
 *               name:
 *                 type: string
 *               address:
 *                 type: string
 *               latitude:
 *                 type: number
 *               longitude:
 *                 type: number
 *     responses:
 *       200:
 *         description: School added successfully
 *       400:
 *         description: Invalid input
 */
app.post("/addSchool", (req, res) => {
    let { name, address, latitude, longitude } = req.body;

    name = name?.trim();
    address = address?.trim();

    if (!name || !address || latitude == null || longitude == null) {
        return res.status(400).json({ message: "All fields are required" });
    }

    if (typeof latitude !== "number" || typeof longitude !== "number") {
        return res.status(400).json({ message: "Latitude & Longitude must be numbers" });
    }

    if (latitude < -90 || latitude > 90) {
        return res.status(400).json({ message: "Latitude must be between -90 and 90" });
    }

    if (longitude < -180 || longitude > 180) {
        return res.status(400).json({ message: "Longitude must be between -180 and 180" });
    }

    const sql = `
        INSERT INTO schools (name, address, latitude, longitude) 
        VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [name, address, latitude, longitude], (err, result) => {
        if (err) {
            if (err.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    message: "School already exists"
                });
            }

            return res.status(500).json({ error: err.message });
        }

        res.status(201).json({
            message: "School added successfully ✅",
            id: result.insertId
        });
    });
});

/**
 * @swagger
 * /listSchools:
 *   get:
 *     summary: Get schools sorted by distance
 *     description: Returns list of schools sorted based on proximity to user location
 *     parameters:
 *       - in: query
 *         name: latitude
 *         required: true
 *         schema:
 *           type: number
 *       - in: query
 *         name: longitude
 *         required: true
 *         schema:
 *           type: number
 *     responses:
 *       200:
 *         description: List of schools sorted by distance
 *       400:
 *         description: Missing parameters
 */
app.get("/listSchools", (req, res) => {
    const { latitude, longitude } = req.query;

    if (!latitude || !longitude) {
        return res.status(400).json({ message: "Latitude and Longitude are required" });
    }

    const userLat = parseFloat(latitude);
    const userLon = parseFloat(longitude);

    if (isNaN(userLat) || isNaN(userLon)) {
        return res.status(400).json({ message: "Invalid coordinates" });
    }

    db.query("SELECT * FROM schools", (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (results.length === 0) {
            return res.json({ message: "No schools found" });
        }

        const schoolsWithDistance = results.map((school) => {
            const distance = getDistance(
                userLat,
                userLon,
                school.latitude,
                school.longitude
            );

            return {
                ...school,
                distance: Number(distance.toFixed(2)),
            };
        });

        schoolsWithDistance.sort((a, b) => a.distance - b.distance);

        res.json(schoolsWithDistance);
    });
});

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.listen(process.env.PORT, () => {
    console.log(`🚀 Server running on port ${process.env.PORT}`);
});

app.get("/", (req, res) => {
    res.send("🚀 School API is LIVE and working!");
});