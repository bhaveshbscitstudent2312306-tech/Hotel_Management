import { useState, useEffect } from "react";
import API from "../api/axios";
import { toast } from "react-toastify";
import {
  HiOutlineCalendar,
  HiOutlineLocationMarker,
  HiOutlineDownload,
  HiOutlineEye,
} from "react-icons/hi";
import { useAuth } from "../context/AuthContext";
import InvoicePreview from "../components/InvoicePreview";

const statusColors = {
  pending: "bg-yellow-500/10 text-yellow-400",
  confirmed: "bg-green-500/10 text-green-400",
  cancelled: "bg-red-500/10 text-red-400",
  completed: "bg-blue-500/10 text-blue-400",
};

const BookingHistory = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showInvoice, setShowInvoice] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const { data } = await API.get("/bookings/my");
      setBookings(data.bookings || []);
    } catch {
      toast.error("Failed to load bookings");
    }
    setLoading(false);
  };

  const cancelBooking = async (id) => {
    if (!window.confirm("Cancel this booking?")) return;
    try {
      await API.put(`/bookings/${id}/status`, { status: "cancelled" });
      toast.success("Booking cancelled");
      loadBookings();
    } catch (e) {
      toast.error(e.response?.data?.message || "Error");
    }
  };

  const downloadInvoice = async (id) => {
    try {
      const response = await API.get(`/bookings/${id}/invoice`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `Invoice-${id.slice(-8).toUpperCase()}.pdf`,
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("✅ Invoice downloaded successfully!", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
    } catch (e) {
      toast.error("❌ Failed to download invoice. Please try again.", {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
    }
  };

  const viewInvoice = (booking) => {
    setSelectedBooking(booking);
    setShowInvoice(true);
  };

  const closeInvoice = () => {
    setShowInvoice(false);
    setSelectedBooking(null);
  };

  if (loading)
    return (
      <div className="min-h-screen bg-dark flex items-center justify-center pt-20">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );

  return (
    <div className="min-h-screen bg-dark pt-20">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-white mb-6">My Bookings</h1>
        {bookings.length === 0 ? (
          <div className="text-center py-20 glass rounded-xl">
            <p className="text-6xl mb-4">📋</p>
            <p className="text-slate-400">No bookings yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((b) => (
              <div
                key={b._id}
                className="glass rounded-xl p-5 flex flex-col md:flex-row gap-5"
              >
                {b.hotel?.images?.[0] && (
                  <img
                    src={b.hotel.images[0]}
                    alt=""
                    className="w-full md:w-40 h-28 rounded-lg object-cover shrink-0"
                  />
                )}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        {b.hotel?.name || "Hotel"}
                      </h3>
                      <p className="text-sm text-slate-400">
                        {b.room?.title} ({b.room?.type})
                      </p>
                    </div>
                    <span
                      className={`text-xs px-3 py-1 rounded-full capitalize ${statusColors[b.status]}`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-slate-400 mb-3">
                    <span className="flex items-center gap-1">
                      <HiOutlineCalendar className="text-primary" />{" "}
                      {new Date(b.checkIn).toLocaleDateString()} -{" "}
                      {new Date(b.checkOut).toLocaleDateString()}
                    </span>
                    {b.hotel?.location && (
                      <span className="flex items-center gap-1">
                        <HiOutlineLocationMarker className="text-primary" />{" "}
                        {b.hotel.location.city}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-primary font-bold text-lg">
                      ₹{b.totalPrice?.toLocaleString()}
                    </span>
                    <div className="flex gap-2">
                      {b.paymentStatus === "paid" && (
                        <>
                          <button
                            onClick={() => viewInvoice(b)}
                            className="flex items-center gap-2 px-4 py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg transition-all duration-200 font-medium border border-primary/30 hover:border-primary/50 hover:scale-105 active:scale-95"
                          >
                            <HiOutlineEye className="w-4 h-4" />
                            View Invoice
                          </button>
                          <button
                            onClick={() => downloadInvoice(b._id)}
                            className="flex items-center gap-2 px-4 py-2 bg-accent/10 hover:bg-accent/20 text-accent rounded-lg transition-all duration-200 font-medium border border-accent/30 hover:border-accent/50 hover:scale-105 active:scale-95"
                          >
                            <HiOutlineDownload className="w-4 h-4" />
                            Download
                          </button>
                        </>
                      )}
                      {(b.status === "pending" || b.status === "confirmed") && (
                        <button
                          onClick={() => cancelBooking(b._id)}
                          className="px-4 py-2 rounded-lg border border-red-500/30 text-red-400 text-sm hover:bg-red-500/10 transition-colors font-medium"
                        >
                          Cancel Booking
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Invoice Preview Modal */}
      {showInvoice && selectedBooking && (
        <InvoicePreview
          booking={selectedBooking}
          user={user}
          onClose={closeInvoice}
          onDownload={() => downloadInvoice(selectedBooking._id)}
        />
      )}
    </div>
  );
};

export default BookingHistory;
