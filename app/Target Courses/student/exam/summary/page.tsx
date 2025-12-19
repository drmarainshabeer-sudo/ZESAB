// app/kmu/student/exam/summary/page.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

// --- MOCK DATA FOR KMU EXAM SUMMARY ---
// In a real app, this data would be fetched from the 'exam_sessions' and 
// 'user_answers' tables, filtered by the KMU course UUIDs.
const mockSummaryData = {
  examTitle: 'KMU Block 2: Systems Introduction Final Exam',
  examId: 'kmu_exam_3489',
  totalQuestions: 40,
  questionsCorrect: 30,
  questionsIncorrect: 7,
  questionsSkipped: 3,
  scorePercentage: 75.0,
  timeSpentMinutes: 55,
  completionDate: '2025-12-11',
  
  // Performance segmented by subjects and topics relevant to KMU
  subjectBreakdown: [
    { name: 'Histology', total: 10, correct: 9, accuracy: 90, color: 'text-green-600' },
    { name: 'Pathology Basics', total: 15, correct: 11, accuracy: 73, color: 'text-yellow-600' },
    { name: 'Microbiology', total: 10, correct: 7, accuracy: 70, color: 'text-yellow-600' },
    { name: 'Immunology', total: 5, correct: 3, accuracy: 60, color: 'text-red-600' },
  ],
};

// --- CORE COMPONENT ---
export default function KmuExamSummaryPage() {
  const pathname = usePathname();
  // Determine the base path for navigation: /kmu/student
  const basePath = pathname.split('/').slice(0, 3).join('/');

  const data = mockSummaryData; // Use mock data for rendering
  const isPassing = data.scorePercentage >= 70; // KMU passing threshold example

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10">
      
      {/* Header & Overall Result */}
      <header className={`rounded-xl shadow-lg p-8 mb-8 text-center ${isPassing ? 'bg-green-100 border-green-700' : 'bg-red-100 border-red-700'} border-b-4`}>
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-2">
          Exam Session Complete
        </h1>
        <h2 className="text-xl text-gray-700 mb-4">{data.examTitle}</h2>
        
        <div className={`text-6xl font-black ${isPassing ? 'text-green-700' : 'text-red-700'} mb-4`}>
          {data.scorePercentage.toFixed(1)}%
        </div>
        
        <p className="text-lg font-semibold text-gray-800">
          {isPassing ? 'Congratulations! You met the block target.' : 'Further review is needed before the final exam.'}
        </p>
      </header>
      
      {/* 1. Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <div className="bg-white p-6 rounded-lg shadow border-t-4 border-blue-500 text-center">
          <p className="text-sm text-gray-500">Total Qs</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{data.totalQuestions}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow border-t-4 border-green-500 text-center">
          <p className="text-sm text-gray-500">Correct</p>
          <p className="text-3xl font-bold text-green-600 mt-1">{data.questionsCorrect}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow border-t-4 border-red-500 text-center">
          <p className="text-sm text-gray-500">Incorrect</p>
          <p className="text-3xl font-bold text-red-600 mt-1">{data.questionsIncorrect}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow border-t-4 border-gray-500 text-center">
          <p className="text-sm text-gray-500">Time Spent</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{data.timeSpentMinutes} min</p>
        </div>
      </div>

      {/* 2. KMU Subject Breakdown */}
      <div className="bg-white p-8 rounded-xl shadow-lg mb-10 border-l-4 border-blue-500">
        <h2 className="text-xl font-semibold mb-6 text-gray-800 border-b pb-2">
          Performance by Subject (Block 2)
        </h2>
        
        <div className="space-y-4">
          {data.subjectBreakdown.map((subject, index) => (
            <div key={index}>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium text-gray-700">{subject.name} ({subject.correct}/{subject.total} Qs)</span>
                <span className={`text-sm font-bold ${subject.color}`}>{subject.accuracy}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className={`h-3 rounded-full transition-all duration-500 ${subject.accuracy >= 80 ? 'bg-green-500' : subject.accuracy >= 70 ? 'bg-yellow-500' : 'bg-red-500'}`} 
                  style={{ width: `${subject.accuracy > 100 ? 100 : subject.accuracy}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link href={`${basePath}/dashboard`} passHref>
          <button className="px-8 py-3 bg-blue-600 text-white text-base font-semibold rounded-lg hover:bg-blue-700 transition-colors">
            Go to KMU Dashboard
          </button>
        </Link>
        <Link href={`${basePath}/practice?exam=${data.examId}`} passHref>
          <button className="px-8 py-3 bg-amber-600 text-white text-base font-semibold rounded-lg hover:bg-amber-700 transition-colors">
            Review Incorrect Questions
          </button>
        </Link>
      </div>
    </div>
  );
}