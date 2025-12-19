// app/(auth)/signup/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { signUp } from '@/lib/supabase';

export default function SignUpPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [primaryProduct, setPrimaryProduct] = useState<'usmle' | 'kmu'>('usmle');
  const [interestedCourses, setInterestedCourses] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const availableCourses = {
    usmle: [
      { id: 'step1', name: 'USMLE Step 1' },
      { id: 'step2ck', name: 'USMLE Step 2 CK' },
      { id: 'step3', name: 'USMLE Step 3' },
    ],
    kmu: [
      { id: 'anatomy', name: 'Anatomy' },
      { id: 'physiology', name: 'Physiology' },
      { id: 'medicine', name: 'Medicine' },
      { id: 'gynecology', name: 'Gynecology' },
    ],
  };

  const handleCourseToggle = (courseId: string) => {
    setInterestedCourses((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    if (!agreedToTerms) {
      setError('Please agree to the Terms and Conditions');
      setLoading(false);
      return;
    }

    try {
      console.log('Starting signup process...');
      const fullName = `${formData.firstName} ${formData.lastName}`;
      
      console.log('Calling signUp with:', {
        email: formData.email,
        fullName,
        primaryProduct,
        interestedCourses
      });
      
      const result = await signUp(
        formData.email,
        formData.password,
        fullName,
        primaryProduct,
        interestedCourses
      );

      console.log('Signup result:', result);

      // Check if email confirmation is required
      if (result.user) {
        console.log('User created:', result.user.id);
        console.log('Email confirmed:', result.user.email_confirmed_at);
        
        if (!result.user.email_confirmed_at && result.user.confirmed_at === null) {
          // Email confirmation required
          console.log('Email confirmation required, redirecting to verify-email');
          window.location.href = `/verify-email?email=${encodeURIComponent(formData.email)}`;
        } else {
          // Email confirmed or confirmation disabled - go to checkout
          console.log('Email already confirmed or disabled, redirecting to checkout');
          window.location.href = '/checkout';
        }
      } else {
        console.error('No user in result:', result);
        setError('Signup succeeded but no user returned. Please try signing in.');
      }
    } catch (err: any) {
      console.error('Sign up error:', err);
      setError(err.message || 'Failed to create account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#183a66] to-[#0f2744] px-4 py-8">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-2xl p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-[#183a66]">Create Account</h1>
          <p className="text-gray-600 mt-2">Join ZESAB and start your preparation</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name Fields */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                First Name
              </label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) =>
                  setFormData({ ...formData, firstName: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#183a66] focus:border-transparent"
                placeholder="John"
                required
                disabled={loading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Last Name
              </label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) =>
                  setFormData({ ...formData, lastName: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#183a66] focus:border-transparent"
                placeholder="Doe"
                required
                disabled={loading}
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#183a66] focus:border-transparent"
              placeholder="your@email.com"
              required
              disabled={loading}
            />
          </div>

          {/* Password Fields */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#183a66] focus:border-transparent"
                placeholder="••••••••"
                required
                disabled={loading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirm Password
              </label>
              <input
                type="password"
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData({ ...formData, confirmPassword: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#183a66] focus:border-transparent"
                placeholder="••••••••"
                required
                disabled={loading}
              />
            </div>
          </div>

          {/* Primary Product Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              What are you preparing for?
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => {
                  setPrimaryProduct('usmle');
                  setInterestedCourses([]);
                }}
                className={`p-4 border-2 rounded-lg transition-all ${
                  primaryProduct === 'usmle'
                    ? 'border-[#183a66] bg-[#183a66] text-white'
                    : 'border-gray-300 hover:border-[#183a66]'
                }`}
                disabled={loading}
              >
                <span className="font-semibold">USMLE</span>
                <p className="text-xs mt-1 opacity-80">
                  Step 1, 2 CK, Step 3
                </p>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrimaryProduct('kmu');
                  setInterestedCourses([]);
                }}
                className={`p-4 border-2 rounded-lg transition-all ${
                  primaryProduct === 'kmu'
                    ? 'border-[#183a66] bg-[#183a66] text-white'
                    : 'border-gray-300 hover:border-[#183a66]'
                }`}
                disabled={loading}
              >
                <span className="font-semibold">Target Courses</span>
                <p className="text-xs mt-1 opacity-80">
                  Anatomy, Physiology, etc.
                </p>
              </button>
            </div>
          </div>

          {/* Course Interest Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Interested courses (optional)
            </label>
            <div className="grid grid-cols-2 gap-3">
              {availableCourses[primaryProduct].map((course) => (
                <label
                  key={course.id}
                  className="flex items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={interestedCourses.includes(course.id)}
                    onChange={() => handleCourseToggle(course.id)}
                    className="w-4 h-4 text-[#183a66] border-gray-300 rounded focus:ring-[#183a66]"
                    disabled={loading}
                  />
                  <span className="ml-2 text-sm text-gray-700">
                    {course.name}
                  </span>
                </label>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              This helps us show you relevant pricing options
            </p>
          </div>

          {/* Terms & Conditions */}
          <div className="flex items-start">
            <input
              type="checkbox"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              className="w-4 h-4 mt-1 text-[#183a66] border-gray-300 rounded focus:ring-[#183a66]"
              disabled={loading}
            />
            <label className="ml-2 text-sm text-gray-600">
              I agree to the{' '}
              <Link href="/terms" className="text-[#183a66] hover:underline">
                Terms and Conditions
              </Link>{' '}
              and{' '}
              <Link href="/privacy" className="text-[#183a66] hover:underline">
                Privacy Policy
              </Link>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#183a66] hover:bg-[#0f2744] text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        {/* Sign In Link */}
        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Already have an account?{' '}
            <Link
              href="/signin"
              className="text-[#183a66] hover:text-[#0f2744] font-semibold"
            >
              Sign in
            </Link>
          </p>
        </div>

        {/* Back to Home */}
        <div className="mt-4 text-center">
          <Link href="/" className="text-sm text-gray-500 hover:text-gray-700">
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}