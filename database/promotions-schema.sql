-- Create promotions table
CREATE TABLE IF NOT EXISTS promotions (
  id SERIAL PRIMARY KEY,
  promotion_id TEXT NOT NULL UNIQUE,
  employee_id TEXT NOT NULL,
  employee TEXT NOT NULL,
  company TEXT NOT NULL,
  promotion_title TEXT NOT NULL,
  previous_position TEXT NOT NULL,
  date TIMESTAMP NOT NULL,
  details TEXT,
  approved_by TEXT,
  approved_date TIMESTAMP,
  created_by TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Create index on employee_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_promotions_employee_id ON promotions(employee_id);

-- Create index on date for faster date-based queries
CREATE INDEX IF NOT EXISTS idx_promotions_date ON promotions(date);
