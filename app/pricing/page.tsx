'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';

export default function PricingPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'annual'>('annual');
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const plans = [
    {
      id: 'step1',
      name: 'USMLE Step 1',
      type: 'usmle',
      description: 'Complete Step 1 question bank',
      questions: 4000,
      monthlyPrice: 29,
      annualPrice: 34,
      features: [
        '4,000+ high-yield questions',
        'Detailed explanations',
        'Performance analytics',
        'Timed & tutor modes',
        'Mobile access',
      ],
    },
    {
      id: 'step2ck',
      name: 'USMLE Step 2 CK',
      type: 'usmle',
      description: 'Clinical knowledge question bank',
      questions: 3500,
      monthlyPrice: 99,
      annualPrice: 189,
      features: [
        '3,500+ clinical cases',
        'Detailed explanations',
        'Performance analytics',
        'Timed & tutor modes',
        'Mobile access',
      ],
    },
    {
      id: 'step3',
      name: 'USMLE Step 3',
      type: 'usmle',
      description: 'Final step question bank',
      questions: 2500,
      monthlyPrice: 79,
      annualPrice: 159,
      features: [
        '2,500+ questions',
        'Detailed explanations',
        'Performance analytics',
        'Timed & tutor modes',
        'Mobile access',
      ],
    },
    {
      id: 'bundle',
      name: 'Complete Bundle',
      type: 'bundle',
      description: 'All USMLE Steps + Target Courses',
      questions: 15000,
      monthlyPrice: 199,
      annualPrice: 120,
      popular: true,
      features: [
        '15,000+ total questions',
        'All USMLE Steps (1, 2 CK, 3)',
        'All Target Courses',
        'Unlimited access',
        'Priority support',
        'Save 50%',
      ],
    },
    {
      id: 'anatomy',
      name: 'Anatomy',
      type: 'kmu',
      description: 'Complete anatomy question bank',
      questions: 1000,
      monthlyPrice: 24,
      annualPrice: 29,
      features: [
        '1,000+ anatomy questions',
        'Detailed explanations',
        'Performance analytics',
        'Timed & tutor modes',
        'Mobile access',
      ],
    },
    {
      id: 'physiology',
      name: 'Physiology',
      type: 'kmu',
      description: 'Complete physiology question bank',
      questions: 900,
      monthlyPrice: 3,
      annualPrice: 5,
      features: [
        '900+ physiology questions',
        'Detailed explanations',
        'Performance analytics',
        'Timed & tutor modes',
        'Mobile access',
      ],
    },
    {
      id: 'medicine',
      name: 'Medicine',
      type: 'kmu',
      description: 'Internal medicine question bank',
      questions: 1500,
      monthlyPrice: 24,
      annualPrice: 29,
      features: [
        '1,500+ medicine questions',
        'Detailed explanations',
        'Performance analytics',
        'Timed & tutor modes',
        'Mobile access',
      ],
    },
    {
      id: 'gynecology',
      name: 'Gynecology',
      type: 'kmu',
      description: 'OB/GYN question bank',
      questions: 800,
      monthlyPrice: 24,
      annualPrice: 29,
      features: [
        '800+ gynecology questions',
        'Detailed explanations',
        'Performance analytics',
        'Timed & tutor modes',
        'Mobile access',
      ],
    },
  ];

  const handleSelectPlan = (planId: string) => {
    if (!user) {
      // Redirect to signup if not logged in
      router.push(`/signup?plan=${planId}`);
      return;
    }

    // Add to cart
    const plan = plans.find(p => p.id === planId);
    if (plan) {
      const cartItem = {
        id: plan.id,
        name: plan.name,
        price: billingPeriod === 'monthly' ? plan.monthlyPrice : plan.annualPrice,
        billingPeriod,
        quantity: 1,
      };

      // Get existing cart
      const existingCart = JSON.parse(localStorage.getItem('zesab_cart') || '[]');
      
      // Check if already in cart
      const existingIndex = existingCart.findIndex((item: any) => item.id === planId);
      
      if (existingIndex >= 0) {
        // Update existing item
        existingCart[existingIndex] = cartItem;
      } else {
        // Add new item
        existingCart.push(cartItem);
      }

      localStorage.setItem('zesab_cart', JSON.stringify(existingCart));
      
      // Redirect to cart
      router.push('/payment/cart');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-[#183a66] mb-4">
            Choose Your Plan
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Select the courses that match your preparation goals
          </p>

          {/* Billing Toggle */}
          <div className="inline-flex items-center bg-white rounded-full p-1 shadow-md">
            <button
              onClick={() => setBillingPeriod('monthly')}
              className={`px-8 py-3 rounded-full font-semibold transition-all ${
                billingPeriod === 'monthly'
                  ? 'bg-[#183a66] text-white'
                  : 'text-gray-600 hover:text-[#183a66]'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingPeriod('annual')}
              className={`px-8 py-3 rounded-full font-semibold transition-all ${
                billingPeriod === 'annual'
                  ? 'bg-[#183a66] text-white'
                  : 'text-gray-600 hover:text-[#183a66]'
              }`}
            >
              Annual
              <span className="ml-2 text-xs bg-amber-500 text-white px-2 py-1 rounded-full">
                Save 70%
              </span>
            </button>
          </div>
        </div>

        {/* USMLE Courses */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-[#183a66] mb-6">USMLE Courses</h2>
          <div className="grid md:grid-cols-4 gap-6">
            {plans
              .filter((plan) => plan.type === 'usmle' || plan.type === 'bundle')
              .map((plan) => (
                <div
                  key={plan.id}
                  className={`bg-white rounded-2xl shadow-lg p-8 transition-all hover:shadow-2xl ${
                    plan.popular
                      ? 'ring-4 ring-amber-500 relative'
                      : ''
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                      <span className="bg-amber-500 text-white px-4 py-1 rounded-full text-sm font-semibold">
                        🔥 Most Popular
                      </span>
                    </div>
                  )}

                  <h3 className="text-2xl font-bold text-[#183a66] mb-2">
                    {plan.name}
                  </h3>
                  <p className="text-gray-600 text-sm mb-4">{plan.description}</p>

                  {/* Price */}
                  <div className="mb-6">
                    <span className="text-4xl font-bold text-[#183a66]">
                      ${billingPeriod === 'monthly' ? plan.monthlyPrice : plan.annualPrice}
                    </span>
                    <span className="text-gray-600">
                      /{billingPeriod === 'monthly' ? 'month' : 'year'}
                    </span>
                    {billingPeriod === 'annual' && (
                      <p className="text-sm text-green-600 mt-1">
                        Save ${plan.monthlyPrice * 3 - plan.annualPrice}
                      </p>
                    )}
                  </div>

                  {/* Features */}
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start text-sm text-gray-700">
                        <span className="text-green-500 mr-2">✓</span>
                        {feature}
                      </li>
                    ))}
                  </ul>

                  {/* CTA Button */}
                  <button
                    onClick={() => handleSelectPlan(plan.id)}
                    className={`w-full py-3 rounded-lg font-semibold transition-all ${
                      plan.popular
                        ? 'bg-amber-500 hover:bg-amber-600 text-white'
                        : 'bg-[#183a66] hover:bg-[#0f2744] text-white'
                    }`}
                  >
                    Select Plan
                  </button>
                </div>
              ))}
          </div>
        </div>

        {/* Target Courses (KMU) */}
        <div>
          <h2 className="text-3xl font-bold text-[#183a66] mb-6">Target Courses</h2>
          <div className="grid md:grid-cols-4 gap-6">
            {plans
              .filter((plan) => plan.type === 'kmu')
              .map((plan) => (
                <div
                  key={plan.id}
                  className="bg-white rounded-2xl shadow-lg p-8 transition-all hover:shadow-2xl"
                >
                  <h3 className="text-2xl font-bold text-[#183a66] mb-2">
                    {plan.name}
                  </h3>
                  <p className="text-gray-600 text-sm mb-4">{plan.description}</p>

                  {/* Price */}
                  <div className="mb-6">
                    <span className="text-4xl font-bold text-[#183a66]">
                      ${billingPeriod === 'monthly' ? plan.monthlyPrice : plan.annualPrice}
                    </span>
                    <span className="text-gray-600">
                      /{billingPeriod === 'monthly' ? 'month' : 'year'}
                    </span>
                    {billingPeriod === 'annual' && (
                      <p className="text-sm text-green-600 mt-1">
                        Save ${plan.monthlyPrice * 12 - plan.annualPrice}
                      </p>
                    )}
                  </div>

                  {/* Features */}
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start text-sm text-gray-700">
                        <span className="text-green-500 mr-2">✓</span>
                        {feature}
                      </li>
                    ))}
                  </ul>

                  {/* CTA Button */}
                  <button
                    onClick={() => handleSelectPlan(plan.id)}
                    className="w-full bg-[#183a66] hover:bg-[#0f2744] text-white py-3 rounded-lg font-semibold transition-all"
                  >
                    Select Plan
                  </button>
                </div>
              ))}
          </div>
        </div>

        {/* Back to home */}
        <div className="mt-8 text-center">
          <Link href="/" className="text-[#183a66] hover:underline">
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}