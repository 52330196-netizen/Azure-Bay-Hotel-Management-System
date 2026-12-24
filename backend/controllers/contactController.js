const db = require("../config/db");

async function sendMessage(req, res) {

    try {

        const {
            full_name,
            email,
            subject,
            message
        } = req.body;

        if (
            typeof full_name !== "string" ||
            typeof email !== "string" ||
            typeof subject !== "string" ||
            typeof message !== "string" ||
            !full_name.trim() ||
            !email.trim() ||
            !subject.trim() ||
            !message.trim()
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (
            full_name.length > 100 ||
            email.length > 150 ||
            subject.length > 150 ||
            message.length > 3000
        ) {
            return res.status(400).json({
                message: "Input is too long"
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return res.status(400).json({
                message: "Invalid email address"
            });
        }

        await db.query(
            `INSERT INTO ContactMessages
            (full_name, email, subject, message)
            VALUES (?, ?, ?, ?)`,
            [
                full_name.trim(),
                email.trim(),
                subject.trim(),
                message.trim()
            ]
        );

        res.status(201).json({
            message: "Your message has been sent successfully"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Failed to send message"
        });
    }
}

module.exports = { sendMessage };