const PDFDocument = require("pdfkit");

const generateUserPDF = (user) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const buffers = [];

      doc.on("data", buffers.push.bind(buffers));
      doc.on("end", () => {
        resolve(Buffer.concat(buffers));
      });

      doc
        .fontSize(24)
        .fillColor("#2563eb")
        .text("USER DETAILS", { align: "center" });
      doc.moveDown(0.5);
      doc
        .fontSize(12)
        .fillColor("#94a3b8")
        .text(
          `Generated on: ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`,
          { align: "center" },
        );
      doc.moveDown(2);

      doc
        .fillColor("#0f172a")
        .fontSize(14)
        .text("Profile Information", { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(12).text(`Name: ${user.name}`);
      doc.text(`Email: ${user.email}`);
      doc.text(`Role: ${user.role}`);
      doc.text(`Phone: ${user.phone || "N/A"}`);
      doc.text(
        `Status: ${user.isBlocked ? "Blocked" : user.role === "host" && !user.isApproved ? "Pending Approval" : "Active"}`,
      );
      doc.moveDown(1.5);

      doc
        .fillColor("#0f172a")
        .fontSize(14)
        .text("Account Details", { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(12).text(`User ID: ${user._id}`);
      doc.text(
        `Created At: ${new Date(user.createdAt).toLocaleDateString("en-IN")}`,
      );
      doc.text(
        `Updated At: ${new Date(user.updatedAt).toLocaleDateString("en-IN")}`,
      );
      doc.moveDown(1.5);

      doc.fillColor("#0f172a").fontSize(14).text("Notes", { underline: true });
      doc.moveDown(0.5);
      doc
        .fontSize(12)
        .fillColor("#334155")
        .text(
          "This document contains the current stored user profile information for administrative purposes.",
          { lineGap: 4 },
        );

      doc.moveDown(2);
      doc
        .fillColor("#64748b")
        .fontSize(10)
        .text("Hotel Management System", { align: "center" });
      doc.text("support@hotelmanagement.com", { align: "center" });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

const generateUsersPDF = (users) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: "A4" });
      const buffers = [];

      doc.on("data", buffers.push.bind(buffers));
      doc.on("end", () => {
        resolve(Buffer.concat(buffers));
      });

      doc
        .fontSize(22)
        .fillColor("#2563eb")
        .text("ALL USERS REPORT", { align: "center" });
      doc.moveDown(0.5);
      doc
        .fontSize(12)
        .fillColor("#94a3b8")
        .text(
          `Generated on: ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`,
          { align: "center" },
        );
      doc.moveDown(1.5);

      const headerY = doc.y;
      const columnPositions = {
        name: 50,
        email: 180,
        role: 360,
        status: 430,
        created: 510,
      };

      doc.fontSize(11).fillColor("#0f172a").font("Helvetica-Bold");
      doc.text("Name", columnPositions.name, headerY);
      doc.text("Email", columnPositions.email, headerY);
      doc.text("Role", columnPositions.role, headerY);
      doc.text("Status", columnPositions.status, headerY);
      doc.text("Created", columnPositions.created, headerY);
      doc.moveDown(1.5);
      doc.font("Helvetica").fontSize(10).fillColor("#0f172a");

      users.forEach((user, index) => {
        const y = doc.y;
        if (y > 740) {
          doc.addPage();
          doc.moveDown(0.5);
        }
        const status = user.isBlocked
          ? "Blocked"
          : user.role === "host" && !user.isApproved
            ? "Pending"
            : "Active";
        doc.text(user.name, columnPositions.name, doc.y);
        doc.text(user.email, columnPositions.email, doc.y, { width: 170 });
        doc.text(user.role, columnPositions.role, doc.y);
        doc.text(status, columnPositions.status, doc.y);
        doc.text(
          new Date(user.createdAt).toLocaleDateString("en-IN"),
          columnPositions.created,
          doc.y,
        );
        doc.moveDown(1.1);
      });

      doc.moveDown(1.5);
      doc
        .fillColor("#64748b")
        .fontSize(10)
        .text("Hotel Management System", { align: "center" });
      doc.text("support@hotelmanagement.com", { align: "center" });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = { generateUserPDF, generateUsersPDF };
