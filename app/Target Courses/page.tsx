'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function KmuHomePage() {
  const [isScrolled, setIsScrolled] = useState(false);

  // Reusing the scroll effect for dynamic navbar styling
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Adapted classes for consistent look, using Gray/Amber palette
  const navClasses = `
    fixed top-0 left-0 w-full z-50 transition-all duration-300
    ${
      isScrolled
        ? 'bg-white shadow-md border-b border-gray-200'
        : 'bg-transparent'
    }
  `;

  const logoTextClasses = isScrolled ? 'text-gray-900' : 'text-white';
  const tagLineClasses = isScrolled ? 'text-gray-600' : 'text-gray-200';
  const buttonOutlineClasses = isScrolled
    ? 'border border-gray-300 text-gray-700 hover:border-amber-600 hover:text-amber-600'
    : 'border border-white text-white hover:bg-white hover:text-gray-900';
  const buttonSolidClasses = isScrolled
    ? 'bg-amber-800 text-white hover:bg-amber-700'
    : 'bg-white text-gray-900 hover:bg-amber-100';

  // 🌟 FIX APPLIED: Added missing commas to the list.
  const subjectList = [
    'General Anatomy',
    'Macroscopic Anatomy',
    'Histology', 
    'Embryology',
    'Biochemistry',
    'Physiology',
    'Pathology',
    'Pharmacology',
    'Microbiology',
    'Immunology',
    'Gynecology',
    'Eye',
    'ENT',
    'Internal Medicine',
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* NAVBAR */}
      <nav className={navClasses}>
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="flex justify-between items-center h-16">
            <div className="flex flex-col justify-center">
              <Link
                href="/" // Link back to the main product selector page
                className={`text-2xl font-bold tracking-tight transition-colors ${logoTextClasses}`}
              >
                ZESAB
              </Link>
              <div
                className={`text-[10px] tracking-wide transition-colors ${tagLineClasses}`}
              >
                KMU Curriculum Mastery
              </div>
            </div>

            <div className="hidden md:flex items-center space-x-6">
              <a
                href="#subjects"
                className={`font-medium text-sm transition-all ${isScrolled ? 'text-gray-700 hover:text-amber-600' : 'text-white hover:text-amber-400'}`}
              >
                Curriculum
              </a>
              
              <Link href="/signin">
                <button
                  className={`px-5 py-2 text-sm font-medium rounded transition-all ${buttonOutlineClasses}`}
                >
                  Sign In
                </button>
              </Link>

              <Link href="/signup">
                <button
                  className={`px-5 py-2 text-sm font-medium rounded transition-all ${buttonSolidClasses}`}
                >
                  Get Started
                </button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* HERO SECTION - KMU */}
      <section className="relative flex items-center justify-center pt-20 h-screen overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('https://i.postimg.cc/rsB21gW7/kmu-hero.jpg')`, // Placeholder for a KMU-specific or local medical image
            backgroundPosition: 'center',
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-gray-900/80 to-gray-900/60"></div>
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-6 lg:px-12 text-center">
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
            Excel in Your 
            <span className="block text-amber-500">KMU Exams</span>
          </h1>

          <p className="text-lg md:text-xl text-gray-200 mb-8 leading-relaxed max-w-3xl mx-auto">
            The only question bank precisely mapped to the Khyber Medical University curriculum and exam styles.
          </p>

          <div className="flex gap-4 justify-center">
            <a href="#subjects">
              <button className="px-8 py-3 bg-amber-500 text-white text-sm font-semibold rounded hover:bg-amber-600 transition-all">
                Explore Curriculum
              </button>
            </a>
            <a href="/demo">
              <button className="px-8 py-3 bg-transparent text-white text-sm font-semibold rounded border border-white hover:bg-white hover:text-gray-900 transition-all">
                View Demo
              </button>
            </a>
          </div>
        </div>
      </section>

      {/* SUBJECTS SECTION */}
      <section id="subjects" className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <div className="mb-12 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
              Targeted Subject Mastery
            </h2>
            <p className="text-lg text-gray-600">
              Coverage for all pre-clinical and early clinical subjects at KMU.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {subjectList.map((subject, i) => (
              <div
                key={i}
                className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 text-center transition-all duration-200 hover:shadow-lg hover:border-amber-600"
              >
                <div className="text-3xl font-bold text-amber-800 mb-2">
                  {i + 1}
                </div>
                <div className="text-gray-900 font-semibold">{subject}</div>
                <div className="text-gray-500 text-xs mt-1">
                  Topic-level Q&A
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Designed for Your Success
              </h2>
              <p className="text-lg text-gray-600 mb-10">
                Study tools that reflect your professors' focus and local examination styles.
              </p>

              <div className="space-y-8">
                {[
                  {
                    number: '01',
                    title: 'Curriculum-Aligned Content',
                    desc: 'Questions are categorized by KMU’s specific block/course structure, not general systems.',
                  },
                  {
                    number: '02',
                    title: 'Local Case Scenarios',
                    desc: 'Scenarios and clinical cases reflect regional relevance and healthcare practices.',
                  },
                  {
                    number: '03',
                    title: 'Timely Topic Reviews',
                    desc: 'Focus on topics with historically high weighting in past KMU final examinations.',
                  },
                ].map((feature, i) => (
                  <div key={i} className="flex gap-6 group">
                    <div className="flex-shrink-0">
                      <div className="text-amber-800 text-xl font-bold">
                        {feature.number}
                      </div>
                    </div>
                    <div className="border-l-2 border-gray-200 pl-6 group-hover:border-amber-800 transition-colors">
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        {feature.title}
                      </h3>
                      <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-gray-600 to-gray-800 rounded-lg p-10 text-white">
              <div className="border-l-4 border-amber-600 pl-6">
                <blockquote className="text-2xl leading-relaxed font-light mb-6">
                  "It begins not with knowing everything, but with knowing the right things."
                </blockquote>
                <div className="text-sm text-gray-200 font-medium">
                  — ZESAB KMU Prep
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="py-20 bg-gray-100">
        <div className="max-w-4xl mx-auto px-6 lg:px-12 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Ready to Ace Your Next Block Exam?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Get started with a personalized plan for your KMU study schedule.
          </p>

          <a href="/signup">
            <button className="px-8 py-3 bg-amber-800 text-white text-sm font-semibold rounded hover:bg-amber-700 transition-all">
              Sign Up for KMU Access
            </button>
          </a>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          {/* ... (Reused Footer layout) ... */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="text-xl font-bold text-white mb-3">ZESAB</div>
              <p className="text-gray-400 text-sm leading-relaxed">
                Empowering medical students to achieve their dreams.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-sm">Product Lines</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><Link href="/usmle" className="hover:text-amber-500 transition-colors">USMLE QBank</Link></li>
                <li><Link href="/kmu" className="hover:text-amber-500 transition-colors">KMU Prep</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-sm">Company</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><a href="/about" className="hover:text-amber-500 transition-colors">About Us</a></li>
                <li><a href="/contact" className="hover:text-amber-500 transition-colors">Contact</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-sm">Support</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><a href="#" className="hover:text-amber-500 transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-amber-500 transition-colors">Terms & Privacy</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-6 text-center text-gray-500 text-xs">
            <p className="max-w-4xl mx-auto leading-relaxed mb-3">
              KMU Preparation materials are independently developed by ZESAB and are not officially affiliated with or endorsed by Khyber Medical University.
            </p>
            <p className="text-gray-400 text-sm">
              © 2025 ZESAB, LLC. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}