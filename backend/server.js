require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./config/db");

const adminRoutes = require("./routes/adminRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const contactRoutes = require("./routes/contactRoutes");
const activityRoutes = require("./routes/activityRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const roomRoutes = require("./routes/roomRoutes");
const authRoutes = require("./routes/authRoutes");

const {
    authenticate,
    isAdmin
} = require("./middleware/authMiddleware");

const app = express();

// CORS Configuration
app.use(cors({
    origin: [
        "http://localhost:5173",
        process.env.FRONTEND_URL
    ].filter(Boolean)
}));

app.use(express.json());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/admin", adminRoutes);

// Home Route
app.get("/", (req, res) => {
    res.send("Azure Bay Resort API is running");
});

// Database Connection Test
app.get("/api/test", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM RoomTypes"
        );

        res.json(rows);

    } catch (error) {
        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

// Admin Authorization Test
app.get("/api/admin/test", authenticate, isAdmin, (req, res) => {
    res.json({
        message: "Welcome Admin"
    });
});

const PORT = process.env.PORT || 5000;

// Start Server
async function startServer() {
    try {
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing");
        }

        await db.query("SELECT 1");

        console.log("Database connected successfully");

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
}

startServer();