'use client';

import React from 'react';
import Link from 'next/link';

// Define the interface for the data passed from the DemoPage
interface SummaryData {
  totalItems: number;
  answeredCount: number;
  unansweredCount: number;
  correctCount: number;
  percentageCorrect: string;
}

interface SummaryPageProps {
  summaryData: SummaryData;
}

// Define the primary colors for consistency with the DemoPage
const PRIMARY_BAR_COLOR = 'bg-[#183a66]'; // Dark Blue
const BODY_BG = 'bg-white'; 

/**
 * Renders the final, compact, and high-class summary page with the Exit button in the header.
 */
export default function SummaryPage({ summaryData }: SummaryPageProps) {
  const {
    totalItems,
    answeredCount,
    unansweredCount,
    correctCount,
    percentageCorrect,
  } = summaryData;

  const score = parseInt(percentageCorrect);
  const incorrectCount = answeredCount - correctCount;
  
  const HEADER_HEIGHT_CLASS = 'h-16'; 
  
  // Function to determine the percentage score color
  const getScoreColorClass = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-amber-600';
    return 'text-red-600';
  };

  const scoreColorClass = getScoreColorClass(score);

  // Helper component for a single statistic row in the breakdown
  const BreakdownRow = ({
    label,
    value,
    colorClass = 'text-gray-900',
  }: {
    label: string;
    value: string | number;
    colorClass?: string;
  }) => (
    <div
      className={`flex justify-between items-center py-1.5 px-4`}
    >
      <span className="text-xs font-medium text-gray-700">{label}</span>
      <span className={`text-sm font-bold ${colorClass}`}>{value}</span>
    </div>
  );

  return (
    <div className={`flex flex-col min-h-screen ${BODY_BG}`}>
      {/* Header (Consistent with DemoPage style) - Now includes the Exit button */}
      <header
        className={`fixed top-0 left-0 right-0 ${PRIMARY_BAR_COLOR} shadow-lg z-30 ${HEADER_HEIGHT_CLASS}`}
      >
        <div className="max-w-4xl mx-auto flex justify-end items-center h-full px-4 sm:px-6 lg:px-8">
            <Link href="/">
                <button 
                    className="bg-red-600 hover:bg-red-700 text-white font-bold py-1.5 px-4 rounded transition-colors text-sm shadow-md"
                >
                    Exit Demonstration
                </button>
            </Link>
        </div>
      </header>
      
      {/* Main Content Area - Starts higher up */}
      <main className="flex-grow w-full pt-20 pb-4"> 
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          {/* Main Title (REMOVED) - Content starts directly with the summary box */}
          
          {/* Result Summary Box (Wide: max-w-2xl) */}
          <div className="bg-white border border-gray-300 shadow-xl w-full max-w-2xl mx-auto"> 
            
            {/* Summary Header */}
            <div className="bg-blue-50/70 p-3 border-b border-gray-300">
                <h2 className="text-lg font-bold text-stone-900">Result Summary</h2>
            </div>
            
            {/* Summary Content: Score and Breakdown */}
            <div className="p-4">
                
                {/* 1. Overall Percentage Score (Smaller, Centered Card: max-w-sm) */}
                <div className="mb-4 p-3 bg-blue-50 rounded-lg border-2 border-blue-200 max-w-sm mx-auto">
                    <p className="text-base font-medium text-gray-600 uppercase tracking-wider mb-1">
                        Your Estimated Score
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

                {/* 2. Detailed Breakdown List */}
                <div className="divide-y divide-gray-200 border border-gray-200 rounded-lg overflow-hidden">
                    <BreakdownRow 
                        label="Total Items in Block" 
                        value={totalItems} 
                        colorClass="text-blue-700"
                    />
                    <BreakdownRow 
                        label="Items Answered" 
                        value={answeredCount} 
                    />
                    <BreakdownRow 
                        label="Items Unanswered" 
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
                </div>
            </div>
          </div>

          {/* Action Button (REMOVED: The primary action is now in the header) */}
          <div className="mt-8 text-gray-500 text-sm">
            <p>*The final exit action is available in the top right corner.*</p>
          </div>
        </div>
      </main>
      
      {/* Footer (Consistent with DemoPage style) */}
      <footer
        className={`w-full ${HEADER_HEIGHT_CLASS} ${PRIMARY_BAR_COLOR} flex items-center justify-center mt-auto`}
      >
        {/* Empty footer area */}
      </footer>
    </div>
  );
}