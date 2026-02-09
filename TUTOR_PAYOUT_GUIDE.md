# 💰 Tutor Payout/Withdrawal System - Quick Guide

## ✅ **System Implemented!**

The tutor payout withdrawal system is now fully functional. Tutors can request payouts (withdrawals) directly from the platform.

---

## 📍 **Where to Access the Payout Feature**

### **Navigation Path:**
1. Login as a **Tutor**
2. Go to your **Dashboard** (`/tutor/dashboard`)
3. Look for the **green "Earnings & Payouts" card** (4th card in the stats section)
4. Click on the card to go to `/tutor/earnings`

### **Dashboard Card:**
The "Earnings & Payouts" appears as a clickable green card in the tutor dashboard

```
┌─────────────────────────────────────────────────────────┐
│  Dashboard                                              │
├─────────────────────────────────────────────────────────┤
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ │
│  │ Classes  │ │ Classes  │ │ Earnings │ │Earnings &│ │
│  │ Today    │ │This Month│ │This Month│ │ Payouts  │ │ ← Click here!
│  │    2     │ │    15    │ │RM 600.00 │ │ 💰       │ │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ │
└─────────────────────────────────────────────────────────┘
```

**Visual:** The card has a green gradient background with a money icon and "View balance & request payout" text

---

## 💵 **Earnings Dashboard Overview**

The `/tutor/earnings` page displays:

### **1. Balance Overview (4 Cards)**
- **Available Balance** (Green) - Money ready to withdraw
- **Total Earnings** (Blue) - All-time earnings from completed classes
- **Total Withdrawn** (Purple) - Successfully withdrawn amount
- **Pending** (Yellow) - Money currently being processed

### **2. Request Payout Button**
- Big blue button: **"Request Payout"**
- Enabled only if:
  - Available balance ≥ RM 50
  - Bank details added in profile
- Disabled states show helpful error messages

### **3. Payout History Table**
Shows all past withdrawal requests with:
- Date Requested
- Amount
- Bank Details
- Status (Pending/Approved/Completed/Rejected)
- Processed Date

---

## 🎯 **How to Request a Payout (Withdrawal)**

### **Step 1: Check Eligibility**
✅ Available balance must be **at least RM 50.00**  
✅ Bank details must be added in profile

### **Step 2: Click "Request Payout" Button**
Opens a modal with:
- Available balance display
- Amount input field
- Bank details form (autofills if already set)
- Platform fee breakdown (10%)

### **Step 3: Fill Out the Form**

```
┌─────────────────────────────────────────┐
│  Request Payout                         │
├─────────────────────────────────────────┤
│  Available Balance: RM 250.00           │
│                                         │
│  Amount to Withdraw: [_______] RM      │
│  (Min: RM 50.00, Max: RM 250.00)       │
│                                         │
│  Bank Name: [Maybank ▼]                │
│  Account Number: [_______________]      │
│  Account Holder: [_______________]      │
│                                         │
│  ─────────────────────────────────      │
│  After 10% Platform Fee                 │
│  You will receive: RM 225.00            │
│                                         │
│  [Cancel]  [Submit Request]             │
└─────────────────────────────────────────┘
```

### **Step 4: Submit**
- Click **"Submit Request"**
- Success message appears
- Admin receives notification
- Request appears in "Payout History" table with status "Pending"

---

## 🔐 **Payout Workflow**

```mermaid
graph LR
    A[Tutor Requests Payout] --> B[Status: Pending]
    B --> C[Admin Reviews]
    C --> D{Approved?}
    D -->|Yes| E[Status: Approved]
    D -->|No| F[Status: Rejected]
    E --> G[Admin Processes Payment]
    G --> H[Status: Completed]
    H --> I[Money Transferred to Bank]
```

**Timeline:**
1. **Tutor Submits** - Instant (status: Pending)
2. **Admin Reviews** - Within 24 hours
3. **Processing** - 3-5 business days (status: Approved)
4. **Completed** - Money in bank account

---

## 📊 **How Earnings Are Calculated**

### **Formula:**
```
Available Balance = Total Earnings - Total Withdrawn - Pending Withdrawals
```

### **Total Earnings:**
Sum of `tutor_earnings` from all bookings where:
- `status = 'completed'`
- `payment_status = 'paid'`

### **Example Calculation:**
```
Class 1: RM 40 (60 min × RM 40/hr)
Class 2: RM 60 (90 min × RM 40/hr)
Class 3: RM 80 (120 min × RM 40/hr)
─────────────────────────────
Total Earnings: RM 180
Previous Withdrawal: -RM 100
Pending Request: -RM 50
─────────────────────────────
Available Balance: RM 30 (cannot withdraw yet - below RM 50)
```

---

## 🏦 **Bank Details Setup**

### **Where to Add Bank Details:**
1. Go to `/tutor/profile`
2. Look for "Bank Account" section
3. Fill in:
   - Bank Name (dropdown)
   - Account Number
   - Account Holder Name

### **Supported Banks:**
- Maybank
- CIMB Bank
- Public Bank
- RHB Bank
- Hong Leong Bank
- AmBank
- Bank Islam
- And more...

---

## 🚨 **Common Issues & Solutions**

### **❌ "Request Payout" Button is Disabled**

**Problem 1:** Available balance less than RM 50
- **Solution:** Complete more classes to earn at least RM 50

**Problem 2:** Bank details not added
- **Solution:** Go to Profile → Add bank account information

**Problem 3:** Tutor not verified
- **Solution:** Wait for admin to verify your application

---

### **❌ "Insufficient balance for withdrawal"**

You're trying to withdraw more than your available balance.

**Solution:** 
- Check your available balance (green card)
- Reduce the withdrawal amount
- Remember: Pending withdrawals are already deducted

---

### **❌ Payout Request Stuck on "Pending"**

**Normal:** Payouts take 3-5 business days to process

**If longer than 5 days:**
1. Check your payout history table
2. If still "Pending" after 7 days, contact admin
3. Admin may need to approve manually

---

## 🧪 **Testing the Payout System (Simulation)**

Since this is a **simulated** payment system for your thesis:

### **How to Test:**

1. **Login as Tutor** (already verified)
2. **Complete a booking:**
   - Accept a student's booking
   - Mark it as "completed"
   - Payment status should be "paid" (simulated)
3. **Check Earnings Page:**
   - Go to `/tutor/earnings`
   - See your earnings reflected in "Total Earnings"
4. **Request Payout:**
   - Click "Request Payout"
   - Enter amount (≥ RM 50)
   - Fill bank details
   - Submit
5. **Admin Approval (Manual):**
   - Login as Admin
   - Go to admin payouts section
   - Approve the request
6. **Check Result:**
   - Login back as Tutor
   - Refresh `/tutor/earnings`
   - Status should change to "Approved"

---

## 📋 **Database Tables Involved**

### **1. `payouts` Table**
Stores withdrawal requests:
```sql
- id (UUID)
- tutor_id (Foreign Key)
- amount (DECIMAL)
- status (pending/approved/rejected/completed)
- bank_name (TEXT)
- bank_account_number (TEXT)
- bank_account_holder (TEXT)
- created_at (TIMESTAMP)
- approved_at (TIMESTAMP)
- approved_by (UUID)
```

### **2. `bookings` Table**
Tracks earnings:
```sql
- tutor_earnings (DECIMAL) - Amount tutor receives
- platform_fee (DECIMAL) - 10% fee
- total_price (DECIMAL) - Student pays
- status (completed)
- payment_status (paid)
```

### **3. `tutor_profiles` Table**
Stores bank details:
```sql
- bank_name (TEXT)
- bank_account_number (TEXT)
- bank_account_holder (TEXT)
```

---

## 📸 **Screenshots Guide for Thesis**

### **Recommended Screenshots:**

1. **Earnings Dashboard**
   - Show 4 balance cards
   - Highlight "Request Payout" button
   - Caption: "Figure X.X: Tutor Earnings Dashboard"

2. **Payout Request Modal**
   - Show form with bank details
   - Highlight fee calculation
   - Caption: "Figure X.X: Payout Request Form"

3. **Payout History Table**
   - Show multiple requests with different statuses
   - Caption: "Figure X.X: Payout History with Status Tracking"

4. **Disabled Button State**
   - Show button disabled with error message
   - Caption: "Figure X.X: Validation - Insufficient Balance"

---

## ✨ **Features Implemented**

✅ **Real-time Balance Calculation** - Auto-calculates from completed bookings  
✅ **Minimum Withdrawal Validation** - Enforces RM 50 minimum  
✅ **Bank Details Verification** - Requires bank info before withdrawal  
✅ **Platform Fee Display** - Shows 10% fee breakdown  
✅ **Payout History** - Complete audit trail with status tracking  
✅ **Admin Notifications** - Alerts admin of new requests  
✅ **Audit Logging** - Records all payout actions  
✅ **Status Badges** - Color-coded status indicators  
✅ **Responsive Design** - Works on mobile and desktop  

---

## 🎓 **For Your Thesis**

### **Chapter 5 (Implementation) - Section: Payment System**

You can document:

**"Tutor Payout Management"**
> "The system implements a comprehensive payout withdrawal feature enabling tutors to request fund transfers to their bank accounts. The earnings dashboard displays real-time balance calculations from completed sessions, with automatic deduction of the 10% platform fee. Tutors can submit withdrawal requests (minimum RM 50) which are routed to administrators for verification and approval within 3-5 business days."

**Key Technical Points:**
- Server-side balance calculation (prevents client manipulation)
- Form validation (amount, bank details)
- Multi-step workflow (Request → Admin Approval → Processing)
- Audit trail with timestamp tracking

---

## 🚀 **Quick Access URLs**

| Page | URL | Description |
|------|-----|-------------|
| Earnings Dashboard | `/tutor/earnings` | Main payout page |
| Tutor Profile | `/tutor/profile` | Add bank details |
| Tutor Dashboard | `/tutor/dashboard` | Earnings summary |

---

**Last Updated:** January 8, 2026  
**System:** QuickTutor Web-Based Tutoring Platform  
**Feature:** Tutor Payout/Withdrawal System  
**Status:** ✅ Fully Functional
