import React, { useState, useEffect } from 'react';
import { useParams as useRouteParams, Link as RouterLink } from 'react-router-dom';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Award, Download, ExternalLink, Calendar, Search } from 'lucide-react';

export default function Certificates() {
  const { userId } = useRouteParams();
  const { user } = useAuth();
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloadingId, setDownloadingId] = useState(null);

  const fetchCertificates = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await client.get(`/certificates/${userId}`);
      if (res.data.success) {
        setCerts(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to retrieve certificates list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCertificates();
  }, [userId]);

  const handleDownload = async (certId, idx) => {
    setDownloadingId(certId);
    setError('');
    try {
      // Fetch using responseType blob to trigger file downloading
      const res = await client.get(`/certificates/${certId}/download`, {
        responseType: 'blob'
      });

      // Create browser link to click and download blob
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `orbit_certificate_0${idx + 1}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError('Could not download certificate PDF. Please ensure the server PDF generation tool is running correctly.');
    } finally {
      setDownloadingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-slate-500 font-medium">Fetching earned credentials...</p>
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

      {/* Header banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
            <Award className="text-amber-500" size={28} />
            <span>My Verifiable Certificates</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1">Verifiable completion credentials issued after passing course quizzes.</p>
        </div>
      </div>

      {certs.length === 0 ? (
        <div className="border border-dashed border-slate-300 rounded-2xl p-10 text-center space-y-4 max-w-xl mx-auto">
          <Award className="mx-auto text-slate-300" size={48} />
          <h3 className="text-lg font-bold text-slate-900">No Certificates Earned Yet</h3>
          <p className="text-slate-500 text-sm">
            Once you enroll in a course, take and pass its final competency quiz with a score of 60% or above, your secure PDF certificate will appear right here!
          </p>
          <div className="pt-2">
            <RouterLink
              to="/courses"
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2.5 rounded-lg transition shadow-sm"
            >
              Search Skill Courses
            </RouterLink>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {certs.map((cert, idx) => (
            <div
              key={cert._id}
              className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4"
            >
              <div className="flex items-start space-x-4">
                <div className="bg-amber-50 text-amber-500 p-3 rounded-lg border border-amber-100 flex-shrink-0">
                  <Award size={24} />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base leading-tight">
                    {cert.courseId?.title || 'Skill Course'}
                  </h3>
                  <div className="flex items-center text-slate-400 text-xs font-semibold mt-1 space-x-2">
                    <Calendar size={12} />
                    <span>Issued: {new Date(cert.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-between items-center gap-4">
                <span className="text-xs text-slate-400 font-medium font-mono truncate max-w-[12rem]">
                  ID: {cert._id}
                </span>

                <button
                  onClick={() => handleDownload(cert._id, idx)}
                  disabled={downloadingId === cert._id}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition flex items-center space-x-1.5 disabled:opacity-50"
                >
                  {downloadingId === cert._id ? (
                    <span className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-white"></span>
                  ) : (
                    <>
                      <Download size={14} />
                      <span>Download PDF</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
