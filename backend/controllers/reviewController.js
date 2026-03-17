const Review = require('../models/Review');
const Hotel = require('../models/Hotel');
const asyncHandler = require('express-async-handler');

// @desc    Create review
// @route   POST /api/reviews
exports.createReview = asyncHandler(async (req, res) => {
  const { hotel, rating, comment } = req.body;

  const existingReview = await Review.findOne({ user: req.user._id, hotel });
  if (existingReview) {
    res.status(400);
    throw new Error('You have already reviewed this hotel');
  }

  const review = await Review.create({
    user: req.user._id,
    hotel,
    rating,
    comment
  });

  // Update hotel average rating
  const reviews = await Review.find({ hotel });
  const avgRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
  await Hotel.findByIdAndUpdate(hotel, {
    rating: Math.round(avgRating * 10) / 10,
    totalReviews: reviews.length
  });

  await review.populate('user', 'name avatar');
  res.status(201).json({ success: true, review });
});

// @desc    Get reviews for hotel
// @route   GET /api/reviews/hotel/:hotelId
exports.getHotelReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ hotel: req.params.hotelId })
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 });

  res.json({ success: true, reviews });
});

// @desc    Delete review
// @route   DELETE /api/reviews/:id
exports.deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }

  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized');
  }

  const hotelId = review.hotel;
  await Review.findByIdAndDelete(req.params.id);

  // Recalculate hotel rating
  const reviews = await Review.find({ hotel: hotelId });
  if (reviews.length > 0) {
    const avgRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
    await Hotel.findByIdAndUpdate(hotelId, {
      rating: Math.round(avgRating * 10) / 10,
      totalReviews: reviews.length
    });
  } else {
    await Hotel.findByIdAndUpdate(hotelId, { rating: 0, totalReviews: 0 });
  }

  res.json({ success: true, message: 'Review deleted' });
});
