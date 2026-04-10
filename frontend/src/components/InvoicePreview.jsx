import { useState } from 'react';
import { HiOutlineX, HiOutlineDownload, HiOutlinePrinter, HiOutlineMail, HiOutlineCheckCircle } from 'react-icons/hi';

const InvoicePreview = ({ booking, user, onClose, onDownload }) => {
  const [downloading, setDownloading] = useState(false);

  if (!booking || !user) return null;

  const nights = Math.ceil((new Date(booking.checkOut) - new Date(booking.checkIn)) / (1000 * 60 * 60 * 24));
  const subtotal = booking.room.price * nights;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await onDownload();
    } finally {
      setTimeout(() => setDownloading(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-dark glass rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom-4 duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <h2 className="text-2xl font-bold text-white">Invoice Preview</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-700 transition-colors"
          >
            <HiOutlineX className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        {/* Invoice Content */}
        <div className="p-6 space-y-6" id="invoice-content">
          {/* Header */}
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-primary">HOTEL MANAGEMENT</h1>
            <p className="text-slate-400">Professional Hotel Booking System</p>
            <div className="w-24 h-1 bg-primary mx-auto rounded-full"></div>
          </div>

          {/* Invoice Title */}
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white bg-primary/10 py-3 px-6 rounded-lg inline-block">
              INVOICE
            </h2>
          </div>

          {/* Invoice Details */}
          <div className="bg-slate-800/50 rounded-xl p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <h3 className="text-primary font-semibold mb-2">Invoice Number</h3>
                <p className="text-white">INV-{booking._id.toString().slice(-8).toUpperCase()}</p>
              </div>
              <div>
                <h3 className="text-primary font-semibold mb-2">Issue Date</h3>
                <p className="text-white">{new Date().toLocaleDateString('en-IN')}</p>
              </div>
              <div>
                <h3 className="text-primary font-semibold mb-2">Booking ID</h3>
                <p className="text-white">{booking._id}</p>
              </div>
            </div>
          </div>

          {/* Customer and Hotel Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-800/50 rounded-xl p-6">
              <h3 className="text-primary font-semibold mb-4 flex items-center gap-2">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                Customer Details
              </h3>
              <div className="space-y-2">
                <p className="text-white"><span className="text-slate-400">Name:</span> {user.name}</p>
                <p className="text-white"><span className="text-slate-400">Email:</span> {user.email}</p>
                <p className="text-white"><span className="text-slate-400">Phone:</span> {user.phone || 'N/A'}</p>
              </div>
            </div>

            <div className="bg-slate-800/50 rounded-xl p-6">
              <h3 className="text-primary font-semibold mb-4 flex items-center gap-2">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                Hotel Details
              </h3>
              <div className="space-y-2">
                <p className="text-white"><span className="text-slate-400">Hotel:</span> {booking.hotel.name}</p>
                <p className="text-white"><span className="text-slate-400">Location:</span> {booking.hotel.location?.city || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Booking Details Table */}
          <div className="bg-slate-800/50 rounded-xl p-6">
            <h3 className="text-primary font-semibold mb-4 flex items-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full"></div>
              Booking Details
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-600">
                    <th className="text-left py-3 px-4 text-primary font-semibold">Description</th>
                    <th className="text-left py-3 px-4 text-primary font-semibold">Details</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-700 hover:bg-slate-700/30 transition-colors">
                    <td className="py-3 px-4 text-white">Room Type</td>
                    <td className="py-3 px-4 text-white">{booking.room.title} ({booking.room.type})</td>
                  </tr>
                  <tr className="border-b border-slate-700 bg-slate-800/30 hover:bg-slate-700/50 transition-colors">
                    <td className="py-3 px-4 text-white">Check-in Date</td>
                    <td className="py-3 px-4 text-white">{new Date(booking.checkIn).toLocaleDateString('en-IN')}</td>
                  </tr>
                  <tr className="border-b border-slate-700 hover:bg-slate-700/30 transition-colors">
                    <td className="py-3 px-4 text-white">Check-out Date</td>
                    <td className="py-3 px-4 text-white">{new Date(booking.checkOut).toLocaleDateString('en-IN')}</td>
                  </tr>
                  <tr className="border-b border-slate-700 bg-slate-800/30 hover:bg-slate-700/50 transition-colors">
                    <td className="py-3 px-4 text-white">Number of Guests</td>
                    <td className="py-3 px-4 text-white">{booking.guests}</td>
                  </tr>
                  <tr className="border-b border-slate-700 hover:bg-slate-700/30 transition-colors">
                    <td className="py-3 px-4 text-white">Number of Nights</td>
                    <td className="py-3 px-4 text-white">{nights}</td>
                  </tr>
                  <tr className="bg-slate-800/30 hover:bg-slate-700/50 transition-colors">
                    <td className="py-3 px-4 text-white">Room Rate per Night</td>
                    <td className="py-3 px-4 text-white">₹{booking.room.price.toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Payment Summary */}
          <div className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-xl p-6 border border-primary/20">
            <h3 className="text-primary font-semibold mb-4 flex items-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full"></div>
              Payment Summary
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-slate-600">
                <span className="text-white">Subtotal ({nights} nights)</span>
                <span className="text-white font-semibold">₹{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-600">
                <span className="text-white">Taxes & Fees</span>
                <span className="text-white font-semibold">₹0</span>
              </div>
              <div className="flex justify-between items-center py-2 text-lg font-bold">
                <span className="text-primary">TOTAL PAID</span>
                <span className="text-primary">₹{booking.totalPrice.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Payment Information */}
          <div className="bg-slate-800/50 rounded-xl p-6">
            <h3 className="text-primary font-semibold mb-4 flex items-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full"></div>
              Payment Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-white"><span className="text-slate-400">Payment ID:</span> {booking.paymentId}</p>
              </div>
              <div>
                <p className="text-white"><span className="text-slate-400">Status:</span>
                  <span className={`ml-2 px-2 py-1 rounded-full text-xs ${
                    booking.paymentStatus === 'paid' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {booking.paymentStatus.charAt(0).toUpperCase() + booking.paymentStatus.slice(1)}
                  </span>
                </p>
              </div>
              <div>
                <p className="text-white"><span className="text-slate-400">Method:</span> {booking.paymentId.startsWith('pay_') ? 'Razorpay' : 'Demo Payment'}</p>
              </div>
            </div>
          </div>

          {/* Special Requests */}
          {booking.specialRequests && (
            <div className="bg-slate-800/50 rounded-xl p-6">
              <h3 className="text-primary font-semibold mb-4 flex items-center gap-2">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                Special Requests
              </h3>
              <p className="text-white bg-slate-700/50 p-4 rounded-lg">{booking.specialRequests}</p>
            </div>
          )}

          {/* Footer */}
          <div className="text-center space-y-2 pt-6 border-t border-slate-700">
            <p className="text-slate-400">Thank you for choosing our hotel! We look forward to providing you with an exceptional experience.</p>
            <p className="text-slate-500 text-sm">For any questions or concerns, please contact our customer support team.</p>
            <div className="flex flex-wrap justify-center gap-6 text-sm text-primary pt-4">
              <span>www.hotelmanagement.com</span>
              <span>support@hotelmanagement.com</span>
              <span>+91-9999999999</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 p-6 border-t border-slate-700 bg-slate-900/50">
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary/80 disabled:bg-primary/50 text-white rounded-lg transition-all duration-200 font-medium disabled:cursor-not-allowed"
          >
            {downloading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Downloading...
              </>
            ) : (
              <>
                <HiOutlineDownload className="w-5 h-5" />
                Download PDF
              </>
            )}
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-all duration-200 hover:scale-105"
          >
            <HiOutlinePrinter className="w-5 h-5" />
            Print
          </button>
          <button
            onClick={() => window.open(`mailto:?subject=Invoice for Booking ${booking._id}&body=Please find attached the invoice for your booking.`, '_blank')}
            className="flex items-center gap-2 px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-all duration-200 hover:scale-105"
          >
            <HiOutlineMail className="w-5 h-5" />
            Email
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvoicePreview;