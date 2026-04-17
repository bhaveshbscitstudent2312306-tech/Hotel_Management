const express = require("express");
const router = express.Router();
const {
  getStats,
  getUsers,
  createUser,
  toggleBlockUser,
  approveHost,
  getAllHotels,
  adminDeleteHotel,
  getAllBookings,
  deleteUser,
  downloadUserPdf,
  downloadUsersPdf,
} = require("../controllers/adminController");
const { protect, authorize } = require("../middleware/auth");

router.use(protect, authorize("admin"));

router.get("/stats", getStats);
router.get("/users", getUsers);
router.post("/users", createUser);
router.get("/users/pdf", downloadUsersPdf);
router.put("/users/:id/block", toggleBlockUser);
router.get("/users/:id/pdf", downloadUserPdf);
router.delete("/users/:id", deleteUser);
router.put("/hosts/:id/approve", approveHost);
router.get("/hotels", getAllHotels);
router.delete("/hotels/:id", adminDeleteHotel);
router.get("/bookings", getAllBookings);

module.exports = router;
