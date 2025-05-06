-- Create awards table if it doesn't exist
CREATE TABLE IF NOT EXISTS awards (
    id SERIAL PRIMARY KEY,
    award_id TEXT NOT NULL UNIQUE,
    award_name TEXT NOT NULL,
    employee_id TEXT NOT NULL,
    employee TEXT NOT NULL,
    company TEXT NOT NULL,
    department TEXT NOT NULL,
    award_date TIMESTAMP NOT NULL,
    description TEXT,
    gift_item TEXT,
    cash_price TEXT,
    created_by TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_awards_employee_id ON awards(employee_id);
CREATE INDEX IF NOT EXISTS idx_awards_award_date ON awards(award_date);
CREATE INDEX IF NOT EXISTS idx_awards_company ON awards(company);
CREATE INDEX IF NOT EXISTS idx_awards_department ON awards(department);
