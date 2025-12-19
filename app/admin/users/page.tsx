'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { mockStudents } from '@/lib/data';

export default function AdminUsersPage() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'trial' | 'expired'>('all');

  useEffect(() => {
    const user = getCurrentUser();
    if (!user || user.role !== 'admin') {
      router.push('/signin');
    }
  }, [router]);

  const filteredStudents = mockStudents.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || student.subscription === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <Link href="/admin/dashboard" className="text-2xl font-bold text-amber-800">
                ZESAB Admin
              </Link>
              <div className="hidden md:flex space-x-4">
                <Link href="/admin/dashboard" className="text-gray-700 hover:text-amber-800 px-3 py-2 rounded-lg hover:bg-gray-50">
                  Dashboard
                </Link>
                <Link href="/admin/users" className="text-amber-800 font-medium px-3 py-2 rounded-lg bg-amber-50">
                  Users
                </Link>
                <Link href="/admin/courses" className="text-gray-700 hover:text-amber-800 px-3 py-2 rounded-lg hover:bg-gray-50">
                  Courses
                </Link>
                <Link href="/admin/analytics" className="text-gray-700 hover:text-amber-800 px-3 py-2 rounded-lg hover:bg-gray-50">
                  Analytics
                </Link>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">User Management</h1>
          <p className="text-gray-600">Manage and monitor all platform users</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="text-sm text-gray-600 mb-1">Total Users</div>
            <div className="text-3xl font-bold text-gray-900">{mockStudents.length}</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="text-sm text-gray-600 mb-1">Active Subscriptions</div>
            <div className="text-3xl font-bold text-green-600">
              {mockStudents.filter(s => s.subscription === 'active').length}
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="text-sm text-gray-600 mb-1">Trial Users</div>
            <div className="text-3xl font-bold text-yellow-600">
              {mockStudents.filter(s => s.subscription === 'trial').length}
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="text-sm text-gray-600 mb-1">Avg. Questions</div>
            <div className="text-3xl font-bold text-amber-800">
              {Math.round(mockStudents.reduce((sum, s) => sum + s.totalQuestions, 0) / mockStudents.length)}
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
              />
            </div>

            {/* Filter */}
            <div className="flex gap-2">
              <button
                onClick={() => setFilterStatus('all')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filterStatus === 'all'
                    ? 'bg-amber-800 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterStatus('active')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filterStatus === 'active'
                    ? 'bg-amber-800 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Active
              </button>
              <button
                onClick={() => setFilterStatus('trial')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filterStatus === 'trial'
                    ? 'bg-amber-800 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Trial
              </button>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">User</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Email</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Subscription</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Courses</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Questions</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Accuracy</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Join Date</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-semibold text-gray-900">{student.name}</div>
                      <div className="text-xs text-gray-500">{student.id}</div>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-700">{student.email}</td>
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        student.subscription === 'active'
                          ? 'bg-green-100 text-green-800'
                          : student.subscription === 'trial'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {student.subscription}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-700">
                      {student.enrolledCourses.length} courses
                    </td>
                    <td className="py-4 px-6 text-sm font-semibold text-gray-900">
                      {student.totalQuestions}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`font-semibold ${
                        student.accuracy >= 80
                          ? 'text-green-600'
                          : student.accuracy >= 70
                          ? 'text-yellow-600'
                          : 'text-red-600'
                      }`}>
                        {student.accuracy}%
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-700">
                      {student.joinDate.toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex space-x-2">
                        <button className="px-3 py-1 bg-amber-800 text-white rounded text-xs font-medium hover:bg-amber-900">
                          View
                        </button>
                        <button className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-xs font-medium hover:bg-gray-300">
                          Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredStudents.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-600">No users found matching your criteria</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}