const express = require('express');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/courses
// @desc    List all courses
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const courses = await Course.find({});
    res.status(200).json({
      success: true,
      data: courses,
      message: 'Courses retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/courses/:id
// @desc    Get course detail
// @access  Public
router.get('/:id', async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Course not found'
      });
    }

    res.status(200).json({
      success: true,
      data: course,
      message: 'Course details retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/courses
// @desc    Create a new course
// @access  Private (Admin only) - Useful helper for setting up courses
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const { title, description, instructor, syllabus, duration, thumbnail } = req.body;

    if (!title || !description || !instructor || !duration) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'Please provide title, description, instructor, and duration'
      });
    }

    const course = await Course.create({
      title,
      description,
      instructor,
      syllabus: syllabus || [],
      duration,
      thumbnail: thumbnail || ''
    });

    res.status(201).json({
      success: true,
      data: course,
      message: 'Course created successfully'
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/courses/:id/enroll
// @desc    Enroll logged-in user in a course
// @access  Private
router.post('/:id/enroll', protect, async (req, res, next) => {
  try {
    const courseId = req.params.id;
    const userId = req.user._id;

    // Validate course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Course not found'
      });
    }

    // Check if enrollment already exists
    const existingEnrollment = await Enrollment.findOne({ userId, courseId });
    if (existingEnrollment) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'You are already enrolled in this course'
      });
    }

    // Create enrollment
    const enrollment = await Enrollment.create({
      userId,
      courseId,
      status: 'enrolled',
      progress: 0
    });

    res.status(201).json({
      success: true,
      data: enrollment,
      message: 'Successfully enrolled in course'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
