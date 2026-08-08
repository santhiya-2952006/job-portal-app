import React, { useState, useEffect } from 'react';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Briefcase, MapPin, Code, Search, Send, CheckCircle2 } from 'lucide-react';

export default function Jobs() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applyLoading, setApplyLoading] = useState({});
  const [appliedJobs, setAppliedJobs] = useState([]); // Array of job IDs
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Filters State
  const [location, setLocation] = useState('');
  const [skills, setSkills] = useState('');
  const [keyword, setKeyword] = useState('');

  const fetchJobs = async (applyFilters = false) => {
    setLoading(true);
    setError('');

    let queryParams = [];
    if (location) queryParams.push(`location=${encodeURIComponent(location)}`);
    if (skills) queryParams.push(`skills=${encodeURIComponent(skills)}`);
    if (keyword) queryParams.push(`keyword=${encodeURIComponent(keyword)}`);

    const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';

    try {
      const res = await client.get(`/jobs${queryString}`);
      if (res.data.success) {
        setJobs(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to search jobs catalogue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleApply = async (jobId) => {
    setError('');
    setSuccess('');
    setApplyLoading({ ...applyLoading, [jobId]: true });

    try {
      const res = await client.post(`/jobs/${jobId}/apply`);
      if (res.data.success) {
        setSuccess('Application submitted successfully!');
        setAppliedJobs([...appliedJobs, jobId]);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit application.');
    } finally {
      setApplyLoading({ ...applyLoading, [jobId]: false });
    }
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchJobs(true);
  };

  const handleClearFilters = () => {
    setLocation('');
    setSkills('');
    setKeyword('');
    // Call next tick
    setTimeout(() => {
      fetchJobs();
    }, 0);
  };

  if (loading && jobs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-slate-500 font-medium">Searching opportunities...</p>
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
      {success && (
        <div className="bg-green-50 border-l-4 border-green-400 p-4 text-sm text-green-700 rounded-lg">
          {success}
        </div>
      )}

      {/* Header section */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Job Openings</h1>
        <p className="text-slate-500 text-sm mt-1">Discover, filter, and apply directly to matching backend, frontend, and engineering roles.</p>
      </div>

      {/* Filter form panel */}
      <form onSubmit={handleFilterSubmit} className="bg-slate-50 border border-slate-200 rounded-xl p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end shadow-sm">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center space-x-1">
            <Search size={12} />
            <span>Keyword Search</span>
          </label>
          <input
            type="text"
            placeholder="Title, company, keyword..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center space-x-1">
            <MapPin size={12} />
            <span>Location Filter</span>
          </label>
          <input
            type="text"
            placeholder="e.g. Remote, San Francisco"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center space-x-1">
            <Code size={12} />
            <span>Match Skill tags</span>
          </label>
          <input
            type="text"
            placeholder="e.g. Node.js, React"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
          />
        </div>

        <div className="sm:col-span-3 flex justify-end space-x-3 pt-2">
          <button
            type="button"
            onClick={handleClearFilters}
            className="px-4 py-2 border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 font-bold text-xs rounded-lg transition"
          >
            Clear Filters
          </button>
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-6 py-2 rounded-lg transition shadow-sm"
          >
            Search Openings
          </button>
        </div>
      </form>

      {/* Jobs Catalog */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : jobs.length === 0 ? (
        <div className="border border-dashed border-slate-300 rounded-xl p-8 text-center text-slate-500">
          No job openings matched your active query filters. Adjust queries or search all postings.
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => {
            const hasApplied = appliedJobs.includes(job._id);

            return (
              <div
                key={job._id}
                className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
              >
                <div className="flex-1 space-y-3">
                  <div className="flex items-start space-x-3.5">
                    <div className="bg-blue-50 text-blue-600 border border-blue-100 p-2.5 rounded-lg flex-shrink-0">
                      <Briefcase size={22} />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-lg leading-tight">{job.title}</h3>
                      <p className="text-sm font-semibold text-slate-500 mt-0.5">{job.company} &bull; {job.location}</p>
                    </div>
                  </div>

                  <p className="text-slate-600 text-sm leading-relaxed">{job.description}</p>

                  {/* Skills tags list */}
                  {job.skillsRequired && job.skillsRequired.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {job.skillsRequired.map((skill, idx) => (
                        <span key={idx} className="bg-slate-100 text-slate-700 text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex-shrink-0 w-full md:w-auto flex justify-end">
                  {hasApplied ? (
                    <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 font-bold text-xs px-4 py-2 rounded-lg flex items-center space-x-1.5 shadow-sm">
                      <CheckCircle2 size={14} />
                      <span>Applied</span>
                    </span>
                  ) : (
                    <button
                      onClick={() => handleApply(job._id)}
                      disabled={applyLoading[job._id]}
                      className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2.5 rounded-lg transition flex items-center justify-center space-x-1.5 shadow-sm"
                    >
                      {applyLoading[job._id] ? (
                        <span className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-white"></span>
                      ) : (
                        <>
                          <Send size={12} />
                          <span>Apply Instantly</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
