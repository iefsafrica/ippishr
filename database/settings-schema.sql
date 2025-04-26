-- Create settings table if it doesn't exist
CREATE TABLE IF NOT EXISTS admin_settings (
  id SERIAL PRIMARY KEY,
  key VARCHAR(255) NOT NULL UNIQUE,
  value TEXT,
  category VARCHAR(100) NOT NULL,
  data_type VARCHAR(50) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_by VARCHAR(255)
);

-- Insert default settings if they don't exist
INSERT INTO admin_settings (key, value, category, data_type)
VALUES
  ('emailNotifications', 'true', 'notifications', 'boolean'),
  ('systemNotifications', 'true', 'notifications', 'boolean'),
  ('documentVerificationMode', 'manual', 'advanced', 'string'),
  ('systemName', 'IPPIS Admin Portal', 'general', 'string'),
  ('systemLogo', '', 'general', 'string'),
  ('systemTheme', 'light', 'appearance', 'string'),
  ('systemLanguage', 'en', 'general', 'string'),
  ('systemTimezone', 'Africa/Lagos', 'general', 'string'),
  ('systemDateFormat', 'DD/MM/YYYY', 'advanced', 'string'),
  ('systemTimeFormat', 'HH:mm', 'advanced', 'string'),
  ('systemCurrency', 'NGN', 'advanced', 'string'),
  ('systemDecimalSeparator', '.', 'advanced', 'string'),
  ('systemThousandSeparator', ',', 'advanced', 'string')
ON CONFLICT (key) DO NOTHING;
