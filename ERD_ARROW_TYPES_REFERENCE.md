# 🎯 ERD Arrow Types & Cardinality - Quick Reference

**For:** QuickTutor Database ERD  
**Notation:** Crow's Foot (Industry Standard)

---

## 📊 Cardinality Symbols

### Complete Symbol Set:

```
┌──────────────┬─────────────────┬──────────────────────────┐
│   Symbol     │      Name       │         Meaning          │
├──────────────┼─────────────────┼──────────────────────────┤
│      |       │   One (Bar)     │  Exactly one (mandatory) │
│      o       │   Zero (Circle) │  Zero or one (optional)  │
│      ⟨       │   Many (Crow)   │  One or more             │
│     o⟨       │   Zero-Many     │  Zero or more            │
└──────────────┴─────────────────┴──────────────────────────┘
```

---

## 🔗 Relationship Types Used in QuickTutor

### 1. One-to-One (1:1)
```
┌──────────┐         ┌──────────┐
│ Parent   │    1  1 │  Child   │
│          |─────────|          │
└──────────┘         └──────────┘

Symbol: |─────────|
Meaning: Exactly one parent has exactly one child
```

**Examples in QuickTutor:**
- `profiles |─────────| tutor_profiles`
- `profiles |─────────| student_profiles`
- `profiles |─────────| student_progress`
- `bookings |─────────| booking_reviews`
- `bookings |─────────| student_ratings`

**When to Use:**
- One record in Parent maps to ONE record in Child
- Child cannot exist without Parent
- No duplicates allowed

---

### 2. One-to-Many (1:N)
```
┌──────────┐         ┌──────────┐
│ Parent   │    1  N │  Child   │
│          |────────⟨          │
└──────────┘         └──────────┘

Symbol: |────────⟨
Meaning: One parent can have many children
```

**Examples in QuickTutor:**
- `profiles |────────⟨ bookings` (student can have many bookings)
- `profiles |────────⟨ bookings` (tutor can have many bookings)
- `bookings |────────⟨ messages` (one booking has many messages)
- `profiles |────────⟨ notifications`
- `profiles |────────⟨ reports`
- `profiles |────────⟨ payouts`
- `profiles |────────⟨ subscriptions`

**When to Use:**
- One record in Parent maps to MANY records in Child
- Children depend on Parent (Foreign Key)
- Most common relationship type

---

### 3. Zero-or-One to Many (Optional 1:N)
```
┌──────────┐         ┌──────────┐
│ Parent   │   0/1 N │  Child   │
│          o────────⟨          │
└──────────┘         └──────────┘

Symbol: o────────⟨
Meaning: Zero or one parent can have many children
```

**Examples in QuickTutor:**
- `profiles o────────⟨ messages` (sender can be NULL if user deleted)
- `bookings o────────⟨ reports` (report may not be linked to booking)

**When to Use:**
- Parent is optional (Foreign Key allows NULL)
- Used when data might be deleted but children remain

---

### 4. Many-to-Many (M:N) - NOT USED in QuickTutor
```
┌──────────┐         ┌──────────┐
│ Entity A │    N  N │ Entity B │
│          ⟨────────⟩          │
└──────────┘         └──────────┘

Symbol: ⟨────────⟩
Meaning: Many A can relate to many B
```

**Why Not Used:**
- Many-to-Many requires a junction table
- QuickTutor is fully normalized
- All M:N relationships are broken into 1:N + 1:N

**Example of Normalization:**
Instead of: `Students ⟨────────⟩ Tutors` (M:N)  
We use: `Students → Bookings ← Tutors` (Two 1:N)

---

## 🎨 Drawing the Arrows

### Step-by-Step Arrow Drawing:

#### For 1:1 Relationship:
```
Step 1: Draw line from Parent to Child
Step 2: Add | (bar) at Parent end
Step 3: Add | (bar) at Child end
Step 4: Label with "1" on both sides

Result: Parent |─────────| Child
               1         1
```

#### For 1:N Relationship:
```
Step 1: Draw line from Parent to Child
Step 2: Add | (bar) at Parent end
Step 3: Add ⟨ (crow's foot) at Child end
Step 4: Label with "1" at Parent, "N" at Child

Result: Parent |────────⟨ Child
               1        N
```

---

## 🛠️ Tool-Specific Symbols

### Draw.io (diagrams.net):
```
1. Select connector line
2. Right-click → "Edit Style"
3. For Parent end: endArrow=ERone or endArrow=none
4. For Child end: 
   - ERone (for 1:1)
   - ERmany (for 1:N)
   - ERoneToMany (combined symbol)
```

**Draw.io Arrow Codes:**
- `endArrow=ERone` → |
- `endArrow=ERmany` → ⟨
- `endArrow=ERzeroToOne` → o|
- `endArrow=ERzeroToMany` → o⟨

### Lucidchart:
```
1. Select line
2. Click arrow dropdown
3. Choose "Entity Relationship" category
4. Select appropriate symbol:
   - "One" for |
   - "Many" for ⟨
   - "One or More" for |⟨
```

### dbdiagram.io:
```
ref: > means One-to-Many (|────────⟨)
ref: - means One-to-One  (|─────────|)

Example:
Table bookings {
  student_id UUID [ref: > profiles.id]  // 1:N
}

Table tutor_profiles {
  id UUID [ref: - profiles.id]  // 1:1
}
```

---

## 📐 Complete Relationship List for QuickTutor

### Copy this for your diagram labels:

| From | Arrow | To | Cardinality | Label |
|------|-------|-----|-------------|-------|
| profiles | \|─────────\| | tutor_profiles | 1:1 | is_a_tutor |
| profiles | \|─────────\| | student_profiles | 1:1 | is_a_student |
| profiles | \|─────────\| | student_progress | 1:1 | has_progress |
| profiles | \|────────⟨ | bookings | 1:N | books (student) |
| profiles | \|────────⟨ | bookings | 1:N | teaches (tutor) |
| bookings | \|────────⟨ | messages | 1:N | contains |
| bookings | \|─────────\| | booking_reviews | 1:1 | receives_review |
| bookings | \|─────────\| | student_ratings | 1:1 | receives_rating |
| profiles | \|────────⟨ | booking_reviews | 1:N | writes (student) |
| profiles | \|────────⟨ | booking_reviews | 1:N | receives (tutor) |
| profiles | \|────────⟨ | student_ratings | 1:N | gives (tutor) |
| profiles | \|────────⟨ | student_ratings | 1:N | receives (student) |
| profiles | \|────────⟨ | reports | 1:N | creates |
| profiles | \|────────⟨ | reports | 1:N | is_reported |
| bookings | o────────⟨ | reports | 0:N | is_about |
| profiles | \|────────⟨ | payouts | 1:N | receives |
| profiles | \|────────⟨ | subscriptions | 1:N | has |
| profiles | \|────────⟨ | notifications | 1:N | receives |
| profiles | o────────⟨ | messages | 0:N | sends |
| profiles | \|────────⟨ | ai_conversations | 1:N | practices_with |
| profiles | o────────⟨ | audit_logs | 0:N | performed_by |

**Total:** 21 relationships

---

## 🎨 Color-Coded Arrow Guide

### Optional: Use different colors for different relationship types:

```
1:1 relationships → Green lines  (profiles ↔ tutor_profiles)
1:N relationships → Blue lines   (profiles → bookings)
Optional (0:N)    → Dashed lines (profiles o→ messages)
```

### Line Styles:
- **Solid line:** Mandatory relationship
- **Dashed line:** Optional relationship (FK allows NULL)
- **Bold line:** Critical relationship (highlight main flow)

---

## ✏️ Drawing Practice Example

### Example: profiles → bookings (1:N)

```
Step 1: Position entities
┌─────────────┐              ┌─────────────┐
│  profiles   │              │  bookings   │
│             │              │             │
└─────────────┘              └─────────────┘

Step 2: Draw line from profiles to bookings
┌─────────────┐              ┌─────────────┐
│  profiles   │──────────────│  bookings   │
│             │              │             │
└─────────────┘              └─────────────┘

Step 3: Add | at profiles side (one)
┌─────────────┐              ┌─────────────┐
│  profiles   │|─────────────│  bookings   │
│             │              │             │
└─────────────┘              └─────────────┘

Step 4: Add ⟨ at bookings side (many)
┌─────────────┐              ┌─────────────┐
│  profiles   │|────────────⟨  bookings   │
│             │              │             │
└─────────────┘              └─────────────┘

Step 5: Add cardinality labels
┌─────────────┐              ┌─────────────┐
│  profiles   │|────────────⟨  bookings   │
│             │ 1          N │             │
└─────────────┘              └─────────────┘

Step 6: Add relationship name (optional)
┌─────────────┐              ┌─────────────┐
│  profiles   │|────books───⟨  bookings   │
│             │ 1          N │             │
└─────────────┘              └─────────────┘

✅ COMPLETE!
```

---

## 🚫 Common Mistakes to Avoid

### ❌ Wrong:
```
profiles ⟨─────────| bookings  (Many-to-One - backwards!)
```
**Problem:** Arrow points wrong direction. Parent should have |, child should have ⟨

### ✅ Correct:
```
profiles |─────────⟨ bookings  (One-to-Many)
```

---

### ❌ Wrong:
```
profiles ─────────── bookings  (No symbols!)
```
**Problem:** Missing cardinality symbols

### ✅ Correct:
```
profiles |─────────⟨ bookings  (Clear symbols)
         1         N
```

---

### ❌ Wrong:
```
bookings ⟨─────────⟩ booking_reviews  (Many-to-Many)
```
**Problem:** This is 1:1, not M:N (one booking = one review)

### ✅ Correct:
```
bookings |─────────| booking_reviews  (One-to-One)
         1         1
```

---

## 📊 Cardinality Decision Tree

```
Question 1: Can one Parent have multiple Children?
    ↓
  NO ─→ Is it exactly one? → YES → Use |─────────| (1:1)
  YES
    ↓
Question 2: Is the Parent optional?
    ↓
  NO ─→ Use |────────⟨ (1:N mandatory)
  YES → Use o────────⟨ (0:N optional)
```

---

## 🎯 Quick Reference Card (Print This!)

```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃      ERD CARDINALITY CHEAT SHEET          ┃
┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫
┃                                            ┃
┃  ONE-TO-ONE (1:1)                         ┃
┃  |─────────|   Example: profile ↔ tutor   ┃
┃  1         1                               ┃
┃                                            ┃
┃  ONE-TO-MANY (1:N)                        ┃
┃  |────────⟨   Example: tutor → bookings   ┃
┃  1        N                                ┃
┃                                            ┃
┃  ZERO-OR-MANY (0:N)                       ┃
┃  o────────⟨   Example: user o→ messages   ┃
┃  0/1      N                                ┃
┃                                            ┃
┃  SYMBOLS:                                  ┃
┃  | = Exactly one (mandatory)              ┃
┃  o = Zero or one (optional)               ┃
┃  ⟨ = Many (one or more)                   ┃
┃                                            ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

---

## 📝 Notes for Your Thesis

### When writing about your ERD:

**Example Paragraph:**
> "The QuickTutor database implements a normalized relational schema with 15 entities connected by 30 foreign key relationships. The Entity-Relationship Diagram (Figure X) uses Crow's Foot notation to illustrate cardinality. One-to-one relationships (represented by |─────────|) connect the central `profiles` table to role-specific tables (`tutor_profiles`, `student_profiles`), ensuring each user has exactly one role-specific profile. One-to-many relationships (represented by |────────⟨) dominate the schema, with the `profiles` table serving as the parent entity for `bookings`, `notifications`, `reports`, `ai_conversations`, and `audit_logs` tables. The database includes comprehensive security tracking via the `audit_logs` table and AI practice session storage via the `ai_conversations` table, supporting both real-time tutoring and self-paced AI practice features. This design ensures referential integrity while maintaining flexibility for future scalability."

---

**Quick Summary for Copy-Paste:**

- **15 Entities** (tables)
- **30 Relationships** (foreign keys)
- **1:1 Relationships:** 5 (profiles ↔ profiles subtypes, bookings ↔ reviews/ratings)
- **1:N Relationships:** 16+ (profiles → bookings, bookings → messages, profiles → ai_conversations, etc.)
- **M:N Relationships:** 0 (fully normalized)
- **Notation:** Crow's Foot (industry standard)

---

*Keep this document handy while drawing your ERD!* 🎨📐
