'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function CoursesPage() {
  const router = useRouter();
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  const courses = [
    {
      id: 'step1',
      title: 'Step 1',
      qty: '3,500+',
      color: 'bg-gradient-to-br from-amber-500 to-amber-600',
      desc: 'Foundation of basic medical sciences',
      details: [
        'Detailed explanations',
        'High-yield topics',
        'Performance analytics',
        'Study mode & test mode',
      ],
    },
    {
      id: 'step2',
      title: 'Step 2 CK',
      qty: '4,200+',
      color: 'bg-gradient-to-br from-amber-600 to-amber-700',
      desc: 'Clinical knowledge & patient care',
      details: [
        'Clinical case scenarios',
        'Diagnosis & management',
        'Updated guidelines',
        'Subject-wise breakdown',
      ],
    },
    {
      id: 'step3',
      title: 'Step 3',
      qty: '2,800+',
      color: 'bg-gradient-to-br from-amber-700 to-amber-800',
      desc: 'Clinical practice & patient management',
      details: [
        'Multi-step management',
        'Computer-based cases',
        'Outpatient & emergency',
        'Practice tests included',
      ],
    },
  ];

  const handleStartPractice = (courseId: string) => {
    // Route to practice page with course parameter
    router.push(`/student/dashboard/practice?course=${courseId}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-6 lg:px-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Select Your Course
          </h1>
          <p className="text-lg text-gray-600">
            Choose a course to start practicing questions
          </p>
        </div>

        {/* Course Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div
              key={course.id}
              onMouseEnter={() => setHoveredCard(course.id)}
              onMouseLeave={() => setHoveredCard(null)}
              className={`bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden transition-all duration-200 cursor-pointer ${
                hoveredCard === course.id
                  ? 'transform -translate-y-1 shadow-lg'
                  : ''
              }`}
            >
              {/* Card Header */}
              <div className={`${course.color} p-6 text-white`}>
                <div className="text-xs font-semibold mb-2 text-amber-100">
                  USMLE
                </div>
                <h4 className="text-2xl font-bold mb-2">{course.title}</h4>
                <p className="text-white/90 text-sm">{course.desc}</p>
              </div>

              {/* Card Body */}
              <div className="p-6">
                {/* Question Count */}
                <div className="mb-4 pb-4 border-b border-gray-200">
                  <div className="text-3xl font-bold text-gray-900 mb-1">
                    {course.qty}
                  </div>
                  <div className="text-gray-600 text-xs">Questions</div>
                </div>

                {/* Features List */}
                <ul className="space-y-2 mb-6">
                  {course.details.map((detail, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <svg
                        className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span className="text-gray-700 text-sm">{detail}</span>
                    </li>
                  ))}
                </ul>

                {/* Start Button */}
                <button
                  onClick={() => handleStartPractice(course.id)}
                  className="w-full py-2.5 bg-gray-900 text-white text-sm font-medium rounded hover:bg-gray-800 transition-all"
                >
                  Start Practice
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Info Section */}
        <div className="mt-12 bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            How It Works
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-gray-600">
            <div>
              <div className="font-semibold text-amber-600 mb-1">1. Select Course</div>
              <p>Choose the USMLE step you're preparing for</p>
            </div>
            <div>
              <div className="font-semibold text-amber-600 mb-1">2. Practice Questions</div>
              <p>Work through high-yield questions with detailed explanations</p>
            </div>
            <div>
              <div className="font-semibold text-amber-600 mb-1">3. Track Progress</div>
              <p>Monitor your performance and identify weak areas</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}