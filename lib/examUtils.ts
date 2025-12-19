// lib/examUtils.ts

import type { Question } from './supabase';

/**
 * Shuffle an array (Fisher-Yates algorithm)
 */
export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Convert Question from DB format to Demo format
 */
export function convertQuestionFormat(dbQuestion: Question, index: number) {
  const options = [
    dbQuestion.option_a,
    dbQuestion.option_b,
    dbQuestion.option_c,
    dbQuestion.option_d,
  ];
  
  if (dbQuestion.option_e) {
    options.push(dbQuestion.option_e);
  }

  return {
    id: index + 1,
    block: Math.floor(index / 40) + 1,
    stem: dbQuestion.question_text,
    options,
    answer: dbQuestion.correct_answer,
    explanation: dbQuestion.explanation,
    imagePath: dbQuestion.question_image_url,
    videoUrl: dbQuestion.video_explanation_url,
    dbId: dbQuestion.id, // Keep reference to DB ID
    subjectId: dbQuestion.subject_id,
  };
}

/**
 * Format time in MM:SS or HH:MM:SS
 */
export function formatTime(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (num: number) => num.toString().padStart(2, '0');
  
  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
}

/**
 * Calculate accuracy percentage
 */
export function calculateAccuracy(correct: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((correct / total) * 100);
}

/**
 * Get block number from question index
 */
export function getBlockNumber(questionIndex: number, questionsPerBlock: number = 40): number {
  return Math.floor(questionIndex / questionsPerBlock) + 1;
}

/**
 * Storage key generators for session state
 */
export const storageKeys = {
  sessionState: (courseId: string, sessionId: string) => 
    `exam_session_${courseId}_${sessionId}`,
  questionStates: (courseId: string, sessionId: string) => 
    `question_states_${courseId}_${sessionId}`,
  timeRemaining: (courseId: string, sessionId: string) => 
    `time_remaining_${courseId}_${sessionId}`,
};

/**
 * Generate unique session ID
 */
export function generateSessionId(): string {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}