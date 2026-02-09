'use client';

import { useState } from 'react';
import PayoutRequestModal from '@/components/PayoutRequestModal';

interface Payout {
  id: string;
  amount: number;
  status: string;
  bank_name: string;
  bank_account_number: string;
  created_at: string;
  approved_at?: string;
}

interface EarningsClientProps {
  availableBalance: number;
  totalEarnings: number;
  totalWithdrawn: number;
  pendingWithdrawals: number;
  payouts: Payout[];
  hasBankDetails: boolean;
  tutorId: string;
}

export default function EarningsClient({
  availableBalance,
  totalEarnings,
  totalWithdrawn,
  pendingWithdrawals,
  payouts,
  hasBankDetails,
  tutorId
}: EarningsClientProps) {
  const [showPayoutModal, setShowPayoutModal] = useState(false);

  const formatCurrency = (amount: number) => {
    return `RM ${amount.toFixed(2)}`;
  };

  const getStatusBadge = (status: string) => {
    const badges: Record<string, { bg: string; text: string; label: string }> = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pending' },
      approved: { bg: 'bg-green-100', text: 'text-green-800', label: 'Approved' },
      completed: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Completed' },
      rejected: { bg: 'bg-red-100', text: 'text-red-800', label: 'Rejected' }
    };

    const badge = badges[status] || badges.pending;

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${badge.bg} ${badge.text}`}>
        {badge.label}
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Earnings & Payouts</h1>
        <p className="text-gray-600 mt-2">Manage your earnings and request withdrawals</p>
      </div>

      {/* Balance Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
          <p className="text-sm text-gray-600 mb-1">Available Balance</p>
          <p className="text-3xl font-bold text-gray-900">{formatCurrency(availableBalance)}</p>
          <p className="text-xs text-gray-500 mt-2">Ready to withdraw</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
          <p className="text-sm text-gray-600 mb-1">Total Earnings</p>
          <p className="text-3xl font-bold text-gray-900">{formatCurrency(totalEarnings)}</p>
          <p className="text-xs text-gray-500 mt-2">All-time earnings</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500">
          <p className="text-sm text-gray-600 mb-1">Total Withdrawn</p>
          <p className="text-3xl font-bold text-gray-900">{formatCurrency(totalWithdrawn)}</p>
          <p className="text-xs text-gray-500 mt-2">Successfully withdrawn</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-yellow-500">
          <p className="text-sm text-gray-600 mb-1">Pending</p>
          <p className="text-3xl font-bold text-gray-900">{formatCurrency(pendingWithdrawals)}</p>
          <p className="text-xs text-gray-500 mt-2">Under processing</p>
        </div>
      </div>

      {/* Request Payout Button */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Request Withdrawal</h2>
            <p className="text-gray-600">
              Minimum withdrawal amount: <strong>RM 50.00</strong>
            </p>
            {!hasBankDetails && (
              <p className="text-red-600 text-sm mt-2">
                ⚠️ Please add your bank details in your profile before requesting a payout
              </p>
            )}
          </div>
          <button
            onClick={() => setShowPayoutModal(true)}
            disabled={availableBalance < 50 || !hasBankDetails}
            className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
              availableBalance >= 50 && hasBankDetails
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            Request Payout
          </button>
        </div>
      </div>

      {/* Payout History */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Payout History</h2>
        </div>

        {payouts.length === 0 ? (
          <div className="p-12 text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-400 mb-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-gray-600 text-lg font-medium mb-2">No payout history yet</p>
            <p className="text-gray-500 text-sm">
              Once you request a withdrawal, it will appear here
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date Requested
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Bank Details
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Processed Date
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {payouts.map((payout) => (
                  <tr key={payout.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(payout.created_at).toLocaleDateString('en-MY', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-lg font-semibold text-gray-900">
                        {formatCurrency(payout.amount)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {payout.bank_name}
                      <br />
                      <span className="text-xs text-gray-500">
                        {payout.bank_account_number}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(payout.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {payout.approved_at
                        ? new Date(payout.approved_at).toLocaleDateString('en-MY', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })
                        : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Info Box */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">💡 Payout Information</h3>
        <ul className="space-y-2 text-sm text-blue-800">
          <li>✅ Minimum withdrawal amount: RM 50.00</li>
          <li>✅ Processing time: 3-5 business days</li>
          <li>✅ Platform fee (10%) is already deducted from your earnings</li>
          <li>✅ Ensure your bank details are correct to avoid delays</li>
          <li>✅ You can only withdraw from completed and paid classes</li>
        </ul>
      </div>

      {/* Payout Request Modal */}
      {showPayoutModal && (
        <PayoutRequestModal
          isOpen={showPayoutModal}
          onClose={() => setShowPayoutModal(false)}
          tutorId={tutorId}
          currentBalance={availableBalance}
        />
      )}
    </div>
  );
}
