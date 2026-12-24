const express = require("express");

const {
    checkAvailability,
    createBooking,
    getMyBookings,
    cancelBooking
} = require("../controllers/bookingController");

const {
    authenticate
} = require("../middleware/authMiddleware");

const router = express.Router();

// Public route

router.get("/availability", checkAvailability);

// Customer routes

router.post("/", authenticate, createBooking);

router.get("/my", authenticate, getMyBookings);

router.put("/:id/cancel", authenticate, cancelBooking);

module.exports = router;