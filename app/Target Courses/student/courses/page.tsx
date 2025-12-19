// app/kmu/student/courses/page.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Placeholder data for KMU Block/Subject Courses
const kmuCourses = [
  {
    id: 'kmu-basic-1',
    title: 'Block 1: Basic Sciences Foundation',
    subtitle: 'General Anatomy, Biochemistry, Physiology',
    desc: 'Foundational concepts and high-yield topics for your first block exam.',
    progress: 75, // Example progress percentage
    tag: 'Active',
    link: 'dashboard', // Link to the main dashboard or a course-specific page
    color: 'bg-blue-600',
  },
  {
    id: 'kmu-basic-2',
    title: 'Block 2: Systems Introduction',
    subtitle: 'Histology, Pathology Basics, Microbiology',
    desc: 'Intermediate subjects critical for understanding disease processes.',
    progress: 30,
    tag: 'Active',
    link: 'dashboard',
    color: 'bg-gray-600',
  },
  {
    id: 'kmu-clinical-1',
    title: 'Clinical Rotations Prep',
    subtitle: 'Internal Medicine, Surgery, Pediatrics',
    desc: 'Question banks aligned with early clinical rotations and hospital exams.',
    progress: 0,
    tag: 'Coming Soon',
    link: 'dashboard',
    color: 'bg-amber-600',
  },
];

export default function KmuCoursesPage() {
  // Use the path to ensure all links maintain the /kmu/student context
  const pathname = usePathname();
  const basePath = pathname.split('/').slice(0, 3).join('/'); // /kmu/student

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10">
      <header className="bg-white p-6 rounded-xl shadow mb-8 border-l-4 border-blue-700">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          KMU Course Selection
        </h1>
        <p className="text-gray-600">
          Select a KMU block or subject to view your tailored dashboard, start practice, or track progress.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {kmuCourses.map((course) => (
          <div 
            key={course.id} 
            className={`bg-white rounded-xl shadow-lg border-t-8 ${course.tag === 'Active' ? 'border-blue-500' : 'border-gray-300'} overflow-hidden transition-all hover:shadow-xl`}
          >
            <div className="p-6">
              <div className={`text-xs font-semibold uppercase tracking-wider ${course.color} text-white inline-block px-3 py-1 rounded-full mb-3`}>
                {course.tag}
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">{course.title}</h2>
              <p className="text-sm text-gray-500 mb-4">{course.subtitle}</p>
              <p className="text-gray-700 text-sm mb-6">{course.desc}</p>
            </div>
            
            <div className="bg-gray-50 p-6 border-t border-gray-100">
                <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">Progress:</span>
                    <span className="text-sm font-bold text-blue-600">{course.progress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div 
                        className={`h-2.5 rounded-full ${course.tag === 'Active' ? 'bg-blue-500' : 'bg-gray-400'}`} 
                        style={{ width: `${course.progress}%` }}
                    ></div>
                </div>
                
                <Link href={`${basePath}/${course.link}`} passHref>
                    <button 
                        disabled={course.tag === 'Coming Soon'}
                        className={`mt-4 w-full px-4 py-2 text-sm font-semibold rounded transition-colors ${
                            course.tag === 'Active' 
                                ? 'bg-blue-600 text-white hover:bg-blue-700'
                                : 'bg-gray-300 text-gray-600 cursor-not-allowed'
                        }`}
                    >
                        {course.tag === 'Coming Soon' ? 'Expected Soon' : 'Go to Dashboard'}
                    </button>
                </Link>
            </div>
          </div>
        ))}
      </div>
      
      {/* Back button/Helper link */}
      <div className="mt-10 text-center">
        <Link href="/" className="text-blue-600 hover:text-blue-800 text-sm font-medium">
          ← Return to ZESAB Product Hub
        </Link>
      </div>
    </div>
  );
}