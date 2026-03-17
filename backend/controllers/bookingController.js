const Booking = require('../models/Booking');
const Room = require('../models/Room');
const Hotel = require('../models/Hotel');
const asyncHandler = require('express-async-handler');

// @desc    Create booking
// @route   POST /api/bookings
exports.createBooking = asyncHandler(async (req, res) => {
  const { room, hotel, checkIn, checkOut, guests, totalPrice, paymentId, specialRequests } = req.body;

  // Check room availability for dates
  const conflicting = await Booking.findOne({
    room,
    status: { $in: ['pending', 'confirmed'] },
    $or: [
      { checkIn: { $lt: new Date(checkOut) }, checkOut: { $gt: new Date(checkIn) } }
    ]
  });

  if (conflicting) {
    res.status(400);
    throw new Error('Room is not available for the selected dates');
  }

  const booking = await Booking.create({
    guest: req.user._id,
    room,
    hotel,
    checkIn,
    checkOut,
    guests,
    totalPrice,
    paymentId: paymentId || '',
    paymentStatus: paymentId ? 'paid' : 'pending',
    specialRequests
  });

  await booking.populate([
    { path: 'room', select: 'title type price' },
    { path: 'hotel', select: 'name location' }
  ]);

  res.status(201).json({ success: true, booking });
});

// @desc    Get my bookings (guest)
// @route   GET /api/bookings/my
exports.getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ guest: req.user._id })
    .populate('room', 'title type price images')
    .populate('hotel', 'name location images')
    .sort({ createdAt: -1 });

  res.json({ success: true, bookings });
});

// @desc    Get host bookings
// @route   GET /api/bookings/host
exports.getHostBookings = asyncHandler(async (req, res) => {
  const hotels = await Hotel.find({ host: req.user._id });
  const hotelIds = hotels.map(h => h._id);

  const bookings = await Booking.find({ hotel: { $in: hotelIds } })
    .populate('guest', 'name email phone')
    .populate('room', 'title type price')
    .populate('hotel', 'name')
    .sort({ createdAt: -1 });

  res.json({ success: true, bookings });
});

// @desc    Update booking status
// @route   PUT /api/bookings/:id/status
exports.updateBookingStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  // Host can confirm or reject
  if (req.user.role === 'host') {
    const hotel = await Hotel.findById(booking.hotel);
    if (hotel.host.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized');
    }
  }

  // Guest can only cancel their own bookings
  if (req.user.role === 'guest') {
    if (booking.guest.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized');
    }
    if (status !== 'cancelled') {
      res.status(400);
      throw new Error('You can only cancel your bookings');
    }
  }

  booking.status = status;
  if (status === 'cancelled' && booking.paymentStatus === 'paid') {
    booking.paymentStatus = 'refunded';
  }
  await booking.save();

  res.json({ success: true, booking });
});

// @desc    Delete booking
// @route   DELETE /api/bookings/:id
exports.deleteBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  if (booking.guest.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized');
  }

  await Booking.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Booking deleted' });
});
