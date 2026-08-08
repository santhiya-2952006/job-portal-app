import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';
import { BookOpen, Award, CheckCircle2, Bookmark } from 'lucide-react';

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      // Parallel fetches for courses and my enrollments
      const [coursesRes, enrollmentsRes] = await Promise.all([
        client.get('/courses'),
        client.get('/enrollments/my')
      ]);

      if (coursesRes.data.success) {
        setCourses(coursesRes.data.data);
      }
      if (enrollmentsRes.data.success) {
        setEnrollments(enrollmentsRes.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load courses catalogue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Helper to check enrollment status
  const getEnrollmentStatus = (courseId) => {
    const found = enrollments.find(e => e.courseId?._id === courseId || e.courseId === courseId);
    return found ? found.status : null; // 'enrolled' or 'completed'
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-slate-500 font-medium">Loading Course Catalogue...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 text-sm text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {/* Header section */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Available Courses</h1>
        <p className="text-slate-500 text-sm mt-1">Upgrade your portfolio with high-value full stack engineering topics and quizzes.</p>
      </div>

      {courses.length === 0 ? (
        <div className="border border-dashed border-slate-300 rounded-xl p-8 text-center text-slate-500">
          No courses have been seeded or published yet. Check back soon!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {courses.map((course) => {
            const status = getEnrollmentStatus(course._id);

            return (
              <div
                key={course._id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-md transition flex flex-col justify-between"
              >
                {/* Course Image Header Mock */}
                <div className="h-40 bg-slate-900 relative flex items-center justify-center text-white p-6 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 to-slate-800 opacity-90"></div>
                  <BookOpen size={48} className="text-blue-500/20 absolute -right-4 -bottom-4 transform rotate-12 scale-150" />

                  <div className="relative z-10 text-center">
                    <span className="text-xs uppercase font-extrabold tracking-widest text-blue-400">COURSE</span>
                    <h3 className="text-lg font-bold mt-1 line-clamp-2">{course.title}</h3>
                  </div>

                  {status && (
                    <span className={`absolute top-4 right-4 text-xs font-bold px-2.5 py-1 rounded-full flex items-center space-x-1 shadow-sm ${
                      status === 'completed'
                        ? 'bg-emerald-500 text-white'
                        : 'bg-blue-500 text-white'
                    }`}>
                      {status === 'completed' ? (
                        <>
                          <CheckCircle2 size={12} />
                          <span>Completed</span>
                        </>
                      ) : (
                        <>
                          <Bookmark size={12} />
                          <span>Enrolled</span>
                        </>
                      )}
                    </span>
                  )}
                </div>

                {/* Course details */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <p className="text-slate-500 text-sm line-clamp-3 mb-2">{course.description}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-semibold text-slate-400">
                      <span>Instructor: <strong className="text-slate-600">{course.instructor}</strong></span>
                      <span>&bull;</span>
                      <span>Duration: <strong className="text-slate-600">{course.duration}</strong></span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex justify-between items-center gap-4">
                    <Link
                      to={`/courses/${course._id}`}
                      className="text-xs font-extrabold text-blue-600 hover:text-blue-800 flex items-center"
                    >
                      <span>View Syllabi & Details &rarr;</span>
                    </Link>

                    {status === 'enrolled' && (
                      <Link
                        to={`/quiz/${course._id}`}
                        className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition"
                      >
                        Launch Quiz
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
