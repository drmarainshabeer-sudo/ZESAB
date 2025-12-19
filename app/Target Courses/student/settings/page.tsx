'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser, signOut, updateUserDetails } from '@/lib/auth'; // Assuming updateUserDetails function exists
import { Student, SubscriptionStatus } from '@/lib/types'; 

// --- Helper Components for Sidebar (Replicated for Consistency) ---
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

// --- Main Settings Component ---

export default function StudentSettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Form States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'student') {
      router.push('/signin');
      return;
    }
    const studentUser = currentUser as Student;
    setUser(studentUser);
    setName(studentUser.name);
    setEmail(studentUser.email);
    setLoading(false);
  }, [router]);
  
  const handleSignOut = () => {
    signOut();
    router.push('/');
  };
  
  const handleAccountUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || isUpdating) return;

    setIsUpdating(true);
    
    // Simulate API call to update details
    const success = await updateUserDetails(user.id, { name, email });

    setIsUpdating(false);
    if (success) {
      const updatedUser = getCurrentUser() as Student;
      setUser(updatedUser);
      alert('✅ Account details updated successfully!');
    } else {
      alert('❌ Failed to update details.');
    }
  };
  
  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    alert('🔐 Password change process initiated. Check your email for a verification link (Simulated).');
  };

  const getSubscriptionLabel = (status: SubscriptionStatus) => {
    switch (status) {
      case 'active':
        return { label: 'Active', color: 'bg-green-100 text-green-800', icon: '✅' };
      case 'trial':
        return { label: 'Trial Period', color: 'bg-blue-100 text-blue-800', icon: '🆓' };
      case 'expired':
        return { label: 'Expired', color: 'bg-red-100 text-red-800', icon: '❌' };
      case 'free':
      default:
        return { label: 'Free Plan', color: 'bg-gray-100 text-gray-800', icon: '👤' };
    }
  };


  if (loading || !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading Settings...</div>
      </div>
    );
  }

  const subscriptionDetails = getSubscriptionLabel(user.subscription);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      
      {/* 1. Sidebar Navigation */}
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
          <NavLink href="/student/dashboard" icon="🏠" label="Dashboard" />
          <NavLink href="/student/courses" icon="📚" label="My Courses" />
          <NavLink href="/student/practice" icon="🎯" label="Practice" />
          <NavLink href="/student/progress" icon="📈" label="Progress" />
          <NavLink href="/student/settings" icon="⚙️" label="Settings" isActive />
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
      
      {/* 2. Main Content Area */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-4xl mx-auto"> 
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Account Settings</h1>
            <p className="text-gray-600 mb-8">Manage your profile, subscription, and application preferences.</p>

            {/* --- 1. Subscription & Billing --- */}
            <section className="mb-10 p-6 bg-white rounded-xl shadow-lg border border-gray-200">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                    💰 Subscription & Billing
                </h2>
                <div className="flex justify-between items-center border-b pb-4 mb-4">
                    <div>
                        <p className="text-sm font-medium text-gray-500">Current Plan</p>
                        <span className={`px-3 py-1 rounded-full text-sm font-bold mt-1 inline-block ${subscriptionDetails.color}`}>
                            {subscriptionDetails.icon} {subscriptionDetails.label}
                        </span>
                    </div>
                    <div>
                        {(user.subscription === 'active' || user.subscription === 'trial') && (
                            <button className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-semibold hover:bg-red-600">
                                Cancel Subscription
                            </button>
                        )}
                        {(user.subscription === 'free' || user.subscription === 'expired') && (
                            <Link href="/student/courses">
                                <button className="px-4 py-2 bg-amber-800 text-white rounded-lg text-sm font-semibold hover:bg-amber-900">
                                    Upgrade Now
                                </button>
                            </Link>
                        )}
                    </div>
                </div>
                
                <p className="text-sm text-gray-500">
                    Your next billing date is **June 1, 2026** (Simulated). 
                </p>
                <button 
                    onClick={() => alert('Viewing billing history (Simulated)')}
                    className="text-amber-800 text-sm font-medium mt-2"
                >
                    View Billing History
                </button>
            </section>


            {/* --- 2. Profile Information --- */}
            <section className="mb-10 p-6 bg-white rounded-xl shadow-lg border border-gray-200">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                    👤 Profile Information
                </h2>
                <form onSubmit={handleAccountUpdate} className="space-y-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
                        <input
                            type="text"
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm p-3 focus:border-amber-500 focus:ring-amber-500"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email Address</label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm p-3 focus:border-amber-500 focus:ring-amber-500"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isUpdating || (name === user.name && email === user.email)}
                        className="px-6 py-3 bg-amber-800 text-white rounded-lg font-semibold hover:bg-amber-900 transition-colors disabled:bg-gray-400"
                    >
                        {isUpdating ? 'Saving...' : 'Save Profile'}
                    </button>
                </form>
            </section>

            {/* --- 3. Password Security --- */}
            <section className="mb-10 p-6 bg-white rounded-xl shadow-lg border border-gray-200">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                    🔒 Password Security
                </h2>
                <p className="text-gray-600 mb-4">
                    Change your password to secure your account. We recommend using a strong, unique password.
                </p>
                <form onSubmit={handlePasswordChange}>
                    <button
                        type="submit"
                        className="px-6 py-3 border border-gray-300 text-gray-800 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                    >
                        Change Password
                    </button>
                </form>
            </section>

            {/* --- 4. Application Preferences --- */}
            <section className="p-6 bg-white rounded-xl shadow-lg border border-gray-200">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                    🛠️ Preferences
                </h2>
                <div className="space-y-4">
                    {/* Setting 1: Question Text Size */}
                    <div className="flex justify-between items-center pb-2 border-b">
                        <div>
                            <p className="font-medium text-gray-700">Default Question Text Size</p>
                            <p className="text-sm text-gray-500">Adjust the font size for the question stem.</p>
                        </div>
                        <select className="border border-gray-300 rounded-lg p-2">
                            <option>Medium (Default)</option>
                            <option>Small</option>
                            <option>Large</option>
                        </select>
                    </div>

                    {/* Setting 2: Timer Default Mode */}
                    <div className="flex justify-between items-center pb-2 border-b">
                        <div>
                            <p className="font-medium text-gray-700">Default Practice Mode</p>
                            <p className="text-sm text-gray-500">Set the default mode when starting a new practice block.</p>
                        </div>
                        <select className="border border-gray-300 rounded-lg p-2">
                            <option>Practice (Immediate Feedback)</option>
                            <option>Timed (Review at End)</option>
                        </select>
                    </div>

                    {/* Setting 3: Dark Mode (Placeholder) */}
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="font-medium text-gray-700">Dark Mode</p>
                            <p className="text-sm text-gray-500">Switch the application theme to dark mode.</p>
                        </div>
                        <div className="relative inline-block w-10 mr-2 align-middle select-none transition duration-200 ease-in">
                            <input type="checkbox" name="toggle" id="toggle" className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer"/>
                            <label htmlFor="toggle" className="toggle-label block overflow-hidden h-6 rounded-full bg-gray-300 cursor-pointer"></label>
                        </div>
                        {/* Note: Requires external CSS for the toggle switch functionality */}
                    </div>
                </div>
            </section>
        </div>
      </main>
    </div>
  );
}