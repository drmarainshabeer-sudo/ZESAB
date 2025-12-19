'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser, signOut } from '@/lib/auth';
import { Student } from '@/lib/types';
import { courses } from '@/lib/data';

// --- Helper Components for Sidebar ---

// Updated NavLink helper to use a string for the icon (an emoji)
const NavLink = ({ href, icon: Icon, label, isActive }: { href: string, icon: string, label: string, isActive?: boolean }) => (
  <Link href={href}>
    <div className={`flex items-center px-4 py-3 rounded-lg transition-colors ${
      isActive ? 'bg-amber-700 text-white shadow-inner' : 'text-amber-100 hover:bg-amber-700'
    }`}>
      <span className="w-5 h-5 mr-3 text-lg flex items-center justify-center">{Icon}</span>
      <span className="font-medium">{label}</span>
    </div>
  </Link>
);

// --- Main Student Dashboard Component ---

export default function StudentDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'student') {
      router.push('/signin');
      return;
    }
    setUser(currentUser as Student);
    setLoading(false);
  }, [router]);

  const handleSignOut = () => {
    signOut();
    router.push('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!user) return null;

  // --- Data Calculations (Your original logic) ---
  const enrolledCoursesData = courses.filter(c => user.enrolledCourses.includes(c.id));
  const availableCourses = courses.filter(c => !user.enrolledCourses.includes(c.id));
  
  const totalQuestionsAttempted = Object.values(user.progress).reduce(
    (sum, p) => sum + p.questionsAttempted, 0
  );
  const totalQuestionsCorrect = Object.values(user.progress).reduce(
    (sum, p) => sum + p.questionsCorrect, 0
  );
  const overallAccuracy = totalQuestionsAttempted > 0 
    ? Math.round((totalQuestionsCorrect / totalQuestionsAttempted) * 100) 
    : 0;
    // --- End Data Calculations ---


  return (
    <div className="min-h-screen bg-gray-50 flex">
      
      {/* 1. Sidebar Navigation (Modified to use Emojis) */}
      <aside className="w-64 bg-amber-800 text-white flex flex-col p-6 shadow-2xl">
        <div className="text-3xl font-extrabold text-amber-50 mb-10 tracking-wider">
          ZESAB
        </div>
        
        {/* User Info in Sidebar */}
        <div className="mb-8 p-3 bg-amber-700 rounded-lg">
          <div className="flex items-center space-x-3">
              <div className="text-3xl text-amber-100">{user.avatar}</div>
              <div className="flex-1 min-w-0">
                  <div className="font-semibold text-white truncate">{user.name}</div>
                  <div className="text-amber-200 text-xs capitalize">{user.subscription} Plan</div>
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

      {/* 2. Main Content Area (Your original content) */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto"> 
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Welcome back, {user.name}! 👋
            </h1>
            <p className="text-gray-600">Continue your USMLE preparation journey</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="text-sm text-gray-600 mb-1">Questions Attempted</div>
              <div className="text-3xl font-bold text-gray-900">{totalQuestionsAttempted}</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="text-sm text-gray-600 mb-1">Overall Accuracy</div>
              <div className="text-3xl font-bold text-green-600">{overallAccuracy}%</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="text-sm text-gray-600 mb-1">Enrolled Courses</div>
              <div className="text-3xl font-bold text-amber-800">{user.enrolledCourses.length}</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="text-sm text-gray-600 mb-1">Study Streak</div>
              <div className="text-3xl font-bold text-blue-600">7 days 🔥</div>
            </div>
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Enrolled Courses */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <h2 className="text-xl font-bold text-gray-900 mb-4">My Courses</h2>
                
                {enrolledCoursesData.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-6xl mb-4">📚</div>
                    <p className="text-gray-600 mb-4 text-lg font-semibold">You haven't enrolled in any courses yet</p>
                    <p className="text-gray-500 mb-6">Start your USMLE journey by purchasing a course below</p>
                    <Link href="/student/courses">
                      <button className="px-6 py-3 bg-amber-800 text-white rounded-lg font-semibold hover:bg-amber-900">
                        Browse Courses
                      </button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {enrolledCoursesData.map((course) => {
                      const progress = user.progress[course.id as keyof typeof user.progress];
                      const progressPercent = course.questionCount > 0
                        ? Math.round((progress.questionsAttempted / course.questionCount) * 100)
                        : 0;

                      return (
                        <div key={course.id} className="border border-gray-200 rounded-lg p-4 hover:border-amber-300 transition-colors">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center space-x-3">
                              <div className="text-3xl">{course.icon}</div>
                              <div>
                                <h3 className="font-bold text-gray-900">{course.name}</h3>
                                <p className="text-sm text-gray-600">{course.description}</p>
                              </div>
                            </div>
                            <Link href="/student/practice">
                              <button className="px-4 py-2 bg-amber-800 text-white rounded-lg text-sm font-semibold hover:bg-amber-900">
                                Continue
                              </button>
                            </Link>
                          </div>

                          <div className="grid grid-cols-3 gap-4 mb-3">
                            <div>
                              <div className="text-xs text-gray-600">Attempted</div>
                              <div className="text-lg font-bold text-gray-900">{progress.questionsAttempted}</div>
                            </div>
                            <div>
                              <div className="text-xs text-gray-600">Correct</div>
                              <div className="text-lg font-bold text-green-600">{progress.questionsCorrect}</div>
                            </div>
                            <div>
                              <div className="text-xs text-gray-600">Accuracy</div>
                              <div className="text-lg font-bold text-amber-800">{progress.accuracy}%</div>
                            </div>
                          </div>

                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-amber-800 h-2 rounded-full transition-all"
                              style={{ width: `${progressPercent}%` }}
                            />
                          </div>
                          <div className="text-xs text-gray-600 mt-1">{progressPercent}% Complete</div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Available Courses (Upsell) */}
              {availableCourses.length > 0 && (
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl shadow-sm p-6 border-2 border-blue-200">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">📖 Expand Your Learning</h2>
                  <p className="text-gray-600 mb-4">Unlock more USMLE question banks</p>
                  <div className="space-y-3">
                    {availableCourses.map(course => (
                      <div key={course.id} className="flex items-center justify-between bg-white p-4 rounded-lg border border-blue-200">
                        <div className="flex items-center space-x-3">
                          <div className="text-2xl">{course.icon}</div>
                          <div>
                            <div className="font-bold text-gray-900">{course.name}</div>
                            <div className="text-xs text-gray-600">{course.questionCount} questions</div>
                          </div>
                        </div>
                        <Link href="/student/courses">
                          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">
                            ${course.price}
                          </button>
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Actions */}
              {enrolledCoursesData.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <Link href="/student/practice">
                      <button className="w-full p-4 border-2 border-gray-200 rounded-lg hover:border-amber-300 hover:bg-amber-50 transition-all text-left">
                        <div className="text-2xl mb-2">📝</div>
                        <div className="font-semibold text-gray-900">Start Practice</div>
                        <div className="text-xs text-gray-600">Test your knowledge</div>
                      </button>
                    </Link>
                    <Link href="/student/progress">
                      <button className="w-full p-4 border-2 border-gray-200 rounded-lg hover:border-amber-300 hover:bg-amber-50 transition-all text-left">
                        <div className="text-2xl mb-2">📊</div>
                        <div className="font-semibold text-gray-900">View Analytics</div>
                        <div className="text-xs text-gray-600">Track performance</div>
                      </button>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column - Activity & Tips */}
            <div className="space-y-6">
              {/* Recent Activity */}
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Recent Activity</h2>
                {totalQuestionsAttempted > 0 ? (
                  <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <div className="text-2xl">✅</div>
                      <div>
                        <div className="text-sm font-semibold text-gray-900">Practice session completed</div>
                        <div className="text-xs text-gray-600">{totalQuestionsAttempted} questions total</div>
                        <div className="text-xs text-gray-500">Today</div>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="text-2xl">🎯</div>
                      <div>
                        <div className="text-sm font-semibold text-gray-900">{overallAccuracy}% accuracy achieved</div>
                        <div className="text-xs text-gray-600">Keep up the good work!</div>
                        <div className="text-xs text-gray-500">Today</div>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="text-2xl">🔥</div>
                      <div>
                        <div className="text-sm font-semibold text-gray-900">7 day streak!</div>
                        <div className="text-xs text-gray-600">Keep up the momentum</div>
                        <div className="text-xs text-gray-500">Today</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 italic">No activity yet. Start practicing to see your progress!</p>
                )}
              </div>

              {/* Study Tips */}
              {enrolledCoursesData.length > 0 && (
                <div className="bg-gradient-to-br from-amber-800 to-amber-900 rounded-xl shadow-sm p-6 text-white">
                  <h2 className="text-lg font-bold mb-3">💡 Study Tip</h2>
                  <p className="text-sm text-amber-100 mb-4">
                    Consistency is key! Try to practice at least 30 questions daily to maintain your momentum and improve retention.
                  </p>
                  <Link href="/student/practice">
                    <button className="w-full py-2 bg-white text-amber-800 rounded-lg text-sm font-semibold hover:bg-amber-50">
                      Practice Now
                    </button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}