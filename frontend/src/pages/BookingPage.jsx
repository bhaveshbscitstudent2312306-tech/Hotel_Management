import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  HiOutlineCalendar,
  HiOutlineUsers,
  HiOutlineCreditCard,
} from "react-icons/hi";

const BookingPage = () => {
  const { roomId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [checkIn, setCheckIn] = useState(null);
  const [checkOut, setCheckOut] = useState(null);
  const [guests, setGuests] = useState(1);
  const [specialRequests, setSpecialRequests] = useState("");

  useEffect(() => {
    loadRoom();
  }, [roomId]);

  const loadRoom = async () => {
    try {
      const { data } = await API.get(`/rooms/${roomId}`);
      setRoom(data.room);
    } catch {
      toast.error("Room not found");
      navigate("/hotels");
    }
    setLoading(false);
  };

  const nights =
    checkIn && checkOut
      ? Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24))
      : 0;
  const totalPrice = nights * (room?.price || 0);

  const handleBook = async () => {
    if (!checkIn || !checkOut) {
      toast.error("Select dates");
      return;
    }
    if (nights < 1) {
      toast.error("Check-out must be after check-in");
      return;
    }
    setBooking(true);
    try {
      const paymentId = `direct_${Date.now()}`;
      await API.post("/bookings", {
        room: roomId,
        hotel: room.hotel?._id || room.hotel,
        checkIn,
        checkOut,
        guests,
        totalPrice,
        paymentId,
        specialRequests,
      });
      toast.success("Booking confirmed! Invoice sent to your email.");
      navigate("/bookings");
    } catch (err) {
      toast.error(err.response?.data?.message || "Booking creation failed");
    }
    setBooking(false);
  };

  if (loading)
    return (
      <div className="min-h-screen bg-dark flex items-center justify-center pt-20">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  if (!room) return null;

  return (
    <div className="min-h-screen bg-dark pt-20">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-white mb-6">
          Complete Your Booking
        </h1>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 space-y-6">
            {/* Room Info */}
            <div className="glass rounded-xl p-6">
              <div className="flex gap-4">
                {room.images?.[0] && (
                  <img
                    src={room.images[0]}
                    alt=""
                    className="w-32 h-24 rounded-lg object-cover"
                  />
                )}
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    {room.title}
                  </h2>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary-light capitalize">
                    {room.type}
                  </span>
                  <p className="text-primary font-bold text-xl mt-2">
                    ₹{room.price?.toLocaleString()}{" "}
                    <span className="text-sm text-slate-500 font-normal">
                      / night
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Dates */}
            <div className="glass rounded-xl p-6 relative z-30">
              <h3 className="text-sm font-medium text-white mb-4 flex items-center gap-2">
                <HiOutlineCalendar className="text-primary" /> Select Dates
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="relative">
                  <label className="text-xs text-slate-400 block mb-1">
                    Check-in
                  </label>
                  <DatePicker
                    selected={checkIn}
                    onChange={setCheckIn}
                    minDate={new Date()}
                    selectsStart
                    startDate={checkIn}
                    endDate={checkOut}
                    placeholderText="Select date"
                    dateFormat="dd/MM/yyyy"
                    popperPlacement="top-start"
                    portalId="root"
                  />
                </div>
                <div className="relative">
                  <label className="text-xs text-slate-400 block mb-1">
                    Check-out
                  </label>
                  <DatePicker
                    selected={checkOut}
                    onChange={setCheckOut}
                    minDate={checkIn || new Date()}
                    selectsEnd
                    startDate={checkIn}
                    endDate={checkOut}
                    placeholderText="Select date"
                    dateFormat="dd/MM/yyyy"
                    popperPlacement="top-start"
                    portalId="root"
                  />
                </div>
              </div>
            </div>

            {/* Guests & Requests */}
            <div className="glass rounded-xl p-6 space-y-4">
              <div>
                <label className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                  <HiOutlineUsers className="text-primary" /> Guests
                </label>
                <select
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full px-4 py-2.5 bg-dark-lighter rounded-lg border border-slate-600 text-white text-sm focus:border-primary focus:outline-none"
                >
                  {Array.from({ length: room.capacity }, (_, i) => i + 1).map(
                    (n) => (
                      <option key={n} value={n}>
                        {n} Guest{n > 1 ? "s" : ""}
                      </option>
                    ),
                  )}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">
                  Special Requests
                </label>
                <textarea
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 bg-dark-lighter rounded-lg border border-slate-600 text-white text-sm focus:border-primary focus:outline-none resize-none"
                  placeholder="Any special requests..."
                />
              </div>
            </div>
          </div>

          {/* Price Summary */}
          <div className="lg:col-span-2">
            <div className="glass rounded-xl p-6 sticky top-24">
              <h3 className="text-lg font-semibold text-white mb-4">
                Price Summary
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">
                    ₹{room.price?.toLocaleString()} × {nights} night
                    {nights !== 1 ? "s" : ""}
                  </span>
                  <span className="text-white">
                    ₹{totalPrice.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Taxes & fees</span>
                  <span className="text-white">₹0</span>
                </div>
                <div className="border-t border-slate-700 pt-3 flex justify-between font-semibold">
                  <span className="text-white">Total</span>
                  <span className="text-primary text-xl">
                    ₹{totalPrice.toLocaleString()}
                  </span>
                </div>
              </div>
              <button
                onClick={handleBook}
                disabled={booking || !checkIn || !checkOut || nights < 1}
                className="w-full mt-6 py-3 rounded-lg gradient-primary text-white font-semibold hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2 transition-opacity"
              >
                <HiOutlineCreditCard />{" "}
                {booking ? "Processing..." : "Confirm Booking"}
              </button>
              <p className="text-xs text-slate-500 text-center mt-3">
                Direct booking mode enabled — no OTP required.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;
