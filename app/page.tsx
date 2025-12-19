'use client';

import { useState, useEffect } from 'react';

export default function MainHomePage() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navClasses = `
    fixed top-0 left-0 w-full z-50 transition-all duration-300
    ${
      isScrolled
        ? 'bg-white shadow-md border-b border-gray-200'
        : 'bg-transparent'
    }
  `;

  const logoTextClasses = isScrolled ? 'text-amber-800' : 'text-white';
  const tagLineClasses = isScrolled ? 'text-gray-600' : 'text-gray-200';
  const linkClasses = isScrolled
    ? 'text-gray-700 hover:text-amber-600'
    : 'text-white hover:text-amber-400';
  const buttonOutlineClasses = isScrolled
    ? 'border border-gray-300 text-gray-700 hover:border-amber-600 hover:text-amber-600'
    : 'border border-white text-white hover:bg-white hover:text-gray-900';
  const buttonSolidClasses = isScrolled
    ? 'bg-amber-800 text-white hover:bg-amber-700'
    : 'bg-white text-gray-900 hover:bg-amber-100';

  return (
    <div className="min-h-screen bg-white">
      {/* NAVBAR */}
      <nav className={navClasses}>
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="flex justify-between items-center h-16">
            <div className="flex flex-col justify-center">
              <a
                href="/"
                className={`text-2xl font-bold tracking-tight transition-colors ${logoTextClasses}`}
              >
                ZESAB
              </a>
              <div
                className={`text-[10px] tracking-wide transition-colors ${tagLineClasses}`}
              >
                Click. Learn. Conquer.
              </div>
            </div>

            <div className="hidden md:flex items-center space-x-6">
              <a
                href="#features"
                className={`font-medium text-sm transition-all ${linkClasses}`}
              >
                Features
              </a>
              <a
                href="#products"
                className={`font-medium text-sm transition-all ${linkClasses}`}
              >
                Products
              </a>
              <a
                href="/pricing"
                className={`font-medium text-sm transition-all ${linkClasses}`}
              >
                Pricing
              </a>
              <a
                href="#about"
                className={`font-medium text-sm transition-all ${linkClasses}`}
              >
                About
              </a>
              <a
                href="#contact"
                className={`font-medium text-sm transition-all ${linkClasses}`}
              >
                Contact
              </a>

              <a href="/signin">
                <button
                  className={`px-5 py-2 text-sm font-medium rounded transition-all ${buttonOutlineClasses}`}
                >
                  Sign In
                </button>
              </a>

              <a href="/pricing">
                <button
                  className={`px-5 py-2 text-sm font-medium rounded transition-all ${buttonSolidClasses}`}
                >
                  Get Started
                </button>
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative flex items-end justify-center pt-20 h-screen overflow-hidden pb-40">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('https://i.postimg.cc/t4m9HxTf/vecteezy-asian-male-doctor-with-stethoscope-68437405.jpg')`,
            backgroundPosition: 'center',
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-gray-900/80 to-gray-900/20"></div>
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-6 lg:px-12 text-left">
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
            Master Your Medical
            <span className="block text-amber-500">Board Exams</span>
          </h1>

          <p className="text-lg md:text-xl text-gray-200 mb-8 leading-relaxed max-w-2xl">
            Comprehensive question bank and learning tools designed by expert physicians to help
            you excel in any particular subject of medicine.
            <span className="block text-amber-200">ZESAB is all you need.</span>
          </p>

          <div className="flex gap-4">
            <a href="/pricing">
              <button className="px-8 py-3 bg-amber-800 text-white text-sm font-semibold rounded hover:bg-amber-700 transition-all">
                Get Started
              </button>
            </a>
            <a href="/usmle/demo">
              <button className="px-8 py-3 bg-transparent text-white text-sm font-semibold rounded border border-white hover:bg-white hover:text-gray-900 transition-all">
                View Demo
              </button>
            </a>
          </div>
        </div>
      </section>

      {/* STATS SECTION */}
      <section className="py-16 bg-white border-t border-gray-200">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { number: '10,000+', label: 'High-Yield Questions' },
              { number: '100%', label: 'Blueprint Coverage' },
              { number: '2X', label: 'Faster Review' },
              { number: 'Expert', label: 'Video Explanations' },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-amber-800 mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-600 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Why Choose ZESAB?
              </h2>
              <p className="text-lg text-gray-600 mb-10">
                Everything you need to excel in your medical exams, built by physicians for students.
              </p>

              <div className="space-y-8">
                {[
                  {
                    number: '01',
                    title: 'Comprehensive Coverage',
                    desc: 'All USMLE topics with thousands of high-yield questions.',
                  },
                  {
                    number: '02',
                    title: 'Detailed Explanations',
                    desc: 'Learn the why behind every answer with expert insights.',
                  },
                  {
                    number: '03',
                    title: 'Performance Tracking',
                    desc: 'Advanced analytics to identify and improve weak areas.',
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

            <div className="bg-gradient-to-br from-gray-700 to-gray-600 rounded-lg p-10 text-white">
              <div className="border-l-4 border-amber-600 pl-6">
                <blockquote className="text-2xl leading-relaxed font-light mb-6">
                  "Patients present with symptoms and there is always a cause for that to occur."
                </blockquote>
                <div className="text-sm text-gray-200 font-medium">
                  — ZESAB Philosophy
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How ZESAB Works
            </h2>
            <p className="text-lg text-gray-600">
              A simple, proven approach to mastering your medical exams
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: 'Step 1',
                title: 'Practice',
                desc: 'Work through thousands of high-yield questions covering all exam topics',
              },
              {
                step: 'Step 2',
                title: 'Learn',
                desc: 'Review detailed explanations and video breakdowns for every question',
              },
              {
                step: 'Step 3',
                title: 'Track',
                desc: 'Monitor your progress with advanced analytics and identify weak areas',
              },
            ].map((item, i) => (
              <div key={i} className="text-center p-6">
                <div className="text-amber-800 font-semibold text-sm mb-2">
                  {item.step}
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">
                  {item.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRODUCTS PREVIEW SECTION */}
      <section id="products" className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
              Explore Our Question Banks
            </h2>
            <p className="text-lg text-gray-600">
              Comprehensive preparation for every step of your USMLE journey
            </p>
          </div>

          <div className="bg-gradient-to-br from-amber-900 to-amber-800 rounded-2xl p-12 text-white text-center shadow-xl">
            <div className="max-w-3xl mx-auto">
              <h3 className="text-4xl font-bold mb-4">USMLE Question Banks</h3>
              <p className="text-lg text-amber-100 mb-6">
                Step 1, Step 2 CK, and Step 3 preparation with over 10,000 expert-curated questions
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-10">
                {[
                  { title: 'Step 1', count: '3,500+' },
                  { title: 'Step 2 CK', count: '4,200+' },
                  { title: 'Step 3', count: '2,800+' },
                ].map((step, i) => (
                  <div key={i} className="bg-white/10 backdrop-blur-sm rounded-lg p-6">
                    <div className="text-3xl font-bold mb-1">{step.count}</div>
                    <div className="text-sm text-amber-100">Questions</div>
                    <div className="text-xs text-amber-200 mt-2">{step.title}</div>
                  </div>
                ))}
              </div>

              <a href="/pricing">
                <button className="px-10 py-4 bg-white text-amber-900 text-base font-semibold rounded-lg hover:bg-amber-50 transition-all shadow-lg">
                  View All USMLE Products →
                </button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS SECTION */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Trusted by Medical Students Worldwide
            </h2>
            <p className="text-lg text-gray-600">
              Join thousands of students who have succeeded with ZESAB
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                quote: "ZESAB's explanations helped me understand concepts I struggled with for months. Scored 245 on Step 1!",
                author: "Medical Student",
                role: "Step 1 Candidate",
              },
              {
                quote: "The performance tracking feature was game-changing. I knew exactly where to focus my studies.",
                author: "Medical Student",
                role: "Step 2 CK Candidate",
              },
              {
                quote: "High-quality questions that actually reflect what's on the exam. Worth every penny.",
                author: "Medical Student",
                role: "Step 3 Candidate",
              },
            ].map((testimonial, i) => (
              <div key={i} className="bg-gray-50 rounded-lg p-8 border border-gray-200">
                <div className="text-amber-600 text-4xl mb-4">"</div>
                <p className="text-gray-700 mb-6 leading-relaxed">
                  {testimonial.quote}
                </p>
                <div className="border-t border-gray-300 pt-4">
                  <div className="font-semibold text-gray-900">
                    {testimonial.author}
                  </div>
                  <div className="text-sm text-gray-600">{testimonial.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="py-20 bg-gray-100">
        <div className="max-w-4xl mx-auto px-6 lg:px-12 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Ready to Start Your Journey?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Try ZESAB today with a free demo and see the difference
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/usmle/demo">
              <button className="px-8 py-3 bg-transparent text-gray-900 text-sm font-semibold rounded border border-gray-900 hover:bg-gray-900 hover:text-white transition-all">
                View Free Demo
              </button>
            </a>
            <a href="/pricing">
              <button className="px-8 py-3 bg-amber-800 text-white text-sm font-semibold rounded hover:bg-amber-700 transition-all">
                Get Started Now
              </button>
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="text-xl font-bold text-white mb-3">ZESAB</div>
              <p className="text-gray-400 text-sm leading-relaxed">
                Empowering medical students to achieve their dreams.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-sm">Products</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>
                  <a
                    href="/usmle"
                    className="hover:text-amber-500 transition-colors"
                  >
                    USMLE Step 1
                  </a>
                </li>
                <li>
                  <a
                    href="/usmle"
                    className="hover:text-amber-500 transition-colors"
                  >
                    USMLE Step 2 CK
                  </a>
                </li>
                <li>
                  <a
                    href="/usmle"
                    className="hover:text-amber-500 transition-colors"
                  >
                    USMLE Step 3
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-sm">Company</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>
                  <a
                    href="#about"
                    className="hover:text-amber-500 transition-colors"
                  >
                    About Us
                  </a>
                </li>
                <li>
                  <a
                    href="#contact"
                    className="hover:text-amber-500 transition-colors"
                  >
                    Contact
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="hover:text-amber-500 transition-colors"
                  >
                    Careers
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-sm">Support</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>
                  <a
                    href="#"
                    className="hover:text-amber-500 transition-colors"
                  >
                    Help Center
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="hover:text-amber-500 transition-colors"
                  >
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="hover:text-amber-500 transition-colors"
                  >
                    Privacy Policy
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-6 text-center text-gray-500 text-xs">
            <p className="max-w-4xl mx-auto leading-relaxed mb-3">
              The United States Medical Licensing Examination (USMLE®) is a
              joint program of the Federation of State Medical Boards (FSMB®)
              and the National Board of Medical Examiners (NBME®). FSMB® and
              NBME® are not affiliated with, and do not endorse, ZESAB or any of
              its products or services. USMLE® is a registered trademark of the
              FSMB® and NBME®.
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