// app/kmu/student/practice/page.tsx
'use client';

import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

// Placeholder data for KMU-specific categories
const kmuPracticeOptions = {
  blocks: [
    { name: 'Foundations Block 1', value: 'b1' },
    { name: 'Systems Block 2', value: 'b2' },
    { name: 'Clinical Block 3', value: 'b3' },
    { name: 'Finals Review', value: 'finals' },
  ],
  subjects: [
    { name: 'General Anatomy', value: 'anat' },
    { name: 'Biochemistry', value: 'bio' },
    { name: 'Physiology', value: 'phys' },
    { name: 'Pathology', value: 'path' },
    { name: 'Microbiology/Immunology', value: 'micro' },
    // Add more subjects here
  ],
};

export default function KmuPracticePage() {
  const router = useRouter();
  const pathname = usePathname();
  
  // State for form inputs
  const [testSettings, setTestSettings] = useState({
    name: 'KMU Practice Session',
    questions: 20,
    mode: 'untimed',
    selectedBlock: '',
    selectedSubject: '',
    difficulty: 'moderate',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setTestSettings({
      ...testSettings,
      [e.target.name]: e.target.value,
    });
  };

  const handleStartPractice = (e: React.FormEvent) => {
    e.preventDefault();
    
    // In a real app, this would generate a unique session ID based on settings.
    // We are generating a link to the KMU Exam component with a placeholder ID.
    const practiceId = 'kmu_session_' + Date.now();
    
    // The link should route to the product-specific exam folder: /kmu/student/exam/[examId]
    const basePath = pathname.split('/').slice(0, 3).join('/'); // /kmu/student
    
    // NOTE: This assumes your exam page handles the ID via a dynamic route [examId]
    router.push(`${basePath}/exam/${practiceId}?mode=${testSettings.mode}&q=${testSettings.questions}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10">
      <header className="bg-white p-6 rounded-xl shadow mb-8 border-l-4 border-blue-700">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          KMU Practice Builder
        </h1>
        <p className="text-gray-600">
          Create a custom quiz based on your current block or a specific subject you need to review for KMU.
        </p>
      </header>

      <div className="bg-white p-8 rounded-xl shadow-lg max-w-4xl mx-auto">
        <form onSubmit={handleStartPractice} className="space-y-6">
          
          {/* Test Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">
              Session Name
            </label>
            <input
              type="text"
              name="name"
              id="name"
              value={testSettings.name}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>

          {/* Question Count */}
          <div>
            <label htmlFor="questions" className="block text-sm font-medium text-gray-700">
              Number of Questions
            </label>
            <input
              type="number"
              name="questions"
              id="questions"
              value={testSettings.questions}
              onChange={handleChange}
              min="5"
              max="100" // Set max based on your database capacity
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          
          <h2 className="text-xl font-semibold border-b pb-2 pt-4 text-gray-800">
            KMU Curriculum Filters
          </h2>
          
          {/* Filter by Block (KMU-specific) */}
          <div>
            <label htmlFor="selectedBlock" className="block text-sm font-medium text-gray-700">
              Filter by Block Exam
            </label>
            <select
              name="selectedBlock"
              id="selectedBlock"
              value={testSettings.selectedBlock}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="">-- Select a Block --</option>
              {kmuPracticeOptions.blocks.map((block) => (
                <option key={block.value} value={block.value}>
                  {block.name}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">Select a Block to pull questions from all its subjects.</p>
          </div>
          
          {/* Filter by Subject (KMU-specific) */}
          <div>
            <label htmlFor="selectedSubject" className="block text-sm font-medium text-gray-700">
              Filter by Individual Subject
            </label>
            <select
              name="selectedSubject"
              id="selectedSubject"
              value={testSettings.selectedSubject}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="">-- Select a Subject --</option>
              {kmuPracticeOptions.subjects.map((subject) => (
                <option key={subject.value} value={subject.value}>
                  {subject.name}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">Select a specific subject (e.g., Physiology) within a Block.</p>
          </div>

          {/* Mode and Difficulty (Standard) */}
          <div className="flex space-x-4">
            <div className="flex-1">
              <label htmlFor="mode" className="block text-sm font-medium text-gray-700">
                Mode
              </label>
              <select
                name="mode"
                id="mode"
                value={testSettings.mode}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="untimed">Untimed Tutor</option>
                <option value="timed">Timed Exam</option>
              </select>
            </div>
            <div className="flex-1">
              <label htmlFor="difficulty" className="block text-sm font-medium text-gray-700">
                Difficulty
              </label>
              <select
                name="difficulty"
                id="difficulty"
                value={testSettings.difficulty}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="easy">Easy</option>
                <option value="moderate">Moderate</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full justify-center rounded-md border border-transparent bg-blue-600 px-4 py-3 text-base font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
          >
            Start Practice Session
          </button>
        </form>
      </div>
    </div>
  );
}