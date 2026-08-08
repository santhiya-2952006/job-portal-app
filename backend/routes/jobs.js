const express = require('express');
const Job = require('../models/Job');
const JobApplication = require('../models/JobApplication');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/jobs
// @desc    List jobs, with query filters: location, skills, keyword
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const { location, skills, keyword } = req.query;
    let query = {};

    // Location query (case-insensitive partial match)
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    // Skills query: matches if any skill requested in query is in job's skillsRequired
    if (skills) {
      // Allow comma-separated values or array
      const skillsList = Array.isArray(skills)
        ? skills
        : skills.split(',').map(s => s.trim());

      const escapeRegex = (string) => string.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');

      // Look for case insensitive matches
      query.skillsRequired = {
        $in: skillsList.map(s => new RegExp(`^${escapeRegex(s)}$`, 'i'))
      };
    }

    // Keyword search over title, company and description
    if (keyword) {
      const regex = { $regex: keyword, $options: 'i' };
      query.$or = [
        { title: regex },
        { company: regex },
        { description: regex }
      ];
    }

    const jobs = await Job.find(query).sort({ postedAt: -1 });

    res.status(200).json({
      success: true,
      data: jobs,
      message: 'Jobs retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/jobs/:id
// @desc    Get details of a job
// @access  Public
router.get('/:id', async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Job not found'
      });
    }

    res.status(200).json({
      success: true,
      data: job,
      message: 'Job details retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/jobs
// @desc    Create a job posting
// @access  Private (Admin only)
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const { title, company, location, description, skillsRequired } = req.body;

    if (!title || !company || !location || !description) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'Please provide title, company, location, and description'
      });
    }

    const job = await Job.create({
      title,
      company,
      location,
      description,
      skillsRequired: skillsRequired || []
    });

    res.status(201).json({
      success: true,
      data: job,
      message: 'Job posted successfully'
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/jobs/:id/apply
// @desc    Apply to a job
// @access  Private
router.post('/:id/apply', protect, async (req, res, next) => {
  try {
    const jobId = req.params.id;
    const userId = req.user._id;

    // Verify job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Job not found'
      });
    }

    // Check if already applied
    const existingApplication = await JobApplication.findOne({ jobId, userId });
    if (existingApplication) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'You have already applied for this job'
      });
    }

    // Save application
    const application = await JobApplication.create({
      jobId,
      userId
    });

    res.status(201).json({
      success: true,
      data: application,
      message: 'Job application submitted successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
