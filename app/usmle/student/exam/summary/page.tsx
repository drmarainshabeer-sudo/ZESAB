'use client';

import React, { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';

interface SummaryData {
  totalItems: number;
  answeredCount: number;
  unansweredCount: number;
  correctCount: number;
  percentageCorrect: string;
  courseId: string;
  examType: string;
  timeSpent: string;
}

const PRIMARY_BAR_COLOR = 'bg-[#183a66]';
const BODY_BG = 'bg-white';

export default function ExamSummaryPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Get summary data from URL params (passed from exam page)
  const summaryData: SummaryData = {
    totalItems: parseInt(searchParams.get('total') || '0'),
    answeredCount: parseInt(searchParams.get('answered') || '0'),
    unansweredCount: parseInt(searchParams.get('unanswered') || '0'),
    correctCount: parseInt(searchParams.get('correct') || '0'),
    percentageCorrect: searchParams.get('percentage') || '0',
    courseId: searchParams.get('course') || 'unknown',
    examType: searchParams.get('type') || 'practice',
    timeSpent: searchParams.get('timeSpent') || '00:00',
  };

  useEffect(() => {
    const user = getCurrentUser();
    if (!user || user.role !== 'student') {
      router.push('/signin');
    }
  }, [router]);

  const {
    totalItems,
    answeredCount,
    unansweredCount,
    correctCount,
    percentageCorrect,
    courseId,
    examType,
    timeSpent,
  } = summaryData;

  const score = parseInt(percentageCorrect);
  const incorrectCount = answeredCount - correctCount;
  
  const HEADER_HEIGHT_CLASS = 'h-16';
  
  const getScoreColorClass = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-amber-600';
    return 'text-red-600';
  };

  const scoreColorClass = getScoreColorClass(score);

  const getPerformanceMessage = (percentage: number) => {
    if (percentage >= 90) return '🎉 Outstanding Performance!';
    if (percentage >= 80) return '✨ Excellent Work!';
    if (percentage >= 70) return '👍 Good Job!';
    if (percentage >= 60) return '📚 Keep Practicing!';
    return '💪 Review and Try Again!';
  };

  const BreakdownRow = ({
    label,
    value,
    colorClass = 'text-gray-900',
  }: {
    label: string;
    value: string | number;
    colorClass?: string;
  }) => (
    <div className="flex justify-between items-center py-1.5 px-4">
      <span className="text-xs font-medium text-gray-700">{label}</span>
      <span className={`text-sm font-bold ${colorClass}`}>{value}</span>
    </div>
  );

  return (
    <div className={`flex flex-col min-h-screen ${BODY_BG}`}>
      {/* Header */}
      <header className={`fixed top-0 left-0 right-0 ${PRIMARY_BAR_COLOR} shadow-lg z-30 ${HEADER_HEIGHT_CLASS}`}>
        <div className="max-w-4xl mx-auto flex justify-between items-center h-full px-4 sm:px-6 lg:px-8">
          <Link href="/student/dashboard" className="text-xl font-bold text-white">
            ZESAB
          </Link>
          <div className="flex gap-4">
            <Link href="/student/practice">
              <button className="bg-amber-700 hover:bg-amber-600 text-white font-bold py-1.5 px-4 rounded transition-colors text-sm shadow-md">
                Start New Practice
              </button>
            </Link>
            <Link href="/student/dashboard">
              <button className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-1.5 px-4 rounded transition-colors text-sm shadow-md">
                Back to Dashboard
              </button>
            </Link>
          </div>
        </div>
      </header>
      
      {/* Main Content */}
      <main className="flex-grow w-full pt-20 pb-4">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          {/* Performance Message */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {getPerformanceMessage(score)}
            </h1>
            <p className="text-gray-600">
              {examType === 'timed' ? 'Timed Practice' : 'Practice Mode'} - {courseId.toUpperCase()}
            </p>
          </div>

          {/* Result Summary Box */}
          <div className="bg-white border border-gray-300 shadow-xl w-full max-w-2xl mx-auto">
            
            {/* Summary Header */}
            <div className="bg-blue-50/70 p-3 border-b border-gray-300">
              <h2 className="text-lg font-bold text-stone-900">Result Summary</h2>
            </div>
            
            {/* Summary Content */}
            <div className="p-4">
              
              {/* Overall Score */}
              <div className="mb-4 p-3 bg-blue-50 rounded-lg border-2 border-blue-200 max-w-sm mx-auto">
                <p className="text-base font-medium text-gray-600 uppercase tracking-wider mb-1">
                  Your Score
                </p>
                <div className="flex justify-center items-end">
                  <span className={`text-6xl font-black ${scoreColorClass}`}>
                    {percentageCorrect}
                  </span>
                  <span className={`text-2xl font-black ${scoreColorClass} mb-1`}>
                    %
                  </span>
                </div>
              </div>

              {/* Detailed Breakdown */}
              <div className="divide-y divide-gray-200 border border-gray-200 rounded-lg overflow-hidden">
                <BreakdownRow 
                  label="Total Questions" 
                  value={totalItems} 
                  colorClass="text-blue-700"
                />
                <BreakdownRow 
                  label="Questions Answered" 
                  value={answeredCount} 
                />
                <BreakdownRow 
                  label="Questions Unanswered" 
                  value={unansweredCount} 
                  colorClass="text-red-600"
                />
                <BreakdownRow 
                  label="Correct Answers" 
                  value={correctCount} 
                  colorClass="text-green-600 font-extrabold"
                />
                <BreakdownRow 
                  label="Incorrect Answers" 
                  value={incorrectCount} 
                  colorClass="text-red-600"
                />
                <BreakdownRow 
                  label="Time Spent" 
                  value={timeSpent} 
                  colorClass="text-gray-700"
                />
              </div>
            </div>
          </div>

          {/* Performance Insights */}
          <div className="mt-8 bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-6 border border-amber-200 max-w-2xl mx-auto">
            <h3 className="text-lg font-bold text-gray-900 mb-3">📊 Performance Insights</h3>
            <div className="text-left space-y-2 text-sm text-gray-700">
              {score >= 80 && (
                <p> Excellent performance! You're well-prepared for this topic.</p>
              )}
              {score >= 60 && score < 80 && (
                <p> Good progress! Review the incorrect answers to strengthen weak areas.</p>
              )}
              {score < 60 && (
                <p> Keep studying! Focus on understanding the explanations for each question.</p>
              )}
              {unansweredCount > 0 && (
                <p> You left {unansweredCount} question(s) unanswered. Try to complete all questions next time.</p>
              )}
              <p> Your accuracy: {answeredCount > 0 ? Math.round((correctCount/answeredCount)*100) : 0}% of answered questions were correct.</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/student/practice">
              <button className="px-8 py-4 bg-amber-800 text-white rounded-lg text-lg font-semibold hover:bg-amber-900 transition-colors shadow-lg">
                Practice More Questions
              </button>
            </Link>
            <Link href="/student/progress">
              <button className="px-8 py-4 bg-blue-600 text-white rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors shadow-lg">
                View Detailed Analytics
              </button>
            </Link>
          </div>

          {/* Tips Section */}
          <div className="mt-8 text-gray-500 text-sm max-w-2xl mx-auto">
            <p className="mb-2">💡 <strong>Study Tip:</strong> Review all explanations, especially for questions you got wrong.</p>
            <p> Track your progress over time to identify patterns and improve systematically.</p>
          </div>
        </div>
      </main>
      
      {/* Footer */}
      <footer className={`w-full ${HEADER_HEIGHT_CLASS} ${PRIMARY_BAR_COLOR} flex items-center justify-center mt-auto`}>
        <p className="text-white text-sm">© 2024 ZESAB - Your path to USMLE success</p>
      </footer>
    </div>
  );
}