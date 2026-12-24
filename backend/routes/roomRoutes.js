const express = require("express");

const {
    getRooms,
    getRoomById,
    addRoom,
    updateRoom,
    deleteRoom
} = require("../controllers/roomController");

const {
    authenticate,
    isAdmin
} = require("../middleware/authMiddleware");

const router = express.Router();

// Public routes

router.get("/", getRooms);
router.get("/:id", getRoomById);

// Admin routes

router.post("/", authenticate, isAdmin, addRoom);

router.put("/:id", authenticate, isAdmin, updateRoom);

router.delete("/:id", authenticate, isAdmin, deleteRoom);

module.exports = router;