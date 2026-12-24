const db = require("../config/db");

// Validate date

function validDate(value) {
    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return false;
    }

    const date = new Date(value + "T00:00:00Z");

    return (
        !isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    );
}

// Validate booking data

function validBooking(data) {
    const { type_id, check_in, check_out, guests } = data;

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Beirut",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());

    return (
        Number.isInteger(type_id) &&
        type_id > 0 &&
        Number.isInteger(guests) &&
        guests > 0 &&
        validDate(check_in) &&
        validDate(check_out) &&
        check_in >= today &&
        check_out > check_in
    );
}

// Calculate number of nights

function calculateNights(check_in, check_out) {
    const start = new Date(check_in);
    const end = new Date(check_out);

    return (end - start) / (1000 * 60 * 60 * 24);
}

// Find available rooms

async function findAvailableRooms(
    connection, type_id, check_in, check_out
) {
    const [rooms] = await connection.query(
        `SELECT r.room_id, r.room_number
         FROM Rooms r
         WHERE r.type_id = ?
         AND r.status = 'available'
         AND NOT EXISTS (
             SELECT 1 FROM Bookings b
             WHERE b.room_id = r.room_id
             AND b.status IN (
                 'pending', 'confirmed', 'checked_in'
             )
             AND b.check_in < ?
             AND b.check_out > ?
         )
         ORDER BY r.room_id`,
        [type_id, check_out, check_in]
    );

    return rooms;
}

// Check Availability

async function checkAvailability(req, res) {
    try {
        const data = {
            type_id: Number(req.query.type_id),
            check_in: req.query.check_in,
            check_out: req.query.check_out,
            guests: Number(req.query.guests)
        };

        if (!validBooking(data)) {
            return res.status(400).json({
                message: "Invalid booking information"
            });
        }

        const {
            type_id, check_in, check_out, guests
        } = data;

        const [types] = await db.query(
            "SELECT * FROM RoomTypes WHERE type_id = ?",
            [type_id]
        );

        if (types.length === 0) {
            return res.status(404).json({
                message: "Room type not found"
            });
        }

        const roomType = types[0];

        if (guests > roomType.capacity) {
            return res.status(400).json({
                message: "Room capacity exceeded"
            });
        }

        const rooms = await findAvailableRooms(
            db, type_id, check_in, check_out
        );

        const nights = calculateNights(
            check_in, check_out
        );

        res.json({
            available: rooms.length > 0,
            available_rooms: rooms.length,
            nights: nights,
            price_per_night: Number(roomType.price),
            total_price: Number(roomType.price) * nights
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to check availability"
        });
    }
}

// Create Booking

async function createBooking(req, res) {
    let connection;

    try {
        if (req.user.role !== "customer") {
            return res.status(403).json({
                message: "Customer access only"
            });
        }

        if (!validBooking(req.body)) {
            return res.status(400).json({
                message: "Invalid booking information"
            });
        }

        const {
            type_id, check_in, check_out, guests
        } = req.body;

        const user_id = req.user.id;

        connection = await db.getConnection();

        await connection.beginTransaction();

        // Lock room type to prevent double booking

        const [types] = await connection.query(
            `SELECT * FROM RoomTypes
             WHERE type_id = ? FOR UPDATE`,
            [type_id]
        );

        if (types.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                message: "Room type not found"
            });
        }

        const roomType = types[0];

        if (guests > roomType.capacity) {
            await connection.rollback();

            return res.status(400).json({
                message: "Room capacity exceeded"
            });
        }

        const rooms = await findAvailableRooms(
            connection, type_id, check_in, check_out
        );

        if (rooms.length === 0) {
            await connection.rollback();

            return res.status(409).json({
                message: "No rooms available for these dates"
            });
        }

        const room = rooms[0];

        const nights = calculateNights(
            check_in, check_out
        );

        const total_price =
            Number(roomType.price) * nights;

        const [result] = await connection.query(
            `INSERT INTO Bookings
            (user_id, room_id, check_in, check_out,
             guests, total_price, status)
            VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
            [
                user_id,
                room.room_id,
                check_in,
                check_out,
                guests,
                total_price
            ]
        );

        await connection.commit();

        res.status(201).json({
            message: "Booking created successfully",
            booking_id: result.insertId,
            room_number: room.room_number,
            nights: nights,
            total_price: total_price,
            status: "pending"
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error(error);

        res.status(500).json({
            message: "Failed to create booking"
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
}

// Get Customer Bookings

async function getMyBookings(req, res) {

    try {

        const [bookings] = await db.query(`
            SELECT
                b.*,
                DATE_FORMAT(
                    b.check_in, '%Y-%m-%d'
                ) AS check_in,
                DATE_FORMAT(
                    b.check_out, '%Y-%m-%d'
                ) AS check_out,
                r.room_number,
                rt.name AS room_name,
                rt.image,
                rv.review_id,

                EXISTS (
                    SELECT 1 FROM Payments p
                    WHERE p.booking_id = b.booking_id
                    AND p.status = 'paid'
                ) AS is_paid

            FROM Bookings b

            JOIN Rooms r
                ON b.room_id = r.room_id

            JOIN RoomTypes rt
                ON r.type_id = rt.type_id

            LEFT JOIN Reviews rv
                ON b.booking_id = rv.booking_id

            WHERE b.user_id = ?

            ORDER BY b.created_at DESC
        `, [req.user.id]);

        res.json(bookings);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Failed to load bookings"
        });
    }
}

// Cancel Booking

async function cancelBooking(req, res) {
    try {
        const [result] = await db.query(
            `UPDATE Bookings
             SET status = 'cancelled'
             WHERE booking_id = ?
             AND user_id = ?
             AND status IN ('pending', 'confirmed')
             AND check_in > CURRENT_DATE`,
            [req.params.id, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({
                message: "Booking cannot be cancelled"
            });
        }

        res.json({
            message: "Booking cancelled successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to cancel booking"
        });
    }
}

module.exports = {
    checkAvailability,
    createBooking,
    getMyBookings,
    cancelBooking
};