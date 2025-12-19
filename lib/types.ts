// lib/types.ts

// ============================================
// USER & AUTHENTICATION
// ============================================

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  role: 'student' | 'admin';
  primary_product?: 'usmle' | 'kmu';
  subscription_status: 'trial' | 'active' | 'expired';
  enrolled_courses: string[];
  created_at: string;
  updated_at: string;
}

// ============================================
// COURSES & STRUCTURE
// ============================================

export interface Course {
  id: string;
  slug: string;
  title: string;
  description?: string;
  product_type: 'usmle' | 'kmu';
  total_questions: number;
  price_monthly: number;
  price_annual: number;
  is_active: boolean;
  icon?: string;
  created_at: string;
  updated_at: string;
}

export interface Subject {
  id: string;
  course_id: string;
  name: string;
  slug: string;
  description?: string;
  question_count: number;
  icon?: string;
  display_order: number;
  created_at: string;
}

export interface System {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  display_order: number;
  created_at: string;
}

export interface Topic {
  id: string;
  subject_id: string;
  system_id?: string;
  name: string;
  slug: string;
  description?: string;
  question_count: number;
  display_order: number;
  created_at: string;
  updated_at: string;
}

// ============================================
// QUESTIONS
// ============================================

export interface Question {
  id: string;
  course_id: string;
  subject_id?: string;
  topic_id?: string;
  question_text: string;
  question_image_url?: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  option_e?: string;
  correct_answer: string;
  explanation: string;
  explanation_image_url?: string;
  video_explanation_url?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  tags?: string[];
  created_at: string;
  updated_at: string;
}

export interface QuestionSystem {
  id: string;
  question_id: string;
  system_id: string;
  created_at: string;
}

// ============================================
// EXAM SESSIONS
// ============================================

export interface ExamSession {
  id: string;
  user_id: string;
  course_id: string;
  mode: 'tutor' | 'timed' | 'test';
  question_count: number;
  time_limit_minutes?: number;
  status: 'active' | 'paused' | 'completed';
  started_at: string;
  completed_at?: string;
  created_at: string;
}

export interface ExamSessionQuestion {
  id: string;
  session_id: string;
  question_id: string;
  question_order: number;
  created_at: string;
}

// ============================================
// USER ACTIVITY
// ============================================

export interface UserAnswer {
  id: string;
  user_id: string;
  session_id?: string;
  question_id: string;
  selected_answer: string;
  is_correct: boolean;
  time_spent_seconds: number;
  mode: 'tutor' | 'timed' | 'test';
  answered_at: string;
}

export interface UserProgress {
  id: string;
  user_id: string;
  course_id: string;
  subject_id?: string;
  questions_attempted: number;
  questions_correct: number;
  accuracy_percentage: number;
  total_study_time_minutes: number;
  last_studied_at?: string;
  created_at: string;
  updated_at: string;
}

// ============================================
// PURCHASES
// ============================================

export interface Purchase {
  id: string;
  user_id: string;
  course_id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  stripe_payment_id?: string;
  stripe_session_id?: string;
  purchased_at: string;
}

// ============================================
// BOOKMARKS & NOTES
// ============================================

export interface UserBookmark {
  id: string;
  user_id: string;
  question_id: string;
  bookmark_type: 'review' | 'important' | 'difficult' | 'quick_review';
  notes?: string;
  created_at: string;
}

export interface UserNote {
  id: string;
  user_id: string;
  question_id: string;
  note_text: string;
  is_private: boolean;
  tags?: string[];
  created_at: string;
  updated_at: string;
}

// ============================================
// UI STATE TYPES (Frontend)
// ============================================

export interface FormattedQuestion {
  id: number;
  dbId: string;
  block: number;
  stem: string;
  options: string[];
  answer: string;
  explanation: string;
  imagePath?: string;
  videoUrl?: string;
  subjectId?: string;
  difficulty: string;
  tags?: string[];
}

export interface QuestionState {
  selected: string | null;
  ruledOut: string[];
  showAnswer: boolean;
  isMarked: boolean;
  notes: string;
  timeSpent?: number;
}

export interface SessionSummary {
  totalItems: number;
  answeredCount: number;
  unansweredCount: number;
  correctCount: number;
  percentageCorrect: string;
  timeSpent: number;
  courseId: string;
  sessionId: string;
}

export type FontSize = 'small' | 'medium' | 'large';
export type ExamMode = 'tutor' | 'timed' | 'test';

// ============================================
// COMPONENT PROPS
// ============================================

export interface PracticePageProps {
  courseId: string;
  subjectId?: string;
  mode?: ExamMode;
  questionCount?: number;
}

export interface QuestionDisplayProps {
  question: FormattedQuestion;
  state: QuestionState;
  fontSize: FontSize;
  onOptionSelect: (option: string) => void;
  onRuleOut: (option: string) => void;
  onShowAnswer: () => void;
  disabled: boolean;
}

export interface NavigationProps {
  currentIndex: number;
  totalQuestions: number;
  onNext: () => void;
  onPrevious: () => void;
  onJumpTo: (index: number) => void;
  questionStates: Record<number, QuestionState>;
  disabled: boolean;
}

// ============================================
// LEGACY TYPES (for backward compatibility)
// ============================================

export interface Student {
  id: string;
  email: string;
  name: string;
  primaryProduct: 'usmle' | 'kmu';
  enrolledCourses: string[];
  subscriptionStatus: 'trial' | 'active' | 'expired';
  progress: Record<string, CourseProgress>;
}

export interface Admin {
  id: string;
  email: string;
  name: string;
  role: 'admin';
}

export interface User extends Student {
  role: 'student' | 'admin';
}

export interface CourseProgress {
  attempted: number;
  correct: number;
  accuracy: number;
  remaining: number;
}

export type SubscriptionStatus = 'trial' | 'active' | 'expired';

// ============================================
// EXAM QUESTION (Legacy format for demo)
// ============================================

export interface ExamQuestion {
  id: number;
  block: number;
  course: string;
  topic: string;
  stem: string;
  options: string[];
  answer: string;
  explanation: string;
  imagePath?: string;
  videoUrl?: string;
}