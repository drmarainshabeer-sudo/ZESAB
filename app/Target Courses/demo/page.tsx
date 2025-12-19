// app/kmu/demo/page.tsx
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function KmuDemoPage() {
  const router = useRouter();

  const startDemo = () => {
    // In a real app, this generates a temp demo ID, pulling 10 KMU questions.
    const demoId = 'kmu_demo_' + Date.now();
    
    // Redirect to the KMU-specific exam runner (or a simplified demo runner)
    router.push(`/kmu/student/exam/${demoId}?mode=demo`);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-xl w-full bg-white rounded-xl shadow-2xl p-10 text-center border-t-8 border-blue-600">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          KMU Curriculum Free Demo
        </h1>
        <p className="text-gray-600 mb-8">
          Experience 10 real questions from our KMU Block Exam question bank. See the subject breakdown, explanations, and our targeted content style.
        </p>

        <div className="grid grid-cols-2 gap-4 text-left mb-10">
            <div>
                <p className="font-semibold text-gray-800">Questions:</p>
                <p className="text-blue-600 text-2xl font-bold">10</p>
            </div>
             <div>
                <p className="font-semibold text-gray-800">Time Limit:</p>
                <p className="text-red-600 text-2xl font-bold">15 min</p>
            </div>
        </div>

        <button
          onClick={startDemo}
          className="w-full px-6 py-3 bg-blue-600 text-white text-lg font-semibold rounded-lg hover:bg-blue-700 transition-colors mb-4"
        >
          Start KMU Demo Quiz
        </button>

        <Link href="/signup" className="text-sm text-gray-500 hover:text-blue-500">
          Already convinced? Sign Up Now →
        </Link>
      </div>
    </div>
  );
}