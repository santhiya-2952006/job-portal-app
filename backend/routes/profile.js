const express = require('express');
const Profile = require('../models/Profile');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/profile/:userId
// @desc    Get user profile by userId
// @access  Public (or protected, we make it Public with option to fetch info)
router.get('/:userId', async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ userId: req.params.userId }).populate('userId', 'name email role');
    if (!profile) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Profile not found'
      });
    }

    res.status(200).json({
      success: true,
      data: profile,
      message: 'Profile retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/profile/:userId
// @desc    Update user profile
// @access  Private (Only owner or admin can edit)
router.put('/:userId', protect, async (req, res, next) => {
  try {
    // Check if the requester is the owner of the profile or is an admin
    const isOwner = req.user._id.toString() === req.params.userId;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        data: null,
        message: 'Access denied. You can only edit your own profile'
      });
    }

    const { bio, skills, experience, education, profilePicture, resumeLink } = req.body;

    // Fetch or create profile if it doesn't exist
    let profile = await Profile.findOne({ userId: req.params.userId });
    if (!profile) {
      profile = new Profile({ userId: req.params.userId });
    }

    // Update fields
    if (bio !== undefined) profile.bio = bio;
    if (skills !== undefined) profile.skills = Array.isArray(skills) ? skills : [];
    if (experience !== undefined) profile.experience = Array.isArray(experience) ? experience : [];
    if (education !== undefined) profile.education = Array.isArray(education) ? education : [];
    if (profilePicture !== undefined) profile.profilePicture = profilePicture;
    if (resumeLink !== undefined) profile.resumeLink = resumeLink;

    await profile.save();

    const updatedProfile = await Profile.findOne({ userId: req.params.userId }).populate('userId', 'name email role');

    res.status(200).json({
      success: true,
      data: updatedProfile,
      message: 'Profile updated successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
