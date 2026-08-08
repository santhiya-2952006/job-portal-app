const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true
  },
  options: {
    type: [String],
    required: true,
    validate: [opts => opts.length >= 2, 'At least 2 options are required']
  },
  correctOptionIndex: {
    type: Number,
    required: true
  }
});

const QuizSchema = new mongoose.Schema({
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  questions: {
    type: [QuestionSchema],
    required: true,
    validate: [qs => qs.length > 0, 'At least 1 question is required']
  }
});

module.exports = mongoose.model('Quiz', QuizSchema);
