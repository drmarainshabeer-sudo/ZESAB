'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useProtectedRoute } from '@/lib/use-protected-route';
import { getAllCourses, getUserPurchases } from '@/lib/supabase';
import type { Course, Purchase } from '@/lib/types';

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

export default function UnifiedDashboard() {
  const router = useRouter();
  const { user, profile, loading: authLoading } = useProtectedRoute();
  const [courses, setCourses] = useState<Course[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && user && profile) {
      loadData();
    }
  }, [user, profile, authLoading]);

  const loadData = async () => {
    if (!user) return;
    
    try {
      const [allCourses, userPurchases] = await Promise.all([
        getAllCourses(),
        getUserPurchases(user.id),
      ]);

      setCourses(allCourses);
      setPurchases(userPurchases);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    const { signOut } = await import('@/lib/supabase');
    await signOut();
    window.location.href = '/';
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-800 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const enrolledCourseIds = profile?.enrolled_courses || [];
  const enrolledCourses = courses.filter((c) => enrolledCourseIds.includes(c.id));
  const availableCourses = courses.filter((c) => !enrolledCourseIds.includes(c.id));

  // Calculate stats (placeholder - will be real data later)
  const totalQuestionsAttempted = 0;
  const overallAccuracy = 0;
  const studyStreak = 0;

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
          
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Welcome back, {profile?.full_name?.split(' ')[0]}! 👋
            </h1>
            <p className="text-gray-600">Continue your medical exam preparation journey</p>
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
              <div className="text-3xl font-bold text-amber-800">{enrolledCourses.length}</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="text-sm text-gray-600 mb-1">Study Streak</div>
              <div className="text-3xl font-bold text-blue-600">{studyStreak} days 🔥</div>
            </div>
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column - Enrolled Courses */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <h2 className="text-xl font-bold text-gray-900 mb-4">My Courses</h2>
                
                {enrolledCourses.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-6xl mb-4">📚</div>
                    <p className="text-gray-600 mb-4 text-lg font-semibold">You haven't enrolled in any courses yet</p>
                    <p className="text-gray-500 mb-6">Start your preparation journey by purchasing a course below</p>
                    <Link href="/checkout">
                      <button className="px-6 py-3 bg-amber-800 text-white rounded-lg font-semibold hover:bg-amber-900">
                        Browse Courses
                      </button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {enrolledCourses.map((course) => {
                      const progressPercent = 0; // Will calculate from real data

                      return (
                        <div key={course.id} className="border border-gray-200 rounded-lg p-4 hover:border-amber-300 transition-colors">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center space-x-3">
                              <div className="text-3xl">{course.icon || '📖'}</div>
                              <div>
                                <h3 className="font-bold text-gray-900">{course.title}</h3>
                                <p className="text-sm text-gray-600">{course.description}</p>
                              </div>
                            </div>
                            <Link href={`/${course.product_type}/student/dashboard/practice?course=${course.id}`}>
                              <button className="px-4 py-2 bg-amber-800 text-white rounded-lg text-sm font-semibold hover:bg-amber-900">
                                Continue
                              </button>
                            </Link>
                          </div>

                          <div className="grid grid-cols-3 gap-4 mb-3">
                            <div>
                              <div className="text-xs text-gray-600">Attempted</div>
                              <div className="text-lg font-bold text-gray-900">0</div>
                            </div>
                            <div>
                              <div className="text-xs text-gray-600">Correct</div>
                              <div className="text-lg font-bold text-green-600">0</div>
                            </div>
                            <div>
                              <div className="text-xs text-gray-600">Accuracy</div>
                              <div className="text-lg font-bold text-amber-800">0%</div>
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
              {availableCourses.length > 0 && enrolledCourses.length > 0 && (
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl shadow-sm p-6 border-2 border-blue-200">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">📖 Expand Your Learning</h2>
                  <p className="text-gray-600 mb-4">Unlock more question banks</p>
                  <div className="space-y-3">
                    {availableCourses.slice(0, 3).map(course => (
                      <div key={course.id} className="flex items-center justify-between bg-white p-4 rounded-lg border border-blue-200">
                        <div className="flex items-center space-x-3">
                          <div className="text-2xl">{course.icon || '📖'}</div>
                          <div>
                            <div className="font-bold text-gray-900">{course.title}</div>
                            <div className="text-xs text-gray-600">{course.total_questions} questions</div>
                          </div>
                        </div>
                        <Link href="/checkout">
                          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">
                            ${course.price_monthly}
                          </button>
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Actions */}
              {enrolledCourses.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <Link href="/usmle/student/practice">
                      <button className="w-full p-4 border-2 border-gray-200 rounded-lg hover:border-amber-300 hover:bg-amber-50 transition-all text-left">
                        <div className="text-2xl mb-2">📝</div>
                        <div className="font-semibold text-gray-900">Start Practice</div>
                        <div className="text-xs text-gray-600">Test your knowledge</div>
                      </button>
                    </Link>
                    <Link href="/progress">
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
              
              {/* Pending Purchases Alert */}
              {purchases.some((p) => p.status === 'pending') && (
                <div className="bg-yellow-50 border-2 border-yellow-300 rounded-xl p-6">
                  <h3 className="text-lg font-bold text-yellow-900 mb-2">
                    ⏳ Payment Verification in Progress
                  </h3>
                  <p className="text-yellow-800 text-sm">
                    Your payment is being verified. Courses will be activated within 24 hours.
                  </p>
                </div>
              )}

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
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 italic">No activity yet. Start practicing to see your progress!</p>
                )}
              </div>

              {/* Study Tips */}
              {enrolledCourses.length > 0 && (
                <div className="bg-gradient-to-br from-amber-800 to-amber-900 rounded-xl shadow-sm p-6 text-white">
                  <h2 className="text-lg font-bold mb-3">💡 Study Tip</h2>
                  <p className="text-sm text-amber-100 mb-4">
                    Consistency is key! Try to practice at least 30 questions daily to maintain your momentum and improve retention.
                  </p>
                  <Link href="/usmle/student/practice">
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