const express = require('express');
const Enrollment = require('../models/Enrollment');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/enrollments/my
// @desc    Get current user's enrolled courses
// @access  Private
router.get('/my', protect, async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ userId: req.user._id })
      .populate('courseId')
      .exec();

    res.status(200).json({
      success: true,
      data: enrollments,
      message: 'My enrollments retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
