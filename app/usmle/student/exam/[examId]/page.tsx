'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useProtectedRoute } from '@/lib/use-protected-route';
import { getAllCourses, getUserPurchases } from '@/lib/supabase';
import type { Course, Purchase } from '@/lib/types';

// --- Helper Functions (From previous steps) ---

// Utility for formatting calculator numbers
const formatNumber = (num: number): string => {
  if (Math.abs(num) >= 1e9) return num.toExponential(4);
  const str = num.toString();
  if (str.includes('.') && str.split('.')[1].length > 6) {
    return num.toFixed(6).replace(/\.?0+$/, ''); // Limit decimals, trim trailing zeros
  }
  return str;
};

// Simple calculator function
const calculate = (first: number, second: number, operator: string): number | 'Error' => {
  switch (operator) {
    case '+':
      return first + second;
    case '-':
      return first - second;
    case '×':
      return first * second;
    case '÷':
      if (second === 0) return 'Error';
      return first / second;
    default:
      return 'Error';
  }
};

// --- Main Exam Component ---

// Note: This component is large and contains logic for the Question Interface, Timer, Calculator, and Highlighting.

export default function ExamPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();

  // Session configuration from URL params
  const sessionId = params.sessionId as string;
  const courseId = searchParams.get('course') || courses[0].id;
  const examMode = (searchParams.get('mode') as 'practice' | 'timed') || 'practice';
  const totalQuestionsParam = Number(searchParams.get('count')) || 10;
  
  // Memoize the session questions based on mock data and count
  const sessionQuestions: Question[] = useMemo(() => {
    // In a real app, this would fetch the actual questions for the sessionId
    // For the demo, we filter the mock data
    const courseQuestions = DEMO_QUESTIONS.filter(q => q.courseId === courseId);
    return courseQuestions.slice(0, totalQuestionsParam);
  }, [courseId, totalQuestionsParam]);
  
  const totalQuestions = sessionQuestions.length;
  
  // State for the session UI
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const currentItem = currentQuestionIndex + 1;

  // --- Core State Management ---
  const [questionStates, setQuestionStates] = useState<{ [key: string]: QuestionState }>(() => {
    // Initialize state for all session questions
    const initialStates: { [key: string]: QuestionState } = {};
    sessionQuestions.forEach(q => {
      initialStates[q.id] = {
        selected: null,
        ruledOut: [],
        showAnswer: false,
        isMarked: false,
        notes: '',
        highlightedRanges: [],
      };
    });
    return initialStates;
  });

  const currentQuestion = sessionQuestions[currentQuestionIndex];
  // Retrieve or create state for the current question
  const state = questionStates[currentQuestion.id] || {
    selected: null,
    ruledOut: [],
    showAnswer: false,
    isMarked: false,
    notes: '',
    highlightedRanges: [],
  };

  // --- Timer & Activity State ---
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isSessionPaused, setIsSessionPaused] = useState(false);
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [lastActivity, setLastActivity] = useState(Date.now()); // For inactivity pause

  // --- Tool State ---
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [isLabValuesOpen, setIsLabValuesOpen] = useState(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);

  // --- Deep Dive State ---
  const [isExplaining, setIsExplaining] = useState(false); // Deep Dive Mode
  const [hoveredSegmentKey, setHoveredSegmentKey] = useState<string | null>(null);

  // --- Calculator State ---
  const [displayValue, setDisplayValue] = useState('0');
  const [firstOperand, setFirstOperand] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [waitingForSecondOperand, setWaitingForSecondOperand] = useState(false);
  
  // --- Font Size State ---
  const [stemTextSize, setStemTextSize] = useState<'text-base' | 'text-lg' | 'text-xl'>(
    'text-lg'
  );

  // =========================================================================
  // CALCULATOR LOGIC (Simplified from Message 2)
  // =========================================================================
  const handleCalculatorButtonClick = (label: string) => {
    if (isSessionPaused || displayValue === 'Error') {
      if (label === 'AC') {
        setDisplayValue('0'); setFirstOperand(null); setOperator(null); setWaitingForSecondOperand(false);
      }
      return;
    }
    if (!isNaN(Number(label))) {
      if (waitingForSecondOperand) { setDisplayValue(label); setWaitingForSecondOperand(false); } 
      else { setDisplayValue(prev => (prev === '0' ? label : prev + label)); }
    } else if (label === '.') {
      if (waitingForSecondOperand) { setDisplayValue('0.'); setWaitingForSecondOperand(false); } 
      else if (!displayValue.includes('.')) { setDisplayValue(prev => prev + '.'); }
    } else if (label === 'AC') {
      setDisplayValue('0'); setFirstOperand(null); setOperator(null); setWaitingForSecondOperand(false);
    } else if (label === '=') {
      if (firstOperand !== null && operator) {
        const result = calculate(firstOperand, parseFloat(displayValue), operator);
        setDisplayValue(formatNumber(result as number)); setFirstOperand(null); setOperator(null); setWaitingForSecondOperand(true);
      }
    } else if (['+', '-', '×', '÷'].includes(label)) {
      const inputValue = parseFloat(displayValue);
      if (firstOperand === null || waitingForSecondOperand) { setFirstOperand(inputValue); setOperator(label); setWaitingForSecondOperand(true); } 
      else if (operator) {
        const result = calculate(firstOperand, inputValue, operator);
        setDisplayValue(formatNumber(result as number)); setFirstOperand(result as number); setOperator(label); setWaitingForSecondOperand(true);
      }
    }
  };
  const calculatorButtons = ['AC', '+/-', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', '='];
  // =========================================================================


  // =========================================================================
  // STEM RENDERER & DEEP DIVE LOGIC
  // =========================================================================
  const getStemSegments = (stem: string) => {
    // Simple mock segmentation for demo purposes
    const segments = stem.split(/[\.!?]\s{2,}/).filter((s) => s.trim() !== '');
    return segments.map((text, index) => ({
      text: text.trim() + (index < segments.length - 1 ? '.' : ''), // Re-add period for display
      explanation: `[Deep Dive]: This segment highlights the core clinical finding or lab data point. (Segment ${index + 1})`,
    }));
  };
  const stemSegments = getStemSegments(currentQuestion.questionText);

  // --- Highlighting Logic (Corrected from previous steps) ---
  const handleTextSelection = useCallback(() => {
    if (isSessionPaused || isExplaining || state.showAnswer) return;

    const selection = window.getSelection();
    if (!selection || selection.toString().length === 0) return;

    const range = selection.getRangeAt(0);
    const container = document.getElementById('question-stem-container');
    
    if (!container || !container.contains(range.commonAncestorContainer)) return;

    // Calculate absolute character offsets within the container
    const preSelectionRange = range.cloneRange();
    preSelectionRange.selectNodeContents(container);
    preSelectionRange.setEnd(range.startContainer, range.startOffset);
    const start = preSelectionRange.toString().length;
    const end = start + selection.toString().length;

    if (end - start < 3) return; // Ignore single clicks/short selections
    
    selection.removeAllRanges(); 

    setQuestionStates((prevStates) => {
      // Ensure all necessary properties are initialized if this is the first interaction 
      const currentState = prevStates[currentQuestion.id] || {
        selected: null,
        ruledOut: [],
        showAnswer: false,
        isMarked: false,
        notes: '',
        highlightedRanges: [],
      };
      let newRanges = [...currentState.highlightedRanges];
      const newRange = { start, end };

      // Toggle logic
      const exactMatchIndex = newRanges.findIndex(
        r => r.start === newRange.start && r.end === newRange.end
      );

      if (exactMatchIndex > -1) {
        newRanges.splice(exactMatchIndex, 1); // Remove exact match
      } else {
        newRanges.push(newRange);
        newRanges.sort((a, b) => a.start - b.start); 
      }

      return {
        ...prevStates,
        [currentQuestion.id]: {
          ...currentState,
          highlightedRanges: newRanges,
        },
      };
    });
  }, [isSessionPaused, isExplaining, state.showAnswer, currentQuestion.id, setQuestionStates]);
  
  useEffect(() => {
    window.addEventListener('mouseup', handleTextSelection);
    return () => window.removeEventListener('mouseup', handleTextSelection);
  }, [handleTextSelection]);


  // Component to render interactive text segments and apply highlight ranges
  const StemRenderer = ({
    segments,
    highlightedRanges,
  }: {
    segments: { text: string; explanation: string }[];
    highlightedRanges: { start: number; end: number }[];
  }) => {
    const isEnabled = isExplaining;
    const isDisabled = isSessionPaused;
    const highlightClass = 'bg-amber-300 rounded-sm'; 
    const finalChunks: React.ReactNode[] = []; 
    let currentGlobalOffset = 0; 

    segments.forEach((segment, segmentIndex) => {
      const segmentText = segment.text;
      const segmentLength = segmentText.length;
      const segmentEndOffset = currentGlobalOffset + segmentLength;
      const key = `segment-${segmentIndex}`;
      const isHovered = isEnabled && hoveredSegmentKey === key;
      const displayExplanation = segment.explanation;

      const segmentParts: React.ReactNode[] = [];
      let lastRenderedOffset = 0; 

      const overlappingRanges = highlightedRanges.filter(
        range => range.start < segmentEndOffset && range.end > currentGlobalOffset
      );
      
      const sortedRanges = overlappingRanges.sort((a, b) => a.start - b.start);

      sortedRanges.forEach((range, index) => {
        const highlightStart = Math.max(range.start, currentGlobalOffset);
        const highlightEnd = Math.min(range.end, segmentEndOffset);
        
        const segmentHighlightStart = highlightStart - currentGlobalOffset;
        const segmentHighlightEnd = highlightEnd - currentGlobalOffset;

        if (segmentHighlightStart > lastRenderedOffset) {
          segmentParts.push(
            <span key={`${key}-n-${index}`}>
              {segmentText.substring(lastRenderedOffset, segmentHighlightStart)}
            </span>
          );
        }

        if (segmentHighlightStart < segmentHighlightEnd) {
          segmentParts.push(
            <span key={`${key}-h-${index}`} className={highlightClass} data-segment-key={key}>
              {segmentText.substring(segmentHighlightStart, segmentHighlightEnd)}
            </span>
          );
          lastRenderedOffset = segmentHighlightEnd;
        }
      });
      
      if (lastRenderedOffset < segmentLength) {
        segmentParts.push(
          <span key={`${key}-n-end`}>
            {segmentText.substring(lastRenderedOffset)}
          </span>
        );
      }

      // Render Interactive Wrapper (Deep Dive Mode) or Flat Fragment (Highlighting Mode)
      if (isEnabled) {
        finalChunks.push(
          <span
            key={key}
            className={`relative inline-block leading-normal transition-all duration-100 whitespace-pre-wrap ${
              isDisabled ? 'cursor-default' : `cursor-pointer ${isHovered ? 'bg-indigo-100 text-indigo-900 font-semibold rounded px-0.5' : 'hover:bg-indigo-50/70'}`
            }`}
            onMouseEnter={() => !isDisabled && setHoveredSegmentKey(key)}
            onMouseLeave={() => !isDisabled && setHoveredSegmentKey(null)}
          >
            {segmentParts} 
            {isHovered && (
              <div
                className={`absolute left-0 top-full mt-2 w-96 p-3 bg-indigo-700 text-white rounded-lg shadow-2xl z-50 text-sm whitespace-normal`}
              >
                <strong className="block mb-1 text-amber-300">
                  Deep Dive Analysis:
                </strong>
                {displayExplanation}
              </div>
            )}
          </span>
        );
      } else {
        // Flat structure for reliable highlighting offset calculation
        finalChunks.push(<span key={key}>{segmentParts}</span>);
      }

      currentGlobalOffset = segmentEndOffset;
    });

    return (
      <p
        id="question-stem-container" 
        className={`${stemTextSize} text-gray-800 mb-4 font-medium leading-normal whitespace-pre-wrap select-text`}
      >
        {finalChunks}
      </p>
    );
  };
  // =========================================================================


  // =========================================================================
  // TIMER & ACTIVITY LOGIC
  // =========================================================================
  useEffect(() => {
    if (!isSessionPaused && !showSummary && !state.showAnswer) {
      const timerId = setInterval(() => {
        setTimeElapsed((prevTime) => prevTime + 1);
      }, 1000);
      return () => clearInterval(timerId);
    }
  }, [isSessionPaused, showSummary, state.showAnswer]);

  const handleUserActivity = useCallback(() => {
    if (!isSessionPaused || isExitModalOpen) {
      setLastActivity(Date.now());
    }
  }, [isSessionPaused, isExitModalOpen]);
  
  useEffect(() => {
    window.addEventListener('mousemove', handleUserActivity);
    window.addEventListener('keydown', handleUserActivity);
    window.addEventListener('click', handleUserActivity);
    return () => {
      window.removeEventListener('mousemove', handleUserActivity);
      window.removeEventListener('keydown', handleUserActivity);
      window.removeEventListener('click', handleUserActivity);
    };
  }, [handleUserActivity]);

  useEffect(() => {
    const checkInactivity = () => {
      const INACTIVITY_THRESHOLD = 4 * 60 * 1000;
      if (!isSessionPaused && !showSummary && !isExitModalOpen && (Date.now() - lastActivity > INACTIVITY_THRESHOLD)) {
        setIsSessionPaused(true);
      }
    };
    const inactivityInterval = setInterval(checkInactivity, 15000);
    return () => clearInterval(inactivityInterval);
  }, [isSessionPaused, lastActivity, showSummary, isExitModalOpen]);

  const formatTime = (elapsedSeconds: number) => {
    const minutes = Math.floor(elapsedSeconds / 60);
    const seconds = elapsedSeconds % 60;
    const pad = (num: number) => num.toString().padStart(2, '0');
    return `${pad(minutes)}:${pad(seconds)}`;
  };
  // =========================================================================


  // =========================================================================
  // INTERACTION HANDLERS
  // =========================================================================
  const handleOptionChange = (option: string) => {
    if (state.showAnswer || isSessionPaused) return;
    setQuestionStates((prevStates) => {
      const currentState = prevStates[currentQuestion.id];
      const newSelected = currentState.selected === option ? null : option;
      const newRuledOut = currentState.ruledOut.filter((o) => o !== option); // Remove from ruled out if selected
      return {
        ...prevStates,
        [currentQuestion.id]: {
          ...currentState,
          selected: newSelected,
          ruledOut: newRuledOut,
          showAnswer: false,
        },
      };
    });
  };

  const handleRuleOutClick = (option: string) => {
    if (state.showAnswer || isSessionPaused) return;
    setQuestionStates((prevStates) => {
      const currentState = prevStates[currentQuestion.id];
      let newRuledOut = [...currentState.ruledOut];
      let newSelected = currentState.selected;
      if (newRuledOut.includes(option)) {
        newRuledOut = newRuledOut.filter((o) => o !== option);
      } else {
        newRuledOut.push(option);
        if (newSelected === option) {
          newSelected = null;
        }
      }
      return {
        ...prevStates,
        [currentQuestion.id]: {
          ...currentState,
          selected: newSelected,
          ruledOut: newRuledOut,
        },
      };
    });
  };

  const handleShowAnswer = () => {
    if (examMode === 'timed') return; // Disable in timed mode
    if (state.showAnswer) {
      // If answer is already shown, toggle deep dive mode
      setIsExplaining((prev) => !prev);
    } else {
      // If answer is not shown, show answer
      setQuestionStates((prevStates) => ({
        ...prevStates,
        [currentQuestion.id]: { ...state, showAnswer: true },
      }));
    }
  };

  const handleNavigation = (newIndex: number) => {
    if (newIndex >= 0 && newIndex < totalQuestions) {
      setCurrentQuestionIndex(newIndex);
      // Reset tools and deep dive on question change
      setIsNotesOpen(false);
      setIsLabValuesOpen(false);
      setIsCalculatorOpen(false);
      setIsExplaining(false);
    } else if (newIndex === totalQuestions) {
      // User clicked Next on the last question, open the exit modal
      handleExitClick();
    }
  };
  
  const handleNext = () => handleNavigation(currentQuestionIndex + 1);
  const handlePrevious = () => handleNavigation(currentQuestionIndex - 1);

  const handleMarkToggle = () => {
    setQuestionStates((prevStates) => ({
      ...prevStates,
      [currentQuestion.id]: { ...state, isMarked: !state.isMarked },
    }));
  };

  const handleNoteChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newNote = e.target.value;
    setQuestionStates((prevStates) => ({
      ...prevStates,
      [currentQuestion.id]: { ...state, notes: newNote },
    }));
  };

  const handleExitClick = () => {
    setIsExitModalOpen(true);
    setIsSessionPaused(true);
  };

  const handleRemainInBlock = () => {
    setIsExitModalOpen(false);
    setIsSessionPaused(false);
  };

  const handleConfirmEndBlock = () => {
    // In a real app: POST final results to backend, then redirect
    router.push(`/student/review/${sessionId}`); 
    // For demo:
    setShowSummary(true); 
  };
  
  // Helper for Exit Modal
  const hasUnansweredOrUnmarked = () => {
    let unanswered = 0;
    let marked = 0;
    sessionQuestions.forEach((q) => {
      const qState = questionStates[q.id];
      if (!qState || qState.selected === null) {
        unanswered++;
      }
      if (qState && qState.isMarked) {
        marked++;
      }
    });
    return { unanswered, marked };
  };

  // --- UI Colors & Constants ---
  const PRIMARY_BAR_COLOR = 'bg-[#183a66]'; // Dark Blue
  const ACCENT_COLOR = 'bg-amber-700 hover:bg-amber-600';
  const LOGO_COLOR = 'text-[#ffffff]';
  const TOOL_HEADER_BG = 'bg-[#4b6a9e]'; // Medium Blue
  const NOTES_BG = 'bg-amber-50';
  const NOTES_HEADER_BG = 'bg-amber-200';


  // --- Helper Components for the UI ---

  // Component for Lab Values (Mock data)
  const LabValuesPanel = () => (
    <div className={`p-4 h-full overflow-y-auto ${TOOL_HEADER_BG} text-white`}>
      <h3 className="text-lg font-bold mb-3 border-b border-gray-300 pb-2">
        Clinical Lab Values 🧪
      </h3>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left font-semibold border-b border-gray-400">
            <th className="py-1">Test</th>
            <th className="py-1">Normal Range</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-gray-600"><td className="py-1">Na+</td><td>135-145 mEq/L</td></tr>
          <tr className="border-b border-gray-600"><td className="py-1">K+</td><td>3.5-5.0 mEq/L</td></tr>
          <tr className="border-b border-gray-600"><td className="py-1">Glucose (Fasting)</td><td>70-100 mg/dL</td></tr>
          <tr className="border-b border-gray-600"><td className="py-1">Creatinine</td><td>0.6-1.2 mg/dL</td></tr>
          <tr className="border-b border-gray-600"><td className="py-1">WBC</td><td>4,500-11,000 /μL</td></tr>
          <tr className="border-b border-gray-600"><td className="py-1">Platelets</td><td>150,000-450,000 /μL</td></tr>
          <tr className="border-b border-gray-600"><td className="py-1">T4 (Free)</td><td>0.8-1.8 ng/dL</td></tr>
        </tbody>
      </table>
      <p className="mt-4 text-xs italic opacity-80">
        *Reference values vary by lab. Use for context only.
      </p>
    </div>
  );

  // Component for Calculator
  const CalculatorPanel = () => (
    <div className="p-4 flex flex-col items-center bg-gray-100 border-t border-gray-300">
      <div className="w-64 bg-gray-800 text-white rounded-lg shadow-xl overflow-hidden">
        <div className="text-4xl p-4 text-right overflow-x-auto whitespace-nowrap">
          {displayValue}
        </div>
        <div className="grid grid-cols-4 gap-1 p-2">
          {calculatorButtons.map((label) => (
            <button
              key={label}
              onClick={() => handleCalculatorButtonClick(label)}
              className={`text-2xl h-14 rounded-full transition-colors 
                ${['+', '-', '×', '÷', '='].includes(label) ? 'bg-amber-600 hover:bg-amber-700 text-white' : ''}
                ${['AC', '+/-', '%'].includes(label) ? 'bg-gray-300 hover:bg-gray-400 text-gray-800' : ''}
                ${!['+', '-', '×', '÷', '=', 'AC', '+/-', '%'].includes(label) ? 'bg-gray-600 hover:bg-gray-700 text-white' : ''}
                ${label === '0' ? 'col-span-2' : ''}
              `}
              style={label === '0' ? { gridColumn: 'span 2' } : {}}
              disabled={isSessionPaused}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
  
  // Component for Question Navigation Grid
  const NavigationGrid = () => (
    <div className="p-4">
      <h3 className="text-lg font-bold text-gray-900 mb-3">Questions ({totalQuestions})</h3>
      <div className="grid grid-cols-5 gap-3">
        {sessionQuestions.map((q, index) => {
          const qState = questionStates[q.id];
          const isCurrent = index === currentQuestionIndex;
          const isMarked = qState?.isMarked;
          const isAnswered = qState?.selected !== null;
          
          let bgColor = 'bg-gray-100';
          let textColor = 'text-gray-700';
          
          if (isCurrent) {
            bgColor = 'bg-amber-800';
            textColor = 'text-white font-bold shadow-lg';
          } else if (isAnswered) {
            bgColor = 'bg-green-100 hover:bg-green-200';
            textColor = 'text-green-800';
          } else if (isMarked) {
            bgColor = 'bg-yellow-100 hover:bg-yellow-200';
            textColor = 'text-yellow-800';
          }

          return (
            <button
              key={q.id}
              onClick={() => handleNavigation(index)}
              className={`p-2 w-full h-10 flex items-center justify-center rounded-lg border transition-colors relative ${bgColor} ${textColor}`}
              disabled={isSessionPaused}
            >
              {index + 1}
              {isMarked && !isCurrent && (
                <span className="absolute top-0 right-0 h-2 w-2 bg-yellow-600 rounded-full transform translate-x-1 -translate-y-1"></span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );

  // --- Render logic for special states ---

  if (showSummary) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-10 rounded-xl shadow-2xl text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Session Complete! 🎉</h1>
          <p className="text-xl text-gray-600 mb-6">You answered {totalQuestions} questions in {formatTime(timeElapsed)}.</p>
          <button
            onClick={() => router.push(`/student/review/${sessionId}`)}
            className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
          >
            Review Your Session
          </button>
          <button
            onClick={() => router.push('/student/dashboard')}
            className="px-8 py-3 ml-4 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-100"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // --- Main Interface Render ---
  return (
    <div className="flex flex-col min-h-screen">
      
      {/* 1. TOP CONTROL BAR */}
      <header className={`flex-shrink-0 ${PRIMARY_BAR_COLOR} text-white shadow-lg`}>
        <div className="flex justify-between items-center h-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Left: Logo & Question Counter */}
          <div className="flex items-center space-x-6">
            <Link href="/student/dashboard" className={`text-2xl font-extrabold ${LOGO_COLOR}`}>
              ZESAB
            </Link>
            <div className="text-lg font-medium">
              Q {currentItem} of {totalQuestions}
              {state.isMarked && (
                <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-500 text-gray-900">
                  Marked
                </span>
              )}
            </div>
          </div>
          
          {/* Center: Timer & Tools */}
          <div className="flex items-center space-x-4">
            <div className="flex space-x-2 text-sm">
              <button onClick={() => setStemTextSize('text-base')} className={`h-8 w-8 text-sm border rounded-md ${stemTextSize === 'text-base' ? 'bg-white text-gray-800' : 'bg-transparent text-white'}`}>A</button>
              <button onClick={() => setStemTextSize('text-lg')} className={`h-8 w-8 text-lg border rounded-md ${stemTextSize === 'text-lg' ? 'bg-white text-gray-800' : 'bg-transparent text-white'}`}>A</button>
              <button onClick={() => setStemTextSize('text-xl')} className={`h-8 w-8 text-xl border rounded-md ${stemTextSize === 'text-xl' ? 'bg-white text-gray-800' : 'bg-transparent text-white'}`}>A</button>
            </div>
            
            <span className="text-3xl font-mono tracking-wider">
              {formatTime(timeElapsed)}
            </span>
            
            <button
              onClick={handlePauseToggle}
              className="p-2 rounded-full bg-gray-700 hover:bg-gray-600 transition-colors"
            >
              {isSessionPaused ? (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path fillRule="evenodd" d="M4.5 5.653c0-1.427 1.529-2.33 2.779-1.643l11.54 6.347c1.295.712 1.295 2.573 0 3.286L7.28 20.99c-1.25.687-2.779-.217-2.779-1.643V5.653z" clipRule="evenodd" /></svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zM12 15a.75.75 0 00-.75.75.75.75 0 001.5 0 .75.75 0 00-.75-.75z" clipRule="evenodd" /></svg>
              )}
            </button>
          </div>
          
          {/* Right: Exit */}
          <button
            onClick={handleExitClick}
            className="px-4 py-2 text-sm rounded-lg border border-white hover:bg-white hover:text-gray-800 transition-colors"
          >
            End Block
          </button>
        </div>
      </header>

      {/* 2. MAIN CONTENT AREA (2/3 width) & SIDEBAR (1/3 width) */}
      <div className="flex flex-1 overflow-hidden">

        {/* 2A. LEFT COLUMN: Question Stem and Options */}
        <div className="flex flex-col flex-grow w-2/3 p-8 overflow-y-auto">
          
          {isSessionPaused && (
            <div className="absolute inset-0 bg-black bg-opacity-70 z-10 flex items-center justify-center">
              <div className="bg-white p-8 rounded-lg shadow-2xl text-center">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Session Paused</h2>
                <p className="text-gray-600 mb-6">Your time has stopped. Click resume to continue.</p>
                <button
                  onClick={handlePauseToggle}
                  className="px-6 py-3 bg-amber-800 text-white rounded-lg font-semibold hover:bg-amber-900"
                >
                  Resume Session
                </button>
              </div>
            </div>
          )}
          
          <div className="flex-1 min-h-0 relative">
            
            {/* Question Stem Renderer */}
            <StemRenderer 
              segments={stemSegments} 
              highlightedRanges={state.highlightedRanges} 
            />
            
            {/* Question Image (Mock) */}
            {currentQuestion.questionImageURL && (
              <div className="my-4 border border-gray-300 rounded-lg overflow-hidden max-w-full">
                <img 
                  src={currentQuestion.questionImageURL} 
                  alt="Clinical Image" 
                  className="w-full h-auto object-contain"
                />
              </div>
            )}
            
            {/* Options */}
            <div className="space-y-2 mb-8">
              {currentQuestion.options.map((option, index) => {
                const isSelected = state.selected === option;
                const isRuledOut = state.ruledOut.includes(option);
                const isCorrect = state.showAnswer && option === currentQuestion.correctAnswer;
                const isIncorrectSelected = state.showAnswer && isSelected && !isCorrect;
                
                let optionClass = 'border-gray-300 hover:border-amber-500 hover:bg-amber-50';
                if (isSelected) optionClass = 'border-amber-800 bg-amber-100 ring-2 ring-amber-500';
                if (isRuledOut) optionClass = 'border-red-400 bg-red-50 line-through opacity-70 hover:opacity-100';
                if (isCorrect) optionClass = 'border-green-600 bg-green-100 font-semibold shadow-md';
                if (isIncorrectSelected) optionClass = 'border-red-600 bg-red-100 font-semibold shadow-md';

                return (
                  <div 
                    key={option} 
                    className={`flex items-center p-3 border-2 rounded-lg transition-all cursor-pointer ${optionClass}`}
                  >
                    <div 
                      className="flex-shrink-0 w-6 mr-3 text-center font-bold text-lg"
                      onClick={() => handleOptionChange(option)}
                    >
                      {String.fromCharCode(65 + index)}.
                    </div>
                    <div 
                      className="flex-1 text-gray-800"
                      onClick={() => handleOptionChange(option)}
                    >
                      {option}
                    </div>
                    
                    {/* Rule Out Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRuleOutClick(option);
                      }}
                      className={`flex-shrink-0 ml-4 p-1 rounded-full text-xs font-semibold w-6 h-6 flex items-center justify-center transition-colors 
                        ${isRuledOut ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-gray-100 text-gray-600 hover:bg-red-100 hover:text-red-700'}
                        ${(state.showAnswer || isSessionPaused) ? 'opacity-50 cursor-default' : ''}
                      `}
                      disabled={state.showAnswer || isSessionPaused}
                      title={isRuledOut ? 'Un-rule out' : 'Rule out'}
                    >
                      {isRuledOut ? 'X' : 'R'}
                    </button>
                  </div>
                );
              })}
            </div>
            
            {/* Answer Explanation / Deep Dive Toggle */}
            {state.showAnswer && (
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h2 className="text-xl font-bold text-gray-900 mb-3 flex justify-between items-center">
                  Explanation
                  {examMode !== 'timed' && ( // Only show deep dive option if not timed
                    <button
                      onClick={handleShowAnswer}
                      className={`px-3 py-1 text-sm rounded-lg font-semibold transition-colors ${
                        isExplaining ? 'bg-indigo-700 text-white' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                      }`}
                      title="Toggle Deep Dive Analysis"
                    >
                      {isExplaining ? 'Exit Deep Dive 🧠' : 'Enter Deep Dive Analysis'}
                    </button>
                  )}
                </h2>
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {currentQuestion.explanation}
                </p>
                {/* Mock Explanation Image/Video */}
                {currentQuestion.videoExplanationURL && (
                  <div className="mt-4 p-3 bg-blue-50 border-l-4 border-blue-500 rounded-md text-sm text-blue-900">
                    <a href={currentQuestion.videoExplanationURL} target="_blank" rel="noopener noreferrer" className="font-semibold hover:underline">
                      Watch Video Explanation →
                    </a>
                  </div>
                )}
              </div>
            )}
            
          </div>

          {/* Bottom Navigation */}
          <footer className="flex-shrink-0 mt-6 pt-4 border-t border-gray-200 flex justify-between items-center">
            <button
              onClick={handlePrevious}
              disabled={currentQuestionIndex === 0 || isSessionPaused}
              className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-100 disabled:opacity-50"
            >
              ← Previous
            </button>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={handleMarkToggle}
                className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                  state.isMarked ? 'bg-yellow-500 text-gray-900 hover:bg-yellow-600' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                }`}
                disabled={isSessionPaused}
              >
                {state.isMarked ? 'Unmark' : 'Mark for Review'}
              </button>
              
              {examMode !== 'timed' && (
                <button
                  onClick={handleShowAnswer}
                  className={`px-6 py-3 rounded-lg font-semibold transition-colors ${ACCENT_COLOR} disabled:opacity-50`}
                  disabled={isSessionPaused}
                >
                  {state.showAnswer ? 'Deep Dive / Hide' : 'Show Answer'}
                </button>
              )}
            </div>

            <button
              onClick={handleNext}
              disabled={isSessionPaused}
              className="px-6 py-3 bg-amber-800 text-white rounded-lg font-semibold hover:bg-amber-900 disabled:opacity-50"
            >
              {currentItem === totalQuestions ? 'End Block' : 'Next Question →'}
            </button>
          </footer>
        </div>

        {/* 2B. RIGHT COLUMN: Tools and Navigation */}
        <div className="flex-shrink-0 w-1/3 border-l border-gray-200 bg-white flex flex-col">
          
          {/* Tool Toggles */}
          <div className="flex justify-around p-4 border-b border-gray-200">
            <button 
              onClick={() => { setIsNotesOpen(true); setIsLabValuesOpen(false); setIsCalculatorOpen(false); }}
              className={`flex-1 p-2 rounded-lg text-sm font-semibold transition-colors ${isNotesOpen ? 'bg-amber-800 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              disabled={isSessionPaused}
            >
              📝 Notes
            </button>
            <button 
              onClick={() => { setIsLabValuesOpen(true); setIsNotesOpen(false); setIsCalculatorOpen(false); }}
              className={`flex-1 p-2 ml-2 rounded-lg text-sm font-semibold transition-colors ${isLabValuesOpen ? 'bg-amber-800 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              disabled={isSessionPaused}
            >
              🧪 Lab Values
            </button>
            <button 
              onClick={() => { setIsCalculatorOpen(true); setIsNotesOpen(false); setIsLabValuesOpen(false); }}
              className={`flex-1 p-2 ml-2 rounded-lg text-sm font-semibold transition-colors ${isCalculatorOpen ? 'bg-amber-800 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              disabled={isSessionPaused}
            >
              🔢 Calc
            </button>
          </div>
          
          {/* Tool Content Area */}
          <div className="flex-1 overflow-y-auto">
            {isNotesOpen && (
              <div className="p-4 h-full flex flex-col">
                <h3 className="text-lg font-bold text-gray-900 mb-3">My Notes</h3>
                <textarea
                  value={state.notes}
                  onChange={handleNoteChange}
                  placeholder="Type your notes here. They will be saved with this question."
                  className={`flex-1 w-full p-3 border rounded-lg resize-none ${NOTES_BG} ${NOTES_HEADER_BG} text-gray-800 focus:ring-amber-500 focus:border-amber-500`}
                  disabled={isSessionPaused}
                />
              </div>
            )}
            {isLabValuesOpen && <LabValuesPanel />}
            {isCalculatorOpen && <CalculatorPanel />}
            
            {/* Default: Navigation Grid */}
            {!isNotesOpen && !isLabValuesOpen && !isCalculatorOpen && (
              <NavigationGrid />
            )}
          </div>
        </div>
      </div>

      {/* 3. EXIT CONFIRMATION MODAL */}
      {isExitModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Confirm End Block</h2>
            <div className="bg-red-50 p-4 rounded-lg mb-6 border border-red-200">
              <p className="text-lg font-semibold text-red-800 mb-2">
                {hasUnansweredOrUnmarked().unanswered} Unanswered Questions
              </p>
              <p className="text-sm text-red-700">
                You have {hasUnansweredOrUnmarked().unanswered} questions left. Are you sure you want to end the session and proceed to review?
              </p>
            </div>
            
            <div className="flex justify-center space-x-4">
              <button
                onClick={handleRemainInBlock}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-100"
              >
                Stay in Block
              </button>
              <button
                onClick={handleConfirmEndBlock}
                className="px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700"
              >
                End Block & Review
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}