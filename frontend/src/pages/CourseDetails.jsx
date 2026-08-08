import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import client from '../api/client';
import { BookOpen, User, Clock, CheckCircle2, Bookmark, ArrowLeft } from 'lucide-react';

export default function CourseDetails() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrollLoading, setEnrollLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchCourseData = async () => {
    setLoading(true);
    setError('');
    try {
      const [courseRes, myEnrollmentsRes] = await Promise.all([
        client.get(`/courses/${id}`),
        client.get('/enrollments/my')
      ]);

      if (courseRes.data.success) {
        setCourse(courseRes.data.data);
      }

      if (myEnrollmentsRes.data.success) {
        const found = myEnrollmentsRes.data.data.find(
          e => e.courseId?._id === id || e.courseId === id
        );
        setEnrollment(found || null);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch course details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourseData();
  }, [id]);

  const handleEnroll = async () => {
    setEnrollLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await client.post(`/courses/${id}/enroll`);
      if (res.data.success) {
        setSuccess('Successfully enrolled in course!');
        setEnrollment(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not register for this course.');
    } finally {
      setEnrollLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-slate-500 font-medium">Fetching details...</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500 mb-4">Course not found.</p>
        <Link to="/courses" className="text-blue-600 font-bold hover:underline">Back to Catalogue</Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Back button */}
      <div>
        <Link to="/courses" className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition">
          <ArrowLeft size={14} />
          <span>Back to Courses catalogue</span>
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 text-sm text-red-700 rounded-lg">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border-l-4 border-green-400 p-4 text-sm text-green-700 rounded-lg">
          {success}
        </div>
      )}

      {/* Main Grid Banner */}
      <div className="bg-slate-950 text-white rounded-2xl overflow-hidden shadow-sm flex flex-col md:flex-row border border-slate-850">
        <div className="p-8 flex-1 flex flex-col justify-center space-y-4">
          <span className="text-xs uppercase font-extrabold text-blue-400 tracking-wider">SKILL COURSE CATALOGUE</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{course.title}</h1>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">{course.description}</p>

          <div className="flex flex-wrap gap-x-6 gap-y-2.5 pt-4 text-sm font-semibold text-slate-400">
            <div className="flex items-center space-x-1.5">
              <User size={16} className="text-blue-500" />
              <span>Instructor: <strong className="text-white">{course.instructor}</strong></span>
            </div>
            <div className="flex items-center space-x-1.5">
              <Clock size={16} className="text-blue-500" />
              <span>Duration: <strong className="text-white">{course.duration}</strong></span>
            </div>
          </div>
        </div>

        {/* Enrollment Side Actions Card */}
        <div className="bg-slate-900 border-t md:border-t-0 md:border-l border-slate-800 p-8 flex flex-col justify-center items-center text-center space-y-4 md:w-80">
          {enrollment ? (
            <div className="space-y-4 w-full">
              <div className="inline-flex items-center space-x-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 px-3 py-1.5 rounded-full text-xs font-bold uppercase">
                {enrollment.status === 'completed' ? <CheckCircle2 size={14} className="text-emerald-400" /> : <Bookmark size={14} />}
                <span>Status: {enrollment.status}</span>
              </div>
              <p className="text-xs text-slate-400">Progress: <strong className="text-white">{enrollment.progress}%</strong></p>

              {enrollment.status === 'completed' ? (
                <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg p-3 text-xs font-semibold">
                  Course completed successfully! View your cert on the Certificates page.
                </div>
              ) : (
                <Link
                  to={`/quiz/${course._id}`}
                  className="block w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg text-sm text-center transition"
                >
                  Take Competency Quiz
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-4 w-full">
              <p className="text-xs text-slate-400">Unlock syllabus elements, test scores, and earn verifiable completion credentials.</p>
              <button
                onClick={handleEnroll}
                disabled={enrollLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-lg text-sm transition disabled:opacity-50 flex justify-center items-center space-x-2"
              >
                {enrollLoading ? (
                  <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                ) : (
                  <span>Register & Enroll Now</span>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Syllabus outline */}
      <div className="border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
        <h3 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
          <BookOpen className="text-blue-600" size={20} />
          <span>Course Syllabus Outline</span>
        </h3>
        {course.syllabus && course.syllabus.length > 0 ? (
          <ul className="space-y-3">
            {course.syllabus.map((item, idx) => (
              <li key={idx} className="flex items-start space-x-3 text-sm text-slate-600 border-b border-slate-50 last:border-0 pb-2 last:pb-0">
                <span className="bg-slate-100 text-slate-700 font-extrabold rounded h-6 w-6 flex items-center justify-center text-xs flex-shrink-0">
                  {idx + 1}
                </span>
                <span className="leading-relaxed font-semibold">{item}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-slate-500 text-sm">No structured syllabus details have been added yet.</p>
        )}
      </div>
    </div>
  );
}
