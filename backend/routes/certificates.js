const express = require('express');
const path = require('path');
const fs = require('fs');
const Certificate = require('../models/Certificate');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/certificates/:userId
// @desc    List certificates for a user
// @access  Private (Owner or admin can view)
router.get('/:userId', protect, async (req, res, next) => {
  try {
    const isOwner = req.user._id.toString() === req.params.userId;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        data: null,
        message: 'Access denied. You can only view your own certificates'
      });
    }

    const certificates = await Certificate.find({ userId: req.params.userId })
      .populate('courseId')
      .exec();

    res.status(200).json({
      success: true,
      data: certificates,
      message: 'Certificates retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/certificates/:id/download
// @desc    Download PDF certificate
// @access  Private
router.get('/:id/download', protect, async (req, res, next) => {
  try {
    const certificate = await Certificate.findById(req.params.id);
    if (!certificate) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Certificate not found'
      });
    }

    // Verify ownership or admin role
    const isOwner = req.user._id.toString() === certificate.userId.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        data: null,
        message: 'Access denied. This is not your certificate'
      });
    }

    // The url points to e.g. /public/certificates/certificate_...pdf
    // Map that to local file path
    const relativePath = certificate.certificateUrl.replace(/^\/public/, '');
    const filePath = path.join(__dirname, '../public', relativePath);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Certificate file not found on the server'
      });
    }

    res.download(filePath, `certificate_${req.params.id}.pdf`);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
