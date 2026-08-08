const mongoose = require('mongoose');

const CourseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  instructor: {
    type: String,
    required: true
  },
  syllabus: {
    type: [String],
    default: []
  },
  duration: {
    type: String,
    required: true
  },
  thumbnail: {
    type: String,
    default: ''
  }
});

module.exports = mongoose.model('Course', CourseSchema);
