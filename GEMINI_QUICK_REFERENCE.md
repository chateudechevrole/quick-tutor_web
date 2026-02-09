# Gemini in QuickTutor - Quick Visual Guide

## System Overview

```
┌────────────────────────────────────────────────────────────┐
│                  VIRTUAL TUTOR SYSTEM                       │
├────────────────────────────────────────────────────────────┤
│                                                             │
│  Student                   Backend                External  │
│  Browser                   Server                 Service   │
│  ──────────────────────────────────────────────────────── │
│                                                             │
│  👤 User speaks            🔧 API Route          🤖 Gemini │
│  ↓                         ↓                     ↓         │
│  🎤 Web Speech API   →    📤 POST request   →   💭 AI      │
│  ↓                         ↓                     ↓         │
│  📝 "I like pizza"         🔨 Build prompt       🧠 Process│
│  ↓                         ↓                     ↓         │
│  📤 Send to API            📨 Call Gemini        📋 JSON   │
│  ↓                         ↓                     ↓         │
│  ⏳ Wait...                ⏳ Wait...             ✨ Generate│
│  ↓                         ↓                     ↓         │
│  📥 Receive JSON      ←    📥 Get response  ←    📤 Return │
│  ↓                         ↓                                │
│  💬 Display chat           ✅ Parse & send                  │
│  ↓                                                          │
│  🔊 Speak response                                          │
│                                                             │
└────────────────────────────────────────────────────────────┘
```

---

## Three Main Actions

### 1️⃣ START - Initialize Conversation

```
Input:  { action: 'START', theme: 'Food' }
        ↓
Output: {
          "spoken_response": "Hi! What's your favorite food?",
          "vocabulary": ["delicious", "spicy", "traditional"],
          "hints": ["I love...", "My favorite is..."]
        }
```

### 2️⃣ CHAT - Ongoing Conversation

```
Input:  { 
          action: 'CHAT', 
          message: 'I go to mall yesterday',
          history: [...]
        }
        ↓
Output: {
          "spoken_response": "That sounds fun! What did you buy?",
          "correction": "We say 'I went', not 'I go'",
          "vocabulary": ["shopping", "bought", "store"],
          "hints": ["I bought...", "I looked at..."]
        }
```

### 3️⃣ SUMMARIZE - End Report

```
Input:  { 
          action: 'SUMMARIZE', 
          history: [full conversation]
        }
        ↓
Output: {
          "summary": "Great job! You spoke clearly...",
          "stars": 4,
          "badge": "Chatty Cathy"
        }
```

---

## Complete Conversation Flow

```
TURN 1: START
────────────────────────────────────────────────────
Student:  [Selects "Food" theme]
          ↓
Gemini:   "Hi! What's your favorite Malaysian dish?"
Displays: 📚 Vocabulary: delicious, spicy, traditional
          💡 Hints: "I love...", "My favorite is..."


TURN 2: CHAT
────────────────────────────────────────────────────
Student:  🎤 "I like nasi lemak"
          ↓
Gemini:   "Nasi lemak is delicious! Do you like it spicy?"
Displays: ✅ No correction needed
          📚 Vocabulary: spicy, mild, sambal
          💡 Hints: "I prefer...", "I usually..."


TURN 3: CHAT (with grammar error)
────────────────────────────────────────────────────
Student:  🎤 "I eat it yesterday"
          ↓
Gemini:   "Great! What did you have with it?"
Displays: ⚠️  Correction: "We say 'I ate it yesterday'"
          📚 Vocabulary: breakfast, lunch, dinner
          💡 Hints: "I had...", "I ate with..."


... 7 more turns ...


TURN 10: SUMMARIZE
────────────────────────────────────────────────────
[Automatic after 10 turns]
          ↓
Gemini:   Summary: "Great job! You spoke clearly..."
Displays: ⭐⭐⭐⭐ (4 stars)
          🏆 Badge: "Food Lover"
          📊 Performance report
```

---

## What Gemini Does

```
┌─────────────────────────────────────────┐
│         GEMINI'S RESPONSIBILITIES       │
├─────────────────────────────────────────┤
│                                          │
│  ✅ Generate natural responses           │
│  ✅ Check grammar                        │
│  ✅ Provide gentle corrections           │
│  ✅ Suggest vocabulary                   │
│  ✅ Create sentence starters             │
│  ✅ Ask follow-up questions              │
│  ✅ Maintain conversation flow           │
│  ✅ Adjust to difficulty level           │
│  ✅ Evaluate performance                 │
│  ✅ Generate summary & badges            │
│                                          │
└─────────────────────────────────────────┘
```

---

## What Gemini Does NOT Do

```
┌─────────────────────────────────────────┐
│       NOT GEMINI'S RESPONSIBILITY       │
├─────────────────────────────────────────┤
│                                          │
│  ❌ Speech recognition (Web Speech API)  │
│  ❌ Audio playback (Browser TTS)         │
│  ❌ UI rendering (React components)      │
│  ❌ State management (React state)       │
│  ❌ Database storage (Supabase)          │
│  ❌ User authentication (Supabase Auth)  │
│                                          │
└─────────────────────────────────────────┘
```

---

## Difficulty Levels

```
┌──────────────┬─────────────────────────────────────┐
│ Level        │ Example Response                     │
├──────────────┼─────────────────────────────────────┤
│              │                                      │
│ BEGINNER     │ "Good! You like pizza.               │
│              │  What do you eat for breakfast?"     │
│              │                                      │
│ INTERMEDIATE │ "That's interesting! Pizza is        │
│              │  popular. What's your favorite       │
│              │  topping?"                           │
│              │                                      │
│ ADVANCED     │ "Fascinating! Pizza has become       │
│              │  ubiquitous in modern cuisine.       │
│              │  Could you elaborate?"               │
│              │                                      │
└──────────────┴─────────────────────────────────────┘
```

---

## Response Time & Cost

```
┌────────────┬──────────┬────────────┬─────────┐
│ Action     │ Time     │ Cost       │ Size    │
├────────────┼──────────┼────────────┼─────────┤
│ START      │ 1-3s     │ $0.0001    │ 300B    │
│ CHAT       │ 1.5-4s   │ $0.0002    │ 500B    │
│ SUMMARIZE  │ 2-5s     │ $0.0005    │ 600B    │
├────────────┼──────────┼────────────┼─────────┤
│ Full Chat  │ ~25s     │ ~$0.003    │ ~5KB    │
│ (10 turns) │          │            │         │
└────────────┴──────────┴────────────┴─────────┘
```

---

## API Configuration

```typescript
// Model: gemini-2.0-flash
const model = genAI.getGenerativeModel({ 
  model: 'gemini-2.0-flash',
  generationConfig: { 
    responseMimeType: "application/json"  // ← Guaranteed JSON
  }
});
```

**Why This Model?**
- ⚡ **Speed**: 1-2 seconds (real-time)
- 💰 **Cost**: Very cheap ($0.0001-0.0005 per request)
- 📋 **JSON**: Native structured output
- 🎯 **Quality**: Good enough for conversations

---

## Error Handling

```
┌─────────────────────────────────────────┐
│         AUTOMATIC RETRY LOGIC           │
├─────────────────────────────────────────┤
│                                          │
│  Attempt 1: Call API                     │
│      ↓ (fails - 429 rate limit)         │
│  Wait 2 seconds                          │
│      ↓                                   │
│  Attempt 2: Call API                     │
│      ↓ (fails - 429 rate limit)         │
│  Wait 4 seconds                          │
│      ↓                                   │
│  Attempt 3: Call API                     │
│      ↓ (success!)                        │
│  Return response                         │
│                                          │
│  If all 3 fail:                          │
│  → Show user-friendly error message      │
│                                          │
└─────────────────────────────────────────┘
```

---

## Grammar Correction Example

```
Student Says: "I go to KLCC yesterday"
             ↓
Gemini Detects:
  • Verb: "go" (present tense)
  • Time: "yesterday" (past)
  • Error: Tense mismatch
             ↓
Gemini Returns:
{
  "correction": "Good try! We say 'I went to KLCC 
                 yesterday', not 'I go'. We use 
                 'went' for past actions."
}
             ↓
UI Displays:
  ⚠️  Correction:
  "Good try! We say 'I went to KLCC yesterday', 
   not 'I go'. We use 'went' for past actions."
```

---

## Context Management

```
┌─────────────────────────────────────────┐
│       CONVERSATION HISTORY              │
├─────────────────────────────────────────┤
│                                          │
│  Turn 1: "What's your favorite food?"    │
│  Turn 2: "I like nasi lemak"             │
│  Turn 3: "Do you like it spicy?"         │
│  Turn 4: "Yes very spicy"                │
│  Turn 5: "What do you eat with it?"      │
│  Turn 6: "I eat with egg and sambal"     │
│          ↓                               │
│  Gemini receives:                        │
│  Last 6 turns only ───────┐              │
│                            ↓              │
│  (Saves context window,                  │
│   reduces cost,                          │
│   maintains continuity)                  │
│                                          │
└─────────────────────────────────────────┘
```

---

## Files Involved

```
📁 Project Root
├── 📄 .env.local
│   └── GOOGLE_API_KEY=your_key_here
│
├── 📁 app/
│   ├── 📁 api/
│   │   └── 📁 virtual-tutor/
│   │       └── 📄 route.ts ← Gemini API logic (208 lines)
│   │
│   └── 📁 student/
│       └── 📁 virtual-tutor/
│           ├── 📄 VirtualTutorClient.tsx ← Frontend (1024 lines)
│           └── 📄 page.tsx ← Page wrapper
│
└── 📁 Documentation/
    ├── 📄 GEMINI_INTEGRATION_EXPLAINED.md ← Full guide
    └── 📄 GEMINI_QUICK_REFERENCE.md ← This file
```

---

## Quick Facts

| Fact | Value |
|------|-------|
| **Model Name** | gemini-2.0-flash |
| **Provider** | Google AI |
| **API Endpoint** | `/api/virtual-tutor` |
| **Input Format** | JSON (action, theme, message, history) |
| **Output Format** | JSON (spoken_response, correction, vocabulary, hints) |
| **Context Window** | 1 million tokens |
| **Typical Usage** | ~500-1000 tokens per request |
| **Max History** | 6 previous turns |
| **Max Retries** | 3 attempts with exponential backoff |
| **Timeout** | 30 seconds |
| **Privacy** | No conversation storage (session-only) |

---

## Summary Flowchart

```
┌─────────────┐
│   Student   │
│ Selects     │
│   Theme     │
└──────┬──────┘
       │
       ▼
┌─────────────┐     ┌──────────┐
│   START     ├────►│  Gemini  │
│   Action    │     │ Generates│
└──────┬──────┘     │ Opening  │
       │            └────┬─────┘
       │                 │
       ▼                 ▼
┌─────────────┐     ┌──────────┐
│   Student   │     │ Display: │
│   Speaks    │     │ Question │
└──────┬──────┘     │ Vocab    │
       │            │ Hints    │
       │            └──────────┘
       ▼
┌─────────────┐     ┌──────────┐
│    CHAT     ├────►│  Gemini  │
│   Action    │     │  Checks  │
└──────┬──────┘     │ Grammar  │
       │            └────┬─────┘
       │                 │
       │◄────────────────┘
       │
       ▼
   [Repeat 8 more times]
       │
       ▼
┌─────────────┐     ┌──────────┐
│  SUMMARIZE  ├────►│  Gemini  │
│   Action    │     │Generates │
└──────┬──────┘     │  Report  │
       │            └────┬─────┘
       │                 │
       ▼                 ▼
┌─────────────┐     ┌──────────┐
│   Display   │     │  Stars   │
│   Summary   │     │  Badge   │
└─────────────┘     └──────────┘
```

---

## Key Takeaways

1. 🤖 **Gemini = Virtual Tutor Brain** - Generates all conversation responses
2. ⚡ **Fast & Cheap** - 1-3 seconds, ~$0.003 per full conversation
3. 📋 **Structured JSON** - Guaranteed format for UI consistency
4. 🎯 **3 Actions** - START (initialize), CHAT (converse), SUMMARIZE (report)
5. 🧠 **Context-Aware** - Uses last 6 turns of conversation history
6. ✍️ **Grammar Checking** - Gentle, encouraging corrections
7. 📚 **Vocabulary Help** - 3 relevant words + 2 sentence starters
8. 🔒 **Privacy-First** - No data storage, session-only
9. 🔄 **Auto-Retry** - Handles rate limits gracefully
10. 🎚️ **Difficulty Levels** - Adjusts complexity (Beginner/Intermediate/Advanced)

---

For full technical details, see: `GEMINI_INTEGRATION_EXPLAINED.md`
