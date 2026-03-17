const express = require('express');
const router = express.Router();
const { createReview, getHotelReviews, deleteReview } = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

router.post('/', protect, createReview);
router.get('/hotel/:hotelId', getHotelReviews);
router.delete('/:id', protect, deleteReview);

module.exports = router;
