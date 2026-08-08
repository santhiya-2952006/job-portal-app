const express = require('express');
const path = require('path');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const Certificate = require('../models/Certificate');
const { protect, adminOnly } = require('../middleware/auth');
const { generatePDFCertificate } = require('../utils/pdfGenerator');

const router = express.Router();

// @route   GET /api/quizzes/:courseId
// @desc    Get quiz for a specific course
// @access  Private (Need to be enrolled or logged in)
router.get('/:courseId', protect, async (req, res, next) => {
  try {
    const quiz = await Quiz.findOne({ courseId: req.params.courseId });
    if (!quiz) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Quiz not found for this course'
      });
    }

    // Stripping out the correctOptionIndex for security before sending to client
    const clientQuiz = {
      _id: quiz._id,
      courseId: quiz.courseId,
      title: quiz.title,
      questions: quiz.questions.map(q => ({
        _id: q._id,
        question: q.question,
        options: q.options
      }))
    };

    res.status(200).json({
      success: true,
      data: clientQuiz,
      message: 'Quiz retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/quizzes
// @desc    Create a quiz for a course
// @access  Private (Admin only)
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const { courseId, title, questions } = req.body;

    if (!courseId || !title || !questions || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'Please provide courseId, title, and a non-empty list of questions'
      });
    }

    const quiz = await Quiz.create({
      courseId,
      title,
      questions
    });

    res.status(201).json({
      success: true,
      data: quiz,
      message: 'Quiz created successfully'
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/quizzes/:quizId/submit
// @desc    Submit answers & auto-score on the server side
// @access  Private
router.post('/:quizId/submit', protect, async (req, res, next) => {
  try {
    const { answers } = req.body; // Array of selected option indices

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'Please provide answers array'
      });
    }

    const quiz = await Quiz.findById(req.params.quizId);
    if (!quiz) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Quiz not found'
      });
    }

    const totalQuestions = quiz.questions.length;
    if (answers.length !== totalQuestions) {
      return res.status(400).json({
        success: false,
        data: null,
        message: `Please submit answers for exactly ${totalQuestions} questions`
      });
    }

    // Calculate score server side
    let correctCount = 0;
    quiz.questions.forEach((q, index) => {
      if (answers[index] === q.correctOptionIndex) {
        correctCount++;
      }
    });

    const percentageScore = Math.round((correctCount / totalQuestions) * 100);
    const passed = percentageScore >= 60; // 60% passing threshold

    // Save quiz attempt
    const attempt = await QuizAttempt.create({
      userId: req.user._id,
      quizId: quiz._id,
      answers,
      score: percentageScore,
      passed
    });

    // If passed, complete the corresponding enrollment (if exists) and generate certificate
    if (passed) {
      // Find course and enrollment
      const course = await Course.findById(quiz.courseId);
      if (course) {
        await Enrollment.findOneAndUpdate(
          { userId: req.user._id, courseId: course._id },
          { status: 'completed', progress: 100 },
          { new: true, upsert: true } // Create if missing, update if exists
        );

        // Check if certificate already exists
        let certificate = await Certificate.findOne({ userId: req.user._id, courseId: course._id });
        if (!certificate) {
          // Generate file path and filename
          const certId = `${req.user._id}_${course._id}_${Date.now()}`;
          const certFilename = `certificate_${certId}.pdf`;

          // Use relative path for storage, standard structure
          const certificatesDir = path.join(__dirname, '../public/certificates');
          const outputPath = path.join(certificatesDir, certFilename);

          await generatePDFCertificate({
            userName: req.user.name,
            courseTitle: course.title,
            certificateId: certId,
            date: new Date()
          }, outputPath);

          certificate = await Certificate.create({
            userId: req.user._id,
            courseId: course._id,
            certificateUrl: `/public/certificates/${certFilename}`
          });
        }
      }
    }

    res.status(200).json({
      success: true,
      data: attempt,
      message: passed ? 'Congratulations! You passed the quiz!' : 'You did not pass the quiz. Try again!'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
