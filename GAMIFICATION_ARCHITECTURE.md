# 🎨 Gamification Module - Visual Architecture

## 📊 System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        QUICKTUTOR APP                           │
└─────────────────────────────────────────────────────────────────┘
                                │
                ┌───────────────┴───────────────┐
                │                               │
         ┌──────▼──────┐                ┌──────▼──────┐
         │   STUDENT   │                │    TUTOR    │
         │    USER     │                │    USER     │
         └──────┬──────┘                └──────┬──────┘
                │                               │
         ┌──────▼──────────────────────────────▼──────┐
         │        CLASSROOM COMPONENT                  │
         │  (ClassroomClient.tsx)                      │
         │                                             │
         │  • Live class session                       │
         │  • Audio call                               │
         │  • Chat messages                            │
         │  • Timer countdown                          │
         │                                             │
         │  [End Class Button] ────────┐               │
         └─────────────────────────────┼───────────────┘
                                       │
                                       │
         ┌─────────────────────────────▼───────────────┐
         │     handleEndClass() Function               │
         │                                             │
         │  1. Update booking status                   │
         │  2. Calculate duration                      │
         │  3. Call updateStudentProgress()   ◄────────┼─── KEY INTEGRATION
         │  4. Show badge modal if earned              │
         └─────────────────────────────┬───────────────┘
                                       │
         ┌─────────────────────────────▼───────────────┐
         │   SERVER ACTION (gamification.ts)           │
         │   updateStudentProgress()                   │
         │                                             │
         │  ┌──────────────────────────────────────┐   │
         │  │ 1. Fetch current progress            │   │
         │  │ 2. Increment classes & minutes       │   │
         │  │ 3. Calculate streak:                 │   │
         │  │    • Same day → keep                 │   │
         │  │    • Yesterday → increment           │   │
         │  │    • Else → reset to 1               │   │
         │  │ 4. Check badge conditions            │   │
         │  │ 5. Update database                   │   │
         │  │ 6. Return new badges                 │   │
         │  └──────────────────────────────────────┘   │
         └─────────────────────────────┬───────────────┘
                                       │
         ┌─────────────────────────────▼───────────────┐
         │         SUPABASE DATABASE                   │
         │                                             │
         │  ┌─────────────────────────────────────┐    │
         │  │  student_progress TABLE             │    │
         │  │                                     │    │
         │  │  • student_id (PK)                  │    │
         │  │  • total_classes_completed          │    │
         │  │  • total_minutes_spoken             │    │
         │  │  • current_streak                   │    │
         │  │  • badges_earned (JSONB)            │    │
         │  │  • last_class_date                  │    │
         │  └─────────────────────────────────────┘    │
         │                                             │
         │  ┌─────────────────────────────────────┐    │
         │  │  TRIGGER: Auto-create row           │    │
         │  │  When: New student signs up         │    │
         │  └─────────────────────────────────────┘    │
         └─────────────────────────────┬───────────────┘
                                       │
         ┌─────────────────────────────▼───────────────┐
         │      STUDENT DASHBOARD                      │
         │   (StudentGamificationCard.tsx)             │
         │                                             │
         │  ┌──────────────────────────────────────┐   │
         │  │  📚 STATS CARDS                      │   │
         │  │  • Total Classes                     │   │
         │  │  • Time Spoken                       │   │
         │  │  • Current Streak 🔥                 │   │
         │  └──────────────────────────────────────┘   │
         │                                             │
         │  ┌──────────────────────────────────────┐   │
         │  │  📊 PROGRESS BAR                     │   │
         │  │  Next Badge: [████████░░] 80%        │   │
         │  └──────────────────────────────────────┘   │
         │                                             │
         │  ┌──────────────────────────────────────┐   │
         │  │  🎖️ BADGE GRID                       │   │
         │  │  [🎯] [💬] [📚] [🔥]                  │   │
         │  │  [🗣️] [⭐] [🏃] [🔒]                  │   │
         │  └──────────────────────────────────────┘   │
         └─────────────────────────────────────────────┘
```

---

## 🎯 Badge Logic Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    BADGE CONSTANTS                          │
│                  (lib/gamification.ts)                      │
│                                                             │
│  const BADGES = [                                           │
│    {                                                        │
│      id: 'first_step',                                      │
│      condition: (stats) => stats.total_classes >= 1        │
│    },                                                       │
│    { ... more badges ... }                                  │
│  ]                                                          │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            │ Referenced by
                            │
┌───────────────────────────▼─────────────────────────────────┐
│               BADGE CHECKING LOGIC                          │
│                                                             │
│  Current Stats:                                             │
│  ├─ total_classes_completed: 5                              │
│  ├─ total_minutes_spoken: 150                               │
│  └─ current_streak: 3                                       │
│                                                             │
│  Previously Earned: ["first_step", "conversation_starter"]  │
│                                                             │
│  Check Each Badge:                                          │
│  ┌──────────────────────────────────────────────┐           │
│  │ Badge: "first_step"                          │           │
│  │ Condition: total_classes >= 1 ✅             │           │
│  │ Already earned? YES → Skip                   │           │
│  └──────────────────────────────────────────────┘           │
│                                                             │
│  ┌──────────────────────────────────────────────┐           │
│  │ Badge: "dedicated_learner"                   │           │
│  │ Condition: total_classes >= 5 ✅             │           │
│  │ Already earned? NO → NEW BADGE! 🎉           │           │
│  └──────────────────────────────────────────────┘           │
│                                                             │
│  ┌──────────────────────────────────────────────┐           │
│  │ Badge: "week_streak"                         │           │
│  │ Condition: current_streak >= 3 ✅            │           │
│  │ Already earned? NO → NEW BADGE! 🎉           │           │
│  └──────────────────────────────────────────────┘           │
│                                                             │
│  Result: [dedicated_learner, week_streak]                   │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            │ Return to
                            │
┌───────────────────────────▼─────────────────────────────────┐
│                 CELEBRATION MODAL                           │
│                                                             │
│    🎉 New Badges Unlocked! 🎉                               │
│                                                             │
│    ┌──────────────────────────────┐                         │
│    │     📚                       │                         │
│    │  Dedicated Learner           │                         │
│    │  Complete 5 classes          │                         │
│    └──────────────────────────────┘                         │
│                                                             │
│    ┌──────────────────────────────┐                         │
│    │     🔥                       │                         │
│    │  Week Streak                 │                         │
│    │  3 consecutive days          │                         │
│    └──────────────────────────────┘                         │
│                                                             │
│         [Awesome! 🚀]                                        │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔄 Streak Calculation Logic

```
┌─────────────────────────────────────────────────────────────┐
│                   STREAK CALCULATOR                         │
└─────────────────────────────────────────────────────────────┘

Input: 
├─ last_class_date: "2024-12-13T10:00:00Z"
├─ current_streak: 5
└─ today: "2024-12-14T15:30:00Z"

┌──────────────────────────────────────────────────────────┐
│ Step 1: Extract dates (ignore time)                     │
├──────────────────────────────────────────────────────────┤
│ last_class_day = Dec 13, 2024                            │
│ today = Dec 14, 2024                                     │
└──────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│ Step 2: Calculate difference                            │
├──────────────────────────────────────────────────────────┤
│ days_diff = today - last_class_day = 1 day              │
└──────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│ Step 3: Apply logic                                     │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  if (days_diff === 0) {                                  │
│    // Same day - already counted                        │
│    new_streak = current_streak  // 5                    │
│  }                                                       │
│  else if (days_diff === 1) {                             │
│    // Yesterday - consecutive!                          │
│    new_streak = current_streak + 1  // 6  ✅            │
│  }                                                       │
│  else {                                                  │
│    // Missed days - reset                               │
│    new_streak = 1                                       │
│  }                                                       │
│                                                          │
└──────────────────────────────────────────────────────────┘

Result: new_streak = 6 🔥
```

### Streak Examples:

```
Example 1: Consecutive Days ✅
Day 1 (Mon): Class → streak = 1
Day 2 (Tue): Class → streak = 2
Day 3 (Wed): Class → streak = 3
Day 4 (Thu): Class → streak = 4

Example 2: Same Day 🔄
Day 1 (Mon 9am): Class → streak = 1
Day 1 (Mon 3pm): Class → streak = 1 (no change)
Day 2 (Tue): Class → streak = 2

Example 3: Missed Day ❌
Day 1 (Mon): Class → streak = 1
Day 2 (Tue): Class → streak = 2
Day 4 (Thu): Class → streak = 1 (reset, missed Wed)

Example 4: Weekend Gap ❌
Day 1 (Fri): Class → streak = 1
Day 2 (Mon): Class → streak = 1 (reset, missed Sat/Sun)
```

---

## 🎨 UI Component Hierarchy

```
StudentGamificationCard
│
├─ Loading State (if loading)
│  └─ Skeleton placeholders
│
├─ Stats Row
│  ├─ Total Classes Card
│  │  ├─ Icon: 📚
│  │  ├─ Label: "Total Classes"
│  │  └─ Value: {total_classes_completed}
│  │
│  ├─ Time Spoken Card
│  │  ├─ Icon: ⏱️
│  │  ├─ Label: "Time Spoken"
│  │  └─ Value: {formatMinutes(total_minutes)}
│  │
│  └─ Current Streak Card
│     ├─ Icon: 🔥
│     ├─ Label: "Current Streak"
│     ├─ Value: {current_streak}
│     └─ Subtext: "X days"
│
├─ Next Badge Progress (if applicable)
│  ├─ Badge Info
│  │  ├─ Icon: {nextBadge.icon}
│  │  ├─ Name: {nextBadge.name}
│  │  └─ Description: {nextBadge.description}
│  │
│  └─ Progress Bar
│     └─ Fill: {progress}%
│
├─ Badge Grid
│  ├─ Header: "Badges (X/8)"
│  │
│  └─ Grid Layout (2x4 responsive)
│     │
│     ├─ For each BADGE:
│     │  │
│     │  ├─ If EARNED:
│     │  │  ├─ Color: badge.color
│     │  │  ├─ Icon: badge.icon
│     │  │  ├─ Name: badge.name
│     │  │  └─ onClick: Show detail modal
│     │  │
│     │  └─ If LOCKED:
│     │     ├─ Color: gray (opacity 50%)
│     │     ├─ Lock icon: 🔒
│     │     ├─ Icon: badge.icon
│     │     ├─ Progress: X%
│     │     └─ onClick: Show detail modal
│
├─ Motivational Message
│  ├─ If no badges: "Complete first class!"
│  ├─ If some badges: "Keep going!"
│  └─ If all badges: "You're amazing!"
│
└─ Badge Detail Modal (conditional)
   └─ If selectedBadge:
      ├─ Overlay (dark)
      ├─ Modal Content
      │  ├─ Icon: {badge.icon}
      │  ├─ Name: {badge.name}
      │  ├─ Description: {badge.description}
      │  │
      │  ├─ If earned:
      │  │  └─ "✅ Badge Earned!"
      │  │
      │  ├─ If locked:
      │  │  ├─ Progress: X%
      │  │  └─ Progress bar
      │  │
      │  └─ [Close Button]
      └─ onClick overlay: Close modal
```

---

## 🗂️ File Relationships

```
ClassroomClient.tsx
│
├─ Imports
│  ├─ updateStudentProgress ← lib/actions/gamification.ts
│  └─ Badge interface ← lib/gamification.ts
│
└─ Uses
   └─ Calls updateStudentProgress() on class end

lib/actions/gamification.ts (Server Action)
│
├─ Imports
│  ├─ Badge ← lib/gamification.ts
│  ├─ StudentProgress ← lib/gamification.ts
│  ├─ findNewBadges ← lib/gamification.ts
│  └─ createClient ← lib/supabase/server.ts
│
└─ Functions
   ├─ updateStudentProgress()
   ├─ getStudentProgress()
   └─ initializeStudentProgress()

lib/gamification.ts (Constants & Types)
│
├─ Exports
│  ├─ Badge interface
│  ├─ StudentStats interface
│  ├─ StudentProgress interface
│  ├─ BADGES constant
│  └─ Helper functions
│
└─ Used by
   ├─ lib/actions/gamification.ts
   └─ components/StudentGamificationCard.tsx

StudentGamificationCard.tsx (UI Component)
│
├─ Imports
│  ├─ Badge ← lib/gamification.ts
│  ├─ BADGES ← lib/gamification.ts
│  ├─ Helper functions ← lib/gamification.ts
│  └─ getStudentProgress ← lib/actions/gamification.ts
│
└─ Props
   └─ studentId: string

Database (student_progress table)
│
├─ Accessed by
│  └─ lib/actions/gamification.ts
│
└─ Triggers
   └─ Auto-create on new student
```

---

## 🔐 Data Flow Security

```
┌─────────────────────────────────────────────────────────────┐
│                    CLIENT SIDE                              │
│  (ClassroomClient.tsx, StudentGamificationCard.tsx)         │
│                                                             │
│  • Can READ own progress                                    │
│  • CANNOT directly UPDATE database                          │
│  • Uses Supabase client with RLS                            │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            │ Calls server action
                            │
┌───────────────────────────▼─────────────────────────────────┐
│                    SERVER SIDE                              │
│        (lib/actions/gamification.ts)                        │
│                                                             │
│  • Validates inputs                                         │
│  • Checks permissions                                       │
│  • Updates database securely                                │
│  • Uses Supabase server client                              │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            │ Executes queries
                            │
┌───────────────────────────▼─────────────────────────────────┐
│                    DATABASE LAYER                           │
│             (Supabase PostgreSQL)                           │
│                                                             │
│  RLS POLICIES:                                              │
│  ├─ Students can view OWN progress only                     │
│  ├─ Students can update OWN progress only                   │
│  ├─ Tutors can view student progress                        │
│  └─ Admins can view all progress                            │
│                                                             │
│  TRIGGERS:                                                  │
│  ├─ Auto-create progress on signup                          │
│  └─ Auto-update timestamps                                  │
└─────────────────────────────────────────────────────────────┘
```

---

## 📱 Responsive Design Breakdown

```
┌─────────────────────────────────────────────────────────────┐
│                      MOBILE (< 768px)                       │
├─────────────────────────────────────────────────────────────┤
│  Stats: 1 column                                            │
│  [Total Classes     ]                                       │
│  [Time Spoken       ]                                       │
│  [Current Streak    ]                                       │
│                                                             │
│  Badges: 2 columns                                          │
│  [🎯] [💬]                                                   │
│  [📚] [🔥]                                                   │
│  [🗣️] [⭐]                                                   │
│  [🏃] [🏆]                                                   │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                  TABLET (768px - 1024px)                    │
├─────────────────────────────────────────────────────────────┤
│  Stats: 3 columns                                           │
│  [Total Classes] [Time Spoken] [Current Streak]             │
│                                                             │
│  Badges: 3 columns                                          │
│  [🎯] [💬] [📚]                                              │
│  [🔥] [🗣️] [⭐]                                              │
│  [🏃] [🏆]                                                   │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    DESKTOP (> 1024px)                       │
├─────────────────────────────────────────────────────────────┤
│  Stats: 3 columns (wider)                                   │
│  [   Total Classes   ] [  Time Spoken   ] [ Current Streak ]│
│                                                             │
│  Badges: 4 columns                                          │
│  [🎯] [💬] [📚] [🔥]                                         │
│  [🗣️] [⭐] [🏃] [🏆]                                         │
└─────────────────────────────────────────────────────────────┘
```

---

This visual guide should help you understand how all the pieces fit together! 🎨✨
