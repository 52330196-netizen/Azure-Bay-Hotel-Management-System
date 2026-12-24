const db = require("../config/db");


async function getReviews(req, res) {
    try {
        const [reviews] = await db.query(`
            SELECT
                rv.review_id,
                rv.rating,
                rv.comment,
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


async function addReview(req, res) {
    try {

        if (req.user.role !== "customer") {
            return res.status(403).json({
                message: "Only customers can submit reviews"
            });
        }

        const {
            booking_id,
            rating,
            comment
        } = req.body;

        if (
            !Number.isInteger(booking_id) ||
            booking_id <= 0 ||
            !Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5 ||
            typeof comment !== "string" ||
            !comment.trim() ||
            comment.length > 1000
        ) {
            return res.status(400).json({
                message: "Invalid review information"
            });
        }

        const [bookings] = await db.query(
            `SELECT booking_id FROM Bookings
             WHERE booking_id = ?
             AND user_id = ?
             AND status = 'checked_out'`,
            [booking_id, req.user.id]
        );

        if (!bookings.length) {
            return res.status(403).json({
                message: "You can only review your completed stays"
            });
        }

        await db.query(
            `INSERT INTO Reviews
             (booking_id, rating, comment)
             VALUES (?, ?, ?)`,
            [booking_id, rating, comment.trim()]
        );

        res.status(201).json({
            message: "Thank you for your review"
        });

    } catch (error) {

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "You have already reviewed this booking"
            });
        }

        console.error(error);

        res.status(500).json({
            message: "Failed to submit review"
        });
    }
}


module.exports = {
    getReviews,
    addReview
};