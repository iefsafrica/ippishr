-- Create a sequence for employee IDs
CREATE SEQUENCE IF NOT EXISTS employee_id_seq START 1;

-- Create a function to generate employee IDs in the format IPPIS000000001
CREATE OR REPLACE FUNCTION generate_employee_id() 
RETURNS TEXT AS $$
DECLARE
    next_id INTEGER;
    formatted_id TEXT;
BEGIN
    -- Get the next value from the sequence
    SELECT nextval('employee_id_seq') INTO next_id;
    
    -- Format the ID with leading zeros (9 digits)
    formatted_id := 'IPPIS' || LPAD(next_id::TEXT, 9, '0');
    
    RETURN formatted_id;
END;
$$ LANGUAGE plpgsql;

-- Create a trigger function to automatically set employee_id before insert
CREATE OR REPLACE FUNCTION set_employee_id()
RETURNS TRIGGER AS $$
BEGIN
    -- Only set the employee_id if it's NULL or empty
    IF NEW.employee_id IS NULL OR NEW.employee_id = '' THEN
        NEW.employee_id := generate_employee_id();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
