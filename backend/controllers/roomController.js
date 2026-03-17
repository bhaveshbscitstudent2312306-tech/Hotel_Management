const Room = require("../models/Room");
const Hotel = require("../models/Hotel");
const asyncHandler = require("express-async-handler");

// @desc Create a room
// @route POST /api/rooms
exports.createRoom = asyncHandler(async (req, res) => {
  const hotel = await Hotel.findById(req.body.hotel);

  if (!hotel) {
    res.status(404);
    throw new Error("Hotel not found");
  }

  if (hotel.host.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized to add rooms to this hotel");
  }

  if (req.files && req.files.length > 0) {
    req.body.images = req.files.map((file) => file.path);
  }

  const room = await Room.create(req.body);

  const rooms = await Room.find({ hotel: hotel._id });
  const prices = rooms.map((r) => r.price);

  hotel.priceRange = {
    min: Math.min(...prices),
    max: Math.max(...prices),
  };

  await hotel.save();

  res.status(201).json({ success: true, room });
});

// @desc Get rooms by hotel
// @route GET /api/rooms/hotel/:hotelId
exports.getRoomsByHotel = asyncHandler(async (req, res) => {
  const rooms = await Room.find({ hotel: req.params.hotelId }).sort({
    _id: -1,
  });

  res.json({ success: true, rooms });
});

// @desc Get single room
// @route GET /api/rooms/:id
exports.getRoom = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id).populate("hotel");

  if (!room) {
    res.status(404);
    throw new Error("Room not found");
  }

  res.json({ success: true, room });
});

// @desc Update room
// @route PUT /api/rooms/:id
exports.updateRoom = asyncHandler(async (req, res) => {
  let room = await Room.findById(req.params.id);

  if (!room) {
    res.status(404);
    throw new Error("Room not found");
  }

  const hotel = await Hotel.findById(room.hotel);

  if (hotel.host.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized to update this room");
  }

  if (req.files && req.files.length > 0) {
    const newImages = req.files.map((file) => file.path);
    req.body.images = [...(room.images || []), ...newImages];
  }

  room = await Room.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  const rooms = await Room.find({ hotel: hotel._id });
  const prices = rooms.map((r) => r.price);

  hotel.priceRange = {
    min: Math.min(...prices),
    max: Math.max(...prices),
  };

  await hotel.save();

  res.json({ success: true, room });
});

// @desc Delete room
// @route DELETE /api/rooms/:id
exports.deleteRoom = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id);

  if (!room) {
    res.status(404);
    throw new Error("Room not found");
  }

  const hotel = await Hotel.findById(room.hotel);

  if (
    hotel.host.toString() !== req.user._id.toString() &&
    req.user.role !== "admin"
  ) {
    res.status(403);
    throw new Error("Not authorized to delete this room");
  }

  await Room.findByIdAndDelete(req.params.id);

  const rooms = await Room.find({ hotel: hotel._id });

  if (rooms.length > 0) {
    const prices = rooms.map((r) => r.price);

    hotel.priceRange = {
      min: Math.min(...prices),
      max: Math.max(...prices),
    };
  } else {
    hotel.priceRange = { min: 0, max: 0 };
  }

  await hotel.save();

  res.json({ success: true, message: "Room deleted successfully" });
});
