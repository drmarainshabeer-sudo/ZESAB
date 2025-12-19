'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const email = searchParams.get('email');
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);

  const handleResendEmail = async () => {
    if (!email) return;
    
    setResending(true);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email,
      });

      if (error) throw error;
      
      setResent(true);
      setTimeout(() => setResent(false), 5000);
    } catch (error) {
      console.error('Error resending email:', error);
      alert('Failed to resend email. Please try again.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#183a66] to-[#0f2744] px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 text-center">
        {/* Icon */}
        <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg
            className="w-10 h-10 text-[#183a66]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
        </div>

        {/* Title */}
        <h1 className="text-3xl font-bold text-[#183a66] mb-4">
          Verify Your Email
        </h1>

        {/* Message */}
        <p className="text-gray-600 mb-2">
          We've sent a verification link to:
        </p>
        <p className="text-lg font-semibold text-[#183a66] mb-6">
          {email || 'your email'}
        </p>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-left">
          <p className="text-sm text-blue-900 mb-2 font-medium">
            📧 Check your inbox and click the verification link
          </p>
          <ul className="text-xs text-blue-800 space-y-1 ml-4">
            <li>• The email might take a few minutes to arrive</li>
            <li>• Check your spam/junk folder if you don't see it</li>
            <li>• The link expires in 24 hours</li>
          </ul>
        </div>

        {/* Resend Button */}
        <button
          onClick={handleResendEmail}
          disabled={resending || resent}
          className="w-full bg-[#183a66] hover:bg-[#0f2744] text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed mb-4"
        >
          {resending ? 'Sending...' : resent ? '✓ Email Sent!' : 'Resend Verification Email'}
        </button>

        {/* Already verified */}
        <div className="text-sm text-gray-600 mb-4">
          Already verified?{' '}
          <Link href="/signin" className="text-[#183a66] hover:underline font-semibold">
            Sign in here
          </Link>
        </div>

        {/* Back to home */}
        <Link href="/" className="text-sm text-gray-500 hover:text-gray-700">
          ← Back to home
        </Link>
      </div>
    </div>
  );
}