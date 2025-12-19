// app/kmu/student/progress/page.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Placeholder data for KMU Progress
const overallStats = {
  questionsAnswered: 350,
  averageScore: 78,
  medianPercentile: 65,
  hoursSpent: 45,
};

const blockPerformance = [
  { block: 'Block 1: Foundations', score: 85, target: 80, color: 'bg-green-500' },
  { block: 'Block 2: Systems Intro', score: 72, target: 75, color: 'bg-yellow-500' },
  { block: 'Clinical Block 3', score: 60, target: 70, color: 'bg-red-500' },
];

const subjectWeaknesses = [
  { subject: 'Biochemistry', score: 68, questions: 75, focus: 'High' },
  { subject: 'Embryology', score: 75, questions: 40, focus: 'Moderate' },
  { subject: 'Pharmacology', score: 82, questions: 120, focus: 'Low' },
  { subject: 'Pathology', score: 79, questions: 90, focus: 'Moderate' },
];

export default function KmuProgressPage() {
  const pathname = usePathname();
  const basePath = pathname.split('/').slice(0, 3).join('/'); // /kmu/student

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10">
      <header className="bg-white p-6 rounded-xl shadow mb-8 border-l-4 border-blue-700">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          KMU Performance Dashboard
        </h1>
        <p className="text-gray-600">
          Analyze your progress by Block Exam and identify the subjects needing the most attention for your KMU curriculum.
        </p>
      </header>

      {/* 1. Overall Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-sm text-gray-500">Total Qs Answered</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{overallStats.questionsAnswered}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-sm text-gray-500">Average KMU Score</p>
          <p className="text-3xl font-bold text-blue-600 mt-1">{overallStats.averageScore}%</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-sm text-gray-500">Median Percentile</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{overallStats.medianPercentile}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-sm text-gray-500">Study Time (Hrs)</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{overallStats.hoursSpent}</p>
        </div>
      </div>

      {/* 2. Block Performance Chart (Simulated) */}
      <div className="bg-white p-8 rounded-xl shadow-lg mb-10">
        <h2 className="text-xl font-semibold mb-6 text-gray-800 border-b pb-2">
          Performance by KMU Block
        </h2>
        
        <div className="space-y-6">
          {blockPerformance.map((item, index) => (
            <div key={index}>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium text-gray-700">{item.block}</span>
                <span className="text-sm font-bold text-blue-600">{item.score}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className={`h-3 rounded-full transition-all duration-500 ${item.color}`} 
                  style={{ width: `${item.score > 100 ? 100 : item.score}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-1">Target Score: {item.target}%</p>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Subject Weakness Table (KMU-specific subjects) */}
      <div className="bg-white p-8 rounded-xl shadow-lg">
        <h2 className="text-xl font-semibold mb-6 text-gray-800 border-b pb-2">
          Subject Mastery & Study Focus
        </h2>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Score (%)</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Qs Answered</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Recommended Focus</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {subjectWeaknesses.map((item, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.subject}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 font-semibold">{item.score}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.questions}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      item.focus === 'High' ? 'bg-red-100 text-red-800' : 
                      item.focus === 'Moderate' ? 'bg-yellow-100 text-yellow-800' : 
                      'bg-green-100 text-green-800'
                    }`}>
                      {item.focus}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <Link href={`${basePath}/practice?subject=${item.subject.toLowerCase()}`} className="text-blue-600 hover:text-blue-800">
                      Practice Qs →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}