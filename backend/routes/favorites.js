const express = require('express');
const router = express.Router();
const { toggleFavorite, getMyFavorites, checkFavorite } = require('../controllers/favoriteController');
const { protect } = require('../middleware/auth');

router.post('/toggle', protect, toggleFavorite);
router.get('/my', protect, getMyFavorites);
router.get('/check/:hotelId', protect, checkFavorite);

module.exports = router;
