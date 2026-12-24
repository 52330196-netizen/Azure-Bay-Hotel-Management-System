const express = require("express");

const {
    getReviews,
    addReview
} = require("../controllers/reviewController");

const {
    authenticate
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getReviews);
router.post("/", authenticate, addReview);

module.exports = router;