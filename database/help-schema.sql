-- Help system tables

-- FAQs table
CREATE TABLE IF NOT EXISTS faqs (
  id SERIAL PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category VARCHAR(100) NOT NULL DEFAULT 'general',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  is_published BOOLEAN DEFAULT true
);

-- User guides table
CREATE TABLE IF NOT EXISTS user_guides (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  file_path VARCHAR(255) NOT NULL,
  file_size VARCHAR(20) NOT NULL,
  file_type VARCHAR(10) NOT NULL,
  category VARCHAR(100) NOT NULL DEFAULT 'general',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  is_published BOOLEAN DEFAULT true
);

-- Support tickets table
CREATE TABLE IF NOT EXISTS support_tickets (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'open',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  assigned_to VARCHAR(255),
  resolved_at TIMESTAMP WITH TIME ZONE
);

-- Insert some sample FAQs
INSERT INTO faqs (question, answer, category) VALUES
('How do I reset my password?', 'You can reset your password by clicking on the ''Forgot Password'' link on the login page. You will receive an email with instructions to reset your password.', 'account'),
('How do I update my personal information?', 'You can update your personal information by logging into your account and navigating to the Profile section. Click on ''Edit Profile'' to make changes.', 'account'),
('How do I submit a document for approval?', 'You can submit documents for approval by navigating to the Documents section and clicking on the ''Upload Document'' button. Follow the prompts to complete the submission.', 'documents'),
('How long does the approval process take?', 'The approval process typically takes 2-3 business days, but may take longer during peak periods or if additional information is required.', 'process'),
('Can I track the status of my submission?', 'Yes, you can track the status of your submission by going to the ''Track'' page and entering your submission ID or by checking your dashboard.', 'process'),
('What file formats are supported for document uploads?', 'We support PDF, JPG, PNG, and DOCX file formats for document uploads. The maximum file size is 10MB per document.', 'documents');

-- Insert sample user guides
INSERT INTO user_guides (title, description, file_path, file_size, file_type, category) VALUES
('Employee User Guide', 'Complete guide for employees on using the IPPIS system', '/guides/employee-guide.pdf', '2.4 MB', 'PDF', 'employee'),
('Administrator User Guide', 'Comprehensive guide for system administrators', '/guides/admin-guide.pdf', '3.1 MB', 'PDF', 'admin'),
('Document Submission Guide', 'Step-by-step instructions for submitting documents', '/guides/document-submission.pdf', '1.8 MB', 'PDF', 'documents'),
('Registration Process Guide', 'Guide to completing the registration process', '/guides/registration-process.pdf', '1.5 MB', 'PDF', 'registration');
