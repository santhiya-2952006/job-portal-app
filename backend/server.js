const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Static files (for certificates access)
app.use('/public', express.static(path.join(__dirname, 'public')));

// Base API route
app.get('/api', (req, res) => {
  res.json({
    success: true,
    data: { version: '1.0.0' },
    message: 'Welcome to Orbit API'
  });
});

// Import route modules
const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const courseRoutes = require('./routes/courses');
const enrollmentRoutes = require('./routes/enrollments');
const quizRoutes = require('./routes/quizzes');
const certificateRoutes = require('./routes/certificates');
const jobRoutes = require('./routes/jobs');

// Bind route modules
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/jobs', jobRoutes);

// Centralized error handler
app.use((err, req, res, next) => {
  console.error('Centralized Error:', err);
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    data: null,
    message: err.message || 'Internal Server Error'
  });
});

// Connect to Database & Start Server
const startServer = async () => {
  try {
    let mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/orbit';

    // If we are in test mode or local sandbox, and we want to use memory server
    if (process.env.NODE_ENV === 'test' || !process.env.MONGO_URI_REAL) {
      try {
        const { MongoMemoryServer } = require('mongodb-memory-server');
        const mongoServer = await MongoMemoryServer.create();
        mongoUri = mongoServer.getUri();
        console.log('Using MongoDB Memory Server at:', mongoUri);
      } catch (err) {
        console.warn('Could not start MongoDB Memory Server, falling back to process.env.MONGO_URI:', err.message);
      }
    }

    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB successfully.');

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Database connection failed or Server start error:', error);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = app;
