// app/kmu/demo/demo-summary.tsx
'use client';

import Link from 'next/link';

// Mock data for the Demo Summary
const mockDemoResults = {
  totalQuestions: 10,
  correct: 7,
  incorrect: 3,
  score: 70,
  timeSpentMinutes: 12,
  // Breakdown simplified to highlight a weakness common in KMU blocks
  breakdown: [
    { subject: 'Physiology', accuracy: 80, questions: 5, color: 'text-green-600' },
    { subject: 'Pathology', accuracy: 60, questions: 5, color: 'text-red-600' },
  ],
};

export default function KmuDemoSummary() {
  const { totalQuestions, correct, score, timeSpentMinutes, breakdown } = mockDemoResults;
  
  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10">
      <header className="rounded-xl shadow-lg p-8 mb-8 text-center bg-blue-100 border-b-4 border-blue-700">
        <h1 className="text-3xl md:text-4xl font-extrabold text-blue-800 mb-2">
          KMU Demo Results: Quiz Completed
        </h1>
        <p className="text-xl text-gray-700">
          You answered {correct} out of {totalQuestions} questions correctly.
        </p>
      </header>
      
      {/* 1. Overall Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <div className="bg-white p-6 rounded-lg shadow border-t-4 border-blue-500 text-center">
          <p className="text-sm text-gray-500">Demo Score</p>
          <p className="text-3xl font-bold text-blue-600 mt-1">{score}%</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow border-t-4 border-green-500 text-center">
          <p className="text-sm text-gray-500">Correct Qs</p>
          <p className="text-3xl font-bold text-green-600 mt-1">{correct}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow border-t-4 border-red-500 text-center">
          <p className="text-sm text-gray-500">Incorrect Qs</p>
          <p className="text-3xl font-bold text-red-600 mt-1">{totalQuestions - correct}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow border-t-4 border-gray-500 text-center">
          <p className="text-sm text-gray-500">Time Spent</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{timeSpentMinutes} min</p>
        </div>
      </div>

      {/* 2. Personalized Breakdown and CTA */}
      <div className="bg-white p-8 rounded-xl shadow-lg mb-10 border-l-4 border-blue-500">
        <h2 className="text-xl font-semibold mb-6 text-gray-800 border-b pb-2">
          Your Subject Performance Sample
        </h2>
        
        <div className="space-y-4 mb-8">
          {breakdown.map((item, index) => (
            <div key={index}>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium text-gray-700">{item.subject} ({item.questions} Qs)</span>
                <span className={`text-sm font-bold ${item.color}`}>{item.accuracy}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className={`h-3 rounded-full transition-all duration-500 ${item.accuracy >= 70 ? 'bg-green-500' : 'bg-red-500'}`} 
                  style={{ width: `${item.accuracy}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-8 p-6 bg-yellow-50 rounded-lg border border-yellow-200">
            <p className="text-lg font-bold text-yellow-800 mb-2">
                Actionable Insight:
            </p>
            <p className="text-gray-700">
                You performed well in **Physiology** but showed weakness in **Pathology**. Our full KMU question bank contains 1,500+ Pathology questions segmented by Block to help you master this high-yield subject.
            </p>
        </div>
      </div>

      {/* 3. Call to Action (CTA) */}
      <div className="text-center">
        <h3 className="text-2xl font-bold text-gray-900 mb-4">
          Ready to Crush Your Next KMU Block Exam?
        </h3>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {/* CTA 1: Go to Pricing/Payment */}
            <Link href="/kmu/payment/cart" passHref>
              <button className="px-8 py-4 bg-blue-600 text-white text-lg font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-lg">
                View KMU Subscription Plans →
              </button>
            </Link>
            
            {/* CTA 2: Sign Up (if not signed in) */}
            <Link href="/signup?product=kmu" passHref>
              <button className="px-8 py-4 bg-gray-200 text-gray-800 text-lg font-semibold rounded-lg hover:bg-gray-300 transition-colors shadow-md">
                Create a Free Account
              </button>
            </Link>
        </div>
        
        <p className="mt-6 text-sm text-gray-500">
            *This was a sample. Full access unlocks all subjects, detailed analytics, and exam simulations.
        </p>
      </div>
    </div>
  );
}