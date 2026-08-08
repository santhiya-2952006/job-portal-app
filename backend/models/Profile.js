const mongoose = require('mongoose');

const ProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  bio: {
    type: String,
    default: ''
  },
  skills: {
    type: [String],
    default: []
  },
  experience: {
    type: [
      {
        title: String,
        company: String,
        location: String,
        startDate: Date,
        endDate: Date,
        description: String,
        current: Boolean
      }
    ],
    default: []
  },
  education: {
    type: [
      {
        school: String,
        degree: String,
        fieldOfStudy: String,
        startDate: Date,
        endDate: Date,
        description: String
      }
    ],
    default: []
  },
  profilePicture: {
    type: String,
    default: ''
  },
  resumeLink: {
    type: String,
    default: ''
  }
});

module.exports = mongoose.model('Profile', ProfileSchema);
