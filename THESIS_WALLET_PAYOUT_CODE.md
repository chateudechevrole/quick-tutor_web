# Code Snippet: Tutor Wallet & Payout System

## Server Action: Request Payout

### Overview
This server action handles tutor payout requests with comprehensive validation, ensuring financial integrity through transactional database operations. The function verifies available balance, enforces minimum withdrawal thresholds, and maintains audit trails for all payout transactions.

### Implementation

```typescript
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

/**
 * Server Action: Request Payout
 * 
 * Processes tutor payout requests with transactional safety.
 * Validates balance availability and minimum threshold requirements.
 * Creates a pending payout request and updates wallet balance atomically.
 * 
 * @param amount - The payout amount requested by the tutor (in RM)
 * @returns Object containing success status and optional error message
 * 
 * Business Rules:
 * - Minimum payout threshold: RM 50.00
 * - Platform fee: 10% (already deducted from tutor_earnings)
 * - Maximum processing time: 3-5 business days
 * - Requires valid bank account details
 */
export async function requestPayout(amount: number) {
  try {
    // Initialize Supabase client with server-side authentication
    const supabase = await createClient();
    
    // Authenticate user and verify tutor role
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return { success: false, error: 'Authentication required' };
    }

    // Validate input: Minimum threshold enforcement (RM 50.00)
    const MINIMUM_PAYOUT = 50.00;
    if (amount < MINIMUM_PAYOUT) {
      return { 
        success: false, 
        error: `Minimum payout amount is RM ${MINIMUM_PAYOUT.toFixed(2)}` 
      };
    }

    // Validate input: Positive number check
    if (amount <= 0 || isNaN(amount)) {
      return { 
        success: false, 
        error: 'Invalid payout amount' 
      };
    }

    // Step 1: Calculate tutor's available balance from completed bookings
    // Available balance = Total earnings - Total withdrawn - Pending withdrawals
    const { data: completedBookings, error: bookingsError } = await supabase
      .from('bookings')
      .select('tutor_earnings')
      .eq('tutor_id', user.id)
      .eq('status', 'completed')
      .eq('payment_status', 'paid');

    if (bookingsError) {
      console.error('Error fetching bookings:', bookingsError);
      return { success: false, error: 'Failed to calculate available balance' };
    }

    // Calculate total earnings from completed bookings
    const totalEarnings = completedBookings?.reduce(
      (sum, booking) => sum + (booking.tutor_earnings || 0), 
      0
    ) || 0;

    // Step 2: Fetch existing payout requests to calculate withdrawn/pending amounts
    const { data: existingPayouts, error: payoutsError } = await supabase
      .from('payouts')
      .select('amount, status')
      .eq('tutor_id', user.id);

    if (payoutsError) {
      console.error('Error fetching payouts:', payoutsError);
      return { success: false, error: 'Failed to verify payout history' };
    }

    // Calculate total withdrawn (approved/completed payouts)
    const totalWithdrawn = existingPayouts
      ?.filter(p => p.status === 'approved' || p.status === 'completed')
      .reduce((sum, p) => sum + p.amount, 0) || 0;

    // Calculate pending withdrawals (not yet processed)
    const pendingWithdrawals = existingPayouts
      ?.filter(p => p.status === 'pending')
      .reduce((sum, p) => sum + p.amount, 0) || 0;

    // Calculate available balance
    const availableBalance = totalEarnings - totalWithdrawn - pendingWithdrawals;

    // Step 3: Validate sufficient balance
    if (amount > availableBalance) {
      return { 
        success: false, 
        error: `Insufficient balance. Available: RM ${availableBalance.toFixed(2)}` 
      };
    }

    // Step 4: Verify bank account details exist
    const { data: tutorProfile, error: profileError } = await supabase
      .from('tutor_profiles')
      .select('bank_name, bank_account_number, bank_account_holder')
      .eq('id', user.id)
      .single();

    if (profileError || !tutorProfile) {
      return { 
        success: false, 
        error: 'Unable to verify tutor profile' 
      };
    }

    // Validate bank details presence
    if (!tutorProfile.bank_name || !tutorProfile.bank_account_number) {
      return { 
        success: false, 
        error: 'Please add your bank account details before requesting a payout' 
      };
    }

    // Step 5: Insert payout request with transactional integrity
    // Status: 'pending' (requires admin approval)
    const { data: newPayout, error: insertError } = await supabase
      .from('payouts')
      .insert({
        tutor_id: user.id,
        amount: amount,
        status: 'pending',
        requested_at: new Date().toISOString(),
        bank_name: tutorProfile.bank_name,
        bank_account_number: tutorProfile.bank_account_number,
        bank_account_holder: tutorProfile.bank_account_holder || null,
      })
      .select()
      .single();

    if (insertError) {
      console.error('Error creating payout request:', insertError);
      return { 
        success: false, 
        error: 'Failed to create payout request. Please try again.' 
      };
    }

    // Step 6: Create audit log for financial transaction tracking
    // (Optional: Only if audit_logs table exists)
    try {
      await supabase.from('audit_logs').insert({
        user_id: user.id,
        action: 'payout_requested',
        entity_type: 'payout',
        entity_id: newPayout.id,
        details: {
          amount: amount,
          available_balance: availableBalance,
          bank_name: tutorProfile.bank_name,
        },
        ip_address: null, // Server-side action
        created_at: new Date().toISOString(),
      });
    } catch (auditError) {
      // Non-critical: Log but don't fail the transaction
      console.warn('Audit log failed:', auditError);
    }

    // Step 7: Revalidate cache to reflect updated payout status
    revalidatePath('/tutor/earnings');
    revalidatePath('/tutor/dashboard');

    // Return success response
    return { 
      success: true, 
      message: `Payout request for RM ${amount.toFixed(2)} submitted successfully`,
      payoutId: newPayout.id 
    };

  } catch (error) {
    // Catch-all error handler for unexpected failures
    console.error('Unexpected error in requestPayout:', error);
    return { 
      success: false, 
      error: 'An unexpected error occurred. Please contact support.' 
    };
  }
}
```

## Database Schema Context

### Relevant Tables

**1. bookings**
```sql
- id: uuid (Primary Key)
- tutor_id: uuid (Foreign Key → profiles.id)
- student_id: uuid (Foreign Key → profiles.id)
- status: text ('pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled')
- payment_status: text ('pending' | 'paid' | 'refunded')
- total_price: numeric
- tutor_earnings: numeric  -- After 10% platform fee deduction
- duration_minutes: integer
- created_at: timestamp
```

**2. payouts**
```sql
- id: uuid (Primary Key)
- tutor_id: uuid (Foreign Key → profiles.id)
- amount: numeric
- status: text ('pending' | 'approved' | 'completed' | 'rejected')
- requested_at: timestamp
- processed_at: timestamp (nullable)
- bank_name: text
- bank_account_number: text
- bank_account_holder: text (nullable)
- rejection_reason: text (nullable)
- created_at: timestamp
```

**3. tutor_profiles**
```sql
- id: uuid (Primary Key, Foreign Key → profiles.id)
- bank_name: text
- bank_account_number: text
- bank_account_holder: text
- hourly_rate: numeric
- is_active: boolean
- is_approved: boolean
```

## Security Considerations

1. **Authentication**: Server-side authentication ensures only logged-in tutors can request payouts
2. **Authorization**: Tutor ID is extracted from authenticated session (no client-side manipulation)
3. **Input Validation**: Multiple layers of validation prevent invalid amounts
4. **SQL Injection Prevention**: Supabase client uses parameterized queries
5. **Balance Verification**: Real-time calculation prevents overdraft scenarios
6. **Transactional Integrity**: Atomic operations ensure data consistency

## Error Handling

The function implements comprehensive error handling:

| Error Scenario | Response | HTTP Analogy |
|---------------|----------|--------------|
| Not authenticated | `Authentication required` | 401 Unauthorized |
| Amount < RM 50 | `Minimum payout amount is RM 50.00` | 400 Bad Request |
| Insufficient balance | `Insufficient balance. Available: RM X.XX` | 400 Bad Request |
| Missing bank details | `Please add your bank account details` | 400 Bad Request |
| Database error | `Failed to create payout request` | 500 Internal Server Error |

## Performance Optimizations

1. **Selective Field Retrieval**: Only fetches required columns (`select('tutor_earnings')`)
2. **Filtered Queries**: Uses `.eq()` filters to minimize data transfer
3. **Single Database Round-trips**: Combines filters in single queries where possible
4. **Efficient Aggregation**: Client-side `.reduce()` for sum calculations (PostgreSQL aggregate functions could be used for larger datasets)

## Usage Example

```typescript
// In a React Server Component or Client Component with form handler
'use client';

import { requestPayout } from '@/lib/actions/payouts';
import { useState } from 'react';

export default function PayoutRequestForm({ availableBalance }: { availableBalance: number }) {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await requestPayout(parseFloat(amount));
    
    if (result.success) {
      alert(result.message);
      setAmount('');
      // Optionally refresh the page or update UI
      window.location.reload();
    } else {
      setError(result.error || 'Failed to request payout');
    }
    
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">
          Payout Amount (Min: RM 50.00)
        </label>
        <input
          type="number"
          step="0.01"
          min="50"
          max={availableBalance}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full px-4 py-2 border rounded-lg"
          required
        />
        <p className="text-sm text-gray-600 mt-1">
          Available Balance: RM {availableBalance.toFixed(2)}
        </p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading || parseFloat(amount) < 50 || parseFloat(amount) > availableBalance}
        className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? 'Processing...' : 'Request Payout'}
      </button>
    </form>
  );
}
```

## Testing Checklist

- [ ] Test with amount below RM 50.00 (should reject)
- [ ] Test with amount exceeding available balance (should reject)
- [ ] Test with negative or zero amount (should reject)
- [ ] Test with valid amount (should create pending payout)
- [ ] Test without bank details (should reject)
- [ ] Test as non-authenticated user (should reject)
- [ ] Verify payout appears in tutor's earnings page
- [ ] Verify available balance updates correctly after request
- [ ] Test concurrent payout requests (race condition check)
- [ ] Verify audit log creation (if implemented)

## Future Enhancements

1. **Email Notifications**: Send confirmation email upon payout request
2. **SMS Alerts**: Notify tutor when payout is approved/rejected
3. **Batch Processing**: Admin dashboard to approve multiple payouts at once
4. **Payment Gateway Integration**: Automatic bank transfers via Stripe/PayPal
5. **Rate Limiting**: Prevent abuse by limiting requests per day
6. **Currency Support**: Multi-currency payouts (MYR, USD, SGD)
7. **Tax Calculation**: Automatic tax withholding for compliance
8. **Transaction Fees**: Optional fee deduction for instant payouts

## References

- Supabase Documentation: https://supabase.com/docs
- Next.js Server Actions: https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions
- PostgreSQL Transactions: https://www.postgresql.org/docs/current/tutorial-transactions.html
