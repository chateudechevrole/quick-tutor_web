'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface PaymentClientProps {
  subscriptionStatus: {
    hasActiveSubscription: boolean;
    subscription?: {
      id: string;
      status: string;
      plan_type: string;
      current_period_end: string | null;
    };
  };
}

export default function PaymentClient({ subscriptionStatus }: PaymentClientProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly' | null>(null);

  const handleSubscribe = async (planType: 'monthly' | 'yearly') => {
    setLoading(true);
    setError('');
    setSelectedPlan(planType);

    try {
      const res = await fetch('/api/payment/create-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planType }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to activate subscription');
      }

      // Payment simulated successfully - refresh page to show updated subscription status
      router.refresh();
      // Small delay to show success message
      setTimeout(() => {
        router.push('/student/home');
      }, 1000);
    } catch (err: any) {
      setError(err.message || 'An error occurred');
      setLoading(false);
    }
  };

  if (subscriptionStatus.hasActiveSubscription) {
    const periodEnd = subscriptionStatus.subscription?.current_period_end
      ? new Date(subscriptionStatus.subscription.current_period_end).toLocaleDateString()
      : 'N/A';

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-green-50 border border-green-200 rounded-lg p-8 text-center">
          <div className="text-6xl mb-4">✅</div>
          <h1 className="text-3xl font-bold text-green-900 mb-4">You&apos;re a Premium Member!</h1>
          <p className="text-green-700 mb-2">
            Your subscription is active ({subscriptionStatus.subscription?.plan_type} plan)
          </p>
          <p className="text-green-600 text-sm mb-6">
            Renews on: {periodEnd}
          </p>
          <Link
            href="/student/home"
            className="inline-block bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Upgrade to Premium</h1>
        <p className="text-xl text-gray-600">
          Unlock access to live human tutors and accelerate your English speaking journey
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6 text-center">
          {error}
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-center">
        <p className="text-blue-800 text-sm">
          💡 <strong>Payment Simulation Mode:</strong> Subscriptions are activated immediately without real payment processing.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {/* Monthly Plan */}
        <div className="bg-white rounded-lg shadow-lg border-2 border-gray-200 p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Monthly Plan</h2>
          <div className="mb-6">
            <span className="text-4xl font-bold text-indigo-600">RM49</span>
            <span className="text-gray-600">/month</span>
          </div>
          <ul className="space-y-3 mb-8 text-gray-700">
            <li className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              Access to all human tutors
            </li>
            <li className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              Unlimited booking requests
            </li>
            <li className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              Priority support
            </li>
            <li className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              Cancel anytime
            </li>
          </ul>
          <button
            onClick={() => handleSubscribe('monthly')}
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50"
          >
            {loading && selectedPlan === 'monthly' ? 'Processing...' : 'Subscribe Monthly'}
          </button>
        </div>

        {/* Yearly Plan */}
        <div className="bg-white rounded-lg shadow-lg border-2 border-indigo-500 p-8 relative">
          <div className="absolute top-0 right-0 bg-indigo-500 text-white px-4 py-1 rounded-bl-lg text-sm font-bold">
            BEST VALUE
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Yearly Plan</h2>
          <div className="mb-6">
            <span className="text-4xl font-bold text-indigo-600">RM490</span>
            <span className="text-gray-600">/year</span>
            <div className="text-sm text-green-600 font-semibold mt-1">
              Save RM98 (2 months free!)
            </div>
          </div>
          <ul className="space-y-3 mb-8 text-gray-700">
            <li className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              Everything in Monthly
            </li>
            <li className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              2 months free
            </li>
            <li className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              Best value for long-term learning
            </li>
          </ul>
          <button
            onClick={() => handleSubscribe('yearly')}
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50"
          >
            {loading && selectedPlan === 'yearly' ? 'Processing...' : 'Subscribe Yearly'}
          </button>
        </div>
      </div>

      <div className="text-center mt-8">
        <Link
          href="/student/home"
          className="text-indigo-600 hover:text-indigo-800 font-medium"
        >
          ← Back to Dashboard
        </Link>
      </div>
    </div>
  );
}

