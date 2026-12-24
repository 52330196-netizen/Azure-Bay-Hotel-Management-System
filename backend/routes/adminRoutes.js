const express = require("express");

const {
    getOverview,
    getAllBookings,
    updateBookingStatus,
    getAllActivityBookings,
    updateActivityBookingStatus,
    getCustomers,

    getPhysicalRooms,
    addPhysicalRoom,
    updatePhysicalRoom,
    deletePhysicalRoom,

    getAdminActivities,
    addActivity,
    updateActivity,
    deleteActivity,

    getMessages,
    markMessageRead,
    deleteMessage,

    getPayments,
    getUnpaidBookings,
    recordPayment,
    refundPayment,

    getAdminReviews,
    deleteReview

} = require("../controllers/adminController");

const {
    getRooms,
    addRoom,
    updateRoom,
    deleteRoom
} = require("../controllers/roomController");

const {
    authenticate,
    isAdmin
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticate, isAdmin);

// Overview

router.get("/overview", getOverview);

// Bookings

router.get("/bookings", getAllBookings);
router.put("/bookings/:id/status", updateBookingStatus);

// Activity bookings

router.get("/activity-bookings", getAllActivityBookings);

router.put(
    "/activity-bookings/:id/status",
    updateActivityBookingStatus
);

// Customers

router.get("/customers", getCustomers);

// Room Types

router.get("/room-types", getRooms);
router.post("/room-types", addRoom);
router.put("/room-types/:id", updateRoom);
router.delete("/room-types/:id", deleteRoom);

// Physical Rooms

router.get("/rooms", getPhysicalRooms);
router.post("/rooms", addPhysicalRoom);
router.put("/rooms/:id", updatePhysicalRoom);
router.delete("/rooms/:id", deletePhysicalRoom);

// Activities

router.get("/activities", getAdminActivities);
router.post("/activities", addActivity);
router.put("/activities/:id", updateActivity);
router.delete("/activities/:id", deleteActivity);

// Messages

router.get("/messages", getMessages);
router.put("/messages/:id/read", markMessageRead);
router.delete("/messages/:id", deleteMessage);

// Payments

router.get("/payments", getPayments);
router.get("/unpaid-bookings", getUnpaidBookings);
router.post("/payments", recordPayment);
router.put("/payments/:id/refund", refundPayment);

// Reviews

router.get("/reviews", getAdminReviews);
router.delete("/reviews/:id", deleteReview);

module.exports = router;