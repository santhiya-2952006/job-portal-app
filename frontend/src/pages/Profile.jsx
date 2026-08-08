import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import { User, Edit3, Save, X, Plus, Trash2, Eye } from 'lucide-react';

export default function Profile() {
  const { userId } = useParams();
  const { user: loggedInUser, refreshUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  // Editable fields state
  const [bio, setBio] = useState('');
  const [skills, setSkills] = useState('');
  const [profilePicture, setProfilePicture] = useState('');
  const [resumeLink, setResumeLink] = useState('');

  // Lists
  const [experience, setExperience] = useState([]);
  const [education, setEducation] = useState([]);

  // Temp item builders for lists
  const [newExp, setNewExp] = useState({ title: '', company: '', duration: '', description: '' });
  const [newEdu, setNewEdu] = useState({ school: '', degree: '', duration: '' });

  // Can the current user edit this profile?
  const isOwner = loggedInUser?._id === userId;
  const isAdmin = loggedInUser?.role === 'admin';
  const canEdit = isOwner || isAdmin;

  const fetchProfile = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await client.get(`/profile/${userId}`);
      if (res.data.success) {
        const data = res.data.data;
        setProfile(data);
        setBio(data.bio || '');
        setSkills(Array.isArray(data.skills) ? data.skills.join(', ') : '');
        setProfilePicture(data.profilePicture || '');
        setResumeLink(data.resumeLink || '');
        setExperience(data.experience || []);
        setEducation(data.education || []);
      } else {
        setError(res.data.message || 'Failed to load profile');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Profile details not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [userId]);

  const handleSave = async () => {
    setError('');
    setSuccess('');

    // Split skills string back to array
    const skillsArray = skills
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    try {
      const res = await client.put(`/profile/${userId}`, {
        bio,
        skills: skillsArray,
        experience,
        education,
        profilePicture,
        resumeLink
      });

      if (res.data.success) {
        setSuccess('Profile updated successfully!');
        setProfile(res.data.data);
        setIsEditing(false);
        if (isOwner) {
          refreshUser();
        }
      } else {
        setError(res.data.message || 'Update failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save profile modifications');
    }
  };

  // Add Item Helpers
  const addExperience = () => {
    if (!newExp.title || !newExp.company) {
      setError('Please provide title and company for the experience item');
      return;
    }
    setExperience([...experience, newExp]);
    setNewExp({ title: '', company: '', duration: '', description: '' });
    setError('');
  };

  const addEducation = () => {
    if (!newEdu.school || !newEdu.degree) {
      setError('Please provide school and degree details');
      return;
    }
    setEducation([...education, newEdu]);
    setNewEdu({ school: '', degree: '', duration: '' });
    setError('');
  };

  // Remove Item Helpers
  const removeExperience = (index) => {
    setExperience(experience.filter((_, idx) => idx !== index));
  };

  const removeEducation = (index) => {
    setEducation(education.filter((_, idx) => idx !== index));
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-slate-500 font-medium">Fetching profile details...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Alert Banners */}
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

      {/* Profile Header Cards */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="flex items-center space-x-4">
          <div className="bg-blue-600 text-white p-4 rounded-xl shadow-sm">
            {profilePicture ? (
              <img
                src={profilePicture}
                alt="Profile"
                className="w-12 h-12 rounded-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '';
                }}
              />
            ) : (
              <User size={32} />
            )}
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">{profile?.userId?.name || 'User'}</h1>
            <p className="text-sm font-semibold text-slate-500">{profile?.userId?.email}</p>
            <span className="mt-1 inline-block text-xs uppercase bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-extrabold">
              {profile?.userId?.role}
            </span>
          </div>
        </div>

        {canEdit && (
          <button
            onClick={() => {
              if (isEditing) handleSave();
              else setIsEditing(true);
            }}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-lg text-sm transition shadow-sm"
          >
            {isEditing ? (
              <>
                <Save size={16} />
                <span>Save Changes</span>
              </>
            ) : (
              <>
                <Edit3 size={16} />
                <span>Edit Profile</span>
              </>
            )}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Core fields (Bio, Skills, Resume link, Pic link) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Bio block */}
          <div className="border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">About / Professional Bio</h3>
            {isEditing ? (
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={4}
                className="block w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                placeholder="Write a brief, professional summary of your career focus and interests..."
              />
            ) : (
              <p className="text-slate-600 text-sm whitespace-pre-wrap leading-relaxed">
                {profile?.bio || 'No bio configured yet.'}
              </p>
            )}
          </div>

          {/* Experience list */}
          <div className="border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Professional Experience</h3>
            {isEditing && (
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Add Experience Item</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Job Title (e.g. Node Developer)"
                    value={newExp.title}
                    onChange={(e) => setNewExp({ ...newExp, title: e.target.value })}
                    className="border border-slate-300 rounded p-1.5 text-xs bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Company (e.g. Google)"
                    value={newExp.company}
                    onChange={(e) => setNewExp({ ...newExp, company: e.target.value })}
                    className="border border-slate-300 rounded p-1.5 text-xs bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Duration (e.g. 2022 - Present)"
                    value={newExp.duration}
                    onChange={(e) => setNewExp({ ...newExp, duration: e.target.value })}
                    className="border border-slate-300 rounded p-1.5 text-xs bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Brief description of duties"
                    value={newExp.description}
                    onChange={(e) => setNewExp({ ...newExp, description: e.target.value })}
                    className="border border-slate-300 rounded p-1.5 text-xs bg-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={addExperience}
                  className="flex items-center space-x-1 bg-slate-800 text-white text-xs px-2.5 py-1.5 rounded hover:bg-slate-700"
                >
                  <Plus size={12} />
                  <span>Add Work Experience</span>
                </button>
              </div>
            )}

            <div className="space-y-4">
              {experience.length === 0 ? (
                <p className="text-slate-500 text-sm">No work experience listed yet.</p>
              ) : (
                experience.map((exp, idx) => (
                  <div key={idx} className="border-b border-slate-100 last:border-0 pb-4 last:pb-0 flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{exp.title}</h4>
                      <p className="text-slate-600 text-xs font-semibold">{exp.company} | <span className="text-slate-400">{exp.duration}</span></p>
                      {exp.description && <p className="text-slate-500 text-xs mt-1">{exp.description}</p>}
                    </div>
                    {isEditing && (
                      <button
                        onClick={() => removeExperience(idx)}
                        className="text-red-500 hover:text-red-700 p-1"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Education list */}
          <div className="border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Education Details</h3>
            {isEditing && (
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Add Education Item</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="School / University"
                    value={newEdu.school}
                    onChange={(e) => setNewEdu({ ...newEdu, school: e.target.value })}
                    className="border border-slate-300 rounded p-1.5 text-xs bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Degree / Major (e.g. BS Computer Science)"
                    value={newEdu.degree}
                    onChange={(e) => setNewEdu({ ...newEdu, degree: e.target.value })}
                    className="border border-slate-300 rounded p-1.5 text-xs bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Duration (e.g. 2018 - 2022)"
                    value={newEdu.duration}
                    onChange={(e) => setNewEdu({ ...newEdu, duration: e.target.value })}
                    className="border border-slate-300 rounded p-1.5 text-xs bg-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={addEducation}
                  className="flex items-center space-x-1 bg-slate-800 text-white text-xs px-2.5 py-1.5 rounded hover:bg-slate-700"
                >
                  <Plus size={12} />
                  <span>Add Education</span>
                </button>
              </div>
            )}

            <div className="space-y-4">
              {education.length === 0 ? (
                <p className="text-slate-500 text-sm">No education listed yet.</p>
              ) : (
                education.map((edu, idx) => (
                  <div key={idx} className="border-b border-slate-100 last:border-0 pb-4 last:pb-0 flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{edu.degree}</h4>
                      <p className="text-slate-600 text-xs font-semibold">{edu.school} | <span className="text-slate-400">{edu.duration}</span></p>
                    </div>
                    {isEditing && (
                      <button
                        onClick={() => removeEducation(idx)}
                        className="text-red-500 hover:text-red-700 p-1"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Info (Skills, Resume links) */}
        <div className="space-y-6">
          {/* Skills block */}
          <div className="border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Technical Skills</h3>
            {isEditing ? (
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Skills (comma separated list)
                </label>
                <input
                  type="text"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  className="block w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-blue-500 focus:border-blue-500"
                  placeholder="React, Express, Node.js, Mongoose"
                />
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {profile?.skills && profile.skills.length > 0 ? (
                  profile.skills.map((skill, idx) => (
                    <span key={idx} className="bg-slate-100 text-slate-700 border border-slate-200 text-xs px-2.5 py-1 rounded-full font-bold">
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="text-slate-500 text-xs">No skills listed yet.</span>
                )}
              </div>
            )}
          </div>

          {/* Links & Portfolio URLs */}
          <div className="border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Resume & Links</h3>

            {isEditing ? (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    Profile Picture URL
                  </label>
                  <input
                    type="text"
                    value={profilePicture}
                    onChange={(e) => setProfilePicture(e.target.value)}
                    className="block w-full border border-slate-300 rounded-lg p-1.5 text-xs"
                    placeholder="https://example.com/avatar.jpg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    Resume Link URL
                  </label>
                  <input
                    type="text"
                    value={resumeLink}
                    onChange={(e) => setResumeLink(e.target.value)}
                    className="block w-full border border-slate-300 rounded-lg p-1.5 text-xs"
                    placeholder="https://example.com/my-resume.pdf"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                {profile?.resumeLink ? (
                  <a
                    href={profile.resumeLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-1.5 font-bold text-blue-600 hover:text-blue-800"
                  >
                    <Eye size={14} />
                    <span>View Resume Document &rarr;</span>
                  </a>
                ) : (
                  <span className="text-slate-500">No resume document uploaded.</span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
