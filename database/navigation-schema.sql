-- Create navigation items table
CREATE TABLE IF NOT EXISTS admin_navigation_items (
  id SERIAL PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  href VARCHAR(255) NOT NULL,
  icon_name VARCHAR(50),
  parent_id INTEGER REFERENCES admin_navigation_items(id) ON DELETE CASCADE,
  display_order INTEGER NOT NULL DEFAULT 0,
  required_role VARCHAR(100),
  category VARCHAR(50) DEFAULT 'main',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_nav_parent_id ON admin_navigation_items(parent_id);
CREATE INDEX IF NOT EXISTS idx_nav_category ON admin_navigation_items(category);
