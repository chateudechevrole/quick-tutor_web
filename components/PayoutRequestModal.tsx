'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

interface PayoutRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  tutorId: string;
  currentBalance: number;
}

interface BankDetails {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export default function PayoutRequestModal({
  isOpen,
  onClose,
  tutorId,
  currentBalance,
}: PayoutRequestModalProps) {
  const [amount, setAmount] = useState<string>('');
  const [bankDetails, setBankDetails] = useState<BankDetails>({
    bankName: '',
    accountNumber: '',
    accountHolder: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    if (isOpen) {
      // Reset form when modal opens
      setAmount('');
      setError('');
      setSuccess(false);
      loadBankDetails();
    }
  }, [isOpen]);

  const loadBankDetails = async () => {
    try {
      // Try to load saved bank details from tutor_profiles
      const { data: tutorData } = await supabase
        .from('tutor_profiles')
        .select('bio')
        .eq('id', tutorId)
        .single();

      // You might want to add dedicated bank_details JSONB column to tutor_profiles
      // For now, we'll let tutors enter it each time
    } catch (err) {
      console.error('Error loading bank details:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const requestedAmount = parseFloat(amount);

      // Validation
      if (isNaN(requestedAmount) || requestedAmount <= 0) {
        throw new Error('Please enter a valid amount');
      }

      if (requestedAmount > currentBalance) {
        throw new Error(`Insufficient balance. You can withdraw up to RM ${currentBalance.toFixed(2)}`);
      }

      if (requestedAmount < 50) {
        throw new Error('Minimum withdrawal amount is RM 50.00');
      }

      if (!bankDetails.bankName || !bankDetails.accountNumber || !bankDetails.accountHolder) {
        throw new Error('Please fill in all bank details');
      }

      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Create payout request
      const { data: payoutData, error: payoutError } = await supabase
        .from('payouts')
        .insert({
          tutor_id: tutorId,
          total_earnings: requestedAmount,
          platform_fee_total: requestedAmount * 0.1, // 10% platform fee
          period_start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Last 30 days
          period_end: new Date().toISOString().split('T')[0],
        })
        .select()
        .single();

      if (payoutError) throw payoutError;

      // Create notification for admin
      await supabase.from('notifications').insert({
        user_id: tutorId,
        type: 'payout_requested',
        data: {
          payout_id: payoutData.id,
          amount: requestedAmount,
          bank_details: bankDetails,
          status: 'pending',
        },
        is_read: false,
      });

      // Log audit action
      await supabase.from('audit_logs').insert({
        user_id: tutorId,
        action: 'payout_requested',
        resource_type: 'payout',
        resource_id: payoutData.id,
        metadata: {
          amount: requestedAmount,
          bank_name: bankDetails.bankName,
          account_number: bankDetails.accountNumber.slice(-4), // Only store last 4 digits in audit
        },
      });

      setSuccess(true);
      setTimeout(() => {
        onClose();
        window.location.reload(); // Refresh to update balance
      }, 2000);
    } catch (err: any) {
      console.error('Payout request error:', err);
      setError(err.message || 'Failed to submit payout request');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Request Payout</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
              disabled={loading}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Success Message */}
          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <p className="text-green-800 font-medium">Payout request submitted successfully!</p>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800">{error}</p>
            </div>
          )}

          {/* Available Balance */}
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-medium">Available Balance:</span>
              <span className="text-2xl font-bold text-blue-600">
                RM {currentBalance.toFixed(2)}
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              Minimum withdrawal: RM 50.00
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Withdrawal Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Withdrawal Amount (RM)
              </label>
              <input
                type="number"
                step="0.01"
                min="50"
                max={currentBalance}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter amount"
                required
                disabled={loading || success}
              />
              <p className="text-xs text-gray-500 mt-1">
                10% platform fee will be deducted
              </p>
            </div>

            {/* Bank Details */}
            <div className="border-t pt-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Bank Details</h3>

              {/* Bank Name */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bank Name
                </label>
                <select
                  value={bankDetails.bankName}
                  onChange={(e) => setBankDetails({ ...bankDetails, bankName: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                  disabled={loading || success}
                >
                  <option value="">Select Bank</option>
                  <option value="Maybank">Maybank</option>
                  <option value="CIMB Bank">CIMB Bank</option>
                  <option value="Public Bank">Public Bank</option>
                  <option value="RHB Bank">RHB Bank</option>
                  <option value="Hong Leong Bank">Hong Leong Bank</option>
                  <option value="AmBank">AmBank</option>
                  <option value="Bank Islam">Bank Islam</option>
                  <option value="Bank Rakyat">Bank Rakyat</option>
                  <option value="BSN">BSN</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Account Number */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Account Number
                </label>
                <input
                  type="text"
                  value={bankDetails.accountNumber}
                  onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter account number"
                  required
                  disabled={loading || success}
                />
              </div>

              {/* Account Holder Name */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Account Holder Name
                </label>
                <input
                  type="text"
                  value={bankDetails.accountHolder}
                  onChange={(e) => setBankDetails({ ...bankDetails, accountHolder: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter account holder name"
                  required
                  disabled={loading || success}
                />
              </div>
            </div>

            {/* Processing Note */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                <strong>⏱️ Processing Time:</strong> Payout requests are processed within 3-5 business days. 
                You will receive a notification once approved.
              </p>
            </div>

            {/* Submit Button */}
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:bg-gray-300 disabled:cursor-not-allowed"
                disabled={loading || success}
              >
                {loading ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
