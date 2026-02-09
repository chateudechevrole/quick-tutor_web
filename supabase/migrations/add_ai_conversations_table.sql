-- Migration: Add AI Conversations Table for Virtual Tutor Sessions
-- Purpose: Store student AI practice sessions for analytics and progress tracking
-- Created: January 6, 2026

-- 1. Create ai_conversations table
CREATE TABLE IF NOT EXISTS ai_conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  user_transcript TEXT NOT NULL,
  ai_feedback TEXT,
  topic TEXT NOT NULL,
  difficulty TEXT DEFAULT 'Intermediate' CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
  pronunciation_score INTEGER CHECK (pronunciation_score >= 1 AND pronunciation_score <= 5),
  grammar_corrections TEXT,
  vocabulary_suggested TEXT[],
  conversation_turns INTEGER DEFAULT 0,
  duration_minutes INTEGER,
  stars_earned INTEGER CHECK (stars_earned >= 1 AND stars_earned <= 5),
  badge_earned TEXT,
  session_summary TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create indexes for fast queries
CREATE INDEX IF NOT EXISTS idx_ai_conversations_student_id ON ai_conversations(student_id);
CREATE INDEX IF NOT EXISTS idx_ai_conversations_topic ON ai_conversations(topic);
CREATE INDEX IF NOT EXISTS idx_ai_conversations_difficulty ON ai_conversations(difficulty);
CREATE INDEX IF NOT EXISTS idx_ai_conversations_created_at ON ai_conversations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_conversations_student_created ON ai_conversations(student_id, created_at DESC);

-- 3. Add helpful comments
COMMENT ON TABLE ai_conversations IS 'AI virtual tutor practice session records';
COMMENT ON COLUMN ai_conversations.student_id IS 'Student who participated in the AI conversation';
COMMENT ON COLUMN ai_conversations.user_transcript IS 'Full transcript of student speech/text';
COMMENT ON COLUMN ai_conversations.ai_feedback IS 'AI-generated feedback and corrections';
COMMENT ON COLUMN ai_conversations.topic IS 'Conversation topic (e.g., "Trip to KLCC", "Ordering Roti Canai")';
COMMENT ON COLUMN ai_conversations.difficulty IS 'Conversation difficulty level';
COMMENT ON COLUMN ai_conversations.pronunciation_score IS 'AI-assessed pronunciation rating (1-5 stars)';
COMMENT ON COLUMN ai_conversations.grammar_corrections IS 'Grammar mistakes corrected by AI';
COMMENT ON COLUMN ai_conversations.vocabulary_suggested IS 'Vocabulary words suggested during session';
COMMENT ON COLUMN ai_conversations.conversation_turns IS 'Number of back-and-forth exchanges';
COMMENT ON COLUMN ai_conversations.duration_minutes IS 'Total session duration in minutes';
COMMENT ON COLUMN ai_conversations.stars_earned IS 'Performance rating (1-5 stars)';
COMMENT ON COLUMN ai_conversations.badge_earned IS 'Badge awarded for this session (e.g., "Grammar Guru", "Chatty Cathy")';
COMMENT ON COLUMN ai_conversations.session_summary IS 'AI-generated summary of the session';

-- 4. Enable Row Level Security
ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policy: Students can view their own AI conversations
CREATE POLICY "Students can view own AI conversations"
  ON ai_conversations FOR SELECT
  TO authenticated
  USING (auth.uid() = student_id);

-- 6. RLS Policy: Students can insert their own AI conversations
CREATE POLICY "Students can insert own AI conversations"
  ON ai_conversations FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = student_id);

-- 7. RLS Policy: Students can update their own AI conversations
CREATE POLICY "Students can update own AI conversations"
  ON ai_conversations FOR UPDATE
  TO authenticated
  USING (auth.uid() = student_id);

-- 8. RLS Policy: Admins can view all AI conversations
CREATE POLICY "Admins can view all AI conversations"
  ON ai_conversations FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- 9. Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_ai_conversations_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 10. Create trigger for updated_at
DROP TRIGGER IF EXISTS update_ai_conversations_timestamp_trigger ON ai_conversations;
CREATE TRIGGER update_ai_conversations_timestamp_trigger
  BEFORE UPDATE ON ai_conversations
  FOR EACH ROW
  EXECUTE FUNCTION update_ai_conversations_timestamp();

-- 11. Create function to automatically update student_progress after AI session
CREATE OR REPLACE FUNCTION update_progress_after_ai_session()
RETURNS TRIGGER AS $$
BEGIN
  -- Update student progress with AI practice minutes
  IF (TG_OP = 'INSERT' AND NEW.duration_minutes IS NOT NULL) THEN
    UPDATE student_progress
    SET 
      total_minutes_spoken = total_minutes_spoken + NEW.duration_minutes,
      last_class_date = NOW()
    WHERE student_id = NEW.student_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 12. Create trigger to update student progress
DROP TRIGGER IF EXISTS ai_session_progress_trigger ON ai_conversations;
CREATE TRIGGER ai_session_progress_trigger
  AFTER INSERT ON ai_conversations
  FOR EACH ROW
  EXECUTE FUNCTION update_progress_after_ai_session();

-- 13. Verify the table was created
SELECT 
  table_name, 
  column_name, 
  data_type 
FROM information_schema.columns 
WHERE table_name = 'ai_conversations' 
ORDER BY ordinal_position;
