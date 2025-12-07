-- SIMPLE VERIFICATION - Run each query separately
-- Copy and paste one at a time into Supabase SQL Editor

-- ============================================
-- QUERY 1: Check Tutor Ratings Summary
-- ============================================
-- This shows which tutors have reviews and if their stats are correct

SELECT 
  p.full_name as tutor_name,
  COUNT(br.id) as actual_review_count,
  COALESCE(AVG(br.rating::NUMERIC), 0) as calculated_average,
  tp.rating_count as stored_count,
  tp.rating_average as stored_average,
  CASE 
    WHEN COUNT(br.id) = tp.rating_count THEN '✅ Match'
    ELSE '❌ Mismatch'
  END as status
FROM tutor_profiles tp
LEFT JOIN profiles p ON p.id = tp.id
LEFT JOIN booking_reviews br ON br.tutor_id = tp.id
GROUP BY tp.id, p.full_name, tp.rating_count, tp.rating_average
ORDER BY actual_review_count DESC;

-- ============================================
-- QUERY 2: See All Reviews
-- ============================================
-- This shows every review in the system

SELECT 
  tutor.full_name as tutor_name,
  student.full_name as student_name,
  br.rating as stars,
  br.comment,
  br.created_at
FROM booking_reviews br
LEFT JOIN profiles tutor ON tutor.id = br.tutor_id
LEFT JOIN profiles student ON student.id = br.student_id
ORDER BY br.created_at DESC;

-- ============================================
-- QUERY 3: Check if Triggers Exist
-- ============================================
-- Should show 2 triggers: update_tutor_rating_trigger and update_student_rating_trigger

SELECT 
  tgname as trigger_name,
  tgrelid::regclass as table_name,
  CASE 
    WHEN tgenabled = 'O' THEN '✅ Enabled'
    ELSE '❌ Disabled'
  END as status
FROM pg_trigger
WHERE tgname LIKE 'update_%rating%'
ORDER BY tgname;
