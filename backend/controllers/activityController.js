const db = require("../config/db");

// Get all active activities

async function getActivities(req, res) {
    try {
        const [activities] = await db.query(
            `SELECT * FROM Activities
             WHERE is_active = TRUE
             ORDER BY activity_id`
        );

        res.json(activities);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to get activities"
        });
    }
}

// Get activity by ID

async function getActivityById(req, res) {
    try {
        const [activities] = await db.query(
            `SELECT * FROM Activities
             WHERE activity_id = ?
             AND is_active = TRUE`,
            [req.params.id]
        );

        if (activities.length === 0) {
            return res.status(404).json({
                message: "Activity not found"
            });
        }

        res.json(activities[0]);

    } catch (error) {
        res.status(500).json({
            message: "Failed to get activity"
        });
    }
}

// Book an activity

async function bookActivity(req, res) {
    try {

        if (req.user.role !== "customer") {
            return res.status(403).json({
                message: "Customer access only"
            });
        }

        const {
            activity_id,
            booking_date,
            booking_time,
            guests
        } = req.body;

        if (
            !Number.isInteger(activity_id) ||
            activity_id <= 0 ||
            !Number.isInteger(guests) ||
            guests <= 0 ||
            guests > 20 ||
            typeof booking_date !== "string" ||
            typeof booking_time !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(booking_date) ||
            !/^([01]\d|2[0-3]):[0-5]\d$/.test(booking_time)
        ) {
            return res.status(400).json({
                message: "Invalid booking information"
            });
        }

        const date = new Date(
            booking_date + "T00:00:00Z"
        );

        if (
            isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== booking_date
        ) {
            return res.status(400).json({
                message: "Invalid booking date"
            });
        }

        const now = new Intl.DateTimeFormat("sv-SE", {
            timeZone: "Asia/Beirut",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23"
        }).format(new Date());

        if (`${booking_date} ${booking_time}` <= now) {
            return res.status(400).json({
                message: "Please select a future date and time"
            });
        }

        const [activities] = await db.query(
            `SELECT * FROM Activities
             WHERE activity_id = ?
             AND is_active = TRUE`,
            [activity_id]
        );

        if (activities.length === 0) {
            return res.status(404).json({
                message: "Activity not found"
            });
        }

        const activity = activities[0];

        const total_price =
            Number(activity.price) * guests;

        const [result] = await db.query(
            `INSERT INTO ActivityBookings
            (
                user_id,
                activity_id,
                booking_date,
                booking_time,
                guests,
                total_price,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
            [
                req.user.id,
                activity_id,
                booking_date,
                booking_time,
                guests,
                total_price
            ]
        );

        res.status(201).json({
            message: "Activity booked successfully",
            activity_booking_id: result.insertId,
            activity_name: activity.name,
            total_price,
            status: "pending"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to book activity"
        });
    }
}

// Get customer's activity bookings

async function getMyActivityBookings(req, res) {
    try {
        const [bookings] = await db.query(
            `SELECT ab.*,
                    a.name AS activity_name,
                    a.image,
                    a.duration
             FROM ActivityBookings ab
             JOIN Activities a
             ON ab.activity_id = a.activity_id
             WHERE ab.user_id = ?
             ORDER BY ab.booking_date DESC,
                      ab.booking_time DESC`,
            [req.user.id]
        );

        res.json(bookings);

    } catch (error) {
        res.status(500).json({
            message: "Failed to get activity bookings"
        });
    }
}

// Cancel activity booking

async function cancelActivityBooking(req, res) {
    try {

        const [result] = await db.query(
            `UPDATE ActivityBookings
             SET status = 'cancelled'
             WHERE activity_booking_id = ?
             AND user_id = ?
             AND status IN ('pending', 'confirmed')
             AND booking_date > CURRENT_DATE`,
            [req.params.id, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({
                message: "Booking cannot be cancelled"
            });
        }

        res.json({
            message: "Activity booking cancelled successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to cancel activity booking"
        });
    }
}

module.exports = {
    getActivities,
    getActivityById,
    bookActivity,
    getMyActivityBookings,
    cancelActivityBooking
};