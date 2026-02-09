-- Step 1: Database Schema for Progress & Gamification Module

-- Create student_progress table
CREATE TABLE IF NOT EXISTS public.student_progress (
  student_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  total_minutes_spoken INTEGER NOT NULL DEFAULT 0,
  total_classes_completed INTEGER NOT NULL DEFAULT 0,
  current_streak INTEGER NOT NULL DEFAULT 0,
  badges_earned JSONB NOT NULL DEFAULT '[]'::jsonb,
  last_class_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_student_progress_student_id ON public.student_progress(student_id);
CREATE INDEX IF NOT EXISTS idx_student_progress_last_class_date ON public.student_progress(last_class_date);

-- Enable Row Level Security
ALTER TABLE public.student_progress ENABLE ROW LEVEL SECURITY;

-- RLS Policies for student_progress
-- Students can view their own progress
CREATE POLICY "Students can view own progress"
  ON public.student_progress
  FOR SELECT
  USING (auth.uid() = student_id);

-- Students can update their own progress (via server action)
CREATE POLICY "Students can update own progress"
  ON public.student_progress
  FOR UPDATE
  USING (auth.uid() = student_id);

-- Tutors can view student progress (for their students)
CREATE POLICY "Tutors can view student progress"
  ON public.student_progress
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'tutor'
    )
  );

-- Admins can view all progress
CREATE POLICY "Admins can view all progress"
  ON public.student_progress
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Function to automatically create student_progress row for new students
CREATE OR REPLACE FUNCTION public.create_student_progress_on_signup()
RETURNS TRIGGER AS $$
BEGIN
  -- Only create progress entry for students
  IF NEW.role = 'student' THEN
    INSERT INTO public.student_progress (student_id)
    VALUES (NEW.id)
    ON CONFLICT (student_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to call the function after a new profile is inserted
DROP TRIGGER IF EXISTS create_student_progress_trigger ON public.profiles;
CREATE TRIGGER create_student_progress_trigger
  AFTER INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.create_student_progress_on_signup();

-- Function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_student_progress_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_student_progress_timestamp_trigger ON public.student_progress;
CREATE TRIGGER update_student_progress_timestamp_trigger
  BEFORE UPDATE ON public.student_progress
  FOR EACH ROW
  EXECUTE FUNCTION public.update_student_progress_timestamp();

-- Backfill existing students (create progress entries for existing students)
INSERT INTO public.student_progress (student_id)
SELECT id FROM public.profiles
WHERE role = 'student'
ON CONFLICT (student_id) DO NOTHING;

-- Add comment for documentation
COMMENT ON TABLE public.student_progress IS 'Tracks student learning progress, streaks, and gamification badges';
COMMENT ON COLUMN public.student_progress.badges_earned IS 'Array of badge IDs that the student has earned';
COMMENT ON COLUMN public.student_progress.current_streak IS 'Number of consecutive days with at least one class';
