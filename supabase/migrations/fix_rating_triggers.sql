-- Fix the rating update triggers to handle DELETE operations correctly

-- Drop existing triggers and functions
DROP TRIGGER IF EXISTS update_tutor_rating_trigger ON booking_reviews;
DROP TRIGGER IF EXISTS update_student_rating_trigger ON student_ratings;
DROP FUNCTION IF EXISTS update_tutor_rating();
DROP FUNCTION IF EXISTS update_student_rating();

-- Function to update tutor rating average (handles INSERT, UPDATE, DELETE)
CREATE OR REPLACE FUNCTION update_tutor_rating()
RETURNS TRIGGER AS $$
DECLARE
  target_tutor_id UUID;
BEGIN
  -- Determine the tutor_id based on operation type
  IF (TG_OP = 'DELETE') THEN
    target_tutor_id := OLD.tutor_id;
  ELSE
    target_tutor_id := NEW.tutor_id;
  END IF;

  -- Update the tutor's rating statistics
  UPDATE tutor_profiles
  SET 
    rating_average = (
      SELECT COALESCE(AVG(rating::NUMERIC), 0)
      FROM booking_reviews
      WHERE tutor_id = target_tutor_id
    ),
    rating_count = (
      SELECT COUNT(*)
      FROM booking_reviews
      WHERE tutor_id = target_tutor_id
    )
  WHERE id = target_tutor_id;

  IF (TG_OP = 'DELETE') THEN
    RETURN OLD;
  ELSE
    RETURN NEW;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to update student rating average (handles INSERT, UPDATE, DELETE)
CREATE OR REPLACE FUNCTION update_student_rating()
RETURNS TRIGGER AS $$
DECLARE
  target_student_id UUID;
BEGIN
  -- Determine the student_id based on operation type
  IF (TG_OP = 'DELETE') THEN
    target_student_id := OLD.student_id;
  ELSE
    target_student_id := NEW.student_id;
  END IF;

  -- Update the student's rating statistics
  UPDATE student_profiles
  SET 
    rating_average = (
      SELECT COALESCE(AVG(rating::NUMERIC), 0)
      FROM student_ratings
      WHERE student_id = target_student_id
    ),
    rating_count = (
      SELECT COUNT(*)
      FROM student_ratings
      WHERE student_id = target_student_id
    )
  WHERE id = target_student_id;

  IF (TG_OP = 'DELETE') THEN
    RETURN OLD;
  ELSE
    RETURN NEW;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for tutor ratings (from booking_reviews)
CREATE TRIGGER update_tutor_rating_trigger
  AFTER INSERT OR UPDATE OR DELETE ON booking_reviews
  FOR EACH ROW EXECUTE FUNCTION update_tutor_rating();

-- Create triggers for student ratings (from student_ratings)
CREATE TRIGGER update_student_rating_trigger
  AFTER INSERT OR UPDATE OR DELETE ON student_ratings
  FOR EACH ROW EXECUTE FUNCTION update_student_rating();
