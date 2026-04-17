const Hotel = require("../models/Hotel");
const Room = require("../models/Room");
const asyncHandler = require("express-async-handler");

// @desc    Create a hotel
// @route   POST /api/hotels
exports.createHotel = asyncHandler(async (req, res) => {
  req.body.host = req.user._id;

  const name = req.body.name?.toString().trim();
  const description = req.body.description?.toString().trim();
  const address =
    req.body.location?.address?.toString().trim() ||
    req.body["location[address]"]?.toString().trim();
  const city =
    req.body.location?.city?.toString().trim() ||
    req.body["location[city]"]?.toString().trim();
  const state =
    req.body.location?.state?.toString().trim() ||
    req.body["location[state]"]?.toString().trim();
  const country =
    req.body.location?.country?.toString().trim() ||
    req.body["location[country]"]?.toString().trim();

  if (!name || !description || !address || !city || !state || !country) {
    res.status(400);
    throw new Error("All hotel fields are required");
  }

  if (!req.files || req.files.length === 0) {
    res.status(400);
    throw new Error("At least one hotel image is required");
  }

  req.body.location = { address, city, state, country };
  req.body.name = name;
  req.body.description = description;
  req.body.images = req.files.map((file) => file.path);

  const hotel = await Hotel.create(req.body);
  res.status(201).json({ success: true, hotel });
});

// @desc    Get all hotels with search/filter/pagination
// @route   GET /api/hotels
exports.getHotels = asyncHandler(async (req, res) => {
  const {
    search,
    city,
    minPrice,
    maxPrice,
    rating,
    amenities,
    sort,
    page = 1,
    limit = 12,
  } = req.query;

  let query = { isActive: true };

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { "location.city": { $regex: search, $options: "i" } },
      { "location.country": { $regex: search, $options: "i" } },
    ];
  }

  if (city) query["location.city"] = { $regex: city, $options: "i" };
  if (minPrice) query["priceRange.min"] = { $gte: Number(minPrice) };
  if (maxPrice) query["priceRange.max"] = { $lte: Number(maxPrice) };
  if (rating) query.rating = { $gte: Number(rating) };
  if (amenities) query.amenities = { $all: amenities.split(",") };

  let sortOption = { createdAt: -1 };
  if (sort === "price_low") sortOption = { "priceRange.min": 1 };
  if (sort === "price_high") sortOption = { "priceRange.max": -1 };
  if (sort === "rating") sortOption = { rating: -1 };
  if (sort === "newest") sortOption = { createdAt: -1 };

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Hotel.countDocuments(query);
  const hotels = await Hotel.find(query)
    .populate("host", "name email avatar")
    .sort(sortOption)
    .skip(skip)
    .limit(Number(limit));

  res.json({
    success: true,
    hotels,
    pagination: {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    },
  });
});

// @desc    Get single hotel
// @route   GET /api/hotels/:id
exports.getHotel = asyncHandler(async (req, res) => {
  const hotel = await Hotel.findById(req.params.id).populate(
    "host",
    "name email avatar phone",
  );
  if (!hotel) {
    res.status(404);
    throw new Error("Hotel not found");
  }
  const rooms = await Room.find({ hotel: hotel._id, isAvailable: true });
  res.json({ success: true, hotel, rooms });
});

// @desc    Update hotel
// @route   PUT /api/hotels/:id
exports.updateHotel = asyncHandler(async (req, res) => {
  let hotel = await Hotel.findById(req.params.id);
  if (!hotel) {
    res.status(404);
    throw new Error("Hotel not found");
  }

  if (
    hotel.host.toString() !== req.user._id.toString() &&
    req.user.role !== "admin"
  ) {
    res.status(403);
    throw new Error("Not authorized to update this hotel");
  }

  if (req.files && req.files.length > 0) {
    const newImages = req.files.map((file) => file.path);
    req.body.images = [...(hotel.images || []), ...newImages];
  }

  hotel = await Hotel.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  res.json({ success: true, hotel });
});

// @desc    Delete hotel
// @route   DELETE /api/hotels/:id
exports.deleteHotel = asyncHandler(async (req, res) => {
  const hotel = await Hotel.findById(req.params.id);
  if (!hotel) {
    res.status(404);
    throw new Error("Hotel not found");
  }

  if (
    hotel.host.toString() !== req.user._id.toString() &&
    req.user.role !== "admin"
  ) {
    res.status(403);
    throw new Error("Not authorized to delete this hotel");
  }

  await Room.deleteMany({ hotel: hotel._id });
  await Hotel.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "Hotel deleted successfully" });
});

// @desc    Get host's hotels
// @route   GET /api/hotels/host/my
exports.getMyHotels = asyncHandler(async (req, res) => {
  const hotels = await Hotel.find({ host: req.user._id }).sort({
    createdAt: -1,
  });
  res.json({ success: true, hotels });
});
