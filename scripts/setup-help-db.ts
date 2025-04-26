import { neon } from "@neondatabase/serverless"
import dotenv from "dotenv"

// Load environment variables
dotenv.config()

const sql = neon(process.env.DATABASE_URL!)

async function setupHelpDatabase() {
  try {
    console.log("Setting up help database tables...")

    // Create FAQs table
    await sql`
      CREATE TABLE IF NOT EXISTS faqs (
        id SERIAL PRIMARY KEY,
        question TEXT NOT NULL,
        answer TEXT NOT NULL,
        category VARCHAR(50) DEFAULT 'general',
        is_published BOOLEAN DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `
    console.log("FAQs table created or already exists.")

    // Create User Guides table
    await sql`
      CREATE TABLE IF NOT EXISTS user_guides (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        file_path VARCHAR(255) NOT NULL,
        file_size VARCHAR(50) NOT NULL,
        file_type VARCHAR(50) NOT NULL,
        category VARCHAR(50) DEFAULT 'general',
        is_published BOOLEAN DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `
    console.log("User Guides table created or already exists.")

    // Create Support Tickets table
    await sql`
      CREATE TABLE IF NOT EXISTS support_tickets (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        subject VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        status VARCHAR(50) DEFAULT 'open',
        assigned_to VARCHAR(255) NULL,
        admin_response TEXT NULL,
        resolved_at TIMESTAMP WITH TIME ZONE NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `
    console.log("Support Tickets table created or already exists.")

    console.log("Help database setup completed successfully!")
  } catch (error) {
    console.error("Error setting up help database:", error)
  }
}

// Execute the function
setupHelpDatabase()
