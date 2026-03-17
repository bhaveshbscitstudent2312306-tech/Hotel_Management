const User = require('../models/User');
const Hotel = require('../models/Hotel');
const Booking = require('../models/Booking');
const Room = require('../models/Room');
const asyncHandler = require('express-async-handler');

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
exports.getStats = asyncHandler(async (req, res) => {
  const totalUsers = await User.countDocuments({ role: 'guest' });
  const totalHosts = await User.countDocuments({ role: 'host' });
  const totalHotels = await Hotel.countDocuments();
  const totalRooms = await Room.countDocuments();
  const totalBookings = await Booking.countDocuments();

  const revenueResult = await Booking.aggregate([
    { $match: { paymentStatus: 'paid' } },
    { $group: { _id: null, total: { $sum: '$totalPrice' } } }
  ]);
  const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

  // Monthly bookings for chart (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const monthlyBookings = await Booking.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
        count: { $sum: 1 },
        revenue: { $sum: '$totalPrice' }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  // Recent bookings
  const recentBookings = await Booking.find()
    .populate('guest', 'name email')
    .populate('hotel', 'name')
    .populate('room', 'title')
    .sort({ createdAt: -1 })
    .limit(10);

  res.json({
    success: true,
    stats: {
      totalUsers,
      totalHosts,
      totalHotels,
      totalRooms,
      totalBookings,
      totalRevenue,
      monthlyBookings,
      recentBookings
    }
  });
});

// @desc    Get all users
// @route   GET /api/admin/users
exports.getUsers = asyncHandler(async (req, res) => {
  const { role, search, page = 1, limit = 20 } = req.query;
  let query = {};

  if (role) query.role = role;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const total = await User.countDocuments(query);
  const users = await User.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit));

  res.json({
    success: true,
    users,
    pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) }
  });
});

// @desc    Block/unblock user
// @route   PUT /api/admin/users/:id/block
exports.toggleBlockUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  user.isBlocked = !user.isBlocked;
  await user.save();
  res.json({ success: true, user, message: user.isBlocked ? 'User blocked' : 'User unblocked' });
});

// @desc    Approve host
// @route   PUT /api/admin/hosts/:id/approve
exports.approveHost = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user || user.role !== 'host') {
    res.status(404);
    throw new Error('Host not found');
  }

  user.isApproved = true;
  await user.save();
  res.json({ success: true, user, message: 'Host approved successfully' });
});

// @desc    Get all hotels (admin)
// @route   GET /api/admin/hotels
exports.getAllHotels = asyncHandler(async (req, res) => {
  const hotels = await Hotel.find()
    .populate('host', 'name email')
    .sort({ createdAt: -1 });
  res.json({ success: true, hotels });
});

// @desc    Delete hotel (admin)
// @route   DELETE /api/admin/hotels/:id
exports.adminDeleteHotel = asyncHandler(async (req, res) => {
  const hotel = await Hotel.findById(req.params.id);
  if (!hotel) {
    res.status(404);
    throw new Error('Hotel not found');
  }

  await Room.deleteMany({ hotel: hotel._id });
  await Hotel.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Hotel deleted by admin' });
});

// @desc    Get all bookings (admin)
// @route   GET /api/admin/bookings
exports.getAllBookings = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  let query = {};
  if (status) query.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Booking.countDocuments(query);
  const bookings = await Booking.find(query)
    .populate('guest', 'name email')
    .populate('hotel', 'name')
    .populate('room', 'title type price')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  res.json({
    success: true,
    bookings,
    pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) }
  });
});

// @desc    Delete user (admin)
// @route   DELETE /api/admin/users/:id
exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  if (user.role === 'admin') {
    res.status(400);
    throw new Error('Cannot delete admin user');
  }
  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'User deleted' });
});
