const mongoose = require('mongoose');

const hotelSchema = new mongoose.Schema({
  host: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: [true, 'Please add a hotel name'], trim: true },
  description: { type: String, required: [true, 'Please add a description'] },
  location: {
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, default: '' },
    country: { type: String, required: true }
  },
  images: [{ type: String }],
  amenities: [{ type: String }],
  rating: { type: Number, default: 0, min: 0, max: 5 },
  totalReviews: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  priceRange: {
    min: { type: Number, default: 0 },
    max: { type: Number, default: 0 }
  }
}, { timestamps: true });

hotelSchema.index({ 'location.city': 1 });
hotelSchema.index({ rating: -1 });
hotelSchema.index({ 'priceRange.min': 1, 'priceRange.max': 1 });

module.exports = mongoose.model('Hotel', hotelSchema);
