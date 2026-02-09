-- Migration: Add Audit Logs Table for Security Tracking
-- Purpose: Track all security-critical user actions for forensics and compliance
-- Created: January 6, 2026

-- 1. Create audit_logs table
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  resource_type TEXT,
  resource_id UUID,
  ip_address TEXT,
  user_agent TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create indexes for fast queries
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource ON audit_logs(resource_type, resource_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_action ON audit_logs(user_id, action);

-- 3. Add helpful comments
COMMENT ON TABLE audit_logs IS 'Security audit trail for tracking all user actions';
COMMENT ON COLUMN audit_logs.user_id IS 'User who performed the action (NULL if user deleted)';
COMMENT ON COLUMN audit_logs.action IS 'Action performed (e.g., login, booking_created, payment_made)';
COMMENT ON COLUMN audit_logs.resource_type IS 'Type of resource affected (e.g., booking, profile, subscription)';
COMMENT ON COLUMN audit_logs.resource_id IS 'ID of the affected resource';
COMMENT ON COLUMN audit_logs.ip_address IS 'IP address of the user';
COMMENT ON COLUMN audit_logs.user_agent IS 'Browser user agent string';
COMMENT ON COLUMN audit_logs.metadata IS 'Additional contextual data in JSON format';

-- 4. Enable Row Level Security
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policy: Only admins can view audit logs
CREATE POLICY "Admins can view all audit logs"
  ON audit_logs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- 6. RLS Policy: System can insert audit logs (via service role)
CREATE POLICY "System can insert audit logs"
  ON audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- 7. Prevent updates and deletes (audit logs are immutable)
CREATE POLICY "No one can update audit logs"
  ON audit_logs FOR UPDATE
  TO authenticated
  USING (false);

CREATE POLICY "No one can delete audit logs"
  ON audit_logs FOR DELETE
  TO authenticated
  USING (false);

-- 8. Create function to automatically log important actions
CREATE OR REPLACE FUNCTION log_booking_audit()
RETURNS TRIGGER AS $$
BEGIN
  -- Log booking creation
  IF (TG_OP = 'INSERT') THEN
    INSERT INTO audit_logs (user_id, action, resource_type, resource_id, metadata)
    VALUES (
      NEW.student_id,
      'booking_created',
      'booking',
      NEW.id,
      jsonb_build_object(
        'tutor_id', NEW.tutor_id,
        'subject', NEW.subject,
        'duration_minutes', NEW.duration_minutes,
        'total_amount', NEW.total_amount
      )
    );
  END IF;

  -- Log booking status changes
  IF (TG_OP = 'UPDATE' AND OLD.status != NEW.status) THEN
    INSERT INTO audit_logs (user_id, action, resource_type, resource_id, metadata)
    VALUES (
      auth.uid(),
      'booking_status_changed',
      'booking',
      NEW.id,
      jsonb_build_object(
        'old_status', OLD.status,
        'new_status', NEW.status
      )
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 9. Create trigger for automatic booking audit logging
DROP TRIGGER IF EXISTS audit_booking_trigger ON bookings;
CREATE TRIGGER audit_booking_trigger
  AFTER INSERT OR UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION log_booking_audit();

-- 10. Verify the table was created
SELECT 
  table_name, 
  column_name, 
  data_type 
FROM information_schema.columns 
WHERE table_name = 'audit_logs' 
ORDER BY ordinal_position;
