const express = require("express");

const {
    getActivities,
    getActivityById,
    bookActivity,
    getMyActivityBookings,
    cancelActivityBooking
} = require("../controllers/activityController");

const {
    authenticate
} = require("../middleware/authMiddleware");

const router = express.Router();

// Public routes

router.get("/", getActivities);

// Customer routes

router.get("/my", authenticate, getMyActivityBookings);

router.post("/book", authenticate, bookActivity);

router.put(
    "/bookings/:id/cancel",
    authenticate,
    cancelActivityBooking
);

// Activity details

router.get("/:id", getActivityById);

module.exports = router;