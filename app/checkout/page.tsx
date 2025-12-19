'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useProtectedRoute } from '@/lib/use-protected-route';
import { getCoursesByType } from '@/lib/supabase';
import type { Course } from '@/lib/types';

export default function PersonalizedCheckoutPage() {
  const router = useRouter();
  const { user, profile, loading: authLoading } = useProtectedRoute();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'annual'>('annual');
  const [paymentMethod, setPaymentMethod] = useState<string>('');
  const [paymentDetails, setPaymentDetails] = useState({
    accountTitle: '',
    accountNumber: '',
    transactionId: '',
    screenshot: null as File | null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile) {
      loadCourses();
      
      // Pre-select interested courses from signup
      if (user?.user_metadata?.interested_courses) {
        const interestedCourses = user.user_metadata.interested_courses as string[];
        setSelectedCourses(interestedCourses);
      }
    }
  }, [profile, user]);

  const loadCourses = async () => {
    if (!profile?.primary_product) return;
    
    const data = await getCoursesByType(profile.primary_product);
    setCourses(data);
  };

  const paymentMethods = [
    { id: 'ubl', name: 'UBL Bank Transfer', logo: '🏦' },
    { id: 'easypaisa', name: 'Easypaisa', logo: '📱' },
    { id: 'jazzcash', name: 'JazzCash', logo: '💳' },
    { id: 'payoneer', name: 'Payoneer', logo: '💰' },
    { id: 'sadapay', name: 'SadaPay', logo: '📲' },
  ];

  const bankDetails = {
    ubl: {
      title: 'UBL Bank Account',
      accountTitle: 'ZESAB Medical Education',
      accountNumber: '1234-5678-9012-3456',
      iban: 'PK12UNIL0123456789012345',
    },
    easypaisa: {
      title: 'Easypaisa Account',
      accountTitle: 'ZESAB',
      accountNumber: '0300-1234567',
    },
    jazzcash: {
      title: 'JazzCash Account',
      accountTitle: 'ZESAB',
      accountNumber: '0301-9876543',
    },
    payoneer: {
      title: 'Payoneer',
      email: 'payments@zesab.com',
    },
    sadapay: {
      title: 'SadaPay',
      accountTitle: 'ZESAB',
      accountNumber: '0321-5555555',
    },
  };

  const toggleCourse = (courseId: string) => {
    setSelectedCourses((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  };

  const calculateTotal = () => {
    return selectedCourses.reduce((total, courseId) => {
      const course = courses.find((c) => c.id === courseId);
      if (!course) return total;
      return total + (billingPeriod === 'monthly' ? course.price_monthly : course.price_annual);
    }, 0);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPaymentDetails({ ...paymentDetails, screenshot: file });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation
    if (selectedCourses.length === 0) {
      setError('Please select at least one course');
      setLoading(false);
      return;
    }

    if (!paymentMethod) {
      setError('Please select a payment method');
      setLoading(false);
      return;
    }

    if (!paymentDetails.transactionId) {
      setError('Please enter transaction ID');
      setLoading(false);
      return;
    }

    try {
      if (!user) throw new Error('User not authenticated');

      // Create purchase records for each selected course
      const { createPurchase, updateProfile } = await import('@/lib/supabase');
      
      for (const courseId of selectedCourses) {
        const course = courses.find(c => c.id === courseId);
        if (!course) continue;

        const price = billingPeriod === 'monthly' ? course.price_monthly : course.price_annual;
        
        await createPurchase({
          user_id: user.id,
          course_id: courseId,
          amount: price,
          currency: 'PKR',
          status: 'completed', // Auto-approve for testing
          payment_method: paymentMethod,
          transaction_id: paymentDetails.transactionId,
        });
      }

      // Update user's enrolled courses
      const enrolledCourses = [...(profile?.enrolled_courses || []), ...selectedCourses];
      const uniqueEnrolled = [...new Set(enrolledCourses)]; // Remove duplicates

      await updateProfile(user.id, {
        enrolled_courses: uniqueEnrolled,
        subscription_status: 'active'
      });

      // Success - redirect to dashboard
      alert('✅ Courses purchased successfully! Redirecting to dashboard...');
      window.location.href = '/dashboard';
    } catch (err: any) {
      console.error('Payment submission error:', err);
      setError(err.message || 'Failed to process payment');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#183a66] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const total = calculateTotal();
  const selectedPaymentDetails = paymentMethod ? bankDetails[paymentMethod as keyof typeof bankDetails] : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-[#183a66] mb-2">
            Complete Your Purchase
          </h1>
          <p className="text-gray-600">
            Welcome, {profile?.full_name}! Select your courses and payment method.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: Course Selection */}
          <div className="lg:col-span-2 space-y-6">
            {/* Billing Period Toggle */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-[#183a66] mb-4">
                Select Billing Period
              </h2>
              <div className="flex gap-4">
                <button
                  onClick={() => setBillingPeriod('monthly')}
                  className={`flex-1 py-3 rounded-lg font-semibold transition-all ${
                    billingPeriod === 'monthly'
                      ? 'bg-[#183a66] text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Monthly
                </button>
                <button
                  onClick={() => setBillingPeriod('annual')}
                  className={`flex-1 py-3 rounded-lg font-semibold transition-all ${
                    billingPeriod === 'annual'
                      ? 'bg-[#183a66] text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Annual
                  <span className="ml-2 text-xs bg-green-500 text-white px-2 py-1 rounded">
                    Save 50%
                  </span>
                </button>
              </div>
            </div>

            {/* Course Selection */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-[#183a66] mb-4">
                Select Courses
              </h2>
              <div className="space-y-3">
                {courses.map((course) => {
                  const isSelected = selectedCourses.includes(course.id);
                  const price = billingPeriod === 'monthly' ? course.price_monthly : course.price_annual;
                  const savings = billingPeriod === 'annual' ? (course.price_monthly * 12 - course.price_annual) : 0;

                  return (
                    <label
                      key={course.id}
                      className={`flex items-center justify-between p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        isSelected
                          ? 'border-[#183a66] bg-blue-50'
                          : 'border-gray-200 hover:border-[#183a66]'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleCourse(course.id)}
                          className="w-5 h-5 text-[#183a66] rounded focus:ring-[#183a66]"
                        />
                        <div>
                          <h3 className="font-semibold text-gray-900">{course.title}</h3>
                          <p className="text-sm text-gray-600">{course.total_questions} questions</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-[#183a66]">
                          PKR {price * 300}
                        </p>
                        <p className="text-xs text-gray-600">
                          /{billingPeriod === 'monthly' ? 'month' : 'year'}
                        </p>
                        {savings > 0 && (
                          <p className="text-xs text-green-600">
                            Save PKR {savings * 300}
                          </p>
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Payment Method Selection */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-[#183a66] mb-4">
                Select Payment Method
              </h2>
              <div className="grid grid-cols-2 gap-4">
                {paymentMethods.map((method) => (
                  <button
                    key={method.id}
                    onClick={() => setPaymentMethod(method.id)}
                    className={`p-4 border-2 rounded-lg transition-all ${
                      paymentMethod === method.id
                        ? 'border-[#183a66] bg-blue-50'
                        : 'border-gray-200 hover:border-[#183a66]'
                    }`}
                  >
                    <div className="text-3xl mb-2">{method.logo}</div>
                    <p className="font-semibold text-sm">{method.name}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Payment Details */}
            {paymentMethod && selectedPaymentDetails && (
              <div className="bg-amber-50 border-2 border-amber-300 rounded-xl p-6">
                <h3 className="text-lg font-bold text-amber-900 mb-4">
                  📋 {selectedPaymentDetails.title}
                </h3>
                <div className="space-y-2 bg-white p-4 rounded-lg mb-4">
                  {selectedPaymentDetails.accountTitle && (
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-700">Account Title:</span>
                      <span className="font-bold">{selectedPaymentDetails.accountTitle}</span>
                    </div>
                  )}
                  {selectedPaymentDetails.accountNumber && (
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-700">Account Number:</span>
                      <span className="font-bold font-mono">{selectedPaymentDetails.accountNumber}</span>
                    </div>
                  )}
                  {selectedPaymentDetails.iban && (
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-700">IBAN:</span>
                      <span className="font-bold font-mono">{selectedPaymentDetails.iban}</span>
                    </div>
                  )}
                  {selectedPaymentDetails.email && (
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-700">Email:</span>
                      <span className="font-bold">{selectedPaymentDetails.email}</span>
                    </div>
                  )}
                </div>

                {/* Payment Proof Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Transaction ID *
                    </label>
                    <input
                      type="text"
                      value={paymentDetails.transactionId}
                      onChange={(e) =>
                        setPaymentDetails({ ...paymentDetails, transactionId: e.target.value })
                      }
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#183a66]"
                      placeholder="Enter transaction/reference ID"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Upload Payment Screenshot (Optional)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                    />
                  </div>

                  {error && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading || selectedCourses.length === 0}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Processing...' : 'Submit Payment'}
                  </button>

                  <p className="text-xs text-gray-600 text-center">
                    Your courses will be activated within 24 hours after verification
                  </p>
                </form>
              </div>
            )}
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-6">
              <h2 className="text-xl font-bold text-[#183a66] mb-4">
                Order Summary
              </h2>

              {selectedCourses.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  No courses selected
                </p>
              ) : (
                <>
                  <div className="space-y-3 mb-6">
                    {selectedCourses.map((courseId) => {
                      const course = courses.find((c) => c.id === courseId);
                      if (!course) return null;
                      const price = billingPeriod === 'monthly' ? course.price_monthly : course.price_annual;
                      return (
                        <div key={courseId} className="flex justify-between text-sm">
                          <span className="text-gray-700">{course.title}</span>
                          <span className="font-semibold">PKR {price * 300}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="border-t pt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="font-semibold">PKR {total * 300}</span>
                    </div>
                    {billingPeriod === 'annual' && (
                      <div className="flex justify-between text-sm text-green-600">
                        <span>Annual Discount (50%)</span>
                        <span className="font-semibold">-PKR {total * 300}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-lg font-bold text-[#183a66] pt-2 border-t">
                      <span>Total</span>
                      <span>PKR {total * 300}</span>
                    </div>
                    <p className="text-xs text-gray-500 text-center">
                      Billed {billingPeriod}
                    </p>
                  </div>

                  <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                    <p className="text-xs text-blue-900 font-medium mb-2">
                      ✨ What you'll get:
                    </p>
                    <ul className="text-xs text-blue-800 space-y-1">
                      <li>✓ Immediate access after verification</li>
                      <li>✓ All {selectedCourses.length} selected course(s)</li>
                      <li>✓ Progress tracking & analytics</li>
                      <li>✓ Mobile & desktop access</li>
                    </ul>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}