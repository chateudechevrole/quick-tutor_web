'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { sendWarningToUser, suspendUser } from '@/lib/actions/admin';

interface ReportActionsProps {
  reportId: string;
  currentStatus: string;
  adminNotes?: string;
  reportedUserId?: string;
  reportedUserName?: string;
}

export default function ReportActions({ 
  reportId, 
  currentStatus, 
  adminNotes,
  reportedUserId,
  reportedUserName 
}: ReportActionsProps) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [notes, setNotes] = useState(adminNotes || '');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  // Warning modal state
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [warningMessage, setWarningMessage] = useState('');
  
  // Suspension modal state
  const [showSuspendModal, setShowSuspendModal] = useState(false);
  const [suspendReason, setSuspendReason] = useState('');

  const supabase = createClient();

  const updateReport = async (newStatus: string) => {
    if (!confirm(`Are you sure you want to mark this report as ${newStatus.replace('_', ' ')}?`)) return;
    
    setLoading(true);
    setMessage('');

    try {
      const { error } = await supabase
        .from('reports')
        .update({
          status: newStatus,
          admin_notes: notes,
          updated_at: new Date().toISOString(),
        })
        .eq('id', reportId);

      if (error) throw error;

      setStatus(newStatus);
      setMessage('Report updated successfully.');
      router.refresh();
    } catch (err: any) {
      setMessage('Error updating report: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSendWarning = async () => {
    if (!reportedUserId) {
      setMessage('Error: Reported user ID not found');
      return;
    }

    if (!warningMessage.trim()) {
      setMessage('Error: Please enter a warning message');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const result = await sendWarningToUser(reportedUserId, warningMessage, reportId);
      
      if (result.success) {
        setMessage(result.message);
        setShowWarningModal(false);
        setWarningMessage('');
        router.refresh();
      } else {
        setMessage('Error: ' + (result.error || 'Failed to send warning'));
      }
    } catch (err: any) {
      setMessage('Error sending warning: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSuspendUser = async () => {
    if (!reportedUserId) {
      setMessage('Error: Reported user ID not found');
      return;
    }

    if (!suspendReason.trim()) {
      setMessage('Error: Please enter a suspension reason');
      return;
    }

    if (!confirm(`Are you sure you want to SUSPEND ${reportedUserName || 'this user'}? This will deactivate their account.`)) {
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const result = await suspendUser(reportedUserId, suspendReason, reportId);
      
      if (result.success) {
        setMessage(result.message);
        setShowSuspendModal(false);
        setSuspendReason('');
        router.refresh();
      } else {
        setMessage('Error: ' + (result.error || 'Failed to suspend user'));
      }
    } catch (err: any) {
      setMessage('Error suspending user: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Admin Actions</h3>
        
        {message && (
          <div className={`p-3 rounded mb-4 ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
            {message}
          </div>
        )}

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Admin Notes
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="Internal notes regarding this report..."
          />
        </div>

        {/* Report Status Actions */}
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Report Status</h4>
          <div className="flex flex-wrap gap-3">
            {status !== 'in_review' && status !== 'resolved' && status !== 'dismissed' && (
              <button
                onClick={() => updateReport('in_review')}
                disabled={loading}
                className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50"
              >
                Mark In Review
              </button>
            )}
            
            {status !== 'resolved' && (
              <button
                onClick={() => updateReport('resolved')}
                disabled={loading}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50"
              >
                Resolve
              </button>
            )}

            {status !== 'dismissed' && (
              <button
                onClick={() => updateReport('dismissed')}
                disabled={loading}
                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50"
              >
                Dismiss
              </button>
            )}
          </div>
        </div>

        {/* User Moderation Actions */}
        {reportedUserId && (
          <div className="border-t border-gray-300 pt-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">User Actions</h4>
            <p className="text-xs text-gray-500 mb-3">
              Take action against {reportedUserName || 'the reported user'}
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setShowWarningModal(true)}
                disabled={loading}
                className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50 flex items-center gap-2"
              >
                ⚠️ Send Warning
              </button>
              
              <button
                onClick={() => setShowSuspendModal(true)}
                disabled={loading}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50 flex items-center gap-2"
              >
                🚫 Suspend Account
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Warning Modal */}
      {showWarningModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full mx-4 p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Send Warning to {reportedUserName}
            </h3>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Warning Message
              </label>
              <textarea
                value={warningMessage}
                onChange={(e) => setWarningMessage(e.target.value)}
                rows={5}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-orange-500 focus:border-orange-500"
                placeholder="Enter the warning message that will be sent to the user's notification inbox..."
              />
              <p className="text-xs text-gray-500 mt-1">
                This message will appear in the user's notifications with a warning icon.
              </p>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowWarningModal(false);
                  setWarningMessage('');
                }}
                disabled={loading}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleSendWarning}
                disabled={loading || !warningMessage.trim()}
                className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-md text-sm font-medium disabled:opacity-50"
              >
                {loading ? 'Sending...' : 'Send Warning'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Suspend Modal */}
      {showSuspendModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full mx-4 p-6">
            <h3 className="text-xl font-bold text-red-900 mb-4">
              🚫 Suspend Account: {reportedUserName}
            </h3>
            
            <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
              <p className="text-sm text-red-800">
                <strong>Warning:</strong> Suspending this account will:
              </p>
              <ul className="text-sm text-red-700 mt-2 ml-4 list-disc">
                <li>Set their account status to inactive</li>
                <li>Prevent them from logging in</li>
                <li>Send them a suspension notification</li>
                <li>Keep all their data intact (not deleted)</li>
              </ul>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Suspension Reason (Required)
              </label>
              <textarea
                value={suspendReason}
                onChange={(e) => setSuspendReason(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500"
                placeholder="Enter the reason for suspension (this will be shown to the user)..."
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowSuspendModal(false);
                  setSuspendReason('');
                }}
                disabled={loading}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleSuspendUser}
                disabled={loading || !suspendReason.trim()}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md text-sm font-medium disabled:opacity-50"
              >
                {loading ? 'Suspending...' : 'Suspend Account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
