
CREATE TABLE complaints (
  id VARCHAR(20) PRIMARY KEY,
  employee_id VARCHAR(20) NOT NULL,
  employee_name VARCHAR(100),
  employee_avatar VARCHAR(255),
  department VARCHAR(50),
  title VARCHAR(255),
  description TEXT,
  status VARCHAR(20) CHECK (status IN ('pending', 'in-progress', 'resolved')),
  priority VARCHAR(10) CHECK (priority IN ('low', 'medium', 'high')),
  date_submitted DATETIME,
  assigned_to VARCHAR(100),
  assigned_to_id VARCHAR(20),
  last_updated DATETIME
);


CREATE TABLE complaint_documents (
  id VARCHAR(20) PRIMARY KEY,
  complaint_id VARCHAR(20),
  name VARCHAR(255),
  url VARCHAR(255),
  FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE
);


CREATE TABLE complaint_comments (
  id VARCHAR(20) PRIMARY KEY,
  complaint_id VARCHAR(20),
  user_id VARCHAR(20),
  user_name VARCHAR(100),
  user_avatar VARCHAR(255),
  content TEXT,
  timestamp DATETIME,
  FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE
);
