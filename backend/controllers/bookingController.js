const Booking = require("../models/Booking");
const Room = require("../models/Room");
const Hotel = require("../models/Hotel");
const asyncHandler = require("express-async-handler");
const { generateInvoicePDF } = require("../utils/invoiceGenerator");

// @desc    Create booking
// @route   POST /api/bookings
exports.createBooking = asyncHandler(async (req, res) => {
  const {
    room,
    hotel,
    checkIn,
    checkOut,
    guests,
    totalPrice,
    paymentId,
    specialRequests,
  } = req.body;

  // Check room availability for dates
  const conflicting = await Booking.findOne({
    room,
    status: { $in: ["pending", "confirmed"] },
    $or: [
      {
        checkIn: { $lt: new Date(checkOut) },
        checkOut: { $gt: new Date(checkIn) },
      },
    ],
  });

  if (conflicting) {
    res.status(400);
    throw new Error("Room is not available for the selected dates");
  }

  const booking = await Booking.create({
    guest: req.user._id,
    room,
    hotel,
    checkIn,
    checkOut,
    guests,
    totalPrice,
    paymentId: paymentId || "",
    paymentStatus: paymentId ? "paid" : "pending",
    specialRequests,
  });

  const nodemailer = require("nodemailer");

  const sendInvoiceEmail = async (booking, user) => {
    try {
      // Generate PDF invoice
      const pdfBuffer = await generateInvoicePDF(booking, user);

      let testAccount = await nodemailer.createTestAccount();
      let transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });

      let info = await transporter.sendMail({
        from: '"Hotel Management" <noreply@hotelmanagement.com>',
        to: user.email,
        subject: `Invoice for your booking at ${booking.hotel.name}`,
        html: `
        <h2>Thanks for booking with us!</h2>
        <p>Hi ${user.name}, your booking is confirmed.</p>
        <h3>Invoice Details:</h3>
        <ul>
          <li><strong>Hotel:</strong> ${booking.hotel.name}</li>
          <li><strong>Room:</strong> ${booking.room.title}</li>
          <li><strong>Check In:</strong> ${new Date(booking.checkIn).toLocaleDateString()}</li>
          <li><strong>Check Out:</strong> ${new Date(booking.checkOut).toLocaleDateString()}</li>
          <li><strong>Guests:</strong> ${booking.guests}</li>
          <li><strong>Total Paid:</strong> ₹${booking.totalPrice}</li>
          <li><strong>Payment ID:</strong> ${booking.paymentId}</li>
        </ul>
        <p>Please find your invoice attached as a PDF.</p>
        <p>We look forward to hosting you!</p>
      `,
        attachments: [
          {
            filename: `Invoice-${booking._id.toString().slice(-8).toUpperCase()}.pdf`,
            content: pdfBuffer,
            contentType: "application/pdf",
          },
        ],
      });

      console.log("Invoice Email sent: %s", info.messageId);
      console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
    } catch (error) {
      console.error("Email sending failed:", error);
    }
  };

  await booking.populate([
    { path: "room", select: "title type price" },
    { path: "hotel", select: "name location" },
  ]);

  if (booking.paymentStatus === "paid") {
    // Fire and forget email
    sendInvoiceEmail(booking, req.user);
  }

  res.status(201).json({ success: true, booking });
});

// @desc    Get my bookings (guest)
// @route   GET /api/bookings/my
exports.getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ guest: req.user._id })
    .populate("room", "title type price images")
    .populate("hotel", "name location images")
    .sort({ createdAt: -1 });

  res.json({ success: true, bookings });
});

// @desc    Get host bookings
// @route   GET /api/bookings/host
exports.getHostBookings = asyncHandler(async (req, res) => {
  const hotels = await Hotel.find({ host: req.user._id });
  const hotelIds = hotels.map((h) => h._id);

  const bookings = await Booking.find({ hotel: { $in: hotelIds } })
    .populate("guest", "name email phone")
    .populate("room", "title type price")
    .populate("hotel", "name")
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
    throw new Error("Booking not found");
  }

  // Host can confirm or reject
  if (req.user.role === "host") {
    const hotel = await Hotel.findById(booking.hotel);
    if (hotel.host.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("Not authorized");
    }
  }

  // Guest can only cancel their own bookings
  if (req.user.role === "guest") {
    if (booking.guest.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("Not authorized");
    }
    if (status !== "cancelled") {
      res.status(400);
      throw new Error("You can only cancel your bookings");
    }
  }

  booking.status = status;
  if (status === "cancelled" && booking.paymentStatus === "paid") {
    booking.paymentStatus = "refunded";
  }
  await booking.save();

  res.json({ success: true, booking });
});

// @desc    Download invoice PDF
// @route   GET /api/bookings/:id/invoice
exports.downloadInvoice = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate("room", "title type price")
    .populate("hotel", "name location");

  if (!booking) {
    res.status(404);
    throw new Error("Booking not found");
  }

  if (
    booking.guest.toString() !== req.user._id.toString() &&
    req.user.role !== "admin"
  ) {
    res.status(403);
    throw new Error("Not authorized");
  }

  if (booking.paymentStatus !== "paid") {
    res.status(400);
    throw new Error("Invoice not available for unpaid bookings");
  }

  const pdfBuffer = await generateInvoicePDF(booking, req.user);

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=Invoice-${booking._id.toString().slice(-8).toUpperCase()}.pdf`,
  );
  res.send(pdfBuffer);
});

// @desc    Delete booking
// @route   DELETE /api/bookings/:id
exports.deleteBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    res.status(404);
    throw new Error("Booking not found");
  }

  if (
    booking.guest.toString() !== req.user._id.toString() &&
    req.user.role !== "admin"
  ) {
    res.status(403);
    throw new Error("Not authorized");
  }

  await Booking.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "Booking deleted" });
});
