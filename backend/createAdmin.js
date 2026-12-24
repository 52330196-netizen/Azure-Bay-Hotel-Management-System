require("dotenv").config();

const db = require("./config/db");
const bcrypt = require("bcryptjs");

async function createAdmin() {
    try {
        const name = "Hotel Admin";
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        if (!email || !password || password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72) {
            throw new Error("Invalid admin credentials");
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await db.query(
            `INSERT INTO Users
            (full_name, email, password, role)
            VALUES (?, ?, ?, 'admin')`,
            [name, email, hashedPassword]
        );

        console.log("Admin created successfully");

    } catch (error) {
        console.error(error.message);

    } finally {
        await db.end();
    }
}

createAdmin();