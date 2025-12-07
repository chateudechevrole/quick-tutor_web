import { requireRole } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';

export default async function DebugPage() {
  await requireRole('tutor');
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return <div>No user</div>;
  }

  // Try basic query first
  const { data: allBookings, error: allError } = await supabase
    .from('bookings')
    .select('*')
    .eq('tutor_id', user.id);

  // Try query with joins
  const { data: pendingWithJoins, error: joinError } = await supabase
    .from('bookings')
    .select(`
      *,
      student:profiles!student_id (
        full_name
      ),
      student_profile:student_profiles!student_id (
        rating_average,
        rating_count
      )
    `)
    .eq('tutor_id', user.id)
    .eq('status', 'pending');

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Debug Bookings</h1>
      
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-2">User Info:</h2>
        <pre className="bg-gray-100 p-4 rounded overflow-auto">
          {JSON.stringify({ id: user.id, email: user.email }, null, 2)}
        </pre>
      </div>

      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-2">All Bookings (no joins):</h2>
        {allError && <div className="text-red-600 mb-2">Error: {allError.message}</div>}
        <pre className="bg-gray-100 p-4 rounded overflow-auto">
          {JSON.stringify(allBookings, null, 2)}
        </pre>
      </div>

      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-2">Pending Bookings (with joins):</h2>
        {joinError && <div className="text-red-600 mb-2">Error: {joinError.message}</div>}
        <pre className="bg-gray-100 p-4 rounded overflow-auto">
          {JSON.stringify(pendingWithJoins, null, 2)}
        </pre>
      </div>
    </div>
  );
}
