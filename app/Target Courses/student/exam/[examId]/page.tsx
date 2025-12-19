// app/kmu/student/exam/[examId]/page.tsx
'use client';

import { useParams, usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import Link from 'next/link';

// --- PLACEHOLDER DATA & MOCK FETCHING ---
// In a real app, this function fetches the questions for the examId,
// filtered by KMU Course UUIDs only (Step 1/2/3 data is excluded).
const mockQuestionData = {
  // Data for the currently viewed question (Q 18 of 40)
  id: 'q_kmu_1018',
  subject: 'Pathology',
  block: 'Block 2: Systems Intro',
  questionText:
    'A 22-year-old male KMU student presents with severe, recurrent abdominal pain that is partially relieved by defecation. His weight is stable, and colonoscopy is normal. Which of the following is the most likely diagnosis?',
  options: [
    { key: 'A', text: 'Crohn disease' },
    { key: 'B', text: 'Ulcerative colitis' },
    { key: 'C', text: 'Irritable bowel syndrome (IBS)' },
    { key: 'D', text: 'Celiac disease' },
    { key: 'E', text: 'Appendicitis' },
  ],
  correctAnswer: 'C',
  explanation:
    'Recurrent abdominal pain with relation to defecation, absence of weight loss, and normal colonoscopy strongly suggest Irritable Bowel Syndrome (IBS). The absence of inflammatory markers differentiates it from IBD (A, B).',
  tags: ['Gastrointestinal', 'Clinical', 'High-Yield'],
};

// --- CORE COMPONENT ---
export default function KmuExamRunnerPage() {
  const params = useParams();
  const pathname = usePathname();
  const examId = params.examId as string;
  const [currentQuestion, setCurrentQuestion] = useState(mockQuestionData);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(3600); // 60 minutes for timed session

  // Determine the base path for navigation
  const basePath = pathname.split('/').slice(0, 3).join('/'); // /kmu/student

  useEffect(() => {
    // 🌟 SEGMENTATION LOGIC CHECK: 
    // In a production app, the fetchQuestions(examId) function 
    // MUST ensure it only retrieves questions where question.course_id 
    // corresponds to KMU-specific courses (e.g., Block 1, Block 2, etc.)
    
    // Timer simulation (only for demonstration, use server time in production)
    const timer = setInterval(() => {
      setTimeRemaining(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    
    return () => clearInterval(timer);
  }, []);
  
  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };
  
  const handleSubmitAnswer = () => {
    // 1. Send selectedAnswer to public.user_answers table (with user_id, question_id, is_correct, mode: 'test')
    // 2. Triggers update_user_progress and update_question_stats functions in Supabase
    // 3. Move to the next question (in this mock, we just show the explanation)
    setShowExplanation(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      
      {/* Top Navigation Bar (KMU Themed) */}
      <header className="sticky top-0 z-10 bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="text-xl font-bold text-gray-900">
            KMU Block Exam - {examId.toUpperCase()}
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-sm font-medium text-gray-600">
              Q 18 / 40
            </div>
            <div className="text-lg font-bold text-red-600 border border-red-600 px-3 py-1 rounded">
              {formatTime(timeRemaining)}
            </div>
            <Link href={`${basePath}/dashboard`} className="px-4 py-2 text-sm bg-gray-200 rounded hover:bg-gray-300">
                End Exam
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl mx-auto p-6 md:p-10 w-full">
        <div className="bg-white rounded-xl shadow-lg p-8">
          
          {/* Metadata Bar (KMU-specific Subject/Block) */}
          <div className="flex justify-between text-sm text-gray-500 mb-6 border-b pb-4">
            <span>Subject: <span className="font-medium text-gray-700">{currentQuestion.subject}</span></span>
            <span>Block: <span className="font-medium text-blue-700">{currentQuestion.block}</span></span>
            <span>Tags: {currentQuestion.tags.join(', ')}</span>
          </div>
          
          {/* Question Text */}
          <div className="mb-8">
            <p className="text-xl font-medium text-gray-900 leading-relaxed">
              {currentQuestion.questionText}
            </p>
          </div>
          
          {/* Answer Options */}
          <div className="space-y-3 mb-8">
            {currentQuestion.options.map(option => (
              <button
                key={option.key}
                onClick={() => setSelectedAnswer(option.key)}
                disabled={showExplanation}
                className={`w-full text-left p-4 rounded-lg border-2 transition-colors duration-200
                  ${
                    showExplanation && option.key === currentQuestion.correctAnswer
                      ? 'bg-green-100 border-green-600' // Correct answer when revealed
                      : selectedAnswer === option.key
                      ? 'bg-blue-100 border-blue-600' // User's selection
                      : 'bg-white border-gray-200 hover:border-blue-300' // Default
                  }
                  ${showExplanation && option.key === selectedAnswer && option.key !== currentQuestion.correctAnswer ? 'bg-red-100 border-red-600' : ''}
                `}
              >
                <span className="font-bold mr-3">{option.key}.</span> 
                <span className="text-gray-800">{option.text}</span>
              </button>
            ))}
          </div>
          
          {/* Action Buttons */}
          <div className="flex justify-between items-center pt-4 border-t border-gray-200">
            <button
              onClick={() => { /* Logic to flag the question */ }}
              className="text-sm text-gray-600 hover:text-red-600"
            >
              Flag for Review
            </button>
            
            {!showExplanation ? (
              <button
                onClick={handleSubmitAnswer}
                disabled={!selectedAnswer}
                className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
              >
                Submit & Next Question
              </button>
            ) : (
              <button
                onClick={() => { 
                  // Logic to fetch next question and reset state
                  setSelectedAnswer(null);
                  setShowExplanation(false);
                  alert('Moving to the next question...');
                }}
                className="px-6 py-3 bg-amber-600 text-white font-semibold rounded-lg hover:bg-amber-700 transition-colors"
              >
                Continue to Next Question
              </button>
            )}
          </div>
        </div>
        
        {/* Explanation Section (Only shown after submission) */}
        {showExplanation && (
          <div className="mt-8 p-8 bg-blue-50 border-l-4 border-blue-600 rounded-xl shadow-inner">
            <h3 className="text-xl font-bold text-blue-800 mb-3">Explanation</h3>
            <p className="text-gray-700 leading-relaxed">{currentQuestion.explanation}</p>
          </div>
        )}
      </main>
    </div>
  );
}