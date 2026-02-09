# Admin Moderation System - Quick Reference

## 🚀 Quick Actions

### Send Warning to User
```typescript
import { sendWarningToUser } from '@/lib/actions/admin';

const result = await sendWarningToUser(
  userId,          // User's UUID
  warningMessage,  // Custom warning text
  reportId         // Optional: Report ID
);
```

### Suspend User Account
```typescript
import { suspendUser } from '@/lib/actions/admin';

const result = await suspendUser(
  userId,    // User's UUID
  reason,    // Suspension reason
  reportId   // Optional: Report ID
);
```

### Reactivate User Account
```typescript
import { reactivateUser } from '@/lib/actions/admin';

const result = await reactivateUser(
  userId,  // User's UUID
  note     // Optional: Reactivation note
);
```

## 📋 Admin Workflow

### Handling Reports - Step by Step

1. **Go to Admin → Reports**
2. **Click on pending report**
3. **Review details** (reporter, reported user, reason)
4. **Choose action**:
   - **Minor violation?** → Send Warning
   - **Serious violation?** → Suspend Account
5. **Add admin notes**
6. **Mark as Resolved**

## ⚠️ When to Warn vs Suspend

### Send Warning For:
- ✅ First-time violations
- ✅ Minor rule breaches
- ✅ Unclear intent
- ✅ Correctable behavior

### Suspend Account For:
- 🚫 Repeated violations
- 🚫 Serious violations (harassment, fraud)
- 🚫 Safety concerns
- 🚫 Terms of service violations

## 🔍 Common Queries

### Check if User is Suspended
```sql
SELECT is_active 
FROM profiles 
WHERE id = '[user-uuid]';
```

### Find All Suspended Users
```sql
SELECT id, email, full_name 
FROM profiles 
WHERE is_active = false;
```

### Get User's Warning History
```sql
SELECT title, message, created_at 
FROM notifications 
WHERE user_id = '[user-uuid]' 
  AND type = 'warning'
ORDER BY created_at DESC;
```

## 🎯 Key Features

| Feature | Effect | Reversible? |
|---------|--------|-------------|
| **Warning** | Sends notification to user | N/A |
| **Suspension** | Blocks access, redirects to suspended page | ✅ Yes |
| **Reactivation** | Restores full access | N/A |

## 🛠️ Files Modified

- `lib/actions/admin.ts` - Server actions (331 lines)
- `components/ReportActions.tsx` - UI with modals (~250 lines)
- `app/admin/(protected)/reports/[reportId]/page.tsx` - Props update
- `lib/auth.ts` - Suspension check in requireAuth()
- `app/account-suspended/page.tsx` - Suspended user page

## 🔐 Security

- ✅ All actions verify admin role
- ✅ User validation before actions
- ✅ Action logging
- ✅ Soft delete (data preserved)
- ✅ Server-side enforcement

## 📊 Database Fields

### profiles Table
```
is_active BOOLEAN DEFAULT true
```
- `true` = Active account (can login)
- `false` = Suspended (redirected to suspended page)

### notifications Table
```
type TEXT  -- 'warning', 'info', etc.
```
- Warnings: `type = 'warning'`
- Suspensions: `type = 'warning'` with suspension message
- Reactivations: `type = 'info'`

## 🧪 Quick Test

1. **Create test report**
2. **Send warning** → Check user's notifications
3. **Suspend account** → Try to login as that user
4. **Verify redirect** to /account-suspended
5. **Reactivate** → User can login again

## 🆘 Troubleshooting

| Issue | Solution |
|-------|----------|
| "Unauthorized" error | Check user role is 'admin' |
| User still accessing | Have user logout/login again |
| Modal not showing | Verify reportedUserId prop passed |
| No notification | Check notifications table and RLS policies |

## 📱 User Experience

### What Users See

**When Warned**:
- 📬 Notification in inbox
- ⚠️ Warning icon
- Custom message from admin
- Can still use platform

**When Suspended**:
- 🚫 Cannot login
- Redirected to /account-suspended
- See suspension message
- Can contact support
- Sign out option

**When Reactivated**:
- ✅ Can login normally
- See reactivation notification
- Full access restored

## 🔄 Admin Action Flow

```
Report Created
     ↓
Admin Reviews
     ↓
  Decision
     ├─→ Send Warning → User Notified → Monitor
     │
     └─→ Suspend Account → User Blocked → Appeal?
              ↓
         Reactivate → User Restored
```

## 💡 Best Practices

1. **Always document actions** - Add detailed admin notes
2. **Be specific in messages** - Reference exact violations
3. **Escalate appropriately** - Warn first, suspend for repeats
4. **Preserve evidence** - Keep report details
5. **Monitor repeat offenders** - Track warning history
6. **Handle appeals fairly** - Review case thoroughly

## 📞 Support

**Email**: support@quicktutor.com

**Documentation**: See `ADMIN_MODERATION_SYSTEM.md` for complete guide

---

**Quick Reference v1.0** | Updated: January 2025
