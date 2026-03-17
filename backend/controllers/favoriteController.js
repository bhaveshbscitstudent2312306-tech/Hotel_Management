const Favorite = require('../models/Favorite');
const asyncHandler = require('express-async-handler');

// @desc    Toggle favorite
// @route   POST /api/favorites/toggle
exports.toggleFavorite = asyncHandler(async (req, res) => {
  const { hotel } = req.body;

  const existing = await Favorite.findOne({ user: req.user._id, hotel });
  if (existing) {
    await Favorite.findByIdAndDelete(existing._id);
    res.json({ success: true, isFavorited: false, message: 'Removed from favorites' });
  } else {
    await Favorite.create({ user: req.user._id, hotel });
    res.json({ success: true, isFavorited: true, message: 'Added to favorites' });
  }
});

// @desc    Get my favorites
// @route   GET /api/favorites/my
exports.getMyFavorites = asyncHandler(async (req, res) => {
  const favorites = await Favorite.find({ user: req.user._id })
    .populate({
      path: 'hotel',
      select: 'name location images rating priceRange amenities'
    })
    .sort({ createdAt: -1 });

  res.json({ success: true, favorites });
});

// @desc    Check if hotel is favorited
// @route   GET /api/favorites/check/:hotelId
exports.checkFavorite = asyncHandler(async (req, res) => {
  const fav = await Favorite.findOne({ user: req.user._id, hotel: req.params.hotelId });
  res.json({ success: true, isFavorited: !!fav });
});
