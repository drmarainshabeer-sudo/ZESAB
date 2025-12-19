'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useProtectedRoute } from '@/lib/use-protected-route';
import { updateProfile } from '@/lib/supabase';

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

export default function SettingsPage() {
  const router = useRouter();
  const { user, profile, loading: authLoading } = useProtectedRoute();
  
  const [activeTab, setActiveTab] = useState('profile');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
  });
  const [preferences, setPreferences] = useState({
    textSize: 'medium',
    darkMode: false,
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (profile) {
      setFormData({
        fullName: profile.full_name,
        email: profile.email,
      });
    }
  }, [profile]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setSaving(true);
    setMessage('');
    
    try {
      await updateProfile(user.id, {
        full_name: formData.fullName,
      });
      
      setMessage('Profile updated successfully!');
      setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
      console.error('Error updating profile:', error);
      setMessage('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    const { signOut } = await import('@/lib/supabase');
    await signOut();
    window.location.href = '/';
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-800"></div>
      </div>
    );
  }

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
          <NavLink href="/dashboard" icon="🏠" label="Dashboard" />
          <NavLink href="/checkout" icon="📚" label="My Courses" />
          <NavLink href="/usmle/student/practice" icon="🎯" label="Practice" />
          <NavLink href="/progress" icon="📈" label="Progress" />
          <NavLink href="/settings" icon="⚙️" label="Settings" isActive />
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

      {/* Main Content */}
      <main className="flex-1 p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-amber-800 mb-8">Settings</h1>

          {/* Tabs */}
          <div className="flex gap-4 mb-6 border-b">
            <button
              onClick={() => setActiveTab('profile')}
              className={`pb-3 px-4 font-medium ${
                activeTab === 'profile'
                  ? 'text-amber-800 border-b-2 border-amber-800'
                  : 'text-gray-600'
              }`}
            >
              Profile
            </button>
            <button
              onClick={() => setActiveTab('subscription')}
              className={`pb-3 px-4 font-medium ${
                activeTab === 'subscription'
                  ? 'text-amber-800 border-b-2 border-amber-800'
                  : 'text-gray-600'
              }`}
            >
              Subscription
            </button>
            <button
              onClick={() => setActiveTab('preferences')}
              className={`pb-3 px-4 font-medium ${
                activeTab === 'preferences'
                  ? 'text-amber-800 border-b-2 border-amber-800'
                  : 'text-gray-600'
              }`}
            >
              Preferences
            </button>
          </div>

          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-amber-800 mb-6">
                Profile Information
              </h2>

              {message && (
                <div className={`p-4 rounded-lg mb-6 ${
                  message.includes('success') 
                    ? 'bg-green-50 text-green-800' 
                    : 'bg-red-50 text-red-800'
                }`}>
                  {message}
                </div>
              )}

              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) =>
                      setFormData({ ...formData, fullName: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-800"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    disabled
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 cursor-not-allowed"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Email cannot be changed
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="bg-amber-800 hover:bg-amber-900 text-white font-semibold px-6 py-3 rounded-lg disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>
          )}

          {/* Subscription Tab */}
          {activeTab === 'subscription' && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-amber-800 mb-6">
                Subscription Status
              </h2>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div>
                    <p className="font-semibold text-amber-800">
                      Current Status
                    </p>
                    <p className="text-sm text-gray-600">
                      {profile?.subscription_status || 'Trial'}
                    </p>
                  </div>
                  <span className="px-4 py-2 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                    {profile?.subscription_status === 'active' ? 'Active' : 'Trial'}
                  </span>
                </div>

                <div className="p-4 border rounded-lg">
                  <p className="font-semibold text-gray-900 mb-2">
                    Enrolled Courses
                  </p>
                  {profile?.enrolled_courses && profile.enrolled_courses.length > 0 ? (
                    <ul className="space-y-2">
                      {profile.enrolled_courses.map((courseId) => (
                        <li key={courseId} className="flex items-center gap-2 text-sm text-gray-600">
                          <span className="text-green-500">✓</span>
                          {courseId.toUpperCase()}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-500">No courses enrolled yet</p>
                  )}
                </div>

                <Link href="/checkout">
                  <button className="w-full text-center bg-amber-800 hover:bg-amber-900 text-white font-semibold py-3 rounded-lg">
                    Add More Courses
                  </button>
                </Link>
              </div>
            </div>
          )}

          {/* Preferences Tab */}
          {activeTab === 'preferences' && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-amber-800 mb-6">
                App Preferences
              </h2>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Text Size
                  </label>
                  <div className="flex gap-3">
                    {['small', 'medium', 'large'].map((size) => (
                      <button
                        key={size}
                        onClick={() =>
                          setPreferences({ ...preferences, textSize: size })
                        }
                        className={`px-6 py-3 rounded-lg font-medium capitalize ${
                          preferences.textSize === size
                            ? 'bg-amber-800 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-semibold text-gray-900">Dark Mode</p>
                    <p className="text-sm text-gray-600">
                      Switch to dark theme
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      setPreferences({
                        ...preferences,
                        darkMode: !preferences.darkMode,
                      })
                    }
                    className={`w-12 h-6 rounded-full transition-colors ${
                      preferences.darkMode ? 'bg-amber-800' : 'bg-gray-300'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 bg-white rounded-full transition-transform ${
                        preferences.darkMode ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <p className="text-sm text-gray-500 italic">
                  Note: Preferences are saved locally
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}