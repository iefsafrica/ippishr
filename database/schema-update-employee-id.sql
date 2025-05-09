-- Update employees table to use the employee_id trigger
CREATE TRIGGER set_employee_id_trigger
BEFORE INSERT ON employees
FOR EACH ROW
EXECUTE FUNCTION set_employee_id();

-- Update pending_employees table to add employee_id column
ALTER TABLE pending_employees 
ADD COLUMN IF NOT EXISTS employee_id TEXT UNIQUE;

-- Create a trigger for pending_employees
CREATE TRIGGER set_pending_employee_id_trigger
BEFORE INSERT ON pending_employees
FOR EACH ROW
EXECUTE FUNCTION set_employee_id();

-- Update documents table to ensure it references employee_id
ALTER TABLE documents
DROP CONSTRAINT IF EXISTS fk_employee_id,
ADD CONSTRAINT fk_employee_id FOREIGN KEY (employee_id) 
REFERENCES employees(employee_id) ON DELETE CASCADE;

-- Update activities table to add employee_id column for better tracking
ALTER TABLE activities
ADD COLUMN IF NOT EXISTS employee_id TEXT,
ADD CONSTRAINT fk_activities_employee_id FOREIGN KEY (employee_id)
REFERENCES employees(employee_id) ON DELETE SET NULL;

-- Update any other tables that need to reference employee_id
-- Example for a payroll table (if it exists)
ALTER TABLE IF EXISTS payroll
ADD COLUMN IF NOT EXISTS employee_id TEXT,
ADD CONSTRAINT fk_payroll_employee_id FOREIGN KEY (employee_id)
REFERENCES employees(employee_id) ON DELETE CASCADE;

-- Example for a leave_requests table (if it exists)
ALTER TABLE IF EXISTS leave_requests
ADD COLUMN IF NOT EXISTS employee_id TEXT,
ADD CONSTRAINT fk_leave_requests_employee_id FOREIGN KEY (employee_id)
REFERENCES employees(employee_id) ON DELETE CASCADE;

-- Example for a performance_reviews table (if it exists)
ALTER TABLE IF EXISTS performance_reviews
ADD COLUMN IF NOT EXISTS employee_id TEXT,
ADD CONSTRAINT fk_performance_reviews_employee_id FOREIGN KEY (employee_id)
REFERENCES employees(employee_id) ON DELETE CASCADE;
