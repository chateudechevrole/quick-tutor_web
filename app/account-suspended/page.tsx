import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function AccountSuspendedPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Get user profile to check if they're actually suspended
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, email, is_active, role')
    .eq('id', user.id)
    .single();

  // If account is active, redirect to appropriate page
  if (profile?.is_active) {
    if (profile.role === 'student') {
      redirect('/student/home');
    } else if (profile.role === 'tutor') {
      redirect('/tutor/dashboard');
    } else if (profile.role === 'admin') {
      redirect('/admin/overview');
    }
  }

  // Sign out handler
  const handleSignOut = async () => {
    'use server';
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-lg shadow-xl p-8 border border-red-200">
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className="bg-red-100 rounded-full p-4">
              <svg
                className="h-16 w-16 text-red-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
          </div>

          {/* Title */}
          <h1 className="text-2xl font-bold text-center text-gray-900 mb-4">
            Account Suspended
          </h1>

          {/* Message */}
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
            <p className="text-sm text-red-800 mb-2">
              <strong>Your account has been suspended by the administration.</strong>
            </p>
            <p className="text-sm text-red-700">
              You currently do not have access to the QuickTutor platform. Your account and data remain intact, but you cannot log in or use any features.
            </p>
          </div>

          {/* Info */}
          <div className="space-y-3 mb-6">
            <div className="flex items-start">
              <svg
                className="h-5 w-5 text-gray-400 mt-0.5 mr-2 flex-shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p className="text-sm text-gray-600">
                Check your notifications for details about why your account was suspended.
              </p>
            </div>

            <div className="flex items-start">
              <svg
                className="h-5 w-5 text-gray-400 mt-0.5 mr-2 flex-shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              <p className="text-sm text-gray-600">
                If you believe this is a mistake, please contact our support team.
              </p>
            </div>
          </div>

          {/* Contact Support */}
          <div className="border-t border-gray-200 pt-6">
            <p className="text-sm font-medium text-gray-900 mb-3">
              Need Help?
            </p>
            <div className="space-y-2">
              <a
                href="mailto:support@quicktutor.com"
                className="flex items-center text-sm text-blue-600 hover:text-blue-800"
              >
                <svg
                  className="h-4 w-4 mr-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                support@quicktutor.com
              </a>
              <p className="text-xs text-gray-500 ml-6">
                Our support team typically responds within 24 hours
              </p>
            </div>
          </div>

          {/* Sign Out Button */}
          <form action={handleSignOut} className="mt-6">
            <button
              type="submit"
              className="w-full bg-gray-800 hover:bg-gray-900 text-white font-medium py-2 px-4 rounded-md transition-colors"
            >
              Sign Out
            </button>
          </form>

          <p className="text-xs text-center text-gray-500 mt-4">
            Account: {profile?.email}
          </p>
        </div>
      </div>
    </div>
  );
}
