'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useProtectedRoute } from '@/lib/use-protected-route';
import { getAllCourses } from '@/lib/supabase';
import type { Course } from '@/lib/types';

export default function PracticePage() {
  const router = useRouter();
  const { user, profile, loading: authLoading } = useProtectedRoute();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string>('');
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [questionCount, setQuestionCount] = useState(10);
  const [examMode, setExamMode] = useState<'practice' | 'timed'>('practice');

  useEffect(() => {
    if (!authLoading && profile) {
      loadCourses();
    }
  }, [profile, authLoading]);

  const loadCourses = async () => {
    try {
      const allCourses = await getAllCourses();
      setCourses(allCourses);
    } catch (error) {
      console.error('Error loading courses:', error);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  // Filter: Only show enrolled USMLE courses
  const enrolledCourseIds = profile?.enrolled_courses || [];
  const availableCourses = courses.filter(c => 
    enrolledCourseIds.includes(c.id) && c.product_type === 'usmle'
  );

  const handleStartExam = () => {
    if (!selectedCourse) {
      alert('Please select a course');
      return;
    }

    // Create exam session and navigate to exam interface
    const sessionId = `session_${Date.now()}`;
    const params = new URLSearchParams({
      course: selectedCourse,
      topics: selectedTopics.join(','),
      count: questionCount.toString(),
      mode: examMode,
    });
    
    router.push(`/usmle/student/exam/${sessionId}?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/dashboard" className="text-2xl font-bold text-amber-800">
              ZESAB
            </Link>
            <Link href="/dashboard">
              <button className="px-4 py-2 text-sm text-gray-700 hover:text-amber-800 font-medium">
                ← Back to Dashboard
              </button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Start USMLE Practice Session</h1>

        {/* No Courses Enrolled Warning */}
        {availableCourses.length === 0 && (
          <div className="bg-yellow-50 border-2 border-yellow-300 rounded-xl p-8 text-center mb-8">
            <div className="text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No USMLE Courses Available</h2>
            <p className="text-gray-700 mb-6">
              You haven't enrolled in any USMLE courses yet. Purchase a course to start practicing.
            </p>
            <Link href="/checkout">
              <button className="px-8 py-4 bg-amber-800 text-white rounded-lg text-lg font-semibold hover:bg-amber-900">
                Browse Courses
              </button>
            </Link>
          </div>
        )}

        {/* Practice Setup Form */}
        {availableCourses.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-8">
            {/* Course Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                1. Select Course *
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {availableCourses.map(course => (
                  <button
                    key={course.id}
                    onClick={() => {
                      setSelectedCourse(course.id);
                      setSelectedTopics([]);
                    }}
                    className={`p-4 border-2 rounded-lg text-left transition-all ${
                      selectedCourse === course.id
                        ? 'border-amber-800 bg-amber-50 shadow-md'
                        : 'border-gray-200 hover:border-amber-300'
                    }`}
                  >
                    <div className="text-3xl mb-2">{course.icon || '📖'}</div>
                    <div className="font-bold text-gray-900">{course.title}</div>
                    <div className="text-xs text-gray-600 mt-1">
                      {course.total_questions} questions available
                    </div>
                    {selectedCourse === course.id && (
                      <div className="mt-2">
                        <span className="inline-block px-2 py-1 bg-green-500 text-white text-xs rounded-full">
                          ✓ Selected
                        </span>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Question Count */}
            {selectedCourse && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  2. Number of Questions
                </label>
                <select
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                >
                  <option value={5}>5 questions</option>
                  <option value={10}>10 questions</option>
                  <option value={20}>20 questions</option>
                  <option value={40}>40 questions</option>
                </select>
              </div>
            )}

            {/* Exam Mode */}
            {selectedCourse && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  3. Exam Mode
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setExamMode('practice')}
                    className={`p-4 border-2 rounded-lg text-left transition-all ${
                      examMode === 'practice'
                        ? 'border-amber-800 bg-amber-50'
                        : 'border-gray-200 hover:border-amber-300'
                    }`}
                  >
                    <div className="text-2xl mb-2">📚</div>
                    <div className="font-bold text-gray-900 mb-1">Practice Mode</div>
                    <div className="text-xs text-gray-600">
                      Untimed, see answers immediately, review anytime
                    </div>
                  </button>
                  <button
                    onClick={() => setExamMode('timed')}
                    className={`p-4 border-2 rounded-lg text-left transition-all ${
                      examMode === 'timed'
                        ? 'border-amber-800 bg-amber-50'
                        : 'border-gray-200 hover:border-amber-300'
                    }`}
                  >
                    <div className="text-2xl mb-2">⏱️</div>
                    <div className="font-bold text-gray-900 mb-1">Timed Mode</div>
                    <div className="text-xs text-gray-600">
                      Simulates real exam conditions with time limit
                    </div>
                  </button>
                </div>
              </div>
            )}

            {/* Start Button */}
            <div className="pt-4">
              <button
                onClick={handleStartExam}
                disabled={!selectedCourse}
                className="w-full py-4 bg-amber-800 text-white rounded-lg font-semibold hover:bg-amber-900 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed text-lg shadow-lg"
              >
                {selectedCourse ? 'Start Practice Session →' : 'Please select a course'}
              </button>
            </div>

            {/* Summary Box */}
            {selectedCourse && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">Session Summary:</h3>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>
                    <strong>Course:</strong> {courses.find(c => c.id === selectedCourse)?.title}
                  </li>
                  <li>
                    <strong>Questions:</strong> {questionCount}
                  </li>
                  <li>
                    <strong>Mode:</strong> {examMode === 'practice' ? 'Practice (Untimed)' : 'Timed Exam'}
                  </li>
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}