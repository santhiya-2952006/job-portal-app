const request = require('supertest');
const { expect } = require('chai');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../server');
const User = require('../models/User');
const Profile = require('../models/Profile');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const Certificate = require('../models/Certificate');
const Job = require('../models/Job');
const JobApplication = require('../models/JobApplication');

let mongoServer;

before(async () => {
  // If mongoose has any active connections, close them first
  await mongoose.disconnect();

  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);
});

after(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('Orbit Platform Integration Tests', () => {
  let studentToken;
  let adminToken;
  let studentUser;
  let adminUser;

  let testCourse;
  let testQuiz;
  let testJob;

  beforeEach(async () => {
    // Clear all databases
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      await collections[key].deleteMany();
    }

    // Seed test users
    // Register Student
    const studentRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: 'password123',
        role: 'student'
      });
    studentToken = studentRes.body.data.token;
    studentUser = studentRes.body.data;

    // Register Admin
    const adminRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Admin Joe',
        email: 'admin@example.com',
        password: 'adminpassword',
        role: 'admin'
      });
    adminToken = adminRes.body.data.token;
    adminUser = adminRes.body.data;

    // Seed test Course
    testCourse = await Course.create({
      title: 'Full Stack Node.js',
      description: 'Learn node and mongo',
      instructor: 'Dr. John',
      syllabus: ['Intro', 'Advanced', 'Testing'],
      duration: '10 hours',
      thumbnail: 'thumb.jpg'
    });

    // Seed test Quiz
    testQuiz = await Quiz.create({
      courseId: testCourse._id,
      title: 'Final Full Stack Quiz',
      questions: [
        {
          question: 'What is Express?',
          options: ['A car', 'A package manager', 'A web framework'],
          correctOptionIndex: 2
        },
        {
          question: 'What is Mongoose?',
          options: ['An ORM/ODM library', 'An animal', 'A brand of juice'],
          correctOptionIndex: 0
        }
      ]
    });

    // Seed test Job
    testJob = await Job.create({
      title: 'Senior Backend Engineer',
      company: 'Orbit Inc.',
      location: 'San Francisco, CA',
      description: 'Build APIs using Node and Express',
      skillsRequired: ['Node.js', 'Express', 'MongoDB']
    });
  });

  describe('1. Authentication Module', () => {
    it('should register a new student user and create a default blank Profile', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Bob Johnson',
          email: 'bob@example.com',
          password: 'bobpassword',
          role: 'student'
        });

      expect(res.status).to.equal(201);
      expect(res.body.success).to.be.true;
      expect(res.body.data).to.have.property('token');
      expect(res.body.data.email).to.equal('bob@example.com');

      const profile = await Profile.findOne({ userId: res.body.data._id });
      expect(profile).to.not.be.null;
      expect(profile.bio).to.equal('');
    });

    it('should login a registered user successfully', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'jane@example.com',
          password: 'password123'
        });

      expect(res.status).to.equal(200);
      expect(res.body.success).to.be.true;
      expect(res.body.data).to.have.property('token');
    });

    it('should not login with incorrect password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'jane@example.com',
          password: 'wrongpassword'
        });

      expect(res.status).to.equal(401);
      expect(res.body.success).to.be.false;
    });

    it('should get authenticated user profile info', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).to.equal(200);
      expect(res.body.success).to.be.true;
      expect(res.body.data.email).to.equal('jane@example.com');
    });
  });

  describe('2. User Profile Management Module', () => {
    it('should retrieve a user profile by userId', async () => {
      const res = await request(app)
        .get(`/api/profile/${studentUser._id}`);

      expect(res.status).to.equal(200);
      expect(res.body.success).to.be.true;
      expect(res.body.data.userId._id).to.equal(studentUser._id);
    });

    it('should update profile fields successfully when requested by owner', async () => {
      const res = await request(app)
        .put(`/api/profile/${studentUser._id}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          bio: 'Enthusiastic Node Developer',
          skills: ['JavaScript', 'Node.js', 'Express']
        });

      expect(res.status).to.equal(200);
      expect(res.body.success).to.be.true;
      expect(res.body.data.bio).to.equal('Enthusiastic Node Developer');
      expect(res.body.data.skills).to.include('Node.js');
    });

    it('should block profile update if not owner or admin', async () => {
      const res = await request(app)
        .put(`/api/profile/${adminUser._id}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          bio: 'Hacker attempt'
        });

      expect(res.status).to.equal(403);
      expect(res.body.success).to.be.false;
    });

    it('should allow profile update of student profile by admin', async () => {
      const res = await request(app)
        .put(`/api/profile/${studentUser._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          bio: 'Updated by admin'
        });

      expect(res.status).to.equal(200);
      expect(res.body.success).to.be.true;
      expect(res.body.data.bio).to.equal('Updated by admin');
    });
  });

  describe('3. Course & Enrollment Module', () => {
    it('should list all courses', async () => {
      const res = await request(app)
        .get('/api/courses');

      expect(res.status).to.equal(200);
      expect(res.body.success).to.be.true;
      expect(res.body.data.length).to.equal(1);
    });

    it('should retrieve course details by id', async () => {
      const res = await request(app)
        .get(`/api/courses/${testCourse._id}`);

      expect(res.status).to.equal(200);
      expect(res.body.success).to.be.true;
      expect(res.body.data.title).to.equal('Full Stack Node.js');
    });

    it('should enroll logged-in user in a course', async () => {
      const res = await request(app)
        .post(`/api/courses/${testCourse._id}/enroll`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).to.equal(201);
      expect(res.body.success).to.be.true;
      expect(res.body.data.status).to.equal('enrolled');
    });

    it('should block duplicate enrollments', async () => {
      await request(app)
        .post(`/api/courses/${testCourse._id}/enroll`)
        .set('Authorization', `Bearer ${studentToken}`);

      const res = await request(app)
        .post(`/api/courses/${testCourse._id}/enroll`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).to.equal(400);
    });

    it('should return enrolled courses of logged-in user', async () => {
      await request(app)
        .post(`/api/courses/${testCourse._id}/enroll`)
        .set('Authorization', `Bearer ${studentToken}`);

      const res = await request(app)
        .get('/api/enrollments/my')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).to.equal(200);
      expect(res.body.success).to.be.true;
      expect(res.body.data.length).to.equal(1);
      expect(res.body.data[0].courseId.title).to.equal('Full Stack Node.js');
    });
  });

  describe('4. Quiz & Auto-Scoring Module', () => {
    it('should fetch the quiz details for a specific course', async () => {
      const res = await request(app)
        .get(`/api/quizzes/${testCourse._id}`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).to.equal(200);
      expect(res.body.success).to.be.true;
      expect(res.body.data.questions[0]).to.not.have.property('correctOptionIndex');
    });

    it('should correctly auto-score a passed submission (100%) and trigger enrollment update and certificate generation', async () => {
      // First enroll
      await request(app)
        .post(`/api/courses/${testCourse._id}/enroll`)
        .set('Authorization', `Bearer ${studentToken}`);

      // Submit all correct answers: What is Express? Index 2. Mongoose? Index 0.
      const res = await request(app)
        .post(`/api/quizzes/${testQuiz._id}/submit`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          answers: [2, 0]
        });

      expect(res.status).to.equal(200);
      expect(res.body.success).to.be.true;
      expect(res.body.data.score).to.equal(100);
      expect(res.body.data.passed).to.be.true;

      // Verify Enrollment was updated to 'completed' / progress 100
      const enrollment = await Enrollment.findOne({ userId: studentUser._id, courseId: testCourse._id });
      expect(enrollment.status).to.equal('completed');
      expect(enrollment.progress).to.equal(100);

      // Verify Certificate document was created
      const cert = await Certificate.findOne({ userId: studentUser._id, courseId: testCourse._id });
      expect(cert).to.not.be.null;
      expect(cert.certificateUrl).to.contain('/public/certificates/');
    });

    it('should evaluate failed submission correctly and NOT trigger completion or certificate', async () => {
      await request(app)
        .post(`/api/courses/${testCourse._id}/enroll`)
        .set('Authorization', `Bearer ${studentToken}`);

      // Submit incorrect answers
      const res = await request(app)
        .post(`/api/quizzes/${testQuiz._id}/submit`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          answers: [1, 1] // Score 0
        });

      expect(res.status).to.equal(200);
      expect(res.body.success).to.be.true;
      expect(res.body.data.score).to.equal(0);
      expect(res.body.data.passed).to.be.false;

      const enrollment = await Enrollment.findOne({ userId: studentUser._id, courseId: testCourse._id });
      expect(enrollment.status).to.equal('enrolled'); // Should stay enrolled
      expect(enrollment.progress).to.equal(0);

      const cert = await Certificate.findOne({ userId: studentUser._id, courseId: testCourse._id });
      expect(cert).to.be.null;
    });
  });

  describe('5. Certificate Module', () => {
    it('should retrieve a list of user certificates and allow download', async () => {
      // Seed certificate
      const testCert = await Certificate.create({
        userId: studentUser._id,
        courseId: testCourse._id,
        certificateUrl: '/public/certificates/test.pdf'
      });

      // Fetch list
      const resList = await request(app)
        .get(`/api/certificates/${studentUser._id}`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(resList.status).to.equal(200);
      expect(resList.body.success).to.be.true;
      expect(resList.body.data.length).to.equal(1);

      // Try downloading (stub path)
      const fs = require('fs');
      const path = require('path');
      const dummyFileDir = path.join(__dirname, '../public/certificates');
      if (!fs.existsSync(dummyFileDir)) {
        fs.mkdirSync(dummyFileDir, { recursive: true });
      }
      fs.writeFileSync(path.join(dummyFileDir, 'test.pdf'), 'dummy pdf content');

      const resDownload = await request(app)
        .get(`/api/certificates/${testCert._id}/download`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(resDownload.status).to.equal(200);
      expect(resDownload.header['content-type']).to.equal('application/pdf');

      // Cleanup
      fs.unlinkSync(path.join(dummyFileDir, 'test.pdf'));
    });
  });

  describe('6. Job Search Module', () => {
    it('should search jobs by query parameters', async () => {
      // Add another job
      await Job.create({
        title: 'React Frontend Specialist',
        company: 'WebSoft',
        location: 'Remote',
        description: 'React design systems developer',
        skillsRequired: ['React', 'CSS', 'JavaScript']
      });

      // Filter by location
      const resLoc = await request(app).get('/api/jobs?location=Remote');
      expect(resLoc.status).to.equal(200);
      expect(resLoc.body.data.length).to.equal(1);
      expect(resLoc.body.data[0].company).to.equal('WebSoft');

      // Filter by skills
      const resSkills = await request(app).get('/api/jobs?skills=MongoDB');
      expect(resSkills.status).to.equal(200);
      expect(resSkills.body.data.length).to.equal(1);
      expect(resSkills.body.data[0].title).to.equal('Senior Backend Engineer');

      // Filter by keyword
      const resKeyword = await request(app).get('/api/jobs?keyword=design');
      expect(resKeyword.status).to.equal(200);
      expect(resKeyword.body.data.length).to.equal(1);
      expect(resKeyword.body.data[0].title).to.equal('React Frontend Specialist');
    });

    it('should submit job application successfully', async () => {
      const res = await request(app)
        .post(`/api/jobs/${testJob._id}/apply`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).to.equal(201);
      expect(res.body.success).to.be.true;

      const appDoc = await JobApplication.findOne({ jobId: testJob._id, userId: studentUser._id });
      expect(appDoc).to.not.be.null;
    });

    it('should block duplicate job applications', async () => {
      await request(app)
        .post(`/api/jobs/${testJob._id}/apply`)
        .set('Authorization', `Bearer ${studentToken}`);

      const res = await request(app)
        .post(`/api/jobs/${testJob._id}/apply`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).to.equal(400);
    });
  });
});
