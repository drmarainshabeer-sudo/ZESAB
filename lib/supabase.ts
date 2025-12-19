// lib/supabase.ts
import { createClient } from '@supabase/supabase-js';
import type { 
  Question, 
  Course, 
  Subject, 
  UserProgress, 
  UserAnswer,
  Profile,
  Purchase,
  UserBookmark,
  UserNote,
  ExamSession,
  System,
  Topic
} from './types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Create Supabase client with StackBlitz-compatible settings
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    storage: typeof window !== 'undefined' ? window.localStorage : undefined
  }
});

// ============================================
// AUTHENTICATION
// ============================================

export async function signUp(
  email: string, 
  password: string, 
  fullName: string, 
  primaryProduct: 'usmle' | 'kmu',
  interestedCourses: string[] = []
) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        primary_product: primaryProduct,
        interested_courses: interestedCourses
      }
    }
  });

  if (error) throw error;

  // Create profile manually (StackBlitz-safe)
  if (data.user) {
    // Wait a moment for auth to settle
    await new Promise(resolve => setTimeout(resolve, 500));
    
    try {
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
          id: data.user.id,
          email: data.user.email!,
          full_name: fullName,
          role: 'student',
          primary_product: primaryProduct,
          subscription_status: 'trial',
          enrolled_courses: []
        }, {
          onConflict: 'id'
        });
      
      if (profileError) {
        console.error('Profile creation error:', profileError);
      }
    } catch (err) {
      console.error('Exception creating profile:', err);
    }
  }
  
  return data;
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getCurrentUser() {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) throw error;
  return user;
}

export async function getSession() {
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error) throw error;
  return session;
}

export async function getProfile(userId: string): Promise<Profile | null> {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .limit(1);

    if (error) {
      console.error('Supabase error fetching profile:', error);
      return null;
    }

    if (!data || data.length === 0) {
      console.log('No profile found for user:', userId);
      return null;
    }

    return data[0] as Profile;
  } catch (err) {
    console.error('Exception fetching profile:', err);
    return null;
  }
}

export async function updateProfile(userId: string, updates: Partial<Profile>) {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select();

  if (error) throw error;
  return data?.[0];
}

// ============================================
// COURSES
// ============================================

export async function getAllCourses(): Promise<Course[]> {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('is_active', true)
    .order('product_type');

  if (error) {
    console.error('Error fetching courses:', error);
    return [];
  }

  return data || [];
}

export async function getCoursesByType(productType: 'usmle' | 'kmu'): Promise<Course[]> {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('product_type', productType)
    .eq('is_active', true)
    .order('title');

  if (error) {
    console.error('Error fetching courses:', error);
    return [];
  }

  return data || [];
}

export async function getCourseById(courseId: string): Promise<Course | null> {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('id', courseId)
    .limit(1);

  if (error) {
    console.error('Error fetching course:', error);
    return null;
  }

  return data?.[0] || null;
}

// ============================================
// SUBJECTS & TOPICS
// ============================================

export async function getSubjectsByCourse(courseId: string): Promise<Subject[]> {
  const { data, error } = await supabase
    .from('subjects')
    .select('*')
    .eq('course_id', courseId)
    .order('display_order');

  if (error) {
    console.error('Error fetching subjects:', error);
    return [];
  }

  return data || [];
}

export async function getAllSystems(): Promise<System[]> {
  const { data, error } = await supabase
    .from('systems')
    .select('*')
    .order('display_order');

  if (error) {
    console.error('Error fetching systems:', error);
    return [];
  }

  return data || [];
}

export async function getTopicsBySubject(subjectId: string): Promise<Topic[]> {
  const { data, error } = await supabase
    .from('topics')
    .select('*')
    .eq('subject_id', subjectId)
    .order('display_order');

  if (error) {
    console.error('Error fetching topics:', error);
    return [];
  }

  return data || [];
}

// ============================================
// QUESTIONS
// ============================================

export async function getQuestionsByCourse(
  courseId: string,
  limit: number = 40
): Promise<Question[]> {
  const { data, error } = await supabase
    .from('questions')
    .select('*')
    .eq('course_id', courseId)
    .limit(limit);

  if (error) {
    console.error('Error fetching questions:', error);
    throw error;
  }

  return data || [];
}

export async function getRandomQuestions(
  courseId: string,
  count: number = 40,
  filters?: {
    subjectIds?: string[];
    difficulty?: string[];
    unusedOnly?: boolean;
    incorrectOnly?: boolean;
    userId?: string;
  }
): Promise<Question[]> {
  let query = supabase
    .from('questions')
    .select('*')
    .eq('course_id', courseId);

  if (filters?.subjectIds && filters.subjectIds.length > 0) {
    query = query.in('subject_id', filters.subjectIds);
  }

  if (filters?.difficulty && filters.difficulty.length > 0) {
    query = query.in('difficulty', filters.difficulty);
  }

  const { data: allQuestions, error } = await query;

  if (error) {
    console.error('Error fetching questions:', error);
    return [];
  }

  let questions = allQuestions || [];

  if (filters?.unusedOnly && filters.userId) {
    const { data: answeredQuestions } = await supabase
      .from('user_answers')
      .select('question_id')
      .eq('user_id', filters.userId);
    
    const answeredIds = new Set(answeredQuestions?.map(a => a.question_id) || []);
    questions = questions.filter(q => !answeredIds.has(q.id));
  }

  if (filters?.incorrectOnly && filters.userId) {
    const { data: incorrectQuestions } = await supabase
      .from('user_answers')
      .select('question_id')
      .eq('user_id', filters.userId)
      .eq('is_correct', false);
    
    const incorrectIds = new Set(incorrectQuestions?.map(a => a.question_id) || []);
    questions = questions.filter(q => incorrectIds.has(q.id));
  }

  const shuffled = questions.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export async function getQuestionById(questionId: string): Promise<Question | null> {
  const { data, error } = await supabase
    .from('questions')
    .select('*')
    .eq('id', questionId)
    .limit(1);

  if (error) {
    console.error('Error fetching question:', error);
    return null;
  }

  return data?.[0] || null;
}

// ============================================
// EXAM SESSIONS
// ============================================

export async function createExamSession(
  userId: string,
  courseId: string,
  mode: 'tutor' | 'timed' | 'test',
  questionCount: number,
  timeLimitMinutes?: number
): Promise<{ sessionId: string; questions: Question[] }> {
  const { data: session, error: sessionError } = await supabase
    .from('exam_sessions')
    .insert({
      user_id: userId,
      course_id: courseId,
      mode,
      question_count: questionCount,
      time_limit_minutes: timeLimitMinutes,
      status: 'active'
    })
    .select();

  if (sessionError) throw sessionError;

  const questions = await getRandomQuestions(courseId, questionCount, { userId });

  const sessionQuestions = questions.map((q, index) => ({
    session_id: session[0].id,
    question_id: q.id,
    question_order: index + 1
  }));

  const { error: linkError } = await supabase
    .from('exam_session_questions')
    .insert(sessionQuestions);

  if (linkError) throw linkError;

  return { sessionId: session[0].id, questions };
}

export async function getExamSession(sessionId: string): Promise<ExamSession | null> {
  const { data, error } = await supabase
    .from('exam_sessions')
    .select('*')
    .eq('id', sessionId)
    .limit(1);

  if (error) {
    console.error('Error fetching exam session:', error);
    return null;
  }

  return data?.[0] || null;
}

export async function getSessionQuestions(sessionId: string): Promise<Question[]> {
  const { data, error } = await supabase
    .from('exam_session_questions')
    .select(`
      question_order,
      questions(*)
    `)
    .eq('session_id', sessionId)
    .order('question_order');

  if (error) {
    console.error('Error fetching session questions:', error);
    return [];
  }

  return data?.map((item: any) => item.questions) || [];
}

export async function updateExamSession(
  sessionId: string, 
  updates: Partial<ExamSession>
) {
  const { data, error } = await supabase
    .from('exam_sessions')
    .update(updates)
    .eq('id', sessionId)
    .select();

  if (error) throw error;
  return data?.[0];
}

// ============================================
// USER ANSWERS
// ============================================

export async function saveUserAnswer(answer: {
  user_id: string;
  session_id: string;
  question_id: string;
  selected_answer: string;
  is_correct: boolean;
  time_spent_seconds: number;
  mode: 'tutor' | 'timed' | 'test';
}) {
  const { data, error } = await supabase
    .from('user_answers')
    .insert(answer)
    .select();

  if (error) throw error;
  return data?.[0];
}

export async function getSessionAnswers(sessionId: string): Promise<UserAnswer[]> {
  const { data, error } = await supabase
    .from('user_answers')
    .select('*')
    .eq('session_id', sessionId);

  if (error) {
    console.error('Error fetching session answers:', error);
    return [];
  }

  return data || [];
}

// ============================================
// USER PROGRESS
// ============================================

export async function getUserProgress(
  userId: string, 
  courseId: string
): Promise<UserProgress | null> {
  const { data, error } = await supabase
    .from('user_progress')
    .select('*')
    .eq('user_id', userId)
    .eq('course_id', courseId)
    .is('subject_id', null)
    .limit(1);

  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching user progress:', error);
    return null;
  }

  return data?.[0] || null;
}

export async function upsertUserProgress(progress: {
  user_id: string;
  course_id: string;
  subject_id?: string;
  questions_attempted: number;
  questions_correct: number;
  accuracy_percentage: number;
  total_study_time_minutes: number;
  last_studied_at: string;
}) {
  const { data, error } = await supabase
    .from('user_progress')
    .upsert(progress, {
      onConflict: 'user_id,course_id,subject_id'
    })
    .select();

  if (error) throw error;
  return data?.[0];
}

export async function getAllUserProgress(userId: string): Promise<UserProgress[]> {
  const { data, error } = await supabase
    .from('user_progress')
    .select('*')
    .eq('user_id', userId);

  if (error) {
    console.error('Error fetching all user progress:', error);
    return [];
  }

  return data || [];
}

// ============================================
// PURCHASES
// ============================================

export async function createPurchase(purchase: {
  user_id: string;
  course_id: string;
  amount: number;
  currency: string;
  status: string;
  payment_method?: string;
  transaction_id?: string;
}) {
  const { data, error } = await supabase
    .from('purchases')
    .insert(purchase)
    .select();

  if (error) throw error;
  return data?.[0];
}

export async function getUserPurchases(userId: string): Promise<Purchase[]> {
  const { data, error } = await supabase
    .from('purchases')
    .select('*')
    .eq('user_id', userId)
    .order('purchased_at', { ascending: false });

  if (error) {
    console.error('Error fetching purchases:', error);
    return [];
  }

  return data || [];
}

export async function checkCourseAccess(
  userId: string, 
  courseId: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from('purchases')
    .select('id')
    .eq('user_id', userId)
    .eq('course_id', courseId)
    .eq('status', 'completed')
    .limit(1);

  return !error && !!data && data.length > 0;
}

// ============================================
// BOOKMARKS & NOTES
// ============================================

export async function addBookmark(
  userId: string, 
  questionId: string, 
  bookmarkType: string = 'review'
) {
  const { data, error } = await supabase
    .from('user_bookmarks')
    .upsert({
      user_id: userId,
      question_id: questionId,
      bookmark_type: bookmarkType
    })
    .select();

  if (error) throw error;
  return data?.[0];
}

export async function removeBookmark(userId: string, questionId: string) {
  const { error } = await supabase
    .from('user_bookmarks')
    .delete()
    .eq('user_id', userId)
    .eq('question_id', questionId);

  if (error) throw error;
}

export async function saveNote(
  userId: string, 
  questionId: string, 
  noteText: string
) {
  const { data, error } = await supabase
    .from('user_notes')
    .insert({
      user_id: userId,
      question_id: questionId,
      note_text: noteText
    })
    .select();

  if (error) throw error;
  return data?.[0];
}

export async function getUserNotes(
  userId: string, 
  questionId?: string
): Promise<UserNote[]> {
  let query = supabase
    .from('user_notes')
    .select('*')
    .eq('user_id', userId);

  if (questionId) {
    query = query.eq('question_id', questionId);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching notes:', error);
    return [];
  }

  return data || [];
}

// ============================================
// LAB VALUES (NEW)
// ============================================

export interface LabValue {
  id: string;
  category: string;
  test_name: string;
  normal_range: string;
  unit?: string;
  notes?: string;
  order_index: number;
}

export interface GroupedLabValues {
  category: string;
  values: Array<{
    name: string;
    normal: string;
  }>;
}

export async function getLabValues(): Promise<GroupedLabValues[]> {
  const { data, error } = await supabase
    .from('lab_values')
    .select('*')
    .order('order_index');
  
  if (error) {
    console.error('Error fetching lab values:', error);
    return [];
  }
  
  // Group by category
  const grouped = (data || []).reduce((acc, item) => {
    const existing = acc.find(g => g.category === item.category);
    if (existing) {
      existing.values.push({
        name: item.test_name,
        normal: item.normal_range,
      });
    } else {
      acc.push({
        category: item.category,
        values: [{
          name: item.test_name,
          normal: item.normal_range,
        }],
      });
    }
    return acc;
  }, [] as GroupedLabValues[]);
  
  return grouped;
}