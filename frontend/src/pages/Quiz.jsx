import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import client from '../api/client';
import { HelpCircle, ChevronRight, CheckCircle2, XCircle, ArrowLeft } from 'lucide-react';

export default function Quiz() {
  const { courseId } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState('');

  // Selected option indices for each question
  const [selectedAnswers, setSelectedAnswers] = useState({});
  // Submitted result state from backend
  const [result, setResult] = useState(null);

  const fetchQuiz = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await client.get(`/quizzes/${courseId}`);
      if (res.data.success) {
        setQuiz(res.data.data);
        // Initialize empty responses mapping
        const initial = {};
        res.data.data.questions.forEach((_, idx) => {
          initial[idx] = null;
        });
        setSelectedAnswers(initial);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to retrieve quiz questions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuiz();
  }, [courseId]);

  const handleSelectOption = (questionIdx, optionIdx) => {
    if (result) return; // Prevent edits after submission
    setSelectedAnswers({
      ...selectedAnswers,
      [questionIdx]: optionIdx
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Check all questions are answered
    const unanswered = Object.values(selectedAnswers).some(val => val === null);
    if (unanswered) {
      setError('Please answer all questions before submitting the quiz.');
      return;
    }

    setSubmitLoading(true);

    // Map responses to array indices matching question sequence
    const answersArray = quiz.questions.map((_, idx) => selectedAnswers[idx]);

    try {
      const res = await client.post(`/quizzes/${quiz._id}/submit`, {
        answers: answersArray
      });

      if (res.data.success) {
        setResult(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit quiz attempt.');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-slate-500 font-medium">Fetching quiz questions...</p>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="text-center py-12 space-y-4">
        <p className="text-slate-500">There is no published quiz associated with this course yet.</p>
        <Link to="/courses" className="inline-flex items-center space-x-1.5 font-bold text-blue-600 hover:text-blue-800">
          <ArrowLeft size={14} />
          <span>Back to Courses</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">COURSE ASSESSMENT</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{quiz.title}</h1>
        </div>
        <Link to={`/courses/${courseId}`} className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center space-x-1.5 transition">
          <ArrowLeft size={14} />
          <span>Cancel & Exit</span>
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 text-sm text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {/* Result Card Banner */}
      {result && (
        <div className={`p-6 sm:p-8 rounded-xl border flex flex-col sm:flex-row items-center gap-6 shadow-sm ${
          result.passed
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
            : 'bg-red-50 border-red-200 text-red-900'
        }`}>
          <div className="rounded-full p-3 bg-white shadow-sm flex-shrink-0">
            {result.passed ? (
              <CheckCircle2 size={40} className="text-emerald-500" />
            ) : (
              <XCircle size={40} className="text-red-500" />
            )}
          </div>
          <div className="space-y-2 text-center sm:text-left flex-1">
            <h3 className="text-xl font-bold">
              {result.passed ? 'Congratulations! You Passed!' : 'Assessment Not Passed'}
            </h3>
            <p className="text-sm opacity-90">
              {result.passed
                ? 'Great job! You achieved a passing score on this quiz, and your verifiable completion certificate has been automatically issued.'
                : 'You scored below the 60% completion threshold. Review course material and try taking the quiz again when ready!'
              }
            </p>
            <div className="text-sm font-bold mt-2">
              Your Evaluated Score: <span className="underline">{result.score}%</span>
            </div>
            {result.passed && (
              <div className="pt-3 flex flex-wrap justify-center sm:justify-start gap-4">
                <Link
                  to={`/certificates/${result.userId}`}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-lg transition shadow-sm"
                >
                  View Certificates Catalogue
                </Link>
                <Link
                  to="/courses"
                  className="bg-white/80 hover:bg-white text-slate-700 border border-slate-200 font-bold text-xs px-4 py-2 rounded-lg transition shadow-sm"
                >
                  Find Other Courses
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Quiz Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {quiz.questions.map((q, questionIdx) => (
          <div key={q._id || questionIdx} className="border border-slate-200 rounded-xl p-6 space-y-4 bg-white shadow-sm">
            <div className="flex items-start space-x-3">
              <span className="bg-slate-100 text-slate-700 font-extrabold rounded h-6 w-6 flex items-center justify-center text-xs flex-shrink-0 mt-0.5">
                {questionIdx + 1}
              </span>
              <h4 className="text-base font-bold text-slate-900 leading-snug">{q.question}</h4>
            </div>

            <div className="grid grid-cols-1 gap-2.5 pl-9">
              {q.options.map((option, optionIdx) => {
                const isSelected = selectedAnswers[questionIdx] === optionIdx;
                return (
                  <button
                    key={optionIdx}
                    type="button"
                    onClick={() => handleSelectOption(questionIdx, optionIdx)}
                    className={`text-left text-sm px-4 py-3 rounded-lg border font-semibold transition flex items-center justify-between ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50/40 text-blue-900'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span>{option}</span>
                    {isSelected && (
                      <span className="h-4 w-4 rounded-full bg-blue-600 border border-white shadow-sm"></span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {!result && (
          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={submitLoading}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-xl text-sm transition shadow-sm disabled:opacity-50 flex items-center space-x-2"
            >
              {submitLoading ? (
                <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
              ) : (
                <>
                  <span>Submit Quiz Answers</span>
                  <ChevronRight size={16} />
                </>
              )}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
