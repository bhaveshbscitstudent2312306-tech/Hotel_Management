const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

const generateInvoicePDF = (booking, user) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const buffers = [];

      doc.on("data", buffers.push.bind(buffers));
      doc.on("end", () => {
        const pdfData = Buffer.concat(buffers);
        resolve(pdfData);
      });

      // Colors
      const primaryColor = "#2563eb";
      const secondaryColor = "#64748b";
      const accentColor = "#f59e0b";

      // Header with logo placeholder
      doc
        .fillColor(primaryColor)
        .fontSize(24)
        .font("Helvetica-Bold")
        .text("HOTEL MANAGEMENT", { align: "center" });
      doc.moveDown(0.5);
      doc
        .fillColor(secondaryColor)
        .fontSize(14)
        .font("Helvetica")
        .text("Professional Hotel Booking System", { align: "center" });
      doc.moveDown();

      // Invoice title
      doc
        .fillColor(primaryColor)
        .fontSize(18)
        .font("Helvetica-Bold")
        .text("INVOICE", { align: "center" });
      doc.moveDown();

      // Invoice details box
      const invoiceBoxY = doc.y;
      doc.rect(50, invoiceBoxY, 500, 80).fillAndStroke("#f8fafc", "#e2e8f0");
      doc.fillColor("#1e293b").fontSize(12);

      doc.text(
        `Invoice Number: INV-${booking._id.toString().slice(-8).toUpperCase()}`,
        70,
        invoiceBoxY + 15,
      );
      doc.text(
        `Issue Date: ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`,
        70,
        invoiceBoxY + 35,
      );
      doc.text(`Booking ID: ${booking._id}`, 70, invoiceBoxY + 55);

      doc.moveDown(3);

      // Customer and Hotel details side by side
      const customerBoxY = doc.y;
      doc.rect(50, customerBoxY, 240, 100).fillAndStroke("#f8fafc", "#e2e8f0");
      doc
        .fillColor(primaryColor)
        .fontSize(14)
        .font("Helvetica-Bold")
        .text("CUSTOMER DETAILS", 70, customerBoxY + 15);
      doc.fillColor("#1e293b").fontSize(12).font("Helvetica");
      doc.text(`Name: ${user.name}`, 70, customerBoxY + 40);
      doc.text(`Email: ${user.email}`, 70, customerBoxY + 60);
      doc.text(`Phone: ${user.phone || "N/A"}`, 70, customerBoxY + 80);

      const hotelBoxY = doc.y;
      doc.rect(310, customerBoxY, 240, 100).fillAndStroke("#f8fafc", "#e2e8f0");
      doc
        .fillColor(primaryColor)
        .fontSize(14)
        .font("Helvetica-Bold")
        .text("HOTEL DETAILS", 330, customerBoxY + 15);
      doc.fillColor("#1e293b").fontSize(12).font("Helvetica");
      doc.text(`Hotel: ${booking.hotel.name}`, 330, customerBoxY + 40);
      doc.text(
        `Location: ${booking.hotel.location?.city || "N/A"}`,
        330,
        customerBoxY + 60,
      );

      doc.moveDown(4);

      // Booking details
      doc
        .fillColor(primaryColor)
        .fontSize(16)
        .font("Helvetica-Bold")
        .text("BOOKING DETAILS");
      doc.moveDown(0.5);

      const bookingDetails = [
        ["Room Type", `${booking.room.title} (${booking.room.type})`],
        [
          "Check-in Date",
          new Date(booking.checkIn).toLocaleDateString("en-IN"),
        ],
        [
          "Check-out Date",
          new Date(booking.checkOut).toLocaleDateString("en-IN"),
        ],
        ["Number of Guests", booking.guests.toString()],
        [
          "Number of Nights",
          Math.ceil(
            (new Date(booking.checkOut) - new Date(booking.checkIn)) /
              (1000 * 60 * 60 * 24),
          ).toString(),
        ],
        ["Room Rate per Night", `₹${booking.room.price.toLocaleString()}`],
      ];

      // Table header
      doc.fillColor("#f8fafc").rect(50, doc.y, 500, 25).fill();
      doc.fillColor(primaryColor).fontSize(12).font("Helvetica-Bold");
      doc.text("DESCRIPTION", 70, doc.y + 8);
      doc.text("DETAILS", 350, doc.y + 8);
      doc.moveDown();

      // Table rows
      bookingDetails.forEach((row, index) => {
        const y = doc.y;
        doc
          .fillColor(index % 2 === 0 ? "#ffffff" : "#f8fafc")
          .rect(50, y, 500, 25)
          .fill();
        doc.strokeColor("#e2e8f0").rect(50, y, 500, 25).stroke();
        doc.fillColor("#1e293b").fontSize(11).font("Helvetica");
        doc.text(row[0], 70, y + 8);
        doc.text(row[1], 350, y + 8);
        doc.moveDown();
      });

      doc.moveDown();

      // Payment summary
      const summaryY = doc.y;
      doc
        .fillColor(accentColor)
        .fontSize(16)
        .font("Helvetica-Bold")
        .text("PAYMENT SUMMARY", 50, summaryY);
      doc.moveDown(0.5);

      const totalAmount = booking.totalPrice;
      const nights = Math.ceil(
        (new Date(booking.checkOut) - new Date(booking.checkIn)) /
          (1000 * 60 * 60 * 24),
      );
      const subtotal = booking.room.price * nights;

      // Summary box
      doc.rect(350, summaryY + 20, 200, 80).fillAndStroke("#f8fafc", "#e2e8f0");
      doc.fillColor("#1e293b").fontSize(12).font("Helvetica");

      let summaryYPos = summaryY + 35;
      doc.text(`Subtotal (${nights} nights):`, 370, summaryYPos);
      doc.text(`₹${subtotal.toLocaleString()}`, 500, summaryYPos, {
        align: "right",
        width: 40,
      });

      summaryYPos += 20;
      doc.text("Taxes & Fees:", 370, summaryYPos);
      doc.text("₹0", 500, summaryYPos, { align: "right", width: 40 });

      summaryYPos += 20;
      doc.fillColor(primaryColor).fontSize(14).font("Helvetica-Bold");
      doc.text("TOTAL PAID:", 370, summaryYPos);
      doc.text(`₹${totalAmount.toLocaleString()}`, 500, summaryYPos, {
        align: "right",
        width: 40,
      });

      doc.moveDown(3);

      // Payment info
      doc
        .fillColor(primaryColor)
        .fontSize(14)
        .font("Helvetica-Bold")
        .text("PAYMENT INFORMATION");
      doc.moveDown(0.5);
      doc.fillColor("#1e293b").fontSize(12).font("Helvetica");
      doc.text(`Payment ID: ${booking.paymentId}`);
      doc.text(
        `Payment Status: ${booking.paymentStatus.charAt(0).toUpperCase() + booking.paymentStatus.slice(1)}`,
      );
      doc.text(
        `Payment Method: ${booking.paymentId.startsWith("pay_") ? "Razorpay" : "Demo Payment"}`,
      );

      // Special requests
      if (booking.specialRequests) {
        doc.moveDown();
        doc
          .fillColor(primaryColor)
          .fontSize(14)
          .font("Helvetica-Bold")
          .text("SPECIAL REQUESTS");
        doc.moveDown(0.5);
        doc.fillColor("#1e293b").fontSize(12).font("Helvetica");
        doc.text(booking.specialRequests);
      }

      // Footer
      doc.moveDown(2);
      doc.fillColor(secondaryColor).fontSize(10).font("Helvetica");
      doc.text(
        "Thank you for choosing our hotel! We look forward to providing you with an exceptional experience.",
        { align: "center" },
      );
      doc.moveDown(0.5);
      doc.text(
        "For any questions or concerns, please contact our customer support team.",
        { align: "center" },
      );
      doc.moveDown(0.5);
      doc
        .fillColor(primaryColor)
        .text(
          "www.hotelmanagement.com | support@hotelmanagement.com | +91-9999999999",
          { align: "center" },
        );

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = { generateInvoicePDF };
