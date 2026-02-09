'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function ReapplyButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleReapply = async () => {
    if (!confirm('Are you sure you want to reapply? You will need to upload new documents.')) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.push('/login');
        return;
      }

      // Reset verification status to null (not submitted)
      // Clear document URLs so tutor must upload new ones
      const { error: updateError } = await supabase
        .from('tutor_profiles')
        .update({
          verification_status: null,
          ic_url: null,
          certificate_url: null,
          bank_statement_url: null,
        })
        .eq('id', user.id);

      if (updateError) {
        throw updateError;
      }

      // Refresh to clear cached data, then redirect to documents page
      router.refresh();
      router.push('/tutor/profile/documents');
    } catch (err: any) {
      console.error('Error reapplying:', err);
      setError(err.message || 'Failed to reset application. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
      
      <button
        onClick={handleReapply}
        disabled={loading}
        className="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Processing...' : 'Apply Again'}
      </button>

      <p className="text-sm text-gray-600">
        By clicking &quot;Apply Again&quot;, you will need to upload new verification documents (IC, English Certificate, and Bank Statement).
      </p>
    </div>
  );
}
