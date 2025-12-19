'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser, signOut } from '@/lib/auth';
import { Admin } from '@/lib/types';
import { mockStudents, mockPurchases } from '@/lib/data';

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<Admin | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
      router.push('/signin');
      return;
    }
    setUser(currentUser as Admin);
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

  // Calculate stats
  const totalStudents = mockStudents.length;
  const activeStudents = mockStudents.filter(s => s.subscription === 'active').length;
  const totalRevenue = mockPurchases.reduce((sum, p) => sum + p.amount, 0);
  const recentPurchases = mockPurchases.slice(0, 5);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <Link href="/" className="text-2xl font-bold text-amber-800">
                ZESAB Admin
              </Link>
              <div className="hidden md:flex space-x-4">
                <Link href="/admin/dashboard" className="text-amber-800 font-medium px-3 py-2 rounded-lg bg-amber-50">
                  Dashboard
                </Link>
                <Link href="/admin/users" className="text-gray-700 hover:text-amber-800 px-3 py-2 rounded-lg hover:bg-gray-50">
                  Users
                </Link>
                <Link href="/admin/courses" className="text-gray-700 hover:text-amber-800 px-3 py-2 rounded-lg hover:bg-gray-50">
                  Courses
                </Link>
                <Link href="/admin/analytics" className="text-gray-700 hover:text-amber-800 px-3 py-2 rounded-lg hover:bg-gray-50">
                  Analytics
                </Link>
                <Link href="/admin/purchases" className="text-gray-700 hover:text-amber-800 px-3 py-2 rounded-lg hover:bg-gray-50">
                  Purchases
                </Link>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-sm text-right">
                <div className="font-semibold text-gray-900">{user.name}</div>
                <div className="text-gray-500 text-xs">Administrator</div>
              </div>
              <div className="text-2xl">{user.avatar}</div>
              <button
                onClick={handleSignOut}
                className="px-4 py-2 text-sm text-gray-700 hover:text-amber-800 font-medium"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Admin Dashboard 🎯
          </h1>
          <p className="text-gray-600">Overview of platform performance and key metrics</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-600">Total Students</div>
              <div className="text-2xl">👨‍🎓</div>
            </div>
            <div className="text-3xl font-bold text-gray-900">{totalStudents}</div>
            <div className="text-xs text-green-600 mt-1">↑ 12% from last month</div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-600">Active Students</div>
              <div className="text-2xl">✅</div>
            </div>
            <div className="text-3xl font-bold text-green-600">{activeStudents}</div>
            <div className="text-xs text-gray-500 mt-1">{Math.round((activeStudents/totalStudents)*100)}% of total</div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-600">Total Revenue</div>
              <div className="text-2xl">💰</div>
            </div>
            <div className="text-3xl font-bold text-amber-800">${totalRevenue.toLocaleString()}</div>
            <div className="text-xs text-green-600 mt-1">↑ 18% from last month</div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-600">Avg. Accuracy</div>
              <div className="text-2xl">📊</div>
            </div>
            <div className="text-3xl font-bold text-blue-600">82%</div>
            <div className="text-xs text-gray-500 mt-1">Across all courses</div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Recent Purchases */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">Recent Purchases</h2>
                <Link href="/admin/purchases" className="text-sm text-amber-800 hover:text-amber-900 font-medium">
                  View All →
                </Link>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-2 text-sm font-semibold text-gray-700">User</th>
                      <th className="text-left py-3 px-2 text-sm font-semibold text-gray-700">Course</th>
                      <th className="text-left py-3 px-2 text-sm font-semibold text-gray-700">Amount</th>
                      <th className="text-left py-3 px-2 text-sm font-semibold text-gray-700">Status</th>
                      <th className="text-left py-3 px-2 text-sm font-semibold text-gray-700">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentPurchases.map((purchase) => (
                      <tr key={purchase.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-2 text-sm text-gray-900">{purchase.userId}</td>
                        <td className="py-3 px-2 text-sm text-gray-900">{purchase.courseId}</td>
                        <td className="py-3 px-2 text-sm font-semibold text-gray-900">${purchase.amount}</td>
                        <td className="py-3 px-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            purchase.status === 'completed' 
                              ? 'bg-green-100 text-green-800' 
                              : purchase.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {purchase.status}
                          </span>
                        </td>
                        <td className="py-3 px-2 text-sm text-gray-600">
                          {purchase.date.toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Top Students */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">Top Performing Students</h2>
                <Link href="/admin/users" className="text-sm text-amber-800 hover:text-amber-900 font-medium">
                  View All →
                </Link>
              </div>
              
              <div className="space-y-3">
                {mockStudents
                  .sort((a, b) => b.accuracy - a.accuracy)
                  .slice(0, 5)
                  .map((student, index) => (
                    <div key={student.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:border-amber-300 transition-colors">
                      <div className="flex items-center space-x-3">
                        <div className="text-2xl font-bold text-gray-400">#{index + 1}</div>
                        <div>
                          <div className="font-semibold text-gray-900">{student.name}</div>
                          <div className="text-xs text-gray-600">{student.email}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-green-600">{student.accuracy}%</div>
                        <div className="text-xs text-gray-600">{student.totalQuestions} questions</div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <Link href="/admin/users">
                  <button className="w-full p-3 border-2 border-gray-200 rounded-lg hover:border-amber-300 hover:bg-amber-50 transition-all text-left flex items-center space-x-3">
                    <div className="text-2xl">👥</div>
                    <div>
                      <div className="font-semibold text-gray-900 text-sm">Manage Users</div>
                      <div className="text-xs text-gray-600">View and edit users</div>
                    </div>
                  </button>
                </Link>
                <Link href="/admin/courses">
                  <button className="w-full p-3 border-2 border-gray-200 rounded-lg hover:border-amber-300 hover:bg-amber-50 transition-all text-left flex items-center space-x-3">
                    <div className="text-2xl">📚</div>
                    <div>
                      <div className="font-semibold text-gray-900 text-sm">Manage Courses</div>
                      <div className="text-xs text-gray-600">Edit question banks</div>
                    </div>
                  </button>
                </Link>
                <Link href="/admin/analytics">
                  <button className="w-full p-3 border-2 border-gray-200 rounded-lg hover:border-amber-300 hover:bg-amber-50 transition-all text-left flex items-center space-x-3">
                    <div className="text-2xl">📈</div>
                    <div>
                      <div className="font-semibold text-gray-900 text-sm">View Analytics</div>
                      <div className="text-xs text-gray-600">Platform insights</div>
                    </div>
                  </button>
                </Link>
              </div>
            </div>

            {/* System Status */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h2 className="text-lg font-bold text-gray-900 mb-4">System Status</h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Server Status</span>
                  <span className="flex items-center text-sm font-semibold text-green-600">
                    <span className="w-2 h-2 bg-green-600 rounded-full mr-2"></span>
                    Online
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Database</span>
                  <span className="flex items-center text-sm font-semibold text-green-600">
                    <span className="w-2 h-2 bg-green-600 rounded-full mr-2"></span>
                    Healthy
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">API Response</span>
                  <span className="text-sm font-semibold text-gray-900">45ms</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Storage Used</span>
                  <span className="text-sm font-semibold text-gray-900">67%</span>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-gradient-to-br from-amber-800 to-amber-900 rounded-xl shadow-sm p-6 text-white">
              <h2 className="text-lg font-bold mb-3">📊 Platform Health</h2>
              <p className="text-sm text-amber-100 mb-4">
                All systems operational. Average student satisfaction: 4.9/5.0
              </p>
              <div className="text-xs text-amber-100">
                Last updated: {new Date().toLocaleTimeString()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}