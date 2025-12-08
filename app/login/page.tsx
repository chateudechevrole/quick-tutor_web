'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';

// 1. 我们把原来的组件改名为 "LoginForm" (不再是 default export)
function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Determine role from query param, default to student
  const roleParam = searchParams.get('role');
  const [loginRole, setLoginRole] = useState<'student' | 'tutor'>('student');

  useEffect(() => {
    if (roleParam === 'tutor') {
      setLoginRole('tutor');
    } else {
      setLoginRole('student');
    }
  }, [roleParam]);

  const isTutor = loginRole === 'tutor';
  const themeColor = isTutor ? 'green' : 'blue';
  
  // Dynamic classes based on theme
  const buttonClass = isTutor 
    ? 'bg-green-600 hover:bg-green-700 focus:ring-green-500' 
    : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500';
  const linkClass = isTutor 
    ? 'text-green-600 hover:text-green-800' 
    : 'text-blue-600 hover:text-blue-800';
  const focusRingClass = isTutor
    ? 'focus:ring-green-500 focus:border-green-500'
    : 'focus:ring-blue-500 focus:border-blue-500';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        setError(signInError.message);
        setLoading(false);
        return;
      }

      if (data.user) {
        // Ensure session is available
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session) {
          setError('Session not established. Please try again.');
          setLoading(false);
          return;
        }
        
        // Get user profile to determine role
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .maybeSingle();

        if (profileError) {
          console.error('Profile fetch error:', profileError);
          setError('Failed to load profile. Please try again.');
          setLoading(false);
          return;
        }

        if (profile) {
          // Warn if logging into wrong portal, but allow it (or redirect correctly)
          if (isTutor && profile.role === 'student') {
            // Use student theme/redirect even if they tried tutor login
            router.push('/student/home');
          } else if (!isTutor && profile.role === 'tutor') {
            // Redirect to tutor dashboard
            router.push('/tutor/dashboard');
          } else if (profile.role === 'student') {
            router.push('/student/home');
          } else if (profile.role === 'tutor') {
            router.push('/tutor/dashboard');
          } else if (profile.role === 'admin') {
            router.push('/admin/overview');
          } else {
            router.push('/');
          }
        } else {
          setError('Profile not found. Please contact support.');
          setLoading(false);
        }
      }
    } catch (err) {
      setError('An unexpected error occurred');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className={`mt-6 text-center text-3xl font-extrabold ${isTutor ? 'text-green-900' : 'text-gray-900'}`}>
            {isTutor ? 'Tutor Login' : 'Student Login'}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            {isTutor ? (
              <>
                Not a tutor?{' '}
                <Link href="/login" className="font-medium text-blue-600 hover:text-blue-500">
                  Switch to Student Login
                </Link>
              </>
            ) : (
              <>
                Are you a tutor?{' '}
                <Link href="/login?role=tutor" className="font-medium text-green-600 hover:text-green-500">
                  Switch to Tutor Login
                </Link>
              </>
            )}
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="email" className="sr-only">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className={`appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none ${focusRingClass} focus:z-10 sm:text-sm`}
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className={`appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none ${focusRingClass} focus:z-10 sm:text-sm`}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className={`group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 ${buttonClass}`}
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </div>

          <div className="text-center space-y-2">
            <div>
              <Link href="/" className={linkClass}>
                Back to home
              </Link>
            </div>
            <div>
              <Link href={isTutor ? "/signup?role=tutor" : "/signup"} className={`text-sm ${isTutor ? 'text-green-500' : 'text-blue-500'} hover:underline`}>
                Don&apos;t have an account? Sign up
              </Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

// 2. 这是一个新的包装组件，它是 Default Export
// 它负责告诉 Next.js：“在 LoginForm 加载好参数之前，先显示 Loading”
export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}