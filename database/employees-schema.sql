-- Employees table schema
CREATE TABLE IF NOT EXISTS employees (
  id SERIAL PRIMARY KEY,
  employee_id VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  department VARCHAR(100) NOT NULL,
  position VARCHAR(100) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  join_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  phone_number VARCHAR(20),
  address TEXT,
  date_of_birth DATE,
  gender VARCHAR(10),
  marital_status VARCHAR(20),
  employee_type VARCHAR(50),
  salary_grade VARCHAR(20),
  salary_step VARCHAR(10),
  bank_name VARCHAR(100),
  bank_account VARCHAR(50),
  tax_id VARCHAR(50),
  pension_provider VARCHAR(100),
  pension_id VARCHAR(50),
  emergency_contact_name VARCHAR(100),
  emergency_contact_phone VARCHAR(20),
  emergency_contact_relationship VARCHAR(50),
  profile_image_url TEXT
);

-- Employee documents table
CREATE TABLE IF NOT EXISTS employee_documents (
  id SERIAL PRIMARY KEY,
  employee_id VARCHAR(20) NOT NULL REFERENCES employees(employee_id),
  document_type VARCHAR(50) NOT NULL,
  document_name VARCHAR(255) NOT NULL,
  file_url TEXT NOT NULL,
  file_type VARCHAR(50),
  file_size INTEGER,
  uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  verified BOOLEAN DEFAULT FALSE,
  verified_by VARCHAR(100),
  verified_at TIMESTAMP
);

-- Employee education table
CREATE TABLE IF NOT EXISTS employee_education (
  id SERIAL PRIMARY KEY,
  employee_id VARCHAR(20) NOT NULL REFERENCES employees(employee_id),
  institution VARCHAR(255) NOT NULL,
  degree VARCHAR(100) NOT NULL,
  field_of_study VARCHAR(100),
  start_date DATE,
  end_date DATE,
  grade VARCHAR(20),
  description TEXT
);

-- Employee work history table
CREATE TABLE IF NOT EXISTS employee_work_history (
  id SERIAL PRIMARY KEY,
  employee_id VARCHAR(20) NOT NULL REFERENCES employees(employee_id),
  company_name VARCHAR(255) NOT NULL,
  position VARCHAR(100) NOT NULL,
  start_date DATE,
  end_date DATE,
  responsibilities TEXT,
  reason_for_leaving TEXT
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_employees_employee_id ON employees(employee_id);
CREATE INDEX IF NOT EXISTS idx_employees_department ON employees(department);
CREATE INDEX IF NOT EXISTS idx_employees_status ON employees(status);
CREATE INDEX IF NOT EXISTS idx_employee_documents_employee_id ON employee_documents(employee_id);
