const db = require("../config/db");

// Dashboard statistics

async function getOverview(req, res) {

    try {

        const [
            [bookings],
            [customers],
            [rooms],
            [revenue],
            [pendingBookings],
            [activityBookings],
            [messages],
            [recentBookings]
        ] = await Promise.all([

            db.query(`
                SELECT COUNT(*) AS total
                FROM Bookings
            `),

            db.query(`
                SELECT COUNT(*) AS total
                FROM Users
                WHERE role = 'customer'
            `),

            db.query(`
                SELECT COUNT(*) AS total
                FROM Rooms
            `),

            db.query(`
                SELECT COALESCE(SUM(amount), 0) AS total
                FROM Payments
                WHERE status = 'paid'
            `),

            db.query(`
                SELECT COUNT(*) AS total
                FROM Bookings
                WHERE status = 'pending'
            `),

            db.query(`
                SELECT COUNT(*) AS total
                FROM ActivityBookings
            `),

            db.query(`
                SELECT COUNT(*) AS total
                FROM ContactMessages
                WHERE status = 'unread'
            `),

            db.query(`
                SELECT
                    b.booking_id,
                    u.full_name,
                    r.room_number,
                    rt.name AS room_name,
                    DATE_FORMAT(
                        b.check_in, '%Y-%m-%d'
                    ) AS check_in,
                    DATE_FORMAT(
                        b.check_out, '%Y-%m-%d'
                    ) AS check_out,
                    b.total_price,
                    b.status
                FROM Bookings b
                JOIN Users u
                    ON b.user_id = u.user_id
                JOIN Rooms r
                    ON b.room_id = r.room_id
                JOIN RoomTypes rt
                    ON r.type_id = rt.type_id
                ORDER BY b.created_at DESC,
                         b.booking_id DESC
                LIMIT 5
            `)

        ]);

        res.json({

            total_bookings: bookings[0].total,

            total_customers: customers[0].total,

            total_rooms: rooms[0].total,

            total_revenue: Number(revenue[0].total),

            pending_bookings: pendingBookings[0].total,

            activity_bookings: activityBookings[0].total,

            unread_messages: messages[0].total,

            recent_bookings: recentBookings

        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Failed to load dashboard"
        });

    }
}

// Get all room bookings

async function getAllBookings(req, res) {

    try {

        const [bookings] = await db.query(`
            SELECT
                b.booking_id,
                b.user_id,
                u.full_name,
                u.email,
                u.phone,
                r.room_number,
                rt.name AS room_name,
                DATE_FORMAT(
                    b.check_in, '%Y-%m-%d'
                ) AS check_in,
                DATE_FORMAT(
                    b.check_out, '%Y-%m-%d'
                ) AS check_out,
                b.guests,
                b.total_price,
                b.status,
                b.created_at
            FROM Bookings b
            JOIN Users u
                ON b.user_id = u.user_id
            JOIN Rooms r
                ON b.room_id = r.room_id
            JOIN RoomTypes rt
                ON r.type_id = rt.type_id
            ORDER BY b.created_at DESC,
                     b.booking_id DESC
        `);

        res.json(bookings);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Failed to load bookings"
        });
    }
}


// Update room booking status

async function updateBookingStatus(req, res) {

    try {

        const { id } = req.params;
        const { status } = req.body;

        const transitions = {
            pending: ["confirmed", "cancelled"],
            confirmed: ["checked_in", "cancelled"],
            checked_in: ["checked_out"],
            checked_out: [],
            cancelled: []
        };

        const [bookings] = await db.query(
            `SELECT status
             FROM Bookings
             WHERE booking_id = ?`,
            [id]
        );

        if (bookings.length === 0) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        const currentStatus = bookings[0].status;

        if (!transitions[currentStatus]?.includes(status)) {
            return res.status(400).json({
                message: "Invalid status transition"
            });
        }

        const [result] = await db.query(
            `UPDATE Bookings
             SET status = ?
             WHERE booking_id = ?
             AND status = ?`,
            [status, id, currentStatus]
        );

        if (result.affectedRows === 0) {
            return res.status(409).json({
                message: "Booking status has changed. Please refresh."
            });
        }

        res.json({
            message: "Booking status updated successfully",
            status
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Failed to update booking"
        });
    }
}


// Get all activity bookings

async function getAllActivityBookings(req, res) {

    try {

        const [bookings] = await db.query(`
            SELECT
                ab.activity_booking_id,
                ab.user_id,
                u.full_name,
                u.email,
                u.phone,
                a.name AS activity_name,
                DATE_FORMAT(
                    ab.booking_date, '%Y-%m-%d'
                ) AS booking_date,
                ab.booking_time,
                ab.guests,
                ab.total_price,
                ab.status
            FROM ActivityBookings ab
            JOIN Users u
                ON ab.user_id = u.user_id
            JOIN Activities a
                ON ab.activity_id = a.activity_id
            ORDER BY ab.booking_date DESC,
                     ab.booking_time DESC
        `);

        res.json(bookings);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Failed to load activity bookings"
        });
    }
}


// Update activity booking status

async function updateActivityBookingStatus(req, res) {

    try {

        const { id } = req.params;
        const { status } = req.body;

        const transitions = {
            pending: ["confirmed", "cancelled"],
            confirmed: ["completed", "cancelled"],
            completed: [],
            cancelled: []
        };

        const [bookings] = await db.query(
            `SELECT status
             FROM ActivityBookings
             WHERE activity_booking_id = ?`,
            [id]
        );

        if (bookings.length === 0) {
            return res.status(404).json({
                message: "Activity booking not found"
            });
        }

        const currentStatus = bookings[0].status;

        if (!transitions[currentStatus]?.includes(status)) {
            return res.status(400).json({
                message: "Invalid status transition"
            });
        }

        const [result] = await db.query(
            `UPDATE ActivityBookings
             SET status = ?
             WHERE activity_booking_id = ?
             AND status = ?`,
            [status, id, currentStatus]
        );

        if (result.affectedRows === 0) {
            return res.status(409).json({
                message: "Booking status has changed. Please refresh."
            });
        }

        res.json({
            message: "Activity booking updated successfully",
            status
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Failed to update activity booking"
        });
    }
}


// Get all customers

async function getCustomers(req, res) {

    try {

        const [customers] = await db.query(`
            SELECT
                u.user_id,
                u.full_name,
                u.email,
                u.phone,
                DATE_FORMAT(
                    u.created_at, '%Y-%m-%d'
                ) AS created_at,

                (
                    SELECT COUNT(*)
                    FROM Bookings b
                    WHERE b.user_id = u.user_id
                ) AS room_bookings,

                (
                    SELECT COUNT(*)
                    FROM ActivityBookings ab
                    WHERE ab.user_id = u.user_id
                ) AS activity_bookings

            FROM Users u
            WHERE u.role = 'customer'
            ORDER BY u.created_at DESC
        `);

        res.json(customers);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Failed to load customers"
        });
    }
}

// Get physical rooms

async function getPhysicalRooms(req, res) {
    try {
        const [rooms] = await db.query(`
            SELECT
                r.*,
                rt.name AS room_type
            FROM Rooms r
            JOIN RoomTypes rt
                ON r.type_id = rt.type_id
            ORDER BY r.room_number
        `);

        res.json(rooms);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to load rooms"
        });
    }
}


// Add physical room

async function addPhysicalRoom(req, res) {
    try {
        const {
            room_number,
            type_id,
            floor,
            status
        } = req.body;

        if (
            typeof room_number !== "string" ||
            !room_number.trim() ||
            room_number.length > 10 ||
            !Number.isInteger(type_id) ||
            type_id <= 0 ||
            !Number.isInteger(floor) ||
            !["available", "maintenance"].includes(status)
        ) {
            return res.status(400).json({
                message: "Invalid room information"
            });
        }

        const [result] = await db.query(
            `INSERT INTO Rooms
            (room_number, type_id, floor, status)
            VALUES (?, ?, ?, ?)`,
            [room_number.trim(), type_id, floor, status]
        );

        res.status(201).json({
            message: "Room added successfully",
            room_id: result.insertId
        });

    } catch (error) {
        console.error(error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Room number already exists"
            });
        }

        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(400).json({
                message: "Invalid room type"
            });
        }

        res.status(500).json({
            message: "Failed to add room"
        });
    }
}


// Update physical room

async function updatePhysicalRoom(req, res) {

    let connection;

    try {
        const { id } = req.params;
        const { room_number, floor, status } = req.body;

        if (
            typeof room_number !== "string" ||
            !room_number.trim() ||
            room_number.length > 10 ||
            !Number.isInteger(floor) ||
            !["available", "maintenance"].includes(status)
        ) {
            return res.status(400).json({
                message: "Invalid room information"
            });
        }

        connection = await db.getConnection();

        await connection.beginTransaction();

        const [rooms] = await connection.query(
            "SELECT * FROM Rooms WHERE room_id = ?",
            [id]
        );

        if (!rooms.length) {
            await connection.rollback();

            return res.status(404).json({
                message: "Room not found"
            });
        }

        // Same lock used by the booking system

        await connection.query(
            `SELECT type_id FROM RoomTypes
             WHERE type_id = ? FOR UPDATE`,
            [rooms[0].type_id]
        );

        const [bookings] = await connection.query(
            `SELECT booking_id FROM Bookings
             WHERE room_id = ?
             AND (
                status = 'checked_in'
                OR (
                    status IN ('pending', 'confirmed')
                    AND check_out > CURRENT_DATE
                )
             )
             FOR UPDATE`,
            [id]
        );

        if (status === "maintenance" && bookings.length) {
            await connection.rollback();

            return res.status(409).json({
                message: "Room has active or upcoming bookings"
            });
        }

        const [result] = await connection.query(
            `UPDATE Rooms
             SET room_number = ?, floor = ?, status = ?
             WHERE room_id = ?`,
            [room_number.trim(), floor, status, id]
        );

        if (!result.affectedRows) {
            await connection.rollback();

            return res.status(404).json({
                message: "Room not found"
            });
        }

        await connection.commit();

        res.json({
            message: "Room updated successfully"
        });

    } catch (error) {

        if (connection) {
            await connection.rollback();
        }

        console.error(error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Room number already exists"
            });
        }

        res.status(500).json({
            message: "Failed to update room"
        });

    } finally {

        if (connection) {
            connection.release();
        }
    }
}


// Delete physical room

async function deletePhysicalRoom(req, res) {
    try {
        const [result] = await db.query(
            "DELETE FROM Rooms WHERE room_id = ?",
            [req.params.id]
        );

        if (!result.affectedRows) {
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
                message: "Cannot delete a room with booking history"
            });
        }

        console.error(error);

        res.status(500).json({
            message: "Failed to delete room"
        });
    }
}


// Get all activities, including inactive activities

async function getAdminActivities(req, res) {
    try {
        const [activities] = await db.query(`
            SELECT * FROM Activities
            ORDER BY activity_id
        `);

        res.json(activities);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to load activities"
        });
    }
}


// Validate activity information

function validActivity(data) {
    return (
        typeof data.name === "string" &&
        data.name.trim().length > 0 &&
        data.name.length <= 100 &&
        typeof data.price === "number" &&
        Number.isFinite(data.price) &&
        data.price >= 0 &&
        data.price <= 99999999.99 &&
        typeof data.description === "string" &&
        typeof data.duration === "string" &&
        data.duration.length <= 50 &&
        typeof data.image === "string" &&
        data.image.length <= 255 &&
        typeof data.is_active === "boolean"
    );
}


// Add activity

async function addActivity(req, res) {
    try {

        if (!validActivity(req.body)) {
            return res.status(400).json({
                message: "Invalid activity information"
            });
        }

        const {
            name,
            description,
            price,
            duration,
            image,
            is_active
        } = req.body;

        const [result] = await db.query(
            `INSERT INTO Activities
            (name, description, price, duration, image, is_active)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                name.trim(),
                description,
                price,
                duration,
                image,
                is_active
            ]
        );

        res.status(201).json({
            message: "Activity added successfully",
            activity_id: result.insertId
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to add activity"
        });
    }
}


// Update activity

async function updateActivity(req, res) {
    try {

        if (!validActivity(req.body)) {
            return res.status(400).json({
                message: "Invalid activity information"
            });
        }

        const {
            name,
            description,
            price,
            duration,
            image,
            is_active
        } = req.body;

        const [result] = await db.query(
            `UPDATE Activities
             SET name = ?, description = ?,
                 price = ?, duration = ?,
                 image = ?, is_active = ?
             WHERE activity_id = ?`,
            [
                name.trim(),
                description,
                price,
                duration,
                image,
                is_active,
                req.params.id
            ]
        );

        if (!result.affectedRows) {
            return res.status(404).json({
                message: "Activity not found"
            });
        }

        res.json({
            message: "Activity updated successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to update activity"
        });
    }
}


// Delete activity

async function deleteActivity(req, res) {
    try {
        const [result] = await db.query(
            "DELETE FROM Activities WHERE activity_id = ?",
            [req.params.id]
        );

        if (!result.affectedRows) {
            return res.status(404).json({
                message: "Activity not found"
            });
        }

        res.json({
            message: "Activity deleted successfully"
        });

    } catch (error) {

        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                message: "Activity has booking history. Deactivate it instead."
            });
        }

        console.error(error);

        res.status(500).json({
            message: "Failed to delete activity"
        });
    }
}

// ==================== MESSAGES ====================

async function getMessages(req, res) {
    try {
        const [messages] = await db.query(`
            SELECT *,
                DATE_FORMAT(created_at, '%Y-%m-%d %H:%i')
                AS sent_at
            FROM ContactMessages
            ORDER BY created_at DESC
        `);

        res.json(messages);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to load messages"
        });
    }
}


async function markMessageRead(req, res) {
    try {
        const [result] = await db.query(
            `UPDATE ContactMessages
             SET status = 'read'
             WHERE message_id = ?`,
            [req.params.id]
        );

        if (!result.affectedRows) {
            return res.status(404).json({
                message: "Message not found"
            });
        }

        res.json({
            message: "Message marked as read"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to update message"
        });
    }
}


async function deleteMessage(req, res) {
    try {
        const [result] = await db.query(
            "DELETE FROM ContactMessages WHERE message_id = ?",
            [req.params.id]
        );

        if (!result.affectedRows) {
            return res.status(404).json({
                message: "Message not found"
            });
        }

        res.json({
            message: "Message deleted successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to delete message"
        });
    }
}


// ==================== PAYMENTS ====================

async function getPayments(req, res) {
    try {
        const [payments] = await db.query(`
            SELECT
                p.*,
                u.full_name,
                r.room_number,
                DATE_FORMAT(
                    p.payment_date, '%Y-%m-%d %H:%i'
                ) AS paid_at
            FROM Payments p
            JOIN Bookings b
                ON p.booking_id = b.booking_id
            JOIN Users u
                ON b.user_id = u.user_id
            JOIN Rooms r
                ON b.room_id = r.room_id
            ORDER BY p.payment_id DESC
        `);

        res.json(payments);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to load payments"
        });
    }
}


async function getUnpaidBookings(req, res) {
    try {
        const [bookings] = await db.query(`
            SELECT
                b.booking_id,
                u.full_name,
                b.total_price,
                b.status,
                r.room_number
            FROM Bookings b
            JOIN Users u
                ON b.user_id = u.user_id
            JOIN Rooms r
                ON b.room_id = r.room_id
            WHERE b.status IN (
                'confirmed',
                'checked_in',
                'checked_out'
            )
            AND NOT EXISTS (
                SELECT 1
                FROM Payments p
                WHERE p.booking_id = b.booking_id
                AND p.status = 'paid'
            )
            AND b.total_price > 0
            ORDER BY b.booking_id DESC
        `);

        res.json(bookings);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to load unpaid bookings"
        });
    }
}


async function recordPayment(req, res) {

    let connection;

    try {
        const {
            booking_id,
            payment_method
        } = req.body;

        if (
            !Number.isInteger(booking_id) ||
            booking_id <= 0 ||
            !["cash", "card"].includes(payment_method)
        ) {
            return res.status(400).json({
                message: "Invalid payment information"
            });
        }

        connection = await db.getConnection();

        await connection.beginTransaction();

        const [bookings] = await connection.query(
            `SELECT * FROM Bookings
             WHERE booking_id = ?
             FOR UPDATE`,
            [booking_id]
        );

        if (!bookings.length) {
            await connection.rollback();

            return res.status(404).json({
                message: "Booking not found"
            });
        }

        const booking = bookings[0];

        if (
            !["confirmed", "checked_in", "checked_out"]
                .includes(booking.status) ||
            Number(booking.total_price) <= 0
        ) {
            await connection.rollback();

            return res.status(400).json({
                message: "Booking is not eligible for payment"
            });
        }

        const [existing] = await connection.query(
            `SELECT payment_id FROM Payments
             WHERE booking_id = ?
             AND status = 'paid'
             FOR UPDATE`,
            [booking_id]
        );

        if (existing.length) {
            await connection.rollback();

            return res.status(409).json({
                message: "Booking is already paid"
            });
        }

        await connection.query(
            `INSERT INTO Payments
            (
                booking_id,
                amount,
                payment_method,
                status,
                payment_date
            )
            VALUES (?, ?, ?, 'paid', NOW())`,
            [
                booking_id,
                booking.total_price,
                payment_method
            ]
        );

        await connection.commit();

        res.status(201).json({
            message: "Payment recorded successfully"
        });

    } catch (error) {

        if (connection) {
            await connection.rollback();
        }

        console.error(error);

        res.status(500).json({
            message: "Failed to record payment"
        });

    } finally {

        if (connection) {
            connection.release();
        }
    }
}


async function refundPayment(req, res) {
    try {
        const [result] = await db.query(
            `UPDATE Payments
             SET status = 'refunded'
             WHERE payment_id = ?
             AND status = 'paid'`,
            [req.params.id]
        );

        if (!result.affectedRows) {
            return res.status(400).json({
                message: "Payment cannot be marked as refunded"
            });
        }

        res.json({
            message: "Refund recorded successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to record refund"
        });
    }
}


// ==================== REVIEWS ====================

async function getAdminReviews(req, res) {
    try {
        const [reviews] = await db.query(`
            SELECT
                rv.*,
                u.full_name,
                rt.name AS room_name,
                DATE_FORMAT(
                    rv.created_at, '%Y-%m-%d'
                ) AS review_date
            FROM Reviews rv
            JOIN Bookings b
                ON rv.booking_id = b.booking_id
            JOIN Users u
                ON b.user_id = u.user_id
            JOIN Rooms r
                ON b.room_id = r.room_id
            JOIN RoomTypes rt
                ON r.type_id = rt.type_id
            ORDER BY rv.created_at DESC
        `);

        res.json(reviews);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to load reviews"
        });
    }
}


async function deleteReview(req, res) {
    try {
        const [result] = await db.query(
            "DELETE FROM Reviews WHERE review_id = ?",
            [req.params.id]
        );

        if (!result.affectedRows) {
            return res.status(404).json({
                message: "Review not found"
            });
        }

        res.json({
            message: "Review deleted successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to delete review"
        });
    }
}

module.exports = {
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
};