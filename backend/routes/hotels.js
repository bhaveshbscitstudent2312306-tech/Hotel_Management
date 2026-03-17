const express = require('express');
const router = express.Router();
const {
  createHotel, getHotels, getHotel, updateHotel, deleteHotel, getMyHotels
} = require('../controllers/hotelController');
const { protect, authorize } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

router.route('/')
  .get(getHotels)
  .post(protect, authorize('host'), upload.array('images', 5), createHotel);

router.get('/host/my', protect, authorize('host'), getMyHotels);

router.route('/:id')
  .get(getHotel)
  .put(protect, authorize('host', 'admin'), upload.array('images', 5), updateHotel)
  .delete(protect, authorize('host', 'admin'), deleteHotel);

module.exports = router;
