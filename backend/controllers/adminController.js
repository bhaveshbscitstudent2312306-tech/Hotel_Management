const User = require("../models/User");
const Hotel = require("../models/Hotel");
const Booking = require("../models/Booking");
const Room = require("../models/Room");
const asyncHandler = require("express-async-handler");
const {
  generateUserPDF,
  generateUsersPDF,
} = require("../utils/userPdfGenerator");

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
exports.getStats = asyncHandler(async (req, res) => {
  const totalUsers = await User.countDocuments({ role: "guest" });
  const totalHosts = await User.countDocuments({ role: "host" });
  const totalHotels = await Hotel.countDocuments();
  const totalRooms = await Room.countDocuments();
  const totalBookings = await Booking.countDocuments();

  const revenueResult = await Booking.aggregate([
    { $match: { paymentStatus: "paid" } },
    { $group: { _id: null, total: { $sum: "$totalPrice" } } },
  ]);
  const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

  // Monthly bookings for chart (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const monthlyBookings = await Booking.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
        count: { $sum: 1 },
        revenue: { $sum: "$totalPrice" },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  // Recent bookings
  const recentBookings = await Booking.find()
    .populate("guest", "name email")
    .populate("hotel", "name")
    .populate("room", "title")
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
      recentBookings,
    },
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
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const total = await User.countDocuments(query);
  const users = await User.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  res.json({
    success: true,
    users,
    pagination: {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    },
  });
});

// @desc    Create a new user (admin only)
// @route   POST /api/admin/users
exports.createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role = "guest" } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Name, email, and password are required");
  }

  if (/[0-9]/.test(name)) {
    res.status(400);
    throw new Error("Name cannot contain numbers");
  }

  if (email !== email.toLowerCase()) {
    res.status(400);
    throw new Error("Email must be all lowercase");
  }

  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error("User already exists");
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
    isApproved: true,
  });

  res.status(201).json({
    success: true,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      phone: user.phone,
      isApproved: user.isApproved,
    },
  });
});

// @desc    Block/unblock user
// @route   PUT /api/admin/users/:id/block
exports.toggleBlockUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  if (user.role === "admin") {
    res.status(400);
    throw new Error("Admin users cannot be blocked or unblocked");
  }

  user.isBlocked = !user.isBlocked;
  await user.save();
  res.json({
    success: true,
    user,
    message: user.isBlocked ? "User blocked" : "User unblocked",
  });
});

// @desc    Download user PDF
// @route   GET /api/admin/users/:id/pdf
exports.downloadUserPdf = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  const pdfBuffer = await generateUserPDF(user);
  const filename = `User-${user.name.replace(/\s+/g, "_")}-${user._id.toString().slice(-6)}.pdf`;

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.send(pdfBuffer);
});

// @desc    Download all users PDF
// @route   GET /api/admin/users/pdf
exports.downloadUsersPdf = asyncHandler(async (req, res) => {
  const { role, search } = req.query;
  let query = {};

  if (role) query.role = role;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  const users = await User.find(query).sort({ createdAt: -1 });
  const pdfBuffer = await generateUsersPDF(users);
  const filename = `Users-Report-${new Date().toISOString().slice(0, 10)}.pdf`;

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.send(pdfBuffer);
});

// @desc    Approve host
// @route   PUT /api/admin/hosts/:id/approve
exports.approveHost = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user || user.role !== "host") {
    res.status(404);
    throw new Error("Host not found");
  }

  user.isApproved = true;
  await user.save();
  res.json({ success: true, user, message: "Host approved successfully" });
});

// @desc    Get all hotels (admin)
// @route   GET /api/admin/hotels
exports.getAllHotels = asyncHandler(async (req, res) => {
  const hotels = await Hotel.find()
    .populate("host", "name email")
    .sort({ createdAt: -1 });
  res.json({ success: true, hotels });
});

// @desc    Delete hotel (admin)
// @route   DELETE /api/admin/hotels/:id
exports.adminDeleteHotel = asyncHandler(async (req, res) => {
  const hotel = await Hotel.findById(req.params.id);
  if (!hotel) {
    res.status(404);
    throw new Error("Hotel not found");
  }

  await Room.deleteMany({ hotel: hotel._id });
  await Hotel.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "Hotel deleted by admin" });
});

// @desc    Get all bookings (admin)
// @route   GET /api/admin/bookings
exports.getAllBookings = asyncHandler(async (req, res) => {
  const { status, date, page = 1, limit = 20 } = req.query;
  let query = {};
  if (status) query.status = status;
  if (date) {
    const selectedDate = new Date(date);
    if (!isNaN(selectedDate)) {
      const nextDay = new Date(selectedDate);
      nextDay.setDate(nextDay.getDate() + 1);
      query.checkIn = { $lt: nextDay };
      query.checkOut = { $gte: selectedDate };
    }
  }

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Booking.countDocuments(query);
  const bookings = await Booking.find(query)
    .populate("guest", "name email")
    .populate("hotel", "name")
    .populate("room", "title type price")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  res.json({
    success: true,
    bookings,
    pagination: {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    },
  });
});

// @desc    Delete user (admin)
// @route   DELETE /api/admin/users/:id
exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }
  if (user.role === "admin") {
    res.status(400);
    throw new Error("Cannot delete admin user");
  }
  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "User deleted" });
});
