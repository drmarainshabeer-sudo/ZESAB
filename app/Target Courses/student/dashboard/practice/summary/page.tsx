'use client';
import React from 'react';
import Link from 'next/link';
import { SummaryData } from '@/lib/types'; // Import SummaryData interface

interface PracticeSummaryPageProps {
  summaryData: SummaryData;
}

const PracticeSummaryPage: React.FC<PracticeSummaryPageProps> = ({ summaryData }) => {
  const { totalItems, answeredCount, unansweredCount, correctCount, percentageCorrect } = summaryData;
  const incorrectCount = answeredCount - correctCount;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-6">
      <div className="w-full max-w-4xl bg-white shadow-2xl rounded-xl p-10">
        <header className="text-center mb-10 border-b pb-5">
          <h1 className="text-4xl font-extrabold text-[#183a66] mb-2">Practice Session Complete! 🎉</h1>
          <p className="text-xl text-gray-600">Review your performance summary below.</p>
        </header>

        <section className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center mb-10">
          <StatCard title="Total Items" value={totalItems} color="bg-gray-100" />
          <StatCard title="Answered" value={answeredCount} color="bg-blue-100" />
          <StatCard title="Unanswered" value={unansweredCount} color="bg-amber-100" />
          <StatCard title="Overall Score" value={`${percentageCorrect}%`} color="bg-green-100" />
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">Detailed Breakdown</h2>
          <div className="space-y-4">
            <ResultItem label="Correct Answers" count={correctCount} total={totalItems} color="text-green-600" />
            <ResultItem label="Incorrect Answers" count={incorrectCount} total={totalItems} color="text-red-600" />
            <ResultItem label="Unanswered Items" count={unansweredCount} total={totalItems} color="text-amber-600" />
          </div>
        </section>

        <footer className="flex justify-center space-x-6">
          <Link href="/student/dashboard" passHref>
            <button className="px-8 py-3 bg-[#183a66] hover:bg-[#112a4a] text-white font-bold rounded-lg shadow-lg transition-colors">
              Return to Dashboard
            </button>
          </Link>
          <button 
            onClick={() => alert('Review feature not yet implemented. Returning to dashboard.')}
            className="px-8 py-3 bg-amber-700 hover:bg-amber-800 text-white font-bold rounded-lg shadow-lg transition-colors"
          >
            Review Questions
          </button>
        </footer>
      </div>
    </div>
  );
};

// Helper Components for the Summary Page
const StatCard: React.FC<{ title: string; value: string | number; color: string }> = ({ title, value, color }) => (
  <div className={`p-5 rounded-lg shadow-md ${color}`}>
    <p className="text-4xl font-extrabold text-gray-900 mb-1">{value}</p>
    <p className="text-sm font-semibold text-gray-600">{title}</p>
  </div>
);

const ResultItem: React.FC<{ label: string; count: number; total: number; color: string }> = ({ label, count, total, color }) => {
  const percentage = total > 0 ? ((count / total) * 100).toFixed(1) : '0.0';
  
  return (
    <div className="flex justify-between items-center p-3 border rounded-md">
      <span className={`text-lg font-medium ${color}`}>{label}</span>
      <div className="flex items-center space-x-4">
        <span className="text-lg font-bold text-gray-900">{count} / {total}</span>
        <span className={`px-3 py-1 text-sm font-semibold rounded-full ${color.replace('text-', 'bg-')} bg-opacity-10`}>
          {percentage}%
        </span>
      </div>
    </div>
  );
};

export default PracticeSummaryPage;