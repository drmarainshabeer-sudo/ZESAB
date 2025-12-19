'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useProtectedRoute } from '@/lib/use-protected-route';
import { getAllCourses, getAllUserProgress } from '@/lib/supabase';
import type { Course, UserProgress } from '@/lib/types';

// Helper Components for Sidebar
const NavLink = ({ href, icon, label, isActive }: { href: string, icon: string, label: string, isActive?: boolean }) => (
  <Link href={href}>
    <div className={`flex items-center px-4 py-3 rounded-lg transition-colors ${
      isActive ? 'bg-amber-700 text-white shadow-inner' : 'text-amber-100 hover:bg-amber-700'
    }`}>
      <span className="w-5 h-5 mr-3 text-lg flex items-center justify-center">{icon}</span>
      <span className="font-medium">{label}</span>
    </div>
  </Link>
);

interface DetailedCourseProgress extends Course {
  questions_attempted: number;
  questions_correct: number;
  accuracy: number;
  remaining: number;
}

export default function UnifiedProgressPage() {
  const router = useRouter();
  const { user, profile, loading: authLoading } = useProtectedRoute();
  const [courses, setCourses] = useState<Course[]>([]);
  const [progress, setProgress] = useState<UserProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('step1');

  useEffect(() => {
    if (!authLoading && user && profile) {
      loadData();
    }
  }, [user, profile, authLoading]);

  const loadData = async () => {
    if (!user) return;
    
    try {
      const [allCourses, userProgress] = await Promise.all([
        getAllCourses(),
        getAllUserProgress(user.id),
      ]);

      setCourses(allCourses);
      setProgress(userProgress);
    } catch (error) {
      console.error('Error loading progress data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    const { signOut } = await import('@/lib/supabase');
    await signOut();
    window.location.href = '/';
  };

  const { overallStats, courseStats } = useMemo(() => {
    if (!user || progress.length === 0) {
      return { 
        overallStats: { totalAttempted: 0, totalCorrect: 0, overallAccuracy: 0, totalRemaining: 0 }, 
        courseStats: [] 
      };
    }

    let totalAttempted = 0;
    let totalCorrect = 0;
    const stats: DetailedCourseProgress[] = [];

    // Get enrolled course IDs
    const enrolledCourseIds = profile?.enrolled_courses || [];
    
    // Calculate stats for each enrolled course
    enrolledCourseIds.forEach(courseId => {
      const course = courses.find(c => c.id === courseId);
      const courseProgress = progress.find(p => p.course_id === courseId && !p.subject_id);

      if (course) {
        const attempted = courseProgress?.questions_attempted || 0;
        const correct = courseProgress?.questions_correct || 0;
        const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
        const remaining = course.total_questions - attempted;

        totalAttempted += attempted;
        totalCorrect += correct;

        stats.push({
          ...course,
          questions_attempted: attempted,
          questions_correct: correct,
          accuracy,
          remaining,
        });
      }
    });

    const overallAccuracy = totalAttempted > 0 
      ? Math.round((totalCorrect / totalAttempted) * 100)
      : 0;
    
    const totalQuestions = courses
      .filter(c => enrolledCourseIds.includes(c.id))
      .reduce((sum, c) => sum + c.total_questions, 0);
    
    const totalRemaining = totalQuestions - totalAttempted;

    return {
      overallStats: { totalAttempted, totalCorrect, overallAccuracy, totalRemaining },
      courseStats: stats,
    };
  }, [user, profile, courses, progress]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-800 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading progress data...</p>
        </div>
      </div>
    );
  }

  const currentCourse = courseStats.find(c => c.id === selectedCourseId);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-amber-800 text-white flex flex-col p-6 shadow-2xl">
        <div className="text-3xl font-extrabold text-amber-50 mb-10 tracking-wider">
          ZESAB
        </div>
        
        {/* User Info in Sidebar */}
        <div className="mb-8 p-3 bg-amber-700 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="text-3xl text-amber-100">👤</div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-white truncate">{profile?.full_name}</div>
              <div className="text-amber-200 text-xs capitalize">{profile?.subscription_status} Plan</div>
            </div>
          </div>
        </div>

         {/* Navigation Links */}
         <nav className="flex-1 space-y-2">
          <NavLink href="/dashboard" icon="🏠" label="Dashboard" isActive />
          <NavLink href="/checkout" icon="📚" label="My Courses" />
          <NavLink href="/usmle/student/practice" icon="🎯" label="Practice" />
          <NavLink href="/progress" icon="📈" label="Progress" />
          <NavLink href="/settings" icon="⚙️" label="Settings" />
         </nav>

        {/* Sign Out Button */}
        <div className="mt-8 pt-4 border-t border-amber-700">
          <button
            onClick={handleSignOut}
            className="flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg text-amber-200 hover:bg-amber-700 transition-colors"
          >
            <span className="w-5 h-5 mr-3 text-lg flex items-center justify-center">🚪</span>
            Sign Out
          </button>
        </div>
      </aside>
      
      {/* Main Content Area */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Study Progress</h1>
          <p className="text-gray-600 mb-8">Detailed breakdown of your performance across all question banks.</p>

          {/* Overall Statistics Summary */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Overall Performance</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Card 1: Overall Accuracy */}
              <div className="bg-white p-6 rounded-xl shadow-lg border-b-4 border-amber-500">
                <p className="text-sm font-medium text-gray-500 mb-1">Overall Accuracy</p>
                <div className="text-4xl font-extrabold text-amber-800">{overallStats.overallAccuracy}%</div>
              </div>
              
              {/* Card 2: Total Attempted */}
              <div className="bg-white p-6 rounded-xl shadow-lg border-b-4 border-blue-500">
                <p className="text-sm font-medium text-gray-500 mb-1">Total Questions Attempted</p>
                <div className="text-4xl font-extrabold text-blue-800">{overallStats.totalAttempted}</div>
              </div>

              {/* Card 3: Correct Answers */}
              <div className="bg-white p-6 rounded-xl shadow-lg border-b-4 border-green-500">
                <p className="text-sm font-medium text-gray-500 mb-1">Total Correct Answers</p>
                <div className="text-4xl font-extrabold text-green-800">{overallStats.totalCorrect}</div>
              </div>

              {/* Card 4: Remaining Questions */}
              <div className="bg-white p-6 rounded-xl shadow-lg border-b-4 border-gray-400">
                <p className="text-sm font-medium text-gray-500 mb-1">Total Questions Remaining</p>
                <div className="text-4xl font-extrabold text-gray-800">{overallStats.totalRemaining}</div>
              </div>
            </div>
          </section>
          
          <hr className="my-8"/>

          {/* Course Breakdown Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Course Breakdown</h2>
            
            <div className="grid grid-cols-1 gap-6">
              {courseStats.map(course => (
                <div 
                  key={course.id}
                  className={`bg-white p-6 rounded-xl shadow-lg transition-all cursor-pointer ${
                    selectedCourseId === course.id 
                      ? 'border-2 border-amber-800 ring-2 ring-amber-200' 
                      : 'border border-gray-200 hover:shadow-xl'
                  }`}
                  onClick={() => setSelectedCourseId(course.id)}
                >
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center space-x-4">
                      <div className="text-4xl">{course.icon || '📖'}</div>
                      <h3 className="text-xl font-bold text-gray-900">{course.title}</h3>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      course.accuracy >= 70 ? 'bg-green-100 text-green-800' : 
                      course.accuracy >= 50 ? 'bg-yellow-100 text-yellow-800' : 
                      'bg-red-100 text-red-800'
                    }`}>
                      {course.accuracy}% Accuracy
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-amber-600 h-3 rounded-full transition-all"
                        style={{ width: `${(course.questions_attempted / course.total_questions) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Metrics */}
                  <div className="grid grid-cols-4 text-center border-t pt-4 text-sm">
                    <div>
                      <p className="text-gray-500">Total Qs</p>
                      <p className="font-bold text-gray-900">{course.total_questions}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Attempted</p>
                      <p className="font-bold text-gray-900">{course.questions_attempted}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Correct</p>
                      <p className="font-bold text-green-600">{course.questions_correct}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Remaining</p>
                      <p className="font-bold text-gray-900">{course.remaining}</p>
                    </div>
                  </div>
                </div>
              ))}
              
              {courseStats.length === 0 && (
                <div className="text-center py-8 bg-white rounded-xl shadow-lg">
                  <div className="text-6xl mb-4">📊</div>
                  <p className="text-gray-600 mb-2 text-lg font-semibold">No progress data yet</p>
                  <p className="text-gray-500 mb-4">Start practicing to see your progress here</p>
                  <Link href="/usmle/student/practice" className="text-amber-800 font-medium">
                    Start Practice →
                  </Link>
                </div>
              )}
            </div>
          </section>

          {/* Selected Course Details */}
          {currentCourse && (
            <>
              <hr className="my-8"/>
              <section>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">
                  {currentCourse.title} - Detailed Stats
                </h2>
                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <p className="text-gray-500 text-sm mb-1">Completion Rate</p>
                      <p className="text-2xl font-bold text-amber-800">
                        {Math.round((currentCourse.questions_attempted / currentCourse.total_questions) * 100)}%
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-500 text-sm mb-1">Success Rate</p>
                      <p className="text-2xl font-bold text-green-600">{currentCourse.accuracy}%</p>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-500 text-sm mb-1">Questions Left</p>
                      <p className="text-2xl font-bold text-gray-800">{currentCourse.remaining}</p>
                    </div>
                  </div>
                  
                  <div className="mt-6 text-center">
                    <Link href={`/${currentCourse.product_type}/student/dashboard/practice?course=${currentCourse.id}`}>
                      <button className="px-6 py-3 bg-amber-800 text-white rounded-lg font-semibold hover:bg-amber-900">
                        Continue Practicing
                      </button>
                    </Link>
                  </div>
                </div>
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}