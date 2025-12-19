// /app/admin/questions/add/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
// Assuming Course and Question types exist in lib/types.ts
import { getCurrentUser, signOut } from '@/lib/auth';
import { courses, Course } from '@/lib/data';

interface NewQuestionData {
  courseId: string;
  topicId: string;
  stem: string;
  options: string[];
  correctAnswerIndex: number | null;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export default function AddQuestionPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState<NewQuestionData>({
    courseId: '',
    topicId: '',
    stem: '',
    options: ['', '', '', ''],
    correctAnswerIndex: null,
    explanation: '',
    difficulty: 'medium',
  });

  const [availableTopics, setAvailableTopics] = useState<{ id: string, name: string }[]>([]);

  // --- Auth Check (Self-Contained Navigation) ---
  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
      router.push('/signin');
      return;
    }
    setLoading(false);
  }, [router]);

  const handleSignOut = () => {
    signOut();
    router.push('/');
  };
  
  // --- Form Handlers ---

  // Update topics when course changes
  useEffect(() => {
    if (formData.courseId) {
      const selectedCourse = courses.find(c => c.id === formData.courseId);
      setAvailableTopics(selectedCourse?.topics || []);
      // Reset topic ID if it's no longer valid for the new course
      if (selectedCourse && !selectedCourse.topics.some(t => t.id === formData.topicId)) {
        setFormData(prev => ({ ...prev, topicId: '' }));
      }
    } else {
      setAvailableTopics([]);
    }
  }, [formData.courseId]);

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData(prev => ({ ...prev, options: newOptions }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsSubmitting(true);

    // Basic validation
    if (!formData.stem || !formData.courseId || !formData.topicId || formData.correctAnswerIndex === null) {
      setError('Please fill in the question stem, select a course/topic, and select the correct answer.');
      setIsSubmitting(false);
      return;
    }

    if (formData.options.some(opt => opt.trim() === '')) {
        setError('All four options must be filled out.');
        setIsSubmitting(false);
        return;
    }

    try {
      // --- MOCK API CALL ---
      console.log('Submitting new question:', formData);
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate network delay

      // In a real application, you would call an API endpoint here:
      // const response = await api.post('/questions', formData);
      
      setSuccess('Question successfully added to the question bank!');
      
      // Optionally reset the form for the next question
      setFormData({
        courseId: formData.courseId, // Keep course selected
        topicId: formData.topicId,   // Keep topic selected
        stem: '',
        options: ['', '', '', ''],
        correctAnswerIndex: null,
        explanation: '',
        difficulty: 'medium',
      });

    } catch (err) {
      setError('Failed to add question. Please check server logs.');
    } finally {
      setIsSubmitting(false);
    }
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  // --- Component Render ---
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation (Self-contained like the dashboard) */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <Link href="/admin/dashboard" className="text-2xl font-bold text-amber-800">
                ZESAB Admin
              </Link>
              <div className="hidden md:flex space-x-4">
                <Link href="/admin/dashboard" className="text-gray-700 hover:text-amber-800 px-3 py-2 rounded-lg hover:bg-gray-50">
                  Dashboard
                </Link>
                <Link href="/admin/questions" className="text-amber-800 font-medium px-3 py-2 rounded-lg bg-amber-50">
                  Questions
                </Link>
                <Link href="/admin/users" className="text-gray-700 hover:text-amber-800 px-3 py-2 rounded-lg hover:bg-gray-50">
                  Users
                </Link>
              </div>
            </div>
            
            <button
              onClick={handleSignOut}
              className="px-4 py-2 text-sm text-gray-700 hover:text-amber-800 font-medium"
            >
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-900">➕ Add New Question</h1>
            <Link 
                href="/admin/dashboard" 
                className="text-sm text-gray-600 hover:text-amber-800 flex items-center"
            >
                ← Back to Dashboard
            </Link>
        </div>

        {/* Status Messages */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-lg mb-6">
            {success}
            <Link href="/admin/questions/add" className="ml-4 font-semibold underline">
                Add another?
            </Link>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-8 space-y-6">
          
          {/* --- 1. Metadata (Course & Topic) --- */}
          <h2 className="text-xl font-semibold border-b pb-2 text-amber-800">Question Metadata</h2>
          <div className="grid grid-cols-2 gap-4">
            
            {/* Course Selector */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Course <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.courseId}
                onChange={(e) => setFormData(prev => ({ ...prev, courseId: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                required
              >
                <option value="" disabled>Select a course</option>
                {courses.map((course: Course) => (
                  <option key={course.id} value={course.id}>{course.name}</option>
                ))}
              </select>
            </div>
            
            {/* Topic Selector */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Topic <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.topicId}
                onChange={(e) => setFormData(prev => ({ ...prev, topicId: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 disabled:bg-gray-100"
                disabled={!formData.courseId}
                required
              >
                <option value="" disabled>Select a topic</option>
                {availableTopics.map(topic => (
                  <option key={topic.id} value={topic.id}>{topic.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* --- 2. Question Stem --- */}
          <div>
            <h2 className="text-xl font-semibold border-b pb-2 text-amber-800 mb-4">Question Stem</h2>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Patient Presentation / Clinical Vignette <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={6}
              value={formData.stem}
              onChange={(e) => setFormData(prev => ({ ...prev, stem: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
              placeholder="A 45-year-old man presents with..."
              required
            />
          </div>

          {/* --- 3. Options and Correct Answer --- */}
          <div>
            <h2 className="text-xl font-semibold border-b pb-2 text-amber-800 mb-4">Answer Choices</h2>
            
            {formData.options.map((option, index) => (
              <div key={index} className="flex items-center space-x-3 mb-3">
                <input
                  type="radio"
                  name="correctAnswer"
                  checked={formData.correctAnswerIndex === index}
                  onChange={() => setFormData(prev => ({ ...prev, correctAnswerIndex: index }))}
                  className="h-5 w-5 text-amber-600 focus:ring-amber-500 border-gray-300 rounded"
                />
                <label className="text-sm font-medium text-gray-700 w-10">
                  Option {String.fromCharCode(65 + index)}
                </label>
                <input
                  type="text"
                  value={option}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                  required
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-amber-500"
                  placeholder={`Enter Option ${String.fromCharCode(65 + index)} text`}
                />
              </div>
            ))}
            
            <p className="mt-4 text-sm text-gray-600">
                <span className="text-red-500">*</span> Select the radio button next to the correct option.
            </p>
          </div>
          
          {/* --- 4. Explanation --- */}
          <div>
            <h2 className="text-xl font-semibold border-b pb-2 text-amber-800 mb-4">Explanation</h2>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Detailed Explanation for Correct Answer and Distractors
            </label>
            <textarea
              rows={8}
              value={formData.explanation}
              onChange={(e) => setFormData(prev => ({ ...prev, explanation: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
              placeholder="The correct answer is [A] because..."
            />
          </div>

          {/* --- 5. Difficulty --- */}
          <div>
            <h2 className="text-xl font-semibold border-b pb-2 text-amber-800 mb-4">Difficulty</h2>
            <div className="flex space-x-4">
              {['easy', 'medium', 'hard'].map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, difficulty: level as 'easy' | 'medium' | 'hard' }))}
                  className={`px-4 py-2 rounded-lg font-semibold capitalize transition-colors ${
                    formData.difficulty === level
                      ? 'bg-amber-800 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          {/* --- Submit Button --- */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 mt-8 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:bg-gray-400 flex items-center justify-center space-x-2"
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Saving Question...</span>
              </>
            ) : (
              <span>Publish Question</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}