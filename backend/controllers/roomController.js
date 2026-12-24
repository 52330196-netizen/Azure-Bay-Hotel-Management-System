const db = require("../config/db");

// Get all room types

async function getRooms(req, res) {
    try {
        const guests = Number(req.query.guests || 0);

        if (!Number.isInteger(guests) || guests < 0) {
            return res.status(400).json({
                message: "Invalid number of guests"
            });
        }

        const [rooms] = await db.query(
            "SELECT * FROM RoomTypes WHERE capacity >= ?",
            [guests]
        );

        res.json(rooms);

    } catch (error) {
        res.status(500).json({
            message: "Failed to get rooms"
        });
    }
}

// Get room details

async function getRoomById(req, res) {
    try {
        const { id } = req.params;

        const [rooms] = await db.query(
            "SELECT * FROM RoomTypes WHERE type_id = ?",
            [id]
        );

        if (rooms.length === 0) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        res.json(rooms[0]);

    } catch (error) {
        res.status(500).json({
            message: "Server error"
        });
    }
}

// Validate room data

function validRoom(data) {
    return (
        typeof data.name === "string" &&
        data.name.trim().length > 0 &&
        typeof data.price === "number" &&
        Number.isFinite(data.price) &&
        data.price >= 0 &&
        Number.isInteger(data.capacity) &&
        data.capacity > 0
    );
}

// Add room type

async function addRoom(req, res) {
    try {
        if (!validRoom(req.body)) {
            return res.status(400).json({
                message: "Invalid room data"
            });
        }

        const {
            name,
            description,
            price,
            capacity,
            size,
            bed_type,
            image
        } = req.body;

        const [result] = await db.query(
            `INSERT INTO RoomTypes
            (name, description, price, capacity,
             size, bed_type, image)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                name,
                description || null,
                price,
                capacity,
                size || null,
                bed_type || null,
                image || null
            ]
        );

        res.status(201).json({
            message: "Room added successfully",
            id: result.insertId
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to add room"
        });
    }
}

// Update room type

async function updateRoom(req, res) {
    try {
        const { id } = req.params;

        if (!validRoom(req.body)) {
            return res.status(400).json({
                message: "Invalid room data"
            });
        }

        const {
            name,
            description,
            price,
            capacity,
            size,
            bed_type,
            image
        } = req.body;

        const [result] = await db.query(
            `UPDATE RoomTypes SET
                name = ?,
                description = ?,
                price = ?,
                capacity = ?,
                size = ?,
                bed_type = ?,
                image = ?
            WHERE type_id = ?`,
            [
                name,
                description || null,
                price,
                capacity,
                size || null,
                bed_type || null,
                image || null,
                id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        res.json({
            message: "Room updated successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to update room"
        });
    }
}

// Delete room type

async function deleteRoom(req, res) {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            "DELETE FROM RoomTypes WHERE type_id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        res.json({
            message: "Room deleted successfully"
        });

    } catch (error) {
        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                message: "Cannot delete a room type linked to existing rooms"
            });
        }

        res.status(500).json({
            message: "Failed to delete room"
        });
    }
}

module.exports = {
    getRooms,
    getRoomById,
    addRoom,
    updateRoom,
    deleteRoom
};