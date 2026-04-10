const express = require("express");
const router = express.Router();
const {
  createBooking,
  getMyBookings,
  getHostBookings,
  updateBookingStatus,
  deleteBooking,
  downloadInvoice,
} = require("../controllers/bookingController");
const { protect, authorize } = require("../middleware/auth");

router.post("/", protect, authorize("guest"), createBooking);
router.get("/my", protect, getMyBookings);
router.get("/host", protect, authorize("host"), getHostBookings);
router.put(
  "/:id/status",
  protect,
  authorize("guest", "host", "admin"),
  updateBookingStatus,
);
router.get("/:id/invoice", protect, downloadInvoice);
router.delete("/:id", protect, deleteBooking);

module.exports = router;
