const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

/**
 * Generate a beautifully formatted PDF certificate in memory or saved to a directory.
 * @param {Object} data Certificate data
 * @param {string} data.userName Name of the user
 * @param {string} data.courseTitle Name of the course
 * @param {string} data.certificateId Unique ID of the certificate
 * @param {Date} data.date Date of certificate issue
 * @param {string} data.outputPath Target path to save the certificate PDF file
 */
const generatePDFCertificate = (data, outputPath) => {
  return new Promise((resolve, reject) => {
    try {
      const { userName, courseTitle, certificateId, date } = data;

      // Ensure directory exists
      const dir = path.dirname(outputPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const doc = new PDFDocument({
        layout: 'landscape',
        size: 'A4',
        margin: 40
      });

      const writeStream = fs.createWriteStream(outputPath);
      doc.pipe(writeStream);

      // --- STYLING & BORDER ---
      // Inner Border
      doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40)
         .lineWidth(4)
         .stroke('#1a365d'); // Deep Blue

      doc.rect(26, 26, doc.page.width - 52, doc.page.height - 52)
         .lineWidth(1)
         .stroke('#d69e2e'); // Gold-ish

      // --- CONTENT ---
      doc.moveDown(4);

      // Header
      doc.font('Helvetica-Bold')
         .fontSize(32)
         .fillColor('#1a365d')
         .text('ORBIT PLATFORM', { align: 'center' });

      doc.font('Helvetica')
         .fontSize(14)
         .fillColor('#4a5568')
         .text('PROFESSIONAL NETWORKING & LEARNING', { align: 'center', characterSpacing: 2 });

      doc.moveDown(2);

      // Title of Document
      doc.font('Times-BoldItalic')
         .fontSize(28)
         .fillColor('#d69e2e')
         .text('Certificate of Completion', { align: 'center' });

      doc.moveDown(1);

      // Awarded To
      doc.font('Helvetica')
         .fontSize(14)
         .fillColor('#4a5568')
         .text('This is proudly presented to', { align: 'center' });

      doc.moveDown(1);

      doc.font('Helvetica-Bold')
         .fontSize(24)
         .fillColor('#111')
         .text(userName, { align: 'center' });

      doc.moveDown(1);

      // Course text
      doc.font('Helvetica')
         .fontSize(14)
         .fillColor('#4a5568')
         .text('for successfully completing the course', { align: 'center' });

      doc.moveDown(1);

      doc.font('Helvetica-Bold')
         .fontSize(20)
         .fillColor('#1a365d')
         .text(`"${courseTitle}"`, { align: 'center' });

      doc.moveDown(2);

      // Date and Signatures
      const dateString = date ? new Date(date).toLocaleDateString() : new Date().toLocaleDateString();

      // We can position footer information using column boundaries or specific (x, y) coordinates
      const startY = doc.y;

      doc.font('Helvetica-Bold')
         .fontSize(11)
         .fillColor('#718096')
         .text(`Date of Issue: ${dateString}`, 80, startY + 20);

      doc.font('Helvetica-Bold')
         .fontSize(11)
         .fillColor('#718096')
         .text(`Certificate ID: ${certificateId}`, doc.page.width - 320, startY + 20, { align: 'right', width: 240 });

      // Add a fancy emblem/seal (drawn using pdfkit vector shapes)
      const centerX = doc.page.width / 2;
      const centerY = startY + 25;

      doc.circle(centerX, centerY, 22)
         .fillColor('#d69e2e')
         .fill();

      doc.font('Helvetica-Bold')
         .fontSize(10)
         .fillColor('#fff')
         .text('ORBIT', centerX - 16, centerY - 4, { width: 32, align: 'center' });

      doc.end();

      writeStream.on('finish', () => {
        resolve(outputPath);
      });

      writeStream.on('error', (err) => {
        reject(err);
      });

    } catch (error) {
      reject(error);
    }
  });
};

module.exports = { generatePDFCertificate };
