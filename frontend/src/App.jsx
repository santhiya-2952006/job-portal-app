import React from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth, AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Courses from './pages/Courses';
import CourseDetails from './pages/CourseDetails';
import Quiz from './pages/Quiz';
import Certificates from './pages/Certificates';
import Jobs from './pages/Jobs';
import {
  LogOut,
  User,
  BookOpen,
  Award,
  Briefcase,
  LayoutDashboard,
  Menu,
  X
} from 'lucide-react';

// Navigation wrapper component
const MainLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = React.useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: `/profile/${user?._id}`, label: 'Profile', icon: User },
    { to: '/courses', label: 'Courses', icon: BookOpen },
    { to: '/jobs', label: 'Jobs', icon: Briefcase },
    { to: `/certificates/${user?._id}`, label: 'Certificates', icon: Award },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      {/* Header */}
      <header className="bg-slate-900 text-white shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="text-xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent tracking-wider">
              ORBIT
            </span>
            <span className="hidden sm:inline-block h-4 w-px bg-slate-700"></span>
            <span className="hidden sm:inline-block text-xs font-semibold text-slate-400 tracking-wider">
              CAREER & LEARNING PORTAL
            </span>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            <span className="text-sm text-slate-300">
              Welcome, <strong className="text-white">{user?.name}</strong>
              <span className="ml-2 text-xs uppercase bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full font-bold">
                {user?.role}
              </span>
            </span>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg text-sm transition font-medium border border-slate-700"
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>

          {/* Mobile menu trigger */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isOpen && (
          <div className="md:hidden border-t border-slate-800 bg-slate-900 px-4 pt-2 pb-4 space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center space-x-3 text-slate-300 hover:text-white hover:bg-slate-800 px-3 py-2 rounded-lg text-base font-medium transition"
                >
                  <Icon size={18} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
            <div className="border-t border-slate-800 pt-3 mt-3">
              <div className="px-3 py-2 text-sm text-slate-400">
                Logged in as <strong className="text-white">{user?.name}</strong>
              </div>
              <button
                onClick={() => {
                  setIsOpen(false);
                  handleLogout();
                }}
                className="w-full flex items-center space-x-3 text-red-400 hover:text-red-300 hover:bg-slate-800 px-3 py-2 rounded-lg text-base font-medium transition"
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Body */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row gap-8">
        {/* Desktop Sidebar Navigation */}
        <aside className="hidden md:block w-64 flex-shrink-0">
          <nav className="sticky top-24 bg-white rounded-xl shadow-sm border border-slate-200 p-4 space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className="flex items-center space-x-3 text-slate-600 hover:text-blue-600 hover:bg-slate-50 px-3 py-2.5 rounded-lg text-sm font-semibold transition"
                >
                  <Icon size={18} className="text-slate-400 group-hover:text-blue-600" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Dynamic Content Panel */}
        <main className="flex-1 min-w-0 bg-white rounded-xl shadow-sm border border-slate-200 p-6 sm:p-8">
          {children}
        </main>
      </div>

      {/* Footer */}
      <footer className="bg-slate-100 border-t border-slate-200 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-slate-500">
          &copy; {new Date().getFullYear()} Orbit Professional Learning & Careers App. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

// Protect Routes
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <MainLayout>{children}</MainLayout>;
};

// Default Simple Dashboard Dashboard Page Component
const Dashboard = () => {
  const { user } = useAuth();
  return (
    <div className="space-y-6">
      <div className="bg-slate-900 text-white rounded-xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">Hello, {user?.name}!</h1>
          <p className="text-slate-300 text-sm sm:text-base">Ready to level up your career skills or apply to fresh job opportunities today?</p>
        </div>
        <span className="bg-blue-500/20 text-blue-300 border border-blue-500/30 px-3 py-1 rounded-full text-xs uppercase font-extrabold tracking-wider">
          {user?.role} Portal
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:border-blue-400 hover:shadow-md transition">
          <BookOpen className="text-blue-600 mb-4" size={32} />
          <h3 className="text-lg font-bold text-slate-900 mb-2">Skill Courses</h3>
          <p className="text-slate-500 text-sm mb-4">Enroll in standard full stack engineering courses, complete syllabi, and test your skills.</p>
          <Link to="/courses" className="text-sm font-bold text-blue-600 hover:text-blue-800">Browse Courses &rarr;</Link>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:border-indigo-400 hover:shadow-md transition">
          <Briefcase className="text-indigo-600 mb-4" size={32} />
          <h3 className="text-lg font-bold text-slate-900 mb-2">Job Openings</h3>
          <p className="text-slate-500 text-sm mb-4">Search available job roles by location or keyword, match skills, and apply with ease.</p>
          <Link to="/jobs" className="text-sm font-bold text-indigo-600 hover:text-indigo-800">Search Jobs &rarr;</Link>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:border-amber-400 hover:shadow-md transition">
          <Award className="text-amber-500 mb-4" size={32} />
          <h3 className="text-lg font-bold text-slate-900 mb-2">My Certifications</h3>
          <p className="text-slate-500 text-sm mb-4">View your completed courses, track scores, and download PDF certificates.</p>
          <Link to={`/certificates/${user?._id}`} className="text-sm font-bold text-amber-600 hover:text-amber-800">View Certificates &rarr;</Link>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes */}
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/profile/:userId" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/courses" element={<ProtectedRoute><Courses /></ProtectedRoute>} />
          <Route path="/courses/:id" element={<ProtectedRoute><CourseDetails /></ProtectedRoute>} />
          <Route path="/quiz/:courseId" element={<ProtectedRoute><Quiz /></ProtectedRoute>} />
          <Route path="/certificates/:userId" element={<ProtectedRoute><Certificates /></ProtectedRoute>} />
          <Route path="/jobs" element={<ProtectedRoute><Jobs /></ProtectedRoute>} />

          {/* Catch All Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
