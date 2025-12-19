'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { getQuestionsByCourse, saveUserAnswer, upsertUserProgress } from '@/lib/supabase';
import { convertQuestionFormat, formatTime, calculateAccuracy } from '@/lib/examUtils';
import type { Question } from '@/lib/supabase';

// Import your existing demo component's types and styling
interface QuestionState {
  selected: string | null;
  ruledOut: string[];
  showAnswer: boolean;
  isMarked: boolean;
  notes: string;
}

const TOTAL_TIME_SECONDS = 30 * 60; // 30 minutes for demo

export default function PracticePage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // Get course from URL params
  const courseId = searchParams.get('course') || 'step1';
  const subjectId = searchParams.get('subject');
  
  // State for questions loaded from Supabase
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Demo-style state variables
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isSessionPaused, setIsSessionPaused] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(TOTAL_TIME_SECONDS);
  const [fontSize, setFontSize] = useState<'small' | 'medium' | 'large'>('medium');
  const [questionStates, setQuestionStates] = useState<Record<number, QuestionState>>({});
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [isLabValuesOpen, setIsLabValuesOpen] = useState(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  // Fetch questions from Supabase on mount
  useEffect(() => {
    async function loadQuestions() {
      try {
        setLoading(true);
        const dbQuestions = await getQuestionsByCourse(courseId, 40);
        
        if (dbQuestions.length === 0) {
          setError('No questions found for this course. Please check back later.');
          return;
        }

        // Convert to demo format
        const formattedQuestions = dbQuestions.map((q, idx) => 
          convertQuestionFormat(q, idx)
        );
        
        setQuestions(formattedQuestions);
        setError(null);
      } catch (err) {
        console.error('Error loading questions:', err);
        setError('Failed to load questions. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    loadQuestions();
  }, [courseId, subjectId]);

  // Timer logic
  useEffect(() => {
    if (timeRemaining > 0 && !isSessionPaused && !showSummary && !loading) {
      const timerId = setInterval(() => {
        setTimeRemaining((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timerId);
    }
  }, [timeRemaining, isSessionPaused, showSummary, loading]);

  // Save answer to Supabase when user shows answer
  const handleSaveAnswer = async (questionId: string, selected: string, correct: string) => {
    try {
      // Get user ID from auth (you'll need to implement this based on your auth setup)
      const userId = 'temp-user-id'; // Replace with actual user ID from session
      
      await saveUserAnswer({
        user_id: userId,
        question_id: questionId,
        selected_answer: selected,
        is_correct: selected === correct,
        time_spent_seconds: 60, // Track this properly in production
        mode: 'tutor',
      });
    } catch (err) {
      console.error('Error saving answer:', err);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xl font-semibold text-gray-700">
            Loading {courseId.toUpperCase()} Questions...
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Oops!</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => router.back()}
            className="px-6 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // If no questions loaded
  if (questions.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="text-center">
          <p className="text-xl text-gray-600">No questions available.</p>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const totalQuestions = questions.length;
  const currentItem = currentQuestionIndex + 1;

  const state = questionStates[currentQuestion.id] || {
    selected: null,
    ruledOut: [],
    showAnswer: false,
    isMarked: false,
    notes: '',
  };

  // Your existing demo handlers (abbreviated for space)
  const handleOptionChange = (option: string) => {
    if (state.showAnswer) return;
    setQuestionStates((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        ...state,
        selected: state.selected === option ? null : option,
        ruledOut: state.ruledOut.filter((o) => o !== option),
      },
    }));
  };

  const handleShowAnswer = () => {
    setQuestionStates((prev) => ({
      ...prev,
      [currentQuestion.id]: { ...state, showAnswer: true },
    }));
    
    // Save to Supabase
    if (state.selected) {
      handleSaveAnswer(currentQuestion.dbId, state.selected, currentQuestion.answer);
    }
  };

  const handleNext = () => {
    if (currentItem < totalQuestions) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentItem > 1) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  // Return your existing demo interface JSX here
  // For brevity, I'm showing the key structure
  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 bg-[#183a66] text-white shadow-lg z-30 h-16">
        <div className="max-w-full mx-auto flex justify-between items-center h-full px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-4">
            <div className="text-xl font-bold">ZESAB</div>
            <div className="p-1.5 border border-[#4b6a9e] rounded-md text-sm font-semibold">
              {courseId.toUpperCase()} - Item: {currentItem} of {totalQuestions}
            </div>
          </div>
          
          <div className="text-lg font-mono">
            Time: {formatTime(timeRemaining)}
          </div>
        </div>
      </header>

      {/* Main Content - Use your existing demo interface structure */}
      <main className="flex-grow pt-16 pb-12">
        {/* Question Display */}
        <div className="max-w-4xl mx-auto p-6">
          <p className="text-lg text-gray-800 mb-4 font-medium leading-normal">
            {currentQuestion.stem}
          </p>

          {/* Options */}
          <div className="border border-gray-300 p-4 rounded-md">
            <div className="space-y-1">
              {currentQuestion.options.map((option: string, index: number) => {
                const isSelected = state.selected === option;
                const isCorrect = state.showAnswer && option === currentQuestion.answer;
                
                return (
                  <div
                    key={index}
                    className={`flex items-start p-1 cursor-pointer transition-colors ${
                      isSelected ? 'bg-gray-100 rounded-sm' : 'hover:bg-gray-100'
                    }`}
                  >
                    <button
                      onClick={() => handleOptionChange(option)}
                      disabled={state.showAnswer}
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold mr-3 ${
                        isCorrect
                          ? 'bg-green-600 text-white'
                          : isSelected
                          ? 'bg-amber-700 text-white'
                          : 'bg-gray-200 text-gray-800'
                      }`}
                    >
                      {String.fromCharCode(65 + index)}
                    </button>
                    <span className="text-base flex-grow">{option}</span>
                  </div>
                );
              })}
            </div>

            <div className="pt-6">
              <button
                className="px-4 py-1 rounded-md text-sm font-semibold bg-[#4b6a9e] hover:bg-[#3d5a86] text-white"
                onClick={handleShowAnswer}
                disabled={state.showAnswer}
              >
                Show Answer
              </button>
            </div>
          </div>

          {/* Explanation */}
          {state.showAnswer && (
            <div className="mt-8 p-6 bg-green-50 border-l-4 border-green-700">
              <h3 className="text-xl font-bold text-green-800 mb-3">Explanation</h3>
              <p className="font-bold mb-2">Correct Answer: {currentQuestion.answer}</p>
              <p className="text-gray-700">{currentQuestion.explanation}</p>
            </div>
          )}

          {/* Navigation */}
          <div className="mt-8 flex justify-between">
            <button
              onClick={handlePrevious}
              disabled={currentItem === 1}
              className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg disabled:opacity-50"
            >
              Previous
            </button>
            <button
              onClick={handleNext}
              disabled={currentItem === totalQuestions}
              className="px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50"
            >
              {currentItem === totalQuestions ? 'Finish' : 'Next'}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}