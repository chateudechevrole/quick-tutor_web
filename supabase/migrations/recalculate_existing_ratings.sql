-- STEP 1: Apply this first to fix existing rating statistics
-- This will recalculate all tutor ratings based on existing reviews

-- Recalculate tutor ratings from booking_reviews
UPDATE tutor_profiles tp
SET 
  rating_average = (
    SELECT COALESCE(AVG(rating::NUMERIC), 0)
    FROM booking_reviews
    WHERE tutor_id = tp.id
  ),
  rating_count = (
    SELECT COUNT(*)
    FROM booking_reviews
    WHERE tutor_id = tp.id
  );

-- Recalculate student ratings from student_ratings
UPDATE student_profiles sp
SET 
  rating_average = (
    SELECT COALESCE(AVG(rating::NUMERIC), 0)
    FROM student_ratings
    WHERE student_id = sp.id
  ),
  rating_count = (
    SELECT COUNT(*)
    FROM student_ratings
    WHERE student_id = sp.id
  );

-- STEP 2: After running the above, run the fix_rating_triggers.sql file
-- to create the triggers for automatic future updates
