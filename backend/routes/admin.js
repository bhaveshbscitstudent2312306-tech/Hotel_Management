const express = require('express');
const router = express.Router();
const {
  getStats, getUsers, toggleBlockUser, approveHost,
  getAllHotels, adminDeleteHotel, getAllBookings, deleteUser
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/stats', getStats);
router.get('/users', getUsers);
router.put('/users/:id/block', toggleBlockUser);
router.delete('/users/:id', deleteUser);
router.put('/hosts/:id/approve', approveHost);
router.get('/hotels', getAllHotels);
router.delete('/hotels/:id', adminDeleteHotel);
router.get('/bookings', getAllBookings);

module.exports = router;
