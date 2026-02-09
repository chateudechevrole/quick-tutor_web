'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingId: string;
  tutorName: string;
  amount: number;
  duration: number;
}

type PaymentMethod = 'bank_transfer' | 'online_banking' | 'ewallet';

export default function PaymentModal({
  isOpen,
  onClose,
  bookingId,
  tutorName,
  amount,
  duration,
}: PaymentModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('online_banking');
  const [processing, setProcessing] = useState(false);

  // Bank Transfer State
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountHolder, setAccountHolder] = useState('');

  // Online Banking State
  const [selectedBank, setSelectedBank] = useState('maybank');
  const [bankUsername, setBankUsername] = useState('');
  const [bankPassword, setBankPassword] = useState('');

  // E-Wallet State
  const [selectedEwallet, setSelectedEwallet] = useState('tng');
  const [ewalletPhone, setEwalletPhone] = useState('');
  const [ewalletPin, setEwalletPin] = useState('');

  const handlePayment = async () => {
    setProcessing(true);

    // Simulate payment processing delay (2 seconds)
    await new Promise(resolve => setTimeout(resolve, 2000));

    try {
      const supabase = createClient();

      // Update booking payment status
      const { error } = await supabase
        .from('bookings')
        .update({
          payment_status: 'confirmed',
          payment_method: paymentMethod,
          payment_timestamp: new Date().toISOString(),
          status: 'confirmed',
        })
        .eq('id', bookingId);

      if (error) throw error;

      alert('✅ Payment Successful! Your booking is confirmed.');
      onClose();
      window.location.reload();
    } catch (error) {
      console.error('Payment error:', error);
      alert('❌ Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const isFormValid = () => {
    if (paymentMethod === 'bank_transfer') {
      return bankName && accountNumber && accountHolder;
    } else if (paymentMethod === 'online_banking') {
      return selectedBank && bankUsername && bankPassword;
    } else if (paymentMethod === 'ewallet') {
      return selectedEwallet && ewalletPhone && ewalletPin.length === 6;
    }
    return false;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">💳 Complete Payment</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>

          {/* Booking Summary */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-2">Booking Summary</h3>
            <div className="space-y-1 text-sm text-gray-600">
              <p>Tutor: <span className="font-medium text-gray-900">{tutorName}</span></p>
              <p>Duration: <span className="font-medium text-gray-900">{duration} minutes</span></p>
              <p className="text-xl font-bold text-blue-600 mt-2">
                Total: RM {amount.toFixed(2)}
              </p>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Select Payment Method
            </label>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => setPaymentMethod('bank_transfer')}
                className={`p-4 border-2 rounded-lg transition ${
                  paymentMethod === 'bank_transfer'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="text-3xl mb-2">🏦</div>
                <div className="text-sm font-medium">Bank Transfer</div>
              </button>

              <button
                onClick={() => setPaymentMethod('online_banking')}
                className={`p-4 border-2 rounded-lg transition ${
                  paymentMethod === 'online_banking'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="text-3xl mb-2">💻</div>
                <div className="text-sm font-medium">Online Banking</div>
              </button>

              <button
                onClick={() => setPaymentMethod('ewallet')}
                className={`p-4 border-2 rounded-lg transition ${
                  paymentMethod === 'ewallet'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="text-3xl mb-2">📱</div>
                <div className="text-sm font-medium">E-Wallet</div>
              </button>
            </div>
          </div>

          {/* Bank Transfer Form */}
          {paymentMethod === 'bank_transfer' && (
            <div className="space-y-4 bg-gray-50 p-4 rounded-lg mb-6">
              <h4 className="font-semibold text-gray-900">Bank Transfer Details</h4>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Your Bank Name
                </label>
                <select
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select your bank</option>
                  <option value="maybank">Maybank</option>
                  <option value="cimb">CIMB Bank</option>
                  <option value="public_bank">Public Bank</option>
                  <option value="rhb">RHB Bank</option>
                  <option value="hong_leong">Hong Leong Bank</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Your Account Number
                </label>
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="1234567890"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Account Holder Name
                </label>
                <input
                  type="text"
                  value={accountHolder}
                  onChange={(e) => setAccountHolder(e.target.value)}
                  placeholder="John Doe"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800">
                ℹ️ <strong>Transfer to:</strong> QuickTutor Sdn Bhd<br />
                Bank: Maybank<br />
                Account: 1122334455
              </div>
            </div>
          )}

          {/* Online Banking Form */}
          {paymentMethod === 'online_banking' && (
            <div className="space-y-4 bg-gray-50 p-4 rounded-lg mb-6">
              <h4 className="font-semibold text-gray-900">Online Banking Login</h4>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Your Bank
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {['maybank', 'cimb', 'public_bank', 'rhb'].map((bank) => (
                    <button
                      key={bank}
                      onClick={() => setSelectedBank(bank)}
                      className={`p-3 border-2 rounded-lg text-sm font-medium transition ${
                        selectedBank === bank
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {bank === 'maybank' && '🟡 Maybank2u'}
                      {bank === 'cimb' && '🔴 CIMB Clicks'}
                      {bank === 'public_bank' && '🔵 PBe'}
                      {bank === 'rhb' && '🟢 RHB Now'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Username / Account Number
                </label>
                <input
                  type="text"
                  value={bankUsername}
                  onChange={(e) => setBankUsername(e.target.value)}
                  placeholder="Enter your username"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  value={bankPassword}
                  onChange={(e) => setBankPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
                🔒 Secure connection. Your credentials are encrypted.
              </div>
            </div>
          )}

          {/* E-Wallet Form */}
          {paymentMethod === 'ewallet' && (
            <div className="space-y-4 bg-gray-50 p-4 rounded-lg mb-6">
              <h4 className="font-semibold text-gray-900">E-Wallet Payment</h4>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select E-Wallet
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {['tng', 'grabpay', 'boost', 'shopeepay'].map((wallet) => (
                    <button
                      key={wallet}
                      onClick={() => setSelectedEwallet(wallet)}
                      className={`p-3 border-2 rounded-lg text-sm font-medium transition ${
                        selectedEwallet === wallet
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {wallet === 'tng' && '💙 Touch n Go'}
                      {wallet === 'grabpay' && '💚 GrabPay'}
                      {wallet === 'boost' && '🟠 Boost'}
                      {wallet === 'shopeepay' && '🟠 ShopeePay'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={ewalletPhone}
                  onChange={(e) => setEwalletPhone(e.target.value)}
                  placeholder="+60 12-345 6789"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  6-Digit PIN
                </label>
                <input
                  type="password"
                  value={ewalletPin}
                  onChange={(e) => setEwalletPin(e.target.value.slice(0, 6))}
                  placeholder="••••••"
                  maxLength={6}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-800">
                📱 You'll receive a notification to approve this payment
              </div>
            </div>
          )}

          {/* Simulation Notice */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800 mb-6">
            ⚠️ <strong>Demo Mode:</strong> This is a simulated payment for demonstration purposes. 
            No real money will be transferred.
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={processing}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 disabled:opacity-50 transition"
            >
              Cancel
            </button>
            <button
              onClick={handlePayment}
              disabled={!isFormValid() || processing}
              className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {processing ? '⏳ Processing...' : `Pay RM ${amount.toFixed(2)}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
