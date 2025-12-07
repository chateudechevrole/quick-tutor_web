-- VERIFICATION QUERIES
-- Run these to check if the rating fix worked correctly

-- 1. Check how many reviews exist for each tutor
SELECT 
  tp.id as tutor_id,
  p.full_name as tutor_name,
  COUNT(br.id) as actual_review_count,
  COALESCE(AVG(br.rating::NUMERIC), 0) as calculated_average,
  tp.rating_count as stored_count,
  tp.rating_average as stored_average
FROM tutor_profiles tp
LEFT JOIN profiles p ON p.id = tp.id
LEFT JOIN booking_reviews br ON br.tutor_id = tp.id
GROUP BY tp.id, p.full_name, tp.rating_count, tp.rating_average
ORDER BY actual_review_count DESC;

-- 2. Check if triggers were created successfully
SELECT 
  tgname as trigger_name,
  tgrelid::regclass as table_name,
  tgenabled as is_enabled
FROM pg_trigger
WHERE tgname LIKE 'update_%rating%'
ORDER BY tgname;

-- 3. See all reviews for ALL tutors with student names
SELECT 
  tp.id as tutor_id,
  tutor.full_name as tutor_name,
  br.rating,
  br.comment,
  br.created_at,
  student.full_name as student_name
FROM booking_reviews br
LEFT JOIN tutor_profiles tp ON tp.id = br.tutor_id
LEFT JOIN profiles tutor ON tutor.id = tp.id
LEFT JOIN profiles student ON student.id = br.student_id
ORDER BY br.created_at DESC;

-- 4. Check student ratings similarly
SELECT 
  sp.id as student_id,
  p.full_name as student_name,
  COUNT(sr.id) as actual_rating_count,
  COALESCE(AVG(sr.rating::NUMERIC), 0) as calculated_average,
  sp.rating_count as stored_count,
  sp.rating_average as stored_average
FROM student_profiles sp
LEFT JOIN profiles p ON p.id = sp.id
LEFT JOIN student_ratings sr ON sr.student_id = sp.id
GROUP BY sp.id, p.full_name, sp.rating_count, sp.rating_average
ORDER BY actual_rating_count DESC;
