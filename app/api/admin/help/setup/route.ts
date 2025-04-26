import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

// Sample FAQs data for initial setup
const sampleFaqs = [
  {
    question: "What is IPPIS?",
    answer:
      "The Integrated Personnel and Payroll Information System (IPPIS) is a centralized database system designed to manage employee information and payroll processing for government employees.",
    category: "general",
  },
  {
    question: "How do I register on IPPIS?",
    answer:
      "To register, visit the registration page, verify your identity, fill in your personal and employment information, upload required documents, and submit your application.",
    category: "registration",
  },
  {
    question: "What documents do I need for registration?",
    answer:
      "You need a valid government-issued ID, proof of address, recent passport photograph, letter of appointment, staff ID card, and BVN or NIN.",
    category: "documents",
  },
]

// Sample User Guides data for initial setup
const sampleGuides = [
  {
    title: "Complete Registration Guide",
    description: "Step-by-step instructions for completing your IPPIS registration process.",
    file_path: "/guides/complete-registration-guide.pdf",
    file_size: "3.2 MB",
    file_type: "PDF",
    category: "registration",
  },
  {
    title: "Document Preparation Guidelines",
    description: "Learn how to prepare, scan, and upload your documents correctly for IPPIS verification.",
    file_path: "/guides/document-preparation-guidelines.pdf",
    file_size: "2.1 MB",
    file_type: "PDF",
    category: "documents",
  },
]

export async function POST() {
  try {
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

    // Check if tables are empty and populate with sample data if needed
    const faqCount = await sql`SELECT COUNT(*) FROM faqs;`
    if (faqCount[0].count === "0") {
      // Insert sample FAQs
      for (const faq of sampleFaqs) {
        await sql`
          INSERT INTO faqs (question, answer, category, is_published)
          VALUES (${faq.question}, ${faq.answer}, ${faq.category}, true)
        `
      }
    }

    const guideCount = await sql`SELECT COUNT(*) FROM user_guides;`
    if (guideCount[0].count === "0") {
      // Insert sample User Guides
      for (const guide of sampleGuides) {
        await sql`
          INSERT INTO user_guides (title, description, file_path, file_size, file_type, category, is_published)
          VALUES (${guide.title}, ${guide.description}, ${guide.file_path}, ${guide.file_size}, ${guide.file_type}, ${guide.category}, ${guide.is_published})
        `
      }
    }

    return NextResponse.json({ success: true, message: "Help database setup completed successfully" }, { status: 200 })
  } catch (error) {
    console.error("Error setting up help database:", error)
    return NextResponse.json({ error: "Failed to set up help database" }, { status: 500 })
  }
}
