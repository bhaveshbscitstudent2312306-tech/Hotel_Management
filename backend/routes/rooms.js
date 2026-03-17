const express = require('express');
const router = express.Router();
const { createRoom, getRoomsByHotel, getRoom, updateRoom, deleteRoom } = require('../controllers/roomController');
const { protect, authorize } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

router.route('/')
  .post(protect, authorize('host'), upload.array('images', 5), createRoom);

router.get('/hotel/:hotelId', getRoomsByHotel);

router.route('/:id')
  .get(getRoom)
  .put(protect, authorize('host'), upload.array('images', 5), updateRoom)
  .delete(protect, authorize('host', 'admin'), deleteRoom);

module.exports = router;
