# 📐 Step-by-Step Guide to Draw QuickTutor ERD Diagram

**Project:** QuickTutor - English Speaking Practice Platform  
**Date:** January 5, 2026  
**Tool Recommendations:** Draw.io, Lucidchart, Microsoft Visio, or dbdiagram.io

---

## 🎯 Overview

Your ERD will have:
- **13 Entities (Tables)**
- **28 Relationships (Foreign Keys)**
- **118+ Attributes (Columns)**
- **Cardinality:** 1:1 and 1:N relationships

---

## 📋 STEP 1: Set Up Your Canvas

### Tools You Can Use:
1. **Draw.io (Free)** - https://app.diagrams.net/
2. **Lucidchart (Free for students)** - https://www.lucidchart.com/
3. **dbdiagram.io (Free)** - https://dbdiagram.io/
4. **Microsoft Visio** - Available with Office 365
5. **MySQL Workbench** - Free, auto-generates ERDs

### Canvas Setup:
- **Orientation:** Landscape (A3 or A2 size for printing)
- **Layout:** Top-to-bottom or left-to-right
- **Spacing:** Leave adequate space between entities (at least 2-3 cm)

---

## 📦 STEP 2: Draw All 13 Entities (Tables)

### Entity Box Format (Chen Notation or Crow's Foot):

```
┌─────────────────────┐
│   TABLE_NAME        │  ← Entity Name (Bold, Uppercase)
├─────────────────────┤
│ PK: id              │  ← Primary Key (PK symbol or underline)
│ FK: foreign_key     │  ← Foreign Keys (FK symbol)
├─────────────────────┤
│    attribute1       │  ← Regular Attributes
│    attribute2       │
│    attribute3       │
└─────────────────────┘
```

---

## 📝 STEP 3: List Entities and Their Key Attributes

### Entity 1: **profiles** (Core User Table)
```
┌─────────────────────────┐
│       profiles          │
├─────────────────────────┤
│ PK: id (UUID)           │
├─────────────────────────┤
│     full_name           │
│     email               │
│     role                │
│     is_active           │
│     avatar_url          │
│     created_at          │
│     updated_at          │
└─────────────────────────┘
```
**Position:** Center-top of your diagram (this is the central table)

---

### Entity 2: **tutor_profiles**
```
┌─────────────────────────┐
│    tutor_profiles       │
├─────────────────────────┤
│ PK: id (UUID)           │
│ FK: id → profiles.id    │
├─────────────────────────┤
│     bio                 │
│     subjects[]          │
│     specialization      │
│     hourly_rate         │
│     is_online           │
│     rating_average      │
│     rating_count        │
│     verification_status │
│     ic_url              │
│     certificate_url     │
│     created_at          │
│     updated_at          │
└─────────────────────────┘
```
**Position:** Left side of profiles

---

### Entity 3: **student_profiles**
```
┌─────────────────────────┐
│   student_profiles      │
├─────────────────────────┤
│ PK: id (UUID)           │
│ FK: id → profiles.id    │
├─────────────────────────┤
│     preferred_subjects[]│
│     english_level       │
│     grade_level         │
│     rating_average      │
│     rating_count        │
│     created_at          │
│     updated_at          │
└─────────────────────────┘
```
**Position:** Right side of profiles

---

### Entity 4: **student_progress**
```
┌─────────────────────────┐
│   student_progress      │
├─────────────────────────┤
│ PK: student_id (UUID)   │
│ FK: student_id→profiles │
├─────────────────────────┤
│ total_minutes_spoken    │
│ total_classes_completed │
│ current_streak          │
│ badges_earned (JSONB)   │
│ last_class_date         │
│ created_at              │
│ updated_at              │
└─────────────────────────┘
```
**Position:** Far right, next to student_profiles

---

### Entity 5: **bookings** (Central Session Table)
```
┌─────────────────────────┐
│       bookings          │
├─────────────────────────┤
│ PK: id (UUID)           │
│ FK: student_id→profiles │
│ FK: tutor_id→profiles   │
│ FK: call_started_by→    │
│     profiles            │
├─────────────────────────┤
│     status              │
│     subject             │
│     session_type        │
│     start_time          │
│     end_time            │
│     duration_minutes    │
│     tutor_earnings      │
│     platform_fee        │
│     total_amount        │
│     payment_status      │
│     payment_method      │
│     call_status         │
│     call_started_at     │
│     created_at          │
└─────────────────────────┘
```
**Position:** Center-middle, below profiles

---

### Entity 6: **messages**
```
┌─────────────────────────┐
│       messages          │
├─────────────────────────┤
│ PK: id (UUID)           │
│ FK: booking_id→bookings │
│ FK: sender_id→profiles  │
├─────────────────────────┤
│     content             │
│     type                │
│     created_at          │
└─────────────────────────┘
```
**Position:** Left side of bookings

---

### Entity 7: **booking_reviews**
```
┌─────────────────────────┐
│   booking_reviews       │
├─────────────────────────┤
│ PK: id (UUID)           │
│ FK: booking_id→bookings │
│ FK: student_id→profiles │
│ FK: tutor_id→profiles   │
├─────────────────────────┤
│     rating (1-5)        │
│     comment             │
│     behavior_tags[]     │
│     created_at          │
└─────────────────────────┘
```
**Position:** Right side of bookings

---

### Entity 8: **student_ratings**
```
┌─────────────────────────┐
│   student_ratings       │
├─────────────────────────┤
│ PK: id (UUID)           │
│ FK: booking_id→bookings │
│ FK: tutor_id→profiles   │
│ FK: student_id→profiles │
├─────────────────────────┤
│     rating (1-5)        │
│     behaviors[]         │
│     created_at          │
└─────────────────────────┘
```
**Position:** Far right of bookings

---

### Entity 9: **reports**
```
┌─────────────────────────┐
│       reports           │
├─────────────────────────┤
│ PK: id (UUID)           │
│ FK: created_by_id→      │
│     profiles            │
│ FK: against_user_id→    │
│     profiles            │
│ FK: booking_id→bookings │
├─────────────────────────┤
│     role_of_reporter    │
│     reason              │
│     status              │
│     admin_notes         │
│     created_at          │
│     updated_at          │
└─────────────────────────┘
```
**Position:** Bottom-left

---

### Entity 10: **payouts**
```
┌─────────────────────────┐
│       payouts           │
├─────────────────────────┤
│ PK: id (UUID)           │
│ FK: tutor_id→profiles   │
├─────────────────────────┤
│     total_earnings      │
│     platform_fee_total  │
│     period_start        │
│     period_end          │
│     created_at          │
└─────────────────────────┘
```
**Position:** Bottom-center-left

---

### Entity 11: **subscriptions**
```
┌─────────────────────────┐
│    subscriptions        │
├─────────────────────────┤
│ PK: id (UUID)           │
│ FK: user_id→profiles    │
├─────────────────────────┤
│     status              │
│     plan_type           │
│     payment_reference   │
│     current_period_end  │
│     created_at          │
│     updated_at          │
└─────────────────────────┘
```
**Position:** Bottom-center

---

### Entity 12: **notifications**
```
┌─────────────────────────┐
│    notifications        │
├─────────────────────────┤
│ PK: id (UUID)           │
│ FK: user_id→profiles    │
├─────────────────────────┤
│     type                │
│     data (JSONB)        │
│     is_read             │
│     created_at          │
└─────────────────────────┘
```
**Position:** Bottom-right

---

## 🔗 STEP 4: Draw Relationships (Connect Entities)

### Relationship Types and Arrow Symbols

#### **Crow's Foot Notation (Most Common):**

```
ONE side:        MANY side:
    |                ⟨
    |               / \
    |              /   \
    
Complete notation:
    |—————————|⟨     (One-to-Many)
    |—————————|      (One-to-One)
    ⟨————————⟩       (Many-to-Many - not used in this schema)
```

#### **Chen Notation:**
```
    1        N
   ——— R ———
   
Where R = Relationship diamond
```

#### **IDEF1X Notation:**
```
Solid line = Identifying relationship (child depends on parent)
Dashed line = Non-identifying relationship
```

---

## 🎨 STEP 5: Draw Each Relationship with Correct Cardinality

### Relationship 1: profiles ↔ tutor_profiles (1:1)
```
┌─────────────┐         ┌────────────────┐
│  profiles   │ 1     1 │ tutor_profiles │
│             │—————————│                │
└─────────────┘         └────────────────┘
```
**Arrow Type:** Straight line with | on both ends (1:1)  
**Description:** One profile can be one tutor

---

### Relationship 2: profiles ↔ student_profiles (1:1)
```
┌─────────────┐         ┌─────────────────┐
│  profiles   │ 1     1 │student_profiles │
│             │—————————│                 │
└─────────────┘         └─────────────────┘
```
**Arrow Type:** Straight line with | on both ends (1:1)  
**Description:** One profile can be one student

---

### Relationship 3: profiles ↔ student_progress (1:1)
```
┌─────────────┐         ┌──────────────────┐
│  profiles   │ 1     1 │ student_progress │
│             │—————————│                  │
└─────────────┘         └──────────────────┘
```
**Arrow Type:** Straight line with | on both ends (1:1)  
**Description:** One student has one progress record

---

### Relationship 4: profiles → bookings (as student) (1:N)
```
┌─────────────┐         ┌──────────────┐
│  profiles   │ 1     N │   bookings   │
│  (student)  │————————⟨│              │
└─────────────┘         └──────────────┘
```
**Arrow Type:** Line with | on left, crow's foot (⟨) on right  
**Description:** One student has many bookings  
**Label the line:** "books" or "makes"

---

### Relationship 5: profiles → bookings (as tutor) (1:N)
```
┌─────────────┐         ┌──────────────┐
│  profiles   │ 1     N │   bookings   │
│   (tutor)   │————————⟨│              │
└─────────────┘         └──────────────┘
```
**Arrow Type:** Line with | on left, crow's foot (⟨) on right  
**Description:** One tutor has many bookings  
**Label the line:** "teaches" or "accepts"

---

### Relationship 6: bookings → messages (1:N)
```
┌──────────────┐         ┌──────────────┐
│   bookings   │ 1     N │   messages   │
│              │————————⟨│              │
└──────────────┘         └──────────────┘
```
**Arrow Type:** Line with | on left, crow's foot (⟨) on right  
**Description:** One booking has many messages  
**Label the line:** "contains"

---

### Relationship 7: bookings → booking_reviews (1:1)
```
┌──────────────┐         ┌──────────────────┐
│   bookings   │ 1     1 │ booking_reviews  │
│              │—————————│                  │
└──────────────┘         └──────────────────┘
```
**Arrow Type:** Straight line with | on both ends (1:1)  
**Description:** One booking has one review  
**Label the line:** "receives"

---

### Relationship 8: bookings → student_ratings (1:1)
```
┌──────────────┐         ┌──────────────────┐
│   bookings   │ 1     1 │ student_ratings  │
│              │—————————│                  │
└──────────────┘         └──────────────────┘
```
**Arrow Type:** Straight line with | on both ends (1:1)  
**Description:** One booking has one student rating  
**Label the line:** "receives"

---

### Relationship 9: profiles → reports (as reporter) (1:N)
```
┌─────────────┐         ┌──────────────┐
│  profiles   │ 1     N │   reports    │
│  (reporter) │————————⟨│              │
└─────────────┘         └──────────────┘
```
**Arrow Type:** Line with | on left, crow's foot (⟨) on right  
**Description:** One user can create many reports  
**Label the line:** "creates"

---

### Relationship 10: profiles → reports (as reported user) (1:N)
```
┌─────────────┐         ┌──────────────┐
│  profiles   │ 1     N │   reports    │
│  (reported) │————————⟨│              │
└─────────────┘         └──────────────┘
```
**Arrow Type:** Line with | on left, crow's foot (⟨) on right  
**Description:** One user can be reported many times  
**Label the line:** "is_reported_in"

---

### Relationship 11: profiles → payouts (1:N)
```
┌─────────────┐         ┌──────────────┐
│  profiles   │ 1     N │   payouts    │
│   (tutor)   │————————⟨│              │
└─────────────┘         └──────────────┘
```
**Arrow Type:** Line with | on left, crow's foot (⟨) on right  
**Description:** One tutor has many payouts  
**Label the line:** "receives"

---

### Relationship 12: profiles → subscriptions (1:N)
```
┌─────────────┐         ┌──────────────────┐
│  profiles   │ 1     N │ subscriptions    │
│             │————————⟨│                  │
└─────────────┘         └──────────────────┘
```
**Arrow Type:** Line with | on left, crow's foot (⟨) on right  
**Description:** One user can have many subscriptions  
**Label the line:** "has"

---

### Relationship 13: profiles → notifications (1:N)
```
┌─────────────┐         ┌──────────────────┐
│  profiles   │ 1     N │ notifications    │
│             │————————⟨│                  │
└─────────────┘         └──────────────────┘
```
**Arrow Type:** Line with | on left, crow's foot (⟨) on right  
**Description:** One user receives many notifications  
**Label the line:** "receives"

---

## 🎨 STEP 6: Complete Relationship Summary Table

Create this table to accompany your ERD:

| # | Parent Entity | Child Entity | Cardinality | Relationship Name | Foreign Key |
|---|--------------|--------------|-------------|-------------------|-------------|
| 1 | profiles | tutor_profiles | 1:1 | is_a_tutor | tutor_profiles.id |
| 2 | profiles | student_profiles | 1:1 | is_a_student | student_profiles.id |
| 3 | profiles | student_progress | 1:1 | has_progress | student_progress.student_id |
| 4 | profiles (student) | bookings | 1:N | books | bookings.student_id |
| 5 | profiles (tutor) | bookings | 1:N | teaches | bookings.tutor_id |
| 6 | bookings | messages | 1:N | contains | messages.booking_id |
| 7 | bookings | booking_reviews | 1:1 | receives_review | booking_reviews.booking_id |
| 8 | bookings | student_ratings | 1:1 | receives_rating | student_ratings.booking_id |
| 9 | profiles | booking_reviews | 1:N | writes_reviews | booking_reviews.student_id |
| 10 | profiles | booking_reviews | 1:N | receives_reviews | booking_reviews.tutor_id |
| 11 | profiles | student_ratings | 1:N | gives_ratings | student_ratings.tutor_id |
| 12 | profiles | student_ratings | 1:N | receives_ratings | student_ratings.student_id |
| 13 | profiles | reports (reporter) | 1:N | creates_reports | reports.created_by_id |
| 14 | profiles | reports (reported) | 1:N | is_reported | reports.against_user_id |
| 15 | bookings | reports | 1:N | is_reported_in | reports.booking_id |
| 16 | profiles | payouts | 1:N | receives_payouts | payouts.tutor_id |
| 17 | profiles | subscriptions | 1:N | has_subscriptions | subscriptions.user_id |
| 18 | profiles | notifications | 1:N | receives_notifications | notifications.user_id |
| 19 | profiles | messages | 1:N | sends_messages | messages.sender_id |

**Total: 19+ relationships** (some tables have multiple FKs to same table)

---

## 🎨 STEP 7: Add Visual Enhancements

### Color Coding (Optional but Recommended):
```
User Management:     Light Blue (#E3F2FD)
├─ profiles
├─ tutor_profiles
└─ student_profiles

Booking System:      Light Green (#E8F5E9)
├─ bookings
└─ messages

Rating System:       Light Yellow (#FFF9C4)
├─ booking_reviews
└─ student_ratings

Gamification:        Light Purple (#F3E5F5)
└─ student_progress

Financial:           Light Orange (#FFE0B2)
├─ payouts
└─ subscriptions

Admin & Safety:      Light Red (#FFEBEE)
├─ reports
└─ notifications
```

### Legend Box:
```
┌────────────────────────────────┐
│         LEGEND                 │
├────────────────────────────────┤
│ PK = Primary Key               │
│ FK = Foreign Key               │
│ |——| = One-to-One (1:1)       │
│ |——⟨ = One-to-Many (1:N)      │
│ [] = Array data type           │
│ JSONB = Flexible JSON data     │
└────────────────────────────────┘
```

---

## 📐 STEP 8: Recommended Layout

### Layout Option 1: Hierarchical (Top-to-Bottom)
```
                    [profiles]
                        │
        ┌───────────────┼───────────────┐
        │               │               │
  [tutor_profiles] [student_profiles] [student_progress]
        │               │
        └───────┬───────┘
                │
           [bookings]
                │
    ┌───────────┼───────────┐
    │           │           │
[messages] [booking_reviews] [student_ratings]

Row at bottom:
[reports]  [payouts]  [subscriptions]  [notifications]
```

### Layout Option 2: Radial (profiles in center)
```
                [tutor_profiles]    [student_profiles]
                       │                   │
                       └─────┐     ┐───────┘
                             │     │
                         [profiles]
                             │
              ┌──────────────┼──────────────┐
              │              │              │
        [bookings]    [notifications]  [reports]
              │
    ┌─────────┼─────────┐
    │         │         │
[messages] [reviews] [ratings]
```

### Layout Option 3: Modular (Grouped by function)
```
┌─────────────────────────────────┐
│  USER MANAGEMENT MODULE         │
│  [profiles]                     │
│  [tutor_profiles]               │
│  [student_profiles]             │
└─────────────────────────────────┘
           │
┌─────────────────────────────────┐
│  BOOKING MODULE                 │
│  [bookings] → [messages]        │
└─────────────────────────────────┘
           │
┌─────────────────────────────────┐
│  RATING MODULE                  │
│  [booking_reviews]              │
│  [student_ratings]              │
└─────────────────────────────────┐
```

---

## ✏️ STEP 9: Detailed Drawing Steps (Using Draw.io)

### Step-by-Step in Draw.io:

1. **Open Draw.io**
   - Go to https://app.diagrams.net/
   - Choose "Blank Diagram"
   - Set canvas to A3 landscape

2. **Enable Entity-Relationship Shapes**
   - Click "More Shapes" (bottom-left)
   - Check "Entity Relation"
   - Click "Apply"

3. **Draw First Entity (profiles)**
   - Drag "Entity" shape from left panel
   - Double-click to rename: "profiles"
   - Right-click → "Edit Style" → Set fill color to light blue

4. **Add Attributes**
   - Click the entity box
   - Click the "+" icon or right-click → "Add Row"
   - Type: "PK: id (UUID)"
   - Add more rows for each attribute

5. **Duplicate for Other Entities**
   - Select profiles entity
   - Ctrl+C, Ctrl+V (copy-paste)
   - Rename and reposition
   - Repeat for all 13 entities

6. **Draw Relationships**
   - From left panel, use "Connector" tool
   - Click from parent entity, drag to child entity
   - Right-click line → "Edit Style"
   - Change line endings:
     - Start: `endArrow=none` or `endArrow=ERone`
     - End: `endArrow=ERmany` or `endArrow=ERone`

7. **Add Cardinality Labels**
   - Double-click on the relationship line
   - Type "1" near parent, "N" near child
   - Or use line properties to add labels

8. **Add Relationship Names**
   - Double-click line
   - Type relationship name (e.g., "books", "has")
   - Position above or below line

9. **Add Legend**
   - Insert a text box
   - Type legend content
   - Add border (Format → Border)

10. **Final Touches**
    - Align entities using Format → Align
    - Distribute evenly using Format → Distribute
    - Add title at top: "QuickTutor ERD - English Speaking Platform"
    - Add your name and date

11. **Export**
    - File → Export As → PNG (for documents)
    - File → Export As → PDF (for printing)
    - File → Save (to keep editable .drawio file)

---

## 🔍 STEP 10: Validation Checklist

Before finalizing, check:

- [ ] All 13 entities are drawn
- [ ] All entities have PK clearly marked
- [ ] All foreign keys are marked with "FK:"
- [ ] All relationships are drawn with correct arrows
- [ ] All cardinalities are labeled (1:1, 1:N)
- [ ] Relationship names are added (optional but good)
- [ ] Color coding is consistent (if used)
- [ ] Legend is included
- [ ] Title and date are added
- [ ] No overlapping lines
- [ ] Readable font size (at least 10pt)
- [ ] Proper spacing between entities

---

## 📊 STEP 11: Arrow Head Reference Guide

### Crow's Foot Notation (Recommended for Your Thesis):

```
Symbol    Name           Meaning
──|       One            Exactly one
──⟨       Many           One or more (crow's foot)
──o       Zero or One    Optional one
──o⟨      Zero or Many   Optional many
```

### Example Combinations:
```
|————————|      One-to-One (mandatory both sides)
|————————⟨     One-to-Many (one parent, many children)
o————————o     Zero-or-One-to-Zero-or-One (both optional)
o————————⟨     Zero-or-One-to-Many
|————————o⟨    One-to-Zero-or-Many
```

### For QuickTutor, You'll Use:
```
|————————|      For 1:1 relationships (profiles ↔ tutor_profiles)
|————————⟨     For 1:N relationships (profiles → bookings)
```

---

## 🎯 STEP 12: Key Relationships to Highlight

### Most Important Relationships (Draw These Boldly):

1. **profiles → bookings** (Two relationships: as student and as tutor)
   - Use different colors or line styles
   - Label clearly: "books (student)" and "teaches (tutor)"

2. **bookings → booking_reviews** (1:1)
   - This shows the rating system
   - Add note: "One review per booking"

3. **bookings → messages** (1:N)
   - Shows chat functionality
   - Add note: "Real-time chat during session"

4. **profiles → student_progress** (1:1)
   - Shows gamification
   - Add note: "Auto-created for students"

---

## 📋 STEP 13: Create Supporting Documentation

### Document 1: Entity Description Table
| Entity Name | Description | Key Attributes |
|------------|-------------|----------------|
| profiles | User accounts | id, email, role |
| tutor_profiles | Tutor details | hourly_rate, rating, verification |
| student_profiles | Student details | english_level, grade |
| bookings | Session appointments | status, payment, timing |
| ... | ... | ... |

### Document 2: Relationship Table (Already provided in Step 6)

### Document 3: Attribute Data Dictionary (Use your COMPLETE_DATA_DICTIONARY.md)

---

## 🎨 STEP 14: Professional Tips

### Do's:
✅ Keep entities aligned (use grid snapping)  
✅ Use consistent naming (PK, FK labels)  
✅ Color code by module  
✅ Add page number if multiple pages  
✅ Include database name and version  
✅ Use professional fonts (Arial, Helvetica)  
✅ Export in high resolution (300 DPI for printing)  

### Don'ts:
❌ Don't cross relationship lines unnecessarily  
❌ Don't use too many colors (max 6)  
❌ Don't make text too small (min 10pt)  
❌ Don't forget to show FK constraints  
❌ Don't mix notation styles (pick one: Crow's Foot or Chen)  
❌ Don't forget mandatory/optional indicators  

---

## 🎓 For Your Thesis

### Include These Sections:

**1. ERD Diagram (Full page or A3 size)**
- Main visual diagram

**2. Entity-Relationship Table (from Step 6)**
- List of all relationships

**3. Normalization Explanation**
- Explain why 1:1 vs 1:N
- Explain absence of M:N (many-to-many)

**4. Cardinality Justification**
- Why profiles ↔ tutor_profiles is 1:1
- Why profiles → bookings is 1:N

**5. Key Insights**
- "The database uses 13 entities with 28 foreign key relationships"
- "All relationships are either 1:1 or 1:N (fully normalized)"
- "Central entity 'profiles' connects to 10 other tables"
- "Two-way rating system (students rate tutors, tutors rate students)"

---

## 📐 Example: Complete profiles Entity Box

```
┌─────────────────────────────────────────┐
│              profiles                   │  ← Bold, centered
├─────────────────────────────────────────┤
│ PK: id                    UUID          │  ← Primary Key
├─────────────────────────────────────────┤
│     full_name             TEXT          │  ← Regular attributes
│     email                 TEXT (unique) │
│     role                  TEXT          │
│     is_active             BOOLEAN       │
│     avatar_url            TEXT          │
│     created_at            TIMESTAMPTZ   │
│     updated_at            TIMESTAMPTZ   │
└─────────────────────────────────────────┘
```

**Optional: Add data types in second column**

---

## 🚀 Quick Start Template

If you're using dbdiagram.io, you can paste this code:

```sql
Table profiles {
  id UUID [pk]
  full_name TEXT
  email TEXT [unique]
  role TEXT
  is_active BOOLEAN
  created_at TIMESTAMPTZ
}

Table tutor_profiles {
  id UUID [pk, ref: - profiles.id]
  bio TEXT
  hourly_rate DECIMAL
  rating_average DECIMAL
}

Table student_profiles {
  id UUID [pk, ref: - profiles.id]
  english_level TEXT
  grade_level TEXT
}

Table bookings {
  id UUID [pk]
  student_id UUID [ref: > profiles.id]
  tutor_id UUID [ref: > profiles.id]
  status TEXT
  created_at TIMESTAMPTZ
}

// Add more tables similarly...
```

Then click "Export" → "Export to PNG/PDF"

---

## ✅ Final Checklist

- [ ] All 13 entities drawn with clear boxes
- [ ] All 28 relationships drawn with correct arrows
- [ ] All Primary Keys marked (PK)
- [ ] All Foreign Keys marked (FK)
- [ ] Cardinality labeled on all relationships (1:1, 1:N)
- [ ] Color coding applied (optional but recommended)
- [ ] Legend included
- [ ] Title added: "QuickTutor ERD"
- [ ] Your name and date added
- [ ] Exported in high resolution
- [ ] No overlapping elements
- [ ] Readable font sizes
- [ ] Supporting tables created
- [ ] Ready for thesis inclusion

---

**Time Estimate:**
- Manual drawing (Draw.io): 2-3 hours
- Auto-generation (dbdiagram.io): 30-60 minutes
- Refinement and styling: 1-2 hours

**Total:** 3-5 hours for a professional ERD diagram

Good luck with your thesis! 🎓✨

---

*This guide provides everything you need to draw a professional, thesis-quality ERD diagram for QuickTutor.*
