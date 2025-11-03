CREATE SCHEMA IF NOT EXISTS client;

CREATE TABLE IF NOT EXISTS client.clients (
    id TEXT PRIMARY KEY,                          
    name TEXT NOT NULL,                          
    contact_person TEXT NOT NULL,                
    email TEXT NOT NULL 
    phone TEXT NOT NULL,                          
    address TEXT NOT NULL,                        
    status TEXT NOT NULL CHECK (status IN ('active', 'inactive')),
    projects INTEGER NOT NULL DEFAULT 0 CHECK (projects >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION client.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_set_updated_at
BEFORE UPDATE ON client.clients
FOR EACH ROW
EXECUTE FUNCTION client.set_updated_at();
