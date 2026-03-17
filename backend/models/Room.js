const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  hotel: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true },
  title: { type: String, required: [true, 'Please add a room title'], trim: true },
  type: { type: String, required: true, enum: ['single', 'double', 'suite', 'deluxe', 'presidential'] },
  description: { type: String, default: '' },
  price: { type: Number, required: [true, 'Please add price per night'] },
  capacity: { type: Number, required: true, default: 2 },
  amenities: [{ type: String }],
  images: [{ type: String }],
  isAvailable: { type: Boolean, default: true },
  roomNumber: { type: String, default: '' }
}, { timestamps: true });

roomSchema.index({ hotel: 1 });
roomSchema.index({ price: 1 });

module.exports = mongoose.model('Room', roomSchema);
