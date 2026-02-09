import { requireRole } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import StudentGamificationCard from '@/components/StudentGamificationCard';
import Link from 'next/link';

// Force dynamic rendering to always fetch fresh data
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function StudentProgressPage() {
  await requireRole('student');
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <Link 
          href="/student/home" 
          className="text-blue-600 hover:text-blue-800 flex items-center gap-2 mb-4"
        >
          ← Back to Home
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">My Learning Progress</h1>
      </div>

      <StudentGamificationCard 
        studentId={user.id} 
        showTitle={true} 
      />
    </div>
  );
}
